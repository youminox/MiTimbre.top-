# MiTimbre.top

Plataforma especializada en español sobre **timbres inteligentes, videoporteros de 2 hilos, mirillas digitales, timbres inalámbricos RF/cinéticos e intercomunicadores** para viviendas, departamentos y oficinas. Combina una portada interactiva estilo **Ravel Scroll Film** adaptada al universo de los timbres y videoporteros (`700svh`, curvas cúbicas monótonas de Hermite, `SKY_HEX_361`, riel con pulsador carmesí SVG y cable conductor continuo auto-dibujable), una **suite interactiva de 3 herramientas** y **300 artículos SEO únicos (`0%` canibalización)** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router + Turbopack) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`, sin `output: "export"`).
- **Suite Interactiva (`/selector/`, `/calculadora-instalacion/`, `/comparador-suscripciones/` y portada `#selector`):**
  - **Selector Interactivo:** recomienda equipos reales de Amazon filtrando por instalación (casa, piso mirilla, piso telefonillo, oficina, cancela), conectividad (WiFi, PoE, 2 hilos, RF, HomeKit), alimentación (batería, cableado, transformador, solar, cinético), almacenamiento (local sin cuota, nube opcional, solo audio) y presupuesto.
  - **Calculadora de Voltios y Cable 2 Hilos:** verifica compatibilidad `8–24V AC` / `VA`, sección recomendada (`mm²` / `AWG`) por distancia (`5–120 m`) y requisitos de cerradero `12V` o contacto seco.
  - **Comparador Sin Cuota vs Nube:** calcula el coste total real a `1, 3 y 5 años` frente a modelos locales sin suscripción.
- **300 Artículos Únicos (`0%` Canibalización · 8 Silo Clusters):**
  - **140 artículos transaccionales** (`16 top-ranking`, `66 single-product`, `14 brand`, `28 product-type`, `16 vs-comparison`), todos con mínimo estricto `1,100` palabras, tablas técnicas comparativas, pros/contras y enlaces directos a Amazon (`rel="nofollow sponsored"`).
  - **160 artículos informativos** (20 por cada uno de los 8 clusters), todos con mínimo estricto `850` palabras, respuesta directa inicial, tabla de referencia, tarjeta contextual Amazon y `0` imágenes.
- **Pipeline de Imágenes WebP (`< 100 KB`, tope estricto `20`):** `scripts/generate-image.mjs` configurado para `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`, compresión `sharp < 100 KB` (`840×560`) y control anti-similitud en `data/used-image-prompts.json` exclusivamente para los 20 artículos transaccionales estrella de la Ola Inicial.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **60 artículos activos el Día 1 (20%)** repartidos entre los 8 clusters + **240 artículos en bóveda (80%)** liberándose automáticamente en orden Round-Robin durante 120 días (`2026-12-31` a `2027-04-29`, exactos `2`/día = 20% mensual).
- **Chat IA en Español (`gpt-4o-mini`) + Rastreo Global de Clics Amazon (`0 ms` bloqueo):** `src/components/ChatWidget.tsx` y `src/components/ClientEffects.tsx` (`navigator.sendBeacon` → `track_click`), junto a migración y Edge Functions en `supabase/` (`mitimbre_chat_clicks`, `mitimbre-chat`, `mitimbre-images`).
- **Google AdSense & Legal E-E-A-T:** Auto Ads (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas en español, `/mapa-del-sitio/`, `/robots.txt`, `sitemap-index.xml` / sub-sitemaps dinámicos y página oficial de propietario `/carlos-eden-lingan-borja/` (`ProfilePage` + `Person` JSON-LD).

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 300 artículos
- `node scripts/rebuild-article-index.mjs` — Regenerar índice ligero `server-only` (`data/article-index.json`)
- `node scripts/sync-plan-status.mjs` — Sincronizar `status: "completed"` en `data/seo-plan.json`
- `node scripts/audit-site.mjs` — Auditoría técnica integral del sitio
- `node scripts/manage_vault.mjs status` — Estado de la bóveda ISR y calendario mensual
- `node scripts/generate-image.mjs --all-required` — Generación segura de las 20 imágenes WebP `< 100 KB`

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
