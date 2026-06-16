"use client";

import { AdUnit } from "@/components/ads/ad-unit";
import { adsenseSlots, isAdsenseConfigured } from "@/lib/ads";

export function AdSidebar() {
  if (!isAdsenseConfigured()) return null;

  return (
    <aside className="hidden min-w-0 xl:block">
      <div className="sticky top-8 space-y-10">
        <AdBlock label="Sponsored">
          <AdUnit slot={adsenseSlots.sidebarTop} />
        </AdBlock>
        <AdBlock>
          <AdUnit slot={adsenseSlots.sidebarBottom} />
        </AdBlock>
      </div>
    </aside>
  );
}

function AdBlock({
  label,
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-[160px]">
      {label && (
        <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-300">
          {label}
        </p>
      )}
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}
