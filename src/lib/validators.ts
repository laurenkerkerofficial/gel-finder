import { z } from "zod";

const sortOptions = [
  "priceAsc",
  "priceDesc",
  "brandAsc",
  "brandDesc",
] as const;

export const gelsQuerySchema = z.object({
  brand: z.array(z.string()).optional(),
  flavour: z.array(z.string()).optional(),
  country: z.array(z.string()).optional(),
  caffeinated: z.boolean().optional(),
  hydrogel: z.boolean().optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().min(0).optional(),
  search: z.string().optional(),
  sort: z.enum(sortOptions).optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(24),
});

export type GelsQuery = z.infer<typeof gelsQuerySchema>;
export type SortOption = (typeof sortOptions)[number];

export function parseArrayParam(value: string | string[] | null | undefined): string[] | undefined {
  if (!value) return undefined;
  const items = Array.isArray(value) ? value : value.split(",");
  const cleaned = items.map((v) => v.trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned : undefined;
}

export function parseGelsSearchParams(searchParams: URLSearchParams): GelsQuery {
  const brand = parseArrayParam(searchParams.getAll("brand").length ? searchParams.getAll("brand") : searchParams.get("brand"));
  const flavour = parseArrayParam(
    searchParams.getAll("flavour").length ? searchParams.getAll("flavour") : searchParams.get("flavour"),
  );
  const country = parseArrayParam(
    searchParams.getAll("country").length ? searchParams.getAll("country") : searchParams.get("country"),
  );

  const caffeinatedRaw = searchParams.get("caffeinated");
  const hydrogelRaw = searchParams.get("hydrogel");
  const minPriceRaw = searchParams.get("minPrice");
  const maxPriceRaw = searchParams.get("maxPrice");
  const pageRaw = searchParams.get("page");
  const limitRaw = searchParams.get("limit");
  const search = searchParams.get("search") ?? undefined;
  const sort = searchParams.get("sort") ?? undefined;

  return gelsQuerySchema.parse({
    brand,
    flavour,
    country,
    caffeinated: caffeinatedRaw === "true" ? true : caffeinatedRaw === "false" ? false : undefined,
    hydrogel: hydrogelRaw === "true" ? true : hydrogelRaw === "false" ? false : undefined,
    minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
    maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    search: search || undefined,
    sort: sort && sortOptions.includes(sort as SortOption) ? sort : undefined,
    page: pageRaw ? Number(pageRaw) : 1,
    limit: limitRaw ? Number(limitRaw) : 24,
  });
}
