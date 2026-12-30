import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} — Propietario y Responsable Editorial de ${SITE_DOMAIN}`,
  description:
    `Conoce a ${LEGAL_OWNER.name} (${LEGAL_OWNER.shortName}), fundador y propietario legal de ${SITE_DOMAIN}. Propósito editorial, contacto directo y trayectoria empresarial.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    title: `${LEGAL_OWNER.name} — ${SITE_DOMAIN}`,
    description:
      `Perfil oficial del propietario legal, fundador y responsable editorial de ${SITE_DOMAIN}.`,
  },
};

export default function OwnerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/carlos-eden-lingan-borja/#profile`,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        name: `${LEGAL_OWNER.name} — ${SITE_NAME}`,
        inLanguage: "es",
        mainEntity: {
          "@id": `${SITE_URL}/carlos-eden-lingan-borja/#person`,
        },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/carlos-eden-lingan-borja/#person`,
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        email: `mailto:${LEGAL_OWNER.email}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Lima",
          addressCountry: "PE",
        },
        sameAs: [LEGAL_OWNER.officialSite],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className="pb-24 pt-28 md:pt-32">
        <div className="wrap max-w-[920px]">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Titularidad Legal y E-E-A-T
          </span>

          <h1 className="ravel-h mt-4 text-[clamp(34px,5.4vw,66px)]">
            {LEGAL_OWNER.name}.
          </h1>

          <p className="mt-5 text-[20px] leading-relaxed text-[#100d0c]/85">
            Propietario legal, fundador y responsable editorial de <strong>{SITE_DOMAIN}</strong>,
            domiciliado en {LEGAL_OWNER.address}.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <section className="rounded-3xl border border-[#100d0c]/14 bg-white p-7 shadow-sm">
              <h2 className="text-[24px] font-black tracking-tight text-[#100d0c]">
                Sobre {LEGAL_OWNER.shortName}: Trayectoria Empresarial y Propósito de {SITE_DOMAIN}
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-[#100d0c]/85">
                Soy {LEGAL_OWNER.shortName} ({LEGAL_OWNER.name}), y creé{" "}
                <strong>{SITE_DOMAIN}</strong> porque elegir un timbre inteligente, un videoportero
                de 2 hilos o una mirilla digital se ha vuelto innecesariamente confuso: abundan
                transformadores incompatibles, costos ocultos en suscripciones mensuales y guías
                superficiales que no explican qué funciona realmente en casas, departamentos u
                oficinas.
              </p>
              <p className="mt-3 text-[16px] leading-relaxed text-[#100d0c]/85">
                Nuestro objetivo es darte comparativas honestas, fichas técnicas reales de Amazon y
                herramientas prácticas para que instales el equipo adecuado a la primera, evitando
                devoluciones y cuotas recurrentes innecesarias.
              </p>
            </section>

            <section className="flex flex-col justify-between rounded-3xl bg-[#100d0c] p-7 text-[#ece0d8]">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]/65">
                  Contacto Directo y Transparencia
                </p>
                <h2 className="mt-2 text-[24px] font-black tracking-tight">
                  ¿Tienes dudas o consultas editoriales?
                </h2>
                <p className="mt-3 text-[16px] leading-relaxed text-[#ece0d8]/85">
                  Si necesitas corregir un dato técnico, tienes consultas sobre compatibilidad de tu
                  instalación o asuntos legales relacionados con {SITE_DOMAIN}, puedes escribirme
                  directamente a:
                </p>
                <p className="mt-4">
                  <a
                    href={`mailto:${LEGAL_OWNER.email}`}
                    className="font-mono text-[17px] font-bold text-white underline decoration-[#c8101a] decoration-2 underline-offset-4 hover:text-[#ece0d8]"
                  >
                    {LEGAL_OWNER.email}
                  </a>
                </p>
              </div>
              <div className="mt-6 border-t border-[#ece0d8]/15 pt-5 text-[14px] text-[#ece0d8]/80">
                Ubicación editorial: <strong>{LEGAL_OWNER.address}</strong>
              </div>
            </section>
          </div>

          <section className="mt-8 rounded-3xl border border-[#100d0c]/14 bg-[#f6efe9] p-7 md:p-9">
            <h2 className="text-[26px] font-black tracking-tight text-[#100d0c]">
              Respaldo Empresarial y Proyectos
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#100d0c]/85">
              La gestión editorial, tecnológica y de calidad de {SITE_DOMAIN} se apoya en mi
              experiencia liderando e impulsando iniciativas empresariales como{" "}
              <strong>You Minox</strong>, <strong>Venzzio</strong> y <strong>Proflimsa</strong>,
              además de mi sitio oficial personal en{" "}
              <a
                href={LEGAL_OWNER.officialSite}
                className="font-black text-[#0a2a9c] underline decoration-2 underline-offset-4 hover:text-[#c8101a]"
              >
                charlielingan.com
              </a>
              .
            </p>
          </section>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/selector/" className="btn">
              Probar Selector Interactivo
            </Link>
            <Link href="/sobre-nosotros/" className="more">
              Ver metodología editorial
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
