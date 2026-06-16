"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryStates } from "nuqs";
import { SlidersHorizontal, Search } from "lucide-react";
import type { EnergyGel, GelFilters } from "@/types/gel";
import { useGels, useFilterOptions } from "@/hooks/use-gels";
import { gelSearchParams } from "@/lib/search-params";
import { GelCard, GelListHeader } from "@/components/gel-card";
import { FilterPanel, type DraftFilters } from "@/components/filter-panel";
import { CompareDrawer } from "@/components/compare-drawer";
import { AdSidebar } from "@/components/ads/ad-sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const SORT_OPTIONS = [
  { value: "brandAsc", label: "Brand A–Z" },
  { value: "brandDesc", label: "Brand Z–A" },
  { value: "priceAsc", label: "Lowest Price" },
  { value: "priceDesc", label: "Highest Price" },
] as const;

const MAX_COMPARE = 3;

export function GelsPage() {
  const { data: filterOptions, isLoading: filtersLoading } = useFilterOptions();

  const [params, setParams] = useQueryStates(gelSearchParams, {
    history: "push",
    shallow: false,
  });

  const filters: GelFilters = useMemo(
    () => ({
      brand: params.brand,
      flavour: params.flavour,
      country: params.country,
      caffeinated: params.caffeinated ?? undefined,
      hydrogel: params.hydrogel ?? undefined,
      minPrice: params.minPrice ?? undefined,
      maxPrice: params.maxPrice ?? undefined,
      search: params.search,
      sort: params.sort,
      page: params.page,
    }),
    [params],
  );

  const { data, isLoading, isFetching } = useGels(filters);

  const [searchInput, setSearchInput] = useState(filters.search);
  const [compareGels, setCompareGels] = useState<EnergyGel[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  const updateFilters = (next: GelFilters) => {
    setParams({
      brand: next.brand,
      flavour: next.flavour,
      country: next.country,
      caffeinated: next.caffeinated ?? null,
      hydrogel: next.hydrogel ?? null,
      minPrice: next.minPrice ?? null,
      maxPrice: next.maxPrice ?? null,
      search: next.search,
      sort: next.sort,
      page: next.page,
    });
  };

  const applyFilterDraft = (draft: DraftFilters) => {
    updateFilters({ ...filters, ...draft, page: 1 });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        updateFilters({ ...filters, search: searchInput, page: 1 });
      }
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const toggleCompare = (gel: EnergyGel) => {
    setCompareGels((prev) => {
      const exists = prev.find((g) => g.id === gel.id);
      if (exists) return prev.filter((g) => g.id !== gel.id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, gel];
    });
  };

  const compareIds = new Set(compareGels.map((g) => g.id));

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-neutral-100">
        <div className="mx-auto w-full max-w-7xl px-6 py-20 md:px-12 md:py-28 lg:px-16 xl:max-w-[1440px]">
          <h1 className="mb-4 text-4xl font-light tracking-[0.35em] text-black md:text-6xl">
            GEL FINDER
          </h1>
          <p className="max-w-md text-base text-neutral-500 md:text-lg">
            Discover the right fuel for your next effort.
          </p>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-6 py-10 md:px-12 lg:px-16 xl:max-w-[1440px]">
        <div className="lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[280px_minmax(0,1fr)_160px]">
          <aside className="hidden min-w-0 lg:block">
            <div className="sticky top-8">
              {!filtersLoading && filterOptions && (
                <FilterPanel
                  appliedFilters={filters}
                  options={filterOptions}
                  onApply={applyFilterDraft}
                  deferApply={false}
                  isOpen
                />
              )}
            </div>
          </aside>

          <main className="min-w-0">
            <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="relative flex-1 max-w-xl">
                <Search className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <Input
                  placeholder="Search brand, gel, or flavour..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-7"
                />
              </div>

              <div className="flex items-center gap-3">
                <Sheet open={filterDrawerOpen} onOpenChange={setFilterDrawerOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="lg:hidden">
                      <SlidersHorizontal className="h-4 w-4" />
                      Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="p-0">
                    <SheetTitle className="sr-only">Filters</SheetTitle>
                    {!filtersLoading && filterOptions && (
                      <FilterPanel
                        appliedFilters={filters}
                        options={filterOptions}
                        onApply={applyFilterDraft}
                        onClose={() => setFilterDrawerOpen(false)}
                        deferApply
                        isOpen={filterDrawerOpen}
                      />
                    )}
                  </SheetContent>
                </Sheet>

                <select
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilters({
                      ...filters,
                      sort: e.target.value as GelFilters["sort"],
                      page: 1,
                    })
                  }
                  className="h-10 border border-neutral-200 bg-white px-4 text-sm transition-colors hover:border-neutral-400 focus:border-black focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-neutral-500">
                {isLoading ? (
                  "Loading..."
                ) : (
                  <>
                    Showing{" "}
                    <span className="font-medium text-black">{data?.gels.length ?? 0}</span>{" "}
                    of{" "}
                    <span className="font-medium text-black">
                      {data?.total ?? 0}
                    </span>{" "}
                    gels
                    {isFetching && !isLoading && (
                      <span className="ml-2 text-neutral-400">Updating...</span>
                    )}
                  </>
                )}
              </p>

              {compareGels.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCompareOpen(true)}
                >
                  Compare ({compareGels.length}/{MAX_COMPARE})
                </Button>
              )}
            </div>

            {isLoading ? (
              <div className="divide-y divide-neutral-100">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-14 animate-pulse bg-neutral-50"
                  />
                ))}
              </div>
            ) : data?.gels.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 text-center">
                <h2 className="mb-3 text-2xl font-light tracking-tight">
                  No gels found
                </h2>
                <p className="text-neutral-500">Try adjusting your filters.</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto border-t border-neutral-100">
                  <div className="min-w-[720px]">
                    <GelListHeader />
                    {data?.gels.map((gel) => (
                      <GelCard
                        key={gel.id}
                        gel={gel}
                        selected={compareIds.has(gel.id)}
                        compareFull={compareGels.length >= MAX_COMPARE}
                        onToggleCompare={toggleCompare}
                      />
                    ))}
                  </div>
                </div>

                {(data?.totalPages ?? 0) > 1 && (
                  <div className="mt-16 flex items-center justify-center gap-4">
                    <Button
                      variant="outline"
                      disabled={filters.page <= 1}
                      onClick={() =>
                        updateFilters({ ...filters, page: filters.page - 1 })
                      }
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-neutral-500">
                      Page {filters.page} of {data?.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      disabled={filters.page >= (data?.totalPages ?? 1)}
                      onClick={() =>
                        updateFilters({ ...filters, page: filters.page + 1 })
                      }
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </main>

          <AdSidebar />
        </div>
      </div>

      <CompareDrawer
        open={compareOpen}
        onOpenChange={setCompareOpen}
        gels={compareGels}
        onRemove={(id) =>
          setCompareGels((prev) => prev.filter((g) => g.id !== id))
        }
        onClear={() => setCompareGels([])}
      />
    </div>
  );
}
