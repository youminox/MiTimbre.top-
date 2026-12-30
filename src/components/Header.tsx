"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { openChatWithPrompt } from "@/lib/chat-constants";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header
      className={`ravel-nav fixed left-0 right-0 top-0 z-10 flex items-center justify-between ${
        isHome ? "" : "is-solid"
      }`}
      style={{ padding: "18px var(--pad)" }}
    >
      <Link
        href="/"
        className="font-black tracking-[-0.06em] text-[#100d0c] transition-colors hover:text-[#c8101a]"
        style={{ fontSize: "clamp(26px, 2.5vw, 34px)", lineHeight: 1 }}
      >
        MiTimbre<span className="text-[#c8101a]">.</span>
      </Link>

      <nav
        aria-label="Navegación principal"
        className="flex items-center font-bold text-[#100d0c]"
        style={{ gap: "clamp(16px, 2.4vw, 36px)", fontSize: "clamp(15px, 1.3vw, 18px)" }}
      >
        <Link href="/selector/" className="transition-colors hover:text-[#c8101a]">
          Selector
        </Link>
        <Link href="/guias/" className="transition-colors hover:text-[#c8101a]">
          Guías
        </Link>
        <Link
          href="/calculadora-instalacion/"
          className="hidden transition-colors hover:text-[#c8101a] sm:inline"
        >
          Voltios
        </Link>
        <button
          type="button"
          onClick={() => openChatWithPrompt()}
          className="hidden rounded-full bg-[#100d0c] px-4 py-2 text-[14px] font-black text-[#ece0d8] transition-colors hover:bg-[#c8101a] md:inline-flex"
        >
          Asesor IA
        </button>
      </nav>
    </header>
  );
}
