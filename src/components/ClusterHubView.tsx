import Link from "next/link";
import type { ClusterMeta } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO } from "@/lib/types";

interface Props {
  cluster?: ClusterMeta;
  heading: string;
  description: string;
  articles: ArticleCardDTO[];
  basePath: string;
  currentPage: number;
  pageSize?: number;
}

export default function ClusterHubView({
  cluster,
  heading,
  description,
  articles,
  basePath,
  currentPage,
  pageSize = 24,
}: Props) {
  const totalPages = Math.max(1, Math.ceil(articles.length / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize;
  const pageItems = articles.slice(start, start + pageSize);

  return (
    <div className="pb-20 pt-28 md:pt-32">
      <div className="wrap">
        <nav aria-label="Migas de pan" className="mb-4 text-[13px] font-bold text-[#100d0c]/70">
          <Link href="/" className="hover:text-[#c8101a]">
            Inicio
          </Link>{" "}
          / <span className="text-[#100d0c]">{heading}</span>
        </nav>

        <header className="mb-10 max-w-3xl">
          {cluster && (
            <span
              className="inline-flex rounded-full px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: cluster.accentHex }}
            >
              {cluster.badge}
            </span>
          )}
          <h1 className="ravel-h mt-3 text-[clamp(34px,5.2vw,66px)]">{heading}</h1>
          <p className="mt-4 text-[18px] leading-relaxed text-[#100d0c]/80">{description}</p>
          <p className="mt-3 font-mono text-[12px] font-bold text-[#100d0c]/60">
            {articles.length} artículos activos publicados · Página {safePage} de {totalPages}
          </p>
        </header>

        {pageItems.length === 0 ? (
          <div className="rounded-3xl border border-[#100d0c]/12 bg-white p-10 text-center">
            <p className="text-[18px] font-bold">
              Aún no hay guías activas en esta sección para la fecha actual.
            </p>
            <Link href="/" className="btn mt-5">
              Volver al inicio
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((a) => (
              <Link
                key={a.slug}
                href={`/${a.slug}/`}
                data-reveal=""
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#100d0c]/12 bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#c8101a]"
              >
                {a.requiresImage && a.image && (
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={a.image}
                      alt={a.imageAlt || a.title}
                      width={a.imageWidth || 840}
                      height={a.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#ece0d8] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]">
                        {a.type === "transactional" && a.transactionalSubtype
                          ? SUBTYPE_LABELS[a.transactionalSubtype]
                          : "Guía Informativa"}
                      </span>
                      <span className="font-mono text-[11px] text-[#100d0c]/55">{a.readTime}</span>
                    </div>
                    <h2 className="mt-3 text-[20px] font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                      {a.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-[14px] text-[#100d0c]/75">
                      {a.metaDescription}
                    </p>
                  </div>
                  <span className="mt-5 font-mono text-[12px] font-bold text-[#c8101a]">
                    Leer análisis →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Paginación"
            className="mt-12 flex flex-wrap items-center justify-center gap-2"
          >
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={p === 1 ? basePath : `${basePath}?pagina=${p}`}
                className={`inline-flex h-10 min-w-[40px] items-center justify-center rounded-full px-3 font-mono text-[13px] font-bold ${
                  p === safePage
                    ? "bg-[#c8101a] text-white"
                    : "border border-[#100d0c]/20 bg-white text-[#100d0c] hover:border-[#c8101a]"
                }`}
              >
                {p}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
