#!/usr/bin/env node
/**
 * Full Technical & Compliance Audit for MiTimbre.top
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors = [];
const warnings = [];

const checkFileContains = (rel, needle, label) => {
  const fp = path.join(ROOT, rel);
  if (!fs.existsSync(fp)) {
    errors.push(`Missing file: ${rel}`);
    return;
  }
  const content = fs.readFileSync(fp, "utf8");
  if (!content.includes(needle)) {
    errors.push(`File ${rel} missing required ${label}: "${needle}"`);
  }
};

// 1. Amazon tags & rel="nofollow sponsored"
checkFileContains("src/lib/amazon.ts", "charlielingan-21", "Amazon ES tag");
checkFileContains("src/lib/amazon.ts", "charlielingan-20", "Amazon US tag");
checkFileContains("src/components/AmazonButton.tsx", 'rel="nofollow sponsored"', "sponsored rel");
checkFileContains("src/components/ClientEffects.tsx", "track_click", "global click tracker");

// 2. AdSense Auto Ads + ads.txt
checkFileContains("src/lib/site.ts", "ca-pub-1070738569472471", "AdSense publisher constant");
checkFileContains("src/app/layout.tsx", "ADSENSE_CLIENT", "AdSense Auto Ads usage");
checkFileContains("public/ads.txt", "pub-1070738569472471", "ads.txt publisher");

// 3. Footer ownership & /carlos-eden-lingan-borja/
checkFileContains("src/components/Footer.tsx", "Esta web es Propiedad de", "Footer ownership text");
checkFileContains("src/components/Footer.tsx", "/carlos-eden-lingan-borja/", "Owner link");
checkFileContains("src/components/Footer.tsx", "/mapa-del-sitio/", "HTML sitemap link");

const ownerPath = path.join(ROOT, "src/app/carlos-eden-lingan-borja/page.tsx");
if (fs.existsSync(ownerPath)) {
  const owner = fs.readFileSync(ownerPath, "utf8");
  if (!owner.includes("ProfilePage") || !owner.includes("Person")) {
    errors.push("Owner page missing ProfilePage/Person JSON-LD");
  }
  if (!/<h2[\s\S]*?shortName[\s\S]*?<\/h2>/i.test(owner) && !owner.includes("Charlie Lingan")) {
    errors.push("Owner page missing Charlie Lingan in H2");
  }
  if (!owner.includes("You Minox") || !owner.includes("Venzzio") || !owner.includes("Proflimsa")) {
    errors.push("Owner page missing You Minox, Venzzio, or Proflimsa text reference");
  }
  if (/(href=["']https?:\/\/(www\.)?(youminox|venzzio|proflimsa))/i.test(owner)) {
    errors.push("Owner page must NOT link out to You Minox, Venzzio, or Proflimsa");
  }
}

// 4. Articles & Plan alignment
const planRaw = fs.readFileSync(path.join(ROOT, "data/seo-plan.json"), "utf8").trim();
const plan = planRaw.split("\n").filter(Boolean).map((l) => JSON.parse(l));
const articlesDir = path.join(ROOT, "src/content/articles");
const files = fs.existsSync(articlesDir) ? fs.readdirSync(articlesDir).filter((f) => f.endsWith(".json")) : [];

if (files.length !== plan.length) {
  warnings.push(`Articles on disk (${files.length}) != plan length (${plan.length})`);
}

// 5. Image cap check
const imgDir = path.join(ROOT, "public/images/articles");
const imgs = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter((f) => f.endsWith(".webp")) : [];
if (imgs.length > 20) errors.push(`Image hard cap exceeded: ${imgs.length} > 20`);
for (const img of imgs) {
  const sz = fs.statSync(path.join(imgDir, img)).size;
  if (sz >= 100 * 1024) errors.push(`Image >= 100 KB: ${img} (${(sz / 1024).toFixed(1)} KB)`);
}

// 6. Ravel home check & no output: export
const nextCfg = fs.readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
if (nextCfg.includes('output: "export"') || nextCfg.includes("output: 'export'")) {
  errors.push('next.config.ts must NOT use output: "export" (breaks Vercel ISR revalidate=86400)');
}

console.log("=== SITE TECHNICAL AUDIT (MiTimbre.top) ===");
console.log(`Plan: ${plan.length} | Authored files: ${files.length} | Local WebPs: ${imgs.length}/20`);
if (warnings.length > 0) {
  console.log("Warnings:");
  for (const w of warnings) console.log("  !", w);
}
if (errors.length > 0) {
  console.error(`AUDIT FAILED (${errors.length} errors):`);
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}
console.log("SITE TECHNICAL AUDIT PASSED (0 errors).");
