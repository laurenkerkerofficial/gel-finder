"use client";

import { ArrowUpRight, Check } from "lucide-react";
import type { EnergyGel } from "@/types/gel";
import { Badge } from "@/components/ui/badge";
import { formatNumber, formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface GelCardProps {
  gel: EnergyGel;
  selected: boolean;
  compareFull: boolean;
  onToggleCompare: (gel: EnergyGel) => void;
}

export function GelListHeader() {
  return (
    <div className="hidden border-b border-neutral-200 py-3 md:grid md:grid-cols-[32px_1fr_100px_72px_72px_72px_72px_1fr_40px] md:items-center md:gap-4 lg:grid-cols-[32px_minmax(180px,1.4fr)_minmax(100px,0.8fr)_72px_72px_72px_72px_minmax(120px,0.8fr)_40px] lg:gap-6">
      <span />
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">
        Product
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">
        Flavour
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">
        Price
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">
        Carbs
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">
        Cal
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">
        Sodium
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400">
        Tags
      </span>
      <span />
    </div>
  );
}

export function GelCard({
  gel,
  selected,
  compareFull,
  onToggleCompare,
}: GelCardProps) {
  return (
    <article className="group border-b border-neutral-100 transition-colors duration-200 hover:bg-neutral-50/80">
      {/* Mobile layout */}
      <div className="flex items-start gap-3 py-4 md:hidden">
        <CompareButton
          selected={selected}
          compareFull={compareFull}
          onClick={() => onToggleCompare(gel)}
        />
        <div className="min-w-0 flex-1">
          <p className="mb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400">
            {gel.brand}
          </p>
          <h3 className="mb-2 text-sm font-semibold leading-snug tracking-tight">
            {gel.gelName}
          </h3>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge>{gel.flavour}</Badge>
            <GelTags gel={gel} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600">
            <span>{formatPrice(gel.pricePerGel)}</span>
            <span>{formatNumber(gel.carbsG, "g")} carbs</span>
            <span>{formatNumber(gel.calories)} cal</span>
            <span>{formatNumber(gel.sodiumMg, "mg")} sodium</span>
          </div>
        </div>
        <ProductLink url={gel.productUrl} />
      </div>

      {/* Desktop horizontal row */}
      <div className="hidden py-3.5 md:grid md:grid-cols-[32px_1fr_100px_72px_72px_72px_72px_1fr_40px] md:items-center md:gap-4 lg:grid-cols-[32px_minmax(180px,1.4fr)_minmax(100px,0.8fr)_72px_72px_72px_72px_minmax(120px,0.8fr)_40px] lg:gap-6">
        <CompareButton
          selected={selected}
          compareFull={compareFull}
          onClick={() => onToggleCompare(gel)}
        />

        <div className="min-w-0">
          <p className="mb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400">
            {gel.brand}
          </p>
          <h3 className="truncate text-sm font-semibold tracking-tight text-black">
            {gel.gelName}
          </h3>
        </div>

        <p className="truncate text-sm text-neutral-600">{gel.flavour}</p>
        <StatCell value={formatPrice(gel.pricePerGel)} />
        <StatCell value={formatNumber(gel.carbsG, "g")} />
        <StatCell value={formatNumber(gel.calories)} />
        <StatCell value={formatNumber(gel.sodiumMg, "mg")} />

        <div className="flex flex-wrap gap-1.5">
          <GelTags gel={gel} />
        </div>

        <ProductLink url={gel.productUrl} />
      </div>
    </article>
  );
}

function CompareButton({
  selected,
  compareFull,
  onClick,
}: {
  selected: boolean;
  compareFull: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!selected && compareFull}
      className={cn(
        "flex h-7 w-7 shrink-0 items-center justify-center border transition-all duration-200",
        selected
          ? "border-black bg-black text-white"
          : "border-neutral-200 text-neutral-400 hover:border-neutral-400 disabled:opacity-30",
      )}
      aria-label={selected ? "Remove from compare" : "Add to compare"}
    >
      <Check className="h-3 w-3" strokeWidth={2.5} />
    </button>
  );
}

function GelTags({ gel }: { gel: EnergyGel }) {
  return (
    <>
      {gel.countryOfOrigin && <Badge>{gel.countryOfOrigin}</Badge>}
      {gel.caffeinated && <Badge variant="active">Caffeinated</Badge>}
      {gel.hydrogel && <Badge variant="active">Hydrogel</Badge>}
    </>
  );
}

function StatCell({ value }: { value: string }) {
  return (
    <p className="text-sm tabular-nums text-neutral-700">{value}</p>
  );
}

function ProductLink({ url }: { url: string | null }) {
  if (!url) {
    return <span className="text-neutral-300">—</span>;
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-end text-neutral-400 transition-all duration-200 hover:text-black group-hover:text-neutral-600"
      aria-label="View product"
    >
      <ArrowUpRight className="h-4 w-4" />
    </a>
  );
}
