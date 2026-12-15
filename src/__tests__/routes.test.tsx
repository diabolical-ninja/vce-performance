import { render, screen, cleanup, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import RankingsPage from "@/app/page";
import SchoolsPage from "@/app/schools/page";
import ComparePage from "@/app/compare/page";
import ProfilePage, {
  generateMetadata,
  generateStaticParams as profileStaticParams,
} from "@/app/schools/[id]/page";
import MapPage from "@/app/map/page";
import AboutPage from "@/app/about/page";
import RootLayout from "@/app/layout";
import ErrorPage from "@/app/error";
import Loading from "@/app/loading";
import NotFound from "@/app/not-found";
import { GET } from "@/app/data/download/route";
import {
  GET as yearsGET,
  generateStaticParams as yearsStaticParams,
} from "@/app/data/years/[year]/route";
import {
  GET as schoolsGET,
  generateStaticParams as schoolsStaticParams,
} from "@/app/data/schools/[id]/route";
import { getRows } from "@/lib/data";

vi.mock("@/components/map-canvas", (): object => ({
  MapCanvas: (): React.ReactElement => <div>Map canvas</div>,
}));
const rows = getRows();
const school = rows[0];

function setUrl(url: string): void {
  window.history.replaceState({}, "", url);
}

beforeEach((): void => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request): Promise<Response> => {
      const url = String(input);
      if (url.startsWith("/data/years/")) {
        const year = url.slice("/data/years/".length);
        return yearsGET(new Request(`http://localhost${url}`), {
          params: Promise.resolve({ year }),
        });
      }
      const id = url.slice("/data/schools/".length);
      return schoolsGET(new Request(`http://localhost${url}`), {
        params: Promise.resolve({ id }),
      });
    }),
  );
});

it("renders independent rankings, missing context and absent measures", async (): Promise<void> => {
  setUrl("/?q=never+restrict+rankings&schools=invalid");
  render(<RankingsPage />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "VCE school rankings",
  );
  expect(screen.getByRole("table")).toBeVisible();
  expect(
    screen.getByRole("heading", { name: "Top 5 school source records" }),
  ).toBeVisible();
  expect(
    screen.getByText(/Coverage varies by record and measure/),
  ).toBeVisible();
  cleanup();

  setUrl("/?year=2025&measure=icsea&minimum=99999");
  render(<RankingsPage />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading");
  await waitFor((): void => {
    expect(screen.getByText("No available results")).toBeVisible();
  });
  cleanup();

  setUrl("/?year=2024&sector=Government");
  render(<RankingsPage />);
  await waitFor((): void => {
    expect(screen.getByText(/Sector and school context/)).toBeVisible();
  });
});

it("renders directory rows including missing outcomes, sorting and empty search", async (): Promise<void> => {
  setUrl("/schools?q=Academy");
  render(<SchoolsPage />);
  expect(screen.getByRole("table")).toBeVisible();
  cleanup();

  setUrl("/schools?q=Adass&sort=high&year=2024");
  render(<SchoolsPage />);
  await waitFor((): void => {
    expect(
      screen.getAllByLabelText("Unavailable in this dataset").length,
    ).toBeGreaterThan(0);
  });
  cleanup();

  setUrl("/schools?q=nomatchingname");
  render(<SchoolsPage />);
  expect(screen.getByText(/No schools match/)).toBeVisible();
  cleanup();

  setUrl("/schools?year=2023");
  render(<SchoolsPage />);
  expect(screen.getByText("Loading school results…")).toBeVisible();
  await waitFor((): void => {
    expect(screen.getByRole("table")).toBeVisible();
  });
});

it("ignores legacy enrolment filters in Schools while applying visible directory filters", async (): Promise<void> => {
  setUrl("/schools?year=2024&q=Academy&sector=Catholic");
  render(<SchoolsPage />);
  await waitFor((): void => {
    expect(screen.getByRole("table")).toBeVisible();
  });
  const expected = screen.getByRole("table").textContent;
  cleanup();

  setUrl("/schools?year=2024&q=Academy&sector=Catholic&minimum=99999");
  render(<SchoolsPage />);
  expect(screen.getByRole("table")).toHaveTextContent(
    "Academy of Mary Immaculate",
  );
  expect(screen.getByRole("table").textContent).toBe(expected);
});

it("composes comparison routes with and without selected records", async (): Promise<void> => {
  setUrl("/compare");
  render(<ComparePage />);
  expect(screen.getByRole("combobox")).toBeVisible();
  cleanup();

  setUrl(`/compare?schools=${school.id}`);
  render(<ComparePage />);
  expect(screen.getByText("Loading school results…")).toBeVisible();
  await waitFor((): void => {
    expect(screen.getByRole("group", { name: /Annual/ })).toBeVisible();
  });
  cleanup();

  // Cached school history renders immediately without re-fetching.
  setUrl(`/compare?schools=${school.id}`);
  render(<ComparePage />);
  expect(screen.getByRole("group", { name: /Annual/ })).toBeVisible();
});

it("renders valid historical profiles, static params, fallback, unknown IDs and metadata", async (): Promise<void> => {
  expect(profileStaticParams()).toHaveLength(779);
  expect(
    await generateMetadata({ params: Promise.resolve({ id: school.id }) }),
  ).toEqual({ title: school.name });
  expect(
    await generateMetadata({ params: Promise.resolve({ id: "invalid" }) }),
  ).toEqual({ title: "School not found" });
  await expect(
    ProfilePage({ params: Promise.resolve({ id: "invalid" }) }),
  ).rejects.toThrow("NEXT_NOT_FOUND");
  const element = await ProfilePage({
    params: Promise.resolve({ id: school.id }),
  });
  render((element.props as { fallback: React.ReactElement }).fallback);
  expect(screen.getByRole("heading", { name: "Annual history" })).toBeVisible();
  expect(screen.getByText(/Analytical CSV row:/)).toBeVisible();
  cleanup();
  for (const [id, year] of [
    [school.id, "2025"],
    [school.id, "2014"],
    [rows.find((row): boolean => !row.acaraId)!.id, "2025"],
  ]) {
    setUrl(`/schools/${id}?year=${year}`);
    render(await ProfilePage({ params: Promise.resolve({ id }) }));
    expect(
      screen.getByRole("heading", { name: "Annual history" }),
    ).toBeVisible();
    cleanup();
  }
});

it("defaults the map to dated coverage and explains missing locations", async (): Promise<void> => {
  setUrl("/map?q=Fitzroy");
  render(<MapPage />);
  expect(screen.getByLabelText("Results year")).toHaveValue("2026");
  cleanup();

  setUrl("/map?year=2022");
  render(<MapPage />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading");
  await waitFor((): void => {
    expect(screen.getByLabelText("Results year")).toHaveValue("2022");
  });
  cleanup();

  setUrl("/map?year=2025");
  render(<MapPage />);
  await waitFor((): void => {
    expect(
      screen.getByText(/582 of 607 result rows have same-year map locations/),
    ).toBeVisible();
  });
  cleanup();

  setUrl("/map?year=all");
  render(<MapPage />);
  await waitFor((): void => {
    expect(screen.getByLabelText("Results year")).toHaveValue("all");
  });
});

it("renders methodology, static data endpoints and cacheable downloadable CSV", async (): Promise<void> => {
  render(<AboutPage />);
  expect(screen.getByText(/7,640 source rows/)).toBeVisible();
  const expectedCacheControl =
    "public, max-age=604800, s-maxage=31536000, stale-while-revalidate=86400";
  const response = GET();
  expect(response.headers.get("Content-Type")).toContain("text/csv");
  expect(response.headers.get("Cache-Control")).toBe(expectedCacheControl);
  expect((await response.text()).split("\n")).toHaveLength(7642);
  expect(yearsStaticParams()).toHaveLength(14);
  expect(schoolsStaticParams()).toHaveLength(779);
  const yearRes = await yearsGET(
    new Request("http://localhost/data/years/all"),
    {
      params: Promise.resolve({ year: "all" }),
    },
  );
  expect(yearRes.headers.get("Cache-Control")).toBe(expectedCacheControl);
  expect((await yearRes.json()) as unknown[]).toHaveLength(779);
  const schoolRes = await schoolsGET(
    new Request(`http://localhost/data/schools/${school.id}`),
    { params: Promise.resolve({ id: school.id }) },
  );
  expect(schoolRes.headers.get("Cache-Control")).toBe(expectedCacheControl);
  expect(((await schoolRes.json()) as unknown[]).length).toBeGreaterThan(0);
});

it("provides the shell, loading, error recovery and not-found states", (): void => {
  const html = renderToStaticMarkup(
    <RootLayout>
      <p>Page body</p>
    </RootLayout>,
  );
  expect(html).toContain('lang="en"');
  expect(html).toContain("Page body");
  render(<Loading />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading");
  cleanup();
  const reset = vi.fn();
  render(<ErrorPage reset={reset} />);
  screen.getByRole("button").click();
  expect(reset).toHaveBeenCalledOnce();
  cleanup();
  render(<NotFound />);
  expect(screen.getByRole("link")).toHaveAttribute("href", "/schools");
});
