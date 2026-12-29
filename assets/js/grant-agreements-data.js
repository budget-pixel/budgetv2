(function () {
  "use strict";

  // Active grant agreements, shown on the Office of Management and Budget
  // Grants tab (department-beta.js) and, for grants that pay for a capital
  // project, on that project's page (cip-project-detail.js).
  // "financialCode" is the grant's financial code in the County's grant
  // software (Euna Grants); "project" is the name of the capital project the
  // grant pays for, as the CIP sheet spells it. "departments" are the County
  // departments that manage the grant, per Euna Grants with Budget Office corrections (empty when none is set). "documents" is empty for a
  // grant whose agreement has not been posted yet.
  // Date the list was last updated, shown above the Grants table.
  window.wcGrantAgreementsUpdated = "December 28, 2026";
  // Most recent grant audit: the Schedule of Expenditures of Federal Awards and
  // State Financial Assistance (SEFA) in the Clerk's FY 2025 ACFR, page 216.
  window.wcGrantAudit = {
    label: "FY 2025 Grant Audit (SEFA)",
    url: "https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/Annual_Comprehensive_Financial_Report_Walton_County_Florida_FY2025_ACFR_with_Constitutionals(1).pdf#page=216"
  };

  window.wcGrantAgreements = {
  "office-of-management-and-budget": [
    {"grant": "Nellie Drive Connector Road", "financialCode": "10288", "detail": "Construction and inspection of the connector road, with a multi-use path from US 98 to Chat Holley Road (FDOT agreement G2C01).", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$3,200,000", "expires": "Mar. 31, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46352/NELLIE-DRIVE-AGREEMENT-SIGNED"], ["Time extension", "https://www.mywaltonfl.gov/DocumentCenter/View/46361/FDOT-Gra"]], "project": "OTSR Phase 1- Nellie Drive Connector Road"},
    {"grant": "Walton Area Wide Signal System Operations", "financialCode": "10088", "detail": "Joint Participation Agreement AS117. FDOT reimburses the County up to $500,000 a year to run and maintain the computerized traffic signal system.", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$2,300,000", "expires": "June 30, 2029", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46351/JPA-AS117-FOR-TRAFFIC-SIGNAL-SYSTEMS-1"]]},
    {"grant": "Call Handling System Upgrade", "financialCode": "10455", "detail": "E911 grant S25-24-01-26, Fall 2023 State Reimbursement Grant Program, for call handling equipment, position equipment and console furniture. Amendment No. 1 extended the term from Apr. 30, 2026 to Apr. 30, 2027.", "grantor": "Florida Department of Management Services (Emergency Communications Board)", "departments": ["Sheriff's Office"], "type": "State", "amount": "$1,709,261.48", "expires": "Apr. 30, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46378/S25-24-01-26"], ["Amendment No. 1", "https://www.mywaltonfl.gov/DocumentCenter/View/46360/S25-24-01-26_Amendmendment-1_FullyExecuted"]]},
    {"grant": "Allen Loop Drainage Improvement", "financialCode": "10457", "detail": "RESTORE Act Direct Component award RDCGR250613.", "grantor": "U.S. Department of the Treasury (RESTORE Act)", "departments": ["Environmental Resources"], "type": "Federal", "amount": "$1,599,756.41", "expires": "Feb. 28, 2028", "documents": [["Notice of award", "https://www.mywaltonfl.gov/DocumentCenter/View/46357/RESTORE-ALLEN-LOOP---RDCGR250613-01-00"]], "project": "Allen Loop Roadway & Drainage Improvement"},
    {"grant": "NG911 Core Services", "financialCode": "10270", "detail": "E911 grant S21-22-05-06. Amendment reduced the award from $1,396,149 to $1,384,039.24 and extended the term.", "grantor": "Florida Department of Management Services (Emergency Communications Board)", "departments": ["Sheriff's Office"], "type": "State", "amount": "$1,384,039.24", "expires": "May 26, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46359/S21-22-05-06-Agreement"], ["Amendment", "https://www.mywaltonfl.gov/DocumentCenter/View/46358/S21-22-05-06-911-UPGRADE-1"]]},
    {"grant": "NRDA Artificial Reef Construction", "financialCode": "10037", "detail": "FWC agreement 21368, Florida Artificial Reef Program. Reefs in permitted areas of the Gulf off Walton County.", "grantor": "Florida Fish and Wildlife Conservation Commission", "departments": ["Environmental Resources"], "type": "State", "amount": "$1,260,000", "expires": "June 30, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46353/nrda-art-reef-Agreement_WALTONFWC-21368_EXECUTED-1"], ["Amendment No. 1", "https://www.mywaltonfl.gov/DocumentCenter/View/46348/Amendment-1-to-FWC-Agreement-21368"]]},
    {"grant": "Safe Streets and Roads for All (SS4A)", "financialCode": "10507", "detail": "Federal award 693JJ32640486: a Safety Action Plan for Walton County and a crosswalk demonstration project. Total project cost $1,383,333, including the County's $276,667 match.", "grantor": "U.S. Department of Transportation (Federal Highway Administration)", "departments": ["Engineering"], "type": "Federal", "amount": "$1,106,666", "expires": "Aug. 1, 2029", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46346/693JJ32640486-SS4A-FY24_Walton-County_FE"]], "project": "Safe Streets for All- Safety Action Plan & Crosswalk Demonstration Project"},
    {"grant": "Countywide Pedestrian Master Plan", "financialCode": "10522", "detail": "FDOT state-funded grant (FPN 454823-1, contract G3844) for a countywide plan to prioritize multi-use paths and sidewalks. FDOT approved a time extension on Dec. 4, 2026; scope and budget are unchanged.", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$1,000,000", "expires": "Dec. 31, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46349/Executed-Agreement-10522-WC-Pedestrian-Master-Plan"], ["Time extension", "https://www.mywaltonfl.gov/DocumentCenter/View/46368/Master_Pedestrian_Plan__ANH_Signature_Only"]], "project": "Countywide Master Pedestrian Plan"},
    {"grant": "US 331 Landscape Improvements", "financialCode": "10664", "detail": "Joint Participation Agreement AT287, Roadside Beautification. SR 83 (US 331) from US 98 to north of Chat Holley Road; the County maintains the plantings after installation.", "grantor": "Florida Department of Transportation", "departments": ["Beach Operations"], "type": "State", "amount": "$670,000", "expires": "June 30, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46341/JPA---AT287-Executed-Contract-Walton-Co"]]},
    {"grant": "CR 280 (Bob Sikes Road) Resurfacing Design", "financialCode": "10367", "detail": "FDOT Small County Outreach Program (SCOP) agreement G2N55, design from Harrell Road to US 331. Signed Oct. 4, 2023 for $640,967; Supplemental Agreement No. 1 (June 2026) added $22,710. Extended four times.", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$663,677", "expires": "Mar. 31, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46371/BOB-SIKES-CR-280-DESIGN-G2N55-1"], ["Time extension 1", "https://www.mywaltonfl.gov/DocumentCenter/View/46373/TE-BOB-SIKES-CR-280-DESIGN-G2N55"], ["Time extension 2", "https://www.mywaltonfl.gov/DocumentCenter/View/46372/TE-2-BOB-SIKES-CR-280-DESIGN-GRN55"], ["Time extension 3", "https://www.mywaltonfl.gov/DocumentCenter/View/46374/TE-Bob-Sikes-CR-280-DESIGN-GRN55"], ["Time extension 4", "https://www.mywaltonfl.gov/DocumentCenter/View/46377/CR_280_Bob_Sikes_TE_Request_10202026_EXPIRES_1231"], ["Supplemental Agreement No. 1", "https://www.mywaltonfl.gov/DocumentCenter/View/46347/Agreement_No_G2N55_FPN451780-1-34-01_Bob_Sikes_Rd"]], "project": "CR 280 Bob Sikes Roadway Resurfacing Project"},
    {"grant": "Living Shoreline at Choctawhatchee Bay, Preliminary Design", "financialCode": "10715", "detail": "NFWF grant 0318.26.088368. 60% design and permit applications for a 30-acre living shoreline along SR 20, a hurricane evacuation route.", "grantor": "National Fish and Wildlife Foundation", "departments": ["Environmental Resources"], "type": "Federal (NOAA)", "amount": "$595,000", "expires": "Feb. 28, 2028", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46339/88368-FE-Grant-Agreement-Executed"]]},
    {"grant": "Old Town of Santa Rosa TMDL Water Quality Restoration, Phase 1", "financialCode": "10014", "detail": "RESTORE Act Direct Component award RDCGR250070 for a stormwater master plan for the Old Town of Santa Rosa neighborhood. The Feb. 2025 amendment added $564,725.30 and extended the award 39 months.", "grantor": "U.S. Department of the Treasury (RESTORE Act)", "departments": ["Environmental Resources"], "type": "Federal", "amount": "$1,159,231.67", "expires": "Feb. 28, 2027", "documents": [["Notice of award", "https://www.mywaltonfl.gov/DocumentCenter/View/46356/RESTORE---OLD-TOWN-OF-SANTA-ROSA-TMDL1RDCGR250070-01-00"], ["Amendment (RDCGR250070-01-02)", "https://www.mywaltonfl.gov/DocumentCenter/View/46363/Amendment-RDCGR250070-01-02"]]},
    {"grant": "Coastal Branch Clinic Expansion", "financialCode": "10716", "detail": "Memorandum of understanding for the DOH-Walton Community Health Center Coastal Branch Clinic, funded by the 2025-26 state budget (line item 436). The agreement runs until the project is finished or the funds are spent.", "grantor": "Florida Department of Health", "departments": ["Engineering"], "type": "State", "amount": "$500,000", "expires": "No set date", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46340/92666002-HF014-MOU-Walton-Community-Health-Center-Coastal-Branch-Clinic-436-2"]], "project": "South Walton Health Department"},
    {"grant": "Vulnerability Assessment Including Municipalities", "financialCode": "10411", "detail": "Resilient Florida agreement 23PLN70, effective Feb. 16, 2024. Amendment No. 1 extended it, Amendment No. 2 added a data standards task, and Amendment No. 3 (with a continuation agreement signed Oct. 13, 2026) extended it to June 30, 2027 and revised the work plan.", "grantor": "Florida Department of Environmental Protection", "departments": ["Environmental Resources"], "type": "State", "amount": "$300,000", "expires": "June 30, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46343/23PLN70---WALTON-COUNTY-VULNERABILITY-ASSESSMENT---EXECUTED"], ["Amendment No. 1", "https://www.mywaltonfl.gov/DocumentCenter/View/46344/23PLN70-A1---WALTON-COUNTY-VULNERABILITY-ASSESSMENT---EXECUTED"], ["Amendment No. 2", "https://www.mywaltonfl.gov/DocumentCenter/View/46345/23PLN70-A2---Amendment-2-WALTON-COUNTY-VULNERABILITY-ASSESSMENT---EXECUTED"], ["Amendment No. 3 and continuation", "https://www.mywaltonfl.gov/DocumentCenter/View/46366/23PLN70-SGA-A3-WALTON-COUNTY-VULNERABILITY-ASSESSMENT-INCLUDING-MUNICIPALITIES-EXECUTED"]]},
    {"grant": "Ghentsville Park Phase II", "financialCode": "10403", "detail": "Florida Recreation Development Assistance Program (FRDAP) agreement P5020, 222 Clear Springs Road.", "grantor": "Florida Department of Environmental Protection", "departments": ["Public Works"], "type": "State", "amount": "$200,000", "expires": "June 30, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46354/P5020---Agreement-Executed---GHENTSVILLE-PARK-PHASE-2"]]},
    {"grant": "Beaver Dam Park", "financialCode": "10402", "detail": "Florida Recreation Development Assistance Program (FRDAP) agreement P5029, 187 West Violet Lane.", "grantor": "Florida Department of Environmental Protection", "departments": ["Public Works"], "type": "State", "amount": "$200,000", "expires": "June 30, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46355/P5029---Agreement-Executed---BEAVER-DAM-PARK"]]},
    {"grant": "Household Hazardous Waste Collection Center", "financialCode": "10757", "detail": "Agreement HW711.", "grantor": "Florida Department of Environmental Protection", "departments": ["Environmental Resources"], "type": "State", "amount": "$100,000", "expires": "June 30, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46342/LF--Household-Haz"]]},
    {"grant": "Small County Consolidated Solid Waste Management", "financialCode": "10766", "detail": "Agreement CW131.", "grantor": "Florida Department of Environmental Protection", "departments": ["Environmental Resources"], "type": "State", "amount": "$93,750", "expires": "Sept. 30, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46336/Agreement"]]},
    {"grant": "Mosquito Control State Aid", "detail": "FDACS agreement 34438, paid quarterly.", "grantor": "Florida Department of Agriculture and Consumer Services", "departments": ["Mosquito Control"], "type": "State", "amount": "$69,587.50", "expires": "Sept. 30, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46337/SFAA-26-27-Commissioner-signed"]]},
    {"grant": "Community Emergency Response Team / Citizen Corps", "financialCode": "10761", "detail": "Volunteer Florida contract 2026-11, for Emergency Management.", "grantor": "Volunteer Florida", "departments": ["Emergency Management"], "type": "State", "amount": "$5,000", "expires": "May 31, 2027", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46338/2026-27_Walton_CC_Signed"]]},
    {"grant": "Region 1 NG911 Tactical Map Service, Years 2–5", "financialCode": "10174", "detail": "E911 grant S17-21-02-68, Winter 2021 State Reimbursement Grant Program (award letter Mar. 4, 2021). Amendment No. 1 extended the term.", "grantor": "Florida Department of Management Services (Emergency Communications Board)", "departments": ["Sheriff's Office"], "type": "State", "amount": "$255,840", "expires": "Mar. 31, 2027", "documents": [["Award letter", "https://www.mywaltonfl.gov/DocumentCenter/View/46376/S17-21-02-68-TACT-MAP-1"], ["Amendment No. 1", "https://www.mywaltonfl.gov/DocumentCenter/View/46350/Fully-Executed-AIR-25-0586-Grant-S17-21-02-68_Amendment"]]},
    {"grant": "Northwest Florida Commerce Park North Access Road", "financialCode": "10781", "detail": "Awarded in FY 2027. Agreement not yet posted.", "grantor": "FloridaCommerce", "departments": ["Engineering"], "type": "State", "amount": "$3,500,000", "expires": "Not set", "documents": []},
    {"grant": "West Bay Parkway (Design)", "financialCode": "10520", "project": "West Bay Parkway", "detail": "FDOT Transportation Regional Incentive Program (TRIP) agreement G3210, signed Feb. 25, 2025. Final design of a new two-lane road with a shared-use path from the FPL right-of-way to the Bay County line, plus preliminary engineering for a bridge over the Intracoastal Waterway. Total project cost $5,000,000; FDOT pays up to half. Supplemental Agreement No. 1 revised the scope; Nos. 2 and 3 extended the term, most recently on Nov. 16, 2026.", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$2,500,000", "expires": "Jan. 31, 2028", "documents": [["Agreement", "https://www.mywaltonfl.gov/DocumentCenter/View/46383/G3210_Walton-CountyBOCC_Agreement_EXECUTED"], ["Supplemental Agreement No. 1", "https://www.mywaltonfl.gov/DocumentCenter/View/46382/G3210_SA01--Executed"], ["Supplemental Agreement No. 2", "https://www.mywaltonfl.gov/DocumentCenter/View/46381/G3210__SA02_Executed"], ["Supplemental Agreement No. 3 (time extension)", "https://www.mywaltonfl.gov/DocumentCenter/View/46384/G3210_Westbay-Parkway_SA03_Executed"]]},
    {"grant": "Walton County Adaptation Plan (Resilient Florida Planning Grant FY 2025-26)", "financialCode": "10707", "detail": "Awarded in FY 2026. Agreement not yet posted.", "grantor": "Florida Department of Environmental Protection", "departments": ["Environmental Resources"], "type": "State", "amount": "$200,000", "expires": "June 30, 2028", "documents": []},
    {"grant": "Northwest Florida Regional Agriculture Education Complex", "financialCode": "10764", "detail": "State appropriation awarded in FY 2027. Agreement not yet posted.", "grantor": "Florida Department of Agriculture and Consumer Services", "departments": ["County Administration"], "type": "State", "amount": "$300,000", "expires": "June 30, 2029", "documents": []}
  ]
  };

  // Completed grants (Award Status "Completed" in Euna Grants), shown on the
  // Grants tab when "Show completed grants" is switched on. "closeOut" is the
  // close-out date; "fiscalYear" is the fiscal year the award was received.
  window.wcCompletedGrants = {
  "office-of-management-and-budget": [
    {"grant": "State Aid to Libraries 2025", "financialCode": "10029", "grantor": "Florida Department of State", "departments": ["Libraries"], "type": "State", "amount": "$22,428", "fiscalYear": "2025", "closeOut": "June 30, 2025", "documents": []},
    {"grant": "Emergency Management Preparedness and Assistance (EMPA) 2024-25", "financialCode": "10010", "grantor": "Florida Division of Emergency Management", "departments": ["Emergency Management"], "type": "State", "amount": "$105,806", "fiscalYear": "2025", "closeOut": "Dec. 30, 2025", "documents": []},
    {"grant": "Citizen Corps 2024-25", "financialCode": "10499", "grantor": "Volunteer Florida", "departments": ["Emergency Management"], "type": "State", "amount": "$10,000", "fiscalYear": "2025", "closeOut": "Aug. 31, 2025", "documents": []},
    {"grant": "Rock Hill Road Widening and Resurfacing, Phase 1", "financialCode": "10362", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$4,536,707", "fiscalYear": "2024", "closeOut": "May 1, 2026", "documents": []},
    {"grant": "County Road 1883, Phase 1", "financialCode": "10363", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$4,415,263", "fiscalYear": "2024", "closeOut": "May 1, 2026", "documents": []},
    {"grant": "Resilient Florida Regional Stormwater Management System", "financialCode": "10364", "grantor": "Florida Department of Environmental Protection", "departments": ["Environmental Resources"], "type": "State", "amount": "$14,880,000", "fiscalYear": "2024", "closeOut": "Sept. 30, 2026", "documents": []},
    {"grant": "Small County Solid Waste (SC531)", "financialCode": "10081", "grantor": "Florida Department of Environmental Protection", "departments": ["Environmental Resources"], "type": "State", "amount": "$93,750", "fiscalYear": "2025", "closeOut": "Sept. 30, 2025", "documents": []},
    {"grant": "RESTORE Act: Muscogee Nation", "financialCode": "10013", "grantor": "U.S. Department of the Treasury (RESTORE Act)", "departments": ["Environmental Resources"], "type": "Federal", "amount": "$543,840", "fiscalYear": "2019", "closeOut": "Nov. 28, 2025", "documents": []},
    {"grant": "RESTORE Act: Walton Works", "financialCode": "10050", "grantor": "U.S. Department of the Treasury (RESTORE Act)", "departments": ["Environmental Resources"], "type": "Federal", "amount": "$1,504,494.30", "fiscalYear": "2021", "closeOut": "May 30, 2025", "documents": []},
    {"grant": "Holiday Shores", "financialCode": "10053", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$1,000,000", "fiscalYear": "2021", "closeOut": "June 30, 2025", "documents": []},
    {"grant": "American Rescue Plan Act (ARPA)", "financialCode": "10059", "grantor": "U.S. Department of the Treasury", "departments": ["OMB"], "type": "Federal", "amount": "$14,387,423", "fiscalYear": "2021", "closeOut": "Dec. 31, 2026", "documents": []},
    {"grant": "Region 1 GIS Data Support, Years 2–5 (S17-21-02-69)", "financialCode": "10175", "grantor": "Florida Department of Management Services (Emergency Communications Board)", "departments": ["Sheriff's Office"], "type": "State", "amount": "$260,826", "fiscalYear": "2022", "closeOut": "Mar. 31, 2026", "documents": []},
    {"grant": "North Walton County Multi-Use Trails", "financialCode": "10289", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$800,000", "fiscalYear": "2023", "closeOut": "June 30, 2025", "documents": []},
    {"grant": "Choctaw Beach Fire Station", "financialCode": "10291", "grantor": "U.S. Department of Defense (Office of Local Defense Community Cooperation)", "departments": ["Sheriff's Office"], "type": "Federal", "amount": "$3,493,130", "fiscalYear": "2023", "closeOut": "Nov. 30, 2025", "documents": []},
    {"grant": "NG911 Core Services (S22-23-01-54)", "financialCode": "10334", "grantor": "Florida Department of Management Services", "departments": ["Sheriff's Office"], "type": "State", "amount": "$87,364.95", "fiscalYear": "2023", "closeOut": "Dec. 31, 2025", "documents": []},
    {"grant": "Old Town Santa Rosa (FDOT)", "financialCode": "10066", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$1,200,000", "fiscalYear": "2022", "closeOut": "Mar. 31, 2027", "documents": []},
    {"grant": "Alligator Lake NRDA", "financialCode": "10294", "grantor": "Florida Department of Environmental Protection", "departments": ["Environmental Resources"], "type": "State", "amount": "$1,267,200", "fiscalYear": "2020", "closeOut": "Aug. 6, 2025", "documents": []},
    {"grant": "South Walton Multi-Use Trail", "financialCode": "10368", "grantor": "Florida Department of Transportation", "departments": ["Engineering"], "type": "State", "amount": "$500,000", "fiscalYear": "2024", "closeOut": "Oct. 31, 2026", "documents": []},
    {"grant": "JAG-C 2025: Edward Byrne Public Safety Improvement Projects", "financialCode": "10528", "grantor": "Florida Department of Law Enforcement", "departments": ["Sheriff's Office"], "type": "Federal (passed through FDLE)", "amount": "$39,490", "fiscalYear": "2025", "closeOut": "Mar. 30, 2026", "documents": []},
    {"grant": "JAG-D 2025: Edward Byrne Memorial Justice Assistance Grant", "financialCode": "10529", "grantor": "Florida Department of Law Enforcement", "departments": ["Sheriff's Office"], "type": "Federal (passed through FDLE)", "amount": "$7,916", "fiscalYear": "2025", "closeOut": "Sept. 30, 2025", "documents": []},
    {"grant": "Mosquito Control State Aid 2025", "grantor": "Florida Department of Agriculture and Consumer Services", "departments": ["Mosquito Control"], "type": "State", "amount": "$55,670", "fiscalYear": "2025", "closeOut": "Sept. 30, 2025", "documents": []},
    {"grant": "Residential Substance Abuse Treatment (RSAT) FY22 (G4002)", "financialCode": "10632", "grantor": "Florida Department of Law Enforcement", "departments": ["Sheriff's Office"], "type": "Federal (passed through FDLE)", "amount": "$109,660", "fiscalYear": "2024", "closeOut": "May 30, 2026", "documents": []},
    {"grant": "Hazardous Materials Emergency Management 2024-25", "financialCode": "10633", "grantor": "Florida Division of Emergency Management", "departments": ["Emergency Management"], "type": "State", "amount": "$5,320.82", "fiscalYear": "2025", "closeOut": "Dec. 30, 2025", "documents": []},
    {"grant": "RESTORE Act: US 331 Water and Sewer", "financialCode": "10042", "grantor": "U.S. Department of the Treasury (RESTORE Act)", "departments": ["Environmental Resources"], "type": "Federal", "amount": "$4,606,200.61", "fiscalYear": "2020", "closeOut": "June 1, 2025", "documents": []},
    {"grant": "Residential Substance Abuse Treatment (RSAT) 2025-26 (2N003)", "financialCode": "10660", "grantor": "Florida Department of Law Enforcement", "departments": ["Sheriff's Office"], "type": "Federal (passed through FDLE)", "amount": "$97,872", "fiscalYear": "2026", "closeOut": "June 30, 2026", "documents": []},
    {"grant": "JAG-C 2026 (JG089)", "financialCode": "10680", "grantor": "Florida Department of Law Enforcement", "departments": ["Sheriff's Office"], "type": "Federal (passed through FDLE)", "amount": "$13,773", "fiscalYear": "2026", "closeOut": "Mar. 30, 2027", "documents": []},
    {"grant": "Small County Solid Waste FY 2026 (CW031)", "financialCode": "10681", "grantor": "Florida Department of Environmental Protection", "departments": ["Environmental Resources"], "type": "State", "amount": "$93,750", "fiscalYear": "2026", "closeOut": "Sept. 30, 2026", "documents": []},
    {"grant": "JAG-D 2026 (JG088)", "financialCode": "10677", "grantor": "Florida Department of Law Enforcement", "departments": ["Sheriff's Office"], "type": "Federal (passed through FDLE)", "amount": "$6,819", "fiscalYear": "2026", "closeOut": "Sept. 30, 2026", "documents": []},
    {"grant": "State Aid to Libraries 2026", "financialCode": "10691", "grantor": "Florida Department of State", "departments": ["Libraries"], "type": "State", "amount": "$19,223", "fiscalYear": "2026", "closeOut": "Sept. 30, 2026", "documents": []},
    {"grant": "Drone Replacement Program FY 2025-26 (3X235)", "financialCode": "10684", "grantor": "Florida Department of Law Enforcement", "departments": ["Emergency Management"], "type": "State", "amount": "$75,000", "fiscalYear": "2026", "closeOut": "June 30, 2026", "documents": []},
    {"grant": "Mosquito Control State Aid 2026 (32947)", "financialCode": "10630", "grantor": "Florida Department of Agriculture and Consumer Services", "departments": ["Mosquito Control"], "type": "State", "amount": "$69,587.50", "fiscalYear": "2026", "closeOut": "Sept. 30, 2026", "documents": []},
    {"grant": "Hazardous Materials Emergency Management 2025-26", "financialCode": "10693", "grantor": "Florida Division of Emergency Management", "departments": ["Emergency Management"], "type": "State", "amount": "$5,264", "fiscalYear": "2026", "closeOut": "Dec. 30, 2026", "documents": []},
    {"grant": "JAG-C 2026: Safe Connections (JG181)", "financialCode": "10699", "grantor": "Florida Department of Law Enforcement", "departments": ["OMB"], "type": "Federal (passed through FDLE)", "amount": "$11,805.48", "fiscalYear": "2026", "closeOut": "Sept. 30, 2026", "documents": []}
  ]
  };

  // Opioid Program tab on the same page (department-beta.js). Amounts and end
  // dates come from the signed agreements and the 2026-27 implementation plan
  // in Amendment No. 2 to agreement V0233. Settlement years
  // follow the state fiscal year (July 1 to June 30): Year 1 is 2023-24.
  var OPIOID_DOC = "https://www.mywaltonfl.gov/DocumentCenter/View/";
  window.wcOpioidProgram = {
    "office-of-management-and-budget": {
      // Dates shown above each table; change one when its table changes.
      fundingUpdated: "December 29, 2026",
      awardsUpdated: "December 29, 2026",
      links: [
        ["Opioid Settlement Grant Program", "https://www.mywaltonfl.gov/1533/Opioid-Settlement-Grant-Program"],
        ["Allowable Uses", OPIOID_DOC + "43950"]
      ],
      sources: [
        {name: "Year 4 Non-Qualified Opioid Settlement", text: "Walton County\u2019s share of the national legal settlements with opioid makers, distributors and pharmacies. The statewide agreement limits the money to approved uses, such as overdose prevention, addiction treatment and recovery support. It is called non-qualified because the money comes through NWF Health Network instead of directly to the County.", amount: "$186,119", ends: "June 30, 2027", documents: [["Funding Agreement", OPIOID_DOC + "46417/NWFHN-Non-Qualified-Opioid-Agreement-FY26-27"], ["Statewide Settlement Agreement", OPIOID_DOC + "46404/Florida-Opioid-Allocation-and-Statewide-Response-Agreement-2022-06-15-Searchable-PDF-Copy-002"]]},
        {name: "CORE Network Opioid", text: "The Coordinated Opioid Recovery (CORE) Network is a Florida Department of Children and Families program that connects emergency care, addiction treatment and long-term recovery support. The total is $387,500 for 2026-27 plus $498,270 carried over from 2025-26.", amount: "$885,770", ends: "June 30, 2027", documents: [["Funding Agreement", OPIOID_DOC + "46397/NWF-Health-Network-FY26-CORE-Agreement-V0316"]]}
      ],
      // NWF Health Network contracts linked beside each year in the Funding by
      // Year table. Amendment No. 1 raised Year 3 from $235,864 to $239,094.
      yearDocuments: {
        "Year 1": [["Non-Qualified Agreement", OPIOID_DOC + "46400/BA_V0137_Walton_Opioid-Settlement_FY23-24"]],
        "Year 2": [["Non-Qualified Amendment No. 1", OPIOID_DOC + "46403/BA_V0137_Walton_Opioid-Settlement_Amend01"]],
        "Year 3": [["Non-Qualified Agreement", OPIOID_DOC + "46408/EXECUTED-Walton_V0233_2025"], ["Non-Qualified Amendment No. 1", OPIOID_DOC + "46388/BA_Walton_V0233_01"]],
        "Year 4": [["Non-Qualified Agreement", OPIOID_DOC + "46417/NWFHN-Non-Qualified-Opioid-Agreement-FY26-27"], ["CORE Agreement", OPIOID_DOC + "46397/NWF-Health-Network-FY26-CORE-Agreement-V0316"]]
      },
      // From the Budget Office's Opioid Funding workbook, by fiscal year:
      // [fiscal year, settlement year, non-qualified, City/County 15%, CORE].
      // The table shows only the settlement year: 15% payments arrive in a
      // different fiscal year than the others.
      // Years 1 to 4 use the funding agreements, the 15% money received and the
      // CORE funding. CORE shows the $498,270 carried over from 2025-26 (the
      // County was not awarded $775,000) plus the 2026-27 allocation: $885,770. NWF
      // Health Network managed the CORE money itself before it came to the County,
      // so Years 1 and 2 say so instead of an amount; the workbook's CORE Year 2 is 2026-27. The table stops at
      // settlement Year 18 (2040-41).
      fundingByYear: [
        {label: "Received or Under Contract", rows: [
          ["2023-24", "Year 1", 455091, 57317, null, {4: "Managed by NWF"}],
          ["2024-25", "Year 2", 217776, 125531, null, {4: "Managed by NWF"}],
          ["2025-26", "Year 3", 239094, 79146, 498270],
          ["2026-27", "Year 4", 186119, 68768, 387500]
        ]},
        {label: "Estimated Future Funding", rows: [
          ["2027-28", "Year 5", 186881, 49208, 193750],
          ["2028-29", "Year 6", 171965, 64124, 193750],
          ["2029-30", "Year 7", 162556, 69321, 193750],
          ["2030-31", "Year 8", 165443, 70559, 193750],
          ["2031-32", "Year 9", 165443, 70559, 193750],
          ["2032-33", "Year 10", 148167, 65027, 193750],
          ["2033-34", "Year 11", 135149, 59340, 193750],
          ["2034-35", "Year 12", 125075, 54953, 193750],
          ["2035-36", "Year 13", 131855, 59709, 193750],
          ["2036-37", "Year 14", 131855, 59709, 193750],
          ["2037-38", "Year 15", 131855, 59709, 193750],
          ["2038-39", "Year 16", 105632, 52655, 193750],
          ["2039-40", "Year 17", 105632, 52655, 193750],
          ["2040-41", "Year 18", 47338, 23562, 193750]
        ]}
      ],
      awards: [
        {label: "Year 4 Non-Qualified Opioid Settlement", totalNote: "$186,119 in Year 4 funding plus $68,070 carried over from Year 3", rows: [
          {name: "BeGenerous, Inc.", service: "Prevention education and outreach for youth, families and community partners", detail: "$68,070 carried over from Year 3 and $11,930 from Year 4", amount: "$80,000", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46414/BeGenerous-Non-Qualified-Opioid-Agreement-FY26-27"]]},
          {name: "Florida Department of Health in Walton County", service: "Overdose Prevention Task Force, naloxone education and community outreach", amount: "$35,000", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46413/WCHD-_Opioid_Settlement_Trust-MOA"], ["Addendum No. 1", OPIOID_DOC + "46418/26-1726-WCHD-Addendum-1-Non-Qualified-Opioid-Agreement-FY26-27"]]},
          {name: "Freedom Life Compass, Inc.", service: "Recovery housing, case management, counseling and transportation", amount: "$75,000", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46409/Freedom-Life-Compass-Inc-MOA"], ["Addendum No. 1", OPIOID_DOC + "46393/FLC-FY27-CORE-Agreement-V0316"]]},
          {name: "Lakeview Center, Inc.", service: "Case manager for pregnant and postpartum women at the JoAnn Birge Women and Children\u2019s Center", amount: "$45,000", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46412/MOU-Lakeview-fully-executed"], ["Addendum No. 1", OPIOID_DOC + "46419/26-1726_Lakeview_MOA_Amendment-1"]]},
          {name: "North Walton Doctors Hospital", service: "Drug take-back kiosk in the hospital lobby", amount: "$6,300", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46416/NWDH-Non-Qualified-Opioid-Agreement-FY26-27"]]},
          {name: "Program administration", service: "Florida Department of Health in Walton County", amount: "$11,793.20", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46411/MOA-Walton-County-and-WCHD-Admin-Svcs-Opioid-Abatement"]]},
          {name: "Not yet assigned", service: "", amount: "$1,095.80", ends: "June 30, 2027", documents: []}
        ]},
        {label: "CORE Network Opioid", rows: [
          {name: "BeGenerous, Inc.", service: "Community outreach, peer support, Narcan distribution and training, and the task force website", detail: "Carried over from 2025-26", amount: "$27,850", ends: "Dec. 31, 2026", documents: [["Agreement", OPIOID_DOC + "46390/BeGenerous-FY_26_Core_Fund"]]},
          {name: "BeGenerous, Inc.", service: "Peer support specialists, an outreach coordinator, a mobile app and case management software", amount: "$41,185", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46391/BeGenerous-FY27_Core_Fund"]]},
          {name: "Freedom Life Compass, Inc.", service: "Peer support ($68,000) and Freedom Farms recovery housing ($120,000)", amount: "$188,000", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46392/FLC-FY26-CORE-Agreement-V0316"]]},
          {name: "Lakeview Center, Inc.", service: "Medication-assisted treatment and counseling for adults", detail: "Carried over from 2025-26", amount: "$75,760", ends: "Feb. 28, 2027", documents: [["Agreement", OPIOID_DOC + "46394/Lakeview-FY26-CORE-Agreement-V0316"]]},
          {name: "Lakeview Center, Inc.", service: "Medication-assisted treatment, psychiatric services and naloxone", amount: "$50,000", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46395/Lakeview-FY27-CORE-Agreement-V0316"]]},
          {name: "North Walton Doctors Hospital", service: "Emergency assessment and treatment, peer support and referral to long-term care", detail: "Carried over from 2025-26", amount: "$87,500", ends: "Jan. 31, 2027", documents: [["Agreement", OPIOID_DOC + "46396/NWDH-FY26-CORE-Agreement-V0316"]]},
          {name: "PanCare of Florida, Inc.", service: "Mobile medication-assisted treatment, behavioral health services and naloxone", amount: "$250,000", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46420/PanCare-FY27-Core-Funding_Agr"]]},
          {name: "Point Washington Medical Clinic, Inc.", service: "Mobile medical unit, substance use screening, naloxone and referral to treatment", amount: "$47,000", ends: "June 30, 2027", documents: [["Agreement", OPIOID_DOC + "46398/PWMC-FY26-CORE-Agreement-V0316"]]},
          {name: "Not yet assigned", service: "", amount: "$118,475", ends: "June 30, 2027", documents: []}
        ]}
      ],
      // Earlier provider agreements, newest first.
      // `payments` links the amount to its published transactions. Only the
      // Year 1 agreement has any so far.
      prior: [
        {label: "Year 3 Non-Qualified Opioid Settlement (2025-26)", rows: [
          {name: "Florida Department of Health in Walton County", service: "Overdose prevention program", amount: "$30,000", documents: [["Agreement", OPIOID_DOC + "46413/WCHD-_Opioid_Settlement_Trust-MOA"]]},
          {name: "Freedom Life Compass, Inc.", service: "Recovery support services", amount: "$50,000", documents: [["Agreement", OPIOID_DOC + "46409/Freedom-Life-Compass-Inc-MOA"]]},
          {name: "Lakeview Center, Inc.", service: "Services for pregnant and postpartum women", amount: "$76,001", documents: [["Agreement", OPIOID_DOC + "46412/MOU-Lakeview-fully-executed"]]}
        ]},
        {label: "Year 2 Non-Qualified Opioid Settlement (2024-25)", rows: [
          {name: "Walton County Sheriff\u2019s Office", service: "Jail treatment, warm hand-off and recovery services", amount: "$181,888", documents: [["Agreement", OPIOID_DOC + "46405/Opioid-MOA---WCSO---WCHD-20"]]},
          {name: "Walton County Health Department", service: "Training on serving people in the justice system", amount: "$25,000", documents: [["Agreement", OPIOID_DOC + "46405/Opioid-MOA---WCSO---WCHD-20"]]}
        ]},
        {label: "Year 1 Non-Qualified Opioid Settlement (2023-24)", rows: [
          {name: "Walton County Sheriff\u2019s Office", service: "Jail Bridge Program and expanded treatment", amount: "$455,091", payments: {org: "00102012", department: "Statutory & Other", object: "581000", project: "10493", label: "Opioid Settlement Year 1"}, documents: [["Agreement", OPIOID_DOC + "46401/Sheriffs-Dep"]]}
        ]}
      ]
    }
  };
})();
