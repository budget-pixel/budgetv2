#!/usr/bin/env python3
"""Build the FY 2028 position files from the Employee Master File.

Usage: python3 scripts/budget-request/build-employee-positions.py <export.xlsx> <YYYY-MM-DD> <private-output.xlsx>

Writes two files:
- assets/static-data/fy2028-positions.json (public): pay and filled/open status.
- <private-output.xlsx> (private): employee names and numbers, for the
  "Positions" tab of the budget sheet. Code.gs sends a department only its own
  rows, after its access code is checked. Never save this file in the project.

Matches each active employee to a budgeted FY 2027 position (same department,
title, and pay) so FY 2028 requests start from current pay. The
public file must hold no names or employee numbers. Its "job" is the job code
that earlier drafts saved as the position number.
Positions are keyed by their 1-based row in budget.json personnelPositionCosts,
the same id budget-data.js uses.
"""
import json, re, sys
from collections import Counter
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parents[2]
COLA = 1.03          # FY 2027 raise, included in the adopted salaries

# Employee title -> (budgeted titles to fill, current title to show or None to
# keep the budgeted one). "Same job" pairs have the same pay or an obvious
# rename; REVIEW pairs are a best fit for OMB to confirm.
SAME = {
    "00101000": {"COUNTY COMMISSIONER CHAIRMAN": (["COUNTY COMMISSIONER"], None)},
    "00101040": {"ADMINISTRATIVE ASSISTANT II CIRCUIT COURT": (["ADMINISTRATIVE ASSISTANT II"], None)},
    "00102000": {"CONTRACTS COORDINATOR": (["ADMINISTRATIVE SPECIALIST CONTRACTS"], "Contracts Coordinator")},
    "00102030": {"CODE COMPLIANCE OFFICER": (["CODE COMPLIANCE OFFICER BEACH", "CODE COMPLIANCE OFFICER STREET", "CODE COMPLIANCE OFFICER PARKING", "CODE COMPLIANCE OFFICER STR"], None),
                 "CODE COMPLIANCE OPERATIONS SUPPORT SPECIALIST": (["OPERATIONS SUPPORT SPECIALIST"], None)},
    "00103000": {"LEAD PARALEGAL": (["PARALEGAL"], "Lead Paralegal")},
    "00104000": {"PLANNING TECHNICIAN I": (["PLANNING TECHNICIAN"], "Planning Technician I"),
                 "PLANNING TECHNICIAN II": (["PLANNING TECHNICIAN"], "Planning Technician II"),
                 "DEVELOPMENT ORDER INSPECTOR": (["DEVELOPMENT ORDER INSPECTOR PLANNING"], None)},
    "00106000": {"HR BENEFITS TECHNICIAN": (["HUMAN RESOURCES TECHNICIAN"], "HR Benefits Technician")},
    "00107000": {"DIRECTOR OF BUDGET": (["BUDGET DIRECTOR"], "Director of Budget"), "BUDGET ANALYST": (["FISCAL ANALYST"], "Budget Analyst")},
    "10116001": {"ADMINISTRATIVE ASSISTANT PUBLIC WORKS FRONT OFFICE": (["ADMINISTRATIVE ASSISTANT"], None),
                 "SOUTH ZONE MANAGER": (["SPECIAL PROJECTS FOREMAN"], "South Zone Manager"),
                 "DIRECTOR OF PUBLIC WORKS": (["PUBLIC WORKS DIRECTOR"], "Director of Public Works"),
                 "LOW BOY OPERATOR CDL PROGRAM TRAINER": (["LOWBOY OPERATOR"], "Low Boy Operator/CDL Program Trainer"),
                 "ROAD MAINTENANCE TECHNICIAN I": (["ROAD MAINTENANCE TECHNICIAN"], "Road Maintenance Technician I")},
    "10116002": {"SURVEY PARTY CHIEF": (["SENIOR SURVEY PARTY CHIEF", "JUNIOR SURVEY PARTY CHIEF"], "Survey Party Chief")},
    "10116020": {"SEWER TECHNICIAN": (["SEWER TECHNICIAN"], None)},
    "10326000": {"CUSTODIAN": (["CUSTODIAN BUILDING"], None)},
    "11040000": {"DEPUTY DIRECTOR OF HOUSING": (["ASSISTANT HUD DIRECTOR"], "Deputy Director of Housing")},
    "11141010": {"ASSISTANT SHOP FOREMAN BEACH OPS": (["ASSISTANT SHOP FOREMAN"], None)},
    "11141030": {"SALES COORDINATOR": (["TOURISM SALES SPECIALIST"], "Sales Coordinator")},
    "11141090": {"ASSISTANT TRANSPORTATION CREW LEADER": (["TRANSPORTATION ASSISTANT CREW LEADER"], None),
                 "ADMINISTRATIVE ASSISTANT BEACH TRANSIT PROGRAM": (["ADMINISTRATIVE ASSISTANT"], None),
                 "TRANSPORTATION AUTOMOTIVE EQUIPMENT TECHNICIAN": (["TRANSPORTATION MECHANIC"], "Transportation Automotive Equipment Technician")},
    "11242000": {"SOLID WASTE HEAVY EQUIPMENT OPERATOR AND TECHNICIAN": (["SOLID WASTE HEAVY EQUIPMENT OPERATOR TECHNICIAN"], None),
                 "SOLID WASTE RECYCLING TECHNICIAN": (["RECYCLING TECHNICIAN"], "Solid Waste & Recycling Technician")},
}
REVIEW = {
    "00104000": {"ADMINISTRATIVE COORDINATOR": (["EXECUTIVE ASSISTANT"], "Administrative Coordinator")},
    "00107020": {"PROCUREMENT SPECIALIST": (["PROCUREMENT ANALYST"], "Procurement Specialist")},
    "00108000": {"LIBRARY CATALOGING CLERK": (["LIBRARY CLERK"], "Library Cataloging Clerk")},
    "00111001": {"EMERGENCY MANAGEMENT OPERATIONS COORDINATOR": (["EMERGENCY MANAGEMENT COORDINATOR"], "Emergency Management Operations Coordinator"),
                 "EMERGENCY PLANNING COORDINATOR": (["RECOVERY MITIGATION COORDINATOR"], "Emergency Planning Coordinator"),
                 "EMERGENCY MANAGEMENT TECHNOLOGY SPECIALIST": (["TECHNOLOGY COORDINATOR"], "Emergency Management Technology Specialist")},
    "00112010": {"GOLF COURSE SUPERINTENDENT": (["GOLF COURSE SPORTS PARK SUPERINTENDENT"], "Golf Course Superintendent"),
                 "GOLF COURSE IRRIGATION TECHNICIAN": (["GOLF COURSE SPRAY TECHNICIAN"], "Golf Course Irrigation Technician"),
                 "GOLF COURSE MECHANIC": (["GOLF COURSE GROUNDS CREW"], "Golf Course Mechanic")},
    "00113000": {"EXTENSION AGENT I": (["EXTENSION AGENT II"], "Extension Agent I")},
    "00119000": {"ENVIRONMENTAL SERVICES COORDINATOR": (["ENVIRONMENTAL PLANNER"], "Environmental Services Coordinator")},
    "10116001": {"BUDGET ASSET MANAGEMENT COORDINATOR": (["PUBLIC WORKS ACCOUNTING TECHNICIAN"], "Budget & Asset Management Coordinator"),
                 "COUNTY SHOP FOREMAN": (["AUTOMOTIVE EQUIPMENT TECHNICIAN III"], "County Shop Foreman"),
                 "GENERAL EQUIPMENT OPERATOR": (["HEAVY EQUIPMENT OPERATOR"], "General Equipment Operator")},
    "11141000": {"BUDGET ANALYST": (["TOURISM ADMINISTRATIVE SPECIALIST"], "Budget Analyst")},
    "11141010": {"BEACH MAINTENANCE TECHNICIAN": (["BEACH MAINT TECHNICIAN CREW LEADER"], "Beach Maintenance Technician")},
    "11141030": {"VISITOR INFORMATION SPECIALIST": (["WEEKEND LEAD INFORMATION SPECIALIST"], "Visitor Information Specialist")},
    "11242000": {"LEAD SOLID WASTE RECYCLING TECHNICIAN": (["SOLID WASTE TECHNICIAN"], "Lead Solid Waste & Recycling Technician")},
}
# Budgeted, but missing from the position cost list (matched by title).
UNCOSTED = {("11242000", "SOLID WASTE SCALE OPERATOR"): "Solid Waste Scale Operator"}

# Paid from one department but budgeted in another (OMB to confirm).
MOVED = {("00102030", "CODE COMPLIANCE OFFICER"): ("00104000", "CODE COMPLIANCE OFFICER STR")}

# The request each department code belongs to (same keys as request-status.js).
REQUESTS = {
    "00101000": "board-of-county-commissioners",
    "00102000": "county-administration",
    "00102030": "code-compliance",
    "00103000": "office-of-the-county-attorney",
    "00104000": "planning",
    "00105000": "geographic-info-systems",
    "00106000": "human-resources",
    "00107000": "office-of-management-and-budget",
    "00107020": "purchasing",
    "00108000": "libraries",
    "00109000": "probation",
    "00110000": "veteran-services",
    "00111001": "emergency-management",
    "00112000": "recreation",
    "00112010": "eagle-springs-golf-and-recreation-center",
    "00112040": "eagle-springs-grill",
    "00113000": "extension-office",
    "00114000": "soil-conservation",
    "00117000": "building-construction-and-maintenance",
    "00119000": "environmental-resources",
    "10116001": "public-works",
    "10116002": "engineering-department",
    "10116020": "mossy-head-wastewater-treatment-facility",
    "10326000": "building-department",
    "10528000": "mosquito-control",
    "11040000": "housing-and-urban-development",
    "11040010": "housing-and-urban-development",
    "11141000": "tourism-administration-tourism-administration",
    "11141010": "tourism-beach-operations-beach-operations",
    "11141030": "tourism-administration-sales-and-visitors-center",
    "11141040": "tourism-administration-communications",
    "11141060": "tourism-administration-marketing",
    "11141090": "tourism-beach-operations-beach-tram",
    "11242000": "solid-waste",
}
POSITION_HEADERS = ["Request", "Position", "Employee Number", "Employee Name", "Title"]

def norm(text):
    return re.sub(r"[^A-Z0-9]+", " ", str(text or "").upper()).strip()

def proper(name):
    """SMITH-JONES -> Smith-Jones, MCDONALD -> McDonald, O'NEAL -> O'Neal, III stays."""
    words = []
    for word in str(name or "").split():
        if re.fullmatch(r"(II|III|IV)", word.upper()): words.append(word.upper()); continue
        word = re.sub(r"[A-Za-z]+", lambda part: part.group().capitalize(), word)
        word = re.sub(r"'S\b", "'s", word)
        words.append(re.sub(r"^Mc([a-z])", lambda part: "Mc" + part.group(1).upper(), word))
    return " ".join(words)

def load_employees(path):
    rows = list(openpyxl.load_workbook(path, data_only=True).active.iter_rows(values_only=True))
    head = {}
    for index, name in enumerate(rows[0]):
        head.setdefault(str(name).strip(), index)
    people, skipped = [], Counter()
    for row in rows[1:]:
        get = lambda name: row[head[name]]
        title = norm(get("Position Number Desc"))
        # Volunteers, deputy details, and seasonal staff have no budgeted
        # position (seasonal pay is its own line in the request).
        reason = "ended" if get("Termination Date") else "volunteer" if get("Personnel Status Code Desc") == "VOLUNTEER" \
            else "deputy detail" if get("Pay Type Description") == "DEPUTY DETAIL" else "seasonal" if title.startswith("SEASONAL") \
            else "no pay record" if not get("Hourly Rate") else ""
        if reason:
            skipped[reason] += 1
            continue
        org = str(get("Org Code") or "")
        if not org and "CIRCUIT COURT" in title: org = "00101040"
        if org == "10116002" and title == "SEWER TECHNICIAN": org = "10116020"  # budgeted at Mossy Head
        people.append({"title": title, "org": org, "rate": float(get("Hourly Rate")), "number": str(get("Employee Number") or ""), "job": str(get("Position Number") or ""),
                       "name": proper(get("First Name")) + " " + proper(get("Last Name"))})
    return people, skipped

def build_slots(roster):
    """One slot per person: positions paid from two lines are kept together."""
    rows = [dict(row, id=index + 1, t=norm(row["Position_Name"])) for index, row in enumerate(roster)]
    slots, used = [], set()
    partial = [row for row in rows if 0 < row["Allocation_Pct"] < 1]
    pairs = sorted((abs(a["Hourly_Base_Wage"] - b["Hourly_Base_Wage"]), b["id"] - a["id"], a["id"], b["id"]) for a in partial for b in partial
                   if a["id"] < b["id"] and a["t"] == b["t"] and abs(a["Allocation_Pct"] + b["Allocation_Pct"] - 1) < 0.001)
    by_id = {row["id"]: row for row in rows}
    for _, _, a, b in pairs:
        if a in used or b in used: continue
        used |= {a, b}
        slots.append([by_id[a], by_id[b]])
    slots += [[row] for row in rows if row["id"] not in used and row["Allocation_Pct"]]
    result = []
    for group in slots:
        cola = 1 if group[0]["t"] == "COUNTY COMMISSIONER" else COLA
        for row in group: row["pay"] = row["Hourly_Base_Wage"] * cola
        lead = max(group, key=lambda row: row["Allocation_Pct"])
        result.append({"rows": group, "org": lead["Dept_Code"], "t": lead["t"], "pay": lead["pay"]})
    return result

def main(source, as_of, private):
    if ROOT in Path(private).resolve().parents: sys.exit("Save the private file outside the project folder.")
    roster = json.loads((ROOT / "assets/static-data/budget.json").read_text())["data"]["personnelPositionCosts"]
    people, skipped = load_employees(source)
    slots = build_slots(roster)
    matches = []

    def fill(pairs):
        """Closest pay first, one employee per position."""
        for _, s, p, title, review in sorted(pairs, key=lambda pair: pair[:3]):
            slot, person = slots[s], people[p]
            if slot.get("person") or person.get("done"): continue
            slot["person"] = person; person["done"] = True
            matches.append((slot, person, title, review))

    def candidates(titles_for):
        for p, person in enumerate(people):
            if person.get("done"): continue
            titles, shown, review = titles_for(person)
            for s, slot in enumerate(slots):
                if not slot.get("person") and slot["org"] == person["org"] and slot["t"] in titles:
                    yield (round(abs(slot["pay"] - person["rate"]), 4), s, p, shown, review)

    fill(candidates(lambda person: ([person["title"]], None, False)))
    fill(candidates(lambda person: SAME.get(person["org"], {}).get(person["title"], ([], None)) + (False,)))
    fill(candidates(lambda person: REVIEW.get(person["org"], {}).get(person["title"], ([], None)) + (True,)))

    fill([(abs(slot["pay"] - person["rate"]), s, p, None, True) for p, person in enumerate(people) for s, slot in enumerate(slots)
          if not person.get("done") and not slot.get("person") and MOVED.get((person["org"], person["title"])) == (slot["org"], slot["t"])])

    positions, uncosted, added, changes, people_rows = {}, {}, [], [], []
    for slot, person, title, review in matches:
        for row in slot["rows"]:
            entry = {"filled": 1, "job": person["job"]}
            people_rows.append([REQUESTS.get(row["Dept_Code"], ""), str(row["id"]), person["number"], person["name"], title or row["Position_Name"]])
            if row["t"] == "CUSTODIAN BUILDING":  # also listed under Building Construction
                people_rows.append(["building-construction-and-maintenance"] + people_rows[-1][1:])
            # This line's share of current yearly pay, plus the vehicle
            # allowance and weekend pay budgeted for the position.
            extra = sum(row[name] or 0 for name, least in (("Commissioner_Vehicle_Allowance", 1000), ("Weekend_Pay", 100)) if (row[name] or 0) > least)
            entry["salary"] = round((person["rate"] * row["Standard_Hours"] + extra) * row["Allocation_Pct"])
            changes.append(entry["salary"] - round((row["pay"] * row["Standard_Hours"] + extra) * row["Allocation_Pct"]))
            if title: entry["title"] = title
            positions[row["id"]] = entry
    for slot in slots:
        if not slot.get("person"):
            for row in slot["rows"]: positions[row["id"]] = {"filled": 0}
    # Listed under Human Resources too, but paid and matched under Tourism.
    if any(slot["t"] == "HUMAN RESOURCES GENERALIST TOURISM" and slot.get("person") for slot in slots):
        uncosted["Human Resources Generalist - Tourism"] = {"filled": 1}
        generalist = next(slot["person"] for slot in slots if slot["t"] == "HUMAN RESOURCES GENERALIST TOURISM" and slot.get("person"))
        people_rows.append(["human-resources", "Human Resources Generalist - Tourism", generalist["number"], generalist["name"], "Human Resources Generalist - Tourism"])
    for person in people:
        if person.get("done"): continue
        key = (person["org"], person["title"])
        salary = round(person["rate"] * 2080)
        if key in UNCOSTED: uncosted[UNCOSTED[key]], position = {"filled": 1, "job": person["job"], "salary": salary}, UNCOSTED[key]
        else:
            position = "employee-%s-%d" % (person["org"], len(added))
            added.append({"org": person["org"], "title": person["title"].title(), "job": person["job"], "salary": salary})
        people_rows.append([REQUESTS[person["org"]], position, person["number"], person["name"], person["title"].title()])
    out = {"asOf": as_of, "positions": {str(k): positions[k] for k in sorted(positions)}, "uncosted": uncosted, "added": added}
    (ROOT / "assets/static-data/fy2028-positions.json").write_text(json.dumps(out, separators=(",", ":")) + "\n")

    # Circuit Court has no FY 2028 request form, so its rows have no request.
    book = openpyxl.Workbook()
    tab = book.active
    tab.title = "Positions"
    tab.append(POSITION_HEADERS)
    for row in sorted((row for row in people_rows if row[0]), key=lambda row: (row[0], row[4], row[3])): tab.append(row)
    for column, width in zip("ABCDE", (44, 34, 18, 30, 50)): tab.column_dimensions[column].width = width
    for cells in tab.iter_rows(min_col=2, max_col=3):
        for cell in cells: cell.number_format = "@"
    tab.freeze_panes = "A2"
    book.save(private)
    print("private rows", tab.max_row - 1, "for", len({row[0] for row in people_rows if row[0]}), "requests")
    print("employees matched", len(matches), "of", len(people), "| skipped", dict(skipped))
    print("positions with no current employee", sum(1 for s in slots if not s.get("person")), "of", len(slots))
    print("pay changed", sum(1 for change in changes if abs(change) > 50), "| net", sum(changes))
    print("not budgeted", [(a["org"], a["title"], a["salary"]) for a in added], "| uncosted", uncosted)
    print("REVIEW:"); [print("  ", s["org"], s["t"], round(s["pay"], 2), "<-", p["title"], p["rate"]) for s, p, _, r in matches if r]
    print("BIG PAY CHANGES (over 15%):"); [print("  ", s["org"], s["t"], round(s["pay"], 2), "->", p["rate"]) for s, p, _, r in matches if not r and abs(p["rate"] / s["pay"] - 1) > .15]
    print("OPEN:", dict(Counter((s["org"], s["t"]) for s in slots if not s.get("person"))))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
