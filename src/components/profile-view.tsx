"use client";

import { useSearchParams } from "next/navigation";
import { CarryLink } from "@/components/navigation";
import { PageHeading } from "@/components/page-heading";
import { ProfileSummary } from "@/components/profile-summary";
import { Filters } from "@/components/filters";
import { ComparisonChart } from "@/components/comparison-chart";
import { fromSearchParams, readFilters } from "@/lib/query";
import type { SchoolRow } from "@/lib/contract";

export function ProfileView({
  history,
  years,
}: {
  history: SchoolRow[];
  years: number[];
}): React.ReactElement {
  const params = useSearchParams();
  const state = readFilters(fromSearchParams(params), years);
  const row = history.find((entry): boolean => entry.year === state.year)!;
  return (
    <>
      <CarryLink href="/schools" className="mb-5 inline-block">
        ← Explore schools
      </CarryLink>
      <PageHeading
        title={row.name}
        description={`${row.locality} · ${state.year} results`}
      />
      <Filters
        state={state}
        years={years}
        context={row.profileYear !== null}
        mode="profile"
      />
      <ProfileSummary row={row} />
      <h2 className="mb-4">Annual history</h2>
      <ComparisonChart
        schools={[row]}
        rows={history}
        years={[...years].reverse()}
        measure={state.measure}
      />
      <p className="mt-5 text-xs leading-relaxed text-muted">
        Source: VCAA results · {row.year}. ACARA ID:{" "}
        {row.acaraId || "Unavailable"}. Location year:{" "}
        {row.locationYear ?? "Unavailable"}. Analytical CSV row: {row.sourceRow}
        . This profile groups only the exact source name, locality and ACARA ID;
        campus and name changes may appear separately.{" "}
        <CarryLink href="/about">Data provenance and corrections</CarryLink>.
      </p>
    </>
  );
}
