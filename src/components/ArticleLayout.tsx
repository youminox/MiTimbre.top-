import Link from "next/link";
import { getClusterById, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO, type ArticleData, type ArticleTable } from "@/lib/types";
import AmazonLiveComparisonBlock from "./AmazonLiveComparisonBlock";
import ReadingProgress from "./ReadingProgress";

const STATIC_PRICE_HEADER_RE = /\b(precio|rango\s+precio)\b/i;

function sanitizeComparisonTable(table?: ArticleTable): ArticleTable | null {
  if (!table || !Array.isArray(table.headers) || !Array.isArray(table.rows) || table.rows.length === 0) {
    return null;
  }
  const keepIndices = table.headers
    .map((h, i) => (STATIC_PRICE_HEADER_RE.test(h) ? -1 : i))
    .filter((i) => i >= 0);
  if (keepIndices.length === 0) return null;
  return {
    caption: table.caption,
    headers: keepIndices.map((i) => table.headers[i]),
    rows: table.rows.map((row) => keepIndices.map((i) => row[i] ?? "")),
  };
}

interface Props {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}

function slugifyHeading(text: string, idx: number): string {
  const s = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || `seccion-${idx + 1}`;
}

export default function ArticleLayout({ article, related, isPublished }: Props) {
  const cluster = getClusterById(article.cluster);
  const isTx = article.type === "transactional";
  const hasImage = Boolean(article.requiresImage && article.image);
  const canonicalUrl = `${SITE_URL}/${article.slug}/`;

  const sectionsWithIds = (article.sections || []).map((s, idx) => ({
    ...s,
    id: s.id || slugifyHeading(s.heading, idx),
  }));

  const cleanComparisonTable = sanitizeComparisonTable(article.comparisonTable);

  const tocItems: { id: string; label: string }[] = [];
  if (isTx && cleanComparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (isTx && article.products?.length) {
    tocItems.push({ id: "analisis-modelos", label: "Análisis de modelos recomendados" });
  }
  for (const s of sectionsWithIds) {
    tocItems.push({ id: s.id, label: s.heading });
  }
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.shortName,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
              { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
            ]
          : [{ "@type": "ListItem", position: 2, name: article.title, item: canonicalUrl }]),
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      mainEntityOfPage: canonicalUrl,
      datePublished: article.publishedAt || article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      inLanguage: "es",
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
      ...(hasImage && article.image ? { image: `${SITE_URL}${article.image}` } : {}),
    },
  ];

  if (
    isTx &&
    (article.transactionalSubtype === "top-ranking" ||
      article.transactionalSubtype === "product-type" ||
      article.transactionalSubtype === "brand") &&
    article.products?.length
  ) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      itemListElement: article.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  const jsonLd = { "@context": "https://schema.org", "@graph": schemaGraph };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="pb-20 pt-28 md:pt-32">
        <div className="wrap max-w-[980px]">
          {/* Breadcrumbs */}
          <nav aria-label="Migas de pan" className="mb-5 text-[13px] font-bold text-[#100d0c]/70">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-[#c8101a]">
                  Inicio
                </Link>
              </li>
              <li>/</li>
              {cluster && (
                <>
                  <li>
                    <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                      {cluster.shortName}
                    </Link>
                  </li>
                  <li>/</li>
                </>
              )}
              <li className="text-[#100d0c]">{article.primaryKeyword}</li>
            </ol>
          </nav>

          {/* Vault notice (only visible if accessed directly before releaseAt) */}
          {!isPublished && (
            <div className="mb-6 rounded-2xl border border-[#7a4a00]/30 bg-[#7a4a00]/10 px-4 py-3 text-[13px] font-bold text-[#7a4a00]">
              Artículo programado en bóveda editorial para publicación automática el {article.releaseAt}.
            </div>
          )}

          {/* Header: Visual variant OR crisp typographic variant (no empty placeholders) */}
          <header className="mb-8">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              {cluster && (
                <Link
                  href={`/categoria/${cluster.id}/`}
                  className="inline-flex rounded-full px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: cluster.accentHex }}
                >
                  {cluster.shortName}
                </Link>
              )}
              <span className="inline-flex rounded-full border border-[#100d0c]/20 bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]">
                {isTx && article.transactionalSubtype
                  ? SUBTYPE_LABELS[article.transactionalSubtype]
                  : "Guía Informativa"}
              </span>
              <span className="font-mono text-[12px] font-bold text-[#100d0c]/65">
                {article.readTime} · Actualizado {article.updatedAt || article.releaseAt}
              </span>
            </div>

            <h1 className="ravel-h text-[clamp(32px,5vw,58px)] !leading-[0.98]">
              {article.title}
            </h1>

            {article.doorbellSpecBadge && (
              <div className="mt-5 flex flex-wrap gap-2 font-mono text-[11px] font-bold">
                {article.doorbellSpecBadge.powerSpec && (
                  <span className="rounded-lg border border-[#100d0c]/15 bg-white px-3 py-1.5">
                    Alimentación: {article.doorbellSpecBadge.powerSpec}
                  </span>
                )}
                {article.doorbellSpecBadge.connectivitySpec && (
                  <span className="rounded-lg border border-[#100d0c]/15 bg-white px-3 py-1.5">
                    Conexión: {article.doorbellSpecBadge.connectivitySpec}
                  </span>
                )}
                {article.doorbellSpecBadge.storageSpec && (
                  <span className="rounded-lg border border-[#100d0c]/15 bg-white px-3 py-1.5">
                    Grabación: {article.doorbellSpecBadge.storageSpec}
                  </span>
                )}
                {article.doorbellSpecBadge.installSpec && (
                  <span className="rounded-lg border border-[#100d0c]/15 bg-white px-3 py-1.5">
                    Instalación: {article.doorbellSpecBadge.installSpec}
                  </span>
                )}
              </div>
            )}

            {/* Affiliate transparency */}
            <p className="mt-5 rounded-xl border border-[#100d0c]/10 bg-[#f6efe9] px-4 py-2.5 text-[13px] text-[#100d0c]/80">
              Transparencia editorial: MiTimbre.top participa en el Programa de Afiliados de Amazon
              (España <code>amazon.es</code> y USA/Latam <code>amazon.com</code>). Si compras desde
              nuestros enlaces, recibimos una comisión sin coste adicional para ti.
            </p>

            {/* Optional real image (< 100 KB WebP) strictly for the 20 selected transactional articles */}
            {hasImage && article.image && (
              <figure className="mt-7 overflow-hidden rounded-[2rem] border border-[#100d0c]/12 bg-[#e0d4ce] shadow-lg">
                <img
                  src={article.image}
                  alt={article.imageAlt || article.title}
                  width={article.imageWidth || 840}
                  height={article.imageHeight || 560}
                  loading="eager"
                  className="block h-auto w-full object-cover"
                />
              </figure>
            )}
          </header>

          {/* Direct Answer / Quick Verdict */}
          <section className="mb-8 rounded-3xl border-l-4 border-[#c8101a] bg-white p-6 shadow-sm md:p-7">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
              {isTx ? "Veredicto Rápido y Puntos Clave" : "Respuesta Directa"}
            </p>
            <p className="mt-2 text-[18px] leading-relaxed text-[#100d0c]">
              {article.directAnswer}
            </p>
          </section>

          {/* TOC with jump links */}
          {tocItems.length > 0 && (
            <nav
              aria-label="Tabla de contenidos"
              className="mb-10 rounded-3xl border border-[#100d0c]/12 bg-[#f6efe9] p-5 md:p-6"
            >
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                Índice de la guía
              </p>
              <ol className="mt-3 grid gap-2 text-[15px] md:grid-cols-2">
                {tocItems.map((item, i) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-[#100d0c] underline decoration-[#100d0c]/25 underline-offset-4 hover:text-[#c8101a] hover:decoration-[#c8101a]"
                    >
                      {i + 1}. {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Above-the-fold Comparison Table for Transactional pages (strictly without static prices) */}
          {isTx && cleanComparisonTable?.rows?.length ? (
            <section id="tabla-comparativa" className="mb-12 scroll-mt-24">
              <h2 className="ravel-h mb-4 text-[clamp(26px,3.6vw,38px)]">
                Comparativa rápida de modelos
              </h2>
              <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/12 bg-white shadow-sm">
                <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
                  {cleanComparisonTable.caption && (
                    <caption className="px-5 pt-4 text-left font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                      {cleanComparisonTable.caption}
                    </caption>
                  )}
                  <thead>
                    <tr className="border-b-2 border-[#100d0c] bg-[#f6efe9]">
                      {cleanComparisonTable.headers.map((h, i) => (
                        <th key={i} className="px-4 py-3 font-black text-[#100d0c]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cleanComparisonTable.rows.map((row, ri) => (
                      <tr key={ri} className="border-b border-[#100d0c]/10 last:border-b-0">
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`px-4 py-3 ${ci === 0 ? "font-bold text-[#100d0c]" : "text-[#100d0c]/85"}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {/* Transactional Products Analysis with Live Amazon ES Creators API + Tarjetas/Tabla Toggle */}
          {isTx && article.products?.length ? (
            <section id="analisis-modelos" className="mb-12 scroll-mt-24 space-y-6">
              <h2 className="ravel-h text-[clamp(26px,3.6vw,38px)]">
                {article.transactionalSubtype === "single-product"
                  ? "Ficha técnica y veredicto del modelo"
                  : "Análisis detallado de los equipos seleccionados"}
              </h2>
              <AmazonLiveComparisonBlock products={article.products} showRank />
            </section>
          ) : null}

          {/* Editorial Sections */}
          <div className="space-y-10">
            {sectionsWithIds.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-4">
                {sec.level === 3 ? (
                  <h3 className="text-[24px] font-black tracking-tight text-[#100d0c]">
                    {sec.heading}
                  </h3>
                ) : (
                  <h2 className="ravel-h text-[clamp(26px,3.5vw,38px)] !leading-[1.02]">
                    {sec.heading}
                  </h2>
                )}

                {(sec.paragraphs || []).map((p, pi) => (
                  <p key={pi} className="text-[17px] leading-[1.68] text-[#100d0c]/90">
                    {p}
                  </p>
                ))}

                {sec.bullets?.length ? (
                  <ul className="space-y-2 rounded-2xl bg-[#f6efe9] p-5 text-[16px] text-[#100d0c]/90">
                    {sec.bullets.map((b, bi) => (
                      <li key={bi} className="flex items-start gap-2.5">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#c8101a]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {sec.callout && (
                  <div className="rounded-2xl border border-[#0a2a9c]/25 bg-[#0a2a9c]/7 p-5">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                      {sec.callout.label}
                    </p>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-[#100d0c]/90">
                      {sec.callout.text}
                    </p>
                  </div>
                )}

                {(() => {
                  const cleanSecTable = sanitizeComparisonTable(sec.table);
                  if (!cleanSecTable) return null;
                  return (
                    <div className="overflow-x-auto rounded-2xl border border-[#100d0c]/12 bg-white">
                      <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
                        {cleanSecTable.caption && (
                          <caption className="px-4 pt-3 text-left font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                            {cleanSecTable.caption}
                          </caption>
                        )}
                        <thead>
                          <tr className="border-b-2 border-[#100d0c] bg-[#f6efe9]">
                            {cleanSecTable.headers.map((h, hi) => (
                              <th key={hi} className="px-4 py-3 font-black">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {cleanSecTable.rows.map((row, ri) => (
                            <tr key={ri} className="border-b border-[#100d0c]/10 last:border-b-0">
                              {row.map((cell, ci) => (
                                <td key={ci} className={`px-4 py-3 ${ci === 0 ? "font-bold" : ""}`}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </section>
            ))}
          </div>

          {/* Contextual Amazon card for Informational articles (guaranteed on every page) */}
          {!isTx && article.products?.length ? (
            <section className="mt-12 space-y-4">
              <h2 className="ravel-h text-[clamp(24px,3.2vw,34px)]">
                Equipo recomendado en Amazon para este caso
              </h2>
              <AmazonLiveComparisonBlock
                products={article.products}
                compact
                showRank={false}
              />
            </section>
          ) : null}

          {/* Buyer's Guide (Transactional) */}
          {article.buyersGuide?.heading && (
            <section id="guia-compra" className="mt-12 scroll-mt-24 rounded-3xl bg-[#100d0c] p-7 text-[#ece0d8] md:p-9">
              <h2 className="text-[clamp(24px,3.4vw,34px)] font-black leading-tight tracking-tight">
                {article.buyersGuide.heading}
              </h2>
              <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-[#ece0d8]/88">
                {article.buyersGuide.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          )}

          {/* FAQ Accordion */}
          {article.faqs?.length ? (
            <section id="preguntas-frecuentes" className="mt-12 scroll-mt-24">
              <h2 className="ravel-h mb-5 text-[clamp(26px,3.5vw,38px)]">
                Preguntas frecuentes
              </h2>
              <div className="space-y-3">
                {article.faqs.map((faq, i) => (
                  <details
                    key={i}
                    className="group rounded-2xl border border-[#100d0c]/14 bg-white p-5 open:border-[#c8101a]"
                  >
                    <summary className="cursor-pointer list-none text-[17px] font-black text-[#100d0c]">
                      {faq.question}
                    </summary>
                    <p className="mt-3 text-[16px] leading-relaxed text-[#100d0c]/85">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}

          {/* E-E-A-T Author & Methodology Box */}
          <aside className="mt-12 flex flex-col justify-between gap-4 rounded-3xl border border-[#100d0c]/14 bg-[#f6efe9] p-6 md:flex-row md:items-center">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                Metodología y Responsabilidad Editorial
              </p>
              <p className="text-[15px] text-[#100d0c]/85">
                Revisado por el equipo técnico de{" "}
                <Link
                  href="/carlos-eden-lingan-borja/"
                  className="font-black underline decoration-[#c8101a] underline-offset-4"
                >
                  {LEGAL_OWNER.name}
                </Link>{" "}
                ({LEGAL_OWNER.address}). Contrastamos voltajes, compatibilidad de protocolos y
                costes de suscripción antes de recomendar cada equipo.
              </p>
            </div>
            <Link href="/selector/" className="btn shrink-0 !min-h-[48px] !px-5 !text-[15px]">
              Usar Selector
            </Link>
          </aside>

          {/* Dynamic Published Related Articles */}
          {related.length > 0 && (
            <section className="mt-16 border-t border-[#100d0c]/15 pt-10">
              <h2 className="ravel-h mb-6 text-[clamp(24px,3.2vw,34px)]">
                Guías y comparativas relacionadas
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/${r.slug}/`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#100d0c]/12 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#c8101a]"
                  >
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                        {r.type === "transactional" && r.transactionalSubtype
                          ? SUBTYPE_LABELS[r.transactionalSubtype]
                          : "Guía Informativa"}
                      </span>
                      <h3 className="mt-2 text-[17px] font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {r.title}
                      </h3>
                    </div>
                    <span className="mt-4 font-mono text-[11px] font-bold text-[#100d0c]/60">
                      {r.readTime} →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
