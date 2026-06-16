"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { FiltersResponse, GelFilters } from "@/types/gel";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { formatPrice, cn } from "@/lib/utils";

export type DraftFilters = Pick<
  GelFilters,
  | "brand"
  | "flavour"
  | "country"
  | "caffeinated"
  | "hydrogel"
  | "minPrice"
  | "maxPrice"
>;

interface FilterPanelProps {
  appliedFilters: GelFilters;
  options: FiltersResponse;
  onApply: (draft: DraftFilters) => void;
  onClose?: () => void;
  isOpen?: boolean;
  /** When true, changes are held as a draft until "Show Results" is clicked. Defaults to drawer mode (when onClose is set). */
  deferApply?: boolean;
}

function pickDraft(filters: GelFilters): DraftFilters {
  return {
    brand: filters.brand,
    flavour: filters.flavour,
    country: filters.country,
    caffeinated: filters.caffeinated,
    hydrogel: filters.hydrogel,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  };
}

export function FilterPanel({
  appliedFilters,
  options,
  onApply,
  onClose,
  isOpen = true,
  deferApply: deferApplyProp,
}: FilterPanelProps) {
  const deferApply = deferApplyProp ?? Boolean(onClose);
  const [draft, setDraft] = useState<DraftFilters>(() =>
    pickDraft(appliedFilters),
  );
  const [brandSearch, setBrandSearch] = useState("");
  const [flavourSearch, setFlavourSearch] = useState("");
  const wasOpen = useRef(isOpen);

  useEffect(() => {
    if (!deferApply) {
      setDraft(pickDraft(appliedFilters));
      return;
    }

    if (isOpen && !wasOpen.current) {
      setDraft(pickDraft(appliedFilters));
      setBrandSearch("");
      setFlavourSearch("");
    }
    wasOpen.current = isOpen;
  }, [isOpen, appliedFilters, deferApply]);

  const priceRange = useMemo(
    () => [
      draft.minPrice ?? options.priceMin,
      draft.maxPrice ?? options.priceMax,
    ],
    [draft.minPrice, draft.maxPrice, options.priceMin, options.priceMax],
  );

  const filteredBrands = options.brands.filter((b) =>
    b.toLowerCase().includes(brandSearch.toLowerCase()),
  );
  const filteredFlavours = options.flavours.filter((f) =>
    f.toLowerCase().includes(flavourSearch.toLowerCase()),
  );

  const update = (patch: Partial<DraftFilters>, commit = true) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    if (!deferApply && commit) {
      onApply(next);
    }
  };

  const toggleArray = (key: "brand" | "flavour" | "country", value: string) => {
    const current = draft[key];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    update({ [key]: next });
  };

  const clearDraft = () => {
    const cleared: DraftFilters = {
      brand: [],
      flavour: [],
      country: [],
      caffeinated: undefined,
      hydrogel: undefined,
      minPrice: undefined,
      maxPrice: undefined,
    };
    setDraft(cleared);
    if (!deferApply) {
      onApply(cleared);
    }
  };

  const hasDraftFilters =
    draft.brand.length > 0 ||
    draft.flavour.length > 0 ||
    draft.country.length > 0 ||
    draft.caffeinated !== undefined ||
    draft.hydrogel !== undefined ||
    draft.minPrice !== undefined ||
    draft.maxPrice !== undefined;

  const handlePriceChange = ([min, max]: number[]) => {
    update(
      {
        minPrice: min === options.priceMin ? undefined : min,
        maxPrice: max === options.priceMax ? undefined : max,
      },
      false,
    );
  };

  const handlePriceCommit = ([min, max]: number[]) => {
    update({
      minPrice: min === options.priceMin ? undefined : min,
      maxPrice: max === options.priceMax ? undefined : max,
    });
  };

  const handleShowResults = () => {
    onApply(draft);
    onClose?.();
  };

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex items-center gap-4 border-b border-neutral-100 px-6 py-5",
          onClose && "pr-14",
        )}
      >
        <h2 className="text-sm font-medium uppercase tracking-[0.16em]">Filters</h2>
        {hasDraftFilters && (
          <button
            type="button"
            onClick={clearDraft}
            className="text-xs text-neutral-500 underline-offset-2 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="flex-1 space-y-10 overflow-y-auto px-6 py-8">
        <FilterSection title="Brand">
          <div className="relative mb-3">
            <Search className="absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <Input
              placeholder="Search brands"
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              className="h-8 pl-5 text-sm"
            />
          </div>
          <CheckboxList
            items={filteredBrands}
            selected={draft.brand}
            onToggle={(v) => toggleArray("brand", v)}
          />
        </FilterSection>

        <FilterSection title="Flavour">
          <div className="relative mb-3">
            <Search className="absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <Input
              placeholder="Search flavours"
              value={flavourSearch}
              onChange={(e) => setFlavourSearch(e.target.value)}
              className="h-8 pl-5 text-sm"
            />
          </div>
          <CheckboxList
            items={filteredFlavours.slice(0, 30)}
            selected={draft.flavour}
            onToggle={(v) => toggleArray("flavour", v)}
          />
          {filteredFlavours.length > 30 && (
            <p className="mt-2 text-xs text-neutral-400">
              Refine search to see more flavours
            </p>
          )}
        </FilterSection>

        <FilterSection title="Price Per Gel">
          <div className="mb-4 flex justify-between text-xs text-neutral-500">
            <span>{formatPrice(priceRange[0])}</span>
            <span>{formatPrice(priceRange[1])}</span>
          </div>
          <Slider
            min={options.priceMin}
            max={options.priceMax}
            step={0.25}
            value={priceRange}
            onValueChange={handlePriceChange}
            onValueCommit={deferApply ? undefined : handlePriceCommit}
          />
        </FilterSection>

        <FilterSection title="Country of Origin">
          <CheckboxList
            items={options.countries}
            selected={draft.country}
            onToggle={(v) => toggleArray("country", v)}
          />
        </FilterSection>

        <FilterSection title="Caffeinated">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600">Caffeinated only</span>
            <Switch
              checked={draft.caffeinated === true}
              onCheckedChange={(checked) =>
                update({ caffeinated: checked ? true : undefined })
              }
            />
          </div>
        </FilterSection>

        <FilterSection title="Hydrogel">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600">Hydrogel only</span>
            <Switch
              checked={draft.hydrogel === true}
              onCheckedChange={(checked) =>
                update({ hydrogel: checked ? true : undefined })
              }
            />
          </div>
        </FilterSection>
      </div>

      {deferApply && (
        <div className="border-t border-neutral-100 p-6">
          <Button className="w-full" onClick={handleShowResults}>
            Show Results
          </Button>
        </div>
      )}
    </div>
  );
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <Label className="mb-4 block">{title}</Label>
      {children}
    </section>
  );
}

function CheckboxList({
  items,
  selected,
  onToggle,
}: {
  items: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="max-h-48 space-y-3 overflow-y-auto pr-1">
      {items.map((item) => (
        <label
          key={item}
          className="flex cursor-pointer items-center gap-3 text-sm text-neutral-700 transition-colors hover:text-black"
        >
          <Checkbox
            checked={selected.includes(item)}
            onCheckedChange={() => onToggle(item)}
          />
          <span>{item}</span>
        </label>
      ))}
    </div>
  );
}
