import { parse } from "csv-parse/sync";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface CsvGelRow {
  brand: string;
  gel_name: string;
  flavour: string;
  product_url?: string;
  price_per_gel?: string;
  country_of_origin?: string;
  caffeinated?: string;
  is_hydrogel?: string;
  carbs_g?: string;
  carbsG?: string;
  calories?: string;
  sodium_mg?: string;
  sodiumMg?: string;
}

export interface CleanedGel {
  brand: string;
  gelName: string;
  flavour: string;
  productUrl: string | null;
  pricePerGel: number | null;
  countryOfOrigin: string | null;
  caffeinated: boolean;
  hydrogel: boolean;
  carbsG: number | null;
  calories: number | null;
  sodiumMg: number | null;
}

function parseBoolean(value: string | undefined, field: "caffeinated" | "hydrogel"): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  if (field === "caffeinated") {
    if (normalized === "yes" || normalized === "true") return true;
    if (normalized === "no" || normalized === "false" || normalized === "unknown") return false;
    return false;
  }
  return normalized === "yes" || normalized === "true";
}

function parseNumber(value: string | undefined): number | null {
  if (!value || value.trim() === "") return null;
  const num = parseFloat(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(num) ? num : null;
}

function parseIntValue(value: string | undefined): number | null {
  if (!value || value.trim() === "") return null;
  const num = parseInt(value, 10);
  return Number.isFinite(num) ? num : null;
}

function cleanString(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function readAndCleanCsv(csvPath: string): CleanedGel[] {
  if (!existsSync(csvPath)) {
    throw new Error(`CSV file not found: ${csvPath}`);
  }

  const content = readFileSync(csvPath, "utf-8");
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true,
  }) as CsvGelRow[];

  const seen = new Set<string>();
  const cleaned: CleanedGel[] = [];

  for (const row of records) {
    const brand = row.brand?.trim();
    const gelName = row.gel_name?.trim();
    const flavour = row.flavour?.trim();

    if (!brand || !gelName || !flavour) continue;

    const dedupeKey = `${brand.toLowerCase()}|${gelName.toLowerCase()}|${flavour.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    cleaned.push({
      brand,
      gelName,
      flavour,
      productUrl: cleanString(row.product_url),
      pricePerGel: parseNumber(row.price_per_gel),
      countryOfOrigin: cleanString(row.country_of_origin),
      caffeinated: parseBoolean(row.caffeinated, "caffeinated"),
      hydrogel: parseBoolean(row.is_hydrogel, "hydrogel"),
      carbsG: parseIntValue(row.carbs_g ?? row.carbsG),
      calories: parseIntValue(row.calories),
      sodiumMg: parseIntValue(row.sodium_mg ?? row.sodiumMg),
    });
  }

  return cleaned;
}

export async function importGelsFromCsv(csvPath: string): Promise<{ gels: number; brands: number }> {
  const gels = readAndCleanCsv(csvPath);

  const brandMap = new Map<string, { name: string; country: string | null; website: string | null }>();

  for (const gel of gels) {
    if (!brandMap.has(gel.brand)) {
      brandMap.set(gel.brand, {
        name: gel.brand,
        country: gel.countryOfOrigin,
        website: gel.productUrl ? new URL(gel.productUrl).origin : null,
      });
    } else {
      const existing = brandMap.get(gel.brand)!;
      if (!existing.country && gel.countryOfOrigin) {
        existing.country = gel.countryOfOrigin;
      }
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.energyGel.deleteMany();
    await tx.brand.deleteMany();

    for (const brand of brandMap.values()) {
      await tx.brand.create({
        data: {
          name: brand.name,
          country: brand.country,
          website: brand.website,
        },
      });
    }

    await tx.energyGel.createMany({
      data: gels.map((gel) => ({
        brand: gel.brand,
        gelName: gel.gelName,
        flavour: gel.flavour,
        pricePerGel: gel.pricePerGel,
        countryOfOrigin: gel.countryOfOrigin,
        caffeinated: gel.caffeinated,
        hydrogel: gel.hydrogel,
        carbsG: gel.carbsG,
        calories: gel.calories,
        sodiumMg: gel.sodiumMg,
        productUrl: gel.productUrl,
      })),
    });
  });

  return { gels: gels.length, brands: brandMap.size };
}

async function main() {
  const csvPath =
    process.argv[2] ?? resolve(__dirname, "../../energy_gels.csv");

  console.log(`Importing from: ${csvPath}`);
  const result = await importGelsFromCsv(csvPath);
  console.log(`Imported ${result.gels} gels across ${result.brands} brands.`);
}

if (require.main === module) {
  main()
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
