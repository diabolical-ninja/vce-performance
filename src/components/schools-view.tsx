"use client";

import { useSearchParams } from "next/navigation";
import { CarryLink } from "@/components/navigation";
import { Filters } from "@/components/filters";
import { SearchForm } from "@/components/search-form";
import { CoverageNote } from "@/components/coverage-note";
import { DirectoryTable } from "@/components/directory-table";
import { fromSearchParams, readFilters } from "@/lib/query";
import { useYearRows } from "@/lib/client-data";
import { filterRows, sortDirectory } from "@/lib/schools";
import type { SchoolRow } from "@/lib/contract";

export function SchoolsView({
  years,
  initialYear,
  initialRows,
}: {
  years: number[];
  initialYear: number;
  initialRows: SchoolRow[];
}): React.ReactElement {
  const params = useSearchParams();
  const state = readFilters(fromSearchParams(params), years);
  const rows = useYearRows(state.year, initialYear, initialRows);
  if (!rows) {
    return (
      <p role="status" className="notice">
        Loading school results…
      </p>
    );
  }
  const filtered = sortDirectory(
    filterRows(rows, { ...state, minimum: 0 }),
    state.sort,
  );
  const context = rows.some((row): boolean => row.profileYear !== null);
  return (
    <>
      <Filters mode="schools" state={state} years={years} context={context} />
      <CoverageNote year={state.year} context={context} />
      <SearchForm value={state.query} />
      <p className="my-4 text-xs text-muted">
        {filtered.length} school/locality records · Median study score is out of
        50 · Sorted by {state.sort === "name" ? "school name A–Z" : state.sort}
      </p>
      {filtered.length ? (
        <DirectoryTable rows={filtered} year={state.year} />
      ) : (
        <div className="notice">
          No schools match these filters. Try another name, suburb or year.{" "}
          <CarryLink
            href="/schools"
            updates={{ q: "", sector: "", minimum: "" }}
          >
            Clear filters
          </CarryLink>
        </div>
      )}
    </>
  );
}
