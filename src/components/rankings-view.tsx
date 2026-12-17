"use client";

import { useSearchParams } from "next/navigation";
import { CarryLink } from "@/components/navigation";
import { Filters } from "@/components/filters";
import { CoverageNote } from "@/components/coverage-note";
import { RankingsTable } from "@/components/rankings-table";
import {
  ALL_YEARS,
  DEFAULT_ENROLMENTS,
  fromSearchParams,
  readFilters,
  yearLabel,
} from "@/lib/query";
import { useYearRows } from "@/lib/client-data";
import { filterRows, ranked } from "@/lib/schools";
import { measures } from "@/lib/measures";
import type { SchoolRow } from "@/lib/contract";

export function RankingsView({
  years,
  initialRows,
}: {
  years: number[];
  initialRows: SchoolRow[];
}): React.ReactElement {
  const params = useSearchParams();
  const state = readFilters(
    { year: "all", ...fromSearchParams(params) },
    years,
    { allYears: true, minimum: DEFAULT_ENROLMENTS },
  );
  const rows = useYearRows(state.year, ALL_YEARS, initialRows);
  if (!rows) {
    return (
      <p role="status" className="notice">
        Loading school results…
      </p>
    );
  }
  // Directory searches never restrict the independent ranking universe.
  const annual = filterRows(rows, { ...state, query: "" });
  const context = rows.some((row): boolean => row.profileYear !== null);
  const entries = ranked(annual, state),
    available = annual.filter(
      (row): boolean => row[state.measure] !== null,
    ).length;
  return (
    <>
      <Filters state={state} years={years} context={context} />
      <CoverageNote year={state.year} context={context} />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2>Top {state.top} school source records</h2>
        <p className="text-xs text-muted">
          {available} source records ranked · {yearLabel(state.year)} ·{" "}
          {measures[state.measure].label}
          {state.year === ALL_YEARS && " · Available-year means"}
        </p>
      </div>
      {entries.length ? (
        <RankingsTable
          entries={entries}
          measure={state.measure}
          year={state.year}
          latestYear={Math.max(...years)}
        />
      ) : (
        <div className="notice">
          <h2>No available results</h2>
          <p className="mt-2">
            {measures[state.measure].label} is unavailable for these filters.
            Choose another measure or year, or clear the filters.
          </p>
          <CarryLink
            className="mt-3 inline-block"
            href="/"
            updates={{ year: "2026", sector: "", minimum: "" }}
          >
            View 2026 results
          </CarryLink>
        </div>
      )}
      <p className="my-4 text-xs leading-relaxed text-muted">
        Showing {entries.length} records, including ties at the Top {state.top}{" "}
        cutoff. {annual.length - available} records unavailable for this
        measure. Counts represent source school/locality records, not
        independently reconciled campuses.
      </p>
      <details className="panel px-5">
        <summary>How to read these rankings</summary>
        <p className="mb-3 leading-relaxed">
          Equal reported values share a competition rank (1, 2, 3, 3, 5); ties
          are ordered alphabetically. These are rankings of one measure, not an
          overall rating of school quality.
        </p>
        <p className="mb-4 leading-relaxed">
          {measures[state.measure].definition} Unavailable values are never
          treated as zero.{" "}
          <CarryLink href="/about">
            Read definitions and coverage notes.
          </CarryLink>
        </p>
      </details>
    </>
  );
}
