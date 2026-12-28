/* FY 2028 budget request status (fy2028-request-status.html).
   Reads one summary line per department from the budget request Apps
   Script (action "status", OMB status code) and shows who has not started,
   who is working on a draft, and who has submitted. */
(function () {
  "use strict";
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbxdv8syVahi_A5nfC2QLzBxvOcbbf334LkCP8KG22RK7O5K0i7tafX6MHsMrD85Gu-z3w/exec";
  var CODE_KEY = "wc-omb-status-code";
  // Departments that complete a request form (Provision.gs list with a
  // department page). Tourism pages split into offices, each its own request
  // (saved under "<page>-<office slug>"), shown as rows under the page.
  // Grouped the same way as the Department Explorer (budget-data.js
  // BOARD_DEPARTMENT_ROLLUP_NAMES). Group entries are either offices of one
  // page ([office name as in the budget data, ?office= value]) or whole
  // pages ([name, (unused), request key = page slug, page slug, tab]).
  var DEPARTMENTS = [
    ["board-of-county-commissioners", "Board of County Commissioners"],
    ["building-department", "Building"],
    ["building-construction-and-maintenance", "Building Construction & Maintenance"],
    ["code-compliance", "Code Compliance"],
    ["county-administration-offices", "County Administration Offices", [
      ["County Administration", "", "county-administration", "county-administration", "submitted"],
      ["Human Resources", "", "human-resources", "human-resources", "submitted"],
      ["Extension Office", "", "extension-office", "extension-office", "submitted"],
      ["Geographic Info Systems", "", "geographic-info-systems", "geographic-info-systems", "submitted"],
      ["Housing & Urban Development", "", "housing-and-urban-development", "housing-and-urban-development", "submitted"],
      ["Libraries", "", "libraries", "libraries", "submitted"],
      ["Probation", "", "probation", "probation", "submitted"],
      ["Veteran Services", "", "veteran-services", "veteran-services", "submitted"]
    ]],
    ["emergency-management", "Emergency Management"],
    ["engineering", "Engineering Department", [
      ["Engineering Department", "", "engineering-department", "engineering-department", "submitted"],
      ["Mossy Head Wastewater Treatment Facility", "", "mossy-head-wastewater-treatment-facility", "mossy-head-wastewater-treatment-facility", "submitted"]
    ]],
    ["environmental-services", "Environmental Services", [
      ["Environmental Resources", "", "environmental-resources", "environmental-resources", "submitted"],
      ["Solid Waste", "", "solid-waste", "solid-waste", "submitted"],
      ["Mosquito Control", "", "mosquito-control", "mosquito-control", "submitted"],
      ["Soil Conservation", "", "soil-conservation", "soil-conservation", "submitted"]
    ]],
    ["office-of-management-and-budget", "Office of Management and Budget"],
    ["office-of-the-county-attorney", "Office of the County Attorney"],
    ["parks-and-recreation", "Parks & Recreation", [
      ["Recreation", "", "recreation", "recreation", "submitted"],
      ["Eagle Springs Golf and Recreation Center", "", "eagle-springs-golf-and-recreation-center", "eagle-springs-golf-and-recreation-center", "submitted"],
      ["Eagle Springs Grill", "", "eagle-springs-grill", "eagle-springs-grill", "submitted"]
    ]],
    ["planning", "Planning"],
    ["public-works", "Public Works"],
    ["purchasing", "Purchasing"],
    ["tourism-administration", "Tourism Administration", [
      ["Tourism Administration", "tourism-administration"],
      ["Marketing", "marketing"],
      ["Sales and Visitors Center", "sales-and-visitor-center"],
      ["Communications", "communications"],
      ["North Walton Tourist Development Tax", "north-walton"],
      ["Lifeguard Services", "", "tourism-lifeguard-services-and-beach-safety", "tourism-lifeguard-services-and-beach-safety", "submitted"],
      ["Beach Safety", "", "tourism-beach-safety", "tourism-beach-safety", "submitted"]
    ]],
    ["tourism-beach-operations", "Beach Operations", [
      ["Beach Operations", ""],
      ["Beach Renourishment", ""],
      ["Beach Tram", "beach-tram"]
    ]],
    // Entered by OMB on each page's OMB Budget Entry tab. Entries:
    // [name, (unused), request key = page slug, page slug].
    ["constitutional-officers", "Constitutional Officers", [
      ["Clerk of Courts & County Comptroller", "", "clerk-of-courts-and-county-comptroller", "clerk-of-courts-and-county-comptroller"],
      ["Property Appraiser", "", "property-appraiser", "property-appraiser"],
      ["Sheriff's Office", "", "sheriffs-office", "sheriffs-office"],
      ["Supervisor of Elections", "", "supervisor-of-elections", "supervisor-of-elections"],
      ["Tax Collector", "", "tax-collector", "tax-collector"]
    ], "OMB enters these budgets"],
    ["other-agencies", "Other Agencies", [
      ["Circuit Court", "", "circuit-court", "circuit-court"],
      ["County Court", "", "county-court", "county-court"],
      ["Court Technology & Innovations", "", "court-technology-and-innovations", "court-technology-and-innovations"],
      ["DeFuniak Springs CRA", "", "defuniak-springs-cra", "defuniak-springs-cra"],
      ["E911 Fund", "", "e911-fund", "e911-fund"],
      ["Guardian Ad Litem", "", "guardian-ad-litem", "guardian-ad-litem"],
      ["Medical Examiner", "", "medical-examiner", "medical-examiner"],
      ["Municipal Service Benefit Unit Fund", "", "municipal-service-benefit-unit-fund", "municipal-service-benefit-unit-fund"],
      ["Non-Profit Funding Program", "", "non-profit-funding-program", "non-profit-funding-program"],
      ["Other Agency Funding", "", "other-agency-funding", "other-agency-funding"],
      ["Public Defender", "", "public-defender", "public-defender"],
      ["South Walton Fire & State Control", "", "south-walton-fire-and-state-control", "south-walton-fire-and-state-control"],
      ["State Attorney", "", "state-attorney", "state-attorney"],
      ["State-Required Health & Human Services", "", "statutory-and-other-agency-funding", "statutory-and-other-agency-funding"],
      ["Walton County Health Department", "", "walton-county-health-department", "walton-county-health-department"]
    ], "OMB enters these budgets"]
  ];
  var STATUS_ORDER = { "Not started": 0, "Draft": 1, "Submitted": 2 };

  // The FY 2028 landing page lists the same requests, without their status.
  window.wcBudgetRequestEndpoint = ENDPOINT;
  window.wcBudgetRequestList = function () { return merge([]); };
  var root = document.querySelector("[data-request-status]");
  // The Board presentation section shares this sheet and code.
  if (window.startBoardWorkshop && document.querySelector("[data-board-workshop]")) {
    window.startBoardWorkshop({endpoint: ENDPOINT, codeKey: CODE_KEY, merge: merge});
  }
  if (!root) return;
  var CODE_PAGE = "fy2028-budget-requests.html?status";
  var RESULT_KEY = "wc-omb-status-result";
  var retry = root.querySelector("[data-rs-retry]");
  var message = root.querySelector("[data-rs-message]");
  var board = root.querySelector("[data-rs-board]");
  var rows = [];
  var checkedAt = "";
  var filter = "all";
  var openGroups = {};
  var sort = { key: "status", dir: -1 };

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function money(value) {
    var n = typeof value === "number" ? value : Number(String(value || "").replace(/[^0-9.-]/g, ""));
    return value === "" || value == null || !isFinite(n) ? "—" : "$" + Math.round(n).toLocaleString("en-US");
  }
  function when(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d)) return "—";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " · " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  function day(iso) {
    var d = new Date(iso);
    return !iso || isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  function officeSlug(name) { return String(name || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function num(value) { return Number(String(value || "").replace(/[^0-9.-]/g, "")) || 0; }

  // Every request opens on the request page, which loads its form ("form" is
  // the department page that supplies the budget data).
  function requestHref(key) { return "fy2028-budget-requests.html?request=" + encodeURIComponent(key); }

  // One entry per request (each office counts as its own request). Offices
  // carry the page they belong to in "group".
  function merge(requests) {
    var byKey = {};
    requests.forEach(function (r) { byKey[r.key] = r; });
    var used = {};
    var list = [];
    var make = function (key, name, extra) {
      used[key] = true;
      var r = Object.assign({ key: key, status: "Not started" }, byKey[key] || {}, extra, { department: name });
      if (STATUS_ORDER[r.status] == null) r.status = "Draft";
      return r;
    };
    DEPARTMENTS.forEach(function (d) {
      if (!d[2]) { list.push(make(d[0], d[1], { href: requestHref(d[0]), form: d[0] + ".html" })); return; }
      d[2].forEach(function (office, index) {
        // Offices of a page, or (with their own key) whole offices OMB enters.
        var key = office[2] || d[0] + "-" + officeSlug(office[0]);
        var form = office[3] ? office[3] + ".html"
          : d[0] + ".html?" + (office[1] ? "office=" + office[1] + "&" : "") + "requestOffice=" + officeSlug(office[0]);
        list.push(make(key, office[0], { group: d[0], groupName: d[1], groupNote: d[3] || "", order: index, href: requestHref(key), form: form }));
      });
    });
    // Requests saved under a key this list doesn't know still show.
    requests.forEach(function (r) {
      if (used[r.key]) return;
      var parent = DEPARTMENTS.find(function (d) { return r.key.indexOf(d[0] + "-") === 0 || r.key === d[0]; });
      list.push(make(r.key, r.department || r.key, parent && parent[2] ? { group: parent[0], groupName: parent[1], order: 99, href: "" } : { href: "" }));
    });
    return list;
  }

  // A page split into offices, summarized from its offices.
  function summary(group) {
    var kids = group.children;
    var started = kids.filter(function (r) { return r.status !== "Not started"; });
    var submitted = kids.filter(function (r) { return r.status === "Submitted"; }).length;
    var withTarget = kids.filter(function (r) { return r.reductions && r.reductions.target; });
    return {
      department: group.name, key: group.key, note: group.note, isGroup: true,
      status: submitted === kids.length ? "Submitted" : started.length ? "Draft" : "Not started",
      submitted: submitted, count: kids.length,
      totalRequested: started.length ? started.reduce(function (sum, r) { return sum + num(r.totalRequested); }, 0) : "",
      ombRecommended: kids.some(function (r) { return r.ombRecommended !== "" && r.ombRecommended != null; }) ? kids.reduce(function (sum, r) { return sum + num(r.ombRecommended); }, 0) : "",
      totalRevenue: started.some(function (r) { return r.totalRevenue !== "" && r.totalRevenue != null; }) ? started.reduce(function (sum, r) { return sum + num(r.totalRevenue); }, 0) : "",
      reductions: withTarget.length ? { identified: withTarget.reduce(function (sum, r) { return sum + (r.reductions.identified || 0); }, 0), target: withTarget.reduce(function (sum, r) { return sum + r.reductions.target; }, 0) } : null,
      updatedAt: kids.reduce(function (latest, r) { return r.updatedAt && r.updatedAt > latest ? r.updatedAt : latest; }, ""),
      readiness: kids.reduce(function (sum, r) { return sum + (r.status === "Submitted" ? 1 : r.progress && r.progress.total ? r.progress.ready / r.progress.total : 0); }, 0) / kids.length
    };
  }

  function sorted(list) {
    var dir = sort.dir;
    var value = function (r) {
      var readiness = r.isGroup ? r.readiness : r.status === "Submitted" ? 1 : r.progress && r.progress.total ? r.progress.ready / r.progress.total : 0;
      if (sort.key === "department") return r.department.toLowerCase();
      if (sort.key === "total") return num(r.totalRequested);
      if (sort.key === "revenue") return num(r.totalRevenue);
      if (sort.key === "omb") return num(r.ombRecommended);
      if (sort.key === "updated") return r.updatedAt || "";
      return STATUS_ORDER[r.status] * 10 + readiness;
    };
    return list.slice().sort(function (a, b) {
      var x = value(a), y = value(b);
      if (x < y) return -dir;
      if (x > y) return dir;
      return a.department.localeCompare(b.department);
    });
  }

  // Status, and for work in progress how far along it is.
  function statusCell(r) {
    var chip = '<span class="wc-rs-chip is-' + r.status.toLowerCase().replace(/\s+/g, "-") + '">' + (r.isGroup && r.status === "Draft" ? "In progress" : r.status) + '</span>';
    if (r.status !== "Draft") return chip;
    var bar = function (share) { return '<span class="wc-rs-bar"><span style="width:' + Math.round(share * 100) + '%"></span></span>'; };
    if (r.isGroup) return chip + bar(r.readiness) + '<span class="wc-rs-detail">' + r.submitted + ' of ' + r.count + ' submitted</span>';
    if (!r.progress || !r.progress.total) return chip;
    return chip + bar(r.progress.ready / r.progress.total) + (r.progress.attention && r.progress.attention.length
      ? '<details class="wc-rs-detail"><summary>' + r.progress.ready + ' of ' + r.progress.total + ' sections done</summary><ul>' + r.progress.attention.map(function (section) { return '<li>' + esc(section) + '</li>'; }).join("") + '</ul></details>'
      : '<span class="wc-rs-detail">' + r.progress.ready + ' of ' + r.progress.total + ' sections done</span>');
  }
  function activityCell(r) {
    if (!r.isGroup && r.status === "Submitted" && day(r.submittedAt)) return 'Submitted ' + esc(day(r.submittedAt)) + (r.preparedBy ? '<small class="wc-rs-id">by ' + esc(r.preparedBy) + '</small>' : "");
    return day(r.updatedAt) ? 'Saved ' + esc(day(r.updatedAt)) : '<span class="wc-rs-muted">—</span>';
  }
  function reductionCell(r) {
    if (!r.reductions || !r.reductions.target) return '<span class="wc-rs-muted">—</span>';
    var met = r.reductions.identified >= r.reductions.target;
    return '<span class="' + (met ? "wc-rs-met" : "wc-rs-short") + '">' + money(r.reductions.identified) + '</span><small class="wc-rs-id">Goal ' + money(r.reductions.target) + '</small>';
  }

  function render() {
    var counts = { all: rows.length, "Not started": 0, Draft: 0, Submitted: 0 };
    rows.forEach(function (r) { counts[r.status]++; });
    // OMB's column shows once OMB has recommended an amount for any request.
    var hasOmb = rows.some(function (r) { return r.ombRecommended !== "" && r.ombRecommended != null; });
    // Departments, with each office-based page as one entry holding its
    // offices. The filter applies to requests (offices), so a page shows
    // with just the offices that match.
    var matches = function (r) { return filter === "all" || r.status === filter; };
    var groups = {};
    var entries = [];
    rows.forEach(function (r) {
      if (!r.group) { if (matches(r)) entries.push(r); return; }
      var g = groups[r.group];
      if (!g) {
        g = groups[r.group] = { key: r.group, name: r.groupName, note: r.groupNote, children: [] };
      }
      g.children.push(r);
    });
    Object.keys(groups).forEach(function (key) {
      var g = groups[key];
      var shownKids = g.children.filter(matches).sort(function (a, b) { return a.order - b.order; });
      if (!shownKids.length) return;
      var entry = summary(g);
      entry.kids = shownKids;
      entries.push(entry);
    });
    var shown = sorted(entries);
    // Total of the requests in this view (every office counted once).
    var totalRowHtml = function () {
      var shownRows = rows.filter(matches);
      var started = shownRows.filter(function (r) { return r.status !== "Not started"; });
      var sum = function (field) { return started.reduce(function (total, r) { return total + num(r[field]); }, 0); };
      var target = shownRows.reduce(function (total, r) { return total + (r.reductions && r.reductions.target || 0); }, 0);
      var identified = shownRows.reduce(function (total, r) { return total + (r.reductions && r.reductions.identified || 0); }, 0);
      return '<tfoot><tr class="wc-rs-total wc-table-total-row"><th scope="row">Total</th><td></td>' +
        '<td class="num">' + money(sum("totalRequested")) + '</td><td class="num">' + money(sum("totalRevenue")) + '</td>' +
        (hasOmb ? '<td class="num">' + money(shownRows.reduce(function (total, r) { return total + num(r.ombRecommended); }, 0)) + '</td>' : "") +
        '<td class="num">' + reductionCell({ reductions: { identified: identified, target: target } }) + '</td><td></td></tr></tfoot>';
    };
    var name = function (r, open) {
      if (r.isGroup) return '<button type="button" class="wc-rs-toggle" data-rs-group="' + esc(r.key) + '" aria-expanded="' + open + '"' + (filter === "all" ? "" : " disabled") + '>' + esc(r.department) + '</button>' +
        '<small class="wc-rs-offices">' + r.count + ' offices' + (r.note ? ' · ' + esc(r.note) : "") + '</small>';
      return r.href ? '<a href="' + esc(r.href) + '" target="_blank" rel="noopener">' + esc(r.department) + '</a>' : esc(r.department);
    };
    var rowHtml = function (r, sub, open) {
      var amount = function (value) { return '<td class="num">' + esc(money(value)) + '</td>'; };
      var begun = r.status !== "Not started";
      return '<tr class="' + (r.isGroup ? "wc-rs-group" : sub ? "wc-rs-sub" : "") + '"><th scope="row">' + name(r, open) + '</th>' +
        '<td class="wc-rs-status">' + statusCell(r) + '</td>' + amount(begun ? r.totalRequested : "") + amount(begun ? r.totalRevenue : "") + (hasOmb ? amount(r.ombRecommended) : "") +
        '<td class="num">' + reductionCell(r) + '</td><td>' + activityCell(r) + '</td></tr>';
    };
    var head = function (key, label, cls) {
      var active = sort.key === key;
      return '<th scope="col"' + (cls ? ' class="' + cls + '"' : "") + ' aria-sort="' + (active ? (sort.dir > 0 ? "ascending" : "descending") : "none") + '"><button type="button" data-rs-sort="' + key + '">' + label + (active ? (sort.dir > 0 ? " ▲" : " ▼") : "") + '</button></th>';
    };
    board.innerHTML =
      '<div class="wc-rs-toolbar">' +
        '<div class="wc-click-through-tabs wc-rs-filters" aria-label="Filter by status">' +
          [["all", "All"], ["Not started", "Not started"], ["Draft", "Drafts"], ["Submitted", "Submitted"]].map(function (f) {
            return '<button type="button" data-rs-filter="' + esc(f[0]) + '" aria-selected="' + (filter === f[0]) + '">' + f[1] + ' <span>' + counts[f[0]] + '</span></button>';
          }).join("") +
        '</div>' +
        '<div class="wc-rs-refresh"><span>Updated ' + esc(when(checkedAt)) + '</span><button type="button" class="wc-request-secondary" data-rs-refresh>Refresh</button></div>' +
      '</div>' +
      '<div class="wc-data-table-scroll"><table class="wc-data-table wc-rs-table"><thead><tr>' +
        head("department", "Department") + head("status", "Status") +
        head("total", "FY 2028 request", "num") + head("revenue", "FY 2028 revenue", "num") + (hasOmb ? head("omb", "OMB recommended", "num") : "") + '<th scope="col" class="num">10% reductions</th>' + head("updated", "Last activity") +
        '</tr></thead><tbody>' +
        (shown.length ? shown.map(function (r) {
          var open = r.isGroup && (filter !== "all" || !!openGroups[r.key]);
          return rowHtml(r, false, open) + (open ? r.kids.map(function (kid) { return rowHtml(kid, true); }).join("") : "");
        }).join("") : '<tr><td colspan="' + (hasOmb ? 7 : 6) + '" class="wc-rs-empty">No departments in this view.</td></tr>') +
      '</tbody>' + totalRowHtml() + '</table></div>';
    board.hidden = false;
  }

  async function load(code) {
    message.textContent = board.hidden ? "Loading requests…" : "";
    retry.hidden = true;
    try {
      var response = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ action: "status", code: code }), signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error("The budget sheet could not be reached.");
      var result = await response.json();
      if (!result.success) {
        // A code that no longer works is asked for again.
        sessionStorage.removeItem(CODE_KEY);
        throw new Error(result.error || "The budget sheet could not list the requests.");
      }
      show(result);
    } catch (error) {
      if (!board.hidden) render();
      message.textContent = error.name === "TimeoutError" ? "The budget sheet took too long to answer." : error.name === "TypeError" ? "The budget sheet could not be reached." : error.message;
      retry.hidden = false;
    }
  }
  function show(result) {
    rows = merge(result.requests || []);
    checkedAt = result.checkedAt || new Date().toISOString();
    message.textContent = "";
    render();
  }

  retry.addEventListener("click", start);
  board.addEventListener("click", function (event) {
    var f = event.target.closest("[data-rs-filter]");
    if (f) { filter = f.dataset.rsFilter; render(); return; }
    var s = event.target.closest("[data-rs-sort]");
    if (s) {
      var key = s.dataset.rsSort;
      sort = sort.key === key ? { key: key, dir: -sort.dir } : { key: key, dir: key === "updated" || key === "total" ? -1 : 1 };
      render();
      var again = board.querySelector('[data-rs-sort="' + key + '"]');
      if (again) again.focus();
      return;
    }
    var g = event.target.closest("[data-rs-group]");
    if (g) {
      openGroups[g.dataset.rsGroup] = !openGroups[g.dataset.rsGroup];
      render();
      board.querySelector('[data-rs-group="' + g.dataset.rsGroup + '"]').focus();
      return;
    }
    var refresh = event.target.closest("[data-rs-refresh]");
    if (refresh) { refresh.disabled = true; refresh.textContent = "Refreshing…"; start(); }
  });
  function start() {
    var code = sessionStorage.getItem(CODE_KEY);
    if (code) load(code); else location.replace(CODE_PAGE);
  }
  // Arriving from the code popup: use the answer it already has.
  var ready = sessionStorage.getItem(RESULT_KEY);
  sessionStorage.removeItem(RESULT_KEY);
  if (ready && sessionStorage.getItem(CODE_KEY)) show(JSON.parse(ready)); else start();
})();
