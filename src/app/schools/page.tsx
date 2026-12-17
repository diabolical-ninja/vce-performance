import { Suspense } from "react";
import { PageHeading } from "@/components/page-heading";
import { SchoolsView } from "@/components/schools-view";
import { SelectionBar } from "@/components/selection-bar";
import Loading from "@/app/loading";
import { getRows, yearRows } from "@/lib/data";
import { yearsOf } from "@/lib/schools";

export const metadata = { title: "Schools" };

export default function SchoolsPage(): React.ReactElement {
  const years = yearsOf(getRows());
  const initialYear = years[0];
  return (
    <>
      <PageHeading
        title="Explore VCE results"
        description="Find a school, read its results and compare changes over time."
      />
      <Suspense fallback={<Loading />}>
        <SchoolsView
          years={years}
          initialYear={initialYear}
          initialRows={yearRows(String(initialYear))}
        />
        <SelectionBar />
      </Suspense>
    </>
  );
}
