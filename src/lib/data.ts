import { readFileSync, statSync } from "node:fs";
import { datasetSchema, type SchoolRow } from "@/lib/contract";

// Annual dataset: 7d browser cache, 1y CDN cache (purged on Vercel deploy), 1d SWR.
export const DATA_CACHE_CONTROL =
  "public, max-age=604800, s-maxage=31536000, stale-while-revalidate=86400";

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
