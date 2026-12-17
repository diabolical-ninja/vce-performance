import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/page-heading";
import { ProfileSummary } from "@/components/profile-summary";
import { ProfileView } from "@/components/profile-view";
import { getRows } from "@/lib/data";
import { directory, yearsOf } from "@/lib/schools";
import type { SchoolRow } from "@/lib/contract";

export const dynamicParams = false;

export function generateStaticParams(): { id: string }[] {
  return directory(getRows()).map(({ id }): { id: string } => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<{ title: string }> {
  const { id } = await params;
  return {
    title:
      getRows().find((row): boolean => row.id === id)?.name ??
      "School not found",
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.ReactElement> {
  const { id } = await params,
    history = getRows().filter((row): boolean => row.id === id);
  if (!history.length) notFound();
  const years = yearsOf(history);
  const latest = history.find((entry): boolean => entry.year === years[0])!;
  return (
    <Suspense fallback={<ProfileFallback row={latest} />}>
      <ProfileView history={history} years={years} />
    </Suspense>
  );
}

function ProfileFallback({ row }: { row: SchoolRow }): React.ReactElement {
  return (
    <>
      <PageHeading
        title={row.name}
        description={`${row.locality} · ${row.year} results`}
      />
      <ProfileSummary row={row} />
      <h2 className="mb-4">Annual history</h2>
      <p className="mt-5 text-xs leading-relaxed text-muted">
        Source: VCAA results · {row.year}. Analytical CSV row: {row.sourceRow}.
      </p>
    </>
  );
}
