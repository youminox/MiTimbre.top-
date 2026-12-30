import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import DoorbellToolsSuite from "@/components/DoorbellToolsSuite";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Transformador 8–24V y Cable 2 Hilos — ${SITE_NAME}`,
  description:
    "Comprueba si tu transformador actual soporta un videotimbre cableado (Ring, Nest, Reolink o Eufy) y calcula la sección de cable recomendada por distancia.",
  alternates: { canonical: `${SITE_URL}/calculadora-instalacion/` },
};

export default function CalculadoraInstalacionPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return (
    <div className="pb-16 pt-28 md:pt-32">
      <div className="wrap max-w-[1200px]">
        <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
          Cálculo Eléctrico
        </span>
        <h1 className="ravel-h mt-4 text-[clamp(34px,5.2vw,64px)]">
          Calculadora de voltios y cable.
        </h1>
        <p className="mt-4 max-w-2xl text-[18px] text-[#100d0c]/80">
          Verifica voltaje AC, potencia en VA, caída de tensión por metros y requisitos para
          cerradero eléctrico o portón de contacto seco antes de instalar tu equipo.
        </p>
      </div>
      <DoorbellToolsSuite initialTab="instalacion" publishedSlugs={publishedSlugs} compactHeader />
    </div>
  );
}
