export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mitimbre-chat";

export const OPEN_CHAT_EVENT = "mitimbre-open-chat";
export const TOOL_TAB_EVENT = "mitimbre-tool-tab";

export type DoorbellToolTab = "selector" | "instalacion" | "suscripciones";

export function openChatWithPrompt(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToTool(tab: DoorbellToolTab = "selector") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(TOOL_TAB_EVENT, { detail: { tab } }));
  const el = document.getElementById("selector") || document.getElementById("herramientas");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    const map: Record<DoorbellToolTab, string> = {
      selector: "/selector/",
      instalacion: "/calculadora-instalacion/",
      suscripciones: "/comparador-suscripciones/",
    };
    window.location.href = map[tab];
  }
}
