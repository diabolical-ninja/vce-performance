"""Check exact matching and retention of unmatched 2025 results."""
import csv
import tempfile
import unittest
from pathlib import Path

from scripts.datavic_locations import load_locations, location_key
from scripts.export_website import SOURCE


class DataVicLocationTests(unittest.TestCase):
    def test_only_unique_plausible_secondary_location_candidates(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "locations.csv"
            path.write_text(
                "School_Name,Address_Town,School_Status,School_Type,X,Y\n"
                "Same Name,One,O,Secondary,144.1,-37.1\n"
                "Same Name,Two,O,Secondary,144.2,-37.2\n"
                "Same Name,Dup,O,Secondary,144.3,-37.3\n"
                "SAME NAME,dup,C,Secondary,144.3,-37.3\n"
                "Same Name,Closed,C,Secondary,144.3,-37.3\n"
                "Same Name,Primary,O,Primary,144.3,-37.3\n"
                "Same Name,Reversed,O,Secondary,-37.1,144.1\n"
                "Same Name,Blank,O,Secondary,,\n"
                "Same Name,,O,Secondary,144.3,-37.3\n",
                encoding="utf-8",
            )
            self.assertEqual(
                load_locations(path),
                {
                    location_key("Ｓame    Name", "  ONE"): (-37.1, 144.1),
                    location_key("Same Name", "Two"): (-37.2, 144.2),
                },
            )

    def test_published_2025_results_keep_both_foundation_campuses(self):
        with SOURCE.open(newline="", encoding="utf-8") as handle:
            rows = {
                (row["School"], row["Locality"]): row
                for row in csv.DictReader(handle) if row["year"] == "2025"
            }
        self.assertEqual(len(rows), 607)
        self.assertEqual(sum(bool(row["Latitude"] and row["Longitude"]) for row in rows.values()), 395)
        for locality in ("NARRE WARREN", "FRANKSTON"):
            row = rows["Foundation College", locality]
            self.assertEqual((row["Latitude"], row["Longitude"]), ("", ""))
        kyneton = rows["Kyneton High School", "KYNETON"]
        self.assertEqual((kyneton["Latitude"], kyneton["Longitude"]), ("-37.25132966", "144.4581707"))
        self.assertEqual(kyneton["School Sector"], "")
        first = rows["St Joseph's College", "ECHUCA"]
        second = rows["St Joseph's College", "FERNTREE GULLY"]
        self.assertNotEqual(first["Latitude"], second["Latitude"])
