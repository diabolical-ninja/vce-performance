import { Suspense } from "react";
import { PageHeading } from "@/components/page-heading";
import { MapView } from "@/components/map-view";
import Loading from "@/app/loading";
import { getRows, yearRows } from "@/lib/data";
import { yearsOf } from "@/lib/schools";

export const metadata = { title: "School results map" };

export default function MapPage(): React.ReactElement {
  const rows = getRows();
  const years = yearsOf(rows);
  const initialYear = years[0];
  const profileYears = yearsOf(
    rows.filter((row): boolean => row.profileYear !== null),
  );
  return (
    <>
      <PageHeading
        title="School results across Victoria"
        description="Search a suburb to zoom in. The school list follows the visible map area."
      />
      <Suspense fallback={<Loading />}>
        <MapView
          years={years}
          profileYears={profileYears}
          initialYear={initialYear}
          initialRows={yearRows(String(initialYear))}
        />
      </Suspense>
    </>
  );
}
