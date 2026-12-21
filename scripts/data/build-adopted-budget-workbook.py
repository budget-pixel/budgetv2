#!/usr/bin/env python3
"""Build the adopted-budget Excel workbook, FY 2020 through FY 2027.

FY 2020-2026 come from the finance system's original budget journals
(source "BUC", one Account Detail export per year), saved in
scripts/data/adopted-budgets-fy2020-2026.json. FY 2027 comes from the site's
own final budget, assets/static-data/budget.json (FY2027_Proposed).

Usage:
  python3 scripts/data/build-adopted-budget-workbook.py
      Rebuild the workbook from the saved JSON and budget.json.
  python3 scripts/data/build-adopted-budget-workbook.py --import FILE.xlsx ...
      Re-read Account Detail exports into the saved JSON first.

Then run node scripts/bump-asset-versions.mjs so the download links pick up
the new file version.
"""
import collections
import json
import pathlib
import site
import sys

sys.path.append(site.getusersitepackages())
import openpyxl  # noqa: E402
from openpyxl.styles import Alignment, Font, PatternFill  # noqa: E402
from openpyxl.utils import get_column_letter  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
SOURCE_JSON = ROOT / "scripts" / "data" / "adopted-budgets-fy2020-2026.json"
BUDGET_JSON = ROOT / "assets" / "static-data" / "budget.json"
OUTPUT = ROOT / "assets" / "static-data" / "walton-county-adopted-budgets-fy2020-2027.xlsx"
YEARS = list(range(2020, 2028))

# Florida Uniform Accounting System expenditure categories by object code.
EXPENSE_CATEGORIES = [
    ("51", "Personnel Services"), ("52", "Personnel Services"),
    ("53", "Operating Expenditures"), ("54", "Operating Expenditures"), ("55", "Operating Expenditures"),
    ("56", "Capital Outlay"), ("57", "Debt Service"), ("58", "Grants and Aids"), ("59", "Other Uses"),
]
# Older or split org codes the site folds into a current department.
DEPT_ALIASES = {"00117010": "00117000", "00117020": "00117000", "10117000": "00117000"}
DEPT_FALLBACK_NAMES = {"00102015": "Other Agency Funding"}

# Interfund transfers are left out: money moved between County funds would
# otherwise be counted twice (once in the fund that sends it, once in the
# fund that spends it). Transfers in and out are equal every year.
INTERFUND_TRANSFER_ACCOUNTS = {"381000", "591000"}
# The Self-Insurance Fund is an internal service fund the site's ledgers
# leave out; it is left out here too.
EXCLUDED_FUNDS = {"503"}

REVENUE_CATEGORIES = [
    ("31", "Taxes"), ("32", "Permits, Fees and Special Assessments"), ("33", "Intergovernmental Revenue"),
    ("34", "Charges for Services"), ("35", "Judgments, Fines and Forfeits"), ("36", "Miscellaneous Revenue"),
    ("38", "Other Sources"), ("39", "Other Sources"),
]


def import_exports(paths):
    lines = collections.defaultdict(float)
    descriptions = {}
    for path in paths:
        ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
        rows = ws.iter_rows(values_only=True)
        header = next(rows)
        for values in rows:
            row = dict(zip(header, values))
            if not row.get("ORG"):
                continue
            if row.get("SRC") != "BUC":
                raise SystemExit(f"{path}: expected only original budget (BUC) rows")
            key = (int(row["YEAR"]), str(row["ORG"]), str(row["OBJECT"]), str(row["PROJECT"] or ""))
            lines[key] += float(row["AMOUNT"])
            descriptions[key] = str(row["DESCRIPTION"] or "").strip()
    out = [
        {"year": y, "org": o, "object": b, "project": p, "description": descriptions[(y, o, b, p)], "amount": round(a, 2)}
        for (y, o, b, p), a in sorted(lines.items()) if abs(a) >= 0.005
    ]
    SOURCE_JSON.write_text(json.dumps(out, separators=(",", ":")) + "\n")
    print(f"Saved {len(out)} budget lines to {SOURCE_JSON.relative_to(ROOT)}")


def category(code, table):
    return next((name for prefix, name in table if code.startswith(prefix)), "Other")


def build():
    source = json.loads(SOURCE_JSON.read_text())
    data = json.loads(BUDGET_JSON.read_text())["data"]

    fund_names = {}
    for row in data["fundBalances"]:
        fund_names.setdefault(str(row["Fund_Code"]), str(row.get("Fund_Description") or ""))
    for row in data["funds"]:
        fund_names[str(row["Fund_Code"])] = row["Fund_Name"]

    dept_names, account_names, project_names = {}, {}, {}
    # amounts[kind][(org, object, project)][year]
    amounts = {"Revenue": collections.defaultdict(dict), "Expenditure": collections.defaultdict(dict)}

    for row in data["expenditures"]:
        key = (str(row["Dept_Code"]), str(row["Object_Code"]), str(row.get("Project_Code") or ""))
        dept_names.setdefault(key[0], row.get("Dept_Name") or "")
        account_names.setdefault(key[1], row.get("Object_Name") or "")
        if key[2] and row.get("Project_Name"):
            project_names.setdefault(key[2], row["Project_Name"])
        value = float(row.get("FY2027_Proposed") or 0)
        if value:
            amounts["Expenditure"][key][2027] = amounts["Expenditure"][key].get(2027, 0) + value
    for row in data["revenues"]:
        key = (str(row["Dept_Code"]), str(row["Revenue_Code"]), str(row.get("Project_Code") or ""))
        dept_names.setdefault(key[0], row.get("Dept_Name") or "")
        account_names.setdefault(key[1], row.get("Revenue_Name") or "")
        if key[2] and row.get("Project_Name"):
            project_names.setdefault(key[2], row["Project_Name"])
        value = abs(float(row.get("FY2027_Proposed") or 0))
        if value:
            amounts["Revenue"][key][2027] = amounts["Revenue"][key].get(2027, 0) + value

    for row in source:
        kind = "Revenue" if row["object"].startswith("3") else "Expenditure"
        key = (row["org"], row["object"], row["project"])
        # Revenue budgets are credits (negative) in the ledger; show them positive.
        value = -row["amount"] if kind == "Revenue" else row["amount"]
        amounts[kind][key][row["year"]] = amounts[kind][key].get(row["year"], 0) + value
        if row["project"]:
            project_names.setdefault(row["project"], row["description"].title())
        else:
            account_names.setdefault(row["object"], row["description"].title())

    for kind in amounts:
        for key in [k for k in amounts[kind] if k[1] in INTERFUND_TRANSFER_ACCOUNTS or k[0][:3] in EXCLUDED_FUNDS]:
            del amounts[kind][key]

    for org, target in DEPT_ALIASES.items():
        dept_names.setdefault(org, dept_names.get(target, ""))
    for org, name in DEPT_FALLBACK_NAMES.items():
        dept_names.setdefault(org, name)

    totals = {kind: {y: sum(v.get(y, 0) for v in amounts[kind].values()) for y in YEARS} for kind in amounts}
    for y in YEARS:
        gap = totals["Revenue"][y] - totals["Expenditure"][y]
        if abs(gap) > 1:
            raise SystemExit(f"FY {y}: revenues and expenditures differ by {gap:,.2f}")

    wb = openpyxl.Workbook()
    header_font = Font(bold=True, color="FFFFFF")
    header_fill = PatternFill("solid", fgColor="0B4A2E")
    total_font = Font(bold=True)
    money = '#,##0;(#,##0);"-"'

    def write_sheet(ws, headers, rows, money_from, widths):
        ws.append(headers)
        for cell in ws[1]:
            cell.font, cell.fill = header_font, header_fill
            cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        for values in rows:
            ws.append(values)
        last = ws.max_row
        total_row = ["Total"] + [""] * (money_from - 2)
        for col in range(money_from, len(headers) + 1):
            letter = get_column_letter(col)
            total_row.append(f"=SUBTOTAL(9,{letter}2:{letter}{last})")
        ws.append(total_row)
        for cell in ws[ws.max_row]:
            cell.font = total_font
        for row in ws.iter_rows(min_row=2, min_col=money_from, max_col=len(headers)):
            for cell in row:
                cell.number_format = money
        for i, width in enumerate(widths, start=1):
            ws.column_dimensions[get_column_letter(i)].width = width
        ws.freeze_panes = ws.cell(row=2, column=money_from)
        ws.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{last}"
        ws.row_dimensions[1].height = 32

    year_headers = [f"FY {y}" for y in YEARS]

    # Two sheets only: Expenditures, then Revenues.
    wb.remove(wb.active)
    for kind, sheet_name, table in (("Expenditure", "Expenditures", EXPENSE_CATEGORIES), ("Revenue", "Revenues", REVENUE_CATEGORIES)):
        ws = wb.create_sheet(sheet_name)
        rows = []
        for key in sorted(amounts[kind]):
            years = amounts[kind][key]
            if not any(abs(years.get(y, 0)) >= 0.5 for y in YEARS):
                continue
            org, obj, project = key
            fund = org[:3]
            # Revenues are budgeted by fund and revenue class, not by
            # department, so that sheet leaves the Department column out.
            dept = [dept_names.get(org, "")] if kind == "Expenditure" else []
            rows.append([fund, fund_names.get(fund, ""), org] + dept + [
                category(obj, table), obj, account_names.get(obj, ""),
                project, project_names.get(project, "") if project else "",
            ] + [round(years.get(y, 0), 2) for y in YEARS])
        dept_header = ["Department"] if kind == "Expenditure" else []
        headers = ["Fund", "Fund Name", "Org"] + dept_header + ["Category", "Account", "Account Name", "Project", "Project Name"] + year_headers
        widths = [7, 28, 11] + ([30] if dept_header else []) + [24, 9, 32, 9, 28]
        write_sheet(ws, headers, rows, len(widths) + 1, widths + [14] * len(YEARS))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUTPUT)
    print(f"Wrote {OUTPUT.relative_to(ROOT)}")
    for y in YEARS:
        print(f"  FY {y}: {totals['Expenditure'][y]:,.0f}")


if __name__ == "__main__":
    if "--import" in sys.argv:
        import_exports(sys.argv[sys.argv.index("--import") + 1:])
    build()
