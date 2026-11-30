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
(function () {
  "use strict";

  // Agreements with a current term or other current-status evidence. Keep
  // completed, expired, and unverified agreements out of the department tabs.
  var DEPARTMENT_AGREEMENTS = {
    "county-administration": [
      {
        title: "2025–2028 Senior Center Interlocal Agreement",
        partner: "City of DeFuniak Springs",
        support: "The City operates the center. County support includes the facility, van and transit support, lawn and janitorial service, building and equipment maintenance, and upkeep of sidewalks, parking, and lighting.",
        term: "2025–2028; Board approved Mar. 11, 2025.",
        documentUrl: ""
      },
      {
        title: "Fair Association MOU — Use and Maintenance of Fair Property and Facilities",
        partner: "Walton County Fair Association",
        support: "The Fair Association provides complimentary booth space and free use of its facilities for County functions, Extension programs, and gardens. The County provides grounds and parking maintenance, garbage service, repair labor, fair preparation labor and equipment, and insurance for official County events.",
        term: "Agreement No. 26-2095; Board approved Sep. 8, 2026; three years from full execution. Either party may terminate with six months' written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46006/MOU_Fair_Association_26-2095"
      },
      {
        title: "CareerSource Okaloosa Walton Interlocal Agreement",
        partner: "Okaloosa County and CareerSource Okaloosa Walton",
        support: "Walton and Okaloosa Counties share chief elected official responsibilities for the workforce development area and delegate workforce program administration and fiscal agent duties to CareerSource Okaloosa Walton.",
        term: "Executed in 2024; effective through June 30, 2028, unless replaced by a new interlocal agreement.",
        documentUrl: "https://careersourceokaloosawalton.com/wp-content/uploads/2024/07/Interlocal-Agreement.pdf"
      }
    ],
    "building-construction-and-maintenance": [
      {
        title: "Red Bay Community Center Lease",
        partner: "Red Bay Community Center",
        support: "County pays utilities and handles necessary interior and exterior repairs and maintenance while the center serves a public purpose.",
        term: "Jan. 8, 2008–Jan. 7, 2038.",
        documentUrl: ""
      }
    ],
    "building-department": [
      {
        title: "DeFuniak Springs Building Department Services Interlocal Agreement",
        partner: "City of DeFuniak Springs",
        support: "Walton County provides building inspection services for the City, including plan review, permits, and inspections.",
        term: "Approved Sep. 25, 2012; the City currently identifies Walton County as its building inspection department.",
        documentUrl: ""
      }
    ],
    "emergency-management": [
      {
        title: "School Board Emergency Resources Interlocal MOU",
        partner: "Walton County School District",
        support: "The County and School District coordinate use of school facilities, equipment, transportation, staff, shelters, and staging areas during emergencies and disasters.",
        term: "Executed Sep. 17, 2018; continues indefinitely and is reviewed at least every 10 years.",
        documentUrl: ""
      },
      {
        title: "Fair Association Emergency Use MOU",
        partner: "Walton County Fair Association",
        support: "The Fair Association makes its property and facilities available for County emergency and disaster operations, including staging and points of distribution. The County coordinates access through Emergency Management and covers insurance, repairs arising from County use, and cleanup.",
        term: "Board approved Sep. 8, 2026; three years from full execution. Either party may terminate with 30 days' written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45996/26-1434_MOU_WC_Fair_Association"
      },
      {
        title: "Franklin County Emergency Operations MOU",
        partner: "Franklin County, Florida",
        support: "Walton County provides mutually agreed County sites where Franklin County may place a mobile command trailer as a temporary Emergency Operations Center, a command support trailer and equipment, and related emergency response resources. The sites support Franklin County disaster operations, points of distribution, staging, and mass care. The command trailer is self-sustaining with a generator, fuel, restroom, and sleeping quarters.",
        term: "Effective when a fully executed copy was filed with the Clerk; recorded Sep. 4, 2026. Fifteen-year term from execution unless either party terminates on 60 days' advance written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46001/Emergency_Management_211"
      },
      {
        title: "Emergency Operations and Disaster Use MOU — Stronghold SOF Solutions",
        partner: "Stronghold SOF Solutions",
        support: "Stronghold makes its property and facilities at 150 Warfighter Way in DeFuniak Springs available for County emergency and disaster operations, including a point of distribution, staging area, and other response activities for Walton County residents and visitors.",
        term: "Approved June 30, 2026; executed Aug. 6–7, 2026. Initial three-year term, with two optional one-year renewals; either party may terminate with at least six months' advance written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46007/MOU_with_Stronghold_SOF_Solutions"
      },
      {
        title: "Freeport POD Interlocal Agreement — Hammock Bay Park",
        partner: "City of Freeport",
        support: "The City allows Walton County to operate a point of distribution at Hammock Bay Park, 665 Hammock Trail East, during a declared state of emergency. The City provides access for County personnel and response partners to deliver emergency relief, supplies, and equipment.",
        term: "Dated July 14, 2026; approved by the Board June 30, 2026. The agreement applies during a declared state of emergency; no fixed expiration date is stated.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46002/Freeport_Interlocal_POD_Hammock_Bay_Park"
      },
      {
        title: "Paxton POD Interlocal Agreement 2026",
        partner: "City of Paxton",
        support: "The City grants Walton County access to the Paxton Agricultural Center, 22036 U.S. Highway 331 North, to operate a point of distribution during a declared emergency and stage emergency relief, supplies, and equipment.",
        term: "Agreement dated Sep. 10, 2026; approved by the Board June 30, 2026. No fixed expiration date is stated in the agreement.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46009/Paxton_POD_Interlocal_Agreement_2026"
      },
      {
        title: "FDEM Vehicle Barrier Trailer MOA 26-1641",
        partner: "Florida Division of Emergency Management",
        support: "FDEM loans Walton County physical possession and operational custody of vehicle-barrier equipment for local and regional emergency preparedness. The equipment includes a Triple LG Meridian trailer, Meridian Archer barriers, and associated rapid-gate and safety components. FDEM retains ownership; the County assumes storage, protection, maintenance, inspections, and operating costs while it holds the equipment.",
        term: "Effective on the last signature; approved by the Board Oct. 13, 2026. No fixed expiration date is stated.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46010/26-1641_FDEM_Vehicle_Barrier_Trailer_MOA"
      }
    ],
    "clerk-of-courts-and-county-comptroller": [
      {
        title: "MOA with County Clerk of Courts — County Ordinance Citations",
        partner: "Walton County Clerk of Courts",
        support: "The County uses the Clerk’s case-management, payment, staff, and collection resources to process citations issued under Chapters 20 and 22 of the Walton County Code of Ordinances. The Clerk handles citation case processing and collections; the County compensates the Clerk under the agreement’s fee terms.",
        term: "Agreement dated July 1, 2024; amended Aug. 20, 2026 to add citations under Chapter 24. The agreement remains in effect as amended; no fixed end date is stated.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46005/MOA_with_County_Clerk_of_Courts_re_County_Ordinance_Citations"
      },
      {
        title: "Amendment No. 1 to MOA with County Clerk of Courts — County Ordinance Citations",
        partner: "Walton County Clerk of Courts",
        support: "Adds citations issued under Chapter 24 of the Walton County Code to the Clerk’s existing case-management and processing services for County ordinance citations.",
        term: "Amendment dated Aug. 20, 2026 to the July 1, 2024 MOA; continues the underlying agreement with the added Chapter 24 citations.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45997/Amendment_1_MOA_with_WCCC_County_Ordinance_Citations"
      }
    ],
    "engineering-department": [
      {
        title: "DeFuniak Springs Airport Expansion Interlocal Agreement",
        partner: "City of DeFuniak Springs",
        support: "The County passes through Coronavirus State and Local Fiscal Recovery Funds to the City for construction services to expand DeFuniak Springs Airport Runway 9/27. The City performs the runway project; the County processes eligible project invoices under the grant-funded arrangement.",
        term: "Agreement dated May 24, 2022; Amendment No. 1 dated Oct. 14, 2024 extended it through Dec. 31, 2026. Project invoices and reimbursement documentation through Nov. 30, 2026 are due by Dec. 10, 2026.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46003/Interlocal_City_of_DFS_Airport_Expansion"
      },
      {
        title: "Amendment No. 1 to DeFuniak Springs Airport Expansion Interlocal Agreement",
        partner: "City of DeFuniak Springs",
        support: "Extends the County’s grant-funded pass-through arrangement with the City for construction services on the Airport Runway 9/27 expansion and sets the final invoice and reimbursement submission deadlines.",
        term: "Amendment dated Oct. 14, 2024; extends the May 24, 2022 agreement through Dec. 31, 2026.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45998/Amendment_No._1_to_Interlocal_DFS_Airport_Expansion"
      },
      {
        title: "FDOT Right-of-Way MOA — SR 30, FPID 450962-1-52-01",
        partner: "Florida Department of Transportation",
        support: "After FDOT completes the SR 30 (U.S. 98) project from west of CR 30A east to the Bay County line and accepts the installation and establishment phases, Walton County maintains the additional landscaping installed in the project area.",
        term: "Agreement dated Aug. 24, 2026; County Commission action Aug. 11, 2026. Effective on the last signature; no fixed expiration date is stated.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46004/MOA_FPID_450962-1-52-01_FDOT_ROW_SR30"
      }
    ],
    "public-works": [
      {
        title: "Walton/Okaloosa/Santa Rosa Regional Utility Authority Interlocal Agreement",
        partner: "Okaloosa and Santa Rosa Counties; Cities of Destin, Fort Walton Beach, Freeport, and Gulf Breeze",
        support: "Walton County participates in the regional authority, which coordinates water supply and, as needed, wastewater reclamation and reuse and solid waste facilities for member governments.",
        term: "Created by interlocal agreement effective Sep. 23, 1986; the Authority remains listed in Florida Administrative Rules and held Board and committee meetings in 2024.",
        documentUrl: ""
      },
      {
        title: "Second Amended Interlocal Road Maintenance Agreement",
        partner: "City of Freeport",
        support: "County maintains specified City streets and rights of way, including pavement patching, drainage, sidewalks, mowing, litter removal, and other routine maintenance. The County may also provide resurfacing labor and equipment; the City pays applicable materials costs and quarterly invoices.",
        term: "Original interlocal dated Jan. 8, 1991; second amended agreement executed Dec. 13, 2022. Either party may terminate with 30 days' written notice.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/43961/City-of-Freeport-Amend-2-Interlocal-Road-Maintenance"
      },
      {
        title: "Interlocal Road Maintenance and Materials / Labor Assistance Agreement",
        partner: "Holmes County",
        support: "The counties can request and provide public works labor, materials, and equipment assistance; Walton County has provided road-striping assistance under it.",
        term: "Executed Mar. 8, 2022; either county may terminate with 30 days' written notice; Board approved Feb. 22, 2022.",
        documentUrl: ""
      },
      {
        title: "DeFuniak Springs Interlocal Road Maintenance — Road and Bridge Ad Valorem Tax ILA, Amendment No. 3",
        partner: "City of DeFuniak Springs",
        support: "Updates payment timing and the road maintenance list, and provides for future annual updates to the list.",
        term: "Board approved Nov. 13, 2023; current underlying agreement term not identified. Public Works' FY2027 budget lists $50,000 for this interlocal road-maintenance service.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/43960/City-of-DFS-Amend-3-Road-and-Bridges"
      }
    ],
    "recreation": [
      {
        title: "Padgett Park Community Garden Agreement — 2024–2029 Renewal",
        partner: "Cultivate Community Gardens, Inc.",
        support: "County provides use of the Padgett Park site; Cultivate manages and maintains the community garden.",
        term: "Mar. 13, 2024–Mar. 12, 2029; Board approved Feb. 27, 2024.",
        documentUrl: ""
      }
    ],
    "extension-office": [
      {
        title: "UF/IFAS Extension Services MOU",
        partner: "University of Florida Board of Trustees",
        support: "County and UF/IFAS jointly provide Extension services. The County contributes local program approval, county staff and faculty support, office space, equipment, utilities, supplies, and operational funding; UF/IFAS provides Extension faculty oversight, specialists, training, and educational resources.",
        term: "MOU dated July 13, 2016; continues unless modified or terminated, with one year's written notice. Its use was reaffirmed on the June 30, 2026 Board agenda.",
        documentUrl: ""
      }
    ],
    "planning": [
      {
        title: "Okaloosa-Walton Transportation Planning Organization Interlocal Agreement",
        partner: "Okaloosa County and participating municipalities in the TPO area",
        support: "Walton County participates in the regional transportation policy board and its continuing transportation planning process, including regional plans and project priorities.",
        term: "TPO established by interlocal agreement in 1981; current agreement approved Feb. 19, 2015. The TPO continues to publish current plans and work programs.",
        documentUrl: ""
      },
      {
        title: "Public School Facilities Planning Interlocal Agreement",
        partner: "Walton County School District and the Cities of DeFuniak Springs, Freeport, and Paxton",
        support: "The County, School District, and municipalities coordinate school enrollment forecasts, development information, school site planning, and shared facility planning.",
        term: "Amended and restated in 2021; any party may withdraw after official action and 60 days' written notice. The County's current Comprehensive Plan continues to rely on the agreement.",
        documentUrl: ""
      }
    ],
    "solid-waste": [
      {
        title: "Paxton Solid Waste Disposal Interlocal Agreement",
        partner: "City of Paxton",
        support: "Walton County provides the City a disposal site at the County landfill and waives tipping fees for municipal solid waste generated in Paxton, excluding construction and demolition debris and tires brought by City residents. In return, Paxton turns over sales-tax proceeds it receives under the one-cent tax during the agreement term; remaining funds are distributed at each fiscal year-end under the state sales-tax formula. The County also agreed to remove the City's existing green box.",
        term: "Dated Jan. 27, 1995; renews automatically for successive 12-month periods unless either party gives 60 days' written notice before the end of a fiscal year.",
        documentUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/46014/Paxton-Interlocalpdf--Solid-Waste"
      },
      {
        title: "DeFuniak Springs Solid Waste Disposal Interlocal Agreement",
        partner: "City of DeFuniak Springs",
        support: "The City collects residential solid waste in DeFuniak Springs, excluding construction and demolition debris and tires, and delivers it to the County landfill. The City remits one-third of applicable sales-tax proceeds to the County; the parties reconcile costs annually. The County does not charge the City tipping fees for the covered waste.",
        term: "Original agreement dated Apr. 9, 2013, with 12-month renewals. Amendment No. 1 sets the termination date at Dec. 31, 2026; recorded Jan. 27, 2026.",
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
        term: "Board approved Oct. 28, 2025; effective upon full execution and continues indefinitely unless terminated, with review every three years.",
        documentUrl: ""
      }
    ],
    "tourism-beach-operations": [
      {
        title: "US 98 / US 331 Roadside Maintenance MOA",
        partner: "Florida Department of Transportation",
        support: "County assists FDOT with routine mowing, edging, sweeping, and litter removal along specified state-road areas; FDOT provides quarterly compensation.",
        term: "Oct. 1, 2025–Sep. 30, 2028; Board approved May 13, 2025.",
        documentUrl: ""
      }
    ]
  };

  // Shared with the Contractual Services Ledger's current-agreement register.
  window.WCDepartmentAgreements = DEPARTMENT_AGREEMENTS;
  // Keep the collected records in source while the register is being
  // prepared. Set this to true when the MOU/MOA/interlocal content is ready
  // to appear on department pages and the Contractual Services Ledger.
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

  function ready() {
    return (independent || content.querySelector(".wc-dept-function-services")) &&
      content.querySelector(".wc-board-department-profile:not(.wc-profile-snapshot--office)");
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
    var stats = { current: 0, prior: 0, personnel: 0, operating: 0, priorPersonnel: 0, lines: {} };
    rows.forEach(function (row) {
      var type = String(row.Object_Type || "").toLowerCase();
      var now = Number(row.FY2027_Proposed) || 0;
      if (!independent && type.indexOf("capital") >= 0) return;
      var before = Number(row.FY2026_Original_Budget || row.FY2026_Budget) || 0;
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
    return '<div class="wc-personnel-dept-summary wc-dept-beta-figures">' +
      '<div><span>' + budgetLabel + '</span><b>' + money(stats.current) + '</b><small>' + budgetScope + '</small></div>' +
      '<div><span>Change from FY 2026</span><b class="' + (stats.change < 0 ? "is-decrease" : "is-increase") + '">' + signed(stats.change, money(stats.change)) + '</b><small>' + (stats.pct === null ? "No FY 2026 base" : signed(stats.pct, Math.abs(stats.pct).toFixed(1) + "%") + " from " + money(stats.prior)) + '</small></div>' +
      ((!independent || stats.staffing.length) ? '<div><span>Budgeted positions</span><b>' + fteText(stats.fte) + ' FTE</b><small>' + (fteDelta === 0 ? "No change from FY 2026" : signed(fteDelta, fteText(Math.abs(fteDelta))) + " FTE from " + fteText(stats.priorFte)) + '</small></div>' : '') +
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

  // Opens a snapshot button's ledger popup, moves what it rendered into a
  // page section (nodes are moved, so toggles keep their handlers), and
  // closes the popup. Used to show every ledger open on its tab.
  function ledgerSection(button, title) {
    if (!button) return null;
    button.click();
    var modal = document.querySelector(".wc-budget-detail-modal:not(.wc-project-popup-modal)");
    var body = modal && modal.querySelector(".wc-budget-detail-body");
    // Some buttons fill the popup before it is shown, so check for content
    // rather than visibility.
    if (!body || !body.firstChild) return null;
    var section = document.createElement("section");
    section.className = "wc-dept-beta-ledger";
    section.innerHTML = '<div class="wc-dept-beta-ledger-head"><h2 class="wc-profile-section-title"></h2><div class="wc-dept-beta-ledger-tools"></div></div><div></div>';
    section.querySelector("h2").textContent = title;
    var tools = section.querySelector(".wc-dept-beta-ledger-tools");
    Array.prototype.forEach.call(modal.querySelectorAll(".wc-budget-detail-header-toggle, .wc-budget-detail-header-action"), function (el) {
      el.classList.remove("wc-budget-detail-header-toggle", "wc-budget-detail-header-action");
      tools.appendChild(el);
    });
    var holder = section.lastElementChild;
    holder.className = String(body.className).replace(/\bwc-budget-detail-body\b/, "").trim() + " wc-dept-beta-ledger-body";
    while (body.firstChild) holder.appendChild(body.firstChild);
    var close = modal.querySelector(".wc-budget-detail-close");
    if (close) close.click();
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
  function foldIntoLedger(ledgerSection, contractSection, capitalSection, expenses) {
    var detailRow = ledgerSection && ledgerSection.querySelector("tr.wc-budget-line-detail-row");
    var capitalTotal = ledgerSection?.querySelector("tr.wc-profile-capital-total-row");
    var table = (detailRow || capitalTotal)?.closest("table");
    if (!table) return false;
    Array.prototype.forEach.call(table.querySelectorAll("tbody tr.wc-budget-line-detail-row.wc-budget-line-zero-prior-budget"), function (row) {
      if (row.classList.contains("wc-budget-line-zero-current") || row.classList.contains("wc-table-subtotal-row")) return;
      row.classList.add("wc-beta-show");
    });
    var contractRows = contractSection ? Array.from(contractSection.querySelectorAll("tbody tr:not(.wc-table-total-row)")) : [];
    var expenseRows = Array.from(table.querySelectorAll("tbody tr.wc-budget-line-detail-row:not(.wc-table-subtotal-row):not(.wc-budget-line-zero-current)"));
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
    var statementText = Array.prototype.filter.call(functionSection ? functionSection.children : [], function (el) { return el.tagName === "P"; });
    var goalChain = content.querySelector(".wc-dept-goal-chain");
    var goalLabel = goalChain && goalChain.querySelector(".wc-dept-services-label");
    var goalPair = goalChain && goalChain.querySelector(".wc-dept-goal-pair");
    var servicesHead = goalChain && goalChain.querySelector(".wc-dept-core-services-head");
    var serviceNote = goalChain && goalChain.querySelector(".wc-profile-service-note");
    var measureList = goalChain && goalChain.querySelector(".wc-dept-service-measure-list");
    var snapshot = content.querySelector(".wc-board-department-profile:not(.wc-profile-snapshot--office)");
    var officeSnapshots = Array.from(content.querySelectorAll(".wc-profile-snapshot--office"));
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
    var narrativeBlock = document.getElementById("department-narrative") || functionSection || snapshot;
    while (narrativeBlock.parentElement !== content) narrativeBlock = narrativeBlock.parentElement;
    var placeholder = content.querySelector("#department-performance-table");

    // Tabs
    var tabs = [
      ["overview", "Overview"],
      ["budget", "Budget"],
      ["budget-graph", "Budget Graph"],
      ["revenue", "Revenue"],
      ["staffing", "Staffing"],
      ["services", "Services & Performance"]
    ];
    // Supporting Document sits right after Budget.
    tabs.splice(2, 0, ["submitted", "Supporting Document"]);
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
    if (comparisonTemplate || comparisonData) tabs.splice(2, 0, ["comparison", "Comparison"]);
    var stateAidMount = content.querySelector("#department-state-aid-tables");
    if (stateAidMount) tabs.splice(2, 0, ["state-aid", "State Aid"]);

    var departmentSlug = location.pathname.split("/").pop().replace(/\.html$/, "");
    var departmentAgreements = DEPARTMENT_AGREEMENTS[departmentSlug] || [];
    var showCurrentAgreements = window.WC_SHOW_CURRENT_AGREEMENTS === true;

    // Build rows through the same cleanup used by the Contractual Services
    // Ledger so each item uses the same service, funding, and document link.
    var contractRows = [];
    var budgetApi = window.WCBudgetData;
    if (budgetApi && typeof budgetApi.getContractualServicesRowsFromExpenses === "function") {
      if (officeSnapshots.length && typeof budgetApi.getCombinedDepartmentOffices === "function") {
        var officeData = budgetApi.getCombinedDepartmentOffices(departmentName) || [];
        officeSnapshots.forEach(function (officeSnapshot) {
          var office = officeSnapshot.closest(".tourism-admin-section");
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
    if (contractRows.length || (showCurrentAgreements && departmentAgreements.length)) tabs.splice(2, 0, ["contracts", "Contracts & Agreements"]);

    var bar = document.createElement("div");
    bar.className = "wc-click-through-tabs wc-dept-beta-tabs";
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", heading.textContent.trim() + " topics");
    bar.innerHTML = tabs.map(function (tab) {
      return '<button type="button" role="tab" id="dept-tab-' + tab[0] + '" aria-controls="dept-panel-' + tab[0] + '" data-dept-tab="' + tab[0] + '" aria-selected="false" tabindex="-1">' + tab[1] + "</button>";
    }).join("");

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
    var services = panel("services");
    var contracts = panel("contracts");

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
        var vendor = String(row.Vendor || "").trim() || "Not listed";
        var agreement = String(row.Contract_No || "").trim() || "Not provided";
        var agreementHtml = row.Contract_Link
          ? '<a class="wc-contract-document-link" href="' + escapeHtml(row.Contract_Link) + '" target="_blank" rel="noopener">View document</a>'
          : escapeHtml(agreement);
        var tr = document.createElement("tr");
        tr.innerHTML = '<td>' + escapeHtml(item) + '</td><td>' + escapeHtml(vendor) + '</td><td>' + escapeHtml(row.Contract_Status) + '</td><td>' + agreementHtml + '</td><td class="num">' + escapeHtml(window.WCBudgetData.formatCurrency(row.Amount)) + '</td>';
        tableBody.appendChild(tr);
      });
      tableWrap.appendChild(table);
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

    // Budget: the expenditures card. Revenue: the revenue card with its
    // source and the revenue ledger shown inline. Staffing: the personnel
    // ledger shown inline in place of the position card.
    var cards = Array.prototype.slice.call(snapshot.querySelectorAll(".wc-profile-snapshot-card"));
    var cardWithKicker = function (pattern) {
      return cards.find(function (card) {
        var kicker = card.querySelector(".wc-profile-snapshot-kicker");
        return kicker && pattern.test(kicker.textContent);
      });
    };
    var revenueCard = cardWithKicker(/revenue/i);
    var positionCard = cardWithKicker(/position/i);
    var revenueMount = document.getElementById("department-revenue-table");
    var secondarySnapshot = independent && content.querySelector(".court-innovations-supplemental-tables .wc-independent-office-snapshot");
    // Budget: every expenditure ledger open as its own section, in place
    // of the Expenditures Summary card. The snapshot section stays (hidden)
    // because it holds the page's ledger mounts.
    var expenseCard = cardWithKicker(/expend/i);
    if (expenseCard && !officeSnapshots.length) {
      var budgetSections = {};
      Array.prototype.forEach.call(expenseCard.querySelectorAll(".wc-profile-snapshot-actions button, .wc-profile-snapshot-actions a"), function (button) {
        var title = button.textContent.replace(/^\s*View\s+/i, "").trim();
        var section = ledgerSection(button, title);
        if (!section) return;
        budgetSections[title.toLowerCase()] = section;
        (title.toLowerCase() === "budget graph" ? budgetGraph : budget).appendChild(section);
      });
      if (!budgetSections["budget ledger"] && !snapshot.hidden) {
        budget.appendChild(expenseCard);
      }
      // The graph's legend goes in its heading row so the chart can use the
      // full width (its buttons keep their show/hide handlers).
      var graph = budgetSections["budget graph"];
      var legend = graph && graph.querySelector(".wc-snapshot-chart-legend");
      if (legend) graph.querySelector(".wc-dept-beta-ledger-tools").appendChild(legend);
      // Capital items and contracts are shown as lines in the Budget Ledger
      // rather than as separate tables.
      var ledger = budgetSections["budget ledger"];
      if (ledger) foldIntoLedger(ledger, budgetSections["contractual services"],
        budgetSections["capital investments"], window.WCBudgetData.getDepartmentExpenses(departmentName));
    }
    budget.appendChild(snapshot);

    // Built from the same popup content as the Budget Ledger so the two
    // look alike (the page's own hidden copy uses smaller table styles).
    // The page finishes that hidden copy a moment after it first renders,
    // so retry briefly until it has content; it always goes first on the tab.
    var whoPaysSection = null;
    function addRevenueLedger(attempt) {
      var toggle = revenueMount && revenueMount.querySelector(".wc-view-budget-lines-toggle");
      var detail = toggle && document.getElementById(toggle.getAttribute("data-target"));
      var section = detail && detail.querySelector("table") ? ledgerSection(toggle, "Revenue Budget Ledger") : null;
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
    // Revenue shows only the ledger, with View Who Pays under it (the
    // button keeps its click handler when moved).
    if (revenueCard && !officeSnapshots.length) {
      var whoPays = Array.prototype.find.call(revenueCard.querySelectorAll("button, a"), function (el) { return /who pays/i.test(el.textContent); });
      whoPaysSection = ledgerSection(whoPays, "Who Pays Ledger");
      revenueCard.remove();
    }
    // Hide the emptied snapshot only after every ledger has been captured
    // (its buttons ignore clicks while hidden).
    snapshot.hidden = true;
    if (independent) {
      var revenueLedger = revenueMount?.querySelector(".wc-budget-lines-detail table") &&
        ledgerSection(revenueCard?.querySelector("[data-independent-revenue-sheet-trigger]"), "Revenue Budget Ledger");
      if (revenueLedger) {
        revenue.appendChild(revenueLedger);
        mergeWhoPays(revenueLedger, whoPaysSection);
      } else if (whoPaysSection?.querySelector("table")) {
        revenue.appendChild(whoPaysSection);
      }
    } else if (!officeSnapshots.length) {
      window.setTimeout(function () { addRevenueLedger(0); }, 0);
    }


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
    content.querySelectorAll(".wc-profile-snapshot-fte-requests").forEach(function (callout) {
      callout.remove();
    });
    var useOfficeStaffingSummary = independent && departmentName !== "Board of County Commissioners";
    if (useOfficeStaffingSummary) {
      var positionButton = positionCard?.querySelector("[data-independent-personnel-ledger-trigger]");
      var positionLedger = ledgerSection(positionButton, "Personnel Ledger");
      if (positionCard) {
        if (positionLedger) positionButton.remove();
        staffing.appendChild(positionCard);
      }
      if (positionLedger) staffing.appendChild(positionLedger);
    } else if (personnelHtml && !officeSnapshots.length) {
      if (positionCard) {
        positionCard.querySelectorAll(".wc-profile-snapshot-director").forEach(function (detail) {
          staffing.appendChild(detail);
        });
      }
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
      var staffingDirector = staffing.querySelector(":scope > .wc-profile-snapshot-director");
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
    } else if (positionCard && !officeSnapshots.length) {
      staffing.appendChild(positionCard);
    } else if (!officeSnapshots.length) {
      staffing.insertAdjacentHTML("beforeend", '<p class="wc-data-empty">No position detail is available for this department.</p>');
    }

    // Combined Tourism pages have independently budgeted offices. Use the
    // already-bound office actions rather than the empty combined mounts.
    officeSnapshots.forEach(function (officeSnapshot) {
      var office = officeSnapshot.closest(".tourism-admin-section");
      var officeHeading = office && office.querySelector(".tourism-admin-section-title");
      var label = officeHeading ? officeHeading.textContent.trim() : (office && TOURISM_OFFICE_LABELS[office.id]) || departmentName;
      // One office on its own uses the plain titles every department uses.
      var titlePrefix = singleTourismOffice ? "" : label + " · ";
      var captured = new Set();
      function addOfficeSection(target, selector, title) {
        var section = ledgerSection(officeSnapshot.querySelector(selector), titlePrefix + title);
        if (section) {
          target.appendChild(section);
          captured.add(selector);
        }
        return section;
      }
      var officeBudget = addOfficeSection(budget, "[data-office-operating-budget-sheet-trigger]", "Budget Ledger");
      var officeGraph = addOfficeSection(budgetGraph, "[data-office-graph-trigger]", "Budget Graph");
      var officeLegend = officeGraph && officeGraph.querySelector(".wc-snapshot-chart-legend");
      if (officeLegend) officeGraph.querySelector(".wc-dept-beta-ledger-tools").appendChild(officeLegend);
      var officeCapital = addOfficeSection(budget, "[data-office-capital-trigger]", "Capital Investments");
      var officeContracts = addOfficeSection(budget, "[data-office-contracts-trigger]", "Contractual Services");
      if (officeBudget) {
        var officeData = window.WCBudgetData.getCombinedDepartmentOffices(departmentName).find(function (data) {
          return office && data.id === office.id;
        });
        foldIntoLedger(officeBudget, officeContracts, officeCapital, officeData?.expenses);
      }
      var officeRevenue = addOfficeSection(revenue, "[data-office-revenue-sheet-trigger]", "Revenue Budget Ledger");
      var officePayers = addOfficeSection(revenue, "[data-office-who-pays-trigger]", "Who Pays");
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
        captured.add("[data-office-personnel-ledger-trigger]");
      } else {
        officeStaffing = addOfficeSection(staffing, "[data-office-personnel-ledger-trigger]", "Personnel Ledger");
      }
      if (Array.from(officeSnapshot.querySelectorAll(".wc-profile-snapshot-actions button")).every(function (button) {
        return Array.from(captured).some(function (selector) { return button.matches(selector); });
      })) officeSnapshot.hidden = true;
    });

    if (secondarySnapshot) {
      [
        [budget, "[data-court-innovations-ledger-trigger]", "Court Innovations · Budget Ledger"],
        [budgetGraph, "[data-court-innovations-graph-trigger]", "Court Innovations · Budget Graph"],
        [revenue, "[data-court-innovations-revenue-trigger]", "Court Innovations · Revenue Ledger"]
      ].forEach(function ([target, selector, label]) {
        var ledger = ledgerSection(secondarySnapshot.querySelector(selector), label);
        if (ledger) {
          target.appendChild(ledger);
          if (target === revenue) mergeWhoPays(ledger, ledgerSection(secondarySnapshot.querySelector("[data-court-innovations-who-pays]"), "Who Pays"), "court innovations");
        }
      });
      secondarySnapshot.hidden = true;
    }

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
    var submitted = panel("submitted");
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
    if (submittedDoc) {
      var pdfUrl = "../assets/documents/submitted-budgets/" + submittedDoc.file;
      submitted.innerHTML =
        '<div class="wc-dept-beta-submitted-head">' +
          '<h2 class="wc-profile-section-title">Submitted Budget Request</h2>' +
        '</div>' +
        '<iframe class="wc-dept-beta-submitted-frame" src="' + pdfUrl + '#view=FitH" title="' + escapeHtml(departmentName) + ' submitted budget request" loading="lazy"></iframe>';
    }
    var panels = { overview: overview, budget: budget, contracts: contracts, "state-aid": stateAidPanel, "budget-graph": budgetGraph, revenue: revenue, staffing: staffing, services: services, submitted: submitted, comparison: comparison };
    tabs = tabs.filter(function ([key]) {
      if (key === "submitted") return !!submittedDoc;
      if (key === "budget-graph") return budgetGraph.hasChildNodes();
      // No core services or measures (e.g. Tourism Administration): the
      // tab would only hold boilerplate, so leave it out.
      if (key === "services") return !!services.querySelector(".wc-dept-service-block, table");
      return !independent || key === "overview" || key === "budget" || panels[key].textContent.trim();
    });
    bar.querySelectorAll("[data-dept-tab]").forEach(function (button) {
      if (!tabs.some(function ([key]) { return key === button.dataset.deptTab; })) button.remove();
    });
    if (stats) {
      var figures = document.createElement("div");
      figures.innerHTML = keyFiguresHtml(stats);
      anchor.parentNode.insertBefore(figures.firstChild, anchor);
    }
    anchor.parentNode.insertBefore(bar, anchor);
    bar.after(...tabs.map(function ([key]) { return panels[key]; }));
    // Keep remaining narrative content, including office sections, maps and
    // program snapshots that were not part of the Emergency Management page.
    if (goalChain) {
      if (serviceNote) serviceNote.remove();
      if (goalChain.textContent.trim()) services.appendChild(goalChain);
      else goalChain.remove();
    }
    if (serviceNote) services.appendChild(serviceNote);
    if (narrativeBlock !== snapshot) overview.appendChild(narrativeBlock);
    if (independent) {
      content.querySelectorAll(":scope > .wc-commissioner-cards, :scope > .wc-constitutional-officer-portrait, :scope > .wc-image-card").forEach(function (detail) {
        overview.appendChild(detail);
      });
    }
    var publicSafety = snapshot.querySelector(".wc-program-safety-section");
    if (publicSafety) budget.appendChild(publicSafety);
    var lifeguardMap = snapshot.querySelector(".wc-lifeguard-summary-map");
    if (lifeguardMap) overview.appendChild(lifeguardMap);
    content.querySelectorAll(".public-works-map-section").forEach(function (section) {
      overview.appendChild(section);
    });
    var stateAid = content.querySelector("#department-state-aid-tables");
    if (stateAid) {
      stateAid.querySelectorAll(".wc-budget-lines-detail").forEach(function (detail, index) {
        var section = document.createElement("section");
        var title = document.createElement("h2");
        title.className = "wc-profile-section-title";
        title.textContent = index === 0 ? "State Aid Expenditures" : "State Aid Revenue";
        detail.hidden = false;
        section.append(title, detail);
        stateAidPanel.appendChild(section);
      });
      stateAid.remove();
    }
    if (placeholder && !placeholder.textContent.trim()) placeholder.hidden = true;

    var buttons = Array.prototype.slice.call(bar.querySelectorAll("[data-dept-tab]"));
    function select(key, focus, preserveHash) {
      if (!tabs.some(function (t) { return t[0] === key; })) key = "overview";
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
    if (officeSnapshots.length && !staffing.textContent.trim()) {
      staffing.innerHTML = '<p class="wc-data-empty">No position detail is available for this department.</p>';
    }
    if (!independent && !services.textContent.trim()) {
      services.innerHTML = '<p class="wc-data-empty">No department-wide performance detail is available on this page.</p>';
    }
    var hash = location.hash.slice(1);
    var anchoredPanel = document.getElementById(hash)?.closest("[data-dept-panel]");
    select(anchoredPanel ? anchoredPanel.dataset.deptPanel : hash || "overview", false, !!anchoredPanel);
    if (anchoredPanel) document.getElementById(hash).scrollIntoView();
  }

  if (ready()) { build(); return; }
  var observer = new MutationObserver(function () {
    if (!ready()) return;
    observer.disconnect();
    // Let department-services.js finish its own pass first.
    window.setTimeout(build, 60);
  });
  observer.observe(content, { childList: true, subtree: true });
  window.setTimeout(function () { observer.disconnect(); }, 15000);
})();
