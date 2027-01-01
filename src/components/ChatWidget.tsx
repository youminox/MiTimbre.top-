"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  REGION_EVENT,
  detectUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";

export interface ChatRecommendedProduct {
  name: string;
  title?: string | null;
  badge?: string | null;
  reason?: string | null;
  asin?: string | null;
  image_url?: string | null;
  url: string;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean | null;
  region?: "ES" | "US";
  live?: boolean;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor técnico de MiTimbre.top. Cuéntame si instalas en casa, departamento o oficina, si ya tienes cables (8–24V o 2 hilos) y si prefieres almacenamiento local sin cuota mensual, y te recomiendo el timbre o videoportero exacto en Amazon.";

const INITIAL_SUGGESTIONS = [
  "Mejor timbre inteligente sin cuota mensual",
  "¿Ring Intercom o Nuki Opener para mi telefonillo?",
  "¿Qué transformador necesito para un Ring/Nest cableado?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("mitimbre-visitor");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("mitimbre_visitor_id");
      if (!vid) {
        vid = `mt-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("mitimbre_visitor_id", vid);
      }
      setVisitorId(vid);
      const savedSess = localStorage.getItem("mitimbre_chat_session_id");
      if (savedSess) setSessionId(savedSess);
    } catch {
      // ignore storage errors
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(REGION_EVENT, onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const currentRegion = detectUserAmazonRegion();
      setRegion(currentRegion);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          model: "gpt-4o-mini",
          message: clean,
          region: currentRegion,
          session_id: sessionId,
          visitor_id: visitorId,
          page_url:
            typeof window !== "undefined" ? window.location.href : "https://mitimbre.top/",
        }),
      });
      const data = await res.json().catch(() => null);
      if (data?.session_id) {
        setSessionId(data.session_id);
        try {
          localStorage.setItem("mitimbre_chat_session_id", data.session_id);
        } catch {
          // ignore
        }
      }
      if (data?.reply) {
        const recProducts: ChatRecommendedProduct[] = Array.isArray(data.recommended_products)
          ? data.recommended_products
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: String(data.reply),
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.options) && data.options.length > 0) {
          setSuggestions(data.options.slice(0, 3));
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "El servicio de chat en vivo está terminando de activarse. Mientras tanto puedes usar nuestro Selector Interactivo (/selector/) o la Calculadora de Voltios (/calculadora-instalacion/) para encontrar tu modelo exacto.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "No fue posible conectar ahora mismo con el asistente. Prueba de nuevo en unos minutos o abre el Selector Interactivo en MiTimbre.top.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="flex h-[540px] w-[min(94vw,395px)] flex-col overflow-hidden rounded-3xl border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-[16px] font-black leading-tight">Asesor MiTimbre.top</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#ece0d8]/70">
                Especialista en timbres · Amazon {region === "ES" ? "ES" : "USA/Latam"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="rounded-full px-2.5 py-1 text-[18px] font-bold text-[#ece0d8] hover:bg-white/10"
            >
              ×
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f6efe9] p-4 text-[14px]">
            {messages.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-snug ${
                    m.role === "user"
                      ? "ml-auto bg-[#c8101a] text-white"
                      : "mr-auto border border-[#100d0c]/10 bg-white text-[#100d0c]"
                  }`}
                >
                  {m.content}
                </div>

                {m.role === "assistant" &&
                  Array.isArray(m.recommended_products) &&
                  m.recommended_products.length > 0 && (
                    <div className="mr-auto max-w-[95%] space-y-2">
                      {m.recommended_products.map((prod, pIdx) => {
                        const prodRegion = prod.region || region;
                        const showLivePrice = Boolean(
                          prodRegion === "ES" && prod.live === true && prod.price_display
                        );
                        return (
                          <div
                            key={`${prod.name}-${pIdx}`}
                            className="flex items-start gap-2.5 rounded-2xl border border-[#100d0c]/14 bg-white p-2.5 shadow-sm"
                          >
                            {prod.image_url ? (
                              <a
                                href={prod.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1"
                              >
                                <img
                                  src={prod.image_url}
                                  alt={prod.title || prod.name}
                                  loading="lazy"
                                  className="max-h-full max-w-full object-contain"
                                />
                              </a>
                            ) : null}

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1">
                                {prod.badge && (
                                  <span className="rounded-full bg-[#0a2a9c] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white">
                                    {prod.badge}
                                  </span>
                                )}
                                {showLivePrice && prod.in_stock && !prod.is_out_of_stock && (
                                  <span className="font-mono text-[9px] font-bold text-[#1e7a48]">
                                    ✓ En stock
                                  </span>
                                )}
                                {prodRegion === "ES" && prod.live && prod.is_out_of_stock && (
                                  <span className="font-mono text-[9px] font-bold text-amber-700">
                                    Sin stock
                                  </span>
                                )}
                              </div>

                              <p className="mt-1 line-clamp-2 text-[12px] font-black leading-snug text-[#100d0c]">
                                {prod.title || prod.name}
                              </p>

                              {prod.reason && (
                                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#100d0c]/70">
                                  {prod.reason}
                                </p>
                              )}

                              {showLivePrice && (
                                <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                                  <span className="font-mono text-[13px] font-black text-[#100d0c]">
                                    {prod.price_display}
                                  </span>
                                  {prod.list_price_display &&
                                    prod.list_price_display !== prod.price_display && (
                                      <span className="font-mono text-[10px] text-[#100d0c]/50 line-through">
                                        {prod.list_price_display}
                                      </span>
                                    )}
                                  {typeof prod.savings_percentage === "number" &&
                                    prod.savings_percentage > 0 && (
                                      <span className="rounded-full bg-[#1e7a48] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                                        -{prod.savings_percentage}%
                                      </span>
                                    )}
                                </div>
                              )}

                              <a
                                href={prod.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                className="mt-1.5 inline-flex items-center rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition hover:bg-[#a90c15]"
                              >
                                {showLivePrice && prod.price_display
                                  ? `Ver en Amazon.es · ${prod.price_display}`
                                  : `Ver en ${prodRegion === "ES" ? "Amazon.es" : "Amazon.com"}`}
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="mr-auto rounded-2xl bg-white px-3.5 py-2 text-[13px] italic text-[#100d0c]/60">
                Consultando compatibilidad…
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-[#100d0c]/10 bg-[#ece0d8] px-3 py-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="shrink-0 rounded-full border border-[#100d0c]/20 bg-white px-3 py-1 text-[11px] font-bold text-[#100d0c] hover:border-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex gap-2 border-t border-[#100d0c]/10 bg-white p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu consulta…"
              className="flex-1 rounded-full border border-[#100d0c]/20 px-4 py-2 text-[14px] outline-none focus:border-[#c8101a]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#c8101a] px-4 py-2 text-[13px] font-black text-white disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-[#100d0c] px-5 font-black text-[#ece0d8] shadow-xl transition hover:scale-105 hover:bg-[#c8101a]"
          aria-label="Abrir asesor IA de MiTimbre.top"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#c8101a]" />
          <span className="text-[14px]">¿Qué timbre elijo?</span>
        </button>
      )}
    </div>
  );
}
