"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  AMAZON_TAG_ES,
  REGION_EVENT,
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonTimestamp,
  type AmazonLiveItem,
  type AmazonVariationItem,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "./AmazonProductCard";

interface Props {
  products: ArticleProduct[];
  compact?: boolean;
  showRank?: boolean;
}

interface ResolvedProductState {
  item: AmazonLiveItem | null;
  alternatives: AmazonLiveItem[];
  variations: AmazonVariationItem[];
  dimensions: string[];
}

export default function AmazonLiveComparisonBlock({
  products,
  compact = false,
  showRank = true,
}: Props) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [isLive, setIsLive] = useState(false);
  const [resolvedMap, setResolvedMap] = useState<Record<string, ResolvedProductState>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  const productSignature = useMemo(
    () =>
      products
        .map((p) => `${p.name}|${p.asinES || ""}|${p.queryES || ""}`)
        .join("||"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setIsLive(false);
      return;
    }

    let cancelled = false;

    async function loadLive() {
      const asins = products
        .map((p) => p.asinES)
        .filter((a): a is string => Boolean(a));
      const searchQueries = products
        .filter((p) => !p.asinES && p.queryES)
        .map((p) => p.queryES);
      const leadAsin = products[0]?.asinES || undefined;

      const bundle = await fetchAmazonBundle({
        asins,
        searchQueries,
        variationAsin: leadAsin,
        country: "ES",
        partnerTag: AMAZON_TAG_ES,
      });

      if (cancelled) return;

      const nextMap: Record<string, ResolvedProductState> = {};
      let firstResolvedAsin: string | null = null;
      const outOfStockQueries: { key: string; query: string; excludeAsin: string }[] = [];

      for (const prod of products) {
        let item: AmazonLiveItem | null = null;
        let alternatives: AmazonLiveItem[] = [];

        if (prod.asinES && bundle.items[prod.asinES.toUpperCase()]) {
          item = bundle.items[prod.asinES.toUpperCase()];
        } else if (prod.queryES && Array.isArray(bundle.searches[prod.queryES])) {
          const list = bundle.searches[prod.queryES];
          if (list.length > 0) {
            item = list[0];
            alternatives = list.slice(1).filter((a) => a.in_stock && !a.is_out_of_stock);
          }
        }

        if (item?.asin && !firstResolvedAsin) {
          firstResolvedAsin = item.asin;
        }

        if (item?.is_out_of_stock && alternatives.length === 0 && prod.queryES) {
          outOfStockQueries.push({
            key: prod.name,
            query: prod.queryES,
            excludeAsin: item.asin,
          });
        }

        const isLeadWithBundleVars =
          Boolean(leadAsin && prod.asinES?.toUpperCase() === leadAsin.toUpperCase()) &&
          bundle.variations.length > 1;

        nextMap[prod.name] = {
          item,
          alternatives,
          variations: isLeadWithBundleVars ? bundle.variations : [],
          dimensions: isLeadWithBundleVars ? bundle.dimensions : [],
        };
      }

      setIsLive(bundle.live);
      setResolvedMap(nextMap);

      // Fetch variations for the primary resolved ASIN if not already loaded via bundle
      if (bundle.live && firstResolvedAsin && !leadAsin) {
        const varRes = await fetchAmazonVariations(firstResolvedAsin, AMAZON_TAG_ES);
        if (!cancelled && varRes.variations.length > 1) {
          setResolvedMap((prev) => {
            const leadName = products.find(
              (p) => prev[p.name]?.item?.asin === firstResolvedAsin
            )?.name;
            if (!leadName) return prev;
            return {
              ...prev,
              [leadName]: {
                ...prev[leadName],
                variations: varRes.variations,
                dimensions: varRes.dimensions,
              },
            };
          });
        }
      }

      // Fetch in-stock alternatives via SearchItems for any out-of-stock item without alternatives
      if (bundle.live && outOfStockQueries.length > 0) {
        await Promise.all(
          outOfStockQueries.map(async (entry) => {
            const found = await fetchAmazonSearch(entry.query, 3, AMAZON_TAG_ES);
            if (cancelled) return;
            const inStockAlts = found.filter(
              (a) => a.in_stock && !a.is_out_of_stock && a.asin !== entry.excludeAsin
            );
            if (inStockAlts.length > 0) {
              setResolvedMap((prev) => ({
                ...prev,
                [entry.key]: {
                  ...prev[entry.key],
                  alternatives: inStockAlts,
                },
              }));
            }
          })
        );
      }
    }

    loadLive();
    return () => {
      cancelled = true;
    };
  }, [region, productSignature, products]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES" || !isLive) return null;
    for (const prod of products) {
      const it = resolvedMap[prod.name]?.item;
      if (it?.price_display && it.fetched_at) return it.fetched_at;
    }
    return null;
  }, [region, isLive, products, resolvedMap]);

  const canToggleTable = !compact && products.length > 1;

  return (
    <div className="space-y-5">
      {/* Toolbar: Marketplace Switcher + Tarjetas / Tabla Comparativa Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#100d0c]/12 bg-[#f6efe9] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/65">
            Tienda Amazon:
          </span>
          <div className="inline-flex rounded-full border border-[#100d0c]/15 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold transition ${
                region === "ES"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              España (EUR)
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold transition ${
                region === "US"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              USA / Latam
            </button>
          </div>
          {region === "ES" && isLive && latestFetchedAt && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1e7a48]/12 px-2.5 py-1 font-mono text-[10px] font-bold text-[#1e7a48]">
              ● Datos en vivo Amazon.es
            </span>
          )}
        </div>

        {canToggleTable && (
          <div className="inline-flex rounded-full border border-[#100d0c]/15 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-black transition ${
                viewMode === "cards"
                  ? "bg-[#c8101a] text-white"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-black transition ${
                viewMode === "table"
                  ? "bg-[#c8101a] text-white"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {/* CARDS VIEW */}
      {viewMode === "cards" || !canToggleTable ? (
        <div className="space-y-6">
          {products.map((prod, idx) => {
            const state = resolvedMap[prod.name];
            return (
              <AmazonProductCard
                key={prod.name}
                product={prod}
                rank={showRank ? idx + 1 : undefined}
                compact={compact}
                region={region}
                liveItem={state?.item || null}
                liveAlternatives={state?.alternatives || []}
                variations={state?.variations || []}
                variationDimensions={state?.dimensions || []}
                isLive={isLive}
              />
            );
          })}
        </div>
      ) : (
        /* COMPARISON TABLE VIEW */
        <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/14 bg-white shadow-sm">
          <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b-2 border-[#100d0c] bg-[#f6efe9]">
                <th className="px-4 py-3.5 font-black text-[#100d0c]">Modelo</th>
                <th className="px-4 py-3.5 font-black text-[#100d0c]">Ideal para</th>
                <th className="px-4 py-3.5 font-black text-[#100d0c]">Especificaciones</th>
                <th className="px-4 py-3.5 font-black text-[#100d0c]">
                  {region === "ES" && isLive && latestFetchedAt
                    ? "Precio Amazon.es"
                    : "Disponibilidad"}
                </th>
                <th className="px-4 py-3.5 text-right font-black text-[#100d0c]">Enlace</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod, idx) => {
                const state = resolvedMap[prod.name];
                const live = region === "ES" && isLive ? state?.item || null : null;
                const imgUrl = live?.image_medium_url || live?.image_large_url || null;
                const showPrice = Boolean(live && live.price_display);
                const href =
                  (region === "ES" && live?.detail_page_url) ||
                  buildAmazonAffiliateUrl(
                    {
                      queryES: prod.queryES,
                      queryUS: prod.queryUS,
                      asinES: live?.asin || prod.asinES,
                      asinUS: prod.asinUS,
                    },
                    region
                  );

                return (
                  <tr
                    key={prod.name}
                    className="border-b border-[#100d0c]/10 align-middle last:border-b-0"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {imgUrl && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                            <img
                              src={imgUrl}
                              alt={prod.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {showRank && (
                              <span className="inline-flex rounded-full bg-[#100d0c] px-2 py-0.5 font-mono text-[10px] font-bold text-[#ece0d8]">
                                #{idx + 1}
                              </span>
                            )}
                            {prod.badge && (
                              <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                                {prod.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-black text-[#100d0c]">{prod.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[13px] text-[#100d0c]/85">
                      {prod.bestFor}
                    </td>
                    <td className="px-4 py-4 text-[12px] text-[#100d0c]/80">
                      <div className="space-y-1">
                        {prod.powerSpec && <p>• {prod.powerSpec}</p>}
                        {prod.connectivitySpec && <p>• {prod.connectivitySpec}</p>}
                        {prod.storageSpec && <p>• {prod.storageSpec}</p>}
                        {!prod.powerSpec && prod.keySpecs?.[0] && (
                          <p>• {prod.keySpecs[0]}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {showPrice && live ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="font-mono text-[16px] font-black text-[#100d0c]">
                              {live.price_display}
                            </span>
                            {live.list_price_display &&
                              live.list_price_display !== live.price_display && (
                                <span className="font-mono text-[11px] text-[#100d0c]/50 line-through">
                                  {live.list_price_display}
                                </span>
                              )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {typeof live.savings_percentage === "number" &&
                              live.savings_percentage > 0 && (
                                <span className="rounded-full bg-[#1e7a48] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                  -{live.savings_percentage}%
                                </span>
                              )}
                            {live.is_out_of_stock ? (
                              <span className="font-mono text-[11px] font-bold text-amber-700">
                                Sin stock
                              </span>
                            ) : live.in_stock ? (
                              <span className="font-mono text-[11px] font-bold text-[#1e7a48]">
                                ✓ En stock
                              </span>
                            ) : null}
                          </div>
                        </div>
                      ) : live?.is_out_of_stock ? (
                        <span className="font-mono text-[11px] font-bold text-amber-700">
                          Temporalmente sin stock
                        </span>
                      ) : (
                        <span className="font-mono text-[12px] font-bold text-[#100d0c]/65">
                          Consultar en Amazon
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <a
                        href={href}
                        rel="nofollow sponsored noopener noreferrer"
                        target="_blank"
                        className="inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#c8101a] px-4 text-[12px] font-black text-white transition hover:bg-[#a90c15]"
                      >
                        Ver en {region === "ES" ? "Amazon.es" : "Amazon.com"}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {latestFetchedAt && (
            <p className="border-t border-[#100d0c]/10 bg-[#f6efe9]/60 px-4 py-2.5 font-mono text-[11px] text-[#100d0c]/60">
              Precios y disponibilidad de Amazon.es actualizados el{" "}
              {formatAmazonTimestamp(latestFetchedAt)} CET (sujetos a cambios).
            </p>
          )}
        </div>
      )}
    </div>
  );
}
