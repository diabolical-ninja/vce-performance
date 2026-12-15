"use client";

import { useSearchParams } from "next/navigation";
import { CompareContent } from "@/components/compare-content";
import { useSchoolHistories } from "@/lib/client-data";
import { fromSearchParams, readFilters } from "@/lib/query";
import type { Selection } from "@/types/data";

export function CompareView({
  schools,
  years,
}: {
  schools: Selection[];
  years: number[];
}): React.ReactElement {
  const params = useSearchParams();
  const state = readFilters(fromSearchParams(params), years);
  const validIds = state.selected.filter((id): boolean =>
    schools.some((school): boolean => school.id === id),
  );
  const history = useSchoolHistories(validIds);
  return (
    <CompareContent
      rows={history ?? []}
      schools={schools}
      years={years}
      state={state}
      loading={validIds.length > 0 && history === null}
    />
  );
}
