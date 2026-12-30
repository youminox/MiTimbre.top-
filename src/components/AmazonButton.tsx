"use client";

import { useEffect, useState } from "react";
import {
  REGION_EVENT,
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  type AmazonLinkInput,
  type AmazonRegion,
} from "@/lib/amazon";

interface Props extends AmazonLinkInput {
  label?: string;
  compact?: boolean;
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  label = "Ver precio en Amazon",
  compact = false,
}: Props) {
  const [region, setRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onChange = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onChange);
    return () => window.removeEventListener(REGION_EVENT, onChange);
  }, []);

  const esUrl = buildAmazonAffiliateUrl({ queryES, queryUS, asinES, asinUS }, "ES");
  const usUrl = buildAmazonAffiliateUrl({ queryES, queryUS, asinES, asinUS }, "US");
  const primaryUrl = region === "ES" ? esUrl : usUrl;
  const secondaryUrl = region === "ES" ? usUrl : esUrl;

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${compact ? "" : "mt-4"}`}>
      <a
        href={primaryUrl}
        rel="nofollow sponsored"
        target="_blank"
        className={`inline-flex items-center justify-center rounded-full bg-[#c8101a] font-black text-white transition hover:scale-[1.03] hover:bg-[#a90c15] ${
          compact ? "min-h-[38px] px-4 text-[13px]" : "min-h-[46px] px-6 text-[15px]"
        }`}
      >
        {label} ({region === "ES" ? "ES" : "USA/Latam"})
      </a>
      <a
        href={secondaryUrl}
        rel="nofollow sponsored"
        target="_blank"
        className={`inline-flex items-center justify-center rounded-full border border-[#100d0c]/25 bg-white font-bold text-[#100d0c] transition hover:border-[#c8101a] hover:text-[#c8101a] ${
          compact ? "min-h-[38px] px-3 text-[12px]" : "min-h-[46px] px-4 text-[13px]"
        }`}
      >
        {region === "ES" ? "Amazon.com (USD)" : "Amazon.es (EUR)"}
      </a>
    </div>
  );
}
