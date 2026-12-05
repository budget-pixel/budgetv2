/* OMB's internal FY 2028 budget request status page.
   Reads one summary line per department from the budget request Apps
   Script (action "status", OMB status code) and shows who has not started,
   who is working on a draft, and who has submitted. */
(function () {
  "use strict";
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbz1TrwBLrLKp_MA99cdk8cstmMy8R3t4ACYJz1EJQL5Bpe1o04f8FRDdeePXgXAO-VxBg/exec";
  var CODE_KEY = "wc-omb-status-code";
  // Departments that complete a request form (Provision.gs list with a
  // department page). Tourism pages split into offices, each its own request.
  var DEPARTMENTS = [
    ["building-construction-and-maintenance", "Building Construction and Maintenance"],
    ["building-department", "Building Department"],
    ["code-compliance", "Code Compliance"],
    ["county-administration", "County Administration Offices"],
    ["eagle-springs-golf-and-recreation-center", "Eagle Springs Golf and Recreation Center"],
    ["eagle-springs-grill", "Eagle Springs Grill"],
    ["emergency-management", "Emergency Management"],
    ["engineering-department", "Engineering Department"],
    ["environmental-resources", "Environmental Resources"],
    ["extension-office", "Extension Office"],
    ["geographic-info-systems", "Geographic Info Systems"],
    ["housing-and-urban-development", "Housing & Urban Development"],
    ["human-resources", "Human Resources"],
    ["libraries", "Libraries"],
    ["mosquito-control", "Mosquito Control"],
    ["mossy-head-wastewater-treatment-facility", "Mossy Head Wastewater Treatment Facility"],
    ["office-of-management-and-budget", "Office of Management and Budget"],
    ["office-of-the-county-attorney", "Office of the County Attorney"],
    ["planning", "Planning"],
    ["probation", "Probation"],
    ["public-works", "Public Works"],
    ["purchasing", "Purchasing"],
    ["recreation", "Recreation"],
    ["soil-conservation", "Soil Conservation"],
    ["solid-waste", "Solid Waste"],
    ["tourism-administration", "Tourism Administration"],
    ["tourism-beach-operations", "Tourism Beach Operations"],
    ["tourism-lifeguard-services-and-beach-safety", "Tourism Lifeguard Services and Beach Safety"],
    ["veteran-services", "Veteran Services"]
  ];
  var STATUS_ORDER = { "Not started": 0, "Draft": 1, "Submitted": 2 };

  var root = document.querySelector("[data-request-status]");
  if (!root) return;
  var unlock = root.querySelector("[data-rs-unlock]");
  var message = root.querySelector("[data-rs-message]");
  var board = root.querySelector("[data-rs-board]");
  var codeInput = unlock.querySelector("input");
  var rows = [];
  var checkedAt = "";
  var filter = "all";
  var sort = { key: "status", dir: 1 };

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
  function pageHref(key) {
    var base = DEPARTMENTS.find(function (d) { return key === d[0] || key.indexOf(d[0] + "-") === 0; });
    return base ? base[0] + ".html" : "";
  }

  function merge(requests) {
    var list = requests.map(function (r) { return Object.assign({}, r); });
    DEPARTMENTS.forEach(function (d) {
      var has = requests.some(function (r) { return r.key === d[0] || r.key.indexOf(d[0] + "-") === 0; });
      if (!has) list.push({ key: d[0], department: d[1], status: "Not started" });
    });
    list.forEach(function (r) {
      if (!r.department) {
        var base = DEPARTMENTS.find(function (d) { return d[0] === r.key; });
        r.department = base ? base[1] : r.key;
      }
      if (STATUS_ORDER[r.status] == null) r.status = "Draft";
    });
    return list;
  }

  function sorted(list) {
    var dir = sort.dir;
    var value = function (r) {
      if (sort.key === "department") return r.department.toLowerCase();
      if (sort.key === "progress") return r.status === "Submitted" ? 2 : r.progress && r.progress.total ? r.progress.ready / r.progress.total : -1;
      if (sort.key === "total") return Number(String(r.totalRequested || "").replace(/[^0-9.-]/g, "")) || 0;
      if (sort.key === "updated") return r.updatedAt || "";
      return STATUS_ORDER[r.status] * 10 + (r.progress && r.progress.total ? r.progress.ready / r.progress.total : 0);
    };
    return list.slice().sort(function (a, b) {
      var x = value(a), y = value(b);
      if (x < y) return -dir;
      if (x > y) return dir;
      return a.department.localeCompare(b.department);
    });
  }

  function progressCell(r) {
    if (r.status === "Submitted") return '<span class="wc-rs-progress-text">Submitted</span><span class="wc-rs-bar is-done"><span style="width:100%"></span></span>';
    if (!r.progress || !r.progress.total) return '<span class="wc-rs-muted">' + (r.status === "Not started" ? "—" : "Saved before progress tracking") + '</span>';
    var pct = Math.round(r.progress.ready / r.progress.total * 100);
    return '<span class="wc-rs-progress-text">' + r.progress.ready + ' of ' + r.progress.total + ' sections · ' + pct + '%</span>' +
      '<span class="wc-rs-bar"><span style="width:' + pct + '%"></span></span>' +
      (r.progress.attention && r.progress.attention.length ? '<span class="wc-rs-attention">Open: ' + esc(r.progress.attention.join(", ")) + '</span>' : "");
  }
  function reductionCell(r) {
    if (!r.reductions || !r.reductions.target) return '<span class="wc-rs-muted">—</span>';
    var met = r.reductions.identified >= r.reductions.target;
    return '<span class="' + (met ? "wc-rs-met" : "wc-rs-short") + '">' + money(r.reductions.identified) + '</span><span class="wc-rs-muted"> of ' + money(r.reductions.target) + '</span>';
  }

  function render() {
    var counts = { all: rows.length, "Not started": 0, Draft: 0, Submitted: 0 };
    rows.forEach(function (r) { counts[r.status]++; });
    var submittedTotal = rows.filter(function (r) { return r.status === "Submitted"; }).reduce(function (sum, r) { return sum + (Number(String(r.totalRequested || "").replace(/[^0-9.-]/g, "")) || 0); }, 0);
    var shown = sorted(rows.filter(function (r) { return filter === "all" || r.status === filter; }));
    var head = function (key, label, cls) {
      var active = sort.key === key;
      return '<th scope="col"' + (cls ? ' class="' + cls + '"' : "") + ' aria-sort="' + (active ? (sort.dir > 0 ? "ascending" : "descending") : "none") + '"><button type="button" data-rs-sort="' + key + '">' + label + (active ? (sort.dir > 0 ? " ▲" : " ▼") : "") + '</button></th>';
    };
    board.innerHTML =
      '<div class="wc-rs-tiles">' +
        '<div class="wc-rs-tile"><span>Submitted</span><strong>' + counts.Submitted + ' of ' + rows.length + '</strong><small>' + money(submittedTotal) + ' requested</small></div>' +
        '<div class="wc-rs-tile"><span>Drafts in progress</span><strong>' + counts.Draft + '</strong><small>Saved to the budget sheet</small></div>' +
        '<div class="wc-rs-tile"><span>Not started</span><strong>' + counts["Not started"] + '</strong><small>No draft saved yet</small></div>' +
      '</div>' +
      '<div class="wc-rs-toolbar">' +
        '<div class="wc-click-through-tabs wc-rs-filters" aria-label="Filter by status">' +
          [["all", "All"], ["Not started", "Not started"], ["Draft", "Drafts"], ["Submitted", "Submitted"]].map(function (f) {
            return '<button type="button" data-rs-filter="' + esc(f[0]) + '" aria-selected="' + (filter === f[0]) + '">' + f[1] + ' <span>' + counts[f[0]] + '</span></button>';
          }).join("") +
        '</div>' +
        '<div class="wc-rs-refresh"><span>Checked ' + esc(when(checkedAt)) + '</span><button type="button" class="wc-request-secondary" data-rs-refresh>Refresh</button></div>' +
      '</div>' +
      '<div class="wc-data-table-wrap"><table class="wc-data-table wc-rs-table"><thead><tr>' +
        head("department", "Department") + head("status", "Status") + head("progress", "Progress") +
        head("total", "FY 2028 request", "num") + '<th scope="col" class="num">10% reductions</th>' + head("updated", "Last saved") +
        '<th scope="col">Submitted</th></tr></thead><tbody>' +
        (shown.length ? shown.map(function (r) {
          var href = pageHref(r.key);
          return '<tr><th scope="row">' + (href ? '<a href="' + esc(href) + '?tab=submitted" target="_blank" rel="noopener">' + esc(r.department) + '</a>' : esc(r.department)) + '</th>' +
            '<td><span class="wc-rs-chip is-' + r.status.toLowerCase().replace(/\s+/g, "-") + '">' + esc(r.status) + '</span></td>' +
            '<td class="wc-rs-progress">' + progressCell(r) + '</td>' +
            '<td class="num">' + (r.status === "Not started" ? "—" : esc(money(r.totalRequested))) + '</td>' +
            '<td class="num">' + reductionCell(r) + '</td>' +
            '<td>' + esc(when(r.updatedAt)) + '</td>' +
            '<td>' + (r.submittedAt ? esc(when(r.submittedAt)) + (r.requestId ? '<small class="wc-rs-id">' + esc(r.requestId) + '</small>' : "") : '<span class="wc-rs-muted">—</span>') + '</td></tr>';
        }).join("") : '<tr><td colspan="7" class="wc-rs-empty">No departments in this view.</td></tr>') +
      '</tbody></table></div>' +
      '<p class="wc-data-source-note">Only drafts saved to the budget sheet appear here; drafts kept on a department\'s own device do not. To reopen a submitted request, use Reopen in the budget request Apps Script.</p>';
    board.hidden = false;
  }

  async function load(code) {
    message.textContent = "Loading requests…";
    try {
      var response = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify({ action: "status", code: code }), signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error("The budget sheet could not be reached.");
      var result = await response.json();
      if (!result.success) throw new Error(result.error || "The budget sheet could not list the requests.");
      sessionStorage.setItem(CODE_KEY, code);
      rows = merge(result.requests || []);
      checkedAt = result.checkedAt || new Date().toISOString();
      unlock.hidden = true;
      message.textContent = "";
      render();
    } catch (error) {
      sessionStorage.removeItem(CODE_KEY);
      unlock.hidden = false;
      board.hidden = true;
      message.textContent = error.name === "TimeoutError" ? "The budget sheet took too long to answer. Try again." : error.message;
    }
  }

  unlock.addEventListener("submit", function (event) {
    event.preventDefault();
    load(codeInput.value.trim());
  });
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
    if (event.target.closest("[data-rs-refresh]")) {
      var code = sessionStorage.getItem(CODE_KEY);
      if (code) load(code);
    }
  });
  var saved = sessionStorage.getItem(CODE_KEY);
  if (saved) { unlock.hidden = true; load(saved); }
})();
