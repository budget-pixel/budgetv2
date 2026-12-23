"""Build the fleet list the FY 2028 request form shows in Machinery and Equipment.

Reads Fleet's verification workbook and writes assets/static-data/fleet-units.json,
grouped by the department page (pages/<slug>.html) each unit belongs to.

Usage:
  python3 scripts/budget-request/build-fleet-units.py "/path/to/Fleet_Verification.xlsx"

Then run `node scripts/bump-asset-versions.mjs` so pages pick up the new file.
"""

from datetime import date, datetime
from pathlib import Path
import json
import sys

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets/static-data/fleet-units.json"

# Fleet's department names -> department page slugs.
DEPARTMENT_PAGES = {
    "Administration Dept": "county-administration",
    "Beach Operations": "tourism-beach-operations",
    "Building Const & Maintenance": "building-construction-and-maintenance",
    "Building Department": "building-department",
    "Central Purchasing Department": "purchasing",
    "Code Compliance": "code-compliance",
    "District 2 Commissioner Office": "board-of-county-commissioners",
    "District 3 Commissioner Office": "board-of-county-commissioners",
    "District 4 Commissioner Office": "board-of-county-commissioners",
    "District 5 Commissioner Office": "board-of-county-commissioners",
    "Emergency Management": "emergency-management",
    "Extension Services Office": "extension-office",
    "Geographic Information Systems": "geographic-info-systems",
    "Golf Course": "eagle-springs-golf-and-recreation-center",
    "Human Resources Department": "human-resources",
    "Legal Department": "office-of-the-county-attorney",
    "Library": "libraries",
    "Mosquito Control Fund": "mosquito-control",
    "Office Of Management & Budget": "office-of-management-and-budget",
    "Planning Department": "planning",
    "Public Works": "public-works",
    "Recreation Department": "recreation",
    "Solid Waste": "solid-waste",
    "Tourism Admin": "tourism-administration",
}

# Department pages split into offices: a Fleet department's units show only
# under this office of the page (the office's Dept_Name in the budget data).
DEPARTMENT_OFFICES = {
    "Tourism Admin": "Tourism Administration",
}

# Units Fleet lists under the wrong department: Munis asset number -> page
# slug and the Fleet department name to show.
ASSET_PAGES = {
    "10426": ("purchasing", "Central Purchasing Department"),
}

# OMB moved every vehicle's and piece of equipment's planned replacement out two
# years from the year in Fleet's workbook (December 2026). Set this to 0 if a
# newer workbook already has the later years.
PLANNING_YEAR_SHIFT = 2

HEADERS = ["Review number", "Munis asset number", "Department", "Vehicle / equipment", "Class",
           "Acquired date", "Planning year", "Fleet status", "Current meter", "Meter unit",
           "Condition", "Recommended replacement year", "Est. replacement cost", "Fleet notes / corrections"]


def text(value):
    if value is None:
        return ""
    if isinstance(value, (datetime, date)):
        return value.strftime("%Y-%m-%d")
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return str(value).strip()


def number(value):
    if value is None or value == "":
        return None
    try:
        amount = float(str(value).replace("$", "").replace(",", ""))
    except ValueError:
        return None
    return round(amount, 2) if not amount.is_integer() else int(amount)


def main(path):
    sheet = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
    rows = sheet.iter_rows(values_only=True)
    header = [text(cell) for cell in next(rows)]
    if header[:len(HEADERS)] != HEADERS:
        raise SystemExit("Unexpected columns in the fleet workbook:\n  " + "\n  ".join(header))
    departments, unmapped = {}, {}
    for row in rows:
        if not any(row):
            continue
        name = text(row[2])
        asset = text(row[1])
        if asset in ASSET_PAGES:
            slug, name = ASSET_PAGES[asset]
        else:
            slug = DEPARTMENT_PAGES.get(name)
        if not slug:
            unmapped[name] = unmapped.get(name, 0) + 1
            continue
        unit = {
            "id": text(row[0]),
            "asset": asset,
            "fleetDepartment": name,
            "description": text(row[3]),
            "class": text(row[4]),
            "acquired": text(row[5]),
            "planningYear": number(row[6]),
            "status": text(row[7]),
            "meter": number(row[8]),
            "meterUnit": text(row[9]),
            "condition": text(row[10]),
            "recommendedYear": number(row[11]),
            "cost": number(row[12]),
            "fleetNotes": text(row[13]),
            "office": DEPARTMENT_OFFICES.get(name, ""),
        }
        if unit["planningYear"]:
            unit["planningYear"] += PLANNING_YEAR_SHIFT
        departments.setdefault(slug, []).append({key: value for key, value in unit.items() if value not in ("", None)})
    if unmapped:
        raise SystemExit("Add these Fleet departments to DEPARTMENT_PAGES:\n  " +
                         "\n  ".join(f"{name} ({count} units)" for name, count in sorted(unmapped.items())))
    for units in departments.values():
        units.sort(key=lambda unit: (unit.get("class") != "Vehicle", unit.get("planningYear") or 9999, unit["id"]))
    OUT.write_text(json.dumps({"source": Path(path).name, "departments": dict(sorted(departments.items()))},
                              separators=(",", ":"), ensure_ascii=False) + "\n")
    total = sum(len(units) for units in departments.values())
    print(f"Wrote {total} units for {len(departments)} departments to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
