import { Suspense, type ReactElement } from "react";
import { PageHeading } from "@/components/page-heading";
import { CompareView } from "@/components/compare-view";
import Loading from "@/app/loading";
import { getRows } from "@/lib/data";
import { directory, yearsOf } from "@/lib/schools";

export const metadata = { title: "Compare schools" };

export default function ComparePage(): ReactElement {
  const rows = getRows();
  return (
    <>
      <PageHeading
        title="Compare schools"
        description="See how reported VCE results change from year to year."
      />
      <Suspense fallback={<Loading />}>
        <CompareView schools={directory(rows)} years={yearsOf(rows)} />
      </Suspense>
    </>
  );
}
