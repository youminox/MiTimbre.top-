import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  getRelatedPublishedArticles,
  isArticlePublished,
} from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import ArticleLayout from "@/components/ArticleLayout";

export const revalidate = 86400;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return {
      title: `Página no encontrada — ${SITE_NAME}`,
      robots: { index: false, follow: false },
    };
  }

  const published = isArticlePublished(article);
  const canonical = `${SITE_URL}/${article.slug}/`;
  const hasImg = Boolean(article.requiresImage && article.image);

  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical },
    robots: published ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "article",
      locale: "es_ES",
      url: canonical,
      title: article.title,
      description: article.metaDescription,
      publishedTime: article.publishedAt || article.releaseAt,
      modifiedTime: article.updatedAt || article.releaseAt,
      ...(hasImg && article.image
        ? {
            images: [
              {
                url: `${SITE_URL}${article.image}`,
                width: article.imageWidth || 840,
                height: article.imageHeight || 560,
                alt: article.imageAlt || article.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: hasImg ? "summary_large_image" : "summary",
      title: article.title,
      description: article.metaDescription,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const published = isArticlePublished(article);
  const related = getRelatedPublishedArticles(article, 6);

  return <ArticleLayout article={article} related={related} isPublished={published} />;
}
