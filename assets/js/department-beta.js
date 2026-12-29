/* Shared department page layout, based on the Emergency Management page.
   Runs after budget-data.js / department-services.js have rendered the page
   and rearranges it under key figures and topic tabs:
     Overview                -- statement of function beside the video, and
                                the goal and challenge
     Budget                  -- the Budget Ledger (with capital items and
                                contracts folded in as lines) and the
                                Budget Graph
     Revenue                 -- the revenue ledger, with a Who Pays column
     Staffing                -- the personnel ledger shown inline
     Services & Performance  -- core services and their measures, with a
                                trend column and sparklines
   The video loads on click (the page keeps its URL in data-src). Printing
   shows every tab. */
// Program pages: funded programs with no staff of their own.
var PROGRAM_PAGE_RE = /(?:^|\/)(tourism-lifeguard-services-and-beach-safety|tourism-beach-safety)\.html$/i;
(function () {
  "use strict";
  // Org Chart tabs stay hidden until the charts are ready to publish.
  var ORG_CHARTS_READY = false;

  // FY 2028 budget request form. It lives only on the request page
  // (pages/fy2028-budget-requests.html), which loads a department page in a
  // frame for its budget data; the page then shows the form and nothing else.
  // Opened any other way, a department page has no request form.
  var requestFormOn = (function () {
    try { return window.parent !== window && /\/fy2028-budget-requests(\.html)?$/.test(window.parent.location.pathname); }
    catch (error) { return false; }
  })();
  // When false, the form opens without the department access code so it can
  // be worked on. Drafts then save on this device only: loading from and
  // saving or submitting to the budget sheet still needs the code, which the
  // server checks. Set back to true before departments use the form.
  var REQUEST_ACCESS_CODE_REQUIRED = true;
  var BUDGET_REQUEST_ENDPOINT = "https://script.google.com/macros/s/AKfycbxdv8syVahi_A5nfC2QLzBxvOcbbf334LkCP8KG22RK7O5K0i7tafX6MHsMrD85Gu-z3w/exec";
  // Department instructions page (built from scripts/budget-request/department-instructions.md).
  // Section 129.03, F.S. (budget reduction exercise is paragraph (3)(d)).
  var REDUCTION_STATUTE_URL = "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&amp;URL=0100-0199/0129/Sections/0129.03.html";
  var REQUEST_INSTRUCTIONS_URL = "budget-request-instructions.html";
  // Capital Improvement Plan workbook (same Apps Script the Operations portal
  // used). Read only here: the published FY 2027 capital pages show this same
  // sheet, so project edits are saved with the department's request instead.
  var CIP_API_URL = "https://script.google.com/macros/s/AKfycbyvOzSp25CNZlW1PUmVhvLkmOV8U1G4NtS15ThijH6b7zCnEr7Xyfx2DTktYDRdk4OP/exec";
  // Current pay and filled/open status by budgeted position, matched from the
  // Employee Master File (scripts/budget-request/build-employee-positions.py).
  // No names or employee numbers: this site and its repository are public.
  // Those come from the budget sheet once the access code is checked.
  var EMPLOYEE_POSITIONS_URL = "../assets/static-data/fy2028-positions.json?v=2f57ff38e9";
  var FLEET_UNITS_URL = "../assets/static-data/fleet-units.json?v=ac13911e69";

  // Agreements with a current term or other current-status evidence. Keep
  // completed, expired, and unverified agreements out of the department tabs.
  var DEPARTMENT_AGREEMENTS = {
    "county-administration": [
      {
        title: "2025–2028 Senior Center Interlocal Agreement",
        partner: "City of DeFuniak Springs",
        support: "The City operates the center. County support includes the facility, van and transit support, lawn and janitorial service, building and equipment maintenance, and upkeep of sidewalks, parking, and lighting.",
        term: "Board approved Mar. 11, 2025. Term: 2025–2028.",
        documentUrl: ""
      },
      {
        title: "Fair Association MOU — Use and Maintenance of Fair Property and Facilities",
        partner: "Walton County Fair Association",
        support: "The Fair Association provides complimentary booth space and free use of its facilities for County functions, Extension programs, and gardens. The County provides grounds and parking maintenance, garbage service, repair labor, fair preparation labor and equipment, and insurance for official County events.",
        term: "Agreement No. 26-2095. Board approved Sep. 8, 2026. Term: three years from full execution. Either party may terminate with six months' written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46006/MOU_Fair_Association_26-2095"
      },
      {
        title: "CareerSource Okaloosa Walton Interlocal Agreement",
        partner: "Okaloosa County and CareerSource Okaloosa Walton",
        support: "Walton and Okaloosa Counties share chief elected official responsibilities for the workforce development area and delegate workforce program administration and fiscal agent duties to CareerSource Okaloosa Walton.",
        term: "Executed in 2024. Term: through June 30, 2028, unless replaced by a new interlocal agreement.",
        documentUrl: "https://careersourceokaloosawalton.com/wp-content/uploads/2024/07/Interlocal-Agreement.pdf"
      },
      {
        title: "MOA with County Clerk of Courts — County Ordinance Citations",
        partner: "Walton County Clerk of Courts",
        support: "The County uses the Clerk’s case-management, payment, staff, and collection resources to process citations issued under Chapters 20 and 22 of the Walton County Code of Ordinances. The Clerk handles citation case processing and collections; the County compensates the Clerk under the agreement’s fee terms.",
        term: "Dated July 1, 2024; amended Aug. 20, 2026. Term: ongoing.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46005/MOA_with_County_Clerk_of_Courts_re_County_Ordinance_Citations"
      },
      {
        title: "Amendment No. 1 to MOA with County Clerk of Courts — County Ordinance Citations",
        partner: "Walton County Clerk of Courts",
        support: "Adds citations issued under Chapter 24 of the Walton County Code to the Clerk’s existing case-management and processing services for County ordinance citations.",
        term: "Dated Aug. 20, 2026. Term: same as the July 1, 2024 MOA.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45997/Amendment_1_MOA_with_WCCC_County_Ordinance_Citations"
      }
    ],
    "building-construction-and-maintenance": [
      {
        title: "Red Bay Community Center Lease",
        partner: "Red Bay Community Center",
        support: "County pays utilities and handles necessary interior and exterior repairs and maintenance while the center serves a public purpose.",
        term: "Term: Jan. 8, 2008–Jan. 7, 2038.",
        documentUrl: ""
      }
    ],
    "building-department": [
      {
        title: "DeFuniak Springs Building Department Services Interlocal Agreement",
        partner: "City of DeFuniak Springs",
        support: "Walton County provides building inspection services for the City, including plan review, permits, and inspections.",
        term: "Board approved Sep. 25, 2012. Term: ongoing.",
        documentUrl: ""
      }
    ],
    "emergency-management": [
      {
        title: "School Board Emergency Resources Interlocal MOU",
        partner: "Walton County School District",
        support: "The County and School District coordinate use of school facilities, equipment, transportation, staff, shelters, and staging areas during emergencies and disasters.",
        term: "Executed Sep. 17, 2018. Term: ongoing, reviewed at least every 10 years.",
        documentUrl: ""
      },
      {
        title: "Fair Association Emergency Use MOU",
        partner: "Walton County Fair Association",
        support: "The Fair Association makes its property and facilities available for County emergency and disaster operations, including staging and points of distribution. The County coordinates access through Emergency Management and covers insurance, repairs arising from County use, and cleanup.",
        term: "Board approved Sep. 8, 2026. Term: three years from full execution. Either party may terminate with 30 days' written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45996/26-1434_MOU_WC_Fair_Association"
      },
      {
        title: "Franklin County Emergency Operations MOU",
        partner: "Franklin County, Florida",
        support: "Walton County provides mutually agreed County sites where Franklin County may place a mobile command trailer as a temporary Emergency Operations Center, a command support trailer and equipment, and related emergency response resources. The sites support Franklin County disaster operations, points of distribution, staging, and mass care. The command trailer is self-sustaining with a generator, fuel, restroom, and sleeping quarters.",
        term: "Recorded Sep. 4, 2026. Term: 15 years from execution. Either party may terminate with 60 days' written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46001/Emergency_Management_211"
      },
      {
        title: "Emergency Operations and Disaster Use MOU — Stronghold SOF Solutions",
        partner: "Stronghold SOF Solutions",
        support: "Stronghold makes its property and facilities at 150 Warfighter Way in DeFuniak Springs available for County emergency and disaster operations, including a point of distribution, staging area, and other response activities for Walton County residents and visitors.",
        term: "Board approved June 30, 2026; executed Aug. 6–7, 2026. Term: three years, with two optional one-year renewals. Either party may terminate with six months' written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46007/MOU_with_Stronghold_SOF_Solutions"
      },
      {
        title: "Freeport POD Interlocal Agreement — Hammock Bay Park",
        partner: "City of Freeport",
        support: "The City allows Walton County to operate a point of distribution at Hammock Bay Park, 665 Hammock Trail East, during a declared state of emergency. The City provides access for County personnel and response partners to deliver emergency relief, supplies, and equipment.",
        term: "Board approved June 30, 2026; dated July 14, 2026. Term: ongoing; applies during a declared state of emergency.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46002/Freeport_Interlocal_POD_Hammock_Bay_Park"
      },
      {
        title: "Paxton POD Interlocal Agreement 2026",
        partner: "City of Paxton",
        support: "The City grants Walton County access to the Paxton Agricultural Center, 22036 U.S. Highway 331 North, to operate a point of distribution during a declared emergency and stage emergency relief, supplies, and equipment.",
        term: "Board approved June 30, 2026; dated Sep. 10, 2026. Term: ongoing; applies during a declared state of emergency.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46009/Paxton_POD_Interlocal_Agreement_2026"
      },
      {
        title: "FDEM Vehicle Barrier Trailer MOA 26-1641",
        partner: "Florida Division of Emergency Management",
        support: "FDEM loans Walton County physical possession and operational custody of vehicle-barrier equipment for local and regional emergency preparedness. The equipment includes a Triple LG Meridian trailer, Meridian Archer barriers, and associated rapid-gate and safety components. FDEM retains ownership; the County assumes storage, protection, maintenance, inspections, and operating costs while it holds the equipment.",
        term: "Board approved Oct. 13, 2026. Term: ongoing from the last signature.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46010/26-1641_FDEM_Vehicle_Barrier_Trailer_MOA"
      }
    ],
    "engineering-department": [
      {
        title: "FDOT Right-of-Way MOA — SR 30, FPID 450962-1-52-01",
        partner: "Florida Department of Transportation",
        support: "After FDOT completes the SR 30 (U.S. 98) project from west of CR 30A east to the Bay County line and accepts the installation and establishment phases, Walton County maintains the additional landscaping installed in the project area.",
        term: "Board approved Aug. 11, 2026; dated Aug. 24, 2026. Term: ongoing from the last signature.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46004/MOA_FPID_450962-1-52-01_FDOT_ROW_SR30"
      }
    ],
    "public-works": [
      {
        title: "Walton/Okaloosa/Santa Rosa Regional Utility Authority Interlocal Agreement",
        partner: "Okaloosa and Santa Rosa Counties; Cities of Destin, Fort Walton Beach, Freeport, and Gulf Breeze",
        support: "Walton County participates in the regional authority, which coordinates water supply and, as needed, wastewater reclamation and reuse and solid waste facilities for member governments.",
        term: "Effective Sep. 23, 1986. Term: ongoing.",
        documentUrl: ""
      },
      {
        title: "Second Amended Interlocal Road Maintenance Agreement",
        partner: "City of Freeport",
        support: "County maintains specified City streets and rights of way, including pavement patching, drainage, sidewalks, mowing, litter removal, and other routine maintenance. The County may also provide resurfacing labor and equipment; the City pays applicable materials costs and quarterly invoices.",
        term: "Original agreement dated Jan. 8, 1991; second amendment executed Dec. 13, 2022. Term: ongoing. Either party may terminate with 30 days' written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/43961/City-of-Freeport-Amend-2-Interlocal-Road-Maintenance"
      },
      {
        title: "Interlocal Road Maintenance and Materials / Labor Assistance Agreement",
        partner: "Holmes County",
        support: "The counties can request and provide public works labor, materials, and equipment assistance; Walton County has provided road-striping assistance under it.",
        term: "Board approved Feb. 22, 2022; executed Mar. 8, 2022. Term: ongoing. Either county may terminate with 30 days' written notice.",
        documentUrl: ""
      },
      {
        title: "DeFuniak Springs Interlocal Road Maintenance — Road and Bridge Ad Valorem Tax ILA, Amendment No. 3",
        partner: "City of DeFuniak Springs",
        support: "Updates payment timing and the road maintenance list, and provides for future annual updates to the list.",
        term: "Board approved Nov. 13, 2023. Term: ongoing, with annual updates to the road list.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/43960/City-of-DFS-Amend-3-Road-and-Bridges"
      },
      {
        title: "Interlocal Road Maintenance Agreement with the City of Paxton",
        partner: "City of Paxton",
        support: "County maintains 9.11 miles of streets and rights of way inside Paxton city limits, including patching, signs, drainage, mowing, litter removal, tree trimming, resurfacing, striping, and bridges. The City handles road repairs tied to its utilities and capital improvements.",
        term: "Board approved Feb. 8, 2022; recorded Feb. 18, 2022. Term: ongoing. Either party may terminate with 30 days' written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/43962/City-of-Paxton-Interlocal-Road-Maintenance-Agreement"
      }
    ],
    "recreation": [
      {
        title: "Padgett Park Community Garden Agreement — 2024–2029 Renewal",
        partner: "Cultivate Community Gardens, Inc.",
        support: "County provides use of the Padgett Park site; Cultivate manages and maintains the community garden.",
        term: "Board approved Feb. 27, 2024. Term: Mar. 13, 2024–Mar. 12, 2029.",
        documentUrl: ""
      }
    ],
    "extension-office": [
      {
        title: "UF/IFAS Extension Services MOU",
        partner: "University of Florida Board of Trustees",
        support: "County and UF/IFAS jointly provide Extension services. The County contributes local program approval, county staff and faculty support, office space, equipment, utilities, supplies, and operational funding; UF/IFAS provides Extension faculty oversight, specialists, training, and educational resources.",
        term: "Dated July 13, 2016. Term: ongoing. Either party may terminate with one year's written notice.",
        documentUrl: ""
      }
    ],
    "planning": [
      {
        title: "Okaloosa-Walton Transportation Planning Organization Interlocal Agreement",
        partner: "Okaloosa County and participating municipalities in the TPO area",
        support: "Walton County participates in the regional transportation policy board and its continuing transportation planning process, including regional plans and project priorities.",
        term: "Current agreement approved Feb. 19, 2015. Term: ongoing.",
        documentUrl: ""
      },
      {
        title: "Public School Facilities Planning Interlocal Agreement",
        partner: "Walton County School District and the Cities of DeFuniak Springs, Freeport, and Paxton",
        support: "The County, School District, and municipalities coordinate school enrollment forecasts, development information, school site planning, and shared facility planning.",
        term: "Amended and restated in 2021. Term: ongoing. Any party may withdraw with 60 days' written notice.",
        documentUrl: ""
      }
    ],
    "solid-waste": [
      {
        title: "Paxton Solid Waste Disposal Interlocal Agreement",
        partner: "City of Paxton",
        support: "Walton County provides the City a disposal site at the County landfill and waives tipping fees for municipal solid waste generated in Paxton, excluding construction and demolition debris and tires brought by City residents. In return, Paxton turns over sales-tax proceeds it receives under the one-cent tax during the agreement term; remaining funds are distributed at each fiscal year-end under the state sales-tax formula. The County also agreed to remove the City's existing green box.",
        term: "Dated Jan. 27, 1995. Term: renews each year. Either party may end it with 60 days' written notice before the end of a fiscal year.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46014/Paxton-Interlocalpdf--Solid-Waste"
      },
      {
        title: "Freeport Solid Waste Interlocal Agreement",
        partner: "City of Freeport",
        support: "Walton County provides weekly pick-up for each home in Freeport through the franchise hauler and a disposal site at the County landfill. The County waives tipping fees for solid waste City residents bring from Freeport, excluding construction and demolition debris and tires. In return, Freeport turns over sales-tax proceeds it receives under the one-cent tax during the agreement term; remaining funds are distributed at each fiscal year-end under the state sales-tax formula.",
        term: "Dated Jan. 31, 1995. Term: renews each year. Either party may end it with 60 days' written notice before the end of a fiscal year.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46421/Freeport-Interlocalpdf-Solid-Waste"
      },
      {
        title: "DeFuniak Springs Solid Waste Disposal Interlocal Agreement",
        partner: "City of DeFuniak Springs",
        support: "The City collects residential solid waste in DeFuniak Springs, excluding construction and demolition debris and tires, and delivers it to the County landfill. The City remits one-third of applicable sales-tax proceeds to the County; the parties reconcile costs annually. The County does not charge the City tipping fees for the covered waste.",
        term: "Dated Apr. 9, 2013; Amendment No. 1 recorded Jan. 27, 2026. Term: through Dec. 31, 2026.",
        documentLinks: [
          { label: "Original agreement", url: "https://www.mywaltonfl.gov/DocumentCenter/View/45999/City_of_DeFuniak_Springs_023" },
          { label: "Amendment No. 1", url: "https://www.mywaltonfl.gov/DocumentCenter/View/46000/City_of_DeFuniak_Springs_041" }
        ]
      }
    ],
    "tourism-administration": [
      {
        title: "Volunteer Beach Ambassador Program MOU",
        partner: "Friends of South Walton Sea Turtles",
        support: "Separate in-kind partnership for volunteer beach ambassadors, sea turtle education, and coastal cleanup. This is distinct from the paid sea turtle monitoring contract with South Walton Turtle Watch Group.",
        term: "Board approved Oct. 28, 2025. Term: ongoing, reviewed every three years.",
        documentUrl: ""
      }
    ],
    "tourism-beach-operations": [
      {
        title: "US 98 / US 331 Roadside Maintenance MOA",
        partner: "Florida Department of Transportation",
        support: "County assists FDOT with routine mowing, edging, sweeping, and litter removal along specified state-road areas; FDOT provides quarterly compensation.",
        term: "Board approved May 13, 2025. Term: Oct. 1, 2025–Sep. 30, 2028.",
        documentUrl: ""
      }
    ]
  };

  // Shared with the Contractual Services Ledger's current-agreement register.
  window.WCDepartmentAgreements = DEPARTMENT_AGREEMENTS;
  // Shows the MOU/MOA/interlocal register on department pages and the
  // Contractual Services Ledger. Set to false to hide it.
  window.WC_SHOW_CURRENT_AGREEMENTS = false;
  if (document.currentScript && document.currentScript.hasAttribute("data-agreements-data-only")) return;

  var content = document.getElementById("content");
  var heading = content && content.querySelector(".page-title");
  if (!heading) return;
  var departmentName = heading.textContent.trim();
  var profileType = content.querySelector(".page-eyebrow")?.textContent.trim();
  // Board department pages are labeled "Board Departments" (formerly
  // "Departments"); anything else is an independent office or agency.
  var independent = !/^(board )?departments$/i.test(profileType || "");

  // department-services.js hands over the page's ledgers when its own pass is
  // done; the tabs are built from them.
  function ready() {
    return !!(window.WCDepartmentLedgers && window.WCDepartmentLedgers.page) &&
      (independent || content.querySelector(".wc-dept-function-services"));
  }

  function money(value) {
    return "$" + Math.round(Math.abs(value)).toLocaleString("en-US");
  }

  // Operating + personnel totals (capital is budgeted separately) and the
  // per-account changes, shared by the key figures and "This year" text.
  function budgetStats(includeAllOffices) {
    var api = window.WCBudgetData;
    if (!api || typeof api.getDepartmentExpenses !== "function") return null;
    var offices = api.getCombinedDepartmentOffices && api.getCombinedDepartmentOffices(departmentName);
    var visibleOffices = (offices || []).filter(function (office) {
      return includeAllOffices || document.getElementById(office.id);
    });
    var rows = visibleOffices.length ? visibleOffices.flatMap(function (office) { return office.expenses; })
      : api.getDepartmentExpenses(departmentName) || [];
    if (departmentName === "Board of County Commissioners" && api.getBccOtherUsesContingencyExpenses) {
      rows = rows.concat(api.getBccOtherUsesContingencyExpenses() || []);
    }
    if (!rows.length) return null;
    // Code Compliance and Code Compliance Beach share one FY 2026 budget, and
    // each carries the full amount for the accounts they split. Count it once,
    // on the Beach row, as the budget ledger and printed book do.
    var beachCodes = {};
    rows.forEach(function (row) {
      if (/^code compliance beach$/i.test(String(row.Dept_Name || "").trim())) beachCodes[String(row.Object_Code || "").trim()] = true;
    });
    function sharedPriorCounted(row) {
      return /^code compliance$/i.test(String(row.Dept_Name || "").trim()) && beachCodes[String(row.Object_Code || "").trim()];
    }
    var stats = { current: 0, prior: 0, personnel: 0, operating: 0, priorPersonnel: 0, lines: {} };
    rows.forEach(function (row) {
      var type = String(row.Object_Type || "").toLowerCase();
      var now = Number(row.FY2027_Proposed) || 0;
      if (!independent && type.indexOf("capital") >= 0) return;
      var before = sharedPriorCounted(row) ? 0 : Number(row.FY2026_Original_Budget || row.FY2026_Budget) || 0;
      stats.current += now;
      stats.prior += before;
      if (type.indexOf("personnel") >= 0) { stats.personnel += now; stats.priorPersonnel += before; return; }
      if (type === "operating expenditures" || type === "contractual services") stats.operating += now;
      var key = String(row.Object_Code || row.Object_Name || "").trim();
      if (!stats.lines[key]) stats.lines[key] = { name: String(row.Object_Name || "Budget line").replace(/\s+/g, " ").trim(), diff: 0 };
      stats.lines[key].diff += now - before;
    });
    stats.change = stats.current - stats.prior;
    stats.pct = stats.prior ? stats.change / stats.prior * 100 : null;
    var staffing = visibleOffices.length ? visibleOffices.flatMap(function (office) { return office.staffing; })
      : api.getDepartmentStaffing(departmentName) || [];
    stats.fte = staffing.reduce(function (sum, row) { return sum + (Number(row[2027]) || 0); }, 0);
    stats.priorFte = staffing.reduce(function (sum, row) { return sum + (Number(row[2026]) || 0); }, 0);
    stats.staffing = staffing;
    return stats;
  }

  function fteText(value) {
    return (Math.round(value * 10) / 10).toLocaleString("en-US");
  }

  function comparisonHtml(stats, peers, sources, extraNote, totalOnly) {
    var heading = '<h2 class="wc-profile-section-title" id="dept-comparison-heading">FY 2027 Budget and Staffing Comparison</h2>';
    var amount = function (value) { return value == null ? "—" : money(value); };
    var isConstitutional = /^constitutional officers$/i.test(profileType || "");
    // Constitutional offices, and departments listed in totalOnly, show one Total Budget column.
    var showTotalBudget = isConstitutional || !!totalOnly;
    var rows = [{
      county: "Walton",
      scope: stats?.scope || departmentName,
      personnel: stats?.personnel,
      operating: stats?.operating,
      totalBudget: stats?.current,
      fte: stats?.staffing.length ? stats.fte : null
    }].concat(peers);
    var body = rows.map(function (row) {
      var source = sources[row.county];
      var links = "";
      if (source) {
        var budgetLabel = row.budgetLabel || (row.proposedBudget ? "Proposed budget" :
          row.officeBudget || row.countyBudget != null ? "County budget" : "Budget");
        links = '<a href="' + escapeHtml(row.countyBudgetSource || source.budget) + (row.budgetPage ? '#page=' + row.budgetPage : '') +
          '" target="_blank" rel="noopener" aria-label="' + row.county + ' ' + budgetLabel.toLowerCase() + '">' + budgetLabel + '</a>';
        if (row.officeBudget) {
          links += ' · <a href="' + escapeHtml(row.officeBudget) +
            '" target="_blank" rel="noopener" aria-label="' + row.county + ' office budget and staffing">Office budget</a>';
        }
        if (row.staffingSource || row.staffPage) {
          var staffingUrl = row.staffingSource || (source.staffing || source.budget) + "#page=" + row.staffPage;
          links += ' · <a href="' + escapeHtml(staffingUrl) +
            '" target="_blank" rel="noopener" aria-label="' + row.county + ' staffing">Staffing</a>';
        }
      }
      // row.total covers peers that publish only a combined figure.
      var total = row.total != null ? row.total : row.personnel == null || row.operating == null ? null : row.personnel + row.operating;
      var staffing = "—";
      if (row.fte != null) staffing = row.fte.toLocaleString("en-US") + " FTE";
      else if (row.positions != null) staffing = "≈" + (row.estimatedFte ?? row.positions).toLocaleString("en-US") + " FTE";
      return '<tr><th scope="row">' + row.county + '</th><td>' + escapeHtml(row.scope) + '</td>' +
        (showTotalBudget
          ? '<td class="wc-num">' + amount(row.totalBudget ?? row.countyBudget) + '</td>'
          : '<td class="wc-num">' + amount(row.personnel) + '</td><td class="wc-num">' + amount(row.operating) + '</td>' +
            '<td class="wc-num">' + amount(total) + '</td>') +
        '<td class="wc-num">' + staffing + '</td>' +
        '<td>' + links + '</td></tr>';
    }).join("");
    var note = "Services and costs can be organized differently across counties. A dash indicates a figure that could not be verified for the listed office or division.";
    if (isConstitutional) {
      note += " Totals use the published office budget where available and the amount in the county budget otherwise. The scope may differ by county. Prior-year staffing is labeled by fiscal year.";
    }
    if (peers.some(function (peer) { return peer.county === "Bay" && peer.staffPage; })) {
      note += " Bay’s position counts come from its tentative staffing schedule.";
    }
    if (peers.some(function (peer) { return peer.positions != null; })) {
      note += " Estimated FTE (≈) uses budgeted positions and prorates listed hours using a 40-hour week where available.";
    }
    var scoped = peers.filter(function (peer) { return peer.staffingScope; });
    if (scoped.length) {
      note += " Staffing basis: " + scoped.map(function (peer) {
        return peer.county + ", " + peer.staffingScope.replace(/ · /g, ", ").replace(/^Proposed/, "proposed").replace(/Entire/, "entire");
      }).join("; ") + ".";
    }
    if (extraNote) note += " " + extraNote;
    var intro = showTotalBudget ? "Compare FY 2027 budget totals and staffing." :
      "Compare budgeted staffing and spending on personnel and operations, including contracted services.";
    return heading + '<p>' + intro + '</p>' +
      '<div class="wc-data-table-scroll" tabindex="0" role="region" aria-labelledby="dept-comparison-heading">' +
      '<table class="wc-data-table"><thead><tr><th scope="col">County</th><th scope="col">Office or division</th>' +
      (showTotalBudget ? '<th scope="col" class="wc-num">Total Budget</th>' :
        '<th scope="col" class="wc-num">Personnel</th><th scope="col" class="wc-num">Operating</th><th scope="col" class="wc-num">Total</th>') +
      '<th scope="col" class="wc-num">Staffing</th>' +
      '<th scope="col">Sources</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
      '<p class="wc-data-source-note">' + note + '</p>';
  }

  // Key figures shown above the tabs (same three boxes as the Info Popup).
  function keyFiguresHtml(stats) {
    var signed = function (value, text) { return (value > 0 ? "+" : value < 0 ? "\u2212" : "") + text; };
    var fteDelta = stats.fte - stats.priorFte;
    var budgetLabel = independent ? "FY 2027 expenditure budget" : "FY 2027 operating budget";
    var budgetScope = independent ? "Includes capital where budgeted" : "Personnel and operating; capital shown separately";
    if (document.getElementById("tax-collector-funding-note")) {
      budgetLabel = "FY 2027 county commission payments";
      budgetScope = "Before the return of excess fees";
    }
    if (/(?:^|\/)clerk-of-courts-and-county-comptroller\.html$/i.test(location.pathname)) {
      budgetLabel = "FY 2027 Board-funded budget";
      budgetScope = "Net of the Clerk's own revenues";
    }
    return '<div class="wc-personnel-dept-summary wc-dept-beta-figures">' +
      '<div><span>' + budgetLabel + '</span><b>' + money(stats.current) + '</b><small>' + budgetScope + '</small></div>' +
      '<div><span>Change from FY 2026</span><b class="' + (stats.change < 0 ? "is-decrease" : "is-increase") + '">' + signed(stats.change, money(stats.change)) + '</b><small>' + (stats.pct === null ? "No FY 2026 base" : signed(stats.pct, Math.abs(stats.pct).toFixed(1) + "%") + " from " + money(stats.prior)) + '</small></div>' +
      ((!independent || stats.staffing.length) && !PROGRAM_PAGE_RE.test(location.pathname) ? '<div><span>Budgeted positions</span><b>' + fteText(stats.fte) + ' FTE</b><small>' + (fteDelta === 0 ? "No change from FY 2026" : signed(fteDelta, fteText(Math.abs(fteDelta))) + " FTE from " + fteText(stats.priorFte)) + '</small></div>' : '') +
    '</div>';
  }

  // Tourism Administration offices: the same Statement of Function, goal,
  // workload and core services printed in the FY 2027 budget book
  // (scripts/print/build-departments-and-services.mjs), plus the staffing
  // department each office's positions are budgeted under.
  var TOURISM_OFFICE_LABELS = {
    "tourism-administration": "Tourism Administration",
    "sales-and-visitor-center": "Sales and Visitors Center",
    "communications": "Communications",
    "marketing": "Marketing",
    "north-walton": "North Walton"
  };
  // Tourism office performance measures from the Tourism Department pages
  // of the Walton County Annual Reports (2022 p. 26, 2023 p. 34, 2024
  // p. 38). 2025-2027 are projected flat at the 2024 level, since the
  // direction of these measures isn't known; their trend reads Steady.
  // Each row: [service index, measure, 2022, 2023, 2024, 2025, 2026, 2027, note].
  var TOURISM_OFFICE_MEASURES = {
    "sales-and-visitor-center": [
      [0, "Meeting leads generated for partners", "185", "209", "234", "234", "234", "234", ""],
      [1, "Visitor Center visitor count", "17,712", "17,313", "18,309", "18,309", "18,309", "18,309", ""],
      [1, "Visitor Center merchandise sales", "$188,961", "$219,627", "$231,804", "$231,804", "$231,804", "$231,804", ""]
    ],
    "marketing": [
      [0, "Total paid media impressions", "300,732,064", "251,223,913", "171,549,291", "171,549,291", "171,549,291", "171,549,291", ""],
      [1, "Website visits", "1,375,592", "1,423,420", "1,894,677", "1,894,677", "1,894,677", "1,894,677", ""],
      [1, "YouTube video views", "6,438,932", "6,185,756", "4,197,623", "4,197,623", "4,197,623", "4,197,623", ""],
      [1, "BookDirect visits", "33,020", "25,270", "22,263", "22,263", "22,263", "22,263", ""]
    ],
    "communications": [
      [0, "Earned media value", "$8,894,798", "$3,800,572", "$2,069,323", "$2,069,323", "$2,069,323", "$2,069,323", ""],
      [1, "Beach safety texts sent", "6,730,695", "7,939,656", "6,109,270", "6,109,270", "6,109,270", "6,109,270", ""]
    ]
  };
  function tourismMeasureTableHtml(rows) {
    function cell(value) { return value ? escapeHtml(value) : '<span class="wc-dept-measure-empty" aria-label="Not reported">&mdash;</span>'; }
    var head = '<thead><tr><th scope="col">Measure</th><th scope="col" class="wc-num">2022</th><th scope="col" class="wc-num">2023</th><th scope="col" class="wc-num">2024</th><th scope="col" class="wc-num">2025</th><th scope="col" class="wc-num is-target">FY27 Target</th></tr></thead>';
    var body = rows.map(function (row) {
      return '<tr><th scope="row">' + escapeHtml(row[1]) + '</th>' +
        [row[2], row[3], row[4], row[5]].map(function (value) { return '<td class="wc-num">' + cell(value) + '</td>'; }).join("") +
        '<td class="wc-num is-target">' + cell(row[7]) + '</td></tr>' +
        '';
    }).join("");
    return '<div class="wc-dept-measure-table-scroll" tabindex="0" role="region" aria-label="Performance measures"><table class="wc-dept-measure-table" data-trend-kind="steady">' + head + '<tbody>' + body + '</tbody></table></div>';
  }
  // Beach Operations' offices keep their own Statement of Function text but
  // add the print book's goal and challenge, and use the full Personnel
  // Ledger of the staffing department their positions are budgeted under.
  // Their core services come from the department's performance measures.
  var BEACH_OFFICE_PROFILES = {
    "beach-operations": {
      keepNarrative: true,
      goal: "Maintain clean, safe, reliable, and accessible beach and bay facilities for residents and visitors.",
      workload: "Keep beach and bay access sites clean during peak season while completing repairs at heavily used facilities.",
      staffing: "Tourism Beach Operations"
    },
    "beach-tram": {
      keepNarrative: true,
      goal: "Provide safe, reliable, and convenient beach transportation that improves access and reduces vehicle pressure in high-demand areas.",
      workload: "Match shuttle frequency to peak demand so riders can reach the beach without long waits.",
      staffing: "Tourism Beach Tram"
    }
  };
  function officeProfileFor(id) {
    return TOURISM_OFFICE_PROFILES[id] || BEACH_OFFICE_PROFILES[id] || null;
  }
  var TOURISM_OFFICE_PROFILES = {
    "tourism-administration": {
      "sof": "Tourism Administration provides executive leadership, financial stewardship, strategic coordination, and administrative support for Walton County Tourism. The office sustains the revenue base needed for visitor services and tourism-funded community investments while coordinating the work of marketing, communications, sales, visitor services, beach operations, and industry partners.",
      "goal": "Steward visitor-funded resources and coordinate tourism programs that support a strong economy and community quality of life.",
      "workload": "Match competing tourism requests to eligible uses of lodging-tax revenue and document how each expense qualifies.",
      "services": [
        [
          "Lead tourism strategy",
          "Sets priorities and coordinates tourism programs and investments."
        ],
        [
          "Steward tourism resources",
          "Oversees Tourist Development Tax-supported budgets, contracts, and compliance."
        ],
        [
          "Support partners and offices",
          "Aligns staff, industry partners, and community stakeholders around a year-round destination strategy."
        ]
      ],
      "staffing": "Tourism Administration"
    },
    "sales-and-visitor-center": {
      "sof": "The Group Sales team generates new business opportunities and builds awareness of Walton County for meetings and conventions, incentives, weddings, and consumer travel. Visitor Center staff provide trusted destination information and help connect guests with local places, services, and experiences.",
      "goal": "Generate qualified group business and provide accurate, welcoming visitor information that supports a positive Walton County experience.",
      "workload": "Follow up on group sales leads while keeping the visitor center available for walk-in questions.",
      "services": [
        [
          "Develop group business",
          "Builds relationships with meeting, wedding, incentive, and travel planners."
        ],
        [
          "Operate visitor services",
          "Provides in-person destination guidance, materials, and referrals."
        ],
        [
          "Represent the destination",
          "Participates in sales missions, trade activity, and partner outreach."
        ]
      ],
      "staffing": "Tourism Sales and Visitors Center"
    },
    "communications": {
      "sof": "The Communications Division supports Walton County Tourism through earned and owned media that inspire travel and inform visitors, residents, partners, and stakeholders. The division manages strategic communications, public relations, media activities, familiarization tours, press visits, industry relations, and community education about tourism's local value.",
      "goal": "Build informed, credible relationships that strengthen destination awareness and understanding of tourism's role in Walton County.",
      "workload": "Keep beach safety messages current as conditions change and respond promptly to media inquiries.",
      "services": [
        [
          "Manage public relations",
          "Coordinates media relations, press visits, releases, and destination storytelling."
        ],
        [
          "Inform partners and residents",
          "Shares timely tourism information with community and industry stakeholders."
        ],
        [
          "Build owned content",
          "Develops useful content across County tourism communication channels."
        ]
      ],
      "staffing": "Tourism Communications"
    },
    "marketing": {
      "sof": "The Marketing Division uses research, creative campaigns, digital channels, social media, and travel-trade coordination to communicate Walton County's destination experiences to priority audiences. This work supports visitor spending, local employment, and a diversified tourism economy.",
      "goal": "Use research-led marketing to sustain high-value visitation and measurable economic benefit for Walton County.",
      "workload": "Determine which paid campaigns bring visitors to local businesses so future advertising dollars go where they work best.",
      "services": [
        [
          "Plan and place destination advertising",
          "Develops integrated campaigns and media investments for priority markets."
        ],
        [
          "Manage digital visitor engagement",
          "Operates web, social, email, customer-relationship, and digital-asset platforms."
        ],
        [
          "Measure market performance",
          "Uses tourism research and analytics to guide audiences, timing, and investment."
        ]
      ],
      "staffing": "Tourism Marketing"
    }
  };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; });
  }

  // Click-to-play video: show the YouTube thumbnail and load the player only
  // when it is clicked (the page holds the URL in data-src).
  function setupLiteVideo() {
    Array.prototype.forEach.call(document.querySelectorAll("iframe.wc-department-video[data-src]"), function (frame) {
      if (frame.dataset.betaLite) return;
      frame.dataset.betaLite = "1";
      var id = frame.getAttribute("data-youtube-id");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "wc-beta-video-play";
      button.setAttribute("aria-label", "Play video: " + (frame.getAttribute("title") || "department video"));
      button.innerHTML = (id ? '<img src="https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg" alt="" loading="lazy">' : "") +
        '<span class="wc-beta-video-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>';
      frame.style.visibility = "hidden";
      frame.parentNode.insertBefore(button, frame);
      button.addEventListener("click", function () {
        frame.src = frame.getAttribute("data-src").replace("autoplay=0", "autoplay=1").replace("mute=1", "mute=0");
        frame.removeAttribute("data-src");
        frame.style.visibility = "";
        button.remove();
        frame.focus();
      });
    });
  }
  setupLiteVideo();

  // Swap an element for a new tag, keeping its classes and children.
  function retag(el, tag) {
    if (!el || el.tagName.toLowerCase() === tag) return el;
    var next = document.createElement(tag);
    Array.prototype.forEach.call(el.attributes, function (attr) { next.setAttribute(attr.name, attr.value); });
    while (el.firstChild) next.appendChild(el.firstChild);
    el.parentNode.replaceChild(next, el);
    return next;
  }

  function numbersIn(text) {
    return (String(text).match(/-?\d[\d,]*\.?\d*/g) || []).map(function (n) { return Number(n.replace(/,/g, "")); });
  }

  // Tiny line of the reported years; for a combined measure ("23 & 20,000")
  // it draws whichever part moved the most.
  function sparkline(years) {
    var parts = Math.min.apply(null, years.map(function (y) { return y.length; }));
    var best = 0, bestRange = -1;
    for (var p = 0; p < parts; p++) {
      var values = years.map(function (y) { return y[p]; });
      var lo = Math.min.apply(null, values), hi = Math.max.apply(null, values);
      var range = hi ? (hi - lo) / Math.abs(hi) : 0;
      if (range > bestRange) { bestRange = range; best = p; }
    }
    var series = years.map(function (y) { return y[best]; });
    var min = Math.min.apply(null, series), max = Math.max.apply(null, series);
    var w = 56, h = 18;
    var points = series.map(function (value, i) {
      var x = series.length > 1 ? i / (series.length - 1) * (w - 4) + 2 : w / 2;
      var y = max === min ? h / 2 : h - 2 - (value - min) / (max - min) * (h - 4);
      return x.toFixed(1) + "," + y.toFixed(1);
    });
    var last = points[points.length - 1].split(",");
    return '<svg class="wc-beta-spark" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><polyline points="' + points.join(" ") + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + last[0] + '" cy="' + last[1] + '" r="2.4" fill="currentColor"/></svg>';
  }

  // Adds a Trend column (first reported year to 2025) and marks a FY27
  // target that differs from 2025.
  // Each value cell carries its column name so phones can show a measure as
  // a small card ("2025: 6,136") instead of a squeezed table row.
  function labelMeasureCells(table) {
    var headRow = table.tHead && table.tHead.rows[0];
    if (!headRow) return;
    var labels = Array.prototype.map.call(headRow.cells, function (cell) { return cell.textContent.trim(); });
    Array.prototype.forEach.call(table.tBodies[0] ? table.tBodies[0].rows : [], function (row) {
      if (row.cells.length !== labels.length) return;
      Array.prototype.forEach.call(row.cells, function (cell, index) {
        if (index > 0) cell.setAttribute("data-label", labels[index]);
      });
    });
  }

  function enhanceMeasureTable(table) {
    if (table.dataset.betaTrend) return;
    table.dataset.betaTrend = "1";
    var headRow = table.tHead && table.tHead.rows[0];
    if (!headRow) return;
    var headers = Array.prototype.map.call(headRow.cells, function (cell) { return cell.textContent.trim().toLowerCase(); });
    var targetIndex = headers.findIndex(function (h) { return /target/.test(h); });
    if (targetIndex < 2) return;
    var trendHead = document.createElement("th");
    trendHead.scope = "col";
    trendHead.textContent = "Trend";
    trendHead.className = "wc-beta-trend-col";
    headRow.insertBefore(trendHead, headRow.cells[targetIndex]);
    Array.prototype.forEach.call(table.tBodies[0] ? table.tBodies[0].rows : [], function (row) {
      if (row.cells.length <= targetIndex) return;
      var years = [];
      for (var i = 1; i < targetIndex; i++) {
        var nums = numbersIn(row.cells[i].textContent);
        if (nums.length) years.push(nums);
      }
      var cell = document.createElement("td");
      cell.className = "wc-beta-trend-col";
      if (years.length >= 2) {
        var first = years[0], last = years[years.length - 1];
        var up = 0, down = 0;
        for (var k = 0; k < Math.min(first.length, last.length); k++) {
          if (last[k] > first[k]) up++;
          else if (last[k] < first[k]) down++;
        }
        var kind = table.dataset.trendKind || (up && !down ? "up" : down && !up ? "down" : up && down ? "mixed" : "steady");
        var label = { up: "Rising", down: "Falling", mixed: "Mixed", steady: "Steady" }[kind];
        var arrow = { up: "↗", down: "↘", mixed: "↕", steady: "→" }[kind];
        cell.innerHTML = sparkline(years) + ' <span class="wc-beta-trend is-' + kind + '"><b aria-hidden="true">' + arrow + "</b>" + label + "</span>";
        var target = row.cells[targetIndex];
        var targetNums = numbersIn(target.textContent);
        if (targetNums.length && targetNums.join("|") !== last.join("|")) target.classList.add("wc-beta-target-changed");
        else target.classList.add("wc-beta-target-same");
      } else {
        cell.innerHTML = '<span class="wc-beta-trend is-none">&mdash;</span>';
      }
      row.insertBefore(cell, row.cells[targetIndex]);
    });
  }

  // Builds one ledger from department-services.js as a titled page section.
  function ledgerSection(build, title) {
    var ledger = build && build();
    var section = ledger && window.WCBudgetData.buildLedgerSection({ title: title, html: ledger.html, bodyClassName: ledger.bodyClassName });
    if (!section) return null;
    if (ledger.mounted) ledger.mounted(section);
    return section;
  }

  // The graph's legend goes in its heading row so the chart can use the full
  // width.
  function graphSection(build, title) {
    var section = ledgerSection(build, title);
    var legend = section && section.querySelector(".wc-snapshot-chart-legend");
    if (legend) section.querySelector(".wc-dept-beta-ledger-tools").appendChild(legend);
    return section;
  }

  // Adds a "Who Pays" column (who contributes, plus how to read it) to the
  // revenue ledger from the Who Pays ledger, matched by revenue name.
  function mergeWhoPays(revenueSection, whoPaysSection, department) {
    var norm = function (text) { return String(text || "").toLowerCase().replace(/\s+/g, " ").trim(); };
    var whoTable = whoPaysSection && whoPaysSection.querySelector("table");
    var revTable = revenueSection && revenueSection.querySelector("table.wc-data-table");
    if (!revTable || !revTable.tHead) return false;
    var whoHead = whoTable ? Array.from(whoTable.tHead.rows[0].cells, function (c) { return norm(c.textContent); }) : [];
    var contributesAt = whoHead.findIndex(function (h) { return /who contributes/.test(h); });
    var howAt = whoHead.findIndex(function (h) { return /how to read/.test(h); });
    var bySource = {};
    Array.prototype.forEach.call(contributesAt >= 0 && whoTable.tBodies[0] ? whoTable.tBodies[0].rows : [], function (row) {
      if (row.cells.length <= contributesAt) return;
      bySource[norm(row.cells[0].textContent)] = {
        who: row.cells[contributesAt].textContent.trim(),
        how: howAt >= 0 && row.cells[howAt] ? row.cells[howAt].textContent.trim() : ""
      };
    });
    var headRow = revTable.tHead.rows[0];
    var headCells = Array.prototype.slice.call(headRow.cells);
    var nameAt = headCells.findIndex(function (c) { return /revenue name/.test(norm(c.textContent)); });
    var firstYear = headCells.findIndex(function (c) { return /fy 20\d\d/.test(norm(c.textContent)); });
    if (nameAt < 0 || firstYear < 0) return false;
    var matched = 0;
    var th = document.createElement("th");
    th.scope = "col";
    th.className = "wc-beta-who-pays-col";
    th.textContent = "Who Pays";
    headRow.insertBefore(th, headCells[firstYear]);
    Array.prototype.forEach.call(revTable.tBodies, function (tbody) {
      Array.prototype.forEach.call(tbody.rows, function (row) {
        var cells = Array.prototype.slice.call(row.cells);
        // Rows that don't follow the column layout (subtotals spanning
        // columns): widen their first cell instead.
        if (cells.length < headCells.length) { if (cells[0]) { cells[0].colSpan = (cells[0].colSpan || 1) + 1; cells[0].dataset.whoPaysSpan = "1"; } return; }
        var td = document.createElement("td");
        td.className = "wc-beta-who-pays-col";
        var info = bySource[norm(cells[nameAt].textContent)];
        if (!info && cells[nameAt].textContent.trim() && window.WCFundingSources?.classify &&
            !row.matches(".wc-table-total-row, .wc-table-subtotal-row")) {
          var funding = window.WCFundingSources.classify({
            Revenue_Name: cells[nameAt].textContent,
            Revenue_Type: cells[0].textContent,
            Note: row.querySelector(".wc-itemized-description-column")?.textContent
          }, norm(department || departmentName));
          info = bySource[norm(funding.source)] || { who: funding.payer, how: funding.detail };
        }
        if (info) {
          matched++;
          td.innerHTML = "<strong></strong>" + (info.how ? "<small></small>" : "");
          td.querySelector("strong").textContent = info.who;
          if (info.how) td.querySelector("small").textContent = info.how;
        }
        row.insertBefore(td, cells[firstYear]);
      });
    });
    Array.prototype.forEach.call(revTable.tFoot ? revTable.tFoot.rows : [], function (row) {
      var cells = Array.prototype.slice.call(row.cells);
      if (cells.length < headCells.length) { if (cells[0]) { cells[0].colSpan = (cells[0].colSpan || 1) + 1; cells[0].dataset.whoPaysSpan = "1"; } return; }
      var footTd = document.createElement("td");
      footTd.className = "wc-beta-who-pays-col";
      row.insertBefore(footTd, cells[firstYear]);
    });
    // Who Pays drops out while prior years are shown (the table is already
    // wide); widened subtotal cells give the column back.
    var card = revTable.closest(".wc-budget-lines-card");
    if (card) {
      var syncWhoPays = function () {
        var hide = card.classList.contains("show-prior-years");
        revTable.classList.toggle("wc-who-pays-hidden", hide);
        revTable.querySelectorAll("[data-who-pays-span]").forEach(function (cell) {
          var widened = cell.dataset.whoPaysSpan === "1";
          if (hide === widened) {
            cell.colSpan = Math.max(1, (cell.colSpan || 1) + (hide ? -1 : 1));
            cell.dataset.whoPaysSpan = hide ? "0" : "1";
          }
        });
      };
      syncWhoPays();
      new MutationObserver(syncWhoPays).observe(card, { attributes: true, attributeFilter: ["class"] });
    }
    return matched > 0;
  }

  // The Budget Ledger already lists capital items and contracts as their
  // own lines, but hides lines that are new for FY 2027 (no FY 2026 budget)
  // until prior years are shown. Show those new lines.
  function foldIntoLedger(ledgerSection, contractSection, capitalSection, expenses, extraLedgers) {
    var detailRow = ledgerSection && ledgerSection.querySelector("tr.wc-budget-line-detail-row");
    var capitalTotal = ledgerSection?.querySelector("tr.wc-profile-capital-total-row");
    var table = (detailRow || capitalTotal)?.closest("table");
    if (!table) return false;
    Array.prototype.forEach.call(table.querySelectorAll("tbody tr.wc-budget-line-detail-row.wc-budget-line-zero-prior-budget"), function (row) {
      if (row.classList.contains("wc-budget-line-zero-current") || row.classList.contains("wc-table-subtotal-row")) return;
      row.classList.add("wc-beta-show");
    });
    var contractRows = contractSection ? Array.from(contractSection.querySelectorAll("tbody tr:not(.wc-table-total-row)")) : [];
    // Lines from every ledger on the page (the main one plus any program
    // ledgers), so a contract attaches to whichever one holds its line.
    var extraTables = (extraLedgers || []).map(function (section) { return section.querySelector("table"); }).filter(Boolean);
    var expenseRows = [table].concat(extraTables).reduce(function (all, ledgerTable) {
      return all.concat(Array.from(ledgerTable.querySelectorAll("tbody tr.wc-budget-line-detail-row:not(.wc-table-subtotal-row):not(.wc-budget-line-zero-current)")));
    }, []);
    function normalizedText(cell) {
      return cell ? cell.textContent.trim().replace(/\s+/g, " ").toLowerCase() : "";
    }
    contractRows.forEach(function (contract) {
      if (contract.cells.length < 5) return;
      var service = normalizedText(contract.cells[0]);
      var matches = expenseRows.filter(function (row) {
        var description = normalizedText(row.querySelector(".wc-itemized-description-column"));
        // Some contracts are their own account (e.g. 534001 Guardrail
        // Services), named in the account-name cell with no description.
        var accountNameMatch = Array.prototype.some.call(row.cells, function (cell) { return normalizedText(cell) === service; });
        return (description === service || description.split(/\s+—\s+|;\s+/).includes(service) || accountNameMatch) &&
          normalizedText(row.cells[row.cells.length - 1]) === normalizedText(contract.cells[4]);
      });
      // One consistent second line under the description:
      // "[View document →] · Provider: X" (pill button first). Missing
      // providers or documents are simply left out.
      var detail = document.createElement("small");
      detail.className = "wc-beta-ledger-line-note wc-beta-contract-detail";
      var provider = contract.cells[1].textContent.trim();
      var parts = [];
      if (provider && !/^not (listed|provided)$/i.test(provider)) parts.push(document.createTextNode("Provider: " + provider));
      var sourceLink = contract.cells[2].querySelector("a");
      if (sourceLink) {
        // Same pill button as before (cloned from the contract sheet link).
        var documentLink = sourceLink.cloneNode(true);
        // Document link first, so every link lines up at the start of the line.
        parts.unshift(documentLink);
      }
      parts.forEach(function (part, index) {
        if (index) detail.append(" · ");
        detail.append(part);
      });
      if (matches.length === 1) {
        if (parts.length) (matches[0].querySelector(".wc-itemized-description-column") || matches[0].cells[matches[0].cells.length - 2]).append(detail);
      } else {
        // Some contracts sit inside a combined account line. Show the
        // reference in the same table without adding another budget amount.
        var referenceRow = document.createElement("tr");
        var referenceCell = referenceRow.insertCell();
        referenceCell.colSpan = table.tHead.rows[0].cells.length;
        referenceCell.append(contract.cells[0].textContent.trim() + " · " + contract.cells[4].textContent.trim() + " · ", detail);
        var total = table.querySelector("tr.wc-table-total-row");
        (total?.parentElement || table.tBodies[0]).insertBefore(referenceRow, total);
      }
    });
    if (contractSection) contractSection.remove();

    // The ledger has only a "Capital Outlay Total" line, so list the
    // capital items above it using the ledger's own columns, even when all
    // operating rows are marked as new or have zero amounts.
    var capitalAdded = 0;
    var totalRow = capitalTotal;
    var columns = totalRow?.closest("table").tHead?.rows[0]?.cells;
    // Capital budget lines, to show each item's account (matched by amount).
    var capitalLines = (expenses || []).filter(function (row) {
      return /capital/i.test(String(row.Object_Type || "")) && (Number(row.FY2027_Proposed) || 0) !== 0;
    });
    if (totalRow && columns?.length >= 5 && capitalSection) {
      Array.prototype.forEach.call(capitalSection.querySelectorAll("tbody tr"), function (item) {
        if (item.classList.contains("wc-table-total-row") || item.cells.length < 3) return;
        var c = item.cells;
        // Items a program ledger already lists as its own capital lines.
        var itemAmount = c[c.length - 1].textContent.trim();
        var itemName = c[1].textContent.trim().toLowerCase();
        var listed = extraTables.some(function (ledgerTable) {
          return Array.prototype.some.call(ledgerTable.querySelectorAll("tbody tr.wc-budget-line-detail-row:not(.wc-table-subtotal-row)"), function (row) {
            var description = row.querySelector(".wc-itemized-description-column");
            return /capital/i.test(row.cells[0].textContent) && row.cells[row.cells.length - 1].textContent.trim() === itemAmount &&
              description && description.textContent.trim().toLowerCase() === itemName;
          });
        });
        if (listed) { capitalAdded++; return; }
        var row = document.createElement("tr");
        row.className = "wc-beta-capital-row";
        Array.from(columns).forEach(function (column) {
          row.insertCell().className = column.className;
        });
        var amount = Number(c[c.length - 1].textContent.replace(/[^0-9.\-]/g, "")) || 0;
        var lineIndex = capitalLines.findIndex(function (line) { return Math.round(Number(line.FY2027_Proposed) || 0) === Math.round(amount) &&
          String(line.Note || line.Project_Name || line.Object_Name || "Capital investment").trim() === c[1].textContent.trim(); });
        var line = lineIndex >= 0 ? capitalLines.splice(lineIndex, 1)[0] : null;
        row.cells[0].textContent = "Capital Outlay";
        row.cells[1].textContent = line ? String(line.Object_Code || "").trim() : "";
        row.cells[2].textContent = line ? String(line.Object_Name || "").trim() : "Capital item";
        if (line?.Object_Code) row.cells[2].dataset.objectCode = String(line.Object_Code).trim();
        row.cells[3].textContent = c[1].textContent.trim();
        if (c.length >= 4 && !/^\s*[—–-]\s*$/.test(c[2].textContent)) {
          var reference = document.createElement("small");
          reference.className = "wc-beta-ledger-line-note";
          reference.textContent = c[2].textContent.trim();
          row.cells[3].appendChild(reference);
        }
        row.cells[row.cells.length - 1].textContent = c[c.length - 1].textContent.trim();
        totalRow.parentNode.insertBefore(row, totalRow);
        capitalAdded++;
      });
    }
    if (capitalSection) {
      if (capitalAdded || !capitalSection.querySelector("table")) capitalSection.remove();
      else appendLedgerReference(ledgerSection, capitalSection, "Capital item details");
    }
    return true;
  }

  function appendLedgerReference(ledger, section, label) {
    var details = document.createElement("details");
    var summary = document.createElement("summary");
    summary.textContent = label;
    details.append(summary, section.querySelector(".wc-dept-beta-ledger-body"));
    ledger.appendChild(details);
    section.remove();
  }

  function build() {
    if (content.dataset.deptBeta) return;
    content.dataset.deptBeta = "1";
    document.documentElement.classList.add("wc-dept-beta");
    // Office views share their parent's URL and data loader. Change only
    // display labels, retaining departmentName for the parent data lookup.
    var pageSlug = location.pathname.split("/").pop().replace(/\.html$/, "");
    var requestedOffice = new URLSearchParams(location.search).get("office") || "";
    var officeTitle = pageSlug === "tourism-administration" ? TOURISM_OFFICE_LABELS[requestedOffice] :
      pageSlug === "tourism-beach-operations" && requestedOffice === "beach-tram" ? "Beach Tram" : "";
    if (officeTitle) {
      heading.textContent = officeTitle;
      document.title = officeTitle + " — Walton County FY 2027 Budget";
    }

    var functionSection = content.querySelector(".wc-dept-function-services");
    var statementTitle = functionSection && functionSection.querySelector("#wc-dept-function-services-title");
    var media = functionSection && functionSection.querySelector(".wc-dept-supporting-media");
    // Constitutional officers' submitted budget requests: shown in their own
    // tab from a local copy (the County site blocks embedding), instead of
    // as a link in the Statement of Function.
    var submittedDocs = {
      "45225": { file: "sheriff-submitted-budget.pdf" },
      "45479": { file: "tax-collector-submitted-budget.pdf" },
      "45227": { file: "clerk-submitted-budget.pdf" },
      "45269": { file: "property-appraiser-submitted-budget.pdf" },
      "45234": { file: "supervisor-of-elections-submitted-budget.pdf" }
    };
    var submittedDoc = null;
    Array.prototype.forEach.call(content.querySelectorAll("a[href*='DocumentCenter/View/']"), function (link) {
      var id = (link.getAttribute("href").match(/DocumentCenter\/View\/(\d+)/) || [])[1];
      if (!id || !submittedDocs[id]) return;
      submittedDoc = { file: submittedDocs[id].file, source: link.href };
      var holder = link.closest("p");
      link.remove();
      if (holder && !holder.textContent.trim()) holder.remove();
    });
    var pageSupportingDocs = {
      "circuit-court": { title: "Circuit Court Budget", file: "circuit-court-submitted-budget.pdf", source: "https://www.mywaltonfl.gov/DocumentCenter/View/45226/Circuit-Court-Budget" },
      "court-technology-and-innovations": { title: "Court Administration Budget", file: "court-administration-submitted-budget.pdf", source: "https://www.mywaltonfl.gov/DocumentCenter/View/45230/Court-Administration-Budget" },
      "county-court": { title: "County Court Budget", file: "county-court-submitted-budget.pdf", source: "https://www.mywaltonfl.gov/DocumentCenter/View/45228/County-Court-Budget" },
      "medical-examiner": { title: "Medical Examiner Budget", file: "medical-examiner-submitted-budget.pdf", source: "https://www.mywaltonfl.gov/DocumentCenter/View/45253/D1MEO-2026-2027-Budget-Proposal-6-1-26" },
      "public-defender": { title: "Public Defender Court Technology Request", file: "public-defender-submitted-budget.pdf", source: "https://www.mywaltonfl.gov/DocumentCenter/View/45229/Public-Defender" },
      "south-walton-fire-and-state-control": { title: "South Walton Fire & State Control Budget", file: "south-walton-fire-submitted-budget.pdf", source: "https://www.mywaltonfl.gov/DocumentCenter/View/45232/South-Walton-Fire--State-Control-Budget" },
      "state-attorney": { title: "State Attorney Court Technology Request", file: "state-attorney-submitted-budget.pdf", source: "https://www.mywaltonfl.gov/DocumentCenter/View/45231/State-Attorney-Technology-Budget" },
      "walton-county-health-department": { title: "Walton County Health Department Budget", file: "health-department-submitted-budget.pdf", source: "https://www.mywaltonfl.gov/DocumentCenter/View/45235/Walton-County-Health-Department-Budget" }
    };
    if (!submittedDoc && pageSupportingDocs[pageSlug]) {
      submittedDoc = Array.isArray(pageSupportingDocs[pageSlug]) ? pageSupportingDocs[pageSlug][0] : pageSupportingDocs[pageSlug];
    }
    var supportingDocuments = pageSupportingDocs[pageSlug]
      ? (Array.isArray(pageSupportingDocs[pageSlug]) ? pageSupportingDocs[pageSlug] : [pageSupportingDocs[pageSlug]])
      : submittedDoc ? [submittedDoc] : [];
    // Remove links to documents now presented in this page's supporting tab.
    var supportingDocumentIds = Object.values(pageSupportingDocs).flat().concat(supportingDocuments).map(function (doc) {
      return (String(doc.source || "").match(/DocumentCenter\/View\/(\d+)/i) || [])[1];
    }).filter(Boolean);
    content.querySelectorAll("a[href]").forEach(function (link) {
      var id = (link.getAttribute("href").match(/DocumentCenter\/View\/(\d+)/i) || [])[1];
      if (!id || supportingDocumentIds.indexOf(id) === -1) return;
      var paragraph = link.closest("p");
      link.remove();
      if (paragraph && !paragraph.textContent.trim() && !paragraph.querySelector("img,iframe,object")) paragraph.remove();
    });
    // Autonomous entities: the state law or agreement that requires the
    // County to fund them, listed under the Statement of Function.
    var STATUTE = "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=";
    var ART_V = ["Florida Constitution, Article V, Section 14", "https://www.leg.state.fl.us/statutes/index.cfm?submenu=3#A5S14"];
    var S29008 = ["Section 29.008, Florida Statutes (county funding of court-related functions)", STATUTE + "0000-0099/0029/Sections/0029.008.html"];
    var fundingAuthority = {
      "circuit-court": [ART_V, S29008],
      "county-court": [ART_V, S29008],
      "court-technology-and-innovations": [S29008, ["Section 28.24(12)(e), Florida Statutes ($2 recording fee for court technology)", STATUTE + "0000-0099/0028/Sections/0028.24.html"]],
      "guardian-ad-litem": [ART_V, S29008],
      "medical-examiner": [
        ["Section 406.08, Florida Statutes (county pays medical examiner fees, salaries and expenses)", STATUTE + "0400-0499/0406/Sections/0406.08.html"],
        ["Amended and Restated Interlocal Agreement for District One Medical Examiner Services (Oct. 10, 2023; sets up the DOMES board and cost shares)", "https://walton.civicweb.net/document/260292/"]
      ],
      "public-defender": [["Section 27.54, Florida Statutes", STATUTE + "0000-0099/0027/Sections/0027.54.html"], S29008],
      "state-attorney": [["Section 27.34, Florida Statutes", STATUTE + "0000-0099/0027/Sections/0027.34.html"], S29008],
      "walton-county-health-department": [["Section 154.01, Florida Statutes (county health department delivery system)", STATUTE + "0100-0199/0154/Sections/0154.01.html"]],
      "south-walton-fire-and-state-control": [
        ["South Walton Fire District EMS interlocal agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/45232/South-Walton-Fire--State-Control-Budget"],
        ["Section 125.27, Florida Statutes (county fire control assessment for the Florida Forest Service)", STATUTE + "0100-0199/0125/Sections/0125.27.html"]
      ],
      "clerk-of-courts-and-county-comptroller": [
        ["Florida Constitution, Article V, Section 16 (clerk of the circuit court) and Article VIII, Section 1(d) (elected county officers)", "https://www.leg.state.fl.us/statutes/index.cfm?submenu=3#A5S16"],
        ["Section 28.12, Florida Statutes (Clerk is clerk and accountant of the Board)", STATUTE + "0000-0099/0028/Sections/0028.12.html"],
        ["Section 218.35, Florida Statutes (two-part budget; County-related part submitted to the Board)", STATUTE + "0200-0299/0218/Sections/0218.35.html"],
        ["Section 28.36, Florida Statutes (court-related budget through the Florida Clerks of Court Operations Corporation)", STATUTE + "0000-0099/0028/Sections/0028.36.html"],
        ["Section 218.36, Florida Statutes (unspent funds returned to the County at year end)", STATUTE + "0200-0299/0218/Sections/0218.36.html"]
      ],
      "property-appraiser": [
        ["Florida Constitution, Article VIII, Section 1(d) (elected county officers, including the property appraiser)", "https://www.leg.state.fl.us/statutes/index.cfm?submenu=3#A8S01"],
        ["Section 195.087, Florida Statutes (budget submitted to and approved by the Department of Revenue)", STATUTE + "0100-0199/0195/Sections/0195.087.html"],
        ["Section 192.091(1), Florida Statutes (taxing authorities billed in proportion to taxes levied; city and school taxes count as County taxes)", STATUTE + "0100-0199/0192/Sections/0192.091.html"],
        ["Section 200.069, Florida Statutes (TRIM notices mailed at the County\u2019s expense)", STATUTE + "0200-0299/0200/Sections/0200.069.html"],
        ["Section 218.36, Florida Statutes (unspent funds returned to the County at year end)", STATUTE + "0200-0299/0218/Sections/0218.36.html"]
      ],
      "supervisor-of-elections": [
        ["Florida Constitution, Article VIII, Section 1(d) (elected county officers, including the supervisor of elections)", "https://www.leg.state.fl.us/statutes/index.cfm?submenu=3#A8S01"],
        ["Section 98.015, Florida Statutes (supervisor duties; compensation paid by the Board)", STATUTE + "0000-0099/0098/Sections/0098.015.html"],
        ["Section 129.201, Florida Statutes (budget submitted to the Board, which may amend it)", STATUTE + "0100-0199/0129/Sections/0129.201.html"],
        ["Section 100.011(3), Florida Statutes (county pays the cost of county and state elections)", STATUTE + "0100-0199/0100/Sections/0100.011.html"],
        ["Section 218.36, Florida Statutes (unspent funds returned to the County at year end)", STATUTE + "0200-0299/0218/Sections/0218.36.html"]
      ],
      "board-of-county-commissioners": [
        ["Florida Constitution, Article VIII, Section 1(e) (five commissioners, staggered four-year terms, one living in each district)", "https://www.leg.state.fl.us/statutes/index.cfm?submenu=3#A8S01"],
        ["Chapter 129, Florida Statutes (county annual budget)", STATUTE + "0100-0199/0129/0129ContentsIndex.html"],
        ["Section 200.065, Florida Statutes (setting the millage rate and adopting the budget)", STATUTE + "0200-0299/0200/Sections/0200.065.html"],
        ["Ordinances 2025-10 and 2025-14 (County Administrator position)", "https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2025-14.pdf"],
        ["Ordinance 2025-15 (Chief Financial Officer and County Attorney positions)", "https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2025-15.pdf"]
      ],
      "sheriffs-office": [
        ["Florida Constitution, Article VIII, Section 1(d) (elected county officers, including the sheriff)", "https://www.leg.state.fl.us/statutes/index.cfm?submenu=3#A8S01"],
        ["Section 30.49, Florida Statutes (Sheriff submits budget to the Board; appeal to the Administration Commission)", STATUTE + "0000-0099/0030/Sections/0030.49.html"],
        ["Section 218.36, Florida Statutes (unspent funds returned to the County at year end)", STATUTE + "0200-0299/0218/Sections/0218.36.html"]
      ],
      "defuniak-springs-cra": [["Section 163.387, Florida Statutes (county tax increment payments to the redevelopment trust fund)", STATUTE + "0100-0199/0163/Sections/0163.387.html"]],
      "e911-fund": [["Section 365.172, Florida Statutes (911 fee)", STATUTE + "0300-0399/0365/Sections/0365.172.html"], ["Section 365.173, Florida Statutes (Emergency Communications Trust Fund)", STATUTE + "0300-0399/0365/Sections/0365.173.html"]],
      "statutory-and-other-agency-funding": [
        ["Section 409.915, Florida Statutes (county Medicaid contribution)", STATUTE + "0400-0499/0409/Sections/0409.915.html"],
        ["Section 154.306, Florida Statutes (Health Care Responsibility Act)", STATUTE + "0100-0199/0154/Sections/0154.306.html"],
        ["Section 394.76, Florida Statutes (local match for mental health and Baker Act services)", STATUTE + "0300-0399/0394/Sections/0394.76.html"]
      ]
    };
    // One source per line, so long statute and agreement names don't run together.
    function authorityLink(item) {
      return '<a href="' + item[1] + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item[0]) + '</a>';
    }
    function authorityBlock(items) {
      return '<div class="wc-dept-funding-authority"><h3 class="wc-profile-section-title">Funding Authority</h3><ul>' +
        items.map(function (item) { return '<li>' + item + '</li>'; }).join("") + '</ul></div>';
    }
    function insertAuthority(host, html) {
      // Officer pages put the statement beside a portrait; keep the list in
      // the text column so it doesn't drop below the photo.
      host = host.querySelector(".wc-constitutional-officer-copy") || host;
      var last = Array.prototype.filter.call(host.children, function (el) { return el.tagName === "P"; }).pop();
      if (last) last.insertAdjacentHTML("afterend", html);
      else host.insertAdjacentHTML("beforeend", html);
    }
    var innovationsSection = pageSlug === "court-technology-and-innovations" && content.querySelector(".court-innovations-supplemental-tables");
    if (innovationsSection && !innovationsSection.querySelector(".wc-dept-funding-authority")) {
      insertAuthority(innovationsSection, authorityBlock([
        authorityLink(["Walton County Ordinance 2004-22 ($65 additional court cost)", "https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2004-22.pdf"]),
        authorityLink(["Section 939.185, Florida Statutes (assessment of additional court costs)", STATUTE + "0900-0999/0939/Sections/0939.185.html"])
      ]));
    }
    var discretionaryFunding = { "non-profit-funding-program": true, "other-agency-funding": true };
    var authorityHost = functionSection || content.querySelector(".statement-of-function");
    if (authorityHost && discretionaryFunding[pageSlug]) {
      var discretionaryItems = ["Board discretionary. No state law requires this funding; the Board of County Commissioners decides each year whether to fund these agencies and how much."];
      if (pageSlug === "non-profit-funding-program") discretionaryItems.push(authorityLink(["Nonprofit Agency Funding Policy (revised March 12, 2024)", "https://www.mywaltonfl.gov/DocumentCenter/View/42943/Nonprofit-Agency-Funding-Policy-31224-2"]));
      insertAuthority(authorityHost, authorityBlock(discretionaryItems));
    }
    if (authorityHost && fundingAuthority[pageSlug]) {
      insertAuthority(authorityHost, authorityBlock(fundingAuthority[pageSlug].map(authorityLink)));
    }
    // Agency-funding pages: each agency's funding request sits next to its
    // signed agreement instead of a loose list of request links.
    // Row: [label, [DocumentCenter ids of its request links], agreement or null,
    //       optional direct request link when the narrative has no link of its own,
    //       optional note under the name, e.g. where a request was made]
    var agencyDocPages = {
      "statutory-and-other-agency-funding": [
        ["Medicaid (County share)", [], ["FY 2026-27 Medicaid County Share Remittance Letter (effective July 1, 2026)", "https://www.mywaltonfl.gov/DocumentCenter/View/46200/FY26-27-Medicaid-Remittance-of-County-Share-of-Matching-Funds---Effective-July-1-2026"]],
        ["Gulf Coast Kids House", ["45237"], null],
        ["Lakeview Center (Baker Act)", ["45238"], ["FY 2026-27 Baker Act Services Agreement ($50,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46197/Lifeview-Funding-Agreement-FY26-27-"]],
        ["Lakeview Center (Mental Health)", ["45239"], ["FY 2026-27 Mental Health and Substance Abuse Services Agreement ($50,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46199/Lifeview-Funding-Agreement--FY26-27_Uni"]],
        ["Lakeview Center (Women & Children)", ["45240"], ["FY 2026-27 Women's Residential Treatment Agreement ($75,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46198/Lifeview-Funding-Agreement--FY26-27_WCC"]]
      ],
      "non-profit-funding-program": [
        ["Point Washington Medical Clinic", [], ["FY 2026-27 Point Washington Medical Clinic Funding Agreement ($20,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46272/FY_27_Funding-Agreement-PWMC"], "https://www.mywaltonfl.gov/DocumentCenter/View/46282/Point-Washington-Medical-Clinic---Application-2"],
        ["Children in Crisis", [], ["FY 2026-27 Children in Crisis Funding Agreement ($17,500)", "https://www.mywaltonfl.gov/DocumentCenter/View/46265/FY-27-Chidren-in-Crisis-Funding-Agreement"], "https://www.mywaltonfl.gov/DocumentCenter/View/46292/Children-in-Crisis-Inc----Application-2"],
        ["Coastal Seniors of South Walton", [], ["FY 2026-27 Coastal Seniors of South Walton Funding Agreement ($35,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46263/Funding-Agreement-Coastal-Seniors--D1-Discretionary"], "https://www.mywaltonfl.gov/DocumentCenter/View/46291/Coastal-Seniors-of-South-Walton-Inc---Application-2"],
        ["Judge Ben Gordon Jr. Family Visitation Center (Safe Connections)", [], ["FY 2026-27 Safe Connections Funding Agreement ($15,500)", "https://www.mywaltonfl.gov/DocumentCenter/View/46274/FY_27_Funding_Agreement-Judge-Ben-Gordon-Jr-Safe-Connections"], "https://www.mywaltonfl.gov/DocumentCenter/View/46285/JUDGE-BEN-GORDON-JR-FAMILY-VISITATION-CENTER---Application-2"],
        ["A Bed 4 Me Foundation", [], ["FY 2026-27 A Bed 4 Me Foundation Funding Agreement ($15,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46262/27_FY_Funding_Agreement-AB4M"], "https://www.mywaltonfl.gov/DocumentCenter/View/46296/A-Bed-4-Me-Foundation---Application-2"],
        ["Cultural Arts Alliance of Walton County", [], ["FY 2026-27 Cultural Arts Alliance of Walton County Funding Agreement ($15,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46261/26-1501-FY-27-Funding-Agreement-CAA"], "https://www.mywaltonfl.gov/DocumentCenter/View/46290/Cultural-Arts-Alliance-of-Walton-County-Inc---Application-2"],
        ["Main Street DeFuniak Springs", [], ["FY 2026-27 Main Street DeFuniak Springs Funding Agreement ($15,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46334/FY_2027_Funding_Agreement-Main-St-DFS"], "https://www.mywaltonfl.gov/DocumentCenter/View/46284/Main-Street-DeFuniak-Springs---Application-2"],
        ["Emerald & Forgotten Coast Adventures", [], ["FY 2026-27 Emerald & Forgotten Coast Adventures Funding Agreement ($15,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46275/forgot-coast"], "https://www.mywaltonfl.gov/DocumentCenter/View/46294/Application-8"],
        ["WHOLE OUTDOORS", [], ["FY 2026-27 Whole Outdoors Funding Agreement ($12,500)", "https://www.mywaltonfl.gov/DocumentCenter/View/46264/FY-2027-Funding-Agreement-Whole-Outdoors"], "https://www.mywaltonfl.gov/DocumentCenter/View/46277/WHOLE-OUTDOORS---Application-2"],
        ["Panhandle Wildlife Rescue", [], ["FY 2026-27 Panhandle Wildlife Rescue Funding Agreement ($12,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46267/FY-27-Funding-Agreement-Panhandle-Wildlife-Rescue"], "https://www.mywaltonfl.gov/DocumentCenter/View/46283/Panhandle-Wildlife-Rescue-Inc---Application-2"],
        ["Caring & Sharing of South Walton", [], ["FY 2026-27 Caring & Sharing of South Walton Funding Agreement ($10,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46276/caring-sharing-sw"], "https://www.mywaltonfl.gov/DocumentCenter/View/46295/Application-7"],
        ["United Way Emerald Coast", [], ["FY 2026-27 United Way Emerald Coast Funding Agreement ($10,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46270/FY-27-Funding-Agreement-United-Way"], "https://www.mywaltonfl.gov/DocumentCenter/View/46279/United-Way-Emerald-Coast-Inc---Application-2"],
        ["Children's Volunteer Health Network", [], ["FY 2026-27 Children’s Volunteer Health Network Funding Agreement ($9,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46266/FY-27-Funding-Agreement-CVHN"], "https://www.mywaltonfl.gov/DocumentCenter/View/46298/Children-Volunteer-app"],
        ["Tri-County Community Council", [], ["FY 2026-27 Tri-County Community Council Funding Agreement ($8,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46269/FY-27-Funding-Agreement-Tri-County"], "https://www.mywaltonfl.gov/DocumentCenter/View/46280/Tri-County-Community-Council-Inc----Application-2"],
        ["Walton County Chamber of Commerce Foundation", [], ["FY 2026-27 Walton County Chamber of Commerce Funding Agreement ($6,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46271/FY-27-Funding-Agreement-WC-Chamber-of-Commerce-Inc"], "https://www.mywaltonfl.gov/DocumentCenter/View/46278/Walton-County-Chamber-of-Commerce-Foundation----Application-2"],
        ["Early Learning Coalition of the Emerald Coast", [], ["FY 2026-27 Early Learning Coalition of the Emerald Coast Funding Agreement ($5,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46307/Budget-Agreement-247"], "https://www.mywaltonfl.gov/DocumentCenter/View/46289/Early-Learning-Coalition-of-the-Emerald-Coast---Application-2"],
        ["Tivoli Historical Society", [], ["FY 2026-27 Tivoli Historical Society Funding Agreement ($5,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46268/FY-27-Funding-Agreement-Tivoli"], "https://www.mywaltonfl.gov/DocumentCenter/View/46281/Tivoli-Historical-Society---Application-3",
          ["Amendment No. 1 adds $5,000 from District Five discretionary funds, for $10,000 total (Oct. 27, 2026, item 26-1730)", "https://walton.civicweb.net/document/542070/Request%20to%20approve%20and%20authorize%20the%20Chairman%20t.pdf?handle=8AC46FBF2EFC49FB9F5E105B82F7F648"]],
        ["Freeport Christmas Angels", [], ["FY 2026-27 Freeport Christmas Angels Funding Agreement ($4,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46273/FY97-Funding-Agreement-Freeport-Christmas-Angels"], "https://www.mywaltonfl.gov/DocumentCenter/View/46288/Freeport-Christmas-Angels--Inc----Application-2"],
        ["Gulf Coast Council of Boy Scouts of America", [], null, "https://www.mywaltonfl.gov/DocumentCenter/View/46286/Gulf-Coast-Council-of-Boy-Scouts-of-America-Inc-DBA_-Gulf-Coast-Council-Scouting-America---Application-1"],
        ["Walton County Citizens Advisory Council on Aging", [], ["FY 2026-27 Emerald Coast Council on Aging Funding Agreement ($35,000)", "https://www.mywaltonfl.gov/DocumentCenter/View/46335/FY-27-Funding-Agreement-ECCOA"], null,
          ["$35,000 allocated (Sept. 8, 2026 minutes, item 39)", "https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/20260908_RM.pdf"]]
      ],
      "other-agency-funding": [
        ["Argyle Volunteer Fire Department", ["45236"], null],
        ["Economic Development Alliance", ["45243"], null],
        ["DeFuniak Springs Interlocal (Life Enrichment Center)", ["45244"], ["Life Enrichment Center 2025–2028 interlocal agreement (signed PDF)", "../assets/documents/program-requests/life-enrichment-center-interlocal-agreement.pdf"]],
        ["Liberty Volunteer Fire Department", ["45241", "45242"], null]
      ]
    };
    var agencyDocs = authorityHost && agencyDocPages[pageSlug];
    if (agencyDocs && !authorityHost.querySelector(".wc-dept-agency-docs")) {
      var requestParas = [];
      var requestLinks = {};
      Array.prototype.forEach.call(authorityHost.querySelectorAll("p > a[href*='DocumentCenter/View/']"), function (a) {
        var id = (a.getAttribute("href").match(/View\/(\d+)/) || [])[1];
        if (!agencyDocs.some(function (d) { return d[1].indexOf(id) !== -1; })) return;
        requestLinks[id] = [a.textContent.trim(), a.getAttribute("href")];
        if (a.parentNode.textContent.trim() === a.textContent.trim()) requestParas.push(a.parentNode);
      });
      var existingAuthority = authorityHost.querySelector(".wc-dept-funding-authority");
      if (requestParas.length || existingAuthority) {
        // Pages whose signed agreements share one term show when they expire.
        // Non-Profit: every FY 2026-27 agreement runs Oct. 1, 2026 through
        // July 31, 2027 (section 6, Term of Agreement).
        var agreementExpires = { "non-profit-funding-program": "July 31, 2027" }[pageSlug];
        var docsHtml = '<div class="wc-dept-agency-docs' + (agreementExpires ? ' wc-has-expires' : '') + '"><div class="wc-dept-agency-docs-head">Funding Request</div><div class="wc-dept-agency-docs-head">Signed Agreement</div>' + (agreementExpires ? '<div class="wc-dept-agency-docs-head">Expires</div>' : '') +
          agencyDocs.map(function (d) {
            var found = d[1].filter(function (id) { return requestLinks[id]; });
            // One request link shows the agency name; extra ones (a letter) keep their own text.
            var req = found.length ? found.map(function (id, i) {
              return authorityLink([i === 0 ? d[0] : requestLinks[id][0].replace(/ Request$/, ""), requestLinks[id][1]]);
            }).join("<br>") : (d[3] ? authorityLink([d[0], d[3]]) : escapeHtml(d[0]));
            if (d[4]) req += '<span class="wc-dept-agency-docs-note">' + authorityLink(d[4]) + '</span>';
            return '<div>' + req + '</div><div>' + (d[2] ? authorityLink(d[2]) : '—') + '</div>' + (agreementExpires ? '<div>' + (d[2] ? agreementExpires : '—') + '</div>' : '');
          }).join("") + '</div>';
        // Pages whose narrative has no per-agency links (Non-Profit) get the
        // table just above Funding Authority.
        if (requestParas.length) requestParas[0].insertAdjacentHTML("beforebegin", docsHtml);
        else existingAuthority.insertAdjacentHTML("beforebegin", docsHtml);
        requestParas.forEach(function (para) { para.remove(); });
      }
    }
    // MSBU Fund: no balance builds up -- each year's Daughette Canal
    // assessments are spent in the same year (FY 2025 ACFR, page 127).
    if (authorityHost && pageSlug === "municipal-service-benefit-unit-fund" && !authorityHost.querySelector(".wc-dept-msbu-balance")) {
      insertAuthority(authorityHost,
        '<div class="wc-dept-agency-programs wc-dept-msbu-balance">' +
          '<h3 class="wc-profile-section-title">Fund Balance</h3>' +
          '<p>The MSBU Fund does not build up a fund balance. Each year it collects the special assessments billed to property owners in the MSBU and spends the same amount, so it ends every year with a fund balance of $0. Its fund balance at the end of FY 2025 (September 30, 2025) was $0, according to the County’s audited financial report.</p>' +
          '<ul>' +
            '<li>FY 2025: $17,829 collected and spent (budget $43,225)</li>' +
            '<li>FY 2024: $6,600 collected and spent</li>' +
            '<li>FY 2023: $6,106 collected and spent</li>' +
            '<li>FY 2022: $13,071 collected and spent</li>' +
            '<li>FY 2021: $13,469 collected and spent</li>' +
            '<li>FY 2020: $64,371 collected and spent</li>' +
            '<li>' + authorityLink(["FY 2025 Annual Comprehensive Financial Report, MSBU Various Special Revenue Fund schedule (page 127)", "https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/Annual_Comprehensive_Financial_Report_Walton_County_Florida_FY2025_ACFR_with_Constitutionals(1).pdf#page=155"]) + '</li>' +
          '</ul>' +
        '</div>');
    }
    // State-Required Health & Human Services also pays for two County
    // programs that have no funding request: indigent cremation and opioid
    // settlement grants.
    var agencyDocsGrid = authorityHost && pageSlug === "statutory-and-other-agency-funding" && authorityHost.querySelector(".wc-dept-agency-docs");
    if (agencyDocsGrid && !authorityHost.querySelector(".wc-dept-agency-programs")) {
      // After the agencies' Funding Authority, which covers the agencies
      // above, not these two programs.
      var agencyAuthority = agencyDocsGrid.nextElementSibling;
      var programsAnchor = agencyAuthority && agencyAuthority.classList.contains("wc-dept-funding-authority") ? agencyAuthority : agencyDocsGrid;
      programsAnchor.insertAdjacentHTML("afterend",
        '<div class="wc-dept-agency-programs">' +
          '<h3 class="wc-profile-section-title">Indigent Cremation Program</h3>' +
          '<p>When someone dies in Walton County and no family member or estate can pay for final arrangements, or the remains go unclaimed, the County pays for a basic cremation. Florida law lets the Board of County Commissioners set the policies for cremating or burying the unclaimed remains of indigent people who die in the county. The FY 2027 budget includes $50,000 for this program, the same as FY 2026.</p>' +
          '<ul>' +
            '<li>' + authorityLink(["Section 406.52, Florida Statutes (county policies for unclaimed remains of indigent persons)", STATUTE + "0400-0499/0406/Sections/0406.52.html"]) + '</li>' +
            '<li>' + authorityLink(["Section 406.50, Florida Statutes (unclaimed remains; disposition)", STATUTE + "0400-0499/0406/Sections/0406.50.html"]) + '</li>' +
          '</ul>' +
          '<h3 class="wc-profile-section-title">Opioid Settlement Program</h3>' +
          '<p>Walton County receives yearly payments from national legal settlements with opioid makers, distributors and pharmacies, shared with Florida counties under the statewide opioid settlement agreement. The money can only be used for approved purposes, such as overdose prevention, addiction treatment and recovery support. The FY 2027 budget includes $254,887 from these payments: $186,119 (Opioid Settlement Year 4) and $68,768 (15% Opioid Settlement Year 4).</p>' +
          '<p>The County awards the money through its Opioid Settlement Grant Program. The Florida Department of Health in Walton County coordinates the application process. Members of the Walton County Overdose Prevention Task Force score the applications, and the recommended awards go to the full task force and then to the Board of County Commissioners, which makes the final decision.</p>' +
          '<ul>' +
            '<li><a href="office-of-management-and-budget.html#opioid">Current opioid program awards and agreements</a></li>' +
            '<li>' + authorityLink(["Opioid Settlement Grant Program", "https://www.mywaltonfl.gov/1533/Opioid-Settlement-Grant-Program"]) + '</li>' +
            '<li>' + authorityLink(["Opioid Settlement Funding: Strategies and Allowable Uses", "https://www.mywaltonfl.gov/DocumentCenter/View/43950"]) + '</li>' +
          '</ul>' +
        '</div>');
    }
    var statementText = Array.prototype.filter.call(functionSection ? functionSection.children : [], function (el) { return el.tagName === "P"; });
    var goalChain = content.querySelector(".wc-dept-goal-chain");
    var goalLabel = goalChain && goalChain.querySelector(".wc-dept-services-label");
    var goalPair = goalChain && goalChain.querySelector(".wc-dept-goal-pair");
    var servicesHead = goalChain && goalChain.querySelector(".wc-dept-core-services-head");
    var serviceNote = goalChain && goalChain.querySelector(".wc-profile-service-note");
    var measureList = goalChain && goalChain.querySelector(".wc-dept-service-measure-list");
    content.classList.add("wc-dept-page");
    var ledgers = window.WCDepartmentLedgers;
    var pageLedgers = ledgers.page;
    var officeLedgers = ledgers.offices;
    // A single Tourism office popup (?office=...) is laid out exactly like a
    // one-office department; the combined page names each office.
    var singleTourismOffice = false;
    try { singleTourismOffice = !!new URLSearchParams(location.search).get("office") && !!content.querySelector(".tourism-admin-section"); } catch (e) {}
    var officeServiceBlocks = [];
    content.querySelectorAll(".tourism-admin-section").forEach(function (office) {
      var profile = officeProfileFor(office.id);
      var narrative = office.querySelector(".tourism-admin-section-narrative");
      if (!narrative) return;
      narrative.classList.add("wc-tourism-office-profile");
      if (!profile) {
        // Offices without a print profile (North Walton) keep their text
        // under the same Statement of Function heading.
        narrative.insertAdjacentHTML("afterbegin", '<h3 class="wc-profile-section-title">Statement of Function</h3>');
        return;
      }
      var goalPairHtml = '<div class="wc-dept-goal-pair">' +
          '<div class="wc-dept-goal-quote"><h3 class="wc-profile-section-title">Department Goal</h3><p>' + escapeHtml(profile.goal) + '</p></div>' +
          '<div class="wc-dept-goal-quote wc-dept-challenge-quote"><h3 class="wc-profile-section-title">Department Challenges</h3><p>' + escapeHtml(profile.workload) + '</p></div>' +
        '</div>';
      if (profile.keepNarrative) {
        narrative.insertAdjacentHTML("afterbegin", '<h3 class="wc-profile-section-title">Statement of Function</h3>');
        narrative.insertAdjacentHTML("beforeend", goalPairHtml);
        return;
      }
      narrative.innerHTML =
        '<h3 class="wc-profile-section-title">Statement of Function</h3>' +
        '<p>' + escapeHtml(profile.sof) + '</p>' +
        '<div class="wc-dept-goal-pair">' +
          '<div class="wc-dept-goal-quote"><h3 class="wc-profile-section-title">Department Goal</h3><p>' + escapeHtml(profile.goal) + '</p></div>' +
          '<div class="wc-dept-goal-quote wc-dept-challenge-quote"><h3 class="wc-profile-section-title">Department Challenges</h3><p>' + escapeHtml(profile.workload) + '</p></div>' +
        '</div>';
      // Core services go in Services & Performance, one block per service,
      // the same as every other department.
      var officeName = TOURISM_OFFICE_LABELS[office.id] || "";
      var officeMeasures = TOURISM_OFFICE_MEASURES[office.id] || [];
      profile.services.forEach(function (service, serviceIndex) {
        // A service with no performance measure is left out.
        var serviceMeasures = officeMeasures.filter(function (row) { return row[0] === serviceIndex; });
        if (!serviceMeasures.length) return;
        var block = document.createElement("section");
        block.className = "wc-dept-service-block";
        block.innerHTML = '<div class="wc-dept-service-head"><h2 class="wc-profile-section-title">' +
          escapeHtml((singleTourismOffice || !officeName ? "" : officeName + " · ") + service[0]) +
          '</h2><p>' + escapeHtml(service[1]) + '</p></div>';
        block.insertAdjacentHTML("beforeend", tourismMeasureTableHtml(serviceMeasures));
        officeServiceBlocks.push(block);
      });
    });
    var narrativeBlock = document.getElementById("department-narrative") || functionSection;
    while (narrativeBlock.parentElement !== content) narrativeBlock = narrativeBlock.parentElement;
    var placeholder = content.querySelector("#department-performance-table");

    // Grants tab (OMB): active grant agreements, from grant-agreements-data.js.
    var GRANT_AGREEMENTS = window.wcGrantAgreements || {};
    // Shown by grantor (A to Z), then largest award first within each grantor.
    var grantRows = (GRANT_AGREEMENTS[pageSlug] || []).slice().sort(function (a, b) {
      var amount = function (g) { return Number(String(g.amount).replace(/[^\d.]/g, "")) || 0; };
      return a.grantor.localeCompare(b.grantor) || amount(b) - amount(a);
    });
    var opioidProgram = (window.wcOpioidProgram || {})[pageSlug];
    // Tabs
    var tabs = [
      ["overview", "Overview"],
      ["submitted", "Requested Budget"],
      ["budget", "Approved Budget"],
      ["budget-graph", "Budget Graph"],
      ["revenue", "Revenue"],
      ["staffing", "Staffing"],
      ["org-chart", "Org Chart"],
      ["services", "Services & Performance"]
    ];
    var hasSupportingDocuments = supportingDocuments.length > 0;
    if (hasSupportingDocuments) tabs.forEach(function (tab) { if (tab[0] === "submitted") tab[1] = "Supporting Document"; });
    // Constitutional officers and autonomous entities submit their budgets
    // outside the Board department process, so they never get the request
    // form. Officers with a published submission get the Supporting Document
    // tab (right after Budget); everyone else in these groups gets no tab.
    // The Board of County Commissioners is listed with the constitutional
    // officers but builds its budget with the Board request form.
    var isBoardCommissioners = /(?:^|\/)board-of-county-commissioners\.html$/i.test(location.pathname);
    var officerSubmission = !isBoardCommissioners && /^(constitutional officers|autonomous entities)$/i.test(profileType || "");
    var constitutionalOfficer = /^constitutional officers$/i.test(profileType || "");
    if (constitutionalOfficer && !isBoardCommissioners) {
      tabs = tabs.filter(function ([key]) { return key !== "staffing"; });
    }
    if (officerSubmission) {
      tabs = tabs.filter(function ([key]) { return key !== "submitted"; });
      tabs.splice(2, 0, ["submitted", "Supporting Document"]);
      // These offices don't use the request form: OMB enters their FY 2028
      // budget by account on its own tab.
      tabs.splice(3, 0, ["omb-entry", "OMB Budget Entry"]);
    }
    var comparisonTemplate = content.querySelector("template[data-department-comparison]");
    var comparisonSlug = location.pathname.split("/").pop().replace(/\.html$/, "");
    var comparisonData = window.WCDepartmentComparisons;
    var tourismOfficeComparison = comparisonSlug === "tourism-administration" &&
      requestedOffice && requestedOffice !== "tourism-administration";
    if (independent && !comparisonData?.departments[comparisonSlug]) comparisonData = null;
    // Departments with no meaningful peer (e.g. the Eagle Springs Grill) get no Comparison tab.
    if (comparisonData && (comparisonData.excluded || []).indexOf(comparisonSlug) !== -1) comparisonData = null;
    if (tourismOfficeComparison) {
      comparisonData = null;
      comparisonTemplate = null;
    }
    if (comparisonTemplate || comparisonData) tabs.splice(3, 0, ["comparison", "Comparison"]);
    var stateAidMount = content.querySelector("#department-state-aid-tables");
    if (stateAidMount) tabs.splice(3, 0, ["state-aid", "State Aid"]);

    var departmentSlug = location.pathname.split("/").pop().replace(/\.html$/, "");
    var departmentAgreements = DEPARTMENT_AGREEMENTS[departmentSlug] || [];
    var showCurrentAgreements = window.WC_SHOW_CURRENT_AGREEMENTS === true;

    // Build rows through the same cleanup used by the Contractual Services
    // Ledger so each item uses the same service, funding, and document link.
    var contractRows = [];
    var budgetApi = window.WCBudgetData;
    if (budgetApi && typeof budgetApi.getContractualServicesRowsFromExpenses === "function") {
      if (officeLedgers.length && typeof budgetApi.getCombinedDepartmentOffices === "function") {
        var officeData = budgetApi.getCombinedDepartmentOffices(departmentName) || [];
        officeLedgers.forEach(function (officeLedger) {
          var office = officeLedger.section;
          var officeDataItem = officeData.find(function (item) { return office && item.id === office.id; });
          budgetApi.getContractualServicesRowsFromExpenses(officeDataItem && officeDataItem.expenses || []).forEach(function (row) {
            contractRows.push({ row: row, office: officeDataItem.label || "" });
          });
        });
      } else {
        budgetApi.getContractualServicesRowsFromExpenses(budgetApi.getDepartmentExpenses(departmentName) || []).forEach(function (row) {
          contractRows.push({ row: row, office: "" });
        });
      }
    }
    // The DeFuniak Springs road-maintenance line is an interlocal agreement,
    // so show it in the agreements table below instead of as a procured
    // contracted service on the Public Works profile. It remains in the
    // budget ledgers and retains its budget amount and agreement document.
    contractRows = contractRows.filter(function (entry) {
      return !(departmentSlug === "public-works" &&
        /defuniak springs interlocal road maintenance/i.test(String(entry.row.Item_Description || "")) &&
        String(entry.row.Contract_Status || "").trim() === "Interlocal Agreement");
    });
    if (contractRows.length || (showCurrentAgreements && departmentAgreements.length)) tabs.splice(3, 0, ["contracts", showCurrentAgreements ? "Contracts & Agreements" : "Contracted Services"]);
    if (grantRows.length) {
      var revenueAt = tabs.findIndex(function ([key]) { return key === "revenue"; });
      tabs.splice(revenueAt >= 0 ? revenueAt + 1 : tabs.length, 0, ["grants", "Grants"]);
    }
    if (opioidProgram) {
      var grantsAt = tabs.findIndex(function ([key]) { return key === "grants"; });
      tabs.splice(grantsAt >= 0 ? grantsAt + 1 : tabs.length, 0, ["opioid", "Opioid Program"]);
    }
    // Funded programs with no staff of their own (lifeguard services, beach
    // safety) skip the contracts, comparison, and staffing tabs.
    if (PROGRAM_PAGE_RE.test(location.pathname)) {
      tabs = tabs.filter(function (tab) { return !/^(contracts|comparison|staffing)$/.test(tab[0]); });
    }

    var bar = document.createElement("div");
    bar.className = "wc-click-through-tabs wc-dept-beta-tabs";
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", heading.textContent.trim() + " topics");
    bar.innerHTML = tabs.map(function (tab) {
      return '<button type="button" role="tab" id="dept-tab-' + tab[0] + '" aria-controls="dept-panel-' + tab[0] + '" data-dept-tab="' + tab[0] + '" aria-selected="false" tabindex="-1">' + tab[1] + "</button>";
    }).join("");

    // Org Chart tab: the FY 2027 budgeted positions drawn as a chart. The
    // budget data has titles and FTE but no reporting lines, so the
    // highest-paid position is shown at the top and every other title sits
    // under it (by office when the page combines several), highest-paid
    // titles first. Incumbent names and pay are not shown.
    function buildOrgChartTab(target) {
      var api = window.WCBudgetData;
      if (!api || typeof api.getDepartmentPositionCosts !== "function") return;
      var officeNames = typeof api.getDepartmentStaffing === "function"
        ? Array.from(new Set((api.getDepartmentStaffing(departmentName) || []).map(function (row) { return String(row.Dept_Name || "").trim(); }).filter(Boolean)))
        : [];
      var offices = [];
      var seen = {};
      function addOffice(name, costs) {
        var list = ((costs && costs.positions) || []).filter(function (position) {
          if (!position.fte || seen[position.positionId]) return false;
          seen[position.positionId] = true;
          return true;
        });
        if (list.length) offices.push({ name: name, positions: list });
      }
      if (officeNames.length > 1) officeNames.forEach(function (office) { addOffice(office, api.getDepartmentPositionCosts(office)); });
      if (!offices.length) addOffice(departmentName, api.getDepartmentPositionCosts(departmentName) ||
        (officeNames.length === 1 ? api.getDepartmentPositionCosts(officeNames[0]) : null));
      if (!offices.length) return;
      // Board: each commissioner with their own aide under them, and the
      // Chairperson's Aide reporting to the Board as a whole.
      if (pageSlug === "board-of-county-commissioners") {
        var commissioners = Array.prototype.map.call(document.querySelectorAll(".wc-commissioner-card"), function (card) {
          var district = card.querySelector(".wc-commissioner-card-district");
          var name = card.querySelector(".wc-commissioner-card-name");
          return { district: district ? district.textContent.trim() : "", name: name ? name.textContent.trim() : "" };
        });
        if (commissioners.length) {
          function boardCard(title, meta, extra) {
            return '<div class="wc-dept-org-card' + (extra || "") + '"><span class="wc-dept-org-title">' + escapeHtml(title) + '</span><span class="wc-dept-org-meta">' + escapeHtml(meta) + "</span></div>";
          }
          target.innerHTML = '<section class="wc-dept-beta-ledger wc-dept-org">' +
            '<h2 class="wc-profile-section-title">Organization Chart</h2>' +
            '<p class="wc-dept-org-note">Each commissioner is elected countywide from one of five districts and is supported by a Commissioner\u2019s Aide. The Chairperson\u2019s Aide supports the Board chair.</p>' +
            '<div class="wc-dept-org-chart"><div class="wc-dept-org-head-wrap">' + boardCard("Board of County Commissioners", commissioners.length + " commissioners", " is-head") + "</div>" +
            '<div class="wc-dept-org-branches"><ul class="wc-dept-org-grid wc-dept-org-board">' +
            commissioners.map(function (c) {
              return '<li class="wc-dept-org-board-col">' + boardCard(c.name || "County Commissioner", (c.district ? c.district.replace(/^district/i, "District") + " \u00b7 " : "") + "County Commissioner") +
                boardCard("Commissioner\u2019s Aide", "1 FTE") + "</li>";
            }).join("") +
            '</ul><ul class="wc-dept-org-grid wc-dept-org-board-staff">' + '<li>' + boardCard("Chairperson\u2019s Aide", "1 FTE \u00b7 Supports the Board chair") + "</li></ul></div></div></section>";
          return;
        }
      }
      var all = [];
      offices.forEach(function (office) { all = all.concat(office.positions); });
      var head = all.reduce(function (top, position) { return (position.salary || 0) > (top.salary || 0) ? position : top; }, all[0]);
      var totalFte = all.reduce(function (sum, position) { return sum + (position.fte || 0); }, 0);
      function fteLabel(fte) {
        var rounded = Math.round(fte * 100) / 100;
        return rounded + " FTE";
      }
      function titleCards(positions) {
        var groups = {};
        var order = [];
        positions.forEach(function (position) {
          if (position === head) return;
          var key = String(position.title || "").trim().toLowerCase();
          if (!groups[key]) { groups[key] = { title: String(position.title || "").trim(), count: 0, fte: 0, top: 0 }; order.push(key); }
          groups[key].count += 1;
          groups[key].fte += position.fte || 0;
          groups[key].top = Math.max(groups[key].top, position.salary || 0);
        });
        return order.map(function (key) { return groups[key]; })
          .sort(function (a, b) { return b.top - a.top || a.title.localeCompare(b.title); })
          .map(function (group) {
            return '<li class="wc-dept-org-card' + (group.count > 1 ? " is-stack" : "") + '"><span class="wc-dept-org-title">' + escapeHtml(group.title) + "</span>" +
              '<span class="wc-dept-org-meta">' + (group.count > 1 ? '<span class="wc-dept-org-count">×' + group.count + "</span>" +
                (Math.abs(group.fte - group.count) > 0.001 ? " " + fteLabel(group.fte) : " positions") : fteLabel(group.fte)) + "</span></li>";
          }).join("");
      }
      var branches = offices.length > 1
        ? offices.map(function (office) {
            var cards = titleCards(office.positions);
            if (!cards) return "";
            var fte = office.positions.reduce(function (sum, position) { return sum + (position === head ? 0 : position.fte || 0); }, 0);
            return '<section class="wc-dept-org-office"><h3>' + escapeHtml(office.name) + ' <span>' + fteLabel(fte) + '</span></h3><ul class="wc-dept-org-grid">' + cards + "</ul></section>";
          }).join("")
        : '<ul class="wc-dept-org-grid">' + titleCards(all) + "</ul>";
      target.innerHTML = '<section class="wc-dept-beta-ledger wc-dept-org">' +
        '<h2 class="wc-profile-section-title">Organization Chart</h2>' +
        '<p class="wc-dept-org-note">' + all.length + " budgeted positions (" + fteLabel(totalFte) + ") in the FY 2027 adopted budget. " +
        "The highest-paid position is shown at the top, with the department's other positions listed under it.</p>" +
        '<div class="wc-dept-org-chart"><div class="wc-dept-org-head-wrap"><div class="wc-dept-org-card is-head"><span class="wc-dept-org-title">' + escapeHtml(head.title) + "</span>" +
        '<span class="wc-dept-org-meta">' + fteLabel(head.fte) + "</span></div></div>" +
        '<div class="wc-dept-org-branches' + (offices.length > 1 ? " has-offices" : "") + '">' + branches + "</div></div></section>";
    }
    function panel(key) {
      var el = document.createElement("section");
      el.className = "wc-dept-beta-panel";
      el.id = "dept-panel-" + key;
      el.setAttribute("role", "tabpanel");
      el.setAttribute("aria-labelledby", "dept-tab-" + key);
      el.setAttribute("data-dept-panel", key);
      return el;
    }
    var overview = panel("overview");
    var budget = panel("budget");
    var stateAidPanel = panel("state-aid");
    var budgetGraph = panel("budget-graph");
    var revenue = panel("revenue");
    var staffing = panel("staffing");
    var orgChartPanel = panel("org-chart");
    var services = panel("services");
    var contracts = panel("contracts");
    var grantsPanel = panel("grants");
    function grantAmount(g) { return Number(String(g.amount).replace(/[^\d.]/g, "")) || 0; }
    function grantMoney(value) {
      return "$" + value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 });
    }
    function cipProjectSlug(name) {
      return String(name || "").trim().toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    }
    function sortGrants(list) {
      return list.slice().sort(function (a, b) { return a.grantor.localeCompare(b.grantor) || grantAmount(b) - grantAmount(a); });
    }
    // One grants table: state grants first, then federal, each with a
    // subtotal, and a total at the end. dateHead/dateKey pick the date column
    // (Expires for active grants, Closed Out for completed ones).
    function grantTableHtml(rows, label, dateHead, dateKey, showDocs) {
      // Completed grants pass no date column and no documents.
      var cols = 4 + (dateHead ? 1 : 0) + (showDocs ? 1 : 0), tail = cols - 4;
      var tailCell = tail ? '<td colspan="' + tail + '"></td>' : '';
      var groups = ["State", "Federal"].map(function (kind) {
        var list = rows.filter(function (g) { return (/^Federal/i.test(g.type) ? "Federal" : "State") === kind; });
        return { label: kind, rows: list, total: Math.round(list.reduce(function (sum, g) { return sum + grantAmount(g); }, 0) * 100) / 100 };
      }).filter(function (group) { return group.rows.length; });
      var total = Math.round(groups.reduce(function (sum, group) { return sum + group.total; }, 0) * 100) / 100;
      return '<div class="wc-data-table-scroll" tabindex="0" role="region" aria-label="' + label + '"><table class="wc-data-table"><thead><tr>' +
        '<th scope="col">Grant</th><th scope="col">Managing Department</th><th scope="col">Grantor</th><th scope="col" class="wc-num">Award Amount</th>' + (dateHead ? '<th scope="col">' + dateHead + '</th>' : '') + (showDocs ? '<th scope="col">Documents</th>' : '') + '</tr></thead><tbody>' +
        groups.map(function (group) {
          return '<tr class="wc-dept-grant-group"><th scope="rowgroup" colspan="' + cols + '">' + group.label + ' Grants</th></tr>' +
            group.rows.map(function (g) {
              // Each grant leads with its financial code; for a grant that pays
              // for a capital project, the code links to that project's page.
              var projectHref = g.project ? "cip-project.html?project=" + encodeURIComponent(cipProjectSlug(g.project)) : "";
              var codeLabel = escapeHtml(g.financialCode || "");
              var projectTag = !codeLabel ? "" : projectHref
                ? '<a class="wc-dept-grant-project" href="' + projectHref + '" title="Open the capital project">' + codeLabel + '</a> '
                : '<span class="wc-dept-grant-project">' + codeLabel + '</span> ';
              var sub = g.detail || "";
              return '<tr><td>' + projectTag + '<strong>' + escapeHtml(g.grant) + '</strong>' + (sub ? '<span class="wc-dept-grant-sub">' + escapeHtml(sub) + '</span>' : '') + '</td>' +
                '<td class="wc-dept-grant-depts">' + ((g.departments || []).length ? g.departments.map(escapeHtml).join("<br>") : '<span class="wc-dept-grant-pending">Not assigned</span>') + '</td>' +
                '<td>' + escapeHtml(g.grantor) + '</td>' +
                '<td class="wc-num">' + escapeHtml(g.amount) + '</td>' + (dateHead ? '<td>' + escapeHtml(g[dateKey] || "") + '</td>' : '') +
                (!showDocs ? '</tr>' : '<td>' + ((g.documents || []).length ? g.documents.map(function (doc) { return '<a href="' + doc[1] + '" target="_blank" rel="noopener">' + escapeHtml(doc[0]) + '</a>'; }).join("<br>") : '<span class="wc-dept-grant-pending">Not yet posted</span>') + '</td></tr>');
            }).join("") +
            '<tr class="wc-dept-grant-subtotal"><th scope="row" colspan="3">' + group.label + ' subtotal (' + group.rows.length + ' grants)</th><td class="wc-num">' + grantMoney(group.total) + '</td>' + tailCell + '</tr>';
        }).join("") + '</tbody><tfoot><tr class="wc-dept-grant-total"><th scope="row" colspan="3">Total (' + rows.length + ' grants)</th><td class="wc-num">' + grantMoney(total) + '</td>' + tailCell + '</tr></tfoot></table></div>';
    }
    var completedGrantRows = sortGrants((window.wcCompletedGrants || {})[pageSlug] || []);
    if (grantRows.length) {
      grantsPanel.innerHTML = '<section class="wc-dept-grants"><div class="wc-dept-grants-head"><h2 class="wc-profile-section-title">Grant Agreements</h2><div class="wc-dept-grants-actions">' +
        (window.wcGrantAudit ? '<a class="wc-dept-grants-audit" href="' + escapeHtml(window.wcGrantAudit.url) + '" target="_blank" rel="noopener" title="Schedule of Expenditures of Federal Awards and State Financial Assistance">' + escapeHtml(window.wcGrantAudit.label) + '</a>' : '') +
        (completedGrantRows.length ? '<button type="button" class="wc-dept-grants-toggle" data-grants-completed-toggle aria-pressed="false" aria-controls="wcCompletedGrants"><span class="wc-dept-grants-toggle-indicator" aria-hidden="true"></span><span>Show Completed Grants (' + completedGrantRows.length + ')</span></button>' : '') + '</div></div>' +
        '<div class="wc-dept-grants-intro"><p data-grants-intro>Active grant agreements with state and federal agencies. The Office of Management and Budget tracks each grant&rsquo;s budget and reporting.</p>' +
        (window.wcGrantAgreementsUpdated ? '<span class="wc-dept-grants-updated">Last updated ' + escapeHtml(window.wcGrantAgreementsUpdated) + '</span>' : '') + '</div>' +
        '<div class="wc-dept-grants-active">' + grantTableHtml(grantRows, "Active grant agreements", "Expires", "expires", true) + '</div>' +
        (completedGrantRows.length
          ? '<div id="wcCompletedGrants" class="wc-dept-grants-completed" hidden>' +
            grantTableHtml(completedGrantRows, "Completed grants", "", "", false) + '</div>'
          : '') +
        '</section>';
      var completedToggle = grantsPanel.querySelector("[data-grants-completed-toggle]");
      // Same pill toggle as the CIP ledger's "Show Completed Projects": it swaps
      // the active list for the completed one in the same spot.
      var activeIntro = "Active grant agreements with state and federal agencies. The Office of Management and Budget tracks each grant\u2019s budget and reporting.";
      var completedIntro = "Recently completed grants with state and federal agencies. This is not a complete list of every grant the County has completed.";
      if (completedToggle) completedToggle.addEventListener("click", function () {
        var on = completedToggle.getAttribute("aria-pressed") !== "true";
        completedToggle.setAttribute("aria-pressed", on ? "true" : "false");
        completedToggle.classList.toggle("is-active", on);
        completedToggle.querySelector(".wc-dept-grants-toggle-indicator").textContent = on ? "\u2713" : "";
        grantsPanel.querySelector("#wcCompletedGrants").hidden = !on;
        grantsPanel.querySelector(".wc-dept-grants-active").hidden = on;
        grantsPanel.querySelector("[data-grants-intro]").textContent = on ? completedIntro : activeIntro;
      });
    }
    // Opioid Program: where the money comes from, then who receives it. Each
    // table has a toggle that swaps in the prior years in the same spot.
    var opioidPanel = panel("opioid");
    if (opioidProgram) {
      var opioidDocs = function (list) {
        return list.length ? list.map(function (doc) { return '<a href="' + escapeHtml(doc[1]) + '" target="_blank" rel="noopener">' + escapeHtml(doc[0]) + '</a>'; }).join("<br>") : "";
      };
      var opioidToggleHtml = function (label, target) {
        return '<button type="button" class="wc-dept-grants-toggle" aria-pressed="false" aria-controls="' + target + '"><span class="wc-dept-grants-toggle-indicator" aria-hidden="true"></span><span>' + label + '</span></button>';
      };
      var opioidYearsHtml = function (groups, documents) {
        var cell = function (value, note) { return '<td class="wc-num">' + (value === null ? (note ? escapeHtml(note) : "&mdash;") : grantMoney(value)) + (note && value !== null ? '<span class="wc-dept-grant-sub">' + escapeHtml(note) + '</span>' : '') + '</td>'; };
        return '<div class="wc-data-table-scroll" tabindex="0" role="region" aria-label="Opioid program funding by year"><table class="wc-data-table"><thead><tr><th scope="col">Settlement Year</th><th scope="col">Contracts</th><th scope="col" class="wc-num">Non-Qualified Opioid Settlement</th><th scope="col" class="wc-num">City/County 15% Opioid Settlement</th><th scope="col" class="wc-num">CORE Network Opioid</th><th scope="col" class="wc-num">Total</th></tr></thead><tbody>' +
          groups.map(function (group) {
            var totals = [2, 3, 4].map(function (at) { return group.rows.reduce(function (sum, row) { return sum + (row[at] || 0); }, 0); });
            return '<tr class="wc-dept-grant-group"><th scope="rowgroup" colspan="6">' + escapeHtml(group.label) + '</th></tr>' +
              group.rows.map(function (row) { var notes = row[5] || {}; return '<tr><td><strong>' + escapeHtml(row[1]) + '</strong></td><td>' + opioidDocs(documents[row[1]] || []) + '</td>' + cell(row[2], notes[2]) + cell(row[3], notes[3]) + cell(row[4], notes[4]) + cell(row[2] + row[3] + row[4]) + '</tr>'; }).join("") +
              '<tr class="wc-dept-grant-subtotal"><th scope="row" colspan="2">Total</th>' + totals.concat(totals[0] + totals[1] + totals[2]).map(function (value) { return cell(value); }).join("") + '</tr>';
          }).join("") + '</tbody></table></div>';
      };
      // An amount with published payments opens them in the transaction popup.
      var opioidAmount = function (row) {
        if (!row.payments) return escapeHtml(row.amount);
        var params = new URLSearchParams({
          kind: "expense", objectCode: row.payments.object, org: row.payments.org, departmentName: row.payments.department,
          projectCode: row.payments.project, program: row.payments.label, awardAmount: String(grantAmount(row))
        });
        return '<a class="wc-actual-drilldown-link" href="transactions.html?' + escapeHtml(params.toString()) + '" aria-label="View payments to ' + escapeHtml(row.name) + ' under this ' + escapeHtml(row.amount) + ' agreement">' + escapeHtml(row.amount) + '</a>';
      };
      var opioidTable = function (label, groups, current) {
        return '<div class="wc-data-table-scroll" tabindex="0" role="region" aria-label="' + label + '"><table class="wc-data-table"><thead><tr><th scope="col">' + "Provider" + '</th><th scope="col">Service</th><th scope="col" class="wc-num">' + (current ? "Award Amount" : "Amount") + '</th>' + (current ? '<th scope="col">Funding Ends</th>' : '') + '<th scope="col">Documents</th></tr></thead><tbody>' +
          groups.map(function (group) {
            var total = Math.round(group.rows.reduce(function (sum, row) { return sum + grantAmount(row); }, 0) * 100) / 100;
            return '<tr class="wc-dept-grant-group"><th scope="rowgroup" colspan="' + (current ? 5 : 4) + '">' + escapeHtml(group.label) + '</th></tr>' +
              group.rows.map(function (row) {
                return '<tr><td><strong>' + escapeHtml(row.name) + '</strong></td><td>' + escapeHtml(row.service) + (row.detail ? '<span class="wc-dept-grant-sub">' + escapeHtml(row.detail) + '</span>' : '') + '</td><td class="wc-num">' + opioidAmount(row) + '</td>' + (current ? '<td class="wc-dept-grant-depts">' + escapeHtml(row.ends) + '</td>' : '') + '<td>' + opioidDocs(row.documents) + '</td></tr>';
              }).join("") +
              (current ? '<tr class="wc-dept-grant-subtotal"><th scope="row" colspan="2">' + escapeHtml(group.label) + ' total' + (group.totalNote ? '<span class="wc-dept-grant-sub">' + escapeHtml(group.totalNote) + '</span>' : '') + '</th><td class="wc-num">' + grantMoney(total) + '</td><td colspan="2"></td></tr>' : '');
          }).join("") + '</tbody></table></div>';
      };
      opioidPanel.innerHTML = '<section class="wc-dept-grants wc-dept-opioid"><h2 class="wc-profile-section-title">Opioid Program</h2>' +
        '<div class="wc-dept-opioid-about"><p>Walton County funds local organizations that prevent overdoses, treat addiction and support recovery. The Office of Management and Budget manages the agreements and payments.</p>' +
        '<p>The Walton County Overdose Prevention Task Force, led by the Florida Department of Health in Walton County, reviews applications and recommends awards. The Board of County Commissioners gives final approval.</p>' +
        '<p class="wc-dept-opioid-links"><span>Learn more</span>' + opioidProgram.links.map(function (link) { return '<a class="wc-dept-grants-audit" href="' + escapeHtml(link[1]) + '" target="_blank" rel="noopener">' + escapeHtml(link[0]) + '</a>'; }).join("") + '</p></div>' +
        '<div class="wc-dept-grants-head wc-dept-opioid-sources"><h3 class="wc-profile-section-title" data-opioid-title>Funding Sources</h3><div class="wc-dept-grants-actions">' + opioidToggleHtml("Show Funding by Year", "wcOpioidFundingByYear") + '</div></div>' +
        '<div class="wc-dept-grants-intro"><p>Both sources reach the County through NWF Health Network, which manages the funding for the Florida Department of Children and Families.</p><span class="wc-dept-grants-updated">Last updated ' + escapeHtml(opioidProgram.fundingUpdated) + '</span></div>' +
        '<div class="wc-data-table-scroll" tabindex="0" role="region" data-opioid-current aria-label="Opioid program funding sources"><table class="wc-data-table"><thead><tr><th scope="col">Source</th><th scope="col">About the Funding</th><th scope="col" class="wc-num">2026-27 Funding</th><th scope="col">Funding Ends</th><th scope="col">Documents</th></tr></thead><tbody>' +
        opioidProgram.sources.map(function (row) { return '<tr><td><strong>' + escapeHtml(row.name) + '</strong></td><td>' + escapeHtml(row.text) + '</td><td class="wc-num">' + escapeHtml(row.amount) + '</td><td class="wc-dept-grant-depts">' + escapeHtml(row.ends) + '</td><td>' + opioidDocs(row.documents) + '</td></tr>'; }).join("") + '</tbody></table></div>' +
        '<div id="wcOpioidFundingByYear" hidden>' + opioidYearsHtml(opioidProgram.fundingByYear, opioidProgram.yearDocuments) + '</div>' +
        '<div class="wc-dept-grants-head wc-dept-opioid-awards"><h3 class="wc-profile-section-title" data-opioid-title>Current Awards</h3><div class="wc-dept-grants-actions">' + opioidToggleHtml("Show Prior Agreements", "wcOpioidPrior") + '</div></div>' +
        '<div class="wc-dept-grants-intro"><p>Who was awarded money this year and what it pays for.</p><span class="wc-dept-grants-updated">Last updated ' + escapeHtml(opioidProgram.awardsUpdated) + '</span></div>' +
        '<div data-opioid-current>' + opioidTable("Current opioid program awards", opioidProgram.awards, true) + '</div>' +
        '<div id="wcOpioidPrior" hidden>' + opioidTable("Prior opioid program agreements", opioidProgram.prior, false) + '</div></section>';
      // Each section shows one table at a time: the current one, or the one
      // whose toggle is on. The heading and intro line follow the table.
      [
        { title: "Funding Sources", tables: { wcOpioidFundingByYear: { title: "Funding by Year", intro: "Future amounts are estimates and may change. The City/County 15% is the part of the settlements set aside for Florida\u2019s cities and counties. It is paid to the County directly from the company settlements, not through NWF Health Network." } } },
        { title: "Current Awards", tables: { wcOpioidPrior: { title: "Prior Agreements", intro: "Who was awarded money in earlier years and what it paid for." } } }
      ].forEach(function (section) {
        var ids = Object.keys(section.tables);
        var toggles = ids.map(function (id) { return opioidPanel.querySelector('[aria-controls="' + id + '"]'); });
        var head = toggles[0].closest(".wc-dept-grants-head");
        var intro = head.nextElementSibling.querySelector("p");
        var currentIntro = intro.textContent;
        var current = opioidPanel.querySelector("#" + ids[0]).previousElementSibling;
        toggles.forEach(function (toggle, at) {
          toggle.addEventListener("click", function () {
            var shown = toggle.getAttribute("aria-pressed") !== "true" ? ids[at] : "";
            ids.forEach(function (id, n) {
              var on = id === shown;
              toggles[n].setAttribute("aria-pressed", on ? "true" : "false");
              toggles[n].classList.toggle("is-active", on);
              toggles[n].querySelector(".wc-dept-grants-toggle-indicator").textContent = on ? "\u2713" : "";
              opioidPanel.querySelector("#" + id).hidden = !on;
            });
            current.hidden = !!shown;
            head.querySelector("[data-opioid-title]").textContent = shown ? section.tables[shown].title : section.title;
            intro.textContent = shown && section.tables[shown].intro || currentIntro;
          });
        });
      });
    }
    var submitted = panel("submitted");
    // Constitutional officers and agencies: the request form lives on the
    // OMB Budget Entry tab, with only the account-by-account section.
    var ombEntryMode = officerSubmission;
    var isCraPage = ombEntryMode && pageSlug === "defuniak-springs-cra";
    var requested = ombEntryMode ? panel("omb-entry") : submitted;

    if (contractRows.length) {
      var contractsSection = document.createElement("section");
      contractsSection.className = "wc-dept-beta-ledger wc-dept-beta-contracts";
      contractsSection.innerHTML = '<h2 class="wc-profile-section-title">Contracted Services</h2><p class="wc-data-source-note">Department-reported contract and service lines with FY2027 budget funding.</p>';
      var tableWrap = document.createElement("div");
      tableWrap.className = "wc-data-table-wrap";
      var table = document.createElement("table");
      table.className = "wc-data-table";
      table.innerHTML = '<thead><tr><th scope="col">Service</th><th scope="col">Vendor / Payee</th><th scope="col">Status</th><th scope="col">Agreement</th><th scope="col" class="num">FY2027 Budget</th></tr></thead><tbody></tbody>';
      var tableBody = table.querySelector("tbody");
      contractRows.forEach(function (entry) {
        var row = entry.row;
        var item = String(row.Item_Description || "Contracted service").trim();
        if (entry.office) item = entry.office + " · " + item;
        var isNewProcurement = row.Contract_Status === "New Procurement";
        var vendor = String(row.Vendor || "").trim() || (isNewProcurement ? "New Procurement" : "Not listed");
        var agreement = String(row.Contract_No || "").trim() || (isNewProcurement ? "New Procurement" : "Not provided");
        var agreementHtml = row.Contract_Link
          ? '<a class="wc-contract-document-link" href="' + escapeHtml(row.Contract_Link) + '" target="_blank" rel="noopener">View document</a>'
          : escapeHtml(agreement);
        var tr = document.createElement("tr");
        tr.innerHTML = '<td>' + escapeHtml(item) + '</td><td>' + escapeHtml(vendor) + '</td><td>' + escapeHtml(row.Contract_Status) + '</td><td>' + agreementHtml + '</td><td class="num">' + escapeHtml(window.WCBudgetData.formatCurrency(row.Amount)) + '</td>';
        tableBody.appendChild(tr);
      });
      // Same rounded, bordered frame as the other ledgers.
      var tableScroll = document.createElement("div");
      tableScroll.className = "wc-data-table-scroll";
      tableScroll.appendChild(table);
      tableWrap.appendChild(tableScroll);
      contractsSection.appendChild(tableWrap);
      contracts.appendChild(contractsSection);
    }

    if (showCurrentAgreements && departmentAgreements.length) {
      var agreementsSection = document.createElement("section");
      agreementsSection.className = "wc-dept-beta-ledger wc-dept-beta-agreements";
      agreementsSection.innerHTML = '<h2 class="wc-profile-section-title">MOUs, MOAs &amp; Interlocal Agreements</h2><p class="wc-data-source-note">County agreements covering in-kind support, shared facilities, and emergency use.</p>';
      var agreementsWrap = document.createElement("div");
      agreementsWrap.className = "wc-data-table-wrap";
      var agreementsTable = document.createElement("table");
      agreementsTable.className = "wc-data-table";
      agreementsTable.innerHTML = '<thead><tr><th scope="col">Agreement</th><th scope="col">Partner</th><th scope="col">Support / responsibilities</th><th scope="col">Term / status</th><th scope="col">Document</th></tr></thead><tbody></tbody>';
      var agreementsBody = agreementsTable.querySelector("tbody");
      departmentAgreements.forEach(function (agreement) {
        var documentCell = agreement.documentLinks && agreement.documentLinks.length
          ? agreement.documentLinks.map(function (document) {
            return '<a class="wc-contract-document-link" href="' + escapeHtml(document.url) + '" target="_blank" rel="noopener">' + escapeHtml(document.label) + '</a>';
          }).join("<br>")
          : agreement.documentUrl
            ? '<a class="wc-contract-document-link" href="' + escapeHtml(agreement.documentUrl) + '" target="_blank" rel="noopener">View document</a>'
            : "Document link to be added";
        var tr = document.createElement("tr");
        tr.innerHTML = '<th scope="row">' + escapeHtml(agreement.title) + '</th><td>' + escapeHtml(agreement.partner) + '</td><td>' + escapeHtml(agreement.support) + '</td><td>' + escapeHtml(agreement.term) + '</td><td>' + documentCell + '</td>';
        agreementsBody.appendChild(tr);
      });
      agreementsWrap.appendChild(agreementsTable);
      agreementsSection.appendChild(agreementsWrap);
      contracts.appendChild(agreementsSection);
    }

    // Overview: statement + goal/challenge in the left column, video on the
    // right, so the text column fills the space beside the video.
    var intro = document.createElement("div");
    intro.className = "wc-dept-beta-intro";
    var introText = document.createElement("div");
    introText.className = "wc-dept-beta-intro-text";
    if (statementTitle) {
      statementTitle.classList.add("wc-profile-section-title");
      introText.appendChild(statementTitle);
    }
    // Tourism Administration has no department-wide paragraph of its own
    // (each office carries its own Statement of Function below), so give the
    // heading a short summary drawn from the print profiles.
    // A single Tourism office popup (?office=...) shows only that office's
    // own statement, goal and services, not the department-wide ones.
    if (singleTourismOffice) {
      if (statementTitle) statementTitle.remove();
      statementTitle = null;
      statementText.forEach(function (p) { p.remove(); });
      statementText = [];
      if (goalPair) goalPair.remove();
      goalPair = null;
      if (goalLabel) goalLabel.remove();
    }
    if (statementTitle && !statementText.length && content.querySelector("#tourism-administration.tourism-admin-section")) {
      var tourismStatement = document.createElement("p");
      tourismStatement.textContent = "Walton County Tourism promotes the county as a year-round destination and stewards Tourist Development Tax revenue, which state law restricts to tourism-related purposes. Its four offices, Tourism Administration, Sales and Visitor Center, Communications, and Marketing, share leadership, group sales and visitor services, public relations, and destination advertising.";
      statementText.push(tourismStatement);
    }
    statementText.forEach(function (p) { introText.appendChild(p); });
    if (goalPair) {
      if (goalLabel) goalLabel.remove();
      goalPair.querySelectorAll(".wc-dept-goal-quote > span").forEach(function (label) {
        var sectionTitle = retag(label, "h2");
        sectionTitle.classList.add("wc-profile-section-title");
        if (sectionTitle.parentElement.matches(".wc-dept-challenge-quote")) {
          sectionTitle.textContent = "Department Challenges";
        }
      });
      introText.appendChild(goalPair);
    }
    var stats = budgetStats();
    intro.appendChild(introText);
    if (media) intro.appendChild(media);
    else intro.classList.add("wc-dept-beta-intro--text");
    overview.appendChild(intro);

    // Budget: the Budget Ledger, with its graph on its own tab. Revenue: the
    // revenue ledger. Staffing: the personnel ledger.
    var revenueMount = document.getElementById("department-revenue-table");
    if (!officeLedgers.length) {
      var ledger = ledgerSection(pageLedgers.budget, "Budget Ledger");
      if (ledger) budget.appendChild(ledger);
      var graph = graphSection(pageLedgers.graph, "Budget Graph");
      if (graph) budgetGraph.appendChild(graph);
      // Capital items and contracts are shown as lines in the Budget Ledger
      // rather than as separate tables.
      var capitalSection = ledgerSection(pageLedgers.capital, "Capital Investments");
      var contractSection = ledgerSection(pageLedgers.contracts, "Contractual Services");
      if (capitalSection) budget.appendChild(capitalSection);
      if (contractSection) budget.appendChild(contractSection);
      // A department whose lines span a second program (Planning's
      // Short-Term Rental) gets a second expense card that the Budget Ledger
      // popup leaves out. Show each one as its own ledger after the main one,
      // named for the program and without the program prefix on every line.
      var extraLedgers = [];
      if (ledger) {
        Array.prototype.slice.call(content.querySelectorAll("#department-expense-table .wc-budget-lines-detail"), 1).forEach(function (detail) {
          var descriptions = Array.from(detail.querySelectorAll("tbody tr.wc-budget-line-detail-row:not(.wc-table-subtotal-row) .wc-itemized-description-column"));
          // The program name prefixes its funded lines ("Short-Term Rental —
          // ..."); $0 lines may lack it, and a line may be just the name.
          var funded = descriptions.filter(function (cell) { return !cell.closest(".wc-budget-line-zero-current"); });
          var first = funded.length ? funded[0].textContent.trim().match(/^(.+?) — /) : null;
          var program = first ? first[1] : "";
          if (!program || !funded.every(function (cell) { var text = cell.textContent.trim(); return text === program || text.indexOf(program + " — ") === 0; })) return;
          descriptions.forEach(function (cell) {
            var text = cell.textContent.trim();
            if (!cell.children.length && text.indexOf(program + " — ") === 0) cell.textContent = text.slice(program.length + 3);
          });
          var section = movedLedgerSection(detail, program + " Budget Ledger");
          var last = extraLedgers.length ? extraLedgers[extraLedgers.length - 1] : ledger;
          last.after(section);
          extraLedgers.push(section);
        });
        foldIntoLedger(ledger, contractSection, capitalSection,
          window.WCBudgetData.getDepartmentExpenses(departmentName), extraLedgers);
      }
    }

    // The page finishes its own hidden revenue table a moment after it first
    // renders, so retry briefly until it has content; the ledger always goes
    // first on the tab.
    var whoPaysSection = null;
    // Lifeguard services and beach safety have no revenue lines of their
    // own: they are paid for entirely with Tourist Development Tax.
    // Laid out exactly like the Tourism Administration revenue ledger. The
    // program is paid entirely with Tourist Development Tax, so each year's
    // TDT equals its spending (actuals FY 2020-2025, budgets FY 2026-2027).
    function programFundingHtml() {
      var rows = (window.WCBudgetData && window.WCBudgetData.getDepartmentExpenses(departmentName)) || [];
      var sum = function (field) { return rows.reduce(function (total, row) { return total + (Number(row[field]) || 0); }, 0); };
      var years = [2020, 2021, 2022, 2023, 2024, 2025].map(function (year) {
        return { label: "FY " + year + " Actual", cls: "wc-prior-year wc-fy-" + year, value: sum("FY" + year + "_Actual") };
      });
      years.push({ label: "FY 2026 Budget", cls: "wc-prior-year wc-fy-undefined", value: stats.prior });
      years.push({ label: "FY 2027 Final", cls: "wc-fy-2027 wc-revenue-budget-year", value: stats.current });
      var amounts = function () { return years.map(function (y) { return '<td class="wc-num ' + y.cls + '">' + money(y.value) + '</td>'; }).join(""); };
      var line = '<td class="wc-category-column">Tourist Development Tax Support</td><td class="wc-mobile-budget-label-column">Tourist Development Taxes</td><td class="wc-itemized-description-column"></td>' +
        '<td class="wc-beta-who-pays-col"><strong>Eligible short-term lodging customers</strong><small>Restricted tourism-tax funding; not a general household charge.</small></td>' + amounts();
      return '<section class="wc-dept-beta-ledger"><div class="wc-dept-beta-ledger-head"><h2 class="wc-profile-section-title">Revenue Budget Ledger</h2>' +
        '<div class="wc-dept-beta-ledger-tools"><div class=""><div class="wc-fy-column-toggle-wrap wc-budget-lines-detail-header"><button type="button" class="wc-fy-column-toggle-button" data-program-prior-years aria-expanded="false" aria-label="View Prior Years"><span class="wc-fy-column-toggle-indicator" aria-hidden="true"></span><span class="wc-fy-column-toggle-text">View Prior Years</span></button></div></div></div></div>' +
        '<div class="wc-budget-lines-card wc-dept-beta-ledger-body"><div class="wc-budget-lines-tools"></div><div class="wc-data-table-wrap">' +
        '<div class="wc-mobile-budget-lines"><p class="wc-mobile-budget-lines-heading">FY 2027 final budget</p><article class="wc-mobile-budget-line"><h3>Tourist Development Taxes</h3><strong>' + money(stats.current) + '</strong></article><article class="wc-mobile-budget-line is-total"><h3>Total</h3><strong>' + money(stats.current) + '</strong></article></div>' +
        '<p class="wc-mobile-budget-history-hint">Showing the most recent budget years. Swipe sideways for earlier years.</p>' +
        '<div class="wc-data-table-scroll wc-mobile-budget-table" tabindex="0" role="region" aria-label="Budget table; scroll horizontally for more columns"><table class="wc-data-table"><thead><tr>' +
        '<th scope="col" class="wc-category-column">Category</th><th scope="col" class="wc-mobile-budget-label-column">Revenue Name</th><th scope="col" class="wc-itemized-description-column">Itemized Description</th><th scope="col" class="wc-beta-who-pays-col">Who Pays</th>' +
        years.map(function (y) { return '<th scope="col" class="wc-num ' + y.cls + '">' + y.label + '</th>'; }).join("") + '</tr></thead><tbody>' +
        '<tr class="wc-budget-line-detail-row">' + line + '</tr><tr class="wc-budget-line-summary-row">' + line + '</tr>' +
        '<tr class="wc-table-total-row"><td class="wc-category-column">Total</td><td data-wc-mobile-label="Total" class="wc-mobile-budget-label-column"></td><td class="wc-itemized-description-column"></td><td class="wc-beta-who-pays-col"></td>' + amounts() + '</tr>' +
        '</tbody></table></div></div></div></section>';
    }
    revenue.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-program-prior-years]");
      if (!toggle) return;
      var card = revenue.querySelector(".wc-budget-lines-card");
      var showing = card.classList.toggle("show-prior-years");
      toggle.setAttribute("aria-expanded", showing ? "true" : "false");
      toggle.querySelector(".wc-fy-column-toggle-text").textContent = showing ? "Hide Prior Years" : "View Prior Years";
    });
    function addRevenueLedger(attempt) {
      if (PROGRAM_PAGE_RE.test(location.pathname) && stats) { revenue.innerHTML = programFundingHtml(); return; }
      var toggle = revenueMount && revenueMount.querySelector(".wc-view-budget-lines-toggle");
      var detail = toggle && document.getElementById(toggle.getAttribute("data-target"));
      var section = detail && detail.querySelector("table")
        ? window.WCBudgetData.buildLedgerSection({ title: "Revenue Budget Ledger", html: detail.innerHTML }) : null;
      if (section) {
        revenue.insertBefore(section, revenue.firstChild);
        // Who Pays becomes a column on the revenue ledger instead of its
        // own table; if it cannot be matched, show it as its own section.
        if (!mergeWhoPays(section, whoPaysSection) && whoPaysSection) revenue.appendChild(whoPaysSection);
        return;
      }
      if (attempt < 30) window.setTimeout(function () { addRevenueLedger(attempt + 1); }, 150);
      else if (whoPaysSection) revenue.appendChild(whoPaysSection);
      else revenue.innerHTML = '<p class="wc-data-empty">No revenue ledger is available for this department.</p>';
    }
    if (!officeLedgers.length) whoPaysSection = ledgerSection(pageLedgers.whoPays, "Who Pays Ledger");
    if (independent) {
      var revenueLedger = revenueMount?.querySelector(".wc-budget-lines-detail table") &&
        ledgerSection(pageLedgers.revenue, "Revenue Budget Ledger");
      if (revenueLedger) {
        revenue.appendChild(revenueLedger);
        mergeWhoPays(revenueLedger, whoPaysSection);
      } else if (whoPaysSection?.querySelector("table")) {
        revenue.appendChild(whoPaysSection);
      }
    } else if (!officeLedgers.length) {
      window.setTimeout(function () { addRevenueLedger(0); }, 0);
    }



    var taxCollectorFundingNote = document.getElementById("tax-collector-funding-note");
    if (taxCollectorFundingNote) revenue.prepend(taxCollectorFundingNote.content.cloneNode(true));

    var budgetPreparer = content.querySelector("[data-department-budget-preparer]");
    if (budgetPreparer) staffing.appendChild(budgetPreparer);
    var personnelHtml = window.WCBudgetData && typeof window.WCBudgetData.getDepartmentPersonnelCostDetail === "function"
      ? window.WCBudgetData.getDepartmentPersonnelCostDetail(departmentName) : "";
    // A page titled differently from its data department (e.g. "County
    // Administration Offices" vs. "County Administration") finds no ledger by
    // title; retry with the staffing rows' own department name.
    if (!personnelHtml && window.WCBudgetData && typeof window.WCBudgetData.getDepartmentStaffing === "function") {
      var staffingDeptNames = Array.from(new Set((window.WCBudgetData.getDepartmentStaffing(departmentName) || []).map(function (row) {
        return String(row.Dept_Name || "").trim();
      }).filter(Boolean)));
      if (staffingDeptNames.length === 1) personnelHtml = window.WCBudgetData.getDepartmentPersonnelCostDetail(staffingDeptNames[0]) || "";
    }
    if (personnelHtml && !officeLedgers.length) {
      if (pageLedgers.directorHtml) staffing.insertAdjacentHTML("beforeend", pageLedgers.directorHtml);
      var staffingLedger = document.createElement("section");
      staffingLedger.className = "wc-dept-beta-ledger";
      staffingLedger.innerHTML = '<h2 class="wc-profile-section-title">Personnel Ledger</h2><div class="wc-dept-beta-ledger-body"></div>';
      var staffingBody = staffingLedger.querySelector(".wc-dept-beta-ledger-body");
      staffingBody.innerHTML = personnelHtml;
      var staffingTitle = staffingBody.querySelector(".wc-staffing-notes-title");
      var staffingHeader = staffingTitle?.closest(".wc-staffing-notes-title-row");
      if (staffingHeader) {
        staffingHeader.classList.add("wc-dept-beta-personnel-header");
        staffingTitle.replaceWith(staffingLedger.querySelector("h2"));
      } else if (staffingTitle) staffingTitle.remove();
      staffing.appendChild(staffingLedger);
      // Phones: the two ledger toggles sit to the right of the director
      // name instead of on their own rows above the table.
      var staffingDirector = staffing.querySelector(":scope > .wc-dept-director");
      var staffingNote = staffingBody.querySelector(":scope > .wc-data-source-note");
      if (staffingDirector && staffingNote) {
        var staffingDirectorRow = document.createElement("div");
        staffingDirectorRow.className = "wc-staffing-director-row";
        staffingDirector.before(staffingDirectorRow);
        staffingDirectorRow.appendChild(staffingDirector);
        staffingDirectorRow.appendChild(staffingNote);
      }
      var staffingToggles = staffingLedger.querySelector(".wc-staffing-notes-title-row-toggles");
      if (staffingDirector && staffingToggles && window.matchMedia("(max-width: 760px)").matches) {
        var staffingTopRow = document.createElement("div");
        staffingTopRow.className = "wc-staffing-top-row";
        var staffingTopLeft = document.createElement("div");
        staffingTopLeft.className = "wc-staffing-top-left";
        staffingDirector.before(staffingTopRow);
        staffingTopRow.appendChild(staffingTopLeft);
        staffingTopLeft.appendChild(staffingDirector);
        // The Personnel Ledger heading moves up beside the toggles too, so
        // the table starts right under them.
        var staffingHeading = staffingLedger.querySelector(".wc-dept-beta-personnel-header > h2");
        var staffingHeadingRow = staffingHeading && staffingHeading.parentElement;
        if (staffingHeading) staffingTopLeft.appendChild(staffingHeading);
        staffingTopRow.appendChild(staffingToggles);
        if (staffingHeadingRow && !staffingHeadingRow.children.length) staffingHeadingRow.remove();
      }
    } else if (!independent && !officeLedgers.length) {
      staffing.insertAdjacentHTML("beforeend", '<p class="wc-data-empty">No position detail is available for this department.</p>');
    }

    // Combined Tourism pages have independently budgeted offices, each with
    // its own ledgers.
    officeLedgers.forEach(function (officeLedger) {
      var office = officeLedger.section;
      var officeHeading = office && office.querySelector(".tourism-admin-section-title");
      var label = officeHeading ? officeHeading.textContent.trim() : (office && TOURISM_OFFICE_LABELS[office.id]) || departmentName;
      // One office on its own uses the plain titles every department uses.
      var titlePrefix = singleTourismOffice ? "" : label + " · ";
      function addOfficeSection(target, name, title, create) {
        var section = (create || ledgerSection)(officeLedger[name], titlePrefix + title);
        if (section) target.appendChild(section);
        return section;
      }
      var officeBudget = addOfficeSection(budget, "budget", "Budget Ledger");
      addOfficeSection(budgetGraph, "graph", "Budget Graph", graphSection);
      var officeCapital = addOfficeSection(budget, "capital", "Capital Investments");
      var officeContracts = addOfficeSection(budget, "contracts", "Contractual Services");
      if (officeBudget) {
        var officeData = window.WCBudgetData.getCombinedDepartmentOffices(departmentName).find(function (data) {
          return office && data.id === office.id;
        });
        foldIntoLedger(officeBudget, officeContracts, officeCapital, officeData?.expenses);
      }
      // Tourism Administration's Revenue tab shows only its own office's
      // revenue, not every tourism office's.
      var revenueOffice = pageSlug !== "tourism-administration" || singleTourismOffice || (office && office.id === "tourism-administration");
      var officeRevenue = revenueOffice ? addOfficeSection(revenue, "revenue", "Revenue Budget Ledger") : null;
      var officePayers = revenueOffice ? addOfficeSection(revenue, "whoPays", "Who Pays") : null;
      if (mergeWhoPays(officeRevenue, officePayers, label) && officePayers) officePayers.remove();
      var officeProfile = office && officeProfileFor(office.id);
      var officePersonnelHtml = officeProfile && window.WCBudgetData.getDepartmentPersonnelCostDetail
        ? window.WCBudgetData.getDepartmentPersonnelCostDetail(officeProfile.staffing) : "";
      var officeStaffing = null;
      if (officePersonnelHtml) {
        // Full position-by-position Personnel Ledger, same as single-office
        // departments, instead of the office's short FTE list.
        officeStaffing = document.createElement("section");
        officeStaffing.className = "wc-dept-beta-ledger";
        officeStaffing.innerHTML = '<h2 class="wc-profile-section-title">' + escapeHtml(titlePrefix + "Personnel Ledger") + '</h2><div class="wc-dept-beta-ledger-body"></div>';
        var officeStaffingBody = officeStaffing.querySelector(".wc-dept-beta-ledger-body");
        officeStaffingBody.innerHTML = officePersonnelHtml;
        var officeStaffingTitle = officeStaffingBody.querySelector(".wc-staffing-notes-title");
        var officeStaffingHeader = officeStaffingTitle && officeStaffingTitle.closest(".wc-staffing-notes-title-row");
        if (officeStaffingHeader) {
          officeStaffingHeader.classList.add("wc-dept-beta-personnel-header");
          officeStaffingTitle.replaceWith(officeStaffing.querySelector("h2"));
        } else if (officeStaffingTitle) officeStaffingTitle.remove();
        staffing.appendChild(officeStaffing);
      } else {
        officeStaffing = addOfficeSection(staffing, "personnel", "Personnel Ledger");
      }
    });

    // Each service heads its own description and performance measures.
    if (servicesHead) servicesHead.remove();
    if (measureList) {
      measureList.querySelectorAll(".wc-dept-service-head > h3").forEach(function (title) {
        retag(title, "h2").classList.add("wc-profile-section-title");
      });
      measureList.querySelectorAll("table.wc-dept-measure-table").forEach(function (table) { enhanceMeasureTable(table); labelMeasureCells(table); });
      services.appendChild(measureList);
    }
    if (officeServiceBlocks.length) {
      var officeServiceList = measureList || document.createElement("div");
      officeServiceList.classList.add("wc-dept-service-measure-list");
      officeServiceBlocks.forEach(function (block) {
        block.querySelectorAll("table.wc-dept-measure-table").forEach(function (table) { enhanceMeasureTable(table); labelMeasureCells(table); });
        officeServiceList.appendChild(block);
      });
      if (officeServiceList.querySelector("table.wc-dept-measure-table")) {
        if (goalChain) goalChain.querySelectorAll(".wc-dept-no-measures").forEach(function (el) { el.remove(); });
      }
      if (!officeServiceList.parentNode) services.appendChild(officeServiceList);
    }
    // An empty "no verified performance series" box says nothing; drop it.
    services.querySelectorAll(".wc-data-empty, .wc-dept-measure-empty").forEach(function (el) {
      if (/no verified performance/i.test(el.textContent)) el.remove();
    });

    // Assemble: tabs + panels replace the old statement/media block.
    var anchor = narrativeBlock;
    if (independent && placeholder?.querySelector("table")) services.appendChild(placeholder);
    var comparison = panel("comparison");
    comparison.classList.add("wc-dept-beta-comparison");
    if (comparisonTemplate) {
      comparison.appendChild(comparisonTemplate.content.cloneNode(true));
      comparison.querySelector("[data-comparison-personnel]").textContent = stats ? money(stats.personnel) : "Unavailable";
      comparison.querySelector("[data-comparison-operating]").textContent = stats ? money(stats.current - stats.personnel) : "Unavailable";
      comparison.querySelector("[data-comparison-budget]").textContent = stats ? money(stats.current) : "Unavailable";
      comparison.querySelector("[data-comparison-fte]").textContent = stats?.staffing.length ? fteText(stats.fte) + " FTE" : "—";
    } else if (comparisonData) {
      var peers = comparisonData.departments[comparisonSlug] || [];
      // Custom peer sets (e.g. city and county golf courses) skip the standard Monroe row.
      if (!peers.some(function (peer) { return peer.county === "Monroe" || peer.custom; })) {
        peers = peers.concat({ county: "Monroe", scope: "No comparable figures verified", budgetPage: 4, budgetLabel: "County organization" });
      }
      var comparisonStats = comparisonSlug === "tourism-administration" ? budgetStats(true) : stats;
      if (comparisonStats && comparisonSlug === "tourism-administration") {
        comparisonStats.scope = "Tourism administration and promotion (all offices)";
      }
      comparison.innerHTML = comparisonHtml(comparisonStats, peers, comparisonData.sources, (comparisonData.notes || {})[comparisonSlug],
        (comparisonData.totalOnly || []).indexOf(comparisonSlug) !== -1);
    }
    // Drag-and-drop organization chart on the Personnel & Positions step,
    // on for every department that uses the request form. Constitutional
    // officers and agencies (OMB Budget Entry) have no Personnel step.
    var orgChartOn = !ombEntryMode;
    var requestGroups = ombEntryMode ? [
      { key: "accounts", title: "Budget by Account", unit: "account", sheet: true, description: "Please enter the FY 2028 amount for each account from the office's submitted budget, and add any new accounts.", fields: [] },
      { key: "revenue", title: "Revenue", unit: "source", sheet: true, description: "Please enter the FY 2028 estimate for each revenue source. Allocated countywide revenue fills in automatically to fund what the expense budget needs.", fields: [] },
      { key: "reductions", title: "Budget Reductions (10%)", unit: "reduction", sheet: true, description: "Please enter reductions equal to at least 10% of the office's FY 2027 budget, with the service impact of each. State law requires this exercise (s. 129.03(3)(d), F.S.).", fields: [] }
    ] : [
      { key: "services", title: "Services & Performance Measures", unit: "service", sheet: true, description: "Please review your services and update the descriptions. Then enter FY 2026 results and FY 2028 targets for each measure.", fields: [] },
      { key: "personnel", title: "Personnel & Positions", unit: "position", sheet: true, description: "Please review each position and its pay, choose a status for each vacancy, and add any new positions." + (orgChartOn ? " Then please update your organization chart." : ""), fields: [] },
      { key: "operations", title: "Operating & Contractual Services", unit: "account", sheet: true, description: "Please enter the items that make up each account's FY 2028 request, mark any one-time costs, and include the vendor for each contract. FY 2025 actuals and the FY 2027 budget are shown for reference.", fields: [] },
      { key: "capital", title: "Machinery and Equipment", unit: "item", sheet: true, description: "Please enter the condition, replacement year, and estimated cost for each unit, and add any new vehicles or equipment. Units set to FY 2028 become your request. Please enter capital projects under Capital Improvement Plan Updates.", fields: [["type", "Request type", "select", "", true, ["New Vehicle", "Replacement Vehicle", "Equipment", "Infrastructure"]], ["description", "Description", "text", "Describe the item", true], ["quantity", "Quantity", "number", "1", true], ["unitCost", "Estimated unit cost", "number", "0.00", true], ["justification", "Justification", "textarea", "Explain the need and condition of any replacement", true]] },
      { key: "cip", title: "Capital Improvement Plan Updates", unit: "project", sheet: true, description: "Please update the status and yearly funding (FY 2028-2032) for each project, and add any new projects.", fields: [] },
      { key: "revenue", title: "Revenue Estimates", unit: "source", sheet: true, description: "Please enter an FY 2028 estimate for each revenue source your department generates. Allocated revenue (such as sales tax) and indirect administrative fees are filled in for you.", fields: [] },
      { key: "reductions", title: "Budget Reductions (10%)", unit: "reduction", sheet: true, description: "Please enter reductions equal to at least 10% of your FY 2027 budget, with the service impact of each. State law requires this exercise (s. 129.03(3)(d), F.S.).", fields: [] },
      { key: "narrative", title: "Department Overview", unit: "section", form: true, description: "Please explain what your department does, what changes in this request, and what choices the Board has.", fields: [] }
    ];
    // Spreadsheet-style categories. Each top-level row is a ".wc-request-line"
    // <tbody>; child rows (itemized purchases, performance measures) live in
    // the same <tbody> so a row and its detail are added, saved, and removed
    // together. Cells line up with the sheet's column headers; a child cell
    // can span several columns.
    // Dollar fields are text inputs so they can show thousands separators;
    // parseRequestMoney strips them wherever a value is read.
    var MONEY_PATTERN = "\\$?[0-9]{1,3}(,?[0-9]{3})*(\\.[0-9]{0,2})?";
    function parseRequestMoney(value) { return Number(String(value == null ? "" : value).replace(/[$,\s]/g, "")) || 0; }
    function formatRequestMoney(value, whole) {
      if (value == null || String(value).trim() === "") return "";
      // Request amounts are shown in whole dollars.
      var digits = 0;
      return parseRequestMoney(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
    }
    function moneyInputAttrs() { return ' type="text" inputmode="decimal" data-money pattern="' + MONEY_PATTERN + '" title="Dollar amount, e.g. 12,500"'; }
    var POSITION_DETAIL_FIELDS = ["healthPlan", "coverage", "pensionPlan", "riskCode", "hourlyWage", "standardHours", "allocation", "fund", "positionNumber", "salaryHistory", "startDate"];
    var POSITION_STATUSES = ["Filled", "Vacant - will fill", "Vacant - hold", "Vacant - eliminate", "New position", "Other pay"];
    var REQUEST_SHEETS = {
      personnel: {
        addLabel: "+ Add new position",
        addValues: { status: "New position", fte: "1" },
        // FY 2027 cost rides along hidden: it drives the change check only.
        headers: ["Position", "Incumbent", "Status", "FTE", "FY 2028 salary", "FY 2028 benefits", "FY 2028 request", "Justification"],
        sums: { 3: "fte", 6: "amount" },
        // Workforce cost elements ride along hidden; the position editor
        // (click the title) shows and changes them.
        hidden: ["base", "positionId", "salaryRate", "fixedBenefits", "currentBudget", "fteBefore", "orgId", "employeeRecords"].concat(POSITION_DETAIL_FIELDS),
        cells: [
          { f: "positionTitle", req: true, ph: "Position title" },
          { f: "incumbent", ro: true, ph: "Incumbent" },
          { f: "status", type: "select", req: true, blankOption: "Select status", options: POSITION_STATUSES },
          { f: "fte", type: "number", step: "0.01", min: "0", max: "1", ph: "" },
          { f: "salary", type: "number", money: true, whole: true, req: true, min: "0" },
          { f: "benefits", type: "number", money: true, whole: true, ro: true },
          { f: "amount", type: "number", money: true, whole: true, ro: true },
          { f: "justification", ph: "Explain any change", wrap: true }
        ]
      },
      // OMB Budget Entry (constitutional officers and agencies): one line per
      // budgeted account, with the FY 2028 amount OMB enters from the
      // office's submitted budget.
      accounts: {
        addLabel: "+ Add account",
        hidden: ["base", "actualHref"],
        locked: ["category", "accountCode", "accountName", "projectCode"],
        headers: ["Category", "Account", "Account name", "Project", "FY 2025 actual", "FY 2027 budget", "FY 2028 budget", "+/−", "Notes"],
        sums: { 4: "actual2025", 5: "currentBudget", 6: "amount", 7: "diff" },
        cells: [
          { f: "category", type: "select", req: true, blankOption: "Select", options: ["Personnel", "Operating", "Capital", "Grants & Aids", "Transfers", "Other"] },
          { f: "accountCode", req: true, ph: "Code" },
          { f: "accountName", req: true, ph: "Account name" },
          { f: "projectCode", ph: "Optional" },
          { f: "actual2025", link: "actualHref" },
          { f: "currentBudget", type: "number", ro: true, money: true },
          { f: "amount", type: "number", money: true, req: true, min: "0", ph: "Enter" },
          { diff: true },
          { f: "notes", ph: "Notes (optional)", wrap: true }
        ]
      },
      // Every operating account is justified by its items: the FY 2028
      // request is always the sum of the itemized rows. Budgeted accounts
      // cannot be removed or renamed.
      operations: {
        addLabel: "+ Add account",
        hidden: ["base", "actualHref", "contractsSeeded", "indirect"],
        locked: ["accountCode", "accountName", "projectCode"],
        headers: ["Account", "Account name", "Project / vendor", "FY 2025 actual", "FY 2027 budget", "FY 2028 request", "+/−", "Notes"],
        sums: { 3: "actual2025", 4: "currentBudget", 5: "amount", 6: "diff" },
        cells: [
          { f: "accountCode", req: true, ph: "Code" },
          { f: "accountName", req: true, ph: "Account name" },
          { f: "projectCode", ph: "Optional" },
          { f: "actual2025", link: "actualHref" },
          { f: "currentBudget", type: "number", ro: true, money: true },
          { f: "amount", type: "number", money: true, ro: true },
          { diff: true },
          { status: true }
        ],
        child: {
          addLabel: "+ Item",
          cells: [
            { marker: true },
            { f: "description", req: true, ph: "What this pays for" },
            { f: "vendorName", ph: "Vendor (optional)" },
            { blank: true },
            { blank: true },
            { f: "amount", type: "number", money: true, req: true, min: "0" },
            { f: "costType", type: "select", ph: "Ongoing or one-time", options: ["Ongoing", "One-time"] },
            { f: "notes", ph: "Notes (optional)", wrap: true }
          ]
        }
      },
      capital: {
        addLabel: "+ Add item",
        addValues: { quantity: "1" },
        headers: ["Type", "Description", "Qty", "Unit cost", "Total", "Replacing (unit #, miles/hrs)", "Fleet review", "Justification"],
        sums: { 2: "quantity", 4: "amount" },
        cells: [
          { f: "type", type: "select", req: true, blankOption: "Select type", options: ["New Vehicle", "Replacement Vehicle", "New Equipment", "Replacement Equipment"] },
          { f: "description", req: true, ph: "Describe the item" },
          { f: "quantity", type: "number", step: "1", min: "1", req: true, ph: "" },
          { f: "unitCost", type: "number", money: true, req: true, min: "0" },
          { f: "amount", type: "number", money: true, ro: true },
          { f: "replacing", ph: "e.g. 4021, 148,000 mi" },
          { f: "fleetReview", type: "select", options: ["Not needed", "Reviewed", "Requested"] },
          { f: "justification", req: true, ph: "Need and condition", wrap: true }
        ]
      },
      revenue: {
        addLabel: "+ Add revenue source",
        hidden: ["base", "allocated", "actualHref", "indirect"],
        locked: ["revenueCode", "revenueName"],
        headers: ["Account", "Revenue source", "FY 2025 actual", "FY 2027 budget", "FY 2028 estimate", "Explanation"],
        sums: { 2: "actual2025", 3: "currentBudget", 4: "amount" },
        cells: [
          { f: "revenueCode", req: true, ph: "Code" },
          { f: "revenueName", req: true, ph: "Revenue source" },
          { f: "actual2025", link: "actualHref" },
          { f: "currentBudget", type: "number", money: true, ro: true },
          { f: "amount", type: "number", money: true, req: true, min: "0", ph: "Enter" },
          { f: "justification", ph: "Explain any change", wrap: true }
        ]
      },
      cip: {
        addLabel: "+ Add project",
        hidden: ["base", "details", "originalDetails"],
        locked: ["project", "projectCode"],
        headers: ["Project", "Code", "FY 2027", "FY 2028", "FY 2029", "FY 2030", "FY 2031", "FY 2032", "Notes"],
        sums: { 2: "fy2027", 3: "fy2028", 4: "fy2029", 5: "fy2030", 6: "fy2031", 7: "fy2032" },
        cells: [
          { f: "project", req: true, ph: "Project name" },
          { f: "projectCode", ph: "Code" },
          { f: "fy2027", type: "number", money: true, ro: true },
          { f: "fy2028", type: "number", money: true, min: "0" },
          { f: "fy2029", type: "number", money: true, min: "0" },
          { f: "fy2030", type: "number", money: true, min: "0" },
          { f: "fy2031", type: "number", money: true, min: "0" },
          { f: "fy2032", type: "number", money: true, min: "0" },
          { f: "notes", ph: "Explain changes", wrap: true }
        ]
      },
      // Rows marked "auto" come from cuts made elsewhere in the request
      // (eliminated or reduced positions, operating accounts requested below
      // their FY 2027 budget); only their service impact is typed here.
      reductions: {
        addLabel: "+ Add reduction",
        hidden: ["base", "auto"],
        locked: ["target", "description", "amount"],
        headers: ["Account or position", "What would be reduced", "Amount", "Service impact"],
        sums: { 2: "amount" },
        cells: [
          { f: "target", req: true, ph: "e.g. 546000 or Building Technician" },
          { f: "description", req: true, ph: "Describe the reduction" },
          { f: "amount", type: "number", money: true, req: true, min: "0" },
          { f: "impact", req: true, ph: "Effect on services", wrap: true }
        ]
      },
      services: {
        addLabel: "+ Add service",
        headers: ["Service / measure", "FY 2025 actual", "FY 2026 actual", "FY 2027 target", "FY 2028 target", "Notes"],
        cells: [
          { f: "service", req: true, ph: "Service name", strong: true },
          { f: "description", span: 5, ph: "What this service does" }
        ],
        child: {
          addLabel: "+ Measure",
          cells: [
            { f: "measure", req: true, ph: "Performance measure" },
            { f: "actual2025", ro: true },
            { f: "actual2026", ph: "Result", req: true },
            { f: "target2027", ro: true },
            { f: "target2028", ph: "Target", req: true },
            { f: "notes", ph: "Notes (optional)", wrap: true }
          ]
        }
      }
    };
    function requestSheetHtml(key) {
      var sheet = REQUEST_SHEETS[key];
      var intro = key === "accounts" && isCraPage ? craCalculatorHtml() : key === "reductions" ? '<div class="wc-request-target" data-reduction-target role="status"></div>'
        : key === "revenue" && ombEntryMode ? ""
        : key === "revenue" ? '<div class="wc-request-note"><strong>OMB will assist with revenue estimates.</strong><span>Enter your best estimate for revenue the department collects. The Office of Management and Budget will review each estimate with you before the proposed budget is prepared.</span></div>'
        : "";
      var columns = sheet.headers.length + 1;
      var foot = "";
      if (sheet.sums) {
        foot = '<tfoot><tr>' + sheet.headers.map(function (header, index) {
          if (index === 0) return '<th scope="row">Total</th>';
          return sheet.sums[index] ? '<td class="wc-num" data-sheet-sum="' + sheet.sums[index] + '">$0</td>' : '<td></td>';
        }).join("") + '<td></td></tr></tfoot>';
      }
      return intro + '<div class="wc-request-sheet-scroll" tabindex="0" role="region" aria-label="' + escapeHtml(key) + ' sheet">' +
        '<table class="wc-request-sheet wc-request-sheet--' + key + '" data-request-lines>' +
          '<thead><tr>' + sheet.headers.map(function (header, index) {
            return '<th scope="col"' + (sheet.sums && sheet.sums[index] || /FY 20/.test(header) ? ' class="wc-num"' : "") + '>' + escapeHtml(header).replace(/^(FY \d{4}) /, "$1<br>") + '</th>';
          }).join("") + '<th scope="col"><span class="wc-visually-hidden">Actions</span></th></tr></thead>' +
          '<tbody class="wc-request-sheet-empty"><tr><td colspan="' + columns + '">No rows yet. Use the button below to add one.</td></tr></tbody>' +
          foot +
        '</table></div>';
    }
    function requestSheetCell(cell, value, attr) {
      if (cell.marker) return '<td class="wc-request-sheet-marker" aria-hidden="true">&#8627;</td>';
      if (cell.blank) return '<td></td>';
      if (cell.diff) return '<td class="wc-num wc-request-sheet-diff" data-sheet-diff></td>';
      if (cell.status) return '<td class="wc-request-sheet-status" data-sheet-status></td>';
      if (cell.link) {
        // Read-only amount that opens the account's transactions (the
        // transaction popup picks up any transactions.html link).
        var shown = value === "" || value == null ? "" : formatRequestMoney(value);
        return '<td class="wc-num is-readonly wc-request-sheet-link"><input type="hidden" ' + attr + '="' + cell.f + '" value="' + escapeHtml(value == null ? "" : value) + '">' +
          '<span data-sheet-link="' + cell.link + '">' + escapeHtml(shown || "—") + '</span></td>';
      }
      var span = cell.span ? ' colspan="' + cell.span + '"' : "";
      var cls = (cell.money || cell.type === "number" ? "wc-num" : "") + (cell.ro ? " is-readonly" : "") + (cell.strong ? " is-strong" : "");
      var common = attr + '="' + cell.f + '" aria-label="' + escapeHtml(cell.ph || cell.f) + '"' + (cell.req ? " required" : "") + (cell.ro ? " readonly tabindex=\"-1\"" : "");
      var control;
      if (cell.type === "select") {
        control = '<select ' + common + '>' + (cell.blankOption ? '<option value="">' + escapeHtml(cell.blankOption) + '</option>' : "") + cell.options.map(function (option) {
          return '<option' + (option === value ? " selected" : "") + '>' + escapeHtml(option) + '</option>';
        }).join("") + '</select>';
      } else if (cell.money) {
        control = '<input' + moneyInputAttrs() + (cell.whole ? " data-whole" : "") + ' ' + common + ' value="' + escapeHtml(formatRequestMoney(value, cell.whole)) + '"' + (cell.ro ? "" : ' placeholder="' + escapeHtml(cell.ph || "0") + '"') + '>';
      } else if (cell.type === "number") {
        control = '<input type="number" inputmode="decimal" step="' + (cell.step || "0.01") + '"' + (cell.min ? ' min="' + cell.min + '"' : "") + (cell.max ? ' max="' + cell.max + '"' : "") + ' ' + common + ' value="' + escapeHtml(value == null ? "" : value) + '"' + (cell.ro || cell.ph === "" ? "" : ' placeholder="0"') + '>';
      } else if (cell.wrap) {
        // Long notes wrap and the box grows, so nothing needs sideways scrolling.
        control = '<textarea rows="1" maxlength="1000" data-autogrow ' + common + (cell.ph && !cell.ro ? ' placeholder="' + escapeHtml(cell.ph) + '"' : "") + '>' + escapeHtml(value == null ? "" : value) + '</textarea>';
      } else {
        control = '<input type="text" maxlength="250" ' + common + ' value="' + escapeHtml(value == null ? "" : value) + '"' + (cell.ph && !cell.ro ? ' placeholder="' + escapeHtml(cell.ph) + '"' : "") + '>';
      }
      return '<td class="' + cls.trim() + '"' + span + '>' + control + '</td>';
    }
    function requestSheetChildHtml(key, values) {
      var sheet = REQUEST_SHEETS[key];
      return '<tr class="wc-request-subline">' + sheet.child.cells.map(function (cell) {
        return requestSheetCell(cell, values && cell.f ? values[cell.f] : "", "data-sub-field");
      }).join("") + '<td class="wc-request-sheet-actions"><button type="button" class="wc-request-sheet-remove" data-remove-request-subline aria-label="Remove row">&times;</button></td></tr>';
    }
    function addRequestSheetRow(key, values, silent) {
      var sheet = REQUEST_SHEETS[key];
      var table = requested.querySelector('[data-request-group="' + key + '"] [data-request-lines]');
      if (!sheet || !table) return;
      values = values || Object.assign({}, sheet.addValues || {}, key === "personnel" ? averagePositionBenefits() : {});
      var body = document.createElement("tbody");
      body.className = "wc-request-line";
      body.innerHTML = '<tr class="wc-request-parent">' + sheet.cells.map(function (cell) {
        return requestSheetCell(cell, values[cell.f], "data-field");
      }).join("") + '<td class="wc-request-sheet-actions">' +
        (sheet.child ? '<button type="button" class="wc-request-sheet-child" data-add-request-subline="' + key + '">' + escapeHtml(sheet.child.addLabel) + '</button>' : "") +
        '<button type="button" class="wc-request-sheet-remove" data-remove-request-line aria-label="Remove row">&times;</button>' +
        (sheet.hidden || []).map(function (name) {
          return values[name] != null && values[name] !== "" ? '<input type="hidden" data-field="' + name + '" value="' + escapeHtml(values[name]) + '">' : "";
        }).join("") + '</td></tr>' +
        (values.items || []).map(function (item) { return requestSheetChildHtml(key, item); }).join("");
      body.querySelectorAll("[data-sheet-link]").forEach(function (span) {
        var href = values[span.dataset.sheetLink];
        if (!href || !span.textContent.trim() || span.textContent.trim() === "—") return;
        var link = document.createElement("a");
        link.href = href;
        link.textContent = span.textContent;
        link.title = "View FY 2025 transactions";
        span.replaceWith(link);
      });
      if (key === "personnel") {
        var titleInput = body.querySelector('.wc-request-parent [data-field="positionTitle"]');
        titleInput.readOnly = true;
        titleInput.title = "Open position details";
        var incumbentInput = body.querySelector('.wc-request-parent [data-field="incumbent"]');
        if (incumbentInput) { incumbentInput.removeAttribute("placeholder"); incumbentInput.title = "Open position details"; }
      }
      // Departments can't remove budgeted positions (they set a vacancy to
      // "Vacant - eliminate" instead), only positions they added.
      // Drafts saved before the base flag are recognized by their position
      // number or FY 2027 cost.
      if (key === "personnel" && (values.base || values.positionId || values.status === "Other pay" || Number(values.currentBudget) > 0)) {
        var positionRemove = body.querySelector("[data-remove-request-line]");
        // OMB can delete one outright (deletePosition); CSS shows it only to OMB.
        if (positionRemove && values.status !== "Other pay") {
          positionRemove.setAttribute("data-omb-delete", "");
          positionRemove.title = "Delete position";
          positionRemove.setAttribute("aria-label", "Delete " + (values.positionTitle || "position"));
        } else if (positionRemove) positionRemove.remove();
        if (!values.base) {
          var baseFlag = document.createElement("input"); baseFlag.type = "hidden"; baseFlag.dataset.field = "base"; baseFlag.value = "1";
          body.querySelector(".wc-request-parent .wc-request-sheet-actions").appendChild(baseFlag);
        }
      }
      if (values.base && sheet.locked) {
        var lockedRemove = body.querySelector("[data-remove-request-line]");
        if (lockedRemove) lockedRemove.remove();
        sheet.locked.forEach(function (name) {
          var input = body.querySelector('.wc-request-parent [data-field="' + name + '"]');
          if (!input) return;
          // A select can't be read-only: keep the value but block changes.
          if (input.tagName === "SELECT") { input.classList.add("is-locked"); input.tabIndex = -1; input.setAttribute("aria-disabled", "true"); }
          input.readOnly = true;
          input.tabIndex = -1;
          input.removeAttribute("placeholder");
          input.closest("td").classList.add("is-readonly");
        });
      }
      // Indirect administrative fees come from the cost allocation plan.
      if (values.indirect) {
        body.classList.add("is-indirect");
        body.querySelectorAll("[data-add-request-subline], [data-remove-request-subline]").forEach(function (button) { button.remove(); });
        body.querySelectorAll('[data-sub-field], .wc-request-parent [data-field="amount"], .wc-request-parent [data-field="justification"]').forEach(function (input) {
          input.readOnly = true;
          input.tabIndex = -1;
          input.removeAttribute("placeholder");
          input.title = "Set by the " + INDIRECT_FEE_PLAN;
          input.closest("td").classList.add("is-readonly");
          if (input.tagName === "SELECT") input.disabled = true;
        });
        var indirectActual = key === "revenue" && body.querySelector("[data-sheet-link]");
        if (indirectActual) { indirectActual.textContent = "Countywide"; indirectActual.title = "The FY 2025 actual is for the whole General Fund"; }
      }
      if (key === "revenue" && values.allocated) {
        var allocatedAmount = body.querySelector('.wc-request-parent [data-field="amount"]');
        allocatedAmount.readOnly = true;
        allocatedAmount.tabIndex = -1;
        allocatedAmount.closest("td").classList.add("is-readonly");
        var allocatedActual = body.querySelector('.wc-request-parent [data-field="actual2025"]');
        var allocatedActualText = body.querySelector("[data-sheet-link]");
        if (allocatedActualText) { allocatedActualText.textContent = "Countywide"; allocatedActualText.title = "Allocated revenue: actuals are countywide"; }
        var allocatedNote = body.querySelector('.wc-request-parent [data-field="justification"]');
        allocatedNote.readOnly = true;
        allocatedNote.tabIndex = -1;
        allocatedNote.value = PROGRAM_PAGE_RE.test(location.pathname) ? "Tourist Development Tax funds this program's expense request." : "Countywide revenue. OMB will assign your department's share.";
        allocatedNote.title = PROGRAM_PAGE_RE.test(location.pathname) ? "Set to the FY 2028 expense request, which Tourist Development Tax pays for." : "OMB assigns each department's share of countywide revenue to fund its expense request.";
        allocatedNote.closest("td").classList.add("is-readonly");
        body.classList.add("is-allocated");
      }
      if (key === "cip") {
        var cipName = body.querySelector('.wc-request-parent [data-field="project"]');
        cipName.readOnly = true;
        cipName.removeAttribute("placeholder");
        cipName.title = "Open project details";
        markCipRowEdited(body);
      }
      if (values.fteNote) {
        var fteInput = body.querySelector('[data-field="fte"]');
        if (fteInput) { fteInput.title = values.fteNote; fteInput.closest("td").classList.add("has-note"); }
      }
      var foot = table.querySelector("tfoot");
      table.insertBefore(body, foot);
      syncRequestSheetRow(body);
      var dialog = table.closest("dialog");
      if (!silent) {
        if (!dialog.open) dialog.showModal();
        var first = body.querySelector("input:not([readonly]), select");
        if (first) first.focus();
      }
    }
    function averagePositionBenefits() {
      var rows = Array.from(requested.querySelectorAll('[data-request-group="personnel"] .wc-request-parent')).map(function (row) {
        return { rate: row.querySelector('[data-field="salaryRate"]'), fixed: row.querySelector('[data-field="fixedBenefits"]') };
      }).filter(function (row) { return row.rate && row.fixed; });
      if (!rows.length) return {};
      var average = function (name) { return rows.reduce(function (sum, row) { return sum + Number(row[name].value); }, 0) / rows.length; };
      return { salaryRate: average("rate").toFixed(6), fixedBenefits: average("fixed").toFixed(4) };
    }

    // ---- Position editor: click a position title to open its details
    // (incumbent, status, salary, workforce benefit codes, salary history).
    var positionEditorRow = null;
    function personnelFormula() {
      return budgetApi && typeof budgetApi.getPersonnelCostFormula === "function" ? budgetApi.getPersonnelCostFormula() : null;
    }
    function positionPercent(rate) { return (Math.round(rate * 10000) / 100).toFixed(2).replace(/\.?0+$/, "") + "%"; }
    function positionCodeOptions(kind) {
      var f = personnelFormula() || {};
      if (kind === "healthPlan") return Array.from(new Set(Object.keys(f.healthPlanAnnualCost || {}).map(function (key) { return key.split("|")[0]; }))).sort().map(function (code) { return [code, code]; });
      if (kind === "coverage") return [["EE", "EE – Employee only"], ["FAM", "FAM – Family"]];
      if (kind === "pensionPlan") return Object.keys(f.pensionPlanRate || {}).sort().map(function (code) { return [code, code + " – " + positionPercent(f.pensionPlanRate[code])]; });
      if (kind === "riskCode") return Object.keys(f.riskCodeRate || {}).sort().map(function (code) { return [code, code + " – " + positionPercent(f.riskCodeRate[code])]; });
      return [];
    }
    function positionSelect(name, options, blank) {
      return '<select data-pos-field="' + name + '"><option value="">' + escapeHtml(blank || "— None —") + '</option>' + options.map(function (option) {
        return '<option value="' + escapeHtml(option[0]) + '">' + escapeHtml(option[1]) + '</option>';
      }).join("") + '</select>';
    }
    function positionLabeled(label, control) { return '<label class="wc-request-field"><span>' + escapeHtml(label) + '</span>' + control + '</label>'; }
    function positionEditorHtml() {
      return '<dialog class="wc-request-dialog wc-request-dialog--sheet wc-cip-editor wc-position-editor" aria-labelledby="wc-position-editor-title">' +
        '<div class="wc-request-dialog-head"><div><span class="wc-request-eyebrow">' + escapeHtml(requestOffice || heading.textContent.trim()) + ' · Position</span><h2 id="wc-position-editor-title" data-pos-title>Position</h2><p class="wc-position-sub" data-pos-sub></p></div>' +
          '<div class="wc-cip-editor-actions"><button type="button" class="wc-request-primary" data-pos-save>Save position</button><button type="button" class="wc-request-dialog-close" data-pos-cancel aria-label="Close">×</button></div></div>' +
        '<div class="wc-cip-editor-grid">' +
          '<div class="wc-cip-editor-col">' +
            '<section class="wc-cip-panel"><h3>Position</h3>' +
              positionLabeled("Position title", '<input type="text" data-pos-field="positionTitle" maxlength="80">') +
              positionLabeled("Incumbent", '<input type="text" data-pos-field="incumbent" maxlength="80" placeholder="Employee in this position">') +
              '<div class="wc-cip-pair">' + positionLabeled("Status", '<select data-pos-field="status" required><option value="">Select status</option>' + POSITION_STATUSES.map(function (status) { return '<option>' + escapeHtml(status) + '</option>'; }).join("") + '</select>') +
                positionLabeled("FTE", '<input type="number" data-pos-field="fte" step="0.01" min="0" max="1">') + '</div>' +
              '<div class="wc-cip-pair">' + positionLabeled("FY 2028 salary", '<input type="text" inputmode="decimal" data-pos-field="salary" data-pos-money>') +
                positionLabeled("Position number", '<input type="text" data-pos-field="positionNumber" maxlength="20">') + '</div>' +
              '<div data-pos-start hidden>' + positionLabeled("Start date", '<input type="date" data-pos-field="startDate" min="' + FISCAL_START + '" max="' + FISCAL_END + '">') + '</div>' +
              positionLabeled("Justification", '<textarea data-pos-field="justification" rows="3" maxlength="250" placeholder="Explain any change"></textarea>') +
            '</section>' +
            '<section class="wc-cip-panel"><h3>Salary History</h3><div data-pos-history></div></section>' +
          '</div>' +
          '<div class="wc-cip-editor-col">' +
            '<section class="wc-cip-panel"><h3>Benefit Codes</h3>' +
              '<div class="wc-cip-pair">' + positionLabeled("Health plan", positionSelect("healthPlan", positionCodeOptions("healthPlan"), "— No plan —")) +
                positionLabeled("Coverage", positionSelect("coverage", positionCodeOptions("coverage"), "— None —")) + '</div>' +
              '<div class="wc-cip-pair">' + positionLabeled("FRS Retirement", positionSelect("pensionPlan", positionCodeOptions("pensionPlan"), "— None —")) +
                positionLabeled("Workers\' comp code", positionSelect("riskCode", positionCodeOptions("riskCode"), "— None —")) + '</div>' +
            '</section>' +
            '<section class="wc-cip-panel"><h3>FY 2028 Cost</h3><dl class="wc-position-cost" data-pos-cost></dl></section>' +
            '<p class="wc-cip-editor-status" data-pos-status role="status"></p>' +
            '<button type="button" class="wc-request-secondary wc-position-remove" data-pos-remove hidden>Delete this position</button>' +
          '</div>' +
        '</div>' +
      '</dialog>';
    }
    function positionRowField(row, name) { return row.querySelector('.wc-request-parent [data-field="' + name + '"]'); }
    function positionRowValue(row, name) { var input = positionRowField(row, name); return input ? input.value : ""; }
    function setPositionRowValue(row, name, value) {
      var input = positionRowField(row, name);
      if (!input) {
        input = document.createElement("input"); input.type = "hidden"; input.dataset.field = name;
        row.querySelector(".wc-request-parent .wc-request-sheet-actions").appendChild(input);
      }
      input.value = value == null ? "" : value;
    }
    // A new position that starts after October 1 requests only the part of
    // the year it is filled (by days; FY 2028 has 366).
    var FISCAL_START = "2027-10-01", FISCAL_END = "2028-09-30";
    function positionYearShare(status, startDate) {
      if (status !== "New position" || !startDate || startDate <= FISCAL_START) return 1;
      if (startDate > FISCAL_END) return 0;
      return Math.round((Date.parse(FISCAL_END) - Date.parse(startDate)) / 86400000 + 1) / 366;
    }
    function positionStartText(status, startDate) {
      return status === "New position" && startDate ? "Starts " + new Date(startDate + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "";
    }
    function positionIsAdded(row) { return !positionRowValue(row, "base"); }
    // Budgeted positions OMB deleted. They leave the sheet but stay with the
    // request, so they aren't put back when it reopens, their FY 2027 cost
    // still counts as a reduction, and OMB can restore them.
    var deletedPositions = [], requestIsOmb = false;
    function positionKey(id, title) { return id ? "id:" + id : "title:" + title; }
    function positionDeleted(id, title) {
      return deletedPositions.some(function (line) { return positionKey(line.positionId, line.positionTitle) === positionKey(id, title); });
    }
    function setRequestIsOmb(value) {
      requestIsOmb = !!value;
      requested.classList.toggle("is-omb-editor", requestIsOmb);
      renderDeletedPositions();
    }
    function deletePosition(row) {
      if (!positionIsAdded(row)) {
        if (!requestIsOmb || priorReceipt) return;
        var line = {};
        row.querySelectorAll(".wc-request-parent [data-field]").forEach(function (input) { line[input.dataset.field] = input.value; });
        line.restore = { status: line.status, fte: line.fte };
        if (/^employee-/.test(line.positionId || "")) line.fteBefore = "0";
        deletedPositions.push(Object.assign(line, { status: "Vacant - eliminate", amount: "0" }));
      }
      row.remove();
      renderDeletedPositions();
      updateRequestTotal();
      saveRequestDraft(true);
    }
    function restorePosition(index) {
      var line = deletedPositions.splice(index, 1)[0];
      if (!line) return;
      var values = Object.assign({}, line, line.restore);
      delete values.restore;
      if (/^employee-/.test(values.positionId || "")) delete values.fteBefore;
      addRequestLine("personnel", values, true);
      renderDeletedPositions();
      updateRequestTotal();
      saveRequestDraft(true);
    }
    function renderDeletedPositions() {
      var table = requested.querySelector('[data-request-group="personnel"] [data-request-lines]');
      if (!table) return;
      var box = requested.querySelector("[data-deleted-positions]");
      if (!box) {
        box = document.createElement("div");
        box.className = "wc-deleted-positions";
        box.setAttribute("data-deleted-positions", "");
        var frame = table.closest(".wc-request-sheet-scroll") || table;
        frame.parentNode.insertBefore(box, frame.nextSibling);
      }
      box.hidden = !deletedPositions.length;
      box.innerHTML = "<strong>Deleted positions</strong><ul>" + deletedPositions.map(function (line, index) {
        return "<li><span>" + escapeHtml(line.positionTitle || "Position") + (line.incumbent && POSITION_STATUSES.indexOf(line.incumbent) < 0 ? " · " + escapeHtml(line.incumbent) : "") + "</span>" +
          (requestIsOmb && !priorReceipt ? '<button type="button" class="wc-request-sheet-child" data-restore-position="' + index + '" aria-label="Restore ' + escapeHtml(line.positionTitle || "position") + '">Restore</button>' : "") + "</li>";
      }).join("") + "</ul>";
    }

    // ---- Organization chart (Personnel & Positions) ----------------------
    // Each position row carries a hidden orgId; orgChartLinks maps an orgId
    // to the orgId it reports to ("top" for the department head).
    // Positions with no entry are "not yet placed". Cards are dragged onto
    // the position they report to; every card also has a "Reports to"
    // menu, which works by keyboard and on touch screens.
    // Large departments: positions with the same title and no staff of
    // their own stack into one card ("Heavy Equipment Operator ×12") with
    // a count, so a crew moves in one step; branches can be collapsed.
    var orgChartLinks = {};
    var orgDragIds = [];
    var orgCollapsed = {};
    // Chart stacks the department chose to show card by card ("parent|title").
    var orgUnstacked = {};
    var orgSearch = "";
    var orgZoom = 1;
    var ORG_ZOOM_MIN = 0.3;
    var ORG_ZOOM_MAX = 1.6;
    // Who the department head reports to, outside the department.
    var ORG_HEAD_REPORTS_TO = ["Board of County Commissioners", "County Administrator", "Deputy County Administrator", "Director of Administrative Services", "Chief Financial Officer", "County Attorney",
      "Director of Parks and Recreation", "Director of Environmental Services", "Director of Building Construction & Maintenance", "Other"];
    var orgHeadReportsTo = "";
    var orgHeadReportsToOther = "";
    function orgChartHtml() {
      return '<dialog class="wc-request-dialog wc-request-dialog--sheet wc-org-editor" aria-labelledby="wc-org-editor-title">' +
        '<div class="wc-request-dialog-head"><div><span class="wc-request-eyebrow">' + escapeHtml(requestOffice || heading.textContent.trim()) + ' · FY 2028 Request</span><h2 id="wc-org-editor-title">Organization Chart</h2>' +
          '<p class="wc-org-sub">Drag each position onto the position it reports to, or choose from its <strong>Reports to</strong> menu. Place one department head at the top and choose who that head reports to. Positions with the same title are stacked: set how many to move, then pick where they report. Positions come from Personnel &amp; Positions; add, rename, or eliminate positions there.</p></div>' +
          '<div class="wc-org-head-actions"><button type="button" class="wc-org-open" data-org-fullscreen aria-pressed="false">Full screen</button>' +
          '<button type="button" class="wc-request-dialog-close" data-org-close aria-label="Close">×</button></div></div>' +
        '<div class="wc-org-layout">' +
          '<section class="wc-org-tray wc-org-drop" data-org-drop="unplaced" aria-labelledby="wc-org-tray-title"><h3 id="wc-org-tray-title">Not yet placed <span data-org-unplaced-count></span></h3>' +
            '<input type="search" class="wc-org-search" data-org-search placeholder="Find a position" aria-label="Find a position not yet placed">' +
            '<div class="wc-org-tray-list" data-org-tray></div></section>' +
          '<section class="wc-org-canvas" aria-labelledby="wc-org-canvas-title"><h3 id="wc-org-canvas-title" class="wc-visually-hidden">Chart</h3>' +
            '<div class="wc-org-above"><label class="wc-org-above-field"><span>Department head reports to</span><select data-org-head-reports><option value="">Select…</option>' +
              ORG_HEAD_REPORTS_TO.map(function (choice) { return '<option value="' + escapeHtml(choice) + '">' + escapeHtml(choice) + '</option>'; }).join("") +
              '</select></label><label class="wc-org-above-field" data-org-head-other-wrap hidden><span>Title</span><input type="text" maxlength="80" data-org-head-other placeholder="Position title"></label></div>' +
            '<div class="wc-org-drop wc-org-top" data-org-drop="top"><span>Drop the department head here</span></div>' +
            '<div class="wc-org-tree" data-org-tree></div></section>' +
        '</div>' +
        '<div class="wc-request-dialog-foot"><span class="wc-org-status" data-org-status role="status"></span><span class="wc-org-foot-actions"><span class="wc-org-zoom" role="group" aria-label="Zoom">' +
          '<button type="button" data-org-zoom="out" aria-label="Zoom out">−</button><output data-org-zoom-level aria-live="polite">100%</output>' +
          '<button type="button" data-org-zoom="in" aria-label="Zoom in">+</button><button type="button" data-org-zoom="fit">Fit</button><button type="button" data-org-zoom="reset">100%</button></span>' +
          '<button type="button" class="wc-org-open" data-org-expand-all>Expand all</button><button type="button" class="wc-request-primary" data-org-close>Done</button></span></div>' +
      '</dialog>';
    }
    function orgPositionRows() {
      return Array.from(requested.querySelectorAll('[data-request-group="personnel"] .wc-request-line')).filter(function (row) {
        var status = positionRowValue(row, "status");
        return status !== "Other pay" && !/eliminate/i.test(status);
      });
    }
    function orgPositions() {
      return orgPositionRows().map(function (row) {
        var id = positionRowValue(row, "orgId");
        if (!id) {
          var positionId = positionRowValue(row, "positionId");
          id = positionId ? "p" + positionId : "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
          setPositionRowValue(row, "orgId", id);
        }
        var status = positionRowValue(row, "status");
        return {
          id: id,
          title: positionRowValue(row, "positionTitle") || "Untitled position",
          incumbent: positionRowValue(row, "incumbent"),
          positionNumber: positionRowValue(row, "positionNumber"),
          status: status,
          fte: positionRowValue(row, "fte")
        };
      });
    }
    // Links that still point at a current position (or the top level).
    function orgCurrentLinks(positions) {
      var ids = {};
      positions.forEach(function (position) { ids[position.id] = true; });
      var links = {};
      positions.forEach(function (position) {
        var parent = orgChartLinks[position.id];
        if (parent === "top" || (parent && ids[parent] && parent !== position.id)) links[position.id] = parent;
      });
      // Only one department head: if an older draft has more than one,
      // the first keeps the spot and the others go back to unplaced.
      var firstHead = positions.find(function (position) { return links[position.id] === "top"; });
      positions.forEach(function (position) { if (links[position.id] === "top" && position !== firstHead) delete links[position.id]; });
      // A position is placed only if its chain reaches the top level.
      var reaches = {};
      function reachesTop(id, depth) {
        if (reaches[id] !== undefined) return reaches[id];
        var parent = links[id];
        var result = !parent ? false : parent === "top" ? true : depth > 500 ? false : reachesTop(parent, depth + 1);
        reaches[id] = result;
        return result;
      }
      var placed = {};
      positions.forEach(function (position) { if (reachesTop(position.id, 0)) placed[position.id] = links[position.id]; });
      return placed;
    }
    function orgIsDescendant(candidate, ancestor) {
      var guard = 0;
      while (candidate && candidate !== "top" && guard++ < 500) {
        if (candidate === ancestor) return true;
        candidate = orgChartLinks[candidate];
      }
      return false;
    }
    // The one position at the top of the department, if any.
    function orgHeadId(placed) {
      return Object.keys(placed).find(function (key) { return placed[key] === "top"; }) || "";
    }
    function orgIdsOf(element) { return String(element.dataset.orgIds || element.dataset.orgParent || "").split(",").filter(Boolean); }
    // Full "Reports to" choices for a card (one position or a stack).
    // Built only when its menu is opened: drawing every choice on every
    // card grows with the square of the department's size. Positions that
    // share a title are told apart by position number, or numbered in order.
    // Employee names are left off the chart.
    function orgOptionsHtml(ids, positions, placed, full) {
      var current = placed[ids[0]] || "";
      var headId = orgHeadId(placed);
      var own = {};
      ids.forEach(function (id) { own[id] = true; });
      var html = '<option value="">Not yet placed</option>' +
        (ids.length === 1 && (!headId || headId === ids[0]) ? '<option value="top"' + (current === "top" ? " selected" : "") + '>Department head</option>' : "");
      var choices = positions.filter(function (other) {
        if (own[other.id] || !placed[other.id]) return false;
        if (!full) return other.id === current;
        return !ids.some(function (id) { return orgIsDescendant(other.id, id); });
      });
      var titleCount = {};
      choices.forEach(function (other) { titleCount[other.title] = (titleCount[other.title] || 0) + 1; });
      var seen = {};
      choices.forEach(function (other) {
        seen[other.title] = (seen[other.title] || 0) + 1;
        var label = other.title + (titleCount[other.title] > 1 ? (other.positionNumber ? " (#" + other.positionNumber + ")" : " (" + seen[other.title] + ")") : "");
        html += '<option value="' + escapeHtml(other.id) + '"' + (current === other.id ? " selected" : "") + '>' + escapeHtml(label) + '</option>';
      });
      return html;
    }
    function fillOrgOptions(select) {
      if (select.dataset.orgFilled) return;
      var positions = orgPositions();
      select.innerHTML = orgOptionsHtml(orgIdsOf(select), positions, orgCurrentLinks(positions), true);
      select.dataset.orgFilled = "1";
    }
    function orgStatusSummary(group) {
      var counts = {};
      group.forEach(function (position) { var status = position.status || "Status not set"; counts[status] = (counts[status] || 0) + 1; });
      return Object.keys(counts).map(function (status) { return counts[status] + " " + status.toLowerCase(); }).join(", ");
    }
    // One card: a single position, or a stack of same-title positions.
    function orgCardHtml(group, positions, placed, inChart, belowCount, stackKey) {
      var first = group[0];
      var ids = group.map(function (position) { return position.id; }).join(",");
      var stack = group.length > 1;
      var vacant = !stack && /vacant/i.test(first.status);
      var added = !stack && first.status === "New position";
      var options = orgOptionsHtml(group.map(function (position) { return position.id; }), positions, placed, false);
      var dropAttr = inChart && !stack ? ' data-org-drop="' + escapeHtml(first.id) + '"' : "";
      return '<div class="wc-org-card' + (stack ? " wc-org-stack" : "") + (vacant ? " is-vacant" : "") + (added ? " is-new" : "") + '" draggable="true" data-org-card data-org-ids="' + escapeHtml(ids) + '" data-org-title="' + escapeHtml(first.title.toLowerCase()) + '"' + dropAttr + '>' +
        '<span class="wc-org-grip" aria-hidden="true">⋮⋮</span>' +
        '<strong class="wc-org-title">' + escapeHtml(first.title) + (stack ? ' <span class="wc-org-count-badge">×' + group.length + '</span>' : '') + '</strong>' +
        '<span class="wc-org-person">' + escapeHtml(stack ? orgStatusSummary(group) : (first.status || "Status not set")) +
          (!stack && first.fte && Number(first.fte) !== 1 ? ' · ' + escapeHtml(first.fte) + ' FTE' : '') + '</span>' +
        (stack ? '<label class="wc-org-move"><span>Move</span><input type="number" min="1" max="' + group.length + '" value="' + group.length + '" data-org-count aria-label="How many ' + escapeHtml(first.title) + ' positions to move"><span>of ' + group.length + '</span></label>' : '') +
        '<label class="wc-org-reports"><span>Reports to</span><select data-org-parent="' + escapeHtml(ids) + '" aria-label="' + escapeHtml(first.title) + ' reports to">' + options + '</select></label>' +
        (stack && inChart && stackKey ? '<button type="button" class="wc-org-toggle" data-org-unstack="' + escapeHtml(stackKey) + '">Show each</button>' : '') +
        (!stack && inChart && stackKey ? '<button type="button" class="wc-org-toggle" data-org-restack="' + escapeHtml(stackKey) + '">Stack ' + escapeHtml(first.title) + '</button>' : '') +
        (belowCount ? '<button type="button" class="wc-org-toggle" data-org-toggle="' + escapeHtml(first.id) + '" aria-expanded="' + (orgCollapsed[first.id] ? "false" : "true") + '">' + (orgCollapsed[first.id] ? "▸ " : "▾ ") + belowCount + ' below</button>' : '') +
      '</div>';
    }
    // Same-title positions with no staff under them stack into one card.
    function orgGroups(list, hasChildren, parentId) {
      var groups = [];
      var byTitle = {};
      list.forEach(function (position) {
        if (hasChildren[position.id]) { groups.push([position]); return; }
        var key = position.title.toLowerCase();
        if (parentId && orgUnstacked[parentId + "|" + key]) { groups.push([position]); return; }
        if (!byTitle[key]) { byTitle[key] = []; groups.push(byTitle[key]); }
        byTitle[key].push(position);
      });
      return groups;
    }
    function renderOrgChart() {
      var editor = requested.querySelector(".wc-org-editor");
      if (!editor) return;
      var positions = orgPositions();
      var placed = orgCurrentLinks(positions);
      var children = {};
      positions.forEach(function (position) {
        var parent = placed[position.id];
        if (parent) (children[parent] = children[parent] || []).push(position);
      });
      var hasChildren = {};
      Object.keys(children).forEach(function (id) { hasChildren[id] = true; });
      var belowMemo = {};
      function below(id) {
        if (belowMemo[id] !== undefined) return belowMemo[id];
        var total = 0;
        (children[id] || []).forEach(function (child) { total += 1 + below(child.id); });
        belowMemo[id] = total;
        return total;
      }
      function branch(parentId) {
        var list = children[parentId] || [];
        if (!list.length) return "";
        // Titles shown card by card that could stack again get a "Stack" button on the first.
        var restackShown = {};
        var leaves = [];
        var branches = [];
        orgGroups(list, hasChildren, parentId).forEach(function (group) {
          var id = group[0].id;
          var count = group.length === 1 ? below(id) : 0;
          var key = parentId + "|" + group[0].title.toLowerCase();
          var stackKey = group.length > 1 ? key : (orgUnstacked[key] && !hasChildren[id] && !restackShown[key] ? key : "");
          if (group.length === 1 && stackKey) restackShown[key] = true;
          var card = orgCardHtml(group, positions, placed, true, count, stackKey);
          if (count) branches.push({ card: card, sub: !orgCollapsed[id] ? branch(id) : "" });
          else leaves.push(card);
        });
        // A supervisor with both staff-less positions and positions with their
        // own staff: the staff-less ones sit in the same row, right beside the
        // first and last of the others, instead of at the far end of a wide row.
        if (leaves.length && branches.length && parentId !== "top") {
          var leftCount = Math.ceil(leaves.length / 2);
          var left = leaves.slice(0, leftCount);
          var right = leaves.slice(leftCount);
          var side = function (cards, isLeft) {
            return '<div class="wc-org-side ' + (isLeft ? "is-left" : "is-right") + '">' + cards.map(function (card) { return '<div class="wc-org-side-item">' + card + '</div>'; }).join("") + '</div>';
          };
          return '<ul class="wc-org-level">' + branches.map(function (item, index) {
            var isFirst = index === 0;
            var isLast = index === branches.length - 1;
            return '<li><div class="wc-org-head-row">' + side(isFirst ? left : [], true) + item.card + side(isLast ? right : [], false) + '</div>' + item.sub + '</li>';
          }).join("") + '</ul>';
        }
        return '<ul class="wc-org-level">' + leaves.map(function (card) { return '<li>' + card + '</li>'; })
          .concat(branches.map(function (item) { return '<li>' + item.card + item.sub + '</li>'; })).join("") + '</ul>';
      }
      var tree = branch("top");
      // "Department head reports to" sits right above the head card and moves with it.
      var above = editor.querySelector(".wc-org-above");
      var topZone = editor.querySelector(".wc-org-top");
      topZone.parentNode.insertBefore(above, topZone);
      editor.querySelector("[data-org-tree]").innerHTML = tree;
      var headItem = editor.querySelector("[data-org-tree] > .wc-org-level > li");
      if (headItem) headItem.insertBefore(above, headItem.firstChild);
      // One department head: the drop zone shows only until it is filled.
      topZone.hidden = !!tree;
      var headSelect = editor.querySelector("[data-org-head-reports]");
      headSelect.value = orgHeadReportsTo;
      editor.querySelector("[data-org-head-other-wrap]").hidden = orgHeadReportsTo !== "Other";
      editor.querySelector("[data-org-head-other]").value = orgHeadReportsToOther;
      var unplaced = positions.filter(function (position) { return !placed[position.id]; });
      editor.querySelector("[data-org-tray]").innerHTML = unplaced.length
        ? orgGroups(unplaced, {}).map(function (group) { return orgCardHtml(group, positions, placed, false, 0); }).join("")
        : '<p class="wc-org-empty">Every position is on the chart.</p>';
      // The search box shows for long lists, and stays while it holds text so
      // a search can never hide cards with no way to clear it.
      editor.querySelector("[data-org-search]").hidden = unplaced.length < 8 && !orgSearch.trim();
      applyOrgSearch(editor);
      editor.querySelector("[data-org-unplaced-count]").textContent = unplaced.length ? "(" + unplaced.length + ")" : "";
      editor.querySelector("[data-org-status]").textContent = positions.length - unplaced.length + " of " + positions.length + " positions placed";
      editor.querySelector("[data-org-expand-all]").hidden = !Object.keys(orgCollapsed).some(function (id) { return orgCollapsed[id]; });
      applyOrgZoom(editor);
    }
    // Zoom scales the chart (not the Not yet placed panel); drag and drop
    // keep working at any size.
    function applyOrgZoom(editor) {
      orgZoom = Math.min(ORG_ZOOM_MAX, Math.max(ORG_ZOOM_MIN, Math.round(orgZoom * 100) / 100));
      editor.querySelector("[data-org-tree]").style.zoom = orgZoom === 1 ? "" : String(orgZoom);
      editor.querySelector("[data-org-zoom-level]").textContent = Math.round(orgZoom * 100) + "%";
      editor.querySelector('[data-org-zoom="out"]').disabled = orgZoom <= ORG_ZOOM_MIN;
      editor.querySelector('[data-org-zoom="in"]').disabled = orgZoom >= ORG_ZOOM_MAX;
    }
    function zoomOrgChart(editor, action) {
      var canvas = editor.querySelector(".wc-org-canvas");
      var tree = editor.querySelector("[data-org-tree]");
      // Keep the middle of the view in place while zooming.
      var centerX = (canvas.scrollLeft + canvas.clientWidth / 2) / orgZoom;
      var centerY = (canvas.scrollTop + canvas.clientHeight / 2) / orgZoom;
      if (action === "in") orgZoom += 0.1;
      else if (action === "out") orgZoom -= 0.1;
      else if (action === "reset") orgZoom = 1;
      else if (action === "fit") {
        var cards = tree.querySelectorAll(".wc-org-card, .wc-org-above");
        if (!cards.length) { orgZoom = 1; }
        else {
          var left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
          cards.forEach(function (card) {
            var box = card.getBoundingClientRect();
            left = Math.min(left, box.left); right = Math.max(right, box.right);
            top = Math.min(top, box.top); bottom = Math.max(bottom, box.bottom);
          });
          var naturalWidth = (right - left) / orgZoom + 24;
          var naturalHeight = (bottom - top) / orgZoom + 24;
          orgZoom = Math.min(1, (canvas.clientWidth - 28) / naturalWidth, Math.max(0.5, (canvas.clientHeight - 28) / naturalHeight));
        }
        applyOrgZoom(editor);
        canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) / 2;
        canvas.scrollTop = 0;
        return;
      }
      applyOrgZoom(editor);
      canvas.scrollLeft = centerX * orgZoom - canvas.clientWidth / 2;
      canvas.scrollTop = centerY * orgZoom - canvas.clientHeight / 2;
    }
    function applyOrgSearch(editor) {
      var query = orgSearch.trim().toLowerCase();
      var shown = 0;
      var cards = editor.querySelectorAll(".wc-org-tray [data-org-card]");
      cards.forEach(function (card) {
        card.hidden = !!query && card.dataset.orgTitle.indexOf(query) === -1;
        if (!card.hidden) shown += 1;
      });
      var tray = editor.querySelector("[data-org-tray]");
      var none = tray.querySelector("[data-org-no-match]");
      if (cards.length && !shown) {
        if (!none) tray.insertAdjacentHTML("beforeend", '<p class="wc-org-empty" data-org-no-match>No positions match “' + escapeHtml(orgSearch.trim()) + '”. Clear the search to see all ' + cards.length + ".</p>");
        else none.textContent = "No positions match “" + orgSearch.trim() + "”. Clear the search to see all " + cards.length + ".";
      } else if (none) none.remove();
    }
    function orgStatusMessage(text) {
      var status = requested.querySelector(".wc-org-editor [data-org-status]");
      if (status) status.textContent = text;
    }
    // Move one or more positions to report to parent ("" = unplaced).
    function setOrgParents(ids, parent) {
      ids = ids.filter(function (id) { return id && id !== parent; });
      if (!ids.length) return;
      if (parent && parent !== "top" && ids.some(function (id) { return orgIsDescendant(parent, id); })) return;
      if (parent === "top") {
        var headId = orgHeadId(orgCurrentLinks(orgPositions()));
        if (ids.length > 1 || (headId && headId !== ids[0])) {
          orgStatusMessage("A department has one head. Move the current head off the top first.");
          return;
        }
      }
      ids.forEach(function (id) { if (parent) orgChartLinks[id] = parent; else delete orgChartLinks[id]; });
      if (parent && parent !== "top") delete orgCollapsed[parent];
      renderOrgChart();
      saveRequestDraft();
      updateRequestProgress();
    }
    // The ids a card moves: a stack moves the count shown in its box.
    function orgMovingIds(card) {
      var ids = orgIdsOf(card);
      var countInput = card.querySelector("[data-org-count]");
      if (!countInput) return ids;
      var count = Math.max(1, Math.min(ids.length, Math.round(Number(countInput.value) || ids.length)));
      return ids.slice(0, count);
    }
    function orgChartDraft() {
      var positions = orgPositions();
      var placed = orgCurrentLinks(positions);
      return {
        links: placed,
        headReportsTo: orgHeadReportsTo === "Other" ? (orgHeadReportsToOther.trim() || "Other") : orgHeadReportsTo,
        headReportsToChoice: orgHeadReportsTo,
        headReportsToOther: orgHeadReportsToOther,
        positions: positions.map(function (position) {
          return { id: position.id, title: position.title, status: position.status, fte: position.fte, reportsTo: placed[position.id] || "" };
        })
      };
    }
    function setOrgChartLinks(draft) {
      orgChartLinks = Object.assign({}, (draft && draft.links) || {});
      orgHeadReportsTo = (draft && draft.headReportsToChoice) || "";
      orgHeadReportsToOther = (draft && draft.headReportsToOther) || "";
      orgCollapsed = {};
      orgUnstacked = {};
    }
    // What still needs doing on the chart, for Review & Submit.
    function orgChartOpenItems() {
      var positions = orgPositions();
      var placed = orgCurrentLinks(positions);
      var items = [];
      var unplaced = positions.filter(function (position) { return !placed[position.id]; }).length;
      if (positions.length && !orgHeadId(placed)) items.push("place the department head at the top");
      if (unplaced) items.push("place " + unplaced + (unplaced === 1 ? " position" : " positions"));
      if (positions.length && (!orgHeadReportsTo || (orgHeadReportsTo === "Other" && !orgHeadReportsToOther.trim()))) items.push("choose who the department head reports to");
      return items;
    }
    if (orgChartOn && requested) {
      requested.addEventListener("click", function (event) {
        if (event.target.closest("[data-open-org-chart]")) {
          var editor = requested.querySelector(".wc-org-editor");
          renderOrgChart();
          if (!editor.open) editor.showModal();
          return;
        }
        var toggle = event.target.closest("[data-org-toggle]");
        if (toggle) {
          var id = toggle.dataset.orgToggle;
          if (orgCollapsed[id]) delete orgCollapsed[id]; else orgCollapsed[id] = true;
          renderOrgChart();
          return;
        }
        if (event.target.closest("[data-org-expand-all]")) { orgCollapsed = {}; renderOrgChart(); return; }
        var unstack = event.target.closest("[data-org-unstack]");
        if (unstack) { orgUnstacked[unstack.dataset.orgUnstack] = true; renderOrgChart(); return; }
        var restack = event.target.closest("[data-org-restack]");
        if (restack) { delete orgUnstacked[restack.dataset.orgRestack]; renderOrgChart(); return; }
        var zoomButton = event.target.closest("[data-org-zoom]");
        if (zoomButton) { zoomOrgChart(requested.querySelector(".wc-org-editor"), zoomButton.dataset.orgZoom); return; }
        if (event.target.closest("[data-org-fullscreen]")) { setOrgFullScreen(!requested.querySelector(".wc-org-editor").classList.contains("is-full")); return; }
        if (event.target.closest("[data-org-close]")) requested.querySelector(".wc-org-editor").close();
      });
      // Full screen for large charts: the browser's full screen where the page
      // allows it, otherwise the dialog fills the window.
      function setOrgFullScreen(on) {
        var editor = requested.querySelector(".wc-org-editor");
        if (!editor) return;
        editor.classList.toggle("is-full", on);
        var button = editor.querySelector("[data-org-fullscreen]");
        button.textContent = on ? "Exit full screen" : "Full screen";
        button.setAttribute("aria-pressed", on ? "true" : "false");
        if (on && document.fullscreenEnabled && editor.requestFullscreen && document.fullscreenElement !== editor) {
          editor.requestFullscreen().catch(function () {});
        } else if (!on && document.fullscreenElement === editor) {
          document.exitFullscreen().catch(function () {});
        }
      }
      requested.addEventListener("wheel", function (event) {
        if (!(event.ctrlKey || event.metaKey) || !event.target.closest(".wc-org-canvas")) return;
        event.preventDefault();
        zoomOrgChart(requested.querySelector(".wc-org-editor"), event.deltaY < 0 ? "in" : "out");
      }, { passive: false });
      document.addEventListener("fullscreenchange", function () {
        var editor = requested.querySelector(".wc-org-editor");
        // Esc leaves the browser's full screen; leave the expanded view with it.
        if (editor && editor.classList.contains("is-full") && document.fullscreenElement !== editor) setOrgFullScreen(false);
      });
      requested.addEventListener("close", function (event) {
        if (event.target.matches && event.target.matches(".wc-org-editor") && event.target.classList.contains("is-full")) setOrgFullScreen(false);
      }, true);
      ["focusin", "pointerdown", "keydown"].forEach(function (type) {
        requested.addEventListener(type, function (event) {
          var select = event.target.closest && event.target.closest("[data-org-parent]");
          if (select) fillOrgOptions(select);
        });
      });
      requested.addEventListener("input", function (event) {
        var search = event.target.closest("[data-org-search]");
        if (!search) return;
        orgSearch = search.value;
        applyOrgSearch(search.closest(".wc-org-editor"));
      });
      requested.addEventListener("change", function (event) {
        var headReports = event.target.closest("[data-org-head-reports]");
        if (headReports) {
          orgHeadReportsTo = headReports.value;
          renderOrgChart();
          saveRequestDraft();
          updateRequestProgress();
          return;
        }
        var headOther = event.target.closest("[data-org-head-other]");
        if (headOther) {
          orgHeadReportsToOther = headOther.value;
          saveRequestDraft();
          updateRequestProgress();
          return;
        }
        var select = event.target.closest("[data-org-parent]");
        if (select) setOrgParents(orgMovingIds(select.closest("[data-org-card]")), select.value);
      });
      requested.addEventListener("dragstart", function (event) {
        var card = event.target.closest && event.target.closest("[data-org-card]");
        if (!card) return;
        // Dragging from inside a box (selecting a number) is not a move.
        if (event.target.closest("input, select")) { event.preventDefault(); return; }
        orgDragIds = orgMovingIds(card);
        event.dataTransfer.effectAllowed = "move";
        try { event.dataTransfer.setData("text/plain", orgDragIds.join(",")); } catch (error) {}
        card.classList.add("is-dragging");
        card.closest(".wc-org-editor").classList.add("is-dragging");
      });
      requested.addEventListener("dragend", function () {
        orgDragIds = [];
        requested.querySelectorAll(".wc-org-editor.is-dragging").forEach(function (el) { el.classList.remove("is-dragging"); });
        requested.querySelectorAll(".wc-org-editor .is-dragging, .wc-org-editor .is-over").forEach(function (el) { el.classList.remove("is-dragging", "is-over"); });
      });
      function orgDropTarget(event) {
        if (!orgDragIds.length) return null;
        var target = event.target.closest && event.target.closest(".wc-org-editor [data-org-drop]");
        if (!target) return null;
        var drop = target.dataset.orgDrop;
        if (orgDragIds.indexOf(drop) !== -1) return null;
        if (drop !== "top" && drop !== "unplaced" && orgDragIds.some(function (id) { return orgIsDescendant(drop, id); })) return null;
        if (drop === "top" && (target.hidden || orgDragIds.length > 1)) return null;
        return target;
      }
      requested.addEventListener("dragover", function (event) {
        var target = orgDropTarget(event);
        requested.querySelectorAll(".wc-org-editor .is-over").forEach(function (el) { if (el !== target) el.classList.remove("is-over"); });
        if (!target) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        target.classList.add("is-over");
      });
      requested.addEventListener("drop", function (event) {
        var target = orgDropTarget(event);
        if (!target) return;
        event.preventDefault();
        target.classList.remove("is-over");
        var drop = target.dataset.orgDrop;
        var dragged = orgDragIds;
        orgDragIds = [];
        // The dragged card is redrawn, so its dragend never reaches here.
        target.closest(".wc-org-editor").classList.remove("is-dragging");
        setOrgParents(dragged, drop === "unplaced" ? "" : drop);
      });
    }
    // Benefits split the same way the workforce cost formula builds them.
    // Whatever the roster total carries beyond those pieces (overtime
    // spread, reconciliation to the budget) shows as "Other".
    function positionBenefitParts(codes, salary, allocation) {
      var f = personnelFormula();
      if (!f) return null;
      var alloc = allocation === "" || allocation == null || isNaN(Number(allocation)) ? 1 : Number(allocation);
      var health = codes.healthPlan ? (f.healthPlanAnnualCost || {})[codes.healthPlan + "|" + (codes.coverage || "EE")] || 0 : 0;
      // Each line's third item explains its math (shown on hover or click).
      var share = alloc === 1 ? "" : " × " + positionPercent(alloc) + " paid by this office";
      var ofSalary = function (what, rate) { return what + " " + requestMoney(Math.round(salary)) + " salary × " + positionPercent(rate || 0) + " = " + requestMoney(Math.round(salary * (rate || 0))) + "."; };
      var life = (f.basicLifeAnnualCost || 0) + (f.healthiestYouAnnualCost || 0);
      return {
        rate: (f.ficaRate || 0) + (f.medicareRate || 0) + (f.defaultLtdRate || 0) + ((f.pensionPlanRate || {})[codes.pensionPlan] || 0) + ((f.riskCodeRate || {})[codes.riskCode] || 0),
        fixed: (health + (codes.healthPlan ? (f.basicLifeAnnualCost || 0) + (f.healthiestYouAnnualCost || 0) : 0)) * alloc,
        lines: [
          ["FICA (" + positionPercent(f.ficaRate || 0) + ")", salary * (f.ficaRate || 0), ofSalary("The county's share of Social Security tax.", f.ficaRate)],
          ["Medicare (" + positionPercent(f.medicareRate || 0) + ")", salary * (f.medicareRate || 0), ofSalary("The county's share of Medicare tax.", f.medicareRate)],
          ["Long-term disability (" + positionPercent(f.defaultLtdRate || 0) + ")", salary * (f.defaultLtdRate || 0), ofSalary("Insurance that replaces part of an employee's pay during a long disability.", f.defaultLtdRate)],
          ["FRS Retirement" + (codes.pensionPlan ? " (" + positionPercent((f.pensionPlanRate || {})[codes.pensionPlan] || 0) + ")" : ""), salary * ((f.pensionPlanRate || {})[codes.pensionPlan] || 0), ofSalary("The county's contribution to the Florida Retirement System, at the rate selected above.", (f.pensionPlanRate || {})[codes.pensionPlan])],
          ["Workers\' comp" + (codes.riskCode ? " (" + positionPercent((f.riskCodeRate || {})[codes.riskCode] || 0) + ")" : ""), salary * ((f.riskCodeRate || {})[codes.riskCode] || 0), ofSalary("Insurance for on-the-job injuries, at the rate for the code selected above.", (f.riskCodeRate || {})[codes.riskCode])],
          ["Health insurance", health * alloc, "The county's yearly cost for the health plan and coverage selected above. It does not change with salary. " + requestMoney(Math.round(health)) + " a year" + (share ? share + " = " + requestMoney(Math.round(health * alloc)) : "") + "."],
          ["Life & HealthiestYou", codes.healthPlan ? life * alloc : 0, "Yearly cost for each employee with a health plan. " + requestMoney(f.basicLifeAnnualCost || 0) + " basic life insurance + " + requestMoney(f.healthiestYouAnnualCost || 0) + " HealthiestYou = " + requestMoney(life) + (share ? "." + share.replace(" × ", " This office pays ").replace(" paid by this office", "") + ", or " + requestMoney(Math.round(life * alloc)) : "") + "."]
        ]
      };
    }
    function positionEditorCodes(editor) {
      var codes = {};
      ["healthPlan", "coverage", "pensionPlan", "riskCode"].forEach(function (name) { codes[name] = editor.querySelector('[data-pos-field="' + name + '"]').value; });
      return codes;
    }
    // New salaryRate / fixedBenefits for the row. Budgeted positions keep
    // their reconciled amounts and move only by the change in codes; a
    // position with no codes yet is priced from the codes outright.
    function positionRates(row, codes, salary) {
      var oldCodes = {};
      ["healthPlan", "coverage", "pensionPlan", "riskCode"].forEach(function (name) { oldCodes[name] = positionRowValue(row, name); });
      var allocation = positionRowValue(row, "allocation");
      var next = positionBenefitParts(codes, salary, allocation);
      if (!next) return { rate: Number(positionRowValue(row, "salaryRate")) || 0, fixed: Number(positionRowValue(row, "fixedBenefits")) || 0 };
      var hadCodes = ["healthPlan", "pensionPlan", "riskCode"].some(function (name) { return oldCodes[name]; });
      var hasCodes = ["healthPlan", "pensionPlan", "riskCode"].some(function (name) { return codes[name]; });
      var rate = Number(positionRowValue(row, "salaryRate")) || 0, fixed = Number(positionRowValue(row, "fixedBenefits")) || 0;
      if (!hadCodes && hasCodes) return { rate: next.rate, fixed: next.fixed };
      var prev = positionBenefitParts(oldCodes, salary, allocation);
      return { rate: rate + next.rate - prev.rate, fixed: fixed + next.fixed - prev.fixed };
    }
    // FY 2028: the salary entered is the base pay (the FY 2027 COLA is
    // already in it). No FY 2028 COLA is applied yet, so it shows $0.
    function positionColaLine(salary, row2) {
      if (!salary) return "";
      var cola = 0;
      return row2("Base pay", Math.round(salary), "is-part") + row2("COLA", cola, "is-part");
    }
    function renderPositionEditor() {
      var editor = requested.querySelector(".wc-position-editor");
      var row = positionEditorRow;
      if (!editor || !row) return;
      var editorStatus = editor.querySelector('[data-pos-field="status"]').value;
      var editorIncumbent = editor.querySelector('[data-pos-field="incumbent"]');
      if (editorStatus && editorStatus !== "Filled") editorIncumbent.value = editorStatus;
      else if (POSITION_STATUSES.indexOf(editorIncumbent.value) !== -1) editorIncumbent.value = "";
      editorIncumbent.readOnly = !!editorStatus && editorStatus !== "Filled";
      var editorFte = editor.querySelector('[data-pos-field="fte"]');
      if (Number(editorFte.value) > 1) editorFte.value = "1";
      if (Number(editorFte.value) < 0) editorFte.value = "0";
      if (/eliminate/i.test(editorStatus)) {
        if (Number(editorFte.value) !== 0) { editorFte.dataset.before = editorFte.value; editorFte.value = "0"; }
        editorFte.readOnly = true;
      } else {
        if (Number(editorFte.value) === 0 && (editorFte.dataset.before || positionRowValue(row, "fteBefore"))) editorFte.value = editorFte.dataset.before || positionRowValue(row, "fteBefore");
        editorFte.readOnly = false;
      }
      var salary = parseRequestMoney(editor.querySelector('[data-pos-field="salary"]').value);
      var codes = positionEditorCodes(editor);
      var rates = positionRates(row, codes, salary);
      var benefits = Math.max(0, Math.round(rates.fixed + rates.rate * salary));
      var eliminated = /eliminate/i.test(editor.querySelector('[data-pos-field="status"]').value);
      editor.querySelector("[data-pos-start]").hidden = editorStatus !== "New position";
      var startDate = editor.querySelector('[data-pos-field="startDate"]').value;
      var yearShare = positionYearShare(editorStatus, startDate);
      var parts = positionBenefitParts(codes, salary, positionRowValue(row, "allocation"));
      var listed = parts ? parts.lines.reduce(function (sum, line) { return sum + line[1]; }, 0) : 0;
      var lines = (parts ? parts.lines.filter(function (line) { return Math.round(line[1]); }) : []).map(function (line) { return [line[0], Math.round(line[1]), line[2]]; });
      var row2 = function (label, value, cls) { return '<div' + (cls ? ' class="' + cls + '"' : "") + '><dt>' + escapeHtml(label) + '</dt><dd>' + requestMoney(value) + '</dd></div>'; };
      // Budgeted positions start from their adopted FY 2027 benefits, which
      // were adjusted to the department's budget, so the lines can differ
      // from the total. The Benefits line says by how much.
      var gap = benefits - Math.round(listed);
      var tipLine = function (line, index, cls) {
          var id = "wc-cost-tip-" + index;
          return '<div class="' + cls + ' has-tip"><dt><button type="button" class="wc-cost-explain" aria-describedby="' + id + '">' + escapeHtml(line[0]) + '</button><span class="wc-cost-tip" role="tooltip" id="' + id + '">' + escapeHtml(line[2]) + '</span></dt><dd>' + requestMoney(line[1]) + '</dd></div>';
      };
      editor.querySelector("[data-pos-cost]").innerHTML = positionColaLine(salary, row2) + row2("Salary", Math.round(salary), "is-sub") + lines.map(function (line, index) { return tipLine(line, index, "is-part"); }).join("") +
        (lines.length && Math.abs(gap) > 4 ? tipLine(["Benefits", benefits, "The lines above add up to " + requestMoney(Math.round(listed)) + ". This total is " + requestMoney(Math.abs(gap)) + (gap < 0 ? " lower" : " higher") + " because it starts from the position's benefits in the adopted FY 2027 budget."], "total", "is-sub") : row2("Benefits", benefits, "is-sub")) + (yearShare < 1 ? row2("Full-year cost", Math.round(salary) + benefits, "is-sub") : "") +
        row2(eliminated ? "FY 2028 request (eliminated)" : yearShare < 1 ? "FY 2028 request (" + positionStartText(editorStatus, startDate).toLowerCase().replace(/ [a-z]/, function (text) { return text.toUpperCase(); }) + ")" : "FY 2028 request", eliminated ? 0 : Math.round((Math.round(salary) + benefits) * yearShare), "is-total");
      renderPositionHistory(editor, row, Math.round(salary));
    }
    function renderPositionHistory(editor, row, requestSalary) {
      var history = {};
      try { history = JSON.parse(positionRowValue(row, "salaryHistory") || "{}"); } catch (error) {}
      // FY 2024 through the FY 2028 request (the salary entered above).
      var years = [2024, 2025, 2026, 2027, 2028];
      history = Object.assign({}, history);
      if (requestSalary != null) history[2028] = requestSalary;
      editor.querySelector("[data-pos-history]").innerHTML = '<table class="wc-position-history"><thead><tr><th>Fiscal year</th><th class="wc-num">Salary</th><th class="wc-num">Change</th></tr></thead><tbody>' +
        years.map(function (year, index) {
          var value = history[year];
          var prior = index ? history[years[index - 1]] : null;
          var change = value != null && prior != null && prior ? (value - prior) / prior : null;
          return '<tr><th scope="row">FY ' + year + '</th><td class="wc-num">' + (value != null ? requestMoney(value) : "—") + '</td><td class="wc-num">' + (change != null ? (change >= 0 ? "+" : "") + (Math.round(change * 1000) / 10).toFixed(1) + "%" : "") + '</td></tr>';
        }).join("") + '</tbody></table>';
    }
    function openPositionEditor(row) {
      positionEditorRow = row;
      var editor = requested.querySelector(".wc-position-editor");
      var added = positionIsAdded(row);
      var title = positionRowValue(row, "positionTitle");
      editor.querySelector("[data-pos-title]").textContent = title || "New position";
      editor.querySelector("[data-pos-sub]").textContent = [positionRowValue(row, "incumbent"), positionRowValue(row, "positionNumber") ? "Position " + positionRowValue(row, "positionNumber") : ""].filter(Boolean).join(" · ");
      editor.querySelector("[data-pos-status]").textContent = "";
      editor.querySelectorAll("[data-pos-field]").forEach(function (input) {
        var value = positionRowValue(row, input.dataset.posField);
        if (input.tagName === "SELECT" && value && !Array.from(input.options).some(function (option) { return option.value === value; })) {
          input.insertAdjacentHTML("beforeend", '<option value="' + escapeHtml(value) + '">' + escapeHtml(value) + '</option>');
        }
        input.value = input.dataset.posMoney !== undefined ? formatRequestMoney(parseRequestMoney(value), true) : value;
      });
      // Budgeted positions keep their title and number; added ones are free text.
      editor.querySelector('[data-pos-field="positionTitle"]').readOnly = !added;
      editor.querySelector('[data-pos-field="positionNumber"]').readOnly = !added && !!positionRowValue(row, "positionNumber");
      editor.querySelector("[data-pos-remove]").hidden = !(added || requestIsOmb && positionRowValue(row, "status") !== "Other pay") || !!priorReceipt;
      delete editor.querySelector('[data-pos-field="fte"]').dataset.before;
      renderPositionEditor();
      if (priorReceipt) editor.querySelectorAll("input, textarea").forEach(function (input) { input.readOnly = true; });
      editor.showModal();
      var first = editor.querySelector(added && !title ? '[data-pos-field="positionTitle"]' : '[data-pos-field="incumbent"]');
      if (first) first.focus();
    }
    function savePositionEditor() {
      var editor = requested.querySelector(".wc-position-editor");
      var row = positionEditorRow;
      if (!row) return editor.close();
      var value = function (name) { return editor.querySelector('[data-pos-field="' + name + '"]').value.trim(); };
      if (!value("positionTitle")) { editor.querySelector("[data-pos-status]").textContent = "Enter the position title."; editor.querySelector('[data-pos-field="positionTitle"]').focus(); return; }
      if (value("status") === "New position" && !editor.querySelector('[data-pos-field="startDate"]').checkValidity()) {
        editor.querySelector("[data-pos-status]").textContent = "Enter a start date from October 1, 2027 to September 30, 2028.";
        editor.querySelector('[data-pos-field="startDate"]').focus();
        return;
      }
      var salary = parseRequestMoney(value("salary"));
      var rates = positionRates(row, positionEditorCodes(editor), salary);
      ["positionTitle", "incumbent", "status", "fte", "justification", "positionNumber", "healthPlan", "coverage", "pensionPlan", "riskCode"].forEach(function (name) { setPositionRowValue(row, name, value(name)); });
      if (value("startDate") || positionRowValue(row, "startDate")) setPositionRowValue(row, "startDate", value("status") === "New position" ? value("startDate") : "");
      // Eliminated in the editor: hand the table the FTE it had so it can
      // remember it before zeroing.
      var editorFteBefore = editor.querySelector('[data-pos-field="fte"]').dataset.before;
      if (/eliminate/i.test(value("status")) && editorFteBefore) setPositionRowValue(row, "fte", editorFteBefore);
      positionRowField(row, "salary").value = formatRequestMoney(salary, true);
      setPositionRowValue(row, "salaryRate", rates.rate.toFixed(6));
      setPositionRowValue(row, "fixedBenefits", rates.fixed.toFixed(4));
      syncRequestSheetRow(row);
      updateRequestTotal();
      saveRequestDraft(true);
      editor.close();
      positionEditorRow = null;
      // Column widths may have shifted, so wrapped notes resize to fit.
      autogrowAll(row.closest("dialog"));
    }
    function closePositionEditor() {
      var editor = requested.querySelector(".wc-position-editor");
      editor.close();
      // A new position closed before it got a title is dropped.
      if (positionEditorRow && positionIsAdded(positionEditorRow) && !positionRowValue(positionEditorRow, "positionTitle").trim()) {
        positionEditorRow.remove();
        updateRequestTotal();
        saveRequestDraft(true);
      }
      positionEditorRow = null;
    }
    function syncRequestSheetRow(body) {
      var key = body.closest("[data-request-group]").dataset.requestGroup;
      var field = function (name) { return body.querySelector('.wc-request-parent [data-field="' + name + '"]'); };
      var amount = field("amount");
      if (key === "personnel") {
        // Anything but Filled has no one in the seat: the incumbent column
        // shows the status instead (cleared again when set back to Filled).
        var incumbentField = field("incumbent"), statusField = field("status");
        if (incumbentField && statusField) {
          if (statusField.value && statusField.value !== "Filled") incumbentField.value = statusField.value;
          else if (POSITION_STATUSES.indexOf(incumbentField.value) !== -1) incumbentField.value = "";
        }
        // An eliminated position carries no FTE; its FTE comes back if the
        // status is changed again.
        var fteField = field("fte");
        // One position is at most 1 FTE.
        if (fteField && Number(fteField.value) > 1) fteField.value = "1";
        if (fteField && Number(fteField.value) < 0) fteField.value = "0";
        if (fteField && statusField) {
          var eliminatedNow = /eliminate/i.test(statusField.value);
          if (eliminatedNow && Number(fteField.value) !== 0) {
            setPositionRowValue(body, "fteBefore", fteField.value);
            fteField.value = "0";
          } else if (!eliminatedNow && Number(fteField.value) === 0 && positionRowValue(body, "fteBefore")) {
            fteField.value = positionRowValue(body, "fteBefore");
            setPositionRowValue(body, "fteBefore", "");
          }
          fteField.readOnly = eliminatedNow;
        }
        // Pay-based benefits follow the salary; health and life stay flat.
        // New positions use the department's average rate (set when added).
        var rate = field("salaryRate"), fixed = field("fixedBenefits");
        if (rate && fixed) {
          var benefits = Number(fixed.value) + Number(rate.value) * parseRequestMoney(field("salary").value);
          field("benefits").value = formatRequestMoney(Math.max(0, Math.round(benefits)), true);
        }
        var total = Math.round(parseRequestMoney(field("salary").value)) + parseRequestMoney(field("benefits").value);
        var startsOn = positionRowValue(body, "startDate"), rowStatus = field("status") ? field("status").value : "";
        total = Math.round(total * positionYearShare(rowStatus, startsOn));
        var titleCell = field("positionTitle").closest("td"), startNote = titleCell.querySelector(".wc-position-start");
        if (startNote) startNote.remove();
        if (positionStartText(rowStatus, startsOn)) titleCell.insertAdjacentHTML("beforeend", '<small class="wc-position-start">' + positionStartText(rowStatus, startsOn) + "</small>");
        // An eliminated position requests nothing for FY 2028.
        if (field("status") && /eliminate/i.test(field("status").value)) total = 0;
        amount.value = total ? formatRequestMoney(total, true) : "";
      }
      if (key === "accounts") {
        var accountDiff = body.querySelector("[data-sheet-diff]");
        if (accountDiff) {
          setRequestDiff(accountDiff, parseRequestMoney(amount.value) - parseRequestMoney(field("currentBudget") ? field("currentBudget").value : 0));
          if (amount.value.trim() === "") { accountDiff.textContent = ""; accountDiff.classList.remove("is-up", "is-down"); }
        }
      }
      if (key === "capital") {
        var capitalTotal = (Number(field("quantity").value) || 0) * parseRequestMoney(field("unitCost").value);
        amount.value = capitalTotal ? formatRequestMoney(capitalTotal) : "";
      }
      if (key === "operations") {
        var items = Array.from(body.querySelectorAll('.wc-request-subline [data-sub-field="amount"]'));
        var itemTotal = items.reduce(function (sum, input) { return sum + parseRequestMoney(input.value); }, 0);
        amount.value = formatRequestMoney(itemTotal);
        var opsBase = field("currentBudget");
        amount.closest("td").classList.toggle("is-changed", items.length > 0 && !!opsBase && opsBase.value !== "" && Math.abs(itemTotal - parseRequestMoney(opsBase.value)) >= 0.005);
        var diffCell = body.querySelector("[data-sheet-diff]");
        if (diffCell) setRequestDiff(diffCell, itemTotal - parseRequestMoney(opsBase ? opsBase.value : 0));
        var statusCell = body.querySelector("[data-sheet-status]");
        if (statusCell) {
          statusCell.textContent = items.length ? items.length + (items.length === 1 ? " item" : " items") : "Required: add an item (0 if none)";
          statusCell.classList.toggle("is-empty", !items.length);
        }
      }
      var base = field("currentBudget");
      var justification = field("justification");
      if (base && amount && justification) {
        var status = field("status");
        // A blank amount (not entered yet) asks for no explanation until it is.
        var unchanged = body.classList.contains("is-allocated") || amount.value.trim() === "" || (base.value !== "" && Math.abs(parseRequestMoney(amount.value) - parseRequestMoney(base.value)) < 0.005);
        justification.required = !unchanged || (status && status.value === "New position");
        amount.closest("td").classList.toggle("is-changed", base.value !== "" && !unchanged);
        justification.placeholder = justification.required ? "Required: explain the change" : "Explain any change";
      }
    }
    // FY 2028 request minus FY 2027 budget, signed and colored.
    function setRequestDiff(cell, value) {
      var rounded = Math.round(value * 100) / 100;
      cell.textContent = Math.round(rounded) === 0 ? "0" : (rounded > 0 ? "+" : "−") + formatRequestMoney(Math.abs(rounded));
      cell.classList.toggle("is-up", rounded > 0);
      cell.classList.toggle("is-down", rounded < 0);
    }
    function updateRequestSheetSums() {
      requested.querySelectorAll(".wc-request-sheet [data-sheet-sum]").forEach(function (cell) {
        var table = cell.closest("table");
        if (cell.dataset.sheetSum === "diff") {
          // Accounts not entered yet (OMB Budget Entry) don't count as cuts.
          var entered = Array.from(table.querySelectorAll(".wc-request-parent")).filter(function (row) { var input = row.querySelector('[data-field="amount"]'); return !table.classList.contains("wc-request-sheet--accounts") || (input && input.value.trim() !== ""); });
          var column = function (name) { return entered.reduce(function (total, row) { var input = row.querySelector('[data-field="' + name + '"]'); return total + (input ? parseRequestMoney(input.value) : 0); }, 0); };
          setRequestDiff(cell, column("amount") - column("currentBudget"));
          if (cell.textContent !== "0") cell.textContent = cell.textContent.replace(/^([+−])/, "$1$");
          return;
        }
        var sum = Array.from(table.querySelectorAll('.wc-request-parent [data-field="' + cell.dataset.sheetSum + '"]')).reduce(function (total, input) { return total + parseRequestMoney(input.value); }, 0);
        cell.textContent = cell.dataset.sheetSum === "fte" || cell.dataset.sheetSum === "quantity"
          ? sum.toLocaleString("en-US", { maximumFractionDigits: 2 }) + (cell.dataset.sheetSum === "fte" ? " FTE" : "")
          : table.classList.contains("wc-request-sheet--personnel") ? "$" + formatRequestMoney(sum, true) : requestMoney(sum);
      });
    }
    function requestSheetItems(row) {
      return Array.from(row.querySelectorAll(".wc-request-subline")).map(function (sub) {
        var item = {};
        sub.querySelectorAll("[data-sub-field]").forEach(function (input) { item[input.dataset.subField] = input.hasAttribute("data-money") && input.value.trim() ? parseRequestMoney(input.value).toFixed(2) : input.value.trim(); });
        return item;
      });
    }
    // Department Overview: one-time narrative fields (not rows), pre-filled
    // from what the department page already publishes, plus attachments.
    var NARRATIVE_FIELDS = [
      ["function", "Statement of function", true, "Please describe what the department does."],
      ["goals", "Goals", true, "Please list the goals the department is working toward."],
      ["challenges", "Challenges, issues, and opportunities", true, "Please describe what the department is facing."],
      ["accomplishments", "Accomplishments", false, "Please list recent accomplishments."],
      ["changeSummary", "Summary of budget changes", true, "Please explain the biggest changes from FY 2027 and the dollar amount of each. Say which costs are one-time and which are ongoing, and how each is paid for."],
      ["servicePriorities", "Service needs and priorities", true, "Please identify services required by law or agreement. Rank your main requests and use workload or results to explain who benefits and what will improve."],
      // Required only when the request changes staffing / buys equipment.
      ["staffingPlan", "Staffing and organization changes", "staffing", "Please explain new positions, eliminations, vacancies to fill or hold, and changes to reporting lines. Compare hiring with using existing staff, sharing staff, or contracting the work. Describe the effect of delaying a hire."],
      ["fleetPlan", "Vehicle and equipment choices", "fleet", "Please explain which purchases cannot wait and why. Use condition, mileage or hours, repair costs, and safety or service needs. Explain what can be shared, repaired, or delayed."],
      ["fundingOptions", "Options if funding is limited", true, "Please list what you would delay or reduce first to reach the reduction target, the savings from each, and the effect on residents. Say what happens if a grant or other funding ends."],
      ["otherInfo", "Other pertinent information", false, "Please add anything else reviewers should know."]
    ];
    // Files live in OMB's private Google Drive (Code.gs), reached only with
    // the access code; the request keeps just their names and ids.
    var requestAttachments = [];
    var ATTACHMENT_LIMIT = 10 * 1024 * 1024;
    var ATTACHMENT_TYPES = ["pdf", "doc", "docx", "xls", "xlsx", "csv", "ppt", "pptx", "txt", "jpg", "jpeg", "png", "msg", "eml"];
    // Facts behind the call-outs under the narrative questions, from plain
    // request data so the form and the PDF summary say the same thing.
    // personnel: position lines; capital: other equipment lines; fleet:
    // fleet entries; total: FY 2028 request; reductions: { target, identified }.
    function requestFacts(data) {
      var personnel = data.personnel || [];
      var staffing = { added: 0, addedCost: 0, eliminated: 0, eliminatedCost: 0, held: 0, fteBefore: 0, fteAfter: 0, before: 0, after: 0 };
      personnel.forEach(function (line) {
        var before = parseRequestMoney(line.currentBudget);
        var after = parseRequestMoney(line.amount);
        // FY 2027 FTE is stored only once a position's FTE is changed; blank means unchanged.
        var fteBefore = !line.base ? 0 : String(line.fteBefore == null ? "" : line.fteBefore).trim() !== "" ? Number(line.fteBefore) || 0 : Number(line.fte) || 0;
        var fteAfter = line.status === "Vacant - eliminate" ? 0 : Number(line.fte) || 0;
        staffing.before += before;
        staffing.after += line.status === "Vacant - eliminate" ? 0 : after;
        staffing.fteBefore += fteBefore;
        staffing.fteAfter += fteAfter;
        if (line.status === "New position" || (!line.base && line.status !== "Other pay")) { staffing.added += 1; staffing.addedCost += after; }
        else if (line.status === "Vacant - eliminate" && (before > 0 || fteBefore > 0)) { staffing.eliminated += 1; staffing.eliminatedCost += before; }
        else if (line.status === "Vacant - hold") staffing.held += 1;
      });
      staffing.fteBefore = Math.round(staffing.fteBefore * 100) / 100;
      staffing.fteAfter = Math.round(staffing.fteAfter * 100) / 100;
      staffing.changed = !!(staffing.added || staffing.eliminated || staffing.held || staffing.fteBefore !== staffing.fteAfter);
      var fleet = (data.fleet || []).filter(function (entry) { return entry.year === "2028" && !entry.removed; });
      var otherLines = (data.capital || []).filter(function (line) { return (Number(line.quantity) || 0) * parseRequestMoney(line.unitCost) > 0; });
      var equipment = {
        units: fleet.length,
        newUnits: fleet.filter(function (entry) { return entry.isNew; }).length,
        unitCost: fleet.reduce(function (sum, entry) { return sum + parseRequestMoney(entry.cost); }, 0),
        other: otherLines.length,
        otherCost: otherLines.reduce(function (sum, line) { return sum + (Number(line.quantity) || 0) * parseRequestMoney(line.unitCost); }, 0)
      };
      equipment.total = equipment.unitCost + equipment.otherCost;
      equipment.requested = equipment.units + equipment.other > 0;
      return { staffing: staffing, equipment: equipment, total: Number(data.total) || 0, base: data.base == null ? null : Number(data.base) || 0, oneTime: Number(data.oneTime) || 0, reductions: data.reductions || null };
    }
    // Call-outs come as one list of figures, or as rows (a list, or a
    // labeled { label, items } group); empty rows drop out.
    function narrativeCalloutRows(callouts) {
      if (!callouts.length) return [];
      var rows = typeof callouts[0] === "string" ? [callouts] : callouts;
      return rows.filter(Boolean).map(function (row) { return Array.isArray(row) ? { label: "", items: row } : row; }).filter(function (row) { return row.items.length; });
    }
    function narrativeRequired(field, facts) {
      if (field[2] === "staffing") return !!(facts && facts.staffing.changed);
      if (field[2] === "fleet") return !!(facts && facts.equipment.requested);
      return !!field[2];
    }
    function signedMoney(value) { return (value < 0 ? "−" : "+") + requestMoney(Math.abs(value)); }
    function plainCount(count, word) { return count + " " + word + (count === 1 ? "" : "s"); }
    // Each figure is its own call-out; the PDF lists them the same way.
    function narrativeCallouts(key, facts) {
      if (!facts) return [];
      if (key === "changeSummary") {
        var parts = [requestMoney(facts.total) + " total FY 2028 budget request"];
        if (facts.base) {
          var diff = Math.round(facts.total - facts.base);
          var pct = Math.round(Math.abs(diff) / facts.base * 1000) / 10;
          parts.push(!diff ? "Same as FY 2027 (" + requestMoney(facts.base) + ")"
            : signedMoney(diff) + " (" + (diff < 0 ? "−" : "+") + pct + "%) " + (diff < 0 ? "under" : "over") + " FY 2027 (" + requestMoney(facts.base) + ")");
        }
        if (facts.oneTime) parts.push(requestMoney(facts.oneTime) + " in one-time operating costs");
        return parts;
      }
      if (key === "staffingPlan") {
        var st = facts.staffing;
        var counts = [];
        if (st.added) counts.push(plainCount(st.added, "new position"));
        if (st.eliminated) counts.push(st.eliminated + " eliminated");
        if (st.held) counts.push(st.held + " vacant on hold");
        if (!counts.length) counts.push("No new, eliminated, or held positions");
        counts.push("FTE " + st.fteBefore.toLocaleString("en-US") + " → " + st.fteAfter.toLocaleString("en-US"));
        counts.push("Personnel " + requestMoney(st.before) + " → " + requestMoney(st.after) + (Math.round(st.after - st.before) ? " (" + signedMoney(Math.round(st.after - st.before)) + ")" : ""));
        return counts;
      }
      if (key === "fleetPlan") {
        var eq = facts.equipment;
        if (!eq.requested) return ["No machinery or equipment requested for FY 2028"];
        var list = [];
        if (eq.units) list.push(plainCount(eq.units, "unit") + " in FY 2028 (" + requestMoney(eq.unitCost) + "): " +
          [eq.units - eq.newUnits ? (eq.units - eq.newUnits) + " replacement" + (eq.units - eq.newUnits === 1 ? "" : "s") : "", eq.newUnits ? eq.newUnits + " new" : ""].filter(Boolean).join(", "));
        if (eq.other) list.push(plainCount(eq.other, "other item") + " (" + requestMoney(eq.otherCost) + ")");
        list.push(requestMoney(eq.total) + " total");
        return list;
      }
      if (key === "fundingOptions" && facts.reductions) {
        var r = facts.reductions;
        return ["Reduction target: " + requestMoney(r.target) + " (10% of the FY 2027 budget)", requestMoney(r.identified || 0) + " identified so far"];
      }
      return [];
    }
    // FY 2027 adopted budget for the request's three categories (personnel,
    // operating, machinery and equipment), the same basis as the PDF summary.
    function requestFy2027Base() {
      var rows = (typeof requestDepartmentRows !== "undefined" && requestDepartmentRows) || [];
      var total = 0;
      var found = false;
      rows.forEach(function (row) {
        var amount = Number(row.FY2027_Proposed) || 0;
        if (!amount) return;
        var type = String(row.Object_Type || "");
        var code = String(row.Object_Code || "").trim();
        if (/^personnel/i.test(type) || /^operating/i.test(type) || /^564/.test(code) || row.ME_Type) { total += amount; found = true; }
      });
      return found ? total : null;
    }
    // Operating items marked One-time, which don't continue into FY 2029.
    function oneTimeTotal(lines) {
      return Math.round(lines.reduce(function (sum, line) {
        return sum + (line.items || []).reduce(function (part, item) { return part + (item.costType === "One-time" ? parseRequestMoney(item.amount) : 0); }, 0);
      }, 0));
    }
    function liveRequestFacts() {
      var personnel = Array.from(requested.querySelectorAll('[data-request-group="personnel"] .wc-request-line')).map(function (row) {
        var line = {};
        ["status", "currentBudget", "base", "fteBefore", "fte", "amount"].forEach(function (field) { line[field] = positionRowValue(row, field); });
        return line;
      });
      var capital = Array.from(requested.querySelectorAll('[data-request-group="capital"] .wc-request-line')).map(function (row) {
        return { quantity: row.querySelector('[data-field="quantity"]')?.value, unitCost: row.querySelector('[data-field="unitCost"]')?.value };
      });
      var fleet = fleetNextYearUnits().map(function (unit) { return { year: "2028", isNew: !!unit.isNew, cost: String(fleetCost(unit)) }; });
      var grand = requested.querySelector("[data-request-grand-total]");
      return requestFacts({ personnel: personnel.concat(deletedPositions), capital: capital, fleet: fleet, total: parseRequestMoney(grand ? grand.textContent : 0), base: requestFy2027Base(),
        oneTime: oneTimeTotal(Array.from(requested.querySelectorAll('[data-request-group="operations"] .wc-request-line')).map(function (row) { return { items: requestSheetItems(row) }; })),
        reductions: { target: reductionTarget(), identified: reductionIdentified() } });
    }
    // Call-outs and which questions are required follow the request as it changes.
    function updateNarrativeCallouts() {
      var facts = liveRequestFacts();
      NARRATIVE_FIELDS.forEach(function (field) {
        var input = requested.querySelector('[data-narrative="' + field[0] + '"]');
        if (!input) return;
        var required = narrativeRequired(field, facts);
        input.required = required;
        var tag = input.closest(".wc-narrative-field").querySelector("[data-narrative-required]");
        if (tag) tag.hidden = !required;
        var note = requested.querySelector('[data-narrative-callout="' + field[0] + '"]');
        if (note) note.innerHTML = narrativeCalloutRows(narrativeCallouts(field[0], facts)).map(function (row) {
          return '<div class="wc-narrative-chiprow">' + row.items.map(function (text) { return '<span class="wc-narrative-chip">' + escapeHtml(text) + '</span>'; }).join("") + '</div>';
        }).join("");
      });
      return facts;
    }
    function requestNarrativeHtml() {
      return '<div class="wc-request-narrative">' + NARRATIVE_FIELDS.map(function (field) {
        var id = "wc-narrative-" + field[0];
        var hasCallout = /^(changeSummary|staffingPlan|fleetPlan|fundingOptions)$/.test(field[0]);
        var descriptionIds = [];
        if (hasCallout) descriptionIds.push(id + "-callout");
        var listable = ["goals", "challenges", "accomplishments"].indexOf(field[0]) !== -1;
        return '<div class="wc-request-field wc-narrative-field"><div class="wc-narrative-head"><label for="' + id + '">' + escapeHtml(field[1]) + ' <em data-narrative-required' + (field[2] === true ? "" : " hidden") + '>Required</em></label>' +
          (listable ? '<button type="button" class="wc-bullet-toggle" data-bullet-toggle aria-label="Bulleted list for ' + escapeHtml(field[1]) + '" title="Bulleted list">• List</button>' : "") + '</div>' +
          (hasCallout ? '<div class="wc-narrative-callout" id="' + id + '-callout" data-narrative-callout="' + field[0] + '" role="note"></div>' : "") +
          '<textarea id="' + id + '" data-narrative="' + field[0] + '"' + (listable ? " data-bullets" : "") +
          (descriptionIds.length ? ' aria-describedby="' + descriptionIds.join(" ") + '"' : "") +
          ' rows="' + (field[0] === "changeSummary" ? 4 : 3) + '" maxlength="2000" placeholder="' + escapeHtml(field[3]) + '"' + (field[2] === true ? " required" : "") + '></textarea></div>';
      }).join("") +
      '</div>';
    }
    function overviewSectionText(title) {
      var heading = Array.from(content.querySelectorAll("h2, h3")).find(function (el) { return el.textContent.trim().toLowerCase() === title; });
      if (!heading) return "";
      var parts = [];
      var node = heading.nextElementSibling;
      while (node && !/^H[23]$/.test(node.tagName)) {
        if (node.tagName === "P" && node.textContent.trim()) parts.push(node.textContent.trim().replace(/\s+/g, " "));
        node = node.nextElementSibling;
      }
      if (!parts.length && heading.parentElement) {
        heading.parentElement.querySelectorAll("p").forEach(function (paragraph) { if (paragraph.textContent.trim()) parts.push(paragraph.textContent.trim().replace(/\s+/g, " ")); });
      }
      return parts.join("\n\n");
    }
    function loadNarrativeDefaults() {
      requested.querySelectorAll("[data-narrative]").forEach(function (input) { input.value = ""; });
      // The Overview tab is assembled after this form, so read it once the
      // current layout pass has finished.
      setTimeout(function () {
        var defaults = { "function": overviewSectionText("statement of function"), goals: overviewSectionText("department goal"), challenges: overviewSectionText("department challenges") };
        requested.querySelectorAll("[data-narrative]").forEach(function (input) { if (!input.value) input.value = defaults[input.dataset.narrative] || ""; });
        updateRequestTotal();
      }, 0);
    }
    function narrativeValues() {
      var values = {};
      requested.querySelectorAll("[data-narrative]").forEach(function (input) { values[input.dataset.narrative] = input.value.trim(); });
      return values;
    }
    function renderAttachmentList() {
      var list = requested.querySelector("[data-request-file-list]");
      if (!list) return;
      list.innerHTML = requestAttachments.map(function (file, index) {
        return '<li><span><button type="button" class="wc-request-file-open" data-open-attachment="' + index + '" title="Download">' + escapeHtml(file.name) + '</button> <small>' + Math.max(1, Math.round(file.size / 1024)).toLocaleString("en-US") + ' KB</small></span>' +
          (priorReceipt || sharedSubmitted ? "" : '<button type="button" class="wc-request-file-remove" data-remove-attachment="' + index + '" aria-label="Remove ' + escapeHtml(file.name) + '">&times;</button>') + '</li>';
      }).join("");
      // Nothing to show on a submitted request that has no documents.
      if (sharedSubmitted) requested.querySelector("[data-request-documents]").hidden = !requestAttachments.length;
    }
    function attachmentStatus(text) { requested.querySelector("[data-request-file-status]").textContent = text; }
    async function attachmentRequest(action, more) {
      var response = await fetch(BUDGET_REQUEST_ENDPOINT, { method: "POST", signal: AbortSignal.timeout(120000), body: JSON.stringify(Object.assign({
        action: action, key: departmentSlug + (requestOffice ? "-" + requestOfficeSlug(requestOffice) : ""), code: departmentAccessCode }, more)) });
      if (!response.ok) throw new Error("The budget sheet could not be reached.");
      var result = await response.json();
      if (!result.success) throw new Error(result.error || "The document could not be saved.");
      return result;
    }
    async function addAttachments(files) {
      var problems = [], added = 0;
      for (var file of files) {
        if (ATTACHMENT_TYPES.indexOf(file.name.split(".").pop().toLowerCase()) < 0) { problems.push(file.name + " was not added. Please use a PDF, Word, Excel, PowerPoint, image, text, or email file."); continue; }
        if (!file.size || file.size > ATTACHMENT_LIMIT) { problems.push(file.name + " was not added. Please use a file under 10 MB."); continue; }
        attachmentStatus("Adding " + file.name + "…");
        try {
          var data = await new Promise(function (resolve, reject) {
            var reader = new FileReader();
            reader.onload = function () { resolve(String(reader.result).split(",")[1] || ""); };
            reader.onerror = function () { reject(new Error("The file could not be read.")); };
            reader.readAsDataURL(file);
          });
          requestAttachments = (await attachmentRequest("file-add", { name: file.name, type: file.type, data: data })).files;
          added++;
          renderAttachmentList();
        } catch (error) { problems.push(file.name + " was not added. " + error.message); }
      }
      attachmentStatus(problems.length ? problems.join(" ") : added === 1 ? "Document added." : added + " documents added.");
      saveRequestDraft();
    }
    async function openAttachment(file) {
      attachmentStatus("Opening " + file.name + "…");
      try {
        var bytes = Uint8Array.from(atob((await attachmentRequest("file-get", { id: file.id })).data), function (character) { return character.charCodeAt(0); });
        var link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
        link.download = file.name;
        link.click();
        window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 60000);
        attachmentStatus("");
      } catch (error) { attachmentStatus(error.message); }
    }
    async function removeAttachmentFile(file) {
      if (!window.confirm("Remove " + file.name + " from this request?")) return;
      attachmentStatus("Removing " + file.name + "…");
      try {
        requestAttachments = (await attachmentRequest("file-remove", { id: file.id })).files;
        renderAttachmentList();
        attachmentStatus("Document removed.");
        saveRequestDraft();
      } catch (error) { attachmentStatus(error.message); }
    }
    // Capital Improvement Plan projects for this department, from the
    // published CIP sheet copy (department names there are shorter).
    var CIP_DEPARTMENT_NAMES = { "engineering": "engineering department", "beach operations": "tourism beach operations", "administration": "county administration offices", "building and construction maintenance": "building construction and maintenance" };
    function parseCsv(text) {
      var rows = [], row = [], field = "", quoted = false;
      for (var i = 0; i < text.length; i++) {
        var ch = text[i];
        if (quoted) {
          if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
          else if (ch === '"') quoted = false;
          else field += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ",") { row.push(field); field = ""; }
        else if (ch === "\n" || ch === "\r") {
          if (ch === "\r" && text[i + 1] === "\n") i++;
          row.push(field); rows.push(row); row = []; field = "";
        } else field += ch;
      }
      if (field || row.length) { row.push(field); rows.push(row); }
      var header = rows.shift() || [];
      return rows.filter(function (cells) { return cells.length > 1; }).map(function (cells) {
        var record = {};
        header.forEach(function (name, index) { record[name.trim()] = (cells[index] || "").trim(); });
        return record;
      });
    }
    // Projects come from the live Capital Improvement Plan sheet; the site's
    // static copy is the fallback.
    function loadCipRecords() {
      var live = fetch(CIP_API_URL, { cache: "no-cache" }).then(function (response) {
        if (!response.ok) throw new Error("CIP sheet unavailable");
        return response.json();
      }).then(function (data) {
        if (!data || !Array.isArray(data.capitalProjects)) throw new Error("CIP sheet unavailable");
        return data.capitalProjects.filter(function (project) { return !project.isHistorical; }).map(function (project) {
          return Object.assign({}, project, {
            "Dept": project.dept, "Budget Project Name(s)": project.projectName, "Budget Project Code(s)": project.projectCode,
            "FY2027 Proposed": project.fy2027, "FY2028 Proposed": project.fy2028, "FY2029 Proposed": project.fy2029,
            "FY2030 Proposed": project.fy2030, "FY2031 Proposed": project.fy2031,
            "Total FY2027-FY2031": project.totalFy2027to2031 || [project.fy2027, project.fy2028, project.fy2029, project.fy2030, project.fy2031].reduce(function (sum, value) { return sum + (Number(value) || 0); }, 0)
          });
        });
      });
      return live.catch(function () {
        return fetch("../assets/static-data/cip-projects.csv", { cache: "no-cache" }).then(function (response) {
          return response.ok ? response.text() : "";
        }).then(function (text) { return text ? parseCsv(text) : []; });
      });
    }
    // pastOnly: a restored draft already holds the funded projects, so only
    // the Past projects list is loaded.
    function loadBaseCipLines(pastOnly) {
      var own = requestNormalizeName(requestOffice || departmentName);
      return loadCipRecords().then(function (records) {
        if (!records.length) return;
        var money = function (value) { var number = parseRequestMoney(value); return number ? number.toFixed(2) : ""; };
        var ownRecords = records.filter(function (record) {
          var dept = requestNormalizeName(record.Dept);
          var mapped = CIP_DEPARTMENT_NAMES[dept] || dept;
          // Engineering manages the Public Works capital program, so both
          // departments see the same projects.
          var shared = ["public works", "engineering department"];
          return dept && (mapped === own || dept === own || (shared.indexOf(own) !== -1 && shared.indexOf(mapped) !== -1));
        });
        // Projects with no FY 2027-2031 funding (completed or earlier CIPs)
        // are edited from the Past projects list instead of the table.
        cipPastRecords = ownRecords.filter(function (record) { return !(parseRequestMoney(record["Total FY2027-FY2031"]) > 0) && record["Budget Project Name(s)"]; })
          .sort(function (a, b) { return String(a["Budget Project Name(s)"]).localeCompare(String(b["Budget Project Name(s)"])); });
        applyCipPast();
        if (pastOnly || sharedRevision) return;
        ownRecords.filter(function (record) {
          return parseRequestMoney(record["Total FY2027-FY2031"]) > 0;
        }).forEach(function (record) {
          addRequestLine("cip", {
            base: "1", project: record["Budget Project Name(s)"], projectCode: record["Budget Project Code(s)"],
            fy2027: money(record["FY2027 Proposed"]), fy2028: money(record["FY2028 Proposed"]), fy2029: money(record["FY2029 Proposed"]),
            fy2030: money(record["FY2030 Proposed"]), fy2031: money(record["FY2031 Proposed"]), fy2032: "", notes: "",
            details: JSON.stringify(cipDetailsFromRecord(record)), originalDetails: JSON.stringify(cipDetailsFromRecord(record))
          }, true);
        });
        updateRequestTotal();
      }).catch(function () {});
    }
    function requestNormalizeName(value) { return String(value || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim(); }
    // Budget reduction exercise (s. 129.03(3)(d), F.S., ch. 2026-161):
    // the law compares next year's budget with the current year's, so the
    // target is 10% of the FY 2027 budget for what the request covers:
    // personnel, operating and equipment, or every account for the offices
    // OMB enters. It does not move as the request changes.
    function reductionTarget() {
      var base = ombEntryMode
        ? (requestDepartmentRows || []).reduce(function (sum, row) { return sum + (Number(row.FY2027_Proposed) || 0); }, 0)
        : requestFy2027Base() || 0;
      return Math.round(base * 0.1 * 100) / 100;
    }
    // Cuts made elsewhere in the request load into the reductions table on
    // their own: positions requested below their FY 2027 cost (eliminated or
    // reduced FTE) and itemized operating accounts requested below budget.
    // Only a real net decrease counts: personnel and operating are each
    // compared with FY 2027 as a whole, so cutting one account to fund
    // another (or giving raises while eliminating a position) is not a
    // reduction. An increase in one category offsets a decrease in the other.
    function requestCategoryNet() {
      var value = function (row, name) { var input = row.querySelector('.wc-request-parent [data-field="' + name + '"]'); return input ? input.value : ""; };
      var personnel = { change: 0, eliminated: [], reduced: 0 };
      requested.querySelectorAll('[data-request-group="personnel"] .wc-request-line').forEach(function (row) {
        var base = parseRequestMoney(value(row, "currentBudget"));
        var request = parseRequestMoney(value(row, "amount"));
        personnel.change += request - base;
        if (base && /eliminate/i.test(value(row, "status"))) personnel.eliminated.push(value(row, "positionTitle") || "Position");
        else if (base && request < base - 0.5) personnel.reduced++;
      });
      deletedPositions.forEach(function (line) {
        var base = parseRequestMoney(line.currentBudget);
        personnel.change -= base;
        if (base) personnel.eliminated.push(line.positionTitle || "Position");
      });
      // Accounts without items are still incomplete, so they aren't counted.
      var operations = { change: 0, down: 0, up: 0 };
      requested.querySelectorAll('[data-request-group="operations"] .wc-request-line').forEach(function (row) {
        if (!row.querySelector(".wc-request-subline")) return;
        var diff = parseRequestMoney(value(row, "amount")) - parseRequestMoney(value(row, "currentBudget"));
        operations.change += diff;
        if (diff < -0.005) operations.down++;
        if (diff > 0.005) operations.up++;
      });
      // OMB-entered offices: accounts entered below FY 2027, net of those
      // entered above it (blank accounts aren't counted yet).
      var accounts = { change: 0, down: 0, up: 0 };
      requested.querySelectorAll('[data-request-group="accounts"] .wc-request-line').forEach(function (row) {
        if (value(row, "amount").trim() === "") return;
        var diff = parseRequestMoney(value(row, "amount")) - parseRequestMoney(value(row, "currentBudget"));
        accounts.change += diff;
        if (diff < -0.005) accounts.down++;
        if (diff > 0.005) accounts.up++;
      });
      return { personnel: personnel, operations: operations, accounts: accounts, total: personnel.change + operations.change + accounts.change };
    }
    var NON_REDUCIBLE = {
      "defuniak-springs-cra": { auto: "fixed:cra", note: "The CRA payment is required by s. 163.387, F.S., and cannot be reduced.",
        target: "581000 Aid to Government Agencies",
        description: "Tax increment payment to the DeFuniak Springs CRA trust fund. Not reducible: required by s. 163.387, F.S.",
        impact: "None. The County must pay 95% of the tax increment at its millage rate to the CRA trust fund under s. 163.387, F.S., so the payment cannot be reduced." },
      "tourism-lifeguard-services-and-beach-safety": { auto: "fixed:lifeguard", note: "Lifeguard services are set by the County's Lifeguard Services Agreement with the South Walton Fire District and cannot be reduced.",
        target: "534000 Other Services",
        description: "South Walton Fire District lifeguard services. Not reducible: set by the Lifeguard Services Agreement.",
        impact: "None. This expense is a contractual obligation under the Lifeguard Services Agreement with the South Walton Fire District, which sets the annual payment (including a 4% yearly increase). It is paid with Tourist Development Tax, not property tax, so a cut would not lower County taxes." },
      "south-walton-fire-and-state-control": { auto: "fixed:swfd", note: "Both payments are set outside the County budget: the South Walton Fire District emergency medical services interlocal agreement and the State's forest fire control assessment. Neither can be reduced.",
        target: "534000 Other Services; 581000 Aid to Government Agencies",
        description: "South Walton Fire District EMS interlocal agreement and State forest fire control assessment. Not reducible: set by contract and by the State.",
        impact: "None. The South Walton Fire payment is a contractual obligation under the County's emergency medical services interlocal agreement with the South Walton Fire District. The State Fire payment is the Florida Forest Service fire control assessment, which the State charges the County for forest land in the county. The County cannot reduce either amount." },
      "statutory-and-other-agency-funding": { auto: "fixed:statutory", note: "These are payments the County is required to make under Florida law, so they cannot be reduced.",
        target: "Statutory agency payments (581000, 582000, 531000)",
        description: "Statutory agency funding. Not reducible: the County is required by Florida law to fund these payments.",
        impact: "None. These are statutory obligations: Florida law requires the County to fund them, and the amounts are set by statute or by the agencies, not by the County. The County cannot reduce them." },
      "municipal-service-benefit-unit-fund": { auto: "fixed:msbu", note: "The Daughette Canal MSBU is paid for by its own property owners' assessments, not County funds, and cannot be reduced.",
        target: "531000 Professional Services",
        description: "Daughette Canal MSBU services. Not reducible: paid for by the MSBU's own assessments, not County funds.",
        impact: "None. The MSBU is funded by special assessments on the benefiting property owners, which can only be spent on the canal's services. A cut would not lower County taxes or free up County money." }
    };
    function autoReductions() {
      var net = requestCategoryNet();
      var list = [];
      // Budgets the County can't reduce show the 10% amount with the reason.
      var fixed = NON_REDUCIBLE[pageSlug];
      if (fixed) {
        list.push(Object.assign({ amount: Math.round(reductionTarget()) }, fixed));
        return list;
      }
      if (net.total >= -0.005) return list;
      var plural2 = function (n, word) { return n + " " + word + (n === 1 ? "" : "s"); };
      if (ombEntryMode) {
        var a = net.accounts;
        list.push({ auto: "net:accounts", target: "Budget by Account",
          description: plural2(a.down, "account") + " reduced" + (a.up ? ", " + plural2(a.up, "account") + " increased" : "") + ". Net decrease from FY 2027.",
          amount: -net.total });
        return list;
      }
      var p = net.personnel, o = net.operations;
      var pCut = Math.max(0, -p.change), oCut = Math.max(0, -o.change);
      // A category that went up reduces the credit of the one that went down.
      if (p.change > 0) oCut = -net.total;
      if (o.change > 0) pCut = -net.total;
      if (pCut > 0.005) list.push({ auto: "net:personnel", target: "Personnel & Positions",
        description: (p.eliminated.length ? "Eliminated: " + p.eliminated.join(", ") + ". " : "") + (p.reduced ? plural2(p.reduced, "position") + " reduced. " : "") + "Net decrease from FY 2027" + (o.change > 0 ? ", less the operating increase" : "") + ".",
        amount: pCut });
      if (oCut > 0.005) list.push({ auto: "net:operations", target: "Operating & Contractual",
        description: plural2(o.down, "account") + " reduced" + (o.up ? ", " + plural2(o.up, "account") + " increased" : "") + ". Net decrease from FY 2027" + (p.change > 0 ? ", less the personnel increase" : "") + ".",
        amount: oCut });
      return list;
    }
    function syncAutoReductions() {
      var table = requested.querySelector('[data-request-group="reductions"] [data-request-lines]');
      if (!table) return;
      var wanted = autoReductions();
      var byKey = {};
      wanted.forEach(function (item) { byKey[item.auto] = item; });
      var seen = {};
      table.querySelectorAll(".wc-request-line").forEach(function (row) {
        var auto = row.querySelector('[data-field="auto"]');
        if (!auto) return;
        var item = byKey[auto.value];
        if (!item || seen[auto.value]) { row.remove(); return; }
        seen[auto.value] = true;
        row.querySelector('[data-field="target"]').value = item.target;
        row.querySelector('[data-field="description"]').value = item.description;
        row.querySelector('[data-field="amount"]').value = formatRequestMoney(item.amount);
      });
      wanted.forEach(function (item) {
        if (seen[item.auto]) return;
        addRequestSheetRow("reductions", { base: "1", auto: item.auto, target: item.target, description: item.description, amount: Math.round(item.amount * 100) / 100, impact: item.impact || "" }, true);
      });
    }
    function reductionIdentified() {
      return Array.from(requested.querySelectorAll('[data-request-group="reductions"] .wc-request-parent [data-field="amount"]')).reduce(function (sum, input) { return sum + parseRequestMoney(input.value); }, 0);
    }
    function updateReductionTarget() {
      syncAutoReductions();
      var target = reductionTarget();
      var identified = reductionIdentified();
      // Amounts are entered in whole dollars, so the target is met to the dollar.
      var met = identified >= target - 0.5;
      var banner = requested.querySelector("[data-reduction-target]");
      if (banner) {
        banner.classList.toggle("is-met", met);
        banner.innerHTML = '<strong>' + (met ? "10% target met" : "10% target not met") + '</strong><span>Identified ' + requestMoney(identified) + ' of the required ' + requestMoney(target) + ' (10% of the FY 2027 budget).' +
          (function (net) {
            if (NON_REDUCIBLE[pageSlug]) return ' ' + NON_REDUCIBLE[pageSlug].note;
            if (net.total > 0.5 && ombEntryMode) return ' The accounts entered are up ' + requestMoney(net.total) + ' from FY 2027 overall, so cuts to individual accounts don\'t count toward the 10% yet.';
            if (net.total > 0.5) return ' Personnel and operating are up ' + requestMoney(net.total) + ' from FY 2027 overall, so cuts to individual accounts or positions don\'t count toward the 10% yet.';
            return '';
          })(requestCategoryNet()) + '</span>' +
          '<small>Used for the county\'s budget reduction exercise under section 129.03(3)(d), Florida Statutes.</small>';
      }
      var group = requested.querySelector('[data-request-group="reductions"]');
      if (group) {
        group.querySelector("[data-group-total]").textContent = requestMoney(identified) + " of " + requestMoney(target);
        group.classList.toggle("is-incomplete", !met);
      }
    }
    // Everything still blocking submission, grouped by request category.
    function requestFieldLabel(input) {
      if (input.dataset.subField) return { description: "Item description", amount: "Item amount", vendorName: "Vendor", notes: "Item notes", measure: "Measure name", actual2026: "FY 2026 actual", target2028: "FY 2028 target" }[input.dataset.subField] || input.getAttribute("aria-label") || "Item";
      if (input.labels && input.labels[0] && input.labels[0].htmlFor) return input.labels[0].firstChild.textContent.trim();
      var label = input.closest("label");
      if (label && label.querySelector("span")) return label.querySelector("span").firstChild.textContent.trim();
      var cell = input.closest("td");
      var table = input.closest("table");
      if (cell && table) {
        var index = 0, node = cell.parentElement.firstElementChild;
        while (node && node !== cell) { index += node.colSpan || 1; node = node.nextElementSibling; }
        var header = table.querySelectorAll("thead th")[index];
        if (header) return header.textContent.trim();
      }
      return input.getAttribute("aria-label") || "Field";
    }
    // Sections with nothing required (revenue, CIP, a department with no
    // fleet units) count as ready once the department clicks Done in them.
    var reviewedGroups = {};
    function requestChecklist() {
      var items = [];
      if (!requestDepartmentCode) items.push({ text: "This department is missing a budget account mapping. Contact the Office of Management and Budget." });
      requestGroups.forEach(function (group) {
        var section = requested.querySelector('[data-request-group="' + group.key + '"]');
        if (!section) return;
        var invalid = Array.from(section.querySelectorAll("input, select, textarea")).filter(function (input) { return !input.disabled && !input.checkValidity(); });
        if (invalid.length) {
          var labels = [];
          invalid.forEach(function (input) { var name = requestFieldLabel(input); if (labels.indexOf(name) === -1) labels.push(name); });
          var rows = new Set(invalid.map(function (input) { return input.closest("tr, .wc-request-line, label"); })).size;
          var detail = group.key === "narrative"
            ? "Complete: " + labels.join(", ") + "."
            : invalid.length + (invalid.length === 1 ? " field" : " fields") + (rows > 1 ? " in " + rows + " rows" : "") + " need" + (invalid.length === 1 ? "s" : "") + " attention: " + labels.slice(0, 4).join(", ") + (labels.length > 4 ? ", and more" : "") + ".";
          items.push({ group: group.key, title: group.title, text: detail });
        }
        // Every operating account needs at least one item, even if the
        // request is $0 (add an item of 0 to request nothing).
        if (group.key === "operations") {
          var emptyAccounts = Array.from(section.querySelectorAll(".wc-request-line")).filter(function (line) { return !line.querySelector(".wc-request-subline"); });
          if (emptyAccounts.length) items.push({ group: group.key, title: group.title, text: emptyAccounts.length + (emptyAccounts.length === 1 ? " account has" : " accounts have") + " no items yet. Add at least one item to each account (enter 0 to request nothing)." });
        }
        // Fleet units each need a replacement year; with no units the
        // department still opens the section and confirms with Done.
        if (group.key === "capital") {
          var units = fleetActiveUnits();
          var unreviewed = units.filter(function (unit) { return !fleetReviewed(unit); }).length;
          if (unreviewed) items.push({ group: group.key, title: group.title, text: "Review " + unreviewed + " of " + units.length + (units.length === 1 ? " unit" : " units") + ": set a replacement year for each." });
          else if (!units.length && !reviewedGroups.capital) items.push({ group: group.key, title: group.title, text: "Open this section, review it, and click Done." });
        }
        if (group.key === "personnel" && orgChartOn) {
          var orgItems = orgChartOpenItems();
          if (orgItems.length) items.push({ group: group.key, title: group.title, text: "Organization chart: " + orgItems.join("; ") + " (open Organization chart in this section)." });
        }
        if ((group.key === "cip" || group.key === "revenue") && !reviewedGroups[group.key]) {
          items.push({ group: group.key, title: group.title, text: "Open this section, review " + (group.key === "cip" ? "your capital projects" : "each revenue estimate") + ", and click Done." });
        }
        if (group.key === "reductions" && reductionIdentified() < reductionTarget() - 0.5) {
          items.push({ group: group.key, title: group.title, text: reductionIdentified() > 0
            ? "Identify " + requestMoney(reductionTarget() - reductionIdentified()) + " more in reductions to reach " + requestMoney(reductionTarget()) + " (10% of the FY 2027 budget, s. 129.03(3)(d), F.S.)."
            : "Identify at least " + requestMoney(reductionTarget()) + " in reductions (10% of the FY 2027 budget, s. 129.03(3)(d), F.S.)." });
        }
      });
      return items;
    }
    // Progress toward submission: a category is ready once nothing in it
    // is blocking (the same checks Review & Submit runs).
    function updateRequestProgress() {
      var bar = requested.querySelector("[data-request-progress]");
      var items = requestChecklist();
      var blocked = {};
      items.forEach(function (item) { blocked[item.group || "_"] = true; });
      var keys = requestGroups.map(function (group) { return group.key; }).filter(function (key) { return requested.querySelector('[data-request-group="' + key + '"]'); });
      var ready = keys.filter(function (key) { return !blocked[key]; }).length;
      // Each category card shows whether it is ready to submit.
      var counts = {};
      items.forEach(function (item) { if (item.group) counts[item.group] = (counts[item.group] || 0) + 1; });
      keys.forEach(function (key) {
        var chip = requested.querySelector('[data-request-group="' + key + '"] [data-group-status]');
        if (!chip) return;
        var open = items.filter(function (item) { return item.group === key; });
        chip.classList.toggle("is-ready", !open.length);
        chip.textContent = open.length ? "Needs attention" : "Ready";
        // "Needs attention" opens the list of what is left in this section.
        chip.disabled = !open.length;
        chip.title = open.length ? "See what is left in this section" : "Nothing left to finish in this section.";
        chip.setAttribute("aria-label", open.length ? group_title(key) + ": needs attention, " + open.length + (open.length === 1 ? " item" : " items") + " left. Show them." : group_title(key) + ": ready");
      });
      // A submitted request has no progress bar, but its cards still update
      // (the fleet list can finish loading after the form is locked).
      if (!bar) return;
      var percent = keys.length ? Math.round(ready / keys.length * 100) : 0;
      if (blocked._ && percent === 100) percent = 99;
      var done = !items.length;
      bar.querySelector("[data-progress-text]").textContent = done ? "Ready to submit" : ready + " of " + keys.length + " sections ready";
      bar.querySelector("[data-progress-percent]").textContent = percent + "%";
      bar.querySelector("[data-progress-fill]").style.width = percent + "%";
      bar.classList.toggle("is-done", done);
      bar.title = done ? "Everything required is complete." : "See what's left before you can submit";
      bar.setAttribute("aria-label", "Submission progress: " + (done ? "ready to submit" : ready + " of " + keys.length + " sections ready, " + percent + " percent"));
    }
    function group_title(key) {
      var match = requestGroups.filter(function (group) { return group.key === key; })[0];
      return match ? match.title : "Section";
    }
    // With a section title, the list shows only that section's open items.
    function showRequestChecklist(items, sectionTitle) {
      var dialog = requested.querySelector(".wc-request-checklist");
      dialog.querySelector("#wc-request-checklist-title").textContent = sectionTitle ? sectionTitle + ": still to do" : "Finish these items first";
      dialog.querySelector("[data-checklist-count]").textContent = items.length + (items.length === 1 ? " item" : " items") + (sectionTitle ? " left in this section" : " left before you can submit");
      dialog.querySelector("[data-checklist-items]").innerHTML = items.map(function (item) {
        return '<li><div><strong>' + escapeHtml(item.title || "Request") + '</strong><span>' + escapeHtml(item.text) + '</span></div>' +
          (item.group ? '<button type="button" class="wc-request-secondary" data-checklist-go="' + escapeHtml(item.group) + '">Go to section</button>' : "") + '</li>';
      }).join("");
      if (!dialog.open) dialog.showModal();
    }
    // Capital project editor: the same fields staff edit in the Operations
    // portal's project page. Edits stay with the department's request (the
    // row's hidden "details" field) and are sent with it; the published
    // values ride along as "originalDetails" so reviewers see what changed.
    var CIP_PHASES = ["Identification", "Design", "Bidding", "Construction", "On Hold", "Complete", "Cancelled", "None"];
    var CIP_STATUSES = ["Programmed", "In Progress", "On Hold", "Complete", "Cancelled", "None"];
    var CIP_PRIORITIES = ["Critical – Safety & Compliance", "High – Strategic Growth", "Medium", "Low", "None"];
    var CIP_DISTRICTS = ["District 1", "District 2", "District 3", "District 4", "District 5", "Countywide", "Not specified"];
    var CIP_FUNDS = ["Capital Projects Fund", "Transportation Fund", "Tourist Development Fund", "Grant Funded", "Sheriff Fund"];
    var CIP_PHASE_STEP_STATUSES = ["Not started", "In progress", "Complete"];
    // [key, label, type, options, CIP sheet column]
    var CIP_DETAIL_FIELDS = [
      ["projectNarrative", "Project Narrative", "textarea", null, "Project Narrative"],
      ["operationalImpact", "Operational Impact", "textarea", null, "Operational Impact"],
      ["pertinentInformation", "Pertinent Information", "textarea", null, "Pertinent Information"],
      ["strategicGoals", "Strategic Goals", "textarea", null, "Strategic Goals"],
      ["projectManager", "Project Manager", "text", null, "Project Manager"],
      ["commissionerDistrict", "Commissioner District", "select", CIP_DISTRICTS, "Commissioner District"],
      ["locationName", "Location", "text", null, "Location Name"],
      ["startDate", "Start Date", "text", null, "Start Date"],
      ["estCompletionDate", "Estimated / Actual Completion Date", "text", null, "Estimated Completion Date"],
      ["inHouseEngineering", "In-House Engineering", "text", null, "In-House Engineering"],
      ["youtubeUrl", "YouTube Video URL", "text", null, "YouTube Video URL"],
      ["phase", "Current Project Phase", "select", CIP_PHASES, "Project Phase"],
      ["status", "Current Status", "select", CIP_STATUSES, "Status"],
      ["fund", "Fund", "select", CIP_FUNDS, "Budget Fund(s)"],
      ["priority", "Priority", "select", CIP_PRIORITIES, "Project Priority"],
      ["statusNotes", "Status Notes", "textarea", null, "Status Notes"]
    ];
    [1, 2, 3].forEach(function (n) {
      CIP_DETAIL_FIELDS.push(["phase" + n + "Name", "Phase " + n, "select", CIP_PHASES, "Phase " + n + " Name"]);
      CIP_DETAIL_FIELDS.push(["phase" + n + "Status", "Phase " + n + " status", "select", CIP_PHASE_STEP_STATUSES, "Phase " + n + " Status"]);
      CIP_DETAIL_FIELDS.push(["phase" + n + "StartDate", "Phase " + n + " start", "text", null, "Phase " + n + " Start Date"]);
      CIP_DETAIL_FIELDS.push(["phase" + n + "CompleteDate", "Phase " + n + " completed", "text", null, "Phase " + n + " Complete Date"]);
    });
    // Past projects carry their funding in the FY 2022-2026 columns, edited
    // in the editor's Funding by Year panel (past projects only; funded
    // projects are edited in the CIP table).
    var CIP_AMOUNT_KEYS = [];
    [[2022, "FY 2022 Proposed"], [2023, "FY2023 Proposed"], [2024, "FY2024 Proposed"], [2025, "FY2025 Proposed"], [2026, "FY2026 Proposed"]].forEach(function (year) {
      CIP_DETAIL_FIELDS.push(["fy" + year[0], "FY " + year[0], "money", null, year[1]]);
      CIP_AMOUNT_KEYS.push("fy" + year[0]);
    });
    function cipAmount(value) { var amount = Math.round(parseRequestMoney(value)); return amount ? String(amount) : ""; }
    function cipDetailsFromRecord(record) {
      var details = {};
      // Live records use the field keys; the static CSV uses sheet columns.
      CIP_DETAIL_FIELDS.forEach(function (field) {
        var value = String((field[0] in record ? record[field[0]] : record[field[4]]) || "").trim();
        details[field[0]] = field[2] === "money" ? cipAmount(value) : /Date$/.test(field[0]) ? cipMonthYear(value) : value;
      });
      return details;
    }
    // The live sheet returns dates as full date strings ("Sun Feb 01 2026
    // 00:00:00 GMT-0600" or ISO); the editor shows them as MM/YYYY.
    function cipMonthYear(value) {
      var months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
      var long = value.match(/^[A-Za-z]{3} ([A-Za-z]{3}) \d{1,2} (\d{4})/);
      if (long && months.indexOf(long[1].toLowerCase()) !== -1) return String(months.indexOf(long[1].toLowerCase()) + 1).padStart(2, "0") + "/" + long[2];
      var iso = value.match(/^(\d{4})-(\d{2})-\d{2}/);
      if (iso) return iso[2] + "/" + iso[1];
      return value;
    }
    function cipField(key) { return CIP_DETAIL_FIELDS.find(function (field) { return field[0] === key; }); }
    // Fields every project must have before its details can be saved.
    var CIP_REQUIRED = ["projectNarrative", "phase", "status", "fund", "projectManager", "locationName"];
    function cipControl(key, placeholder) {
      var field = cipField(key);
      var attrs = ' data-cip-field="' + key + '" aria-label="' + escapeHtml(field[1]) + '"' + (CIP_REQUIRED.indexOf(key) !== -1 ? " required" : "");
      if (field[2] === "textarea") return '<textarea' + attrs + ' rows="' + (key === "projectNarrative" ? 6 : 3) + '" maxlength="4000"></textarea>';
      if (field[2] === "money") return '<input' + moneyInputAttrs() + ' data-whole' + attrs + ' placeholder="0">';
      if (field[2] === "select") return '<select' + attrs + '><option value="">— None —</option>' + field[3].map(function (option) { return '<option>' + escapeHtml(option) + '</option>'; }).join("") + '</select>';
      return '<input type="text"' + attrs + ' maxlength="250"' + (placeholder ? ' placeholder="' + escapeHtml(placeholder) + '"' : "") + '>';
    }
    function cipLabeled(key, placeholder) {
      return '<label class="wc-request-field"><span>' + escapeHtml(cipField(key)[1]) + (CIP_REQUIRED.indexOf(key) !== -1 ? ' <em>Required</em>' : "") + '</span>' + cipControl(key, placeholder) + '</label>';
    }
    var cipPastRecords = [];
    var savedCipPast = [];
    function cipPastHtml() {
      return '<dialog class="wc-request-dialog wc-request-dialog--sheet wc-cip-past" aria-labelledby="wc-cip-past-title">' +
        '<div class="wc-request-dialog-head"><div><span class="wc-request-eyebrow">' + escapeHtml(requestOffice || heading.textContent.trim()) + ' · Capital Improvement Plan</span><h2 id="wc-cip-past-title">Past Capital Projects</h2>' +
          '<p class="wc-cip-past-intro">Projects from earlier Capital Improvement Plans with no FY 2027–2031 funding. Please click a project to update its status, phases, funding, and details.</p>' +
          '<div class="wc-cip-past-filters"><input type="search" class="wc-cip-past-search" data-cip-past-search placeholder="Search projects" aria-label="Search past projects">' +
          '<select data-cip-past-filter="status" aria-label="Filter by status"><option value="">All statuses</option></select>' +
          '<select data-cip-past-filter="phase" aria-label="Filter by phase"><option value="">All phases</option></select>' +
          '<label class="wc-cip-past-hide"><input type="checkbox" data-cip-past-filter="hideComplete"> Hide complete</label>' +
          '<span class="wc-cip-past-done"><span data-cip-past-count></span><button type="button" class="wc-request-primary" data-cip-past-close>Done</button></span></div></div>' +
          '<button type="button" class="wc-request-dialog-close" data-cip-past-close aria-label="Close">×</button></div>' +
        '<div class="wc-request-sheet-scroll"><table class="wc-request-sheet wc-cip-past-table"><thead><tr>' + [["project", "Project"], ["code", "Code"], ["status", "Status"], ["phase", "Phase"], ["cost", "Total cost"]].map(function (column) {
          return '<th' + (column[0] === "cost" ? ' class="is-num"' : '') + '><button type="button" class="wc-cip-past-sort" data-cip-past-sort="' + column[0] + '">' + column[1] + '</button></th>';
        }).join("") + '</tr></thead><tbody data-cip-past-list></tbody></table></div>' +
      '</dialog>';
    }
    var cipPastSort = { key: "project", dir: 1 };
    function cipPastValues(record) {
      var details = record.cipRow ? cipRowDetails(record.cipRow, "details") : cipDetailsFromRecord(record);
      // Older projects carry their funding in the FY 2022-2031 columns
      // rather than a total project cost.
      var edited = record.cipRow && CIP_AMOUNT_KEYS.some(function (key) { return key in details; });
      var cost = edited ? CIP_AMOUNT_KEYS.reduce(function (sum, key) { return sum + parseRequestMoney(details[key]); }, 0) : parseRequestMoney(record.totalProjectCost) || ["fy2022", "fy2023", "fy2024", "fy2025", "fy2026", "fy2027", "fy2028", "fy2029", "fy2030", "fy2031"].reduce(function (sum, key) {
        return sum + (parseRequestMoney(record[key]) || 0);
      }, 0);
      return { project: String(record["Budget Project Name(s)"] || ""), code: String(record["Budget Project Code(s)"] || ""), status: details.status || "", phase: details.phase || "", cost: cost };
    }
    function renderCipPast() {
      var list = requested.querySelector("[data-cip-past-list]");
      if (!list) return;
      var dialog = list.closest(".wc-cip-past");
      var search = dialog.querySelector("[data-cip-past-search]");
      var query = search.value.trim().toLowerCase();
      var statusFilter = dialog.querySelector('[data-cip-past-filter="status"]');
      var phaseFilter = dialog.querySelector('[data-cip-past-filter="phase"]');
      var hideComplete = dialog.querySelector('[data-cip-past-filter="hideComplete"]').checked;
      var rows = cipPastRecords.map(function (record, index) { return { index: index, record: record, values: cipPastValues(record) }; });
      // Filter choices come from the statuses and phases actually in use.
      [[statusFilter, "status", "All statuses"], [phaseFilter, "phase", "All phases"]].forEach(function (filter) {
        var current = filter[0].value;
        var options = Array.from(new Set(rows.map(function (row) { return row.values[filter[1]]; }).filter(Boolean))).sort();
        filter[0].innerHTML = '<option value="">' + filter[2] + '</option>' + options.map(function (option) { return '<option>' + escapeHtml(option) + '</option>'; }).join("");
        filter[0].value = options.indexOf(current) !== -1 ? current : "";
      });
      var shown = rows.filter(function (row) {
        var v = row.values;
        if (query && (v.project + " " + v.code).toLowerCase().indexOf(query) === -1) return false;
        if (statusFilter.value && v.status !== statusFilter.value) return false;
        if (phaseFilter.value && v.phase !== phaseFilter.value) return false;
        if (hideComplete && /^complete/i.test(v.status)) return false;
        return true;
      }).sort(function (a, b) {
        var x = a.values[cipPastSort.key], y = b.values[cipPastSort.key];
        var result = cipPastSort.key === "cost" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
        if (!result && cipPastSort.key !== "project") result = a.values.project.localeCompare(b.values.project);
        return result * cipPastSort.dir;
      });
      dialog.querySelectorAll("[data-cip-past-sort]").forEach(function (button) {
        var active = button.dataset.cipPastSort === cipPastSort.key;
        button.classList.toggle("is-sorted", active);
        button.dataset.dir = active ? (cipPastSort.dir > 0 ? "asc" : "desc") : "";
        button.closest("th").setAttribute("aria-sort", active ? (cipPastSort.dir > 0 ? "ascending" : "descending") : "none");
      });
      list.innerHTML = shown.map(function (row) {
        var record = row.record, index = row.index, details = row.values, cost = row.values.cost;
        return '<tr><td class="' + (record.cipRow && cipRowEdited(record.cipRow) ? 'is-cip-saved" title="Updated in this request' : "") + '"><button type="button" class="wc-cip-past-name" data-cip-past-open="' + index + '">' + escapeHtml(record["Budget Project Name(s)"]) + '</button></td>' +
          '<td>' + escapeHtml(record["Budget Project Code(s)"] || "") + '</td><td>' + escapeHtml(details.status || "") + '</td><td>' + escapeHtml(details.phase || "") + '</td>' +
          '<td class="is-num">' + (cost ? requestMoney(cost) : "") + '</td></tr>';
      }).join("") || '<tr><td colspan="5" class="wc-cip-past-empty">' + (cipPastRecords.length ? "No past projects match these filters." : "No past projects on the Capital Improvement Plan for this department.") + '</td></tr>';
      var count = requested.querySelector("[data-cip-past-count]");
      if (count) count.textContent = shown.length + " of " + cipPastRecords.length + " past projects";
      var button = requested.querySelector("[data-open-cip-past]");
      if (button) button.hidden = !cipPastRecords.length;
    }
    // Past projects are not part of the funding table, so the editor works on
    // a detached row that holds the same project/base/details fields.
    function cipPastRow(record) {
      if (record.cipRow) return record.cipRow;
      var row = document.createElement("tbody");
      row.className = "wc-request-line";
      row.innerHTML = '<tr class="wc-request-parent"><td><input type="text" data-field="project" readonly></td><td class="wc-request-sheet-actions">' +
        '<input type="hidden" data-field="base" value="1"><input type="hidden" data-field="details"><input type="hidden" data-field="originalDetails"></td></tr>';
      var details = JSON.stringify(cipDetailsFromRecord(record));
      row.querySelector('[data-field="project"]').value = record["Budget Project Name(s)"];
      row.querySelector('[data-field="details"]').value = details;
      row.querySelector('[data-field="originalDetails"]').value = details;
      record.cipRow = row;
      return row;
    }
    function cipEditorHtml() {
      var phaseRows = [1, 2, 3].map(function (n) {
        return '<div class="wc-cip-phase-row">' + cipControl("phase" + n + "Name") + cipControl("phase" + n + "Status") +
          cipControl("phase" + n + "StartDate", "MM/YYYY") + cipControl("phase" + n + "CompleteDate", "MM/YYYY") + '</div>';
      }).join("");
      return '<dialog class="wc-request-dialog wc-request-dialog--sheet wc-cip-editor" aria-labelledby="wc-cip-editor-title">' +
        '<div class="wc-request-dialog-head"><div><span class="wc-request-eyebrow">' + escapeHtml(requestOffice || heading.textContent.trim()) + ' · Capital Project</span><h2 id="wc-cip-editor-title" data-cip-title>Project</h2>' +
          '<label class="wc-request-field wc-cip-name" data-cip-name-wrap hidden><span>Project name <em>Required</em></span><input type="text" data-cip-name maxlength="200" placeholder="Name of the new project"></label>' +
          '<p class="wc-cip-editor-status" data-cip-status role="status"></p></div>' +
          '<div class="wc-cip-editor-actions"><button type="button" class="wc-request-primary" data-cip-save>Save project</button><button type="button" class="wc-request-dialog-close" data-cip-cancel aria-label="Close">×</button></div></div>' +
        '<div class="wc-cip-editor-grid">' +
          '<div class="wc-cip-editor-col">' +
            '<section class="wc-cip-panel"><h3>Project Overview</h3>' + cipLabeled("projectNarrative") + '</section>' +
            '<section class="wc-cip-panel"><h3>Additional Information</h3>' + cipLabeled("operationalImpact") + cipLabeled("pertinentInformation") + cipLabeled("strategicGoals") + '</section>' +
            '<section class="wc-cip-panel"><h3>Project Details</h3><div class="wc-cip-pair">' + cipLabeled("projectManager") + cipLabeled("commissionerDistrict") + '</div>' +
              cipLabeled("locationName") + '<div class="wc-cip-pair">' + cipLabeled("startDate", "MM/YYYY") + cipLabeled("estCompletionDate", "MM/YYYY") + '</div>' +
              '<div class="wc-cip-pair">' + cipLabeled("inHouseEngineering") + cipLabeled("youtubeUrl", "https://") + '</div></section>' +
          '</div>' +
          '<div class="wc-cip-editor-col">' +
            '<section class="wc-cip-panel"><h3>Status</h3><div class="wc-cip-pair">' + cipLabeled("phase") + cipLabeled("status") + '</div>' +
              '<div class="wc-cip-phase-label">Phase / Status / Start Date / Date Completed</div>' + phaseRows +
              '<div class="wc-cip-pair">' + cipLabeled("fund") + cipLabeled("priority") + '</div>' + cipLabeled("statusNotes") + '</section>' +
            '<section class="wc-cip-panel" data-cip-funding hidden><h3>Funding by Year</h3><div class="wc-cip-amounts">' + CIP_AMOUNT_KEYS.map(function (key) { return cipLabeled(key); }).join("") + '</div>' +
              '<p class="wc-cip-amount-total">Total <strong data-cip-amount-total></strong></p></section>' +
            // Current and new projects: the same FY 2027-2032 amounts as the
            // CIP table row (part of the request, not the CIP sheet).
            '<section class="wc-cip-panel" data-cip-request-funding hidden><h3>Funding by Year</h3><div class="wc-cip-amounts wc-cip-amounts--request">' + CIP_REQUEST_YEARS.map(function (year) {
              return '<label class="wc-request-field"><span>FY ' + year + '</span><input' + moneyInputAttrs() + ' data-whole data-cip-request-field="fy' + year + '" aria-label="FY ' + year + ' funding" placeholder="0"></label>';
            }).join("") + '</div>' +
              '<p class="wc-cip-amount-total">FY 2028–2032 total <strong data-cip-request-total></strong></p></section>' +
          '</div>' +
        '</div>' +
      '</dialog>';
    }
    var cipEditorRow = null;
    var CIP_REQUEST_YEARS = [2027, 2028, 2029, 2030, 2031, 2032];
    function cipRowInput(row, name) { return row.querySelector('.wc-request-parent [data-field="' + name + '"]'); }
    function updateCipRequestTotal() {
      var editor = requested.querySelector(".wc-cip-editor");
      if (!editor) return;
      var total = CIP_REQUEST_YEARS.slice(1).reduce(function (sum, year) { return sum + parseRequestMoney(editor.querySelector('[data-cip-request-field="fy' + year + '"]').value); }, 0);
      editor.querySelector("[data-cip-request-total]").textContent = requestMoney(total);
    }
    // Copies the editor's FY 2028-2032 amounts into the project's table row.
    function applyCipRequestFunding(row) {
      var editor = requested.querySelector(".wc-cip-editor");
      var changed = false;
      if (!row.isConnected) return false;
      editor.querySelectorAll("[data-cip-request-field]").forEach(function (input) {
        var target = cipRowInput(row, input.dataset.cipRequestField);
        if (!target || input.readOnly || target.readOnly || target.disabled) return;
        var value = formatRequestMoney(input.value, true);
        if (parseRequestMoney(value) === parseRequestMoney(target.value) && (value === "") === (target.value.trim() === "")) return;
        target.value = value;
        target.dispatchEvent(new Event("input", { bubbles: true }));
        target.dispatchEvent(new Event("change", { bubbles: true }));
        changed = true;
      });
      if (changed) { updateRequestTotal(); saveRequestDraft(true); }
      return changed;
    }
    function updateCipAmountTotal() {
      var editor = requested.querySelector(".wc-cip-editor");
      if (!editor) return;
      var total = CIP_AMOUNT_KEYS.reduce(function (sum, key) { return sum + parseRequestMoney(editor.querySelector('[data-cip-field="' + key + '"]').value); }, 0);
      editor.querySelector("[data-cip-amount-total]").textContent = requestMoney(total);
    }
    function cipRowDetails(row, name) {
      var input = row.querySelector('.wc-request-parent [data-field="' + name + '"]');
      try { return input && input.value ? JSON.parse(input.value) : {}; } catch (error) { return {}; }
    }
    function setCipRowDetails(row, details) {
      var cell = row.querySelector(".wc-request-parent .wc-request-sheet-actions");
      var input = cell.querySelector('[data-field="details"]');
      if (!input) { input = document.createElement("input"); input.type = "hidden"; input.dataset.field = "details"; cell.appendChild(input); }
      input.value = JSON.stringify(details);
      markCipRowEdited(row);
    }
    // Details that differ from the CIP sheet: [label, before, after]. A new
    // project (no "base") lists everything entered.
    function cipDetailChanges(details, original) {
      return CIP_DETAIL_FIELDS.filter(function (field) {
        return String(details[field[0]] || "") !== String(original[field[0]] || "");
      }).map(function (field) {
        var show = function (value) { return value && field[2] === "money" ? requestMoney(parseRequestMoney(value)) : String(value || ""); };
        return [field[1], show(original[field[0]]), show(details[field[0]])];
      });
    }
    function cipRowEdited(row) {
      return cipDetailChanges(cipRowDetails(row, "details"), cipRowDetails(row, "originalDetails")).length > 0;
    }
    function markCipRowEdited(row) {
      var cell = row.querySelector('.wc-request-parent [data-field="project"]');
      if (!cell) return;
      var edited = cipRowEdited(row);
      cell.closest("td").classList.toggle("is-cip-saved", edited);
      cell.title = edited ? "Project details updated in this request. Click to edit again." : "Open project details";
    }
    // Past projects are not rows in the CIP table, so their edits are saved
    // in the draft as "cipPast" and put back once the project list loads.
    function cipPastKey(name, code) { return String(name || "").trim() + "|" + String(code || "").trim(); }
    function applyCipPast() {
      cipPastRecords.forEach(function (record) {
        delete record.cipRow;
        var key = cipPastKey(record["Budget Project Name(s)"], record["Budget Project Code(s)"]);
        var saved = savedCipPast.find(function (item) { return cipPastKey(item.project, item.projectCode) === key; });
        if (!saved) return;
        var row = cipPastRow(record);
        cipRowInput(row, "details").value = JSON.stringify(saved.details || {});
        cipRowInput(row, "originalDetails").value = JSON.stringify(saved.originalDetails || {});
      });
      renderCipPast();
    }
    function setCipPast(list) { savedCipPast = list || []; applyCipPast(); }
    function cipPastDraft() {
      var known = {};
      var edited = [];
      cipPastRecords.forEach(function (record) {
        var name = record["Budget Project Name(s)"], code = record["Budget Project Code(s)"] || "";
        known[cipPastKey(name, code)] = true;
        if (record.cipRow && cipRowEdited(record.cipRow)) {
          edited.push({ project: name, projectCode: code, details: cipRowDetails(record.cipRow, "details"), originalDetails: cipRowDetails(record.cipRow, "originalDetails") });
        }
      });
      // Keep saved edits whose project hasn't loaded (sheet slow or offline).
      return edited.concat(savedCipPast.filter(function (item) { return !known[cipPastKey(item.project, item.projectCode)]; }));
    }
    function openCipEditor(row) {
      cipEditorRow = row;
      var editor = requested.querySelector(".wc-cip-editor");
      var details = cipRowDetails(row, "details");
      var isNewProject = !row.querySelector('.wc-request-parent [data-field="base"]');
      var name = row.querySelector('.wc-request-parent [data-field="project"]').value;
      editor.querySelector("[data-cip-title]").textContent = isNewProject ? "New capital project" : name;
      editor.querySelector("[data-cip-name-wrap]").hidden = !isNewProject;
      editor.querySelector("[data-cip-name]").value = name;
      editor.querySelector("[data-cip-status]").textContent = "";
      editor.classList.remove("is-checked");
      // Past projects are detached rows (not in the CIP table).
      editor.querySelector("[data-cip-funding]").hidden = row.isConnected;
      editor.querySelector("[data-cip-request-funding]").hidden = !row.isConnected;
      editor.querySelectorAll("[data-cip-request-field]").forEach(function (input) {
        var source = cipRowInput(row, input.dataset.cipRequestField);
        input.value = source ? formatRequestMoney(source.value, true) : "";
        input.readOnly = !source || source.readOnly || source.disabled;
      });
      updateCipRequestTotal();
      editor.querySelectorAll("[data-cip-field]").forEach(function (input) {
        var value = details[input.dataset.cipField] || "";
        if (input.hasAttribute("data-money")) { input.value = formatRequestMoney(value, true); return; }
        if (input.tagName === "SELECT" && value && !Array.from(input.options).some(function (option) { return option.value === value; })) {
          input.insertAdjacentHTML("beforeend", '<option>' + escapeHtml(value) + '</option>');
        }
        input.value = value;
      });
      updateCipAmountTotal();
      editor.showModal();
      var first = isNewProject ? editor.querySelector("[data-cip-name]") : editor.querySelector("[data-cip-field]");
      if (first) first.focus();
    }
    function saveCipEditor() {
      var editor = requested.querySelector(".wc-cip-editor");
      var status = editor.querySelector("[data-cip-status]");
      var row = cipEditorRow;
      if (!row) return editor.close();
      applyCipRequestFunding(row);
      var before = cipRowDetails(row, "details");
      var after = Object.assign({}, before);
      editor.querySelectorAll("[data-cip-field]").forEach(function (input) {
        if (input.closest("[hidden]")) return;
        after[input.dataset.cipField] = input.hasAttribute("data-money") ? cipAmount(input.value) : input.value.trim();
      });
      var changes = {};
      Object.keys(after).forEach(function (key) { if (String(after[key] || "") !== String(before[key] || "")) changes[key] = after[key]; });
      var nameInput = row.querySelector('.wc-request-parent [data-field="project"]');
      var isNew = !row.querySelector('.wc-request-parent [data-field="base"]');
      if (isNew) nameInput.value = editor.querySelector("[data-cip-name]").value.trim();
      var projectName = nameInput.value.trim();
      if (!projectName) { status.textContent = "Enter the project name before saving."; editor.querySelector("[data-cip-name]").focus(); return; }
      var missing = CIP_REQUIRED.filter(function (key) { return !after[key]; });
      if (missing.length) {
        status.textContent = "Complete the required fields before saving: " + missing.map(function (key) { return cipField(key)[1]; }).join(", ") + ".";
        editor.classList.add("is-checked");
        var firstMissing = editor.querySelector('[data-cip-field="' + missing[0] + '"]');
        firstMissing.focus();
        firstMissing.scrollIntoView({ block: "center" });
        return;
      }
      // Saved with the request only. "originalDetails" keeps the CIP sheet's
      // values, so OMB can see what changed; a new project has none.
      if (isNew || Object.keys(changes).length) {
        setCipRowDetails(row, after);
        if (!row.isConnected) renderCipPast();
      }
      editor.close();
      cipEditorRow = null;
      saveRequestDraft();
    }
    function requestField(field, groupKey) {
      var id = "request-" + groupKey + "-" + field[0];
      var required = field[4] ? " required" : "";
      var fieldGroup = groupKey.split("-")[0];
      var maxLengths = { requesterName: 50, requesterTitle: 50, requesterEmail: 50, positionTitle: 80, justification: 250, description: 120, accountCode: 50, accountName: 100, vendorName: 80, notes: 250, positionNumber: 20, annualCost: 13, amount: 13, unitCost: 13, currentBudget: 13, quantity: 4, numberOfPositions: 3 };
      var maxLength = maxLengths[field[0]] ? ' maxlength="' + maxLengths[field[0]] + '"' : "";
      var control;
      if (field[2] === "textarea") control = '<textarea data-field="' + field[0] + '" rows="3"' + maxLength + required + '></textarea>';
      else if (field[2] === "select") control = '<select data-field="' + field[0] + '"' + required + '><option value="">Select…</option>' + field[5].map(function (option) { return '<option>' + escapeHtml(option) + '</option>'; }).join("") + '</select>';
      else if (/^(amount|annualCost|unitCost|currentBudget)$/.test(field[0])) {
        control = '<input data-field="' + field[0] + '"' + moneyInputAttrs() + ' placeholder="' + escapeHtml(field[3] && field[3] !== "0.00" ? field[3] : "0") + '"' + required + '>';
      }
      else {
        var numeric = field[2] === "number";
        var integer = field[0] === "quantity" || field[0] === "numberOfPositions";
        var minimum = field[0] === "currentBudget" || (field[0] === "amount" && /^(personnel|operations|contractual)$/.test(fieldGroup)) ? "0" : integer ? "1" : "0.01";
        control = '<input data-field="' + field[0] + '" type="' + field[2] + '"' + maxLength + (numeric ? ' min="' + minimum + '" step="' + (integer ? "1" : "0.01") + '" inputmode="decimal"' : "") + (field[3] ? ' placeholder="' + escapeHtml(field[3]) + '"' : "") + required + '>';
      }
      return '<label class="wc-request-field" for="' + id + '"><span>' + escapeHtml(field[1]) + (field[4] ? ' <em>Required</em>' : "") + '</span>' + control.replace('data-field=', 'id="' + id + '" data-field=') + '</label>';
    }
    var requestOffices = [];
    var requestOffice = "";
    function requestOfficeSlug(name) { return String(name || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    var requestDepartmentCodes = [];
    var requestDepartmentCode = "";
    if (budgetApi && typeof budgetApi.getDepartmentExpenses === "function") {
      var requestDepartmentRows = budgetApi.getDepartmentExpenses(departmentName) || [];
      // Tourism Administration and Beach Operations have office-specific
      // budget rows. Resolve the office from this page's URL context so the
      // form never offers a second office selector.
      if (/^(tourism-administration|tourism-beach-operations)$/.test(pageSlug)) {
        var officeTotals = {};
        requestDepartmentRows.forEach(function (row) {
          var office = String(row.Dept_Name || "").trim();
          if (office) officeTotals[office] = (officeTotals[office] || 0) + Math.abs(Number(row.FY2027_Proposed) || 0);
        });
        requestOffices = Object.keys(officeTotals).sort(function (a, b) {
          var pageOffice = function (name) { return requestNormalizeName("tourism " + name) === requestNormalizeName(departmentName) || requestNormalizeName(name) === requestNormalizeName(departmentName); };
          return (pageOffice(b) - pageOffice(a)) || officeTotals[b] - officeTotals[a];
        });
        var routeOfficeSlug = new URLSearchParams(location.search).get("requestOffice") || requestedOffice || "";
        var routeOfficeTitle = TOURISM_OFFICE_LABELS[routeOfficeSlug] ||
          (pageSlug === "tourism-beach-operations" && routeOfficeSlug === "beach-tram" ? "Beach Tram" : "");
        function matchesRequestOffice(office, candidate) {
          var officeName = requestNormalizeName(office).replace(/^tourism /, "");
          var candidateName = requestNormalizeName(candidate).replace(/^tourism /, "");
          return !!candidateName && (officeName === candidateName || officeName.indexOf(candidateName + " ") === 0);
        }
        requestOffice = requestOffices.find(function (office) { return routeOfficeSlug && requestOfficeSlug(office) === routeOfficeSlug; }) ||
          requestOffices.find(function (office) { return matchesRequestOffice(office, routeOfficeTitle); }) ||
          requestOffices.find(function (office) { return matchesRequestOffice(office, departmentName); }) ||
          requestOffices[0] || "";
        if (requestOffice) requestDepartmentRows = requestDepartmentRows.filter(function (row) { return String(row.Dept_Name || "").trim() === requestOffice; });
      }
      var requestDepartmentTotals = {};
      requestDepartmentRows.forEach(function (row) {
        var code = String(row.Dept_Code || "").trim();
        if (!code) return;
        requestDepartmentTotals[code] = (requestDepartmentTotals[code] || 0) + (Number(row.FY2027_Proposed) || 0);
      });
      requestDepartmentCodes = Object.keys(requestDepartmentTotals).sort(function (a, b) { return requestDepartmentTotals[b] - requestDepartmentTotals[a] || a.localeCompare(b); });
      requestDepartmentCode = requestDepartmentCodes[0] || "";
    }
    requested.innerHTML =
      '<form class="wc-request-workspace" novalidate>' +
        '<section class="wc-request-total"><button type="button" class="wc-request-progress" data-request-progress aria-label="Submission progress"><span class="wc-request-progress-label"><strong data-progress-text>0 of 0 sections ready</strong><span data-progress-percent>0%</span></span><span class="wc-request-progress-track" aria-hidden="true"><span class="wc-request-progress-fill" data-progress-fill></span></span></button><div class="wc-request-total-actions"><span class="wc-request-version" data-request-version>Not saved yet</span><button type="button" class="wc-request-primary" data-request-action="review">Review &amp; Submit</button><button type="button" class="wc-request-secondary" data-request-action="save">Save draft</button></div><div class="wc-request-grand"><span>FY 2028 Request Total</span><strong data-request-grand-total>$0</strong></div></section>' +
        '<h3 class="wc-request-categories-title">Request Categories</h3>' +
        '<div class="wc-request-categories">' +
        requestGroups.map(function (group, groupIndex) {
          return '<section class="wc-request-category" data-request-group="' + group.key + '"><div class="wc-request-category-main"><span class="wc-request-category-icon" aria-hidden="true">' + (groupIndex + 1) + '</span><div class="wc-request-category-copy"><h3>' + escapeHtml(group.title) + '</h3><p>' + escapeHtml(group.description) + '</p></div><button type="button" class="wc-request-category-status" data-group-status="' + group.key + '"></button></div><div class="wc-request-category-meta"><span><span data-group-count>0 items</span> &middot; <strong data-group-total>$0</strong></span><button type="button" class="wc-request-open-info" data-open-request-group="' + group.key + '" aria-haspopup="dialog" aria-label="Add or edit ' + escapeHtml(group.title) + '">Add &amp; edit</button></div><dialog class="wc-request-dialog' + (group.sheet ? ' wc-request-dialog--sheet' : '') + (group.form ? ' wc-request-dialog--form' : '') + '" aria-labelledby="wc-request-dialog-title-' + group.key + '"><div class="wc-request-dialog-head"><div><span class="wc-request-eyebrow">' + escapeHtml(requestOffice || heading.textContent.trim()) + (ombEntryMode ? ' · FY 2028 Budget Entry' : ' · FY 2028 Request') + '</span><h2 id="wc-request-dialog-title-' + group.key + '">' + escapeHtml(group.title) + '</h2></div>' + (group.key === "reductions" ? '<div class="wc-request-dialog-tools"><a class="wc-history-toggle wc-request-statute" href="' + REDUCTION_STATUTE_URL + '" target="_blank" rel="noopener">View state statute</a>' : "") + (group.key === "operations" ? '<div class="wc-request-dialog-tools"><button type="button" class="wc-history-toggle" data-history-toggle aria-pressed="false">Show FY 2020–2024 actuals</button>' : group.key === "personnel" && orgChartOn ? '<div class="wc-request-dialog-tools"><button type="button" class="wc-org-open" data-open-org-chart>Organization chart</button>' : '') + '<button type="button" class="wc-request-dialog-close" data-request-action="close-group" aria-label="Close">×</button>' + (group.key === "operations" || group.key === "reductions" || (group.key === "personnel" && orgChartOn) ? '</div>' : '') + '</div>' + (group.form ? requestNarrativeHtml() : group.key === "capital" ? fleetReviewShellHtml() : group.sheet ? requestSheetHtml(group.key) : '<div class="wc-request-lines" data-request-lines data-empty="No items yet. Use Add item to start this category."></div>') + '<div class="wc-request-dialog-foot">' + (group.form || group.key === "capital" ? '<span></span>' : ('<button type="button" class="wc-request-add" data-add-request-line="' + group.key + '">') + escapeHtml(group.sheet ? REQUEST_SHEETS[group.key].addLabel : "+ Add item") + '</button>' + (group.key === "cip" ? '<button type="button" class="wc-request-add wc-cip-past-open" data-open-cip-past hidden>Past projects</button>' : '')) + '<button type="button" class="wc-request-primary" data-request-action="close-group">Done</button></div></dialog></section>';
        }).join("") +
        '</div>' +
        '<section class="wc-request-documents" data-request-documents hidden><h3 class="wc-request-categories-title">Backup Documents</h3>' +
          '<p class="wc-request-documents-note">Please add quotes, contracts, or other documents that support your request. Files can be up to 10 MB each.</p>' +
          '<ul class="wc-request-file-list" data-request-file-list></ul>' +
          '<label class="wc-request-file">+ Add document<input type="file" data-request-files multiple accept="' + ATTACHMENT_TYPES.map(function (type) { return "." + type; }).join(",") + '"></label>' +
          '<p class="wc-request-documents-status" data-request-file-status role="status"></p></section>' +
        '<p class="wc-request-save-status" role="status" aria-live="polite"></p>' +
        cipPastHtml() + cipEditorHtml() + positionEditorHtml() + (orgChartOn ? orgChartHtml() : "") + assetEditorHtml() +
        '<dialog class="wc-request-review wc-request-checklist" aria-labelledby="wc-request-checklist-title"><div class="wc-request-dialog-head"><div><span class="wc-request-eyebrow">' + escapeHtml(requestOffice || heading.textContent.trim()) + ' · Review &amp; Submit</span><h2 id="wc-request-checklist-title">Finish these items first</h2><p data-checklist-count></p></div><button type="button" class="wc-request-dialog-close" data-request-action="close-checklist" aria-label="Close">×</button></div><ol class="wc-request-checklist-items" data-checklist-items></ol><div class="wc-request-actions"><button type="button" class="wc-request-primary" data-request-action="close-checklist">Keep editing</button></div></dialog>' +
        '<dialog class="wc-request-review" aria-labelledby="wc-request-review-title"><h2 id="wc-request-review-title">Review budget request</h2><p>Review your totals before sending your request to the Office of Management and Budget.</p><div data-request-review-summary></div>' +
          '<div class="wc-request-signer"><label class="wc-request-field"><span>Prepared by <em>Required</em></span><input type="text" data-signer="name" maxlength="120" autocomplete="name" placeholder="First and last name"></label>' +
          '<label class="wc-request-field"><span>Email <em>Required</em></span><input type="email" data-signer="email" maxlength="160" autocomplete="email" placeholder="Work email"></label></div>' +
          '<p class="wc-request-review-status" role="status"></p><div class="wc-request-actions"><button type="button" class="wc-request-secondary" data-request-action="back">Back to editing</button><button type="button" class="wc-request-primary" data-request-action="submit">Send Budget Request</button></div></dialog>' +
      '</form>';
    var requestForm = requested.querySelector(".wc-request-workspace");
    var requestAccess = document.createElement("form");
    requestAccess.className = "wc-request-section wc-request-access";
    requestAccess.innerHTML =
      '<div class="wc-request-access-head"><h3>' + (ombEntryMode ? "OMB Budget Entry" : "Requested Budget" + (requestOffice ? ": " + escapeHtml(requestOffice) : "")) + '</h3></div>' +
      '<p class="wc-request-access-instructions">' + (ombEntryMode ? "This office's FY 2028 budget is entered by the Office of Management and Budget. Enter the OMB access code to open it." : "Enter your department access code to view the budget request.") + '</p>' +
      '<label class="wc-request-field">' +
      '<input type="password" aria-label="Department access code" required autocomplete="off" autocapitalize="none" spellcheck="false"></label>' +
      '<div class="wc-request-actions"><button type="submit" class="wc-request-primary">Unlock</button></div>' +
      '<p class="wc-request-save-status" role="status"></p>';
    var requestContent = document.createElement("div");
    requestContent.hidden = true;
    requested.prepend(requestAccess, requestContent);
    requestContent.appendChild(requestForm);
    requestAccess.addEventListener("submit", function (event) {
      event.preventDefault();
      syncSharedRequest("unlock", requestAccess.querySelector("button"));
    });
    if (!REQUEST_ACCESS_CODE_REQUIRED) { revealRequest(); showRequestVersion(); }

    // Both dialogs share review styling; select the confirmation by its
    // unique heading so a valid request cannot reopen the stale checklist.
    var requestReviewDialog = requested.querySelector('dialog[aria-labelledby="wc-request-review-title"]');
    var requestStorageKey = "wc-budget-request-" + departmentSlug + (requestOffice ? "-" + requestOfficeSlug(requestOffice) : "") + "-fy2028-v5";
    var requestLineCounter = 0;
    requestForm.addEventListener("submit", function (event) { event.preventDefault(); });
    function addRequestLine(groupKey, values, silent) {
      if (groupKey === "capital") {
        var line = values || {};
        addFleetUnit({ description: line.description || "", notes: line.justification || "",
          cost: String(((Number(line.quantity) || 1) * parseRequestMoney(line.unitCost)) || "") });
        renderFleetReview();
        return;
      }
      if (REQUEST_SHEETS[groupKey]) return addRequestSheetRow(groupKey, values, silent);
      var group = requestGroups.find(function (item) { return item.key === groupKey; });
      var mount = requested.querySelector('[data-request-group="' + groupKey + '"] [data-request-lines]');
      if (!group || !mount) return;
      var row = document.createElement("div");
      row.className = "wc-request-line";
      var rowId = group.key + "-" + requestLineCounter++;
      row.innerHTML = '<div class="wc-request-line-head"><strong>Item</strong><button type="button" data-remove-request-line aria-label="Remove item">Remove</button></div><div class="wc-request-fields">' + group.fields.map(function (field) { return requestField(field, rowId); }).join("") + '</div>';
      if (values) row.querySelectorAll("[data-field]").forEach(function (input) { input.value = input.hasAttribute("data-money") ? formatRequestMoney(values[input.dataset.field]) : (values[input.dataset.field] || ""); });
      var baseInput = row.querySelector('[data-field="currentBudget"]');
      var amountInput = row.querySelector('[data-field="amount"]');
      var justificationInput = row.querySelector('[data-field="justification"]');
      if (baseInput && amountInput && justificationInput) {
        var justificationTag = justificationInput.closest(".wc-request-field").querySelector("em");
        var syncJustification = function () {
          var unchanged = baseInput.value !== "" && Math.abs(parseRequestMoney(amountInput.value) - parseRequestMoney(baseInput.value)) < 0.005;
          justificationInput.required = !unchanged;
          if (justificationTag) justificationTag.textContent = unchanged ? "Required if the amount changes" : "Required";
        };
        row.addEventListener("input", syncJustification);
        syncJustification();
      }
      mount.appendChild(row);
      var lineDialog = mount.closest("dialog");
      if (!silent && !lineDialog.open) lineDialog.showModal();
    }
    // Operating & Contractual: optional FY 2020–2024 actual columns, shown
    // beside FY 2025 by the header toggle. Display only (not saved or
    // submitted); each account's history comes from the budget data.
    var HISTORY_YEARS = [2020, 2021, 2022, 2023, 2024];
    var actualHistoryCache = null;
    function actualHistory() {
      if (actualHistoryCache) return actualHistoryCache;
      var map = {};
      (requestDepartmentRows || []).forEach(function (row) {
        if (!/^operating/i.test(String(row.Object_Type || ""))) return;
        var id = String(row.Object_Code || "").trim() + "|" + String(row.Project_Code || "").trim();
        var entry = map[id] || (map[id] = { rows: [] });
        entry.rows.push(row);
        HISTORY_YEARS.forEach(function (year) { entry[year] = (entry[year] || 0) + (Number(row["FY" + year + "_Actual"]) || 0); });
      });
      actualHistoryCache = map;
      return map;
    }
    function applyActualHistory() {
      var table = requested.querySelector(".wc-request-sheet--operations");
      if (!table) return;
      var on = table.classList.contains("is-history");
      if (!on) { table.querySelectorAll(".wc-history").forEach(function (cell) { cell.remove(); }); return; }
      var history = actualHistory();
      var cellsBefore = function (row, tag, build) {
        if (!row || row.querySelector(".wc-history")) return;
        var anchor = row.cells[3];
        HISTORY_YEARS.forEach(function (year) {
          var cell = document.createElement(tag);
          cell.className = "wc-num wc-history";
          build(cell, year);
          row.insertBefore(cell, anchor);
        });
      };
      cellsBefore(table.tHead.rows[0], "th", function (cell, year) { cell.scope = "col"; cell.textContent = "FY " + year + " actual"; });
      var totals = {};
      table.querySelectorAll(".wc-request-line").forEach(function (body) {
        var parent = body.querySelector(".wc-request-parent");
        var value = function (name) { var input = parent.querySelector('[data-field="' + name + '"]'); return input ? input.value.trim() : ""; };
        var entry = history[value("accountCode") + "|" + value("projectCode")];
        HISTORY_YEARS.forEach(function (year) { totals[year] = (totals[year] || 0) + (entry ? entry[year] : 0); });
        cellsBefore(parent, "td", function (cell, year) {
          cell.classList.add("is-readonly");
          var amount = entry ? Math.round(entry[year] * 100) / 100 : 0;
          var href = entry && amount && entry.rows.filter(function (row) { return Number(row["FY" + year + "_Actual"]); }).length === 1 && budgetApi && typeof budgetApi.getExpenseTransactionHref === "function"
            ? budgetApi.getExpenseTransactionHref(entry.rows.filter(function (row) { return Number(row["FY" + year + "_Actual"]); })[0], year) || "" : "";
          var text = entry ? formatRequestMoney(amount) : "—";
          if (href) { var link = document.createElement("a"); link.href = href; link.textContent = text; link.title = "View FY " + year + " transactions"; cell.appendChild(link); }
          else cell.textContent = text;
        });
        body.querySelectorAll(".wc-request-subline").forEach(function (sub) { cellsBefore(sub, "td", function () {}); });
      });
      var foot = table.tFoot && table.tFoot.rows[0];
      if (foot) {
        foot.querySelectorAll(".wc-history").forEach(function (cell) { cell.remove(); });
        cellsBefore(foot, "td", function (cell, year) { cell.textContent = requestMoney(totals[year] || 0); });
      }
    }
    function updateRequestTotal() {
      // Officer pages replace the form with their published submission.
      if (!requestForm.isConnected) return;
      syncAutoReductions();
      var grand = 0;
      var equipmentTotal = 0;
      requested.querySelectorAll("[data-request-group]").forEach(function (group) {
        var total = 0;
        group.querySelectorAll(".wc-request-line").forEach(function (row) {
          var amount = parseRequestMoney(row.querySelector('[data-field="amount"]')?.value || row.querySelector('[data-field="annualCost"]')?.value || 0);
          if (group.dataset.requestGroup === "capital") amount = (Number(row.querySelector('[data-field="quantity"]')?.value) || 0) * parseRequestMoney(row.querySelector('[data-field="unitCost"]')?.value);
          if (Number.isFinite(amount)) total += amount;
        });
        var groupKey = group.dataset.requestGroup;
        if (groupKey === "capital") {
          total += fleetNextYearCost();
          equipmentTotal = total;
        }
        if (groupKey === "cip") total = Array.from(group.querySelectorAll('.wc-request-parent [data-field="fy2028"]')).reduce(function (sum, input) { return sum + parseRequestMoney(input.value); }, 0);
        // Revenue, reductions, and CIP funding are reported, not added to
        // the department's expenditure request.
        if (!/^(revenue|reductions|cip|narrative)$/.test(groupKey)) grand += total;
        var count = group.querySelectorAll(".wc-request-line").length;
        var unit = (requestGroups.find(function (item) { return item.key === group.dataset.requestGroup; }) || {}).unit || "item";
        if (group.dataset.requestGroup === "personnel") {
          var fte = Array.from(group.querySelectorAll('.wc-request-parent [data-field="fte"]')).reduce(function (sum, input) { return sum + (Number(input.value) || 0); }, 0);
          group.querySelector("[data-group-count]").textContent = fte.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " FTE";
        } else group.querySelector("[data-group-count]").textContent = count + " " + unit + (count === 1 ? "" : "s");
        if (groupKey === "capital") {
          var inRequest = fleetNextYearUnits().length;
          var activeUnits = fleetActiveUnits();
          group.querySelector("[data-group-count]").textContent = inRequest + " in FY 2028 · " + activeUnits.filter(fleetReviewed).length + " of " + activeUnits.length + " units reviewed";
        }
        if (groupKey === "narrative") {
          var narrative = narrativeValues();
          var filled = NARRATIVE_FIELDS.filter(function (field) { return narrative[field[0]]; }).length;
          group.querySelector("[data-group-count]").textContent = filled + " of " + NARRATIVE_FIELDS.length + " sections";
          var missing = NARRATIVE_FIELDS.filter(function (field) {
            var input = requested.querySelector('[data-narrative="' + field[0] + '"]');
            return input && input.required && !narrative[field[0]];
          }).length;
          group.querySelector("[data-group-total]").textContent = missing ? missing + " required left" : "Complete";
          return;
        }
        if (groupKey === "cip") group.querySelector("[data-group-count]").textContent = count + " " + unit + (count === 1 ? "" : "s") + " · FY 2028";
        if (groupKey === "revenue") group.querySelector("[data-group-count]").textContent = count + " " + unit + (count === 1 ? "" : "s") + " · FY 2028 estimate";
        group.querySelector("[data-group-total]").textContent = group.dataset.requestGroup === "services"
          ? (function (measures) { return measures + (measures === 1 ? " measure" : " measures"); })(group.querySelectorAll(".wc-request-subline").length)
          : requestMoney(total);
      });
      requested.querySelector("[data-request-grand-total]").textContent = requestMoney(grand);
      allocateRequestRevenue(grand);
      updateReductionTarget();
      updateNarrativeCallouts();
      // Required questions can change with the request; refresh the narrative count.
      var narrativeGroup = requested.querySelector('[data-request-group="narrative"] [data-group-total]');
      if (narrativeGroup) {
        var narrativeNow = narrativeValues();
        var stillMissing = NARRATIVE_FIELDS.filter(function (field) {
          var input = requested.querySelector('[data-narrative="' + field[0] + '"]');
          return input && input.required && !narrativeNow[field[0]];
        }).length;
        narrativeGroup.textContent = stillMissing ? stillMissing + " required left" : "Complete";
      }
      updateRequestSheetSums();
      applyActualHistory();
      updateRequestProgress();
      if (ombReviewer) ensureOmbColumn();
    }
    // OMB review: an "OMB recommended" column beside each requested amount.
    // It is built only after the budget sheet confirms OMB's code, and the
    // amounts are stored apart from the department's draft, so departments
    // never see it. OMB-entered offices (constitutional officers, agencies)
    // don't get it.
    var ombReviewer = false;
    var ombRecommendations = null;
    var OMB_COLUMN_FIELDS = { personnel: "amount", operations: "amount", revenue: "amount", cip: "fy2028" };
    function ombLineKeys(groupKey) {
      var counts = {};
      return Array.from(requested.querySelectorAll('[data-request-group="' + groupKey + '"] .wc-request-line')).map(function (line) {
        var parent = line.querySelector(".wc-request-parent");
        var value = function (name) { var input = parent && parent.querySelector('[data-field="' + name + '"]'); return input ? input.value.trim() : ""; };
        var id = [value("accountCode") || value("revenueCode") || value("projectCode") || value("positionNumber"),
          value("positionTitle") || value("accountName") || value("revenueName") || value("project") || value("description")].join("|");
        counts[id] = (counts[id] || 0) + 1;
        return { line: line, parent: parent, key: groupKey + ":" + id + "#" + counts[id] };
      });
    }
    function columnOf(cell) {
      var index = 0, node = cell.parentElement.firstElementChild;
      while (node && node !== cell) { index += node.colSpan || 1; node = node.nextElementSibling; }
      return index;
    }
    function cellAtColumn(row, column) {
      var index = 0;
      for (var cell = row.firstElementChild; cell; cell = cell.nextElementSibling) {
        var span = cell.colSpan || 1;
        if (column >= index && column < index + span) return cell;
        index += span;
      }
      return null;
    }
    function ensureOmbColumn() {
      Object.keys(OMB_COLUMN_FIELDS).forEach(function (groupKey) {
        var table = requested.querySelector('[data-request-group="' + groupKey + '"] table[data-request-lines]');
        if (!table) return;
        var field = OMB_COLUMN_FIELDS[groupKey];
        // The requested amount's column, worked out from the rows as they are
        // now (the Operating history toggle adds columns before it).
        var sample = table.querySelector('.wc-request-parent [data-field="' + field + '"]');
        if (!sample) return;
        var column = columnOf(sample.closest("td"));
        var head = table.querySelector("thead tr");
        if (!head.querySelector(".wc-omb-col")) {
          cellAtColumn(head, column).insertAdjacentHTML("afterend", '<th scope="col" class="wc-num wc-omb-col">OMB<br>recommended</th>');
        }
        Array.from(table.querySelectorAll("tbody tr, tfoot tr")).forEach(function (row) {
          if (row.dataset.ombDone) return;
          row.dataset.ombDone = "1";
          if (row.classList.contains("wc-request-parent")) {
            var amountCell = row.querySelector('[data-field="' + field + '"]');
            if (amountCell) amountCell.closest("td").insertAdjacentHTML("afterend", '<td class="wc-num wc-omb-col"><input type="text" inputmode="decimal" data-omb-amount aria-label="OMB recommended amount" placeholder="—"></td>');
            return;
          }
          var cell = cellAtColumn(row, column);
          if (!cell) return;
          if (row.parentElement.tagName === "TFOOT" && cell.hasAttribute("data-sheet-sum")) {
            cell.insertAdjacentHTML("afterend", '<td class="wc-num wc-omb-col" data-omb-sum>$0</td>');
          } else {
            cell.colSpan = (cell.colSpan || 1) + 1;
          }
        });
        ombLineKeys(groupKey).forEach(function (entry) {
          var input = entry.parent && entry.parent.querySelector("[data-omb-amount]");
          if (!input) return;
          if (input.dataset.ombKey !== entry.key) {
            input.dataset.ombKey = entry.key;
            var saved = ombRecommendations && ombRecommendations.lines ? ombRecommendations.lines[entry.key] : null;
            if (saved != null && input.value === "") input.value = formatRequestMoney(saved);
          }
          input.readOnly = false;
        });
      });
      updateOmbTotals();
    }
    function ombLines() {
      var lines = {};
      requested.querySelectorAll("[data-omb-amount]").forEach(function (input) {
        if (input.dataset.ombKey && input.value.trim() !== "") lines[input.dataset.ombKey] = parseRequestMoney(input.value);
      });
      return lines;
    }
    function updateOmbTotals() {
      var grand = 0;
      requested.querySelectorAll("table[data-request-lines]").forEach(function (table) {
        var sum = table.querySelector("[data-omb-sum]");
        var total = Array.from(table.querySelectorAll("[data-omb-amount]")).reduce(function (value, input) { return value + parseRequestMoney(input.value); }, 0);
        if (sum) sum.textContent = requestMoney(total);
        // Revenue is reported beside the request, not added to it.
        if (table.closest('[data-request-group="revenue"]')) return;
        grand += total;
      });
      var bar = requested.querySelector("[data-omb-review]");
      if (bar) bar.querySelector("[data-omb-total]").textContent = requestMoney(grand);
      return grand;
    }
    function setupOmbReview(record) {
      ombRecommendations = record && record.omb || null;
      if (!requested.querySelector("[data-omb-review]")) {
        var bar = document.createElement("div");
        bar.className = "wc-omb-review";
        bar.setAttribute("data-omb-review", "");
        bar.innerHTML = '<div><strong>OMB review</strong></div>' +
          '<div class="wc-omb-review-total"><b data-omb-total title="OMB recommended expenses">$0</b></div>' +
          '<button type="button" class="wc-request-primary" data-omb-save>Save review</button><span class="wc-omb-review-status" role="status"></span>';
        var anchor = requested.querySelector(".wc-request-total");
        (anchor ? anchor.parentElement : requestContent).insertBefore(bar, anchor ? anchor.nextSibling : requestContent.firstChild);
      }
      if (ombRecommendations && ombRecommendations.savedAt) {
        requested.querySelector(".wc-omb-review-status").textContent = "Last saved " + new Date(ombRecommendations.savedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
      }
      ensureOmbColumn();
    }
    requested.addEventListener("input", function (event) {
      if (event.target.matches && event.target.matches("[data-omb-amount]")) updateOmbTotals();
    });
    requested.addEventListener("focusout", function (event) {
      if (event.target.matches && event.target.matches("[data-omb-amount]") && event.target.value.trim() !== "") event.target.value = formatRequestMoney(event.target.value);
    });
    requested.addEventListener("click", async function (event) {
      var saveButton = event.target.closest("[data-omb-save]");
      if (!saveButton) return;
      var note = requested.querySelector(".wc-omb-review-status");
      saveButton.disabled = true;
      saveButton.textContent = "Saving…";
      try {
        var response = await fetch(BUDGET_REQUEST_ENDPOINT, { method: "POST", signal: AbortSignal.timeout(45000), body: JSON.stringify({
          action: "recommend", key: departmentSlug + (requestOffice ? "-" + requestOfficeSlug(requestOffice) : ""),
          departmentCode: requestDepartmentCode, code: departmentAccessCode, omb: { lines: ombLines(), total: updateOmbTotals() } }) });
        if (!response.ok) throw new Error("The budget sheet could not be reached.");
        var result = await response.json();
        if (!result.success) throw new Error(result.error || "The review could not be saved.");
        ombRecommendations = result.record && result.record.omb;
        note.textContent = "Saved " + new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      } catch (error) {
        note.textContent = error.message || "The review could not be saved.";
      } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save review";
      }
    });
    // Allocated revenue funds only the part of the expense request the
    // department's own revenue does not cover, split by FY 2027 shares.
    function allocateRequestRevenue(expenseTotal) {
      var group = requested.querySelector('[data-request-group="revenue"]');
      if (!group) return;
      var rows = Array.from(group.querySelectorAll(".wc-request-line"));
      var allocatedRows = rows.filter(function (row) { return row.classList.contains("is-allocated"); });
      var own = rows.filter(function (row) { return !row.classList.contains("is-allocated"); }).reduce(function (sum, row) { return sum + parseRequestMoney(row.querySelector('[data-field="amount"]').value); }, 0);
      var needed = Math.max(0, Math.round(expenseTotal - own));
      var shares = allocatedRows.map(function (row) { return parseRequestMoney(row.querySelector('[data-field="currentBudget"]').value); });
      var shareTotal = shares.reduce(function (sum, value) { return sum + value; }, 0);
      var assigned = 0;
      allocatedRows.forEach(function (row, index) {
        var amount = index === allocatedRows.length - 1 ? needed - assigned
          : Math.round(needed * (shareTotal ? shares[index] / shareTotal : 1 / allocatedRows.length));
        assigned += amount;
        row.querySelector('[data-field="amount"]').value = formatRequestMoney(amount);
      });
      var total = rows.reduce(function (sum, row) { return sum + parseRequestMoney(row.querySelector('[data-field="amount"]').value); }, 0);
      group.querySelector("[data-group-total]").textContent = requestMoney(total);
    }
    function requestMoney(value) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value || 0); }
    // Fleet review (Machinery and Equipment). Each department reviews the
    // vehicles and equipment Fleet lists for it and picks an anticipated
    // replacement year, condition, and replacement cost, which build the
    // multi-year vehicle capital plan. Units set to FY 2028 are the
    // department's FY 2028 request. Departments can correct a unit, remove
    // one that is no longer theirs, and add new vehicles or equipment.
    // Units come from assets/static-data/fleet-units.json
    // (scripts/budget-request/build-fleet-units.py); choices are saved with the
    // draft as data.fleet, keyed by Fleet's review number ("new-..." for added units).
    var FLEET_YEARS = [2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037];
    var FLEET_YEAR_OTHER = [["later", "After FY 2037"], ["dispose", "Dispose, no replacement"]];
    var FLEET_CONDITIONS = ["Excellent", "Good", "Fair", "Poor", "Out of service"];
    var FLEET_NEW_LABEL = "New";
    var fleetUnits = [];
    var fleetChoices = {};
    var fleetNewCounter = 0;
    function fleetYearLabel(value) {
      if (!value) return "";
      var other = FLEET_YEAR_OTHER.find(function (option) { return option[0] === value; });
      return other ? other[1] : "FY " + value;
    }
    // Miles or Hours: Fleet's unit unless the department changed it.
    function fleetMeterKind(unit) {
      var edited = fleetChoices[unit.id] && fleetChoices[unit.id].meterUnit;
      return edited || unit.meterUnit || "";
    }
    function fleetMeterUnit(unit) {
      var kind = fleetMeterKind(unit);
      return kind === "Hours" ? "hrs" : kind === "Miles" ? "mi" : kind.toLowerCase();
    }
    // The department can correct Fleet's meter reading; an edit is kept as choice.meter.
    function fleetMeterValue(unit) {
      var edited = fleetChoices[unit.id] && fleetChoices[unit.id].meter;
      if (edited != null && String(edited).trim() !== "") return Number(String(edited).replace(/[^0-9.]/g, "")) || 0;
      return unit.meter == null ? null : Number(unit.meter);
    }
    function fleetMeter(unit) {
      var value = fleetMeterValue(unit);
      return value == null ? "" : value.toLocaleString("en-US") + (fleetMeterUnit(unit) ? " " + fleetMeterUnit(unit) : "");
    }
    function fleetChoice(id) { return fleetChoices[id] || (fleetChoices[id] = {}); }
    function fleetRemoved(unit) { return !!(fleetChoices[unit.id] && fleetChoices[unit.id].removed); }
    // Added units (newest first), then Fleet's units.
    function fleetAllUnits() {
      var added = Object.keys(fleetChoices).filter(function (id) { return fleetChoices[id].isNew; }).reverse().map(function (id) {
        return { id: id, isNew: true, asset: FLEET_NEW_LABEL, class: "New request" };
      });
      return added.concat(fleetUnits);
    }
    function fleetActiveUnits() { return fleetAllUnits().filter(function (unit) { return !fleetRemoved(unit); }); }
    function fleetReviewed(unit) { return !!fleetChoice(unit.id).year; }
    function fleetCost(unit) {
      var choice = fleetChoice(unit.id);
      return choice.cost != null && String(choice.cost).trim() !== "" ? parseRequestMoney(choice.cost) : (unit.cost || 0);
    }
    function fleetReviewShellHtml() {
      return '<section class="wc-fleet-review" data-fleet-review>' +
        '<div class="wc-fleet-head"><div><h3>Vehicles and equipment</h3><p>Please review each vehicle and piece of equipment. Enter its condition, the year you expect to replace it, and the estimated replacement cost.</p></div>' +
        '<div class="wc-fleet-tools"><p class="wc-fleet-summary" data-fleet-summary role="status"></p>' +
          '<div class="wc-fleet-checks"><label class="wc-fleet-check"><input type="checkbox" data-fleet-unreviewed> Only units not reviewed</label>' +
          '<label class="wc-fleet-check" data-fleet-removed-toggle hidden><input type="checkbox" data-fleet-show-removed> <span data-fleet-removed-label>Show removed units</span></label></div>' +
          '<button type="button" class="wc-request-add" data-fleet-new>+ Add item</button></div></div>' +
        '<div class="wc-fleet-filters"><label><span class="wc-visually-hidden">Search fleet</span><input type="search" data-fleet-search placeholder="Search unit, asset number, or description"></label></div>' +
        '<div class="wc-request-sheet-scroll wc-fleet-scroll" tabindex="0" role="region" aria-label="Vehicles and equipment"><table class="wc-request-sheet wc-fleet-sheet"><thead><tr>' +
          '<th scope="col">Unit</th><th scope="col">Vehicle / equipment</th><th scope="col" class="wc-num">Meter</th><th scope="col" class="wc-num">Fleet plan</th>' +
          '<th scope="col">Condition</th><th scope="col">Anticipated replacement</th><th scope="col" class="wc-num">Est. replacement cost</th><th scope="col">Notes</th><th scope="col"><span class="wc-visually-hidden">Remove</span></th>' +
        '</tr></thead><tbody data-fleet-rows></tbody></table></div>' +
      '</section>';
    }
    // Units set to FY 2028 are the department's FY 2028 request; their
    // estimated cost is the Machinery and Equipment total.
    function fleetNextYearUnits() { return fleetActiveUnits().filter(function (unit) { return fleetChoice(unit.id).year === "2028"; }); }
    function fleetNextYearCost() { return fleetNextYearUnits().reduce(function (sum, unit) { return sum + fleetCost(unit); }, 0); }
    // Asset number and description as the department corrected them, or Fleet's.
    function fleetText(unit, key) {
      var edited = fleetChoices[unit.id] && fleetChoices[unit.id][key];
      return edited != null && String(edited).trim() !== "" ? String(edited) : (unit[key] == null ? "" : String(unit[key]));
    }
    function fleetRowHtml(unit, locked) {
      var asset = fleetText(unit, "asset");
      var name = fleetText(unit, "description");
      var label = escapeHtml(name || asset || unit.id);
      var ro = locked ? " readonly" : "";
      var choice = fleetChoice(unit.id);
      // New additions are always FY 2028 requests (drafts saved earlier may
      // carry another year, a condition, or a meter reading).
      if (unit.isNew) { choice.year = "2028"; choice.condition = ""; choice.meter = ""; choice.meterUnit = ""; }
      var removed = !!choice.removed;
      var year = choice.year || "";
      var dis = locked || removed ? " disabled" : "";
      if (removed) ro = " readonly";
      var meterValue = fleetMeterValue(unit);
      var yearOptions = '<option value="">Select year</option>' + FLEET_YEARS.map(function (fy) {
        return '<option value="' + fy + '"' + (String(fy) === year ? " selected" : "") + '>FY ' + fy + '</option>';
      }).join("") + FLEET_YEAR_OTHER.map(function (option) {
        return '<option value="' + option[0] + '"' + (option[0] === year ? " selected" : "") + '>' + option[1] + '</option>';
      }).join("");
      var conditionOptions = '<option value="">Select</option>' + FLEET_CONDITIONS.map(function (condition) {
        return '<option' + (condition === choice.condition ? " selected" : "") + '>' + condition + '</option>';
      }).join("");
      var cost = choice.cost != null && String(choice.cost) !== "" ? choice.cost : (unit.cost != null ? String(Math.round(unit.cost)) : "");
      var details = removed ? "Removed from list" : [unit.class, unit.acquired ? "acquired " + String(unit.acquired).slice(0, 4) : "", unit.status && unit.status !== "In service" ? unit.status : ""].filter(Boolean).join(" · ");
      var action = locked ? "" : removed
        ? '<button type="button" class="wc-fleet-restore" data-fleet-restore="' + escapeHtml(unit.id) + '">Restore</button>'
        : '<button type="button" class="wc-request-sheet-remove" data-fleet-remove="' + escapeHtml(unit.id) + '" aria-label="Remove ' + label + '" title="Remove from list">×</button>';
      return '<tr data-fleet-unit="' + escapeHtml(unit.id) + '" class="' + [year ? "is-reviewed" : "", unit.isNew ? "is-new" : "", removed ? "is-removed" : ""].filter(Boolean).join(" ") + '">' +
        '<td class="wc-fleet-id"><button type="button" class="wc-fleet-open" data-fleet-open="' + escapeHtml(unit.id) + '" aria-label="Open asset record for ' + label + '" title="Open asset record">' + escapeHtml(asset || "Add") + '</button></td>' +
        '<td class="wc-fleet-desc"><textarea maxlength="120" rows="' + (name.length > 28 ? 2 : 1) + '" data-fleet-field="description" aria-label="Description of unit ' + escapeHtml(asset || unit.id) + '" placeholder="Describe the vehicle or equipment"' + (unit.isNew ? " required" : "") + ro + '>' + escapeHtml(name) + '</textarea><span>' + escapeHtml(details) + '</span>' +
          (unit.fleetNotes && !removed ? '<span class="wc-fleet-note">Fleet: ' + escapeHtml(unit.fleetNotes) + '</span>' : "") + '</td>' +
        (unit.isNew ? '<td class="wc-num wc-fleet-static">—</td>' :
        '<td class="wc-num wc-fleet-meter"><input type="text" inputmode="decimal" maxlength="12" data-fleet-field="meter" aria-label="Meter reading for ' + label + '" value="' + escapeHtml(meterValue == null ? "" : meterValue.toLocaleString("en-US")) + '" placeholder="' + (unit.isNew ? "—" : "Add") + '"' + ro + '>' +
          '<select class="wc-fleet-meter-unit" data-fleet-field="meterUnit" aria-label="Meter unit for ' + label + '"' + dis + '>' + [["", "—"], ["Miles", "mi"], ["Hours", "hrs"]].map(function (option) {
            return '<option value="' + option[0] + '"' + (option[0] === fleetMeterKind(unit) ? " selected" : "") + '>' + option[1] + '</option>';
          }).join("") + '</select></td>') +
        '<td class="wc-num wc-fleet-static">' + escapeHtml(unit.planningYear ? String(unit.planningYear) : "—") + '</td>' +
        // New additions are FY 2028 requests: no meter, condition or other year.
        (unit.isNew ? '<td class="wc-fleet-static">—</td><td class="wc-fleet-static">FY 2028</td>' :
        '<td><select data-fleet-field="condition" aria-label="Condition of ' + label + '"' + dis + '>' + conditionOptions + '</select></td>' +
        '<td><select data-fleet-field="year" aria-label="Anticipated replacement for ' + label + '"' + dis + '>' + yearOptions + '</select></td>') +
        '<td class="wc-num"><input' + moneyInputAttrs() + ' data-whole data-fleet-field="cost" aria-label="Estimated replacement cost" value="' + escapeHtml(formatRequestMoney(cost, true)) + '" placeholder="Add cost"' + ro + '></td>' +
        '<td><input type="text" maxlength="250" data-fleet-field="notes" aria-label="Notes" value="' + escapeHtml(choice.notes || "") + '" placeholder="Optional"' + ro + '></td>' +
        '<td class="wc-fleet-action">' + action + '</td>' +
        '</tr>';
    }
    function renderFleetReview() {
      var shell = requested.querySelector("[data-fleet-review]");
      if (!shell) return;
      var query = (shell.querySelector("[data-fleet-search]").value || "").trim().toLowerCase();
      var onlyOpen = shell.querySelector("[data-fleet-unreviewed]").checked;
      var showRemoved = shell.querySelector("[data-fleet-show-removed]").checked;
      var locked = !!priorReceipt;
      var all = fleetAllUnits();
      var shown = all.filter(function (unit) {
        if (fleetRemoved(unit) && !showRemoved) return false;
        if (onlyOpen && fleetReviewed(unit)) return false;
        return !query || [unit.id, unit.asset, unit.description, fleetText(unit, "asset"), fleetText(unit, "description"), unit.class].join(" ").toLowerCase().indexOf(query) >= 0;
      });
      shell.querySelector("[data-fleet-rows]").innerHTML = shown.length
        ? shown.map(function (unit) { return fleetRowHtml(unit, locked); }).join("")
        : '<tr><td colspan="9" class="wc-fleet-empty">' + (all.length ? "No units match." : "Fleet lists no vehicles or equipment for this department. Use + Add item to request new vehicles or equipment.") + '</td></tr>';
      updateFleetSummary();
    }

    // ---- Asset editor: click a unit number to open the same record the
    // Capital Explorer shows (asset ID, department, mileage, age, Fleet
    // notes, cost indicators) with the department's edits.
    var assetRecords = null, assetEditorUnit = null;
    function loadAssetRecords() {
      if (assetRecords) return Promise.resolve(assetRecords);
      return fetch("../assets/static-data/asset-detail.csv", { cache: "no-cache" }).then(function (response) { return response.ok ? response.text() : ""; })
        .then(function (text) { assetRecords = text ? parseCsv(text) : []; return assetRecords; })
        .catch(function () { assetRecords = []; return assetRecords; });
    }
    function assetRecordFor(asset) {
      var key = String(asset || "").trim();
      return key && assetRecords ? assetRecords.find(function (record) { return String(record["Equip Code"] || "").trim() === key; }) : null;
    }
    function assetNumber(value) { return Number(String(value || "").replace(/[$,]/g, "")) || 0; }
    function assetEditorHtml() {
      var field = function (label, control) { return '<label class="wc-request-field"><span>' + escapeHtml(label) + '</span>' + control + '</label>'; };
      return '<dialog class="wc-request-dialog wc-request-dialog--sheet wc-cip-editor wc-position-editor wc-asset-editor" aria-labelledby="wc-asset-editor-title">' +
        '<div class="wc-request-dialog-head"><div><span class="wc-request-eyebrow">' + escapeHtml(requestOffice || heading.textContent.trim()) + ' · Vehicle &amp; Equipment</span><h2 id="wc-asset-editor-title" data-asset-title>Asset</h2></div>' +
          '<div class="wc-cip-editor-actions"><button type="button" class="wc-request-primary" data-asset-save>Save asset</button><button type="button" class="wc-request-dialog-close" data-asset-cancel aria-label="Close">×</button></div></div>' +
        '<div class="wc-cip-editor-grid">' +
          '<div class="wc-cip-editor-col">' +
            '<section class="wc-cip-panel"><h3>Asset</h3>' +
              '<div class="wc-cip-pair">' + field("Asset ID", '<input type="text" data-pos-field="asset" data-asset-field="asset" maxlength="30">') + '<div class="wc-asset-department">' + field("Department", '<input type="text" data-pos-field="department" readonly aria-describedby="wc-asset-department-note">') + '<p class="wc-asset-department-note" id="wc-asset-department-note" role="note">Please email OMB if this vehicle is not assigned to your department. <a href="mailto:budget@mywaltonfl.gov">budget@mywaltonfl.gov</a></p></div>' + '</div>' +
              field("Vehicle / equipment", '<input type="text" data-pos-field="description" data-asset-field="description" maxlength="120">') +
              '<div class="wc-cip-pair">' + field("Meter reading", '<span class="wc-asset-meter"><input type="text" inputmode="decimal" data-pos-field="meter" data-asset-field="meter" maxlength="12"><select data-pos-field="meterUnit" data-asset-field="meterUnit" aria-label="Meter unit"><option value="">—</option><option value="Miles">Miles</option><option value="Hours">Hours</option></select></span>') + field("Vehicle age", '<input type="text" data-pos-field="age" readonly tabindex="-1">') + '</div>' +
            '</section>' +
            '<section class="wc-cip-panel"><h3>Fleet Notes</h3>' + field("Condition notes", '<textarea data-pos-field="fleetNote" data-asset-field="fleetNote" rows="5" maxlength="1000" placeholder="No fleet condition note is available for this unit."></textarea>') + '</section>' +
          '</div>' +
          '<div class="wc-cip-editor-col">' +
            '<section class="wc-cip-panel"><h3>Replacement</h3>' +
              '<div class="wc-cip-pair">' + field("Condition", '<select data-pos-field="condition" data-asset-field="condition"><option value="">Select</option></select>') +
                field("Anticipated replacement", '<select data-pos-field="year" data-asset-field="year"><option value="">Select year</option></select>') + '</div>' +
              '<div class="wc-cip-pair">' + field("Est. replacement cost", '<input type="text" inputmode="decimal" data-pos-field="cost" data-asset-field="cost">') + field("Fleet plan", '<input type="text" data-pos-field="planningYear" readonly tabindex="-1">') + '</div>' +
              field("Notes", '<textarea data-pos-field="notes" data-asset-field="notes" rows="2" maxlength="250" placeholder="Optional"></textarea>') +
            '</section>' +
            '<section class="wc-cip-panel"><h3>Cost Indicators</h3><dl class="wc-position-cost" data-asset-cost></dl></section>' +
          '</div>' +
        '</div>' +
      '</dialog>';
    }
    function renderAssetCost() {
      var editor = requested.querySelector(".wc-asset-editor");
      var unit = assetEditorUnit;
      if (!editor || !unit) return;
      var record = assetRecordFor(editor.querySelector('[data-asset-field="asset"]').value);
      var pm = ["PM Labor Cost", "PM Equipment Cost", "PM Inventory Cost", "PM Supplies Cost", "PM Outsourcing Cost", "PM Overhead Cost"];
      var repairs = ["Non-PM Labor Cost", "Non-PM Equip Cost", "Non-PM Inv Cost", "Non-PM Supply Cost", "Non-PM Outsource Cost", "Non-PM Overhead Cost"];
      var total = function (fields) { return record ? fields.reduce(function (sum, name) { return sum + assetNumber(record[name]); }, 0) : 0; };
      var cost = parseRequestMoney(editor.querySelector('[data-asset-field="cost"]').value);
      var maintenance = total(pm) + total(repairs);
      var line = function (label, value, cls) { return '<div' + (cls ? ' class="' + cls + '"' : "") + '><dt>' + escapeHtml(label) + '</dt><dd>' + value + '</dd></div>'; };
      editor.querySelector("[data-asset-cost]").innerHTML = line("Request cost", cost ? requestMoney(cost) : "Not listed", "is-sub") +
        (record ? line("Preventive maintenance", requestMoney(Math.round(total(pm))), "is-part") + line("Repairs", requestMoney(Math.round(total(repairs))), "is-part") : "") +
        line("Lifetime maintenance cost", record ? requestMoney(Math.round(maintenance)) : "No maintenance history on file", "is-sub") +
        line("Maintenance as % of request cost", record && cost ? (maintenance / cost * 100).toFixed(1) + "%" : "Not available", "is-total" + (record && cost && maintenance / cost >= 0.5 ? " is-warning" : ""));
    }
    function openAssetEditor(id) {
      var unit = fleetAllUnits().find(function (item) { return item.id === id; });
      if (!unit) return;
      assetEditorUnit = unit;
      var editor = requested.querySelector(".wc-asset-editor");
      var choice = fleetChoice(unit.id);
      var conditionSelect = editor.querySelector('[data-asset-field="condition"]');
      if (conditionSelect.options.length < 2) conditionSelect.insertAdjacentHTML("beforeend", FLEET_CONDITIONS.map(function (condition) { return '<option>' + condition + '</option>'; }).join(""));
      var yearSelect = editor.querySelector('[data-asset-field="year"]');
      if (yearSelect.options.length < 2) yearSelect.insertAdjacentHTML("beforeend", FLEET_YEARS.map(function (fy) { return '<option value="' + fy + '">FY ' + fy + '</option>'; }).join("") + FLEET_YEAR_OTHER.map(function (option) { return '<option value="' + option[0] + '">' + option[1] + '</option>'; }).join(""));
      var set = function (name, value) { editor.querySelector('[data-pos-field="' + name + '"]').value = value == null ? "" : value; };
      var fill = function () {
        var record = assetRecordFor(fleetText(unit, "asset"));
        var meter = fleetMeterValue(unit);
        if (meter == null && record && record["LTD Miles"]) meter = Math.abs(assetNumber(record["LTD Miles"]));
        var year = Number((String(fleetText(unit, "description")).match(/\b(19|20)\d{2}\b/) || [])[0]) || (unit.acquired ? Number(String(unit.acquired).slice(0, 4)) : 0);
        var age = year ? Math.max(0, new Date().getFullYear() - year) : null;
        editor.querySelector("[data-asset-title]").textContent = fleetText(unit, "description") || (unit.isNew ? "New vehicle or equipment" : "Asset " + fleetText(unit, "asset"));
        set("asset", fleetText(unit, "asset") === FLEET_NEW_LABEL ? "" : fleetText(unit, "asset"));
        set("department", unit.fleetDepartment || (record && record["Equip Group"]) || requestOffice || departmentName);
        set("description", fleetText(unit, "description"));
        set("meter", meter == null ? "" : meter.toLocaleString("en-US"));
        set("meterUnit", fleetMeterKind(unit) || (record && record["LTD Miles"] ? "Miles" : ""));
        set("age", age == null ? "Not available" : age + (age === 1 ? " year" : " years"));
        set("fleetNote", choice.fleetNote || unit.fleetNotes || (record && record["Fleet-Note"]) || "");
        set("condition", choice.condition || "");
        set("year", choice.year || "");
        set("cost", formatRequestMoney(fleetCost(unit) || "", true));
        set("planningYear", unit.planningYear ? "FY " + unit.planningYear : "—");
        set("notes", choice.notes || "");
        var locked = !!priorReceipt || !!choice.removed;
        editor.querySelectorAll("[data-asset-field]").forEach(function (input) {
          var fixed = unit.isNew && /^(meter|meterUnit|condition|year)$/.test(input.dataset.assetField);
          if (input.tagName === "SELECT") input.disabled = locked || fixed; else input.readOnly = locked || fixed;
        });
        if (unit.isNew) { set("year", "2028"); set("condition", ""); set("meter", ""); set("meterUnit", ""); }
        editor.querySelector("[data-asset-save]").hidden = locked;
        renderAssetCost();
      };
      fill();
      if (!editor.open) editor.showModal();
      if (!assetRecords) loadAssetRecords().then(function () { if (assetEditorUnit === unit) fill(); });
    }
    function saveAssetEditor() {
      var editor = requested.querySelector(".wc-asset-editor");
      var unit = assetEditorUnit;
      if (!unit) return editor.close();
      var choice = fleetChoice(unit.id);
      var value = function (name) { return editor.querySelector('[data-asset-field="' + name + '"]').value.trim(); };
      if (value("asset") !== String(unit.asset || "")) choice.asset = value("asset");
      if (value("description") !== String(unit.description || "")) choice.description = value("description");
      var meter = value("meter").replace(/[^0-9.]/g, "");
      if (meter !== String(unit.meter == null ? "" : unit.meter)) choice.meter = meter;
      choice.meterUnit = value("meterUnit") !== (unit.meterUnit || "") ? value("meterUnit") : "";
      var record = assetRecordFor(fleetText(unit, "asset"));
      var originalNote = unit.fleetNotes || (record && record["Fleet-Note"]) || "";
      choice.fleetNote = value("fleetNote") !== originalNote ? value("fleetNote") : "";
      choice.condition = value("condition");
      choice.year = value("year");
      var cost = parseRequestMoney(value("cost"));
      choice.cost = cost !== (unit.cost || 0) ? String(Math.round(cost)) : choice.cost;
      choice.notes = value("notes");
      editor.close();
      assetEditorUnit = null;
      renderFleetReview();
      updateFleetSummary();
      updateRequestTotal();
      saveRequestDraft(true);
    }
    function updateFleetSummary() {
      var shell = requested.querySelector("[data-fleet-review]");
      if (!shell) return;
      var active = fleetActiveUnits();
      var removedCount = fleetAllUnits().length - active.length;
      var nextYear = fleetNextYearUnits();
      shell.querySelector("[data-fleet-summary]").textContent = active.filter(fleetReviewed).length + " of " + active.length + " units reviewed" +
        (nextYear.length ? " · " + nextYear.length + " in FY 2028 (" + requestMoney(fleetNextYearCost()) + ")" : "");
      shell.querySelector("[data-fleet-removed-toggle]").hidden = !removedCount;
      shell.querySelector("[data-fleet-removed-label]").textContent = "Show removed units (" + removedCount + ")";
    }
    function fleetDraftEntries() {
      if (!fleetUnits.length && !Object.keys(fleetChoices).length) return [];
      if (!fleetUnits.length) return Object.keys(fleetChoices).map(function (id) { return Object.assign({ id: id }, fleetChoices[id]); });
      return fleetAllUnits().filter(function (unit) {
        var choice = fleetChoices[unit.id];
        return choice && (unit.isNew || choice.removed || choice.year || choice.condition || choice.notes || choice.fleetNote || choice.meterUnit || choice.meter || choice.asset || choice.description || (choice.cost != null && String(choice.cost) !== ""));
      }).map(function (unit) {
        var choice = fleetChoices[unit.id];
        var entry = { id: unit.id, asset: fleetText(unit, "asset"), description: fleetText(unit, "description"), class: unit.class || "", meter: fleetMeter(unit),
          assetEdit: choice.asset || "", descriptionEdit: choice.description || "",
          meterReading: choice.meter || "", planningYear: unit.planningYear || "", year: choice.year || "", condition: choice.condition || "", cost: fleetCost(unit) ? String(fleetCost(unit)) : "", notes: choice.notes || "", fleetNote: choice.fleetNote || "", meterUnit: choice.meterUnit || "" };
        if (unit.isNew) entry.isNew = true;
        if (choice.removed) entry.removed = true;
        return entry;
      });
    }
    function setFleetChoices(entries) {
      fleetChoices = {};
      (Array.isArray(entries) ? entries : []).forEach(function (entry) {
        if (!entry || !entry.id) return;
        var choice = { year: entry.year || "", condition: entry.condition || "", cost: entry.cost == null ? "" : String(entry.cost), notes: entry.notes || "", fleetNote: entry.fleetNote || "", meterUnit: entry.meterUnit || "",
          meter: entry.meterReading || entry.meter && entry.isNew && String(entry.meter) || "", asset: entry.assetEdit || "", description: entry.descriptionEdit || entry.isNew && entry.description || "" };
        if (entry.isNew) choice.isNew = true;
        if (entry.removed) choice.removed = true;
        fleetChoices[entry.id] = choice;
      });
      renderFleetReview();
    }
    // A new vehicle or equipment request: a row with "New" as its unit.
    function addFleetUnit(values) {
      var id = "new-" + Date.now().toString(36) + "-" + (fleetNewCounter++);
      fleetChoices[id] = Object.assign({ isNew: true, year: "2028", condition: "", cost: "", notes: "", meter: "", asset: "", description: "" }, values || {});
      return id;
    }
    function loadFleetUnits() {
      fetch(FLEET_UNITS_URL).then(function (response) { return response.ok ? response.json() : null; }).catch(function () { return null; }).then(function (data) {
        fleetUnits = (data && data.departments && data.departments[departmentSlug]) || [];
        // On pages split into offices, units assigned to an office show only
        // under that office (units with no office show under every office).
        if (requestOffice) {
          var officeKey = function (name) { return requestNormalizeName(name).replace(/^tourism /, ""); };
          fleetUnits = fleetUnits.filter(function (unit) { return !unit.office || officeKey(unit.office) === officeKey(requestOffice); });
        }
        renderFleetReview();
        updateRequestTotal();
      });
    }
    requested.addEventListener("change", function (event) {
      var field = event.target.closest && event.target.closest("[data-fleet-field]");
      if (field) {
        var row = field.closest("[data-fleet-unit]");
        var choice = fleetChoice(row.dataset.fleetUnit);
        choice[field.dataset.fleetField] = field.value;
        if (field.dataset.fleetField === "year") row.classList.toggle("is-reviewed", !!field.value);
        updateFleetSummary();
        updateRequestTotal();
        return;
      }
      if (event.target.matches && event.target.matches("[data-fleet-unreviewed], [data-fleet-show-removed]")) renderFleetReview();
    }, true);

    function autogrow(textarea) {
      if (!textarea || !textarea.isConnected) return;
      textarea.style.height = "auto";
      textarea.style.height = textarea.scrollHeight + 2 + "px";
    }
    function autogrowAll(root) { (root || requested).querySelectorAll("textarea[data-autogrow]").forEach(autogrow); }
    requested.addEventListener("input", function (event) { if (event.target.matches && event.target.matches("textarea[data-autogrow]")) autogrow(event.target); });
    requested.addEventListener("input", function (event) {
      if (!event.target.closest) return;
      if (event.target.closest(".wc-cip-editor [data-cip-funding]")) updateCipAmountTotal();
      if (event.target.closest(".wc-cip-editor [data-cip-request-funding]")) updateCipRequestTotal();
    });
    // Sizes are only measurable once a popup is showing.
    requested.addEventListener("toggle", function (event) { if (event.target.open) autogrowAll(event.target); }, true);
    // Bulleted lists in narrative fields: "• List" bullets the selected
    // lines (or removes the bullets); Enter on a bulleted line starts the
    // next bullet, and Enter on an empty bullet ends the list.
    var BULLET = "• ";
    function toggleBullets(textarea) {
      var value = textarea.value, start = textarea.selectionStart, end = textarea.selectionEnd;
      var lineStart = value.lastIndexOf("\n", start - 1) + 1;
      var lineEnd = value.indexOf("\n", end); if (lineEnd === -1) lineEnd = value.length;
      var lines = value.slice(lineStart, lineEnd).split("\n");
      var allBulleted = lines.every(function (line) { return /^\s*[•\-*]\s/.test(line) || !line.trim(); }) && lines.some(function (line) { return line.trim(); });
      var next = lines.map(function (line) {
        if (allBulleted) return line.replace(/^\s*[•\-*]\s/, "");
        return !line.trim() && lines.length > 1 ? line : BULLET + line.replace(/^\s*[•\-*]\s/, "");
      }).join("\n");
      textarea.value = value.slice(0, lineStart) + next + value.slice(lineEnd);
      textarea.selectionStart = lineStart; textarea.selectionEnd = lineStart + next.length;
      if (lines.length === 1 && !allBulleted) textarea.selectionStart = textarea.selectionEnd = lineStart + next.length;
      textarea.focus();
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    }
    requested.addEventListener("keydown", function (event) {
      var textarea = event.target;
      if (event.key !== "Enter" || event.shiftKey || !textarea.matches || !textarea.matches("textarea[data-bullets]")) return;
      var value = textarea.value, start = textarea.selectionStart;
      if (start !== textarea.selectionEnd) return;
      var lineStart = value.lastIndexOf("\n", start - 1) + 1;
      var line = value.slice(lineStart, start);
      var match = line.match(/^(\s*)([•\-*])\s/);
      if (!match) return;
      event.preventDefault();
      if (!line.slice(match[0].length).trim()) {
        // Empty bullet: end the list.
        textarea.value = value.slice(0, lineStart) + value.slice(start);
        textarea.selectionStart = textarea.selectionEnd = lineStart;
      } else {
        var insert = "\n" + match[1] + match[2] + " ";
        textarea.value = value.slice(0, start) + insert + value.slice(start);
        textarea.selectionStart = textarea.selectionEnd = start + insert.length;
      }
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });
    // Esc on the position editor works like its close button.
    requested.addEventListener("cancel", function (event) {
      if (event.target.classList && event.target.classList.contains("wc-position-editor")) { event.preventDefault(); closePositionEditor(); }
    }, true);
    requested.addEventListener("input", function (event) {
      if (event.target.matches && event.target.matches("[data-fleet-search]")) { renderFleetReview(); return; }
      if (event.target.matches && event.target.matches("[data-cip-past-search], [data-cip-past-filter]")) { renderCipPast(); return; }
      if (event.target.closest && event.target.closest(".wc-asset-editor")) { renderAssetCost(); return; }
      if (event.target.closest && event.target.closest(".wc-position-editor")) { requested.querySelector("[data-pos-status]").textContent = ""; renderPositionEditor(); return; }
      var field = event.target.closest && event.target.closest('input[data-fleet-field], textarea[data-fleet-field]');
      if (!field) return;
      fleetChoice(field.closest("[data-fleet-unit]").dataset.fleetUnit)[field.dataset.fleetField] = field.value;
      if (field.dataset.fleetField === "cost") { updateFleetSummary(); updateRequestTotal(); }
    }, true);
    // Department on a vehicle can't be edited here; clicking (or tabbing to)
    // it says who to email. A click anywhere else puts the note away.
    ["click", "focusin"].forEach(function (type) {
      requested.addEventListener(type, function (event) {
        var box = requested.querySelector(".wc-asset-department");
        if (box) box.classList.toggle("is-open", !!event.target.closest(".wc-asset-department"));
      });
    });
    // Instructions open in a pop-over on top of the request, so closing it
    // returns to the form as it was (still unlocked, unsaved edits intact).
    // Ctrl/Cmd-click still opens the page in a new tab.
    var instructionsDialog = null;
    document.addEventListener("click", function (event) {
      var link = event.target.closest && event.target.closest("a.wc-request-instructions-button");
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!instructionsDialog) {
        instructionsDialog = document.createElement("dialog");
        instructionsDialog.className = "wc-request-dialog wc-request-dialog--sheet wc-instructions-dialog";
        instructionsDialog.setAttribute("aria-labelledby", "wc-instructions-title");
        instructionsDialog.innerHTML = '<div class="wc-request-dialog-head"><div><span class="wc-request-eyebrow">FY 2028 Budget Request</span><h2 id="wc-instructions-title">Instructions for Departments</h2></div>' +
          '<div class="wc-cip-editor-actions"><button type="button" class="wc-request-primary" data-instructions-close>Back to my request</button><button type="button" class="wc-request-dialog-close" data-instructions-close aria-label="Close instructions">\u00d7</button></div></div>' +
          '<iframe class="wc-instructions-frame" title="Instructions for Departments" src="' + REQUEST_INSTRUCTIONS_URL + '?embed=info-popup"></iframe>';
        instructionsDialog.addEventListener("click", function (closeEvent) {
          if (closeEvent.target.closest("[data-instructions-close]")) instructionsDialog.close();
        });
        document.body.appendChild(instructionsDialog);
      }
      instructionsDialog.showModal();
    });
    requested.addEventListener("click", function (event) {
      var target = event.target.closest && event.target.closest("[data-fleet-new], [data-fleet-remove], [data-fleet-restore]");
      if (!target || priorReceipt) return;
      if (target.hasAttribute("data-fleet-new")) {
        var id = addFleetUnit();
        var shell = requested.querySelector("[data-fleet-review]");
        shell.querySelector("[data-fleet-search]").value = "";
        shell.querySelector("[data-fleet-unreviewed]").checked = false;
        renderFleetReview();
        var description = shell.querySelector('[data-fleet-unit="' + id + '"] [data-fleet-field="description"]');
        if (description) { description.scrollIntoView({ block: "center" }); description.focus(); }
      } else if (target.hasAttribute("data-fleet-remove")) {
        var removeId = target.dataset.fleetRemove;
        // A unit the department added is deleted; one of Fleet's is kept as
        // removed so Fleet sees it is no longer the department's.
        if (fleetChoices[removeId] && fleetChoices[removeId].isNew) delete fleetChoices[removeId];
        else fleetChoice(removeId).removed = true;
        renderFleetReview();
      } else {
        delete fleetChoice(target.dataset.fleetRestore).removed;
        renderFleetReview();
      }
      updateRequestTotal();
      saveRequestDraft();
    });
    // DeFuniak Springs CRA: the County's payment to the redevelopment trust
    // fund follows the TRIM tax increment formula (Form DR-420TIF): tax
    // increment value (current year taxable value less the base year value)
    // times the proportion paid (95%) times the County millage per $1,000.
    function craCalculatorHtml() {
      var CRA_DEFAULTS = { current: "410,210,532", base: "176,402,595", proportion: "95", millage: "3.2500" };
      var field = function (name, label, note, attrs) {
        return '<label class="wc-cra-field"><span>' + label + '</span><input type="text" data-cra-field="' + name + '" value="' + escapeHtml(CRA_DEFAULTS[name]) + '"' + attrs + '>' + (note ? '<small>' + note + '</small>' : '') + '</label>';
      };
      return '<section class="wc-cra-calc" data-cra-calc aria-label="Tax increment payment">' +
        '<div class="wc-cra-calc-head"><strong>Tax increment payment (TRIM Form DR-420TIF)</strong><span>The CRA account is set from this formula. Values come from the Property Appraiser\'s DR-420TIF.</span></div>' +
        '<div class="wc-cra-grid">' +
          field("current", "Current year taxable value", "DR-420TIF line 1", ' inputmode="decimal" data-money') +
          field("base", "Base year taxable value", "DR-420TIF line 2, fixed", ' readonly tabindex="-1" class="is-locked"') +
          '<div class="wc-cra-field wc-cra-out"><span>Tax increment value</span><b data-cra-out="increment">$0</b><small>Line 1 minus line 2</small></div>' +
          field("proportion", "Proportion paid (%)", "DR-420TIF line 6a, fixed", ' readonly tabindex="-1" class="is-locked"') +
          field("millage", "County millage", "Mills per $1,000", ' inputmode="decimal"') +
          '<div class="wc-cra-field wc-cra-out is-total"><span>FY 2028 payment</span><b data-cra-out="payment">$0</b><small>Increment × proportion × millage ÷ 1,000</small></div>' +
        '</div></section>';
    }
    function craValues() {
      var values = {};
      requested.querySelectorAll("[data-cra-field]").forEach(function (input) { values[input.dataset.craField] = input.value; });
      return values;
    }
    function setCraValues(values) {
      if (!values) return;
      // Only line 1 and the millage are entered; the base year value and the
      // 95% proportion are fixed.
      requested.querySelectorAll('[data-cra-field="current"], [data-cra-field="millage"]').forEach(function (input) { if (values[input.dataset.craField] != null) input.value = values[input.dataset.craField]; });
    }
    function applyCraFormula() {
      var calc = requested.querySelector("[data-cra-calc]");
      if (!calc) return;
      var v = craValues();
      var increment = Math.max(0, parseRequestMoney(v.current) - parseRequestMoney(v.base));
      var payment = Math.round(increment * (parseRequestMoney(v.proportion) / 100) * parseRequestMoney(v.millage) / 1000);
      calc.querySelector('[data-cra-out="increment"]').textContent = requestMoney(increment);
      calc.querySelector('[data-cra-out="payment"]').textContent = requestMoney(payment);
      var rows = Array.from(requested.querySelectorAll('[data-request-group="accounts"] .wc-request-line'));
      var row = rows.find(function (line) { var code = line.querySelector('[data-field="accountCode"]'); return code && code.value.trim() === "581000"; }) || rows[0];
      if (!row) return;
      var amount = row.querySelector('.wc-request-parent [data-field="amount"]');
      amount.value = formatRequestMoney(payment);
      amount.readOnly = true;
      amount.title = "Set by the tax increment formula above";
      syncRequestSheetRow(row);
    }
    function requestDraftData() {
      var data = { department: departmentName, departmentSlug: departmentSlug, fiscalYear: "2027-2028", request: {}, sections: {} };
    requestForm.querySelectorAll(".wc-request-section:not([data-request-group]) [data-field]").forEach(function (input) { data.request[input.dataset.field] = input.value; });
      requestGroups.forEach(function (group) {
        data.sections[group.key] = Array.from(requested.querySelectorAll('[data-request-group="' + group.key + '"] .wc-request-line')).map(function (row) {
          var line = {};
          row.querySelectorAll("[data-field]").forEach(function (input) { line[input.dataset.field] = input.value; });
          if (REQUEST_SHEETS[group.key] && REQUEST_SHEETS[group.key].child) line.items = requestSheetItems(row);
          return line;
        });
      });
      data.narrative = narrativeValues();
      // Keep the same comparable scope as the department summary.
      if (!ombEntryMode) data.adopted2027 = requestFy2027Base();
      if (isCraPage) data.cra = craValues();
      data.reviewed = Object.keys(reviewedGroups).filter(function (key) { return reviewedGroups[key]; });
      // Readiness summary for OMB's request status page.
      var open = requestChecklist();
      var sectionKeys = requestGroups.map(function (group) { return group.key; }).filter(function (key) { return requested.querySelector('[data-request-group="' + key + '"]'); });
      data.progress = {
        ready: sectionKeys.filter(function (key) { return !open.some(function (item) { return item.group === key; }); }).length,
        total: sectionKeys.length,
        attention: requestGroups.filter(function (group) { return open.some(function (item) { return item.group === group.key; }); }).map(function (group) { return group.title; })
      };
      data.reductions = { identified: reductionIdentified(), target: reductionTarget() };
      data.fleet = fleetDraftEntries();
      if (deletedPositions.length) data.deletedPositions = deletedPositions;
      if (!ombEntryMode) data.cipPast = cipPastDraft();
      if (orgChartOn) data.orgChart = orgChartDraft();
      data.attachments = requestAttachments.map(function (file) { return { id: file.id, name: file.name, size: file.size }; });
      data.totalRequested = requested.querySelector("[data-request-grand-total]").textContent;
      // FY 2028 revenue estimate total, shown on OMB's request status board.
      data.totalRevenue = Array.from(requested.querySelectorAll('[data-request-group="revenue"] .wc-request-parent [data-field="amount"]'))
        .reduce(function (sum, input) { return sum + parseRequestMoney(input.value); }, 0);
      return data;
    }
    function downloadRequestSummaryPdf(submission, receipt) {
      if (!submission || !receipt) return;
      var printWindow = window.open("", "_blank", "width=1180,height=900");
      if (!printWindow) {
        requestForm.querySelector(".wc-request-save-status").textContent = "Allow pop-ups for this site to create the PDF summary.";
        return;
      }
      var sections = submission.sections || {};
      var narrative = submission.narrative || {};
      var department = submission.department || departmentName;
      function blank(value) { return value == null || String(value).trim() === ""; }
      function money(value) { return requestMoney(parseRequestMoney(value)); }
      function change(value) { return (value > 0 ? "+" : "") + requestMoney(value); }
      function count(value) { return (Number(String(value).replace(/,/g, "")) || 0).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
      function plural(n, word) { return count(n) + " " + word + (Number(n) === 1 ? "" : "s"); }
      function lineRequest(groupKey, line) {
        if (groupKey === "capital") return (Number(line.quantity) || 0) * parseRequestMoney(line.unitCost);
        if (groupKey === "cip") return parseRequestMoney(line.fy2028);
        return parseRequestMoney(line.amount || line.annualCost);
      }
      function linesOf(key) { return sections[key] || []; }
      function sumOf(lines, read) { return lines.reduce(function (sum, line) { return sum + read(line); }, 0); }
      // Shorter print headings where the form's category name is long.
      var PRINT_TITLES = { personnel: "Personnel" };
      function groupTitle(key) { return PRINT_TITLES[key] || (requestGroups.find(function (group) { return group.key === key; }) || {}).title || key; }
      // How each stored field prints. Account and project codes are
      // identifiers, so they never pick up currency formatting.
      function columnKind(key) {
        if (/Code$/.test(key)) return "code";
        if (/^(fte|quantity)$/.test(key)) return "count";
        if (/^(actual20\d\d|currentBudget|amount|salary|benefits|unitCost|fy20\d\d)$/.test(key)) return "money";
        if (key === "status" || key === "type" || key === "fleetReview") return "tag";
        return "text";
      }
      function formatValue(kind, value) {
        if (blank(value)) return "—";
        if (kind === "money") return money(value);
        if (kind === "count") return count(value);
        return String(value);
      }
      function cellClass(kind) { return kind === "money" || kind === "count" ? "num" : kind === "code" || kind === "tag" ? "nowrap" : "text"; }

      // Generic ledger: one row per line, columns with no data anywhere are
      // dropped, and a totals row is added for the sheet's summed columns.
      function detailTable(group, lines) {
        var sheet = REQUEST_SHEETS[group.key];
        function read(line, key) { return group.key === "capital" && key === "amount" ? lineRequest("capital", line) : line[key]; }
        var columns = sheet.cells.map(function (cell, index) {
          var kind = columnKind(cell.f);
          // Total every dollar column except unit prices.
          return { key: cell.f, label: sheet.headers[index], kind: kind, sum: (sheet.sums && sheet.sums[index]) || (kind === "money" && cell.f !== "unitCost") };
        }).filter(function (column, index) {
          return column.key && (index === 0 || lines.some(function (line) { return !blank(read(line, column.key)); }));
        });
        var header = columns.map(function (column) {
          return '<th scope="col" class="' + cellClass(column.kind) + '">' + escapeHtml(column.label) + '</th>';
        }).join("");
        var amountIndex = columns.findIndex(function (column) { return column.key === "amount"; });
        var body = lines.map(function (line) {
          var cells = columns.map(function (column, index) {
            var tag = index === 0 ? "th" : "td";
            return '<' + tag + (index === 0 ? ' scope="row"' : '') + ' class="' + cellClass(column.kind) + '">' + escapeHtml(formatValue(column.kind, read(line, column.key)) + (group.key === "personnel" && column.key === "status" && line.startDate ? ", " + positionStartText(line.status, line.startDate).toLowerCase().replace(/ [a-z]/, function (text) { return text.toUpperCase(); }) : "")) + '</' + tag + '>';
          }).join("");
          var items = (Array.isArray(line.items) ? line.items : []).map(function (item) {
            var text = [item.description, item.vendorName, item.costType === "One-time" ? "One-time" : "", item.notes].filter(function (value) { return !blank(value); }).map(escapeHtml).join(" · ");
            if (!text && blank(item.amount)) return "";
            if (amountIndex < 1) return '<tr class="item"><td colspan="' + columns.length + '">' + text + (blank(item.amount) ? "" : " · " + money(item.amount)) + '</td></tr>';
            var rest = columns.length - amountIndex - 1;
            return '<tr class="item"><td colspan="' + amountIndex + '">' + text + '</td><td class="num">' + (blank(item.amount) ? "—" : money(item.amount)) + '</td>' + (rest ? '<td colspan="' + rest + '"></td>' : "") + '</tr>';
          }).join("");
          return '<tbody><tr>' + cells + '</tr>' + items + '</tbody>';
        }).join("");
        var foot = "";
        if (lines.length > 1 && columns.some(function (column) { return column.sum; })) {
          foot = '<tfoot><tr>' + columns.map(function (column, index) {
            if (index === 0) return '<th scope="row">Total</th>';
            if (!column.sum) return '<td></td>';
            var total = sumOf(lines, function (line) { var value = read(line, column.key); return column.kind === "count" ? Number(value) || 0 : parseRequestMoney(value); });
            return '<td class="num">' + (column.kind === "count" ? count(total) : requestMoney(total)) + '</td>';
          }).join("") + '</tr></tfoot>';
        }
        return '<table class="ledger ledger--' + group.key + '"><thead><tr>' + header + '</tr></thead>' + body + foot + '</table>';
      }

      // Services: each service heads its measures, and measures print as
      // plain counts or percentages, not dollars.
      function servicesTable(lines) {
        var measureColumns = [["actual2025", "FY 2025 actual"], ["actual2026", "FY 2026 actual"], ["target2027", "FY 2027 target"], ["target2028", "FY 2028 target"], ["notes", "Notes"]];
        var measures = [].concat.apply([], lines.map(function (line) { return Array.isArray(line.items) ? line.items : []; }));
        measureColumns = measureColumns.filter(function (column) { return measures.some(function (item) { return !blank(item[column[0]]); }); });
        function measureValue(value) { return blank(value) ? "—" : /^\d+(\.\d+)?$/.test(String(value).trim()) ? count(value) : String(value); }
        var span = measureColumns.length + 1;
        var body = lines.map(function (line) {
          var head = '<tr class="service"><th scope="rowgroup" colspan="' + span + '">' + escapeHtml(line.service || "Service") +
            (blank(line.description) ? "" : '<span class="service-desc">' + escapeHtml(line.description) + '</span>') + '</th></tr>';
          var rows = (Array.isArray(line.items) ? line.items : []).filter(function (item) { return !blank(item.measure); }).map(function (item) {
            return '<tr class="measure"><td class="text">' + escapeHtml(item.measure) + '</td>' + measureColumns.map(function (column) {
              return column[0] === "notes" ? '<td class="text">' + escapeHtml(blank(item.notes) ? "" : item.notes) + '</td>' : '<td class="num">' + escapeHtml(measureValue(item[column[0]])) + '</td>';
            }).join("") + '</tr>';
          }).join("");
          return '<tbody>' + head + rows + '</tbody>';
        }).join("");
        return '<table class="ledger ledger--services"><thead><tr><th scope="col">Service / measure</th>' + measureColumns.map(function (column) {
          return '<th scope="col" class="' + (column[0] === "notes" ? "text" : "num") + '">' + column[1] + '</th>';
        }).join("") + '</tr></thead>' + body + '</table>';
      }

      // Lead-in line under a section heading.
      function sectionSummary(key, lines) {
        if (key === "personnel") {
          var statuses = {};
          lines.forEach(function (line) { var status = line.status || "No status"; statuses[status] = (statuses[status] || 0) + 1; });
          var fte = sumOf(lines, function (line) { return Number(line.fte) || 0; });
          return plural(lines.length, "line") + " · " + count(fte) + " FTE · " + Object.keys(statuses).map(function (status) { return statuses[status] + " " + status.toLowerCase(); }).join(", ");
        }
        if (key === "operations") {
          var zero = lines.filter(function (line) { return !parseRequestMoney(line.amount) && parseRequestMoney(line.currentBudget); }).length;
          return plural(lines.length, "account") + (zero ? " · " + plural(zero, "account") + " budgeted in FY 2027 with no FY 2028 request" : "");
        }
        if (key === "cip") {
          var changed = lines.filter(function (line) { return line.notes || !line.base || cipLineChanges(line).length; }).length;
          return plural(lines.length, "project") + " · " + (changed ? plural(changed, "project") + " with updates" : "no changes");
        }
        if (key === "revenue") return plural(lines.length, "revenue source");
        if (key === "capital") return plural(lines.length, "item");
        if (key === "reductions") return plural(lines.length, "reduction");
        if (key === "services") return plural(lines.length, "service");
        return "";
      }
      // Fleet replacement plan: units the department reviewed, by the year it
      // expects to replace them, with totals by year.
      function fleetPlanSection() {
        var entries = (submission.fleet || []).filter(function (entry) { return entry.year && !entry.removed; });
        var removedUnits = (submission.fleet || []).filter(function (entry) { return entry.removed; });
        var removedNote = removedUnits.length ? '<p class="section-summary">Removed from Fleet\'s list by the department: ' + escapeHtml(removedUnits.map(function (entry) { return (entry.asset || entry.id) + (entry.description ? " (" + entry.description + ")" : ""); }).join(", ")) + '</p>' : "";
        if (!entries.length) return removedNote ? '<section class="report-section report-section--fleet"><h2>Fleet Replacement Plan</h2>' + removedNote + '</section>' : "";
        var order = function (year) { return year === "later" ? 9998 : year === "dispose" ? 9999 : Number(year) || 9997; };
        entries.sort(function (a, b) { return order(a.year) - order(b.year) || String(a.asset || a.id).localeCompare(String(b.asset || b.id)); });
        var years = [];
        var byYear = {};
        entries.forEach(function (entry) {
          if (!byYear[entry.year]) { byYear[entry.year] = { units: 0, cost: 0 }; years.push(entry.year); }
          byYear[entry.year].units += 1;
          if (entry.year !== "dispose") byYear[entry.year].cost += parseRequestMoney(entry.cost);
        });
        var plannedCost = years.reduce(function (sum, year) { return sum + byYear[year].cost; }, 0);
        var summaryRows = years.map(function (year) {
          return '<tr><th scope="row">' + escapeHtml(fleetYearLabel(year)) + '</th><td class="num">' + count(byYear[year].units) + '</td><td class="num">' + (year === "dispose" ? "—" : requestMoney(byYear[year].cost)) + '</td></tr>';
        }).join("");
        var detailRows = entries.map(function (entry) {
          return '<tbody><tr><td class="nowrap">' + escapeHtml(fleetYearLabel(entry.year)) + '</td><th scope="row" class="nowrap">' + escapeHtml(entry.asset || entry.id) + '</th><td class="text">' + escapeHtml(entry.description || "—") + '</td>' +
            '<td class="nowrap">' + escapeHtml(entry.condition || "—") + '</td><td class="num">' + escapeHtml(entry.meter || "—") + '</td><td class="num">' + escapeHtml(entry.planningYear ? String(entry.planningYear) : "—") + '</td>' +
            '<td class="num">' + (entry.year === "dispose" ? "—" : money(entry.cost)) + '</td><td class="text">' + escapeHtml(entry.notes || "") + '</td></tr></tbody>';
        }).join("");
        var total = (submission.fleet || []).length;
        return '<section class="report-section report-section--fleet"><h2>Fleet Replacement Plan</h2>' +
          '<p class="section-summary">' + escapeHtml(plural(entries.length, "unit") + " with a planned replacement year · " + requestMoney(plannedCost) + " estimated") + '</p>' +
          '<table class="ledger ledger--fleet-years"><thead><tr><th scope="col">Replacement year</th><th scope="col" class="num">Units</th><th scope="col" class="num">Est. cost</th></tr></thead><tbody>' + summaryRows + '</tbody>' +
            '<tfoot><tr><th scope="row">Total</th><td class="num">' + count(entries.length) + '</td><td class="num">' + requestMoney(plannedCost) + '</td></tr></tfoot></table>' +
          '<table class="ledger ledger--fleet"><thead><tr><th scope="col">Year</th><th scope="col">Unit</th><th scope="col">Vehicle / equipment</th><th scope="col">Condition</th><th scope="col" class="num">Meter</th><th scope="col" class="num">Fleet plan</th><th scope="col" class="num">Est. cost</th><th scope="col">Notes</th></tr></thead>' + detailRows + '</table>' + removedNote + '</section>';
      }
      var fleetPlanHtml = fleetPlanSection();
      // Project details that differ from the CIP sheet. OMB enters approved
      // changes there, so this is its list of what to update.
      function cipLineChanges(line) {
        var read = function (value) { if (value && typeof value === "object") return value; try { return JSON.parse(value) || {}; } catch (error) { return {}; } };
        return cipDetailChanges(read(line.details), read(line.originalDetails));
      }
      function cipChangesSection() {
        var projects = linesOf("cip").concat(submission.cipPast || []);
        var rows = projects.map(function (line) {
          return cipLineChanges(line).map(function (item, index) {
            return '<tr>' + (index ? '<td></td>' : '<th scope="row" class="text">' + escapeHtml(line.project || "New project") + '</th>') +
              '<td class="text">' + escapeHtml(item[0]) + '</td><td class="text">' + escapeHtml(item[1] || "—") + '</td><td class="text">' + escapeHtml(item[2] || "—") + '</td></tr>';
          }).join("");
        }).filter(Boolean);
        if (!rows.length) return "";
        return '<section class="report-section report-section--cip-changes"><h2>Capital Project Detail Changes</h2>' +
          '<p class="section-summary">Requested changes to the Capital Improvement Plan. These are not in the plan until OMB enters them.</p>' +
          '<table class="ledger ledger--cip"><thead><tr><th scope="col">Project</th><th scope="col">Field</th><th scope="col">Current plan</th><th scope="col">Requested</th></tr></thead>' +
          rows.map(function (html) { return '<tbody>' + html + '</tbody>'; }).join("") + '</table></section>';
      }
      var cipChangesHtml = cipChangesSection();
      // Organization chart as an indented reporting list.
      function orgChartPrintHtml() {
        var chart = submission.orgChart;
        if (!chart || !(chart.positions || []).length) return "";
        var positions = chart.positions;
        function label(position) {
          return '<strong>' + escapeHtml(position.title) + '</strong>' + (position.status ? ' <span class="org-person">' + escapeHtml(position.status) + '</span>' : '');
        }
        function branch(parent) {
          var children = positions.filter(function (position) { return (position.reportsTo || "") === parent; });
          if (!children.length) return "";
          // Same-title positions with no staff print as one line with a count.
          var items = [];
          var byTitle = {};
          children.forEach(function (child) {
            var hasStaff = positions.some(function (position) { return position.reportsTo === child.id; });
            if (hasStaff) { items.push([child]); return; }
            if (!byTitle[child.title]) { byTitle[child.title] = []; items.push(byTitle[child.title]); }
            byTitle[child.title].push(child);
          });
          return '<ul class="org-list">' + items.map(function (group) {
            if (group.length > 1) return '<li><strong>' + escapeHtml(group[0].title) + '</strong> <span class="org-person">×' + group.length + '</span></li>';
            return '<li>' + label(group[0]) + branch(group[0].id) + '</li>';
          }).join("") + '</ul>';
        }
        var unplaced = positions.filter(function (position) { return !position.reportsTo; });
        return '<section class="report-section report-section--org"><h2>Organization Chart</h2>' +
          '<p class="section-summary">' + escapeHtml(plural(positions.length - unplaced.length, "position") + " placed" + (unplaced.length ? " · " + plural(unplaced.length, "position") + " not yet placed" : "")) + '</p>' +
          '<p class="section-summary">Department head reports to: <strong>' + escapeHtml(chart.headReportsTo || "Not selected") + '</strong></p>' +
          (branch("top") || '<p class="section-summary">No positions placed yet.</p>') +
          (unplaced.length ? '<p class="section-summary">Not yet placed: ' + escapeHtml(unplaced.map(function (position) { return position.title; }).join(", ")) + '</p>' : "") +
          '</section>';
      }
      var fleetNextYear = (submission.fleet || []).filter(function (entry) { return entry.year === "2028" && !entry.removed; });
      var fleetNextYearTotal = sumOf(fleetNextYear, function (entry) { return parseRequestMoney(entry.cost); });
      function capitalSummary(lines) {
        var parts = [];
        if (fleetNextYear.length) parts.push(plural(fleetNextYear.length, "unit") + " to buy or replace in FY 2028 (" + requestMoney(fleetNextYearTotal) + ", listed in the Fleet Replacement Plan)");
        if (lines.length) parts.push(plural(lines.length, "other item") + " (" + requestMoney(sumOf(lines, function (line) { return lineRequest("capital", line); })) + ")");
        return parts.length ? parts.join(" · ") : "No new or replacement items requested for FY 2028.";
      }
      var detailSections = requestGroups.filter(function (group) {
        return REQUEST_SHEETS[group.key] && (linesOf(group.key).length || (group.key === "capital" && fleetPlanHtml) || (group.key === "cip" && cipChangesHtml));
      }).map(function (group) {
        var lines = linesOf(group.key);
        var summary = sectionSummary(group.key, lines);
        var body = !lines.length ? ""

          : group.key === "services" ? servicesTable(lines) : detailTable(group, lines);
        return '<section class="report-section report-section--' + group.key + '"><h2>' + escapeHtml(groupTitle(group.key)) + '</h2>' +
          (group.key === "capital" ? '<p class="section-summary">' + escapeHtml(capitalSummary(lines)) + '</p>' : summary && lines.length ? '<p class="section-summary">' + escapeHtml(summary) + '</p>' : "") + body + '</section>' +
          (group.key === "capital" ? fleetPlanHtml : "") +
          (group.key === "cip" ? cipChangesHtml : "") +
          (group.key === "personnel" ? orgChartPrintHtml() : "");
      }).join("");

      // FY 2027 budget by category, summed from the department's budget
      // accounts so the total ties to the published FY 2027 budget. Accounts
      // outside the three request categories (infrastructure and building
      // projects, transfers) are listed so nothing drops out of the total.
      var adopted = { personnel: 0, operations: 0, capital: 0 };
      var adoptedOther = {};
      var budgetRows = (requestDepartmentRows || []).filter(function (row) { return Number(row.FY2027_Proposed); });
      budgetRows.forEach(function (row) {
        var amount = Number(row.FY2027_Proposed) || 0;
        var type = String(row.Object_Type || "");
        var code = String(row.Object_Code || "").trim();
        var key = /^personnel/i.test(type) ? "personnel" : /^operating/i.test(type) ? "operations" : /^564/.test(code) || row.ME_Type ? "capital" : "";
        if (key) { adopted[key] += amount; return; }
        var label = /^56[0-3]/.test(code) ? "Capital projects" : String(row.Object_Name || "").trim() || type || "Other";
        adoptedOther[label] = (adoptedOther[label] || 0) + amount;
      });
      var useAdopted = budgetRows.length > 0;
      // Expenditure request: the three categories that make up the total.
      var expenditureKeys = ["personnel", "operations", "capital"];
      var total = 0;
      var equipmentTotal = 0;
      var baseline = 0;
      var expenditureRows = expenditureKeys.map(function (key) {
        var lines = linesOf(key);
        var requested = sumOf(lines, function (line) { return lineRequest(key, line); }) + (key === "capital" ? fleetNextYearTotal : 0);
        if (key === "capital") equipmentTotal = requested;
        var base = useAdopted ? adopted[key] : sumOf(lines, function (line) { return parseRequestMoney(line.currentBudget); });
        var comparable = useAdopted || lines.some(function (line) { return !blank(line.currentBudget); });
        total += requested;
        baseline += base;
        return '<tr><th scope="row">' + escapeHtml(groupTitle(key)) + '</th><td class="num">' + (comparable ? requestMoney(base) : '—') + '</td><td class="num">' + requestMoney(requested) + '</td><td class="num">' + (comparable ? change(requested - base) : '—') + '</td></tr>';
      }).join("");
      var otherBudget = 0;
      var otherBudgetRows = Object.keys(adoptedOther).map(function (label) {
        otherBudget += adoptedOther[label];
        return '<tr><th scope="row">' + escapeHtml(label) + '</th><td class="num">' + requestMoney(adoptedOther[label]) + '</td><td class="num">—</td><td class="num">—</td></tr>';
      }).join("");
      var budgetTotal = baseline + otherBudget;

      var printFacts = requestFacts({ personnel: (sections.personnel || []).concat(submission.deletedPositions || []), capital: sections.capital || [], fleet: submission.fleet || [], total: total, base: useAdopted ? baseline : null, oneTime: oneTimeTotal(sections.operations || []), reductions: submission.reductions || null });
      var narrativeHtml = NARRATIVE_FIELDS.filter(function (field) {
        return !blank(narrative[field[0]]) || narrativeCalloutRows(narrativeCallouts(field[0], printFacts)).length;
      }).map(function (field) {
        var rows = narrativeCalloutRows(narrativeCallouts(field[0], printFacts));
        return '<section class="narrative"><h3>' + escapeHtml(field[1]) + '</h3>' +
          rows.map(function (row) {
            return '<p class="callouts">' + row.items.map(function (text) { return '<span class="callout">' + escapeHtml(text) + '</span>'; }).join("") + '</p>';
          }).join("") +
          (!blank(narrative[field[0]]) ? '<p>' + escapeHtml(narrative[field[0]]).replace(/\n/g, "<br>") + '</p>' : "") + '</section>';
      }).join("");
      var attachmentHtml = (submission.attachments || []).length ? '<p class="attachments"><b>Supporting files:</b> ' + submission.attachments.map(function (file) { return escapeHtml(file.name); }).join(", ") + '</p>' : "";
      var submittedAt = new Date(receipt.submittedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Chicago" });
      var cssString = function (value) { return '"' + String(value).replace(/["\\]/g, "\\$&").replace(/[\r\n]+/g, " ") + '"'; };

      var report = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + escapeHtml(department) + ' FY 2028 Budget Request Summary</title><style>' +
        `
        @page { size: letter landscape; margin: .5in .5in .6in;
          @bottom-left { content: ` + cssString(department + " · FY 2028 Budget Submission Summary") + `; font: 7.5pt Arial, Helvetica, sans-serif; color: #6b7c8c; }
          @bottom-right { content: "Page " counter(page) " of " counter(pages); font: 7.5pt Arial, Helvetica, sans-serif; color: #6b7c8c; } }
        * { box-sizing: border-box; }
        html, body, button, table { font-family: Arial, Helvetica, sans-serif; }
        body { font-size: 9pt; line-height: 1.4; color: #24344d; margin: 0; }
        header { border-top: 5px solid #003f28; padding: 12px 0 10px; border-bottom: 1px solid #dce6e0; display: flex; justify-content: space-between; align-items: flex-end; gap: 18px; }
        .brand { color: #006231; font-size: 8pt; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
        h1 { margin: 3px 0 0; color: #172033; font-size: 18pt; line-height: 1.2; font-weight: 700; }
        header p { margin: 2px 0 0; font-size: 10.5pt; }
        .submitted { text-align: right; font-size: 8.5pt; color: #52677a; white-space: nowrap; }
        .submitted b { display: block; color: #24344d; font-size: 9.5pt; }
        .submitted .version { display: block; margin-bottom: 4px; color: #24344d; font-weight: 700; }
        .stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 14px 0 4px; break-inside: avoid; }
        .stat { padding: 7px 11px; border: 1px solid #dce6e0; border-top: 3px solid #006231; background: #f4f7f5; }
        .stat span { color: #52677a; font-size: 7.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; }
        .stat b { display: block; color: #003f28; font-size: 15pt; line-height: 1.3; font-variant-numeric: tabular-nums; white-space: nowrap; }
        h2 { margin: 18px 0 6px; padding-left: 8px; border-left: 3px solid #b29a50; color: #172033; font-size: 12pt; line-height: 1.25; break-after: avoid; }
        h2 + .section-summary { margin: -2px 0 6px; }
        .section-summary { font-size: 8.5pt; color: #52677a; break-after: avoid; }
        .org-list { margin: 2px 0 0 0; padding-left: 14px; list-style: none; font-size: 8.5pt; }
        .report-section--org > .org-list { padding-left: 0; }
        .org-list li { margin: 2px 0; padding-left: 8px; border-left: 1.5px solid #c8d4cd; break-inside: avoid; }
        .org-list .org-person { color: #52677a; }
        table { width: 100%; border-collapse: collapse; }
        thead { display: table-header-group; }
        tfoot { display: table-row-group; }
        th, td { padding: 4px 7px; border-bottom: 1px solid #e3eae6; text-align: left; vertical-align: top; }
        thead th { background: #e9f1ec; color: #003f28; border-bottom: 1.5px solid #789485; font-size: 8pt; line-height: 1.25; vertical-align: bottom; }
        tbody th { font-weight: 700; color: #172033; }
        tfoot th, tfoot td { border-top: 1.5px solid #789485; border-bottom: 0; font-weight: 700; color: #172033; background: #f4f7f5; }
        tr, tbody { break-inside: avoid; }
        .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; width: 1%; }
        .nowrap { white-space: nowrap; width: 1%; }
        .text { overflow-wrap: break-word; }
        .comparison { margin-bottom: 4px; }
        .comparison th, .comparison td { padding: 5px 8px; }
        .comparison tbody tr:nth-child(even) { background: #f6f8f7; }
        .ledger { font-size: 8.5pt; line-height: 1.3; }
        .ledger > tbody:nth-of-type(even) { background: #f6f8f7; }
        .ledger .item td { padding-top: 1px; padding-left: 20px; color: #52677a; border-bottom-style: dotted; }
        .ledger--services .service th { padding-top: 7px; background: #f4f7f5; border-bottom: 0; }
        .ledger--services > tbody:nth-of-type(even) { background: transparent; }
        .service-desc { display: block; font-weight: 400; color: #52677a; }
        .ledger--services .measure td:first-child { padding-left: 18px; }
        .ledger--personnel tbody th { font-weight: 400; color: #24344d; white-space: nowrap; }
        .ledger tbody th.text:first-child { min-width: 2.2in; }
        .ledger--cip tbody th.text:first-child { min-width: 2.2in; }
        .ledger--fleet-years { width: auto; min-width: 4in; margin-bottom: 10px; }
        .note, .attachments { font-size: 8.5pt; color: #52677a; margin: 6px 0 0; }
        .narrative { margin: 8px 0 12px; }
        .narrative h3 { margin: 0 0 2px; color: #172033; font-size: 10pt; break-after: avoid; }
        .narrative p { margin: 0; orphans: 3; widows: 3; overflow-wrap: break-word; }
        .narrative p.callouts { display: flex; flex-wrap: wrap; gap: 4px; margin: 2px 0 4px; }
        .narrative .callout { padding: 2px 7px; border-left: 3px solid #006231; background: #eef6f1; font-weight: 700; font-size: 9pt; }
        .print-action { position: fixed; right: 18px; top: 18px; padding: 10px 16px; border: 0; border-radius: 999px; background: #006231; color: #fff; font-weight: 700; cursor: pointer; }
        @media screen { html { background: #e9eeeb; } body { width: 11in; margin: 24px auto; padding: .5in; background: #fff; box-shadow: 0 1px 6px rgba(0,0,0,.15); } }
        @media print { .print-action { display: none; } body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
        ` +
        '</style></head><body><button class="print-action" onclick="window.print()">Print / Save as PDF</button>' +
        '<header><div><div class="brand">Walton County · Board Departments</div><h1>' + escapeHtml(department) + '</h1><p>FY 2028 Budget Submission Summary</p></div>' +
          '<div class="submitted">' + (receipt.revision ? '<span class="version">Version ' + escapeHtml(String(receipt.revision)) + '</span>' : '') + 'Submitted<b>' + escapeHtml(submittedAt) + '</b></div></header>' +
        '<div class="stats"><div class="stat"><span>FY 2028 request</span><b>' + requestMoney(total) + '</b></div><div class="stat"><span>FY 2027 total budget</span><b>' + requestMoney(budgetTotal) + '</b></div><div class="stat"><span>Change</span><b>' + change(total - budgetTotal) + '</b></div></div>' +
        '<h2>Budget comparison</h2><table class="comparison"><thead><tr><th scope="col">Category</th><th scope="col" class="num">FY 2027 budget</th><th scope="col" class="num">FY 2028 request</th><th scope="col" class="num">Change</th></tr></thead>' +
          '<tbody>' + expenditureRows + otherBudgetRows + '</tbody>' +
          '<tfoot><tr><th scope="row">Total</th><td class="num">' + requestMoney(budgetTotal) + '</td><td class="num">' + requestMoney(total) + '</td><td class="num">' + change(total - budgetTotal) + '</td></tr></tfoot>' +
        '</table>' +
        '<h2>Department overview</h2>' + (narrativeHtml || '<p>No narrative information was included.</p>') + attachmentHtml + detailSections + '</body></html>';
      printWindow.document.open();
      printWindow.document.write(report);
      printWindow.document.close();
      window.setTimeout(function () { printWindow.focus(); printWindow.print(); }, 500);
    }
    function saveRequestDraft() {
      updateRequestTotal();
      try {
        localStorage.setItem(requestStorageKey, JSON.stringify(requestDraftData()));
      } catch (error) {
        requestForm.querySelector(".wc-request-save-status").textContent = "This browser could not save the draft. Keep this page open and try again.";
      }
    }
    // Personnel, operating, and contractual categories start from the FY 2027
    // final budget, one line per account, so departments edit amounts rather
    // than retyping their base budget.
    function baseRequestLines() {
      var groups = { personnel: {}, operations: {} };
      (requestDepartmentRows || []).forEach(function (row) {
        var amount = Number(row.FY2027_Proposed) || 0;
        var code = String(row.Object_Code || "").trim();
        if (!amount || !code) return;
        var type = String(row.Object_Type || "");
        var key = /^personnel/i.test(type) ? "personnel" : /^operating/i.test(type) ? "operations" : "";
        if (!key) return;
        var project = String(row.Project_Code || "").trim();
        var vendor = "";
        var id = code + "|" + project + "|" + vendor;
        var line = groups[key][id] || (groups[key][id] = { accountCode: code, accountName: String(row.Object_Name || "").trim(), projectCode: project, vendorName: vendor, currentBudget: 0, actual2025: 0, actualRows: [], contracts: [] });
        line.currentBudget += amount;
        // Current contracts start as items at their FY 2027 amount.
        if (String(row.Contract_Status || "").trim()) line.contracts.push(contractItem(row, amount));
        var actual = Number(row.FY2025_Actual) || 0;
        if (actual) { line.actual2025 += actual; line.actualRows.push(row); }
      });
      Object.keys(groups).forEach(function (key) {
        groups[key] = Object.keys(groups[key]).map(function (id) {
          var line = groups[key][id];
          line.currentBudget = (Math.round(line.currentBudget * 100) / 100).toFixed(2);
          line.actual2025 = (Math.round(line.actual2025 * 100) / 100).toFixed(2);
          // One source row: link straight to its FY 2025 transactions.
          line.actualHref = line.actualRows.length === 1 && budgetApi && typeof budgetApi.getExpenseTransactionHref === "function"
            ? budgetApi.getExpenseTransactionHref(line.actualRows[0], 2025) || "" : "";
          delete line.actualRows;
          if (key === "operations") { line.items = line.contracts; line.contractsSeeded = "1"; }
          delete line.contracts;
          line.amount = line.currentBudget;
          // Budgeted accounts start with no items: the request is built
          // from what the department itemizes.
          if (key === "operations") line.base = "1";
          return line;
        }).sort(function (a, b) { return a.accountCode.localeCompare(b.accountCode) || a.projectCode.localeCompare(b.projectCode); });
      });
      return groups;
    }
    function basePositionLines() {
      // Pages that combine several offices (e.g. Tourism Administration)
      // list positions from every office in their staffing.
      var lookup = budgetApi && typeof budgetApi.getDepartmentPositionCosts === "function" ? budgetApi.getDepartmentPositionCosts : null;
      var costs = lookup ? (requestOffice ? lookup("Tourism " + requestOffice) || lookup(requestOffice) : lookup(departmentName)) : null;
      var officeNames = budgetApi && typeof budgetApi.getDepartmentStaffing === "function"
        ? Array.from(new Set((budgetApi.getDepartmentStaffing(departmentName) || []).map(function (row) { return String(row.Dept_Name || "").trim(); }).filter(Boolean)))
        : [];
      if (lookup && !requestOffice && officeNames.length > 1) {
        var seen = {};
        var merged = { positions: [], uncosted: [], seasonal: null, unemployment: 0 };
        officeNames.forEach(function (office) {
          var part = lookup(office);
          if (!part) return;
          part.positions.forEach(function (position) { if (!seen[position.positionId]) { seen[position.positionId] = true; merged.positions.push(position); } });
          merged.uncosted = merged.uncosted.concat(part.uncosted || []);
          if (part.seasonal) merged.seasonal = { salary: (merged.seasonal ? merged.seasonal.salary : 0) + part.seasonal.salary, benefits: (merged.seasonal ? merged.seasonal.benefits : 0) + part.seasonal.benefits };
          merged.unemployment += part.unemployment || 0;
        });
        if (merged.positions.length) costs = merged;
      }
      if (!costs || !costs.positions.length) {
        // No position detail: fall back to the personnel accounts.
        return baseRequestLines().personnel.map(function (line) {
          return { positionTitle: line.accountName + " (" + line.accountCode + ")", status: "Other pay", currentBudget: line.currentBudget, salary: line.currentBudget, benefits: "" };
        });
      }
      var money = function (value) { return String(Math.round(Number(value) || 0)); };
      var positionDetails = function (position) {
        var history = Object.assign({}, position.salaryHistory || {});
        if (history["2027"] == null) history["2027"] = Math.round(Number(position.salary) || 0);
        return {
          incumbent: position.incumbent || "", healthPlan: position.healthPlan || "", coverage: position.coverage || "",
          pensionPlan: position.pensionPlan || "", riskCode: position.riskCode || "", hourlyWage: String(position.hourlyWage || ""),
          standardHours: String(position.standardHours || ""), allocation: String(position.allocation == null ? "" : position.allocation),
          fund: position.fund || "", positionNumber: position.positionNumber || "", salaryHistory: JSON.stringify(history)
        };
      };
      // Overtime is its own line below, so it comes out of each position.
      // budgetedSalary keeps the figure drafts used before that.
      var overtime = { salary: 0, benefits: 0 };
      var withoutOvertime = function (position) {
        var share = position.overtimeShare || 0;
        if (!share) return Object.assign({ budgetedSalary: position.salary }, position);
        overtime.salary += share;
        overtime.benefits += share * (position.salaryRate || 0);
        return Object.assign({}, position, { budgetedSalary: position.salary, salary: position.salary - share, benefits: position.benefits - share * (position.salaryRate || 0) });
      };
      var rows = costs.positions.map(withoutOvertime).map(function (position) { return Object.assign(positionLine(position), positionDetails(position), { budgetedSalary: money(position.budgetedSalary) }); })
        .sort(function (a, b) { return a.positionTitle.localeCompare(b.positionTitle); });
      function positionLine(position) {
        // FY 2027 cost is the rounded salary plus benefits, so an untouched row
        // never shows a one-cent "change".
        var fixedBenefits = Number(money(position.benefits)) - (position.salaryRate || 0) * Number(money(position.salary));
        // Benefits recompute to whole dollars; keep the flat part exact so an
        // untouched salary reproduces the FY 2027 benefits.
        if (position.notBudgeted) return { salaryRate: String(position.salaryRate || 0), fixedBenefits: fixedBenefits.toFixed(4), positionTitle: position.title, positionId: String(position.positionId), status: "Vacant - eliminate", fte: "0", fteNote: "Not in the FY 2027 budgeted positions", currentBudget: "0", salary: money(position.salary), benefits: money(position.benefits) };
        return { salaryRate: String(position.salaryRate || 0), fixedBenefits: fixedBenefits.toFixed(4), positionTitle: position.title, positionId: String(position.positionId), status: position.notBudgeted ? "Vacant - eliminate" : "", fte: String(position.fte), fteNote: position.fteCountedElsewhere ? "FTE counted in another department" : position.notBudgeted ? "Not in the FY 2027 budgeted positions" : position.costElsewhere ? "Cost budgeted in another department" : "", currentBudget: money(Number(money(position.salary)) + Number(money(position.benefits))), salary: money(position.salary), benefits: money(position.benefits) };
      }
      // Budgeted positions the cost roster doesn't list yet: priced like the
      // same title's other positions so the sheet's FTE matches the budget.
      (costs.uncosted || []).forEach(function (missing) {
        var peers = costs.positions.filter(function (position) { return position.title.toLowerCase() === missing.title.toLowerCase(); });
        var average = function (name) { return peers.length ? peers.reduce(function (sum, position) { return sum + position[name]; }, 0) / peers.length : 0; };
        var rate = average("salaryRate");
        var whole = Math.ceil(missing.fte);
        for (var unit = 0; unit < whole; unit++) {
          var fte = Math.min(1, Math.round((missing.fte - unit) * 100) / 100);
          var salary = Math.round(average("salary") * fte);
          var benefits = Math.round(average("benefits") * fte);
          rows.push({ positionTitle: missing.title, status: "", fte: String(fte), fteNote: "Budgeted FY 2027 position not yet in the position cost roster; cost estimated from the same title", currentBudget: String(salary + benefits), salary: String(salary), benefits: String(benefits), salaryRate: String(rate), fixedBenefits: (benefits - rate * salary).toFixed(4) });
        }
      });
      rows.sort(function (a, b) { return a.positionTitle.localeCompare(b.positionTitle); });
      if (Math.round(overtime.salary)) {
        rows.push({ positionTitle: "Overtime", status: "Other pay", fte: "", currentBudget: money(Number(money(overtime.salary)) + Number(money(overtime.benefits))), salary: money(overtime.salary), benefits: money(overtime.benefits),
          salaryRate: (overtime.benefits / overtime.salary).toFixed(6), fixedBenefits: "0" });
      }
      if (costs.seasonal && (costs.seasonal.salary || costs.seasonal.benefits)) {
        rows.push({ positionTitle: "Seasonal and temporary pay", status: "Other pay", fte: "", currentBudget: money(costs.seasonal.salary + costs.seasonal.benefits), salary: money(costs.seasonal.salary), benefits: money(costs.seasonal.benefits) });
      }
      if (costs.unemployment) rows.push({ positionTitle: "Unemployment compensation", status: "Other pay", fte: "", currentBudget: money(costs.unemployment), salary: money(costs.unemployment), benefits: "" });
      return rows;
    }
    function baseServiceLines() {
      return Array.from(services.querySelectorAll(".wc-dept-service-block")).map(function (block) {
        var title = block.querySelector(".wc-dept-service-head h2, h2, h3");
        var description = block.querySelector(".wc-dept-service-head p");
        var items = Array.from(block.querySelectorAll("tbody tr")).map(function (row) {
          var cell = function (selector) { var el = row.querySelector(selector); return el ? el.textContent.trim().replace(/\s+/g, " ") : ""; };
          return { measure: cell("th"), actual2025: cell('[data-label="2025"]'), actual2026: "", target2027: cell(".is-target"), target2028: "", notes: "" };
        }).filter(function (item) { return item.measure; });
        return { service: title ? title.textContent.trim() : "", description: description ? description.textContent.trim() : "", items: items };
      }).filter(function (line) { return line.service; });
    }
    // Lifeguard services and beach safety have no revenue lines of their own:
    // Tourist Development Tax funds what the expense request needs.
    function programRevenueLines() {
      var budget = (requestDepartmentRows || []).reduce(function (sum, row) { return sum + (Number(row.FY2027_Proposed) || 0); }, 0);
      return [{ base: "1", allocated: "1", revenueCode: "312120", revenueName: "Tourist Development Taxes", actual2025: "", actualHref: "",
        currentBudget: budget.toFixed(2), amount: budget.toFixed(2) }];
    }
    function fillProgramRevenue() {
      if (!PROGRAM_PAGE_RE.test(location.pathname)) return;
      if (requested.querySelector('[data-request-group="revenue"] .wc-request-line')) return;
      programRevenueLines().forEach(function (line) { addRequestLine("revenue", line, true); });
    }
    function baseRevenueLines() {
      if (PROGRAM_PAGE_RE.test(location.pathname)) return programRevenueLines();
      var rows = budgetApi && typeof budgetApi.getDepartmentRevenues === "function" ? budgetApi.getDepartmentRevenues(departmentName) || [] : [];
      if (requestOffice) rows = rows.filter(function (row) { return String(row.Dept_Name || "").trim() === requestOffice; });
      var byCode = {};
      rows.forEach(function (row) {
        var code = String(row.Revenue_Code || "").trim();
        var actual = Math.abs(Number(row.FY2025_Actual) || 0);
        var budget = Math.abs(Number(row.FY2027_Proposed) || 0);
        if (!code || (!actual && !budget)) return;
        var allocated = typeof budgetApi.isAllocatedRevenueRow === "function" && budgetApi.isAllocatedRevenueRow(row);
        var line = byCode[code] || (byCode[code] = { base: "1", allocated: allocated ? "1" : "", revenueCode: code, revenueName: String(row.Revenue_Name || "").trim(), actual2025: 0, currentBudget: 0, actualRows: [] });
        // Allocated revenue's actuals are countywide, not this department's.
        if (!allocated) { line.actual2025 += actual; if (actual) line.actualRows.push(row); }
        line.currentBudget += budget;
      });
      return Object.keys(byCode).sort().map(function (code) {
        var line = byCode[code];
        line.actual2025 = line.allocated ? "" : line.actual2025.toFixed(2);
        // Department-collected revenue: the FY 2025 actual opens its transactions.
        line.actualHref = !line.allocated && line.actualRows.length === 1 && budgetApi && typeof budgetApi.getRevenueTransactionHref === "function"
          ? budgetApi.getRevenueTransactionHref(line.actualRows[0], 2025) || "" : "";
        delete line.actualRows;
        line.currentBudget = line.currentBudget.toFixed(2);
        line.amount = line.currentBudget;
        return line;
      });
    }
    // FY 2028 indirect administrative fees, from Schedule A of the full cost
    // allocation plan based on FY 2025 actual costs. Departments outside the
    // General Fund pay the expense (account 549006); the departments that
    // provide the services get the same total as revenue (account 369901).
    // Each side adds up to $4,395,813, so update both together.
    var INDIRECT_FEE_PLAN = "FY 2025 Full Cost Allocation Plan";
    var INDIRECT_FEE_EXPENSE = {
      "11141000": 1061834, // Tourism Administration
      "11141010": 866912,  // Beach Operations
      "11141090": 277218,  // Beach Tram
      "11141060": 208628,  // Marketing, with Shoulder Season
      "11141030": 130785,  // Sales and Visitors Center
      "11141040": 70639,   // Communications
      "11141100": 10359,   // North Walton Tourist Development Tax
      "10326000": 778779,  // Building Department
      "11242000": 694616,  // Solid Waste
      "10528000": 296043   // Mosquito Control
    };
    var INDIRECT_FEE_REVENUE = {
      "board-of-county-commissioners": 2129642,
      "office-of-management-and-budget": 720711,
      "county-administration": 443617,
      "human-resources": 323360,
      "building-construction-and-maintenance": 285532,
      "purchasing": 234114,
      "office-of-the-county-attorney": 139265,
      "geographic-info-systems": 119572
    };
    // Starts each position from the employee records: filled positions get
    // their current pay and position number, and open ones say so. Runs once
    // per position. Rows a department has already changed keep its entries,
    // and submitted requests are left as sent.
    var employeePositions = null, requestEmployees = {};
    function loadEmployeePositions() {
      if (ombEntryMode) return;
      fetch(EMPLOYEE_POSITIONS_URL).then(function (response) { return response.ok ? response.json() : null; }).catch(function () { return null; })
        .then(function (data) { employeePositions = data; applyEmployeePositions(); });
    }
    function applyEmployeePositions() {
      if (!employeePositions || sharedSubmitted || ombEntryMode) return;
      var asOf = new Date(employeePositions.asOf + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      var payNote = "Pay updated from employee records as of " + asOf;
      var departmentCodes = (requestDepartmentRows || []).map(function (row) { return String(row.Dept_Code || "").trim(); });
      var rows = function () { return Array.from(requested.querySelectorAll('[data-request-group="personnel"] .wc-request-line')); };
      if (!rows().length) return;
      var starting = {};
      var keyOf = function (id, title) { return id ? "id:" + id : "title:" + title; };
      basePositionLines().forEach(function (line) { starting[keyOf(line.positionId, line.positionTitle)] = line; });
      rows().forEach(function (row) {
        var id = positionRowValue(row, "positionId"), title = positionRowValue(row, "positionTitle");
        var record = id ? employeePositions.positions[id] || employeePositions.added.find(function (person, index) { return id === "employee-" + person.org + "-" + index; }) : employeePositions.uncosted[title];
        // The employee's name and number (used as the position number), from
        // the budget sheet. Earlier drafts saved the job code as the number.
        var employee = requestEmployees[id || title];
        var savedNumber = positionRowValue(row, "positionNumber");
        if (record && record.job && savedNumber === record.job) setPositionRowValue(row, "positionNumber", savedNumber = "");
        if (employee && !savedNumber) setPositionRowValue(row, "positionNumber", employee.number);
        nameEmployee(row, employee);
        if (positionRowValue(row, "employeeRecords")) return;
        var start = starting[keyOf(id, title)];
        if (!record || !start) return;
        setPositionRowValue(row, "employeeRecords", record.filled ? "filled" : "open");
        // Overtime moved to its own line, so older drafts take the lower
        // FY 2027 cost and, unless the department entered one, the new salary.
        var entered = Math.round(parseRequestMoney(positionRowValue(row, "salary")));
        var salaryUntouched = [start.salary, start.budgetedSalary].some(function (value) { return entered === Math.round(parseRequestMoney(value)); });
        if (id) {
          setPositionRowValue(row, "currentBudget", start.currentBudget);
          setPositionRowValue(row, "fixedBenefits", start.fixedBenefits);
        }
        if (record.filled && positionRowValue(row, "status") === (start.status || "")) {
          setPositionRowValue(row, "status", "Filled");
          if (record.title) setPositionRowValue(row, "positionTitle", record.title);
        }
        var filled = positionRowValue(row, "status") === "Filled";
        if (salaryUntouched) setPositionRowValue(row, "salary", formatRequestMoney(filled && record.salary || start.salary, true));
        syncRequestSheetRow(row);
        nameEmployee(row, employee);
        var justification = positionRowField(row, "justification");
        if (filled && salaryUntouched && justification.required && !justification.value) justification.value = payNote;
      });
      // Drafts started before overtime had its own line.
      if (starting["title:Overtime"] && !positionDeleted("", "Overtime") && !rows().some(function (row) { return positionRowValue(row, "positionTitle") === "Overtime"; })) addRequestLine("personnel", starting["title:Overtime"], true);
      // Employees with no FY 2027 budgeted position.
      employeePositions.added.forEach(function (person, index) {
        var id = "employee-" + person.org + "-" + index;
        if (departmentCodes.indexOf(person.org) < 0 || positionDeleted(id, person.title) || rows().some(function (row) { return positionRowValue(row, "positionId") === id; })) return;
        addRequestLine("personnel", Object.assign(averagePositionBenefits(), { base: "1", positionId: id, positionTitle: person.title, status: "Filled", fte: "1",
          positionNumber: (requestEmployees[id] || {}).number || "", incumbent: (requestEmployees[id] || {}).name || "", currentBudget: "0", salary: String(person.salary), employeeRecords: "filled",
          justification: "On the payroll as of " + asOf + "; not in the FY 2027 budget" }), true);
      });
      rows().forEach(markOpenPosition);
      updateRequestTotal();
    }
    // Fills a blank incumbent on a filled position; a name already there stays.
    function nameEmployee(row, employee) {
      if (employee && employee.name && positionRowValue(row, "status") === "Filled" && !positionRowValue(row, "incumbent").trim()) setPositionRowValue(row, "incumbent", employee.name);
    }
    // An open position still needs the department's choice of vacancy status.
    function markOpenPosition(row) {
      var incumbent = positionRowField(row, "incumbent");
      if (incumbent && positionRowValue(row, "employeeRecords") === "open") incumbent.placeholder = "No current employee";
    }
    // Puts the plan's amount on a request's indirect fee line, in a new
    // request or a draft started earlier. Submitted requests are left as sent.
    function applyIndirectFees() {
      var replaceLine = function (groupKey, codeField, code, values) {
        var rows = Array.from(requested.querySelectorAll('[data-request-group="' + groupKey + '"] .wc-request-line'));
        var row = rows.find(function (line) { return line.querySelector('.wc-request-parent [data-field="' + codeField + '"]').value.trim() === code; });
        if (!row) return;
        var line = {};
        row.querySelectorAll(".wc-request-parent [data-field]").forEach(function (input) { line[input.dataset.field] = input.value; });
        var next = row.nextElementSibling;
        var parent = row.parentNode;
        row.remove();
        addRequestLine(groupKey, Object.assign(line, values, { indirect: "1" }), true);
        var lines = requested.querySelectorAll('[data-request-group="' + groupKey + '"] .wc-request-line');
        if (next) parent.insertBefore(lines[lines.length - 1], next);
      };
      var charged = (requestDepartmentRows || []).find(function (row) { return String(row.Object_Code || "").trim() === "549006" && INDIRECT_FEE_EXPENSE[String(row.Dept_Code || "").trim()]; });
      if (charged && !ombEntryMode) {
        var fee = INDIRECT_FEE_EXPENSE[String(charged.Dept_Code).trim()];
        replaceLine("operations", "accountCode", "549006", { amount: fee.toFixed(2),
          items: [{ description: "Indirect administrative fees", vendorName: "", amount: fee.toFixed(2), notes: "Set by the " + INDIRECT_FEE_PLAN }] });
      }
      var share = INDIRECT_FEE_REVENUE[departmentSlug];
      if (share) replaceLine("revenue", "revenueCode", "369901", { allocated: "", amount: share.toFixed(2), justification: "Set by the " + INDIRECT_FEE_PLAN + "." });
    }
    // OMB Budget Entry: one line per account in the FY 2027 budget. The
    // FY 2028 amount starts blank so every account is entered on purpose.
    function baseAccountLines() {
      var lines = {};
      var category = function (type) {
        type = String(type || "");
        return /^personnel/i.test(type) ? "Personnel" : /^operating/i.test(type) ? "Operating" : /^capital/i.test(type) ? "Capital"
          : /grant|aid/i.test(type) ? "Grants & Aids" : /transfer/i.test(type) ? "Transfers" : "Other";
      };
      (requestDepartmentRows || []).forEach(function (row) {
        var budget = Number(row.FY2027_Proposed) || 0;
        var code = String(row.Object_Code || "").trim();
        if (!budget || !code) return;
        var project = String(row.Project_Code || "").trim();
        var id = code + "|" + project;
        var line = lines[id] || (lines[id] = { base: "1", category: category(row.Object_Type), accountCode: code, accountName: String(row.Object_Name || "").trim(), projectCode: project, actual2025: 0, currentBudget: 0, amount: "", actualRows: [] });
        line.currentBudget += budget;
        var actual = Number(row.FY2025_Actual) || 0;
        if (actual) { line.actual2025 += actual; line.actualRows.push(row); }
      });
      var order = ["Personnel", "Operating", "Capital", "Grants & Aids", "Transfers", "Other"];
      return Object.keys(lines).map(function (id) {
        var line = lines[id];
        line.currentBudget = (Math.round(line.currentBudget * 100) / 100).toFixed(2);
        line.actual2025 = (Math.round(line.actual2025 * 100) / 100).toFixed(2);
        line.actualHref = line.actualRows.length === 1 && budgetApi && typeof budgetApi.getExpenseTransactionHref === "function" ? budgetApi.getExpenseTransactionHref(line.actualRows[0], 2025) || "" : "";
        delete line.actualRows;
        return line;
      }).sort(function (a, b) { return order.indexOf(a.category) - order.indexOf(b.category) || a.accountCode.localeCompare(b.accountCode) || a.projectCode.localeCompare(b.projectCode); });
    }
    function loadOmbRevenueLines() {
      baseRevenueLines().forEach(function (line) { if (!line.allocated) line.amount = ""; addRequestLine("revenue", line, true); });
    }
    // OMB entries saved before Revenue was added have no revenue section;
    // start it from the FY 2027 revenue sources.
    function fillMissingOmbSections(sections) {
      if (ombEntryMode && !(sections && sections.revenue)) loadOmbRevenueLines();
    }
    function loadBaseRequestLines() {
      if (ombEntryMode) {
        baseAccountLines().forEach(function (line) { addRequestLine("accounts", line, true); });
        // Estimates start blank too (allocated revenue is still assigned).
        loadOmbRevenueLines();
        return;
      }
      loadNarrativeDefaults();
      var base = baseRequestLines();
      base.revenue = baseRevenueLines();
      base.personnel = basePositionLines().map(function (line) { return Object.assign({ base: "1" }, line); });
      base.services = baseServiceLines();
      Object.keys(base).forEach(function (key) {
        base[key].forEach(function (line) { addRequestLine(key, line, true); });
      });
    }
    // Budgeted positions can't be deleted, but drafts saved before that rule
    // may be missing some. Put any missing ones back in their usual order.
    function contractItem(row, amount) {
      var number = String(row.Contract_No || "").trim();
      return {
        description: String(row.Note || row.Project_Name || row.Object_Name || "Contracted service").trim(),
        vendorName: String(row.Vendor || "").trim(),
        amount: (Math.round(amount * 100) / 100).toFixed(2),
        notes: "Current contract" + (number ? " " + number : "") + (String(row.Contract_Status || "").trim() ? " (" + String(row.Contract_Status).trim() + ")" : "")
      };
    }
    // Drafts saved before contracts were preloaded get each account's
    // current contracts once (accounts that already have items are left
    // alone); the account is then marked so removed items stay removed.
    function seedContractItems() {
      var base = {};
      (baseRequestLines().operations || []).forEach(function (line) { base[line.accountCode + "|" + line.projectCode] = line; });
      var changed = false;
      requested.querySelectorAll('[data-request-group="operations"] .wc-request-line').forEach(function (body) {
        var parent = body.querySelector(".wc-request-parent");
        var value = function (name) { var input = parent.querySelector('[data-field="' + name + '"]'); return input ? input.value.trim() : ""; };
        if (value("contractsSeeded")) return;
        var line = base[value("accountCode") + "|" + value("projectCode")];
        if (!line) return;
        if (!body.querySelector(".wc-request-subline") && line.items.length) {
          body.insertAdjacentHTML("beforeend", line.items.map(function (item) { return requestSheetChildHtml("operations", item); }).join(""));
        }
        var flag = document.createElement("input");
        flag.type = "hidden"; flag.dataset.field = "contractsSeeded"; flag.value = "1";
        parent.querySelector(".wc-request-sheet-actions").appendChild(flag);
        syncRequestSheetRow(body);
        changed = true;
      });
      if (changed) { updateRequestTotal(); saveRequestDraft(true); }
    }
    function restoreMissingPositions() {
      var keyOf = function (line) { return line.positionId ? "id:" + line.positionId : "title:" + line.positionTitle; };
      var rowKey = function (row) {
        var id = row.querySelector('.wc-request-parent [data-field="positionId"]');
        var title = row.querySelector('.wc-request-parent [data-field="positionTitle"]');
        return id && id.value ? "id:" + id.value : "title:" + (title ? title.value : "");
      };
      var container = function () { return requested.querySelectorAll('[data-request-group="personnel"] .wc-request-line'); };
      var present = {};
      container().forEach(function (row) { present[rowKey(row)] = row; });
      var lines = basePositionLines().filter(function (line) { return !positionDeleted(line.positionId, line.positionTitle); });
      var restored = 0;
      lines.forEach(function (line, index) {
        var existing = present[keyOf(line)];
        if (existing) {
          // Drafts saved before the position editor lack the workforce
          // details; fill any that are blank.
          ["incumbent"].concat(POSITION_DETAIL_FIELDS).forEach(function (name) {
            if (line[name] && !positionRowValue(existing, name)) setPositionRowValue(existing, name, line[name]);
          });
          return;
        }
        addRequestLine("personnel", Object.assign({ base: "1" }, line), true);
        var rows = container();
        var added = rows[rows.length - 1];
        // Place it before the next budgeted position that is still there.
        for (var next = index + 1; next < lines.length; next++) {
          var anchor = present[keyOf(lines[next])];
          if (anchor) { anchor.parentNode.insertBefore(added, anchor); break; }
        }
        present[keyOf(line)] = added;
        restored++;
      });
      if (restored) { updateRequestTotal(); saveRequestDraft(true); }
    }
    var restoredDraft = false;
    try {
      var savedRequest = JSON.parse(localStorage.getItem(requestStorageKey) || "null");
      if (savedRequest) {
        restoredDraft = true;
        requested.querySelectorAll("[data-narrative]").forEach(function (input) { input.value = (savedRequest.narrative || {})[input.dataset.narrative] || ""; });
        requestForm.querySelectorAll(".wc-request-section:not([data-request-group]) [data-field]").forEach(function (input) { input.value = savedRequest.request?.[input.dataset.field] || ""; });
        requestGroups.forEach(function (group) {
          (savedRequest.sections?.[group.key] || []).forEach(function (line) { addRequestLine(group.key, line, true); });
        });
        fillMissingOmbSections(savedRequest.sections);
        setCraValues(savedRequest.cra);
        setFleetChoices(savedRequest.fleet);
        setOrgChartLinks(savedRequest.orgChart);
        savedCipPast = savedRequest.cipPast || [];
        deletedPositions = savedRequest.deletedPositions || [];
        renderDeletedPositions();
        (savedRequest.reviewed || []).forEach(function (key) { reviewedGroups[key] = true; });
      }
    } catch (error) {}
    if (!restoredDraft) { loadBaseRequestLines(); if (!ombEntryMode) loadBaseCipLines(); } else if (!ombEntryMode) { restoreMissingPositions(); seedContractItems(); loadBaseCipLines(true); fillProgramRevenue(); }
    applyIndirectFees();
    loadEmployeePositions();
    applyCraFormula();
    loadFleetUnits();
    // Keep the page behind an open request popup from scrolling.
    new MutationObserver(function () {
      document.documentElement.classList.toggle("wc-modal-open", !!requested.querySelector("dialog[open]"));
    }).observe(requested, { subtree: true, attributes: true, attributeFilter: ["open"] });
    // The transaction popup is a page-level overlay; native <dialog>s sit in
    // the top layer above it, so move it into the open request dialog while
    // it's showing and back to <body> when it closes.
    // (Window capture: budget-data.js's own capture listener opens the
    // overlay and stops propagation, so a listener on the form never runs.)
    window.addEventListener("click", function (event) {
      var transactionLink = event.target.closest && event.target.closest('a[href*="transactions.html"]');
      var hostDialog = transactionLink && requested.contains(transactionLink) && transactionLink.closest("dialog[open]");
      var overlay = hostDialog && document.querySelector(".wc-transaction-popup-modal");
      if (!overlay || overlay.hidden || overlay.parentElement === hostDialog) return;
      hostDialog.appendChild(overlay);
      var restore = new MutationObserver(function () {
        if (!overlay.hidden) return;
        restore.disconnect();
        document.body.appendChild(overlay);
      });
      restore.observe(overlay, { attributes: true, attributeFilter: ["hidden"] });
    }, true);
    requested.addEventListener("click", function (event) {
      var openGroupButton = event.target.closest("[data-open-request-group]");
      var addButton = event.target.closest("[data-add-request-line]");
      var removeButton = event.target.closest("[data-remove-request-line]");
      var actionButton = event.target.closest("[data-request-action]");
      if (openGroupButton) {
        var categoryDialog = requested.querySelector('[data-request-group="' + openGroupButton.dataset.openRequestGroup + '"] .wc-request-dialog');
        if (!categoryDialog.open) categoryDialog.showModal();
        autogrowAll(categoryDialog);
        return;
      }
      var cipDetailsButton = event.target.closest('.wc-request-sheet--cip .wc-request-parent [data-field="project"]');
      if (cipDetailsButton) { openCipEditor(cipDetailsButton.closest(".wc-request-line")); return; }
      if (event.target.closest("[data-cip-save]")) { saveCipEditor(); return; }
      var positionCell = event.target.closest('.wc-request-sheet--personnel .wc-request-parent [data-field="positionTitle"], .wc-request-sheet--personnel .wc-request-parent [data-field="incumbent"]');
      if (positionCell) { openPositionEditor(positionCell.closest(".wc-request-line")); return; }
      if (event.target.closest(".wc-cost-explain")) { event.target.closest(".wc-cost-explain").focus(); return; }
      if (event.target.closest("[data-pos-save]")) { savePositionEditor(); return; }
      var bulletButton = event.target.closest("[data-bullet-toggle]");
      if (bulletButton) { toggleBullets(bulletButton.closest(".wc-narrative-field").querySelector("textarea")); return; }
      var fleetOpen = event.target.closest("[data-fleet-open]");
      if (fleetOpen) { openAssetEditor(fleetOpen.dataset.fleetOpen); return; }
      if (event.target.closest("[data-asset-save]")) { saveAssetEditor(); return; }
      if (event.target.closest("[data-asset-cancel]")) { requested.querySelector(".wc-asset-editor").close(); assetEditorUnit = null; return; }
      if (event.target.closest("[data-pos-cancel]")) { closePositionEditor(); return; }
      if (event.target.closest("[data-pos-remove]")) {
        var removedPosition = positionEditorRow;
        requested.querySelector(".wc-position-editor").close();
        positionEditorRow = null;
        if (removedPosition) deletePosition(removedPosition);
        return;
      }
      if (event.target.closest('[data-add-request-line="personnel"]')) {
        addRequestLine("personnel", null, true);
        var newPositions = requested.querySelectorAll('[data-request-group="personnel"] .wc-request-line');
        openPositionEditor(newPositions[newPositions.length - 1]);
        return;
      }
      if (event.target.closest("[data-open-cip-past]")) { renderCipPast(); requested.querySelector(".wc-cip-past").showModal(); return; }
      var pastSort = event.target.closest("[data-cip-past-sort]");
      if (pastSort) {
        var sortKey = pastSort.dataset.cipPastSort;
        cipPastSort = { key: sortKey, dir: cipPastSort.key === sortKey ? -cipPastSort.dir : (sortKey === "cost" ? -1 : 1) };
        renderCipPast();
        return;
      }
      if (event.target.closest("[data-cip-past-close]")) { requested.querySelector(".wc-cip-past").close(); return; }
      var pastOpen = event.target.closest("[data-cip-past-open]");
      if (pastOpen) { openCipEditor(cipPastRow(cipPastRecords[Number(pastOpen.dataset.cipPastOpen)])); return; }
      if (event.target.closest("[data-cip-cancel]")) {
        requested.querySelector(".wc-cip-editor").close();
        if (cipEditorRow && !cipEditorRow.querySelector('.wc-request-parent [data-field="base"]') && !cipEditorRow.querySelector('.wc-request-parent [data-field="project"]').value.trim()) {
          cipEditorRow.remove();
          saveRequestDraft(true);
        }
        cipEditorRow = null;
        return;
      }
      var addCipButton = event.target.closest('[data-add-request-line="cip"]');
      if (addCipButton) {
        addRequestLine("cip");
        var newCipRows = requested.querySelectorAll('[data-request-group="cip"] .wc-request-line');
        openCipEditor(newCipRows[newCipRows.length - 1]);
        return;
      }
      var statusChip = event.target.closest("[data-group-status]");
      if (statusChip && !statusChip.disabled) {
        var chipKey = statusChip.dataset.groupStatus;
        var chipItems = requestChecklist().filter(function (item) { return item.group === chipKey; });
        if (chipItems.length) showRequestChecklist(chipItems, group_title(chipKey));
        return;
      }
      var checklistGo = event.target.closest("[data-checklist-go]");
      if (checklistGo) {
        requested.querySelector(".wc-request-checklist").close();
        var goDialog = requested.querySelector('[data-request-group="' + checklistGo.dataset.checklistGo + '"] .wc-request-dialog');
        if (goDialog) {
          if (!goDialog.open) goDialog.showModal();
          var goField = goDialog.querySelector(":invalid");
          if (goField) { goField.focus(); goField.reportValidity(); }
        }
        return;
      }
      var openFile = event.target.closest("[data-open-attachment]");
      if (openFile) { openAttachment(requestAttachments[Number(openFile.dataset.openAttachment)]); return; }
      var removeAttachment = event.target.closest("[data-remove-attachment]");
      if (removeAttachment) {
        removeAttachmentFile(requestAttachments[Number(removeAttachment.dataset.removeAttachment)]);
        return;
      }
      var addSubButton = event.target.closest("[data-add-request-subline]");
      var removeSubButton = event.target.closest("[data-remove-request-subline]");
      var historyToggle = event.target.closest("[data-history-toggle]");
      if (event.target.closest("[data-request-progress]")) {
        var progressItems = requestChecklist();
        if (progressItems.length) showRequestChecklist(progressItems);
        return;
      }
      if (historyToggle) {
        var historyTable = historyToggle.closest("dialog").querySelector(".wc-request-sheet");
        var showHistory = !historyTable.classList.contains("is-history");
        historyTable.classList.toggle("is-history", showHistory);
        historyToggle.setAttribute("aria-pressed", String(showHistory));
        historyToggle.textContent = showHistory ? "Hide FY 2020–2024 actuals" : "Show FY 2020–2024 actuals";
        applyActualHistory();
        return;
      }
      if (addSubButton) {
        var subBody = addSubButton.closest(".wc-request-line");
        subBody.insertAdjacentHTML("beforeend", requestSheetChildHtml(addSubButton.dataset.addRequestSubline, null));
        syncRequestSheetRow(subBody);
        subBody.lastElementChild.querySelector("input").focus();
        saveRequestDraft();
        return;
      }
      if (removeSubButton) {
        var parentBody = removeSubButton.closest(".wc-request-line");
        removeSubButton.closest("tr").remove();
        syncRequestSheetRow(parentBody);
        saveRequestDraft();
        return;
      }
      if (addButton) { addRequestLine(addButton.dataset.addRequestLine); saveRequestDraft(); }
      var restoreButton = event.target.closest("[data-restore-position]");
      if (restoreButton) { restorePosition(Number(restoreButton.dataset.restorePosition)); return; }
      if (removeButton && removeButton.closest('[data-request-group="personnel"]')) deletePosition(removeButton.closest(".wc-request-line"));
      else if (removeButton) { removeButton.closest(".wc-request-line").remove(); saveRequestDraft(); }
      if (!actionButton) return;
      if (actionButton.dataset.requestAction === "close-group") {
        var closingGroup = actionButton.closest("[data-request-group]");
        if (closingGroup && actionButton.classList.contains("wc-request-primary") && !reviewedGroups[closingGroup.dataset.requestGroup]) {
          reviewedGroups[closingGroup.dataset.requestGroup] = true;
          updateRequestTotal();
          saveRequestDraft();
        }
        actionButton.closest("dialog").close();
      }
      if (actionButton.dataset.requestAction === "review") {
        var remaining = requestChecklist();
        if (remaining.length) {
          showRequestChecklist(remaining);
          return;
        }
        requested.querySelector("[data-request-review-summary]").innerHTML = '<dl><div><dt>Department</dt><dd>' + escapeHtml((requestOffice || departmentName)) + ' (' + escapeHtml(requestDepartmentCode) + ')</dd></div><div><dt>Fiscal year</dt><dd>FY2028</dd></div><div><dt>FY 2028 request total</dt><dd>' + escapeHtml(requested.querySelector("[data-request-grand-total]").textContent) + '</dd></div></dl>';
        requested.querySelector(".wc-request-review-status").textContent = "";
        requestReviewDialog.showModal();
      }
      if (actionButton.dataset.requestAction === "back") requestReviewDialog.close();
      if (actionButton.dataset.requestAction === "close-checklist") requested.querySelector(".wc-request-checklist").close();
      if (actionButton.dataset.requestAction === "submit") syncSharedRequest("submit", actionButton);
      if (actionButton.dataset.requestAction === "save") {
        saveRequestDraft();
        syncSharedRequest("save", actionButton);
      }
      if (actionButton.dataset.requestAction === "clear") {
        if (!window.confirm("Clear this department's FY 2028 request draft from this device and reset to the FY 2027 budget?")) return;
        localStorage.removeItem(requestStorageKey);
        requestForm.querySelectorAll("[data-field]").forEach(function (input) { input.value = ""; });
        requested.querySelectorAll("[data-request-lines] .wc-request-line").forEach(function (line) { line.remove(); });
        setFleetChoices([]);
        setOrgChartLinks(null);
        setCipPast([]);
        loadBaseRequestLines();
        loadBaseCipLines();
        requestForm.querySelector(".wc-request-save-status").textContent = "Draft cleared. Categories are reset to the FY 2027 budget.";
        updateRequestTotal();
      }
    });
    requestForm.addEventListener("focusout", function (event) {
      if (event.target.matches && event.target.matches("[data-money]:not([readonly])") && event.target.value.trim()) event.target.value = formatRequestMoney(event.target.value, event.target.hasAttribute("data-whole"));
    });
    requestForm.addEventListener("input", function (event) {
      var sheetRow = event.target.closest(".wc-request-sheet .wc-request-line");
      if (sheetRow) syncRequestSheetRow(sheetRow);
    }, true);
    requestForm.addEventListener("input", function (event) {
      if (event.target.closest && event.target.closest("[data-cra-calc]")) { applyCraFormula(); updateRequestTotal(); }
      saveRequestDraft();
    });
    requestForm.addEventListener("change", function (event) {
      if (!event.target.matches("[data-request-files]")) return;
      var files = Array.from(event.target.files || []);
      event.target.value = "";
      if (files.length) addAttachments(files);
    });
    requestForm.addEventListener("change", function () { saveRequestDraft(); });
    updateRequestTotal();
    function revealRequest() {
      requestAccess.querySelector("input").value = "";
      requestAccess.hidden = true;
      requestContent.hidden = false;
    }
    var saveLabelTimer;
    var sharedRevision = 0;
    // The PDF summary's version counts submissions, not saves.
    var sharedSubmissions = 0;
    var sharedSubmitted = false;
    // Save state shown beside the save buttons; blank once submitted. A department with no shared draft yet sees "Not saved yet".
    function showRequestVersion() {
      var label = requested.querySelector("[data-request-version]");
      if (label) label.textContent = sharedSubmitted ? "" : sharedRevision ? "Draft saved" : REQUEST_ACCESS_CODE_REQUIRED ? "Not saved yet" : "Draft on this device";
    }
    var departmentAccessCode = "";
    var handedAccess = requestFormOn ? window.parent.wcRequestAccess : null;
    async function syncSharedRequest(action, button) {
      var unlocking = action === "unlock";
      var saving = action === "save";
      var saved = false;
      if (button.disabled) return;
      var status = unlocking ? requestAccess.querySelector("[role=status]") :
        requestForm.querySelector(action === "submit" ? ".wc-request-review-status" : ".wc-request-save-status");
      if (!unlocking && !departmentAccessCode) {
        // Opened without the access code: the draft is kept on this device.
        if (!REQUEST_ACCESS_CODE_REQUIRED && !saving) status.textContent = "Submitting needs the department access code, which is turned off for now. Your draft is saved on this device.";
        if (saving) {
          // Show that it saved: the button confirms and the label beside it
          // gives the time.
          window.clearTimeout(saveLabelTimer);
          button.disabled = true;
          button.textContent = "Saving…";
          window.setTimeout(function () {
            button.textContent = "Saved ✓";
            button.classList.add("is-saved");
            var version = requested.querySelector("[data-request-version]");
            if (version) version.textContent = "Saved on this device at " + new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
            saveLabelTimer = window.setTimeout(function () { button.textContent = "Save draft"; button.classList.remove("is-saved"); button.disabled = false; }, 2500);
          }, 400);
        }
        return;
      }
      var codeInput = requestAccess.querySelector("input");
      var accessCode = (unlocking ? codeInput.value : departmentAccessCode).trim();
      if (!accessCode) {
        status.textContent = "Enter your department access code.";
        return;
      }
      // Submitting records who prepared the request and how to reach them.
      var signer = null;
      if (action === "submit") {
        var signerName = requestForm.querySelector('[data-signer="name"]');
        var signerEmail = requestForm.querySelector('[data-signer="email"]');
        signer = { name: signerName.value.trim(), email: signerEmail.value.trim() };
        signerName.classList.toggle("is-invalid", !signer.name);
        signerEmail.classList.toggle("is-invalid", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signer.email));
        if (!signer.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signer.email)) {
          status.textContent = !signer.name ? "Enter your name in Prepared by." : "Enter a valid email address.";
          (!signer.name ? signerName : signerEmail).focus();
          return;
        }
      }
      var body = { action: unlocking ? "load" : action, key: departmentSlug + (requestOffice ? "-" + requestOfficeSlug(requestOffice) : ""),
        departmentCode: requestDepartmentCode, code: accessCode.trim(), revision: sharedRevision };
      if (!unlocking) {
        body.draft = requestDraftData();
      }
      if (signer) {
        body.preparedBy = signer.name;
        body.requestorEmail = signer.email;
        body.draft.preparedBy = signer.name;
        body.draft.requestorEmail = signer.email;
      }
      button.disabled = true;
      if (unlocking || saving) {
        if (saving) window.clearTimeout(saveLabelTimer);
        status.textContent = "";
        button.textContent = saving ? "Saving…" : "Loading…";
      } else {
        status.textContent = "Contacting the budget sheet…";
      }
      try {
        // The request page's code popup already loaded the request; use that
        // reply once instead of asking the budget sheet twice.
        var result = unlocking && handedAccess ? handedAccess.result : null;
        if (result) handedAccess.result = null;
        else {
          var response = await fetch(BUDGET_REQUEST_ENDPOINT, {
            method: "POST", body: JSON.stringify(body), signal: AbortSignal.timeout(45000)
          });
          if (!response.ok) throw new Error("The budget sheet could not be reached.");
          result = await response.json();
        }
        if (!result.success) throw new Error(result.error || "The budget sheet could not complete the request.");
        departmentAccessCode = body.code;
        var record = result.record;
        if (unlocking) { requestEmployees = result.employees || {}; setRequestIsOmb(result.isOmb); }
        // Older versions of the budget sheet script don't store documents.
        if (unlocking && Array.isArray(result.files)) {
          requestAttachments = result.files;
          requested.querySelector("[data-request-documents]").hidden = false;
          renderAttachmentList();
        }
        if (!record && unlocking) {
          applyEmployeePositions();
          revealRequest();
          requestForm.querySelector('[data-request-action="review"]').focus();
          return;
        }
        if (!record) {
          status.textContent = "There is no shared draft for this department yet.";
          return;
        }
        sharedRevision = record.revision;
        sharedSubmissions = typeof record.submissions === "number" ? record.submissions : (record.receipt ? 1 : 0);
        sharedSubmitted = !!record.receipt;
        showRequestVersion();
        if (unlocking || record.receipt) {
          requested.querySelectorAll("[data-request-lines] .wc-request-line").forEach(function (row) { row.remove(); });
          requested.querySelectorAll("[data-narrative]").forEach(function (input) {
            input.value = record.draft.narrative?.[input.dataset.narrative] || "";
          });
          requestGroups.forEach(function (group) {
            (record.draft.sections[group.key] || []).forEach(function (line) { addRequestLine(group.key, line, true); });
          });
          fillMissingOmbSections(record.draft.sections);
          fillProgramRevenue();
          deletedPositions = record.draft.deletedPositions || [];
          renderDeletedPositions();
          if (!record.receipt) { applyIndirectFees(); applyEmployeePositions(); }
          setCraValues(record.draft.cra);
          applyCraFormula();
          setFleetChoices(record.draft.fleet);
          setOrgChartLinks(record.draft.orgChart);
          setCipPast(record.draft.cipPast);
          // Sections confirmed with Done. A submitted request passed every
          // check, so all of its sections count as confirmed.
          reviewedGroups = {};
          (record.receipt ? requestGroups.map(function (group) { return group.key; }) : record.draft.reviewed || [])
            .forEach(function (key) { reviewedGroups[key] = true; });
          if (!requested.querySelector("[data-request-documents]").hidden) renderAttachmentList();
          updateRequestTotal();
        }
        if (unlocking) revealRequest();
        if (record.receipt) {
          if (requestReviewDialog.open) requestReviewDialog.close();
          priorReceipt = Object.assign({}, record.receipt, { revision: sharedSubmissions, submission: requestDraftData() });
          requestForm.querySelector(".wc-request-save-status").textContent = "";
          submittedArchive.hidden = false;
          submittedArchive.classList.add("wc-request-archive--confirmation");
          requestContent.prepend(submittedArchive);
          submittedArchive.innerHTML = '<h3>Submission received</h3>' +
            '<div class="wc-request-archive-actions"><button type="button" class="wc-request-primary" data-download-request-summary>Download PDF Summary</button>' +
            '<button type="button" class="wc-request-add" data-reopen-request>Reopen for changes</button></div>' +
            '<p class="wc-request-reopen-status" role="status"></p>';
          // The total joins this box; the progress bar's box has nothing left.
          var totalBox = requestForm.querySelector(".wc-request-total");
          if (totalBox) {
            submittedArchive.appendChild(totalBox.querySelector(".wc-request-grand"));
            totalBox.hidden = true;
          }
          requestForm.querySelectorAll("input:not([type=file]):not([type=search]), textarea").forEach(function (input) {
            input.readOnly = true;
          });
          requestForm.querySelectorAll("select:not([data-cip-past-filter])").forEach(function (input) { input.disabled = true; });
          requestForm.querySelectorAll(".wc-request-file, .wc-request-documents-note, .wc-request-field em")
            .forEach(function (element) { element.remove(); });
          // The record popups (unit, position, project) still open to read:
          // keep the buttons that open and close them, and hide the ones
          // that change the request.
          var viewControls = '[data-open-request-group], [data-open-attachment], [data-request-action="close-group"], [data-history-toggle], [data-fleet-open], [data-asset-cancel], [data-pos-cancel], [data-cip-cancel], ' +
            '[data-open-cip-past], [data-cip-past-open], [data-cip-past-close], [data-cip-past-sort]';
          requested.classList.remove("is-omb-editor");
          renderDeletedPositions();
          var editorControls = "[data-asset-save], [data-pos-save], [data-pos-remove], [data-cip-save]";
          requestForm.querySelectorAll("button").forEach(function (control) {
            if (control.matches(editorControls)) control.hidden = true;
            else if (!control.matches(viewControls)) control.remove();
          });
          requestForm.querySelectorAll("[data-open-request-group]").forEach(function (control) {
            control.textContent = "View";
            control.setAttribute("aria-label", control.getAttribute("aria-label").replace(/^Add or edit /, "View "));
          });
          requestForm.querySelectorAll(".wc-request-dialog-foot [data-request-action=close-group]")
            .forEach(function (control) { control.textContent = "Close"; });
          submittedArchive.querySelector("button").focus();
        } else if (unlocking) {
          requestForm.querySelector('[data-request-action="review"]').focus();
        } else {
          saved = true;
          button.textContent = "Saved";
        }
        // Set up after the submitted view locks the form, so OMB can still
        // enter recommendations on a submitted request.
        if (unlocking && result.isOmb && !ombEntryMode) { ombReviewer = true; setupOmbReview(record); }
      } catch (error) {
        status.textContent = error.message || "The budget sheet could not be reached.";
      } finally {
        if (unlocking) button.textContent = "Unlock";
        if (saving) {
          if (saved) {
            saveLabelTimer = window.setTimeout(function () { button.textContent = "Save draft"; }, 2500);
          } else {
            button.textContent = "Save draft";
          }
        }
        if (!priorReceipt) button.disabled = false;
      }
    }
    var submittedPdfUrl = submittedDoc ? (submittedDoc.file ? "../assets/documents/submitted-budgets/" + submittedDoc.file : submittedDoc.source) : "";
    var priorReceipt = null;
    var submittedArchive = document.createElement("section");
    submittedArchive.className = "wc-request-archive";
    submittedArchive.innerHTML = '<h3>Submitted request</h3>' +
      (submittedDoc
          ? '<p>Published budget submission document. <a class="wc-request-archive-link" href="' + submittedPdfUrl + '" target="_blank" rel="noopener">Open PDF in a new tab</a></p><iframe class="wc-dept-beta-submitted-frame" src="' + submittedPdfUrl + '#view=FitH" title="' + escapeHtml(departmentName) + ' submitted budget request" loading="lazy"></iframe>'
          : '<p>No submitted budget document is available for this department yet.</p>');
    if (!submittedDoc) submittedArchive.hidden = true;
    requestContent.appendChild(submittedArchive);
    submittedArchive.addEventListener("click", async function (event) {
      var reopen = event.target.closest("[data-reopen-request]");
      if (reopen) {
        // OMB reopens a submitted request: it goes back to a draft, and the
        // page reloads so it can be unlocked and edited again.
        var note = submittedArchive.querySelector(".wc-request-reopen-status");
        reopen.disabled = true;
        reopen.textContent = "Reopening…";
        try {
          var response = await fetch(BUDGET_REQUEST_ENDPOINT, { method: "POST", signal: AbortSignal.timeout(45000), body: JSON.stringify({
            action: "reopen", key: departmentSlug + (requestOffice ? "-" + requestOfficeSlug(requestOffice) : ""),
            departmentCode: requestDepartmentCode, code: departmentAccessCode }) });
          if (!response.ok) throw new Error("The budget sheet could not be reached.");
          var result = await response.json();
          if (!result.success) throw new Error(result.error || "The request could not be reopened.");
          note.textContent = "Reopened. Reloading so you can edit it…";
          window.setTimeout(function () { window.location.reload(); }, 900);
        } catch (error) {
          note.textContent = error.message || "The request could not be reopened.";
          reopen.disabled = false;
          reopen.textContent = "Reopen for changes";
        }
        return;
      }
      if (!event.target.closest("[data-download-request-summary]")) return;
      if (priorReceipt && priorReceipt.submission) downloadRequestSummaryPdf(priorReceipt.submission, priorReceipt);
    });
    if (officerSubmission || hasSupportingDocuments) {
      submitted.innerHTML = hasSupportingDocuments
        ? supportingDocuments.map(function (doc) {
            var documentUrl = doc.file ? "../assets/documents/submitted-budgets/" + doc.file : doc.source;
            var viewer = doc.file
              ? '<iframe class="wc-dept-beta-submitted-frame" data-local-document="' + escapeHtml(documentUrl) + '" data-county-document="' + escapeHtml(doc.source || "") + '" src="' + documentUrl + '#view=FitH" title="' + escapeHtml(doc.title || (departmentName + " supporting budget document")) + '" loading="lazy"></iframe>'
              : '<p class="wc-supporting-document-notice">This document is hosted by Walton County. <a href="' + documentUrl + '" target="_blank" rel="noopener">Open the supporting PDF</a>. An embedded copy is not available yet.</p>';
            return '<section class="wc-dept-beta-supporting-document"><div class="wc-dept-beta-submitted-head"><h2 class="wc-profile-section-title">' + escapeHtml(doc.title || "Supporting Document") + '</h2><a class="wc-request-archive-link" href="' + documentUrl + '" target="_blank" rel="noopener">Open PDF in a new tab</a></div>' + viewer + '</section>';
          }).join("")
        : "";
    }
    // Local copies are used because the County site blocks embedding. Until a
    // copy is saved in assets/documents/submitted-budgets, link to the County.
    submitted.querySelectorAll("iframe[data-local-document]").forEach(function (frame) {
      var county = frame.dataset.countyDocument;
      fetch(frame.dataset.localDocument, { method: "HEAD", cache: "no-cache" }).then(function (response) {
        return response.ok && /pdf/i.test(response.headers.get("content-type") || "pdf");
      }).catch(function () { return false; }).then(function (found) {
        if (found || !county) return;
        var section = frame.closest(".wc-dept-beta-supporting-document");
        var link = section && section.querySelector(".wc-request-archive-link");
        if (link) link.href = county;
        frame.outerHTML = '<p class="wc-supporting-document-notice">This document is hosted by Walton County. <a href="' + escapeHtml(county) + '" target="_blank" rel="noopener">Open the supporting PDF</a>.</p>';
      });
    });
    buildOrgChartTab(orgChartPanel);
    var staffingKept = false;
    var panels = { "org-chart": orgChartPanel, "omb-entry": requested, overview: overview, submitted: submitted, budget: budget, contracts: contracts, grants: grantsPanel, opioid: opioidPanel, "state-aid": stateAidPanel, "budget-graph": budgetGraph, revenue: revenue, staffing: staffing, services: services, comparison: comparison };
    tabs = tabs.filter(function ([key]) {
      if (requestFormOn) return key === (ombEntryMode ? "omb-entry" : "submitted");
      if (key === "omb-entry") return false;
      if (key === "submitted") return officerSubmission ? !!submittedDoc : hasSupportingDocuments;
      if (key === "overview" || key === "budget") return true;
      if (key === "budget-graph") return budgetGraph.hasChildNodes();
      // No core services or measures (e.g. Tourism Administration): the
      // tab would only hold boilerplate, so leave it out.
      if (key === "services") return !!services.querySelector(".wc-dept-service-block, table");
      // The org chart follows the Staffing tab and needs positions to show.
      // Hidden until the org charts are reviewed; flip ORG_CHARTS_READY to show them.
      if (key === "org-chart") return ORG_CHARTS_READY && staffingKept && !!orgChartPanel.querySelector(".wc-dept-org-card");
      var keep = !independent || panels[key].textContent.trim();
      if (key === "staffing") staffingKept = !!keep;
      return keep;
    });
    // Services & Performance is the second tab, right after Overview.
    var servicesAt = tabs.findIndex(function ([key]) { return key === "services"; });
    if (servicesAt > 1) tabs.splice(1, 0, tabs.splice(servicesAt, 1)[0]);
    tabs.forEach(function ([key]) {
      var button = bar.querySelector('[data-dept-tab="' + key + '"]');
      if (button) bar.appendChild(button);
    });
    bar.querySelectorAll("[data-dept-tab]").forEach(function (button) {
      if (!tabs.some(function ([key]) { return key === button.dataset.deptTab; })) button.remove();
    });
    if (stats && !requestFormOn) {
      var figures = document.createElement("div");
      figures.innerHTML = keyFiguresHtml(stats);
      anchor.parentNode.insertBefore(figures.firstChild, anchor);
    }
    anchor.parentNode.insertBefore(bar, anchor);
    if (requestFormOn) {
      bar.hidden = true;
      bar.style.display = "none";
      var requestEyebrow = content.querySelector(".page-eyebrow");
      if (requestEyebrow) requestEyebrow.textContent = "FY 2028 Budget Request";
      if (requestOffice) heading.textContent = requestOffice;
      if (!ombEntryMode) {
        var titleRow = document.createElement("div");
        titleRow.className = "wc-request-title-row";
        heading.before(titleRow);
        titleRow.appendChild(heading);
        titleRow.insertAdjacentHTML("beforeend", '<a class="wc-request-secondary wc-request-instructions-button" href="' + REQUEST_INSTRUCTIONS_URL + '" target="_blank" rel="noopener">Instructions</a>');
      }
    }
    bar.after(...tabs.map(function ([key]) { return panels[key]; }));
    // The form is built/restored while detached, when updateRequestTotal
    // intentionally skips it. Calculate once it is mounted so saved drafts
    // show their personnel footer, request total, and reduction target
    // without requiring an edit or an asynchronous CIP refresh.
    updateRequestTotal();
    // Keep remaining narrative content, including office sections, maps and
    // programs that were not part of the Emergency Management page.
    if (goalChain) {
      if (serviceNote) serviceNote.remove();
      if (goalChain.textContent.trim()) services.appendChild(goalChain);
      else goalChain.remove();
    }
    if (serviceNote) services.appendChild(serviceNote);
    if (narrativeBlock) overview.appendChild(narrativeBlock);
    var taxCollectorSchoolNote = document.getElementById("tax-collector-school-note");
    if (taxCollectorSchoolNote) overview.appendChild(taxCollectorSchoolNote.content.cloneNode(true));
    if (independent) {
      content.querySelectorAll(":scope > .wc-commissioner-cards, :scope > .wc-constitutional-officer-portrait, :scope > .wc-image-card").forEach(function (detail) {
        overview.appendChild(detail);
      });
      // Board page: the commissioners' photos come right after the
      // statement; the Funding Authority list reads better below them.
      var commissionerCards = overview.querySelector(".wc-commissioner-cards");
      var boardAuthority = commissionerCards && overview.querySelector(".wc-dept-funding-authority");
      if (boardAuthority) commissionerCards.insertAdjacentElement("afterend", boardAuthority);
    }
    if (pageLedgers.mapHtml) overview.insertAdjacentHTML("beforeend", pageLedgers.mapHtml);
    content.querySelectorAll(".public-works-map-section").forEach(function (section) {
      overview.appendChild(section);
    });
    // Budget-lines tables that the page renders outside the tabs (State Aid,
    // Court Innovations) become ledger sections like the Approved Budget's:
    // title row with the prior-years toggle, no extra toolbar rule.
    function movedLedgerSection(detail, titleText, options) {
      options = options || {};
      var section = document.createElement("section");
      section.className = "wc-dept-beta-ledger wc-dept-beta-moved-ledger" + (options.className ? " " + options.className : "");
      section.innerHTML = '<div class="wc-dept-beta-ledger-head"><h2 class="wc-profile-section-title"></h2><div class="wc-dept-beta-ledger-tools"></div></div>';
      section.querySelector("h2").textContent = titleText;
      var tools = section.querySelector(".wc-dept-beta-ledger-tools");
      detail.querySelectorAll(".wc-budget-lines-tools .wc-fy-column-toggle-wrap").forEach(function (toggle) {
        toggle.classList.remove("wc-budget-lines-detail-header");
        tools.appendChild(toggle);
      });
      detail.querySelectorAll(".wc-budget-lines-tools").forEach(function (toolbar) {
        if (!toolbar.textContent.trim() && !toolbar.querySelector("button, select, input")) toolbar.remove();
      });
      if (options.dropSubtotals) {
        detail.querySelectorAll("tbody tr").forEach(function (row) {
          var label = row.cells[0] ? row.cells[0].textContent.trim() : "";
          if (/subtotal$/i.test(label)) row.remove();
        });
      }
      // Some itemized descriptions arrive with an all-caps prefix
      // ("GRANT MOSQUITO CONTROL STATE AID — ..."); show it in title case.
      detail.querySelectorAll("td").forEach(function (cell) {
        if (cell.children.length) return;
        var match = cell.textContent.match(/^([A-Z0-9&'()\/ -]{4,}?)(\s+—\s+.*)$/);
        if (!match || match[1] !== match[1].toUpperCase() || !/[A-Z]{3}/.test(match[1])) return;
        cell.textContent = match[1].toLowerCase().replace(/\b([a-z])/g, function (letter) { return letter.toUpperCase(); }) + match[2];
      });
      detail.hidden = false;
      detail.classList.add("wc-dept-beta-ledger-body");
      section.appendChild(detail);
      return section;
    }
    var stateAid = content.querySelector("#department-state-aid-tables");
    if (stateAid) {
      // One section per table, so category subtotals only repeat the total.
      stateAid.querySelectorAll(".wc-budget-lines-detail").forEach(function (detail, index) {
        stateAidPanel.appendChild(movedLedgerSection(detail, index === 0 ? "State Aid Expenditures" : "State Aid Revenue", { className: "wc-dept-beta-state-aid", dropSubtotals: true }));
      });
      stateAid.remove();
    }
    // Court Innovations (Court Technology & Innovations page): its narrative
    // joins the Overview, and its ledgers join Approved Budget and Revenue.
    var courtInnovations = content.querySelector("#department-court-innovations-tables");
    if (courtInnovations) {
      var innovationsText = courtInnovations.querySelector(".court-innovations-supplemental-tables");
      if (innovationsText) {
        var innovationsOverview = document.createElement("section");
        innovationsOverview.className = "wc-dept-beta-court-innovations " + ((overview.querySelector(".statement-of-function") || {}).className || "statement-of-function");
        innovationsOverview.innerHTML = '<h2 class="wc-profile-section-title">Court Innovations</h2>';
        innovationsText.querySelectorAll("p, .wc-dept-funding-authority").forEach(function (block) { innovationsOverview.appendChild(block); });
        overview.appendChild(innovationsOverview);
      }
      courtInnovations.querySelectorAll(".wc-budget-lines-detail").forEach(function (detail) {
        var isRevenue = !!detail.closest(".wc-print-kind-revenue");
        (isRevenue ? revenue : budget).appendChild(movedLedgerSection(detail, isRevenue ? "Court Innovations Revenue Ledger" : "Court Innovations Budget Ledger"));
      });
      courtInnovations.remove();
    }
    if (placeholder && !placeholder.textContent.trim()) placeholder.hidden = true;

    var buttons = Array.prototype.slice.call(bar.querySelectorAll("[data-dept-tab]"));
    function select(key, focus, preserveHash) {
      if (!tabs.some(function (t) { return t[0] === key; })) key = requestFormOn ? tabs[0][0] : "overview";
      buttons.forEach(function (button) {
        var on = button.getAttribute("data-dept-tab") === key;
        button.setAttribute("aria-selected", String(on));
        button.tabIndex = on ? 0 : -1;
        if (on && focus) button.focus();
      });
      Object.values(panels).forEach(function (p) { p.hidden = p.getAttribute("data-dept-panel") !== key; });
      if (preserveHash) return;
      try { history.replaceState(history.state, "", key === "overview" ? location.pathname + location.search : "#" + key); } catch (e) {}
    }
    buttons.forEach(function (button, index) {
      button.addEventListener("click", function () { select(button.getAttribute("data-dept-tab")); });
      button.addEventListener("keydown", function (event) {
        var next;
        if (event.key === "ArrowRight") next = (index + 1) % buttons.length;
        if (event.key === "ArrowLeft") next = (index - 1 + buttons.length) % buttons.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = buttons.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        select(buttons[next].getAttribute("data-dept-tab"), true);
      });
    });
    if (officeLedgers.length && !staffing.textContent.trim()) {
      staffing.innerHTML = '<p class="wc-data-empty">No position detail is available for this department.</p>';
    }
    if (!independent && !services.textContent.trim()) {
      services.innerHTML = '<p class="wc-data-empty">No department-wide performance detail is available on this page.</p>';
    }
    var hash = location.hash.slice(1);
    var anchoredPanel = document.getElementById(hash)?.closest("[data-dept-panel]");
    select(anchoredPanel ? anchoredPanel.dataset.deptPanel : hash || "overview", false, !!anchoredPanel);
    if (anchoredPanel) document.getElementById(hash).scrollIntoView();
    // The code was entered in the request page's popup: open the form with it.
    // The code box here shows only if that fails (for example, a changed code).
    if (requestFormOn) {
      var showRequest = function () { if (window.parent.wcRequestReady) window.parent.wcRequestReady(); };
      if (handedAccess && handedAccess.code) {
        requestAccess.querySelector("input").value = handedAccess.code;
        syncSharedRequest("unlock", requestAccess.querySelector("button")).then(showRequest, showRequest);
      } else showRequest();
    }
  }

  if (ready()) { build(); return; }
  document.addEventListener("wc-department-ledgers-ready", function () { if (ready()) build(); }, { once: true });
})();
