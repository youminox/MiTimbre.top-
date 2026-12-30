"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  SELECTOR_PRODUCTS,
  SUBSCRIPTION_COMPARE_MODELS,
  type BudgetTier,
  type ConnectivityType,
  type InstallType,
  type PowerType,
  type StorageType,
} from "@/lib/doorbell-tools-data";
import {
  REGION_EVENT,
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import { TOOL_TAB_EVENT, type DoorbellToolTab } from "@/lib/chat-constants";

interface Props {
  initialTab?: DoorbellToolTab;
  publishedSlugs?: string[];
  compactHeader?: boolean;
}

export default function DoorbellToolsSuite({
  initialTab = "selector",
  publishedSlugs = [],
  compactHeader = false,
}: Props) {
  const [tab, setTab] = useState<DoorbellToolTab>(initialTab);
  const [region, setRegion] = useState<AmazonRegion>("ES");

  // Selector state (5 requested criteria)
  const [install, setInstall] = useState<InstallType>("casa");
  const [connectivity, setConnectivity] = useState<ConnectivityType | "todas">("todas");
  const [power, setPower] = useState<PowerType | "todas">("todas");
  const [storage, setStorage] = useState<StorageType | "todas">("todas");
  const [budget, setBudget] = useState<BudgetTier | "todas">("todas");

  // Transformer & Cable Calculator state
  const [voltage, setVoltage] = useState<"8" | "12" | "16" | "24">("12");
  const [vaRating, setVaRating] = useState<number>(15);
  const [distanceM, setDistanceM] = useState<number>(25);
  const [lockType, setLockType] = useState<"cerradero" | "cancela">("cerradero");

  // Subscription TCO Comparator state
  const [years, setYears] = useState<1 | 3 | 5>(3);

  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    const onTab = (ev: Event) => {
      const custom = ev as CustomEvent<{ tab: DoorbellToolTab }>;
      if (custom.detail?.tab) setTab(custom.detail.tab);
    };
    window.addEventListener(REGION_EVENT, onRegion);
    window.addEventListener(TOOL_TAB_EVENT, onTab);
    return () => {
      window.removeEventListener(REGION_EVENT, onRegion);
      window.removeEventListener(TOOL_TAB_EVENT, onTab);
    };
  }, []);

  const recommendations = useMemo(() => {
    return SELECTOR_PRODUCTS.map((p) => {
      let score = 0;
      if (p.installs.includes(install)) score += 35;
      if (connectivity === "todas" || p.connectivity.includes(connectivity)) score += 20;
      if (power === "todas" || p.powers.includes(power)) score += 20;
      if (storage === "todas" || p.storage === storage) score += 15;
      if (budget === "todas" || p.budget === budget) score += 10;
      return { product: p, score };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [install, connectivity, power, storage, budget]);

  const calcResult = useMemo(() => {
    const v = Number(voltage);
    const compatibleVoltage = v >= 16 && vaRating >= 20;
    const cableSection =
      distanceM <= 20
        ? "0.75 mm² (AWG 18–20)"
        : distanceM <= 50
          ? "1.0 mm² (AWG 16–18)"
          : "1.5 mm² (AWG 14–16) o UTP Cat6";
    const lockAdvice =
      lockType === "cerradero"
        ? "Usa fuente de 12V AC/DC independiente si el cerradero consume más de 700 mA."
        : "Conecta la cancela/portón al relé de contacto seco (NO/COM) sin meter 220V/110V al monitor.";
    return {
      status: compatibleVoltage
        ? "Compatible con videotimbres cableados modernos (Ring/Nest/Reolink/Eufy)"
        : v === 12
          ? "Suficiente para videoporteros 2 hilos, pero justo para videotimbres 16–24V AC"
          : "Voltaje o potencia insuficientes: se recomienda actualizar transformador",
      isOk: compatibleVoltage,
      cableSection,
      lockAdvice,
    };
  }, [voltage, vaRating, distanceM, lockType]);

  return (
    <section
      id="selector"
      className={compactHeader ? "py-10" : "bg-[#f6efe9] py-20 md:py-28"}
    >
      <div className="wrap">
        {!compactHeader && (
          <div className="mb-10 max-w-3xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Suite Interactiva MiTimbre.top
            </span>
            <h2 className="ravel-h mt-4 text-[clamp(36px,5.6vw,74px)]">
              Elige sin equivocarte.
            </h2>
            <p className="mt-4 max-w-2xl text-[18px] text-[#100d0c]/80">
              Filtra equipos reales de Amazon según tu puerta, conexión, corriente, almacenamiento
              y presupuesto, o calcula voltios y costes de suscripción antes de comprar.
            </p>
          </div>
        )}

        {/* Tool Tabs */}
        <div className="mb-8 flex flex-wrap gap-3">
          {(
            [
              { id: "selector", label: "1. Selector de Timbre / Videoportero" },
              { id: "instalacion", label: "2. Calculadora Voltios y Cable" },
              { id: "suscripciones", label: "3. Comparador Sin Cuota vs Nube" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[48px] rounded-full px-5 text-[15px] font-black tracking-tight transition ${
                tab === t.id
                  ? "bg-[#c8101a] text-white shadow-md"
                  : "border border-[#100d0c]/20 bg-white text-[#100d0c] hover:border-[#c8101a]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TOOL 1: INTERACTIVE SELECTOR */}
        {tab === "selector" && (
          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm md:p-9">
            <div className="grid gap-4 md:grid-cols-5">
              <label className="block space-y-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                  Instalación
                </span>
                <select
                  value={install}
                  onChange={(e) => setInstall(e.target.value as InstallType)}
                  className="w-full rounded-xl border border-[#100d0c]/20 bg-[#f6efe9] px-3 py-3 text-[15px] font-semibold"
                >
                  <option value="casa">Casa o Chalet</option>
                  <option value="piso-mirilla">Depto / Piso (Mirilla)</option>
                  <option value="piso-telefonillo">Depto / Piso (Telefonillo)</option>
                  <option value="oficina">Oficina o Consultorio</option>
                  <option value="cancela">Cancela / Exterior</option>
                </select>
              </label>

              <label className="block space-y-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                  Conectividad
                </span>
                <select
                  value={connectivity}
                  onChange={(e) => setConnectivity(e.target.value as ConnectivityType | "todas")}
                  className="w-full rounded-xl border border-[#100d0c]/20 bg-[#f6efe9] px-3 py-3 text-[15px] font-semibold"
                >
                  <option value="todas">Cualquiera</option>
                  <option value="wifi">WiFi 2.4 / 5 GHz</option>
                  <option value="poe">Ethernet PoE</option>
                  <option value="2hilos">Bus 2 Hilos</option>
                  <option value="rf">RF sin internet</option>
                  <option value="homekit">Apple HomeKit / Matter</option>
                </select>
              </label>

              <label className="block space-y-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                  Alimentación
                </span>
                <select
                  value={power}
                  onChange={(e) => setPower(e.target.value as PowerType | "todas")}
                  className="w-full rounded-xl border border-[#100d0c]/20 bg-[#f6efe9] px-3 py-3 text-[15px] font-semibold"
                >
                  <option value="todas">Cualquiera</option>
                  <option value="bateria">Batería recargable</option>
                  <option value="cableado">Cableado existente</option>
                  <option value="transformador">Transformador DIN / Enchufe</option>
                  <option value="solar">Panel solar</option>
                  <option value="cinetico">Cinético sin pilas</option>
                </select>
              </label>

              <label className="block space-y-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                  Almacenamiento
                </span>
                <select
                  value={storage}
                  onChange={(e) => setStorage(e.target.value as StorageType | "todas")}
                  className="w-full rounded-xl border border-[#100d0c]/20 bg-[#f6efe9] px-3 py-3 text-[15px] font-semibold"
                >
                  <option value="todas">Cualquiera</option>
                  <option value="local">Local sin cuota</option>
                  <option value="nube">Nube con IA opcional</option>
                  <option value="audio">Solo audio / timbre</option>
                </select>
              </label>

              <label className="block space-y-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                  Presupuesto
                </span>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value as BudgetTier | "todas")}
                  className="w-full rounded-xl border border-[#100d0c]/20 bg-[#f6efe9] px-3 py-3 text-[15px] font-semibold"
                >
                  <option value="todas">Cualquiera</option>
                  <option value="economico">&lt; 65 € / $</option>
                  <option value="medio">65 – 150 € / $</option>
                  <option value="alto">&gt; 150 € / $</option>
                </select>
              </label>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {recommendations.map(({ product, score }) => {
                const esUrl = buildAmazonAffiliateUrl(product, "ES");
                const usUrl = buildAmazonAffiliateUrl(product, "US");
                const primaryUrl = region === "ES" ? esUrl : usUrl;
                const secondaryUrl = region === "ES" ? usUrl : esUrl;
                const isPublished = publishedSet.has(product.articleSlug);

                return (
                  <div
                    key={product.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#100d0c]/12 bg-[#ece0d8]/45 p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="rounded-full bg-[#0a2a9c] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white">
                          {product.highlight}
                        </span>
                        <span className="font-mono text-[12px] font-bold text-[#c8101a]">
                          {score}% afinidad
                        </span>
                      </div>
                      <h3 className="mt-3 text-[22px] font-black leading-tight tracking-tight">
                        {product.name}
                      </h3>
                      <p className="mt-2 text-[15px] text-[#100d0c]/80">{product.summary}</p>
                      <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] font-bold">
                        <span className="rounded-md bg-white px-2.5 py-1 text-[#100d0c]">
                          {product.resolution}
                        </span>
                        <span className="rounded-md bg-white px-2.5 py-1 text-[#7a4a00]">
                          {region === "ES" ? product.priceRangeES : product.priceRangeUS}
                        </span>
                        <span className="rounded-md bg-white px-2.5 py-1 text-[#0a2a9c]">
                          {product.monthlyFeeUsd === 0
                            ? "0 €/mes"
                            : `~$${product.monthlyFeeUsd}/mes nube`}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <a
                        href={primaryUrl}
                        rel="nofollow sponsored"
                        target="_blank"
                        className="inline-flex min-h-[42px] items-center rounded-full bg-[#c8101a] px-4 text-[14px] font-black text-white hover:bg-[#a90c15]"
                      >
                        Ver en {region === "ES" ? "Amazon.es" : "Amazon.com"}
                      </a>
                      <a
                        href={secondaryUrl}
                        rel="nofollow sponsored"
                        target="_blank"
                        className="inline-flex min-h-[42px] items-center rounded-full border border-[#100d0c]/25 bg-white px-4 text-[13px] font-bold text-[#100d0c] hover:border-[#c8101a]"
                      >
                        {region === "ES" ? "Amazon USA" : "Amazon ES"}
                      </a>
                      {isPublished && (
                        <Link
                          href={`/${product.articleSlug}/`}
                          className="text-[14px] font-black underline decoration-2 underline-offset-4 hover:text-[#c8101a]"
                        >
                          Leer análisis
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TOOL 2: TRANSFORMER & CABLE CALCULATOR */}
        {tab === "instalacion" && (
          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm md:p-9">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <label className="block space-y-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                    Voltaje actual de tu transformador (AC)
                  </span>
                  <select
                    value={voltage}
                    onChange={(e) => setVoltage(e.target.value as "8" | "12" | "16" | "24")}
                    className="w-full rounded-xl border border-[#100d0c]/20 bg-[#f6efe9] px-3 py-3 text-[15px] font-semibold"
                  >
                    <option value="8">8V AC (Timbres antiguos)</option>
                    <option value="12">12V AC (Porteros clásicos)</option>
                    <option value="16">16V AC (Estándar videotimbre)</option>
                    <option value="24">24V AC (Recomendado Pro / Dual)</option>
                  </select>
                </label>

                <label className="block space-y-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                    Potencia aparente (VA): {vaRating} VA
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={40}
                    step={5}
                    value={vaRating}
                    onChange={(e) => setVaRating(Number(e.target.value))}
                    className="w-full accent-[#c8101a]"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                    Distancia placa exterior a monitor/cuadro: {distanceM} metros
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={120}
                    step={5}
                    value={distanceM}
                    onChange={(e) => setDistanceM(Number(e.target.value))}
                    className="w-full accent-[#0a2a9c]"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                    Tipo de apertura eléctrica
                  </span>
                  <select
                    value={lockType}
                    onChange={(e) => setLockType(e.target.value as "cerradero" | "cancela")}
                    className="w-full rounded-xl border border-[#100d0c]/20 bg-[#f6efe9] px-3 py-3 text-[15px] font-semibold"
                  >
                    <option value="cerradero">Cerradero peatonal 12V AC/DC</option>
                    <option value="cancela">Motor de portón / cancela (Contacto seco)</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-[#100d0c] p-6 text-[#ece0d8]">
                <div className="space-y-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${
                      calcResult.isOk ? "bg-[#1e7a48] text-white" : "bg-[#c8101a] text-white"
                    }`}
                  >
                    {calcResult.isOk ? "Apto para cableado" : "Revisar alimentación"}
                  </span>
                  <h3 className="text-[24px] font-black leading-tight">{calcResult.status}</h3>
                  <p className="text-[15px] text-[#ece0d8]/85">
                    <strong>Sección recomendada para {distanceM} m:</strong> {calcResult.cableSection}
                  </p>
                  <p className="text-[15px] text-[#ece0d8]/85">{calcResult.lockAdvice}</p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={buildAmazonAffiliateUrl(
                      { queryES: "transformador carril DIN 24V timbre", queryUS: "24V 40VA doorbell transformer" },
                      region
                    )}
                    rel="nofollow sponsored"
                    target="_blank"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#c8101a] px-5 text-[14px] font-black text-white hover:bg-[#a90c15]"
                  >
                    Ver transformador 24V en Amazon
                  </a>
                  <a
                    href={buildAmazonAffiliateUrl(
                      { queryES: "cable paralelo 2x1.5mm videoportero", queryUS: "18/2 doorbell wire pure copper" },
                      region
                    )}
                    rel="nofollow sponsored"
                    target="_blank"
                    className="inline-flex min-h-[44px] items-center rounded-full border border-[#ece0d8]/30 px-4 text-[13px] font-bold text-[#ece0d8] hover:border-[#ece0d8]"
                  >
                    Ver cable recomendado
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TOOL 3: SUBSCRIPTION TCO COMPARATOR */}
        {tab === "suscripciones" && (
          <div className="rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm md:p-9">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[16px] font-bold text-[#100d0c]">
                Costo total real (equipo + suscripción) a:
              </p>
              <div className="flex gap-2">
                {([1, 3, 5] as const).map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setYears(y)}
                    className={`rounded-full px-4 py-2 font-mono text-[13px] font-bold ${
                      years === y
                        ? "bg-[#0a2a9c] text-white"
                        : "border border-[#100d0c]/20 text-[#100d0c]"
                    }`}
                  >
                    {y} {y === 1 ? "año" : "años"}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b-2 border-[#100d0c]">
                    <th className="py-3 pr-4 font-black">Sistema / Ecosistema</th>
                    <th className="py-3 pr-4 font-black">Equipo aprox.</th>
                    <th className="py-3 pr-4 font-black">Cuota mensual</th>
                    <th className="py-3 pr-4 font-black">Total {years} {years === 1 ? "año" : "años"}</th>
                    <th className="py-3 font-black">Notas</th>
                  </tr>
                </thead>
                <tbody>
                  {SUBSCRIPTION_COMPARE_MODELS.map((m) => {
                    const total = m.hwPrice + m.monthlyUsd * 12 * years;
                    return (
                      <tr key={m.name} className="border-b border-[#100d0c]/10">
                        <td className="py-3.5 pr-4 font-bold">{m.name}</td>
                        <td className="py-3.5 pr-4 font-mono">{m.hwPrice} €/$</td>
                        <td className="py-3.5 pr-4 font-mono">
                          {m.monthlyUsd === 0 ? (
                            <span className="text-[#1e7a48]">0 €/$</span>
                          ) : (
                            `${m.monthlyUsd.toFixed(2)} €/$`
                          )}
                        </td>
                        <td className="py-3.5 pr-4 font-mono font-black text-[#c8101a]">
                          {total.toFixed(0)} €/$
                        </td>
                        <td className="py-3.5 text-[#100d0c]/75">{m.note}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
