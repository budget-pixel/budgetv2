// A project with no dollar figure that was done by County staff: the
// legacy red/in-house engineering flags, or a design, permitting or study
// entry the data layer labeled In-House.
function isInHouseNoAmount(project){
  return project.eng_color === "red" || Boolean(project.has_in_house_engineering) ||
    (project.funding_by_year || []).some(item => item.amount === "In-House");
}

function money(value){
  const amount = Number(value || 0);

  return "$" + Math.round(amount).toLocaleString("en-US");
}

function escapeHtml(value){
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getYearAmount(project, year){
  return (project.funding_by_year || [])
    .filter(item => item.year === year)
    .reduce((sum, item) => sum + Number(item.amount_value || 0), 0);
}

function getInHouseEngineeringAmount(project){
  if(Number(project.in_house_engineering_value || 0) > 0){
    return Number(project.in_house_engineering_value || 0);
  }

  return (project.in_house_engineering_rows || [])
    .reduce((sum, row) => sum + Number(row.amount_value || 0), 0);
}

function isLegacyInHouseEngineeringRow(project){
  const title = String(project.title || "").toLowerCase();
  const accountCode = String(project.budget_account_code || "").trim();

  return Boolean(project.is_legacy_in_house_engineering_row) ||
    title.includes("in-house engineering") ||
    accountCode === "534000";
}

// The revenue that pays for a project, by the fund it is budgeted in.
// Capital funds are supported by property taxes; grant-funded work is paid
// for by the awarding agency rather than a County revenue; the Sheriff's
// capital program is property-tax supported the same way the Capital
// Projects Fund is. The dedicated funds keep the revenue that created them.
const CIP_REVENUE_SOURCE_BY_FUND = {
  "capital projects fund": "Property Taxes",
  "general fund": "Property Taxes",
  "sheriff fund": "Property Taxes",
  "grant funded": "State or Federal Funding",
  "transportation fund": "Local Option Fuel Tax",
  "transportation & public works": "Local Option Fuel Tax",
  "tourist development fund": "Tourist Development Taxes",
  "recreation plat fee fund": "Recreation Plat Fee",
  "sidewalk fund": "Sidewalk Fees"
};

// Grants in FY 2028-2031 are requested, not yet awarded; so are the
// projects flagged grant_requested in cip-projects-data.js.
function isRequestedGrant(project, year){
  if(project && project.grant_requested) return true;
  const isGrant = String((project && project.funding) || "").trim().toLowerCase() === "grant funded";
  const fiscalYear = parseInt(String(year || "").replace(/\D/g, ""), 10);
  return isGrant && fiscalYear >= 2028;
}

function revenueSourceFor(project, year){
  if(isRequestedGrant(project, year)){
    return "State or Federal Grant (Requested)";
  }
  // A row can name its own revenue when the fund's default doesn't apply
  // (e.g. General Fund rows paid from vessel registration or short-term
  // rental fees) -- see cip-projects-data.js.
  const explicit = String((project && project.revenue_source) || "").trim();
  if(explicit){
    return explicit;
  }

  const fund = String((project && project.funding) || "").trim().toLowerCase();
  const source = CIP_REVENUE_SOURCE_BY_FUND[fund];

  if(source){
    return source;
  }

  // A Sheriff project carries its department rather than a fund label on
  // some rows -- still property-tax supported.
  if(String((project && project.department_filter) || "").toLowerCase() === "sheriff"){
    return "Property Taxes";
  }

  return "Not listed";
}

function renderRevenueSource(project, year){
  return escapeHtml(revenueSourceFor(project, year));
}

// Published FY 2027 split of the Transportation, Infrastructure and Facilities ledger's
// Capital Projects Fund support: projects are tagged Property Taxes, but
// $8,584,562 of that $18,035,734 is funded from balance brought forward.
const PUBLISHED_SOURCE_SPLITS = [
  { year: "FY 2027", fund: "Capital Projects Fund", source: "Property Taxes", amount: 18035734,
    split: [["Property Taxes", 9451172], ["Balance Brought Forward", 8584562]] }
];

// What each revenue source pays for across the year's ledger, grouped by
// fund then source -- the same summary the Machinery, Vehicles & Equipment
// ledger opens with.
function renderRevenueSourceSummary(projects, yearLabel){
  const totals = new Map();
  let total = 0;

  (projects || []).forEach(project => {
    const amount = Number(project.year_amount_value || 0);

    if(amount <= 0){
      return;
    }

    const fund = String(project.funding || "").trim() || "Not listed";
    const source = revenueSourceFor(project);
    const key = fund + "\u0000" + source;
    const entry = totals.get(key) || { fund, source, amount: 0 };
    entry.amount += amount;
    totals.set(key, entry);
    total += amount;
  });

  if(!totals.size){
    return "";
  }

  PUBLISHED_SOURCE_SPLITS.forEach(rule => {
    const key = rule.fund + "\u0000" + rule.source;
    const entry = totals.get(key);
    if(rule.year !== yearLabel || !entry || entry.amount !== rule.amount){
      return;
    }
    totals.delete(key);
    rule.split.forEach(([source, amount]) => {
      totals.set(rule.fund + "\u0000" + source, { fund: rule.fund, source, amount });
    });
  });

  const ordered = Array.from(totals.values()).sort((a, b) =>
    a.fund.localeCompare(b.fund) || b.amount - a.amount
  );

  const rowsHtml = ordered.map(entry => `
    <tr>
      <td>${escapeHtml(entry.fund)}</td>
      <td>${escapeHtml(entry.source)}</td>
      <td class="wc-num">${total ? ((entry.amount / total) * 100).toFixed(1) : "0.0"}%</td>
      <td class="wc-num">${money(entry.amount)}</td>
    </tr>
  `).join("");

  return `
    <div class="wc-table-wrap wc-cip-year-table wc-cip-source-summary">
      <div class="wc-cip-table-label-row">
        <p class="wc-table-label">${escapeHtml(yearLabel)} Funding by Revenue Source</p>
      </div>
      <div class="wc-data-table-scroll">
        <table class="wc-data-table">
          <thead>
            <tr>
              <th>Fund</th>
              <th>Revenue Source</th>
              <th class="wc-num">Share</th>
              <th class="wc-num">${escapeHtml(yearLabel)}</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr class="wc-table-total-row">
              <td colspan="3">Total</td>
              <td class="wc-num">${money(total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function displayYear(year){
  if(year === "PAST_CIP"){
    return "Past CIP";
  }

  return String(year || "").replace(/^FY(\d{4})$/, "FY $1");
}

function getHashYear(years){
  const hashYear = decodeURIComponent(String(window.location.hash || "").replace(/^#/, "")).toUpperCase();

  return years.includes(hashYear) ? hashYear : "";
}

function buildProjectUrl(project, year){
  if(!project || !project.slug){
    return "";
  }

  const returnPath = window.location.pathname.split("/").pop() || "../index.html?explorer=capital";
  const returnTarget = year ? `${returnPath}#${encodeURIComponent(year)}` : returnPath;

  return `cip-project.html?project=${encodeURIComponent(project.slug)}&return=${encodeURIComponent(returnTarget)}`;
}

function renderProjectTitle(project, year, disableLink){
  const title = escapeHtml(project && project.title ? project.title : "Capital Project");
  const isComplete = String(project && project.status_text || "").trim().toLowerCase() === "complete";
  const url = disableLink || isComplete ? "" : buildProjectUrl(project, year);
  // eng_color still records how each FY25/FY26 row reconciled against the
  // County Engineering project notes (and drives the no-amount split in
  // renderFundSchedule), but it no longer tints the title -- every project
  // title renders in the default dark green.
  // flagged: true renders the title in red instead -- used for rows found
  // on a general-ledger project list (Org/Object/Project) that weren't
  // already on this historical repository, so they stand out for review.
  const flaggedClass = project && project.flagged ? " wc-cip-project-flagged" : "";

  if(!url){
    return `<span class="wc-cip-project-title${flaggedClass}">${title}</span>`;
  }

  return `<a class="wc-cip-project-link${flaggedClass}" href="${escapeHtml(url)}">${title}</a>`;
}

function renderYearScheduleTable(year, label, projectList, totalLabel, options){
  // ledger_hidden rows are left off the list, but their amounts still count
  // in the ledger total.
  const total = projectList.reduce((sum, project) => sum + project.year_amount_value, 0);
  const projects = projectList.filter(project => !project.ledger_hidden);
  // In-House Engineering rows are County staff time absorbed instead of
  // contracted out -- there's no fund or revenue paying an outside cost, so
  // both columns are suppressed on that ledger.
  const hideFundColumns = Boolean(options && options.hideFundColumns);
  const showFundingColumn = Boolean(options && options.showFundingColumn) && !hideFundColumns;
  const showDistrictColumn = Boolean(options && options.showDistrictColumn);
  // Subtotal groups: by Commissioner District (with its column) or by
  // Project Type (no extra column; the subtotal rows name the type).
  const groupByType = Boolean(options && options.groupByType) && !showDistrictColumn;
  const groupKey = project => groupByType ? (project.project_type || "Other") : (project.district || "Not specified");
  const showGroups = showDistrictColumn || groupByType;
  const showStatusColumn = Boolean(options && options.showStatusColumn);
  const disableLinks = Boolean(options && options.disableLinks);
  // The staff Capital Project Updates page reuses this table: titleCell(project)
  // supplies its own project button, updatedCell(project) adds a Last updated
  // column, and yearLabel names the amount column.
  const titleCell = options && options.titleCell;
  const updatedCell = options && options.updatedCell;
  const toggleHtml = (options && options.toggleHtml) || "";
  const grantSubtotal = options && options.grantSubtotal;
  const divideBeforeCompleted = Boolean(options && options.divideBeforeCompleted);
  // FY2022-FY2026 are consolidated into one Past CIP project list. That
  // ledger shows original CIP year(s), delivery Phase, Status, and the
  // combined historical Budget instead of a future-year amount column.
  const isHistoricalYear = year === "PAST_CIP";
  // Phase, Status, Started and Completed show on every year's ledger where
  // the page turns them on (Transportation, Infrastructure and Facilities).
  const showPhaseColumn = showStatusColumn;
  const showBudgetColumn = isHistoricalYear && showStatusColumn;
  const showAmountColumn = !isHistoricalYear;
  const showProjectNumberColumn = false;
  const showPastCipYearsColumn = false;
  // Past CIP projects show start and completion timing independently.
  // Confirmed dates remain plain; estimated dates are labeled "Est.".
  const showDateColumns = showStatusColumn;
  // Historical rows carry only a category-derived funding label, so the
  // revenue behind them isn't reliable -- shown for FY2027-2031 only, the
  // same way the Fund column is.
  const showRevenueSourceColumn = !isHistoricalYear && !hideFundColumns;

  if(!projects.length){
    return "";
  }

  const yearLabel = (options && options.yearLabel) || displayYear(year);
  // options.omitYearLabel: a sub-ledger of prior/other commitments (e.g. the
  // Tourist Development Fund Ledger) that is not new funding for the year,
  // so its heading, column, and total do not carry the year label.
  const headingYear = options && options.omitYearLabel ? "" : yearLabel + " ";
  const leadColumns = 1 + (showProjectNumberColumn ? 1 : 0) + (showPastCipYearsColumn ? 1 : 0) + (showDistrictColumn ? 1 : 0) + (showFundingColumn ? 1 : 0) + (showRevenueSourceColumn ? 1 : 0) + (showPhaseColumn ? 1 : 0) + (showStatusColumn ? 1 : 0) + (showDateColumns ? 2 : 0);

  const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // Dates are stored as MM/DD/YYYY or MM/YYYY (see cip-fy2025-2026-
  // supplement.js completedDate/estimatedStartDate) but shown as "Month
  // YYYY" -- e.g. "Completed September 2022" -- rather than a full date.
  function formatMonthYear(value){
    const text = String(value || "").trim();
    // Match the project-management site: its year-only date values represent
    // January of that year (for example, 2027 displays as January 2027).
    if(/^\d{4}$/.test(text)){
      return "January " + text;
    }
    const match = text.match(/^(\d{1,2})\/(?:\d{1,2}\/)?(\d{4})$/);
    if(!match){
      return text;
    }
    const monthIndex = parseInt(match[1], 10) - 1;
    const monthName = MONTH_NAMES[monthIndex];
    return monthName ? monthName + " " + match[2] : text;
  }

  function projectStartedCell(project){
    if(!project.start_date || /^tbd$/i.test(String(project.start_date).trim())) return "—";
    const date = formatMonthYear(project.start_date);
    return project.start_date_confirmed ? date : "Est. " + date;
  }

  function projectCompletedCell(project){
    if(String(project.status_text || "").trim().toLowerCase() === "complete"){
      return project.estimated_completion_date ? formatMonthYear(project.estimated_completion_date) : "—";
    }
    return project.est_completion_date ? "Est. " + formatMonthYear(project.est_completion_date) : "—";
  }

  const rowsHtml = [];
  let currentDistrict = null;
  let districtSubtotal = 0;
  let completedDividerInserted = false;

  function flushDistrictSubtotal(){
    if(currentDistrict === null){
      return;
    }

    rowsHtml.push(`
      <tr class="wc-cip-district-subtotal-row">
        <td${leadColumns > 1 ? ` colspan="${leadColumns}"` : ""}>${escapeHtml(currentDistrict)} Subtotal</td>
        ${showAmountColumn ? `<td class="wc-num">${money(districtSubtotal)}</td>` : ""}
        ${showBudgetColumn ? `<td class="wc-num">${money(districtSubtotal)}</td>` : ""}
      </tr>
    `);
  }

  projects.forEach((project, projectIndex) => {
    if(showGroups){
      const district = groupKey(project);
      if(district !== currentDistrict){
        flushDistrictSubtotal();
        currentDistrict = district;
        districtSubtotal = 0;
      }
      districtSubtotal += project.year_amount_value;
    }

    if(divideBeforeCompleted && !completedDividerInserted &&
      String(project.status_text || "").trim().toLowerCase() === "complete"){
      rowsHtml.push(`
        <tr class="wc-cip-grant-subtotal-row wc-cip-completed-divider-row" aria-hidden="true">
          <td colspan="${leadColumns + 1}"></td>
        </tr>
      `);
      completedDividerInserted = true;
    }

    rowsHtml.push(`
      <tr>
        <td>${titleCell ? titleCell(project) : renderProjectTitle(project, year, disableLinks)}</td>
        ${showProjectNumberColumn ? `<td>${escapeHtml(project.project_code || "—")}</td>` : ""}
        ${showPastCipYearsColumn ? `<td>${escapeHtml((project.past_cip_years || []).map(displayYear).join(", ") || "—")}</td>` : ""}
        ${showDistrictColumn ? `<td>${escapeHtml(project.district || "Not specified")}</td>` : ""}
        ${showFundingColumn ? `<td>${escapeHtml(isRequestedGrant(project, year) ? "Grant Requested (Not Yet Awarded)" : (project.funding_label || project.funding || "Not listed"))}</td>` : ""}
        ${showRevenueSourceColumn ? `<td>${renderRevenueSource(project, year)}</td>` : ""}
        ${showPhaseColumn ? `<td>${project.phase_text && !/^none$/i.test(String(project.phase_text).trim()) ? `<span class="wc-cip-status-badge ${escapeHtml(project.phase_class || "wc-status-planning")}">${escapeHtml(project.phase_text)}</span>` : "&mdash;"}</td>` : ""}
        ${showStatusColumn && !isHistoricalYear && "sheet_status" in project && !project.sheet_status ? (year === "FY2027" ? '<td><span class="wc-cip-status-badge wc-status-planning">Programmed</span></td>' : "<td>&mdash;</td>") : ""}
        ${showStatusColumn && (isHistoricalYear || !("sheet_status" in project) || project.sheet_status) ? `<td><span class="wc-cip-status-badge ${escapeHtml(project.status_class || "wc-status-planning")}"${project.status_note ? ` title="${escapeHtml(project.status_note)}"` : ""}>${escapeHtml(project.status_text || "Not available")}</span></td>` : ""}
        ${showDateColumns ? `<td>${escapeHtml(projectStartedCell(project))}</td><td>${escapeHtml(projectCompletedCell(project))}</td>` : ""}
        ${showBudgetColumn ? `<td class="wc-num">${project.year_amount_value > 0 ? money(project.year_amount_value) : `<span class="wc-cip-no-amount">${isInHouseNoAmount(project) ? "In-House" : "No amount recorded"}</span>`}</td>` : ""}
        ${showAmountColumn ? `<td class="wc-num">${project.year_amount_value > 0 ? money(project.year_amount_value) : '<span class="wc-cip-no-amount">' + (isInHouseNoAmount(project) ? "In-House" : "No amount recorded") + '</span>'}</td>` : ""}${updatedCell ? `
        <td>${escapeHtml(updatedCell(project))}</td>` : ""}
      </tr>
    `);

    if(grantSubtotal && grantSubtotal.count && projectIndex === grantSubtotal.count - 1){
      rowsHtml.push(`
        <tr class="wc-cip-grant-subtotal-row">
          <td colspan="${leadColumns + 1}"></td>
        </tr>
      `);
    }
  });

  if(showGroups){
    flushDistrictSubtotal();
  }

  // Project / Fund / Revenue Source / amount ledgers share fixed column
  // widths so stacked ledgers on one page line up with each other.
  const alignedColumns = showFundingColumn && showRevenueSourceColumn && showAmountColumn &&
    !showDistrictColumn && !showProjectNumberColumn && !showPastCipYearsColumn &&
    !showPhaseColumn && !showStatusColumn && !showDateColumns && !showBudgetColumn;
  // Same idea for future-year ledgers that also show Phase/Status/dates.
  const alignedStatusColumns = showFundingColumn && showRevenueSourceColumn && showAmountColumn &&
    showPhaseColumn && showStatusColumn && showDateColumns &&
    !showDistrictColumn && !showProjectNumberColumn && !showPastCipYearsColumn && !showBudgetColumn;

  return `
    <div class="wc-table-wrap wc-cip-year-table">
      <div class="wc-cip-table-label-row">
        <p class="wc-table-label">${escapeHtml(headingYear)}${escapeHtml(label)}</p>
        ${toggleHtml}
      </div>
      <div class="wc-data-table-scroll">
        <table class="wc-data-table${alignedColumns ? " wc-cip-aligned-table" : alignedStatusColumns ? " wc-cip-aligned-table wc-cip-status-table" : ""}">
          ${alignedColumns ? '<colgroup><col class="wc-cip-col-project"><col class="wc-cip-col-fund"><col class="wc-cip-col-revenue"><col class="wc-cip-col-amount"></colgroup>' : ""}
          ${alignedStatusColumns ? '<colgroup><col class="wc-cip-col-project"><col class="wc-cip-col-fund"><col class="wc-cip-col-revenue"><col class="wc-cip-col-phase"><col class="wc-cip-col-status"><col class="wc-cip-col-date"><col class="wc-cip-col-date"><col class="wc-cip-col-amount">' + (updatedCell ? '<col class="wc-cip-col-updated">' : "") + '</colgroup>' : ""}
          <thead>
            <tr>
              <th>Project</th>
              ${showProjectNumberColumn ? "<th>Project #</th>" : ""}
              ${showPastCipYearsColumn ? "<th>CIP Year(s)</th>" : ""}
              ${showDistrictColumn ? "<th>Commissioner District</th>" : ""}
              ${showFundingColumn ? "<th>Fund</th>" : ""}
              ${showRevenueSourceColumn ? "<th>Revenue Source</th>" : ""}
              ${showPhaseColumn ? "<th>Current Phase</th>" : ""}
              ${showStatusColumn ? "<th>Current Status</th>" : ""}
              ${showDateColumns ? "<th>Started</th><th>Completed</th>" : ""}
              ${showBudgetColumn ? `<th class="wc-num">Budget/Actual</th>` : ""}
              ${showAmountColumn ? `<th class="wc-num">${escapeHtml(headingYear ? yearLabel : "Amount")}</th>` : ""}${updatedCell ? `
              <th>Last updated</th>` : ""}
            </tr>
          </thead>
          <tbody>
            ${rowsHtml.join("")}
            ${showAmountColumn ? `<tr class="wc-table-total-row">
              <td${leadColumns > 1 ? ` colspan="${leadColumns}"` : ""}>Total ${escapeHtml(headingYear)}${escapeHtml(totalLabel || label)}</td>
              <td class="wc-num">${money(total)}</td>${updatedCell ? "<td></td>" : ""}
            </tr>` : ""}
            ${showBudgetColumn && year !== "PAST_CIP" ? `<tr class="wc-table-total-row">
              <td${leadColumns > 1 ? ` colspan="${leadColumns}"` : ""}>Total ${escapeHtml(headingYear)}${escapeHtml(totalLabel || label)}</td>
              <td class="wc-num">${money(total)}</td>
            </tr>` : ""}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// Past CIP rows supplied by the page itself (config.pastLedger.projects, see
// cip-sheriff.html). Phase, status, dates and the project page link come from
// the current project record; the page supplies the past amount and any field
// the record leaves blank.
function buildPastLedgerRows(pastLedger, projectList){
  return pastLedger.projects.map(row => {
    const recordTitle = String(row.recordTitle || row.title).trim().toLowerCase();
    const record = projectList.find(project => String(project.title || "").trim().toLowerCase() === recordTitle);
    return Object.assign({}, record, row, { year_amount_value: row.amount });
  }).sort((x, y) => y.year_amount_value - x.year_amount_value);
}

// Past CIP list of project commitments (config.pastLedger.commitments, see
// recreation-plat-fee-fund.html): project, status and budget, with a total.
function renderCommitmentsTable(commitments){
  const rows = commitments.slice().sort((a, b) => b.amount - a.amount || a.title.localeCompare(b.title));
  return `
    <div class="wc-table-wrap wc-cip-year-table">
      <p class="wc-table-label">Past CIP Project List</p>
      <div class="wc-data-table-scroll">
        <table class="wc-data-table">
          <thead><tr><th>Project</th><th>Current Status</th><th class="wc-num">Budget</th></tr></thead>
          <tbody>
            ${rows.map(row => `<tr><td><span class="wc-cip-project-title">${escapeHtml(row.title)}</span></td><td><span class="wc-cip-status-badge wc-status-planning">${escapeHtml(row.status || "In Progress")}</span></td><td class="wc-num">${money(row.amount)}</td></tr>`).join("")}
            <tr class="wc-table-total-row"><td colspan="2">Total</td><td class="wc-num">${money(rows.reduce((sum, row) => sum + row.amount, 0))}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// The ledgers' own styles, added once per page.
function addCipScheduleStyles(){
  if(!document.getElementById("wc-cip-schedule-styles")){
    const style = document.createElement("style");
    style.id = "wc-cip-schedule-styles";
    style.textContent = `
      .wc-cip-schedule-shell{
        margin-top:28px;
      }

      .wc-cip-schedule-controls{
        margin:0 0 22px;
        padding:22px;
        border:1px solid rgba(0,63,40,.12);
        border-radius:24px;
        background:#f7fbf7;
      }

      .wc-cip-schedule-control-top{
        display:flex;
        justify-content:space-between;
        gap:18px;
        align-items:flex-start;
        margin-bottom:18px;
      }

      .wc-cip-schedule-control-top h2{
        margin:0 0 6px;
        color:#172033;
        font-family:Georgia, "Times New Roman", serif;
        font-size:clamp(26px, 3vw, 40px);
        line-height:1.08;
        font-weight:500;
      }

      .wc-cip-schedule-control-top p{
        max-width:640px;
        margin:0;
        color:#607184;
        font-size:14px;
        line-height:1.65;
      }

      .wc-cip-control-actions{
        display:flex;
        flex-direction:column;
        align-items:flex-end;
        gap:12px;
      }

      .wc-cip-export-pdf{
        flex:none;
        padding:10px 16px;
        border:1px solid #003f28;
        border-radius:999px;
        background:#ffffff;
        color:#003f28;
        font:800 12px/1.2 Arial, Helvetica, sans-serif;
        cursor:pointer;
      }

      .wc-cip-export-pdf:hover,
      .wc-cip-export-pdf:focus-visible{
        background:#003f28;
        color:#ffffff;
      }

      @page{
        size:letter landscape;
        margin:.45in;
      }

      @media print{
        body.wc-cip-print #nav-menu,
        body.wc-cip-print footer,
        body.wc-cip-print .wc-asset-back,
        body.wc-cip-print #content > .statement-of-function,
        body.wc-cip-print #content > .page-text,
        body.wc-cip-print .wc-filter-bar,
        body.wc-cip-print .wc-cip-year-picker,
        body.wc-cip-print .wc-cip-sort-field,
        body.wc-cip-print .wc-cip-export-pdf{
          display:none !important;
        }

        body.wc-cip-print #layout,
        body.wc-cip-print #content{
          display:block !important;
          width:100% !important;
          max-width:none !important;
          margin:0 !important;
          padding:0 !important;
          overflow:visible !important;
        }

        body.wc-cip-print .wc-cip-schedule-controls{
          padding:0;
          border:0;
          background:none;
        }

        body.wc-cip-print .wc-cip-year-body,
        body.wc-cip-print .wc-cip-year-table,
        body.wc-cip-print .wc-data-table-scroll{
          display:block !important;
          width:100% !important;
          max-width:none !important;
          overflow:visible !important;
        }

        body.wc-cip-print .wc-data-table{
          width:100% !important;
          min-width:0 !important;
          font-size:8pt !important;
        }

        body.wc-cip-print .wc-data-table thead{
          display:table-header-group;
        }

        body.wc-cip-print .wc-data-table tr{
          break-inside:avoid;
        }
      }

      .wc-cip-active-total{
        min-width:190px;
        text-align:right;
      }

      .wc-cip-active-total strong{
        display:block;
        color:#003f28;
        font-size:28px;
        line-height:1;
      }

      .wc-cip-active-total span{
        display:block;
        margin-top:7px;
        color:#607184;
        font-size:11px;
        font-weight:900;
        letter-spacing:.08em;
        text-transform:uppercase;
      }

      .wc-cip-year-picker{
        display:grid;
        grid-template-columns:repeat(auto-fit, minmax(116px,1fr));
        gap:8px;
        margin-bottom:16px;
      }

      .wc-cip-year-button{
        min-height:44px;
        border:1px solid rgba(0,63,40,.14);
        border-radius:999px;
        background:#ffffff;
        color:var(--text);
        font-size:var(--fs-row);
        font-weight:800;
        cursor:pointer;
        transition:background .2s ease, border-color .2s ease, color .2s ease, transform .2s ease;
      }

      .wc-cip-year-button:hover,
      .wc-cip-year-button.is-active{
        border-color:var(--green-deep);
        background:var(--green-deep);
        color:#ffffff;
      }

      .wc-cip-year-button:hover{
        transform:translateY(-1px);
      }

      .wc-cip-year-button-tag{
        display:block;
        margin-top:2px;
        color:inherit;
        font-size:var(--fs-eyebrow);
        font-weight:800;
        font-style:normal;
        letter-spacing:.06em;
        text-transform:uppercase;
      }

      .wc-cip-historical-tag{
        display:inline-block;
        margin-left:8px;
        padding:3px 10px;
        border-radius:999px;
        background:rgba(209,190,120,.22);
        color:#8b6d12;
        font-family:Arial, Helvetica, sans-serif;
        font-size:11px;
        font-weight:900;
        letter-spacing:.04em;
        text-transform:uppercase;
        vertical-align:middle;
      }


      .wc-cip-table-label-row{
        display:flex;
        flex-wrap:wrap;
        align-items:center;
        justify-content:space-between;
        gap:8px 12px;
        margin-bottom:10px;
      }

      .wc-cip-table-label-row .wc-table-label{
        margin:0;
      }

      .wc-cip-table-label-row .wc-cip-district-toggle{
        margin-top:-2px;
      }

      .wc-cip-sort-field{
        display:inline-flex;
        align-items:center;
        gap:7px;
        margin-top:-2px;
        color:#526577;
        font-family:Arial, Helvetica, sans-serif;
        font-size:11px;
        font-weight:700;
        letter-spacing:.04em;
        text-transform:uppercase;
        white-space:nowrap;
      }

      .wc-cip-sort-field select{
        height:24px;
        padding:0 7px;
        border:1px solid rgba(0,63,40,.35);
        border-radius:999px;
        background:#ffffff;
        color:#24344d;
        font-family:Arial, Helvetica, sans-serif;
        font-size:11px;
        font-weight:600;
        line-height:1;
        cursor:pointer;
      }

      .wc-cip-district-toggle{
        display:inline-flex;
        align-items:center;
        gap:5px;
        height:22px;
        padding:0 10px;
        border:1px solid rgba(0,98,49,.14);
        border-radius:999px;
        background:#ffffff;
        color:var(--text);
        font-family:Arial, Helvetica, sans-serif;
        font-size:11px;
        font-weight:600;
        font-style:italic;
        line-height:1;
        white-space:nowrap;
        cursor:pointer;
        transition:background .2s ease, border-color .2s ease, color .2s ease, transform .2s ease;
      }

      .wc-cip-district-toggle:hover{
        transform:translateY(-1px);
      }

      .wc-cip-district-toggle.is-active{
        border-color:var(--green-deep);
        background:var(--green-deep);
        color:#ffffff;
      }

      .wc-cip-district-toggle-indicator{
        display:inline-flex;
        align-items:center;
        justify-content:center;
        width:11px;
        height:11px;
        border:2px solid currentColor;
        border-radius:4px;
        font-size:9px;
        font-weight:800;
        line-height:1;
      }

      .wc-cip-district-subtotal-row td{
        background:rgba(0,63,40,.06);
        font-weight:800;
      }

      .wc-cip-grant-subtotal-row td{
        background:rgba(0,98,49,.12);
        color:#006231;
        font-weight:900;
      }

      .wc-cip-year-body{
        display:grid;
        gap:22px;
      }

      .wc-cip-year-summary{
        display:grid;
        grid-template-columns:repeat(3, minmax(0,1fr));
        gap:1px;
        overflow:hidden;
        border:1px solid rgba(0,63,40,.12);
        border-radius:20px;
        background:rgba(0,63,40,.12);
      }

      /* the In-House Engineering stat only appears on ledgers that have
         in-house work, so the row sizes itself to the stats present rather
         than leaving an empty third cell */
      .wc-cip-year-summary.is-two-up{
        grid-template-columns:repeat(2, minmax(0,1fr));
      }

      .wc-cip-year-stat{
        padding:18px;
        background:#ffffff;
      }

      .wc-cip-year-stat strong{
        display:block;
        color:#003f28;
        font-size:26px;
        line-height:1;
      }

      .wc-cip-year-stat span{
        display:block;
        margin-top:8px;
        color:#607184;
        font-size:11px;
        font-weight:900;
        letter-spacing:.08em;
        text-transform:uppercase;
      }

      .wc-cip-year-table{
        margin-top:0;
      }

      .wc-cip-project-link{
        color:#003f28;
        font-weight:800;
        text-decoration:none;
        text-underline-offset:3px;
      }

      .wc-cip-project-title{
        color:#003f28;
        font-weight:800;
      }

      /* Rows found on a general-ledger project list (Org/Object/Project)
         that weren't already on this historical repository -- previously
         flagged for review by rendering the title in red; now matches the
         standard green project title color. */
      .wc-cip-project-link.wc-cip-project-flagged,
      .wc-cip-project-title.wc-cip-project-flagged{
        color:#003f28;
      }

      .wc-cip-no-amount{
        color:#8a94a3;
        font-size:12px;
        font-style:italic;
        font-weight:600;
      }

      .wc-cip-status-badge{
        display:inline-block;
        padding:4px 9px;
        border-radius:999px;
        font-size:11px;
        font-weight:800;
        line-height:1.3;
        white-space:normal;
        cursor:default;
      }

      .wc-status-planning{ background:rgba(209,190,120,0.18); color:#8b6d12; }
      .wc-status-design{ background:rgba(90,110,127,0.12); color:#5a6e7f; }
      .wc-status-construction{ background:rgba(23,91,145,0.12); color:#175b91; }
      .wc-status-complete{ background:rgba(0,98,49,0.12); color:#006231; }

      .wc-cip-project-link:hover{
        text-decoration:underline;
      }

      @media(max-width:760px){
        .wc-cip-schedule-control-top{
          flex-direction:column;
        }

        .wc-cip-active-total{
          text-align:left;
        }

        .wc-cip-control-actions{
          align-items:flex-start;
        }

        .wc-cip-year-picker,
        .wc-cip-year-summary,
        .wc-cip-year-summary.is-two-up{
          grid-template-columns:1fr;
        }

        .wc-cip-table-label-row{
          align-items:flex-start;
        }
      }
    `;
    document.head.appendChild(style);
  }
}

function renderFundSchedule(config){
  // FY2022-FY2026 historical records are presented through one Past CIP
  // tab. Pages that do not load the historical supplement simply have no
  // Past CIP records, so availableYears removes that tab automatically.
  const pastCipYears = ["FY2022", "FY2023", "FY2024", "FY2025", "FY2026"];
  const years = ["PAST_CIP", "FY2027", "FY2028", "FY2029", "FY2030", "FY2031"];
  const mount = document.getElementById(config.mountId);
  const projectFilter = typeof config.projectFilter === "function"
    ? config.projectFilter
    : project => String(project.funding || "").toLowerCase() === config.funding;

  if(!mount){
    return;
  }

  mount.innerHTML = '<div class="wc-data-loading">Loading capital schedule...</div>';

  const ready = window.wcCipProjectsReady || Promise.resolve(window.wcCipProjects || []);

  addCipScheduleStyles();

  ready.then(projectList => {
    const projects = (Array.isArray(projectList) ? projectList : window.wcCipProjects || [])
      .filter(projectFilter);

    // config.pastLedger gives a page its own Past CIP tab: either a list of
    // projects with past-year amounts (projects), or the page's budgeted-
    // elsewhere projects moved off the FY 2027 tab (usePreviouslyFunded).
    const pastLedger = config.pastLedger || null;
    const pastLedgerProjects = pastLedger && pastLedger.projects || [];
    const pastCommitments = pastLedger && pastLedger.commitments || [];
    const movePreviouslyFunded = Boolean(pastLedger && pastLedger.usePreviouslyFunded);

    const splitGrantFunded = Boolean(config.splitGrantFunded);
    // Opt-in override (see cip-sheriff.html) -- the Sheriff ledger's main
    // table is scoped to Capital Projects Fund work only, with Sheriff
    // Fund rows joining Grant Funded ones in the secondary ledger below
    // instead of the main one. Left undefined everywhere else, so every
    // other splitGrantFunded page (e.g. Transportation, Infrastructure and Facilities)
    // keeps its original "funding === grant funded" split untouched.
    const isGrantFunded = typeof config.grantLedgerFilter === "function"
      ? config.grantLedgerFilter
      : project => String(project && project.funding || "").toLowerCase() === "grant funded";

    // Engineering-notes projects (eng_color "red") with no real dollar
    // figure in any year -- see noBudgetYears in
    // cip-fy2025-2026-supplement.js -- get pulled into their own "In-House
    // Ledger" table instead of sitting in the priced main ledger.
    const splitRedNoAmount = Boolean(config.splitRedNoAmount);
    const isRedNoAmount = project => project.eng_color === "red" && !(project.funding_by_year || []).some(item => item.amount_value > 0);

    const preGrantProjects = projects.filter(project => !isLegacyInHouseEngineeringRow(project));
    const noAmountProjects = splitRedNoAmount ? preGrantProjects.filter(isRedNoAmount) : [];
    const allScheduleProjects = splitRedNoAmount ? preGrantProjects.filter(project => !isRedNoAmount(project)) : preGrantProjects;
    const grantProjects = splitGrantFunded ? allScheduleProjects.filter(isGrantFunded) : [];
    const nonGrantProjects = splitGrantFunded ? allScheduleProjects.filter(project => !isGrantFunded(project)) : allScheduleProjects;

    // Projects funded elsewhere in the County budget. They belong on the
    // fund's ledger for completeness but would double-count if they sat in
    // its total, so they get their own sub-ledger the same way grant-funded
    // work does. Configured per page as a list of title fragments. This
    // split only applies to FY2027 -- a project on this list is only
    // "already funded elsewhere" against the FY2027 budget; if the same
    // project carries new money in a later plan year (FY2028-2031), that's
    // a real future request and belongs in the normal ledger for that year.
    const budgetedElsewhereTitles = (config.budgetedElsewhereTitles || []).map(title => String(title).toLowerCase());
    const isBudgetedElsewhere = project => budgetedElsewhereTitles.length > 0 &&
      budgetedElsewhereTitles.some(title => String(project && project.title || "").toLowerCase().includes(title));
    const budgetedElsewhereProjects = nonGrantProjects.filter(isBudgetedElsewhere);
    const scheduleProjects = nonGrantProjects.filter(project => !isBudgetedElsewhere(project));
    const inHouseProjects = scheduleProjects.filter(project => getInHouseEngineeringAmount(project) > 0);

    function getYearProjects(projectSource, year){
      return projectSource
        .map(project => ({
          ...project,
          year_amount_value: getYearAmount(project, year),
          // Engineering-notes projects with no dollar figure carry an
          // explicit $0 funding_by_year entry for the year they belong to
          // (see cip-projects-data.js historicalCipProjects) so they still
          // show up here -- live sheet-sourced projects never get a $0
          // entry (their funding_by_year always drops zero years), so this
          // can't accidentally surface a real project's off-years.
          year_has_entry: (project.funding_by_year || []).some(item => item.year === year)
        }))
        .filter(project => project.year_amount_value > 0 || project.year_has_entry)
        .sort((a, b) => b.year_amount_value - a.year_amount_value || a.title.localeCompare(b.title));
    }

    function getPastCipProjects(projectSource){
      return projectSource
        .map(project => {
          const pastEntries = (project.funding_by_year || []).filter(item => pastCipYears.includes(item.year));
          return {
            ...project,
            year_amount_value: pastEntries.reduce((sum, item) => sum + Number(item.amount_value || 0), 0),
            year_has_entry: pastEntries.length > 0,
            past_cip_years: pastEntries.map(item => item.year)
          };
        })
        .filter(project => project.year_amount_value > 0 || project.year_has_entry)
        .sort((a, b) => a.title.localeCompare(b.title));
    }

    function getYearInHouseProjects(projectSource, year){
      return projectSource
        .map(project => ({
          ...project,
          year_amount_value: year === "FY2027" ? getInHouseEngineeringAmount(project) : 0
        }))
        .filter(project => project.year_amount_value > 0)
        .sort((a, b) => b.year_amount_value - a.year_amount_value || a.title.localeCompare(b.title));
    }

    const yearData = years.reduce((data, year) => {
      const isPastCip = year === "PAST_CIP";
      const yearProjects = isPastCip
        ? getPastCipProjects(nonGrantProjects)
        : getYearProjects(year === "FY2027" ? scheduleProjects : nonGrantProjects, year);
      const yearInHouseProjects = isPastCip ? getPastCipProjects(inHouseProjects) : getYearInHouseProjects(inHouseProjects, year);
      const yearGrantProjects = isPastCip ? getPastCipProjects(grantProjects) : getYearProjects(grantProjects, year);
      const yearNoAmountProjects = isPastCip ? getPastCipProjects(noAmountProjects) : getYearProjects(noAmountProjects, year);
      const yearBudgetedElsewhereProjects = year === (movePreviouslyFunded ? "PAST_CIP" : "FY2027") ? getYearProjects(budgetedElsewhereProjects, "FY2027") : [];
      const total = yearProjects.reduce((sum, project) => sum + project.year_amount_value, 0);
      const inHouseTotal = yearInHouseProjects.reduce((sum, project) => sum + project.year_amount_value, 0);
      const grantTotal = yearGrantProjects.reduce((sum, project) => sum + project.year_amount_value, 0);

      data[year] = {
        projects: yearProjects,
        inHouseProjects: yearInHouseProjects,
        grantProjects: yearGrantProjects,
        noAmountProjects: yearNoAmountProjects,
        budgetedElsewhereProjects: yearBudgetedElsewhereProjects,
        total,
        inHouseTotal,
        grantTotal
      };

      return data;
    }, {});

    const hasProjects = years.some(year =>
      yearData[year].projects.length || yearData[year].inHouseProjects.length || yearData[year].grantProjects.length || yearData[year].noAmountProjects.length || yearData[year].budgetedElsewhereProjects.length
    );
    const availableYears = years.filter(year =>
      (year === "PAST_CIP" && (pastLedgerProjects.length || pastCommitments.length)) ||
      yearData[year].projects.length || yearData[year].inHouseProjects.length || yearData[year].grantProjects.length || yearData[year].noAmountProjects.length || yearData[year].budgetedElsewhereProjects.length
    );

    if(!hasProjects){
      mount.innerHTML = `<p class="wc-data-empty">No ${escapeHtml(config.label)} projects found.</p>`;
      return;
    }

    const requestedYear = config.defaultYear || getHashYear(years) || "FY2027";
    let activeYear = availableYears.includes(requestedYear)
      ? requestedYear
      : availableYears[0];
    let sortByDistrict = false;
    let selectedFund = "";
    let selectedRevenueSource = "";
    let selectedType = "";
    let groupByType = false;
    let filterComboDocumentHandlers = [];
    // Project Type order for grouping; types not listed sort after these.
    const TYPE_ORDER = ["Roads, Intersections & Bridges", "Drainage", "Sidewalks & Multi-use Paths", "Parks & Recreation", "Facilities", "Board-Directed (To Be Determined)"];
    // Past CIP only: "status" (default), "" (project name), or "phase".
    let historicalSort = "status";
    // Past CIP only: the list shows open projects by default; the toggle
    // switches it to completed projects only.
    let showCompletedProjects = false;
    const isCompletedProject = project => String(project.status_text || "").trim().toLowerCase() === "complete";

    function districtSortRank(district){
      return String(district || "").trim().toLowerCase() === "countywide" ? 0 : 1;
    }

    // Lifecycle order so a Phase sort reads Design -> Permitting ->
    // Construction rather than alphabetically, and Complete leads a Status
    // sort. Anything unrecognized sorts last.
    const PHASE_ORDER = ["Programmed", "Report/Study", "Preliminary Engineering", "Design", "Design & Permitting", "Permitting", "Construction", "Design & Construction"];
    const STATUS_ORDER = ["In Progress", "Programmed", "Substantially Complete", "Complete"];

    function rankIn(list, value){
      const index = list.indexOf(String(value || "").trim());
      return index === -1 ? list.length : index;
    }

    // Earliest CIP year a project's dollars were budgeted under, so a Year
    // sort reads FY2022 first through FY2026 last. Projects with no
    // past_cip_years (shouldn't happen on this ledger) sort last.
    function earliestPastCipYear(project){
      const years = (project.past_cip_years || [])
        .map(year => parseInt(String(year || "").replace(/^FY/, ""), 10))
        .filter(year => !Number.isNaN(year));
      return years.length ? Math.min(...years) : 9999;
    }

    function sortProjects(list){
      const sorted = list.filter(project =>
        (!selectedFund || String(project.funding || "") === selectedFund) &&
        (!selectedRevenueSource || String(project.revenue_source || "") === selectedRevenueSource) &&
        (!selectedType || String(project.project_type || "") === selectedType)
      ).slice();

      // The Year/Phase/Status sorts belong to the Past CIP tab only --
      // historicalSort defaults to "status", so without this guard it would
      // override Sort by District (and the amount order) on FY-year tabs.
      const pastSort = activeYear === "PAST_CIP" ? historicalSort : "";
      if(pastSort === "year"){
        sorted.sort((a, b) =>
          earliestPastCipYear(a) - earliestPastCipYear(b) ||
          a.title.localeCompare(b.title)
        );
      } else if(pastSort === "phase"){
        sorted.sort((a, b) =>
          rankIn(PHASE_ORDER, a.phase_text) - rankIn(PHASE_ORDER, b.phase_text) ||
          a.title.localeCompare(b.title)
        );
      } else if(pastSort === "status"){
        sorted.sort((a, b) =>
          rankIn(STATUS_ORDER, a.status_text) - rankIn(STATUS_ORDER, b.status_text) ||
          a.title.localeCompare(b.title)
        );
      } else if(activeYear === "PAST_CIP"){
        sorted.sort((a, b) => a.title.localeCompare(b.title));
      } else if(groupByType && !sortByDistrict){
        sorted.sort((a, b) =>
          rankIn(TYPE_ORDER, a.project_type) - rankIn(TYPE_ORDER, b.project_type) ||
          String(a.project_type || "").localeCompare(String(b.project_type || "")) ||
          b.year_amount_value - a.year_amount_value ||
          a.title.localeCompare(b.title)
        );
      } else if(sortByDistrict){
        sorted.sort((a, b) =>
          districtSortRank(a.district) - districtSortRank(b.district) ||
          String(a.district || "").localeCompare(String(b.district || ""), undefined, { numeric: true }) ||
          b.year_amount_value - a.year_amount_value ||
          a.title.localeCompare(b.title)
        );
      } else {
        sorted.sort((a, b) => b.year_amount_value - a.year_amount_value || a.title.localeCompare(b.title));
      }

      return sorted;
    }

    function filterComboFieldHtml(idPrefix, label, allLabel){
      const labelAll = allLabel || "All";
      return '<div class="wc-filter-combo">' +
        '<label class="wc-filter-field"><span>' + escapeHtml(label) + '</span>' +
        '<input type="text" class="wc-filter-combo-input" id="' + idPrefix + 'Input" autocomplete="off" placeholder="' + escapeHtml(labelAll) + '" value="' + escapeHtml(labelAll) + '">' +
        '</label><div class="wc-filter-combo-results" id="' + idPrefix + 'Results" hidden></div></div>';
    }

    function setupFilterCombo(input, results, options, allLabel, getCurrentValue, onSelect){
      if(!input || !results) return;
      function displayLabel(value){ return value || allLabel; }
      function renderResults(query){
        const normalizedQuery = String(query || "").trim().toLowerCase();
        const matches = normalizedQuery ? options.filter(option => option.toLowerCase().includes(normalizedQuery)) : options;
        results.innerHTML = '<button type="button" class="wc-filter-combo-option" data-value="">' + escapeHtml(allLabel) + '</button>' +
          matches.map(option => '<button type="button" class="wc-filter-combo-option" data-value="' + escapeHtml(option) + '">' + escapeHtml(option) + '</button>').join("");
        results.hidden = false;
      }
      input.value = displayLabel(getCurrentValue());
      input.addEventListener("focus", function(){ input.select(); renderResults(""); });
      input.addEventListener("input", function(){ renderResults(input.value); });
      input.addEventListener("keydown", function(event){
        if(event.key === "Escape"){
          results.hidden = true;
          input.blur();
        }
      });
      results.addEventListener("click", function(event){
        const button = event.target.closest(".wc-filter-combo-option");
        if(!button) return;
        const value = button.dataset.value || "";
        input.value = displayLabel(value);
        results.hidden = true;
        onSelect(value);
      });
      const documentHandler = function(event){
        if(input.contains(event.target) || results.contains(event.target)) return;
        results.hidden = true;
        input.value = displayLabel(getCurrentValue());
      };
      document.addEventListener("click", documentHandler);
      filterComboDocumentHandlers.push(documentHandler);
    }

    function renderActiveYear(){
      filterComboDocumentHandlers.forEach(handler => document.removeEventListener("click", handler));
      filterComboDocumentHandlers = [];
      const data = yearData[activeYear] || yearData.FY2027;
      const yearLabel = displayYear(activeYear);
      // Status reflects the FY2022-FY2026 historical research records (see
      // cip-fy2025-2026-supplement.js) -- showing it on FY2027-2031 tables
      // would surface stale or phase-only labels for the live proposed CIP.
      // Historical rows carry only category-derived funding labels, so Fund
      // remains a future-ledger column.
      const isHistoricalYear = activeYear === "PAST_CIP";
      const tableOptions = Object.assign({}, config, {
        // District sorting/subtotals are amount-driven, so they're offered
        // only on the priced FY2027-2031 ledgers.
        showDistrictColumn: sortByDistrict && !isHistoricalYear,
        groupByType: groupByType && !isHistoricalYear,
        showStatusColumn: Boolean(config.showStatusColumn),
        showFundingColumn: Boolean(config.showFundingColumn) && !isHistoricalYear,
        // Ledgers whose rows are a single budgeted fund amount rather than
        // named projects (Sidewalk, Recreation Plat Fee) opt out of the
        // project detail link entirely via config.disableLinks. Historical
        // and future phases with matching names now share one project page.
        disableLinks: Boolean(config.disableLinks)
      });
      // config.hideYearSummary (Sidewalk, Recreation Plat Fee): a single
      // placeholder line from one fee, so the summary cards and revenue-source
      // table only repeat the ledger total.
      // config.hideDistrictSort (Tourist Development, Sheriff) drops the
      // "Sort by District" control from the ledger.
      const districtToggleHtml = isHistoricalYear || config.hideDistrictSort ? "" : `
        <button type="button" class="wc-cip-district-toggle${sortByDistrict ? " is-active" : ""}" id="wcCipDistrictToggle" aria-pressed="${sortByDistrict ? "true" : "false"}">
          <span class="wc-cip-district-toggle-indicator" aria-hidden="true">${sortByDistrict ? "✓" : ""}</span>
          <span>${sortByDistrict ? "District Subtotals" : "Sort by District"}</span>
        </button>
      `;
      // Group by Type: shown once the sheet's Project Type column has
      // values. Turning it on turns Sort by District off (one grouping at a time).
      const typeToggleHtml = isHistoricalYear || !config.showFundRevenueFilters ||
        !data.projects.some(project => String(project.project_type || "").trim()) ? "" : `
        <button type="button" class="wc-cip-district-toggle${groupByType ? " is-active" : ""}" id="wcCipTypeToggle" aria-pressed="${groupByType ? "true" : "false"}">
          <span class="wc-cip-district-toggle-indicator" aria-hidden="true">${groupByType ? "✓" : ""}</span>
          <span>${groupByType ? "Type Subtotals" : "Group by Type"}</span>
        </button>
      `;
      // Historical years have no dollar column to sort on, so they get a
      // Phase/Status sort instead of the district toggle. Status is the
      // default -- In Progress leads, then Programmed, then Complete.
      const historicalSortHtml = !isHistoricalYear ? "" : `<span class="wc-cip-toggle-group">
        <button type="button" class="wc-cip-district-toggle${showCompletedProjects ? " is-active" : ""}" id="wcCipCompletedToggle" aria-pressed="${showCompletedProjects ? "true" : "false"}">
          <span class="wc-cip-district-toggle-indicator" aria-hidden="true">${showCompletedProjects ? "✓" : ""}</span>
          <span>Show Completed Projects</span>
        </button>
        <label class="wc-cip-sort-field">
          <span>Sort by</span>
          <select id="wcCipHistoricalSort">
            <option value="status"${historicalSort === "status" ? " selected" : ""}>Current Status</option>
            <option value=""${historicalSort === "" ? " selected" : ""}>Project Name</option>
            <option value="phase"${historicalSort === "phase" ? " selected" : ""}>Current Phase</option>
          </select>
        </label>
      </span>`;
      const filterProjects = data.projects.concat(data.grantProjects, data.budgetedElsewhereProjects, data.inHouseProjects);
      const fundOptions = [...new Set(filterProjects.map(project => String(project.funding || "").trim()).filter(Boolean))].sort();
      const revenueOptions = [...new Set(filterProjects.map(project => String(project.revenue_source || "").trim()).filter(Boolean))].sort();
      const typeOptions = [...new Set(filterProjects.map(project => String(project.project_type || "").trim()).filter(Boolean))]
        .sort((a, b) => rankIn(TYPE_ORDER, a) - rankIn(TYPE_ORDER, b) || a.localeCompare(b));
      const hasTypes = typeOptions.length > 0;
      const fundRevenueFiltersHtml = config.showFundRevenueFilters && !isHistoricalYear ? `
        <div class="wc-filter-bar wc-machinery-picker" aria-label="Filter capital projects">
          ${filterComboFieldHtml("wcCipFundFilter", "Fund", "All Funds")}
          ${filterComboFieldHtml("wcCipRevenueFilter", "Revenue Source", "All Revenue Sources")}
          ${hasTypes ? filterComboFieldHtml("wcCipTypeFilter", "Project Type", "All Project Types") : ""}
        </div>` : "";
      const inProgressGrantProjects = isHistoricalYear
        ? data.grantProjects.filter(project => String(project.status_text || "").trim().toLowerCase() === "in progress")
        : [];
      const otherGrantProjects = isHistoricalYear
        ? data.grantProjects.filter(project => String(project.status_text || "").trim().toLowerCase() !== "in progress")
        : [];
      const inProgressGrantTotal = inProgressGrantProjects.reduce(
        (sum, project) => sum + Number(project.year_amount_value || 0), 0
      );
      // config.projectDetailsNote: how to open a project page, above the
      // project list (after the filters, when there are any).
      const projectDetailsNoteHtml = config.projectDetailsNote
        ? '<p class="wc-cip-project-note"><strong>View project details:</strong> Select a linked project name in the list below to open its project page and review additional budget, funding, schedule, and project information.</p>'
        : "";
      const tables = isHistoricalYear && pastCommitments.length
        ? renderCommitmentsTable(pastCommitments)
        : isHistoricalYear && pastLedgerProjects.length
        ? renderYearScheduleTable("PAST_CIP", "Project List", buildPastLedgerRows(pastLedger, Array.isArray(projectList) ? projectList : window.wcCipProjects || []), "Projects", Object.assign({}, tableOptions, { showStatusColumn: true }))
        : isHistoricalYear && movePreviouslyFunded
        ? renderYearScheduleTable("PAST_CIP", "Project List", data.budgetedElsewhereProjects
            // A blank sheet status reads Programmed, as on the FY 2027 ledgers.
            .map(project => project.sheet_status ? project : Object.assign({}, project, { status_text: "Programmed", status_class: "wc-status-planning" }))
            .sort((a, b) => b.year_amount_value - a.year_amount_value || a.title.localeCompare(b.title)), "Projects", Object.assign({}, tableOptions, { showStatusColumn: true }))
        : isHistoricalYear
        ? renderYearScheduleTable(
            activeYear,
            "Project List",
            // Default view: open projects only. Show Completed Projects
            // switches the list to completed projects only.
            (showCompletedProjects ? [] : sortProjects(inProgressGrantProjects)).concat(sortProjects(data.projects.concat(
              otherGrantProjects,
              data.noAmountProjects,
              data.inHouseProjects,
              data.budgetedElsewhereProjects
            ).filter(project => isCompletedProject(project) === showCompletedProjects))),
            "Projects",
            Object.assign({}, tableOptions, {
              toggleHtml: historicalSortHtml,
              grantSubtotal: showCompletedProjects ? null : { count: inProgressGrantProjects.length, amount: inProgressGrantTotal },
              divideBeforeCompleted: true
            })
          )
        : [
            fundRevenueFiltersHtml,
            projectDetailsNoteHtml,
            renderYearScheduleTable(activeYear, config.label + " Ledger", sortProjects(data.projects), config.label, Object.assign({}, tableOptions, { toggleHtml: '<span class="wc-cip-toggle-group">' + typeToggleHtml + districtToggleHtml + "</span>" })),
            renderYearScheduleTable(activeYear, "Ledger", sortProjects(data.noAmountProjects), "Ledger", tableOptions),
            renderYearScheduleTable(activeYear, config.grantLedgerLabel || "Grant Funded Ledger", sortProjects(data.grantProjects), config.grantLedgerLabel || "Grant Funded", tableOptions),
            renderYearScheduleTable(activeYear, config.budgetedElsewhereLedgerLabel || "Budgeted Elsewhere Ledger", sortProjects(data.budgetedElsewhereProjects), config.budgetedElsewhereLedgerLabel || "Budgeted Elsewhere", Object.assign({}, tableOptions, { omitYearLabel: true })),
            renderYearScheduleTable(activeYear, "In-House Engineering Ledger", sortProjects(data.inHouseProjects), "In-House Engineering", Object.assign({}, tableOptions, { hideFundColumns: true }))
          ].join("");

      mount.innerHTML = `
        <section class="wc-cip-schedule-shell" aria-label="${escapeHtml(config.label)} capital ledger">
          <div class="wc-cip-schedule-controls">
            <div class="wc-cip-schedule-control-top">
              <div>
                <h2>${isHistoricalYear ? "Past CIP Project List" : escapeHtml(yearLabel) + " Ledger"}</h2>
                ${isHistoricalYear || availableYears.length < 2 ? "" : "<p>Use the year controls to review planned future-year capital projects.</p>"}
              </div>
              <div class="wc-cip-control-actions">
                ${isHistoricalYear ? "" : `<div class="wc-cip-active-total">
                  <strong>${money(data.total)}</strong>
                  <span>${escapeHtml(yearLabel)} Total</span>
                </div>`}
                ${config.pdfExport ? `<button type="button" class="wc-cip-export-pdf" id="wcCipExportPdf" aria-label="Export ${escapeHtml(yearLabel)} ${escapeHtml(config.label)} ledger as PDF">Export PDF</button>` : ""}
              </div>
            </div>
            ${config.hideSingleYearPicker && availableYears.length === 1 ? "" : `<div class="wc-cip-year-picker wc-click-through-tabs wc-dept-beta-tabs" role="tablist" aria-label="Select capital schedule year">
              ${availableYears.map(year => `
                <button class="wc-cip-year-button${year === activeYear ? " is-active" : ""}" type="button" data-cip-year="${escapeHtml(year)}" role="tab" aria-selected="${year === activeYear ? "true" : "false"}">
                  ${escapeHtml(displayYear(year))}
                </button>
              `).join("")}
            </div>`}
          </div>
          <div class="wc-cip-year-body">
            ${isHistoricalYear || config.hideYearSummary ? "" : (() => {
              const budgetedElsewhereTotal = data.budgetedElsewhereProjects.reduce((sum, project) => sum + project.year_amount_value, 0);
              const statCount = 2 + (data.inHouseTotal > 0 ? 1 : 0) + (budgetedElsewhereTotal > 0 ? 1 : 0);
              return `<div class="wc-cip-year-summary${statCount === 2 ? " is-two-up" : ""}" style="grid-template-columns:repeat(${statCount}, minmax(0,1fr))" aria-label="${escapeHtml(yearLabel)} schedule summary">
              <div class="wc-cip-year-stat">
                <strong>${money(data.total)}</strong>
                <span>${escapeHtml(config.label)}</span>
              </div>
              <div class="wc-cip-year-stat">
                <strong>${escapeHtml(data.projects.filter(project => !project.ledger_hidden).length)}</strong>
                <span>Projects Listed</span>
              </div>
              ${data.inHouseTotal > 0 ? `<div class="wc-cip-year-stat">
                <strong>${money(data.inHouseTotal)}</strong>
                <span>In-House Engineering</span>
              </div>` : ""}
              ${budgetedElsewhereTotal > 0 ? `<div class="wc-cip-year-stat">
                <strong>${money(budgetedElsewhereTotal)}</strong>
                <span>${escapeHtml(data.budgetedElsewhereProjects.length)} Project${data.budgetedElsewhereProjects.length === 1 ? "" : "s"} Budgeted Elsewhere</span>
              </div>` : ""}
            </div>`;
            })()}
            ${isHistoricalYear || config.hideYearSummary ? "" : renderRevenueSourceSummary(
              // Grant-funded work is paid for by the awarding agency rather
              // than a County revenue, and In-House Engineering is staff
              // time saved rather than a funded request -- both are totalled
              // in their own sub-ledgers below and stay out of this summary,
              // so its total ties to the year's headline total.
              data.projects,
              yearLabel
            )}
            ${isHistoricalYear && /cip-project\.html/.test(tables) ? projectDetailsNoteHtml : ""}
            ${tables || `<p class="wc-data-empty">No ${escapeHtml(config.label)} projects are listed for ${escapeHtml(yearLabel)}.</p>`}
          </div>
        </section>
      `;

      mount.querySelectorAll("[data-cip-year]").forEach(button => {
        button.addEventListener("click", () => {
          activeYear = button.getAttribute("data-cip-year") || "FY2027";
          // Phase/Status sorting only exists on the Past CIP tab, so it
          // resets to the Status default whenever that tab is (re-)entered
          // (and is simply unused/off-screen on the priced FY-year tabs).
          historicalSort = "status";
          if(window.history && window.history.replaceState){
            window.history.replaceState(null, "", `#${activeYear}`);
          }
          renderActiveYear();
        });
      });

      const historicalSortSelect = mount.querySelector("#wcCipHistoricalSort");
      if(historicalSortSelect){
        historicalSortSelect.addEventListener("change", () => {
          historicalSort = historicalSortSelect.value;
          renderActiveYear();
        });
      }

      const completedToggle = mount.querySelector("#wcCipCompletedToggle");
      if(completedToggle){
        completedToggle.addEventListener("click", () => {
          showCompletedProjects = !showCompletedProjects;
          renderActiveYear();
        });
      }

      const exportPdfButton = mount.querySelector("#wcCipExportPdf");
      if(exportPdfButton){
        exportPdfButton.addEventListener("click", () => {
          document.body.classList.add("wc-cip-print");
          window.addEventListener("afterprint", () => {
            document.body.classList.remove("wc-cip-print");
          }, { once:true });
          window.print();
        });
      }

      const districtToggle = mount.querySelector("#wcCipDistrictToggle");
      if(districtToggle){
        districtToggle.addEventListener("click", () => {
          sortByDistrict = !sortByDistrict;
          if(sortByDistrict) groupByType = false;
          renderActiveYear();
        });
      }

      setupFilterCombo(
        mount.querySelector("#wcCipFundFilterInput"),
        mount.querySelector("#wcCipFundFilterResults"),
        fundOptions,
        "All Funds",
        () => selectedFund,
        value => { selectedFund = value; renderActiveYear(); }
      );
      const typeToggle = mount.querySelector("#wcCipTypeToggle");
      if(typeToggle){
        typeToggle.addEventListener("click", () => {
          groupByType = !groupByType;
          if(groupByType) sortByDistrict = false;
          renderActiveYear();
        });
      }
      if(mount.querySelector("#wcCipTypeFilterInput")){
        setupFilterCombo(
          mount.querySelector("#wcCipTypeFilterInput"),
          mount.querySelector("#wcCipTypeFilterResults"),
          typeOptions,
          "All Project Types",
          () => selectedType,
          value => { selectedType = value; renderActiveYear(); }
        );
      }
      setupFilterCombo(
        mount.querySelector("#wcCipRevenueFilterInput"),
        mount.querySelector("#wcCipRevenueFilterResults"),
        revenueOptions,
        "All Revenue Sources",
        () => selectedRevenueSource,
        value => { selectedRevenueSource = value; renderActiveYear(); }
      );
    }

    renderActiveYear();
  }).catch(error => {
    console.error("Walton CIP: failed to render capital schedule", error);
    mount.innerHTML = `<p class="wc-data-empty">Capital schedule data could not be loaded.</p>`;
  });
}
