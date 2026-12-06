"""Conservative same-year location candidates; never change result identities."""
from collections import defaultdict
from pathlib import Path
import csv
import unicodedata


def location_key(name: str, locality: str) -> tuple[str, str]:
    def normalize(value: str) -> str:
        return " ".join(unicodedata.normalize("NFKC", value).casefold().split())

    return normalize(name), normalize(locality)


def load_locations(path: Path) -> dict[tuple[str, str], tuple[float, float]]:
    """Return only usable, unambiguous (latitude, longitude) pairs."""
    with path.open(encoding="utf-8-sig", newline="") as source:
        by_key = defaultdict(list)
        for row in csv.DictReader(source):
            key = location_key(row["School_Name"], row["Address_Town"])
            if all(key):
                by_key[key].append(row)

    locations = {}
    for key, candidates in by_key.items():
        if len(candidates) != 1:
            continue
        row = candidates[0]
        if row["School_Status"] != "O" or row["School_Type"] == "Primary":
            continue
        try:
            lat, lng = float(row["Y"]), float(row["X"])
        except ValueError:
            continue
        if -39.2 <= lat <= -33.9 and 140.8 <= lng <= 150.1:
            locations[key] = (lat, lng)
    return locations
