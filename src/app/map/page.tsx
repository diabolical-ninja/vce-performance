import { PageHeading } from "@/components/page-heading";
import { MapExplorer } from "@/components/map-explorer";
import { Filters } from "@/components/filters";
import { SearchForm } from "@/components/search-form";
import { CoverageNote } from "@/components/coverage-note";
import { getDataset } from "@/lib/data";
import { filterRows, yearsOf } from "@/lib/schools";
import { ALL_YEARS, readFilters, scalar } from "@/lib/query";
import { located, searchBounds } from "@/lib/map";
import type { Params } from "@/types/data";

export const metadata = { title: "School results map" };
export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}): Promise<React.ReactElement> {
  const dataset = getDataset(),
    rows = dataset.rows,
    params = await searchParams,
    profileYears = yearsOf(
      rows.filter((row): boolean => row.profileYear !== null),
    );
  const state = readFilters(
    { ...params, year: scalar(params.year, "2024") },
    yearsOf(rows),
    { allYears: true },
  );
  const filtered = filterRows(
      state.year === ALL_YEARS ? dataset.allYears : rows,
      { ...state, query: "", minimum: 0 },
    ),
    context = state.year === ALL_YEARS || profileYears.includes(state.year);
  const searchArea = searchBounds(located(filtered), state.query);
  return (
    <>
      <PageHeading
        title="School results across Victoria"
        description="Search a suburb to zoom in. The school list follows the visible map area."
      />
      <Filters
        state={state}
        years={yearsOf(rows)}
        context={context}
        mode="map"
      />
      <CoverageNote year={state.year} context={context} />
      <SearchForm label="Area or school search" value={state.query} />
      {state.year !== ALL_YEARS && (
        <p className="notice mb-4">
          {located(filtered).length} of {filtered.length} result rows have
          same-year map locations. Rows without a pin remain in the rankings and
          school directory.
        </p>
      )}
      <MapExplorer
        key={`${state.year}-${state.query}-${state.sector}`}
        rows={filtered}
        measure={state.measure}
        query={state.query}
        searchArea={searchArea}
      />
    </>
  );
}
