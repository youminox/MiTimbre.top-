import Link from "next/link";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-[#100d0c]/15 bg-[#100d0c] py-16 text-[#ece0d8]">
      <div className="wrap grid gap-10 md:grid-cols-4">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-block text-[32px] font-black tracking-[-0.06em] text-[#ece0d8]"
          >
            MiTimbre<span className="text-[#c8101a]">.</span>
          </Link>
          <p className="text-[14px] leading-relaxed text-[#ece0d8]/75">
            Guía técnica y comparativas honestas en español sobre timbres inteligentes,
            videoporteros de 2 hilos, mirillas digitales e intercomunicadores para viviendas y
            oficinas.
          </p>
        </div>

        <div>
          <h3 className="font-mono text-[12px] font-bold uppercase tracking-wider text-[#ece0d8]/60">
            Categorías
          </h3>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            {CLUSTERS.slice(0, 4).map((c) => (
              <li key={c.id}>
                <Link
                  href={`/categoria/${c.id}/`}
                  className="text-[#ece0d8]/85 transition-colors hover:text-white"
                >
                  {c.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[12px] font-bold uppercase tracking-wider text-[#ece0d8]/60">
            Más Sistemas
          </h3>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            {CLUSTERS.slice(4).map((c) => (
              <li key={c.id}>
                <Link
                  href={`/categoria/${c.id}/`}
                  className="text-[#ece0d8]/85 transition-colors hover:text-white"
                >
                  {c.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[12px] font-bold uppercase tracking-wider text-[#ece0d8]/60">
            Herramientas y Legal
          </h3>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            <li>
              <Link href="/selector/" className="text-[#ece0d8]/85 hover:text-white">
                Selector Interactivo
              </Link>
            </li>
            <li>
              <Link href="/calculadora-instalacion/" className="text-[#ece0d8]/85 hover:text-white">
                Calculadora de Voltios
              </Link>
            </li>
            <li>
              <Link href="/comparador-suscripciones/" className="text-[#ece0d8]/85 hover:text-white">
                Comparador Sin Cuota
              </Link>
            </li>
            <li>
              <Link href="/mapa-del-sitio/" className="text-[#ece0d8]/85 hover:text-white">
                Mapa del Sitio
              </Link>
            </li>
            <li>
              <Link href="/sobre-nosotros/" className="text-[#ece0d8]/85 hover:text-white">
                Sobre Nosotros
              </Link>
            </li>
            <li>
              <Link href="/aviso-afiliados-amazon/" className="text-[#ece0d8]/85 hover:text-white">
                Aviso de Afiliados
              </Link>
            </li>
            <li>
              <Link href="/politica-de-privacidad/" className="text-[#ece0d8]/85 hover:text-white">
                Política de Privacidad
              </Link>
            </li>
            <li>
              <Link href="/terminos-y-condiciones/" className="text-[#ece0d8]/85 hover:text-white">
                Términos y Condiciones
              </Link>
            </li>
            <li>
              <Link href="/aviso-legal/" className="text-[#ece0d8]/85 hover:text-white">
                Aviso Legal
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="wrap mt-12 flex flex-col gap-3 border-t border-[#ece0d8]/15 pt-8 text-[13px] text-[#ece0d8]/70 md:flex-row md:items-center md:justify-between">
        <p>
          Esta web es Propiedad de{" "}
          <Link
            href="/carlos-eden-lingan-borja/"
            className="font-bold text-[#ece0d8] underline decoration-[#c8101a] decoration-2 underline-offset-4 hover:text-white"
          >
            {LEGAL_OWNER.name}
          </Link>
          .
        </p>
        <p>
          © {new Date().getUTCFullYear()} {SITE_DOMAIN} · Participamos en el Programa de Afiliados
          de Amazon EU y Amazon.com.
        </p>
      </div>
    </footer>
  );
}
