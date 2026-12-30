import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description: `Información sobre tratamiento de datos, cookies y privacidad en ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PrivacidadPage() {
  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="wrap max-w-[860px] space-y-6 text-[16px] leading-relaxed text-[#100d0c]/88">
        <h1 className="ravel-h text-[clamp(32px,4.8vw,56px)]">Política de Privacidad</h1>
        <p>
          <strong>Responsable del sitio:</strong> {LEGAL_OWNER.name}, domiciliado en{" "}
          {LEGAL_OWNER.address}, correo electrónico{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
            {LEGAL_OWNER.email}
          </a>
          . Dominio: <strong>{SITE_DOMAIN}</strong>.
        </p>
        <h2 className="pt-2 text-[22px] font-black">1. Datos recopilados</h2>
        <p>
          {SITE_DOMAIN} no exige registro de usuario para navegar ni consultar las comparativas.
          Únicamente almacenamos preferencias locales en tu navegador (región de Amazon elegida y
          sesión anónima del asistente IA) y registros técnicos anónimos de interacción cuando
          utilizas el chat en línea o pulsas enlaces comerciales de Amazon con fines estadísticos.
        </p>
        <h2 className="pt-2 text-[22px] font-black">2. Publicidad y afiliación</h2>
        <p>
          Utilizamos Google AdSense (Auto Ads) para mostrar publicidad contextual. Google y sus
          proveedores pueden emplear cookies para ofrecer anuncios basados en visitas anteriores.
          Asimismo, participamos en el Programa de Afiliados de Amazon (`amazon.es` y `amazon.com`).
        </p>
        <h2 className="pt-2 text-[22px] font-black">3. Derechos del usuario</h2>
        <p>
          Puedes ejercer tus derechos de acceso, rectificación, supresión u oposición escribiendo a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
