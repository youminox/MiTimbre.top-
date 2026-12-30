"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { scrollToTool } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelDoorbellShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    const svg = svgRef.current;
    const path = pathRef.current;
    if (!sec || !svg || !path) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!sec || !svg || !path || !visual1Ref.current || !visual2Ref.current) return;
      const sRect = sec.getBoundingClientRect();
      secTop = sRect.top + window.scrollY;
      secHeight = Math.max(sRect.height, 1);
      const W = sRect.width;
      const H = sRect.height;
      const isNarrow = W <= 760;

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      path.setAttribute("stroke-width", `${Math.max(5, W * 0.0065).toFixed(1)}`);

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();

      const startX = isNarrow ? W - 9 : W - 26;
      const startY = 0;
      const p1x = r1.left - sRect.left + r1.width * 0.5;
      const p1y = r1.top - sRect.top + r1.height * 0.5;
      const p2x = r2.left - sRect.left + r2.width * 0.5;
      const p2y = r2.top - sRect.top + r2.height * 0.5;
      const endX = isNarrow ? W - 9 : p2x;
      const endY = H;

      const leg = (x0: number, y0: number, x1: number, y1: number) => {
        const m = (y1 - y0) * 0.55;
        return `C ${x0.toFixed(1)} ${(y0 + m).toFixed(1)}, ${x1.toFixed(1)} ${(y1 - m).toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      };

      const d = isNarrow
        ? `M ${startX.toFixed(1)} ${startY} ${leg(startX, startY, p1x, p1y)} ${leg(p1x, p1y, startX, (p1y + p2y) * 0.5)} ${leg(startX, (p1y + p2y) * 0.5, p2x, p2y)} ${leg(p2x, p2y, endX, endY)}`
        : `M ${startX.toFixed(1)} ${startY} ${leg(startX, startY, p1x, p1y)} ${leg(p1x, p1y, p2x, p2y)} ${leg(p2x, p2y, endX, endY)}`;

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const progress = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - progress)).toFixed(1)}`;
    }

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    };

    buildThread();
    window.addEventListener("resize", buildThread);
    window.addEventListener("load", buildThread);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.fonts?.ready?.then(buildThread);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      id="equipos"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#ece0d8]"
      style={{
        padding: "clamp(110px, 12vw, 200px) var(--pad) clamp(60px, 8vw, 130px)",
      }}
    >
      <svg
        id="yarn"
        ref={svgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        fill="none"
      >
        <path
          ref={pathRef}
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1280px]">
        <h2
          className="ravel-h max-w-4xl"
          style={{ fontSize: "clamp(46px, 8.6vw, 152px)" }}
        >
          Dos caminos.
          <br />
          Cada puerta.
        </h2>

        {/* Row 1: Local storage / zero-subscription smart doorbells */}
        <article
          id="mundo"
          className="grid items-center md:grid-cols-2"
          style={{
            gap: "clamp(20px, 5vw, 90px)",
            marginTop: "clamp(60px, 8vw, 130px)",
          }}
        >
          <div
            ref={visual1Ref}
            data-reveal=""
            className="flex aspect-square max-h-[82vh] w-full items-center justify-center rounded-[2.5rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 shadow-xl"
          >
            <svg viewBox="0 0 400 400" className="h-full w-full max-w-[360px]" fill="none">
              <rect x="122" y="34" width="156" height="332" rx="44" fill="#231c1a" stroke="#ece0d8" strokeWidth="6" />
              <circle cx="200" cy="118" r="46" fill="#0a2a9c" />
              <circle cx="200" cy="118" r="26" fill="#050d26" />
              <circle cx="190" cy="108" r="8" fill="#ece0d8" fillOpacity="0.8" />
              <circle cx="200" cy="202" r="22" fill="#0a2a9c" fillOpacity="0.65" />
              <circle cx="200" cy="202" r="10" fill="#050d26" />
              <circle cx="200" cy="294" r="42" fill="#c8101a" />
              <circle cx="200" cy="294" r="22" stroke="#ece0d8" strokeWidth="6" />
              <circle cx="200" cy="294" r="54" stroke="#c8101a" strokeWidth="4" strokeOpacity="0.4" />
            </svg>
          </div>

          <div data-reveal="" className="space-y-5">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Eufy · Tapo · Reolink · 0 €/mes
            </span>
            <h3
              className="ravel-h"
              style={{ fontSize: "clamp(44px, 6.4vw, 112px)" }}
            >
              Sin cuotas. Todo en local.
            </h3>
            <p
              className="max-w-[22em] text-[#100d0c]/85"
              style={{ fontSize: "clamp(18px, 1.6vw, 25px)", lineHeight: 1.38 }}
            >
              Videotimbres 2K con doble cámara, tarjeta microSD o HomeBase y alertas al móvil en
              tiempo real para no depender de suscripciones obligatorias cada mes.
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button type="button" onClick={() => scrollToTool("selector")} className="btn">
                Abrir selector
              </button>
              <Link href="/categoria/videotimbres-cableados-poe/" className="more">
                Ver modelos sin cuota
              </Link>
            </div>
          </div>
        </article>

        {/* Row 2: 2-Wire Video Intercoms & Apartments */}
        <article
          id="cobalto"
          className="grid items-center md:grid-cols-2"
          style={{
            gap: "clamp(20px, 5vw, 90px)",
            marginTop: "clamp(70px, 9vw, 140px)",
          }}
        >
          <div
            data-reveal=""
            className="order-2 space-y-5 md:order-1"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Ezviz · Fermax · Tegui · Ring Intercom
            </span>
            <h3
              className="ravel-h"
              style={{ fontSize: "clamp(44px, 6.4vw, 112px)", color: "var(--cobalt)" }}
            >
              Dos hilos. Cero obras.
            </h3>
            <p
              className="max-w-[22em] text-[#100d0c]/85"
              style={{ fontSize: "clamp(18px, 1.6vw, 25px)", lineHeight: 1.38 }}
            >
              Videoporteros WiFi, mirillas digitales para puertas blindadas y adaptadores de
              telefonillo que reutilizan tu cableado existente en casas, pisos y oficinas.
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <Link href="/categoria/videoporteros-casas-2-hilos/" className="btn">
                Ver videoporteros
              </Link>
              <Link href="/calculadora-instalacion/" className="more">
                Calcular cable y voltios
              </Link>
            </div>
          </div>

          <div
            ref={visual2Ref}
            data-reveal=""
            className="order-1 flex aspect-square max-h-[82vh] w-full items-center justify-center rounded-[2.5rem] border border-[#0a2a9c]/25 bg-[#0a2a9c] p-8 shadow-xl md:order-2"
          >
            <svg viewBox="0 0 400 400" className="h-full w-full max-w-[360px]" fill="none">
              <rect x="44" y="92" width="312" height="216" rx="26" fill="#ece0d8" stroke="#100d0c" strokeWidth="8" />
              <rect x="66" y="114" width="268" height="150" rx="14" fill="#08217d" />
              <circle cx="200" cy="176" r="34" fill="#ece0d8" fillOpacity="0.26" />
              <path d="M138 264c0-34 28-56 62-56s62 22 62 56" fill="#ece0d8" fillOpacity="0.22" />
              <rect x="132" y="278" width="136" height="14" rx="7" fill="#100d0c" fillOpacity="0.16" />
              <circle cx="200" cy="285" r="8" fill="#c8101a" />
              <path d="M130 308v42M270 308v42" stroke="#dfa84d" strokeWidth="8" strokeLinecap="round" />
            </svg>
          </div>
        </article>
      </div>
    </section>
  );
}
