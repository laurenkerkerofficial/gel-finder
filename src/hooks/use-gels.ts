"use client";

import { useQuery } from "@tanstack/react-query";
import type { FiltersResponse, GelsResponse, StatsResponse } from "@/types/gel";
import type { GelFilters } from "@/types/gel";
import { buildGelsApiUrl } from "@/lib/filters-url";

export function useGels(filters: GelFilters) {
  return useQuery<GelsResponse>({
    queryKey: ["gels", filters],
    queryFn: async () => {
      const res = await fetch(buildGelsApiUrl(filters));
      if (!res.ok) throw new Error("Failed to fetch gels");
      return res.json();
    },
    placeholderData: (prev) => prev,
  });
}

export function useStats() {
  return useQuery<StatsResponse>({
    queryKey: ["stats"],
    queryFn: async () => {
      const res = await fetch("/api/stats");
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
    staleTime: 60_000,
  });
}

export function useFilterOptions() {
  return useQuery<FiltersResponse>({
    queryKey: ["filters"],
    queryFn: async () => {
      const res = await fetch("/api/filters");
      if (!res.ok) throw new Error("Failed to fetch filter options");
      return res.json();
    },
    staleTime: 300_000,
  });
}
