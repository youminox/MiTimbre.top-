import "server-only";
import fs from "node:fs";
import path from "node:path";
import type {
  ArticleCardDTO,
  ArticleData,
  SeoStatus,
  TransactionalSubtype,
} from "./types";

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");
const INDEX_FILE = path.join(process.cwd(), "data", "article-index.json");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const MAX_IMAGE_BYTES = 100 * 1024;

let cachedRawIndex: ArticleCardDTO[] | null = null;

function formatTodayISO(now: Date = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isArticlePublished(
  article: { seoStatus: SeoStatus; releaseAt: string },
  now: Date = new Date()
): boolean {
  const todayISO = formatTodayISO(now);
  if (article.seoStatus === "indexed") return true;

  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(pauseUntil) && todayISO < pauseUntil) {
    return false;
  }

  return article.seoStatus === "vault" && Boolean(article.releaseAt) && todayISO >= article.releaseAt;
}

export function hasValidLocalWebp(imgPath: string | null | undefined): boolean {
  if (!imgPath || !imgPath.startsWith("/images/articles/") || !imgPath.endsWith(".webp")) {
    return false;
  }
  const full = path.join(PUBLIC_DIR, imgPath.replace(/^\/+/, ""));
  if (!fs.existsSync(full)) return false;
  try {
    const stat = fs.statSync(full);
    return stat.size > 0 && stat.size < MAX_IMAGE_BYTES;
  } catch {
    return false;
  }
}

function normalizeIndexEntry(a: Partial<ArticleData> & { slug: string }): ArticleCardDTO {
  const releaseAt = a.releaseAt || "2026-12-30";
  const isTx = a.type === "transactional";
  const validImage =
    isTx && a.requiresImage && hasValidLocalWebp(a.image) ? (a.image as string) : null;

  return {
    slug: a.slug,
    type: isTx ? "transactional" : "informational",
    transactionalSubtype: isTx
      ? ((a.transactionalSubtype as TransactionalSubtype) || "top-ranking")
      : null,
    cluster: a.cluster || "videotimbres-inteligentes-bateria",
    title: a.title || a.slug,
    metaDescription: a.metaDescription || "",
    primaryKeyword: a.primaryKeyword || a.title || a.slug,
    wordCount: a.wordCount || 0,
    requiresImage: Boolean(a.requiresImage && validImage),
    image: validImage,
    imageWidth: validImage ? a.imageWidth || 840 : null,
    imageHeight: validImage ? a.imageHeight || 560 : null,
    imageAlt: validImage ? a.imageAlt || a.title || a.slug : null,
    readTime: a.readTime || `${Math.max(4, Math.ceil((a.wordCount || 1100) / 210))} min de lectura`,
    seoStatus: a.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt,
    publishedAt: a.publishedAt || releaseAt,
    updatedAt: a.updatedAt || releaseAt,
  };
}

export function getAllArticleIndex(): ArticleCardDTO[] {
  if (process.env.NODE_ENV === "production" && cachedRawIndex) return cachedRawIndex;

  if (fs.existsSync(INDEX_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(INDEX_FILE, "utf8")) as ArticleCardDTO[];
      if (Array.isArray(raw) && raw.length > 0) {
        const normalized = raw.map((entry) => normalizeIndexEntry(entry));
        if (process.env.NODE_ENV === "production") cachedRawIndex = normalized;
        return normalized;
      }
    } catch {
      // fall through to folder scan
    }
  }

  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
  const list: ArticleCardDTO[] = [];
  for (const file of files) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8")) as ArticleData;
      if (data?.slug) list.push(normalizeIndexEntry(data));
    } catch {
      // skip invalid file
    }
  }
  if (process.env.NODE_ENV === "production") cachedRawIndex = list;
  return list;
}

export function getPublishedArticleIndex(now: Date = new Date()): ArticleCardDTO[] {
  return getAllArticleIndex()
    .filter((a) => isArticlePublished(a, now))
    .sort((a, b) => {
      if (a.releaseAt !== b.releaseAt) return b.releaseAt.localeCompare(a.releaseAt);
      if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
      return a.slug.localeCompare(b.slug);
    });
}

export function getPublishedArticlesByCluster(
  clusterId: string,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now).filter((a) => a.cluster === clusterId);
}

/**
 * Returns ONLY published transactional articles that have a verified local WebP image (< 100 KB).
 * Zero placeholders or imageless cards are ever returned for the Home visual gallery.
 */
export function getFeaturedTransactionalArticlesWithImages(
  limit = 20,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.type === "transactional" && a.requiresImage && Boolean(a.image))
    .sort((a, b) => {
      const rank = (s: TransactionalSubtype | null) =>
        s === "top-ranking" ? 0 : s === "single-product" ? 1 : 2;
      const diff = rank(a.transactionalSubtype) - rank(b.transactionalSubtype);
      if (diff !== 0) return diff;
      return a.slug.localeCompare(b.slug);
    })
    .slice(0, limit);
}

export function getFeaturedInformationalArticles(
  limit = 8,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.type === "informational")
    .slice(0, limit);
}

export function getArticleBySlug(slug: string): ArticleData | null {
  const safe = slug.replace(/[^a-z0-9-]/gi, "");
  if (!safe || safe !== slug) return null;
  const fp = path.join(ARTICLES_DIR, `${safe}.json`);
  if (!fs.existsSync(fp)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(fp, "utf8")) as ArticleData;
    const validImg =
      raw.type === "transactional" && raw.requiresImage && hasValidLocalWebp(raw.image)
        ? raw.image
        : null;
    return {
      ...raw,
      requiresImage: Boolean(raw.requiresImage && validImg),
      image: validImg,
      imageWidth: validImg ? raw.imageWidth || 840 : null,
      imageHeight: validImg ? raw.imageHeight || 560 : null,
      imageAlt: validImg ? raw.imageAlt || raw.title : null,
    };
  } catch {
    return null;
  }
}

export function getAllArticleSlugs(): string[] {
  return getAllArticleIndex().map((a) => a.slug);
}

export function getRelatedPublishedArticles(
  article: ArticleData,
  limit = 6,
  now: Date = new Date()
): ArticleCardDTO[] {
  const published = getPublishedArticleIndex(now).filter((a) => a.slug !== article.slug);
  const bySlug = new Map(published.map((a) => [a.slug, a]));
  const picked: ArticleCardDTO[] = [];
  const used = new Set<string>();

  for (const s of article.relatedSlugs || []) {
    const found = bySlug.get(s);
    if (found && !used.has(found.slug)) {
      picked.push(found);
      used.add(found.slug);
      if (picked.length >= limit) return picked;
    }
  }

  for (const item of published) {
    if (item.cluster === article.cluster && !used.has(item.slug)) {
      picked.push(item);
      used.add(item.slug);
      if (picked.length >= limit) return picked;
    }
  }

  for (const item of published) {
    if (!used.has(item.slug)) {
      picked.push(item);
      used.add(item.slug);
      if (picked.length >= limit) return picked;
    }
  }

  return picked;
}
