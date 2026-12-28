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
    return '<p class="wc-profile-snapshot-director"><span>'+escapeHtml(director.title)+'</span><strong>'+escapeHtml(director.name)+'</strong></p>';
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
  // Expenditures Summary header: the Personnel & Operating budget (no
  // capital) is the large figure, matching the Board Department Budgets
  // explorer, with its change from FY 2026 inline beside it. Departments
  // with capital get a second line directly under it in the same type --
  // Capital Outlay and its own change -- so a capital-driven increase
  // doesn't read as an operating increase. Capital also gets a bar below
  // (withCapitalBar), which carries its tooltip. Each line gets a small label
  // only when both are shown.
  function expenditureTotalHtml(ops,opsPrior,cap,capPrior){
    function line(amount,prior,label,extraClass){
      var change=amount-prior;
      var changeText=!prior&&amount?'New in FY 2027':change===0?'Unchanged':(change>0?'+':'−')+compactMoney(Math.abs(change))+(prior?' ('+Math.abs(change/prior*100).toFixed(1)+'%)':'');
      var showFrom=prior&&change!==0;
      return '<div class="wc-profile-snapshot-total wc-profile-operating-total'+(extraClass?' '+extraClass:'')+'">'+
        (label?'<span class="wc-profile-expense-line-label">'+label+'</span>':'')+
        '<strong title="'+escapeHtml(money(amount))+'">'+compactMoney(amount)+'</strong>'+
        '<small class="wc-profile-snapshot-change-line '+(change>0&&prior?'is-up':change<0?'is-down':'')+'">'+changeText+(showFrom?' <span>from FY 2026</span>':'')+'</small></div>';
    }
    if(!cap) return line(ops,opsPrior,'','');
    return line(ops,opsPrior,'Personnel &amp; Operating','')+line(cap,capPrior||0,'Capital Outlay','wc-profile-capital-total');
  }
  // Expenditures Summary bars: Capital Outlay gets its own bar (with its
  // tooltip) after the operating groups, and every bar is scaled against
  // operating + capital so the bars compare on one scale.
  function withCapitalBar(groups,total,capitalGroup){
    if(!capitalGroup||!capitalGroup.amount||groups.some(function(item){return /capital outlay/i.test(item.label);})) return {groups:groups,total:total};
    return {groups:groups.concat([capitalGroup]),total:total+capitalGroup.amount};
  }
  function sum(rows,field){return (rows||[]).reduce(function(total,row){return total+(Number(row[field])||0);},0);}

  // --- Trial-page adaptation (not in the reference repo) -----------------
  // In the reference site, nav.js itself wraps the four standard
  // department mounts (#department-expense-table etc.) in question-led
  // <details class="wc-department-question"> disclosures before this
  // script runs, and groups them in a <section class="wc-department-
  // questions">. This repo's assets/js/nav.js intentionally is NOT modified
  // for this one-page trial, so it never creates that structure. Without
  // it, configureExistingQuestion() below would find nothing to configure
  // and the "Citizen questions" accordion (cost-in-context calculators,
  // who-pays sheet, accountability copy, etc.) would end up empty. This
  // helper reproduces just that wrapping step, scoped to this file, so the
  // rest of department-services.js -- ported unchanged from the reference
  // repo -- gets the DOM shape it expects. Idempotent (checks for an
  // existing .wc-department-question ancestor) so it's safe to call from
  // every render() retry.
  var DEPARTMENT_QUESTION_COPY={
    'department-expense-table':['What does this service cost?','Complete FY 2027 cost by category, with history and account-level detail'],
    'department-revenue-table':['How is this service funded?','Funding sources, including whether property taxes support this department'],
    'department-staffing-table':['Who does the work?','Authorized positions, staffing changes, and personnel detail']
  };
  // Our repo's own arrangeDepartmentFinancialDashboard() (assets/
  // budget-data.js) always groups #department-expense-table etc. into a
  // <section class="wc-department-financial-grid"> -- the reference
  // repo's version of that function skips building this grid whenever a
  // mount already sits inside .wc-department-question (because nav.js
  // wraps mounts before that function ever runs there). Since our nav.js
  // isn't being touched, this grid gets built first on this page too;
  // unwrap it before applying the disclosure wrapping below so the
  // resulting "Citizen questions" group ends up a direct, unnested
  // section under main#content instead of trapped inside a stray
  // 2-column grid wrapper built for a layout this feature replaces.
  function unwrapDepartmentFinancialGrid(){
    var grid=document.querySelector('.wc-department-financial-grid');
    if(!grid||!grid.parentNode) return;
    while(grid.firstChild) grid.parentNode.insertBefore(grid.firstChild,grid);
    grid.parentNode.removeChild(grid);
  }
  function ensureDepartmentQuestionDisclosures(){
    unwrapDepartmentFinancialGrid();
    Object.keys(DEPARTMENT_QUESTION_COPY).forEach(function(id){
      var mount=document.getElementById(id);
      if(!mount||mount.closest('.wc-department-question')) return;
      var copy=DEPARTMENT_QUESTION_COPY[id];
      var details=document.createElement('details');
      details.className='wc-simple-disclosure wc-department-question';
      var summary=document.createElement('summary');
      var summaryCopy=document.createElement('span');
      summaryCopy.className='wc-simple-disclosure-summary';
      summaryCopy.textContent=copy[0];
      var note=document.createElement('small');
      note.textContent=copy[1];
      summaryCopy.appendChild(note);
      summary.appendChild(summaryCopy);
      var body=document.createElement('div');
      body.className='wc-simple-disclosure-body';
      mount.parentNode.insertBefore(details,mount);
      details.appendChild(summary);
      details.appendChild(body);
      body.appendChild(mount);
    });
    var orderedQuestionIds=['department-expense-table','department-revenue-table','department-staffing-table'];
    var orderedQuestions=orderedQuestionIds.map(function(id){
      var mount=document.getElementById(id);
      return mount?mount.closest('.wc-department-question'):null;
    }).filter(Boolean);
    if(orderedQuestions.length){
      var questionGroup=orderedQuestions[0].closest('.wc-department-questions');
      if(!questionGroup){
        questionGroup=document.createElement('section');
        questionGroup.className='wc-department-questions';
        questionGroup.setAttribute('aria-label','Department budget questions');
        orderedQuestions[0].parentNode.insertBefore(questionGroup,orderedQuestions[0]);
      }
      orderedQuestions.forEach(function(question){questionGroup.appendChild(question);});
    }
  }
  // --- end trial-page adaptation ------------------------------------------

  // Department Snapshot's "View Budget Graph": Personnel/Operating/Capital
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
  function bindSnapshotBudgetGraph(button,expenses,staffing,deptKey,deptLabel){
    button.addEventListener('click',function(){
      if(!window.WCBudgetData||typeof window.WCBudgetData.openBudgetDetailPanel!=='function') return;
      var showCombinedTotal=/tax collector/i.test(String(deptLabel||''));
      var canvasId='wc-snapshot-chart-'+Math.random().toString(36).slice(2);
      var chartHtml='<div class="wc-snapshot-chart-layout"><div class="wc-snapshot-chart-wrap"><canvas id="'+canvasId+'"></canvas></div>'+
        '<div class="wc-snapshot-chart-legend" id="'+canvasId+'-legend" aria-label="Chart series"></div></div>'+
        '<p class="wc-snapshot-chart-note">'+(showCombinedTotal?'Total spending by fiscal year.':'Personnel, operating, and capital spending by fiscal year.')+' Earlier years are actuals, FY 2026 is the adopted budget, and FY 2027 is the final budget.</p>';
      var body=window.WCBudgetData.openBudgetDetailPanel(button,{title:'Budget Graph',kicker:deptLabel,bodyClassName:'wc-snapshot-chart-body',html:chartHtml});
      ensureChartJs().then(function(){
        renderSnapshotChart(document.getElementById(canvasId),document.getElementById(canvasId+'-legend'),expenses,showCombinedTotal);
      }).catch(function(){
        if(body) body.insertAdjacentHTML('beforeend','<p class="wc-data-error">Unable to load the chart.</p>');
      });
    });
  }
  function bindSnapshotWhoPaysSheet(button,html,departmentLabel){
    button.addEventListener('click',function(){
      if(!window.WCBudgetData||typeof window.WCBudgetData.openBudgetDetailPanel!=='function') return;
      // No bodyClassName here (unlike the reference repo's wc-who-pays-sheet-
      // body, which capped this table's width at 1120px, narrower than
      // every other snapshot popup) -- matches the Budget Ledger
      // and every other popup's full modal width.
      window.WCBudgetData.openBudgetDetailPanel(button,{title:'Who Pays Ledger',kicker:departmentLabel||'',html:html||'<div class="wc-data-empty">No dedicated funding sources are listed for this department.</div>'});
    });
  }
  // "View Personnel Ledger" on the Position Summary card: rather than
  // duplicating the ledger's own popup content through openBudgetDetailPanel
  // (like the other snapshot buttons do), this just clicks the real
  // "Staffing and Cost by Position" trigger that budget-data.js already
  // rendered inside #department-staffing-table -- that mount gets
  // physically relocated into this same Department Snapshot section later
  // in render() (see the staffingMount/snapshot.appendChild below), so its
  // trigger is on-page and clickable by the time a user could actually
  // click this button. Reusing the real trigger (instead of re-deriving
  // the detail HTML here) keeps this button, the inline trigger, and the
  // shared budget-detail modal's aria-expanded state all in sync through
  // budget-data.js's own single delegated click handler.
  function bindSnapshotPersonnelLedgerTrigger(button){
    button.addEventListener('click',function(){
      var mount=document.getElementById('department-staffing-table');
      var trigger=mount&&mount.querySelector('.wc-view-budget-lines-toggle[data-target]');
      if(trigger){trigger.click();return;}
      if(mount) mount.scrollIntoView({behavior:'smooth',block:'start'});
    });
  }
  function bindSnapshotRevenueSheet(button,mount,departmentLabel){
    button.addEventListener('click',function(){
      if(!window.WCBudgetData||typeof window.WCBudgetData.openBudgetDetailPanel!=='function') return;
      var detail=mount&&mount.querySelector('.wc-budget-lines-detail');
      var html=detail?detail.innerHTML:'<div class="wc-data-empty">No revenue budget detail is available for this department.</div>';
      window.WCBudgetData.openBudgetDetailPanel(button,{title:'Revenue Budget Ledger',kicker:departmentLabel||'',html:html});
    });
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
  function bindSnapshotOperatingBudgetSheet(button,mount,departmentLabel,expenses){
    button.addEventListener('click',function(){
      if(!window.WCBudgetData||typeof window.WCBudgetData.openBudgetDetailPanel!=='function') return;
      var detail=mount&&mount.querySelector('.wc-budget-lines-detail');
      var html='<div class="wc-data-empty">No budget detail is available for this department.</div>';
      if(detail){
        var operatingDetail=detail.cloneNode(true);
        // The Budget Ledger is the complete expenditure view. Keep every
        // category assigned to the department. Capital is represented by
        // one total here because its itemized requests already have a
        // dedicated Capital Investments popup beside this ledger.
        addBudgetTotals(operatingDetail);
        consolidateCapitalBudgetRows(operatingDetail);
        var showOfficeSubtotals=!/^(planning|code compliance)$/i.test(departmentLabel);
        html=(showOfficeSubtotals?officeSubtotalsHtml(expenses):'')+operatingDetail.innerHTML;
      }
      window.WCBudgetData.openBudgetDetailPanel(button,{title:'Budget Ledger',kicker:departmentLabel||'',bodyClassName:'wc-department-budget-ledger-body',html:html});
    });
  }
  function bindSnapshotInformationSheet(button,sheetTitle,html,departmentLabel,bodyClassName){
    button.addEventListener('click',function(){
      if(!window.WCBudgetData||typeof window.WCBudgetData.openBudgetDetailPanel!=='function') return;
      window.WCBudgetData.openBudgetDetailPanel(button,{title:sheetTitle,kicker:departmentLabel||'',bodyClassName:bodyClassName||'',html:html});
    });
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
      var totalFirst=showGrowth?datasets.reduce(function(sum,d){return sum+(Number(d.data[baseIndex])||0);},0):0;
      var totalLast=datasets.reduce(function(sum,d){return sum+(Number(d.data[d.data.length-1])||0);},0);
      var growthSummary=showGrowth&&totalFirst?'<span class="wc-snapshot-growth-total">Total '+growthLabel(totalFirst,totalLast)+' since FY '+baseYear+'</span>':'';
      legendEl.innerHTML=growthSummary+datasets.map(function(dataset,index){return '<button type="button" class="wc-snapshot-chart-legend-item" data-legend-index="'+index+'"><i style="background:'+dataset.borderColor+'"></i>'+escapeHtml(dataset.label)+'</button>';}).join('');
      legendEl.querySelectorAll('.wc-snapshot-chart-legend-item').forEach(function(item,index){
        item.addEventListener('click',function(){
          isolatedIndex=isolatedIndex===index?-1:index;
          applyIsolation();
        });
      });
    }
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

  var QUESTION_ICONS={
    cost:'<circle cx="12" cy="12" r="9"/><path d="M15 8.5c-.6-.9-1.6-1.5-3-1.5-1.7 0-3 1-3 2.5s1.3 2.5 3 2.5 3 1 3 2.5-1.3 2.5-3 2.5c-1.4 0-2.4-.6-3-1.5M12 5v14"/>',
    capital:'<path d="M4 21V8h16v13M2 21h20M7 8V4h10v4M8 13h3M13 13h3M8 17h3M13 17h3"/>',
    contracts:'<path d="M7 3h10v4H7zM5 7h14v14H5zM8 12h8M8 16h5M9 5h6"/>',
    funding:'<path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 18h18M2 7l10-4 10 4v3H2z"/>',
    services:'<path d="M9 5h6M9 3h6v4H9zM7 5H5v16h14V5h-2M8 12l2 2 5-5M8 18h8"/>',
    added:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    collaborate:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-4 2-7 5-7s5 3 5 7M13 15c1-1.2 2.3-1.8 4-1.8 2.7 0 4.5 2.7 4.5 6.8M11 10l3-1"/>',
    accountable:'<path d="M4 18l5-5 4 3 7-9M15 7h5v5"/>',
    staffing:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-4 2.5-7 6-7s6 3 6 7M14 14c3.5 0 6 2.3 6 6"/>',
    changing:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
    challenges:'<path d="M12 3 2.5 20h19zM12 9v5M12 18h.01"/>',
    snapshot:'<path d="M3 10h18M5 10V20M9 10V20M15 10V20M19 10V20M3 20h18M2 7l10-4 10 4v3H2z"/>'
  };
  function icon(nameOrPath){var content=QUESTION_ICONS[nameOrPath]||'<path d="'+escapeHtml(nameOrPath)+'"/>';return '<span class="wc-profile-question-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+content+'</svg></span>';}
  function question(label,body,path,className){
    var details=document.createElement('details');
    details.className='wc-simple-disclosure wc-department-question wc-profile-question'+(className?' '+className:'');
    details.innerHTML='<summary>'+icon(path||'M5 12h14M12 5v14')+'<span class="wc-simple-disclosure-summary"><b>'+escapeHtml(label)+'</b></span></summary><div class="wc-simple-disclosure-body">'+body+'</div>';
    return details;
  }
  function configureExistingQuestion(id,label,path){
    var mount=document.getElementById(id);
    var details=mount&&mount.closest('.wc-department-question');
    if(!details) return null;
    details.classList.add('wc-profile-question');
    var summary=details.querySelector(':scope>summary');
    if(summary) summary.innerHTML=icon(path)+'<span class="wc-simple-disclosure-summary"><b>'+escapeHtml(label)+'</b></span>';
    return details;
  }
  document.addEventListener('click',function(event){
    var button=event.target.closest('.wc-profile-fund-prior-toggle');
    if(!button) return;
    var sheet=button.closest('.wc-profile-fund-sheet-wrap');
    if(!sheet) return;
    var expanded=button.getAttribute('aria-expanded')==='true';
    button.setAttribute('aria-expanded',String(!expanded));
    button.textContent=expanded?'View Prior Years':'Hide Prior Years';
    sheet.classList.toggle('show-prior-years',!expanded);
  });
  function financeStat(label,amount,prior,total){
    var change=amount-prior;
    var pct=prior?change/prior*100:0;
    var pctText=prior?(pct>0?'+':'')+pct.toFixed(1)+'%':amount?'New':'0.0%';
    var direction=change>0?'Increasing':change<0?'Decreasing':'Unchanged';
    var trendClass=change>0?'is-up':change===0?'is-flat':'is-down';
    return '<article class="wc-profile-finance-stat"><span>'+escapeHtml(label)+'</span><div class="wc-profile-finance-main"><strong>'+money(amount)+'</strong><div class="wc-profile-finance-change '+trendClass+'"><em>'+direction+'</em>'+(change?(change>0?'+':'−')+money(Math.abs(change)):'$0')+'</div><div class="wc-profile-finance-percent '+trendClass+'">'+pctText+'</div></div><small>'+(total?((amount/total)*100).toFixed(1):'0.0')+'% of total</small></article>';
  }
  function costContextValue(label,value,id,explanation){
    return '<div><div class="wc-profile-context-label"><span>'+escapeHtml(label)+'</span><span class="wc-profile-context-tooltip"><button type="button" aria-label="How '+escapeHtml(label.toLowerCase())+' is calculated" aria-describedby="'+id+'">i</button><span class="wc-profile-context-tooltip-text" id="'+id+'" role="tooltip">'+escapeHtml(explanation)+'</span></span></div><strong>'+value+'</strong></div>';
  }
  var SNAPSHOT_TOOLTIPS={
    'Personnel Services':'Covers employee compensation and benefits, including salaries, overtime, weekend and holiday pay, seasonal workers, FICA, Florida Retirement System (FRS) contributions, health insurance, workers’ compensation, life insurance, and paid leave buybacks.',
    'Operating Expenditures':'Covers the day-to-day costs of providing County services, including utilities, fuel, maintenance, software, office supplies, communications, training, and other routine operating expenses. Contractual services and internal service charges are shown as their own lines below.',
    'Contractual Services':'Covers payments made under an identified contract or service agreement, such as professional services, engineering, legal, auditing, IT services, and other outside vendor services.',
    'Indirect Admin Allocation':'General Fund cost allocation for centralized administrative services provided to this special revenue fund.',
    'Capital Outlay':'Covers major investments in long-term County assets, including vehicles, machinery and equipment, technology systems, buildings, facility improvements, roads, drainage, parks, and other infrastructure projects.',
    'Interfund Transfer':'Covers transfers of this fund’s resources to other County funds, such as intergovernmental transfers funded by the Small County Surtax.',
    'General Government Taxes':'Ad valorem, tourist development, sales surtax, fuel taxes, and other locally levied taxes.',
    'Intergovernmental Revenues':'Grants, shared revenues, and payments received from federal, state, or other governmental sources.',
    'Charges for Services':'Fees charged for specific County services provided to residents, businesses, or other users.',
    'Permits Fees and Special Assessments':'Revenue from permits, licenses, regulatory fees, and special assessments.',
    'Permits, Fees, and Special Assessments':'Revenue from permits, licenses, regulatory fees, and special assessments.',
    'Miscellaneous Revenue':'Interest earnings, reimbursements, donations, and other revenue not classified elsewhere.',
    'Other Sources':'Transfers in, accumulated resources, debt proceeds, and other non-recurring funding sources.',
    'Judgments, Fines and Forfeits':'Revenue from judgments, fines, penalties, and forfeitures.'
  };
  function snapshotTooltip(label){var message=SNAPSHOT_TOOLTIPS[label];return message?'<button type="button" class="wc-budget-line-tooltip-anchor" aria-label="'+escapeHtml(label)+' information" data-wc-tooltip="'+escapeHtml(message)+'">i</button>':'';}
  function bindSnapshotTooltips(container){
    container.querySelectorAll('.wc-budget-line-tooltip-anchor').forEach(function(anchor){
      if(anchor.getAttribute('data-wc-tooltip-bound')==='true') return;
      function show(){var bubble=document.querySelector('.wc-budget-line-tooltip-bubble');if(!bubble){bubble=document.createElement('div');bubble.className='wc-budget-line-tooltip-bubble';bubble.setAttribute('role','tooltip');document.body.appendChild(bubble);}bubble.textContent=anchor.getAttribute('data-wc-tooltip')||'';bubble.classList.add('is-visible');var rect=anchor.getBoundingClientRect();var width=window.innerWidth<=600?Math.max(220,window.innerWidth-32):Math.min(320,window.innerWidth-32);var left=Math.max(16,Math.min(rect.left+rect.width/2-width/2,window.innerWidth-width-16));bubble.style.setProperty('width',width+'px','important');bubble.style.setProperty('left',left+'px','important');bubble.style.setProperty('top',(rect.bottom+8)+'px','important');if(rect.bottom+8+bubble.offsetHeight>window.innerHeight-16) bubble.style.setProperty('top',Math.max(16,rect.top-bubble.offsetHeight-8)+'px','important');}
      function hide(){var bubble=document.querySelector('.wc-budget-line-tooltip-bubble');if(bubble) bubble.classList.remove('is-visible');}
      anchor.addEventListener('mouseenter',show);anchor.addEventListener('focus',show);anchor.addEventListener('mouseleave',hide);anchor.addEventListener('blur',hide);anchor.setAttribute('data-wc-tooltip-bound','true');
    });
  }
  // Shared by both render()'s full department-snapshot cards and
  // renderIndependentOfficeSnapshot()'s constitutional-officer/autonomous-
  // entity cards, so the row markup (tooltip anchor, share track, delta
  // pill, one-time/recurring marker) stays identical across both.
  function snapshotDeltaFromRenderedChange(renderedChange){
    var match=renderedChange.text.match(/([+\-−])?\$([0-9,]+)/);
    if(!match) return null;
    var parsed=Number(match[2].replace(/,/g,''))||0;
    return (match[1]==='-'||match[1]==='−')?-parsed:parsed;
  }
  function snapshotDeltaRow(label,amount,total,prior,isOneTime,sublines,renderedChange){
    var share=total?Math.max(0,amount/total*100):0;
    var delta=renderedChange?snapshotDeltaFromRenderedChange(renderedChange):(prior?amount-prior:null);
    var pill='';
    if(delta===null){
      pill='';
    }else if(delta===0){
      pill='<span class="wc-profile-snapshot-delta is-flat">$0</span>';
    }else{
      pill='<span class="wc-profile-snapshot-delta '+(delta>0?'is-up':'is-down')+'">'+(delta>0?'+':'−')+compactMoney(Math.abs(delta))+'</span>';
    }
    var sublinesHtml=sublines&&sublines.length?'<div class="wc-finance-card-sublines">'+sublines.map(function(item){return '<div class="wc-finance-card-subline"><span>'+escapeHtml(item.label)+'</span><strong>'+compactMoney(item.amount)+'</strong></div>';}).join('')+'</div>':'';
    return '<div class="wc-profile-snapshot-row"><div class="wc-profile-snapshot-row-main"><span class="wc-budget-line-tooltip-label wc-profile-snapshot-row-name">'+escapeHtml(label)+snapshotTooltip(label)+'</span><i class="wc-profile-snapshot-row-track'+(isOneTime?' is-one-time':'')+'" aria-hidden="true"><b style="width:'+Math.min(100,share).toFixed(1)+'%"></b></i>'+sublinesHtml+'</div><strong class="wc-profile-snapshot-row-amount">'+compactMoney(amount)+'</strong>'+pill+'</div>';
  }
  // Capital Outlay remains available through the Capital Investments view,
  // but is intentionally omitted from the Expenditures Summary card.
  function departmentFundingBuckets(rows){
    var buckets={};
    function add(label,amount,explanation){
      if(!buckets[label]) buckets[label]={label:label,amount:0,explanation:explanation};
      buckets[label].amount+=Math.abs(Number(amount)||0);
    }
    (rows||[]).forEach(function(row){
      var name=String(row.Revenue_Name||'');
      var type=String(row.Revenue_Type||'');
      var amount=row.FY2027_Proposed;
      if(/ad valorem taxes/i.test(name)) return;
      if(/tourist development|tdc public safety/i.test(name)) add('Visitor-funded revenue',amount,'Tourist Development Tax and related reimbursements are supported by taxes collected from short-term lodging stays.');
      else if(/local government 1\/2 cent sales tax|discretionary sales surtax/i.test(name)) add('Sales-tax revenue',amount,'Assigned local sales-tax revenue. Sales taxes are paid through taxable purchases made by residents and visitors.');
      else if(/fuel tax/i.test(name)) add('Fuel-tax revenue',amount,'Constitutional, county, municipal, voted, or local-option fuel taxes assigned to this department.');
      else if(/permits fees|charges for services|fines and forfeits/i.test(type)||/fees?|charges?|fines?|rentals?/i.test(name)) add('Fees and service charges',amount,'Fees, permits, fines, rentals, or service charges paid by users of a regulated activity or County service.');
      else if(/grant/i.test(name)) add('Grant funding',amount,'State or federal grant revenue assigned to this department.');
      else if(/interfund group transfer|balance brought forward/i.test(name)||/other sources/i.test(type)) add('Transfers and prior resources',amount,'Transfers from another County fund or accumulated resources carried forward for an authorized use.');
      else if(/indirect administrative fees/i.test(name)) add('Internal administrative fees',amount,'Charges allocated to other County funds for central administrative support.');
      else if(/intergovernmental revenues/i.test(type)) add('State and shared revenue',amount,'State-shared or other intergovernmental revenue assigned to this department.');
      else add('Other non-property revenue',amount,'Other assigned revenue that does not come from ad valorem property taxes.');
    });
    return Object.keys(buckets).map(function(label){return buckets[label];}).filter(function(item){return item.amount>0;}).sort(function(a,b){return b.amount-a.amount;});
  }
  function fundingPayerSummary(rows,key){
    var summary=WCFundingSources.summarize(rows,key);
    if(!summary.rows.length)return '';
    var property=summary.rows.filter(function(r){return /^(Property taxes|Property-tax transfer)$/.test(r.source);}).reduce(function(s,r){return s+r.amount;},0);
    var example=property>0&&key!=='mosquito control'?'<p class="wc-profile-payer-source"><strong>Illustrative homeowner contribution:</strong> '+(((250000-51411)*3.25/1000)*property/151592125).toLocaleString('en-US',{style:'currency',currency:'USD'})+' of an example home’s $645.41 annual County operating tax is allocated here. Example: $250,000 assessed value less $51,411 homestead exemption; $198,589 taxable at 3.2500 County mills. Not an average bill or full service cost; excludes other taxing authorities. See the Allocation tab under Property Taxes in the Revenue Budget.</p>':'';
    return '<div class="wc-data-table-scroll wc-profile-who-pays-sheet"><table class="wc-data-table"><thead><tr><th>Funding Source</th><th class="wc-num">FY 2027 Final</th><th>Who Contributes</th><th>How to Read This</th></tr></thead><tbody>'+summary.rows.map(function(item){return '<tr><td><strong>'+escapeHtml(item.source)+'</strong></td><td class="wc-num">'+money(item.amount)+'</td><td>'+escapeHtml(item.payer)+'</td><td>'+escapeHtml(item.detail)+'</td></tr>';}).join('')+'<tr class="wc-table-total-row"><td>Total Assigned Revenue and Other Resources</td><td class="wc-num">'+money(summary.total)+'</td><td colspan="2"></td></tr></tbody></table></div>'+example;
  }
  function retainBudgetRows(root,allowed){
    root.querySelectorAll('tbody tr').forEach(function(row){
      if(row.classList.contains('wc-table-total-row')){row.remove();return;}
      var cell=row.querySelector('.wc-category-column')||row.cells[0];
      var category=normalize(cell&&cell.textContent);
      if(row.classList.contains('wc-table-subtotal-row')) category=category.replace(/\s+subtotal$/,'');
      if(!allowed(category)) row.remove();
    });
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
  function enhanceFinanceSheets(expenseQuestion,revenueQuestion,capitalQuestion,attempt){
    attempt=attempt||0;
    var expenseMount=document.getElementById('department-expense-table');
    var button=expenseMount&&expenseMount.querySelector('.wc-view-budget-lines-toggle');
    var detail=button&&document.getElementById(button.dataset.target);
    if(!expenseMount||!button||!detail){if(attempt<40) window.setTimeout(function(){enhanceFinanceSheets(expenseQuestion,revenueQuestion,capitalQuestion,attempt+1);},75);return;}
    if(expenseMount.dataset.profileEnhanced==='true') return;
    expenseMount.dataset.profileEnhanced='true';expenseMount.classList.add('wc-profile-finance-enhanced');
    button.dataset.closedLabel='View Budget Ledger';button.dataset.openLabel='Hide Budget Ledger';button.textContent='View Budget Ledger';
    var capitalDetail=detail.cloneNode(true);capitalDetail.id=detail.id+'-capital';capitalDetail.hidden=true;
    retainBudgetRows(capitalDetail,function(category){return category==='capital outlay';});
    capitalDetail.querySelectorAll('.wc-budget-line-zero-current').forEach(function(row){row.classList.remove('wc-budget-line-zero-current');});
    addBudgetTotals(detail);addBudgetTotals(capitalDetail);
    var changeLinks=document.querySelector('[data-profile-change-sheet-links]');
    if(changeLinks){
      changeLinks.innerHTML='<button type="button" class="wc-view-budget-lines-toggle" data-target="'+escapeHtml(detail.id)+'" data-closed-label="View Budget Ledger" data-open-label="Hide Budget Ledger" aria-expanded="false">View Budget Ledger</button><button type="button" class="wc-view-budget-lines-toggle" data-target="'+escapeHtml(capitalDetail.id)+'" data-closed-label="View Capital Budget Ledger" data-open-label="Hide Capital Budget Ledger" aria-expanded="false">View Capital Budget Ledger</button>';
      changeLinks.insertAdjacentElement('afterend',capitalDetail);
    }
    var revenueMount=document.getElementById('department-revenue-table');
    if(revenueMount){revenueMount.classList.add('wc-profile-finance-enhanced');var revenueButton=revenueMount.querySelector('.wc-view-budget-lines-toggle');if(revenueButton){revenueButton.dataset.closedLabel='View Revenue Ledger';revenueButton.dataset.openLabel='Hide Revenue Ledger';revenueButton.textContent='View Revenue Ledger';}}
    var utilityMount=document.getElementById('department-building-construction-tables');
    if(utilityMount&&utilityMount.textContent.trim()){
      utilityMount.classList.add('wc-profile-finance-enhanced');
      var utilityButton=utilityMount.querySelector('.wc-view-budget-lines-toggle');
      if(utilityButton){utilityButton.dataset.closedLabel='View Utilities Ledger';utilityButton.dataset.openLabel='Hide Utilities Ledger';utilityButton.textContent='View Utilities Ledger';}
    }
    document.querySelectorAll('.wc-profile-questions .wc-data-updated-note').forEach(function(note){note.remove();});
  }
  // Shared by the Department Goal, Services & Objectives section (see
  // servicesListHtml in render()), which shows each objective's history
  // and target inline rather than behind a "View context and history"
  // toggle -- this data used to live in its own Citizen Questions
  // accordion entry, since removed.
  var PERFORMANCE_HISTORY_COLUMNS=[['2022','Actual_2022'],['2023','Actual_2023'],['2024','Actual_2024'],['2025','Actual_2025'],['Current projection','Projected_2026']];

  // Constitutional Officers and Autonomous Entities pages (Sheriff, Tax
  // Collector, Property Appraiser, Clerk of Courts, State Attorney, etc.)
  // have no SERVICES[] entry -- there's no "core services" list or
  // challenge copy written for them -- so they can't run through render()'s
  // full department-profile flow below, which bails at "if(!services)
  // return;". This builds just the Department Snapshot cards (the same
  // Expenditures/Revenue/Position card markup, buttons, and tooltips
  // render() builds for a regular department) without the Statement of
  // Function / services list / challenge-grid content that depends on
  // SERVICES data.
  function renderIndependentOfficeSnapshot(title,attempt){
    attempt=attempt||0;
    if(document.querySelector('.wc-board-department-profile')) return;
    var expenseMount=document.getElementById('department-expense-table');
    var revenueMount=document.getElementById('department-revenue-table');
    var staffingMount=document.getElementById('department-staffing-table');
    if((!expenseMount||!expenseMount.querySelector('.wc-finance-card'))&&attempt<60){window.setTimeout(function(){renderIndependentOfficeSnapshot(title,attempt+1);},80);return;}

    var key=canonicalDepartmentKey(normalize(title.textContent));
    var isSheriffOffice=key==='sheriff'||key==='sheriff s office';
    var isBoardCommissioners=normalize(title.textContent)==='board of county commissioners';
    var isBoardGrantRow=function(row){return isBoardCommissioners&&/grant|\baid\b/i.test(String(row.Object_Type||''));};
    var isCapitalCombinedOfficer=/clerk of court|property appraiser|supervisor of elections/i.test(title.textContent);
    var isTaxCollector=/tax collector/i.test(title.textContent);
    var isAutonomousEntity=normalize((document.querySelector('.page-eyebrow')||{}).textContent)==='autonomous entities';
    var keepCapitalInSummary=isSheriffOffice||isBoardCommissioners||isCapitalCombinedOfficer;
    var expenses=window.WCBudgetData.getDepartmentExpenses(title.textContent.trim())||[];
    if(isBoardCommissioners&&typeof window.WCBudgetData.getBccOtherUsesContingencyExpenses==='function'){
      expenses=expenses.concat(window.WCBudgetData.getBccOtherUsesContingencyExpenses()||[]);
    }
    var revenues=window.WCBudgetData.getDepartmentRevenues(title.textContent.trim())||[];
    var staffing=window.WCBudgetData.getDepartmentStaffing(title.textContent.trim())||[];
    function amountFromText(value){var text=String(value||'').replace(/[^0-9.\-]/g,'');return Number(text)||0;}
    function rowsFromCard(mount){
      return Array.prototype.map.call(mount?mount.querySelectorAll('.wc-finance-card-row'):[],function(row){
        var name=row.querySelector('.wc-finance-card-row-head strong');
        var amount=row.querySelector('.wc-finance-card-amount');
        var change=row.querySelector('.wc-finance-card-change');
        return {label:name?name.childNodes[0].textContent.trim():'Budget category',amount:amountFromText(amount&&amount.textContent),renderedChange:change&&change.textContent.trim()?{text:change.textContent.trim()}:null};
      }).filter(function(item){return item.amount!==0;});
    }
    var isInternalServiceChargeRow=function(row){return String(row.Object_Code||'').trim()==='549006';};
    var isContractualServiceRow=function(row){return row.Object_Type==='Operating Expenditures'&&String(row.Contract_Status||'').trim()!==''&&!isInternalServiceChargeRow(row);};
    var isPlainOperatingRow=function(row){return (row.Object_Type==='Operating Expenditures'&&!isContractualServiceRow(row)&&!isInternalServiceChargeRow(row))||isBoardGrantRow(row);};
    var snapshotExpenseGroups=[
      {label:'Personnel Services',amount:sum(expenses.filter(function(row){return row.Object_Type==='Personnel Services';}),'FY2027_Proposed'),prior:sum(expenses.filter(function(row){return row.Object_Type==='Personnel Services';}),'FY2026_Original_Budget')},
      {label:'Operating Expenditures',amount:sum(expenses.filter(isPlainOperatingRow),'FY2027_Proposed'),prior:sum(expenses.filter(isPlainOperatingRow),'FY2026_Original_Budget')},
      {label:'Contractual Services',amount:sum(expenses.filter(isContractualServiceRow),'FY2027_Proposed'),prior:sum(expenses.filter(isContractualServiceRow),'FY2026_Original_Budget')},
      {label:'Indirect Admin Allocation',amount:sum(expenses.filter(isInternalServiceChargeRow),'FY2027_Proposed'),prior:sum(expenses.filter(isInternalServiceChargeRow),'FY2026_Original_Budget')},
      {label:'Capital Outlay',amount:sum(expenses.filter(function(row){return row.Object_Type==='Capital Outlay';}),'FY2027_Proposed'),prior:sum(expenses.filter(function(row){return row.Object_Type==='Capital Outlay';}),'FY2026_Original_Budget')}
    ].filter(function(item){return item.amount!==0||item.prior!==0;});
    if(isBoardCommissioners){
      var boardPersonnelGroup=snapshotExpenseGroups.find(function(item){return item.label==='Personnel Services';});
      var courtInnovationPersonnel=sum(expenses.filter(function(row){return row.Object_Type==='Personnel Services'&&/^0*1040$/.test(String(row.Project_Code||'').trim());}),'FY2027_Proposed');
      if(boardPersonnelGroup&&courtInnovationPersonnel){boardPersonnelGroup.sublines=[{label:'Board personnel',amount:boardPersonnelGroup.amount-courtInnovationPersonnel},{label:'Court Innovation (Circuit Court in Personnel Ledger)',amount:courtInnovationPersonnel}];}
    }
    if(isCapitalCombinedOfficer||isBoardCommissioners||isAutonomousEntity){
      var additionalExpenseGroups={};
      expenses.filter(function(row){return !isBoardGrantRow(row)&&!/^(personnel services|operating expenditures|capital outlay)$/i.test(String(row.Object_Type||''));}).forEach(function(row){
        var rawLabel=String(row.Object_Type||row.Object_Name||'Other Expenditures').trim()||'Other Expenditures';
        var groupLabel=/supervisor of elections/i.test(title.textContent)&&/other uses|contingenc/i.test(rawLabel+' '+String(row.Object_Name||''))?'Other Uses / Contingency':rawLabel;
        if(!additionalExpenseGroups[groupLabel]) additionalExpenseGroups[groupLabel]={label:groupLabel,amount:0,prior:0};
        additionalExpenseGroups[groupLabel].amount+=Number(row.FY2027_Proposed)||0;
        additionalExpenseGroups[groupLabel].prior+=Number(row.FY2026_Original_Budget)||0;
      });
      Object.keys(additionalExpenseGroups).forEach(function(groupLabel){
        var group=additionalExpenseGroups[groupLabel];
        if(group.amount!==0||group.prior!==0) snapshotExpenseGroups.push(group);
      });
    }
    var originalExpenseRows=document.querySelectorAll('#department-expense-table .wc-finance-card-row');
    snapshotExpenseGroups.forEach(function(item){
      var originalRow=Array.prototype.find.call(originalExpenseRows,function(row){var labelNode=row.querySelector('.wc-budget-line-tooltip-label');var labelText=labelNode&&labelNode.childNodes.length?labelNode.childNodes[0].textContent:labelNode&&labelNode.textContent;return normalize(labelText)===normalize(item.label);});
      var originalChange=originalRow&&originalRow.querySelector('.wc-finance-card-change');
      if(originalChange&&!(isBoardCommissioners&&item.label==='Operating Expenditures'))item.renderedChange={text:originalChange.textContent.trim()};
    });
    if(!snapshotExpenseGroups.length) snapshotExpenseGroups=rowsFromCard(expenseMount).slice(0,4);
    var capitalGroup=snapshotExpenseGroups.find(function(item){return /capital outlay/i.test(item.label);})||null;
    if(isCapitalCombinedOfficer&&!capitalGroup){
      var renderedCapitalGroup=rowsFromCard(expenseMount).find(function(item){return /capital outlay/i.test(item.label);})||null;
      if(renderedCapitalGroup){
        snapshotExpenseGroups.push(renderedCapitalGroup);
        capitalGroup=renderedCapitalGroup;
      }
    }
    if(capitalGroup&&!keepCapitalInSummary) snapshotExpenseGroups=snapshotExpenseGroups.filter(function(item){return item!==capitalGroup;});
    if(keepCapitalInSummary||isAutonomousEntity) capitalGroup=null;
    var budget=snapshotExpenseGroups.reduce(function(total,item){return total+item.amount;},0);
    var priorBudget=snapshotExpenseGroups.reduce(function(total,item){return total+(item.prior||0);},0);
    var budgetChange=budget-priorBudget;

    var snapshotRevenueGroups=[];
    revenues.forEach(function(row){var label=row.Revenue_Type||row.Revenue_Name||'Other Revenue';var item=snapshotRevenueGroups.find(function(entry){return entry.label===label;});if(!item){item={label:label,amount:0};snapshotRevenueGroups.push(item);}item.amount+=Math.abs(Number(row.FY2027_Proposed)||0);});
    snapshotRevenueGroups=snapshotRevenueGroups.filter(function(item){return item.amount>0;}).sort(function(a,b){return b.amount-a.amount;}).slice(0,4);
    if(!snapshotRevenueGroups.length) snapshotRevenueGroups=rowsFromCard(revenueMount).slice(0,4);
    var snapshotRevenueTotal=snapshotRevenueGroups.reduce(function(total,item){return total+item.amount;},0);
    var whoPaysSheetHtml=fundingPayerSummary(revenues,key);

    var fte=sum(staffing,'2027');var priorFte=sum(staffing,'2026');var fteChange=fte-priorFte;
    if(!staffing.length&&staffingMount){var staffingTotal=staffingMount.querySelector('.wc-finance-card-total');fte=amountFromText(staffingTotal&&staffingTotal.textContent);priorFte=fte;fteChange=0;}
    var showStaffingCard=fte>0;
    var requestedPositions=staffing.filter(function(row){return (Number(row['2027'])||0)-(Number(row['2026'])||0)>0;}).map(function(row){return {name:row.Position_Name||'Position',delta:(Number(row['2027'])||0)-(Number(row['2026'])||0)};}).sort(function(a,b){return b.delta-a.delta;});
    var requestedPositionsHtml=requestedPositions.length?'<div class="wc-profile-snapshot-fte-requests"><span class="wc-profile-snapshot-fte-requests-title">Additional FTE requested</span><ul>'+requestedPositions.map(function(item){return '<li><span>'+escapeHtml(item.name)+'</span><strong>+'+item.delta.toLocaleString('en-US',{maximumFractionDigits:2})+' FTE</strong></li>';}).join('')+'</ul></div>':'';
    var capitalAction=(isSheriffOffice||isTaxCollector||isCapitalCombinedOfficer||isAutonomousEntity)?'':'<button type="button" class="wc-profile-snapshot-sheet" data-independent-capital-trigger>View Capital Investments</button>';
    var contractsAction=(isSheriffOffice||isTaxCollector||isCapitalCombinedOfficer||isAutonomousEntity)?'':'<button type="button" class="wc-profile-snapshot-sheet" data-independent-contracts-trigger>View Contractual Services</button>';
    var expenseActions=capitalAction+contractsAction;
    var personnelLedgerAction=(isSheriffOffice||isTaxCollector||isCapitalCombinedOfficer||isAutonomousEntity)?'':'<div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-independent-personnel-ledger-trigger>View Personnel Ledger</button></div>';

    var staffingCardHtml=showStaffingCard?'<article class="wc-profile-snapshot-card wc-profile-snapshot-staffing"><span class="wc-profile-snapshot-kicker">Position Summary</span><div class="wc-profile-snapshot-total"><strong>'+fte.toLocaleString('en-US',{maximumFractionDigits:2})+'</strong><small class="'+(fteChange>0?'is-up':fteChange<0?'is-down':'')+'">'+(fteChange===0?'Unchanged':(fteChange>0?'+':'−')+Math.abs(fteChange).toLocaleString('en-US',{maximumFractionDigits:2})+' FTE')+'</small></div><p class="wc-profile-snapshot-fte-label">Authorized full-time equivalent positions</p><div class="wc-profile-snapshot-fte-compare"><div><span>Prior year</span><strong>'+priorFte.toLocaleString('en-US',{maximumFractionDigits:2})+' FTE</strong></div><i aria-hidden="true">&rarr;</i><div><span>FY 2027</span><strong>'+fte.toLocaleString('en-US',{maximumFractionDigits:2})+' FTE</strong></div></div>'+requestedPositionsHtml+personnelLedgerAction+'</article>':'';

    var snapshot=document.createElement('section');
    snapshot.className='wc-profile-snapshot wc-board-department-profile wc-independent-office-snapshot';
    snapshot.innerHTML='<div class="wc-profile-snapshot-label"><h2 class="wc-profile-section-title">Department Snapshot</h2></div><div class="wc-profile-snapshot-grid'+(showStaffingCard?'':' wc-profile-snapshot-grid--no-staffing')+'">'+
      '<article class="wc-profile-snapshot-card"><div class="wc-profile-snapshot-head"><div><span class="wc-profile-snapshot-kicker">Expenditures Summary</span><div class="wc-profile-snapshot-total"><strong>'+compactMoney(budget)+'</strong><small class="'+(budgetChange>0?'is-up':budgetChange<0?'is-down':'')+'">'+(budgetChange===0?'Unchanged':(budgetChange>0?'+':'−')+compactMoney(Math.abs(budgetChange))+(priorBudget?' ('+Math.abs(budgetChange/priorBudget*100).toFixed(1)+'%)':''))+'</small></div></div></div><div class="wc-profile-snapshot-table">'+snapshotExpenseGroups.map(function(item){return snapshotDeltaRow(item.label,item.amount,budget,null,false,item.sublines,item.renderedChange);}).join('')+'</div><div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-independent-operating-budget-sheet-trigger>View Budget Ledger</button><button type="button" class="wc-profile-snapshot-sheet" data-independent-graph-trigger>View Budget Graph</button>'+expenseActions+'</div></article>'+
      '<article class="wc-profile-snapshot-card"><span class="wc-profile-snapshot-kicker">Revenue Summary</span><div class="wc-profile-snapshot-total"><strong>'+compactMoney(snapshotRevenueTotal)+'</strong></div><div class="wc-profile-snapshot-table">'+(snapshotRevenueGroups.length?snapshotRevenueGroups.map(function(item){return snapshotDeltaRow(item.label,item.amount,snapshotRevenueTotal,null,false,null,item.renderedChange);}).join(''):'<p>No dedicated revenue is listed.</p>')+'</div><div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-independent-who-pays>View Who Pays</button><button type="button" class="wc-profile-snapshot-sheet" data-independent-revenue-sheet-trigger>View Revenue Budget Ledger</button></div></article>'+
      staffingCardHtml+'</div>';

    var narrative=document.getElementById('department-narrative');
    if(narrative) narrative.insertAdjacentElement('afterend',snapshot);else title.insertAdjacentElement('afterend',snapshot);
    if(isSheriffOffice&&narrative){
      var sheriffSlideshow=document.querySelector('#content > .wc-image-card');
      if(sheriffSlideshow) narrative.insertAdjacentElement('afterend',sheriffSlideshow);
    }
    if(isBoardCommissioners&&narrative){
      var commissionerPictures=document.querySelector('#content > .wc-commissioner-cards');
      if(commissionerPictures) narrative.insertAdjacentElement('afterend',commissionerPictures);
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
    [expenseMount,revenueMount,staffingMount].forEach(function(mount){if(mount){mount.classList.add('wc-profile-snapshot-personnel-source');snapshot.appendChild(mount);}});

    bindSnapshotTooltips(snapshot);
    var graphButton=snapshot.querySelector('[data-independent-graph-trigger]');
    if(graphButton) bindSnapshotBudgetGraph(graphButton,expenses,staffing,key,title.textContent.trim());
    var operatingButton=snapshot.querySelector('[data-independent-operating-budget-sheet-trigger]');
    if(operatingButton) bindSnapshotOperatingBudgetSheet(operatingButton,expenseMount,title.textContent.trim(),expenses);
    var capitalButton=snapshot.querySelector('[data-independent-capital-trigger]');
    if(capitalButton){
      var capitalRows=expenses.filter(function(row){return row.Object_Type==='Capital Outlay'&&(Number(row.FY2027_Proposed)||0)!==0;});
      var capitalTotal=sum(capitalRows,'FY2027_Proposed');
      var capitalItems=capitalRows.length?'<div class="wc-data-table-scroll wc-profile-capital-items"><table class="wc-data-table wc-profile-capital-table"><thead><tr><th>Category</th><th>Item</th><th>Reference</th><th class="wc-num">FY 2027 Final</th></tr></thead><tbody>'+capitalRows.map(function(row){
        var description=row.Note||row.Project_Name||row.Object_Name||'Capital investment';
        var category=row.ME_Type||row.Object_Name||'Capital outlay';
        var details=[];
        if(row.Project_Name&&row.Project_Name!==description) details.push(row.Project_Name);
        if(row.Project_Code) details.push('Project '+row.Project_Code);
        if(row.BCC_Replacement) details.push('Replaces asset '+row.BCC_Replacement);
        return '<tr><td>'+escapeHtml(category)+'</td><td>'+escapeHtml(description)+'</td><td>'+(details.length?details.map(escapeHtml).join(' &middot; '):'&mdash;')+'</td><td class="wc-num">'+money(row.FY2027_Proposed)+'</td></tr>';
      }).join('')+'<tr class="wc-table-total-row"><td colspan="3">Total</td><td class="wc-num">'+money(capitalTotal)+'</td></tr></tbody></table></div>':'<p class="wc-profile-finance-note">No capital outlay is budgeted for this department.</p>';
      bindSnapshotInformationSheet(capitalButton,'Capital Investments',capitalItems,title.textContent.trim(),'wc-capital-sheet-body');
    }
    var contractsButton=snapshot.querySelector('[data-independent-contracts-trigger]');
    if(contractsButton){
      var contracts=expenses.filter(function(row){return String(row.Contract_Status||'').trim()&&(Number(row.FY2027_Proposed)||0)!==0;});
      var contractTotal=sum(contracts,'FY2027_Proposed');
      var contractSheetHtml=contracts.length?'<div class="wc-data-table-scroll wc-profile-contract-sheet"><table class="wc-data-table"><thead><tr><th>Service</th><th>Provider</th><th>Contract / Agreement</th><th>Status</th><th class="wc-num">FY 2027 Final</th></tr></thead><tbody>'+contracts.map(function(row){
        var description=row.Note||row.Project_Name||row.Object_Name||'Contractual service';
        var contractLabel='View document';
        var contractCell=row.Contract_Link?'<a href="'+escapeHtml(row.Contract_Link)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(contractLabel)+' <span aria-hidden="true">&rarr;</span></a>':escapeHtml(row.Contract_No||'Not provided');
        return '<tr><td>'+escapeHtml(description)+'</td><td>'+escapeHtml(row.Vendor||'Not listed')+'</td><td>'+contractCell+'</td><td>'+escapeHtml(row.Contract_Status||'Not listed')+'</td><td class="wc-num">'+money(row.FY2027_Proposed)+'</td></tr>';
      }).join('')+'<tr class="wc-table-total-row"><td colspan="4">Total</td><td class="wc-num">'+money(contractTotal)+'</td></tr></tbody></table></div>':'<p class="wc-profile-finance-note">No contractual services are identified for this department.</p>';
      bindSnapshotInformationSheet(contractsButton,'Contractual Services',contractSheetHtml,title.textContent.trim(),'wc-contract-sheet-body');
    }
    var whoPaysButton=snapshot.querySelector('[data-independent-who-pays]');
    if(whoPaysButton) bindSnapshotWhoPaysSheet(whoPaysButton,whoPaysSheetHtml,title.textContent.trim());
    var revenueSheetButton=snapshot.querySelector('[data-independent-revenue-sheet-trigger]');
    if(revenueSheetButton) bindSnapshotRevenueSheet(revenueSheetButton,revenueMount,title.textContent.trim());
    var personnelLedgerButton=snapshot.querySelector('[data-independent-personnel-ledger-trigger]');
    if(personnelLedgerButton) bindSnapshotPersonnelLedgerTrigger(personnelLedgerButton);
    renderCourtInnovationsSnapshot();
  }
  // Builds one Department Snapshot card per office for a combined
  // multi-office department page (Tourism Administration, Tourism Beach
  // Operations -- see window.WCBudgetData.getCombinedDepartmentOffices),
  // instead of render()'s usual one whole-page snapshot (kept in the DOM
  // but hidden for these pages -- see its own insertion point in render()).
  // Inserted right after each office's own <h2 class="tourism-admin-
  // section-title"> heading (already rendered by budget-data.js's
  // renderTourismAdministrationSections/renderTourismBeachOperationsSections
  // before render() ever reaches this point), mirroring where the
  // whole-page snapshot sits relative to the Statement of Function heading.
  function renderCombinedOfficeSnapshots(offices,deptLabel){
    offices.forEach(function(office){
      var officeSection=document.getElementById(office.id);
      if(!officeSection) return;
      // This renderer can be reached both on the initial enhancement pass and
      // on the data-ready retry. Never add a second snapshot to an office.
      if(officeSection.querySelector('.wc-profile-snapshot--office')) return;
      var heading=officeSection.querySelector('.tourism-admin-section-title');
      var narrativeBlock=officeSection.querySelector('.tourism-admin-section-narrative');
      var officeKey=normalize(office.label);
      var expenses=office.expenses||[];
      var revenues=office.revenues||[];
      var staffing=office.staffing||[];
      var isInternalServiceChargeRow=function(row){return String(row.Object_Code||'').trim()==='549006';};
      var isContractualServiceRow=function(row){return row.Object_Type==='Operating Expenditures'&&String(row.Contract_Status||'').trim()!==''&&!isInternalServiceChargeRow(row);};
      var isPlainOperatingRow=function(row){return row.Object_Type==='Operating Expenditures'&&!isContractualServiceRow(row)&&!isInternalServiceChargeRow(row);};
      var expenseGroups=[
        {label:'Personnel Services',amount:sum(expenses.filter(function(row){return row.Object_Type==='Personnel Services';}),'FY2027_Proposed'),prior:sum(expenses.filter(function(row){return row.Object_Type==='Personnel Services';}),'FY2026_Original_Budget')},
        {label:'Operating Expenditures',amount:sum(expenses.filter(isPlainOperatingRow),'FY2027_Proposed'),prior:sum(expenses.filter(isPlainOperatingRow),'FY2026_Original_Budget')},
        {label:'Contractual Services',amount:sum(expenses.filter(isContractualServiceRow),'FY2027_Proposed'),prior:sum(expenses.filter(isContractualServiceRow),'FY2026_Original_Budget')},
        {label:'Indirect Admin Allocation',amount:sum(expenses.filter(isInternalServiceChargeRow),'FY2027_Proposed'),prior:sum(expenses.filter(isInternalServiceChargeRow),'FY2026_Original_Budget')},
        {label:'Capital Outlay',amount:sum(expenses.filter(function(row){return row.Object_Type==='Capital Outlay';}),'FY2027_Proposed'),prior:sum(expenses.filter(function(row){return row.Object_Type==='Capital Outlay';}),'FY2026_Original_Budget')}
      ].filter(function(item){return item.amount!==0||item.prior!==0;});
      var capitalGroup=expenseGroups.find(function(item){return item.label==='Capital Outlay';})||null;
      var cardExpenseGroups=capitalGroup?expenseGroups.filter(function(item){return item!==capitalGroup;}):expenseGroups;
      var budget=expenseGroups.reduce(function(total,item){return total+item.amount;},0);
      var priorBudget=expenseGroups.reduce(function(total,item){return total+(item.prior||0);},0);
      var cardBudget=budget-(capitalGroup?capitalGroup.amount:0);
      var cardPriorBudget=priorBudget-(capitalGroup?(capitalGroup.prior||0):0);
      var cardBudgetChange=cardBudget-cardPriorBudget;

      var revenueGroups=[];
      revenues.forEach(function(row){var label=row.Revenue_Type||row.Revenue_Name||'Other Revenue';var item=revenueGroups.find(function(entry){return entry.label===label;});if(!item){item={label:label,amount:0};revenueGroups.push(item);}item.amount+=Math.abs(Number(row.FY2027_Proposed)||0);});
      revenueGroups=revenueGroups.filter(function(item){return item.amount>0;}).sort(function(a,b){return b.amount-a.amount;}).slice(0,3);
      var revenueTotal=revenues.reduce(function(total,row){return total+Math.abs(Number(row.FY2027_Proposed)||0);},0);
      var whoPaysSheetHtml=fundingPayerSummary(revenues,officeKey);

      var fte=sum(staffing,'2027');
      var priorFte=sum(staffing,'2026');
      var fteChange=fte-priorFte;
      var showStaffingCard=fte>0;
      var staffingCardHtml=showStaffingCard?'<article class="wc-profile-snapshot-card wc-profile-snapshot-staffing"><span class="wc-profile-snapshot-kicker">Position Summary</span>'+departmentDirectorHtml(officeKey)+'<div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-office-personnel-ledger-trigger>View Personnel Ledger</button></div></article>':'';

      // Same Capital Outlay / Total Department Budget lines as a regular
      // department snapshot, for offices that carry capital (e.g. Beach
      // Renourishment's $10.75M), so the expenditure side ties to revenue.
      var snapshot=document.createElement('section');
      snapshot.className='wc-profile-snapshot wc-board-department-profile wc-profile-snapshot--office';
      snapshot.innerHTML='<div class="wc-profile-snapshot-label"><h2 class="wc-profile-section-title">'+(officeKey==='beach renourishment'?'Program Snapshot':'Department Snapshot')+'</h2></div><div class="wc-profile-snapshot-grid'+(showStaffingCard?'':' wc-profile-snapshot-grid--no-staffing')+'">'+
        '<article class="wc-profile-snapshot-card"><div class="wc-profile-snapshot-head"><div><span class="wc-profile-snapshot-kicker">Expenditures Summary</span></div></div><div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-office-operating-budget-sheet-trigger>View Budget Ledger</button><button type="button" class="wc-profile-snapshot-sheet" data-office-graph-trigger>View Budget Graph</button><button type="button" class="wc-profile-snapshot-sheet" data-office-capital-trigger>View Capital Investments</button><button type="button" class="wc-profile-snapshot-sheet" data-office-contracts-trigger>View Contractual Services</button></div></article>'+
        '<article class="wc-profile-snapshot-card"><span class="wc-profile-snapshot-kicker">Revenue Summary</span><div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-office-who-pays-trigger>View Who Pays</button><button type="button" class="wc-profile-snapshot-sheet" data-office-revenue-sheet-trigger>View Revenue Budget Ledger</button></div></article>'+
        staffingCardHtml+
        '</div>';

      var officeGoalChain=(officeKey==='tourism administration'||officeKey==='beach operations'||officeKey==='beach tram')?officeSection.querySelector('.wc-dept-goal-chain'):null;
      if(officeGoalChain) officeGoalChain.insertAdjacentElement('afterend',snapshot); else if(narrativeBlock) narrativeBlock.insertAdjacentElement('afterend',snapshot); else if(heading) heading.insertAdjacentElement('afterend',snapshot); else officeSection.insertAdjacentElement('afterbegin',snapshot);

      bindSnapshotTooltips(snapshot);
      var graphButton=snapshot.querySelector('[data-office-graph-trigger]');
      if(graphButton) bindSnapshotBudgetGraph(graphButton,expenses,staffing,officeKey,office.label);
      var whoPaysButton=snapshot.querySelector('[data-office-who-pays-trigger]');
      if(whoPaysButton) bindSnapshotWhoPaysSheet(whoPaysButton,whoPaysSheetHtml,office.label);

      // "View Budget Ledger"/"View Revenue Budget Ledger"/"View
      // Personnel Ledger" point at this office's own already-rendered
      // Expenditure/Revenue Summary cards and staffing card (one per office
      // -- see renderTourismAdministrationSections/
      // renderTourismBeachOperationsSections in budget-data.js), scoped by
      // their wc-print-kind-expense/-revenue marker classes, instead of the
      // page-level #department-expense-table/-revenue-table/-staffing-table
      // mounts the whole-page snapshot's own buttons use, which are empty
      // on these combined pages (initDepartmentPage clears them in favor of
      // the per-office cards).
      var expenseCard=officeSection.querySelector('.wc-print-kind-expense');
      var operatingButton=snapshot.querySelector('[data-office-operating-budget-sheet-trigger]');
      if(operatingButton) bindSnapshotOperatingBudgetSheet(operatingButton,expenseCard,office.label,expenses);
      var revenueCard=officeSection.querySelector('.wc-print-kind-revenue');
      var revenueSheetButton=snapshot.querySelector('[data-office-revenue-sheet-trigger]');
      if(revenueSheetButton) bindSnapshotRevenueSheet(revenueSheetButton,revenueCard,office.label);
      var personnelLedgerButton=snapshot.querySelector('[data-office-personnel-ledger-trigger]');
      var staffingCard=officeSection.querySelector('.wc-staffing-card');
      // Remove the legacy cards from the visible layout as soon as their
      // elements have been captured. The new snapshot actions can still
      // read or clone these nodes while they are hidden.
      [expenseCard,revenueCard,staffingCard].forEach(function(legacyCard){
        if(!legacyCard) return;
        legacyCard.hidden=true;
        legacyCard.classList.add('wc-combined-office-legacy-card');
      });
      if(personnelLedgerButton&&staffingCard){
        var staffingSheetCard=staffingCard.cloneNode(true);
        staffingSheetCard.hidden=false;
        staffingSheetCard.removeAttribute('id');
        bindSnapshotInformationSheet(personnelLedgerButton,'Personnel Ledger',staffingSheetCard.outerHTML,office.label,'wc-personnel-sheet-body');
      }

      var capitalRows=expenses.filter(function(row){return row.Object_Type==='Capital Outlay'&&(Number(row.FY2027_Proposed)||0)!==0;});
      var capitalTotal=sum(capitalRows,'FY2027_Proposed');
      var capitalItems=capitalRows.length?'<div class="wc-data-table-scroll wc-profile-capital-items"><table class="wc-data-table wc-profile-capital-table"><thead><tr><th>Category</th><th>Item</th><th>Reference</th><th class="wc-num">FY 2027 Final</th></tr></thead><tbody>'+capitalRows.map(function(row){
        var description=row.Note||row.Project_Name||row.Object_Name||'Capital investment';
        var category=row.ME_Type||row.Object_Name||'Capital outlay';
        var details=[];
        if(row.Project_Name&&row.Project_Name!==description) details.push(row.Project_Name);
        if(row.Project_Code) details.push('Project '+row.Project_Code);
        if(row.BCC_Replacement) details.push('Replaces asset '+row.BCC_Replacement);
        return '<tr><td>'+escapeHtml(category)+'</td><td>'+escapeHtml(description)+'</td><td>'+(details.length?details.map(escapeHtml).join(' &middot; '):'&mdash;')+'</td><td class="wc-num">'+money(row.FY2027_Proposed)+'</td></tr>';
      }).join('')+'<tr class="wc-table-total-row"><td colspan="3">Total</td><td class="wc-num">'+money(capitalTotal)+'</td></tr></tbody></table></div>':'<p class="wc-profile-finance-note">No capital outlay is budgeted for this office.</p>';
      var capitalButton=snapshot.querySelector('[data-office-capital-trigger]');
      if(capitalButton) bindSnapshotInformationSheet(capitalButton,'Capital Investments',capitalItems,office.label,'wc-capital-sheet-body');

      var contracts=expenses.filter(function(row){return String(row.Contract_Status||'').trim()&&(Number(row.FY2027_Proposed)||0)!==0;});
      var contractTotal=sum(contracts,'FY2027_Proposed');
      var contractSheetHtml=contracts.length?'<div class="wc-data-table-scroll wc-profile-contract-sheet"><table class="wc-data-table"><thead><tr><th>Service</th><th>Provider</th><th>Contract / Agreement</th><th>Status</th><th class="wc-num">FY 2027 Final</th></tr></thead><tbody>'+contracts.map(function(row){
        var description=row.Note||row.Project_Name||row.Object_Name||'Contractual service';
        var contractLabel='View document';
        var contractCell=row.Contract_Link?'<a href="'+escapeHtml(row.Contract_Link)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(contractLabel)+' <span aria-hidden="true">&rarr;</span></a>':escapeHtml(row.Contract_No||'Not provided');
        return '<tr><td>'+escapeHtml(description)+'</td><td>'+escapeHtml(row.Vendor||'Not listed')+'</td><td>'+contractCell+'</td><td>'+escapeHtml(row.Contract_Status||'Not listed')+'</td><td class="wc-num">'+money(row.FY2027_Proposed)+'</td></tr>';
      }).join('')+'<tr class="wc-table-total-row"><td colspan="4">Total</td><td class="wc-num">'+money(contractTotal)+'</td></tr></tbody></table></div>':'<p class="wc-profile-finance-note">No contractual services are identified for this office.</p>';
      var contractsButton=snapshot.querySelector('[data-office-contracts-trigger]');
      if(contractsButton) bindSnapshotInformationSheet(contractsButton,'Contractual Services',contractSheetHtml,office.label,'wc-contract-sheet-body');

    });
  }

  // Court Technology & Innovations combines two separately budgeted
  // programs on one page: the main Court Technology - Court Administration
  // data (handled above like any other independent office) plus a small
  // "Court Innovations" court-cost program rendered by budget-data.js's
  // renderCourtInnovationsSupplementalTables() into its own old-style
  // finance cards (.court-innovations-cards). That block predates the
  // compact Department Snapshot card and never got migrated, so it still
  // shows the old, taller table layout. This gives it the same compact
  // card treatment (no staffing card -- Court Innovations has none) and
  // hides the old cards, matching every other office on the site.
  function renderCourtInnovationsSnapshot(){
    var section=document.querySelector('.court-innovations-supplemental-tables');
    var oldCards=document.querySelector('.court-innovations-cards');
    if(!section||!window.WCBudgetData||typeof window.WCBudgetData.getCourtInnovationsExpenses!=='function') return;
    var expenses=window.WCBudgetData.getCourtInnovationsExpenses()||[];
    var revenues=window.WCBudgetData.getCourtInnovationsRevenues()||[];
    if(!expenses.length&&!revenues.length) return;
    var expenseGroups=[
      {label:'Personnel Services',amount:sum(expenses.filter(function(row){return row.Object_Type==='Personnel Services';}),'FY2027_Proposed')},
      {label:'Operating Expenditures',amount:sum(expenses.filter(function(row){return row.Object_Type==='Operating Expenditures';}),'FY2027_Proposed')},
      {label:'Capital Outlay',amount:sum(expenses.filter(function(row){return row.Object_Type==='Capital Outlay';}),'FY2027_Proposed')}
    ].filter(function(item){return item.amount!==0;});
    if(!expenseGroups.length) expenseGroups=[{label:'Operating Expenditures',amount:sum(expenses,'FY2027_Proposed')}];
    var budget=expenseGroups.reduce(function(total,item){return total+item.amount;},0);
    var revenueGroups=[];
    revenues.forEach(function(row){var label=row.Revenue_Type||row.Revenue_Name||'Other Revenue';var item=revenueGroups.find(function(entry){return entry.label===label;});if(!item){item={label:label,amount:0};revenueGroups.push(item);}item.amount+=Math.abs(Number(row.FY2027_Proposed)||0);});
    revenueGroups=revenueGroups.filter(function(item){return item.amount>0;}).sort(function(a,b){return b.amount-a.amount;});
    var revenueTotal=revenueGroups.reduce(function(total,item){return total+item.amount;},0);
    var snapshot=document.createElement('section');
    snapshot.className='wc-profile-snapshot wc-board-department-profile wc-independent-office-snapshot';
    snapshot.innerHTML='<div class="wc-profile-snapshot-label"><h2 class="wc-profile-section-title">Court Innovations Snapshot</h2></div><div class="wc-profile-snapshot-grid wc-profile-snapshot-grid--no-staffing">'+
      '<article class="wc-profile-snapshot-card"><span class="wc-profile-snapshot-kicker">Expenditures Summary</span><div class="wc-profile-snapshot-total"><strong>'+compactMoney(budget)+'</strong></div><div class="wc-profile-snapshot-table">'+expenseGroups.map(function(item){return snapshotDeltaRow(item.label,item.amount,budget,null,false,null,null);}).join('')+'</div>'+
        '<div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-court-innovations-ledger-trigger>View Budget Ledger</button><button type="button" class="wc-profile-snapshot-sheet" data-court-innovations-graph-trigger>View Budget Graph</button></div></article>'+
      '<article class="wc-profile-snapshot-card"><span class="wc-profile-snapshot-kicker">Revenue Summary</span><div class="wc-profile-snapshot-total"><strong>'+compactMoney(revenueTotal)+'</strong></div><div class="wc-profile-snapshot-table">'+(revenueGroups.length?revenueGroups.map(function(item){return snapshotDeltaRow(item.label,item.amount,revenueTotal,null,false,null,null);}).join(''):'<p>No dedicated revenue is listed.</p>')+'</div>'+
        '<div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-court-innovations-who-pays>View Who Pays</button><button type="button" class="wc-profile-snapshot-sheet" data-court-innovations-revenue-trigger>View Revenue Budget Ledger</button></div></article>'+
      '</div>';
    section.insertAdjacentElement('afterend',snapshot);
    if(oldCards) oldCards.classList.add('wc-independent-source-grid');
    bindSnapshotTooltips(snapshot);
    // Same snapshot actions as every other office: the ledgers read Court
    // Innovations' own (hidden) expense/revenue cards; the graph and Who
    // Pays use its own rows.
    var label='Court Innovations';
    var expenseCard=oldCards&&oldCards.querySelector('.wc-print-kind-expense');
    var revenueCard=oldCards&&oldCards.querySelector('.wc-print-kind-revenue');
    var ledgerButton=snapshot.querySelector('[data-court-innovations-ledger-trigger]');
    if(ledgerButton) bindSnapshotOperatingBudgetSheet(ledgerButton,expenseCard,label,expenses);
    var graphButton=snapshot.querySelector('[data-court-innovations-graph-trigger]');
    if(graphButton) bindSnapshotBudgetGraph(graphButton,expenses,[],'court innovations',label);
    var whoPaysButton=snapshot.querySelector('[data-court-innovations-who-pays]');
    if(whoPaysButton) bindSnapshotWhoPaysSheet(whoPaysButton,fundingPayerSummary(revenues,'court innovations'),label);
    var revenueButton=snapshot.querySelector('[data-court-innovations-revenue-trigger]');
    if(revenueButton) bindSnapshotRevenueSheet(revenueButton,revenueCard,label);
  }

  function render(){
    var eyebrow=document.querySelector('.page-eyebrow');
    var title=document.querySelector('.page-title');
    if(!eyebrow||!title) return;
    var section=normalize(eyebrow.textContent);
    if(section==='constitutional officers'||section==='autonomous entities'){
      renderIndependentOfficeSnapshot(title,0);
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
    ensureDepartmentQuestionDisclosures();
    var challenge=challengeFor(key);
    // Tourism Administration and Tourism Beach Operations each combine
    // several separately budgeted offices onto one page (see
    // window.WCBudgetData.getCombinedDepartmentOffices) -- everything below
    // still builds its usual single Department Snapshot from this page's
    // combined totals (kept, just hidden -- see its own insertion point --
    // so the "Citizen questions"/cost-context content further down, which
    // is unaffected by this change, still has it to anchor its DOM
    // position off of), but a separate snapshot per office is inserted
    // into each office's own section afterward instead (see
    // renderCombinedOfficeSnapshots at the bottom of render()).
    var combinedOffices=window.WCBudgetData.getCombinedDepartmentOffices?window.WCBudgetData.getCombinedDepartmentOffices(title.textContent.trim()):null;
    // The explorer popup can retain an older budget-data.js instance while
    // loading the latest department layout script. Do not let that cache
    // mismatch suppress the Beach Operations snapshots: build the same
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
    if(document.querySelector('.wc-board-department-profile')){
      // A prior enhancement pass may already have mounted the hidden,
      // page-wide profile before the combined office snapshots were added.
      // Recover here so Beach Operations, Beach Tram, and Beach
      // Renourishment always receive their own standard three-card snapshot.
      if(combinedOffices) renderCombinedOfficeSnapshots(combinedOffices,title.textContent.trim());
      document.body.classList.remove('wc-board-department-loading');
      var existingMain=document.querySelector('main#content');
      if(existingMain) existingMain.removeAttribute('aria-busy');
      return;
    }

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
      // tram's statement of function (ahead of its snapshot), and only the
      // tram's own core service -- moving visitors to the beach -- is shown.
      if(requestedOffice==='beach-tram'&&beachGoalChain){
        var tramSection=document.getElementById('beach-tram');
        var tramNarrative=tramSection&&tramSection.querySelector('.tourism-admin-section-narrative');
        var tramSnapshot=tramSection&&tramSection.querySelector('.wc-profile-snapshot');
        if(tramSnapshot) tramSnapshot.insertAdjacentElement('beforebegin',beachGoalChain);
        else if(tramNarrative) tramNarrative.insertAdjacentElement('afterend',beachGoalChain);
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

    var budget=sum(expenses,'FY2027_Proposed');
    var priorBudget=sum(expenses,'FY2026_Original_Budget');
    var budgetChange=budget-priorBudget;
    var fte=sum(staffing,'2027');
    var priorFte=sum(staffing,'2026');
    var fteChange=fte-priorFte;
    // Delta-table row: category name + track bar on the left, the FY2027
    // amount right-aligned, and (when a comparison is available) a solid
    // colored pill carrying just the dollar change -- no "Recurring YoY
    // Change" prose baked into a 9px caption. renderedChange (when present)
    // comes from this department's own Expenditure Summary card and is
    // authoritative for shared/split accounts (see the Code Compliance
    // Street/Beach handling below), so it wins over a plain amount-prior
    // subtraction when both are available. (snapshotDeltaRow/
    // snapshotDeltaFromRenderedChange are hoisted module-level functions --
    // see their definitions above renderIndependentOfficeSnapshot -- so
    // that function can share this exact row markup.)
    // Indirect Admin Allocation (Object_Code 549006 -- the General Fund
    // cost allocation this special revenue fund pays for centralized
    // administrative services it consumes) and Contractual Services (the
    // same Contract_Status signal
    // used by the "View Contractual Services" popup and the countywide
    // Summary of Contractual Services page -- see
    // buildContractualServicesRowsFromExpenditures's own comment on why
    // object code alone can't identify a contract) both get pulled out of
    // Operating Expenditures into their own summary rows here, rather than
    // staying folded into one lump Operating figure.
    var isInternalServiceChargeRow=function(row){return String(row.Object_Code||'').trim()==='549006';};
    var isContractualServiceRow=function(row){return row.Object_Type==='Operating Expenditures'&&String(row.Contract_Status||'').trim()!==''&&!isInternalServiceChargeRow(row);};
    var isPlainOperatingRow=function(row){return row.Object_Type==='Operating Expenditures'&&!isContractualServiceRow(row)&&!isInternalServiceChargeRow(row);};
    var snapshotExpenseGroups=[
      {label:'Personnel Services',amount:sum(expenses.filter(function(row){return row.Object_Type==='Personnel Services';}),'FY2027_Proposed'),prior:sum(expenses.filter(function(row){return row.Object_Type==='Personnel Services';}),'FY2026_Original_Budget')},
      {label:'Operating Expenditures',amount:sum(expenses.filter(isPlainOperatingRow),'FY2027_Proposed'),prior:sum(expenses.filter(isPlainOperatingRow),'FY2026_Original_Budget')},
      {label:'Contractual Services',amount:sum(expenses.filter(isContractualServiceRow),'FY2027_Proposed'),prior:sum(expenses.filter(isContractualServiceRow),'FY2026_Original_Budget')},
      {label:'Indirect Admin Allocation',amount:sum(expenses.filter(isInternalServiceChargeRow),'FY2027_Proposed'),prior:sum(expenses.filter(isInternalServiceChargeRow),'FY2026_Original_Budget')},
      {label:'Capital Outlay',amount:sum(expenses.filter(function(row){return row.Object_Type==='Capital Outlay';}),'FY2027_Proposed'),prior:sum(expenses.filter(function(row){return row.Object_Type==='Capital Outlay';}),'FY2026_Original_Budget')},
      {label:'Interfund Transfer',amount:sum(expenses.filter(function(row){return row.Object_Type==='Other Uses';}),'FY2027_Proposed'),prior:sum(expenses.filter(function(row){return row.Object_Type==='Other Uses';}),'FY2026_Original_Budget')}
    ].filter(function(item){return item.amount!==0||item.prior!==0;});
    var originalExpenseRows=document.querySelectorAll('#department-expense-table .wc-finance-card-row');
    snapshotExpenseGroups.forEach(function(item){
      var originalRow=Array.prototype.find.call(originalExpenseRows,function(row){var labelNode=row.querySelector('.wc-budget-line-tooltip-label');var labelText=labelNode&&labelNode.childNodes.length?labelNode.childNodes[0].textContent:labelNode&&labelNode.textContent;return normalize(labelText)===normalize(item.label);});
      var originalChange=originalRow&&originalRow.querySelector('.wc-finance-card-change');
      if(originalChange)item.renderedChange={text:originalChange.textContent.trim(),className:originalChange.classList.contains('wc-finance-card-change-up')?'is-up':originalChange.classList.contains('wc-finance-card-change-down')?'is-down':'is-flat'};
    });
    // Read here (before the Code Compliance override below can touch
    // sublines) but not removed from snapshotExpenseGroups until right
    // before the Expenditures Summary card is built -- everything between
    // here and there (Code Compliance's own budgetChange override, the
    // "primary change" narrative copy) still needs Capital Outlay counted
    // in the full snapshotExpenseGroups/budget it already reads.
    var capitalGroup=snapshotExpenseGroups.find(function(item){return item.label==='Capital Outlay';})||null;
    if(key==='code compliance'){
      var codePersonnel=snapshotExpenseGroups.find(function(item){return item.label==='Personnel Services';});
      if(codePersonnel){var codeSides={};expenses.filter(function(row){return row.Object_Type==='Personnel Services';}).forEach(function(row){var deptName=normalize(row.Dept_Name);var side=deptName==='code compliance beach'?'Beach':'Street';codeSides[side]=(codeSides[side]||0)+(Number(row.FY2027_Proposed)||0);});codePersonnel.sublines=Object.keys(codeSides).map(function(side){return {label:side,amount:codeSides[side]};}).filter(function(item){return item.amount!==0;});}
      // Street and Beach share the same accounting code, so the raw rows
      // repeat the full FY 2026 personnel baseline under both display
      // names. The source Expenditure Summary has already deduped that
      // shared baseline and exposes the correct combined personnel change.
      // Use it to restore the one true prior-year personnel amount before
      // calculating the department-wide and recurring-budget comparisons.
      if(codePersonnel&&codePersonnel.renderedChange){
        var codePersonnelMatch=codePersonnel.renderedChange.text.match(/([+\-−])?\$([0-9,]+)/);
        if(codePersonnelMatch){
          var codePersonnelDelta=Number(codePersonnelMatch[2].replace(/,/g,''))||0;
          if(codePersonnelMatch[1]==='-'||codePersonnelMatch[1]==='−') codePersonnelDelta=-codePersonnelDelta;
          codePersonnel.prior=codePersonnel.amount-codePersonnelDelta;
          priorBudget=snapshotExpenseGroups.reduce(function(total,item){return total+(Number(item.prior)||0);},0);
          budgetChange=budget-priorBudget;
        }
      }
    }
    var snapshotRevenueGroups=[];
    revenues.forEach(function(row){var label=row.Revenue_Type||row.Revenue_Name||'Other Revenue';var item=snapshotRevenueGroups.find(function(groupItem){return groupItem.label===label;});if(!item){item={label:label,amount:0};snapshotRevenueGroups.push(item);}item.amount+=Math.abs(Number(row.FY2027_Proposed)||0);});
    snapshotRevenueGroups=snapshotRevenueGroups.filter(function(item){return item.amount>0;}).sort(function(a,b){return b.amount-a.amount;}).slice(0,3);
    var snapshotRevenueTotal=revenues.reduce(function(total,row){return total+Math.abs(Number(row.FY2027_Proposed)||0);},0);
    var whoPaysSheetHtml=fundingPayerSummary(revenues,key);
    // Position-level detail behind the Staffing/FTE card's single FTE
    // change number: any position whose authorized count grew from
    // FY2026 to FY2027 is a specific, named request the reader can see
    // instead of just the net change.
    // Capital Outlay is excluded here (and only here) -- everything above
    // (Code Compliance's own budgetChange override, the "Changing" card's
    // narrative copy) still reads the full snapshotExpenseGroups/budget
    // including it, so only the Expenditures Summary card itself becomes
    // "budget without capital" plus a separate capital callout.
    var cardExpenseGroups=capitalGroup?snapshotExpenseGroups.filter(function(item){return item!==capitalGroup;}):snapshotExpenseGroups;
    var cardBudget=budget-(capitalGroup?capitalGroup.amount:0);
    var cardPriorBudget=priorBudget-(capitalGroup?(capitalGroup.prior||0):0);
    var cardBudgetChange=cardBudget-cardPriorBudget;
    var lifeguardExpenses=[];
    var publicSafetyExpenses=[];
    function programExpenseSummary(rows){
      var groups=[
        {label:'Personnel Services',amount:sum(rows.filter(function(row){return row.Object_Type==='Personnel Services';}),'FY2027_Proposed'),prior:sum(rows.filter(function(row){return row.Object_Type==='Personnel Services';}),'FY2026_Original_Budget')},
        {label:'Operating Expenditures',amount:sum(rows.filter(isPlainOperatingRow),'FY2027_Proposed'),prior:sum(rows.filter(isPlainOperatingRow),'FY2026_Original_Budget')},
        {label:'Contractual Services',amount:sum(rows.filter(isContractualServiceRow),'FY2027_Proposed'),prior:sum(rows.filter(isContractualServiceRow),'FY2026_Original_Budget')},
        {label:'Indirect Admin Allocation',amount:sum(rows.filter(isInternalServiceChargeRow),'FY2027_Proposed'),prior:sum(rows.filter(isInternalServiceChargeRow),'FY2026_Original_Budget')}
      ].filter(function(item){return item.amount!==0||item.prior!==0;});
      var total=groups.reduce(function(value,item){return value+item.amount;},0);
      var prior=groups.reduce(function(value,item){return value+(item.prior||0);},0);
      return {groups:groups,total:total,prior:prior,change:total-prior};
    }
    var publicSafetySummary=null;
    if(isLifeguardProgram){
      lifeguardExpenses=expenses.filter(function(row){return normalize(row.Dept_Name)==='south walton fire lifeguard services';});
      publicSafetyExpenses=expenses.filter(function(row){return /^(tourism )?public safety$|sheriff beach safety/.test(normalize(row.Dept_Name));});
      var lifeguardSummary=programExpenseSummary(lifeguardExpenses);
      publicSafetySummary=programExpenseSummary(publicSafetyExpenses);
      cardExpenseGroups=lifeguardSummary.groups;
      cardBudget=lifeguardSummary.total;
      cardPriorBudget=lifeguardSummary.prior;
      cardBudgetChange=lifeguardSummary.change;
    }
    var showStaffingCard=!isProgramPage&&fte>0;
    var staffingCardHtml=showStaffingCard?'<article class="wc-profile-snapshot-card wc-profile-snapshot-staffing"><span class="wc-profile-snapshot-kicker">Position Summary</span>'+departmentDirectorHtml(key)+'<div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-profile-personnel-ledger-trigger>View Personnel Ledger</button></div></article>':'';
    var additionalExpenseActions=isProgramPage?'':'<button type="button" class="wc-profile-snapshot-sheet" data-profile-capital-trigger>View Capital Investments</button><button type="button" class="wc-profile-snapshot-sheet" data-profile-contracts-trigger>View Contractual Services</button>';
    var revenueCardHtml=isProgramPage?'':'<article class="wc-profile-snapshot-card"><span class="wc-profile-snapshot-kicker">Revenue Summary</span><div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-profile-who-pays-trigger>View Who Pays</button><button type="button" class="wc-profile-snapshot-sheet" data-profile-revenue-sheet-trigger>View Revenue Budget Ledger</button></div></article>';
    var lifeguardMapHtml=isLifeguardProgram?'<a class="wc-lifeguard-summary-map" href="https://www.google.com/maps/d/viewer?mid=1cEvWmwqVy53RIwJ43HT4ein3KUw" target="_blank" rel="noopener noreferrer" aria-label="Open Walton County lifeguard map"><iframe data-deferred-src="https://www.google.com/maps/d/embed?mid=1cEvWmwqVy53RIwJ43HT4ein3KUw&amp;ehbc=2E312F" title="Walton County Lifeguard Locations Map" loading="lazy" tabindex="-1"></iframe><span>Open Walton County Map</span></a>':'';
    // Beach safety now has its own page (Tourism Beach Safety).
    var publicSafetySectionHtml='';
    var snapshot=document.createElement('section');
    snapshot.className='wc-profile-snapshot wc-board-department-profile';
    snapshot.innerHTML='<div class="wc-profile-snapshot-label"><h2 class="wc-profile-section-title">'+(isProgramPage?'Program Snapshot':'Department Snapshot')+'</h2></div><div class="wc-profile-snapshot-grid'+(isLifeguardProgram?' wc-profile-snapshot-grid--lifeguard':isBeachSafetyProgram?' wc-profile-snapshot-grid--single':showStaffingCard?'':' wc-profile-snapshot-grid--no-staffing')+'">'+
      '<article class="wc-profile-snapshot-card"><div class="wc-profile-snapshot-head"><div><span class="wc-profile-snapshot-kicker">Expenditures Summary</span></div></div>'+'<div class="wc-profile-snapshot-actions"><button type="button" class="wc-profile-snapshot-sheet" data-profile-operating-budget-sheet-trigger>View Budget Ledger</button><button type="button" class="wc-profile-snapshot-sheet" data-profile-graph-trigger>View Budget Graph</button>'+additionalExpenseActions+'</div></article>'+
      lifeguardMapHtml+
      revenueCardHtml+
      staffingCardHtml+
      '</div>'+publicSafetySectionHtml;
    var mainContent=document.querySelector('main#content');
    // Combined pages (Tourism Administration, Tourism Beach Operations) get
    // a snapshot per office instead (see renderCombinedOfficeSnapshots
    // below) -- this combined-totals one stays in the DOM (so everything
    // below that positions itself relative to it still works unchanged)
    // but hidden, rather than shown as a redundant whole-page duplicate.
    if(combinedOffices){snapshot.hidden=true;}
    functionSection.insertAdjacentElement('afterend',snapshot);
    // Build combined-office snapshots immediately after the shared hidden
    // snapshot is mounted. The remainder of this enhancement function also
    // configures page-wide sheets and disclosures; if one of those optional
    // enhancements cannot initialize, it must not leave the beach offices
    // showing their legacy summary cards.
    if(combinedOffices) renderCombinedOfficeSnapshots(combinedOffices,title.textContent.trim());
    bindSnapshotTooltips(snapshot);
    var graphButton=snapshot.querySelector('[data-profile-graph-trigger]');
    if(graphButton) bindSnapshotBudgetGraph(graphButton,isLifeguardProgram?lifeguardExpenses:expenses,staffing,key,title.textContent.trim());
    var whoPaysButton=snapshot.querySelector('[data-profile-who-pays-trigger]');
    if(whoPaysButton) bindSnapshotWhoPaysSheet(whoPaysButton,whoPaysSheetHtml,title.textContent.trim());
    var personnelLedgerButton=snapshot.querySelector('[data-profile-personnel-ledger-trigger]');
    if(personnelLedgerButton) bindSnapshotPersonnelLedgerTrigger(personnelLedgerButton);
    var snapshotRevenueSheetButton=snapshot.querySelector('[data-profile-revenue-sheet-trigger]');
    if(snapshotRevenueSheetButton) bindSnapshotRevenueSheet(snapshotRevenueSheetButton,document.getElementById('department-revenue-table'),title.textContent.trim());

    var expenseQuestion=configureExistingQuestion('department-expense-table','What does this department cost?','cost');
    var snapshotBudgetSheetButton=snapshot.querySelector('[data-profile-operating-budget-sheet-trigger]');
    if(snapshotBudgetSheetButton) bindSnapshotOperatingBudgetSheet(snapshotBudgetSheetButton,document.getElementById('department-expense-table'),title.textContent.trim(),isLifeguardProgram?lifeguardExpenses:expenses);
    if(isLifeguardProgram){
      var publicSafetySource=Array.prototype.find.call(document.querySelectorAll('#department-expense-table .tourism-admin-section'),function(section){return /public safety/i.test((section.querySelector('h2')||{}).textContent||'');});
      var publicSafetyOperatingButton=snapshot.querySelector('[data-public-safety-operating-trigger]');
      var publicSafetyGraphButton=snapshot.querySelector('[data-public-safety-graph-trigger]');
      if(publicSafetyOperatingButton) bindSnapshotOperatingBudgetSheet(publicSafetyOperatingButton,publicSafetySource,'Tourism Public Safety',publicSafetyExpenses);
      if(publicSafetyGraphButton) bindSnapshotBudgetGraph(publicSafetyGraphButton,publicSafetyExpenses,[],'tourism public safety','Tourism Public Safety');
    }
    var revenueQuestion=configureExistingQuestion('department-revenue-table','Who pays for this department?','funding');
    var staffingMount=document.getElementById('department-staffing-table');
    var staffingQuestion=staffingMount&&staffingMount.closest('.wc-department-question');
    if(staffingMount){staffingMount.classList.add('wc-profile-snapshot-personnel-source');snapshot.appendChild(staffingMount);}
    if(staffingQuestion) staffingQuestion.remove();
    var revenueMount=document.getElementById('department-revenue-table');
    if(revenueMount){revenueMount.classList.add('wc-profile-snapshot-personnel-source');snapshot.appendChild(revenueMount);}
    if(revenueQuestion) revenueQuestion.remove();
    // Expense/Revenue/Staffing questions above are pulled out of their
    // <details> shell into the always-visible Department Snapshot card, so
    // by the time all three are removed below, the .wc-department-questions
    // wrapper built in ensureDepartmentQuestionDisclosures has nothing left
    // in it -- there is no more standalone "Citizen questions" accordion
    // (performance/goals content now lives in the Department Goal,
    // Services & Objectives section instead; see servicesListHtml above).
    var leftoverQuestionsGroup=expenseQuestion&&expenseQuestion.closest('.wc-department-questions');
    var expenseMount=document.getElementById('department-expense-table');
    if(expenseMount){expenseMount.classList.add('wc-profile-snapshot-personnel-source');snapshot.appendChild(expenseMount);}
    if(expenseQuestion) expenseQuestion.remove();
    if(leftoverQuestionsGroup&&!leftoverQuestionsGroup.children.length) leftoverQuestionsGroup.remove();

    var isBuildingConstruction=key==='building construction and maintenance';
    var recurringSpecs=[
      {label:'Personnel',predicate:function(row){return row.Object_Type==='Personnel Services';}},
      {label:'Operating',predicate:function(row){return row.Object_Type==='Operating Expenditures'&&(!isBuildingConstruction||String(row.Object_Code||'').trim()!=='543000');}}
    ];
    if(isBuildingConstruction) recurringSpecs.push({label:'Utilities',predicate:function(row){return String(row.Object_Code||'').trim()==='543000';}});
    var recurringGroups=recurringSpecs.map(function(spec){var rows=expenses.filter(spec.predicate);return {label:spec.label,amount:sum(rows,'FY2027_Proposed'),prior:sum(rows,'FY2026_Original_Budget')};});
    var recurringTotal=recurringGroups.reduce(function(total,item){return total+item.amount;},0);
    var expenseBody=expenseQuestion&&expenseQuestion.querySelector('.wc-simple-disclosure-body');
    if(expenseBody){
      var householdCount=34362;
      var monthlyOperating=recurringTotal/12;
      var annualHousehold=householdCount?recurringTotal/householdCount:0;
      var monthlyHousehold=annualHousehold/12;
      function preciseMoney(value){return Number(value||0).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2});}
      var contextHtml;
      if(key==='code compliance'){
        var feeRevenue=sum(revenues.filter(function(row){return /permits fees|charges for services|fines and forfeits/i.test(String(row.Revenue_Type||''));}),'FY2027_Proposed');
        var visitorRevenue=sum(revenues.filter(function(row){return /tdc public safety reimbursements/i.test(String(row.Revenue_Name||''));}),'FY2027_Proposed');
        var propertyTaxRevenue=sum(revenues.filter(function(row){return /ad valorem taxes/i.test(String(row.Revenue_Name||''));}),'FY2027_Proposed');
        var propertyTaxHousehold=householdCount?propertyTaxRevenue/householdCount:0;
        contextHtml='<section class="wc-profile-cost-context"><h3>Putting the cost in context</h3><div class="wc-profile-context-grid">'+
          costContextValue('Annual operating cost',money(recurringTotal),'wcAnnualOperatingTip','Personnel and operating expenditures are added together. One-time capital outlay is excluded.')+
          costContextValue('Fees and fines',money(feeRevenue),'wcCodeFeesTip','FY 2027 permit fees, service charges, code-enforcement fees, and ordinance fines assigned to Code Compliance are added together. These revenues are paid by the people or businesses using a regulated activity or receiving the related service—not evenly by every household.')+
          costContextValue('Visitor-funded reimbursement',money(visitorRevenue),'wcCodeVisitorTip','Tourist Development Tax public-safety reimbursement budgeted for Code Compliance. Tourist Development Tax is collected from short-term lodging stays and is therefore visitor-funded.')+
          costContextValue('Property-tax support per household',preciseMoney(propertyTaxHousehold),'wcCodeHouseholdTip','The '+money(propertyTaxRevenue)+' in FY 2027 ad valorem revenue assigned to Code Compliance is divided by 34,362 Walton County households. This is a cost equivalent, not an individual household tax bill.')+
          '</div><p>Code Compliance is funded primarily through permits, service charges, fines, and visitor-funded Tourist Development Tax reimbursement. The household figure therefore uses only the department’s FY 2027 property-tax support—not its entire operating budget.</p></section>';
      }else{
        var assignedPropertyTax=sum(revenues.filter(function(row){return /ad valorem taxes/i.test(String(row.Revenue_Name||''));}),'FY2027_Proposed');
        var fundingBuckets=departmentFundingBuckets(revenues);
        var nonPropertySupport=fundingBuckets.reduce(function(total,item){return total+item.amount;},0);
        var listedRevenue=assignedPropertyTax+nonPropertySupport;
        var mixedFunding=nonPropertySupport>0&&(!listedRevenue||nonPropertySupport/listedRevenue>=.05);
        if(mixedFunding){
          var primaryFunding=fundingBuckets[0];
          var propertyTaxHousehold=householdCount?assignedPropertyTax/householdCount:0;
          contextHtml='<section class="wc-profile-cost-context"><h3>Putting the cost in context</h3><div class="wc-profile-context-grid">'+
            costContextValue('Annual operating cost',money(recurringTotal),'wcAnnualOperatingTip','Personnel, operating, and any separately displayed recurring utility costs are added together. One-time capital outlay is excluded.')+
            costContextValue(primaryFunding.label,money(primaryFunding.amount),'wcPrimaryFundingTip',primaryFunding.explanation)+
            costContextValue('Assigned property-tax support',money(assignedPropertyTax),'wcPropertyTaxSupportTip',assignedPropertyTax?'Ad valorem property-tax revenue assigned to this department in the FY 2027 budget. Other funding sources are not included in this amount.':'No ad valorem property-tax revenue is assigned directly to this department in the FY 2027 budget.')+
            costContextValue('Property-tax support per household',preciseMoney(propertyTaxHousehold),'wcPropertyHouseholdTip','Assigned property-tax support is divided by 34,362 Walton County households. This is a cost equivalent, not an estimate of an individual household tax bill.')+
            '</div></section>';
        }else{
          contextHtml='<section class="wc-profile-cost-context"><h3>Putting the cost in context</h3><div class="wc-profile-context-grid">'+
            costContextValue('Annual operating cost',money(recurringTotal),'wcAnnualOperatingTip','Personnel, operating, and any separately displayed recurring utility costs are added together. One-time capital outlay is excluded.')+
            costContextValue('Monthly countywide cost',money(monthlyOperating),'wcMonthlyOperatingTip','The annual operating cost of '+money(recurringTotal)+' is divided by 12 months.')+
            costContextValue('Annual per household',preciseMoney(annualHousehold),'wcAnnualHouseholdTip','The annual operating cost is divided by 34,362 Walton County households. This is a cost equivalent, not an estimate of an individual household tax bill.')+
            costContextValue('Monthly per household',preciseMoney(monthlyHousehold),'wcMonthlyHouseholdTip','The annual household cost equivalent of '+preciseMoney(annualHousehold)+' is divided by 12 months.')+
            '</div><p>Household equivalents use 34,362 Walton County households from U.S. Census Bureau statistics. They describe the scale of the department budget and do not represent a bill sent to each household.</p></section>';
        }
      }
      expenseBody.insertAdjacentHTML('afterbegin','<div class="wc-profile-finance-overview">'+recurringGroups.map(function(item){return financeStat(item.label,item.amount,item.prior,recurringTotal);}).join('')+'</div>'+contextHtml);
      if(isBuildingConstruction){
        var utilityMount=document.getElementById('department-building-construction-tables');
        if(utilityMount){utilityMount.classList.add('wc-profile-utility-sheet');expenseBody.appendChild(utilityMount);}
      }
    }

    var capitalRows=expenses.filter(function(row){return row.Object_Type==='Capital Outlay'&&(Number(row.FY2027_Proposed)||0)!==0;});
    var capital=sum(capitalRows,'FY2027_Proposed');
    var capitalItems=capitalRows.length?'<div class="wc-data-table-scroll wc-profile-capital-items"><table class="wc-data-table wc-profile-capital-table"><thead><tr><th>Category</th><th>Item</th><th>Reference</th><th class="wc-num">FY 2027 Final</th></tr></thead><tbody>'+capitalRows.map(function(row){
      var description=row.Note||row.Project_Name||row.Object_Name||'Capital investment';
      var category=row.ME_Type||row.Object_Name||'Capital outlay';
      var details=[];
      if(row.Project_Name&&row.Project_Name!==description) details.push(row.Project_Name);
      if(row.Project_Code) details.push('Project '+row.Project_Code);
      if(row.BCC_Replacement) details.push('Replaces asset '+row.BCC_Replacement);
      return '<tr><td>'+escapeHtml(category)+'</td><td>'+escapeHtml(description)+'</td><td>'+(details.length?details.map(escapeHtml).join(' &middot; '):'&mdash;')+'</td><td class="wc-num">'+money(row.FY2027_Proposed)+'</td></tr>';
    }).join('')+'<tr class="wc-table-total-row"><td colspan="3">Total</td><td class="wc-num">'+money(capital)+'</td></tr></tbody></table></div>':'<p class="wc-profile-finance-note">No capital outlay is budgeted for this department.</p>';
    var capitalButton=snapshot.querySelector('[data-profile-capital-trigger]');
    if(capitalButton) bindSnapshotInformationSheet(capitalButton,'Capital Investments',capitalItems,title.textContent.trim(),'wc-capital-sheet-body');
    var contracts=expenses.filter(function(row){return String(row.Contract_Status||'').trim()&&(Number(row.FY2027_Proposed)||0)!==0;});
    var contractTotal=sum(contracts,'FY2027_Proposed');
    var contractSheetHtml=contracts.length?'<div class="wc-data-table-scroll wc-profile-contract-sheet"><table class="wc-data-table"><thead><tr><th>Service</th><th>Provider</th><th>Contract / Agreement</th><th>Status</th><th class="wc-num">FY 2027 Final</th></tr></thead><tbody>'+contracts.map(function(row){
      var description=row.Note||row.Project_Name||row.Object_Name||'Contractual service';
      var contractLabel='View document';
      var contractCell=row.Contract_Link?'<a href="'+escapeHtml(row.Contract_Link)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(contractLabel)+' <span aria-hidden="true">&rarr;</span></a>':escapeHtml(row.Contract_No||'Not provided');
      return '<tr><td>'+escapeHtml(description)+'</td><td>'+escapeHtml(row.Vendor||'Not listed')+'</td><td>'+contractCell+'</td><td>'+escapeHtml(row.Contract_Status||'Not listed')+'</td><td class="wc-num">'+money(row.FY2027_Proposed)+'</td></tr>';
    }).join('')+'<tr class="wc-table-total-row"><td colspan="4">Total</td><td class="wc-num">'+money(contractTotal)+'</td></tr></tbody></table></div>':'<p class="wc-profile-finance-note">No contractual services are identified for this department.</p>';
    var contractsButton=snapshot.querySelector('[data-profile-contracts-trigger]');
    if(contractsButton) bindSnapshotInformationSheet(contractsButton,'Contractual Services',contractSheetHtml,title.textContent.trim(),'wc-contract-sheet-body');
    enhanceFinanceSheets(expenseQuestion,null,null);
    document.body.classList.remove('wc-board-department-loading');
    var profileMain=document.querySelector('main#content');
    if(profileMain) profileMain.removeAttribute('aria-busy');
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){setTimeout(render,0);},{once:true});
  else setTimeout(render,0);
})();
