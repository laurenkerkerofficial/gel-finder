"use client";

import { X } from "lucide-react";
import type { EnergyGel } from "@/types/gel";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { formatNumber, formatPrice } from "@/lib/utils";

interface CompareDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gels: EnergyGel[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function CompareDrawer({
  open,
  onOpenChange,
  gels,
  onRemove,
  onClear,
}: CompareDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-none">
        <SheetHeader className="border-b border-neutral-100 pb-6">
          <div className="flex items-center justify-between pr-10">
            <div>
              <SheetTitle>Compare Gels</SheetTitle>
              <SheetDescription>
                Select up to 3 gels to compare side by side.
              </SheetDescription>
            </div>
            {gels.length > 0 && (
              <Button variant="ghost" size="sm" onClick={onClear}>
                Clear
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="overflow-x-auto px-6 py-8">
          {gels.length === 0 ? (
            <p className="text-center text-sm text-neutral-500">
              Select gels from the grid to compare.
            </p>
          ) : (
            <div
              className="grid gap-6"
              style={{
                gridTemplateColumns: `repeat(${gels.length}, minmax(200px, 1fr))`,
              }}
            >
              {gels.map((gel) => (
                <div
                  key={gel.id}
                  className="relative border border-neutral-100 p-5"
                >
                  <button
                    type="button"
                    onClick={() => onRemove(gel.id)}
                    className="absolute right-3 top-3 text-neutral-400 hover:text-black"
                    aria-label="Remove from compare"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <p className="mb-1 text-[10px] uppercase tracking-[0.16em] text-neutral-400">
                    {gel.brand}
                  </p>
                  <h4 className="mb-6 pr-6 text-base font-semibold leading-snug">
                    {gel.gelName}
                  </h4>

                  <dl className="space-y-4 text-sm">
                    <CompareRow label="Flavour" value={gel.flavour} />
                    <CompareRow label="Price" value={formatPrice(gel.pricePerGel)} />
                    <CompareRow label="Carbs" value={formatNumber(gel.carbsG, "g")} />
                    <CompareRow label="Calories" value={formatNumber(gel.calories)} />
                    <CompareRow label="Sodium" value={formatNumber(gel.sodiumMg, "mg")} />
                    <CompareRow
                      label="Caffeinated"
                      value={gel.caffeinated ? "Yes" : "No"}
                    />
                    <CompareRow
                      label="Hydrogel"
                      value={gel.hydrogel ? "Yes" : "No"}
                    />
                  </dl>
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function CompareRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-neutral-50 pb-3">
      <dt className="text-neutral-400">{label}</dt>
      <dd className="font-medium text-right">{value}</dd>
    </div>
  );
}
