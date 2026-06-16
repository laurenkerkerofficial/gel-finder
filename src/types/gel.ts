export interface EnergyGel {
  id: string;
  brand: string;
  gelName: string;
  flavour: string;
  pricePerGel: number | null;
  countryOfOrigin: string | null;
  caffeinated: boolean;
  hydrogel: boolean;
  carbsG: number | null;
  calories: number | null;
  sodiumMg: number | null;
  productUrl: string | null;
}

export interface GelsResponse {
  gels: EnergyGel[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StatsResponse {
  totalGels: number;
  totalBrands: number;
  averagePrice: number;
  caffeinatedPercentage: number;
  hydrogelPercentage: number;
}

export interface FiltersResponse {
  brands: string[];
  flavours: string[];
  countries: string[];
  priceMin: number;
  priceMax: number;
}

export type SortOption = "priceAsc" | "priceDesc" | "brandAsc" | "brandDesc";

export interface GelFilters {
  brand: string[];
  flavour: string[];
  country: string[];
  caffeinated?: boolean;
  hydrogel?: boolean;
  minPrice?: number;
  maxPrice?: number;
  search: string;
  sort: SortOption;
  page: number;
}
