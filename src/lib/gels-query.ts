import { Prisma } from "@prisma/client";
import type { GelsQuery } from "./validators";

export function buildGelsWhere(query: GelsQuery): Prisma.EnergyGelWhereInput {
  const where: Prisma.EnergyGelWhereInput = {};

  if (query.brand?.length) {
    where.brand = { in: query.brand };
  }

  if (query.flavour?.length) {
    where.flavour = { in: query.flavour };
  }

  if (query.country?.length) {
    where.countryOfOrigin = { in: query.country };
  }

  if (query.caffeinated !== undefined) {
    where.caffeinated = query.caffeinated;
  }

  if (query.hydrogel !== undefined) {
    where.hydrogel = query.hydrogel;
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.pricePerGel = {};
    if (query.minPrice !== undefined) {
      where.pricePerGel.gte = query.minPrice;
    }
    if (query.maxPrice !== undefined) {
      where.pricePerGel.lte = query.maxPrice;
    }
  }

  if (query.search) {
    where.OR = [
      { brand: { contains: query.search, mode: "insensitive" } },
      { gelName: { contains: query.search, mode: "insensitive" } },
      { flavour: { contains: query.search, mode: "insensitive" } },
    ];
  }

  return where;
}

export function buildGelsOrderBy(query: GelsQuery): Prisma.EnergyGelOrderByWithRelationInput[] {
  switch (query.sort) {
    case "priceAsc":
      return [{ pricePerGel: { sort: "asc", nulls: "last" } }];
    case "priceDesc":
      return [{ pricePerGel: { sort: "desc", nulls: "last" } }];
    case "brandDesc":
      return [{ brand: "desc" }, { gelName: "asc" }];
    case "brandAsc":
    default:
      return [{ brand: "asc" }, { gelName: "asc" }];
  }
}
