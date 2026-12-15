"use client";

import { useSearchParams } from "next/navigation";
import { MapExplorer } from "@/components/map-explorer";
import { Filters } from "@/components/filters";
import { SearchForm } from "@/components/search-form";
import { CoverageNote } from "@/components/coverage-note";
import { ALL_YEARS, fromSearchParams, readFilters, scalar } from "@/lib/query";
import { useYearRows } from "@/lib/client-data";
import { filterRows } from "@/lib/schools";
import { located, searchBounds } from "@/lib/map";
import type { SchoolRow } from "@/lib/contract";

export function MapView({
  years,
  profileYears,
  initialYear,
  initialRows,
}: {
  years: number[];
  profileYears: number[];
  initialYear: number;
  initialRows: SchoolRow[];
}): React.ReactElement {
  const params = useSearchParams();
  const raw = fromSearchParams(params);
  const state = readFilters(
    { ...raw, year: scalar(raw.year, String(initialYear)) },
    years,
    { allYears: true },
  );
  const rows = useYearRows(state.year, initialYear, initialRows);
  const context = state.year === ALL_YEARS || profileYears.includes(state.year);
  if (!rows) {
    return (
      <p role="status" className="notice">
        Loading school results…
      </p>
    );
  }
  const filtered = filterRows(rows, { ...state, query: "", minimum: 0 });
  const searchArea = searchBounds(located(filtered), state.query);
  return (
    <>
      <Filters state={state} years={years} context={context} mode="map" />
      <SearchForm label="Area or school search" value={state.query} />
      <MapExplorer
        key={`${state.year}-${state.query}-${state.sector}`}
        rows={filtered}
        measure={state.measure}
        query={state.query}
        searchArea={searchArea}
      />
      {state.year !== ALL_YEARS && (
        <p className="notice mb-4">
          {located(filtered).length} of {filtered.length} result rows have
          same-year map locations. Rows without a pin remain in the rankings and
          school directory.
        </p>
      )}
      <CoverageNote year={state.year} context={context} />
    </>
  );
}
