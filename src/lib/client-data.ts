"use client";

import { useEffect, useState } from "react";
import type { SchoolRow } from "@/lib/contract";
import { ALL_YEARS } from "@/lib/query";

const yearCache = new Map<string, SchoolRow[]>();
const schoolCache = new Map<string, SchoolRow[]>();

export function useYearRows(
  year: number,
  initialYear: number,
  initialRows: SchoolRow[],
): SchoolRow[] | null {
  const key = year === ALL_YEARS ? "all" : String(year);
  const immediate =
    year === initialYear ? initialRows : (yearCache.get(key) ?? null);
  const [, setVersion] = useState(0);

  useEffect((): void => {
    if (immediate) return;
    void fetch(`/data/years/${key}`)
      .then((response): Promise<SchoolRow[]> => response.json())
      .then((rows): void => {
        yearCache.set(key, rows);
        setVersion((version): number => version + 1);
      });
  }, [immediate, key]);

  return immediate;
}

export function useSchoolHistories(ids: string[]): SchoolRow[] | null {
  const missing = ids.filter((id): boolean => !schoolCache.has(id));
  const missingKey = missing.join(",");
  const [, setVersion] = useState(0);

  useEffect((): void => {
    if (!missingKey) return;
    void Promise.all(
      missingKey.split(",").map((id): Promise<void> =>
        fetch(`/data/schools/${id}`)
          .then((response): Promise<SchoolRow[]> => response.json())
          .then((rows): void => {
            schoolCache.set(id, rows);
          }),
      ),
    ).then((): void => setVersion((version): number => version + 1));
  }, [missingKey]);

  if (missing.length) return null;
  return ids.flatMap((id): SchoolRow[] => schoolCache.get(id)!);
}
