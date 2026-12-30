export const SITE_NAME = "MiTimbre.top";
export const SITE_DOMAIN = "MiTimbre.top";
export const SITE_URL = "https://mitimbre.top";
export const SITE_TAGLINE =
  "Guía de Timbres Inteligentes, Videoporteros y Control de Acceso + Selector Interactivo";
export const LAUNCH_DATE_ISO = "2026-12-30";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialSite: "https://charlielingan.com",
  ventures: ["You Minox", "Venzzio", "Proflimsa"],
} as const;

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  accentHex: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "videotimbres-inteligentes-bateria",
    name: "Videotimbres Inteligentes a Batería",
    shortName: "Videotimbres Batería",
    badge: "Sin Cables",
    description:
      "Análisis y comparativas de timbres con cámara inalámbricos y batería extraíble (Ring, Eufy, TP-Link Tapo, Blink, Aqara, Google Nest, Ezviz, Reolink y Arlo) para casas y viviendas en alquiler sin obras.",
    accentHex: "#c8101a",
  },
  {
    id: "videotimbres-cableados-poe",
    name: "Videotimbres Cableados, PoE y Sin Suscripción",
    shortName: "Cableados y Sin Cuota",
    badge: "Local & PoE",
    description:
      "Modelos con alimentación continua 8–24V o Ethernet PoE y grabación local sin cuotas mensuales (Reolink D340P/D340W, Ring Wired/Pro, Nest Wired, Tapo D130, Netatmo, Ubiquiti G4 y Amcrest).",
    accentHex: "#0a2a9c",
  },
  {
    id: "videoporteros-casas-2-hilos",
    name: "Videoporteros para Casas, Chalets y 2 Hilos",
    shortName: "Videoporteros 2 Hilos",
    badge: "Casas & Chalets",
    description:
      "Kits completos con placa exterior y monitor táctil interior en bus de 2 hilos no polarizado y WiFi (Ezviz HP7/CP7/HP5, Fermax Way-Fi/DUOX Plus, Tegui/BTicino, Philips WelcomeEye, Comelit, Hikvision y Golmar).",
    accentHex: "#7a4a00",
  },
  {
    id: "departamentos-mirillas-telefonillos",
    name: "Departamentos, Mirillas Digitales y Telefonillos",
    shortName: "Pisos y Mirillas",
    badge: "Departamentos",
    description:
      "Soluciones para pisos y edificios sin fachada propia: adaptadores de telefonillo comunitario (Ring Intercom, Nuki Opener), mirillas digitales WiFi (Ezviz DP2C/CP4, Yale, AYR) y telefonillos universales 4+N.",
    accentHex: "#c8101a",
  },
  {
    id: "timbres-inalambricos-sin-wifi",
    name: "Timbres Inalámbricos RF, Cinéticos y Accesibilidad",
    shortName: "Inalámbricos RF",
    badge: "Sin Pilas / 300m",
    description:
      "Timbres por radiofrecuencia sin internet, pulsadores cinéticos piezoeléctricos sin baterías, kits impermeables de largo alcance y avisadores con flash LED o botón SOS (AVANTEK, Honeywell Home, TeckNet, Byron y CallToU).",
    accentHex: "#0a2a9c",
  },
  {
    id: "intercomunicadores-oficinas-hogar",
    name: "Intercomunicadores para Oficinas, Locales y Hogar",
    shortName: "Oficinas e Interfón",
    badge: "Full-Duplex & SIP",
    description:
      "Sistemas de comunicación habitación a habitación sin WiFi y videoporteros IP/SIP con control de acceso RFID o huella para despachos, clínicas, locales y coworkings (Hosmart, Wuloo, Grandstream, Fanvil y Ubiquiti).",
    accentHex: "#7a4a00",
  },
  {
    id: "monitores-pantallas-campanillas",
    name: "Monitores, Pantallas Inteligentes y Campanillas Chime",
    shortName: "Pantallas y Chimes",
    badge: "Echo / Nest / Hubs",
    description:
      "Pantallas donde ver quién llama al instante, repetidores WiFi, campanillas interiores y bases de grabación local (Echo Show, Nest Hub, Ring Chime/Pro, Eufy HomeBase S380, Tapo H200 y Ezviz SD7).",
    accentHex: "#100d0c",
  },
  {
    id: "alimentacion-transformadores-accesorios",
    name: "Alimentación, Transformadores, Solar y Montaje",
    shortName: "Transformadores y Solar",
    badge: "8-24V & Antirrobo",
    description:
      "Fuentes de alimentación carril DIN y enchufables 18–24V, paneles solares, soportes antirrobo sin taladrar, cuñas angulares, abrepuertas eléctricos 12V y tarjetas microSD High Endurance.",
    accentHex: "#0a2a9c",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
