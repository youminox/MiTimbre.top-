"use client";

import { useEffect, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import type { AmazonRegion } from "@/lib/amazon";
import {
  formatAmazonTimestamp,
  type AmazonLiveItem,
  type AmazonVariationItem,
} from "@/lib/amazon-creators-client";
import AmazonButton from "./AmazonButton";

interface Props {
  product: ArticleProduct;
  rank?: number;
  compact?: boolean;
  region?: AmazonRegion;
  liveItem?: AmazonLiveItem | null;
  liveAlternatives?: AmazonLiveItem[];
  variations?: AmazonVariationItem[];
  variationDimensions?: string[];
  isLive?: boolean;
}

export default function AmazonProductCard({
  product,
  rank,
  compact = false,
  region = "ES",
  liveItem = null,
  liveAlternatives = [],
  variations = [],
  variationDimensions = [],
  isLive = false,
}: Props) {
  const [selectedVarIdx, setSelectedVarIdx] = useState<number>(0);
  const [imgError, setImgError] = useState(false);

  const hasVariations = region === "ES" && isLive && variations.length > 1;
  const activeVariation = hasVariations ? variations[selectedVarIdx] || variations[0] : null;

  const activeImageUrl =
    region === "ES" && isLive
      ? activeVariation?.image_url ||
        liveItem?.image_large_url ||
        liveItem?.image_medium_url ||
        null
      : null;

  useEffect(() => {
    setImgError(false);
  }, [activeImageUrl]);

  const activeAsinES =
    (region === "ES" && (activeVariation?.asin || liveItem?.asin)) || product.asinES;
  const activeDirectUrlES =
    region === "ES" && isLive
      ? activeVariation?.detail_page_url || liveItem?.detail_page_url || null
      : null;

  const activePriceDisplay =
    region === "ES" && isLive
      ? activeVariation?.price_display ?? liveItem?.price_display ?? null
      : null;
  const activeListPriceDisplay =
    region === "ES" && isLive
      ? activeVariation?.list_price_display ?? liveItem?.list_price_display ?? null
      : null;
  const activeSavingsPct =
    region === "ES" && isLive
      ? activeVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null
      : null;
  const activeInStock =
    region === "ES" && isLive
      ? Boolean(activeVariation ? activeVariation.in_stock : liveItem?.in_stock)
      : false;
  const activeOutOfStock =
    region === "ES" && isLive
      ? Boolean(activeVariation ? activeVariation.is_out_of_stock : liveItem?.is_out_of_stock)
      : false;

  // Strict Hybrid Mode: show EUR price, discount & stock ONLY in ES when live === true and price_display exists
  const showLivePriceBlock = Boolean(region === "ES" && isLive && activePriceDisplay);
  const showOutOfStockAlert = Boolean(region === "ES" && isLive && activeOutOfStock);
  const validAlternatives = showOutOfStockAlert
    ? liveAlternatives
        .filter((alt) => alt.in_stock && !alt.is_out_of_stock && alt.asin !== activeAsinES)
        .slice(0, 2)
    : [];

  const updatedLabel =
    showLivePriceBlock && liveItem?.fetched_at
      ? formatAmazonTimestamp(liveItem.fetched_at)
      : "";

  return (
    <div className="rounded-3xl border border-[#100d0c]/14 bg-white p-6 shadow-sm transition hover:border-[#c8101a]/50 md:p-7">
      <div className="flex flex-col gap-5 md:flex-row md:items-start">
        {/* Crisp white frame for HD Amazon product image when available in ES live */}
        {activeImageUrl && !imgError && (
          <a
            href={activeDirectUrlES || undefined}
            rel="nofollow sponsored noopener noreferrer"
            target="_blank"
            className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 md:h-44 md:w-44"
          >
            <img
              src={activeImageUrl}
              alt={liveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="max-h-full max-w-full object-contain"
            />
          </a>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {rank ? (
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#100d0c] font-mono text-[13px] font-bold text-[#ece0d8]">
                #{rank}
              </span>
            ) : null}
            {product.badge ? (
              <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                {product.badge}
              </span>
            ) : null}
            {showLivePriceBlock && activeInStock && !activeOutOfStock ? (
              <span className="inline-flex items-center rounded-full bg-[#1e7a48]/12 px-3 py-1 font-mono text-[11px] font-bold text-[#1e7a48]">
                ✓ En stock
              </span>
            ) : null}
          </div>

          <h3 className="mt-3 text-[23px] font-black leading-tight tracking-tight text-[#100d0c]">
            {product.name}
          </h3>
          <p className="mt-1 text-[14px] font-bold text-[#0a2a9c]">
            Ideal para: {product.bestFor}
          </p>

          {/* Strict ES Live Pricing Block (never shown in US or live: false) */}
          {showLivePriceBlock && (
            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span className="font-mono text-[26px] font-black tracking-tight text-[#100d0c]">
                {activePriceDisplay}
              </span>
              {activeListPriceDisplay && activeListPriceDisplay !== activePriceDisplay && (
                <span className="font-mono text-[14px] text-[#100d0c]/50 line-through">
                  {activeListPriceDisplay}
                </span>
              )}
              {typeof activeSavingsPct === "number" && activeSavingsPct > 0 && (
                <span className="inline-flex rounded-full bg-[#1e7a48] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                  -{activeSavingsPct}%
                </span>
              )}
            </div>
          )}

          {/* Out-of-stock amber alert + automatic in-stock alternatives */}
          {showOutOfStockAlert && (
            <div className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
              <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-amber-800">
                ⚠ Temporalmente sin stock en Amazon.es
              </p>
              <p className="mt-1 text-[13px] text-amber-900">
                Este modelo aparece sin disponibilidad inmediata ahora mismo. Puedes revisar
                vendedores alternativos en Amazon o valorar estas opciones disponibles hoy:
              </p>
              {validAlternatives.length > 0 && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {validAlternatives.map((alt) => (
                    <a
                      key={alt.asin}
                      href={alt.detail_page_url || undefined}
                      rel="nofollow sponsored noopener noreferrer"
                      target="_blank"
                      className="flex items-center gap-3 rounded-xl border border-amber-200 bg-white p-2.5 transition hover:border-[#c8101a]"
                    >
                      {(alt.image_medium_url || alt.image_large_url) && (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#100d0c]/10 bg-white p-1">
                          <img
                            src={alt.image_medium_url || alt.image_large_url || ""}
                            alt={alt.title || alt.asin}
                            loading="lazy"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[12px] font-bold leading-snug text-[#100d0c]">
                          {alt.title || alt.asin}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          {alt.price_display && (
                            <span className="font-mono text-[12px] font-black text-[#100d0c]">
                              {alt.price_display}
                            </span>
                          )}
                          <span className="font-mono text-[10px] font-bold text-[#1e7a48]">
                            ✓ En stock
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Interactive GetVariations Selector when variations.length > 1 */}
          {hasVariations && (
            <div className="mt-4 rounded-2xl border border-[#100d0c]/10 bg-[#f6efe9]/70 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                Opciones disponibles en Amazon.es
                {variationDimensions.length > 0
                  ? ` (${variationDimensions.join(" / ")})`
                  : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {variations.map((v, idx) => {
                  const isSelected = idx === selectedVarIdx;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVarIdx(idx)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold transition ${
                        isSelected
                          ? "border-[#100d0c] bg-[#100d0c] text-[#ece0d8]"
                          : "border-[#100d0c]/20 bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && (
                        <span
                          className={`font-mono text-[11px] ${
                            isSelected ? "text-[#ece0d8]/85" : "text-[#c8101a]"
                          }`}
                        >
                          {v.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(product.powerSpec || product.connectivitySpec || product.storageSpec) && (
            <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] font-bold">
              {product.powerSpec && (
                <span className="rounded-lg bg-[#f6efe9] px-2.5 py-1 text-[#100d0c]">
                  {product.powerSpec}
                </span>
              )}
              {product.connectivitySpec && (
                <span className="rounded-lg bg-[#f6efe9] px-2.5 py-1 text-[#100d0c]">
                  {product.connectivitySpec}
                </span>
              )}
              {product.storageSpec && (
                <span className="rounded-lg bg-[#f6efe9] px-2.5 py-1 text-[#100d0c]">
                  {product.storageSpec}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-[16px] leading-relaxed text-[#100d0c]/85">
        {product.analysis}
      </p>

      {!compact && product.keySpecs?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[14px] text-[#100d0c]/80">
          {product.keySpecs.map((spec, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c8101a]" />
              {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros?.length > 0 || product.cons?.length > 0) && (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-[#1e7a48]/8 p-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1e7a48]">
              Lo mejor
            </p>
            <ul className="mt-2 space-y-1.5 text-[14px] text-[#100d0c]/85">
              {(product.pros || []).map((pro, i) => (
                <li key={i}>+ {pro}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-[#c8101a]/7 p-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
              A mejorar
            </p>
            <ul className="mt-2 space-y-1.5 text-[14px] text-[#100d0c]/85">
              {(product.cons || []).map((con, i) => (
                <li key={i}>− {con}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <AmazonButton
        queryES={product.queryES}
        queryUS={product.queryUS}
        asinES={activeAsinES}
        asinUS={product.asinUS}
        directUrlES={activeDirectUrlES}
        livePriceDisplay={showLivePriceBlock ? activePriceDisplay : null}
        regionOverride={region}
        label="Consultar precio en Amazon"
        compact={compact}
      />

      {showLivePriceBlock && updatedLabel && (
        <p className="mt-3 font-mono text-[11px] text-[#100d0c]/55">
          Precio y disponibilidad actualizados en Amazon.es el {updatedLabel} CET (pueden variar).
        </p>
      )}
    </div>
  );
}
