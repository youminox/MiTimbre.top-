import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-sync-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://mitimbre.top";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const AMAZON_TAG_US = "charlielingan-20";
const AMAZON_TAG_ES = "charlielingan-21";

const jsonRes = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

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

    if (action === "track_click") {
      const { session_id, visitor_id, article_slug, article_title, category, target_url, page_url } =
        body;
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
Cuando recomiendes un producto, puedes sugerir buscarlo en Amazon España (https://www.amazon.es/s?k=...&tag=${AMAZON_TAG_ES}) o Amazon USA/Latam (https://www.amazon.com/s?k=...&tag=${AMAZON_TAG_US}). Responde siempre de forma breve, práctica y en español.`;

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
          { role: "user", content: message },
        ],
      }),
    });

    const oaiJson = await oaiRes.json().catch(() => ({}));
    const reply = String(oaiJson?.choices?.[0]?.message?.content || "").trim();
    if (!reply) {
      return jsonRes({ ok: false, error: "empty completion" }, 502);
    }

    const pTok = Number(oaiJson?.usage?.prompt_tokens || 0);
    const cTok = Number(oaiJson?.usage?.completion_tokens || 0);
    const tTok = pTok + cTok;
    const costUsd = model === "gpt-4o" ? pTok * 0.0000025 + cTok * 0.00001 : pTok * 0.00000015 + cTok * 0.0000006;

    if (sessionId) {
      await supabase.from("mitimbre_chat_messages").insert([
        { session_id: sessionId, role: "user", content: message, model },
        {
          session_id: sessionId,
          role: "assistant",
          content: reply,
          model,
          prompt_tokens: pTok,
          completion_tokens: cTok,
          total_tokens: tTok,
          cost_usd: costUsd,
        },
      ]);

      const { data: curr } = await supabase
        .from("mitimbre_chat_sessions")
        .select("messages_count, prompt_tokens, completion_tokens, total_tokens, estimated_cost_usd")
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
      options: [
        "¿Con o sin suscripción mensual?",
        "Comparar Ring vs Eufy vs Tapo",
        "Qué cable o transformador necesito",
      ],
    });
  } catch (err) {
    return jsonRes({ ok: false, error: String(err) }, 500);
  }
});
