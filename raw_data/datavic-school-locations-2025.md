# Victorian school locations, 2025

Source: Victorian Department of Education, [School Locations 2025](https://discover.data.vic.gov.au/dataset/school-locations-2025) ([original CSV](https://content.vic.gov.au/sites/default/files/2026-11/dv402-SchoolLocations2025.csv)), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The tracked CSV is a column-only projection of all 2,301 official location rows in source order, retaining school name, physical address town, school number, type, status, and X/Y (longitude/latitude). Other fields, including street addresses and contact details, are omitted. Original CSV SHA-256: `d2703eaa7569483bfe17c88d083b01efc7747306aa24e2d9db0decb924d3d939`.

The data loader uses this snapshot only for 2025 coordinates. ACARA IDs and profiles are separate. Of 607 VCAA results, 397 matched a unique name and physical locality with plausible coordinates. Two are withheld from the map for review: the DataVic record for Holy Trinity Lutheran College (Horsham) is marked closed, and Armstrong Creek School is listed as primary. No alias review is applied; the remaining 212 rows stay in the results without a pin. The historical map default is unchanged.
