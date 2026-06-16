"use client";

import { useStats } from "@/hooks/use-gels";
import { formatPercent, formatPrice } from "@/lib/utils";

export function StatsBar() {
  const { data, isLoading } = useStats();

  const items = [
    {
      label: "Total Brands",
      value: isLoading ? "—" : String(data?.totalBrands ?? 0),
    },
    {
      label: "Average Price",
      value: isLoading ? "—" : formatPrice(data?.averagePrice),
    },
    {
      label: "Caffeinated",
      value: isLoading ? "—" : formatPercent(data?.caffeinatedPercentage ?? 0),
    },
    {
      label: "Hydrogel",
      value: isLoading ? "—" : formatPercent(data?.hydrogelPercentage ?? 0),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-px border border-neutral-100 bg-neutral-100 md:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="bg-white px-6 py-5">
          <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-neutral-400">
            {item.label}
          </p>
          <p className="text-2xl font-light tracking-tight">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
