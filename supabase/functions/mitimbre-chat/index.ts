import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-sync-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://mitimbre.top";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const AMAZON_TAG_US = "charlielingan-20";
const AMAZON_TAG_ES = "charlielingan-21";
const AMAZON_API_TIMEOUT_MS = 2200;

interface CuratedProduct {
  id: string;
  name: string;
  badge: string;
  reason: string;
  queryES: string;
  queryUS: string;
  asinES?: string;
  keywords: string[];
  defaultRank?: number;
}

interface LiveAmazonItem {
  asin?: string;
  title?: string | null;
  detail_page_url?: string | null;
  image_large_url?: string | null;
  image_medium_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  availability_type?: string | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
}

interface RecommendedProduct {
  name: string;
  title: string;
  badge: string;
  reason: string;
  asin: string | null;
  image_url: string | null;
  url: string;
  price_display: string | null;
  list_price_display: string | null;
  savings_percentage: number | null;
  in_stock: boolean | null;
  is_out_of_stock: boolean | null;
  fetched_at: string | null;
  region: "ES" | "US";
  live: boolean;
}

const CURATED_CATALOG: CuratedProduct[] = [
  {
    id: "eufy-e340",
    name: "Eufy Video Doorbell E340 Dual Cam",
    badge: "Sin Cuota · Doble Cámara",
    reason: "Doble lente 2K (persona + paquetes), batería extraíble y 8 GB locales sin suscripción.",
    queryES: "Eufy Video Doorbell E340",
    queryUS: "Eufy Video Doorbell E340",
    keywords: [
      "eufy",
      "e340",
      "sin cuota",
      "sin suscripcion",
      "local",
      "paquete",
      "doble camara",
      "bateria",
      "homebase",
    ],
    defaultRank: 1,
  },
  {
    id: "tapo-d235",
    name: "TP-Link Tapo D235 2K",
    badge: "Calidad-Precio · Sin Cuota",
    reason: "Ángulo ultraamplio 180°, batería 10.000 mAh o cableado 8–24V y microSD hasta 512 GB.",
    queryES: "TP-Link Tapo D235",
    queryUS: "TP-Link Tapo D235",
    keywords: [
      "tapo",
      "d235",
      "tp-link",
      "sin cuota",
      "sin suscripcion",
      "microsd",
      "local",
      "bateria",
      "calidad precio",
      "barato",
    ],
    defaultRank: 2,
  },
  {
    id: "reolink-poe",
    name: "Reolink Video Doorbell PoE (D340P)",
    badge: "Estabilidad PoE",
    reason: "Conexión Ethernet PoE sin cortes WiFi, 2K+ 5MP, microSD 256 GB y ONVIF/RTSP/NVR.",
    queryES: "Reolink Video Doorbell PoE",
    queryUS: "Reolink Video Doorbell PoE",
    keywords: [
      "reolink",
      "poe",
      "d340p",
      "ethernet",
      "rtsp",
      "onvif",
      "nvr",
      "nas",
      "home assistant",
      "cableado",
      "24/7",
    ],
    defaultRank: 3,
  },
  {
    id: "ezviz-hp7",
    name: "EZVIZ HP7 Videoportero 2K WiFi",
    badge: "Top 2 Hilos Casas",
    reason: "Monitor táctil interior 7\", placa exterior 2K, RFID y apertura de puerta/cancela.",
    queryES: "EZVIZ HP7 videoportero 2K",
    queryUS: "EZVIZ HP7 video intercom",
    keywords: [
      "ezviz",
      "hp7",
      "hp5",
      "videoportero",
      "2 hilos",
      "dos hilos",
      "monitor",
      "chalet",
      "cancela",
      "rfid",
      "abrir puerta",
    ],
  },
  {
    id: "ring-intercom",
    name: "Ring Intercom",
    badge: "Ideal Pisos y Telefonillo",
    reason: "Convierte el telefonillo comunitario existente en portero conectado con apertura desde el móvil.",
    queryES: "Ring Intercom telefonillo",
    queryUS: "Ring Intercom apartment",
    keywords: [
      "ring intercom",
      "intercom",
      "telefonillo",
      "portero automatico",
      "piso",
      "departamento",
      "edificio",
      "comunidad",
      "alquiler",
    ],
  },
  {
    id: "nuki-opener",
    name: "Nuki Opener",
    badge: "Apertura Automática",
    reason: "Automatiza el interfono del edificio con función Ring-to-Open e integración domótica.",
    queryES: "Nuki Opener interfono",
    queryUS: "Nuki Opener intercom",
    keywords: [
      "nuki",
      "opener",
      "telefonillo",
      "interfono",
      "piso",
      "departamento",
      "abrir portal",
      "sin llaves",
    ],
  },
  {
    id: "ring-battery-plus",
    name: "Ring Battery Video Doorbell Plus",
    badge: "Mejor con Alexa",
    reason: "Vídeo 1536p de cuerpo entero, batería intercambiable e integración instantánea con Echo Show.",
    queryES: "Ring Battery Video Doorbell Plus",
    queryUS: "Ring Battery Video Doorbell Plus",
    keywords: [
      "ring",
      "alexa",
      "echo show",
      "echo dot",
      "bateria",
      "video doorbell",
      "plus",
    ],
  },
  {
    id: "ring-wired",
    name: "Ring Video Doorbell Wired",
    badge: "Compacto Cableado",
    reason: "Videotimbre cableado 8–24V ultracompacto con respuesta rápida e integración Alexa.",
    queryES: "Ring Video Doorbell Wired",
    queryUS: "Ring Video Doorbell Wired",
    keywords: ["ring wired", "ring cableado", "wired", "alexa", "economico", "cableado"],
  },
  {
    id: "aqara-g4",
    name: "Aqara Video Doorbell G4",
    badge: "Apple HomeKit",
    reason: "HomeKit Secure Video, reconocimiento facial local, microSD en el repetidor interior y pilas/cable.",
    queryES: "Aqara Video Doorbell G4",
    queryUS: "Aqara Video Doorbell G4",
    keywords: ["aqara", "g4", "homekit", "apple", "icloud", "siri", "homepod", "facial"],
  },
  {
    id: "ezviz-dp2c",
    name: "EZVIZ DP2C Mirilla Digital WiFi",
    badge: "Top Mirilla Digital",
    reason: "Sustituye la mirilla clásica en puertas blindadas con pantalla 4.3\", batería y microSD sin obra.",
    queryES: "EZVIZ DP2C mirilla digital",
    queryUS: "EZVIZ DP2C peephole camera",
    keywords: [
      "mirilla",
      "dp2c",
      "cp4",
      "blindada",
      "piso",
      "departamento",
      "alquiler",
      "sin taladrar",
      "puerta",
    ],
  },
  {
    id: "fermax-wayfi-plus",
    name: "Fermax Way-Fi Plus 1571",
    badge: "Profesional 2 Hilos",
    reason: "Kit de videoportero español 2 hilos no polarizados con pantalla táctil 7\" IPS y desvío al móvil.",
    queryES: "Fermax Way-Fi Plus videoportero",
    queryUS: "Fermax Way-Fi Plus",
    keywords: [
      "fermax",
      "way-fi",
      "tegui",
      "bticino",
      "golmar",
      "videoportero",
      "2 hilos",
      "profesional",
    ],
  },
  {
    id: "reolink-wifi",
    name: "Reolink Video Doorbell WiFi (D340W)",
    badge: "WiFi 24/7 Local",
    reason: "Doble banda 2.4/5 GHz, grabación continua en microSD/NVR, pre-roll y campanilla incluida.",
    queryES: "Reolink Video Doorbell WiFi",
    queryUS: "Reolink Video Doorbell WiFi",
    keywords: ["reolink wifi", "d340w", "5ghz", "grabacion continua", "24/7", "nvr", "cableado"],
  },
  {
    id: "tapo-d230s1",
    name: "TP-Link Tapo D230S1 Kit + Hub H200",
    badge: "Hub Interior Seguro",
    reason: "Almacenamiento microSD protegido dentro del Hub H200 interior con visión nocturna a color.",
    queryES: "TP-Link Tapo D230S1",
    queryUS: "TP-Link Tapo D230S1",
    keywords: ["d230", "d230s1", "h200", "hub", "tapo", "antirrobo", "sin cuota"],
  },
  {
    id: "avantek-d3b",
    name: "AVANTEK D-3B Inalámbrico 400m",
    badge: "RF Largo Alcance",
    reason: "Timbre inalámbrico sin WiFi con hasta 400 m de alcance real, IP55 y dos receptores.",
    queryES: "AVANTEK D-3B timbre inalambrico",
    queryUS: "AVANTEK D-3B wireless doorbell",
    keywords: [
      "avantek",
      "inalambrico",
      "sin wifi",
      "sin internet",
      "largo alcance",
      "impermeable",
      "exterior",
      "radiofrecuencia",
      "rf",
    ],
  },
  {
    id: "tecknet-cinetico",
    name: "TeckNet Timbre Cinético Sin Pilas",
    badge: "Sin Pilas · Cinético",
    reason: "Pulsador autoalimentado por energía cinética (0 baterías) con receptor de enchufe e IP65.",
    queryES: "TeckNet timbre sin pilas cinetico",
    queryUS: "TeckNet self powered wireless doorbell",
    keywords: ["cinetico", "sin pilas", "sin bateria", "tecknet", "inalambrico", "sin wifi"],
  },
  {
    id: "honeywell-dc915n",
    name: "Honeywell Home DC915N Serie 9",
    badge: "Halo LED · Accesibilidad",
    reason: "200 m de alcance ActivLink, 90 dB, halo LED de colores y modo silencio nocturno.",
    queryES: "Honeywell Home DC915N",
    queryUS: "Honeywell Home RDWL917AX",
    keywords: [
      "honeywell",
      "dc915n",
      "sordos",
      "mayores",
      "led",
      "flash",
      "accesibilidad",
      "modo noche",
      "silenciar",
    ],
  },
  {
    id: "grandstream-gds3710",
    name: "Grandstream GDS3710 Videoportero IP SIP",
    badge: "Oficinas & SIP",
    reason: "Videoportero IP PoE hemisférico 180°, lector RFID integrado y carcasa antivandálica IK10.",
    queryES: "Grandstream GDS3710 videoportero IP",
    queryUS: "Grandstream GDS3710 IP door system",
    keywords: [
      "grandstream",
      "gds3710",
      "oficina",
      "clinica",
      "consultorio",
      "sip",
      "centralita",
      "control de acceso",
      "empresa",
    ],
  },
  {
    id: "abb-tm30-24",
    name: "ABB TM30/24 Transformador Carril DIN 24V",
    badge: "Transformador 24V 30VA",
    reason: "Transformador industrial carril DIN 12V/24V AC 30VA ideal para Ring, Nest, Eufy y Reolink cableados.",
    queryES: "ABB TM30/24 transformador timbre 24V",
    queryUS: "24V 40VA doorbell transformer",
    keywords: [
      "transformador",
      "voltios",
      "voltaje",
      "24v",
      "16v",
      "12v",
      "8v",
      "carril din",
      "fuente",
      "cableado",
      "va",
      "abb",
    ],
  },
];

const jsonRes = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function buildSearchUrl(query: string, region: "ES" | "US"): string {
  if (region === "ES") {
    return `https://www.amazon.es/s?k=${encodeURIComponent(query)}&tag=${AMAZON_TAG_ES}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(query)}&tag=${AMAZON_TAG_US}`;
}

function selectCuratedProducts(
  userMessage: string,
  assistantReply: string,
  maxItems = 3
): CuratedProduct[] {
  const userNorm = normalizeText(userMessage);
  const replyNorm = normalizeText(assistantReply);

  const scored = CURATED_CATALOG.map((item) => {
    let score = 0;
    const nameNorm = normalizeText(item.name);
    if (userNorm.includes(nameNorm) || replyNorm.includes(nameNorm)) {
      score += 40;
    }
    for (const kw of item.keywords) {
      const kwNorm = normalizeText(kw);
      if (userNorm.includes(kwNorm)) score += 12;
      if (replyNorm.includes(kwNorm)) score += 8;
    }
    return { item, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (a.item.defaultRank || 99) - (b.item.defaultRank || 99);
  });

  const matched = scored.filter((s) => s.score > 0).slice(0, maxItems).map((s) => s.item);
  if (matched.length >= 2) return matched;

  const fallback = CURATED_CATALOG.filter(
    (c) => c.defaultRank !== undefined && !matched.some((m) => m.id === c.id)
  )
    .sort((a, b) => (a.defaultRank || 99) - (b.defaultRank || 99))
    .slice(0, Math.max(2 - matched.length, 0));

  return [...matched, ...fallback].slice(0, maxItems);
}

function toCuratedFallback(
  prod: CuratedProduct,
  region: "ES" | "US"
): RecommendedProduct {
  return {
    name: prod.name,
    title: prod.name,
    badge: prod.badge,
    reason: prod.reason,
    asin: null,
    image_url: null,
    url: buildSearchUrl(region === "ES" ? prod.queryES : prod.queryUS, region),
    price_display: null,
    list_price_display: null,
    savings_percentage: null,
    in_stock: null,
    is_out_of_stock: null,
    fetched_at: null,
    region,
    live: false,
  };
}

function toLiveRecommended(
  prod: CuratedProduct,
  item: LiveAmazonItem
): RecommendedProduct {
  const avail = String(item.availability_type || "").toUpperCase();
  const isOut =
    typeof item.is_out_of_stock === "boolean"
      ? item.is_out_of_stock
      : avail === "OUT_OF_STOCK" || avail === "UNAVAILABLE";
  const inStock =
    typeof item.in_stock === "boolean"
      ? item.in_stock
      : !isOut && (avail === "IN_STOCK" || avail === "IN_STOCK_SCARCE" || Boolean(item.price_display));

  const imageUrl = item.image_medium_url || item.image_large_url || null;
  const priceDisplay = item.price_display || null;
  const isLive = Boolean(priceDisplay || imageUrl);

  return {
    name: prod.name,
    title: item.title || prod.name,
    badge: prod.badge,
    reason: prod.reason,
    asin: item.asin || null,
    image_url: imageUrl,
    url:
      item.detail_page_url ||
      (item.asin
        ? `https://www.amazon.es/dp/${item.asin}?tag=${AMAZON_TAG_ES}`
        : buildSearchUrl(prod.queryES, "ES")),
    price_display: priceDisplay,
    list_price_display: item.list_price_display || null,
    savings_percentage:
      typeof item.savings_percentage === "number" ? item.savings_percentage : null,
    in_stock: isLive ? inStock : null,
    is_out_of_stock: isLive ? isOut : null,
    fetched_at: item.fetched_at || null,
    region: "ES",
    live: isLive,
  };
}

async function enrichProductForES(
  prod: CuratedProduct
): Promise<RecommendedProduct> {
  const nowIso = new Date().toISOString();

  // 1. Check amazon_products_cache by ASIN if known
  if (prod.asinES) {
    try {
      const { data: prodRow } = await supabase
        .from("amazon_products_cache")
        .select(
          "asin,title,detail_page_url,image_large_url,image_medium_url,price_display,list_price_display,savings_percentage,availability_type,fetched_at"
        )
        .eq("country", "ES")
        .eq("partner_tag", AMAZON_TAG_ES)
        .eq("asin", prod.asinES)
        .gt("expires_at", nowIso)
        .maybeSingle();

      if (prodRow && (prodRow.price_display || prodRow.image_large_url || prodRow.image_medium_url)) {
        return toLiveRecommended(prod, prodRow as LiveAmazonItem);
      }
    } catch {
      // ignore cache errors and fall through
    }
  }

  // 2. Check amazon_search_cache by query_key
  const queryKey = `all:${prod.queryES.trim().toLowerCase()}`;
  try {
    const { data: searchRow } = await supabase
      .from("amazon_search_cache")
      .select("items")
      .eq("country", "ES")
      .eq("partner_tag", AMAZON_TAG_ES)
      .eq("query_key", queryKey)
      .gt("expires_at", nowIso)
      .maybeSingle();

    if (searchRow && Array.isArray(searchRow.items) && searchRow.items.length > 0) {
      const items = searchRow.items as LiveAmazonItem[];
      const chosen = items.find((i) => i.in_stock && !i.is_out_of_stock) || items[0];
      if (chosen && (chosen.price_display || chosen.image_large_url || chosen.image_medium_url)) {
        return toLiveRecommended(prod, chosen);
      }
    }
  } catch {
    // ignore cache errors and fall through
  }

  // 3. Call central amazon-products Edge Function with strict 2200ms timeout
  if (SUPABASE_URL) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AMAZON_API_TIMEOUT_MS);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/amazon-products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(SUPABASE_SERVICE_ROLE_KEY
            ? { Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` }
            : {}),
        },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          keywords: prod.queryES,
          limit: 2,
        }),
        signal: controller.signal,
      });

      if (res.ok) {
        const data = await res.json().catch(() => null);
        const results = Array.isArray(data?.results)
          ? (data.results as LiveAmazonItem[])
          : [];
        if (results.length > 0) {
          const chosen =
            results.find((i) => i.in_stock && !i.is_out_of_stock) || results[0];
          if (chosen && (chosen.price_display || chosen.image_large_url || chosen.image_medium_url)) {
            return toLiveRecommended(prod, chosen);
          }
        }
      }
    } catch {
      // silent fallback on timeout or network error
    } finally {
      clearTimeout(timer);
    }
  }

  // 4. Silent fallback: curated card with live: false and ZERO invented prices
  return toCuratedFallback(prod, "ES");
}

async function resolveRecommendedProducts(
  userMessage: string,
  assistantReply: string,
  region: "ES" | "US"
): Promise<RecommendedProduct[]> {
  const picked = selectCuratedProducts(userMessage, assistantReply, 3);
  if (region !== "ES") {
    return picked.map((p) => toCuratedFallback(p, "US"));
  }
  return await Promise.all(picked.map((p) => enrichProductForES(p)));
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (req.method === "GET") {
    const { data: cfg } = await supabase
      .from("mitimbre_chat_config")
      .select("is_enabled, ai_model, welcome_message")
      .eq("id", "default")
      .single();

    return jsonRes({
      ok: true,
      config: cfg || {
        is_enabled: true,
        ai_model: "gpt-4o-mini",
        welcome_message:
          "¡Hola! Soy el asesor técnico de MiTimbre.top. Cuéntame si instalas en casa, departamento o oficina, si ya tienes cables (8–24V o 2 hilos) y si prefieres almacenamiento local sin cuota mensual, y te recomiendo el timbre o videoportero exacto en Amazon.",
      },
    });
  }

  try {
    const rawText = await req.text();
    const body = rawText ? JSON.parse(rawText) : {};
    const action = String(body.action || "chat");

    if (action === "track_click" || action === "click") {
      const {
        session_id,
        visitor_id,
        article_slug,
        article_title,
        category,
        target_url,
        page_url,
      } = body;
      const validUuid =
        typeof session_id === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(session_id)
          ? session_id
          : null;

      await supabase.from("mitimbre_chat_clicks").insert({
        session_id: validUuid,
        visitor_id: visitor_id ? String(visitor_id).slice(0, 120) : null,
        article_slug: article_slug ? String(article_slug).slice(0, 200) : null,
        article_title: article_title ? String(article_title).slice(0, 240) : null,
        category: category ? String(category).slice(0, 60) : "amazon",
        target_url: target_url ? String(target_url).slice(0, 1200) : null,
        page_url: page_url ? String(page_url).slice(0, 1200) : null,
      });

      if (validUuid) {
        const { data: sess } = await supabase
          .from("mitimbre_chat_sessions")
          .select("clicks_count")
          .eq("id", validUuid)
          .single();
        await supabase
          .from("mitimbre_chat_sessions")
          .update({ clicks_count: (sess?.clicks_count || 0) + 1 })
          .eq("id", validUuid);
      }

      return jsonRes({ ok: true });
    }

    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || SITE).slice(0, 800);
    const message = String(body.message || "").trim().slice(0, 1500);
    const region: "ES" | "US" =
      String(body.region || "ES").trim().toUpperCase() === "US" ? "US" : "ES";
    if (!message) return jsonRes({ ok: false, error: "empty message" }, 400);

    const { data: cfg } = await supabase
      .from("mitimbre_chat_config")
      .select("is_enabled, ai_model, temperature, custom_instructions")
      .eq("id", "default")
      .single();

    if (cfg && cfg.is_enabled === false) {
      return jsonRes({ ok: false, error: "chat disabled" }, 503);
    }

    const model = ALLOWED_MODELS.includes(cfg?.ai_model || "") ? cfg!.ai_model : "gpt-4o-mini";
    const systemPrompt = `${cfg?.custom_instructions || "Eres el asesor técnico de MiTimbre.top."}
Cuando recomiendes modelos concretos de timbres inteligentes, videoporteros 2 hilos, mirillas digitales, timbres inalámbricos RF/cinéticos o transformadores 24V, menciona el nombre exacto del equipo (por ejemplo Eufy E340, TP-Link Tapo D235, Reolink PoE D340P, EZVIZ HP7, EZVIZ DP2C, Ring Intercom, Nuki Opener, Aqara G4, Fermax Way-Fi Plus, AVANTEK D-3B, TeckNet Cinético, ABB TM30/24).
IMPORTANTE: No inventes ni escribas cifras de precios exactas en tu respuesta porque las tarjetas de Amazon mostrarán el enlace oficial actualizado. Responde siempre de forma breve, práctica y en español.`;

    let sessionId: string | null =
      typeof body.session_id === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.session_id)
        ? body.session_id
        : null;

    if (!sessionId) {
      const { data: created } = await supabase
        .from("mitimbre_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: (req.headers.get("user-agent") || "").slice(0, 300),
          first_user_message: message,
          last_user_message: message,
          messages_count: 1,
          model_used: model,
        })
        .select("id")
        .single();
      sessionId = created?.id || null;
    }

    if (!OPENAI_API_KEY) {
      return jsonRes({ ok: false, error: "OPENAI_API_KEY not configured" }, 500);
    }

    const historyMessages: { role: "user" | "assistant"; content: string }[] = [];
    if (sessionId) {
      try {
        const { data: prevMsgs } = await supabase
          .from("mitimbre_chat_messages")
          .select("role, content")
          .eq("session_id", sessionId)
          .order("created_at", { ascending: false })
          .limit(4);
        if (Array.isArray(prevMsgs)) {
          for (const row of prevMsgs.reverse()) {
            if ((row.role === "user" || row.role === "assistant") && row.content) {
              historyMessages.push({ role: row.role, content: String(row.content).slice(0, 800) });
            }
          }
        }
      } catch {
        // proceed without history
      }
    }

    const oaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: typeof cfg?.temperature === "number" ? cfg.temperature : 0.4,
        max_tokens: 450,
        messages: [
          { role: "system", content: systemPrompt },
          ...historyMessages,
          { role: "user", content: message },
        ],
      }),
    });

    const oaiJson = await oaiRes.json().catch(() => ({}));
    const reply = String(oaiJson?.choices?.[0]?.message?.content || "").trim();
    if (!reply) {
      return jsonRes({ ok: false, error: "empty completion" }, 502);
    }

    const recommendedProducts = await resolveRecommendedProducts(message, reply, region);
    const options = [
      "¿Con o sin suscripción mensual?",
      "Comparar Ring vs Eufy vs Tapo",
      "Qué cable o transformador necesito",
    ];

    const pTok = Number(oaiJson?.usage?.prompt_tokens || 0);
    const cTok = Number(oaiJson?.usage?.completion_tokens || 0);
    const tTok = pTok + cTok;
    const costUsd =
      model === "gpt-4o"
        ? pTok * 0.0000025 + cTok * 0.00001
        : pTok * 0.00000015 + cTok * 0.0000006;

    if (sessionId) {
      await supabase.from("mitimbre_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: message,
        model,
      });

      await supabase.from("mitimbre_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: reply,
        model,
        suggested_options: options,
        recommended_products: recommendedProducts,
        prompt_tokens: pTok,
        completion_tokens: cTok,
        total_tokens: tTok,
        cost_usd: costUsd,
      });

      const { data: curr } = await supabase
        .from("mitimbre_chat_sessions")
        .select(
          "messages_count, prompt_tokens, completion_tokens, total_tokens, estimated_cost_usd"
        )
        .eq("id", sessionId)
        .single();

      await supabase
        .from("mitimbre_chat_sessions")
        .update({
          last_user_message: message,
          last_message_at: new Date().toISOString(),
          messages_count: (curr?.messages_count || 0) + 2,
          prompt_tokens: (curr?.prompt_tokens || 0) + pTok,
          completion_tokens: (curr?.completion_tokens || 0) + cTok,
          total_tokens: (curr?.total_tokens || 0) + tTok,
          estimated_cost_usd: Number(curr?.estimated_cost_usd || 0) + costUsd,
        })
        .eq("id", sessionId);
    }

    return jsonRes({
      ok: true,
      session_id: sessionId,
      reply,
      model,
      region,
      options,
      recommended_products: recommendedProducts,
    });
  } catch (err) {
    return jsonRes({ ok: false, error: String(err) }, 500);
  }
});
