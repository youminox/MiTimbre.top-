import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description: `Datos identificativos legales y de contacto de ${SITE_DOMAIN}, titularidad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="wrap max-w-[860px] space-y-6 text-[16px] leading-relaxed text-[#100d0c]/88">
        <h1 className="ravel-h text-[clamp(32px,4.8vw,56px)]">Aviso Legal y Contacto</h1>
        <ul className="space-y-2 rounded-3xl border border-[#100d0c]/14 bg-white p-7">
          <li>
            <strong>Dominio:</strong> {SITE_DOMAIN}
          </li>
          <li>
            <strong>Titular legal:</strong>{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>
          </li>
          <li>
            <strong>Domicilio:</strong> {LEGAL_OWNER.address}
          </li>
          <li>
            <strong>Correo electrónico:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
}
