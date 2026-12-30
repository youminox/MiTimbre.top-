import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio HTML — ${SITE_DOMAIN}`,
  description: `Índice estructurado de todas las páginas, categorías, herramientas interactivas y artículos publicados en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="wrap max-w-[1100px]">
        <h1 className="ravel-h text-[clamp(34px,5vw,60px)]">Mapa del Sitio.</h1>
        <p className="mt-4 max-w-2xl text-[17px] text-[#100d0c]/80">
          Acceso HTML directo a las páginas clave, las 8 categorías y únicamente las{" "}
          <strong>{published.length}</strong> guías y comparativas activas hoy en {SITE_DOMAIN}.
        </p>

        <section className="mt-10 rounded-3xl border border-[#100d0c]/12 bg-white p-7">
          <h2 className="text-[22px] font-black">Secciones principales y herramientas</h2>
          <ul className="mt-4 grid gap-2 text-[15px] md:grid-cols-3">
            <li><Link href="/" className="underline hover:text-[#c8101a]">Inicio</Link></li>
            <li><Link href="/selector/" className="underline hover:text-[#c8101a]">Selector Interactivo</Link></li>
            <li><Link href="/calculadora-instalacion/" className="underline hover:text-[#c8101a]">Calculadora Voltios y Cable</Link></li>
            <li><Link href="/comparador-suscripciones/" className="underline hover:text-[#c8101a]">Comparador Sin Cuota</Link></li>
            <li><Link href="/guias/" className="underline hover:text-[#c8101a]">Todas las Guías</Link></li>
            <li><Link href="/carlos-eden-lingan-borja/" className="underline hover:text-[#c8101a]">Propietario Editorial</Link></li>
            <li><Link href="/sobre-nosotros/" className="underline hover:text-[#c8101a]">Sobre Nosotros</Link></li>
            <li><Link href="/aviso-afiliados-amazon/" className="underline hover:text-[#c8101a]">Aviso de Afiliados</Link></li>
            <li><Link href="/politica-de-privacidad/" className="underline hover:text-[#c8101a]">Política de Privacidad</Link></li>
            <li><Link href="/terminos-y-condiciones/" className="underline hover:text-[#c8101a]">Términos y Condiciones</Link></li>
            <li><Link href="/aviso-legal/" className="underline hover:text-[#c8101a]">Aviso Legal</Link></li>
          </ul>
        </section>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {CLUSTERS.map((c) => {
            const items = published.filter((a) => a.cluster === c.id);
            return (
              <section
                key={c.id}
                className="rounded-3xl border border-[#100d0c]/12 bg-white p-6"
              >
                <h2 className="text-[20px] font-black">
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                    {c.name} ({items.length})
                  </Link>
                </h2>
                {items.length > 0 ? (
                  <ul className="mt-4 space-y-2 text-[14px]">
                    {items.map((a) => (
                      <li key={a.slug}>
                        <Link
                          href={`/${a.slug}/`}
                          className="text-[#100d0c]/85 underline decoration-[#100d0c]/20 underline-offset-4 hover:text-[#c8101a]"
                        >
                          {a.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-[13px] text-[#100d0c]/60">Sin artículos activos hoy.</p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
