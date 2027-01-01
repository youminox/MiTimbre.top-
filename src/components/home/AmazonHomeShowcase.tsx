"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  formatAmazonTimestamp,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

interface StarProduct {
  id: string;
  name: string;
  badge: string;
  tagline: string;
  specs: string;
  queryES: string;
  queryUS: string;
  articleSlug: string;
}

const STAR_PRODUCTS: StarProduct[] = [
  {
    id: "eufy-e340",
    name: "Eufy Video Doorbell E340 Dual Cam",
    badge: "Sin Cuota · Doble Cámara",
    tagline: "Cámara frontal 2K + lente inferior para paquetes con 8 GB internos y batería extraíble.",
    specs: "2K Dual · 8 GB locales · 0 €/mes",
    queryES: "Eufy Video Doorbell E340",
    queryUS: "Eufy Video Doorbell E340",
    articleSlug: "eufy-video-doorbell-e340-analisis-opiniones",
  },
  {
    id: "tapo-d235",
    name: "TP-Link Tapo D235 2K",
    badge: "Mejor Calidad-Precio",
    tagline: "Ángulo ultraamplio 180°, batería de 10.000 mAh o cableado 8–24V y ranura microSD.",
    specs: "2K 5MP · 180° · microSD 512 GB",
    queryES: "TP-Link Tapo D235",
    queryUS: "TP-Link Tapo D235",
    articleSlug: "tp-link-tapo-d235-analisis-opiniones",
  },
  {
    id: "reolink-poe",
    name: "Reolink Video Doorbell PoE (D340P)",
    badge: "Máxima Estabilidad PoE",
    tagline: "Alimentación y datos por cable Ethernet sin cortes WiFi, RTSP/ONVIF y grabación 24/7.",
    specs: "2K+ 5MP · PoE · NVR/Home Assistant",
    queryES: "Reolink Video Doorbell PoE",
    queryUS: "Reolink Video Doorbell PoE",
    articleSlug: "reolink-video-doorbell-poe-analisis-opiniones",
  },
  {
    id: "ezviz-hp7",
    name: "EZVIZ HP7 Videoportero 2K WiFi",
    badge: "Top 2 Hilos Casas",
    tagline: "Monitor táctil interior de 7\", placa exterior 2K, tarjetas RFID y apertura de puerta y garaje.",
    specs: "Monitor 7\" · Bus 2 Hilos · RFID",
    queryES: "EZVIZ HP7 videoportero 2K",
    queryUS: "EZVIZ HP7 video intercom",
    articleSlug: "ezviz-hp7-videoportero-2k-wifi-analisis-opiniones",
  },
];

interface Props {
  publishedSlugs?: string[];
}

export default function AmazonHomeShowcase({ publishedSlugs = [] }: Props) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [isLive, setIsLive] = useState(false);
  const [liveByQuery, setLiveByQuery] = useState<Record<string, AmazonLiveItem[]>>({});

  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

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

  useEffect(() => {
    if (region !== "ES") {
      setIsLive(false);
      return;
    }

    let cancelled = false;
    fetchAmazonBundle({
      searchQueries: STAR_PRODUCTS.map((p) => p.queryES),
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    }).then((res) => {
      if (cancelled) return;
      setIsLive(res.live);
      setLiveByQuery(res.searches || {});
    });

    return () => {
      cancelled = true;
    };
  }, [region]);

  const latestTimestamp = useMemo(() => {
    if (region !== "ES" || !isLive) return "";
    for (const p of STAR_PRODUCTS) {
      const item = liveByQuery[p.queryES]?.[0];
      if (item?.price_display && item.fetched_at) {
        return formatAmazonTimestamp(item.fetched_at);
      }
    }
    return "";
  }, [region, isLive, liveByQuery]);

  return (
    <section id="catalogo-amazon-vivo" className="bg-white py-20 md:py-24">
      <div className="wrap">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Selección Estrella en Amazon
            </span>
            <h2 className="ravel-h mt-4 text-[clamp(34px,5vw,64px)]">
              Los 4 equipos más recomendados.
            </h2>
            <p className="mt-3 text-[17px] text-[#100d0c]/80">
              Nuestros modelos de referencia en videotimbres sin cuota, PoE y videoporteros 2 hilos
              con enlace directo a Amazon.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#100d0c]/15 bg-[#f6efe9] p-1">
              <button
                type="button"
                onClick={() => setUserAmazonRegion("ES")}
                className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold transition ${
                  region === "ES"
                    ? "bg-[#100d0c] text-[#ece0d8]"
                    : "text-[#100d0c]/70 hover:text-[#100d0c]"
                }`}
              >
                Amazon.es (EUR)
              </button>
              <button
                type="button"
                onClick={() => setUserAmazonRegion("US")}
                className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold transition ${
                  region === "US"
                    ? "bg-[#100d0c] text-[#ece0d8]"
                    : "text-[#100d0c]/70 hover:text-[#100d0c]"
                }`}
              >
                Amazon.com (USD)
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STAR_PRODUCTS.map((prod) => {
            const list = region === "ES" && isLive ? liveByQuery[prod.queryES] || [] : [];
            const liveItem = list[0] || null;
            const inStockAlt =
              liveItem?.is_out_of_stock
                ? list.find((a) => a.in_stock && !a.is_out_of_stock && a.asin !== liveItem.asin) ||
                  null
                : null;
            const imgUrl =
              region === "ES" && isLive
                ? liveItem?.image_large_url || liveItem?.image_medium_url || null
                : null;
            const showLivePrice = Boolean(region === "ES" && isLive && liveItem?.price_display);
            const primaryUrl =
              (region === "ES" && isLive && liveItem?.detail_page_url) ||
              buildAmazonAffiliateUrl(
                { queryES: prod.queryES, queryUS: prod.queryUS },
                region
              );
            const hasArticle = publishedSet.has(prod.articleSlug);

            return (
              <div
                key={prod.id}
                className="flex flex-col justify-between rounded-3xl border border-[#100d0c]/14 bg-[#f6efe9]/55 p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#c8101a]"
              >
                <div>
                  {imgUrl ? (
                    <a
                      href={primaryUrl}
                      rel="nofollow sponsored noopener noreferrer"
                      target="_blank"
                      className="mb-4 flex h-44 w-full items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-white p-3"
                    >
                      <img
                        src={imgUrl}
                        alt={liveItem?.title || prod.name}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                      />
                    </a>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex rounded-full bg-[#0a2a9c] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                      {prod.badge}
                    </span>
                    {showLivePrice && liveItem?.in_stock && !liveItem.is_out_of_stock && (
                      <span className="inline-flex rounded-full bg-[#1e7a48]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#1e7a48]">
                        ✓ En stock
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-[19px] font-black leading-snug text-[#100d0c]">
                    {prod.name}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#100d0c]/80">
                    {prod.tagline}
                  </p>
                  <p className="mt-3 font-mono text-[11px] font-bold text-[#100d0c]/70">
                    {prod.specs}
                  </p>

                  {/* Strict Hybrid Mode: EUR live pricing ONLY in ES when live === true */}
                  {showLivePrice && liveItem && (
                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="font-mono text-[22px] font-black text-[#100d0c]">
                        {liveItem.price_display}
                      </span>
                      {liveItem.list_price_display &&
                        liveItem.list_price_display !== liveItem.price_display && (
                          <span className="font-mono text-[12px] text-[#100d0c]/50 line-through">
                            {liveItem.list_price_display}
                          </span>
                        )}
                      {typeof liveItem.savings_percentage === "number" &&
                        liveItem.savings_percentage > 0 && (
                          <span className="rounded-full bg-[#1e7a48] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                            -{liveItem.savings_percentage}%
                          </span>
                        )}
                    </div>
                  )}

                  {region === "ES" && isLive && liveItem?.is_out_of_stock && (
                    <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-[12px] text-amber-900">
                      <p className="font-bold">Temporalmente sin stock</p>
                      {inStockAlt && (
                        <a
                          href={inStockAlt.detail_page_url || primaryUrl}
                          rel="nofollow sponsored noopener noreferrer"
                          target="_blank"
                          className="mt-1 block font-bold text-[#c8101a] underline"
                        >
                          Ver alternativa en stock →
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-2.5">
                  <a
                    href={primaryUrl}
                    rel="nofollow sponsored noopener noreferrer"
                    target="_blank"
                    className="inline-flex min-h-[42px] w-full items-center justify-center rounded-full bg-[#c8101a] px-4 text-[13px] font-black text-white transition hover:bg-[#a90c15]"
                  >
                    {showLivePrice && liveItem?.price_display
                      ? `Ver oferta · ${liveItem.price_display}`
                      : `Ver en ${region === "ES" ? "Amazon.es" : "Amazon.com"}`}
                  </a>
                  {hasArticle && (
                    <Link
                      href={`/${prod.articleSlug}/`}
                      className="block text-center font-mono text-[11px] font-bold text-[#100d0c]/75 underline decoration-[#100d0c]/30 underline-offset-4 hover:text-[#c8101a]"
                    >
                      Leer análisis completo →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {latestTimestamp && (
          <p className="mt-5 font-mono text-[11px] text-[#100d0c]/55">
            Precios y disponibilidad en Amazon.es actualizados el {latestTimestamp} CET (pueden
            variar). Enlaces de afiliado sin coste extra para ti.
          </p>
        )}
      </div>
    </section>
  );
}
