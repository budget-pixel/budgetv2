/* Board department staffing tables: each position with a posted job description
   links to it on the County's job descriptions page. That page has no lasting
   address for a single description, so the link opens the list scrolled to the
   job, with its name highlighted and its Description link beside it. */
(function () {
  'use strict';
  const LIST_URL = 'https://waltoncountyfl.munisselfservice.com/employmentopportunities/JobDescriptions.aspx';
  // Position title in the budget: job title exactly as the County lists it.
  // Positions without a clear match are left out and stay plain text.
  const jobs = {
    '4-H Program Assistant': '4-H PROGRAM ASSISTANT',
    'Administrative Assistant': 'ADMINISTRATIVE ASSISTANT',
    'Administrative Project Coordinator': 'ADMINISTRATIVE PROJECT COORDINATOR',
    'Administrative Specialist - Contracts': 'ADMINISTRATIVE SPECIALIST - CONTRACTS',
    'Asphalt Operator I': 'ASPHALT OPERATOR I',
    'Asphalt Operator II': 'ASPHALT OPERATOR II',
    'Assistant Beach Maintenance Specialist Crew Leader': 'ASSISTANT BEACH MAINTENANCE SPECIALIST CREW LEADER',
    'Assistant County Administrator': 'ASSISTANT COUNTY ADMINISTRATOR',
    'Assistant Landscape Crew Leader': 'ASSISTANT LANDSCAPE CREW LEADER',
    'Assistant Recreation Coordinator': 'ASSISTANT RECREATION COORDINATOR',
    'Assistant Road Foreman': 'ASSISTANT ROAD FOREMAN',
    'Assistant Shop Foreman': 'ASSISTANT SHOP FOREMAN - BEACH OPS',
    'Automotive Equipment Technician I': 'AUTOMOTIVE EQUIPMENT TECHNICIAN I',
    'Automotive Equipment Technician II': 'AUTOMOTIVE EQUIPMENT TECHNICIAN II',
    'Automotive Equipment Technician III': 'AUTOMOTIVE EQUIPMENT TECHNICIAN III',
    'Beach Maint Technician Crew Leader': 'BEACH MAINTENANCE TECHNICIAN CREW LEADER',
    'Beach Maintenance Landscape Technician': 'BEACH MAINTENANCE LANDSCAPE TECHNICIAN',
    'Beach Maintenance Specialist': 'BEACH MAINTENANCE SPECIALIST',
    'Beach Maintenance Technician': 'BEACH MAINTENANCE TECHNICIAN',
    'Beach Tram Driver': 'BEACH TRAM DRIVER',
    'Benefits Coordinator': 'BENEFITS COORDINATOR',
    'Building Inspector I': 'BUILDING INSPECTOR I',
    'Building Inspector III': 'BUILDING INSPECTOR III',
    'Building Plans Review Manager': 'BUILDING PLANS REVIEW MANAGER',
    'Building Technician': 'BUILDING TECHNICIAN',
    'Buyer': 'BUYER',
    'Chief Financial Officer': 'CHIEF FINANCIAL OFFICER',
    'Code Compliance Officer Beach': 'CODE COMPLIANCE OFFICER - BEACH',
    'Code Compliance Officer Street': 'CODE COMPLIANCE OFFICER - STREET',
    'Code Compliance Shift Supervisor': 'CODE COMPLIANCE SHIFT SUPERVISOR',
    "Commissioner's Aide": "COMMISSIONER'S AIDE",
    'Content Coordinator': 'CONTENT COORDINATOR',
    'Contracts Coordinator': 'CONTRACTS COORDINATOR',
    'County Shop Foreman': 'COUNTY SHOP FOREMAN',
    'Current Planning Manager': 'CURRENT PLANNING MANAGER',
    'Custodian': 'CUSTODIAN',
    'Deputy County Administrator': 'DEPUTY COUNTY ADMINISTRATOR',
    'Deputy Director of Beach Operations': 'DEPUTY BEACH OPERATIONS DIRECTOR',
    'Deputy Director of Emergency Management': 'DEPUTY EMERGENCY MANAGEMENT DIRECTOR',
    'Director of Beach Operations': 'BEACH OPERATIONS DIRECTOR',
    'Director of Building Construction & Maintenance': 'DIRECTOR OF BUILDING CONSTRUCTION & MAINTENANCE',
    'Director of Emergency Management': 'DIRECTOR OF EMERGENCY MANAGEMENT',
    'Director of Human Resources': 'DIRECTOR OF HUMAN RESOURCES',
    'Director of Planning & Development': 'DIRECTOR OF PLANNING & DEVELOPMENT',
    'Director of Procurement': 'PROCUREMENT DIRECTOR',
    'Electrician Helper': 'ELECTRICIAN HELPER',
    'Emergency Management Logistics Coordinator': 'EMERGENCY MANAGEMENT LOGISTICS COORDINATOR',
    'Emergency Management Specialist': 'EMERGENCY MANAGEMENT SPECIALIST (FT)',
    'Employee Relations Manager': 'EMPLOYEE RELATIONS MANAGER',
    'Engineering Technician I': 'ENGINEERING TECHNICIAN I',
    'Environmental Scientist': 'ENVIRONMENTAL SCIENTIST',
    'Executive Aide To The County Administrator': 'EXECUTIVE AIDE TO THE COUNTY ADMINISTRATOR',
    'Executive Assistant': 'EXECUTIVE ASSISTANT',
    'Facilities Maintenance Technician I': 'FACILITIES MAINTENANCE TECHNICIAN I',
    'Facilities Maintenance Technician II': 'FACILITIES MAINTENANCE TECHNICIAN II',
    'Facilities Maintenance Technician III': 'FACILITIES MAINTENANCE TECHNICIAN III',
    'Fiscal Manager': 'FISCAL MANAGER',
    'General Equipment Operator': 'GENERAL EQUIPMENT OPERATOR',
    'Golf Course Attendant': 'GOLF COURSE ATTENDANT',
    'Golf Course Cook': 'GOLF COURSE COOK',
    'Golf Course Grounds Crew': 'GOLF COURSE GROUNDS CREW',
    'Golf Course Server': 'GOLF COURSE SERVER',
    'Grants Coordinator': 'GRANTS COORDINATOR',
    'Graphic Designer': 'GRAPHIC DESIGNER',
    'Heavy Equipment Operator': 'HEAVY EQUIPMENT OPERATOR',
    'Human Resources Generalist': 'HUMAN RESOURCES GENERALIST',
    'Human Resources Generalist - Tourism': 'HUMAN RESOURCES GENERALIST - TOURISM',
    'Human Resources Technician': 'HUMAN RESOURCES TECHNICIAN',
    'Landscape Maintenance Coordinator': 'BEACH OPERATIONS LANDSCAPE MAINTENANCE COORDINATOR',
    'Lead Solid Waste & Recycling Technician': 'LEAD SOLID WASTE & RECYCLING TECHNICIAN',
    'Library Branch Manager': 'LIBRARY BRANCH MANAGER',
    'Library Clerk': 'LIBRARY CLERK',
    'Library Technical Services Coordinator': 'LIBRARY TECHNICAL SERVICES COORDINATOR',
    'Livability & Tourism Coordinator': 'LIVABILITY & TOURISM COORDINATOR',
    'Logistics Coordinator': 'LOGISTICS COORDINATOR',
    'Marketing Specialist': 'MARKETING SPECIALIST',
    'Mosquito Control Coordinator': 'MOSQUITO CONTROL COORDINATOR',
    'Mosquito Control Manager': 'MOSQUITO CONTROL MANAGER',
    'Mosquito Control Technician I': 'MOSQUITO CONTROL TECHNICIAN I',
    'Mosquito Control Technician II': 'MOSQUITO CONTROL TECHNICIAN II',
    'Mot Flagger': 'MOT FLAGGER',
    'Multimedia Support Specialist': 'MULTIMEDIA SUPPORT SPECIALIST',
    'North Zone Manager': 'NORTH ZONE MANAGER',
    'Office Manager': 'OFFICE MANAGER',
    'Operations Support Specialist': 'CODE COMPLIANCE OPERATIONS SUPPORT SPECIALIST',
    'Outreach Librarian': 'OUTREACH LIBRARIAN',
    'Paralegal': 'PARALEGAL',
    'Parks Maintenance Worker': 'PARKS MAINTENANCE WORKER',
    'Planning Assistant': 'PLANNING ASSISTANT',
    'Planning Technician': 'PLANNING TECHNICIAN',
    'Plans Reviewer': 'PLANS REVIEWER',
    'Probation Officer': 'PROBATION OFFICER',
    'Procurement Analyst': 'PROCUREMENT ANALYST',
    'Procurement Coordinator': 'PROCUREMENT COORDINATOR',
    'Program Development & Outreach Coordinator': 'PROGRAM DEVELOPMENT & OUTREACH COORDINATOR',
    'Projects Manager': 'PROJECTS MANAGER',
    'Public Records Technician I': 'PUBLIC RECORDS TECHNICIAN I',
    'Public Works Director': 'PUBLIC WORKS DIRECTOR',
    'Recovery & Mitigation Coordinator': 'RECOVERY & MITIGATION COORDINATOR',
    'Recreation Program Coordinator': 'RECREATION PROGRAM COORDINATOR',
    'Risk & Safety Manager': 'RISK & SAFETY MANAGER',
    'Road Foreman': 'ROAD FOREMAN',
    'Senior Planner': 'SENIOR PLANNER',
    'Soil Conservation Technician': 'SOIL CONSERVATION TECHNICIAN',
    'Solid Waste & Recycling Technician': 'SOLID WASTE & RECYCLING TECHNICIAN',
    'Solid Waste Foreman': 'SOLID WASTE FOREMAN',
    'Solid Waste General Equipment Operator': 'SOLID WASTE GENERAL EQUIPMENT OPERATOR',
    'Solid Waste Heavy Equipment Operator': 'SOLID WASTE HEAVY EQUIPMENT OPERATOR',
    'Solid Waste Operations Manager': 'SOLID WASTE OPERATIONS MANAGER',
    'Solid Waste Scale Operator': 'SOLID WASTE SCALE OPERATOR',
    'Solid Waste Senior Equipment Operator': 'SOLID WASTE SENIOR EQUIPMENT OPERATOR',
    'Special Projects Coordinator': 'SPECIAL PROJECTS COORDINATOR',
    'Specialty Crew Foreman': 'SPECIALTY CREW FOREMAN',
    'Staff Engineer I': 'STAFF ENGINEER I',
    'Systems Administrator': 'SYSTEMS ADMINISTRATOR',
    'Technology Support Specialist': 'TECHNOLOGY SUPPORT SPECIALIST',
    'Transportation Assistant Crew Leader': 'ASSISTANT TRANSPORTATION CREW LEADER',
    'Transportation Assistant Manager': 'TRANSPORTATION ASSISTANT MANAGER',
    'Transportation Crew Leader': 'TRANSPORTATION CREW LEADER',
    'Transportation Manager': 'TRANSPORTATION MANAGER',
    'Transportation Specialist': 'TRANSPORTATION SPECIALIST',
    'Utility Inspector': 'UTILITY INSPECTOR',
    'Visitor Information Specialist': 'VISITOR INFORMATION SPECIALIST'
  };
  // Departments whose shared title has a description of its own.
  const departmentJobs = {
    'Human Resources': { 'Administrative Assistant': 'ADMINISTRATIVE ASSISTANT - HUMAN RESOURCES' }
  };
  const content = document.getElementById('content');
  const own = departmentJobs[content?.querySelector('.page-title')?.textContent.trim()] || {};
  const encode = text => encodeURIComponent(text).replace(/-/g, '%2D').replace(/'/g, '%27');
  // On the list every job name sits between two "Description" links, which
  // keeps "Library Clerk" from landing on a longer title that contains it.
  const jobUrl = job => LIST_URL + '#:~:text=' + (job === '4-H PROGRAM ASSISTANT' ? '' : 'Description-,') + encode(job) + ',-Description';

  function mount() {
    document.querySelectorAll('[data-dept-panel] .wc-staffing-table:not([data-wc-jobs])').forEach(table => {
      if (!table.tBodies[0]?.rows.length) return;
      table.dataset.wcJobs = '';
      Array.from(table.tBodies[0].rows).forEach(row => {
        const name = row.cells[0]?.firstChild;
        if (!name || name.nodeType !== Node.TEXT_NODE) return;
        const title = name.textContent.trim();
        const job = own[title] || (Object.hasOwn(jobs, title) && jobs[title]);
        if (!job) return;
        const link = document.createElement('a');
        link.className = 'wc-job-link';
        link.href = jobUrl(job);
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = title;
        link.setAttribute('aria-label', title + ': job description on the County’s list (opens in a new tab)');
        name.replaceWith(link);
      });
    });
    const panel = document.querySelector('[data-dept-panel="staffing"]');
    if (panel && !panel.querySelector('.wc-job-help')) {
      const table = panel.querySelector('.wc-job-link')?.closest('.wc-data-table-scroll');
      if (!table) return;
      const help = document.createElement('p');
      help.className = 'wc-job-help';
      help.textContent = 'Click an underlined position to find it on the County’s job descriptions list, then choose Description.';
      table.before(help);
    }
  }
  mount();
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mount(); });
  }).observe(content, { childList: true, subtree: true });
})();
