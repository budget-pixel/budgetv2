import { capturePublicationHtml, assertPublicationFits } from "./publication-print.mjs";
import { chromium } from "playwright";
import QRCode from "qrcode";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { homeownerValueExample } from "./homeowner-value-example.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMG_DIR = path.join(__dirname, "..", "..", "assets", "images", "page-images");

function photoDataUrl(filename) {
  const ext = path.extname(filename).slice(1).toLowerCase();
  const mime = ext === "png" ? "png" : "jpeg";
  const buf = fs.readFileSync(path.join(IMG_DIR, filename));
  return `data:image/${mime};base64,${buf.toString("base64")}`;
}

// Builds the FY 2027 Budget Book's "Constitutional Officers Ledger" --
// an overview/summary page followed by one full magazine-quality page
// per office (matching the Departments and Services chapter's per-entity
// treatment), for each of Walton County's 5 independently elected
// offices plus the Board of County Commissioners.
//
// Source: pages/constitutional-ledger.html for the summary table, and
// each office's own live page (sheriffs-office.html, tax-collector.html,
// clerk-of-courts-and-county-comptroller.html, property-appraiser.html,
// supervisor-of-elections.html, board-of-county-commissioners.html) for
// the elected official's name, Statement of Function, Revenue Summary
// (who pays), and Position Summary (FTE change and any named new
// positions) -- all live-rendered and read directly, not guessed.
//
// One reconciled data note, carried from the prior version of this
// script: this book's live source has two different figures for the
// Board of County Commissioners' total budget depending on which page
// renders it. summary-of-expenses.html (this book's Expenditure Ledger)
// shows BCC's department-only total ($12,389,938 FY26 / $12,572,780
// FY27), classifying its $500,000/$400,000 statutory "Other Uses
// Contingency" reserve (Dept_Code 00101001) separately under "Other
// Uses." constitutional-ledger.html instead folds that reserve back
// into BCC's own total ($12,889,938 / $12,972,780), since it's budget
// authority the Board controls -- and that is the figure this section's
// own live grand total is built from. This page uses the office-total
// figure (matching this section's own source and grand total) with a
// footnote pointing to the Expenditure Ledger's separate treatment.
//
// Tax Collector and Property Appraiser: both offices' budgets are
// approved by the State Department of Revenue rather than simply drawn
// from the County's General Fund, and each office's own live page shows
// a "Revenue Summary" dollar figure well below its total expenditures
// (Tax Collector: $4.4M revenue vs. $8.5M total; Property Appraiser:
// $5.0M vs. $5.0M -- these matched, but Tax Collector's live Revenue
// Summary intentionally only reflects County-sourced General Government
// Taxes, not the statutory fee commissions the office collects directly
// from other taxing authorities it serves as an agent for). Rather than
// implying a funding gap, each office's revenue line notes this plainly.

const STATS = [
  ["$149.1M", "Total FY 2027 Budget"],
  ["+$1.7M", "Net Change from FY 2026"],
  ["+1.2%", "Net Percent Change"],
  ["846", "Total FTE, 6 Offices"]
];
const SPLIT = [
  ["Personnel", "$104.30M", "70.0%"],
  ["Operating", "$33.14M", "22.2%"],
  ["Capital & Other", "$11.64M", "7.8%"]
];

// [office, fte, fy26, fy27, personnel, operating, capitalOther]
const SUMMARY_ROWS = [
  ["Walton County Sheriff's Office", 669, 114116228, 114116228, 83607042, 21348864, 9160322],
  ["Board of County Commissioners", 11, 12889938, 12976930, 2951830, 7915100, 2110000],
  ["Tax Collector", 40, 7900000, 8500000, 7512920, 987080, 0],
  ["Clerk of Courts & County Comptroller", 80, 5984728, 6871175, 4905230, 1845945, 120000],
  ["Property Appraiser", 36, 4829596, 4954338, 4123584, 697382, 133372],
  ["Supervisor of Elections", 10, 1615107, 1663865, 1198763, 348682, 116420]
];
const SUMMARY_TOTAL = ["Total Constitutional Officers and Board Office", 846, 147335597, 149082536, 104299369, 33143053, 11640114];

const OFFICES = [
  {
    name: "Walton County Sheriff's Office", fund: "Sheriff (Fine & Forfeiture) Fund",
    official: "Michael A. Adkinson, Jr.", title: "Sheriff", photo: "sheriff-mike-adkinson.jpg",
    docUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45225/Sheriff-Budget-Certification",
    fte: 669, ftePrior: 668, fteDelta: 1, fy26: 114116228, fy27: 114116228,
    personnel: 83607042, operating: 21348864, capital: 9160322,
    sof: "The Sheriff is a separately elected Constitutional Officer of the County. The Sheriff's Office provides law enforcement, jail, fire rescue, and animal services. Law enforcement includes patrol, criminal investigations, crime scene and evidence work, school resource deputies, and specialized units such as K-9, SWAT, aviation, dive rescue, and Beach Patrol, along with courthouse security at the Walton County Courthouse and the South Walton Courthouse Annex. The Walton County Jail provides inmate medical care, mental health services, programs, and food services. The Communications Center answers 911 and non-emergency calls around the clock. Since April 2017 the Sheriff's Office has operated Walton County Fire Rescue north of the Choctawhatchee Bay, and it runs the County animal shelter and Animal Control.",
    revenue: "Other Sources $102.6M &middot; Charges for Services $8.0M &middot; Miscellaneous Revenue $2.1M &middot; Intergovernmental Revenues $1.4M",
    newPositions: [{ title: "School Resource Officer", n: 1 }]
  },
  {
    name: "Board of County Commissioners", fund: "General Fund",
    commissioners: [
      ["District 1", "Dan Curry", "commissioner-dan-curry.jpeg"],
      ["District 2", "Danny Glidewell", "commissioner-danny-glidewell.jpeg"],
      ["District 3", "Brad Drake", "commissioner-brad-drake.jpeg"],
      ["District 4", "Donna Johns", "commissioner-donna-johns.jpeg"],
      ["District 5", "Tony Anderson", "commissioner-tony-anderson.jpeg"]
    ],
    fte: 11, ftePrior: 11, fteDelta: 0, fy26: 12889938, fy27: 12976930,
    personnel: 2951830, contractual: 2473100, operating: 5442000, capital: 2110000,
    sof: "The Board of County Commissioners (BCC) is the legislative and policy-making body of County government. Its five commissioners each live in one of the County's five districts but are elected countywide, and they serve staggered four-year terms. The BCC sets policy through ordinances and resolutions and appoints the County Administrator, Chief Financial Officer, and County Attorney. Each year it sets the property tax rates and adopts the County budget, deciding appropriations to County departments and the County's funding for the Constitutional offices; the Property Appraiser's and Tax Collector's budgets are approved by the Florida Department of Revenue.",
    revenue: "General Government Taxes $4.7M &middot; Miscellaneous Revenue $4.3M &middot; Intergovernmental Revenues $2.4M &middot; Permits, Fees &amp; Special Assessments $1.5M",
    contracts: [
      { service: "Board ERP Finance, HR, Planning &amp; Permit Software", provider: "Tyler Technologies", amount: 420000 },
      { service: "Highway 98 Median &amp; Right-of-Way Maintenance (portion paid by Tourist Fund)", provider: "ZIIC Outdoors, LLC; Harper Landscaping, LLC", amount: 1175000 },
      { service: "Comprehensive Annual Financial Audit Services", provider: "Carr, Riggs, &amp; Ingram", amount: 310000 },
      { service: "Insurance Brokerage Services", provider: "Arthur J. Gallagher &amp; Co.", amount: 132066 },
      { service: "Employee Benefits Consultant", provider: "RSC Insurance Brokerage, Inc.", amount: 95000 },
      { service: "State Lobbyist (75/25 split with Tourist Fund)", provider: "Heffley &amp; Associates, Inc.", amount: 66000 },
      { service: "Federal Lobbyist (50/50 split with Tourist Fund)", provider: "Becker &amp; Poliakoff, PA", amount: 42000 },
      { service: "County Website, ADA Compliance &amp; Archive Services", provider: "CivicPlus", amount: 80000 },
      { service: "Financial Advisor Services for Debt Issuance", provider: "PFM Financial Advisors LLC", amount: 10000 },
      { service: "Cost Allocation Service Study", provider: "Maximus US Services, Inc", amount: 11100 },
      { service: "OPEB/GASB 75 Valuation", provider: "McGriff Insurance Services", amount: 12000 }
    ],
    capitalItems: [
      { item: "Board-Approved Capital Improvements (Managed Vendor Program Revenue)", amount: 1530000 },
      { item: "Boating Improvements (Vessel Registration Fees)", amount: 100000 },
      { item: "Board-Approved Capital Improvements", amount: 75000 }
    ]
  },
  {
    name: "Tax Collector", fund: "General Fund (State Approved)",
    official: "Brian McBroom", officialLabel: "Appointed Official", title: "Tax Collector", photo: "tax-collector-brian-mcbroom.jpg",
    docUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45479/FY27-Budget-DOR-Submission",
    fte: 40, ftePrior: 40, fteDelta: 0, fy26: 7900000, fy27: 8500000,
    personnel: 7512920, operating: 987080, capital: 0,
    sof: "The Tax Collector is a separately elected Constitutional Officer of the County, with a budget approved by the Florida Department of Revenue. State law sets the commissions the office charges each taxing authority as a percentage of the taxes it collects. The office collects real estate and tangible personal property taxes, including delinquent taxes, and distributes them to the County, the School District, and the other taxing authorities. As an agent of the state, it handles vehicle and vessel titles, registrations, and driver licenses; collects sales tax on vehicle and vessel sales; and sells hunting and fishing licenses for the Fish and Wildlife Conservation Commission. Walton County does not levy a local business tax.",
    revenue: "General Government Taxes $4.4M &mdash; the remainder of the office's budget is funded by statutory fee commissions the office collects directly from the other taxing authorities it serves as an agent for, not shown as County revenue.",
    newPositions: []
  },
  {
    name: "Clerk of Courts & County Comptroller", fund: "General Fund",
    official: "Crystal Sconiers", title: "Clerk of Courts & County Comptroller", photo: "clerk-crystal-sconiers.jpg", photoPosition: "50% 28%",
    docUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45227/Clerk-of-Court-and-Comptroller-Budget",
    fte: 80, ftePrior: 77, fteDelta: 3, fy26: 5984728, fy27: 6871175, totalLabel: "FY 2027 Board-Funded", priorLabel: "FY 2026 Board-Funded",
    personnel: 4905230, operating: 1845945, capital: 120000,
    sof: "The Clerk of Courts &amp; County Comptroller is a separately elected Constitutional Officer of the County. As Clerk of the Circuit and County Courts, the office keeps court records, handles filings for civil, criminal, traffic, family, probate, and child support cases, and runs jury duty. As County Comptroller and Clerk to the Board, it keeps the Board's minutes and records and serves as the County's accountant, auditor, and custodian of County funds. It also keeps the Official Records, issues marriage licenses, processes passports, holds tax deed sales, and collects the Tourist Development Tax. Court work is funded through court fees and the state; the County funds the office's work for the Board, the budget shown here.",
    revenue: "General Government Taxes $6.9M",
    newPositions: [{ title: "IT Tech III", n: 1 }, { title: "IT Systems Administrator", n: 1 }, { title: "Network Administrator", n: 1 }]
  },
  {
    name: "Property Appraiser", fund: "General Fund (State Approved)",
    official: "Gary J. Gregor", title: "Property Appraiser", photo: "property-appraiser-gary-gregor.png",
    docUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45269/Property-Appraiser-Submission",
    fte: 36, ftePrior: 36, fteDelta: 0, fy26: 4829596, fy27: 4954338,
    personnel: 4123584, operating: 697382, capital: 133372,
    sof: "The Property Appraiser is a separately elected Constitutional Officer of the County, with a budget approved by the Florida Department of Revenue. The office sets the value of all real estate and tangible personal property in the County each year, keeps the related ownership and parcel records, and administers homestead and other exemptions. It prepares the annual tax roll and mails the Truth-in-Millage (TRIM) notices each August at the County's expense. Each taxing authority pays a share of the office's budget based on the taxes it levied the prior year; state law counts city and school district taxes as County taxes, so the County pays those shares along with its own.",
    revenue: "General Government Taxes $5.0M, which under Florida law includes the municipalities' and school board's proportional share of this office's budget.",
    newPositions: []
  },
  {
    name: "Supervisor of Elections", fund: "General Fund",
    official: "Ryan Messer", title: "Supervisor of Elections", photo: "supervisor-elections-ryan-messer.jpg", photoPosition: "50% 5%",
    docUrl: "https://www.mywaltonfl.gov/DocumentCenter/View/45234/Supervisor-of-Elections-Budget",
    fte: 10, ftePrior: 10, fteDelta: 0, fy26: 1615107, fy27: 1663865,
    personnel: 1198763, operating: 348682, capital: 116420,
    sof: "The Supervisor of Elections is a separately elected Constitutional Officer of the County, with a budget submitted to the Board and included in the General Fund. The office keeps Walton County's voter registration records, entering new registrations and updates into the statewide voter registration system in line with the federal National Voter Registration Act. It runs the county, state, and federal elections held in the County, including vote-by-mail, early voting, and Election Day voting at precinct polling places, which includes recruiting and training poll workers, setting up polling places, printing ballots in English and Spanish, and providing voting equipment that meets Florida standards.",
    revenue: "General Government Taxes $1.7M",
    newPositions: []
  }
];

function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
function pct(delta, base) { return base === 0 ? "N/A" : (delta >= 0 ? "+" : "") + ((delta / base) * 100).toFixed(1) + "%"; }


// Splits a property-tax-funded amount into a residential and a
// commercial/other row using the same 87.9% / 12.1% real-property
// just-value shares the live site's Who Pays Ledger uses, so the two
// presentations stay consistent.
function splitPropertyTax(amount, detail) {
  if (!amount) return [];
  const residential = amount * 0.879;
  const commercial = amount - residential;
  return [
    ["Residential property owners", residential, `${detail} Estimated at the Countywide 87.9% residential share; not an individual tax bill.`],
    ["Commercial and other property owners", commercial, detail]
  ];
}

// Sheriff sources reconcile to the FY 2027 fund schedule. E911 and
// accumulated fund balance are not classified as current property taxes.
const OFFICE_PROPERTY_TAX = {
  "Walton County Sheriff's Office": 98004256,
  "Board of County Commissioners": 4713594,
  "Tax Collector": 4449400,
  "Clerk of Courts & County Comptroller": 6871175,
  "Property Appraiser": 4954338,
  "Supervisor of Elections": 1663865
};
function whoPaysFor(o) {
  const rows = {
    "Walton County Sheriff's Office": [
      ["County property-tax allocation", 98004256, "County transfer supporting the Sheriff Fund; Sheriff capital projects funded separately are excluded."],
      ["E911 transfer", 460000, "Separate transfer from the E911 Fund; not property-tax revenue."],
      ["Other current-year revenue", 11521972, "Intergovernmental revenue, service charges, fines, and miscellaneous revenue."],
      ["Planned use of Sheriff fund balance", 4130000, "Previously accumulated resources; not new current-year revenue."],
      ["Total funding", 114116228, "Matches the full FY 2027 Sheriff Fund budget."]
    ],
    "Board of County Commissioners": [
      ["Property taxes", 4713594, "Assigned County property-tax revenue."],
      ["State-shared revenues", 2417874, "Revenue sharing, state taxes and licenses, boating funds, and payments in lieu of taxes."],
      ["Beach vending permits", 1530000, "Managed beach vendor permit revenue."],
      ["Interest and investment earnings", 2205000, "Fund earnings, including Constitutional Officer interest; not new taxes."],
      ["Administrative cost allocation", 1969762, "Internal reimbursement from County funds receiving administrative support."],
      ["Other assigned revenue", 140700, "Office rent, animal-control fines, prior-year refunds, and miscellaneous revenue."]
    ],
    "Tax Collector": [
      ["County property-tax allocation", 4449400, "The County-funded share shown in the Property Tax Allocation schedule."],
      ["Fees for services", null, "The office also receives statutory commissions and fees for tax collection, vehicle, vessel, license, and related services."]
    ],
    "Clerk of Courts & County Comptroller": [
      ["County property-tax allocation", 6871175, "County property taxes support Clerk-to-the-Board, finance, records, technology, and comptroller functions."],
      ["Fees for services", null, "The office also receives fees for court, recording, and other services."]
    ],
    "Property Appraiser": [
      ["County property-tax allocation", 4954338, "The County property-tax allocation supports the State-approved property appraisal budget."],
      ["County taxpayers", null, "Florida law requires the Board to advance the municipalities' and school board's shares, with those costs included here."]
    ],
    "Supervisor of Elections": [["County property-tax allocation", 1663865, "County property taxes fund voter registration, election administration, equipment, ballots, and polling-place operations."]]
  };
  return rows[o.name] || [["County taxpayers and service users", null, "The funding mix reflects the public revenues and service charges supporting this office."]];
}

function compactFundingDetail(text) {
  return String(text).replace(/\s+Estimated at[\s\S]*$/, "");
}

const sharedCss = `
  @page{ size:letter portrait; margin:0; }
  *{ box-sizing:border-box; }
  html,body{ margin:0; padding:0; }
  body{ font-family:Arial, Helvetica, sans-serif; color:#173229; }
  section{
    position:relative;
    width:8.5in;
    height:11in;
    padding:.5in .62in .5in;
    background:#ffffff;
    overflow:hidden;
  }
  header{
    display:flex;
    justify-content:space-between;
    padding-bottom:9px;
    border-bottom:1px solid #63736b;
    color:#53665d;
    font-size:8pt;
    font-weight:800;
    letter-spacing:.08em;
    text-transform:uppercase;
  }
  header em{ font-style:normal; }
  .kicker{
    display:block;
    margin-top:.2in;
    color:#b89521;
    font-size:8pt;
    font-weight:900;
    letter-spacing:.14em;
    text-transform:uppercase;
  }
  h1{
    margin:8px 0 .06in;
    color:#003f28;
    font:800 22pt/1.05 Georgia, "Times New Roman", serif;
    letter-spacing:-.02em;
  }
  p.intro{
    max-width:7.3in;
    margin:0 0 .18in;
    color:#33453c;
    font-size:8.8pt;
    line-height:1.42;
  }
  .stat-strip{ display:grid; grid-template-columns:repeat(4,1fr); gap:.12in; margin:0 0 .18in; }
  .stat-card{ padding:.12in .08in; border-radius:10px; background:#003f28; text-align:center; }
  .stat-card b{ display:block; color:#fff; font:800 13pt/1.1 Georgia, serif; }
  .stat-card span{ display:block; margin-top:.03in; color:#e7c95f; font-size:6.2pt; font-weight:800; letter-spacing:.02em; text-transform:uppercase; line-height:1.25; }
  h2{ margin:.08in 0 .08in; color:#003f28; font:800 11pt/1.2 Georgia, serif; padding-bottom:.05in; border-bottom:2px solid #d1be78; }
  .split-row{ display:grid; grid-template-columns:repeat(3,1fr); gap:.14in; margin:0 0 .2in; }
  .split-card{ padding:.1in .12in; border:1px solid #e4ebe7; border-radius:9px; background:#fbfcfa; }
  .split-card b{ display:block; color:#003f28; font:800 10.5pt Georgia, serif; }
  .split-card span{ display:block; color:#68786f; font-size:6.8pt; font-weight:700; text-transform:uppercase; letter-spacing:.02em; }
  .split-card em{ display:block; margin-top:.02in; color:#33453c; font-style:normal; font-size:7pt; }
  .ledger{ border-top:2px solid #d1be78; }
  .lrow{ display:grid; grid-template-columns:1fr .45in .9in .9in .9in .85in .85in; gap:0; align-items:stretch; padding:0; border-bottom:1px solid #eef1ee; }
.lrow > div{ display:flex; align-items:center; justify-content:flex-end; padding:.06in .06in; }
.lrow > div.rlabel{ justify-content:flex-start; padding-left:0; }
/* Personnel, Operating, and Capital & Other read as one cost breakdown. */
.lrow > div:nth-child(n+5){ background:#f1f6f2; }
.lrow.head > div:nth-child(n+5){ background:#e1ede5; color:#0b5a35; }
.lrow.grand > div:nth-child(n+5){ background:#e1ede5; }
  .lrow.head{ border-bottom:1px solid #003f28; color:#68786f; font-size:6.1pt; font-weight:800; letter-spacing:.01em; text-transform:uppercase; line-height:1.2; }
.lrow.head > div{ align-items:flex-end; }
  .lrow.head .rnum{ text-align:right; }
  .rlabel{ color:#173229; font-size:7.6pt; }
  .rnum{ text-align:right; color:#33453c; font-size:7.3pt; font-variant-numeric:tabular-nums; }
  .lrow.grand{ margin-top:.04in; border-top:1.5px solid #003f28; border-bottom:0; }
.lrow.grand > div{ padding-top:.07in; padding-bottom:.07in; }
  .lrow.grand .rlabel, .lrow.grand .rnum{ color:#003f28; font-weight:800; font-size:7.8pt; }
  p.footnote{ margin:.12in 0 0; color:#68786f; font-size:7.1pt; line-height:1.4; font-style:italic; }
  footer{
    position:absolute;
    left:.62in;
    right:.62in;
    bottom:.3in;
    display:flex;
    justify-content:space-between;
    border-top:1px solid #cbd8d1;
    padding-top:7px;
    color:#68786f;
    font-size:7.5pt;
    font-weight:800;
    letter-spacing:.08em;
    text-transform:uppercase;
  }
  .change{ color:#0b7741; font-weight:700; }
  .change.is-down{ color:#a24b1e; }

  /* per-officer full page */
  .official-line{ display:flex; align-items:center; gap:.14in; margin:0 0 .16in; padding-bottom:.14in; border-bottom:1px solid #e4ebe7; }
  .official-line img{ width:.86in; height:.86in; border-radius:50%; object-fit:cover; flex:0 0 auto; border:2px solid #d1be78; box-shadow:0 2px 8px rgba(0,63,40,.12); }
  .official-line .etext{ display:flex; flex-direction:column; gap:.02in; }
  .official-line .elabel{ color:#b89521; font-size:7.2pt; font-weight:900; text-transform:uppercase; letter-spacing:.06em; }
  .official-line .ename{ color:#003f28; font:800 12.5pt Georgia, serif; }
  .official-line .etitle{ color:#68786f; font-size:8.2pt; }
  .comm-grid{ display:grid; grid-template-columns:repeat(5,1fr); gap:.1in; margin:0 0 .16in; }
  .comm-card{ padding:.09in .06in; border-radius:9px; background:#f4f6f4; text-align:center; }
  .comm-card img{ width:.55in; height:.55in; border-radius:50%; object-fit:cover; margin:0 auto .05in; display:block; }
  .comm-card b{ display:block; color:#003f28; font:800 8.6pt Georgia, serif; }
  .comm-card span{ display:block; margin-top:.02in; color:#68786f; font-size:6pt; font-weight:800; text-transform:uppercase; letter-spacing:.02em; }
  .qr-wrap{ margin-top:.09in; padding-top:.09in; border-top:1px solid rgba(255,255,255,.2); text-align:center; }
  .qr-wrap img.qr{ box-sizing:border-box; width:.72in; height:.72in; border:1px solid #d1be78; border-radius:0; background:#fff; }
  .qr-wrap span{ display:block; margin-top:.02in; color:#a9c4b3; font-size:5.3pt; font-weight:800; text-transform:uppercase; letter-spacing:.03em; }
  .top-grid{ display:grid; grid-template-columns:1fr 1.9in; gap:.28in; margin-bottom:.14in; }
  section.profile-page h1,
  section.profile-page .official-line,
  section.profile-page .comm-grid{ width:calc(100% - 2.18in); }
  section.profile-page .side-card{
    position:absolute;
    top:1.02in;
    right:.62in;
    width:1.9in;
  }
  h2.sec{ margin:0 0 .05in; color:#003f28; font:800 7.9pt Georgia, serif; text-transform:uppercase; letter-spacing:.03em; border:0; padding:0; }
  p.sof{ margin:0 0 .1in; color:#33453c; font-size:8pt; line-height:1.42; }
  .indep-box{ margin-top:.08in; padding:.1in .14in; background:#f9f8f2; border:1px solid #d1be78; border-radius:8px; }
  .indep-box p{ margin:0; color:#173229; font-size:7.8pt; line-height:1.4; }
  .side-card{ background:#003f28; border-radius:11px; padding:.15in .17in; color:#fff; }
  .side-fund{ color:#e7c95f; font-size:6.2pt; font-weight:800; text-transform:uppercase; letter-spacing:.03em; margin-bottom:.07in; }
  .side-stats{ display:flex; flex-direction:column; gap:.06in; margin-bottom:.09in; }
  .side-stats div{ display:flex; justify-content:space-between; align-items:baseline; gap:.08in; }
  .side-stats div b{ font:800 9pt Georgia, serif; white-space:nowrap; }
  .side-stats div.primary b{ color:#fff; font-size:14pt; }
  .side-stats div.prior b{ color:#c5d7cd; }
  .side-stats div span{ color:#a9c4b3; font-size:5.8pt; font-weight:800; text-transform:uppercase; letter-spacing:.02em; }
  .side-change{ padding:.065in 0; border-top:1px solid rgba(255,255,255,.2); border-bottom:1px solid rgba(255,255,255,.2); margin-bottom:.09in; }
  .side-change-label{ display:block; margin-bottom:.025in; color:#a9c4b3; font-size:5.2pt; font-weight:800; text-transform:uppercase; letter-spacing:.05em; }
  .change-finance{ display:flex; justify-content:space-between; align-items:center; gap:.06in; }
  .change-finance b{ color:#8fe0b0; font-size:10.5pt; }
  .side-change.down .change-finance b{ color:#f0b090; }
  .change-finance em{ padding:.018in .045in; border:1px solid rgba(255,255,255,.22); border-radius:99px; color:#dce9e2; font-size:5.5pt; font-style:normal; font-weight:800; }
  .workforce-line{ display:grid; grid-template-columns:1fr auto; gap:.025in .08in; align-items:center; margin-top:.06in; padding-top:.055in; border-top:1px solid rgba(255,255,255,.14); }
  .workforce-line span{ color:#a9c4b3; font-size:5.2pt; font-weight:800; text-transform:uppercase; letter-spacing:.05em; }
  .workforce-line b{ color:#fff; font-size:7pt; }
  .workforce-line em{ grid-column:2; color:#a9c4b3; font-size:5.5pt; font-style:normal; text-align:right; }
  .workforce-position-note{ margin:.045in 0 0; padding-top:.045in; border-top:1px solid rgba(255,255,255,.1); color:#dce9e2; font-size:5.35pt; line-height:1.3; }
  .workforce-position-note b{ color:#d1be78; }
  .budget-composition{margin:.075in 0 .07in;display:grid;gap:.03in}
  .composition-label{display:flex;justify-content:space-between;align-items:baseline;gap:.035in;font-size:7.5pt;line-height:1.25}
  .composition-label b{color:#e7c95f;white-space:nowrap;font-size:7.5pt;font-variant-numeric:tabular-nums}
  .composition-track{height:3px;margin-top:2px;border-radius:2px;background:rgba(255,255,255,.17);overflow:hidden}
  .composition-track i{display:block;height:100%;background:#e7c95f;border-radius:2px}
  .lower-grid{ display:grid; grid-template-columns:1fr 1fr; gap:.24in; margin:.32in 0 .13in; padding-top:.15in; border-top:1px solid #d7e2dc; }
  .rev-box p{ margin:0; color:#33453c; font-size:7.4pt; line-height:1.45; }
  .payer-row{ margin:0 0 .045in; padding:.06in .075in; border:1px solid #e1e9e4; border-radius:6px; background:#f8faf8; color:#33453c; font-size:6.2pt; line-height:1.28; }
  .payer-row:nth-child(odd){ background:#f2f6f3; }
  .payer-row .payer-head{ display:flex; justify-content:space-between; align-items:baseline; gap:.08in; }
  .payer-row b{ color:#003f28; font-size:6.6pt; }
  .payer-row .payer-amt{ flex:0 0 auto; color:#006231; font-size:7.3pt; font-weight:800; white-space:nowrap; }
  .payer-detail{ margin-top:.025in!important; font-size:5.9pt!important; line-height:1.28!important; }
  .payer-equivalent{ display:inline-block; margin-top:.035in; padding:.018in .05in; border-radius:99px; background:#e4f1e8; color:#006231; font-size:5.7pt; font-weight:900; }
  .source-trace{ margin-top:.05in !important; color:#68786f !important; font-size:5.55pt !important; line-height:1.28 !important; font-style:italic; }
  .fte-list{ margin:0; }
  .fte-row{ display:flex; justify-content:space-between; gap:.08in; padding:.035in 0; border-bottom:1px solid #f1f4f1; font-size:7.2pt; }
  .fte-row .fname{ color:#173229; }
  .fte-row b{ color:#003f28; white-space:nowrap; }
  .fte-empty{ color:#68786f; font-size:7.3pt; font-style:italic; }
  .lower-grid.three{ grid-template-columns:.95fr 1.05fr 1fr; }
  .con-row{ display:flex; justify-content:space-between; gap:.06in; padding:.04in .055in; border-bottom:1px solid #edf1ee; font-size:6.35pt; line-height:1.28; }
  .con-row:nth-child(even){ background:#f4f7f5; }
  .con-row .con-name{ color:#173229; }
  .con-row .con-name em{ display:block; color:#68786f; font-style:normal; font-size:5.9pt; }
  .con-row b{ color:#003f28; white-space:nowrap; }
  .con-more, .cap-more{ margin:.03in 0 0; color:#68786f; font-size:6.1pt; font-style:italic; }
  .cap-row{ display:flex; justify-content:space-between; gap:.06in; padding:.04in .055in; border-bottom:1px solid #edf1ee; font-size:6.35pt; line-height:1.28; }
  .cap-row:nth-child(even){ background:#f4f7f5; }
  .cap-row span{ color:#173229; }
  .cap-row b{ color:#003f28; white-space:nowrap; }
  .cap-note{ margin:.04in 0 0; color:#68786f; font-size:6pt; font-style:italic; line-height:1.3; }
  .pos-summary{ display:flex; align-items:center; justify-content:center; gap:.3in; margin:.16in 0 0; padding:.16in; border:1px solid #e4ebe7; border-radius:11px; background:#fbfcfa; }
  .pos-summary .pnum{ text-align:center; }
  .pos-summary .pnum b{ display:block; color:#003f28; font:800 20pt Georgia, serif; }
  .pos-summary .pnum span{ display:block; margin-top:.03in; color:#68786f; font-size:6.6pt; font-weight:800; text-transform:uppercase; letter-spacing:.03em; }
  .pos-summary .parrow{ color:#d1be78; font-size:20pt; font-weight:800; }
  .personnel-scope{ margin:.04in 0 .08in; color:#fff; font-size:6.8pt; line-height:1.35; }
  .bcc-profile .payer-row{ padding:.04in .075in; }
  .funding-total{ margin:.05in 0 .08in!important; font-size:6.6pt!important; font-weight:800; }
  section.dense-profile p.sof{ font-size:7.55pt; line-height:1.34; }
  section.dense-profile .official-line{ margin-bottom:.11in; padding-bottom:.11in; }

  .profile-page .rev-box h2,.profile-page .fte-box h2,.profile-page .con-box h2,.profile-page .cap-box h2{margin:0 0 .05in;padding-bottom:.04in;border-bottom:1px solid #003f28;color:#003f28;font:800 7.9pt Georgia,serif;text-transform:uppercase;letter-spacing:.03em}
  .profile-page .fte-empty{margin:.04in 0;color:#52665c;font-size:7pt;line-height:1.4;font-style:normal}
  /* Match funding rows to the contract and capital ledger rows. */
  .rev-box .payer-row{margin:0;padding:.04in .055in;border:0;border-bottom:1px solid #edf1ee;border-radius:0;background:transparent;font-size:6.35pt;line-height:1.28}
  .rev-box .payer-row:nth-child(odd){background:transparent}
  .rev-box .payer-row:nth-child(even){background:#f4f7f5}
  .rev-box .payer-head b{color:#173229;font-size:6.35pt;font-weight:400}
  .rev-box .payer-amt{color:#003f28;font-size:6.35pt;font-weight:700}
`;

function fteChangeLabel(d) {
  if (d === 0) return "Unchanged";
  return (d > 0 ? "+" : "") + d + " FTE";
}

async function buildOfficerPage(o, pageNumber) {
  const delta = o.fy27 - o.fy26;
  const isDown = delta < 0;
  const dsign = delta >= 0 ? "+" : "&minus;";
  const workforcePositionNote = o.fteDelta && (o.newPositions?.length || o.workforcePositionNote)
    ? `<p class="workforce-position-note"><b>${o.fteDelta > 0 ? "Added" : "Reduced"}:</b> ${o.newPositions?.length ? o.newPositions.map((p) => `${p.title}${p.n > 1 ? ` (${p.n})` : ""}`).join("; ") : o.workforcePositionNote}</p>`
    : "";
  // Service-fee descriptions are shown without amounts for the Clerk and Tax Collector.
  const payerRows = whoPaysFor(o).filter(([label, amount]) => amount || label === "Fees for services");
  const usesPropertyMethod = payerRows.some(([, , detail]) => /87\.9%|31,491 occupied/.test(detail));
  const payerHtml = payerRows.map(([label, amount, detail]) => `<div class="payer-row"><div class="payer-head"><b>${label}</b>${amount == null ? "" : `<span class="payer-amt">${money(amount)}</span>`}</div><p class="payer-detail">${compactFundingDetail(detail)}</p></div>`).join("") + homeownerValueExample(OFFICE_PROPERTY_TAX[o.name]);
  const methodNotes = [
    usesPropertyMethod ? "Planning estimates allocate property-tax support using the Countywide 87.9% residential / 12.1% commercial real-property just-value shares. These are not individual tax bills." : "",
  ].filter(Boolean).join(" ");
  const payerMethodHtml = methodNotes ? `<p class="source-trace">${methodNotes}</p>` : "";
  const denseClass = "";

  const officialHtml = o.commissioners
    ? `<div class="comm-grid">${o.commissioners.map(([d, n, photo]) => `<div class="comm-card"><img src="${photoDataUrl(photo)}" alt="${n}"/><b>${n}</b><span>${d}</span></div>`).join("")}</div>`
    : `<div class="official-line"><img src="${photoDataUrl(o.photo)}" alt="${o.official}"${o.photoPosition ? ` style="object-position:${o.photoPosition}"` : ""}/><div class="etext"><span class="elabel">${o.officialLabel || "Elected Official"}</span><span class="ename">${o.official}</span><span class="etitle">${o.title}</span></div></div>`;

  let qrHtml = "";
  if (o.docUrl) {
    const dataUrl = await QRCode.toDataURL(o.docUrl, { margin: 4, width: 200, color: { dark: "#003f28", light: "#ffffff" } });
    qrHtml = `<div class="qr-wrap"><a href="${o.docUrl}" aria-label="View ${o.name} submitted budget request"><img class="qr" src="${dataUrl}" alt=""/><span>View Submitted Budget Request</span></a></div>`;
  }

  const fteHtml = (o.newPositions && o.newPositions.length)
    ? `<div class="fte-list">${o.newPositions.map((p) => `<div class="fte-row"><div class="fname">${p.title}</div><b>+${p.n} FTE</b></div>`).join("")}</div>`
    : `<p class="fte-empty">${o.fteDelta < 0 ? `${Math.abs(o.fteDelta)} fewer position${Math.abs(o.fteDelta) === 1 ? "" : "s"} in FY 2027.` : "No change in authorized positions for FY 2027."}</p>`;

  const hasBreakouts = (o.contracts && o.contracts.length) || (o.capitalItems && o.capitalItems.length);
  const MAX_ROWS = o.name === "Board of County Commissioners" ? o.contracts.length : 6;
  let conHtml = "";
  if (o.contracts && o.contracts.length) {
    const sorted = [...o.contracts].sort((a, b) => b.amount - a.amount);
    const shown = sorted.slice(0, MAX_ROWS);
    const hidden = sorted.slice(MAX_ROWS);
    conHtml = shown.map((c) => `<div class="con-row"><div class="con-name">${c.service}${o.name === "Board of County Commissioners" ? "" : `<em>${c.provider}</em>`}</div><b>${money(c.amount)}</b></div>`).join("");
    if (hidden.length) conHtml += `<p class="con-more">+${hidden.length} more contract${hidden.length === 1 ? "" : "s"} &mdash; ${money(hidden.reduce((s, c) => s + c.amount, 0))} total</p>`;
  }
  let capHtml = "";
  if (o.capitalItems && o.capitalItems.length) {
    capHtml = o.capitalItems.map((c) => `<div class="cap-row"><span>${c.item}</span><b>${money(c.amount)}</b></div>`).join("");
    if (o.capitalNote) capHtml += `<p class="cap-note">${o.capitalNote}</p>`;
  }
  const compositionRows = [["Personnel",o.personnel],["Contractual",o.contractual],["Operating",o.operating],["Capital &amp; Other",o.capital]]
    .filter(([,amount]) => amount > 0).map(([label,amount]) => `<div class="composition-row"><div class="composition-label"><span>${label}</span><b>${money(amount)}</b></div><div class="composition-track"><i style="width:${((amount / o.fy27) * 100).toFixed(2)}%"></i></div></div>`).join("");

  return `
  <section class="profile-page${denseClass ? " dense-profile" : ""}${o.name === "Board of County Commissioners" ? " bcc-profile" : ""}">
    <header><span>Walton County, Florida</span><em>Fiscal Year 2027</em></header>
    <small class="kicker">Constitutional Officer Budget</small>
    <h1>${o.name}</h1>
    ${officialHtml}
    <div class="top-grid">
      <div>
        <h2 class="sec">Statement of Function</h2>
        <p class="sof">${o.sof}</p>
        ${o.name === "Board of County Commissioners" ? "" : `<div class="indep-box"><p>Like all Constitutional Officers, this office operates as a separate entity, setting its own policies and procedures, employee hiring, and line-item budget management once its budget is approved.</p></div>`}
      </div>
      <div class="side-card">
        <div class="side-fund">${o.fund}</div>
        <div class="side-stats">
          <div class="primary"><b>${money(o.fy27)}</b><span>${o.totalLabel || "FY 2027 Total"}</span></div>
          <div class="prior"><b>${money(o.fy26)}</b><span>${o.priorLabel || "FY 2026 Total"}</span></div>
        </div>
          <div class="side-change ${isDown ? "down" : "up"}">
          <span class="side-change-label">Budget Change</span>
          <div class="change-finance"><b>${delta === 0 ? "$0" : dsign + money(Math.abs(delta))}</b><em>${pct(delta, o.fy26)}</em></div>
          <div class="workforce-line"><span>Workforce</span><b>${o.fte} FTE</b><em>${o.fteDelta ? `${o.fteDelta > 0 ? "+" : "&minus;"}${Math.abs(o.fteDelta)} FTE` : "No change"}</em></div>
          ${workforcePositionNote}
        </div>
        <div class="budget-composition" aria-label="Budget composition; bars show each category as a share of the office total">${compositionRows}</div>
        ${qrHtml}
      </div>
    </div>
    <div class="lower-grid${hasBreakouts ? " three" : ""}">
      <div class="rev-box"><h2>Funding Sources / Who Pays</h2>${payerHtml}${payerMethodHtml}</div>
      ${hasBreakouts
        ? `<div class="con-box"><h2>Contracts</h2>${conHtml || `<p class="fte-empty">No contracted services identified.</p>`}</div><div class="cap-box"><h2>Capital Requests</h2>${capHtml || `<p class="fte-empty">No capital requests for FY 2027.</p>`}</div>`
        : `<div class="fte-box"><h2>FTE Changes, FY 2027</h2>${fteHtml}</div>`}
    </div>
    <div class="pos-summary">
      <div class="pnum"><b>${o.ftePrior}</b><span>Prior Year FTE</span></div>
      <div class="parrow">&rarr;</div>
      <div class="pnum"><b>${o.fte}</b><span>Final FTE</span></div>
    </div>
    ${o.footnote ? `<p class="footnote"><b>${o.name}:</b> ${o.footnote}</p>` : ""}
    <footer><span>FY 2027 Final Budget</span><b>${pageNumber}</b></footer>
  </section>`;
}

function summaryRowHtml(r) {
  const [name, fte, fy26, fy27, personnel, operating, capital] = r;
  return `<div class="lrow"><div class="rlabel">${name}</div><div class="rnum">${fte}</div><div class="rnum">${money(fy26)}</div><div class="rnum">${money(fy27)}</div><div class="rnum">${money(personnel)}</div><div class="rnum">${money(operating)}</div><div class="rnum">${money(capital)}</div></div>`;
}

const startPage = Number(process.argv[3] || 80);
let pageCounter = startPage;

const overviewPage = `
  <section>
    <header><span>Walton County, Florida</span><em>Fiscal Year 2027</em></header>
    <small class="kicker">Constitutional Officer Budget</small>
    <h1>Constitutional Officers and Board Office Ledger</h1>
    <p class="intro">Walton County's five independently elected offices and the Board of County Commissioners Office budget a combined $149.1M and employ 846 FTE for FY 2027. Totals include the Board Office's capital and contingency. The Personnel Ledger's broader group totals 847 FTE because it also counts one County-funded Circuit Court position. Each office's own page follows.</p>
    <div class="stat-strip">${STATS.map(([v, l]) => `<div class="stat-card"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
    <div class="split-row">${SPLIT.map(([l, v, p]) => `<div class="split-card"><b>${v}</b><span>${l}</span><em>${p} of the total</em></div>`).join("")}</div>
    <h2>Office Summary</h2>
    <div class="ledger">
      <div class="lrow head"><div class="rlabel">Office</div><div class="rnum">FTE</div><div class="rnum">FY26 Total</div><div class="rnum">FY27 Total</div><div class="rnum">Personnel</div><div class="rnum">Operating</div><div class="rnum">Capital &amp; Other</div></div>
      ${SUMMARY_ROWS.map(summaryRowHtml).join("")}
      <div class="lrow grand"><div class="rlabel">${SUMMARY_TOTAL[0]}</div><div class="rnum">${SUMMARY_TOTAL[1]}</div><div class="rnum">${money(SUMMARY_TOTAL[2])}</div><div class="rnum">${money(SUMMARY_TOTAL[3])}</div><div class="rnum">${money(SUMMARY_TOTAL[4])}</div><div class="rnum">${money(SUMMARY_TOTAL[5])}</div><div class="rnum">${money(SUMMARY_TOTAL[6])}</div></div>
    </div>
    <p class="footnote"><b>Board of County Commissioners:</b> The Board office total includes $1,705,000 in capital, $400,000 in contingency, and $5,000 in grants and aid, which are shown separately in the Budget Change Summary and Expenditure Ledger.</p>
    <footer><span>FY 2027 Final Budget</span><b>${pageCounter}</b></footer>
  </section>
`;
pageCounter++;

const officePagesArr = [];
for (const o of OFFICES) {
  officePagesArr.push(await buildOfficerPage(o, pageCounter));
  pageCounter++;
}
const officePagesHtml = officePagesArr.join("\n");

const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>Constitutional Officers Ledger</title>
<style>${sharedCss}.qr-wrap a{color:inherit;text-decoration:none}</style></head>
<body>${overviewPage}${officePagesHtml}</body></html>`;

const outPath = process.argv[2] || "/private/tmp/budget-book-constitutional-officers-ledger.pdf";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "networkidle" });
const overflowingProfiles = await page.evaluate(() => Array.from(document.querySelectorAll('section.profile-page')).filter(section => {
  const footer = section.querySelector('footer');
  const bottom = section.querySelector('.pos-summary');
  return bottom.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 4;
}).map(section => section.querySelector('h1').textContent));
if (overflowingProfiles.length) throw new Error('Profile content overlaps the footer: ' + overflowingProfiles.join(', '));
await capturePublicationHtml(page, outPath);
await page.pdf({ path: outPath, format: "Letter", printBackground: true, preferCSSPageSize: true, tagged: true, margin: { top: "0", right: "0", bottom: "0", left: "0" } });
await browser.close();
console.log("Wrote " + outPath + " (" + (1 + OFFICES.length) + " pages)");
