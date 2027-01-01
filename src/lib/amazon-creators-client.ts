import { AMAZON_TAG_ES } from "./amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_ASINS_PER_CALL = 10;
const MAX_QUERIES_PER_CALL = 6;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonVariationItem {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: "ES" | "US";
  partnerTag?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  live: boolean;
  country: "ES" | "US";
  partner_tag: string;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariationItem[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveItem | null>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonVariationItem[] }>
>();
const inflightRequests = new Map<string, Promise<unknown>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function postAmazonEndpoint<T>(
  payload: Record<string, unknown>,
  dedupeKey: string
): Promise<T | null> {
  const existing = inflightRequests.get(dedupeKey);
  if (existing) {
    return (await existing) as T | null;
  }

  const promise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
      inflightRequests.delete(dedupeKey);
    }
  })();

  inflightRequests.set(dedupeKey, promise);
  return await promise;
}

export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const country = req.country === "US" ? "US" : "ES";
  const partnerTag = req.partnerTag || AMAZON_TAG_ES;

  // Strict Hybrid Mode: Creators API live pricing/stock is enabled strictly for ES
  if (country !== "ES") {
    return {
      ok: true,
      live: false,
      country,
      partner_tag: partnerTag,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };
  }

  const cleanAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );

  const cleanQueries = Array.from(
    new Set(
      (req.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  );

  const cleanVarAsin =
    req.variationAsin && ASIN_RE.test(req.variationAsin.trim().toUpperCase())
      ? req.variationAsin.trim().toUpperCase()
      : "";

  const items: Record<string, AmazonLiveItem> = {};
  const searches: Record<string, AmazonLiveItem[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonVariationItem[] = [];
  let firstReason: string | undefined;

  const missingAsins: string[] = [];
  for (const asin of cleanAsins) {
    const key = `${country}:${partnerTag}:${asin}`;
    const cached = getCached(itemCache, key);
    if (cached !== undefined) {
      if (cached) items[asin] = cached;
    } else {
      missingAsins.push(asin);
    }
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const key = `${country}:${partnerTag}:${q.toLowerCase()}`;
    const cached = getCached(searchCache, key);
    if (cached !== undefined) {
      searches[q] = cached;
    } else {
      missingQueries.push(q);
    }
  }

  let needVarAsin = "";
  if (cleanVarAsin) {
    const key = `${country}:${partnerTag}:${cleanVarAsin}`;
    const cached = getCached(variationCache, key);
    if (cached !== undefined) {
      dimensions = cached.dimensions;
      variations = cached.variations;
    } else {
      needVarAsin = cleanVarAsin;
    }
  }

  const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_CALL);
  const queryChunks = chunkArray(missingQueries, MAX_QUERIES_PER_CALL);
  const batchCount = Math.max(
    asinChunks.length,
    queryChunks.length,
    needVarAsin ? 1 : 0
  );

  const calls: Promise<void>[] = [];
  for (let i = 0; i < batchCount; i++) {
    const chunkAsins = asinChunks[i] || [];
    const chunkQueries = queryChunks[i] || [];
    const chunkVarAsin = i === 0 ? needVarAsin : "";

    const payload: Record<string, unknown> = {
      action: "bundle",
      country,
      partner_tag: partnerTag,
    };
    if (chunkAsins.length > 0) payload.asins = chunkAsins;
    if (chunkQueries.length > 0) payload.search_queries = chunkQueries;
    if (chunkVarAsin) payload.variation_asin = chunkVarAsin;

    const dedupeKey = `bundle:${JSON.stringify(payload)}`;
    calls.push(
      postAmazonEndpoint<AmazonBundleResponse>(payload, dedupeKey).then((data) => {
        if (!data || !data.ok) return;
        if (!firstReason && data.reason) firstReason = data.reason;

        const respItems = data.items || {};
        for (const asin of chunkAsins) {
          const found = respItems[asin] || null;
          setCached(itemCache, `${country}:${partnerTag}:${asin}`, found);
          if (found) items[asin] = found;
        }

        const respSearches = data.searches || {};
        for (const q of chunkQueries) {
          const foundList = Array.isArray(respSearches[q]) ? respSearches[q] : [];
          setCached(searchCache, `${country}:${partnerTag}:${q.toLowerCase()}`, foundList);
          searches[q] = foundList;
          for (const it of foundList) {
            if (it?.asin) {
              setCached(itemCache, `${country}:${partnerTag}:${it.asin}`, it);
            }
          }
        }

        if (chunkVarAsin) {
          const vList = Array.isArray(data.variations) ? data.variations : [];
          const dims = Array.isArray(data.dimensions) ? data.dimensions : [];
          setCached(variationCache, `${country}:${partnerTag}:${chunkVarAsin}`, {
            dimensions: dims,
            variations: vList,
          });
          dimensions = dims;
          variations = vList;
        }
      })
    );
  }

  if (calls.length > 0) {
    await Promise.all(calls);
  }

  const hasAnyLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((list) => list.length > 0) ||
    variations.length > 0;

  return {
    ok: true,
    live: hasAnyLive,
    country,
    partner_tag: partnerTag,
    reason: hasAnyLive ? undefined : firstReason,
    items,
    searches,
    dimensions,
    variations,
  };
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 3,
  partnerTag = AMAZON_TAG_ES
): Promise<AmazonLiveItem[]> {
  const clean = keywords.trim();
  if (!clean) return [];
  const cacheKey = `ES:${partnerTag}:${clean.toLowerCase()}`;
  const cached = getCached(searchCache, cacheKey);
  if (cached !== undefined) return cached.slice(0, limit);

  const payload = {
    action: "search",
    country: "ES",
    partner_tag: partnerTag,
    keywords: clean,
    limit: Math.min(Math.max(limit, 1), 6),
  };

  const data = await postAmazonEndpoint<{
    ok: boolean;
    results?: AmazonLiveItem[];
  }>(payload, `search:${JSON.stringify(payload)}`);

  const results = Array.isArray(data?.results) ? data.results : [];
  setCached(searchCache, cacheKey, results);
  return results.slice(0, limit);
}

export async function fetchAmazonVariations(
  asin: string,
  partnerTag = AMAZON_TAG_ES
): Promise<{ dimensions: string[]; variations: AmazonVariationItem[] }> {
  const clean = asin.trim().toUpperCase();
  if (!ASIN_RE.test(clean)) return { dimensions: [], variations: [] };

  const cacheKey = `ES:${partnerTag}:${clean}`;
  const cached = getCached(variationCache, cacheKey);
  if (cached !== undefined) return cached;

  const payload = {
    action: "variations",
    country: "ES",
    partner_tag: partnerTag,
    asin: clean,
  };

  const data = await postAmazonEndpoint<{
    ok: boolean;
    dimensions?: string[];
    variations?: AmazonVariationItem[];
  }>(payload, `variations:${JSON.stringify(payload)}`);

  const res = {
    dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
    variations: Array.isArray(data?.variations) ? data.variations : [],
  };
  setCached(variationCache, cacheKey, res);
  return res;
}

export function formatAmazonTimestamp(iso?: string | null): string {
  if (!iso) return "";
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(dt);
  } catch {
    return "";
  }
}
