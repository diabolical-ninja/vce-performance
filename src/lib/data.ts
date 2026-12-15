import { readFileSync, statSync } from "node:fs";
import { datasetSchema, type SchoolRow } from "@/lib/contract";

let cached: { version: string; data: ReturnType<typeof datasetSchema.parse> };

// Reuse validated data across requests, refreshing when the export changes.
export function getDataset(): ReturnType<typeof datasetSchema.parse> {
  const { mtimeMs, ctimeMs, size } = statSync("data/website.json");
  const version = `${mtimeMs}:${ctimeMs}:${size}`;
  if (cached?.version !== version) {
    const data = datasetSchema.parse(
      JSON.parse(readFileSync("data/website.json", "utf8")),
    );
    cached = { version, data };
  }
  return cached.data;
}
export function getRows(): SchoolRow[] {
  return getDataset().rows;
}
export function yearRows(year: string): SchoolRow[] {
  const dataset = getDataset();
  if (year === "all") return dataset.allYears;
  const numeric = Number(year);
  return dataset.rows.filter((row): boolean => row.year === numeric);
}
