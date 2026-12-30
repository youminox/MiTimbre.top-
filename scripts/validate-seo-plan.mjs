#!/usr/bin/env node
/**
 * Deep SEO & Anti-Cannibalization Audit over data/seo-plan.json (JSONL compact format: 1 object per line)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const EXPECTED_TOTAL = 300;
const EXPECTED_TX = 140;
const EXPECTED_INFO = 160;
const EXPECTED_IMAGES = 20;
const EXPECTED_DAY1 = 60;
const EXPECTED_SUBTYPES = {
  "top-ranking": 16,
  "single-product": 66,
  brand: 14,
  "product-type": 28,
  "vs-comparison": 16,
};

const VALID_CLUSTERS = [
  "videotimbres-inteligentes-bateria",
  "videotimbres-cableados-poe",
  "videoporteros-casas-2-hilos",
  "departamentos-mirillas-telefonillos",
  "timbres-inalambricos-sin-wifi",
  "intercomunicadores-oficinas-hogar",
  "monitores-pantallas-campanillas",
  "alimentacion-transformadores-accesorios",
];

const raw = fs.readFileSync(PLAN_PATH, "utf8").trim();
const plan = raw.startsWith("[")
  ? JSON.parse(raw)
  : raw.split("\n").filter(Boolean).map((l) => JSON.parse(l));

const errors = [];
const bySlug = new Map(plan.map((p) => [p.slug, p]));
const slugs = new Set();
const keywords = new Set();
const titles = new Set();
const descriptions = new Set();
const subtypeCounts = {};
const clusterDay1 = {};
const clusterTotal = {};

const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
const withImg = plan.filter((p) => p.requiresImage === true);
const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");

if (plan.length !== EXPECTED_TOTAL) errors.push(`Expected ${EXPECTED_TOTAL} total, got ${plan.length}`);
if (tx.length !== EXPECTED_TX) errors.push(`Expected ${EXPECTED_TX} TX, got ${tx.length}`);
if (info.length !== EXPECTED_INFO) errors.push(`Expected ${EXPECTED_INFO} INFO, got ${info.length}`);
if (withImg.length !== EXPECTED_IMAGES) errors.push(`Expected ${EXPECTED_IMAGES} images, got ${withImg.length}`);
if (indexed.length !== EXPECTED_DAY1) errors.push(`Expected ${EXPECTED_DAY1} Day-1 indexed, got ${indexed.length}`);

for (const item of plan) {
  if (!VALID_CLUSTERS.includes(item.cluster)) {
    errors.push(`Invalid cluster "${item.cluster}" on ${item.slug}`);
  }
  clusterTotal[item.cluster] = (clusterTotal[item.cluster] || 0) + 1;

  if (!/^[a-z0-9-]+$/.test(item.slug)) errors.push(`Invalid slug chars: ${item.slug}`);
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const kw = (item.primaryKeyword || "").trim().toLowerCase();
  if (!kw) errors.push(`Missing primaryKeyword: ${item.slug}`);
  if (keywords.has(kw)) errors.push(`Duplicate primaryKeyword "${kw}" on ${item.slug}`);
  keywords.add(kw);

  const t = (item.title || "").trim();
  if (titles.has(t)) errors.push(`Duplicate title: ${item.slug}`);
  titles.add(t);
  if (t.length < 40 || t.length > 70) {
    errors.push(`Title length out of range (${t.length}): ${item.slug} -> "${t}"`);
  }

  const desc = (item.metaDescription || "").trim();
  if (descriptions.has(desc)) errors.push(`Duplicate metaDescription: ${item.slug}`);
  descriptions.add(desc);
  if (desc.length < 120 || desc.length > 165) {
    errors.push(`Meta description length out of range (${desc.length}): ${item.slug}`);
  }

  if (item.type === "transactional") {
    if (!item.transactionalSubtype || !(item.transactionalSubtype in EXPECTED_SUBTYPES)) {
      errors.push(`Invalid transactionalSubtype on ${item.slug}: ${item.transactionalSubtype}`);
    } else {
      subtypeCounts[item.transactionalSubtype] = (subtypeCounts[item.transactionalSubtype] || 0) + 1;
    }
    if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length < 1) {
      errors.push(`Missing amazonBrandsModels on ${item.slug}`);
    }
  } else {
    if (item.transactionalSubtype !== null) {
      errors.push(`Informational item must have transactionalSubtype=null: ${item.slug}`);
    }
    if (item.requiresImage === true) {
      errors.push(`Informational item MUST NOT require image: ${item.slug}`);
    }
  }

  if (item.requiresImage === true) {
    if (item.seoStatus !== "indexed") errors.push(`requiresImage item MUST be indexed Day 1: ${item.slug}`);
    if (!item.uniqueVisualBrief || item.uniqueVisualBrief.length < 25) {
      errors.push(`Missing uniqueVisualBrief on ${item.slug}`);
    }
  }

  if (item.seoStatus === "indexed") {
    clusterDay1[item.cluster] = (clusterDay1[item.cluster] || 0) + 1;
  }

  for (const targetSlug of item.relatedClusterSlugs || []) {
    const target = bySlug.get(targetSlug);
    if (!target) {
      errors.push(`Broken relatedClusterSlugs ref "${targetSlug}" in ${item.slug}`);
      continue;
    }
    if (target.releaseAt > item.releaseAt) {
      errors.push(`Future vault link violation: ${item.slug} (${item.releaseAt}) -> ${targetSlug} (${target.releaseAt})`);
    }
  }
}

for (const [sub, exp] of Object.entries(EXPECTED_SUBTYPES)) {
  if ((subtypeCounts[sub] || 0) !== exp) {
    errors.push(`Subtype "${sub}": expected ${exp}, got ${subtypeCounts[sub] || 0}`);
  }
}

for (const cl of VALID_CLUSTERS) {
  if ((clusterDay1[cl] || 0) < 3) {
    errors.push(`Cluster "${cl}" has < 3 active Day-1 articles (${clusterDay1[cl] || 0})`);
  }
}

const byDate = new Map();
for (const p of vault) {
  byDate.set(p.releaseAt, (byDate.get(p.releaseAt) || 0) + 1);
}
for (const [dt, cnt] of byDate.entries()) {
  if (cnt > 2) errors.push(`Drip spike on ${dt}: ${cnt} articles (> 2/day limit)`);
}

console.log("=== SEO PLAN AUDIT (MiTimbre.top) ===");
console.log(`Total: ${plan.length} | TX: ${tx.length} ${JSON.stringify(subtypeCounts)} | INFO: ${info.length}`);
console.log(`Indexed Day-1: ${indexed.length} ${JSON.stringify(clusterDay1)}`);
console.log(`Vault: ${vault.length} across ${byDate.size} days | Images: ${withImg.length}`);

if (errors.length > 0) {
  console.error(`\nSEO PLAN AUDIT FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN AUDIT PASSED (0 errors).");
