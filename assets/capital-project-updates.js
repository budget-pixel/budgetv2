/* Capital project updates (pages/capital-project-updates.html).
   Staff open their department's projects with its access code and edit the
   public project page in place. Rows are read and saved by
   scripts/budget-request/Projects.gs; the page itself is drawn by the same
   code as the public page (cip-projects-data.js, cip-project-detail.js). */
(function () {
  "use strict";
  var DEPARTMENTS = [
    ["building-construction-and-maintenance", "Building Construction & Maintenance"],
    ["county-administration", "County Administration"],
    ["engineering-department", "Engineering"],
    ["public-works", "Public Works"],
    ["tourism-beach-operations", "Tourism Beach Operations"],
    ["all", "All projects (OMB)"]
  ];
  var NAME = "Budget Project Name(s)";
  var PHASES = ["None", "Identification", "Report/Study", "Preliminary Engineering", "Design", "Design & Permitting", "Permitting", "Bidding", "Design & Construction", "Construction", "On Hold", "Complete", "Cancelled"];
  var PHASE_NAMES = ["", "Report", "Report/Study", "Preliminary Engineering", "Design", "Design & Permitting", "Permitting", "Bidding", "Design & Construction", "Construction"];
  var PHASE_PARTS = ["Name", "Status", "Start Date", "Complete Date"];
  var STATUSES = ["", "Programmed", "In Progress", "On Hold", "Complete", "Cancelled"];
  // Yearly amounts staff can change, by sheet column. FY 2027 is adopted.
  var PLAN_AMOUNTS = ["FY2028 Proposed", "FY2029 Proposed", "FY2030 Proposed", "FY2031 Proposed"];
  var PAST_AMOUNTS = ["FY2026 Proposed", "FY2025 Proposed", "FY2024 Proposed", "FY2023 Proposed", "FY 2022 Proposed"];
  // Set only when a project is added.
  var FUNDS = ["", "Capital Projects Fund", "Transportation Fund", "Tourist Development Fund", "Grant Funded", "Sheriff Fund"];
  var TYPES = ["", "Roads, Intersections & Bridges", "Drainage", "Sidewalks & Multi-use Paths", "Parks & Recreation", "Facilities"];
  var DEPTS = ["", "Administration", "Beach Operations", "Building & Construction Maintenance", "Engineering", "Public Works", "Sheriff"];
  var AMOUNTS = PLAN_AMOUNTS.concat(PAST_AMOUNTS);
  var DISTRICTS = ["", "District 1", "District 2", "District 3", "District 4", "District 5", "Countywide"];
  var MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

  var byId = function (id) { return document.getElementById(id); };
  var codeDialog = byId("pu-code"), codeForm = byId("pu-code-form"), codeInput = byId("pu-code-input"), codeMessage = byId("pu-code-message");
  var editor = byId("pu-editor"), form = byId("pu-form"), message = byId("pu-message"), save = form.querySelector(".wc-pu-save");
  var department = null, code = "", headers = [], rows = [], projects = [], tab = "current", open = null, saving = false, editorName = "";

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function text(value) { return String(value == null ? "" : value).replace(/\r\n?/g, "\n").trim(); }

  function isAmount(name) { return AMOUNTS.indexOf(name) !== -1; }
  // "$250,000" -> 250000; blank is 0; NaN when it is not an amount.
  function amount(value) {
    var plain = text(value).replace(/[$,\s]/g, "");
    if (!plain || /^-+$/.test(plain)) return 0;
    return /^\d+(\.\d{1,2})?$/.test(plain) ? Number(plain) : NaN;
  }
  function dollars(number) {
    return number ? "$" + number.toLocaleString("en-US", { minimumFractionDigits: number % 1 ? 2 : 0, maximumFractionDigits: 2 }) : "";
  }
  function same(name, a, b) { return isAmount(name) ? amount(a) === amount(b) : a === b; }

  async function ask(payload) {
    var response;
    try {
      response = await fetch(window.wcBudgetRequestEndpoint, { method: "POST", body: JSON.stringify(payload), signal: AbortSignal.timeout(60000) });
    } catch (error) {
      throw new Error(error.name === "TimeoutError" ? "The project sheet took too long to answer. Try again." : "The project sheet could not be reached. Try again.");
    }
    if (!response.ok) throw new Error("The project sheet could not be reached. Try again.");
    var result = await response.json();
    if (!result.success) throw new Error(result.error || "The project sheet did not answer. Try again.");
    return result;
  }

  // --- Departments and access code ---
  DEPARTMENTS.forEach(function (d) {
    var item = document.createElement("li"), button = document.createElement("button");
    button.type = "button";
    button.textContent = d[1];
    button.addEventListener("click", function () {
      department = d;
      byId("pu-code-title").textContent = d[1];
      byId("pu-code-label").textContent = d[0] === "all" ? "OMB access code" : "Department access code";
      codeInput.value = ""; codeMessage.textContent = "";
      codeForm.querySelector("button").disabled = false;
      codeDialog.showModal();
      codeInput.focus();
    });
    item.appendChild(button);
    byId("pu-departments-list").appendChild(item);
  });
  byId("pu-code-close").addEventListener("click", function () { codeDialog.close(); });
  codeForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var button = codeForm.querySelector("button"), entered = codeInput.value.trim(), asked = department;
    if (!entered || button.disabled) return;
    button.disabled = true;
    codeMessage.textContent = "Checking code\u2026";
    try {
      var result = await ask({ action: "projects-load", key: asked[0], code: entered });
      if (!codeDialog.open || department !== asked) return;
      // The code is kept in memory only: never in the address or storage.
      code = entered;
      headers = result.headers;
      rows = result.rows.map(toRow);
      buildProjects();
      codeInput.value = "";
      codeDialog.close();
      showList();
    } catch (error) {
      if (department !== asked) return;
      codeMessage.textContent = error.message;
      button.disabled = false;
      codeInput.select();
    }
  });

  // --- Project list ---
  function toRow(cells) {
    var row = {};
    headers.forEach(function (name, index) { row[name] = cells[index] == null ? "" : cells[index]; });
    return row;
  }
  // The same rules as the public pages, so staff see what the public sees.
  function buildProjects() {
    projects = window.wcCipNormalizeRows(rows).sort(function (a, b) { return a.title.localeCompare(b.title); });
  }
  // Projects funded in the five-year plan, then the rest: still open, or done.
  var TABS = [["current", "FY 2027–2031 projects"], ["prior", "Prior projects"], ["completed", "Completed projects"]];
  function tabOf(p) {
    return p.budget_value > 0 ? "current" : /^complete/i.test(p.status_text) ? "completed" : "prior";
  }
  function inTab(name) { return projects.filter(function (p) { return tabOf(p) === name; }); }
  function showList() {
    byId("pu-start").hidden = true;
    byId("pu-list").hidden = false;
    byId("pu-title").textContent = department[1];
    byId("pu-search").value = "";
    byId("pu-list-message").textContent = "";
    tab = (TABS.find(function (t) { return inTab(t[0]).length; }) || TABS[0])[0];
    renderList();
    window.scrollTo(0, 0);
    byId("pu-title").focus({ preventScroll: true });
  }
  function renderList() {
    TABS.forEach(function (t) {
      var button = byId("pu-tab-" + t[0]);
      button.textContent = t[1] + " (" + inTab(t[0]).length + ")";
      button.setAttribute("aria-selected", String(tab === t[0]));
      button.tabIndex = tab === t[0] ? 0 : -1;
    });
    byId("pu-panel").setAttribute("aria-labelledby", "pu-tab-" + tab);
    var words = byId("pu-search").value.toLowerCase().split(/\s+/).filter(Boolean);
    var shown = inTab(tab).filter(function (p) {
      var all = [p.title, p.project_code, p.status_text, p.project_manager].join(" ").toLowerCase();
      return words.every(function (word) { return all.indexOf(word) !== -1; });
    });
    // The public ledgers' own table, so both lists read the same way.
    addCipScheduleStyles();
    var current = tab === "current";
    byId("pu-rows").innerHTML = renderYearScheduleTable(current ? "CIP" : "PAST_CIP", current ? "Ledger" : "Project List",
      shown.map(ledgerRow).sort(current ? byAmount : byStatus), "Projects", {
        yearLabel: current ? "FY 2027–2031" : tab === "prior" ? "Prior" : "Completed",
        showFundingColumn: current,
        showStatusColumn: true,
        titleCell: function (p) { return '<button type="button" class="wc-cip-project-link" data-open="' + p.index + '">' + esc(p.title) + '</button>'; },
        updatedCell: function (p) { return updatedOn(p.raw["Last Updated"]); }
      });
    byId("pu-empty").hidden = shown.length > 0;
  }
  // One project as the public ledger shows it, with the tab's amount.
  function ledgerRow(p) {
    var funded = p.funding_by_year || [];
    var past = funded.reduce(function (sum, item) { return sum + (Number(item.amount_value) || 0); }, 0);
    var row = Object.assign({}, p, { index: projects.indexOf(p), year_amount_value: tab === "current" ? p.budget_value : past || p.past_budget_value || 0 });
    if (tab !== "current") return row;
    var plan = funded.filter(function (item) { return item.year >= "FY2027" && item.amount_value > 0; });
    row.grant_requested = plan.length > 0 && plan.every(function (item) { return isRequestedGrant(p, item.year); });
    // A blank status reads Programmed once a project is funded in FY 2027.
    if (!p.sheet_status && plan.some(function (item) { return item.year === "FY2027"; })) {
      row.sheet_status = row.status_text = "Programmed";
      row.status_class = "wc-status-planning";
    }
    return row;
  }
  function byAmount(a, b) { return b.year_amount_value - a.year_amount_value || a.title.localeCompare(b.title); }
  function byStatus(a, b) {
    var order = ["In Progress", "Programmed", "Substantially Complete", "Complete"];
    function rank(p) { var at = order.indexOf(p.status_text); return at === -1 ? order.length : at; }
    return rank(a) - rank(b) || a.title.localeCompare(b.title);
  }
  function updatedOn(value) {
    var date = value ? new Date(value) : null;
    return !date ? "" : isNaN(date) ? value : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  byId("pu-search").addEventListener("input", renderList);
  byId("pu-tabs").addEventListener("click", function (event) {
    var button = event.target.closest("[data-tab]");
    if (button) { tab = button.dataset.tab; renderList(); }
  });
  byId("pu-tabs").addEventListener("keydown", function (event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    var at = TABS.findIndex(function (t) { return t[0] === tab; }) + (event.key === "ArrowRight" ? 1 : -1);
    tab = TABS[(at + TABS.length) % TABS.length][0];
    renderList();
    byId("pu-tab-" + tab).focus();
  });
  byId("pu-back").addEventListener("click", function () {
    code = ""; rows = []; projects = [];
    byId("pu-list").hidden = true;
    byId("pu-start").hidden = false;
    window.scrollTo(0, 0);
  });
  byId("pu-rows").addEventListener("click", function (event) {
    var button = event.target.closest("[data-open]");
    if (button) openProject(projects[Number(button.dataset.open)]);
  });

  // --- One project ---
  // What each field shows: the sheet's value. A blank phase shows as it does
  // on the public page.
  function shownValues(p) {
    var raw = p.raw;
    var values = {
      "Project Narrative": text(raw["Project Narrative"]) || text(raw["Pertinent Information"]),
      "Project Manager": text(raw["Project Manager"]),
      "Commissioner District": text(raw["Commissioner District"]),
      "Location Name": text(raw["Location Name"]),
      "Project Phase": text(raw["Project Phase"]) && !/^none$/i.test(text(raw["Project Phase"])) ? text(raw["Project Phase"]) : p.phase_text || "None",
      "Status": text(raw.Status),
      "Start Date": text(raw["Start Date"]),
      "Estimated Completion Date": text(raw["Estimated Completion Date"]),
      "YouTube Video URL": text(raw["YouTube Video URL"])
    };
    [1, 2, 3].forEach(function (n) {
      PHASE_PARTS.forEach(function (part) { values["Phase " + n + " " + part] = text(raw["Phase " + n + " " + part]); });
    });
    AMOUNTS.forEach(function (name) { var number = amount(raw[name]); values[name] = isNaN(number) ? text(raw[name]) : dollars(number); });
    return values;
  }
  function control(name, kind, options) {
    var value = open.shown[name], attrs = ' data-field="' + esc(name) + '"';
    if (kind === "textarea") return '<textarea' + attrs + ' aria-label="Project overview" maxlength="4000">' + esc(value) + '</textarea>';
    if (kind === "select") {
      var list = options.indexOf(value) === -1 ? options.concat(value) : options;
      return '<select' + attrs + '>' + list.map(function (o) { return '<option value="' + esc(o) + '"' + (o === value ? " selected" : "") + '>' + esc(o || "Not set") + '</option>'; }).join("") + '</select>';
    }
    return '<input type="text"' + attrs + ' maxlength="250" value="' + esc(value) + '"' + (options ? ' placeholder="' + esc(options) + '"' : "") + '>';
  }
  function field(label, html) { return '<label class="wc-pu-field"><span>' + esc(label) + '</span>' + html + '</label>'; }
  function panel(title, html) {
    var section = document.createElement("section");
    section.className = "wc-project-panel";
    section.innerHTML = "<h2>" + esc(title) + "</h2>" + html;
    return section;
  }
  function openProject(p, blank) {
    var sheet = blank || rows.find(function (row) { return text(row[NAME]) === text(p.raw[NAME]); });
    open = { project: p, sheet: sheet, shown: shownValues(p), isNew: Boolean(blank) };
    save.textContent = blank ? "Add project" : "Save project";
    byId("pu-list-message").textContent = "";
    byId("pu-editor-title").textContent = blank ? "New project" : p.title;
    say("");
    // Draw the public page, then put the fields where their text was. The
    // page finds its project by the address, so it is given for that moment.
    var address = location.pathname;
    window.wcCipProjects = [p];
    history.replaceState(null, "", address + "?project=" + encodeURIComponent(p.slug));
    try { window.renderProjectPage(); } finally { history.replaceState(null, "", address); }
    addFields(byId("app"));
    if (!editor.open) editor.showModal();
    editor.querySelector(".wc-pu-body").scrollTop = 0;
  }
  // A new project uses the same editor, with nothing filled in.
  function openNewProject() {
    var sheet = toRow([]), p = window.wcCipNormalizeRows([sheet])[0];
    openProject(p, sheet);
    editor.querySelector('[data-field="' + NAME + '"]').focus();
  }
  byId("pu-add").addEventListener("click", openNewProject);
  function newProjectPanel() {
    [NAME, "Budget Fund(s)", "Project Type", "Dept"].forEach(function (name) { open.shown[name] = ""; });
    return panel("New Project", field("Project name", control(NAME, "text")) + '<div class="wc-pu-pair wc-pu-new">' +
      field("Fund", control("Budget Fund(s)", "select", FUNDS)) + field("Project type", control("Project Type", "select", TYPES)) +
      (department[0] === "all" ? field("Department", control("Dept", "select", DEPTS)) : "") + '</div>' +
      '<p class="wc-pu-note">Also fill in the overview and an amount for at least one year. OMB adds the project number.</p>');
  }
  function addFields(page) {
    var stacks = page.querySelectorAll(".wc-project-stack"), left = stacks[0], right = stacks[1];
    var heading = function (title) {
      return Array.from(page.querySelectorAll(".wc-project-panel")).find(function (s) { return s.querySelector("h2").textContent === title; });
    };
    var old = heading("Project Overview");
    var overview = panel("Project Overview", control("Project Narrative", "textarea"));
    if (old) old.replaceWith(overview); else left.prepend(overview);

    var video = field("YouTube link", control("YouTube Video URL", "text", "https://www.youtube.com/watch?v=\u2026"));
    var videoPanel = heading("Project Video");
    if (videoPanel) videoPanel.insertAdjacentHTML("beforeend", '<div style="margin-top:16px">' + video + "</div>");
    else overview.after(panel("Project Video", video));

    var budget = heading("Budget & Funding Summary"), years = budget.querySelector(".wc-project-year-breakdown");
    if (years) { years.previousElementSibling.remove(); years.remove(); }
    budget.insertAdjacentHTML("beforeend", amountsHtml());

    if (open.isNew) {
      left.prepend(newProjectPanel());
      // Nothing to show yet: the fund is chosen above, the number comes from OMB.
      Array.from(budget.querySelectorAll(".wc-project-list, .wc-project-budget-highlight")).forEach(function (part) { part.remove(); });
    }

    var details = heading("Project Details").querySelector(".wc-project-list");
    Array.from(details.children).forEach(function (item) {
      if (open.isNew || /^(Project Manager|District|Location)$/.test(item.querySelector("span").textContent)) item.remove();
    });
    [["Project Manager", "Project Manager", "text"], ["District", "Commissioner District", "select", DISTRICTS], ["Location", "Location Name", "text"]].forEach(function (f) {
      details.insertAdjacentHTML("beforeend", '<label class="wc-project-list-item wc-pu-edit"><span>' + f[0] + '</span>' + control(f[1], f[2], f[3]) + '</label>');
    });

    var phases = page.querySelector(".wc-project-phases");
    if (phases) phases.remove();
    page.querySelector(".wc-project-timeline").outerHTML = '<div class="wc-pu-pair">' +
      field("Current status", control("Status", "select", STATUSES)) + field("Current phase", control("Project Phase", "select", PHASES)) +
      field("Start date", control("Start Date", "text", "MM/YYYY")) + field("Completion date", control("Estimated Completion Date", "text", "MM/YYYY")) + '</div>' + phasesHtml();

    var contracts = heading("Contracts");
    if (contracts) contracts.insertAdjacentHTML("beforeend", '<p class="wc-pu-note">Contact OMB to add or change a contract.</p>');

    right.prepend(panel("Your Name (required)", '<input type="text" id="pu-name" maxlength="100" autocomplete="name" aria-label="Your name" value="' + esc(editorName) + '"><p class="wc-pu-note">Kept in OMB\u2019s record of updates. It is not shown to the public.</p>'));
    if (!open.isNew) right.appendChild(panel("Delete Project", amount(open.sheet["FY2027 Proposed"]) !== 0
      ? '<p class="wc-pu-note is-first">This project has FY 2027 money in the adopted budget, so it cannot be deleted here. Contact OMB.</p>'
      : '<p class="wc-pu-note is-first">Removes this project from the project sheet and the public site. OMB keeps a copy.</p><button type="button" class="wc-pu-delete" data-delete-project>Delete project</button>'));
  }
  function amountsHtml() {
    var grid = function (names) {
      return '<div class="wc-pu-pair">' + names.map(function (name) {
        return field(name.replace(/^FY ?(\d{4}).*/, "FY $1"), control(name, "text", "$0").replace("<input ", '<input inputmode="decimal" '));
      }).join("") + '</div>';
    };
    return '<div class="wc-pu-amounts"><h3>FY 2027\u20132031</h3><div class="wc-project-year-row"><span>FY 2027 (adopted)</span><strong>' +
      esc(dollars(amount(open.project.raw["FY2027 Proposed"])) || "$0") + '</strong></div>' + grid(PLAN_AMOUNTS) +
      '<h3>Prior years</h3>' + grid(PAST_AMOUNTS) +
      '<p class="wc-pu-note">FY 2027 is the adopted budget and cannot be changed here.' + (open.isNew ? "" : " The project budget above updates when you save.") + '</p></div>';
  }
  // Up to three phases. The first is always shown; the rest appear once they
  // are filled in, or when "Add a phase" is used.
  function phasesHtml() {
    var used = [1, 2, 3].filter(function (n) { return PHASE_PARTS.some(function (part) { return open.shown["Phase " + n + " " + part]; }); });
    var last = Math.max(1, used.length ? used[used.length - 1] : 0);
    return '<div class="wc-pu-phases">' + [1, 2, 3].map(function (n) {
      var key = "Phase " + n + " ";
      return '<fieldset class="wc-pu-phase" data-phase="' + n + '"' + (n > last ? " hidden" : "") + '><legend>Phase ' + n + '</legend><div class="wc-pu-pair">' +
        field("Type", control(key + "Name", "select", PHASE_NAMES)) + field("Status", control(key + "Status", "select", STATUSES)) +
        field("Start date", control(key + "Start Date", "text", "MM/YYYY")) + field("Date completed", control(key + "Complete Date", "text", "MM/YYYY")) + '</div></fieldset>';
    }).join("") + '<button type="button" class="wc-pu-add" data-add-phase' + (last > 2 ? " hidden" : "") + '>+ Add a phase</button></div>';
  }
  editor.addEventListener("click", function (event) {
    if (!event.target.closest("[data-add-phase]")) return;
    var next = editor.querySelector(".wc-pu-phase[hidden]");
    next.hidden = false;
    event.target.hidden = !editor.querySelector(".wc-pu-phase[hidden]");
    next.querySelector("select").focus();
  });
  function inputs() { return Array.from(editor.querySelectorAll("[data-field]")); }
  function changedInputs() { return inputs().filter(function (input) { return !same(input.dataset.field, text(input.value), open.shown[input.dataset.field]); }); }
  function say(words, isError) {
    message.textContent = words;
    message.classList.toggle("is-error", Boolean(isError));
  }
  form.addEventListener("input", function (event) {
    if (event.target.id === "pu-name") { editorName = event.target.value; return; }
    var name = event.target.dataset.field;
    if (!name) return;
    event.target.classList.toggle("is-changed", !same(name, text(event.target.value), open.shown[name]));
    // The badge shows the status, or the phase when no status is set.
    if (name === "Status" || name === "Project Phase") {
      var get = function (n) { return editor.querySelector('[data-field="' + n + '"]').value; };
      editor.querySelector(".wc-project-panel-status").textContent = get("Status") || get("Project Phase");
    }
    if (!saving) say("");
  });
  // "July 2025" and "7/2025" are both saved as 07/2025.
  function tidyDate(value) {
    var match = value.match(/^([a-z]+)\.? (\d{4})$/i);
    var month = match ? MONTHS.findIndex(function (m) { return match[1].length > 2 && m.indexOf(match[1].toLowerCase()) === 0; }) + 1 : 0;
    if (month) return String(month).padStart(2, "0") + "/" + match[2];
    if (/^\d\//.test(value)) return "0" + value;
    return /^tbd$/i.test(value) ? "TBD" : value;
  }
  function problem(input) {
    var name = input.dataset.field, value = text(input.value);
    if (/Date$/.test(name) && value && !/^(TBD|\d{4}|(0[1-9]|1[0-2])\/(\d{1,2}\/)?\d{4})$/.test(tidyDate(value))) return "Enter dates as MM/YYYY, MM/DD/YYYY or TBD.";
    if (isAmount(name) && !(amount(value) <= 1e9)) return "Enter amounts in dollars, such as 250,000.";
    if (name === "YouTube Video URL" && value && !/^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\//i.test(value)) return "Enter a YouTube address that starts with https://.";
    return "";
  }
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (saving) return;
    var changed = changedInputs(), bad = changed.find(problem);
    if (!changed.length) return say("There are no changes to save.");
    if (bad) { say(problem(bad), true); bad.focus(); return; }
    if (!editorName.trim()) { say("Enter your name in the Your Name box, then save again.", true); byId("pu-name").focus(); return; }
    if (open.isNew) return addProject();
    var changes = {}, before = {};
    changed.forEach(function (input) {
      var name = input.dataset.field, value = text(input.value);
      changes[name] = /Date$/.test(name) ? tidyDate(value) : isAmount(name) ? dollars(amount(value)) || "$0" : value;
    });
    Object.keys(changes).forEach(function (name) {
      before[name] = text(open.sheet[name]);
      if (same(name, changes[name], before[name])) delete changes[name];
    });
    if (!Object.keys(changes).length) return say("There are no changes to save.");
    saving = true; save.disabled = true;
    inputs().forEach(function (input) { input.disabled = true; });
    say("Saving\u2026");
    try {
      var result = await ask({ action: "projects-save", key: department[0], code: code, project: text(open.sheet[NAME]), updatedBy: editorName.trim(), changes: changes, before: before });
      var name = text(open.sheet[NAME]);
      rows[rows.indexOf(open.sheet)] = toRow(result.row);
      buildProjects();
      renderList();
      var updated = projects.find(function (p) { return text(p.raw[NAME]) === name; });
      if (updated) {
        openProject(updated);
        say("Saved. The public page shows the update within a few minutes.");
      } else {
        open = null;
        editor.close();
        window.alert("Saved. Completed construction with no dollar amount is not shown on the public site, so this project has left the list.");
      }
    } catch (error) {
      inputs().forEach(function (input) { input.disabled = false; });
      say(error.message, true);
    } finally {
      saving = false; save.disabled = false;
    }
  });
  async function addProject() {
    var values = {};
    inputs().forEach(function (input) {
      var name = input.dataset.field, value = text(input.value);
      if (value) values[name] = /Date$/.test(name) ? tidyDate(value) : isAmount(name) ? dollars(amount(value)) : value;
    });
    var needed = [[NAME, "Enter the project name."], ["Budget Fund(s)", "Choose the fund."], ["Project Type", "Choose the project type."]]
      .concat(department[0] === "all" ? [["Dept", "Choose the department."]] : [], [["Project Narrative", "Enter the project overview."]])
      .find(function (item) { return !values[item[0]]; });
    if (!needed && !AMOUNTS.some(function (name) { return values[name]; })) needed = [PLAN_AMOUNTS[0], "Enter an amount for at least one year."];
    if (needed) { say(needed[1], true); editor.querySelector('[data-field="' + needed[0] + '"]').focus(); return; }
    saving = true; save.disabled = true;
    inputs().forEach(function (input) { input.disabled = true; });
    say("Adding\u2026");
    try {
      var result = await ask({ action: "projects-add", key: department[0], code: code, updatedBy: editorName.trim(), values: values });
      var added = toRow(result.row);
      rows.push(added);
      buildProjects();
      var p = projects.find(function (item) { return text(item.raw[NAME]) === text(added[NAME]); });
      byId("pu-search").value = "";
      if (p) tab = tabOf(p);
      renderList();
      if (p) { openProject(p); say("Added. The public site shows the project within a few minutes."); }
      else { open = null; editor.close(); }
    } catch (error) {
      inputs().forEach(function (input) { input.disabled = false; });
      say(error.message, true);
    } finally {
      saving = false; save.disabled = false;
    }
  }
  editor.addEventListener("click", async function (event) {
    var button = event.target.closest("[data-delete-project]");
    if (!button || saving) return;
    if (!editorName.trim()) { say("Enter your name before deleting.", true); byId("pu-name").focus(); return; }
    if (!window.confirm('Delete "' + open.project.title + '"? It will be removed from the project sheet and the public site.')) return;
    var sheet = open.sheet, title = open.project.title;
    saving = true; save.disabled = button.disabled = true;
    say("Deleting\u2026");
    try {
      await ask({ action: "projects-delete", key: department[0], code: code, project: text(sheet[NAME]), updatedBy: editorName.trim() });
      rows.splice(rows.indexOf(sheet), 1);
      buildProjects();
      renderList();
      open = null;
      byId("app").innerHTML = "";
      editor.close();
      byId("pu-list-message").textContent = title + " was deleted. The public site updates within a few minutes.";
    } catch (error) {
      say(error.message, true);
      button.disabled = false;
    } finally {
      saving = false; save.disabled = false;
    }
  });
  function closeEditor() {
    if (saving) return;
    if (open && changedInputs().length && !window.confirm("Close without saving your changes?")) return;
    open = null;
    byId("app").innerHTML = "";
    editor.close();
  }
  byId("pu-editor-close").addEventListener("click", closeEditor);
  editor.addEventListener("cancel", function (event) { event.preventDefault(); closeEditor(); });
  window.addEventListener("beforeunload", function (event) {
    if (editor.open && open && (saving || changedInputs().length)) event.preventDefault();
  });
})();
