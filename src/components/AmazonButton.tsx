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
  directUrlES?: string | null;
  livePriceDisplay?: string | null;
  regionOverride?: AmazonRegion;
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  label = "Ver en Amazon",
  compact = false,
  directUrlES = null,
  livePriceDisplay = null,
  regionOverride,
}: Props) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    setDetectedRegion(detectUserAmazonRegion());
    const onChange = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setDetectedRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onChange);
    return () => window.removeEventListener(REGION_EVENT, onChange);
  }, []);

  const region = regionOverride || detectedRegion;
  const esUrl =
    directUrlES || buildAmazonAffiliateUrl({ queryES, queryUS, asinES, asinUS }, "ES");
  const usUrl = buildAmazonAffiliateUrl({ queryES, queryUS, asinES, asinUS }, "US");
  const primaryUrl = region === "ES" ? esUrl : usUrl;
  const secondaryUrl = region === "ES" ? usUrl : esUrl;

  const primaryLabel =
    region === "ES" && livePriceDisplay
      ? `Comprar en Amazon ES · ${livePriceDisplay}`
      : `${label} (${region === "ES" ? "ES" : "USA/Latam"})`;

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${compact ? "" : "mt-4"}`}>
      <a
        href={primaryUrl}
        rel="nofollow sponsored noopener noreferrer"
        target="_blank"
        className={`inline-flex items-center justify-center rounded-full bg-[#c8101a] font-black text-white transition hover:scale-[1.03] hover:bg-[#a90c15] ${
          compact ? "min-h-[38px] px-4 text-[13px]" : "min-h-[46px] px-6 text-[15px]"
        }`}
      >
        {primaryLabel}
      </a>
      <a
        href={secondaryUrl}
        rel="nofollow sponsored noopener noreferrer"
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
