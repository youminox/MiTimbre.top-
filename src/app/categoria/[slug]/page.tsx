import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_NAME, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ pagina?: string }>;
}

export function generateStaticParams() {
  return CLUSTERS.map((c) => ({ slug: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cluster = getClusterById(slug);
  if (!cluster) return { title: `Categoría no encontrada — ${SITE_NAME}` };
  const canonical = `${SITE_URL}/categoria/${cluster.id}/`;
  return {
    title: `${cluster.name} — ${SITE_NAME}`,
    description: cluster.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "es_ES",
      url: canonical,
      title: `${cluster.name} — ${SITE_NAME}`,
      description: cluster.description,
    },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const cluster = getClusterById(slug);
  if (!cluster) notFound();

  const page = Math.max(1, Number.parseInt(sp?.pagina || "1", 10) || 1);
  const articles = getPublishedArticlesByCluster(cluster.id);

  return (
    <ClusterHubView
      cluster={cluster}
      heading={cluster.name}
      description={cluster.description}
      articles={articles}
      basePath={`/categoria/${cluster.id}/`}
      currentPage={page}
    />
  );
}
