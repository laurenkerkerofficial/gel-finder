import type { GelFilters } from "@/types/gel";

export function filtersToSearchParams(filters: GelFilters): URLSearchParams {
  const params = new URLSearchParams();

  filters.brand.forEach((b) => params.append("brand", b));
  filters.flavour.forEach((f) => params.append("flavour", f));
  filters.country.forEach((c) => params.append("country", c));

  if (filters.caffeinated !== undefined) {
    params.set("caffeinated", String(filters.caffeinated));
  }
  if (filters.hydrogel !== undefined) {
    params.set("hydrogel", String(filters.hydrogel));
  }
  if (filters.minPrice !== undefined) {
    params.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    params.set("maxPrice", String(filters.maxPrice));
  }
  if (filters.search) {
    params.set("search", filters.search);
  }
  if (filters.sort && filters.sort !== "brandAsc") {
    params.set("sort", filters.sort);
  }
  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }

  return params;
}

export function searchParamsToFilters(searchParams: URLSearchParams): GelFilters {
  const getArray = (key: string) => {
    const all = searchParams.getAll(key);
    if (all.length > 0) return all;
    const single = searchParams.get(key);
    return single ? single.split(",").map((s) => s.trim()).filter(Boolean) : [];
  };

  const caffeinatedRaw = searchParams.get("caffeinated");
  const hydrogelRaw = searchParams.get("hydrogel");
  const minPriceRaw = searchParams.get("minPrice");
  const maxPriceRaw = searchParams.get("maxPrice");
  const sortRaw = searchParams.get("sort");
  const pageRaw = searchParams.get("page");

  const sortOptions = ["priceAsc", "priceDesc", "brandAsc", "brandDesc"] as const;

  return {
    brand: getArray("brand"),
    flavour: getArray("flavour"),
    country: getArray("country"),
    caffeinated:
      caffeinatedRaw === "true" ? true : caffeinatedRaw === "false" ? false : undefined,
    hydrogel:
      hydrogelRaw === "true" ? true : hydrogelRaw === "false" ? false : undefined,
    minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
    maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    search: searchParams.get("search") ?? "",
    sort:
      sortRaw && sortOptions.includes(sortRaw as (typeof sortOptions)[number])
        ? (sortRaw as GelFilters["sort"])
        : "brandAsc",
    page: pageRaw ? Math.max(1, Number(pageRaw)) : 1,
  };
}

export function buildGelsApiUrl(filters: GelFilters): string {
  const params = filtersToSearchParams(filters);
  params.set("limit", "24");
  const qs = params.toString();
  return `/api/gels${qs ? `?${qs}` : ""}`;
}
