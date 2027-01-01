import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelDoorbellScrollFilm from "@/components/home/RavelDoorbellScrollFilm";
import RavelDoorbellShowcaseSection from "@/components/home/RavelDoorbellShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import DoorbellToolsSuite from "@/components/DoorbellToolsSuite";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Timbres Inteligentes, Videoporteros y Selector Interactivo`,
  description:
    "Plataforma en español especializada en timbres inteligentes, videoporteros 2 hilos, mirillas digitales e intercomunicadores. Selector interactivo y comparativas reales de Ring, Eufy, Tapo, Nest y Ezviz en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Timbres Inteligentes y Videoporteros Sin Cuota`,
    description:
      "Encuentra el timbre inalámbrico, videotimbre con cámara o videoportero WiFi ideal según tu puerta, voltaje, almacenamiento y presupuesto.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué timbre inteligente con cámara funciona sin pagar suscripción mensual?",
    a: "Los equipos con almacenamiento local evitan cuotas recurrentes: Eufy E340 (8 GB integrados o HomeBase S380), TP-Link Tapo D235 y D230S1 (microSD hasta 512 GB), Reolink PoE/WiFi (microSD 256 GB + NVR/ONVIF) y Aqara G4 (microSD en el repetidor interior).",
  },
  {
    q: "¿Qué diferencia hay entre un videotimbre WiFi y un videoportero de 2 hilos?",
    a: "El videotimbre WiFi sustituye el pulsador de la puerta y envía las alertas al móvil o pantalla Alexa/Google sin monitor fijo dedicado. El videoportero de 2 hilos incluye placa de calle robusta y monitor interior de 5\" a 7\" con apertura eléctrica directa para cerraderos 12V o motores de garaje.",
  },
  {
    q: "¿Puedo instalar un timbre inteligente si vivo en un departamento o piso de alquiler?",
    a: "Sí, tienes tres opciones sin obras: adaptadores de telefonillo comunitario (Ring Intercom o Nuki Opener), mirillas digitales WiFi que usan el agujero existente de la puerta (Ezviz DP2C, CP4 o Yale) y videotimbres a batería con soporte antirrobo de pinza sin taladrar.",
  },
  {
    q: "¿Sirven los mismos equipos para España y Latinoamérica?",
    a: "La mayoría operan con fuentes de 110–240V o baterías USB-C, aunque siempre debes confirmar si tu red eléctrica interior y transformador entregan 8–24V AC/DC compatibles. Todas nuestras guías integran enlaces directos a Amazon España (charlielingan-21) y Amazon USA/Latinoamérica (charlielingan-20).",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      <RavelDoorbellScrollFilm />
      <RavelDoorbellShowcaseSection />
      <DoorbellToolsSuite publishedSlugs={publishedSlugs} />
      <AmazonHomeShowcase publishedSlugs={publishedSlugs} />

      {/* Featured Visual Gallery: STRICTLY transactional articles with verified local WebP (< 100 KB) */}
      {featuredWithPhotos.length > 0 && (
        <section id="destacados-visuales" className="bg-[#ece0d8] py-20 md:py-24">
          <div className="wrap">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Análisis con Fotografía Real
                </span>
                <h2 className="ravel-h mt-4 text-[clamp(34px,5.2vw,68px)]">
                  Guías destacadas.
                </h2>
              </div>
              <Link href="/guias/" className="more shrink-0">
                Ver catálogo completo
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#100d0c]/12 bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#c8101a]"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image as string}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Comparativa"}
                      </span>
                      <h3 className="mt-2 text-[17px] font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {item.title}
                      </h3>
                    </div>
                    <span className="mt-4 font-mono text-[11px] font-bold text-[#c8101a]">
                      Leer comparativa →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8 Silo Clusters */}
      <section className="bg-white py-20 md:py-24">
        <div className="wrap">
          <div className="mb-10 max-w-2xl">
            <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              8 Categorías Especializadas
            </span>
            <h2 className="ravel-h mt-4 text-[clamp(34px,5vw,64px)]">
              Explora por sistema.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => {
              const cnt = countByCluster.get(c.id) || 0;
              return (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-3xl border border-[#100d0c]/12 bg-[#f6efe9] p-6 transition hover:-translate-y-1 hover:border-[#c8101a]"
                >
                  <div>
                    <span
                      className="inline-flex rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
                      style={{ backgroundColor: c.accentHex }}
                    >
                      {c.badge}
                    </span>
                    <h3 className="mt-4 text-[21px] font-black leading-tight text-[#100d0c] group-hover:text-[#c8101a]">
                      {c.shortName}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[14px] text-[#100d0c]/75">
                      {c.description}
                    </p>
                  </div>
                  <p className="mt-5 font-mono text-[11px] font-bold text-[#100d0c]/65">
                    {cnt} {cnt === 1 ? "guía activa" : "guías activas"} →
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Informational Guides */}
      {featuredInfos.length > 0 && (
        <section className="bg-[#f6efe9] py-20">
          <div className="wrap">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
                  Tendencias e Instalación
                </span>
                <h2 className="ravel-h mt-4 text-[clamp(32px,4.8vw,58px)]">
                  Guías técnicas recientes.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Ver todas las guías
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-2xl border border-[#100d0c]/12 bg-white p-5 transition hover:border-[#c8101a]"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7a4a00]">
                      Guía Práctica
                    </span>
                    <h3 className="mt-2 text-[17px] font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                      {info.title}
                    </h3>
                  </div>
                  <span className="mt-4 font-mono text-[11px] font-bold text-[#100d0c]/60">
                    {info.readTime} →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Home FAQs */}
      <section className="bg-[#ece0d8] py-20">
        <div className="wrap max-w-[900px]">
          <h2 className="ravel-h mb-8 text-[clamp(32px,4.5vw,56px)]">
            Preguntas frecuentes.
          </h2>
          <div className="space-y-3">
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="rounded-2xl border border-[#100d0c]/14 bg-white p-6 open:border-[#c8101a]"
              >
                <summary className="cursor-pointer list-none text-[18px] font-black text-[#100d0c]">
                  {faq.q}
                </summary>
                <p className="mt-3 text-[16px] leading-relaxed text-[#100d0c]/85">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
