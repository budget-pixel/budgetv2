# Capital project updates

Staff page: `pages/capital-project-updates.html` (unlisted). Departments open it with the same access codes as their FY 2028 budget request. OMB's code opens every department.

## Turn it on

1. Open the budget request Apps Script project (the one that holds `Code.gs`).
2. Replace `Code.gs` with the copy in this folder, and add `Projects.gs` as a new script file.
3. In Project Settings, under Script Properties, add `CIP_SHEET_ID`. The value is the part of the capital project Google Sheet's address between `/d/` and `/edit`.
4. The account that owns the script must be able to edit that sheet.
5. Choose Deploy, then Manage deployments. Edit the current web app, set Version to New version, and deploy. This keeps the same web address.

## What staff can change

Overview, project manager, district, location, status, phase, start and completion dates, up to three phases, the YouTube link, and the yearly amounts for every year except FY 2027. The five-year total is adjusted to match. FY 2027 amounts, funds, names and project numbers are refused by the script, not just hidden on the page.

**Add a project** needs a name, fund, project type, overview and an amount for at least one year. The new row goes under the last project, with the department of the access code used (OMB chooses it). OMB adds the project number and any FY 2027 amount in the sheet.

**Delete project** removes the project's row from the project sheet, which takes it off the public site. The script first copies the whole row to the `Deleted Projects` tab of the budget request workbook; to restore a project, copy it back into the project sheet. Projects with FY 2027 money are refused.

Every change is recorded with the old and new text on the `Project Update Log` tab of the budget request workbook.

Engineering and Public Works share one list, which also holds projects with no department in the sheet. Leave Dept blank on their older projects with no amounts: filling it in can add them to the public Past CIP list. Sheriff projects are updated with OMB's code.
