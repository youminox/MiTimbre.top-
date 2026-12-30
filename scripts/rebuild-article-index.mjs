#!/usr/bin/env node
/**
 * Rebuilds lightweight server-only data/article-index.json from src/content/articles/*.json
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_FILE = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");

fs.mkdirSync(path.dirname(INDEX_FILE), { recursive: true });

function validWebp(imgPath) {
  if (!imgPath || !imgPath.startsWith("/images/articles/") || !imgPath.endsWith(".webp")) return false;
  const fp = path.join(PUBLIC_DIR, imgPath.replace(/^\/+/, ""));
  if (!fs.existsSync(fp)) return false;
  const sz = fs.statSync(fp).size;
  return sz > 0 && sz < 100 * 1024;
}

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const index = [];
for (const file of files) {
  const data = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  const hasImg = data.type === "transactional" && data.requiresImage && validWebp(data.image);
  index.push({
    slug: data.slug,
    type: data.type,
    transactionalSubtype: data.transactionalSubtype ?? null,
    cluster: data.cluster,
    title: data.title,
    metaDescription: data.metaDescription,
    primaryKeyword: data.primaryKeyword,
    wordCount: data.wordCount || 0,
    requiresImage: Boolean(data.requiresImage && hasImg),
    image: hasImg ? data.image : null,
    imageWidth: hasImg ? data.imageWidth || 840 : null,
    imageHeight: hasImg ? data.imageHeight || 560 : null,
    imageAlt: hasImg ? data.imageAlt || data.title : null,
    readTime: data.readTime,
    seoStatus: data.seoStatus,
    releaseAt: data.releaseAt,
    publishedAt: data.publishedAt || data.releaseAt,
    updatedAt: data.updatedAt || data.releaseAt,
  });
}

fs.writeFileSync(INDEX_FILE, JSON.stringify(index, null, 0) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} articles.`);
