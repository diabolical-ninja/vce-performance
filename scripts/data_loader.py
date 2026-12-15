"""Loads & Returns All Available Result Years."""

import difflib
from pathlib import Path
from typing import Iterable

import pandas as pd

if __package__:
    from .datavic_locations import load_locations, location_key
else:
    from datavic_locations import load_locations, location_key

ROOT = Path(__file__).resolve().parents[1]
RAW_DATA = ROOT / "raw_data"
OUTPUT = ROOT / "vce_school_results_analysis_dataset.csv"

STANDARDISED_COLUMN_NAMES = [
    "School",
    "Adult School",
    "Small School",
    "Locality",
    "Number of VCE studies at unit 3-4 level taken up by students",
    "Number of VET certificates with enrolments",
    "Availability of International Baccalaureate (Diploma)",
    "Number of students enrolled in at least one VCE unit at level 3-4",
    "Number of students enrolled in a VET certificate",
    "Number of students enrolled in VCAL",
    "Percentage of VCE students applying for tertiary places",
    "Percentage of satisfactory VCE completions",
    "Number of students awarded the VCE (Baccalaureate)",
    "Percentage of VET units of competency completed",
    "Percentage of VCAL units completed",
    "Median VCE study score",
    "Percentage of study scores of 40 and over",
    "year",
]


def get_2025_results() -> pd.DataFrame:
    results_2025 = pd.read_excel(
        RAW_DATA / "2025-SeniorSecondaryCompletionandAchievementInformation.xlsx",
        skiprows=range(1, 11),
        header=1,
    )
    results_2025["year"] = 2025
    results_2025.rename(
        columns={
            "School": "School",
            "Small School": "Small School",
            "Locality": "Locality",
            "Number of VCE, VCE Vocational Major (VM) studies and VCE VET programs at Units 3 and 4 level with enrolments ": "Number of VCE studies at unit 3-4 level taken up by students",
            "Number of Vocational Education and Training (VET) certificates with enrolments": "Number of VET certificates with enrolments",
            # This isn't strictly correct but will do
            "Enrolment(s) in the\xa0International\xa0Baccalaureate (IB) Diploma": "Availability of International Baccalaureate (Diploma)",
            "Number of students enrolled in at least one VCE or VCE Vocational Major (VM) study or VCE VET program at Units 3 and 4 level": "Number of students enrolled in at least one VCE unit at level 3-4",
            "Number of students enrolled in a Vocational Education and Training (VET) certificate": "Number of students enrolled in a VET certificate",
            "Number of students enrolled in the Victorian Certificate of Applied Learning (VCAL) at Intermediate level (2025 only)": "Number of students enrolled in VCAL",
            "Percentage of VCE students applying for tertiary places through the Victorian Tertiary Admissions Centre (VTAC)": "Percentage of VCE students applying for tertiary places",
            "Percentage of satisfactory VCE completions": "Percentage of satisfactory VCE completions",
            "Number of students awarded the VCE (Baccalaureate)": "Number of students awarded the VCE (Baccalaureate)",
            "Percentage of Vocational Education and Training (VET) units of competency completed": "Percentage of VET units of competency completed",
            "Percentage of Victorian Certificate of Applied Learning (VCAL) units completed (2025 only)": "Percentage of VCAL units completed",
            "Median VCE study score": "Median VCE study score",
            "Percentage of study scores of 40 and over": "Percentage of study scores of 40 and over",
            "year": "year",
        },
        inplace=True,
    )

    results_2025["Number of students enrolled in VCAL"] = None
    results_2025["Percentage of VCAL units completed"] = None
    results_2025["Adult School"] = None
    return results_2025[STANDARDISED_COLUMN_NAMES]


def get_2026_results() -> pd.DataFrame:
    results_2026 = pd.read_excel(
        RAW_DATA / "2026-SeniorSecondaryCompletionandAchievementInformation.xlsx",
        skiprows=range(1, 11),
        header=1,
    )
    results_2026["year"] = 2026
    results_2026.rename(
        columns={
            "School": "School",
            "Small School": "Small School",
            "Locality": "Locality",
            "Number of VCE, VCE Vocational Major (VM) studies and VCE VET programs at Units 3 and 4 level with enrolments ": "Number of VCE studies at unit 3-4 level taken up by students",
            "Number of Vocational Education and Training (VET) certificates with enrolments": "Number of VET certificates with enrolments",
            # This isn't strictly correct but will do
            "Enrolment(s) in the\xa0International\xa0Baccalaureate (IB) Diploma": "Availability of International Baccalaureate (Diploma)",
            "Number of students enrolled in at least one VCE or VCE Vocational Major (VM) study or VCE VET program at Units 3 and 4 level": "Number of students enrolled in at least one VCE unit at level 3-4",
            "Number of students enrolled in a Vocational Education and Training (VET) certificate": "Number of students enrolled in a VET certificate",
            "Percentage of VCE students applying for tertiary places through the Victorian Tertiary Admissions Centre (VTAC)": "Percentage of VCE students applying for tertiary places",
            "Percentage of satisfactory VCE completions": "Percentage of satisfactory VCE completions",
            # 2026 removed parentheses around "Baccalaureate" in this header.
            "Number of students awarded the VCE Baccalaureate": "Number of students awarded the VCE (Baccalaureate)",
            "Percentage of Vocational Education and Training (VET) units of competency completed": "Percentage of VET units of competency completed",
            "Median VCE study score": "Median VCE study score",
            "Percentage of study scores of 40 and over": "Percentage of study scores of 40 and over",
            "year": "year",
        },
        inplace=True,
    )

    results_2026["Number of students enrolled in VCAL"] = None
    results_2026["Percentage of VCAL units completed"] = None
    results_2026["Adult School"] = None

    # The 2026 VCAA workbook lists both Adass Israel School campuses with
    # locality ELSTERNWICK; the second row has "-" across all four VCE
    # analysis metrics. Keep the row with populated metrics so (ACARA ID,
    # School, Locality, year) remains unique for the lossless website export.
    metric_cols = [
        "Median VCE study score",
        "Percentage of study scores of 40 and over",
        "Percentage of VCE students applying for tertiary places",
        "Percentage of satisfactory VCE completions",
    ]
    populated = (
        results_2026[metric_cols]
        .apply(lambda col: pd.to_numeric(col.replace({"-": None, "I/D": None}), errors="coerce"))
        .notna()
        .sum(axis=1)
    )
    results_2026 = (
        results_2026.assign(_populated=populated)
        .sort_values("_populated", ascending=False, kind="stable")
        .drop_duplicates(subset=["School", "Locality"], keep="first")
        .sort_index()
        .drop(columns="_populated")
    )
    return results_2026[STANDARDISED_COLUMN_NAMES]


def get_results() -> pd.DataFrame:
    """Read & join annual school results

    Read results in 1 by 1 because they're all annoyingly slightly different....

    Returns:
        pd.DataFrame: Joined DF of annual school results from 2014 to 2023
    """
    xls = pd.ExcelFile(RAW_DATA / "postcompletiondata-schools-2014-2017.xlsx")
    results2014_2017 = []
    for sheet in xls.sheet_names:
        tmp = pd.read_excel(xls, sheet)
        tmp["year"] = int(sheet)
        tmp.columns = STANDARDISED_COLUMN_NAMES
        results2014_2017.append(tmp)

    results_2018 = pd.read_excel(
        RAW_DATA / "2018_Senior_Secondary_Completion_and_Achievement_Information.xlsx",
        skiprows=range(1, 8),
        header=1,
    )
    results_2018["year"] = 2018
    results_2018.columns = STANDARDISED_COLUMN_NAMES

    results_2019 = pd.read_excel(
        RAW_DATA / "2019SeniorSecondaryCompletionandAchievementInformation.xlsx",
        skiprows=range(1, 8),
        header=1,
    )
    results_2019["year"] = 2019
    results_2019.columns = STANDARDISED_COLUMN_NAMES

    results_2020 = pd.read_excel(
        RAW_DATA / "2020SeniorSecondaryCompletionandAchievementInformation.xlsx",
        skiprows=range(1, 8),
        header=1,
    )
    results_2020["year"] = 2020
    results_2020.drop(columns=results_2020.columns[0], axis=1, inplace=True)
    results_2020.columns = STANDARDISED_COLUMN_NAMES

    results_2021 = pd.read_excel(
        RAW_DATA / "2021SeniorSecondaryCompletionandAchievementInformation.xlsx",
        skiprows=range(1, 10),
        header=1,
    )
    results_2021["year"] = 2021
    results_2021.columns = STANDARDISED_COLUMN_NAMES

    results_2022 = pd.read_excel(
        RAW_DATA / "2022SeniorSecondaryCompletionandAchievementInformation.xlsx",
        skiprows=range(1, 8),
        header=1,
    )
    results_2022["year"] = 2022
    results_2022.columns = STANDARDISED_COLUMN_NAMES

    results_2023 = pd.read_excel(
        RAW_DATA / "2023SeniorSecondaryCompletionandAchievementInformation.xlsx",
        skiprows=range(1, 10),
        header=1,
    )
    results_2023["year"] = 2023
    results_2023.rename(
        columns={
            "School": "School",
            "Small School": "Small School",
            "Locality": "Locality",
            "Number of VCE and VCE Vocational Major (VM) studies at Units 3 and 4 level with enrolments ": "Number of VCE studies at unit 3-4 level taken up by students",
            "Number of Vocational Education and Training (VET) certificates with enrolments": "Number of VET certificates with enrolments",
            # This isn't strictly correct by will do
            "Enrolment(s) in the\xa0International\xa0Baccalaureate (IB) Diploma": "Availability of International Baccalaureate (Diploma)",
            "Number of students enrolled in at least one VCE or VCE Vocational Major (VM) study at Units 3 and 4": "Number of students enrolled in at least one VCE unit at level 3-4",
            "Number of students enrolled in a Vocational Education and Training (VET) certificate": "Number of students enrolled in a VET certificate",
            "Number of students enrolled in the Victorian Certificate of Applied Learning (VCAL) at Intermediate level (2023 only)": "Number of students enrolled in VCAL",
            "Percentage of VCE students applying for tertiary places through the Victorian Tertiary Admissions Centre (VTAC)": "Percentage of VCE students applying for tertiary places",
            "Percentage of satisfactory VCE completions": "Percentage of satisfactory VCE completions",
            "Number of students awarded the VCE (Baccalaureate)": "Number of students awarded the VCE (Baccalaureate)",
            "Percentage of Vocational Education and Training (VET) units of competency completed": "Percentage of VET units of competency completed",
            "Percentage of Victorian Certificate of Applied Learning (VCAL) units completed (2023 only)": "Percentage of VCAL units completed",
            "Median VCE study score": "Median VCE study score",
            "Percentage of study scores of 40 and over": "Percentage of study scores of 40 and over",
            "year": "year",
        },
        inplace=True,
    )
    results_2023["Adult School"] = None
    results_2023 = results_2023[STANDARDISED_COLUMN_NAMES]

    results_2024 = pd.read_excel(
        RAW_DATA / "2024SeniorSecondaryCompletionandAchievementInformation.xlsx",
        skiprows=range(1, 10),
        header=1,
    )
    results_2024["year"] = 2024
    results_2024.rename(
        columns={
            "School": "School",
            "Small School": "Small School",
            "Locality": "Locality",
            "Number of VCE, VCE Vocational Major (VM) studies and VCE VET programs at Units 3 and 4 level with enrolments ": "Number of VCE studies at unit 3-4 level taken up by students",
            "Number of Vocational Education and Training (VET) certificates with enrolments": "Number of VET certificates with enrolments",
            # This isn't strictly correct by will do
            "Enrolment(s) in the\xa0International\xa0Baccalaureate (IB) Diploma": "Availability of International Baccalaureate (Diploma)",
            "Number of students enrolled in at least one VCE or VCE Vocational Major (VM) study or VCE VET program at Units 3 and 4 level": "Number of students enrolled in at least one VCE unit at level 3-4",
            "Number of students enrolled in a Vocational Education and Training (VET) certificate": "Number of students enrolled in a VET certificate",
            "Number of students enrolled in the Victorian Certificate of Applied Learning (VCAL) at Intermediate level (2024 only)": "Number of students enrolled in VCAL",
            "Percentage of VCE students applying for tertiary places through the Victorian Tertiary Admissions Centre (VTAC)": "Percentage of VCE students applying for tertiary places",
            "Percentage of satisfactory VCE completions": "Percentage of satisfactory VCE completions",
            "Number of students awarded the VCE (Baccalaureate)": "Number of students awarded the VCE (Baccalaureate)",
            "Percentage of Vocational Education and Training (VET) units of competency completed": "Percentage of VET units of competency completed",
            "Percentage of Victorian Certificate of Applied Learning (VCAL) units completed (2024 only)": "Percentage of VCAL units completed",
            "Median VCE study score": "Median VCE study score",
            "Percentage of study scores of 40 and over": "Percentage of study scores of 40 and over",
            "year": "year",
        },
        inplace=True,
    )

    results_2024["Number of students enrolled in VCAL"] = None
    results_2024["Percentage of VCAL units completed"] = None
    results_2024["Adult School"] = None
    results_2024 = results_2024[STANDARDISED_COLUMN_NAMES]


    all_results = pd.concat(
        results2014_2017
        + [
            results_2018,
            results_2019,
            results_2020,
            results_2021,
            results_2022,
            results_2023,
            results_2024,
            get_2025_results(),
            get_2026_results(),
        ]
    )

    val_cols_to_fix = [
        "Median VCE study score",
        "Percentage of study scores of 40 and over",
        "Percentage of VCE students applying for tertiary places",
        "Percentage of satisfactory VCE completions",
    ]

    for val_col in val_cols_to_fix:
        all_results[val_col] = all_results[val_col].apply(
            lambda x: None if x in ["-", "I/D"] else float(x)
        )

    return all_results


def get_vic_school_profiles() -> pd.DataFrame:
    # School Profile information
    xls = pd.ExcelFile(RAW_DATA / "School Profile 2008-2026.xlsx")
    school_profile_df = pd.read_excel(xls, "SchoolProfile 2008-2026")

    # Filter School Profile data to Vic Only for this analysis
    # And get rid of most of the columns as they're not needed
    wanted_cols = [
        "Calendar Year",
        "School Name",
        "ACARA SML ID",
        "Suburb",
        "School Sector",
        "School Type",
        "Campus Type",
        "ICSEA",
        "Total Enrolments",
        "Teaching Staff",
    ]

    return school_profile_df[
        (school_profile_df["State"] == "VIC")
        & (school_profile_df["School Type"] != "Primary")
    ][wanted_cols]


def _read_vic_location_sheet(filename: str, sheet_name: str) -> pd.DataFrame:
    xls = pd.ExcelFile(RAW_DATA / filename)
    df = pd.read_excel(xls, sheet_name)
    wanted_cols = ["Calendar Year", "ACARA SML ID", "Latitude", "Longitude"]
    return df[(df["State"] == "VIC") & (df["School Type"] != "Primary")][wanted_cols]


def get_vic_school_locations() -> pd.DataFrame:
    # School Location Information
    return pd.concat(
        [
            _read_vic_location_sheet("school-location-2008-2023.xlsx", "SchoolLocations 2008-2023"),
            _read_vic_location_sheet("School Location 2024.xlsx", "SchoolLocations 2024"),
            _read_vic_location_sheet("School Location 2025.xlsx", "SchoolLocations 2025"),
            _read_vic_location_sheet("School Location 2026.xlsx", "SchoolLocations 2026"),
        ],
        ignore_index=True,
    )


def get_close_match(school_name: str, school_name_options: Iterable) -> str:
    match = difflib.get_close_matches(school_name, school_name_options, n=1)
    if len(match) > 0:
        return match[0]

    return None


def apply_2025_locations(results_df: pd.DataFrame) -> None:
    # DataVic supplies fallback coordinates only where same-year ACARA locations
    # are unavailable; ACARA same-year locations take precedence.
    locations = load_locations(RAW_DATA / "datavic-school-locations-2025.csv")
    missing = (results_df["year"] == 2025) & (
        results_df["Latitude"].isna() | results_df["Longitude"].isna()
    )
    if not missing.any():
        return
    results_df.loc[missing, ["Latitude", "Longitude"]] = [
        locations.get(location_key(name, town), (float("nan"), float("nan")))
        for name, town in zip(results_df.loc[missing, "School"], results_df.loc[missing, "Locality"])
    ]


def _refresh_recent_dataset(
    year: int,
    results_df: pd.DataFrame,
    location_file: str,
    location_sheet: str,
    profiles: pd.DataFrame | None = None,
) -> None:
    """Rebuild a single recent year, retaining the checked-in older results verbatim."""
    historical = pd.read_csv(OUTPUT, dtype=str, keep_default_na=False)
    historical = historical[historical["year"] != str(year)]
    crosswalk = pd.read_csv(RAW_DATA / "school_name_joining_keys.csv")
    recent = results_df.merge(
        crosswalk, left_on="School", right_on="vce_school_name",
        how="left", validate="many_to_one",
    )
    profile_df = profiles if profiles is not None else get_vic_school_profiles()
    profile_yr = profile_df[profile_df["Calendar Year"] == year]
    location_yr = _read_vic_location_sheet(location_file, location_sheet)
    context = profile_yr.merge(
        location_yr, on=["ACARA SML ID", "Calendar Year"], how="outer"
    )
    recent = recent.merge(
        context,
        left_on=["ACARA SML ID", "year"],
        right_on=["ACARA SML ID", "Calendar Year"],
        how="left",
    )
    for column in ("Median VCE study score", "Percentage of study scores of 40 and over",
                   "Percentage of satisfactory VCE completions",
                   "Percentage of VCE students applying for tertiary places"):
        recent[column] = pd.to_numeric(recent[column].replace({"-": None, "I/D": None})).astype(float)
    if year == 2025:
        apply_2025_locations(recent)
    combined = pd.concat([historical, recent[historical.columns]], ignore_index=True)
    combined.sort_values(["School", "year"], key=lambda c: c.astype(str), kind="stable").to_csv(
        OUTPUT, index=False, lineterminator="\n"
    )


def refresh_2025_dataset(profiles: pd.DataFrame | None = None) -> None:
    """Rebuild 2025 only, retaining the checked-in older results verbatim."""
    _refresh_recent_dataset(
        2025,
        get_2025_results(),
        "School Location 2025.xlsx",
        "SchoolLocations 2025",
        profiles=profiles,
    )


def refresh_2026_dataset(profiles: pd.DataFrame | None = None) -> None:
    """Rebuild 2026 only, retaining the checked-in older results verbatim."""
    _refresh_recent_dataset(
        2026,
        get_2026_results(),
        "School Location 2026.xlsx",
        "SchoolLocations 2026",
        profiles=profiles,
    )


def create_analysis_dataset(save: bool = True):
    print("Collating VCE Results Files")
    results_df = get_results()

    print("Sourcing school profile data")
    school_profile_df = get_vic_school_profiles()

    print("Sourcing school location data")
    school_locations_df = get_vic_school_locations()

    # Append location data to school profile data
    school_profile_df = pd.merge(
        school_profile_df,
        school_locations_df,
        on=["ACARA SML ID", "Calendar Year"],
        how="left",
    )

    # Append school information to results data
    print("Joining school profile data to VCE results")
    joining_table = pd.read_csv(RAW_DATA / "school_name_joining_keys.csv")

    # Keep the historical export unchanged. Retain every 2025+ result even
    # when the ACARA name crosswalk has no entry.
    older = results_df[results_df["year"] < 2025].merge(
        joining_table, left_on="School", right_on="vce_school_name"
    )
    recent = results_df[results_df["year"] >= 2025].merge(
        joining_table, left_on="School", right_on="vce_school_name",
        how="left", validate="many_to_one",
    )
    results_df = pd.concat([older, recent], ignore_index=True)
    results_df = pd.merge(
        results_df,
        school_profile_df,
        left_on=["ACARA SML ID", "year"],
        right_on=["ACARA SML ID", "Calendar Year"],
        how="left",
    )

    apply_2025_locations(results_df)

    # TO-DO:
    # Double check where "Locality" doesn't equal "Suburb"
    # It'll probably help find a bunch of schools that didn't join correctly. Eg:
    # results_df[results_df["Locality"].str.lower() != results_df["Suburb"].str.lower()]

    cols_for_analysis = [
        "School",
        "ACARA SML ID",
        "year",
        "Locality",
        "Median VCE study score",
        "Percentage of study scores of 40 and over",
        "Percentage of VCE students applying for tertiary places",
        "Percentage of satisfactory VCE completions",
        "ICSEA",
        "School Sector",
        "School Type",
        "Total Enrolments",
        "Teaching Staff",
        "Latitude",
        "Longitude",
    ]

    analysis_df = results_df[cols_for_analysis].sort_values(
        by=["School", "year"], ascending=True
    )

    if save:
        print("Writing CSV...")
        analysis_df.to_csv(OUTPUT, index=False)
    else:
        return analysis_df


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh-2025", action="store_true")
    parser.add_argument("--refresh-2026", action="store_true")
    args = parser.parse_args()
    if args.refresh_2025 or args.refresh_2026:
        profiles = get_vic_school_profiles()
        if args.refresh_2025:
            refresh_2025_dataset(profiles=profiles)
        if args.refresh_2026:
            refresh_2026_dataset(profiles=profiles)
    else:
        create_analysis_dataset()
