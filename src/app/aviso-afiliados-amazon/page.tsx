import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description: `Declaración oficial de afiliación a Amazon España (charlielingan-21) y Amazon USA/Latam (charlielingan-20) en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="wrap max-w-[860px] space-y-6 text-[16px] leading-relaxed text-[#100d0c]/88">
        <h1 className="ravel-h text-[clamp(32px,4.8vw,56px)]">Aviso de Afiliados de Amazon</h1>
        <p>
          En calidad de Afiliado de Amazon, <strong>{SITE_DOMAIN}</strong> (propiedad de{" "}
          <strong>{LEGAL_OWNER.name}</strong>, {LEGAL_OWNER.address}) obtiene ingresos por las
          compras adscritas que cumplen los requisitos aplicables.
        </p>
        <p>
          Los enlaces comerciales hacia Amazon España (<code>amazon.es</code>, identificador{" "}
          <code>charlielingan-21</code>) y Amazon USA / Latinoamérica (<code>amazon.com</code>,
          identificador <code>charlielingan-20</code>) están marcados con el atributo HTML{" "}
          <code>rel=&quot;nofollow sponsored&quot;</code> conforme a las directrices de Google y del
          Acuerdo Operativo de Amazon Afiliados. El precio para el comprador no varía.
        </p>
        <p>
          Contacto:{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
