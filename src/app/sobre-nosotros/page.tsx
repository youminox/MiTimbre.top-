import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description: `Cómo investigamos, contrastamos especificaciones y evaluamos timbres inteligentes, videoporteros y mirillas digitales en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="wrap max-w-[880px] space-y-8">
        <div>
          <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Metodología Editorial
          </span>
          <h1 className="ravel-h mt-4 text-[clamp(34px,5vw,60px)]">
            Cómo evaluamos en {SITE_DOMAIN}.
          </h1>
        </div>

        <section className="space-y-4 text-[17px] leading-relaxed text-[#100d0c]/88">
          <p>
            <strong>{SITE_DOMAIN}</strong> es un portal independiente en español propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), dedicado exclusivamente a timbres inteligentes, videoporteros
            cableados de 2 hilos, mirillas digitales, timbres inalámbricos RF e intercomunicadores
            para hogares y oficinas.
          </p>
          <h2 className="pt-4 text-[26px] font-black">Criterios técnicos de análisis</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Compatibilidad eléctrica real:</strong> revisamos rangos AC/DC (8–24V),
              potencia en VA, compatibilidad con buses de 2 hilos no polarizados y sistemas 4+N.
            </li>
            <li>
              <strong>Coste total de propiedad:</strong> diferenciamos equipos con almacenamiento
              local (microSD, HomeBase, NVR/ONVIF) frente a planes de suscripción mensual en la nube.
            </li>
            <li>
              <strong>Conectividad y ecosistemas:</strong> verificamos bandas WiFi 2.4/5 GHz,
              Ethernet PoE, latencia de aviso y compatibilidad con Alexa, Google Home, Apple HomeKit
              y Home Assistant.
            </li>
            <li>
              <strong>Transparencia comercial:</strong> los enlaces a Amazon España y USA/Latam no
              condicionan nuestras críticas ni los puntos a mejorar de cada producto.
            </li>
          </ul>
          <p>
            Para consultas o correcciones técnicas, escríbenos a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
