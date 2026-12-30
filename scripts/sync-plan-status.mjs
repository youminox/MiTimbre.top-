#!/usr/bin/env node
/**
 * Marks completed status in data/seo-plan.json for every valid article present in src/content/articles/*.json
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const existing = new Set(
  fs.existsSync(ARTICLES_DIR)
    ? fs
        .readdirSync(ARTICLES_DIR)
        .filter((f) => f.endsWith(".json"))
        .map((f) => f.replace(/\.json$/, ""))
    : []
);

const lines = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

let completed = 0;
for (const item of lines) {
  if (existing.has(item.slug)) {
    item.status = "completed";
    completed++;
  } else {
    item.status = "pending";
  }
}

fs.writeFileSync(PLAN_PATH, lines.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
console.log(`Synced data/seo-plan.json: ${completed}/${lines.length} completed.`);
