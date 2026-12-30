#!/usr/bin/env node
/**
 * Builds data/seo-plan.json (JSONL: 1 compact object per line) with 300 unique anti-spam articles:
 * - 140 Transactional: 16 top-ranking, 66 single-product, 14 brand, 28 product-type, 16 vs-comparison
 * - 160 Informational: 20 per each of the 8 Silo Clusters
 * - Exactly 20 requiresImage=true (all Day-1 indexed)
 * - 60 Day-1 indexed (20%, 7-8 per cluster) + 240 Vault (80%, 2/day Round-Robin 2026-12-31 -> 2027-04-29)
 */
import fs from "node:fs";
import path from "node:path";

const LAUNCH_DATE = "2026-12-30";
const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, "data", "seo-plan.json");

function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// 1. TOP-RANKING (16 = 2 per cluster, ALL 16 have requiresImage: true)
// ---------------------------------------------------------------------------
const TOP_RANKINGS = [
  {
    slug: "mejores-timbres-inteligentes-camara-calidad-precio",
    cluster: "videotimbres-inteligentes-bateria",
    kw: "mejores timbres inteligentes con cámara calidad precio",
    title: "Mejores Timbres Inteligentes con Cámara Calidad Precio",
    desc: "Ranking actualizado de los mejores timbres inteligentes con cámara en Amazon: comparamos Ring, Eufy, Tapo, Nest y Blink con y sin cuota mensual.",
    models: ["Eufy Video Doorbell E340", "TP-Link Tapo D235", "Ring Battery Video Doorbell Plus", "Google Nest Doorbell Batería", "Blink Video Doorbell"],
    brief: "Smart WiFi video doorbell with dark matte camera lens mounted cleanly beside a solid oak residential front door in bright morning daylight",
  },
  {
    slug: "mejores-videotimbres-bateria-sin-cables",
    cluster: "videotimbres-inteligentes-bateria",
    kw: "mejores videotimbres con batería sin cables",
    title: "Mejores Videotimbres con Batería Sin Cables en Amazon",
    desc: "Comparativa de los videotimbres inalámbricos a batería con mayor autonomía real, carga USB-C y detección fiable de personas sin hacer obras.",
    models: ["TP-Link Tapo D230S1", "Eufy Video Doorbell C31", "Ring Battery Video Doorbell 2K", "Aqara Video Doorbell G4", "Ezviz EP3x Pro"],
    brief: "Sleek cordless battery-powered video doorbell attached neatly to white textured stucco wall next to an olive tree planter under soft afternoon light",
  },
  {
    slug: "mejores-timbres-inteligentes-sin-suscripcion-mensual",
    cluster: "videotimbres-cableados-poe",
    kw: "mejores timbres inteligentes sin suscripción mensual",
    title: "Mejores Timbres Inteligentes Sin Suscripción Mensual",
    desc: "Guía comparativa de videotimbres con grabación local microSD o HomeBase para ahorrar cuotas mensuales: Eufy, TP-Link Tapo, Reolink y Aqara.",
    models: ["Reolink Video Doorbell WiFi D340W", "Eufy Video Doorbell E340", "TP-Link Tapo D235", "Aqara Video Doorbell G4", "Eufy Video Doorbell S330"],
    brief: "Modern dark graphite smart doorbell paired beside an indoor wireless hub and microSD card resting on a minimalist warm oak entry console",
  },
  {
    slug: "mejores-videotimbres-cableados-poe",
    cluster: "videotimbres-cableados-poe",
    kw: "mejores videotimbres cableados y poe",
    title: "Mejores Videotimbres Cableados y PoE: Top Amazon",
    desc: "Análisis de los mejores timbres inteligentes con alimentación continua 8–24V y Ethernet PoE para conexión estable 24/7 sin recargar baterías.",
    models: ["Reolink Video Doorbell PoE D340P", "Ring Wired Video Doorbell Pro", "Ubiquiti UniFi G4 Doorbell Pro", "Google Nest Doorbell Cableado", "TP-Link Tapo D130"],
    brief: "Hardwired brushed metal PoE video doorbell connected smoothly on dark architectural slate cladding near an angled entrance light at blue hour",
  },
  {
    slug: "mejores-videoporteros-wifi-2-hilos-casas-chalets",
    cluster: "videoporteros-casas-2-hilos",
    kw: "mejores videoporteros wifi 2 hilos para casas",
    title: "Mejores Videoporteros WiFi de 2 Hilos para Casas",
    desc: "Comparativa de kits de videoportero 2 hilos con monitor de 7 pulgadas y app móvil: Ezviz HP7, Fermax Way-Fi Plus, BTicino y Philips WelcomeEye.",
    models: ["Ezviz HP7 2K", "Fermax Way-Fi Plus 1571", "BTicino EasyKit WiFi 7", "Philips WelcomeEye Connect 3", "Comelit Quadra Mini WiFi"],
    brief: "Ultra-slim 7-inch touchscreen indoor video intercom monitor displaying a sunlit porch entryway on a clean plastered cream hallway wall",
  },
  {
    slug: "mejores-videoporteros-viviendas-unifamiliares-apertura-puerta",
    cluster: "videoporteros-casas-2-hilos",
    kw: "mejores videoporteros viviendas unifamiliares apertura puerta",
    title: "Mejores Videoporteros para Viviendas y Apertura Remota",
    desc: "Descubre los kits de videoportero unifamiliares con apertura de puerta peatonal y cancela motorizada más fiables disponibles en Amazon.",
    models: ["Ezviz CP7 2K", "Ezviz HP5", "Hikvision DS-KIS603-P", "Golmar Soul 7 WiFi", "SCS Sentinel VisioFirst 7"],
    brief: "Weatherproof aluminum outdoor intercom station mounted on a stone garden pillar beside a matte black steel residential driveway gate",
  },
  {
    slug: "mejores-mirillas-digitales-camara-wifi-departamentos",
    cluster: "departamentos-mirillas-telefonillos",
    kw: "mejores mirillas digitales con cámara wifi",
    title: "Mejores Mirillas Digitales WiFi para Departamentos",
    desc: "Top de mirillas electrónicas con pantalla interior y detección de movimiento para pisos y puertas blindadas sin taladrar la fachada comunitaria.",
    models: ["Ezviz DP2C", "Ezviz CP4", "Yale Recording Digital Viewer", "AYR 760 WiFi", "Ring Peephole Cam"],
    brief: "Sleek interior 4.3-inch digital peephole viewer monitor installed cleanly on a walnut armored apartment door in warm natural hallway light",
  },
  {
    slug: "mejores-adaptadores-inteligentes-telefonillos-universales",
    cluster: "departamentos-mirillas-telefonillos",
    kw: "mejores adaptadores inteligentes para telefonillos",
    title: "Mejores Adaptadores Inteligentes para Telefonillos",
    desc: "Comparamos Ring Intercom, Nuki Opener y telefonillos universales 4+N para contestar y abrir el portal desde el móvil en tu departamento.",
    models: ["Ring Intercom", "Nuki Opener", "Fermax Loft Universal 3399", "Tegui T-71U Universal", "Golmar T-510R"],
    brief: "Compact minimalist white smart intercom retrofit module mounted neatly beside a classic handset inside a bright European apartment entryway",
  },
  {
    slug: "mejores-timbres-inalambricos-exterior-impermeables-largo-alcance",
    cluster: "timbres-inalambricos-sin-wifi",
    kw: "mejores timbres inalámbricos exterior largo alcance",
    title: "Mejores Timbres Inalámbricos de Exterior Largo Alcance",
    desc: "Ranking de timbres inalámbricos por radiofrecuencia sin WiFi (300–400 m) e impermeables IP55/IP65 para jardines, portones y casas grandes.",
    models: ["AVANTEK D-3B", "Honeywell Home DC915N", "PHYSEN 300m Impermeable", "SECRUI Timbre RF", "FOSMON WaveLink"],
    brief: "Waterproof matte black wireless doorbell push button with subtle glowing blue ring mounted on a rain-dampened brick garden gate column",
  },
  {
    slug: "mejores-timbres-inalambricos-sin-pilas-cineticos",
    cluster: "timbres-inalambricos-sin-wifi",
    kw: "mejores timbres inalámbricos sin pilas cinéticos",
    title: "Mejores Timbres Inalámbricos Sin Pilas (Cinéticos)",
    desc: "Análisis de los mejores timbres autoalimentados por energía cinética sin baterías ni mantenimiento para puertas exteriores, oficinas y pisos.",
    models: ["TeckNet Cinético Sin Pilas", "Byron DBY-23521 Eco", "Honeywell Home DW313S", "AVANTEK CW-21", "CACAZI Kinetic IP55"],
    brief: "Minimalist white self-powered kinetic doorbell button next to a clean modern indoor plug-in chime receiver inside a sunny home corridor",
  },
  {
    slug: "mejores-intercomunicadores-inalambricos-casa-oficina",
    cluster: "intercomunicadores-oficinas-hogar",
    kw: "mejores intercomunicadores inalámbricos casa y oficina",
    title: "Mejores Intercomunicadores Inalámbricos Casa y Oficina",
    desc: "Comparamos intercomunicadores full-duplex y multicanal de largo alcance sin WiFi para habitaciones, clínicas, almacenes y negocios.",
    models: ["Hosmart HY-810 UltraSpeak Pro", "Wuloo WL666 1 Milla", "SanzuCO Intercomunicador", "Chtoocy Full-Duplex", "Hosmart HY-616B"],
    brief: "Pair of sleek dark charcoal wireless full-duplex desk intercom stations placed cleanly on a modern natural oak office desk in window light",
  },
  {
    slug: "mejores-videoporteros-ip-control-acceso-oficinas",
    cluster: "intercomunicadores-oficinas-hogar",
    kw: "mejores videoporteros ip control de acceso oficinas",
    title: "Mejores Videoporteros IP para Oficinas y Empresas",
    desc: "Guía de compra de videoporteros IP/SIP con lector RFID, huella y PoE IK10/IP66 para despachos, coworkings, clínicas y locales comerciales.",
    models: ["Grandstream GDS3710", "Fanvil i16SV", "Ubiquiti UniFi Access Intercom", "Hikvision DS-K1T341AMF", "Grandstream GDS3712"],
    brief: "Brushed stainless steel IP access control video intercom mounted smoothly beside a glass startup office entrance door in cool daylight",
  },
  {
    slug: "mejores-pantallas-inteligentes-monitores-videotimbres",
    cluster: "monitores-pantallas-campanillas",
    kw: "mejores pantallas inteligentes para videotimbres",
    title: "Mejores Pantallas Inteligentes para Ver tu Videotimbre",
    desc: "Comparamos Echo Show 8, Echo Show 5, Echo Hub y Google Nest Hub para ver automáticamente en pantalla quién llama a la puerta.",
    models: ["Amazon Echo Show 8 3a Gen", "Amazon Echo Hub 8", "Google Nest Hub 2a Gen", "Google Nest Hub Max", "Ezviz SD7 Monitor"],
    brief: "Compact angled smart home touchscreen display showing a residential porch live view on a sunlit warm stone kitchen countertop",
  },
  {
    slug: "mejores-campanillas-wifi-chimes-hubs-almacenamiento",
    cluster: "monitores-pantallas-campanillas",
    kw: "mejores campanillas wifi chimes y hubs para timbres",
    title: "Mejores Campanillas WiFi, Chimes y Hubs para Timbres",
    desc: "Comparativa de receptores interiores, repetidores WiFi y hubs con almacenamiento local SSD/microSD para Ring, Eufy, Tapo y Reolink.",
    models: ["Ring Chime Pro", "Ring Chime 3a Gen", "Eufy HomeBase S380", "TP-Link Tapo H200", "Reolink Chime V2"],
    brief: "Minimalist white smart plug-in chime and compact matte black home storage hub neatly placed near an indoor hallway electrical outlet",
  },
  {
    slug: "mejores-transformadores-8-24v-fuentes-timbres-inteligentes",
    cluster: "alimentacion-transformadores-accesorios",
    kw: "mejores transformadores 8 24v para timbres inteligentes",
    title: "Mejores Transformadores 8–24V para Timbres Inteligentes",
    desc: "Selección de transformadores de carril DIN y fuentes enchufables de 18V y 24V compatibles con Ring, Nest, Eufy, Reolink y videoporteros.",
    models: ["Ring Transformador Carril DIN 24V", "ABB TM30/24", "Legrand 413091", "Voyaux Fuente 24V Enchufe", "OhmKat Fuente Universal"],
    brief: "Precision DIN rail electrical doorbell transformer neatly aligned beside insulated copper low-voltage wires on a clean gray studio mat",
  },
  {
    slug: "mejores-soportes-antirrobo-sin-taladrar-paneles-solares-timbres",
    cluster: "alimentacion-transformadores-accesorios",
    kw: "mejores soportes antirrobo y paneles solares para timbres",
    title: "Mejores Soportes Antirrobo y Paneles Solares Timbres",
    desc: "Top de soportes de pinza sin taladrar para alquiler, cuñas angulares 15°–45° y cargadores solares compatibles con Ring, Eufy, Blink y Tapo.",
    models: ["Wasserstein Soporte Antirrobo", "Wasserstein Panel Solar Ring", "Ring Solar Charger USB-C", "Cuña Angular 30-45 grados", "Funda Silicona Exterior"],
    brief: "Matte black anti-theft clamp bracket holding a compact video doorbell cleanly on an edge of a painted wooden apartment door with small solar panel above",
  },
];

// ---------------------------------------------------------------------------
// 2. SINGLE-PRODUCT (66 exact real Amazon models across all 8 clusters)
//    Note: first 4 flagged have requiresImage: true (total 16 + 4 = 20 images!)
// ---------------------------------------------------------------------------
const SINGLE_PRODUCTS = [
  // Cluster 1: videotimbres-inteligentes-bateria (11)
  ["eufy-video-doorbell-e340-analisis-opiniones", "videotimbres-inteligentes-bateria", "Eufy Video Doorbell E340", "eufy video doorbell e340 analisis", true, "Dual-camera dark matte smart video doorbell displaying lower package lens mounted on a warm terracotta brick porch beside a cardboard delivery box"],
  ["tp-link-tapo-d235-analisis-opiniones", "videotimbres-inteligentes-bateria", "TP-Link Tapo D235", "tp-link tapo d235 analisis", true, "Wide-angle 180-degree black and white minimalist battery doorbell positioned on a contemporary dark slate house entryway frame in crisp skylight"],
  ["tp-link-tapo-d230s1-analisis-opiniones", "videotimbres-inteligentes-bateria", "TP-Link Tapo D230S1", "tp-link tapo d230s1 analisis", false],
  ["tp-link-tapo-d210-analisis-opiniones", "videotimbres-inteligentes-bateria", "TP-Link Tapo D210", "tp-link tapo d210 analisis", false],
  ["ring-battery-doorbell-plus-analisis-opiniones", "videotimbres-inteligentes-bateria", "Ring Battery Video Doorbell Plus", "ring battery doorbell plus analisis", false],
  ["ring-battery-doorbell-pro-analisis-opiniones", "videotimbres-inteligentes-bateria", "Ring Battery Doorbell Pro", "ring battery doorbell pro analisis", false],
  ["ring-battery-doorbell-2k-analisis-opiniones", "videotimbres-inteligentes-bateria", "Ring Battery Video Doorbell 2K", "ring battery doorbell 2k analisis", false],
  ["eufy-video-doorbell-c31-analisis-opiniones", "videotimbres-inteligentes-bateria", "Eufy Video Doorbell C31", "eufy video doorbell c31 analisis", false],
  ["eufy-video-doorbell-s330-analisis-opiniones", "videotimbres-inteligentes-bateria", "Eufy Video Doorbell S330", "eufy video doorbell s330 analisis", false],
  ["google-nest-doorbell-bateria-analisis-opiniones", "videotimbres-inteligentes-bateria", "Google Nest Doorbell (Batería)", "google nest doorbell bateria analisis", false],
  ["blink-video-doorbell-sync-module-2-analisis-opiniones", "videotimbres-inteligentes-bateria", "Blink Video Doorbell + Sync Module 2", "blink video doorbell sync module 2 analisis", false],
  ["aqara-video-doorbell-g4-analisis-opiniones", "videotimbres-inteligentes-bateria", "Aqara Video Doorbell G4", "aqara video doorbell g4 analisis", false],
  ["ezviz-ep3x-pro-analisis-opiniones", "videotimbres-inteligentes-bateria", "Ezviz EP3x Pro", "ezviz ep3x pro analisis", false],
  ["arlo-video-doorbell-2k-analisis-opiniones", "videotimbres-inteligentes-bateria", "Arlo Video Doorbell 2K 2a Gen", "arlo video doorbell 2k analisis", false],
  ["reolink-battery-doorbell-2k-analisis-opiniones", "videotimbres-inteligentes-bateria", "Reolink Battery Doorbell 2K", "reolink battery doorbell 2k analisis", false],
  ["aosu-doorbell-ultra-v8s-analisis-opiniones", "videotimbres-inteligentes-bateria", "AOSU Video Doorbell Ultra V8S", "aosu video doorbell ultra v8s analisis", false],
  ["imou-doorbell-2s-analisis-opiniones", "videotimbres-inteligentes-bateria", "Imou Doorbell 2S", "imou doorbell 2s analisis", false],

  // Cluster 2: videotimbres-cableados-poe (9)
  ["reolink-video-doorbell-poe-analisis-opiniones", "videotimbres-cableados-poe", "Reolink Video Doorbell PoE (D340P)", "reolink video doorbell poe analisis", false],
  ["reolink-video-doorbell-wifi-analisis-opiniones", "videotimbres-cableados-poe", "Reolink Video Doorbell WiFi (D340W)", "reolink video doorbell wifi analisis", false],
  ["ring-video-doorbell-wired-analisis-opiniones", "videotimbres-cableados-poe", "Ring Video Doorbell Wired", "ring video doorbell wired analisis", false],
  ["ring-wired-doorbell-pro-analisis-opiniones", "videotimbres-cableados-poe", "Ring Wired Doorbell Pro", "ring wired doorbell pro analisis", false],
  ["ring-video-doorbell-elite-poe-analisis-opiniones", "videotimbres-cableados-poe", "Ring Video Doorbell Elite PoE", "ring video doorbell elite poe analisis", false],
  ["google-nest-doorbell-cableado-analisis-opiniones", "videotimbres-cableados-poe", "Google Nest Doorbell Cableado 2a Gen", "google nest doorbell cableado analisis", false],
  ["tp-link-tapo-d130-analisis-opiniones", "videotimbres-cableados-poe", "TP-Link Tapo D130", "tp-link tapo d130 analisis", false],
  ["netatmo-smart-video-doorbell-analisis-opiniones", "videotimbres-cableados-poe", "Netatmo Smart Video Doorbell", "netatmo smart video doorbell analisis", false],
  ["ubiquiti-unifi-g4-doorbell-pro-analisis-opiniones", "videotimbres-cableados-poe", "Ubiquiti UniFi G4 Doorbell Pro", "ubiquiti unifi g4 doorbell pro analisis", false],
  ["amcrest-ad410-analisis-opiniones", "videotimbres-cableados-poe", "Amcrest AD410", "amcrest ad410 analisis", false],

  // Cluster 3: videoporteros-casas-2-hilos (10)
  ["ezviz-hp7-videoportero-2k-wifi-analisis-opiniones", "videoporteros-casas-2-hilos", "Ezviz HP7 Videoportero 2K WiFi", "ezviz hp7 videoportero 2k analisis", true, "Premium brushed gray outdoor 2-wire video intercom station paired with sleek indoor 7-inch touch screen inside a modern bright home entrance"],
  ["ezviz-cp7-videoportero-2k-analisis-opiniones", "videoporteros-casas-2-hilos", "Ezviz CP7 2K", "ezviz cp7 videoportero analisis", false],
  ["ezviz-hp5-videoportero-wifi-analisis-opiniones", "videoporteros-casas-2-hilos", "Ezviz HP5", "ezviz hp5 videoportero analisis", false],
  ["fermax-way-fi-plus-analisis-opiniones", "videoporteros-casas-2-hilos", "Fermax Way-Fi Plus 1571", "fermax way-fi plus analisis", false],
  ["fermax-city-veo-xs-wifi-analisis-opiniones", "videoporteros-casas-2-hilos", "Fermax City VEO-XS WiFi 94511", "fermax city veo-xs wifi analisis", false],
  ["bticino-tegui-classe-100x16e-analisis-opiniones", "videoporteros-casas-2-hilos", "BTicino / Tegui Classe 100X16E", "bticino tegui classe 100x16e analisis", false],
  ["philips-welcomeeye-connect-3-analisis-opiniones", "videoporteros-casas-2-hilos", "Philips WelcomeEye Connect 3", "philips welcomeeye connect 3 analisis", false],
  ["comelit-quadra-mini-wifi-analisis-opiniones", "videoporteros-casas-2-hilos", "Comelit Quadra Mini WiFi 8461V", "comelit quadra mini wifi analisis", false],
  ["hikvision-ds-kis603-p-analisis-opiniones", "videoporteros-casas-2-hilos", "Hikvision DS-KIS603-P", "hikvision ds-kis603-p analisis", false],
  ["golmar-soul-7-wifi-analisis-opiniones", "videoporteros-casas-2-hilos", "Golmar Soul 7 WiFi", "golmar soul 7 wifi analisis", false],

  // Cluster 4: departamentos-mirillas-telefonillos (7)
  ["ring-intercom-analisis-opiniones-compatibilidad", "departamentos-mirillas-telefonillos", "Ring Intercom", "ring intercom analisis opiniones compatibilidad", true, "Minimalist ivory smart retrofit intercom device attached neatly to a residential hallway wall next to an apartment handset in warm morning light"],
  ["nuki-opener-analisis-opiniones", "departamentos-mirillas-telefonillos", "Nuki Opener", "nuki opener analisis opiniones", false],
  ["ezviz-dp2c-mirilla-digital-analisis-opiniones", "departamentos-mirillas-telefonillos", "Ezviz DP2C Mirilla Digital", "ezviz dp2c mirilla digital analisis", false],
  ["ezviz-cp4-mirilla-digital-analisis-opiniones", "departamentos-mirillas-telefonillos", "Ezviz CP4 Mirilla Digital", "ezviz cp4 mirilla digital analisis", false],
  ["yale-mirilla-digital-grabacion-analisis-opiniones", "departamentos-mirillas-telefonillos", "Yale Recording Digital Door Viewer", "yale mirilla digital grabacion analisis", false],
  ["ayr-760-wifi-mirilla-digital-analisis-opiniones", "departamentos-mirillas-telefonillos", "AYR 760 WiFi", "ayr 760 wifi mirilla digital analisis", false],
  ["fermax-loft-universal-3399-analisis-opiniones", "departamentos-mirillas-telefonillos", "Fermax Loft Universal 3399", "fermax loft universal 3399 analisis", false],

  // Cluster 5: timbres-inalambricos-sin-wifi (6)
  ["avantek-d-3b-timbre-inalambrico-analisis-opiniones", "timbres-inalambricos-sin-wifi", "AVANTEK D-3B", "avantek d-3b timbre inalambrico analisis", false],
  ["honeywell-home-dc915n-serie-9-analisis-opiniones", "timbres-inalambricos-sin-wifi", "Honeywell Home DC915N Serie 9", "honeywell home dc915n analisis", false],
  ["honeywell-home-dc313n-serie-3-analisis-opiniones", "timbres-inalambricos-sin-wifi", "Honeywell Home DC313N Serie 3", "honeywell home dc313n analisis", false],
  ["tecknet-timbre-cinetico-sin-pilas-analisis-opiniones", "timbres-inalambricos-sin-wifi", "TeckNet Timbre Cinético Sin Pilas", "tecknet timbre cinetico sin pilas analisis", false],
  ["byron-dby-23521-eco-analisis-opiniones", "timbres-inalambricos-sin-wifi", "Byron DBY-23521 Eco", "byron dby-23521 eco analisis", false],
  ["calltou-timbre-sos-mayores-analisis-opiniones", "timbres-inalambricos-sin-wifi", "CallToU Timbre SOS Inalámbrico", "calltou timbre sos adultos mayores analisis", false],

  // Cluster 6: intercomunicadores-oficinas-hogar (5)
  ["hosmart-hy-810-ultraspeak-pro-analisis-opiniones", "intercomunicadores-oficinas-hogar", "Hosmart HY-810 UltraSpeak Pro", "hosmart hy-810 ultraspeak pro analisis", false],
  ["wuloo-wl666-intercomunicador-analisis-opiniones", "intercomunicadores-oficinas-hogar", "Wuloo WL666 Multicanal", "wuloo wl666 intercomunicador analisis", false],
  ["grandstream-gds3710-videoportero-ip-analisis-opiniones", "intercomunicadores-oficinas-hogar", "Grandstream GDS3710 IP SIP", "grandstream gds3710 videoportero ip analisis", false],
  ["fanvil-i16sv-intercomunicador-sip-analisis-opiniones", "intercomunicadores-oficinas-hogar", "Fanvil i16SV SIP", "fanvil i16sv intercomunicador sip analisis", false],
  ["hikvision-ds-k1t341amf-control-acceso-analisis-opiniones", "intercomunicadores-oficinas-hogar", "Hikvision DS-K1T341AMF", "hikvision ds-k1t341amf analisis", false],

  // Cluster 7: monitores-pantallas-campanillas (6)
  ["ring-chime-pro-analisis-opiniones", "monitores-pantallas-campanillas", "Ring Chime Pro", "ring chime pro analisis opiniones", false],
  ["ring-chime-3-generacion-analisis-opiniones", "monitores-pantallas-campanillas", "Ring Chime 3a Gen", "ring chime 3a generacion analisis", false],
  ["eufy-homebase-s380-homebase-3-analisis-opiniones", "monitores-pantallas-campanillas", "Eufy HomeBase S380 (HomeBase 3)", "eufy homebase s380 analisis", false],
  ["tp-link-tapo-h200-smart-hub-analisis-opiniones", "monitores-pantallas-campanillas", "TP-Link Tapo H200 Smart Hub", "tp-link tapo h200 analisis", false],
  ["amazon-echo-show-8-timbre-inteligente-analisis", "monitores-pantallas-campanillas", "Amazon Echo Show 8 3a Gen", "echo show 8 para timbre ring analisis", false],
  ["google-nest-hub-2-gen-timbre-analisis", "monitores-pantallas-campanillas", "Google Nest Hub 2a Gen", "google nest hub 2 gen timbre analisis", false],

  // Cluster 8: alimentacion-transformadores-accesorios (5)
  ["ring-transformador-carril-din-24v-analisis", "alimentacion-transformadores-accesorios", "Ring Transformador Carril DIN 24V", "ring transformador carril din 24v analisis", false],
  ["abb-tm30-24-transformador-timbre-analisis", "alimentacion-transformadores-accesorios", "ABB TM30/24 Carril DIN", "abb tm30/24 transformador timbre analisis", false],
  ["voyaux-adaptador-enchufe-24v-timbre-analisis", "alimentacion-transformadores-accesorios", "Voyaux Fuente Enchufable 24V", "voyaux adaptador 24v timbre analisis", false],
  ["wasserstein-soporte-antirrobo-timbre-analisis", "alimentacion-transformadores-accesorios", "Wasserstein Soporte Antirrobo", "wasserstein soporte antirrobo timbre analisis", false],
  ["sandisk-high-endurance-microsd-timbres-analisis", "alimentacion-transformadores-accesorios", "SanDisk High Endurance microSD", "sandisk high endurance microsd timbre analisis", false],
];

// Check count: 17+10+10+7+6+5+6+5 = 66 exact!
if (SINGLE_PRODUCTS.length !== 66) {
  throw new Error(`SINGLE_PRODUCTS count mismatch: ${SINGLE_PRODUCTS.length} != 66`);
}

// ---------------------------------------------------------------------------
// 3. BRAND (14 brand pillar guides)
// ---------------------------------------------------------------------------
const BRANDS = [
  ["timbres-ring-comparativa-modelos", "videotimbres-inteligentes-bateria", "timbres ring modelos comparativa", "Timbres Ring: Comparativa Completa de Modelos Amazon", "Analizamos toda la gama Ring: Battery 2K, Plus, Pro, Wired, Elite PoE e Intercom. Qué cambia entre generaciones y qué cuota requiere.", ["Ring Battery 2K", "Ring Plus", "Ring Pro", "Ring Wired", "Ring Intercom"]],
  ["timbres-eufy-comparativa-modelos", "videotimbres-inteligentes-bateria", "timbres eufy modelos comparativa", "Timbres Eufy Sin Cuota: E340, S330, C31 y C30", "Guía de la gama de videotimbres Eufy en Amazon: doble cámara, HomeBase S380, almacenamiento local sin suscripción y cuál comprar.", ["Eufy E340", "Eufy S330", "Eufy C31", "Eufy C30", "Eufy S220"]],
  ["timbres-tp-link-tapo-comparativa-modelos", "videotimbres-inteligentes-bateria", "timbres tp-link tapo comparativa", "Timbres TP-Link Tapo: D230S1 vs D235 vs D210 vs D130", "Comparativa clara entre los videotimbres TP-Link Tapo con Hub H200, batería 10.000 mAh o cableados con tarjeta microSD local.", ["Tapo D230S1", "Tapo D235", "Tapo D210", "Tapo D130"]],
  ["timbres-google-nest-comparativa-modelos", "videotimbres-inteligentes-bateria", "timbres google nest comparativa", "Google Nest Doorbell: Batería vs Cableado Comparativa", "Todo sobre la línea Google Nest Doorbell en Amazon: diseño, historial gratuito de 3 horas, Nest Aware e integración con Google Home.", ["Google Nest Doorbell Batería", "Google Nest Doorbell Cableado"]],
  ["timbres-reolink-comparativa-modelos", "videotimbres-cableados-poe", "timbres reolink comparativa", "Timbres Reolink: PoE D340P, WiFi D340W y Batería", "Por qué Reolink lidera en grabación local RTSP/ONVIF, NVR y Home Assistant sin cuotas mensuales. Diferencias entre sus 3 versiones.", ["Reolink D340P PoE", "Reolink D340W WiFi", "Reolink Battery 2K"]],
  ["timbres-aqara-comparativa-modelos", "videotimbres-inteligentes-bateria", "timbres aqara comparativa homekit", "Timbres Aqara para HomeKit: Guía de Gamas y Hubs", "Cómo elegir un timbre inteligente Aqara para Apple HomeKit Secure Video, reconocimiento facial local y automatizaciones Matter.", ["Aqara G4", "Aqara G410"]],
  ["videoporteros-ezviz-comparativa-modelos", "videoporteros-casas-2-hilos", "videoporteros ezviz comparativa", "Videoporteros Ezviz: HP7, CP7, HP5, DP2C y CP4", "Diferencias entre los videoporteros de 2 hilos, videotimbres solares y mirillas digitales Ezviz para viviendas unifamiliares y pisos.", ["Ezviz HP7", "Ezviz CP7", "Ezviz HP5", "Ezviz DP2C", "Ezviz CP4"]],
  ["videoporteros-fermax-comparativa-modelos", "videoporteros-casas-2-hilos", "videoporteros fermax 2 hilos guia", "Videoporteros Fermax 2 Hilos WiFi: Way-Fi y DUOX Plus", "Guía completa de kits Fermax para chalets y comunidades: monitores Veo-XS, Way-Fi Plus, telefonillo Loft Universal y aplicación móvil DuoxMe.", ["Fermax Way-Fi Plus", "Fermax City VEO-XS WiFi", "Fermax Loft Universal"]],
  ["videoporteros-tegui-bticino-comparativa", "videoporteros-casas-2-hilos", "videoporteros tegui bticino comparativa", "Videoporteros Tegui y BTicino: Classe 100 y EasyKit", "Cómo elegir entre monitores manos libres Classe 100X16E, kits EasyKit WiFi 2 hilos y recambios universales Tegui en Amazon.", ["BTicino Classe 100X16E", "Tegui Sfera New", "BTicino EasyKit 7"]],
  ["videoporteros-hikvision-comparativa-modelos", "videoporteros-casas-2-hilos", "videoporteros hikvision comparativa", "Videoporteros Hikvision IP y 2 Hilos: Kits y Control", "Repaso completo a los kits IP PoE, 2 hilos y terminales de control de acceso facial/RFID Hikvision para viviendas y empresas.", ["Hikvision DS-KIS603-P", "Hikvision DS-K1T341AMF"]],
  ["mirillas-digitales-yale-ayr-comparativa", "departamentos-mirillas-telefonillos", "mirillas digitales yale ayr comparativa", "Mirillas Digitales Yale y AYR: Comparativa de Modelos", "Comparativa de mirillas electrónicas estándar, con grabación y WiFi de Yale y AYR para puertas blindadas de 35 a 110 mm.", ["Yale Digital Door Viewer", "AYR 752", "AYR 760 WiFi"]],
  ["timbres-inalambricos-honeywell-home-guia", "timbres-inalambricos-sin-wifi", "timbres inalambricos honeywell home", "Timbres Inalámbricos Honeywell Home: Series 3, 5 y 9", "Diferencias reales de alcance ActivLink, halo luminoso y compatibilidad con pulsadores entre Honeywell DC313N, DW313S y DC915N.", ["Honeywell DC313N", "Honeywell DC915N", "Honeywell DW313S"]],
  ["timbres-inalambricos-avantek-guia-modelos", "timbres-inalambricos-sin-wifi", "timbres inalambricos avantek modelos", "Timbres Inalámbricos AVANTEK: D-3B, CW-21 y Alcance", "Analizamos los kits de timbre inalámbrico AVANTEK más vendidos en Amazon: número de receptores, melodías, IP55 y duración de pilas.", ["AVANTEK D-3B", "AVANTEK CW-21", "AVANTEK CB-21"]],
  ["intercomunicadores-grandstream-fanvil-guia", "intercomunicadores-oficinas-hogar", "intercomunicadores sip grandstream fanvil", "Videoporteros SIP Grandstream y Fanvil para Pymes", "Comparativa de sistemas VoIP/SIP profesionales con audio HD, RFID, relevadores dobles y PoE para centralitas IP de oficina.", ["Grandstream GDS3710", "Grandstream GDS3712", "Fanvil i16SV"]],
];

// ---------------------------------------------------------------------------
// 4. PRODUCT-TYPE (28 distinct commercial subcategories)
// ---------------------------------------------------------------------------
const PRODUCT_TYPES = [
  ["timbres-inteligentes-baratos-menos-70", "videotimbres-inteligentes-bateria", "timbres inteligentes baratos menos de 70", "Mejores Timbres Inteligentes Baratos (Menos de 70 €/$)", ["Blink Video Doorbell", "Ring Wired", "TP-Link Tapo D210"]],
  ["timbres-camara-doble-lente-paquetes", "videotimbres-inteligentes-bateria", "timbres con doble camara paquetes", "Mejores Timbres con Doble Cámara para Ver Paquetes", ["Eufy E340", "Eufy S330", "Ezviz EP3x Pro"]],
  ["timbres-camara-compatible-apple-homekit", "videotimbres-inteligentes-bateria", "timbres compatibles apple homekit", "Mejores Timbres Inteligentes para Apple HomeKit", ["Aqara G4", "Netatmo Smart Video Doorbell", "Nuki Opener"]],
  ["timbres-camara-compatible-alexa-echo", "videotimbres-inteligentes-bateria", "timbres compatibles alexa echo show", "Mejores Timbres Inteligentes Compatibles con Alexa", ["Ring Battery Plus", "Blink Video Doorbell", "Eufy E340"]],
  ["timbres-camara-compatible-google-home", "videotimbres-inteligentes-bateria", "timbres compatibles google home", "Mejores Timbres Compatibles con Google Home y Nest Hub", ["Google Nest Doorbell", "TP-Link Tapo D235", "Eufy E340"]],
  ["timbres-camara-compatible-home-assistant", "videotimbres-cableados-poe", "timbres compatibles home assistant rtsp", "Mejores Timbres Inteligentes para Home Assistant (RTSP)", ["Reolink D340P PoE", "Reolink D340W WiFi", "Amcrest AD410", "Ubiquiti G4 Pro"]],
  ["timbres-camara-grabacion-continua-24-7", "videotimbres-cableados-poe", "timbres grabacion continua 24 7 nvr", "Mejores Timbres con Grabación Continua 24/7 y NVR", ["Reolink D340P PoE", "Google Nest Cableado", "Ubiquiti G4 Doorbell Pro"]],
  ["timbres-camara-vision-nocturna-color", "videotimbres-cableados-poe", "timbres vision nocturna en color", "Mejores Timbres con Visión Nocturna en Color Real", ["Eufy E340", "TP-Link Tapo D230S1", "Ring Wired Pro", "Ezviz EP3x Pro"]],
  ["timbres-camara-antivandalicos-metalicos", "videotimbres-cableados-poe", "timbres camara antivandalicos exterior", "Mejores Timbres y Placas Antivandálicas IK10", ["Grandstream GDS3710", "Ring Elite PoE", "Fanvil i16SV"]],
  ["videoporteros-dos-monitores-dos-plantas", "videoporteros-casas-2-hilos", "videoportero 2 monitores doble planta", "Mejores Videoporteros con 2 Monitores para Dos Plantas", ["Ezviz HP7 Pack", "Fermax Way-Fi Plus", "BTicino EasyKit Ampliable"]],
  ["videoporteros-wifi-con-teclado-rfid", "videoporteros-casas-2-hilos", "videoportero wifi con lector rfid", "Mejores Videoporteros WiFi con Lector RFID y Tarjetas", ["Ezviz HP7 2K", "Ezviz CP7", "Hikvision DS-KIS603-P"]],
  ["videoporteros-exterior-lluvia-sol-intenso", "videoporteros-casas-2-hilos", "videoportero exterior impermeable ip65", "Mejores Videoporteros de Exterior para Lluvia y Sol", ["Fermax Marine", "Grandstream GDS3710", "Ezviz HP7"]],
  ["videoporteros-sin-wifi-cableados-basicos", "videoporteros-casas-2-hilos", "videoportero cableado sin wifi basico", "Mejores Videoporteros Cableados Sin WiFi Ni App", ["Tegui Sfera New", "Comelit Quadra Mini", "SCS Sentinel"]],
  ["mirillas-digitales-puertas-blindadas-gruesas", "departamentos-mirillas-telefonillos", "mirilla digital puertas blindadas acorazadas", "Mejores Mirillas Digitales para Puertas Blindadas", ["Ezviz DP2C", "Ezviz CP4", "AYR 760 WiFi"]],
  ["mirillas-digitales-sin-wifi-pantalla-grande", "departamentos-mirillas-telefonillos", "mirilla digital sin wifi mayores", "Mejores Mirillas Digitales Sin WiFi para Mayores", ["Yale Standard Viewer", "AYR 752", "AYR 754"]],
  ["timbres-inteligentes-pisos-alquiler-sin-taladrar", "departamentos-mirillas-telefonillos", "timbres inteligentes alquiler sin taladrar", "Mejores Timbres para Pisos de Alquiler Sin Taladrar", ["Ring Intercom", "Ezviz DP2C", "Wasserstein Soporte Antirrobo"]],
  ["telefonillos-universales-4-n-sustitucion", "departamentos-mirillas-telefonillos", "mejores telefonillos universales 4+n", "Mejores Telefonillos Universales 4+N de Sustitución", ["Fermax Loft Universal 3399", "Tegui T-71U", "Golmar T-510R"]],
  ["timbres-inalambricos-personas-sordas-flash-led", "timbres-inalambricos-sin-wifi", "timbre inalambrico personas sordas flash led", "Mejores Timbres con Flash LED para Personas Sordas", ["Honeywell Home DC915N", "AVANTEK D-3B", "SECRUI Flash"]],
  ["timbres-inalambricos-dos-pulsadores-puerta-reja", "timbres-inalambricos-sin-wifi", "timbre inalambrico 2 pulsadores", "Mejores Timbres Inalámbricos con 2 Pulsadores", ["AVANTEK Kit 2 Pulsadores", "PHYSEN Dual Button", "SECRUI Dual"]],
  ["timbres-sensor-movimiento-entrada-tiendas", "timbres-inalambricos-sin-wifi", "timbre sensor puerta entrada tiendas", "Mejores Timbres con Sensor Magnético para Tiendas", ["SECRUI Sensor Puerta", "FOSMON WaveLink", "TeckNet Alarma Entrada"]],
  ["intercomunicadores-clinicas-recepcion-consultorio", "intercomunicadores-oficinas-hogar", "intercomunicador recepcion clinica consultorio", "Mejores Intercomunicadores para Clínicas y Recepciones", ["Hosmart HY-810", "Grandstream GDS3710", "Hikvision DS-K1T341AMF"]],
  ["intercomunicadores-largo-alcance-naves-almacenes", "intercomunicadores-oficinas-hogar", "intercomunicador largo alcance almacenes", "Mejores Intercomunicadores de Largo Alcance para Naves", ["Wuloo WL666", "Hosmart UltraSpeak Pro"]],
  ["videoporteros-apertura-huella-codigo-pin", "intercomunicadores-oficinas-hogar", "videoportero control acceso huella pin", "Mejores Videoporteros con Huella y Código PIN", ["Hikvision DS-K1T341AMF", "Grandstream GDS3710"]],
  ["campanillas-inteligentes-segunda-planta", "monitores-pantallas-campanillas", "campanilla timbre segunda planta chalet", "Mejores Campanillas para Escuchar el Timbre Arriba", ["Ring Chime 3a Gen", "Eufy Minibase Chime", "Reolink Chime V2"]],
  ["monitores-tactiles-pared-domotica-hogar", "monitores-pantallas-campanillas", "pantalla pared domotica timbre inteligente", "Mejores Pantallas de Pared para Timbres y Domótica", ["Amazon Echo Hub 8", "Ezviz SD7 Monitor", "Google Nest Hub Max"]],
  ["adaptadores-corriente-enchufe-18v-24v-timbres", "alimentacion-transformadores-accesorios", "adaptador enchufe 24v timbre inteligente", "Mejores Fuentes Enchufables 18V–24V para Timbres", ["Voyaux 24V", "Ring Adaptador Enchufe 2a Gen", "OhmKat 24V"]],
  ["cunas-angulares-viseras-lluvia-timbres", "alimentacion-transformadores-accesorios", "cunas angulares visera lluvia timbre", "Mejores Cuñas Angulares y Viseras de Lluvia Timbres", ["Cuña 15-45 grados Ring/Eufy", "Visera Impermeable IP65"]],
  ["abrepuertas-electricos-12v-videoporteros", "alimentacion-transformadores-accesorios", "abrepuertas electrico 12v videoportero", "Mejores Abrepuertas Eléctricos 12V para Porteros", ["Dorcas Serie 45", "Cisa Cerradero 12V", "BFT Contacto Seco"]],
];

// ---------------------------------------------------------------------------
// 5. VS-COMPARISON (16 high-CTR head-to-head duels)
// ---------------------------------------------------------------------------
const VS_COMPARISONS = [
  ["ring-vs-eufy-timbre-inteligente", "videotimbres-inteligentes-bateria", "ring vs eufy timbre inteligente", "Ring vs Eufy: Comparativa de Timbres Inteligentes", ["Ring Battery Plus", "Eufy E340"]],
  ["eufy-e340-vs-tp-link-tapo-d235", "videotimbres-inteligentes-bateria", "eufy e340 vs tapo d235", "Eufy E340 vs TP-Link Tapo D235: Cuál Comprar", ["Eufy E340", "TP-Link Tapo D235"]],
  ["ring-battery-plus-vs-pro", "videotimbres-inteligentes-bateria", "ring battery plus vs pro", "Ring Battery Doorbell Plus vs Pro: Diferencias", ["Ring Battery Plus", "Ring Battery Pro"]],
  ["tapo-d230s1-vs-tapo-d235", "videotimbres-inteligentes-bateria", "tapo d230s1 vs d235", "TP-Link Tapo D230S1 vs D235: Comparativa Directa", ["Tapo D230S1", "Tapo D235"]],
  ["google-nest-doorbell-vs-ring-plus", "videotimbres-inteligentes-bateria", "google nest doorbell vs ring plus", "Google Nest Doorbell vs Ring Plus: Cuál Elegir", ["Google Nest Doorbell Batería", "Ring Battery Plus"]],
  ["aqara-g4-vs-eufy-e340", "videotimbres-inteligentes-bateria", "aqara g4 vs eufy e340", "Aqara G4 vs Eufy E340: HomeKit vs Doble Cámara", ["Aqara G4", "Eufy E340"]],
  ["reolink-poe-vs-reolink-wifi-timbre", "videotimbres-cableados-poe", "reolink doorbell poe vs wifi", "Reolink Video Doorbell PoE vs WiFi: Diferencias", ["Reolink D340P PoE", "Reolink D340W WiFi"]],
  ["reolink-d340p-vs-ring-wired-pro", "videotimbres-cableados-poe", "reolink poe vs ring wired pro", "Reolink PoE D340P vs Ring Wired Pro: Sin Cuota", ["Reolink D340P", "Ring Wired Pro"]],
  ["ezviz-hp7-vs-cp7-comparativa", "videoporteros-casas-2-hilos", "ezviz hp7 vs cp7", "Ezviz HP7 vs CP7: Diferencias entre Videoporteros", ["Ezviz HP7", "Ezviz CP7"]],
  ["ezviz-hp7-vs-fermax-way-fi-plus", "videoporteros-casas-2-hilos", "ezviz hp7 vs fermax way-fi plus", "Ezviz HP7 vs Fermax Way-Fi Plus: Duelo 2 Hilos", ["Ezviz HP7", "Fermax Way-Fi Plus"]],
  ["fermax-vs-tegui-bticino-videoportero", "videoporteros-casas-2-hilos", "fermax vs tegui bticino videoportero", "Fermax vs Tegui / BTicino: Qué Marca Elegir", ["Fermax Way-Fi Plus", "BTicino Classe 100X16E"]],
  ["ring-intercom-vs-nuki-opener", "departamentos-mirillas-telefonillos", "ring intercom vs nuki opener", "Ring Intercom vs Nuki Opener: Comparativa Pisos", ["Ring Intercom", "Nuki Opener"]],
  ["ezviz-dp2c-vs-cp4-mirilla", "departamentos-mirillas-telefonillos", "ezviz dp2c vs cp4", "Ezviz DP2C vs CP4: Qué Mirilla Digital Comprar", ["Ezviz DP2C", "Ezviz CP4"]],
  ["avantek-d3b-vs-honeywell-dc915n", "timbres-inalambricos-sin-wifi", "avantek d-3b vs honeywell dc915n", "AVANTEK D-3B vs Honeywell Home DC915N: Alcance", ["AVANTEK D-3B", "Honeywell Home DC915N"]],
  ["echo-show-8-vs-nest-hub-timbre", "monitores-pantallas-campanillas", "echo show 8 vs google nest hub timbre", "Echo Show 8 vs Google Nest Hub para Videotimbres", ["Amazon Echo Show 8", "Google Nest Hub 2a Gen"]],
  ["ring-chime-vs-chime-pro", "monitores-pantallas-campanillas", "ring chime vs ring chime pro", "Ring Chime vs Ring Chime Pro: ¿Vale el Extra?", ["Ring Chime 3a Gen", "Ring Chime Pro"]],
];

// ---------------------------------------------------------------------------
// 6. INFORMATIONAL (160 = EXACTLY 20 UNIQUE GUIDES PER 8 CLUSTERS)
// ---------------------------------------------------------------------------
const INFO_BY_CLUSTER = {
  "videotimbres-inteligentes-bateria": [
    ["cuanto-dura-bateria-timbre-inteligente-invierno", "cuánto dura batería timbre inteligente", "Cuánto Dura la Batería de un Timbre Inteligente"],
    ["altura-ideal-instalar-timbre-con-camara", "altura ideal instalar timbre camara", "Altura y Ángulo Ideal para Instalar un Timbre Cámara"],
    ["por-que-timbre-inteligente-tarda-en-notificar", "timbre inteligente tarda en notificar", "Por Qué Tu Timbre Inteligente Tarda en Notificar"],
    ["como-evitar-falsas-alertas-movimiento-timbre", "falsas alertas movimiento timbre camara", "Cómo Evitar Falsas Alertas de Movimiento en tu Timbre"],
    ["wifi-2-4-ghz-vs-5-ghz-timbres-inteligentes", "wifi 2.4 ghz vs 5 ghz timbre inteligente", "WiFi 2.4 GHz vs 5 GHz en Timbres Inteligentes"],
    ["mejorar-senal-wifi-exterior-timbre-camara", "mejorar señal wifi timbre exterior", "Cómo Mejorar la Señal WiFi en un Timbre Exterior"],
    ["como-poner-timbre-camara-puerta-orientada-calle", "timbre camara orientado a la calle legal", "¿Es Legal Poner un Timbre Cámara Hacia la Calle?"],
    ["diferencia-sensor-pir-vs-deteccion-ia-timbres", "sensor pir vs deteccion ia timbres", "Sensor PIR vs Detección IA de Personas en Timbres"],
    ["como-cargar-bateria-extraible-timbre-sin-quedarte-sin-uso", "cargar bateria extraible timbre", "Cómo Gestionar la Carga en Timbres con Batería"],
    ["formato-video-16-9-vs-4-3-vs-1-1-timbres", "formato 16 9 vs 4 3 timbre camara", "Formato 16:9 vs 4:3 vs 3:4 en Timbres con Cámara"],
    ["como-configurar-zonas-privacidad-timbre-inteligente", "zonas privacidad timbre inteligente", "Cómo Configurar Zonas de Privacidad en tu Timbre"],
    ["por-que-se-descarga-rapido-bateria-timbre-ring-eufy", "bateria timbre ring eufy descarga rapido", "Por Qué se Descarga Rápido la Batería de tu Timbre"],
    ["proteger-timbre-inteligente-lluvia-extrema-calor", "proteger timbre inteligente lluvia calor", "Cómo Proteger un Timbre Inteligente del Sol y Lluvia"],
    ["significado-certificacion-ip64-ip65-ip66-timbres", "certificacion ip64 ip65 ip66 timbres", "Qué Significa IP64, IP65 e IP66 en Videotimbres"],
    ["como-compartir-acceso-timbre-inteligente-familia", "compartir acceso timbre inteligente familia", "Cómo Compartir un Timbre Inteligente con tu Familia"],
    ["respuestas-rapidas-automaticas-repartidores-timbre", "respuestas rapidas automaticas timbre", "Cómo Usar Respuestas Rápidas para Repartidores"],
    ["que-pasa-si-roban-un-timbre-inteligente-garantia", "que pasa si roban timbre inteligente", "Qué Pasa si Roban tu Timbre Inteligente y Garantía"],
    ["cuantos-megas-consume-un-timbre-inteligente-al-mes", "datos wifi consume timbre inteligente", "Cuántos Datos WiFi Consume un Timbre con Cámara"],
    ["diferencia-vision-nocturna-infrarroja-vs-color-timbres", "vision nocturna infrarroja vs color timbre", "Visión Nocturna Infrarroja vs Color en Timbres"],
    ["como-resetear-timbre-inteligente-cambio-wifi-router", "resetear timbre inteligente cambiar wifi", "Cómo Reconectar tu Timbre al Cambiar de Router"],
  ],
  "videotimbres-cableados-poe": [
    ["cuanto-cuesta-ring-home-nest-aware-tapo-care", "precio suscripcion ring nest tapo care", "Precios de Suscripción: Ring, Nest, Tapo y Blink"],
    ["almacenamiento-local-vs-nube-timbres-inteligentes", "almacenamiento local vs nube timbres", "Almacenamiento Local vs Nube en Timbres Inteligentes"],
    ["que-es-poe-power-over-ethernet-en-videotimbres", "que es poe en videotimbres", "Qué es PoE y Por Qué Evita Cortes en tu Timbre"],
    ["como-saber-si-tengo-cableado-compatible-timbre-cableado", "cableado compatible timbre inteligente", "Cómo Saber si tu Casa Admite un Timbre Cableado"],
    ["que-es-el-pre-roll-grabacion-previa-timbres", "que es pre-roll timbre inteligente", "Qué es el Pre-Roll en Timbres Cableados y PoE"],
    ["como-integrar-timbre-rtsp-onvif-en-nvr-nas", "integrar timbre rtsp onvif nas nvr", "Cómo Grabar tu Timbre por RTSP/ONVIF en NVR o NAS"],
    ["como-conectar-timbre-reolink-a-home-assistant", "conectar timbre reolink home assistant", "Cómo Integrar un Timbre PoE/WiFi en Home Assistant"],
    ["diferencia-cable-ac-vs-dc-en-videotimbres", "diferencia ac vs dc timbre inteligente", "Corriente AC vs DC en Timbres Inteligentes Cableados"],
    ["por-que-zumba-la-campanilla-mecanica-con-timbre-wifi", "por que zumba campanilla timbre wifi", "Por Qué Zumba el Timbre Interior y Cómo Arreglarlo"],
    ["que-es-el-kit-de-alimentacion-power-kit-timbres", "para que sirve power kit timbre", "Para Qué Sirve el Power Kit en Timbres Cableados"],
    ["como-ocultar-cable-cat6-ethernet-timbre-poe", "como pasar cable ethernet timbre poe", "Cómo Pasar Cable Cat6 para un Videotimbre PoE"],
    ["cuanta-electricidad-consume-un-timbre-cableado-24-7", "consumo electrico timbre cableado", "Cuánto Consume de Luz un Timbre Inteligente 24/7"],
    ["que-hacer-si-un-timbre-cableado-no-enciende", "timbre cableado no enciende solucion", "Timbre Cableado No Enciende: Diagnóstico Paso a Paso"],
    ["ventajas-switch-poe-vs-inyector-poe-timbre", "switch poe vs inyector poe timbre", "Switch PoE vs Inyector PoE para un Solo Timbre"],
    ["privacidad-cifrado-extremo-a-extremo-videotimbres", "cifrado extremo a extremo videotimbres", "Privacidad y Cifrado Local en Videotimbres WiFi"],
    ["como-configurar-grabacion-continua-sin-llenar-microsd", "grabacion continua microsd timbre", "Cómo Configurar Bucle de Grabación en microSD"],
    ["que-son-los-protocolos-matter-y-hksv-en-timbres", "matter y hksv timbres inteligentes", "Protocolo Matter y Apple HomeKit Secure Video"],
    ["diferencia-entre-1080p-2k-y-4k-en-timbres-camara", "1080p vs 2k vs 4k timbre camara", "1080p vs 2K vs 4K en Videotimbres: ¿Se Nota?"],
    ["como-cambiar-un-timbre-mecanico-antiguo-por-cableado", "cambiar timbre antiguo por inteligente", "Cómo Sustituir un Timbre Clásico por Uno Cableado"],
    ["errores-comunes-al-instalar-un-timbre-inteligente-cableado", "errores instalar timbre inteligente cableado", "7 Errores Frecuentes al Cablear un Timbre WiFi"],
  ],
  "videoporteros-casas-2-hilos": [
    ["diferencia-videoportero-2-hilos-vs-4-n-vs-ip", "videoportero 2 hilos vs 4+n vs ip", "Videoportero 2 Hilos vs 4+N vs IP: Diferencias"],
    ["como-identificar-que-sistema-de-videoportero-tengo", "como saber que videoportero tengo", "Cómo Saber Qué Sistema de Videoportero Tienes"],
    ["que-significa-bus-2-hilos-no-polarizado-duox", "bus 2 hilos no polarizado que es", "Qué es un Bus de 2 Hilos No Polarizado (DUOX)"],
    ["como-conectar-apertura-puerta-peatonal-y-cancela-garaje", "conectar cancela garaje videoportero", "Cómo Conectar Cerradero 12V y Motor de Cancela"],
    ["caida-de-tension-en-videoporteros-secciones-cable", "seccion cable videoportero distancia", "Qué Sección de Cable Usar en un Videoportero"],
    ["cuanto-cuesta-instalar-un-videoportero-en-una-casa", "cuanto cuesta instalar videoportero", "Cuánto Cuesta Instalar un Videoportero en Casa"],
    ["por-que-no-se-ve-la-imagen-en-mi-monitor-videoportero", "monitor videoportero sin imagen solucion", "Monitor de Videoportero en Negro: Cómo Revisarlo"],
    ["por-que-no-abre-la-puerta-desde-el-videoportero", "videoportero no abre la puerta solucion", "Por Qué el Videoportero No Abre la Puerta"],
    ["como-eliminar-pitido-o-acople-en-un-videoportero", "eliminar pitido acople videoportero", "Cómo Quitar el Pitido o Eco en un Videoportero"],
    ["como-proteger-la-placa-de-calle-del-sol-y-la-lluvia", "proteger placa exterior videoportero", "Cómo Proteger la Placa de Calle de Sol y Lluvia"],
    ["cuanta-distancia-maxima-alcanza-un-videoportero-2-hilos", "distancia maxima videoportero 2 hilos", "Distancia Máxima en Videoporteros de 2 Hilos"],
    ["que-es-un-contacto-seco-no-com-nc-en-videoporteros", "contacto seco videoportero que es", "Qué es el Relé de Contacto Seco en Videoporteros"],
    ["como-ampliar-un-videoportero-a-un-segundo-monitor", "conectar dos monitores videoportero", "Cómo Añadir un Segundo Monitor a tu Videoportero"],
    ["limpieza-y-mantenimiento-de-la-lente-exterior-videoportero", "mantenimiento limpieza placa videoportero", "Mantenimiento y Limpieza de Placas Exteriores"],
    ["diferencia-entre-intercomunicacion-interna-y-llamada-externa", "intercomunicacion interna entre monitores", "Cómo Usar la Intercomunicación Entre Plantas"],
    ["reutilizar-cable-telefonico-antiguo-en-videoportero-2-hilos", "reutilizar cable viejo videoportero 2 hilos", "¿Sirve el Cable Viejo para un Videoportero 2 Hilos?"],
    ["como-configurar-tarjetas-rfid-llaveros-videoportero", "configurar llaveros rfid videoportero", "Cómo Dar de Alta o Borrar Llaveros RFID en Porteros"],
    ["que-hacer-cuando-no-llega-wifi-al-monitor-interior", "monitor videoportero wifi sin señal", "Monitor Videoportero Pierde WiFi: Soluciones"],
    ["videoportero-de-superficie-vs-empotrado-cual-conviene", "videoportero superficie vs empotrado", "Videoportero de Superficie vs Empotrado: Diferencias"],
    ["como-sustituir-un-portero-de-audio-por-videoportero", "cambiar portero audio por videoportero", "Cambiar Portero de Audio por Videoportero"],
  ],
  "departamentos-mirillas-telefonillos": [
    ["necesito-permiso-comunidad-poner-mirilla-digital", "permiso comunidad mirilla digital legal", "¿Hace Falta Permiso para Poner Mirilla Digital?"],
    ["como-medir-grosor-puerta-y-diametro-agujero-mirilla", "medir puerta grosor diametro mirilla", "Cómo Medir tu Puerta para una Mirilla Digital"],
    ["equivalencia-bornes-telefonillos-4-n-fermax-tegui-golmar", "equivalencia bornes telefonillos 4+n", "Tabla de Equivalencia de Bornes 4+N por Marca"],
    ["diferencia-entre-telefonillo-1-n-4-n-y-digital-bus", "telefonillo 1+n vs 4+n vs digital", "Telefonillo 1+N vs 4+N vs Digital: Cómo Distinguir"],
    ["como-comprobar-compatibilidad-antes-comprar-ring-intercom", "compatibilidad telefonillo ring intercom", "Cómo Verificar Si tu Telefonillo Admite Ring Intercom"],
    ["como-configurar-ring-to-open-en-edificios-nuki", "como funciona ring to open nuki", "Cómo Funciona Ring-to-Open en un Departamento"],
    ["cuanto-dura-la-bateria-de-una-mirilla-digital-wifi", "duracion bateria mirilla digital wifi", "Cuánto Dura la Batería en una Mirilla Digital WiFi"],
    ["que-hacer-si-no-suena-el-telefonillo-del-departamento", "no suena telefonillo departamento solucion", "No Suena el Telefonillo de Casa: Cómo Revisarlo"],
    ["soluciones-portero-inteligente-sin-obras-para-inquilinos", "portero inteligente inquilinos sin obras", "Opciones de Timbre Sin Obras para Inquilinos"],
    ["como-instalar-una-mirilla-digital-en-puerta-metalica", "instalar mirilla digital puerta blindada", "Instalar Mirilla Digital en Puerta Blindada"],
    ["por-que-se-ve-empanada-o-borrosa-una-mirilla-digital", "mirilla digital borrosa empanada solucion", "Mirilla Digital Borrosa o Empañada: Soluciones"],
    ["diferencia-entre-mirilla-grabacion-local-y-streaming-wifi", "mirilla digital con o sin wifi", "Mirilla Digital con Grabación vs WiFi en Vivo"],
    ["como-integrar-la-apertura-del-portal-con-alexa-o-siri", "abrir portal edificio con alexa o siri", "Abrir el Portal del Edificio con Alexa o Siri"],
    ["evitar-sanciones-rgpd-por-mirilla-con-camara-en-rellano", "rgpd mirilla con camara rellano vecinos", "Mirilla con Cámara y Vecinos: Qué Dice la Ley"],
    ["como-evitar-que-la-mirilla-digital-se-mueva-o-gire", "mirilla digital se gira o queda suelta", "Cómo Fijar Firme una Mirilla Digital sin Holgura"],
    ["como-apagar-el-zumbador-del-telefonillo-por-la-noche", "silenciar telefonillo edificio noche", "Cómo Silenciar el Telefonillo de Noche sin Desmontar"],
    ["como-usar-codigo-de-entrega-amazon-en-ring-intercom", "entregas verificadas ring intercom como va", "Cómo Funcionan las Entregas Verificadas en Portal"],
    ["que-pasa-si-cambia-la-placa-del-edificio-con-tu-adaptador", "cambio placa edificio adaptador telefonillo", "Si Cambian la Placa Comunitaria, ¿Sirve tu Módulo?"],
    ["por-que-no-se-escucha-voz-desde-el-portal-al-movil", "no se escucha voz telefonillo movil", "Fallos de Audio en Adaptadores de Telefonillo"],
    ["que-hacer-cuando-la-mirilla-digital-no-detecta-la-microsd", "mirilla digital no reconoce microsd", "Mirilla Digital No Detecta la microSD: Arreglo"],
  ],
  "timbres-inalambricos-sin-wifi": [
    ["como-funciona-un-timbre-inalambrico-cinetico-sin-pilas", "como funciona timbre cinetico sin pilas", "Cómo Funciona un Timbre Cinético Sin Pilas"],
    ["por-que-no-llega-la-senal-de-mi-timbre-inalambrico", "timbre inalambrico no llega señal solucion", "Alcance Real de Timbres RF tras Muros y Verjas"],
    ["diferencia-entre-radiofrecuencia-433-mhz-y-868-mhz", "timbre 433 mhz vs 868 mhz diferencias", "Frecuencia 433 MHz vs 868 MHz en Timbres RF"],
    ["como-emparejar-un-nuevo-pulsador-a-un-timbre-inalambrico", "emparejar pulsador timbre inalambrico", "Cómo Emparejar Varios Pulsadores y Receptores"],
    ["por-que-suena-solo-un-timbre-inalambrico-interferencias", "timbre inalambrico suena solo solucion", "Por Qué Suena Solo tu Timbre Inalámbrico"],
    ["como-pegar-un-pulsador-exterior-sin-taladrar-fachada", "pegar pulsador timbre exterior sin taladrar", "Cómo Pegar un Pulsador Exterior sin Que se Caiga"],
    ["que-pilas-usan-los-timbres-inalambricos-cr2032-vs-12v", "que pila lleva pulsador timbre inalambrico", "Qué Pila Lleva tu Pulsador: CR2032, A23 o AA"],
    ["timbres-con-melodias-distintas-para-puerta-principal-y-trasera", "melodias distintas dos puertas timbre", "Usar Melodías Distintas para Cada Entrada"],
    ["como-colocar-un-timbre-inalambrico-en-una-verja-metalica", "timbre inalambrico en reja metalica", "Instalar un Timbre RF en una Reja Metálica"],
    ["cuantos-decibelios-necesita-un-timbre-para-casas-grandes", "cuantos decibelios timbre casa grande", "Cuántos Decibelios (dB) Necesita tu Timbre"],
    ["como-ayuda-el-aviso-estroboscopico-led-a-personas-sordas", "timbre luminoso para personas sordas", "Timbres con Luz Flash para Hipoacusia y Sordera"],
    ["como-usar-timbre-inalambrico-como-avisador-sos-mayores", "timbre inalambrico boton sos mayores", "Cómo Configurar un Botón SOS para Mayores"],
    ["que-hacer-cuando-entra-agua-en-el-pulsador-exterior", "entro agua en pulsador timbre solucion", "Entró Agua al Pulsador del Timbre: Qué Hacer"],
    ["diferencia-entre-timbre-de-enchufe-y-receptor-a-pilas", "receptor enchufe vs pilas timbre", "Receptor de Enchufe vs Receptor Portátil a Pilas"],
    ["como-silenciar-un-timbre-inalambrico-en-modo-noche", "silenciar timbre inalambrico modo noche", "Cómo Activar el Modo Noche en tu Timbre RF"],
    ["por-que-los-timbres-baratos-pierden-codigo-con-apagones", "timbre inalambrico pierde memoria apagon", "Por Qué Algunos Timbres se Desconfiguran"],
    ["como-sellar-la-tapa-trasera-de-un-pulsador-de-jardin", "sellar pulsador timbre intemperie", "Cómo Sellar el Pulsador Exterior contra Humedad"],
    ["distancia-real-vs-alcance-en-campo-abierto-timbres-rf", "alcance real timbre 300m muros", "Alcance en Campo Abierto vs Interior Real"],
    ["timbres-inalambricos-con-pila-en-frio-extremo-o-calor", "pila timbre frio extremo calor", "Cómo Afecta el Frío a la Pila del Timbre"],
    ["como-limpiar-los-contactos-sulfatados-de-un-pulsador", "limpiar contactos sulfatados timbre", "Cómo Limpiar Contactos Sulfatados de tu Timbre"],
  ],
  "intercomunicadores-oficinas-hogar": [
    ["diferencia-intercomunicador-full-duplex-vs-half-duplex", "intercomunicador full duplex vs half duplex", "Full-Duplex vs Half-Duplex en Intercomunicadores"],
    ["como-integrar-un-videoportero-sip-en-centralita-pbx", "videoportero sip centralita pbx", "Cómo Conectar un Videoportero SIP a una Centralita"],
    ["electroiman-fail-safe-vs-cerradero-fail-secure-oficinas", "fail safe vs fail secure control acceso", "Fail-Safe vs Fail-Secure en Control de Accesos"],
    ["como-comunicar-dos-plantas-o-anexo-sin-internet", "intercomunicador dos plantas sin wifi", "Comunicar Dos Plantas o Talleres sin Internet"],
    ["cuantos-canales-necesita-un-intercomunicador-de-clinica", "canales intercomunicador oficina clinica", "Cuántos Canales Elegir en una Oficina o Clínica"],
    ["que-es-la-funcion-monitor-de-escucha-continua-intercom", "funcion monitor intercomunicador", "Función Monitor y Llamada Grupal en Intercom"],
    ["como-poner-respaldo-ups-12v-para-control-de-acceso", "ups 12v control acceso videoportero", "Cómo Poner Batería UPS 12V a tu Control de Acceso"],
    ["que-altura-accesible-debe-tener-el-intercom-en-oficina", "altura accesible videoportero oficina", "Altura Accesible para Intercomunicadores en Locales"],
    ["como-evitar-interferencias-de-radio-en-intercomunicadores-fm", "interferencias intercomunicador inalambrico", "Cómo Eliminar Interferencias en Intercom RF"],
    ["que-protocolo-onvif-facilita-control-de-accesos-en-empresa", "onvif videoportero ip empresas", "Por Qué Exigir ONVIF en Videoporteros de Oficina"],
    ["diferencia-entre-tarjeta-rfid-125khz-em-y-13-56mhz-mifare", "rfid 125khz vs mifare 13.56mhz", "RFID 125 kHz vs Mifare 13.56 MHz en Porteros"],
    ["como-configurar-horarios-apertura-automatica-en-recepcion", "horarios apertura automatica videoportero", "Configurar Horarios de Apertura en Recepción"],
    ["que-es-el-sensor-de-puerta-abierta-en-control-de-acceso", "sensor puerta abierta control acceso", "Sensor Magnético de Puerta Abierta en Oficinas"],
    ["como-usar-un-pulsador-de-salida-no-touch-con-videoportero", "pulsador salida no touch control acceso", "Botón de Salida No-Touch con Videoportero IP"],
    ["que-cables-llevar-a-una-puerta-magnetica-en-oficina", "cableado electroiman control acceso", "Cableado Básico para Puerta con Electroimán"],
    ["como-atender-el-timbre-de-la-oficina-desde-varios-moviles", "atender timbre oficina varios moviles", "Atender Llamadas de Puerta en Varios Teléfonos"],
    ["normativa-datos-si-usas-huella-dactilar-en-una-empresa", "normativa huella dactilar oficina", "Protección de Datos con Huella en Control de Acceso"],
    ["como-asignar-extensiones-sip-para-desvio-a-fijo-o-movil", "extension sip videoportero desvio", "Desvío SIP del Videoportero a Teléfono Fijo o Móvil"],
    ["cuanto-ancho-de-banda-ocupa-un-videoportero-ip-hd", "ancho de banda videoportero ip", "Ancho de Banda de un Videoportero IP en la Red"],
    ["como-probar-si-el-rele-de-apertura-de-tu-intercom-falla", "rele apertura videoportero no conmuta", "Cómo Testear el Relé de Apertura de un Intercom"],
  ],
  "monitores-pantallas-campanillas": [
    ["como-mostrar-timbre-en-echo-show-automaticamente", "mostrar timbre en echo show automatico", "Cómo Abrir tu Timbre en Echo Show Automáticamente"],
    ["como-ver-timbre-en-google-nest-hub-o-chromecast", "ver timbre en google nest hub chromecast", "Cómo Ver el Timbre en Nest Hub y Chromecast"],
    ["como-ver-el-timbre-inteligente-en-fire-tv-o-apple-tv", "ver timbre en fire tv apple tv", "Cómo Ver tu Videotimbre en Fire TV y Apple TV"],
    ["donde-colocar-un-chime-pro-para-mejorar-el-wifi-del-timbre", "donde colocar ring chime pro wifi", "Dónde Colocar un Ring Chime Pro para Más Cobertura"],
    ["como-expandir-almacenamiento-ssd-en-eufy-homebase-3", "instalar ssd eufy homebase 3", "Cómo Instalar un SSD en Eufy HomeBase S380"],
    ["por-que-tarda-en-cargar-la-imagen-en-echo-show-o-nest-hub", "retraso imagen echo show timbre", "Cómo Reducir el Retraso en Echo Show y Nest Hub"],
    ["como-crear-rutinas-alexa-si-alguien-pulsa-el-timbre", "rutinas alexa cuando pulsan timbre", "Rutinas Útiles de Alexa al Pulsar el Timbre"],
    ["como-configurar-avisos-distintos-para-movimiento-y-llamada", "configurar avisos timbre movimiento chime", "Tonos Distintos para Llamada y Movimiento en Chime"],
    ["como-conectar-el-timbre-al-reloj-inteligente-apple-watch", "notificaciones timbre apple watch", "Recibir Fotos del Timbre en Apple Watch y Wear OS"],
    ["que-diferencia-hay-entre-tapo-h100-y-tapo-h200", "tapo h100 vs h200 diferencias", "TP-Link Tapo H100 vs H200: Qué Hub Necesitas"],
    ["como-silenciar-el-chime-en-horas-de-siesta-o-descanso", "silenciar chime programacion horas", "Programar Horarios de Silencio en tu Campanilla"],
    ["cuantos-dispositivos-soporta-un-hub-eufy-o-tapo-h200", "cuantas camaras soporta tapo h200 homebase", "Cuántos Timbres y Cámaras Soporta un Hub"],
    ["por-que-no-suena-mi-echo-dot-cuando-tocan-el-timbre", "echo dot no avisa timbre ring solucion", "Por Qué Alexa No Anuncia las Visitas del Timbre"],
    ["como-enlazar-dos-chimes-simultaneos-en-casa-de-dos-pisos", "dos chimes simultaneos un timbre", "Cómo Conectar Varios Chimes a un Mismo Timbre"],
    ["como-fijar-una-tablet-en-la-pared-como-monitor-de-timbre", "tablet pared monitor videoportero", "Usar una Tablet en Pared como Monitor del Timbre"],
    ["como-usar-la-funcion-no-molestar-sin-perder-grabaciones", "modo no molestar timbre sin perder video", "Modo No Molestar en Timbres Sin Perder Grabaciones"],
    ["que-es-el-tamano-de-anuncio-picture-in-picture-en-tv", "picture in picture timbre tv", "Ventana Picture-in-Picture del Timbre en tu TV"],
    ["como-reemplazar-una-campanilla-mecanica-danada-por-chime", "cambiar campanilla mecanica por chime wifi", "Reemplazar Campanilla Mecánica por Chime WiFi"],
    ["diferencia-entre-timbre-mecanico-ding-dong-y-electronico", "timbre mecanico vs electronico compatibilidad", "Timbre Mecánico vs Electrónico: Compatibilidad"],
    ["como-solucionar-cortes-de-audio-en-pantalla-inteligente", "cortes audio pantalla inteligente timbre", "Cortes de Audio en Echo Show o Nest Hub: Solución"],
  ],
  "alimentacion-transformadores-accesorios": [
    ["como-medir-el-voltaje-de-un-transformador-con-multimetro", "medir voltaje transformador timbre multimetro", "Cómo Medir tu Transformador de Timbre (V y AC)"],
    ["diferencia-entre-voltios-v-y-voltamperios-va-en-timbres", "voltios vs voltamperios va timbre", "Voltios (V) vs Voltamperios (VA) en Timbres"],
    ["es-seguro-instalar-un-transformador-carril-din-en-casa", "instalar transformador carril din timbre", "Instalar Transformador Carril DIN: Seguridad"],
    ["como-instalar-una-fuente-enchufable-24v-sin-obras", "instalar fuente enchufable 24v timbre", "Cómo Poner un Adaptador Enchufable 24V sin Obras"],
    ["funcionan-bien-los-paneles-solares-para-timbres-en-invierno", "panel solar timbre invierno funciona", "¿Funcionan los Paneles Solares en Invierno?"],
    ["cuantas-horas-de-sol-necesita-un-cargador-solar-de-timbre", "horas sol cargador solar timbre", "Horas de Sol Reales para Cargar un Timbre"],
    ["como-elegir-la-cuna-angular-de-15-30-o-45-grados", "cuna angular 15 30 45 grados timbre", "Cuña Angular de 15°, 30° o 45°: Cuál Usar"],
    ["como-instalar-un-soporte-antirrobo-en-puerta-que-abre-fuera", "soporte antirrobo puerta abre hacia fuera", "Soporte Antirrobo según Apertura de tu Puerta"],
    ["que-tarjeta-microsd-endurance-comprar-para-videotimbre", "que microsd usar en videotimbre", "Qué Tarjeta microSD Endurance Usar en Timbres"],
    ["cuanto-tiempo-graba-una-microsd-de-64gb-128gb-256gb", "cuantas horas graba microsd 128gb timbre", "Cuántos Días Graba una microSD de 64, 128 o 256 GB"],
    ["como-reemplazar-un-cerradero-electrico-de-12v-quemado", "cambiar cerradero electrico 12v quemado", "Cómo Cambiar un Cerradero Eléctrico 12V Quemado"],
    ["por-que-se-calienta-un-transformador-de-timbre", "transformador timbre caliente peligro", "Por Qué se Calienta el Transformador del Timbre"],
    ["que-calibre-de-cable-awg-se-necesita-para-24v", "calibre cable awg 24v timbre", "Calibre de Cable (mm² / AWG) para Timbres 24V"],
    ["como-sellar-con-silicona-la-base-del-timbre-en-fachada", "sellar timbre fachada silicona exterior", "Cómo Sellar tu Timbre en Fachada sin Humedades"],
    ["como-proteger-un-cable-exterior-de-timbre-con-canaleta", "proteger cable exterior timbre canaleta", "Protección de Cableado Exterior con Canaleta"],
    ["diferencia-entre-diodo-y-resistencia-en-timbres-electronicos", "diodo vs resistencia timbre cableado", "Diodo vs Resistencia en Timbres Electrónicos"],
    ["como-ocultar-el-cable-de-una-fuente-enchufable-junto-al-marco", "ocultar cable adaptador enchufe timbre", "Cómo Ocultar el Cable de un Adaptador 24V"],
    ["como-elegir-visera-protectora-sin-bloquear-la-camara", "visera lluvia timbre no bloquee camara", "Elegir Visera de Lluvia sin Quitar Ángulo"],
    ["como-limpiar-los-contactos-de-carga-solar-usb-c-en-exterior", "limpiar puerto usb-c panel solar timbre", "Cuidado del Puerto USB-C de Carga Solar Exterior"],
    ["que-hacer-si-el-destornillador-de-seguridad-del-timbre-se-pierde", "perdi destornillador seguridad timbre ring", "Perdiste el Tornillo de Seguridad: Soluciones"],
  ],
};

// Verify info count = 160
const totalInfoCheck = Object.values(INFO_BY_CLUSTER).reduce((acc, arr) => acc + arr.length, 0);
if (totalInfoCheck !== 160) {
  throw new Error(`INFO count mismatch: ${totalInfoCheck} != 160`);
}

// Assemble transactional list (140)
const txItems = [];
const day1ImageSlugs = new Set();

for (const tr of TOP_RANKINGS) {
  day1ImageSlugs.add(tr.slug);
  txItems.push({
    type: "transactional",
    transactionalSubtype: "top-ranking",
    cluster: tr.cluster,
    slug: tr.slug,
    primaryKeyword: tr.kw,
    secondaryKeywords: [`${tr.kw} amazon`, `comparativa ${tr.models[0].toLowerCase()}`, `que ${tr.kw.replace(/^mejores /, "")} comprar`],
    searchIntentSummary: `Ranking pilar comercial comparando los mejores equipos reales de Amazon para ${tr.kw}.`,
    title: tr.title,
    metaDescription: tr.desc,
    amazonBrandsModels: tr.models,
    minWords: 1100,
    requiresImage: true,
    uniqueVisualBrief: tr.brief,
  });
}

for (const sp of SINGLE_PRODUCTS) {
  const [slug, cluster, model, kw, reqImg, brief] = sp;
  if (reqImg) day1ImageSlugs.add(slug);
  const title = `${model}: Análisis, Opiniones y Pros/Contras`.slice(0, 68);
  const desc = `Review técnica completa del ${model} en Amazon: especificaciones reales, instalación, almacenamiento, comparativa frente a rivales y veredicto honesto.`;
  txItems.push({
    type: "transactional",
    transactionalSubtype: "single-product",
    cluster,
    slug,
    primaryKeyword: kw,
    secondaryKeywords: [`${model.toLowerCase()} opiniones`, `${model.toLowerCase()} precio amazon`, `${model.toLowerCase()} especificaciones`],
    searchIntentSummary: `Análisis profundo de un modelo exacto de Amazon (${model}) comparado frente a 2-3 rivales.`,
    title,
    metaDescription: desc.slice(0, 158),
    amazonBrandsModels: [model],
    minWords: 1100,
    requiresImage: Boolean(reqImg),
    uniqueVisualBrief: reqImg ? brief : null,
  });
}

for (const br of BRANDS) {
  const [slug, cluster, kw, title, desc, models] = br;
  txItems.push({
    type: "transactional",
    transactionalSubtype: "brand",
    cluster,
    slug,
    primaryKeyword: kw,
    secondaryKeywords: [`${kw} amazon`, `cual elegir ${models[0].toLowerCase()}`],
    searchIntentSummary: `Guía de gama por marca comparando los modelos actuales disponibles en Amazon.`,
    title,
    metaDescription: desc.slice(0, 158),
    amazonBrandsModels: models,
    minWords: 1100,
    requiresImage: false,
    uniqueVisualBrief: null,
  });
}

for (const pt of PRODUCT_TYPES) {
  const [slug, cluster, kw, title, models] = pt;
  txItems.push({
    type: "transactional",
    transactionalSubtype: "product-type",
    cluster,
    slug,
    primaryKeyword: kw,
    secondaryKeywords: [`${kw} amazon`, `mejores opciones ${models[0].toLowerCase()}`],
    searchIntentSummary: `Subcategoría comercial específica por tecnología, vivienda o presupuesto.`,
    title,
    metaDescription: `Selección verificada en Amazon de ${kw}: analizamos ${models.slice(0, 3).join(", ")} con tabla técnica, precios y compatibilidad real.`.slice(0, 158),
    amazonBrandsModels: models,
    minWords: 1100,
    requiresImage: false,
    uniqueVisualBrief: null,
  });
}

for (const vs of VS_COMPARISONS) {
  const [slug, cluster, kw, title, models] = vs;
  txItems.push({
    type: "transactional",
    transactionalSubtype: "vs-comparison",
    cluster,
    slug,
    primaryKeyword: kw,
    secondaryKeywords: [`diferencias ${kw}`, `${models[0].toLowerCase()} o ${models[1].toLowerCase()}`],
    searchIntentSummary: `Comparativa directa cara a cara entre ${models[0]} y ${models[1]}.`,
    title,
    metaDescription: `Duelo directo entre ${models[0]} y ${models[1]}: tabla parámetro por parámetro, imagen, alimentación, cuotas mensuales y cuál comprar según tu caso.`.slice(0, 158),
    amazonBrandsModels: models,
    minWords: 1100,
    requiresImage: false,
    uniqueVisualBrief: null,
  });
}

// Assemble informational list (160)
const infoItems = [];
for (const [cluster, rows] of Object.entries(INFO_BY_CLUSTER)) {
  for (const [slug, kw, title] of rows) {
    infoItems.push({
      type: "informational",
      transactionalSubtype: null,
      cluster,
      slug,
      primaryKeyword: kw,
      secondaryKeywords: [`guia ${kw}`, `${kw} paso a paso`, `solucion ${kw}`],
      searchIntentSummary: `Guía educativa y de tendencia en español sobre ${kw}, sin canibalizar reseñas comerciales.`,
      title,
      metaDescription: `Guía práctica y técnica sobre ${kw}: explicación clara paso a paso, tabla de referencia, errores a evitar y qué equipo compatible usar en casa.`.slice(0, 158),
      amazonBrandsModels: [],
      minWords: 850,
      requiresImage: false,
      uniqueVisualBrief: null,
    });
  }
}

// ---------------------------------------------------------------------------
// 7. Split into 60 Day-1 Indexed (20%) + 240 Vault (80%, 2/day Round-Robin)
// ---------------------------------------------------------------------------
const clusters = Object.keys(INFO_BY_CLUSTER);
const day1Set = new Set(day1ImageSlugs); // 20 items (all with image)

// Add 12 imageless transactional Day-1 items (spread across clusters, prioritizing key brands & vs)
const txNoImg = txItems.filter((x) => !day1Set.has(x.slug));
const extraTxByCluster = new Map(clusters.map((c) => [c, txNoImg.filter((x) => x.cluster === c)]));
let addedTx = 0;
let ci = 0;
while (addedTx < 12) {
  const cl = clusters[ci % clusters.length];
  const pool = extraTxByCluster.get(cl);
  if (pool && pool.length > 0) {
    const picked = pool.shift();
    day1Set.add(picked.slug);
    addedTx++;
  }
  ci++;
}

// Add 28 informational Day-1 items (3-4 per cluster -> total Day-1 = 20+12+28 = 60, 7-8 per cluster!)
const infoByCl = new Map(clusters.map((c) => [c, infoItems.filter((x) => x.cluster === c)]));
let addedInfo = 0;
ci = 0;
while (addedInfo < 28) {
  const cl = clusters[ci % clusters.length];
  const pool = infoByCl.get(cl);
  if (pool && pool.length > 0) {
    const picked = pool.shift();
    day1Set.add(picked.slug);
    addedInfo++;
  }
  ci++;
}

// Remaining queues for vault: 108 TX + 132 INFO = 240 total -> 120 days @ 2/day!
const txVaultPool = txItems.filter((x) => !day1Set.has(x.slug));
const infoVaultPool = infoItems.filter((x) => !day1Set.has(x.slug));

// Round-robin sort within each pool by cluster
function roundRobinByCluster(items) {
  const buckets = new Map(clusters.map((c) => [c, []]));
  for (const it of items) buckets.get(it.cluster).push(it);
  const out = [];
  let remaining = items.length;
  while (remaining > 0) {
    for (const c of clusters) {
      const b = buckets.get(c);
      if (b.length > 0) {
        out.push(b.shift());
        remaining--;
      }
    }
  }
  return out;
}

const rrTx = roundRobinByCluster(txVaultPool);
const rrInfo = roundRobinByCluster(infoVaultPool);

// Assign dates: 60 Day-1 -> 2026-12-30; 240 vault -> exact 2/day for 120 days (2026-12-31 to 2027-04-29)
const finalPlan = [];
const day1PillarsByCluster = new Map(clusters.map((c) => [c, []]));

let idCounter = 1;
for (const item of [...txItems, ...infoItems]) {
  if (day1Set.has(item.slug)) {
    const obj = {
      id: idCounter++,
      ...item,
      relatedClusterSlugs: [],
      seoStatus: "indexed",
      releaseAt: LAUNCH_DATE,
      status: "pending",
    };
    finalPlan.push(obj);
    if (item.transactionalSubtype === "top-ranking") {
      day1PillarsByCluster.get(item.cluster).push(item.slug);
    }
  }
}

for (let day = 1; day <= 120; day++) {
  const releaseAt = addDays(LAUNCH_DATE, day);
  // Pick 1 TX + 1 INFO whenever both available, else 2 INFO to keep exact 2/day
  const pair = [];
  if (rrTx.length > 0) pair.push(rrTx.shift());
  if (rrInfo.length > 0) pair.push(rrInfo.shift());
  while (pair.length < 2 && rrInfo.length > 0) pair.push(rrInfo.shift());
  while (pair.length < 2 && rrTx.length > 0) pair.push(rrTx.shift());

  for (const item of pair) {
    finalPlan.push({
      id: idCounter++,
      ...item,
      relatedClusterSlugs: [],
      seoStatus: "vault",
      releaseAt,
      status: "pending",
    });
  }
}

// Assign safe internal links (ONLY Day-1 pillars from own cluster + cross cluster -> guarantees releaseAt <= own!)
const globalPillars = TOP_RANKINGS.map((t) => t.slug);
for (const item of finalPlan) {
  const ownPillars = (day1PillarsByCluster.get(item.cluster) || []).filter((s) => s !== item.slug);
  const cross = globalPillars.filter((s) => s !== item.slug && !ownPillars.includes(s)).slice(0, 2);
  item.relatedClusterSlugs = [...ownPillars, ...cross].slice(0, 3);
}

// Sort cleanly: Day-1 with images first, then Day-1 rest, then vault by releaseAt
finalPlan.sort((a, b) => {
  if (a.seoStatus !== b.seoStatus) return a.seoStatus === "indexed" ? -1 : 1;
  if (a.releaseAt !== b.releaseAt) return a.releaseAt.localeCompare(b.releaseAt);
  if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
  return a.slug.localeCompare(b.slug);
});
finalPlan.forEach((p, idx) => {
  p.id = idx + 1;
});

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, finalPlan.map((o) => JSON.stringify(o)).join("\n") + "\n", "utf8");
console.log(`Generated ${finalPlan.length} entries in data/seo-plan.json`);
