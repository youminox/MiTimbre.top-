import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description: `Condiciones de uso del sitio web ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="wrap max-w-[860px] space-y-6 text-[16px] leading-relaxed text-[#100d0c]/88">
        <h1 className="ravel-h text-[clamp(32px,4.8vw,56px)]">Términos y Condiciones</h1>
        <p>
          El acceso y uso de <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
          <strong>{LEGAL_OWNER.name}</strong> ({LEGAL_OWNER.address} · {LEGAL_OWNER.email}), implica
          la aceptación de estas condiciones de uso.
        </p>
        <h2 className="pt-2 text-[22px] font-black">1. Carácter informativo y seguridad eléctrica</h2>
        <p>
          Las guías, calculadoras de transformadores y comparativas publicadas tienen fines
          informativos y divulgativos. Antes de manipular cuadros eléctricos de 110V/230V, corta el
          suministro general o contrata a un electricista autorizado.
        </p>
        <h2 className="pt-2 text-[22px] font-black">2. Precios y disponibilidad</h2>
        <p>
          Los rangos de precios mostrados son orientativos. El precio definitivo, garantía, envío y
          disponibilidad corresponden en todo momento al vendedor oficial en Amazon.
        </p>
      </div>
    </div>
  );
}
