import { resolve } from "path";
import { importGelsFromCsv } from "../scripts/import-csv";

async function main() {
  const csvPath = resolve(__dirname, "../../energy_gels.csv");
  console.log(`Seeding database from ${csvPath}...`);
  const result = await importGelsFromCsv(csvPath);
  console.log(`Seeded ${result.gels} gels and ${result.brands} brands.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
