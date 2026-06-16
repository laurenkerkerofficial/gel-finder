/**
 * Future scraper sync entry point.
 *
 * Intended flow:
 * 1. Scraper job writes/updates a CSV or structured JSON payload
 * 2. This script upserts records into PostgreSQL via Prisma
 * 3. Frontend continues reading from /api/gels — no changes required
 *
 * Usage (once scraper pipeline is wired):
 *   npx tsx scripts/sync-products.ts [--input path/to/export.csv]
 */

import { resolve } from "path";
import { PrismaClient } from "@prisma/client";
import { importGelsFromCsv } from "./import-csv";

const prisma = new PrismaClient();

async function main() {
  const inputPath =
    process.argv.find((arg) => !arg.startsWith("-") && arg.endsWith(".csv")) ??
    resolve(__dirname, "../../energy_gels.csv");

  console.log("[sync-products] Starting product sync...");
  console.log(`[sync-products] Input: ${inputPath}`);

  const result = await importGelsFromCsv(inputPath);

  console.log(
    `[sync-products] Sync complete — ${result.gels} gels, ${result.brands} brands.`,
  );
  console.log("[sync-products] Timestamp:", new Date().toISOString());
}

main()
  .catch((err) => {
    console.error("[sync-products] Failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
