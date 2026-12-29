

// search-data.js

window.wcProjectSearchBaseUrl = window.location.pathname.indexOf("/pages/") !== -1
  ? "../index.html?explorer=capital"
  : "index.html?explorer=capital";

var wcLegalDocumentPages = [
  { title:"Resolution 2022-37 (GIS Map Fees)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46195/2022-37-GIS-Fees", description:"GIS map printing and digital data fees", keywords:["2022-37", "22-37", "resolution 22-37", "resolutions", "gis", "map fees", "maps", "digital data", "geographic information systems"] },
  { title:"Ordinance 2005-23 (NatureWalk CDD)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46192/Naturewalk-2005-23", description:"Establishes the NatureWalk Community Development District", keywords:["2005-23", "05-23", "ordinance 05-23", "ordinances", "naturewalk", "nature walk", "community development district", "cdd"] },
  { title:"Resolution 2016-01 (Equipment Lease)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46194/2016-01", description:"Archived: SunTrust master equipment lease, Equipment Schedule No. 05", keywords:["2016-01", "16-01", "resolution 16-01", "resolutions", "archived", "equipment lease", "suntrust", "lease financing"] },
  { title:"Freeport Sewer Interlocal Modification (2014)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46191/Freeport-Modification-to-Sewer-Interlocal-Ageement", description:"Archived: repayment terms for the County sewer loan to the City of Freeport, final installment due December 1, 2019", keywords:["freeport", "sewer", "sewer loan", "interlocal", "interlocal agreement", "agreement", "archived", "city of freeport"] },
  { title:"Ordinance 2008-24 (Animal Control)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46188/2008-24-Animal-Control-Ordinance", description:"Archived: animal control ordinance, replaced by Ordinance 2022-16", keywords:["2008-24", "08-24", "ordinance 08-24", "ordinances", "archived", "animal control", "animal shelter", "dogs", "cats"] },
  { title:"Ordinance 2012-03 (U.S. 331 Bridge Surtax)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46189/2012-03-Bridge-Surtax", description:"Archived: half-cent transportation surtax for the U.S. 331 bridge bonds, expired December 31, 2015", keywords:["2012-03", "12-03", "ordinance 12-03", "ordinances", "archived", "bridge surtax", "331 bridge", "transportation surtax", "sales tax", "half cent"] },
  { title:"Ordinance 2012-22 (U.S. 331 Bridge Surtax Amendment)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46190/2012-22-Bridge-Surtax-Amend-2012-03", description:"Archived: amends Ordinance 2012-03 to end the bridge surtax once the bonds are repaid; expired December 31, 2015", keywords:["2012-22", "12-22", "ordinance 12-22", "ordinances", "archived", "bridge surtax", "331 bridge", "transportation surtax", "sales tax"] },
  { title:"Resolution 2025-13 (Commercial Boat Ramp Fees)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46187/2025-13-Code-Boat-Fees", description:"Commercial boat ramp permit fees, violation fines and permit suspension points (Chapter 24)", keywords:["2025-13", "25-13", "resolution 25-13", "resolutions", "boat ramp", "boat ramps", "commercial boat ramp permit", "vessel", "airboat", "chapter 24"] },
  { title:"Resolution 2025-11 (Parking Fines)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46186/2025-11-Code-Parking-Fees", description:"Archived: Chapter 20 parking and low-speed vehicle fines, replaced by the October 28, 2025 parking fine resolution", keywords:["2025-11", "25-11", "resolution 25-11", "resolutions", "archived", "parking fines", "parking", "low speed vehicles", "chapter 20"] },
  { title:"Chapter 59-753, Laws of Florida (School Bus Driver Supplements)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46185/Bus-Driver-59-753", description:"Sets aside $10,250 a year of race track funds for school bus driver pay supplements", keywords:["59-753", "chapter 59-753", "special act", "laws of florida", "racing tax", "race track funds", "pari-mutuel", "school bus drivers", "bus driver", "school board"] },
  { title:"Chapter 57-844, Laws of Florida (School Teacher and Bus Driver Supplements)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46184/Bus-Driver-57-844", description:"Archived: race track funds for teacher and school bus driver pay supplements, 1957 to 1959", keywords:["57-844", "chapter 57-844", "special act", "laws of florida", "archived", "racing tax", "race track funds", "pari-mutuel", "school bus drivers", "bus driver", "teachers"] },
  { title:"Resolution 2014-37 (Park Fees)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46183/2014-37-Park-Fees-Resolution", description:"Archived: original parks fee schedule, replaced by Resolutions 2016-88, 2023-78 and 2023-79", keywords:["2014-37", "14-37", "resolution 14-37", "resolutions", "archived", "park fees", "park rental fee", "parks fee schedule"] },
  { title:"Resolution 2016-88 (Library Meeting Room Fees)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46182/2016-88", description:"Library meeting room fees; its park fees were later replaced by Resolutions 2023-78 and 2023-79", keywords:["2016-88", "16-88", "resolution 16-88", "resolutions", "library rentals", "library meeting rooms", "meeting room fees", "parks fee schedule"] },
  { title:"Ordinance 2002-05 (Public Purpose Expenditures)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46181/County-Ordinance-2002-05", description:"Authorizes County spending on recognition, meals, lodging, memberships and special events", keywords:["2002-05", "02-05", "ordinance 02-05", "ordinances", "public purpose", "financial policy", "recognition", "employee recognition", "meals", "food and beverages", "memberships", "special events"] },
  { title:"Resolution 2020-70 (Cremation Fees)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46180/Resolution-2020-70", description:"Cremation Fees: funeral homes collect the $40 fee (amends Resolution 2012-17)", keywords:["2020-70", "20-70", "resolution 20-70", "resolutions", "cremation", "cremation fees", "medical examiner", "funeral home"] },
  { title:"Ordinance 2012-41 (Preservation Buyout Fees)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46179/Ordinance-2012-41-Preservation-Buyout-Fees", description:"Preservation Buyout Fees: up to 50% of required preservation, valued at assessed value", keywords:["2012-41", "12-41", "ordinance 12-41", "ordinances", "Preservation Fund", "preservation buyout", "buyout fee", "fund 113", "native vegetation"] },
  { title:"Ordinance 2009-07 (Preservation Buyout Fees)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46178/Ordinance-2009-07-Preservation-Buyout-Fee", description:"Archived: land valued by appraisal, replaced by Ordinance 2012-41", keywords:["2009-07", "09-07", "ordinance 09-07", "ordinances", "archived", "Preservation Fund", "preservation buyout", "buyout fee"] },
  { title:"Resolution 2002-05 (Preservation Fund)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46176/2002-05-Preservation-Fund-Resolution", description:"Archived: created the Preservation Fund; buyout rules now set by Ordinance 2012-41", keywords:["archived", "2002-05", "02-05", "resolution 02-05", "resolutions", "Preservation Fund", "fund 113", "native vegetation", "fee in lieu"] },
  { title:"Resolution 2009-55 (Preservation Fund)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46177/2009-55-Preservation-Fund-Resolution-Amend", description:"Archived: added greenway and open space uses; uses now set by Ordinance 2012-41", keywords:["archived", "2009-55", "09-55", "resolution 09-55", "resolutions", "Preservation Fund", "fund 113", "greenway", "open space"] },
  { title:"Ordinance 1994-16 (Small County Surtax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/1994-16.pdf", description:"Small County Surtax", keywords:["1994-16", "94-16", "ordinance 94-16", "ordinances", "Small County Surtax"] },
  { title:"Ordinance 2017-20 (Local Option Fuel Tax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2017-20.pdf", description:"Local Option Fuel Tax", keywords:["2017-20", "17-20", "ordinance 17-20", "ordinances", "Local Option Fuel Tax"] },
  { title:"Ordinance 1986-18 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/1986-18.pdf", description:"Tourist Development Tax", keywords:["1986-18", "86-18", "ordinance 86-18", "ordinances", "Tourist Development Tax"] },
  { title:"Ordinance 1991-09 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46169/TDT-Clerk-of-Court-Collection-1st-2-pennies", description:"Tourist Development Tax: Clerk of Court collection", keywords:["1991-09", "91-09", "ordinance 91-09", "emergency ordinance", "ordinances", "Tourist Development Tax", "Clerk of Court collection", "tdt collection", "first two cents"] },
  { title:"Ordinance 1991-12 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46168/TDT-Clerk-of-Court-Collection-1st-2-pennies-1991-12", description:"Tourist Development Tax: Clerk of Court collection", keywords:["1991-12", "91-12", "ordinance 91-12", "emergency ordinance", "ordinances", "Tourist Development Tax", "Clerk of Court collection", "tdt collection", "first two cents"] },
  { title:"Ordinance 1998-23 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/1998-23.pdf", description:"Tourist Development Tax", keywords:["1998-23", "98-23", "ordinance 98-23", "ordinances", "Tourist Development Tax", "beach renourishment", "beach nourishment", "third cent"] },
  { title:"Ordinance 2017-11 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46167/2017-11-TDT-3rd-Penny-Beach-Nourishment-Ordinance-Capital-Project", description:"Tourist Development Tax: third cent for beach renourishment and other capital projects", keywords:["2017-11", "17-11", "ordinance 17-11", "ordinances", "Tourist Development Tax", "beach renourishment", "beach nourishment", "third cent", "third penny"] },
  { title:"Ordinance 2002-12 (Small County Surtax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2002-12.pdf", description:"Small County Surtax", keywords:["2002-12", "02-12", "ordinance 02-12", "ordinances", "Small County Surtax"] },
  { title:"Ordinance 2002-13 (Contractor Registration)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2002-13.pdf", description:"Contractor Registration", keywords:["2002-13", "02-13", "ordinance 02-13", "ordinances", "Contractor Registration"] },
  { title:"Ordinance 2004-05 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2004-05.pdf", description:"Tourist Development Tax", keywords:["2004-05", "04-05", "ordinance 04-05", "ordinances", "Tourist Development Tax"] },
  { title:"Ordinance 2004-22 (Additional Court Costs)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2004-22.pdf", description:"Additional Court Costs", keywords:["2004-22", "04-22", "ordinance 04-22", "ordinances", "Additional Court Costs"] },
  { title:"Ordinance 2004-23 (Court Facilities Trust Fund Fee)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2004-23.pdf", description:"Court Facilities Trust Fund Fee", keywords:["2004-23", "04-23", "ordinance 04-23", "ordinances", "Court Facilities Trust Fund Fee"] },
  { title:"Ordinance 2006-17 (E-911 Utility Permits and more)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/231/Addressing-Ordinance", description:"E-911 Utility Permits, E-911 Plat Fee", keywords:["2006-17", "06-17", "ordinance 06-17", "ordinances", "E-911 Utility Permits", "E-911 Plat Fee"] },
  { title:"Ordinance 2009-16 (Court Facilities Trust Fund Fee)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2009-16.pdf", description:"Court Facilities Trust Fund Fee", keywords:["2009-16", "09-16", "ordinance 09-16", "ordinances", "Court Facilities Trust Fund Fee"] },
  { title:"Ordinance 2019-05 (Beach Vehicle Permits and more)", section:"Ordinances & Resolutions", href:"https://walton.civicweb.net/document/17144/Current%20Ordinance%20Copy%202019-05.pdf?handle=CC61E71B48644A1489F0A50F713DC754", description:"Beach Vehicle Permits, Beach Vending Permits, Beach Dog Permits", keywords:["2019-05", "19-05", "ordinance 19-05", "ordinances", "Beach Vehicle Permits", "Beach Vending Permits", "Beach Dog Permits"] },
  { title:"Ordinance 2019-15 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2019-15.pdf", description:"Tourist Development Tax", keywords:["2019-15", "19-15", "ordinance 19-15", "ordinances", "Tourist Development Tax"] },
  { title:"Ordinance 2021-01 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2021-01.pdf", description:"Tourist Development Tax", keywords:["2021-01", "21-01", "ordinance 21-01", "ordinances", "Tourist Development Tax"] },
  { title:"Ordinance 2022-16 (Animal Shelter Fees and more)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/40879/Walton-County-Animal-Control-Ordinance", description:"Animal Shelter Fees, Animal Control Fines", keywords:["2022-16", "22-16", "ordinance 22-16", "ordinances", "Animal Shelter Fees", "Animal Control Fines"] },
  { title:"Ordinance 2023-03 (Short-Term Rental Certificate Fee)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2023-03.pdf", description:"Short-Term Rental Certificate Fee", keywords:["2023-03", "23-03", "ordinance 23-03", "ordinances", "Short-Term Rental Certificate Fee"] },
  { title:"Ordinance 2023-09 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2023-09.pdf", description:"Tourist Development Tax", keywords:["2023-09", "23-09", "ordinance 23-09", "ordinances", "Tourist Development Tax"] },
  { title:"Ordinance 2023-14 (Tourist Development Tax)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2023-14.pdf", description:"Tourist Development Tax", keywords:["2023-14", "23-14", "ordinance 23-14", "ordinances", "Tourist Development Tax"] },
  { title:"Ordinance 2023-29 (Recreation Plat Fees)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2023-29.pdf", description:"Recreation Plat Fees", keywords:["2023-29", "23-29", "ordinance 23-29", "ordinances", "Recreation Plat Fees"] },
  { title:"Ordinance 2025-19 (Handicap Parking Fines and more)", section:"Ordinances & Resolutions", href:"https://waltonclerkfl.gov/vertical/sites/%7BA6BED226-E1BB-4A16-9632-BB8E6515F4E0%7D/uploads/2025-19.pdf", description:"Handicap Parking Fines, Parking Fines", keywords:["2025-19", "25-19", "ordinance 25-19", "ordinances", "Handicap Parking Fines", "Parking Fines"] },
  { title:"Ordinance 2025-22 (Beach Vehicle Permits and more)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/44641/Ordinance-2025-22-Waterways--Beach-Activities-Ordinance", description:"Beach Vehicle Permits, Beach Dog Permits, Special Events Permits, Beach Bonfire Permits", keywords:["2025-22", "25-22", "ordinance 25-22", "ordinances", "Beach Vehicle Permits", "Beach Dog Permits", "Special Events Permits", "Beach Bonfire Permits"] },
  { title:"Resolution 1987-13 (Local Option Fuel Tax)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46173/1987-13-Gas-Tax-Distribution", description:"Local Option Fuel Tax: 1987 distribution among the County and cities", keywords:["1987-13", "87-13", "resolution 87-13", "resolutions", "Local Option Fuel Tax", "gas tax", "fuel tax distribution", "Freeport", "DeFuniak Springs", "Paxton"] },
  { title:"Freeport Road Maintenance Agreement (1991)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46172/City-of-Freeport-Interlocal-Road-Maint-Agreement", description:"Archived: original Freeport road maintenance agreement, replaced by Amendment No. 2 (2022)", keywords:["Freeport", "road maintenance", "interlocal agreement", "1991", "public works", "archived"] },
  { title:"City of DeFuniak Springs Gas Tax Interlocal Agreement", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46174/City-of-DFS-Interlocal-Agreement-for-Gas-Tax", description:"Archived: Local Option Fuel Tax, 13.45% share for DeFuniak Springs, 2008", keywords:["archived", "DeFuniak Springs", "DFS", "gas tax", "fuel tax", "Local Option Fuel Tax", "interlocal agreement", "13.45%"] },
  { title:"City of Freeport Gas Tax Interlocal Agreement", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46171/City-of-Freeport-Interlocal-Agreement-for-Gas-Tax", description:"Archived: Local Option Fuel Tax, 0.79% share for Freeport, 2008", keywords:["archived", "Freeport", "gas tax", "fuel tax", "Local Option Fuel Tax", "interlocal agreement", "0.79%"] },
  { title:"Ordinance 2007-04 (Local Option Fuel Tax)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/46175/2007-04-Gas-Tax-Ordinance", description:"Archived: re-levied the five-cent, sixth-cent and ninth-cent fuel taxes for 2008 through 2017", keywords:["2007-04", "07-04", "ordinance 07-04", "ordinances", "archived", "Local Option Fuel Tax", "gas tax", "fuel tax", "ninth cent"] },
  { title:"Resolution 2012-17 (Cremation Fees)", section:"Ordinances & Resolutions", href:"https://okaloosaclerk.com/uploads/2024/11/District-One-Medical-Examiner-Audit-Report-1.pdf", description:"Cremation Fees", keywords:["2012-17", "12-17", "resolution 12-17", "resolutions", "Cremation Fees"] },
  { title:"Resolution 2023-26 (White Sands Fee and more)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/41606/-Walton-County-Resolution-2023-26---Planning-Fees", description:"White Sands Fee, Code Enforcement Fees, Development Order Inspection, Lien Searches", keywords:["2023-26", "23-26", "resolution 23-26", "resolutions", "White Sands Fee", "Code Enforcement Fees", "Development Order Inspection", "Lien Searches"] },
  { title:"Resolution 2023-78 (Park Rental Fee)", section:"Ordinances & Resolutions", href:"https://walton.civicweb.net/document/433769/Request%20to%20approve%20and%20authorize%20the%20Chairman%20t.pdf?handle=A99E46216349463284A89CA2441868EA", description:"Park Rental Fee", keywords:["2023-78", "23-78", "resolution 23-78", "resolutions", "Park Rental Fee"] },
  { title:"Resolution 2025-86 (Beach Activities Fines and more)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/44693/Resolution-2025-86-Beach-Vendor-Permit--Violation-Fines", description:"Beach Activities Fines, Beach Vehicle Permits, Beach Dog Permits, Special Events Permits, Beach Bonfire Permits", keywords:["2025-86", "25-86", "resolution 25-86", "resolutions", "Beach Activities Fines", "Beach Vehicle Permits", "Beach Dog Permits", "Special Events Permits", "Beach Bonfire Permits"] },
  { title:"Resolution 2026-04 (Membership Fees and more)", section:"Ordinances & Resolutions", href:"https://walton.civicweb.net/document/511811/Request%20to%20approve%20and%20authorize%20the%20Chairman%20t.pdf?handle=55ED03C87AC547DFA6BDB9B0FF368482", description:"Membership Fees, Green Fees, Cart Fees, Pool Entry Fees", keywords:["2026-04", "26-04", "resolution 26-04", "resolutions", "Membership Fees", "Green Fees", "Cart Fees", "Pool Entry Fees"] },
  { title:"Resolution 2026-09 (Landfill Fees)", section:"Ordinances & Resolutions", href:"https://www.mywaltonfl.gov/DocumentCenter/View/44792/Resolution-2026-09-Landfill-Fees", description:"Landfill Fees", keywords:["2026-09", "26-09", "resolution 26-09", "resolutions", "Landfill Fees"] },
  { title:"Resolution 2026-52 (Daughette Canal MSBU)", section:"Ordinances & Resolutions", href:"https://walton.civicweb.net/document/534069/Request%20to%20approve%20and%20authorize%20the%20Chairman%20t.pdf?handle=AFC996E27AF34064A8A8E84AF03C5B59", description:"Daughette Canal MSBU", keywords:["2026-52", "26-52", "resolution 26-52", "resolutions", "Daughette Canal MSBU"] },
  { title:"Resolution 2026-53 (Fire Rescue MSBU)", section:"Ordinances & Resolutions", href:"https://walton.civicweb.net/document/534076/Request%20to%20approve%20and%20authorize%20the%20Chairman%20t.pdf?handle=86E874C29E3E403DAB3641F277CA96C7", description:"Fire Rescue MSBU", keywords:["2026-53", "26-53", "resolution 26-53", "resolutions", "Fire Rescue MSBU"] }
];

// Revenue sources: each opens its Revenue Source Detail in the Revenue
// Ledger (?source= is the ledger's source slug).
var wcRevenueSourcePages = [
  { title:"Ad Valorem Taxes", section:"Revenue Sources", href:"revenue-ledger.html?source=property-taxes", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger", "property tax", "property taxes", "millage", "ad valorem"] },
  { title:"Tourist Development Tax", section:"Revenue Sources", href:"revenue-ledger.html?source=tourist-development-taxes", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger", "tdt", "bed tax", "tourist tax", "tourism"] },
  { title:"Small County Surtax", section:"Revenue Sources", href:"revenue-ledger.html?source=small-county-surtax", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger", "sales tax", "surtax", "penny"] },
  { title:"Local Government 1/2 Cent Sales Tax", section:"Revenue Sources", href:"revenue-ledger.html?source=local-government-1-2-cent-sales-tax", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger", "half-cent", "half cent", "sales tax"] },
  { title:"Interest", section:"Revenue Sources", href:"revenue-ledger.html?source=interest", description:"Revenue source. Amount determined by: Market interest rates", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Indirect Administrative Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=indirect-administrative-fees", description:"Revenue source. Amount determined by: Cost allocation plan", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Local Option Fuel Tax", section:"Revenue Sources", href:"revenue-ledger.html?source=local-option-fuel-tax", description:"Revenue source. Amount determined by: County (gasoline), state (diesel)", keywords:["revenue", "revenue source", "revenue ledger", "gas tax", "fuel tax", "gasoline"] },
  { title:"State Revenue Sharing for Counties", section:"Revenue Sources", href:"revenue-ledger.html?source=state-revenue-share-proceeds", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger", "revenue sharing", "state revenue share"] },
  { title:"Housing Prisoners Revenue", section:"Revenue Sources", href:"revenue-ledger.html?source=housing-prisoners-revenue", description:"Revenue source. Amount determined by: Set by agreement", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Federal Grant (Section 8)", section:"Revenue Sources", href:"revenue-ledger.html?source=federal-grant-economic-environment", description:"Revenue source. Amount determined by: Federal funding", keywords:["revenue", "revenue source", "revenue ledger", "section 8", "housing"] },
  { title:"Ambulance Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=ambulance-fees", description:"Revenue source. Amount determined by: Provider & insurers", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"TDC Public Safety Reimbursements", section:"Revenue Sources", href:"revenue-ledger.html?source=tdc-public-safety-reimbursements", description:"Revenue source. Amount determined by: Eligible costs & state cap", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Short-Term Rental Certificate Fee", section:"Revenue Sources", href:"revenue-ledger.html?source=short-term-rental-certificate-fee", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Beach Vending Permits", section:"Revenue Sources", href:"revenue-ledger.html?source=beach-vending-permits", description:"Revenue source. Amount determined by: County & agreement", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Constitutional Fuel Tax – 80% Surplus", section:"Revenue Sources", href:"revenue-ledger.html?source=constitutional-fuel-tax-80-surplus", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger", "gas tax", "fuel tax"] },
  { title:"Ad Valorem Taxes (Mosquito Control Fund)", section:"Revenue Sources", href:"revenue-ledger.html?source=mosquito-control-property-taxes", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger", "mosquito", "property tax", "millage"] },
  { title:"MSBU Fees (Fire Rescue)", section:"Revenue Sources", href:"revenue-ledger.html?source=msbu-fees-fire-rescue", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Resource Officer", section:"Revenue Sources", href:"revenue-ledger.html?source=resource-officer", description:"Revenue source. Amount determined by: Set by agreement", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Planning Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=planning-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"County Fuel Tax – Seventh Cent", section:"Revenue Sources", href:"revenue-ledger.html?source=county-fuel-tax-seventh-cent", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger", "gas tax", "fuel tax", "seventh cent"] },
  { title:"Miscellaneous Revenue", section:"Revenue Sources", href:"revenue-ledger.html?source=miscellaneous-revenue", description:"Revenue source. Amount determined by: Varies by source", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Surplus Equipment Sales", section:"Revenue Sources", href:"revenue-ledger.html?source=surplus-equipment-sales", description:"Revenue source. Amount determined by: Sale prices", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"9th Cent Voted Fuel Tax", section:"Revenue Sources", href:"revenue-ledger.html?source=9th-cent-voted-fuel-tax", description:"Revenue source. Amount determined by: County (gasoline), state (diesel)", keywords:["revenue", "revenue source", "revenue ledger", "ninth-cent", "ninth cent", "gas tax", "fuel tax"] },
  { title:"Beach Bonfire Permits", section:"Revenue Sources", href:"revenue-ledger.html?source=beach-bonfire-permits", description:"Revenue source. Amount determined by: County sets its share", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Recreation Plat Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=recreation-plat-fees", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Landfill Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=landfill-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Membership Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=membership-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Constitutional Fuel Tax – 20% Surplus", section:"Revenue Sources", href:"revenue-ledger.html?source=constitutional-fuel-tax-20-surplus", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger", "gas tax", "fuel tax"] },
  { title:"Interest (Sheriff)", section:"Revenue Sources", href:"revenue-ledger.html?source=interest-sheriff", description:"Revenue source. Amount determined by: Market interest rates", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Green Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=green-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"E911 Communications/Wireless", section:"Revenue Sources", href:"revenue-ledger.html?source=e911-communications-wireless", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Telecommunication and Local Communication Tax", section:"Revenue Sources", href:"revenue-ledger.html?source=telecommunication-and-local-communication-tax", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Special Events Permits", section:"Revenue Sources", href:"revenue-ledger.html?source=special-events-permits", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Cart Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=cart-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Grill Food Revenue", section:"Revenue Sources", href:"revenue-ledger.html?source=grill-food-revenue", description:"Revenue source. Amount determined by: County prices", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Lien Searches", section:"Revenue Sources", href:"revenue-ledger.html?source=lien-searches", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Constitutional Officer Interest", section:"Revenue Sources", href:"revenue-ledger.html?source=constitutional-officer-interest", description:"Revenue source. Amount determined by: Market interest rates", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Racing Tax", section:"Revenue Sources", href:"revenue-ledger.html?source=racing-tax", description:"Revenue source. Amount determined by: State law", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Probation Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=probation-fees", description:"Revenue source. Amount determined by: Court sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Investments (Florida Local Government Investment Trust)", section:"Revenue Sources", href:"revenue-ledger.html?source=investments-florida-local-government-investment-trust", description:"Revenue source. Amount determined by: Market interest rates", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Beach Dog Permits", section:"Revenue Sources", href:"revenue-ledger.html?source=beach-dog-permits", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Ordinance Fine (Parking)", section:"Revenue Sources", href:"revenue-ledger.html?source=ordinance-fine-parking", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"$2 Recording Fee", section:"Revenue Sources", href:"revenue-ledger.html?source=2-recording-fee", description:"Revenue source. Amount determined by: State sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Court Facilities Trust Fund Fee", section:"Revenue Sources", href:"revenue-ledger.html?source=court-facilities-trust-fund-fee", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Code Enforcement Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=code-enforcement-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Grill Beverage Revenue", section:"Revenue Sources", href:"revenue-ledger.html?source=grill-beverage-revenue", description:"Revenue source. Amount determined by: County prices", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Program & Sports Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=program-sports-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Beach Vehicle Permits", section:"Revenue Sources", href:"revenue-ledger.html?source=beach-vehicle-permits", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Development Order Inspection", section:"Revenue Sources", href:"revenue-ledger.html?source=development-order-inspection", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Florida Boating Improvement Program Allocation", section:"Revenue Sources", href:"revenue-ledger.html?source=florida-boating-improvement-program-allocation", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"State Payment in Lieu of Tax", section:"Revenue Sources", href:"revenue-ledger.html?source=state-payment-in-lieu-of-tax", description:"Revenue source. Amount determined by: State program rules", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Sidewalk Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=sidewalk-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Sewer and Wastewater Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=sewer-and-wastewater-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"E-911 Utility Permits", section:"Revenue Sources", href:"revenue-ledger.html?source=e-911-utility-permits", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"E911 Communications/Non-Wireless", section:"Revenue Sources", href:"revenue-ledger.html?source=e911-communications-non-wireless", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Alcoholic Beverage Licenses", section:"Revenue Sources", href:"revenue-ledger.html?source=alcoholic-beverage-licenses", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"State Grant (Mosquito Control State Aid)", section:"Revenue Sources", href:"revenue-ledger.html?source=state-grant-health", description:"Revenue source. Amount determined by: State grant award", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Morrison Springs Entry Fee", section:"Revenue Sources", href:"revenue-ledger.html?source=morrison-springs-entry-fee", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Pro Shop Sales", section:"Revenue Sources", href:"revenue-ledger.html?source=pro-shop-sales", description:"Revenue source. Amount determined by: County prices", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Civil Process Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=civil-process-fees", description:"Revenue source. Amount determined by: State sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Prisoner Work Detail", section:"Revenue Sources", href:"revenue-ledger.html?source=prisoner-work-detail", description:"Revenue source. Amount determined by: Set by agreement", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Park Rental Fee", section:"Revenue Sources", href:"revenue-ledger.html?source=park-rental-fee", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"MSBU Fees (Daughette Canal)", section:"Revenue Sources", href:"revenue-ledger.html?source=msbu-fees-daughette-canal", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Insurance Agents LLC", section:"Revenue Sources", href:"revenue-ledger.html?source=insurance-agents-llc", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Mobile Home Licenses", section:"Revenue Sources", href:"revenue-ledger.html?source=mobile-home-licenses", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Scrap Sales", section:"Revenue Sources", href:"revenue-ledger.html?source=scrap-sales", description:"Revenue source. Amount determined by: Sale prices", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Office Rental", section:"Revenue Sources", href:"revenue-ledger.html?source=office-rental", description:"Revenue source. Amount determined by: Set by agreement", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"State Shared Cigarette Tax", section:"Revenue Sources", href:"revenue-ledger.html?source=state-shared-cigarette-tax", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Ordinance Fine (Beach Activities)", section:"Revenue Sources", href:"revenue-ledger.html?source=ordinance-fine-beach-activities", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"E-911 Plat Fee", section:"Revenue Sources", href:"revenue-ledger.html?source=e-911-plat-fee", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Additional Court Cost (Law Library)", section:"Revenue Sources", href:"revenue-ledger.html?source=additional-court-cost-law-library", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Additional Court Cost (Juvenile Justice)", section:"Revenue Sources", href:"revenue-ledger.html?source=additional-court-cost-juvenile-justice", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Additional Court Cost (Legal Aid)", section:"Revenue Sources", href:"revenue-ledger.html?source=additional-court-cost-legal-aid", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Additional Court Cost (Innovative Programs)", section:"Revenue Sources", href:"revenue-ledger.html?source=additional-court-cost-innovative-programs", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Golf Course Non-Taxable", section:"Revenue Sources", href:"revenue-ledger.html?source=golf-course-non-taxable", description:"Revenue source. Amount determined by: County prices", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Animal Shelter Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=animal-shelter-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Library Fines & Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=library-fines-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Cremation Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=cremation-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Refund of Prior Year Expenditures", section:"Revenue Sources", href:"revenue-ledger.html?source=refund-of-prior-year-expenditures", description:"Revenue source. Amount determined by: Refunds due", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Supplemental Fire Support", section:"Revenue Sources", href:"revenue-ledger.html?source=supplemental-fire-support", description:"Revenue source. Amount determined by: State reimbursement", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Restaurant Non-Taxable", section:"Revenue Sources", href:"revenue-ledger.html?source=restaurant-non-taxable", description:"Revenue source. Amount determined by: County prices", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Ordinance Fine (Handicap Parking)", section:"Revenue Sources", href:"revenue-ledger.html?source=ordinance-fine-handicap-parking", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Coastal Armoring Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=coastal-armoring-fees", description:"Revenue source. Amount determined by: Set by agreement", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Investments (SBA Florida Prime)", section:"Revenue Sources", href:"revenue-ledger.html?source=investments-sba-florida-prime", description:"Revenue source. Amount determined by: Market interest rates", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Motor Fuel Use Tax", section:"Revenue Sources", href:"revenue-ledger.html?source=motor-fuel-use-tax", description:"Revenue source. Amount determined by: State distribution", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Library Rentals", section:"Revenue Sources", href:"revenue-ledger.html?source=library-rentals", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Copies and Public Records Request", section:"Revenue Sources", href:"revenue-ledger.html?source=copies-and-public-records-request", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Ordinance Fine (Animal Control)", section:"Revenue Sources", href:"revenue-ledger.html?source=ordinance-fine-animal-control", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Contractor Registration", section:"Revenue Sources", href:"revenue-ledger.html?source=contractor-registration", description:"Revenue source. Amount determined by: County, within state limit", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Sewer Impact Fees", section:"Revenue Sources", href:"revenue-ledger.html?source=sewer-impact-fees", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"White Sands Fee", section:"Revenue Sources", href:"revenue-ledger.html?source=white-sands-fee", description:"Revenue source. Amount determined by: County sets", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Sales & Promotions", section:"Revenue Sources", href:"revenue-ledger.html?source=sales-promotions", description:"Revenue source. Amount determined by: Program terms", keywords:["revenue", "revenue source", "revenue ledger"] },
  { title:"Sales & Promotions Out of State", section:"Revenue Sources", href:"revenue-ledger.html?source=sales-promotions-out-of-state", description:"Revenue source. Amount determined by: Program terms", keywords:["revenue", "revenue source", "revenue ledger"] }
];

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
  { title:"State-Required Health & Human Services", section:"Autonomous Entities", href:"https://stories.opengov.com/countyofwaltonfl/cf6eaa7a-a98d-479a-9869-b20398ee38e5/published/re0lJHwus?currentPageId=6989dbbdd8b75e8172b9646a" },
  { title:"Other Agency Funding (EDA, Volunteer Fire, DeFuniak Springs Life Enrichment Center)", section:"Autonomous Entities", href:"other-agency-funding.html" },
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
  { title:"Transportation, Infrastructure and Facilities Capital Ledger", section:"Capital Budget", href:"cip-capital-projects.html" },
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
      "revenues", "revenue", "revenue summary", "property taxes", "ad valorem taxes", "ad valoram taxes", "property tax", "ad valorem", "what does my property tax fund", "what does my property tax pay for", "tax allocation", "property tax allocation ledger", "tax breakdown", "where do my taxes go", "property tax calculator", "taxes", "tourist development taxes", "tdt", "tourist tax", "bed tax", "sales tax", "charges for services", "intergovernmental revenues", "fines", "forfeitures", "miscellaneous revenue", "permits", "fees", "special assessments", "millage", "taxable value"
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

    "Other Agency Funding (EDA, Volunteer Fire, DeFuniak Springs Life Enrichment Center)": [
      "other agency funding", "agency funding", "outside agencies", "other agencies", "intergovernmental", "eda", "liberty fire district", "argyle fire", "defuniak springs interlocal", "volunteer fire", "volunteer fire department", "liberty volunteer fire", "argyle volunteer fire", "economic development alliance", "life enrichment center"
    ],
    "DeFuniak Springs CRA": [
      "defuniak springs cra", "community redevelopment agency", "cra", "redevelopment", "tax increment", "downtown defuniak springs"
    ],
    "State-Required Health & Human Services": [
      "statutory funding", "statutory agency funding", "mandated funding", "state required",
      "medicaid", "medicaid services", "health care responsibility act", "hcra", "health care response",
      "gulf coast kids house", "child advocacy",
      "lakeview center", "lakeview center baker act", "lakeview center backer act", "baker act",
      "lakeview center mental health",
      "lakeview center women and children", "lakeview center women & children",
      "indigent cremation", "cremation program", "opioid settlement", "opioid settlement grant program"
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
      "omb", "budget office", "management and budget", "budget", "financial planning", "budget development", "budget monitoring", "performance",
      "opioid", "opioid program", "opioid awards", "core network", "coordinated opioid recovery", "overdose prevention", "nwf health network"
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

    "Transportation, Infrastructure and Facilities Capital Ledger": [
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
    "State-Required Health & Human Services": "statutory-and-other-agency-funding.html",
    "Other Agency Funding (EDA, Volunteer Fire, DeFuniak Springs Life Enrichment Center)": "other-agency-funding.html",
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
    "Transportation, Infrastructure and Facilities Capital Ledger": "cip-capital-projects.html",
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
  // Label each ordinance, resolution and agreement as current or archived
  // (replaced or no longer in effect, as listed in the Archived section of
  // Supporting Budget Documentation).
  var wcArchivedLegalDocumentIds = ["46169", "46171", "46172", "46173", "46174", "46175", "46176", "46177", "46178", "46183", "46184", "46186", "46188", "46189", "46190", "46191", "46194", "/1998-23.pdf"];
  wcLegalDocumentPages.forEach(function(page){
    var archived = wcArchivedLegalDocumentIds.some(function(id){
      return page.href.indexOf(id.charAt(0) === "/" ? id : "/View/" + id + "/") !== -1;
    });
    page.legalStatus = archived ? "archived" : "current";
    page.section = (archived ? "Archived" : "Current") + " Ordinances & Resolutions";
  });
  existingPages = existingPages.concat(wcLegalDocumentPages, wcRevenueSourcePages);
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
