import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [brands, flavours, countries, priceRange] = await Promise.all([
      prisma.energyGel.findMany({
        distinct: ["brand"],
        select: { brand: true },
        orderBy: { brand: "asc" },
      }),
      prisma.energyGel.findMany({
        distinct: ["flavour"],
        select: { flavour: true },
        orderBy: { flavour: "asc" },
      }),
      prisma.energyGel.findMany({
        where: { countryOfOrigin: { not: null } },
        distinct: ["countryOfOrigin"],
        select: { countryOfOrigin: true },
        orderBy: { countryOfOrigin: "asc" },
      }),
      prisma.energyGel.aggregate({
        _min: { pricePerGel: true },
        _max: { pricePerGel: true },
        where: { pricePerGel: { not: null } },
      }),
    ]);

    return NextResponse.json({
      brands: brands.map((b) => b.brand),
      flavours: flavours.map((f) => f.flavour),
      countries: countries
        .map((c) => c.countryOfOrigin)
        .filter((c): c is string => c !== null),
      priceMin: priceRange._min.pricePerGel ?? 0,
      priceMax: priceRange._max.pricePerGel ?? 50,
    });
  } catch (error) {
    console.error("[GET /api/filters]", error);
    return NextResponse.json({ error: "Failed to fetch filters" }, { status: 500 });
  }
}
