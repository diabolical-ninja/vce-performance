import { Suspense } from "react";
import { PageHeading } from "@/components/page-heading";
import { RankingsView } from "@/components/rankings-view";
import Loading from "@/app/loading";
import { getDataset } from "@/lib/data";
import { yearsOf } from "@/lib/schools";

export default function RankingsPage(): React.ReactElement {
  const dataset = getDataset();
  const years = yearsOf(dataset.rows);
  return (
    <>
      <PageHeading
        title="VCE school rankings"
        description="Find and compare schools using published VCE results."
      />
      <Suspense fallback={<Loading />}>
        <RankingsView years={years} initialRows={dataset.allYears} />
      </Suspense>
    </>
  );
}
