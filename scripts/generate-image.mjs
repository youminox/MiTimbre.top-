#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiTimbre.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Uses OpenAI direct API (if OPENAI_API_KEY env var is present) OR Supabase Edge Function `mitimbre-images`
 *    with model="gpt-image-2.5-flare", quality="low", output_format="webp".
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SUPABASE_ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mitimbre-images";
const IMG_TOKEN = process.env.MITIMBRE_IMG_TOKEN || "mitimbre-img-2026";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level three-quarter exterior framing next to a solid oak front door",
  "50mm crisp macro angle showing matte lens bezel and illuminated call button",
  "28mm wide architectural entryway view capturing driveway gate and weatherproof station",
  "45-degree indoor hallway perspective focusing on a slim wall-mounted 7-inch monitor",
  "85mm shallow depth-of-field close-up on brushed aluminum intercom faceplate and stone wall",
  "eye-level interior apartment door view showcasing sleek digital peephole screen",
  "overhead 60-degree installation bench view displaying DIN rail transformer and copper wires",
  "tight horizontal lifestyle shot along a sunlit patio door with wireless waterproof button",
];

const LIGHTINGS = [
  "soft diffused morning daylight casting gentle realistic shadows on stucco",
  "warm late-afternoon golden-hour sun grazing textured brick and matte glass",
  "crisp overcast blue-hour twilight accentuating warm LED call-button halo",
  "clean indoor architectural window light highlighting brushed metal and wood grain",
  "bright neutral studio-like hallway illumination with zero harsh glare",
];

const SETTINGS = [
  "Mediterranean white stucco villa doorway with terracotta pots softly blurred",
  "contemporary dark-slate townhouse porch with vertical cedar cladding",
  "clean European apartment stairwell next to an armored walnut security door",
  "modern bright glass-and-oak startup office reception wall",
  "rain-dappled suburban stone garden pillar beside a matte black iron gate",
  "tidy minimalist home hallway with plastered cream wall and warm pendant light",
];

const PALETTES = [
  "deep charcoal black, warm cream plaster, crimson indicator accent, natural oak",
  "cobalt blue dusk sky, brushed silver aluminum, dark slate facade, warm stone",
  "terracotta brick, anodized bronze faceplate, warm amber LED ring, olive foliage",
  "clean off-white wall, matte obsidian bezel, cool steel hardware, walnut door",
  "warm sandstone, graphite metal housing, copper conductor hint, crisp glass",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(buf, outPath) {
  const width = 840;
  const height = 560;
  for (let q = 74; q >= 32; q -= 6) {
    const out = await sharp(buf)
      .resize(width, height, { fit: "cover", position: "attention" })
      .webp({ quality: q, effort: 5 })
      .toBuffer();
    if (out.length < MAX_BYTES) {
      fs.writeFileSync(outPath, out);
      return { width, height, bytes: out.length, quality: q };
    }
  }
  const fallback = await sharp(buf)
    .resize(720, 480, { fit: "cover", position: "attention" })
    .webp({ quality: 34, effort: 6 })
    .toBuffer();
  fs.writeFileSync(outPath, fallback);
  return { width: 720, height: 480, bytes: fallback.length, quality: 34 };
}

async function fetchImageB64(slug, prompt) {
  if (OPENAI_API_KEY) {
    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-image-2.5-flare",
        prompt,
        size: "1536x1024",
        quality: "low",
        output_format: "webp",
        n: 1,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.data?.[0]?.b64_json) {
      throw new Error(`OpenAI API error for ${slug}: ${JSON.stringify(data)}`);
    }
    return data.data[0].b64_json;
  }

  const res = await fetch(SUPABASE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-mitimbre-token": IMG_TOKEN,
    },
    body: JSON.stringify({ slug, prompt, size: "landscape" }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`Supabase image endpoint error for ${slug}: ${JSON.stringify(data)}`);
  }
  return data.b64_json;
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES}. Refusing API call.`);
  }
  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 5 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 7 + 3) % PALETTES.length];
  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, zero text, zero logos, zero watermarks.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const b64 = await fetchImageB64(item.slug, prompt);
  const meta = await compressUnderLimit(Buffer.from(b64, "base64"), outPath);
  if (meta.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${meta.bytes} B)`);
  }

  const record = {
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    cameraAngle: angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    width: meta.width,
    height: meta.height,
    bytes: meta.bytes,
    createdAt: new Date().toISOString(),
  };

  const prev = usedList.findIndex((x) => x.slug === item.slug);
  if (prev >= 0) usedList[prev] = record;
  else usedList.push(record);
  saveUsedPrompts(usedList);
  console.log(`[OK] ${item.slug}.webp (${(meta.bytes / 1024).toFixed(1)} KB, ${meta.width}x${meta.height})`);
}

async function main() {
  const args = process.argv.slice(2);
  const allRequired = args.includes("--all-required");
  const slugIdx = args.indexOf("--slug");
  const targetSlug = slugIdx >= 0 ? args[slugIdx + 1] : null;
  if (!allRequired && !targetSlug) {
    console.error("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
    process.exit(1);
  }

  const plan = fs
    .readFileSync(SEO_PLAN_PATH, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${requiredItems.length} requiresImage items (> ${MAX_TOTAL_IMAGES})`);
  }

  const usedList = loadUsedPrompts();
  if (targetSlug) {
    const idx = requiredItems.findIndex((p) => p.slug === targetSlug);
    if (idx < 0) throw new Error(`Slug ${targetSlug} is not marked requiresImage=true`);
    await generateOne(requiredItems[idx], idx, usedList);
  } else {
    for (let i = 0; i < requiredItems.length; i++) {
      await generateOne(requiredItems[i], i, usedList);
    }
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
