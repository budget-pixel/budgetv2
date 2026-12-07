

// search-data.js

window.wcProjectSearchBaseUrl = window.location.pathname.indexOf("/pages/") !== -1
  ? "../index.html?explorer=capital"
  : "index.html?explorer=capital";

var wcCoreBudgetPages = [
  { title:"Privacy Statement", section:"Website Information", href:"privacy.html", keywords:["privacy","cookies","analytics","public records","data"] },
  { title:"GFOA Distinguished Budget Presentation Award", section:"Our County", href:"gfoa-distinguished-budget-presentation-award.html" },
  { title:"Our County", section:"Our County", href:"our-county.html" },
  { title:"Overview of Walton County", section:"Our County", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd2e29b2249e0a5b99" },
  { title:"Organizational Structure", section:"Our County", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd1af21806371d68e7" },
  { title:"Budget Ledgers", section:"Financial Overview", href:"budget-overview.html" },
  { title:"Full Budget Document", section:"Financial Overview", href:"budget-book.html", keywords:["pdf","full budget","print budget","download budget","whole budget","budget publication","budget book","offline","page flip"] },
  { title:"Constitutional Officers", section:"Constitutional Officers", href:"../index.html?explorer=constitutional" },
  { title:"Departments", section:"Departments", href:"departments.html" },
  { title:"Budget Process", section:"Financial Overview", href:"budget-process.html" },
  { title:"Budget Calendar", section:"Financial Structure, Policies, and Process", href:"budget-calendar.html" },
  { title:"Fund Descriptions and Structure", section:"Financial Structure, Policies, and Process", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd623edf6822e6e54d" },
  { title:"Department to Fund Relationship", section:"Financial Structure, Policies, and Process", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbdcf5e99561d6ee920" },
  { title:"Financial Policies", section:"Financial Structure, Policies, and Process", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd42737a8f8389d90a" },
  { title:"Budget Policy", section:"Financial Policies", href:"policy-budget.html", keywords:["budget policy", "chapter 129", "chapter 200", "balanced budget", "tentative budget"] },
  { title:"Budget Transfers and Amendments Policy", section:"Financial Policies", href:"policy-budget-transfers.html", keywords:["budget transfer", "budget amendment", "interfund transfer", "appropriation unit", "roll-forward"] },
  { title:"Investment Policy", section:"Financial Policies", href:"policy-investment.html", keywords:["investment policy", "investments", "portfolio", "investment committee", "liquidity"] },
  { title:"Cash Handling Policy", section:"Financial Policies", href:"policy-cash-handling.html", keywords:["cash handling", "deposits", "receipts", "refunds", "deposit transmittal"] },
  { title:"Capital Asset Policy", section:"Financial Policies", href:"policy-capital-asset.html", keywords:["capital asset", "capitalization threshold", "depreciation", "useful life", "fixed assets"] },
  { title:"Grants Administration Handbook", section:"Financial Policies", href:"policy-grants.html", keywords:["grants", "grant administration", "subrecipient", "grant closeout", "2 cfr 200"] },
  { title:"Indirect Administrative Cost Allocation Policy", section:"Financial Policies", href:"policy-indirect-cost-allocation.html", keywords:["indirect cost", "cost allocation", "cost allocation plan", "administrative cost"] },
  { title:"Library Donation Policy", section:"Financial Policies", href:"policy-library-donation.html", keywords:["library donation", "donations", "library"] },
  { title:"Anti-Fraud Policy", section:"Financial Policies", href:"policy-anti-fraud.html", keywords:["fraud", "anti-fraud", "misappropriation", "investigation"] },
  { title:"Whistleblower Protection Policy", section:"Financial Policies", href:"policy-whistleblower.html", keywords:["whistleblower", "retaliation", "report misconduct"] },
  { title:"Personally Identifiable Information Policy", section:"Financial Policies", href:"policy-pii.html", keywords:["pii", "personally identifiable information", "privacy", "data breach", "protected pii"] },
  { title:"Travel Policy", section:"Financial Policies", href:"policy-travel.html", keywords:["travel", "mileage", "per diem", "meal allowance", "lodging", "travel reimbursement"] },
  { title:"Consolidated Budget Ledger", section:"Financial Overview", href:"consolidated-financial-schedules.html" },
  { title:"Fund Financial Ledger", section:"Financial Overview", href:"fund-financial-schedules.html" },
  { title:"Revenue Budget", section:"Financial Overview", href:"../index.html?explorer=revenue" },
  { title:"Department Budget Explorer", section:"Financial Overview", href:"../index.html?explorer=departments" },
  { title:"Other Agencies and Court-Related Functions Budget Explorer", section:"Financial Overview", href:"../index.html?explorer=independent" },
  { title:"Expenditure Ledger", section:"Financial Summaries", href:"summary-of-expenses.html" },
  { title:"Budget Adjustments", section:"Financial Overview", href:"summary-of-budget-changes-and-adjustments.html" },
  { title:"Interfund Transfer Ledger", section:"Financial Overview", href:"summary-of-interfund-transfers.html" },
  { title:"Personnel Budget", section:"Financial Overview", href:"../index.html?explorer=personnel" },
  { title:"Machinery, Vehicles, & Equipment Ledger", section:"Capital Budget", href:"summary-of-machinery-vehicles-and-equipment.html" },
  { title:"Property Tax Allocation Ledger", section:"Financial Overview", href:"summary-of-property-tax-allocations.html" },
  { title:"Contractual Services Ledger", section:"Financial Overview", href:"summary-of-contractual-services.html" },
  { title:"Transaction Search", section:"Financial Summaries", href:"transaction-search.html", keywords:["forensic audit","vendor search","payments","vendor payments","spending search","every transaction","raw transactions","citizen audit"] },
  { title:"Financials", section:"Financial Overview", href:"budget-overview.html" },
  { title:"Supporting Budget Documentation", section:"Financial Overview", href:"supporting-budget-documentation.html" },
  { title:"TRIM Newspaper Advertisements", section:"Supporting Budget Documentation", href:"trim-newspaper-advertisements.html" },
  { title:"Board of County Commissioners", section:"Constitutional Officers", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbc6947be859271a418" },
  { title:"Clerk of Courts & County Comptroller", section:"Constitutional Officers", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbcc965cb8dc61a1909" },
  { title:"Property Appraiser", section:"Constitutional Officers", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbc872420fe4b9ad729" },
  { title:"Sheriff's Office", section:"Constitutional Officers", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbccae62897761aea36" },
  { title:"Supervisor of Elections", section:"Constitutional Officers", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbc238b94b182a17be3" },
  { title:"Tax Collector", section:"Constitutional Officers", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbc5a7603d48c5d254c" },
  { title:"Circuit Court", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd8610a5581eec0eb5" },
  { title:"County Court", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd80c5b0f0529f9f19" },
  { title:"Court Technology & Innovations", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbda7032c6c388f5159" },
  { title:"Guardian Ad Litem", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbda641a1ab299d7803" },
  { title:"Medical Examiner", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd185c827885253858" },
  { title:"Non-Profit Funding Program", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbdcb2c399f2c8536fd" },
  { title:"Public Defender", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd71fca7e3dc1ad0fa" },
  { title:"South Walton Fire & State Control", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd799cff81b62a9d04" },
  { title:"State Attorney", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbdfba867c19eddf0d3" },
  { title:"Statutory Agency Funding", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbdd8b75e8172b9646a" },
  { title:"Other Agency Funding", section:"Autonomous Entities", href:"other-agency-funding.html" },
  { title:"DeFuniak Springs CRA", section:"Autonomous Entities", href:"defuniak-springs-cra.html" },
  { title:"E911 Fund", section:"Autonomous Entities", href:"e911-fund.html" },
  { title:"Municipal Service Benefit Unit Fund (Daughette Canal)", section:"Autonomous Entities", href:"municipal-service-benefit-unit-fund.html" },
  { title:"Recreation Plat Fee Fund Capital Ledger", section:"Capital Improvement Plan", href:"recreation-plat-fee-fund.html" },
  { title:"Sidewalk Fund Capital Ledger", section:"Capital Improvement Plan", href:"sidewalk-fund.html" },
  { title:"Walton County Health Department", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd55c6cf9367a9f70d" },
  { title:"Building Construction and Maintenance", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbe4a1b46dae2cd66cc" },
  { title:"Building Department", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd8e620c6522929798" },
  { title:"Code Compliance", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd5e724bfe505af7d1" },
  { title:"County Administration Offices", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd15a00b5b02701878" },
  { title:"Eagle Springs Golf and Recreation Center", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd67c50a9caf8aa87f" },
  { title:"Eagle Springs Grill", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbdfe52b05dd76fe3e9" },
  { title:"Emergency Management", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbdfa0047aa8047423d" },
  { title:"Engineering Department", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd0fd7d79954f0d697" },
  { title:"Environmental Services", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbdd658e0914c4e22af" },
  { title:"Extension Office", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbde2e896043bd2da11" },
  { title:"Geographic Info Systems", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbee3bceee932fc0d87" },
  { title:"Housing & Urban Development", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbe639ac21532bb2142" },
  { title:"Human Resources", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbe479fad77bfe0b08c" },
  { title:"Libraries", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbea6376f80ba7f7b69" },
  { title:"Mosquito Control", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbeba6bb0c34fe13bcc" },
  { title:"Mossy Head Wastewater Treatment Facility", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbe3d7c82948e99141a" },
  { title:"Office of Management and Budget", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbe31d617f90d821387" },
  { title:"Office of the County Attorney", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbed0f2f4405191cf7e" },
  { title:"Planning", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbeee8cc7637f457744" },
  { title:"Probation", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbeaab1d7fbd1d2ba62" },
  { title:"Public Works", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbe512b64f66f25b84d" },
  { title:"Purchasing", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbe30c197fb7c61e522" },
  { title:"Recreation", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbeb2d7e817998fc5b3" },
  { title:"Soil Conservation", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbec41205b833c4df0e" },
  { title:"Solid Waste", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbe3d0fefca6b1a531e" },
  { title:"Tourism Administration", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbe794aa4891a3dc024" },
  { title:"Tourism Beach Operations", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbed36e2967b08392bf" },
  { title:"Tourism Lifeguard Services", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbecf8c02d147a19f9f" },
  { title:"Veteran Services", section:"Departments", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbf22a7f73b8c6a62b4" },
  { title:"Capital Budget", section:"Capital Budget", href:"../index.html?explorer=capital" },
  { title:"Capital Improvement Plan Overview", section:"Capital Improvement Plan", href:"capital-improvement-plan.html" },
  { title:"CIP Project Search", section:"Capital Improvement Plan", href:"../index.html?explorer=capital" },
  { title:"Transportation and Infrastructure Capital Ledger", section:"Capital Budget", href:"cip-capital-projects.html" },
  { title:"Sheriff Capital Project Ledger", section:"Capital Improvement Plan", href:"cip-sheriff.html" },
  { title:"Tourist Development Fund Capital Ledger", section:"Capital Improvement Plan", href:"cip-tourist-development.html" },
  { title:"Debt Ledger", section:"Financial Overview", href:"debt-overview.html" },
  { title:"Financial Forecast", section:"Debt and Financial Forecast", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd986e584c322f6216" },
  { title:"Glossary, Acronyms, and Frequently Asked Questions", section:"Our County", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd48feef483c784fe0" },
  { title:"Statistical & Supplemental Information", section:"Our County", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbd1da6285c17aaf19a" }
];

// Temporarily hidden while pages are in draft. Remove the title here to restore.
var wcHiddenBudgetPageTitles = new Set([
  // Merged into the homepage Personnel Budget Explorer popup,
  // which now covers both FTE counts and personnel dollar cost -- the old
  // page is a redirect stub, kept out of search so it doesn't show up as a
  // second, stale result next to the real page.
  "Summary of Personnel Cost"
]);

(function(){
  const keywordMap = {
    "Home": [
      "contents", "index", "navigation", "budget book", "budget sections", "chapters", "pages", "find a page", "where is"
    ],

    "Table of Contents": [
      "table of contents", "contents", "index", "budget guide", "site guide", "budget sections", "chapters", "pages", "directory", "find a page", "where is", "navigation"
    ],

    "GFOA Distinguished Budget Presentation Award": [
      "gfoa", "distinguished budget award", "budget presentation award", "award", "recognition", "government finance officers association", "budget award criteria"
    ],

    "Our County": [
      "our county", "county overview", "county profile", "overview of walton county", "organizational structure", "governance", "demographics", "community profile", "statistical", "supplemental", "glossary", "faq", "frequently asked questions", "acronyms", "strategic initiatives", "priorities", "goals"
    ],

    "Overview of Walton County": [
      "county profile", "community profile", "demographics", "population", "history", "location", "walton county", "about the county", "economic indicators", "county overview"
    ],

    "Organizational Structure": [
      "org chart", "organization chart", "departments", "county structure", "governance", "board structure", "reporting structure", "administration structure"
    ],

    "Budget Ledgers": [
      "budget overview", "financial overview", "overview hub", "budget process", "calendar", "transmittal", "budget message", "county profile", "fund structure", "financial policies", "strategic initiatives"
    ],

    "Departments": [
      "departments", "department directory", "services", "office directory", "county services", "browse departments", "department budgets", "department staffing", "performance measures"
    ],

    "Budget Process": [
      "budget process", "budget development", "budget cycle", "budget preparation", "budget review", "workshops", "budget adoption", "public hearing", "final budget", "final budget", "omb", "department requests", "basis of budgeting", "gaap", "modified accrual", "encumbrance", "grant revenue", "budget amendment", "amendment process", "budget implementation", "budgetary control", "gfoa"
    ],

    "Budget Calendar": [
      "calendar", "budget calendar", "timeline", "key dates", "budget dates", "hearings", "public hearing", "truth in millage", "trim", "millage dates", "budget workshops", "adoption dates", "public involvement", "public participation", "community feedback", "meeting notifications", "news flash", "gfoa"
    ],

    "Fund Descriptions and Structure": [
      "funds", "fund structure", "fund accounting", "general fund", "special revenue fund", "capital projects fund", "enterprise fund", "internal service fund", "governmental funds", "fiduciary funds", "fund descriptions"
    ],

    "Department to Fund Relationship": [
      "department fund", "which fund", "fund relationship", "department funding", "funded by", "department to fund", "general fund departments", "special revenue departments"
    ],

    "Property Tax Allocation Ledger": [
      "property tax", "property taxes", "ad valorem", "millage", "what does my property tax fund", "what does my property tax pay for", "tax allocation", "tax breakdown", "where do my taxes go"
    ],

    "Contractual Services Ledger": [
      "contractual services", "summary of contractual services", "contracts", "professional services", "other services", "outside vendor", "vendor spending", "contract spending"
    ],

    "Financial Policies": [
      "policies", "financial policy", "reserve policy", "fund balance", "debt policy", "investment policy", "budget policy", "accounting policy", "fiscal policy", "reserves", "policy book", "travel policy", "cash handling", "grants handbook", "capital asset policy", "anti-fraud", "whistleblower", "personally identifiable information"
    ],

    "Consolidated Budget Ledger": [
      "consolidated schedule", "financial schedule", "financial ledger", "all funds", "total all funds", "total revenues", "total expenses", "revenues by fund", "expenses by fund", "fund totals", "combined schedule", "summary schedule"
    ],

    "TRIM Newspaper Advertisements": [
      "trim advertisement", "newspaper ad", "notice of budget hearing", "budget summary advertisement", "rolled-back rate", "rollback rate", "print budget notice", "final budget hearing"
    ],

    "Fund Financial Ledger": [
      "fund schedule", "fund financials", "fund ledger", "fund detail", "general fund schedule", "transportation fund", "fine and forfeiture fund", "tourist development fund", "solid waste fund", "capital projects fund", "non-major funds", "fund revenue", "fund expense"
    ],

    "Revenue Budget": [
      "revenues", "revenue", "revenue summary", "property taxes", "ad valorem taxes", "ad valoram taxes", "taxes", "tourist development taxes", "tdt", "tourist tax", "bed tax", "sales tax", "charges for services", "intergovernmental revenues", "fines", "forfeitures", "miscellaneous revenue", "permits", "fees", "special assessments", "millage", "taxable value"
    ],

    "Expenditure Ledger": [
      "expenses", "expenditures", "spending", "expense summary", "appropriations", "operating expenses", "personnel services", "operating costs", "capital outlay", "debt service", "public safety", "general government", "transportation", "culture recreation", "human services"
    ],

    "Interfund Transfer Ledger": [
      "transfers", "interfund transfers", "transfer in", "transfer out", "other financing sources", "other financing uses", "fund transfers", "subsidy", "fund support"
    ],

    "Personnel Budget": [
      "personnel", "positions", "fte", "full time equivalent", "staffing", "headcount", "employees", "authorized positions", "new positions", "vacancies", "payroll", "salary", "benefits",
      "personnel cost", "payroll cost", "salaries", "wages", "fica", "medicare", "retirement", "health insurance", "workers compensation", "personnel services", "salary cost", "cost of personnel", "functional area", "cola"
    ],

    "Machinery, Vehicles, & Equipment Ledger": [
      "machinery", "vehicles", "equipment", "fleet", "capital equipment", "mve", "vehicle replacement", "equipment replacement", "heavy equipment", "trucks", "public works equipment"
    ],

    "Financials": [
      "financials", "financial hub", "financial summaries", "revenues", "expenses", "fund schedules", "debt", "forecast", "transfers", "personnel", "equipment", "supplemental"
    ],

    "Supporting Budget Documentation": [
      "supporting budget documentation", "budget documentation", "supporting documents", "budget documents", "budget requests", "budget certification", "certifications", "financial policies", "policy documents", "ordinances", "fee schedules", "reference workbooks", "trim workbook", "clerk budget", "sheriff budget certification", "agency requests"
    ],

    "Board of County Commissioners": [
      "bcc", "board", "commissioners", "county commission", "county commissioners", "district commissioners", "governing board", "legislative", "board budget"
    ],

    "Clerk of Courts & County Comptroller": [
      "clerk", "clerk of court", "comptroller", "finance", "accounting", "court records", "official records", "constitutional officer", "clerk budget"
    ],

    "Property Appraiser": [
      "property appraiser", "assessed value", "taxable value", "property values", "assessment", "ad valorem", "ad valoram", "property taxes", "tax roll", "constitutional officer"
    ],

    "Sheriff's Office": [
      "sheriff", "law enforcement", "public safety", "deputies", "jail", "corrections", "detention", "patrol", "sheriff office", "constitutional officer", "fine and forfeiture",
      "animal control", "fire rescue", "jail operations", "911 dispatch", "911 distribution", "emergency dispatch"
    ],

    "Supervisor of Elections": [
      "elections", "supervisor elections", "voting", "election administration", "voter registration", "polling places", "constitutional officer"
    ],

    "Tax Collector": [
      "tax collector", "tax collection", "property tax collection", "licenses", "tags", "dmv", "business tax", "tourist development tax collection", "constitutional officer"
    ],

    "Circuit Court": [
      "circuit court", "court", "judicial", "court services", "courthouse", "trial court", "state court"
    ],

    "County Court": [
      "county court", "court", "judicial", "misdemeanor", "civil traffic", "small claims", "court services"
    ],

    "Court Technology & Innovations": [
      "court technology", "court tech", "technology", "innovations", "case management", "court systems", "judicial technology"
    ],

    "Guardian Ad Litem": [
      "guardian ad litem", "gal", "child advocacy", "children", "dependency court", "court appointed advocate"
    ],

    "Medical Examiner": [
      "medical examiner", "me", "autopsy", "forensics", "death investigation", "district medical examiner"
    ],

    "Non-Profit Funding Program": [
      "nonprofit", "non-profit", "outside agency", "agency funding", "community funding", "grants", "human services funding", "local aid"
    ],

    "Public Defender": [
      "public defender", "pd", "indigent defense", "legal defense", "court appointed attorney", "judicial"
    ],

    "South Walton Fire & State Control": [
      "south walton fire", "swfd", "fire", "fire control", "fire district", "ems", "emergency response", "public safety", "fire services"
    ],

    "State Attorney": [
      "state attorney", "prosecutor", "prosecution", "criminal justice", "court", "judicial"
    ],

    "Other Agency Funding": [
      "other agency funding", "agency funding", "outside agencies", "other agencies", "intergovernmental", "eda", "liberty fire district", "argyle fire", "defuniak springs interlocal", "volunteer fire", "volunteer fire department", "liberty volunteer fire", "argyle volunteer fire", "economic development alliance", "life enrichment center", "indigent cremation", "opioid settlement"
    ],
    "DeFuniak Springs CRA": [
      "defuniak springs cra", "community redevelopment agency", "cra", "redevelopment", "tax increment", "downtown defuniak springs"
    ],
    "Statutory Agency Funding": [
      "statutory funding", "statutory agency funding", "mandated funding", "state required",
      "medicaid", "medicaid services", "health care responsibility act", "hcra", "health care response",
      "gulf coast kids house", "child advocacy",
      "lakeview center", "lakeview center baker act", "lakeview center backer act", "baker act",
      "lakeview center mental health",
      "lakeview center women and children", "lakeview center women & children"
    ],

    "E911 Fund": [
      "e911", "e 911", "911", "emergency communications", "emergency dispatch", "public safety communications", "non-major fund"
    ],

    "Municipal Service Benefit Unit Fund (Daughette Canal)": [
      "municipal service benefit unit", "msbu", "daughette canal", "daughette", "assessment", "special assessment", "benefit unit", "non-major fund"
    ],

    "Recreation Plat Fee Fund Capital Ledger": [
      "recreation plat fee", "plat fee", "recreation fee", "parks", "recreation improvements", "non-major fund", "capital", "ledger"
    ],

    "Sidewalk Fund Capital Ledger": [
      "sidewalk", "pedestrian", "walkability", "connectivity", "transportation improvements", "non-major fund", "capital", "ledger"
    ],

    "Walton County Health Department": [
      "health department", "public health", "county health", "florida department of health", "clinic", "environmental health", "health services"
    ],

    "Building Construction and Maintenance": [
      "building maintenance", "facilities", "construction maintenance", "county buildings", "facility maintenance", "repairs", "building services"
    ],

    "Building Department": [
      "building department", "building permits", "permits", "inspections", "construction permits", "building code", "permit fees", "development review"
    ],

    "Code Compliance": [
      "code compliance", "code enforcement", "violations", "ordinance", "compliance", "citations", "nuisance", "property maintenance"
    ],

    "County Administration Offices": [
      "administration", "county administrator", "county manager", "executive", "leadership", "county operations", "management"
    ],

    "Eagle Springs Golf and Recreation Center": [
      "eagle springs", "golf", "recreation center", "golf course", "parks", "recreation", "clubhouse"
    ],

    "Eagle Springs Grill": [
      "eagle springs grill", "grill", "restaurant", "food service", "golf grill", "concessions"
    ],

    "Emergency Management": [
      "emergency management", "em", "disaster", "hurricane", "preparedness", "response", "mitigation", "emergency operations", "eoc"
    ],

    "Engineering Department": [
      "engineering", "roads", "drainage", "stormwater", "traffic", "infrastructure", "project management", "transportation projects", "civil engineering"
    ],

    "Environmental Services": [
      "environmental", "environmental resources", "natural resources", "water quality", "coastal", "beach", "conservation", "stormwater", "environment"
    ],

    "Extension Office": [
      "extension", "uf ifas", "agriculture", "4-h", "horticulture", "family consumer sciences", "cooperative extension"
    ],

    "Geographic Info Systems": [
      "gis", "geographic information systems", "mapping", "maps", "spatial data", "parcel maps", "addressing", "geospatial"
    ],

    "Housing & Urban Development": [
      "housing", "hud", "urban development", "affordable housing", "community development", "housing assistance", "grants", "ship", "cdbg"
    ],

    "Human Resources": [
      "human resources", "hr", "employees", "benefits", "recruiting", "hiring", "risk management", "training", "personnel"
    ],

    "Libraries": [
      "library", "libraries", "public library", "books", "library services", "branches", "literacy", "youth services"
    ],

    "Mosquito Control": [
      "mosquito", "mosquito control", "vector control", "spraying", "pest control", "public health", "mosquito abatement"
    ],

    "Mossy Head Wastewater Treatment Facility": [
      "mossy head", "wastewater", "wwtf", "treatment facility", "sewer", "utilities", "wastewater treatment", "mossy head industrial park"
    ],

    "Office of Management and Budget": [
      "omb", "budget office", "management and budget", "budget", "financial planning", "budget development", "budget monitoring", "performance"
    ],

    "Office of the County Attorney": [
      "county attorney", "legal", "legal services", "litigation", "contracts", "ordinances", "resolutions", "legal counsel"
    ],

    "Planning": [
      "planning", "planning department", "land use", "zoning", "development review", "comprehensive plan", "growth management", "permits", "planning applications",
      "short-term rental", "short term rental", "vacation rental", "str"
    ],

    "Probation": [
      "probation", "community supervision", "offender supervision", "court services", "misdemeanor probation", "pretrial"
    ],

    "Public Works": [
      "public works", "roads", "road maintenance", "bridges", "right of way", "drainage", "transportation", "paving", "maintenance", "infrastructure"
    ],

    "Purchasing": [
      "purchasing", "procurement", "contracts", "bids", "rfp", "solicitations", "vendors", "purchase orders", "buying"
    ],

    "Recreation": [
      "recreation", "parks", "parks and recreation", "athletics", "sports", "community centers", "playgrounds", "recreational programs"
    ],

    "Soil Conservation": [
      "soil conservation", "soil", "conservation", "agriculture", "erosion", "water conservation", "natural resources"
    ],

    "Solid Waste": [
      "solid waste", "trash", "garbage", "waste management", "waste managment", "waste collection", "landfill", "recycling", "waste disposal", "transfer station", "sanitation", "tipping fees"
    ],

    "Tourism Administration": [
      "tourism", "tourism administration", "tourist development", "tdc", "tdt", "tourist development tax", "tourist development taxes", "bed tax", "tourist tax", "destination marketing", "beaches", "visitor services"
    ],

    "Tourism Beach Operations": [
      "beach operations", "tourism beach", "beach maintenance", "beach access", "beach cleaning", "beach services", "coastal", "tourist development", "tdt", "bed tax"
    ],

    "Tourism Lifeguard Services": [
      "lifeguard", "lifeguard services", "beach rescue", "water safety", "south walton fire", "tourism", "tdt"
    ],

    "Tourism Beach Safety": [
      "beach safety", "public safety", "beach patrol", "sheriff beach patrol", "beach ambassador", "beach code compliance", "beach stewards", "tourism", "tdt"
    ],

    "Veteran Services": [
      "veterans", "veteran services", "va", "benefits", "veterans assistance", "claims", "military", "service members"
    ],

    "Capital Projects": [
      "cip", "capital directory", "capital projects", "projects", "infrastructure projects", "roads", "facilities", "parks projects", "project search", "capital spending", "five year plan", "construction projects", "capital improvement plan"
    ],

    "Capital Improvement Plan Overview": [
      "cip overview", "capital improvement plan overview", "capital plan overview", "capital improvement plan", "overview", "capital priorities", "capital spending overview"
    ],

    "CIP Project Search": [
      "project search", "cip search", "capital project search", "project lookup", "search projects", "capital projects"
    ],

    "Transportation and Infrastructure Capital Ledger": [
      "transportation fund", "capital projects fund", "infrastructure schedule", "infrastructure ledger", "capital schedule", "capital ledger", "road projects", "project appropriations", "in-house engineering", "grant funded", "grants", "grant schedule", "federal grants", "state grants", "grant projects"
    ],

    "Sheriff Capital Project Ledger": [
      "sheriff projects", "sheriff fund", "fine and forfeiture", "public safety capital", "law enforcement capital", "sheriff ledger"
    ],

    "Tourist Development Fund Capital Ledger": [
      "tourist development", "tdt", "tourism capital", "tourist development fund", "bed tax projects", "tourism ledger"
    ],

    "Transportation Fund Schedule": [
      "transportation fund", "roads", "road projects", "transportation projects", "gas tax", "road schedule"
    ],

    "Debt Ledger": [
      "debt", "bonds", "loans", "debt service", "principal", "interest", "bond rating", "outstanding debt", "long term debt", "borrowing"
    ],

    "Budget Forecast Explorer": [
      "forecast", "financial forecast", "projection", "long range plan", "future years", "revenue forecast", "expense forecast", "financial outlook", "assumptions"
    ],

    "Glossary, Acronyms, and Frequently Asked Questions": [
      "glossary", "acronyms", "faq", "frequently asked questions", "definitions", "terms", "what does", "meaning", "millage", "ad valorem", "tdt", "cip", "fte", "fund balance"
    ],

    "Statistical & Supplemental Information": [
      "statistics", "statistical", "supplemental", "demographic", "economic", "historical", "trend", "population", "taxable value", "principal taxpayers", "assessed value", "debt statistics"
    ]
  };

  const localHrefMap = {
    "GFOA Distinguished Budget Presentation Award": "gfoa-distinguished-budget-presentation-award.html",
    "Our County": "our-county.html",
    "Overview of Walton County": "overview-of-walton-county.html",
    "Organizational Structure": "organizational-structure.html",
    "Budget Ledgers": "budget-overview.html",
    "Constitutional Officers": "../index.html?explorer=constitutional",
    "Departments": "departments.html",
    "Budget Process": "budget-process.html",
    "Budget Calendar": "budget-calendar.html",
    "Fund Descriptions and Structure": "fund-descriptions-and-structure.html",
    "Department to Fund Relationship": "department-to-fund-relationship.html",
    "Property Tax Allocation Ledger": "summary-of-property-tax-allocations.html",
    "Financial Policies": "financial-policies.html",
    "Budget Policy": "policy-budget.html",
    "Budget Transfers and Amendments Policy": "policy-budget-transfers.html",
    "Investment Policy": "policy-investment.html",
    "Cash Handling Policy": "policy-cash-handling.html",
    "Capital Asset Policy": "policy-capital-asset.html",
    "Grants Administration Handbook": "policy-grants.html",
    "Indirect Administrative Cost Allocation Policy": "policy-indirect-cost-allocation.html",
    "Library Donation Policy": "policy-library-donation.html",
    "Anti-Fraud Policy": "policy-anti-fraud.html",
    "Whistleblower Protection Policy": "policy-whistleblower.html",
    "Personally Identifiable Information Policy": "policy-pii.html",
    "Travel Policy": "policy-travel.html",
    "Consolidated Budget Ledger": "consolidated-financial-schedules.html",
    "TRIM Newspaper Advertisements": "trim-newspaper-advertisements.html",
    "Fund Financial Ledger": "fund-financial-schedules.html",
    "Fund Financial Schedules": "fund-financial-schedules.html",
    "Revenue Budget": "../index.html?explorer=revenue",
    "Department Budget Explorer": "../index.html?explorer=departments",
    "Other Agencies and Court-Related Functions Budget Explorer": "../index.html?explorer=independent",
    "Expenditure Ledger": "summary-of-expenses.html",
    "Interfund Transfer Ledger": "summary-of-interfund-transfers.html",
    "Summary of Interfund Transfers": "summary-of-interfund-transfers.html",
    "Personnel Budget": "../index.html?explorer=personnel",
    "Machinery, Vehicles, & Equipment Ledger": "summary-of-machinery-vehicles-and-equipment.html",
    "Summary of Machinery, Vehicles & Equipment": "summary-of-machinery-vehicles-and-equipment.html",
    "Financials": "budget-overview.html",
    "Supporting Budget Documentation": "supporting-budget-documentation.html",
    "Board of County Commissioners": "board-of-county-commissioners.html",
    "Clerk of Courts & County Comptroller": "clerk-of-courts-and-county-comptroller.html",
    "Property Appraiser": "property-appraiser.html",
    "Sheriff's Office": "sheriffs-office.html",
    "Supervisor of Elections": "supervisor-of-elections.html",
    "Tax Collector": "tax-collector.html",
    "Circuit Court": "circuit-court.html",
    "County Court": "county-court.html",
    "Court Technology & Innovations": "court-technology-and-innovations.html",
    "Guardian Ad Litem": "guardian-ad-litem.html",
    "Medical Examiner": "medical-examiner.html",
    "Non-Profit Funding Program": "non-profit-funding-program.html",
    "Public Defender": "public-defender.html",
    "South Walton Fire & State Control": "south-walton-fire-and-state-control.html",
    "State Attorney": "state-attorney.html",
    "Statutory Agency Funding": "statutory-and-other-agency-funding.html",
    "Other Agency Funding": "other-agency-funding.html",
    "DeFuniak Springs CRA": "defuniak-springs-cra.html",
    "E911 Fund": "e911-fund.html",
    "Municipal Service Benefit Unit Fund (Daughette Canal)": "municipal-service-benefit-unit-fund.html",
    "Recreation Plat Fee Fund Capital Ledger": "recreation-plat-fee-fund.html",
    "Sidewalk Fund Capital Ledger": "sidewalk-fund.html",
    "Walton County Health Department": "walton-county-health-department.html",
    "Building Construction and Maintenance": "building-construction-and-maintenance.html",
    "Building Department": "building-department.html",
    "Code Compliance": "code-compliance.html",
    "County Administration Offices": "county-administration.html",
    "Eagle Springs Golf and Recreation Center": "eagle-springs-golf-and-recreation-center.html",
    "Eagle Springs Grill": "eagle-springs-grill.html",
    "Emergency Management": "emergency-management.html",
    "Engineering Department": "engineering-department.html",
    "Environmental Services": "environmental-resources.html",
    "Environmental Resources": "environmental-resources.html",
    "Extension Office": "extension-office.html",
    "Geographic Info Systems": "geographic-info-systems.html",
    "Housing & Urban Development": "housing-and-urban-development.html",
    "Human Resources": "human-resources.html",
    "Libraries": "libraries.html",
    "Mosquito Control": "mosquito-control.html",
    "Mossy Head Wastewater Treatment Facility": "mossy-head-wastewater-treatment-facility.html",
    "Office of Management and Budget": "office-of-management-and-budget.html",
    "Office of the County Attorney": "office-of-the-county-attorney.html",
    "Planning": "planning.html",
    "Probation": "probation.html",
    "Public Works": "public-works.html",
    "Purchasing": "purchasing.html",
    "Recreation": "recreation.html",
    "Soil Conservation": "soil-conservation.html",
    "Solid Waste": "solid-waste.html",
    "Tourism Administration": "tourism-administration.html",
    "Tourism Beach Operations": "tourism-beach-operations.html",
    "Tourism Beach Safety": "tourism-beach-safety.html",
    "Tourism Lifeguard Services": "tourism-lifeguard-services-and-beach-safety.html",
    "Veteran Services": "veteran-services.html",
    "Capital Projects": "../index.html?explorer=capital",
    "Capital Improvement Plan Overview": "capital-improvement-plan.html",
    "CIP Project Search": "../index.html?explorer=capital",
    "Transportation and Infrastructure Capital Ledger": "cip-capital-projects.html",
    "Capital Projects Fund Schedule": "cip-capital-projects.html",
    "Sheriff Capital Project Ledger": "cip-sheriff.html",
    "Sheriff Fund Schedule": "cip-sheriff.html",
    "Sheriff Projects": "cip-sheriff.html",
    "Tourist Development Fund Capital Ledger": "cip-tourist-development.html",
    "Tourist Development Fund Schedule": "cip-tourist-development.html",
    "Transportation Fund Schedule": "cip-transportation.html",
    "Debt Ledger": "debt-overview.html",
    "Budget Forecast Explorer": "financial-forecast.html",
    "Glossary, Acronyms, and Frequently Asked Questions": "glossary-acronyms-and-frequently-asked-questions.html",
    "Statistical & Supplemental Information": "statistical-and-supplemental-information.html"
  };

  function normalizeBudgetPageHref(page){
    const localHref = localHrefMap[page.title];
    if(!localHref){
      return page.href;
    }

    const isPagesPath = /\/pages\//.test(window.location.pathname);
    return isPagesPath ? localHref : "pages/" + localHref;
  }

  var existingPages = Array.isArray(window.wcBudgetPages) ? window.wcBudgetPages : [];
  var mergedPagesByTitle = {};
  existingPages.concat(wcCoreBudgetPages).forEach(function(page){
    if(page && page.title){
      var normalizedTitle = page.title === "Budget Process & Calendar" ? "Budget Process" : page.title;
      if(wcHiddenBudgetPageTitles.has(normalizedTitle)){
        return;
      }
      var normalizedPage = Object.assign({}, page, { title:normalizedTitle });
      mergedPagesByTitle[normalizedTitle] = Object.assign({}, mergedPagesByTitle[normalizedTitle] || {}, normalizedPage);
    }
  });
  window.wcBudgetPages = Object.keys(mergedPagesByTitle).map(function(title){
    return mergedPagesByTitle[title];
  });

  window.wcBudgetPages.forEach(function(page){
    page.href = normalizeBudgetPageHref(page);

    const keywords = keywordMap[page.title] || [];

    page.keywords = Array.from(new Set([
      ...(Array.isArray(page.keywords) ? page.keywords : []),
      ...keywords
    ]));
  });
})();
