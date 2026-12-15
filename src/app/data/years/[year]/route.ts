import { DATA_CACHE_CONTROL, getRows, yearRows } from "@/lib/data";
import { yearsOf } from "@/lib/schools";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { year: string }[] {
  return [
    { year: "all" },
    ...yearsOf(getRows()).map((year): { year: string } => ({
      year: String(year),
    })),
  ];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ year: string }> },
): Promise<Response> {
  const { year } = await params;
  return Response.json(yearRows(year), {
    headers: {
      "Cache-Control": DATA_CACHE_CONTROL,
    },
  });
}
