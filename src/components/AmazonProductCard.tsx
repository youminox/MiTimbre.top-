import type { ArticleProduct } from "@/lib/types";
import AmazonButton from "./AmazonButton";

interface Props {
  product: ArticleProduct;
  rank?: number;
  compact?: boolean;
}

export default function AmazonProductCard({ product, rank, compact = false }: Props) {
  return (
    <div
      data-reveal=""
      className="rounded-3xl border border-[#100d0c]/14 bg-white p-6 shadow-sm transition hover:border-[#c8101a]/50 md:p-7"
    >
      <div className="flex flex-wrap items-center gap-2">
        {rank ? (
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#100d0c] font-mono text-[13px] font-bold text-[#ece0d8]">
            #{rank}
          </span>
        ) : null}
        {product.badge ? (
          <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            {product.badge}
          </span>
        ) : null}
        {product.priceRange ? (
          <span className="inline-flex rounded-full bg-[#ece0d8] px-3 py-1 font-mono text-[11px] font-bold text-[#7a4a00]">
            {product.priceRange}
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 text-[23px] font-black leading-tight tracking-tight text-[#100d0c]">
        {product.name}
      </h3>
      <p className="mt-1 text-[14px] font-bold text-[#0a2a9c]">
        Ideal para: {product.bestFor}
      </p>

      {(product.powerSpec || product.connectivitySpec || product.storageSpec) && (
        <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] font-bold">
          {product.powerSpec && (
            <span className="rounded-lg bg-[#f6efe9] px-2.5 py-1 text-[#100d0c]">
              {product.powerSpec}
            </span>
          )}
          {product.connectivitySpec && (
            <span className="rounded-lg bg-[#f6efe9] px-2.5 py-1 text-[#100d0c]">
              {product.connectivitySpec}
            </span>
          )}
          {product.storageSpec && (
            <span className="rounded-lg bg-[#f6efe9] px-2.5 py-1 text-[#100d0c]">
              {product.storageSpec}
            </span>
          )}
        </div>
      )}

      <p className="mt-3 text-[16px] leading-relaxed text-[#100d0c]/85">
        {product.analysis}
      </p>

      {!compact && product.keySpecs?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[14px] text-[#100d0c]/80">
          {product.keySpecs.map((spec, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c8101a]" />
              {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros?.length > 0 || product.cons?.length > 0) && (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-[#1e7a48]/8 p-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1e7a48]">
              Lo mejor
            </p>
            <ul className="mt-2 space-y-1.5 text-[14px] text-[#100d0c]/85">
              {(product.pros || []).map((pro, i) => (
                <li key={i}>+ {pro}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-[#c8101a]/7 p-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
              A mejorar
            </p>
            <ul className="mt-2 space-y-1.5 text-[14px] text-[#100d0c]/85">
              {(product.cons || []).map((con, i) => (
                <li key={i}>− {con}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <AmazonButton
        queryES={product.queryES}
        queryUS={product.queryUS}
        asinES={product.asinES}
        asinUS={product.asinUS}
        label="Ver precio en Amazon"
      />
    </div>
  );
}
