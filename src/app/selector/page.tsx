import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import DoorbellToolsSuite from "@/components/DoorbellToolsSuite";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Selector Interactivo de Timbres y Videoporteros — ${SITE_NAME}`,
  description:
    "Encuentra el timbre inteligente, mirilla digital o videoportero compatible con tu instalación, conectividad, alimentación eléctrica, almacenamiento y presupuesto.",
  alternates: { canonical: `${SITE_URL}/selector/` },
};

export default function SelectorPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return (
    <div className="pb-16 pt-28 md:pt-32">
      <div className="wrap max-w-[1200px]">
        <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
          Herramienta Interactiva
        </span>
        <h1 className="ravel-h mt-4 text-[clamp(34px,5.2vw,64px)]">
          Selector de timbre y videoportero.
        </h1>
        <p className="mt-4 max-w-2xl text-[18px] text-[#100d0c]/80">
          Indica el tipo de inmueble, conexión, alimentación, si deseas evitar cuotas mensuales y
          tu rango de presupuesto para obtener los modelos reales de Amazon más compatibles.
        </p>
      </div>
      <DoorbellToolsSuite initialTab="selector" publishedSlugs={publishedSlugs} compactHeader />
    </div>
  );
}
