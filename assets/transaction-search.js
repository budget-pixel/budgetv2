(function () {
  "use strict";

  function $(selector) {
    return document.querySelector(selector);
  }

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatCurrency(value) {
    return Number(value || 0).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatDate(value) {
    if (!value) return "Not available";
    const date = new Date(value + "T00:00:00");
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  const accountAcronyms = new Set([
    'ADA', 'BCC', 'COBRA', 'DOT', 'E911', 'EMS', 'EOC', 'FDOT', 'FEMA',
    'FICA', 'FSS', 'FY', 'GPS', 'HUD', 'HVAC', 'IT', 'LLC', 'MSBU',
    'TDC', 'US', 'USA', 'USDA'
  ]);
  function formatAccountName(value) {
    const name = String(value || '').trim().replace(/\s+/g, ' ');
    if (!name) return 'Not available';
    if (name !== name.toUpperCase()) return name;
    return name.replace(/[A-Z0-9]+/g, (word, offset) => {
      if (accountAcronyms.has(word) || /^[A-Z][0-9]+$/.test(word) || word.length === 1) return word;
      if (/^[0-9]+(?:ST|ND|RD|TH)$/.test(word)) return word.toLowerCase();
      if (offset > 0 && /^(AND|OR|OF|THE|FOR|IN|ON|TO|WITH)$/.test(word)) return word.toLowerCase();
      return word.charAt(0) + word.slice(1).toLowerCase();
    });
  }

  // Search list labels: sub-programs fold into their department, and a few
  // budget names are shown the way residents know them.
  const DEPARTMENT_LABELS = new Map([
    ["code compliance beach", "Code Compliance"],
    ["planning short-term rental", "Planning"],
    ["procurement", "Purchasing"],
    ["msbu", "MSBU (Daughette Canal)"]
  ]);
  function deptLabel(value) {
    const name = String(value || "").trim();
    return DEPARTMENT_LABELS.get(name.toLowerCase()) || name;
  }
  const departmentNames = new Map();
  function transactionDepartmentName(row) {
    const code = String(row.department_code || '').trim();
    return departmentNames.get(code) || departmentNames.get(code.slice(0, 6)) || 'Not available';
  }
  const FIRST_YEAR = 2020;
  let lastYear = 2025;
  let activeVendor = null; // { vendor, year } when browsing one vendor's payments
  function availableYears() {
    const years = [];
    for (let y = lastYear; y >= FIRST_YEAR; y--) years.push(String(y));
    return years;
  }
  let currentPage = 0;
  let lastRows = [];
  let lastCount = 0;
  let searchRequestId = 0;

  function readFilters() {
    const form = $("#txnFilters");
    if (activeVendor) {
      // A vendor's list shows payments only (no refunds, reversals or credits).
      return { vendor: activeVendor.vendor, kind: "expense", year: activeVendor.year || "", sort: form.sort.value };
    }
    const filters = {
      // Expenses include expense credits and Revenue includes refunds; the
      // account family (5xxxxx or 3xxxxx) keeps the two apart on the server.
      type: form.kind.value,
      year: form.year.value,
      departmentCodes: form.departmentCodes.value ? form.departmentCodes.value.split(",").filter(Boolean) : [],
      accountCode: form.accountCode.value,
      sort: form.sort.value
    };
    if (isRevenueKind(filters.type)) {
      filters.departmentCodes = [];
      return filters;
    }
    const projectCodes = projectScope(form.departmentCodes.selectedOptions[0]?.textContent, filters.departmentCodes, filters.accountCode);
    if (projectCodes) filters.projectCodes = projectCodes;
    return filters;
  }

  const FILTER_PROMPT = "Select a type, fiscal year, department or program, and account to search.";

  // Revenue is searched by account alone: receipts are countywide and are not
  // meaningfully owned by one department or program.
  function isRevenueKind(kind) {
    return kind === "revenue" || kind === "revenue_refund";
  }

  function requiredFiltersSelected(filters) {
    if (filters.vendor) return true;
    return !!(filters.type && filters.year && (filters.departmentCodes.length || isRevenueKind(filters.type)) && filters.accountCode);
  }

  function updateSearchButton() {
    const form = $("#txnFilters");
    $("#txnSearch").disabled = !(form.kind.value && form.year.value && (form.departmentCodes.value || isRevenueKind(form.kind.value)) && form.accountCode.value);
  }

  function renderTable(rows) {
    const host = $("#txnResults");
    if (!rows.length) {
      host.innerHTML = '<div class="wc-txn-empty"><strong>No matching transactions</strong><p>Try a different fiscal year, department or program, account, or transaction type.</p></div>';
      return;
    }
    const bodyRows = rows.map((row) => {
      const type = transactionType(row);
      // Spending and receipts read as positive; credits and refunds as negative.
      const raw = Number(row.amount) || 0;
      const amount = row.category === "revenue" || row.category === "revenue_refund" ? -raw : raw;
      return (
        "<tr>" +
        '<td data-label="Date">' + escapeHtml(formatDate(row.transaction_date)) + "</td>" +
        '<td data-label="Vendor / Payee" class="wc-txn-vendor">' + escapeHtml(row.vendor_payee_public || "Not available") + "</td>" +
        '<td data-label="Description">' + escapeHtml(row.description_public || "No description provided") + "</td>" +
        '<td data-label="Account">' + escapeHtml(formatAccountName(row.object_name)) + "</td>" +
        '<td data-label="Department / Program">' + escapeHtml(transactionDepartmentName(row)) + "</td>" +
        '<td data-label="Amount" class="wc-txn-amount' + (row.category === 'revenue' ? " is-revenue" : "") + (amount < 0 ? " is-credit" : "") + '">' + '<span class="wc-txn-type">' + escapeHtml(type) + '</span>' + escapeHtml(formatCurrency(amount)) + "</td>" +
        "</tr>"
      );
    }).join("");

    host.innerHTML =
      '<div class="wc-txn-table-wrap" tabindex="0" role="region" aria-label="Transaction results; scroll horizontally for more columns"><table class="wc-txn-table">' +
      "<thead><tr>" +
      "<th>Date</th><th>Vendor / Payee</th><th>Description</th><th>Account</th>" +
      "<th>Department / Program</th><th>Amount</th>" +
      "</tr></thead><tbody>" + bodyRows + "</tbody></table></div>";
  }

  function csvEscape(value) {
    // Prevent spreadsheet formulas in public text fields; preserve numeric amounts.
    let text = String(value === undefined || value === null ? "" : value);
    if (typeof value !== "number" && /^[\s]*[=+@-]/.test(text)) text = "'" + text;
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function transactionType(row) {
    return ({ expense: 'Expense', expense_credit: 'Expense credit',
      revenue: 'Revenue receipt', revenue_refund: 'Revenue refund / reversal',
      adjustment: 'Adjustment' })[row.category] || 'Adjustment';
  }

  function saveCsv(rows, filename) {
    const headers = ["Fiscal Year", "Date", "Vendor/Payee", "Description", "Account Code", "Account", "Type", "Department Code", "Department / Program", "Fund Code", "Amount"];
    const lines = [headers.join(",")];
    rows.forEach((row) => {
      const department = transactionDepartmentName(row);
      lines.push([
        row.fiscal_year || "",
        row.transaction_date || "",
        row.vendor_payee_public || "",
        row.description_public || "",
        row.object_code || "",
        row.object_name ? formatAccountName(row.object_name) : "",
        transactionType(row),
        row.department_code || "",
        department === "Not available" ? "" : department,
        row.fund_code || "",
        Number(row.amount)
      ].map(csvEscape).join(","));
    });
    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function slug(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  }

  let exportRunning = false;
  async function runExport(filters, filename, statusEl, button) {
    if (exportRunning) return;
    if (!window.WCSupabaseData || typeof window.WCSupabaseData.exportTransactions !== "function") {
      statusEl.textContent = "Downloads are unavailable right now.";
      return;
    }
    exportRunning = true;
    const buttons = document.querySelectorAll("#txnDownloadAll, #txnBulk button");
    buttons.forEach(b => { b.disabled = true; });
    const label = button ? button.textContent : "";
    statusEl.textContent = "Preparing download…";
    try {
      const rows = await window.WCSupabaseData.exportTransactions(filters, count => {
        statusEl.textContent = "Preparing download… " + count.toLocaleString("en-US") + " rows so far.";
      });
      if (!rows || !rows.length) {
        statusEl.textContent = "No transactions to download for this selection.";
      } else {
        saveCsv(rows, filename);
        statusEl.textContent = "Downloaded " + rows.length.toLocaleString("en-US") + (rows.length === 1 ? " transaction." : " transactions.");
      }
    } catch (error) {
      statusEl.textContent = "The download could not be completed. Please try again.";
    } finally {
      exportRunning = false;
      buttons.forEach(b => { b.disabled = false; });
      $("#txnDownloadAll").disabled = !lastRows.length;
      if (button) button.textContent = label;
    }
  }

  function downloadAllResults() {
    const filters = readFilters();
    if (!requiredFiltersSelected(filters)) return;
    const { sort, ...exportFilters } = filters;
    const name = filters.vendor
      ? "walton-county-payments-" + slug(filters.vendor) + (filters.year ? "-fy" + filters.year : "-all-years")
      : "walton-county-transactions-fy" + filters.year + "-" + filters.type;
    runExport(exportFilters, name + ".csv", $("#txnStatus"), $("#txnDownloadAll"));
  }

  function renderBulkDownloads() {
    const host = $("#txnBulk");
    if (!host) return;
    host.innerHTML = availableYears().map(y =>
      '<button type="button" class="wc-txn-download-btn" data-bulk-year="' + y + '">FY ' + y + ' &mdash; all transactions (CSV)</button>').join("");
  }

  // ---- Vendor search ----
  // Show the closest few matches first; "Show more" reveals the rest.
  const VENDORS_FIRST = 3;
  const VENDORS_STEP = 10;
  let vendorsShown = VENDORS_FIRST;
  let vendorHeading = "";

  function renderVendors(rows, heading) {
    const host = $("#vendorResults");
    if (heading !== undefined) vendorHeading = heading;
    if (!rows.length) { host.innerHTML = ""; return; }
    const remaining = rows.length - vendorsShown;
    const body = rows.slice(0, vendorsShown).map((row, i) => {
      const years = row.first_year === row.last_year ? "FY " + row.first_year : "FY " + row.first_year + "&ndash;" + row.last_year;
      return "<tr>" +
        '<td data-label="Vendor" class="wc-txn-vendor">' + escapeHtml(row.vendor) + "</td>" +
        '<td data-label="Payments">' + Number(row.payments || 0).toLocaleString("en-US") + "</td>" +
        '<td data-label="Net spent">' + escapeHtml(formatCurrency(row.net_spent)) + "</td>" +
        '<td data-label="Years">' + years + "</td>" +
        '<td data-label=""><button type="button" class="wc-txn-link-btn" data-vendor-index="' + i + '">View payments</button></td>' +
        "</tr>";
    }).join("");
    host.innerHTML = '<div class="wc-txn-table-wrap" tabindex="0" role="region" aria-label="' + escapeHtml(vendorHeading) + '"><table class="wc-txn-table wc-txn-vendor-table">' +
      "<thead><tr><th>Vendor / Payee</th><th>Payments</th><th>Net spent</th><th>Years</th><th><span class=\"wc-visually-hidden\">Actions</span></th></tr></thead>" +
      "<tbody>" + body + "</tbody></table></div>" +
      (remaining > 0 ? '<button type="button" class="wc-txn-show-more" data-vendor-more>Show more (' + remaining + " more)</button>" : "");
  }

  // The County itself (payroll and internal transfers) and the constitutional
  // officers it funds are not vendors, so they are left out of vendor search.
  const HIDDEN_VENDORS = /^walton county(\s+(sheriff('s office)?|tax collector|clerk of (the )?(circuit )?courts?\b.*|supervisor of elections|property appraiser))?$/i;
  let vendorRows = [];
  let vendorRequestId = 0;
  async function runVendorSearch() {
    const requestId = ++vendorRequestId;
    const keyword = $("#vendorKeyword").value.trim();
    const year = $("#vendorYear").value;
    const status = $("#vendorStatus");
    if (!keyword) {
      vendorRows = [];
      renderVendors([], "");
      status.textContent = "Enter a vendor or payee name to search.";
      return;
    }
    if (!window.WCSupabaseData || typeof window.WCSupabaseData.searchVendors !== "function") {
      status.textContent = "Vendor search is unavailable right now.";
      return;
    }
    const yearLabel = year ? "FY " + year : "all years";
    status.textContent = "Searching vendors…";
    const result = await window.WCSupabaseData.searchVendors(keyword, year, 50);
    if (requestId !== vendorRequestId) return;
    vendorsShown = VENDORS_FIRST;
    vendorRows = (result.rows || []).filter(row => !HIDDEN_VENDORS.test(String(row.vendor || "").trim()));
    if (result.error) {
      status.textContent = "Vendor search is unavailable right now. Please try again later.";
      renderVendors([], "");
      return;
    }
    let heading;
    if (!vendorRows.length) heading = "No vendors match \u201c" + keyword + "\u201d in " + yearLabel + ".";
    else heading = vendorRows.length + (vendorRows.length === 50 ? "+" : "") + " vendor" + (vendorRows.length === 1 ? "" : "s") + " matching \u201c" + keyword + "\u201d, " + yearLabel + ", largest first";
    status.textContent = heading + (vendorRows.length ? ". Net spent is expense payments less credits." : "");
    renderVendors(vendorRows, heading);
  }

  function showVendorPayments(row) {
    activeVendor = { vendor: row.vendor, year: $("#vendorYear").value };
    $("#txnVendorName").textContent = row.vendor;
    $("#txnVendorYear").textContent = activeVendor.year ? ", FY " + activeVendor.year : ", all years";
    $("#txnVendorChip").hidden = false;
    $("#txnFilters").reset();
    updateDependentFilters();
    runSearch(true);
    $("#txnVendorChip").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function clearVendor() {
    activeVendor = null;
    $("#txnVendorChip").hidden = true;
  }

  async function runSearch(resetPage) {
    const requestId = ++searchRequestId;
    if (resetPage) currentPage = 0;
    const status = $("#txnStatus");
    const pagination = $("#txnPagination");
    const filters = readFilters();
    if (!requiredFiltersSelected(filters)) {
      status.textContent = FILTER_PROMPT;
      updateSearchButton();
      return;
    }

    if (!window.WCSupabaseData || typeof window.WCSupabaseData.searchTransactions !== "function") {
      status.textContent = "Transaction search is unavailable right now.";
      return;
    }

    const resultsHost = $("#txnResults");
    resultsHost.setAttribute('aria-busy', 'true');
    status.textContent = "Searching…";
    $("#txnResults").innerHTML = "";
    $("#txnDownloadAll").disabled = true;
    pagination.hidden = true;
    $("#txnResultsToolbar").hidden = true;

    let result;
    try { result = await window.WCSupabaseData.searchTransactions(filters, currentPage); }
    catch (error) { if (requestId === searchRequestId) status.textContent = "Transaction search could not connect. Please try again."; return; }
    finally { if (requestId === searchRequestId) resultsHost.setAttribute("aria-busy", "false"); }
    if (requestId !== searchRequestId) return;
    lastRows = result.rows || [];
    lastCount = result.count === null || result.count === undefined ? null : result.count;

    if (result.error) {
      status.textContent = result.error.code === "57014"
        ? "That search took too long. Choose a fiscal year, department or program, or account to narrow the results."
        : "Something went wrong loading transactions. Try narrowing your search and try again.";
      return;
    }

    const pageSize = (window.WCSupabaseData && window.WCSupabaseData.SEARCH_PAGE_SIZE) || 50;
    const from = currentPage * pageSize + 1;
    const to = currentPage * pageSize + lastRows.length;

    if (!lastRows.length) {
      status.textContent = currentPage > 0 ? "No more matching transactions." : "No matching transactions.";
      if (!currentPage) $("#txnResults").innerHTML = "";
    } else if (lastCount === null) {
      // The search API may omit the total count to keep requests fast.
      status.innerHTML =
        "Showing <strong>" + from.toLocaleString("en-US") + "&ndash;" + to.toLocaleString("en-US") + "</strong> matching transactions" +
        (lastRows.length === pageSize ? " (there may be more &mdash; use Next)." : ".");
    } else {
      status.innerHTML =
        "Showing <strong>" + from.toLocaleString("en-US") + "&ndash;" + to.toLocaleString("en-US") +
        "</strong> of approximately <strong>" + lastCount.toLocaleString("en-US") + "</strong> matching transactions.";
    }

    renderTable(lastRows);
    $("#txnDownloadAll").disabled = !lastRows.length || exportRunning;
    $("#txnResultsToolbar").hidden = !lastRows.length;

    pagination.hidden = !lastRows.length && currentPage === 0;
    $("#txnPrev").disabled = currentPage === 0;
    $("#txnNext").disabled = lastRows.length < pageSize;
    $("#txnPageLabel").textContent = "Page " + (currentPage + 1);
  }

  let filterCatalog = null;

  // Account families follow the same rules as the transaction search RPC.
  // Net historical totals identify account/year availability, not whether a
  // particular payment was a credit or a refund.
  function accountMatchesType(code, kind) {
    if (kind === "expense") return code.startsWith("5");
    if (kind === "expense_credit") return code.startsWith("5") || code === "369300";
    if (kind === "revenue" || kind === "revenue_refund") return code.startsWith("3") && code !== "369300";
    if (kind === "adjustment") return code === "369300" || !/^[35]/.test(code);
    return false;
  }

  function revenueGroup(name) {
    if (/^(interest and other earnings|contributions and donations|pro shop sales|sale of fixed assets|state shared revenue \(other\))$/i.test(name)) {
      return {
        'interest and other earnings': 'Interest and Other Earnings',
        'contributions and donations': 'Contributions and Donations',
        'pro shop sales': 'Pro Shop Sales',
        'sale of fixed assets': 'Sale of Fixed Assets',
        'state shared revenue (other)': 'State Shared Revenue (Other)'
      }[name.toLowerCase()];
    }
    if (/^(state|federal)\s+grant\b/i.test(name)) return 'Grant Reimbursements';
    if (/^tourist development tax/i.test(name)) return 'Tourist Development Tax';
    if (/^general government fees$/i.test(name)) return 'General Government Fees';
    if (/^judgments? and (fines|fees)$/i.test(name)) return 'Judgments and Fines';
    if (/^physical environment (fees|revenue)/i.test(name)) return 'Physical Environment Revenue';
    if (/^ad valorem/i.test(name)) return 'Ad Valorem Taxes';
    return '';
  }

  function buildFilterCatalog(data) {
    const accounts = new Map();
    const excludedAccounts = new Set(["500000", "523004", "999997"]);
    (data.expenditures || []).forEach(row => {
      const code = String(row.Object_Code || "").trim();
      const name = code === "581001" ? "Aid to Government Agencies" : String(row.Object_Name || "").trim();
      if (code && name && !excludedAccounts.has(code) && !/unclassified|published final budget reconciliation/i.test(name)) {
        accounts.set(code, { name, group: "" });
      }
    });
    (data.revenues || []).forEach(row => {
      const code = String(row.Revenue_Code || "").trim();
      const name = String(row.Revenue_Name || "").trim();
      if (code && name && !/unclassified|published final budget reconciliation/i.test(name)) {
        accounts.set(code, { name, group: revenueGroup(name) });
      }
    });
    const historical = (data.expenseActualRows || []).concat(data.revenueActualRows || [])
      .filter(row => Number(row.year) >= FIRST_YEAR && Number(row.amount) !== 0)
      .map(row => ({ year: String(row.year), org: String(row.org || "").trim(), code: String(row.object || "").trim() }))
      .filter(row => row.org && row.code && !excludedAccounts.has(row.code));
    historical.forEach(row => {
      if (!accounts.has(row.code)) accounts.set(row.code, { name: row.code === "512007" ? "PTO Buyback" : "Historical Account", group: "" });
    });
    const departments = new Map();
    const departmentAccounts = new Map();
    (data.expenditures || []).concat(data.revenues || []).forEach(row => {
      const name = deptLabel(row.Dept_Name);
      const code = String(row.Object_Code || row.Revenue_Code || "").trim();
      if (!name || !code) return;
      if (!departmentAccounts.has(name)) departmentAccounts.set(name, new Set());
      departmentAccounts.get(name).add(code);
    });
    // PTO buyback is a historical salary account not separately budgeted
    // in the current sheet, but belongs with a department's salary codes.
    departmentAccounts.forEach(codes => { if (codes.has("512000")) codes.add("512007"); });
    // Revenue organization labels also include account groups such as Ad
    // Valorem Taxes. Keep the established department list, while using all
    // sources to find each department's current and historical org codes.
    const departmentLabels = new Set((data.expenditures || []).map(row => deptLabel(row.Dept_Name)));
    const excludedNames = new Set(["self insurance expense", "self insurance expenses", "bcc other uses contingency", "interfund group transfer out", "interfund group transfers out"]);
    (data.expenditures || []).concat(data.revenues || [], data.activities || []).forEach(row => {
      const name = deptLabel(row.Dept_Name);
      const code = String(row.Dept_Code || "").trim();
      const normalized = name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (!name || !departmentLabels.has(name) || excludedNames.has(normalized) || code.length < 6) return;
      if (!departments.has(name)) departments.set(name, new Set());
      departments.get(name).add(code);
      departments.get(name).add(code.slice(0, 6));
    });
    // Some org+account pairs are shared by different departments that are
    // told apart only by project code (e.g. Non-Profit Funding Program and
    // the Indigent Cremation Program both book to 00102014 / 583000). For
    // those pairs, a department's search is limited to its own project codes.
    const namesByPair = new Map();
    const projectsByDeptPair = new Map();
    (data.expenditures || []).forEach(row => {
      const name = deptLabel(row.Dept_Name);
      const org = String(row.Dept_Code || "").trim();
      const code = String(row.Object_Code || "").trim();
      if (!name || !org || !code) return;
      const pair = org + "|" + code;
      if (!namesByPair.has(pair)) namesByPair.set(pair, new Set());
      namesByPair.get(pair).add(name);
      const key = name + "|" + pair;
      if (!projectsByDeptPair.has(key)) projectsByDeptPair.set(key, new Set());
      projectsByDeptPair.get(key).add(String(row.Project_Code || "").trim());
    });
    const sharedPairs = new Set(Array.from(namesByPair).filter(([, names]) => names.size > 1).map(([pair]) => pair));
    return { accounts, historical, departments, departmentAccounts, sharedPairs, projectsByDeptPair };
  }

  function projectScope(departmentName, orgCodes, accountCode) {
    if (!filterCatalog || !departmentName || !accountCode) return null;
    const projects = new Set();
    let shared = false;
    orgCodes.forEach(org => accountCode.split(",").forEach(code => {
      const pair = org + "|" + code;
      if (!filterCatalog.sharedPairs.has(pair)) return;
      shared = true;
      (filterCatalog.projectsByDeptPair.get(departmentName + "|" + pair) || []).forEach(p => projects.add(p));
    }));
    return shared && projects.size ? Array.from(projects).sort() : null;
  }

  function matchingHistoricalAccounts(catalog, kind, year, codes) {
    const orgs = codes ? new Set(codes) : null;
    return catalog.historical.filter(row => row.year === year && accountMatchesType(row.code, kind) && (!orgs || orgs.has(row.org)));
  }

  // Constitutional officers keep their own books; the County's ledger only
  // shows its transfers to them, so they are left out of this list.
  const EXCLUDED_DEPARTMENTS = /^(walton county )?(sheriff|clerk of (the )?(circuit )?court|property appraiser|tax collector|supervisor of elections)/i;

  function departmentFilterOptions(catalog, kind, year) {
    const active = matchingHistoricalAccounts(catalog, kind, year);
    return Array.from(catalog.departments).filter(([name, codes]) => {
      if (EXCLUDED_DEPARTMENTS.test(name) || /^solid waste transfer$/i.test(name)) return false;
      const accounts = catalog.departmentAccounts.get(name) || new Set();
      return active.some(row => codes.has(row.org) && accounts.has(row.code));
    }).map(([name, codes]) => ({ value: Array.from(codes).sort().join(","), label: name }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  function accountFilterOptions(catalog, kind, year, codes, departmentName) {
    const grouped = new Map();
    const ownAccounts = departmentName ? catalog.departmentAccounts.get(departmentName) || new Set() : null;
    matchingHistoricalAccounts(catalog, kind, year, codes).forEach(row => {
      if (ownAccounts && !ownAccounts.has(row.code)) return;
      const account = catalog.accounts.get(row.code);
      const key = account.group || row.code;
      if (!grouped.has(key)) grouped.set(key, { label: account.group || formatAccountName(account.name), codes: new Set() });
      grouped.get(key).codes.add(row.code);
    });
    return Array.from(grouped.values()).map(entry => {
      const codes = Array.from(entry.codes).sort();
      return { value: codes.join(","), label: entry.label + (codes.length === 1 ? " — " + codes[0] : "") };
    }).sort((a, b) => a.value.localeCompare(b.value, undefined, { numeric: true }));
  }

  // Expense accounts roll up to the Chart of Accounts categories by their
  // first two digits, so a whole category can be searched at once.
  const EXPENSE_CATEGORIES = [
    ["Personnel Services", ["51", "52"]],
    ["Operating Expenditures", ["53", "54", "55"]],
    ["Capital Outlay", ["56"]],
    ["Debt Service", ["57"]],
    ["Grants and Aid", ["58"]],
    ["Other Uses", ["59"]]
  ];
  function withCategoryOptions(accounts) {
    const categories = EXPENSE_CATEGORIES.map(([label, prefixes]) => {
      const codes = [];
      accounts.forEach(item => item.value.split(",").forEach(code => {
        if (prefixes.includes(code.slice(0, 2))) codes.push(code);
      }));
      return { label: "All " + label, codes };
    }).filter(entry => entry.codes.length)
      .map(entry => ({ value: entry.codes.join(","), label: entry.label, group: "Whole category" }));
    if (!categories.length) return accounts;
    return categories.concat(accounts.map(item => Object.assign({}, item, { group: "Single account" })));
  }

  function setFilterOptions(select, placeholder, options, enabled) {
    select.innerHTML = "";
    const prompt = document.createElement("option");
    prompt.value = "";
    prompt.textContent = placeholder;
    prompt.disabled = true;
    prompt.selected = true;
    select.appendChild(prompt);
    const groups = new Map();
    options.forEach(item => {
      const option = document.createElement("option");
      option.value = item.value;
      option.textContent = item.label;
      if (!item.group) { select.appendChild(option); return; }
      if (!groups.has(item.group)) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = item.group;
        groups.set(item.group, optgroup);
        select.appendChild(optgroup);
      }
      groups.get(item.group).appendChild(option);
    });
    select.disabled = !enabled || !options.length;
  }

  function updateDependentFilters(changed) {
    const kind = $("#txnType").value;
    const yearSelect = $("#txnYear");
    const departmentSelect = $("#txnDept");
    const accountSelect = $("#txnAccount");
    if (!changed || changed === "txnType") {
      setFilterOptions(yearSelect, "Select fiscal year", availableYears().map(y => ({ value: y, label: "FY " + y })), !!kind);
    }
    const year = yearSelect.value;
    const revenue = isRevenueKind(kind);
    departmentSelect.closest(".wc-txn-field").hidden = revenue;
    if (revenue) {
      if (!changed || changed === "txnType" || changed === "txnYear") {
        departmentSelect.value = "";
        departmentSelect.disabled = true;
        const accounts = filterCatalog && year ? accountFilterOptions(filterCatalog, kind, year, null, null) : [];
        setFilterOptions(accountSelect, accounts.length || !year ? "Select account" : "No accounts for this selection", accounts, !!filterCatalog && !!year);
      }
      updateSearchButton();
      return;
    }
    if (!changed || changed === "txnType" || changed === "txnYear") {
      const departments = filterCatalog && kind && year ? departmentFilterOptions(filterCatalog, kind, year) : [];
      setFilterOptions(departmentSelect, departments.length || !kind || !year ? "Select department or program" : "None for this selection", departments, !!filterCatalog && !!kind && !!year);
    }
    const codes = departmentSelect.value ? departmentSelect.value.split(",").filter(Boolean) : [];
    if (!changed || ["txnType", "txnYear", "txnDept"].includes(changed)) {
      const single = filterCatalog && kind && year && codes.length ? accountFilterOptions(filterCatalog, kind, year, codes, departmentSelect.selectedOptions[0]?.textContent) : [];
      const accounts = kind === "expense" ? withCategoryOptions(single) : single;
      setFilterOptions(accountSelect, accounts.length || !codes.length ? "Select account" : "No accounts for this selection", accounts, !!filterCatalog && codes.length > 0);
    }
    updateSearchButton();
  }

  function clearSearchResults() {
    searchRequestId += 1;
    currentPage = 0;
    lastRows = [];
    lastCount = 0;
    $("#txnResults").innerHTML = "";
    $("#txnResults").setAttribute("aria-busy", "false");
    $("#txnPagination").hidden = true;
    $("#txnDownloadAll").disabled = true;
    $("#txnResultsToolbar").hidden = true;
    $("#txnStatus").textContent = FILTER_PROMPT;
  }

  async function populateDepartmentOptions() {
    try {
      const data = await window.WCBudgetData.loadBudgetData();
      const candidates = new Map();
      (data.activities || []).concat(data.expenditures || [], data.revenues || []).forEach(row => {
        const code = String(row.Dept_Code || "").trim();
        const name = deptLabel(row.Dept_Name);
        if (!code || !name) return;
        if (!departmentNames.has(code)) departmentNames.set(code, name);
        const shortCode = code.slice(0, 6);
        if (!candidates.has(shortCode)) candidates.set(shortCode, new Set());
        candidates.get(shortCode).add(name);
      });
      candidates.forEach((names, code) => {
        if (!departmentNames.has(code) && names.size === 1) departmentNames.set(code, Array.from(names)[0]);
      });
      filterCatalog = buildFilterCatalog(data);
      const newest = filterCatalog.historical.reduce((max, row) => Math.max(max, Number(row.year) || 0), 0);
      if (newest > lastYear) {
        lastYear = newest;
        refreshYearLists();
        if ($("#txnType").value) updateDependentFilters("txnType");
      }
      updateDependentFilters("txnYear");
    } catch (error) {
      $("#txnStatus").textContent = "Department, program, and account lists could not load. Reload this page to try again.";
    }
  }

  function refreshYearLists() {
    document.querySelectorAll("[data-txn-last-year]").forEach(el => { el.textContent = String(lastYear); });
    const vendorYear = $("#vendorYear");
    const chosen = vendorYear.value;
    vendorYear.innerHTML = '<option value="">All years</option>' + availableYears().map(y => '<option value="' + y + '">FY ' + y + "</option>").join("");
    vendorYear.value = chosen;
    renderBulkDownloads();
  }

  function initTabs() {
    const tabs = Array.from(document.querySelectorAll("[data-txn-tab]"));
    if (!tabs.length) return;
    const keys = tabs.map(t => t.dataset.txnTab);
    function select(key, updateHash) {
      if (!keys.includes(key)) key = keys[0];
      tabs.forEach(tab => {
        const on = tab.dataset.txnTab === key;
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
      });
      document.querySelectorAll("[data-txn-panel]").forEach(panel => { panel.hidden = panel.dataset.txnPanel !== key; });
      if (updateHash) history.replaceState(null, "", key === keys[0] ? location.pathname + location.search : "#" + key);
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(tab.dataset.txnTab, true));
      tab.addEventListener("keydown", event => {
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        tabs[next].focus();
        select(tabs[next].dataset.txnTab, true);
      });
    });
    window.addEventListener("hashchange", () => select(location.hash.slice(1), false));
    select(location.hash.slice(1), false);
  }

  function init() {
    initTabs();
    refreshYearLists();
    $("#vendorYear").value = String(lastYear);
    $("#vendorForm").addEventListener("submit", event => { event.preventDefault(); runVendorSearch(); });
    $("#vendorYear").addEventListener("change", () => { if ($("#vendorKeyword").value.trim()) runVendorSearch(); });
    $("#vendorResults").addEventListener("click", event => {
      if (event.target.closest("[data-vendor-more]")) {
        vendorsShown += VENDORS_STEP;
        renderVendors(vendorRows);
        return;
      }
      const button = event.target.closest("[data-vendor-index]");
      if (button) showVendorPayments(vendorRows[Number(button.dataset.vendorIndex)]);
    });
    $("#txnVendorClear").addEventListener("click", () => { clearVendor(); clearSearchResults(); });
    $("#txnDownloadAll").addEventListener("click", downloadAllResults);
    $("#txnBulk").addEventListener("click", event => {
      const button = event.target.closest("[data-bulk-year]");
      if (!button) return;
      const year = button.dataset.bulkYear;
      runExport({ year }, "walton-county-transactions-fy" + year + "-all.csv", $("#txnBulkStatus"), button);
    });
    $("#txnFilters").addEventListener("change", event => {
      if (event.target.id === "txnSort") return;
      clearVendor();
      clearSearchResults();
      updateDependentFilters(event.target.id);
    });
    updateDependentFilters();
    $("#txnFilters").addEventListener("submit", (event) => {
      event.preventDefault();
      runSearch(true);
    });
    $("#txnReset").addEventListener("click", () => {
      clearVendor();
      $("#txnFilters").reset();
      clearSearchResults();
      updateDependentFilters();
      $("#txnType").focus();
    });
    $("#txnSort").addEventListener("change", () => runSearch(true));
    $("#txnPrev").addEventListener("click", () => {
      if (currentPage > 0) {
        currentPage -= 1;
        runSearch(false);
        window.scrollTo({ top: $("#txnFilters").offsetTop - 100, behavior: "smooth" });
      }
    });
    $("#txnNext").addEventListener("click", () => {
      currentPage += 1;
      runSearch(false);
      window.scrollTo({ top: $("#txnFilters").offsetTop - 100, behavior: "smooth" });
    });

    populateDepartmentOptions();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
