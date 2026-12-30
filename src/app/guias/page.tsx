import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas — ${SITE_NAME}`,
  description:
    "Explora todas las comparativas de timbres inteligentes, análisis de videoporteros, mirillas digitales y guías técnicas de instalación publicadas en MiTimbre.top.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

interface Props {
  searchParams: Promise<{ pagina?: string }>;
}

export default async function GuiasPage({ searchParams }: Props) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp?.pagina || "1", 10) || 1);
  const articles = getPublishedArticleIndex();

  return (
    <ClusterHubView
      heading="Todas las guías y comparativas"
      description="Catálogo completo indexado en español con análisis por modelo, comparativas cara a cara, rankings por presupuesto y guías de instalación eléctrica y compatibilidad."
      articles={articles}
      basePath="/guias/"
      currentPage={page}
    />
  );
}
