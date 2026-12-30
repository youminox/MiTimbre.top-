import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import DoorbellToolsSuite from "@/components/DoorbellToolsSuite";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Comparador de Suscripción vs Almacenamiento Local — ${SITE_NAME}`,
  description:
    "Calcula el gasto real a 1, 3 y 5 años entre timbres con cuota mensual (Ring Home, Nest Aware) frente a alternativas locales sin suscripción (Eufy, Tapo, Reolink).",
  alternates: { canonical: `${SITE_URL}/comparador-suscripciones/` },
};

export default function ComparadorSuscripcionesPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return (
    <div className="pb-16 pt-28 md:pt-32">
      <div className="wrap max-w-[1200px]">
        <span className="inline-flex rounded-full bg-[#7a4a00] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
          Costo Total Real
        </span>
        <h1 className="ravel-h mt-4 text-[clamp(34px,5.2vw,64px)]">
          Suscripción vs local sin cuota.
        </h1>
        <p className="mt-4 max-w-2xl text-[18px] text-[#100d0c]/80">
          Visualiza cuánto terminas pagando en hardware y cuotas en la nube a lo largo de los años
          frente a modelos con tarjeta microSD o base doméstica.
        </p>
      </div>
      <DoorbellToolsSuite initialTab="suscripciones" publishedSlugs={publishedSlugs} compactHeader />
    </div>
  );
}
