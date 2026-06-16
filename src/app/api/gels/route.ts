import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildGelsWhere, buildGelsOrderBy } from "@/lib/gels-query";
import { parseGelsSearchParams } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const query = parseGelsSearchParams(request.nextUrl.searchParams);
    const where = buildGelsWhere(query);
    const orderBy = buildGelsOrderBy(query);
    const skip = (query.page - 1) * query.limit;

    const [gels, total] = await Promise.all([
      prisma.energyGel.findMany({
        where,
        orderBy,
        skip,
        take: query.limit,
        select: {
          id: true,
          brand: true,
          gelName: true,
          flavour: true,
          pricePerGel: true,
          countryOfOrigin: true,
          caffeinated: true,
          hydrogel: true,
          carbsG: true,
          calories: true,
          sodiumMg: true,
          productUrl: true,
        },
      }),
      prisma.energyGel.count({ where }),
    ]);

    return NextResponse.json({
      gels,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    });
  } catch (error) {
    console.error("[GET /api/gels]", error);
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }
}
