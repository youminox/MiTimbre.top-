#!/usr/bin/env node
/**
 * Vault CLI for MiTimbre.top
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count N
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

function readPlan() {
  const raw = fs.readFileSync(PLAN_PATH, "utf8").trim();
  if (!raw) return [];
  if (raw.startsWith("[")) return JSON.parse(raw);
  return raw.split("\n").filter(Boolean).map((l) => JSON.parse(l));
}

function writePlan(items) {
  const lines = items.map((item) => JSON.stringify(item));
  fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

const args = process.argv.slice(2);
const cmd = args[0] || "status";

const plan = readPlan();
const today = todayISO();
const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();

if (cmd === "status") {
  const indexed = plan.filter((p) => p.seoStatus === "indexed");
  const vault = plan.filter((p) => p.seoStatus === "vault");
  const byMonth = new Map();
  for (const v of vault) {
    const m = v.releaseAt.slice(0, 7);
    byMonth.set(m, (byMonth.get(m) || 0) + 1);
  }
  console.log("=== MiTimbre.top ISR VAULT STATUS ===");
  console.log(`Today (UTC): ${today}`);
  console.log(`VAULT_PAUSE_UNTIL: ${pauseUntil || "(not set)"}`);
  console.log(`Total plan: ${plan.length} | Day-1 Indexed: ${indexed.length} | Vault: ${vault.length}`);
  console.log("Vault schedule by month:");
  for (const [m, cnt] of Array.from(byMonth.entries()).sort()) {
    console.log(`  - ${m}: ${cnt} articles`);
  }
} else if (cmd === "release") {
  const ci = args.indexOf("--count");
  const count = ci >= 0 ? Number.parseInt(args[ci + 1], 10) : 0;
  if (!count || count <= 0) {
    console.error("Usage: node scripts/manage_vault.mjs release --count N");
    process.exit(1);
  }

  const nextBatch = plan
    .filter((p) => p.seoStatus === "vault")
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt) || a.slug.localeCompare(b.slug))
    .slice(0, count);

  const promoted = new Set(nextBatch.map((x) => x.slug));
  for (const item of plan) {
    if (promoted.has(item.slug)) {
      item.seoStatus = "indexed";
      item.releaseAt = today;
      const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
      if (fs.existsSync(fp)) {
        const art = JSON.parse(fs.readFileSync(fp, "utf8"));
        art.seoStatus = "indexed";
        art.releaseAt = today;
        art.publishedAt = today;
        art.updatedAt = today;
        fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
      }
    }
  }
  writePlan(plan);
  if (fs.existsSync(INDEX_PATH)) {
    const idx = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
    for (const row of idx) {
      if (promoted.has(row.slug)) {
        row.seoStatus = "indexed";
        row.releaseAt = today;
        row.publishedAt = today;
        row.updatedAt = today;
      }
    }
    fs.writeFileSync(INDEX_PATH, JSON.stringify(idx) + "\n", "utf8");
  }
  console.log(`Released ${nextBatch.length} articles to seoStatus="indexed" (${today}).`);
} else {
  console.error("Unknown command. Use: status | release --count N");
  process.exit(1);
}
