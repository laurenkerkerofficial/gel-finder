import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [totalGels, totalBrands, priceAgg, caffeinatedCount, hydrogelCount] =
      await Promise.all([
        prisma.energyGel.count(),
        prisma.brand.count(),
        prisma.energyGel.aggregate({
          _avg: { pricePerGel: true },
          where: { pricePerGel: { not: null } },
        }),
        prisma.energyGel.count({ where: { caffeinated: true } }),
        prisma.energyGel.count({ where: { hydrogel: true } }),
      ]);

    const averagePrice = priceAgg._avg.pricePerGel ?? 0;
    const caffeinatedPercentage =
      totalGels > 0 ? (caffeinatedCount / totalGels) * 100 : 0;
    const hydrogelPercentage =
      totalGels > 0 ? (hydrogelCount / totalGels) * 100 : 0;

    return NextResponse.json({
      totalGels,
      totalBrands,
      averagePrice: Math.round(averagePrice * 100) / 100,
      caffeinatedPercentage: Math.round(caffeinatedPercentage * 10) / 10,
      hydrogelPercentage: Math.round(hydrogelPercentage * 10) / 10,
    });
  } catch (error) {
    console.error("[GET /api/stats]", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
