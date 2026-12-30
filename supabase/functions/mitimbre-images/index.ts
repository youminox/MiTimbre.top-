import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-mitimbre-token",
};

const STYLE =
  "Photorealistic editorial architectural photography featuring modern residential, apartment, or office entrances with smart video doorbells, 2-wire video intercom outdoor stations, indoor 7-inch touch monitors, digital peephole viewers, wireless RF push buttons, DIN rail power transformers, solar brackets, or desk intercom units. Crisp DSLR natural lighting, authentic brushed aluminum, matte dark polymer, brick, wood, stucco, or glass door textures, realistic shallow depth of field. Strictly no text, no readable words, no letters, no numbers, no brand logos, no watermarks, no deformed hands.";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...cors,
      "Content-Type": "application/json",
    },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiKey) throw new Error("OPENAI_API_KEY not set");

    const token = req.headers.get("x-mitimbre-token") || "";
    if (token !== "mitimbre-img-2026") {
      return json({ ok: false, error: "unauthorized" }, 401);
    }

    const { slug, prompt, size } = await req.json();
    if (!slug || !prompt || !/^[a-z0-9-]+$/.test(slug)) {
      throw new Error("slug (a-z0-9-) and prompt are required");
    }

    const fullPrompt = `${prompt}. ${STYLE}`;
    const imgSize = size === "square" ? "1024x1024" : "1536x1024";

    const r = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-image-2.5-flare",
        prompt: fullPrompt,
        size: imgSize,
        quality: "low",
        output_format: "webp",
        output_compression: 80,
        n: 1,
      }),
    });

    const j = await r.json().catch(() => ({}));
    const b64 = j?.data?.[0]?.b64_json;
    if (!b64) {
      return json(
        { ok: false, error: String(j?.error?.message || r.status), status: r.status, raw: j },
        r.status >= 400 ? r.status : 500
      );
    }

    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") || "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
    );

    const objectPath = `mitimbre/${slug}.webp`;
    let publicUrl: string | null = null;
    const { error: upErr } = await supabase.storage
      .from("content-images")
      .upload(objectPath, bytes, {
        contentType: "image/webp",
        upsert: true,
      });

    if (!upErr) {
      const { data } = supabase.storage.from("content-images").getPublicUrl(objectPath);
      publicUrl = data.publicUrl;
    }

    return json({
      ok: true,
      slug,
      model: "gpt-image-2.5-flare",
      quality: "low",
      b64_json: b64,
      publicUrl,
    });
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
});
