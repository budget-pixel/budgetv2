(function(){
  "use strict";

  var SERVICES = {
    "building construction and maintenance":[
      ["Build and renew county facilities","Plans and delivers construction, renovation, and major repair projects for county buildings."],
      ["Maintain public buildings","Keeps county facilities safe, functional, and available for the people who use them."],
      ["Manage facility systems","Coordinates building systems, preventive maintenance, and service requests across county operations."]
    ],
    "building department":[
      ["Review building plans","Checks proposed construction for compliance with applicable building and safety requirements."],
      ["Issue permits","Processes permits that authorize eligible construction, alteration, and related work."],
      ["Inspect construction","Verifies permitted work at required stages before completion or occupancy."]
    ],
    "code compliance":[
      ["Respond to code concerns","Receives and investigates reported conditions that may violate county codes."],
      ["Resolve property violations","Works with property owners to correct documented violations and restore compliance."],
      ["Support neighborhood standards","Conducts field activity and case follow-up that protect community health, safety, and appearance."]
    ],
    "county administration":[
      ["Carry out Board direction","Coordinates implementation of policies and decisions adopted by the Board of County Commissioners."],
      ["Coordinate county operations","Aligns departments, priorities, and executive decisions across Board-controlled government."],
      ["Support public accountability","Provides executive oversight, issue resolution, and communication about county operations."]
    ],
    "eagle springs golf and recreation center":[
      ["Operate the golf course","Provides and maintains the public golf experience at Eagle Springs."],
      ["Maintain recreation grounds","Cares for the course, grounds, equipment, and supporting recreation assets."],
      ["Host community recreation","Provides access, programming, and gathering opportunities at the recreation center."]
    ],
    "eagle springs grill":[
      ["Provide food service","Prepares and serves food and beverages for Eagle Springs patrons and guests."],
      ["Support events and outings","Provides hospitality support for golf, recreation, and community events."],
      ["Operate the grill","Manages daily customer service, supplies, food safety, and point-of-sale activity."]
    ],
    "emergency management":[
      ["Prepare for emergencies","Develops plans, training, and coordination arrangements before disasters occur."],
      ["Coordinate emergency response","Connects agencies, information, and resources during an emergency activation."],
      ["Support community recovery","Coordinates recovery information, assistance, and continuity after an emergency."]
    ],
    "engineering department":[
      ["Design public infrastructure","Develops and reviews plans for roads, drainage, and other county infrastructure."],
      ["Manage infrastructure projects","Coordinates engineering work from scope and permitting through construction."],
      ["Review development impacts","Evaluates technical plans and infrastructure requirements associated with development."]
    ],
    "environmental resources":[
      ["Protect natural resources","Supports stewardship of waterways, habitat, and environmentally sensitive county resources."],
      ["Manage environmental projects","Plans and coordinates restoration, monitoring, and resource-management initiatives."],
      ["Provide environmental review","Supplies technical review and guidance for county projects and environmental responsibilities."]
    ],
    "extension office":[
      ["Share research-based education","Connects residents with practical information from the University of Florida extension system."],
      ["Support agriculture and landscapes","Provides education and assistance for farms, gardens, natural resources, and pest management."],
      ["Develop youth and families","Offers 4-H and community learning opportunities that build skills and leadership."]
    ],
    "geographic info systems":[
      ["Maintain county map data","Creates and maintains geographic information used across county operations."],
      ["Provide public mapping","Makes location-based county information available through maps and online tools."],
      ["Support location decisions","Provides spatial analysis for planning, infrastructure, emergency response, and service delivery."]
    ],
    "housing and urban development":[
      ["Support housing stability","Administers eligible housing assistance and improvement activities for residents."],
      ["Manage community-development funding","Coordinates grants and programs intended to improve housing and community conditions."],
      ["Connect residents with resources","Provides program information, eligibility guidance, and application support."]
    ],
    "human resources":[
      ["Recruit and support employees","Coordinates hiring, onboarding, employee records, and workplace support."],
      ["Administer pay and benefits","Manages compensation, benefits, classification, and related personnel processes."],
      ["Guide workforce policy","Supports performance, training, employee relations, and compliance with employment requirements."]
    ],
    "libraries":[
      ["Provide books and information","Connects residents with collections, research help, technology, and digital resources."],
      ["Support learning at every age","Offers literacy, educational, and cultural programs for children, adults, and families."],
      ["Provide welcoming public spaces","Maintains accessible places for reading, study, connection, and community activity."]
    ],
    "mosquito control":[
      ["Monitor mosquito activity","Uses surveillance and field information to identify mosquito populations and conditions."],
      ["Reduce mosquito populations","Applies appropriate treatment and source-control practices in the service area."],
      ["Respond to resident concerns","Investigates service requests and provides information about mosquito prevention."]
    ],
    "mossy head wastewater treatment facility":[
      ["Treat wastewater","Operates treatment processes that protect public health and the environment."],
      ["Maintain the treatment system","Inspects, repairs, and maintains facility equipment and supporting infrastructure."],
      ["Monitor regulatory compliance","Tests, documents, and reports treatment performance under applicable requirements."]
    ],
    "office of management and budget":[
      ["Build the annual budget","Coordinates department requests, revenue estimates, balancing, and the final county budget."],
      ["Monitor public spending","Tracks budget performance and supports amendments throughout the fiscal year."],
      ["Explain financial decisions","Produces schedules, forecasts, analysis, and public budget information for decision-making."]
    ],
    "office of the county attorney":[
      ["Advise county government","Provides legal counsel to the Board and Board-controlled departments."],
      ["Prepare and review legal documents","Reviews ordinances, resolutions, agreements, contracts, and other county instruments."],
      ["Represent the county","Manages litigation, claims, hearings, and other legal proceedings involving the county."]
    ],
    "planning":[
      ["Guide long-range growth","Maintains planning policies that shape future land use and community development."],
      ["Review development proposals","Evaluates applications for consistency with county plans and land-development requirements."],
      ["Support public land-use decisions","Provides analysis, public-process support, and recommendations for planning decisions."]
    ],
    "probation":[
      ["Supervise court-ordered probation","Monitors people assigned to county probation under court requirements."],
      ["Track compliance","Documents reporting, conditions, payments, and other obligations established by the court."],
      ["Report to the court","Provides compliance information and case updates needed for judicial decisions."]
    ],
    "public works":[
      ["Maintain roads and rights-of-way","Repairs and maintains county roads, shoulders, signs, and related transportation assets."],
      ["Manage drainage and storm impacts","Maintains drainage systems and responds to conditions affecting travel and property."],
      ["Deliver transportation improvements","Coordinates paving, resurfacing, bridge, and other road improvement work."]
    ],
    "purchasing":[
      ["Run fair solicitations","Coordinates competitive purchasing processes for county goods, services, and construction."],
      ["Support county purchasing","Helps departments obtain needed resources under adopted rules and contracts."],
      ["Maintain procurement records","Documents awards, contracts, vendor information, and purchasing compliance."]
    ],
    "recreation":[
      ["Support youth development","Offers youth-focused leagues and activities that build healthy habits and skills."],
      ["Provide recreation programs","Coordinates activities, leagues, and opportunities for residents of different ages."],
      ["Support community use","Schedules facilities and helps residents access safe places to play and gather."]
    ],
    "soil conservation":[
      ["Support conservation planning","Provides local assistance for soil, water, and natural-resource conservation practices."],
      ["Connect landowners with technical help","Links agricultural and rural property needs with conservation information and partners."],
      ["Promote resource stewardship","Supports education and cooperative projects that protect working lands and water resources."]
    ],
    "solid waste":[
      ["Provide waste collection and disposal support","Coordinates county solid-waste services and disposal operations."],
      ["Operate waste facilities","Maintains transfer, convenience, recycling, and related solid-waste sites and equipment."],
      ["Reduce improper disposal","Supports recycling, public information, and responsible handling of eligible materials."]
    ],
    "tourism administration":[
      ["Promote Walton County destinations","Coordinates marketing and communications funded for eligible tourism purposes."],
      ["Support visitors and tourism partners","Provides visitor information, sales support, and destination services."],
      ["Administer tourism resources","Manages eligible Tourist Development Tax activities, contracts, planning, and accountability."]
    ],
    "tourism beach operations":[
      ["Maintain public beach access","Supports cleanliness, amenities, and daily operations at county beach locations."],
      ["Protect and restore beaches","Coordinates eligible renourishment, shoreline, and beach-preservation work."],
      ["Move visitors to the beach","Operates eligible transportation and tram activities that support beach access."]
    ],
    "tourism lifeguard services":[
      ["Provide lifeguard coverage","Supports trained lifeguard presence at designated beach locations."],
      ["Respond to beach emergencies","Coordinates rescue and public-safety response when beachgoers need help."],
      ["Promote safer beach use","Provides warning, education, and operational support for changing beach conditions."]
    ],
    "tourism beach safety":[
      ["Patrol the beaches","Funds the Sheriff's Office Beach Patrol and Beach Ambassador Program for emergency response and visitor assistance."],
      ["Enforce beach rules","Supports Beach Code Compliance Officers who respond to community concerns on the beach."],
      ["Educate beach visitors","Supports Beach Stewards who help visitors at regional beach accesses during peak season."]
    ],
    "veteran services":[
      ["Help veterans navigate benefits","Provides information and assistance with eligible federal, state, and local benefits."],
      ["Prepare and track claims","Assists veterans and families with applications, evidence, and claim follow-up."],
      ["Connect families with support","Refers veterans, dependents, and survivors to appropriate services and resources."]
    ]
  };

  // Maps each department's performance-measure Objectives (from the
  // published performance sheet, via getDepartmentPerformanceMeasures) to
  // the SERVICES[] entry they best support -- indexes line up with the
  // order objectives are returned in (the sheet's own row order), not with
  // the Objective text itself, since a handful of departments repeat the
  // same Objective across multiple Measures. Assignment is judgment-based
  // (the sheet has no explicit link between an Objective and a service);
  // departments not listed here (e.g. no rows in the performance sheet)
  // simply render services with no attached objective.
  var OBJECTIVE_SERVICE_MAP = {
    "building construction and maintenance":[1,2],
    "building department":[2,1],
    "code compliance":[1,0],
    "county administration":[0,2,2],
    "libraries":[1,0],
    "eagle springs golf and recreation center":[0,2],
    "eagle springs grill":[0,1],
    "emergency management":[0,1],
    "engineering department":[0,1,1],
    "environmental resources":[2,1],
    "extension office":[0,1,0],
    "geographic info systems":[1,1,0],
    "housing and urban development":[0,0],
    "human resources":[0,1],
    "mosquito control":[1,0],
    "mossy head wastewater treatment facility":[1],
    "office of management and budget":[0,1,2,1],
    "office of the county attorney":[1,1,1],
    "planning":[1,1],
    "probation":[2],
    "public works":[2,0],
    "purchasing":[1,0,2],
    "recreation":[1],
    "soil conservation":[1,0],
    "solid waste":[1,1,2,2],
    "tourism administration":[0,0],
    "tourism beach operations":[0,1,2],
    "veteran services":[1,2,0]
  };

  var CHALLENGE_GROUPS = [
    {
      departments:["building construction and maintenance","engineering department","public works","solid waste","mossy head wastewater treatment facility","recreation","eagle springs golf and recreation center"],
      text:"Keeping pace with growth while maintaining aging assets, managing construction costs, and scheduling work with limited staff and equipment."
    },
    {
      departments:["building department","code compliance","planning","environmental resources","mosquito control"],
      text:"Responding to growing workloads while providing timely service, maintaining consistent enforcement, and adapting to changing regulatory and environmental conditions."
    },
    {
      departments:["emergency management","tourism lifeguard services","tourism beach safety"],
      text:"Maintaining year-round readiness for unpredictable events, seasonal demand, severe weather, and competition for trained personnel and specialized equipment."
    },
    {
      departments:["extension office","housing and urban development","libraries","soil conservation","veteran services","probation"],
      text:"Meeting changing community needs while managing caseloads, maintaining public access, and delivering reliable service with limited staffing and program capacity."
    },
    {
      departments:["county administration","human resources","office of management and budget","office of the county attorney","purchasing","geographic info systems"],
      text:"Supporting a growing organization while recruiting and retaining skilled staff, modernizing systems, meeting compliance requirements, and responding to competing priorities."
    },
    {
      departments:["tourism administration","tourism beach operations"],
      text:"Balancing seasonal visitor demand and community impacts while protecting natural assets and using legally restricted tourism revenues for eligible purposes."
    },
    {
      departments:["eagle springs grill"],
      text:"Maintaining dependable customer service while managing food, supply, labor, and operating costs that can change quickly."
    }
  ];

  // Each department's own challenge, checked before the shared groups above.
  var DEPARTMENT_CHALLENGES={
    "building construction and maintenance":"Keeping aging County buildings, parks, and facilities safe and working while new construction projects and thousands of daily work orders compete for the same crews.",
    "building department":"Keeping inspections and plan reviews on schedule while construction stays busy, with FY 2027 operations funded from Building Fund reserves rather than current permit fees.",
    "code compliance":"Enforcing codes on both county streets and the beach, where peak-season crowds drive demand, while resolving most violations through voluntary compliance.",
    "county administration":"Carrying out Board direction across County departments while coordinating with Constitutional Officers, municipalities, and residents on competing priorities.",
    "eagle springs golf and recreation center":"Keeping the course and facilities in good condition as play increases, while customer revenue continues to cover most of the operating cost.",
    "eagle springs grill":"Maintaining dependable customer service while managing food, supply, labor, and operating costs that can change quickly.",
    "emergency management":"Staying ready year-round for hurricanes and other emergencies with a small staff, while keeping residents and visitors informed and prepared.",
    "tourism lifeguard services":"Providing enough trained lifeguards for peak-season crowds across the County's beaches through the purchased-service agreement with South Walton Fire District.",
    "engineering department":"Designing and managing 30 funded transportation and infrastructure projects with two fewer positions, while construction costs and schedules stay tight.",
    "environmental resources":"Meeting state and federal environmental requirements and protecting water quality, dunes, and habitat as development grows near sensitive areas.",
    "extension office":"Meeting growing demand for agriculture, horticulture, youth, and family programs with a small staff shared with the University of Florida.",
    "geographic info systems":"Keeping countywide maps, addresses, and parcel data current as new development adds roads and addresses and customer requests continue to rise.",
    "housing and urban development":"Putting as many federal housing vouchers to use as possible when available rental housing is scarce and local rents are high.",
    "human resources":"Recruiting and keeping qualified employees in a high-cost labor market, with Board turnover near 11% and about 260 new employees to onboard.",
    "libraries":"Keeping four branches and a bookmobile open and current as visits and program demand have grown sharply since 2022.",
    "mosquito control":"Covering a much larger treatment area with one fewer position, while rain and heat can cause sudden spikes in mosquito activity.",
    "mossy head wastewater treatment facility":"Running the treatment system for the Northwest Commerce Industrial Park with one County employee and a contracted operator while keeping it ready for future users.",
    "office of management and budget":"Balancing the budget under a lower millage rate and new state budget requirements, while tracking grant spending and reporting.",
    "office of the county attorney":"Handling a steady volume of contract reviews, legal matters, and public-records requests with one fewer paralegal.",
    "planning":"Reviewing a rising number of permits and enforcing short-term rental rules as growth changes how neighborhoods and corridors are used.",
    "probation":"Supervising changing caseloads and attending court hearings with four officers, while keeping probationers in compliance with court orders.",
    "public works":"Maintaining 1,049 miles of paved and dirt roads and completing more capital projects as traffic and development increase.",
    "purchasing":"Keeping purchases and formal bids moving quickly while meeting state, federal, and grant procurement rules.",
    "recreation":"Keeping fields, parks, and programs available as participation grows, with a small staff scheduling shared facilities.",
    "soil conservation":"Helping farmers and landowners apply for federal cost-share programs with two staff, while program rules and funding change from year to year.",
    "solid waste":"Handling more waste each year as the population grows, while extending landfill life and managing the $17M collection franchise.",
    "veteran services":"Keeping up with a rising number of benefit claims so each veteran's application is filed accurately and on time.",
    "tourism administration":"Balancing visitor demand with community impacts while making sure Tourist Development Tax dollars are spent only on uses state law allows.",
    "tourism beach operations":"Keeping beach accesses clean, safe, and repaired in peak season, when daily crowds and storm damage put the most strain on facilities.",
    "beach operations":"Keeping beach accesses clean, safe, and repaired in peak season, when daily crowds and storm damage put the most strain on facilities.",
    "beach renourishment":"Protecting the County's beaches from erosion and storms, while large renourishment projects depend on permits, sand sources, and timing.",
    "beach tram":"Hiring and keeping enough drivers to meet growing peak-season ridership while easing traffic and parking near the beach."
  };

  function challengeFor(key){
    if(DEPARTMENT_CHALLENGES[key]) return DEPARTMENT_CHALLENGES[key];
    for(var i=0;i<CHALLENGE_GROUPS.length;i++){
      if(CHALLENGE_GROUPS[i].departments.indexOf(key)!==-1) return CHALLENGE_GROUPS[i].text;
    }
    return "Maintaining reliable service while responding to growth, changing workloads, staffing capacity, rising costs, and evolving operational requirements.";
  }

  function normalize(value){
    var key=String(value||"").toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g," ").trim();
    // Renamed page titles keep the keys the tables below were written against.
    return {"state required health and human services":"statutory agency funding","other agency funding eda volunteer fire defuniak springs life enrichment center":"other agency funding"}[key]||key;
  }

  // SERVICES/CHALLENGE_GROUPS above are keyed by the
  // department name this data was originally written against -- a couple
  // of our own pages' actual <h1 class="page-title"> text (see render's
  // `key` below) differs slightly (a page named for the office rather
  // than the underlying department, or vice versa), which would otherwise
  // make render() bail out silently at "if(!services) return;" with the
  // page left unenhanced. Canonicalize those specific known variants here
  // rather than duplicating every data table under a second key.
  var DEPARTMENT_KEY_ALIASES={
    "county administration offices":"county administration",
    "environmental services":"environmental resources"
  };
  function canonicalDepartmentKey(key){
    return DEPARTMENT_KEY_ALIASES[key]||key;
  }

  // Department heads shown at the bottom of each Position Summary card.
  // Source: Walton County staff directory (mywaltonfl.gov/Directory.aspx),
  // checked 2026-11-06. Keyed by the page's normalized department key, or
  // by office name on combined pages (Tourism, Beach Operations). Leave a
  // department out when no head is listed; update here when staff change.
  var DEPARTMENT_DIRECTORS={
    "building construction and maintenance":{name:"Brad Alford",title:"Director of Facilities Maintenance"},
    "building department":{name:"Billy Bearden",title:"Building Official"},
    "code compliance":{name:"Tony Cornman",title:"Director of Code Compliance"},
    "county administration":{name:"Brian Kellenberger",title:"County Administrator"},
    "emergency management":{name:"Jeff Goldberg",title:"Emergency Management Director"},
    "engineering department":{name:"Chance Powell",title:"County Engineer"},
    "environmental resources":{name:"Melinda Gates",title:"Environmental Manager"},
    "solid waste":{name:"Billy McKee",title:"Director of Environmental Services"},
    "mosquito control":{name:"Gary Morse",title:"Mosquito Control Manager"},
    "libraries":{name:"Caitie Cerise",title:"Library Director"},
    "extension office":{name:"Amanda Masholie",title:"Interim County Extension Director"},
    "geographic info systems":{name:"Harold Bigham",title:"GIS Director"},
    "housing and urban development":{name:"Tom Baker",title:"Housing Director"},
    "human resources":{name:"Tarey Franxman",title:"Director of Human Resources"},
    "office of management and budget":{name:"Melissa Thomason",title:"Chief Financial Officer"},
    "probation":{name:"Nicole Echele",title:"Probation Manager"},
    "purchasing":{name:"Jason Cutshaw",title:"Purchasing Director"},
    "planning":{name:"Stephen Schoen",title:"Planning Director"},
    "public works":{name:"Buddy Wright",title:"Public Works Director"},
    "recreation":{name:"Shane Supple",title:"Recreation Director"},
    "eagle springs golf and recreation center":{name:"Shane Supple",title:"Recreation Director"},
    "eagle springs grill":{name:"Shane Supple",title:"Recreation Director"},
    "veteran services":{name:"Wade Wilmoth",title:"Veteran Service Officer"},
    "tourism administration":{name:"Matt Algarin",title:"Tourism Director"},
    "marketing":{name:"Kelli Carter",title:"Director of Marketing"},
    "communications":{name:"Nicole Barefield Everett",title:"Director of Communications"},
    "sales and visitor center":{name:"Karen Morris",title:"Director of Sales"},
    "beach operations":{name:"Josh Ervin",title:"Director of Beach Operations"}
  };
  function departmentDirectorHtml(key){
    var director=DEPARTMENT_DIRECTORS[key];
    if(!director) return '';
    return '<p class="wc-dept-director"><span>'+escapeHtml(director.title)+'</span><strong>'+escapeHtml(director.name)+'</strong></p>';
  }
  function escapeHtml(value){
    return String(value===undefined||value===null?'':value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function money(value){return (Number(value)||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});}
  function compactMoney(value){
    var amount=Number(value)||0;
    var abs=Math.abs(amount);
    var sign=amount<0?'-':'';
    if(abs>=1000000) return sign+'$'+(abs/1000000).toLocaleString('en-US',{maximumFractionDigits:1})+'M';
    if(abs>=1000) return sign+'$'+Math.round(abs/1000).toLocaleString('en-US')+'K';
    return money(amount);
  }
  function sum(rows,field){return (rows||[]).reduce(function(total,row){return total+(Number(row[field])||0);},0);}

  // budget-data.js groups the page's finance tables into a two-column grid;
  // they are only read here, so take them out of it.
  function unwrapDepartmentFinancialGrid(){
    var grid=document.querySelector('.wc-department-financial-grid');
    if(!grid||!grid.parentNode) return;
    while(grid.firstChild) grid.parentNode.insertBefore(grid.firstChild,grid);
    grid.parentNode.removeChild(grid);
  }
  // The Budget Graph: Personnel/Operating/Capital
  // spending by fiscal year, for whatever years this department actually
  // has data in (see renderSnapshotChart's leading-zero trim below). Same
  // FY2020-FY2027 column set used everywhere else on the site
  // (BUDGET_LINE_PRIOR_YEAR_COLUMNS in budget-data.js), duplicated here
  // since department-services.js runs in its own scope and only needs the
  // field/label pairs, not the rest of that module's machinery.
  var SNAPSHOT_FIRST_YEAR={'beach tram':2025};
  var SNAPSHOT_CHART_YEARS=[
    {field:'FY2020_Actual',label:'2020'},
    {field:'FY2021_Actual',label:'2021'},
    {field:'FY2022_Actual',label:'2022'},
    {field:'FY2023_Actual',label:'2023'},
    {field:'FY2024_Actual',label:'2024'},
    {field:'FY2025_Actual',label:'2025'},
    {field:'FY2026_Original_Budget',label:'2026'},
    {field:'FY2027_Proposed',label:'2027'}
  ];
  var SNAPSHOT_CHART_CATEGORIES=[
    {label:'Personnel Services',type:'Personnel Services',color:'#0b7741'},
    {label:'Operating Expenditures',type:'Operating Expenditures',color:'#c2ac5f'},
    {label:'Capital Outlay',type:'Capital Outlay',color:'#24344d'},
    // Grants and Aid, Other Uses, and Debt Service are real top-level
    // Object_Types too (Statutory & Other Agency Funding is almost
    // entirely Grants and Aid) -- without them here the chart silently
    // undercounted any department carrying those rows. Empty series are
    // dropped automatically below, so this adds nothing for departments
    // that don't have them.
    {label:'Grants and Aid',type:'Grants and Aid',color:'#9a4b3f'},
    {label:'Other Uses',type:'Other Uses',color:'#6b6f76'},
    {label:'Debt Service',type:'Debt Service',color:'#5a3d8a'}
  ];
  var CHART_JS_SRC='https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js';
  var chartJsLoadPromise=null;
  function ensureChartJs(){
    if(typeof window.Chart!=='undefined') return Promise.resolve();
    if(chartJsLoadPromise) return chartJsLoadPromise;
    chartJsLoadPromise=new Promise(function(resolve,reject){
      var existing=document.getElementById('wc-snapshot-chartjs');
      if(existing){
        existing.addEventListener('load',function(){resolve();});
        existing.addEventListener('error',function(){reject(new Error('Failed to load Chart.js'));});
        return;
      }
      var script=document.createElement('script');
      script.id='wc-snapshot-chartjs';
      script.src=CHART_JS_SRC;
      script.onload=function(){resolve();};
      script.onerror=function(){reject(new Error('Failed to load Chart.js'));};
      document.head.appendChild(script);
    });
    return chartJsLoadPromise;
  }
  // The ledgers a department page shows, handed to department-beta.js, which
  // places them on the page's tabs. Each entry is a function returning
  // {html, bodyClassName, mounted}, called when the tabs are built.
  //   page:    the department's own ledgers
  //   offices: one set per office, on combined Tourism pages
  var ledgers=window.WCDepartmentLedgers={page:null,offices:[]};
  // The ledgers are read from the page's own finance tables, which are never
  // shown themselves.
  function hideSourceTables(anchor){
    var sources=document.createElement('div');
    sources.className='wc-dept-source-tables';
    sources.hidden=true;
    ['department-staffing-table','department-revenue-table','department-expense-table'].forEach(function(id){
      var mount=document.getElementById(id);
      if(mount) sources.appendChild(mount);
    });
    anchor.insertAdjacentElement('afterend',sources);
    return sources;
  }
  function publishLedgers(page){
    ledgers.page=page;
    document.dispatchEvent(new CustomEvent('wc-department-ledgers-ready'));
  }
  function graphLedger(expenses,departmentLabel){
    return function(){
      var showCombinedTotal=/tax collector/i.test(String(departmentLabel||''));
      return {
        bodyClassName:'wc-snapshot-chart-body',
        html:'<div class="wc-snapshot-chart-layout"><div class="wc-snapshot-chart-wrap"><canvas></canvas></div>'+
          '<div class="wc-snapshot-chart-legend" aria-label="Chart series"></div></div>'+
          '<p class="wc-snapshot-chart-note">Earlier years are actuals, FY 2026 is the adopted budget, and FY 2027 is the final budget.</p>',
        mounted:function(section){
          var canvas=section.querySelector('canvas');
          var legend=section.querySelector('.wc-snapshot-chart-legend');
          ensureChartJs().then(function(){
            renderSnapshotChart(canvas,legend,expenses,showCombinedTotal);
          }).catch(function(){
            section.lastElementChild.insertAdjacentHTML('beforeend','<p class="wc-data-error">Unable to load the chart.</p>');
          });
        }
      };
    };
  }
  function whoPaysLedger(revenues,key){
    return function(){return {html:fundingPayerSummary(revenues,key)||'<div class="wc-data-empty">No dedicated funding sources are listed for this department.</div>'};};
  }
  function revenueLedger(mount){
    return function(){
      var detail=mount&&mount.querySelector('.wc-budget-lines-detail');
      return {html:detail?detail.innerHTML:'<div class="wc-data-empty">No revenue budget detail is available for this department.</div>'};
    };
  }
  // A department page whose expense rows span more than one distinct
  // Dept_Name is really several offices/divisions rolled into one page
  // (e.g. Tourism Administration's Administration/Marketing/Sales/
  // Communications/North Walton divisions, or Code Compliance's Street/
  // Beach split) -- the flat line-item ledger below this doesn't make that
  // visible. Returns '' for a single-office department so this table only
  // shows up where it's actually informative.
  function officeSubtotalsHtml(expenses){
    var byOffice=new Map();
    (expenses||[]).forEach(function(row){
      var category=normalize(row.Object_Type||'');
      if(category!=='personnel services'&&category!=='operating expenditures') return;
      var office=String(row.Dept_Name||'').trim()||'Other';
      byOffice.set(office,(byOffice.get(office)||0)+(Number(row.FY2027_Proposed)||0));
    });
    if(byOffice.size<2) return '';
    var offices=Array.from(byOffice.keys()).sort(function(a,b){return byOffice.get(b)-byOffice.get(a);});
    var total=offices.reduce(function(runningTotal,office){return runningTotal+byOffice.get(office);},0);
    return '<p class="wc-staffing-notes-title">Subtotal by Office</p><div class="wc-data-table-scroll wc-profile-office-subtotals"><table class="wc-data-table"><thead><tr><th>Office</th><th class="wc-num">Personnel &amp; Operating</th></tr></thead><tbody>'+
      offices.map(function(office){return '<tr><td>'+escapeHtml(office)+'</td><td class="wc-num">'+money(byOffice.get(office))+'</td></tr>';}).join('')+
      '<tr class="wc-table-total-row"><td>Total</td><td class="wc-num">'+money(total)+'</td></tr></tbody></table></div>';
  }
  function budgetLedger(mount,departmentLabel,expenses){
    return function(){
      var detail=mount&&mount.querySelector('.wc-budget-lines-detail');
      var html='<div class="wc-data-empty">No budget detail is available for this department.</div>';
      if(detail){
        var operatingDetail=detail.cloneNode(true);
        // The Budget Ledger is the complete expenditure view. Keep every
        // category assigned to the department. Capital is one total here;
        // department-beta.js lists its items above that total.
        addBudgetTotals(operatingDetail);
        consolidateCapitalBudgetRows(operatingDetail);
        var showOfficeSubtotals=!/^(planning|code compliance)$/i.test(departmentLabel);
        html=(showOfficeSubtotals?officeSubtotalsHtml(expenses):'')+operatingDetail.innerHTML;
      }
      return {html:html,bodyClassName:'wc-department-budget-ledger-body'};
    };
  }
  function capitalLedger(expenses,unit){
    return function(){
      var rows=expenses.filter(function(row){return row.Object_Type==='Capital Outlay'&&(Number(row.FY2027_Proposed)||0)!==0;});
      return {bodyClassName:'wc-capital-sheet-body',html:rows.length?'<div class="wc-data-table-scroll wc-profile-capital-items"><table class="wc-data-table wc-profile-capital-table"><thead><tr><th>Category</th><th>Item</th><th>Reference</th><th class="wc-num">FY 2027 Final</th></tr></thead><tbody>'+rows.map(function(row){
        var description=row.Note||row.Project_Name||row.Object_Name||'Capital investment';
        var category=row.ME_Type||row.Object_Name||'Capital outlay';
        var details=[];
        if(row.Project_Name&&row.Project_Name!==description) details.push(row.Project_Name);
        if(row.Project_Code) details.push('Project '+row.Project_Code);
        if(row.BCC_Replacement) details.push('Replaces asset '+row.BCC_Replacement);
        return '<tr><td>'+escapeHtml(category)+'</td><td>'+escapeHtml(description)+'</td><td>'+(details.length?details.map(escapeHtml).join(' &middot; '):'&mdash;')+'</td><td class="wc-num">'+money(row.FY2027_Proposed)+'</td></tr>';
      }).join('')+'<tr class="wc-table-total-row"><td colspan="3">Total</td><td class="wc-num">'+money(sum(rows,'FY2027_Proposed'))+'</td></tr></tbody></table></div>':'<p class="wc-profile-finance-note">No capital outlay is budgeted for this '+unit+'.</p>'};
    };
  }
  function contractsLedger(expenses,unit){
    return function(){
      var rows=expenses.filter(function(row){return String(row.Contract_Status||'').trim()&&(Number(row.FY2027_Proposed)||0)!==0;});
      return {bodyClassName:'wc-contract-sheet-body',html:rows.length?'<div class="wc-data-table-scroll wc-profile-contract-sheet"><table class="wc-data-table"><thead><tr><th>Service</th><th>Provider</th><th>Contract / Agreement</th><th>Status</th><th>Expires</th><th class="wc-num">FY 2027 Final</th></tr></thead><tbody>'+rows.map(function(row){
        var description=row.Note||row.Project_Name||row.Object_Name||'Contractual service';
        var contractCell=row.Contract_Links?window.WCBudgetData.documentClips(row.Contract_Links,description):row.Contract_Link?'<a class="wc-document-clip" href="'+escapeHtml(row.Contract_Link)+'" target="_blank" rel="noopener noreferrer" title="View document" aria-label="View document: '+escapeHtml(description)+' (opens in a new tab)"></a>':escapeHtml(row.Contract_No||'');
        return '<tr><td>'+escapeHtml(description)+'</td><td>'+escapeHtml(row.Vendor||'Not listed')+'</td><td>'+contractCell+'</td><td>'+escapeHtml(row.Contract_Status||'Not listed')+'</td><td class="wc-contract-expires">'+escapeHtml(row.Contract_Expires||'')+'</td><td class="wc-num">'+money(row.FY2027_Proposed)+'</td></tr>';
      }).join('')+'<tr class="wc-table-total-row"><td colspan="5">Total</td><td class="wc-num">'+money(sum(rows,'FY2027_Proposed'))+'</td></tr></tbody></table></div>':'<p class="wc-profile-finance-note">No contractual services are identified for this '+unit+'.</p>'};
    };
  }
  // Personnel Services can grow either because pay/benefits went up for
  // the same headcount, or because the department added positions -- the
  // dollar figure alone can't tell those apart. Staffing rows only carry
  // FTE for 2024-2027 (unlike expense rows, which go back to 2020), so
  // the FTE-vs-cost marker below can only ever cover the FY2025-FY2027
  // transitions; earlier years render as plain, unmarked points.
  // Every department's Budget Graph labels each line with its change since
  // FY 2025 (the most recent full year of actuals), and adds that change to
  // the tooltip, the heading and the data table. A department whose chart
  // starts later uses its first year.
  var SNAPSHOT_GROWTH_BASE_YEAR='2025';
  function growthPercent(first,last){
    if(!first) return null;
    return (last-first)/Math.abs(first)*100;
  }
  function growthLabel(first,last){
    var pct=growthPercent(first,last);
    if(pct===null) return last?'New':'';
    var rounded=Math.round(pct);
    return (rounded>0?'+':rounded<0?'\u2212':'')+Math.abs(rounded).toLocaleString('en-US')+'%';
  }
  // Other Uses (reserves and contingency) is budgeted but never spent from
  // directly: when the Board needs it, the money is transferred to the
  // expense line that uses it. With no actuals in the base year, the line
  // isn't "New" -- it just has no change to report.
  function budgetOnlySeries(dataset,first){
    return dataset&&dataset.label==='Other Uses'&&!first;
  }
  function signedMoney(value){
    value=Math.round(value);
    return (value>0?'+':value<0?'\u2212':'')+money(Math.abs(value));
  }
  function renderSnapshotChart(canvas,legendEl,expenses,showCombinedTotal){
    if(!canvas||typeof window.Chart==='undefined') return;
    var existingChart=window.Chart.getChart(canvas);
    if(existingChart) existingChart.destroy();
    // Code Compliance and Code Compliance Beach each carry the full FY 2026
    // amount for the accounts they share; count it once, on the Beach row.
    var beachCodes=expenses.filter(function(row){return normalize(row.Dept_Name||'')==='code compliance beach';}).map(function(row){return String(row.Object_Code||'').trim();});
    if(beachCodes.length) expenses=expenses.map(function(row){
      return normalize(row.Dept_Name||'')==='code compliance'&&beachCodes.indexOf(String(row.Object_Code||'').trim())>=0
        ? Object.assign({},row,{FY2026_Original_Budget:0}) : row;
    });
    // Departments that didn't exist before a given year (matches
    // DEPARTMENT_FIRST_ACTUAL_YEAR in budget-data.js) start their chart there.
    var firstYears=expenses.map(function(row){return SNAPSHOT_FIRST_YEAR[normalize(row.Dept_Name||'')];});
    var firstYear=firstYears.length&&firstYears.every(function(y){return y&&y===firstYears[0];})?firstYears[0]:0;
    var years=SNAPSHOT_CHART_YEARS.filter(function(y){return !firstYear||Number(y.label)>=firstYear;});
    var firstNonZero=years.length-1;
    for(var i=0;i<years.length;i++){
      var total=showCombinedTotal
        ? expenses.reduce(function(rowSum,row){return rowSum+(Number(row[years[i].field])||0);},0)
        : SNAPSHOT_CHART_CATEGORIES.reduce(function(catSum,cat){
            return catSum+expenses.filter(function(row){return row.Object_Type===cat.type;}).reduce(function(rowSum,row){return rowSum+(Number(row[years[i].field])||0);},0);
          },0);
      if(total!==0){firstNonZero=i;break;}
    }
    var trimmedYears=years.slice(firstNonZero);
    var datasets=showCombinedTotal?[{
      label:'Total',
      data:trimmedYears.map(function(y){
        return expenses.reduce(function(total,row){return total+(Number(row[y.field])||0);},0);
      }),
      borderColor:'#0b7741',
      backgroundColor:'#0b7741',
      baseColor:'#0b7741',
      tension:0.3,
      baseRadius:3,
      baseHoverRadius:5,
      pointRadius:3,
      pointHoverRadius:5,
      borderWidth:2.5
    }]:SNAPSHOT_CHART_CATEGORIES.map(function(cat){
      var rows=expenses.filter(function(row){return row.Object_Type===cat.type;});
      var dataset={
        label:cat.label,
        data:trimmedYears.map(function(y){return rows.reduce(function(total,row){return total+(Number(row[y.field])||0);},0);}),
        borderColor:cat.color,
        backgroundColor:cat.color,
        baseColor:cat.color,
        tension:0.3,
        baseRadius:3,
        baseHoverRadius:5,
        pointRadius:3,
        pointHoverRadius:5,
        borderWidth:2.5
      };
      return dataset;
    }).filter(function(dataset){return dataset.data.some(function(value){return value!==0;});});
    var wrap=canvas.closest('.wc-snapshot-chart-layout')||canvas.closest('.wc-snapshot-chart-wrap');
    if(!datasets.length){
      if(wrap) wrap.outerHTML='<p class="wc-data-empty">No historical spending data is available for this department.</p>';
      return;
    }
    var showGrowth=trimmedYears.length>1;
    var baseIndex=Math.max(0,trimmedYears.findIndex(function(y){return y.label===SNAPSHOT_GROWTH_BASE_YEAR;}));
    var baseYear=trimmedYears[baseIndex]&&trimmedYears[baseIndex].label;
    if(baseIndex>=trimmedYears.length-1) showGrowth=false;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label','Spending by fiscal year in dollars. The data table below provides the same values.');
    var table=document.createElement('details');
    table.className='wc-snapshot-chart-data';
    table.innerHTML='<summary>View chart data table</summary><div class="wc-data-table-scroll" tabindex="0" role="region" aria-label="Spending chart data"><table class="wc-data-table wc-snapshot-data-table"><caption>Spending in dollars &middot; FY 2020&ndash;2025 actuals, FY 2026 adopted, FY 2027 final</caption><thead><tr><th scope="col">Fiscal year</th>'+datasets.map(function(d){return '<th scope="col" class="wc-num">'+escapeHtml(d.label)+'</th>';}).join('')+'</tr></thead><tbody>'+trimmedYears.map(function(y,i){return '<tr'+(i===trimmedYears.length-1?' class="is-current-year"':'')+'><th scope="row">'+y.label+'</th>'+datasets.map(function(d){return '<td class="wc-num">'+money(d.data[i])+'</td>';}).join('')+'</tr>';}).join('')+(showGrowth?'<tr class="wc-snapshot-growth-row"><th scope="row">Change since FY '+baseYear+'</th>'+datasets.map(function(d){var first=d.data[baseIndex],last=d.data[d.data.length-1];var pct=budgetOnlySeries(d,first)?'':growthLabel(first,last);return '<td class="wc-num">'+(pct?signedMoney(last-first)+' <span>('+pct+')</span>':'&mdash;')+'</td>';}).join('')+'</tr>':'')+'</tbody></table></div>';
    if(wrap)wrap.insertAdjacentElement('afterend',table);
    if(datasets.some(function(d){return d.label==='Other Uses'&&d.data.some(function(v){return v;});})){
      var chartNote=wrap&&wrap.parentElement&&wrap.parentElement.querySelector('.wc-snapshot-chart-note');
      if(chartNote&&!chartNote.querySelector('.wc-snapshot-other-uses-note')) chartNote.insertAdjacentHTML('beforeend',' <span class="wc-snapshot-other-uses-note">Other Uses (reserves and contingency) shows budgeted amounts only: when the Board uses these funds, they are transferred to the expense line where the money is spent, so actual spending appears there.</span>');
    }
    var chart=new window.Chart(canvas,{
      type:'line',
      data:{labels:trimmedYears.map(function(y){return y.label;}),datasets:datasets},
      options:{
        responsive:true,
        maintainAspectRatio:false,
        interaction:{mode:'nearest',intersect:false},
        plugins:{
          legend:{display:false},
          tooltip:{callbacks:{label:function(context){
            return context.dataset.label+': '+money(context.parsed.y);
          },afterLabel:function(context){
            if(!showGrowth||context.dataIndex<=baseIndex) return '';
            var first=context.dataset.data[baseIndex];
            var pct=growthPercent(first,context.parsed.y);
            return pct===null?'':'  '+growthLabel(first,context.parsed.y)+' since FY '+baseYear;
          }}}
        },
        layout:showGrowth?{padding:{right:118}}:undefined,
        // Expenditure chart: anchor the axis at $0. A negative actual (e.g. a
        // capital reversal) stays exact in the data table below.
        scales:{y:{min:0,beginAtZero:true,ticks:{callback:function(value){return compactMoney(value);}}}}
      },
      plugins:showGrowth?[snapshotGrowthLabels(baseYear,baseIndex)]:[]
    });
    if(legendEl){
      var isolatedIndex=-1;
      function applyIsolation(){
        chart.data.datasets.forEach(function(dataset,index){
          var isDimmed=isolatedIndex!==-1&&index!==isolatedIndex;
          dataset.borderColor=isDimmed?hexToRgba(dataset.baseColor,0.15):dataset.baseColor;
          dataset.backgroundColor=dataset.borderColor;
          dataset.borderWidth=isDimmed?1.5:2.5;
          dataset.pointRadius=isDimmed?0:dataset.baseRadius;
          dataset.pointHoverRadius=isDimmed?0:dataset.baseHoverRadius;
        });
        chart.update();
        legendEl.querySelectorAll('.wc-snapshot-chart-legend-item').forEach(function(item,index){
          item.classList.toggle('is-active',index===isolatedIndex);
          item.classList.toggle('is-dimmed',isolatedIndex!==-1&&index!==isolatedIndex);
        });
      }
      var growthSummary=showGrowth?growthSummaryHtml(datasets,baseIndex,baseYear):'';
      legendEl.innerHTML=growthSummary+datasets.map(function(dataset,index){return '<button type="button" class="wc-snapshot-chart-legend-item" data-legend-index="'+index+'"><i style="background:'+dataset.borderColor+'"></i>'+escapeHtml(dataset.label)+'</button>';}).join('');
      legendEl.querySelectorAll('.wc-snapshot-chart-legend-item').forEach(function(item,index){
        item.addEventListener('click',function(){
          isolatedIndex=isolatedIndex===index?-1:index;
          applyIsolation();
        });
      });
    }
  }
  // Overall change beside the legend. One-time capital purchases, and reserves
  // with no actuals to compare against, are left out so they don't hide the
  // change in the regular budget; the label says what is counted.
  function growthSummaryHtml(datasets,baseIndex,baseYear){
    var hasCapital=false,hasReserves=false;
    var counted=datasets.filter(function(d){
      if(d.label==='Capital Outlay'){hasCapital=true;return false;}
      if(budgetOnlySeries(d,d.data[baseIndex])){hasReserves=true;return false;}
      return true;
    });
    var sum=function(index){return counted.reduce(function(total,d){return total+(Number(d.data[index])||0);},0);};
    var first=sum(baseIndex),last=counted.length?sum(counted[0].data.length-1):0;
    if(!first) return '';
    var names=counted.map(function(d){return d.label;}).join('+');
    var left=[hasCapital?'capital':'',hasReserves?'reserves':''].filter(Boolean).join(' or ');
    var label={'Personnel Services+Operating Expenditures':'Personnel and operating','Operating Expenditures':'Operating','Personnel Services':'Personnel'}[names]||('Total'+(left?' without '+left:''));
    return '<span class="wc-snapshot-growth-total">'+label+' '+growthLabel(first,last)+' since FY '+baseYear+'</span>';
  }
  // Draws each line's change since the first year just right of its last
  // point, nudging labels apart so close lines stay readable.
  function snapshotGrowthLabels(baseYear,baseIndex){
    return {id:'wcGrowthLabels',afterDatasetsDraw:function(chart){
      var ctx=chart.ctx,labels=[];
      chart.data.datasets.forEach(function(dataset,index){
        var meta=chart.getDatasetMeta(index);
        if(meta.hidden||!meta.data.length) return;
        var point=meta.data[meta.data.length-1];
        var text=budgetOnlySeries(dataset,dataset.data[baseIndex])?'':growthLabel(dataset.data[baseIndex],dataset.data[dataset.data.length-1]);
        if(!text) return;
        labels.push({x:point.x+10,y:point.y,text:text,color:dataset.borderColor});
      });
      labels.sort(function(a,b){return a.y-b.y;});
      for(var i=1;i<labels.length;i++){
        if(labels[i].y-labels[i-1].y<30) labels[i].y=labels[i-1].y+30;
      }
      // Keep the stack inside the chart: if it runs past the bottom, slide
      // it back up (labels keep their 30px spacing).
      var bottom=chart.chartArea.bottom-8;
      if(labels.length&&labels[labels.length-1].y>bottom){
        labels[labels.length-1].y=bottom;
        for(var j=labels.length-2;j>=0;j--){
          if(labels[j+1].y-labels[j].y<30) labels[j].y=labels[j+1].y-30;
        }
      }
      ctx.save();
      ctx.textBaseline='middle';
      labels.forEach(function(label){
        ctx.fillStyle=label.color;
        ctx.font='800 13px Arial, Helvetica, sans-serif';
        ctx.fillText(label.text,label.x,label.y-7);
        ctx.font='600 11px Arial, Helvetica, sans-serif';
        ctx.fillStyle='#5b6b63';
        ctx.fillText('since FY '+baseYear,label.x,label.y+8);
      });
      ctx.restore();
    }};
  }
  function hexToRgba(hex,alpha){
    var normalized=hex.replace('#','');
    var r=parseInt(normalized.substring(0,2),16);
    var g=parseInt(normalized.substring(2,4),16);
    var b=parseInt(normalized.substring(4,6),16);
    return 'rgba('+r+','+g+','+b+','+alpha+')';
  }

  function fundingPayerSummary(rows,key){
    var summary=WCFundingSources.summarize(rows,key);
    if(!summary.rows.length)return '';
    var property=summary.rows.filter(function(r){return /^(Property taxes|Property-tax transfer)$/.test(r.source);}).reduce(function(s,r){return s+r.amount;},0);
    var example=property>0&&key!=='mosquito control'?'<p class="wc-profile-payer-source"><strong>Illustrative homeowner contribution:</strong> '+(((250000-51411)*3.25/1000)*property/151592125).toLocaleString('en-US',{style:'currency',currency:'USD'})+' of an example home’s $645.41 annual County operating tax is allocated here. Example: $250,000 assessed value less $51,411 homestead exemption; $198,589 taxable at 3.2500 County mills. Not an average bill or full service cost; excludes other taxing authorities. See the Allocation tab under Property Taxes in the Revenue Budget.</p>':'';
    return '<div class="wc-data-table-scroll wc-profile-who-pays-sheet"><table class="wc-data-table"><thead><tr><th>Funding Source</th><th class="wc-num">FY 2027 Final</th><th>Who Contributes</th><th>How to Read This</th></tr></thead><tbody>'+summary.rows.map(function(item){return '<tr><td><strong>'+escapeHtml(item.source)+'</strong></td><td class="wc-num">'+money(item.amount)+'</td><td>'+escapeHtml(item.payer)+'</td><td>'+escapeHtml(item.detail)+'</td></tr>';}).join('')+'<tr class="wc-table-total-row"><td>Total Assigned Revenue and Other Resources</td><td class="wc-num">'+money(summary.total)+'</td><td colspan="2"></td></tr></tbody></table></div>'+example;
  }
  function addBudgetTotals(root){
    root.querySelectorAll('table').forEach(function(table){
      var body=table.tBodies[0],headers=Array.prototype.slice.call(table.querySelectorAll('thead th'));
      if(!body||!headers.length) return;
      // A source ledger may already contain its grand total, and this
      // helper can run again when that ledger is cloned into a popup.
      // Remove every existing grand-total row before calculating the one
      // canonical total for this copy.
      Array.prototype.slice.call(body.rows).forEach(function(row){
        if(row.classList.contains('wc-table-total-row')) row.remove();
      });
      var firstNumber=headers.findIndex(function(header){return header.classList.contains('wc-num');});
      if(firstNumber<0) firstNumber=1;
      var rows=Array.prototype.slice.call(body.rows).filter(function(row){return !row.classList.contains('wc-table-total-row')&&!row.classList.contains('wc-table-subtotal-row');});
      var detailRows=rows.filter(function(row){return row.classList.contains('wc-budget-line-detail-row');});
      var summaryRows=rows.filter(function(row){return row.classList.contains('wc-budget-line-summary-row');});
      function cellAmount(cell){var text=String(cell&&cell.textContent||'').trim();var negative=/^\(.*\)$/.test(text)||text.charAt(0)==='-';var value=Number(text.replace(/[^0-9.]/g,''))||0;return negative?-value:value;}
      var totals=headers.slice(firstNumber).map(function(header,offset){
        var sourceRows=header.classList.contains('wc-prior-year')&&summaryRows.length?summaryRows:(detailRows.length?detailRows:rows);
        return sourceRows.reduce(function(total,row){return total+cellAmount(row.cells[firstNumber+offset]);},0);
      });
      var tr=document.createElement('tr');
      tr.className='wc-table-total-row';
      var labelCells=headers.slice(0,firstNumber).map(function(header,index){
        var className=header&&header.className?header.className:'';
        return '<td'+(className?' class="'+escapeHtml(className)+'"':'')+(index===2?' data-wc-mobile-label="Total"':'')+'>'+(index===0?'Total':'')+'</td>';
      }).join('');
      tr.innerHTML=labelCells+totals.map(function(total,index){
        var header=headers[firstNumber+index];
        return '<td class="'+escapeHtml(header&&header.className?header.className:'wc-num')+'">'+money(total)+'</td>';
      }).join('');
      body.appendChild(tr);
    });
  }
  function consolidateCapitalBudgetRows(root){
    root.querySelectorAll('table').forEach(function(table){
      var body=table.tBodies[0];
      if(!body) return;
      var capitalRows=Array.prototype.slice.call(body.rows).filter(function(row){
        if(row.classList.contains('wc-table-total-row')) return false;
        var categoryCell=row.querySelector('.wc-category-column')||row.cells[0];
        return /^capital outlay(?:\s+subtotal)?$/i.test(String(categoryCell&&categoryCell.textContent||'').trim());
      });
      if(!capitalRows.length) return;
      var totalRow=body.querySelector('.wc-profile-capital-total-row')||capitalRows.find(function(row){return row.classList.contains('wc-table-subtotal-row')&&row.classList.contains('wc-budget-line-detail-row');});
      // Preserve the renderer's account totals and transaction links for
      // View Prior Years. Only the current-year itemized rows are replaced
      // by the capital-request list in the shared department layout.
      var accountRows=capitalRows.filter(function(row){return row.classList.contains('wc-budget-line-summary-row')&&!row.classList.contains('wc-table-subtotal-row');});
      if(!totalRow){
        var sourceRows=capitalRows.filter(function(row){return row.classList.contains('wc-budget-line-summary-row');});
        if(!sourceRows.length) sourceRows=capitalRows.filter(function(row){return row.classList.contains('wc-budget-line-detail-row');});
        if(!sourceRows.length) return;
        totalRow=sourceRows[0].cloneNode(true);
        function cellAmount(cell){var text=String(cell&&cell.textContent||'').trim();var negative=/^\(.*\)$/.test(text)||text.charAt(0)==='-';var value=Number(text.replace(/[^0-9.]/g,''))||0;return negative?-value:value;}
        Array.prototype.slice.call(totalRow.cells).forEach(function(cell,index){
          if(!cell.classList.contains('wc-num')) return;
          cell.textContent=money(sourceRows.reduce(function(total,row){return total+cellAmount(row.cells[index]);},0));
        });
        body.insertBefore(totalRow,capitalRows[0]);
      }
      totalRow.classList.remove('wc-budget-line-detail-row','wc-budget-line-summary-row','wc-table-subtotal-row','wc-budget-line-zero-current','wc-budget-line-zero-prior-budget');
      totalRow.classList.add('wc-profile-capital-total-row');
      var categoryCell=totalRow.querySelector('.wc-category-column')||totalRow.cells[0];
      if(categoryCell) categoryCell.textContent='Capital Outlay Total';
      // A total cloned from a line row must not keep that line's code
      // (shown by the compact prior-years layout), and needs the label
      // cell that layout and mobile.css read once Category is hidden.
      Array.prototype.slice.call(totalRow.querySelectorAll('[data-object-code]')).forEach(function(cell){cell.removeAttribute('data-object-code');cell.textContent='';});
      var mobileLabel=totalRow.querySelector('[data-wc-mobile-label]');
      if(!mobileLabel&&categoryCell&&categoryCell.nextElementSibling&&categoryCell.nextElementSibling.nextElementSibling&&!categoryCell.nextElementSibling.nextElementSibling.classList.contains('wc-num')) mobileLabel=categoryCell.nextElementSibling.nextElementSibling;
      if(mobileLabel) mobileLabel.setAttribute('data-wc-mobile-label','Capital Outlay Total');
      capitalRows.forEach(function(row){if(row!==totalRow&&accountRows.indexOf(row)===-1) row.remove();});
      var grandTotal=body.querySelector('.wc-table-total-row');
      if(grandTotal) body.insertBefore(totalRow,grandTotal);
      accountRows.forEach(function(row){body.insertBefore(row,totalRow);});
    });
  }
  // The page's own expense table gets a grand total once it has loaded; a
  // second program's ledger (Planning's Short-Term Rental) is read from it.
  function addSourceTotals(attempt){
    var button=document.querySelector('#department-expense-table .wc-view-budget-lines-toggle');
    var detail=button&&document.getElementById(button.dataset.target);
    if(detail) addBudgetTotals(detail);
    else if(attempt<40) window.setTimeout(function(){addSourceTotals(attempt+1);},75);
  }
  // Shared by the Department Goal, Services & Objectives section (see
  // servicesListHtml in render()), which shows each objective's history
  // and target inline rather than behind a "View context and history"
  // toggle -- this data used to live in its own Citizen Questions
  // accordion entry, since removed.
  var PERFORMANCE_HISTORY_COLUMNS=[['2022','Actual_2022'],['2023','Actual_2023'],['2024','Actual_2024'],['2025','Actual_2025'],['Current projection','Projected_2026']];

  // Constitutional Officers and Autonomous Entities pages (Sheriff, Tax
  // Collector, Property Appraiser, Clerk of Courts, State Attorney, etc.)
  // have no SERVICES[] entry, so they skip render()'s services and goals and
  // only hand over their ledgers.
  function prepareIndependentOffice(title,attempt){
    if(ledgers.page) return;
    var expenseMount=document.getElementById('department-expense-table');
    if((!expenseMount||!expenseMount.querySelector('.wc-finance-card'))&&attempt<60){window.setTimeout(function(){prepareIndependentOffice(title,attempt+1);},80);return;}

    var name=title.textContent.trim();
    var key=canonicalDepartmentKey(normalize(name));
    var isSheriffOffice=key==='sheriff'||key==='sheriff s office';
    var isBoardCommissioners=normalize(name)==='board of county commissioners';
    var isAutonomousEntity=normalize((document.querySelector('.page-eyebrow')||{}).textContent)==='autonomous entities';
    // These offices submit totals only, without itemized capital or contracts.
    var totalsOnly=isSheriffOffice||isAutonomousEntity||/tax collector|clerk of court|property appraiser|supervisor of elections/i.test(name);
    var expenses=window.WCBudgetData.getDepartmentExpenses(name)||[];
    if(isBoardCommissioners&&typeof window.WCBudgetData.getBccOtherUsesContingencyExpenses==='function'){
      expenses=expenses.concat(window.WCBudgetData.getBccOtherUsesContingencyExpenses()||[]);
    }
    var revenues=window.WCBudgetData.getDepartmentRevenues(name)||[];
    var revenueMount=document.getElementById('department-revenue-table');

    var narrative=document.getElementById('department-narrative');
    if(narrative){
      var pictures=isSheriffOffice?document.querySelector('#content > .wc-image-card'):isBoardCommissioners?document.querySelector('#content > .wc-commissioner-cards'):null;
      if(pictures) narrative.insertAdjacentElement('afterend',pictures);
    }
    var officerPortrait=document.querySelector('#content > .wc-constitutional-officer-portrait');
    var officerStatement=narrative&&narrative.querySelector('.statement-of-function');
    if(officerPortrait&&officerStatement){
      var officerCopy=document.createElement('div');
      officerCopy.className='wc-constitutional-officer-copy';
      while(officerStatement.firstChild) officerCopy.appendChild(officerStatement.firstChild);
      officerStatement.classList.add('wc-officer-statement-with-portrait');
      officerStatement.appendChild(officerCopy);
      officerStatement.appendChild(officerPortrait);
    }
    // Whether or not there was a statement to reposition it into, reveal
    // the portrait now -- it starts hidden (see .wc-officer-portrait-pending
    // in style.css) so it never flashes in its raw, full-width HTML spot
    // before landing in its final place.
    if(officerPortrait) officerPortrait.classList.remove('wc-officer-portrait-pending');
    var oldGrid=document.querySelector('.wc-department-financial-grid');if(oldGrid) oldGrid.classList.add('wc-independent-source-grid');
    hideSourceTables(narrative||title);

    publishLedgers({
      budget:budgetLedger(expenseMount,name,expenses),
      graph:graphLedger(expenses,name),
      capital:totalsOnly?null:capitalLedger(expenses,'department'),
      contracts:totalsOnly?null:contractsLedger(expenses,'department'),
      whoPays:whoPaysLedger(revenues,key),
      revenue:revenueLedger(revenueMount)
    });
  }
  // Combined pages (Tourism Administration, Tourism Beach Operations): each
  // office has its own ledgers, read from the cards budget-data.js already
  // rendered in that office's section.
  function prepareCombinedOffices(offices){
    ledgers.offices=offices.map(function(office){
      var section=document.getElementById(office.id);
      if(!section) return null;
      var expenses=office.expenses||[];
      var revenues=office.revenues||[];
      var expenseCard=section.querySelector('.wc-print-kind-expense');
      var revenueCard=section.querySelector('.wc-print-kind-revenue');
      var staffingCard=section.querySelector('.wc-staffing-card');
      [expenseCard,revenueCard,staffingCard].forEach(function(card){
        if(!card) return;
        card.hidden=true;
        card.classList.add('wc-combined-office-legacy-card');
      });
      return {
        section:section,
        budget:budgetLedger(expenseCard,office.label,expenses),
        graph:graphLedger(expenses,office.label),
        capital:capitalLedger(expenses,'office'),
        contracts:contractsLedger(expenses,'office'),
        whoPays:whoPaysLedger(revenues,normalize(office.label)),
        revenue:revenueLedger(revenueCard),
        personnel:sum(office.staffing||[],'2027')>0&&staffingCard?function(){
          var card=staffingCard.cloneNode(true);
          card.hidden=false;
          card.classList.remove('wc-combined-office-legacy-card');
          card.removeAttribute('id');
          return {html:card.outerHTML,bodyClassName:'wc-personnel-sheet-body'};
        }:null
      };
    }).filter(Boolean);
  }
  function render(){
    var eyebrow=document.querySelector('.page-eyebrow');
    var title=document.querySelector('.page-title');
    if(!eyebrow||!title) return;
    var section=normalize(eyebrow.textContent);
    if(section==='constitutional officers'||section==='autonomous entities'){
      prepareIndependentOffice(title,0);
      return;
    }
    if(section!=='departments'&&section!=='board departments') return;
    // Board department pages only ever show the tabbed layout
    // (department-beta.js); the intermediate profile it is built from stays
    // hidden until that layout is ready (see wc-board-dept-page in style.css).
    document.documentElement.classList.add('wc-board-dept-page');
    if(!window.__wcDepartmentServiceDataReady&&window.WCBudgetData&&typeof window.WCBudgetData.loadBudgetData==='function'){
      if(window.__wcDepartmentServiceDataPending) return;
      window.__wcDepartmentServiceDataPending=true;
      window.WCBudgetData.loadBudgetData().then(function(data){
        window.__wcDepartmentServiceData=data;
        window.__wcDepartmentServiceDataReady=true;
        render();
      }).catch(function(){
        window.__wcDepartmentServiceDataReady=true;
        render();
      });
      return;
    }
    var key=canonicalDepartmentKey(normalize(title.textContent));
    var isLifeguardProgram=key==='tourism lifeguard services';
    // Tourism Beach Safety (split from the lifeguard page) is laid out the
    // same way: a funded program with no staff, revenue, or services list.
    var isBeachSafetyProgram=key==='tourism beach safety';
    var isProgramPage=isLifeguardProgram||isBeachSafetyProgram;
    var services=SERVICES[key];
    if(!services) return;
    unwrapDepartmentFinancialGrid();
    var challenge=challengeFor(key);
    // Tourism Administration and Tourism Beach Operations each combine
    // several separately budgeted offices onto one page (see
    // window.WCBudgetData.getCombinedDepartmentOffices) -- everything below
    // still runs once for the page; each office's ledgers are prepared
    // separately (see prepareCombinedOffices).
    var combinedOffices=window.WCBudgetData.getCombinedDepartmentOffices?window.WCBudgetData.getCombinedDepartmentOffices(title.textContent.trim()):null;
    // The explorer popup can retain an older budget-data.js instance while
    // loading the latest department layout script. Do not let that cache
    // mismatch suppress the Beach Operations ledgers: build the same
    // office list from the long-standing public department getters.
    if((!combinedOffices||!combinedOffices.length)&&key==='tourism beach operations'){
      var beachOfficeSpecs=[
        {label:'Beach Operations',staffingLabel:'Tourism Beach Operations'},
        {label:'Beach Tram',staffingLabel:'Tourism Beach Tram'}
      ];
      combinedOffices=beachOfficeSpecs.map(function(spec){
        var officeExpenses=window.WCBudgetData.getDepartmentExpenses(spec.label)||[];
        var officeRevenues=window.WCBudgetData.getDepartmentRevenues(spec.label)||[];
        if(!officeRevenues.length&&officeExpenses.length){
          var supportRow={Revenue_Type:'Tourist Development Tax Support',Revenue_Name:'Tourist Development Tax Support',Fund_Name:'Tourist Development Fund'};
          ['FY2020_Actual','FY2021_Actual','FY2022_Actual','FY2023_Actual','FY2024_Actual','FY2025_Actual','FY2026_Original_Budget','FY2027_Proposed'].forEach(function(field){supportRow[field]=sum(officeExpenses,field);});
          officeRevenues=[supportRow];
        }
        return {label:spec.label,id:normalize(spec.label).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),expenses:officeExpenses,revenues:officeRevenues,staffing:window.WCBudgetData.getDepartmentStaffing(spec.staffingLabel)||[]};
      });
    }
    if(ledgers.page) return;

    var narrative=document.getElementById('department-narrative');
    var functionSection=narrative&&narrative.querySelector('.statement-of-function');
    if(narrative&&!functionSection&&narrative.querySelector('.wc-data-loading')){
      window.setTimeout(render,80);
      return;
    }
    if(!functionSection&&narrative){
      var existingNarrativeNodes=Array.prototype.slice.call(narrative.childNodes);
      functionSection=document.createElement('section');
      functionSection.className='statement-of-function content-section';
      functionSection.innerHTML='<h2>Function and Services</h2>';
      narrative.innerHTML='';
      existingNarrativeNodes.forEach(function(node){functionSection.appendChild(node);});
      narrative.appendChild(functionSection);
    }
    if(!functionSection) return;
    functionSection.classList.add('wc-dept-function-services');
    var functionHeading=functionSection.querySelector('h2');
    if(functionHeading){
      functionHeading.textContent='Statement of Function';
      functionHeading.id='wc-dept-function-services-title';
    }
    var mediaWrapper=narrative&&narrative.parentElement;
    var supportingMedia=[];
    if(mediaWrapper){
      Array.prototype.forEach.call(mediaWrapper.children,function(child){
        if(child===narrative) return false;
        if(child.matches&&child.matches('.wc-video-frame,.extension-video-frame,.mosquito-video-frame,.libraries-video-frame,.wc-omb-award-top,.wc-plaque-card,figure,a[class*="iframe-link"]')) supportingMedia.push(child);
      });
    }
    document.querySelectorAll('main#content > a.environmental-iframe-link,main#content > a.lifeguard-iframe-link').forEach(function(item){
      if(supportingMedia.indexOf(item)===-1) supportingMedia.push(item);
    });
    // Treat every YouTube embed on a department page as top-of-page
    // supporting media, even when a new page uses a wrapper class that is
    // not in the legacy list above. Do not use a generic iframe selector:
    // department pages also contain maps, library sites, and other tools
    // that should remain in their own content sections.
    document.querySelectorAll('main#content iframe[src*="youtube.com/embed"],main#content iframe[src*="youtube-nocookie.com/embed"],main#content .wc-lazy-video').forEach(function(videoFrame){
      if(supportingMedia.some(function(item){return item===videoFrame||item.contains(videoFrame);})) return;
      // The Recreation parks videos run as their own full-width row below.
      if(videoFrame.closest('.recreation-parks-section')) return;
      var videoWrapper=videoFrame.closest('.wc-video-frame,.extension-video-frame,.mosquito-video-frame,[class*="video-frame"]')||videoFrame;
      if(supportingMedia.indexOf(videoWrapper)===-1) supportingMedia.push(videoWrapper);
    });
    if(supportingMedia.length&&functionHeading){
      functionSection.classList.add('wc-dept-function-services--with-video','wc-dept-video-right');
      if(mediaWrapper) mediaWrapper.classList.add('wc-dept-statement-flow');
      var profileContent=document.querySelector('main#content');
      if(profileContent){
        profileContent.classList.add('wc-dept-has-top-media');
        var titleStyles=window.getComputedStyle(title);
        var titleLineHeight=parseFloat(titleStyles.lineHeight);
        if(!titleLineHeight) titleLineHeight=parseFloat(titleStyles.fontSize)*1.12;
        var wrappedTitleOffset=Math.max(0,title.getBoundingClientRect().height-titleLineHeight);
        profileContent.style.setProperty('--wc-title-wrap-offset',wrappedTitleOffset.toFixed(1)+'px');
      }
      var mediaRail=document.createElement('aside');
      mediaRail.className='wc-dept-supporting-media';
      // .wc-plaque-card (our repo's award class) deliberately does NOT
      // trigger the narrower --award sizing below -- unlike the reference
      // repo's .wc-omb-award-top, this one should render at its standard,
      // un-shrunk size (see .wc-plaque-inner's own base rules) while still
      // being wrapped into the media rail alongside the Statement of
      // Function text.
      if(supportingMedia.some(function(item){return item.classList&&item.classList.contains('wc-omb-award-top');})){
        mediaRail.classList.add('wc-dept-supporting-media--award');
        if(profileContent) profileContent.classList.add('wc-dept-has-top-award');
      }
      mediaRail.setAttribute('aria-label','Department media and resources');
      supportingMedia.forEach(function(item){mediaRail.appendChild(item);});
      var narrativeDisclosure=functionHeading.closest('.wc-mobile-department-description');
      if(narrativeDisclosure){
        functionSection.insertBefore(mediaRail,narrativeDisclosure);
      }else{
        functionHeading.insertAdjacentElement('afterend',mediaRail);
      }
    }
    // Recreation's three parks videos read best side by side, so the section
    // sits full width directly under the Statement of Function text (the
    // core services are appended after it below) instead of in the rail.
    var parksSection=document.querySelector('main#content .recreation-parks-section');
    if(parksSection&&functionSection) functionSection.appendChild(parksSection);
    var expenses=window.WCBudgetData.getDepartmentExpenses(title.textContent.trim())||[];
    // The Solid Waste Transfer (interfund transfer to other funds, e.g. the
    // Small County Surtax transfers to Transportation and Mossy Head WWTF)
    // is booked under its own Dept_Name in the sheet -- folded in here so it
    // shows as its own "Interfund Transfer" line on this same Expenditure
    // Summary card instead of a separate single-line card of its own.
    if(normalize(title.textContent.trim())==='solid waste'){
      expenses=expenses.concat(window.WCBudgetData.getDepartmentExpenses('Solid Waste Transfer')||[]);
    }
    var revenues=window.WCBudgetData.getDepartmentRevenues(title.textContent.trim())||[];
    var staffing=window.WCBudgetData.getDepartmentStaffing(title.textContent.trim())||[];
    var performanceRows=window.WCBudgetData.getDepartmentPerformanceMeasures(title.textContent.trim())||[];
    // Performance data is now presented within each core service below.
    // Remove the older standalone goal/objective/measure table so the same
    // information is not shown twice on department pages.
    document.querySelectorAll('.wc-performance-card').forEach(function(card){card.remove();});

    var departmentGoals=performanceRows.map(function(row){return row.Goal||'';}).filter(function(goal,index,all){return goal&&all.indexOf(goal)===index;});
    var goalHtml=departmentGoals.length?'<div class="wc-dept-goal-quote"><span>Department Goal</span><p>'+escapeHtml(departmentGoals[0])+'</p></div>':'';
    var challengeHtml=challenge?'<div class="wc-dept-goal-quote wc-dept-challenge-quote"><span>Department Challenge</span><p>'+escapeHtml(challenge)+'</p></div>':'';
    var objectiveIndexes=OBJECTIVE_SERVICE_MAP[key]||[];
    var rowsByService=services.map(function(){return [];});
    performanceRows.forEach(function(row,rowIndex){
      var serviceIndex=objectiveIndexes[rowIndex];
      if(serviceIndex===undefined||!row.Objective||!rowsByService[serviceIndex]) return;
      rowsByService[serviceIndex].push(row);
    });
    // Each core service lists its measures in one table: the measure name,
    // 2022-2025 actuals and the FY27 target, so years line up down the
    // column. A measure's context note sits in its own row underneath.
    function performanceMeasureTableHtml(rows){
      var yearColumns=PERFORMANCE_HISTORY_COLUMNS.slice(0,4);
      function cell(value){return value!==''&&value!=null?escapeHtml(value):'<span class="wc-dept-measure-empty" aria-label="Not reported">&mdash;</span>';}
      var head='<thead><tr><th scope="col">Measure</th>'+yearColumns.map(function(item){return '<th scope="col" class="wc-num">'+escapeHtml(item[0])+'</th>';}).join('')+'<th scope="col" class="wc-num is-target">FY27 Target</th></tr></thead>';
      var body=rows.map(function(row){
        var target=row.Projected_2027!==''&&row.Projected_2027!=null?row.Projected_2027:'';
        return '<tr><th scope="row">'+escapeHtml(row.Measure||'Performance measure')+'</th>'+
          yearColumns.map(function(item){return '<td class="wc-num">'+cell(row[item[1]])+'</td>';}).join('')+
          '<td class="wc-num is-target">'+cell(target)+'</td></tr>'+
          '';
      }).join('');
      return '<div class="wc-dept-measure-table-scroll" tabindex="0" role="region" aria-label="Performance measures"><table class="wc-dept-measure-table">'+head+'<tbody>'+body+'</tbody></table></div>';
    }
    var matchedPerformanceRows=[];
    var serviceBlocksHtml=services.map(function(service,serviceIndex){
      var rows=rowsByService[serviceIndex];
      if(!rows.length) return '';
      rows.forEach(function(row){if(matchedPerformanceRows.indexOf(row)===-1) matchedPerformanceRows.push(row);});
      return '<section class="wc-dept-service-block"><div class="wc-dept-service-head"><h3>'+escapeHtml(service[0])+'</h3><p>'+escapeHtml(service[1])+'</p></div>'+performanceMeasureTableHtml(rows)+'</section>';
    }).join('');
    var unmatchedPerformanceRows=performanceRows.filter(function(row){return matchedPerformanceRows.indexOf(row)===-1;});
    var departmentWideHtml=unmatchedPerformanceRows.length?'<section class="wc-dept-service-block is-department-wide"><div class="wc-dept-service-head"><h3>Department-wide Measures</h3><p>Tracked across the department rather than tied to one core service.</p></div>'+performanceMeasureTableHtml(unmatchedPerformanceRows)+'</section>':'';
    var serviceCardsHtml='<div class="wc-dept-service-measure-list">'+serviceBlocksHtml+departmentWideHtml+'</div>';
    var noMeasuresHtml=performanceRows.length?'':'<p class="wc-dept-no-measures">No verified performance series is currently available for publication.</p>';
    var servicesListHtml='<section class="wc-dept-goal-chain"><p class="wc-profile-section-title wc-dept-services-label">Department Goal and Challenges</p>'+((goalHtml||challengeHtml)?'<div class="wc-dept-goal-pair'+(goalHtml&&challengeHtml?'':' is-single')+'">'+goalHtml+challengeHtml+'</div>':'')+'<div class="wc-dept-core-services-head"><h3>Core Services &amp; Performance</h3></div>'+'<p class="wc-profile-service-note"><strong>No new services are being added.</strong> The budget continues the department&rsquo;s existing responsibilities. This list may not include all services provided by the department, but identifies its core public services and the measures used to track results.</p>'+serviceCardsHtml+noMeasuresHtml+'</section>';
    if(!isProgramPage) functionSection.insertAdjacentHTML('beforeend',servicesListHtml);
    // Tourism Administration is a combined page. Place its department-wide
    // goal, services, and measures directly below the lead office statement
    // instead of after all of the tourism office sections.
    if(key==='tourism administration'){
      var tourismAdminSection=document.getElementById('tourism-administration');
      var tourismAdminNarrative=tourismAdminSection&&tourismAdminSection.querySelector('.tourism-admin-section-narrative');
      var tourismGoalChain=functionSection.querySelector('.wc-dept-goal-chain');
      if(tourismAdminNarrative&&tourismGoalChain) tourismAdminNarrative.insertAdjacentElement('afterend',tourismGoalChain);
    }
    if(key==='tourism beach operations'){
      var beachOperationsSection=document.getElementById('beach-operations');
      var beachOperationsNarrative=beachOperationsSection&&beachOperationsSection.querySelector('.tourism-admin-section-narrative');
      var beachGoalChain=functionSection.querySelector('.wc-dept-goal-chain');
      if(beachOperationsNarrative&&beachGoalChain) beachOperationsNarrative.insertAdjacentElement('afterend',beachGoalChain);
      // Beach Renourishment is a funding program, not a department: its own
      // popup carries no department goal, challenges, or core services.
      var requestedOffice='';
      try{requestedOffice=new URLSearchParams(window.location.search).get('office')||'';}catch(e){}
      if(requestedOffice==='beach-renourishment'&&beachGoalChain) beachGoalChain.remove();
      // Beach Tram's own view: the goal and challenge sit directly under the
      // tram's statement of function, and only the
      // tram's own core service -- moving visitors to the beach -- is shown.
      if(requestedOffice==='beach-tram'&&beachGoalChain){
        var tramSection=document.getElementById('beach-tram');
        var tramNarrative=tramSection&&tramSection.querySelector('.tourism-admin-section-narrative');
        if(tramNarrative) tramNarrative.insertAdjacentElement('afterend',beachGoalChain);
        beachGoalChain.querySelectorAll('.wc-dept-service-block').forEach(function(block){
          var heading=block.querySelector('h3');
          if(!heading||!/move visitors/i.test(heading.textContent)) block.remove();
        });
      }
    }
    // These two page-specific summary boxes belong with the introductory
    // narrative, not beside the page title or in the media rail. Place them
    // immediately after the Statement of Function copy and before the
    // Department Goal, Services & Objectives section.
    var statementCallout=key==='mosquito control'
      ? document.querySelector('.mosquito-tax-card')
      : (key==='engineering department'?document.querySelector('.wc-savings-card'):null);
    var servicesLabel=functionSection.querySelector('.wc-dept-services-label');
    if(statementCallout&&servicesLabel){
      statementCallout.classList.add('wc-dept-statement-callout');
      servicesLabel.insertAdjacentElement('beforebegin',statementCallout);
      if(key==='mosquito control'){
        var mosquitoReconcileNote=document.getElementById('mosquito-budget-reconcile-note');
        if(mosquitoReconcileNote) statementCallout.insertAdjacentElement('afterend',mosquitoReconcileNote);
      }
    }

    var name=title.textContent.trim();
    // Lifeguard services share their page's expense rows with beach safety,
    // which has its own page (Tourism Beach Safety).
    if(isLifeguardProgram) expenses=expenses.filter(function(row){return normalize(row.Dept_Name)==='south walton fire lifeguard services';});
    hideSourceTables(functionSection);
    if(combinedOffices) prepareCombinedOffices(combinedOffices);
    var utilityMount=key==='building construction and maintenance'&&document.getElementById('department-building-construction-tables');
    if(utilityMount) utilityMount.remove();
    addSourceTotals(0);
    publishLedgers({
      budget:budgetLedger(document.getElementById('department-expense-table'),name,expenses),
      graph:graphLedger(expenses,name),
      capital:isProgramPage?null:capitalLedger(expenses,'department'),
      contracts:isProgramPage?null:contractsLedger(expenses,'department'),
      whoPays:isProgramPage?null:whoPaysLedger(revenues,key),
      directorHtml:!isProgramPage&&sum(staffing,'2027')>0?departmentDirectorHtml(key):'',
      mapHtml:isLifeguardProgram?'<a class="wc-lifeguard-summary-map" href="https://www.google.com/maps/d/viewer?mid=1cEvWmwqVy53RIwJ43HT4ein3KUw" target="_blank" rel="noopener noreferrer" aria-label="Open Walton County lifeguard map"><iframe data-deferred-src="https://www.google.com/maps/d/embed?mid=1cEvWmwqVy53RIwJ43HT4ein3KUw&amp;ehbc=2E312F" title="Walton County Lifeguard Locations Map" loading="lazy" tabindex="-1"></iframe><span>Open Walton County Map</span></a>':''
    });
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){setTimeout(render,0);},{once:true});
  else setTimeout(render,0);
})();
