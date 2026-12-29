const app = document.getElementById("app");

// Green click-to-play cover for YouTube iframes (srcdoc), the same cover the
// department pages use: dark green (#003f28) play button, brighter on hover.
function wcVideoCoverSrcdoc(videoId, playUrl, label){
  const attr = (v) => String(v).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const html = '<style>*{margin:0;padding:0;overflow:hidden}html,body{height:100%;background:#000}a{position:absolute;inset:0;display:block}img{width:100%;height:100%;object-fit:cover}span{position:absolute;left:50%;top:50%;width:68px;height:48px;margin:-24px 0 0 -34px;border-radius:12px;background:rgba(0,63,40,.92);box-shadow:0 4px 16px rgba(0,0,0,.35)}span:after{content:"";position:absolute;left:27px;top:14px;border-style:solid;border-width:10px 0 10px 17px;border-color:transparent transparent transparent #fff}a:hover span,a:focus span{background:#006231}</style>' +
    '<a href="' + attr(playUrl) + '" aria-label="' + attr("Play video: " + label) + '"><img src="https://i.ytimg.com/vi/' + attr(videoId) + '/hqdefault.jpg" alt=""><span></span></a>';
  return attr(html);
}

function escapeHtml(value){
  return String(value ?? "")
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;")
    .replace(/'/g,"&#039;");
}



function displayValue(value, fallback = "Not specified"){
  if(value === null || value === undefined || String(value).trim() === ""){
    return fallback;
  }
  return escapeHtml(value);
}

function parseBudgetAmount(value){
  if(value === null || value === undefined){
    return null;
  }

  let text = String(value).trim();

  if(!text || text.toLowerCase() === "not specified" || text.toLowerCase() === "tbd"){
    return null;
  }

  text = text.replace(/\$/g, "").replace(/,/g, "").trim();

  const multiplierMatch = text.match(/^(-?\d+(?:\.\d+)?)\s*([kKmMbB])$/);

  if(multiplierMatch){
    const number = Number(multiplierMatch[1]);
    const suffix = multiplierMatch[2].toLowerCase();

    if(!Number.isFinite(number)){
      return null;
    }

    if(suffix === "k") return number * 1000;
    if(suffix === "m") return number * 1000000;
    if(suffix === "b") return number * 1000000000;
  }

  const numeric = Number(text);

  if(!Number.isFinite(numeric)){
    return null;
  }

  return numeric;
}

function displayBudgetValue(value, fallback = "Not specified"){
  const amount = parseBudgetAmount(value);

  if(amount === null){
    return displayValue(value, fallback);
  }

  return escapeHtml("$" + Math.round(amount).toLocaleString("en-US"));
}

function hasDisplayValue(value){
  if(value === null || value === undefined){
    return false;
  }

  const text = String(value).trim();

  return text !== "" && text.toLowerCase() !== "not specified" && text.toLowerCase() !== "tbd";
}

function getProjectValue(project, keys, fallback = "Not specified"){
  for(const key of keys){
    if(project[key] !== null && project[key] !== undefined && String(project[key]).trim() !== ""){
      return project[key];
    }
  }
  return fallback;
}

function normalizeProjectSlug(value){
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getRequestedProjectSlug(){
  const params = new URLSearchParams(window.location.search);
  const paramSlug = params.get("project") || params.get("slug");

  if(paramSlug){
    return normalizeProjectSlug(paramSlug);
  }

  const hashSlug = window.location.hash.replace(/^#\/?/, "");

  if(hashSlug){
    return normalizeProjectSlug(hashSlug);
  }

  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const lastPathPart = pathParts[pathParts.length - 1] || "";
  const pathSlug = lastPathPart.replace(/\.html$/i, "");

  if(pathSlug && !/^cip-project$/i.test(pathSlug)){
    return normalizeProjectSlug(pathSlug);
  }

  return "";
}

function projectMatchesRequestedSlug(project, requestedSlug){
  if(!requestedSlug){
    return false;
  }

  if(normalizeProjectSlug(project.slug) === requestedSlug){
    return true;
  }

  const candidates = [
    project.title,
    project.name,
    project.project_name,
    project.location,
    project.project_location,
    project.location_name,
    project.project_code,
    project.code
  ];

  if(candidates.some(value => normalizeProjectSlug(value) === requestedSlug)){
    return true;
  }

  const searchableText = candidates
    .concat([project.slug, project.description, project.overview, project.summary])
    .map(value => String(value ?? "").toLowerCase())
    .join(" ");

  if(requestedSlug === "baldwin-library-learning-center"){
    return searchableText.includes("baldwin") &&
      searchableText.includes("library") &&
      searchableText.includes("learning") &&
      searchableText.includes("center");
  }

  return false;
}

function mergeSameProjectRecords(primaryProject, projects){
  const titleKey = normalizeProjectSlug(primaryProject && primaryProject.title);
  const matches = (projects || []).filter(project =>
    titleKey && normalizeProjectSlug(project && project.title) === titleKey
  );

  if(matches.length < 2){
    return primaryProject;
  }

  const fundingByYear = new Map();
  matches.forEach(project => {
    (project.funding_by_year || []).forEach(item => {
      const year = String(item.year || "").trim();
      const amountValue = Number(item.amount_value || parseBudgetAmount(item.amount) || 0);
      const existing = fundingByYear.get(year);

      if(year && (!existing || amountValue > existing.amount_value)){
        fundingByYear.set(year, {
          year,
          amount_value: amountValue,
          amount: "$" + Math.round(amountValue).toLocaleString("en-US")
        });
      }
    });
  });

  const combinedFunding = Array.from(fundingByYear.values()).sort((a, b) =>
    String(a.year).localeCompare(String(b.year), undefined, { numeric:true })
  );
  const combinedBudget = combinedFunding.reduce((sum, item) => sum + item.amount_value, 0);
  const projectCode = matches
    .map(project => String(project.project_code || "").trim())
    .filter(Boolean)
    .pop() || primaryProject.project_code || "";
  const contracts = matches.flatMap(project => Array.isArray(project.contracts) ? project.contracts : []);
  const timeline = matches.flatMap(project => Array.isArray(project.timeline) ? project.timeline : []);
  const videoUrl = matches
    .map(project => project.video_url || project.youtube_url || project.youtube_video || project.video)
    .find(hasDisplayValue) || primaryProject.video_url || "";

  return Object.assign({}, primaryProject, {
    project_code: projectCode,
    funding_by_year: combinedFunding,
    budget_value: combinedBudget,
    budget: "$" + Math.round(combinedBudget).toLocaleString("en-US"),
    target_years: combinedFunding.map(item => item.year),
    target: combinedFunding.map(item => item.year).join(", "),
    contracts,
    timeline,
    video_url: videoUrl
  });
}

function renderListItem(label, value){
  if(!hasDisplayValue(value)){
    return "";
  }

  return `
    <div class="wc-project-list-item">
      <span>${escapeHtml(label)}</span>
      <strong>${displayValue(value)}</strong>
    </div>
  `;
}

// "12/2026" -> "December 2026", matching the ledgers' date layout.
const TIMELINE_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function formatTimelineDate(value){
  const match = String(value || "").trim().match(/^(\d{1,2})\/(?:\d{1,2}\/)?(\d{4})$/);
  const month = match && TIMELINE_MONTHS[parseInt(match[1], 10) - 1];
  return month ? month + " " + match[2] : value;
}

// Contracts awarded for the project, each linked to its document when a
// url is recorded (see PROJECT_CONTRACTS in cip-projects-data.js).
// "2/26/2026" -> "February 26, 2026".
function formatContractDate(value){
  const match = String(value || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const month = match && TIMELINE_MONTHS[parseInt(match[1], 10) - 1];
  return month ? month + " " + parseInt(match[2], 10) + ", " + match[3] : value;
}

function renderProjectContracts(project){
  const contracts = Array.isArray(project.contracts) ? project.contracts : [];
  if(!contracts.length) return "";
  const items = contracts.map(contract => {
    const label = escapeHtml(contract.contractNumber || "Contract");
    const number = contract.url
      ? `<a href="${escapeHtml(contract.url)}" target="_blank" rel="noopener">${label}</a>`
      : label;
    const meta = [escapeHtml(contract.amount || ""), contract.date ? (contract.dateLabel || "Awarded") + " " + escapeHtml(formatContractDate(contract.date)) : ""].filter(Boolean).join(" &middot; ");
    const phase = contract.phase === "CEI" ? "Construction Engineering & Inspection (CEI)" : (contract.phase || "");
    const amountLine = contract.contractNumber || contract.url ? `${number}${meta ? " &middot; " + meta : ""}` : meta;
    return `<li class="wc-project-contract">
      <span class="wc-project-contract-phase">${escapeHtml(phase)}</span>
      <strong>${escapeHtml(contract.contractor || "")}</strong>
      ${amountLine ? `<span>${amountLine}</span>` : ""}
      ${contract.note ? `<span class="wc-project-contract-note">${escapeHtml(contract.note)}</span>` : ""}
    </li>`;
  }).join("");
  return `
          <section class="wc-project-panel">
            <div class="wc-project-panel-heading">
              <h2>Contracts</h2>
            </div>
            <ul class="wc-project-contracts">${items}</ul>
          </section>`;
}

// Grant agreements that pay for this project (grant-agreements-data.js),
// each with links to its signed documents.
function renderProjectGrants(project){
  const lists = window.wcGrantAgreements || {};
  const key = normalizeProjectSlug(project && project.title);
  const grants = Object.keys(lists).flatMap(dept => lists[dept] || [])
    .filter(grant => grant.project && normalizeProjectSlug(grant.project) === key);
  if(!key || !grants.length) return "";
  const items = grants.map(grant => {
    const docs = (grant.documents || []).map(doc => `<a href="${escapeHtml(doc[1])}" target="_blank" rel="noopener">${escapeHtml(doc[0])}</a>`).join(" &middot; ");
    const meta = [escapeHtml(grant.amount || ""), grant.expires ? "Expires " + escapeHtml(grant.expires) : ""].filter(Boolean).join(" &middot; ");
    return `<li class="wc-project-contract">
      <span class="wc-project-contract-phase">${escapeHtml(grant.grantor || "")}</span>
      <strong>${escapeHtml(grant.grant || "")}</strong>
      ${meta ? `<span>${meta}</span>` : ""}
      ${docs ? `<span>${docs}</span>` : ""}
    </li>`;
  }).join("");
  return `
          <section class="wc-project-panel">
            <div class="wc-project-panel-heading">
              <h2>Grant Agreements</h2>
            </div>
            <ul class="wc-project-contracts">${items}</ul>
          </section>`;
}

// Projects that resurface, pave over or rebuild a road, with the road as it is
// named in road-conditions.json. Signals, turn lanes, sidewalks, drainage and
// new roads are left out: a pavement rating doesn't explain them. So are 13th
// Street and Dalton Drive, whose projects pave a dirt road, and roads that
// neither pavement study rated.
const PAVEMENT_PROJECT_ROADS = {
  "allen-loop-roadway-and-drainage-improvement": ["ALLEN LOOP DR|SANTA ROSA BEACH"],
  "chat-holley-road-resurfacing": ["CHAT HOLLY RD|SANTA ROSA BEACH"],
  "cr-393-n-roadway-and-pedestrian-improvements-phase-2": ["N CO HIGHWAY 393|SANTA ROSA BEACH"],
  "cr-395-roadway-and-pedestrian-improvements-us-98-to-bay": ["N CO HIGHWAY 395|SANTA ROSA BEACH"],
  "driftwood-and-ellis-roadway-and-drainage-improvements": ["DRIFTWOOD RD|MIRAMAR BEACH", "ELLIS RD|MIRAMAR BEACH"],
  "east-point-washington-roadway-and-pedestrian-improvements": ["E POINT WASHINGTON RD|SANTA ROSA BEACH"],
  "poinciana-blvd-roadway-drainage-and-pedestrian-improvements": ["POINCIANA BLVD|MIRAMAR BEACH"],
  "veterans-road-improvements-and-extensions": ["VETERANS RD|SANTA ROSA BEACH"],
  // Finished after the south study was posted.
  "carolyn-lane-resurfacing": ["CAROLYN LN|SANTA ROSA BEACH"],
  "county-highway-83-south-resurfacing": ["S CO HIGHWAY 83|SANTA ROSA BEACH"],
  "cr-283-s-resurfacing": ["CO HIGHWAY 283 S|SANTA ROSA BEACH"],
  "cr-393-n-roadway-and-pedestrian-improvements-phase-i": ["N CO HIGHWAY 393|SANTA ROSA BEACH"],
  "mack-bayou-road-resurfacing": ["MACK BAYOU RD|SANTA ROSA BEACH"],
  "mack-bayou-roadway-and-pedestrian-improvements": ["MACK BAYOU RD|SANTA ROSA BEACH"],
  "pisces-drive-resurfacing": ["PISCES DR|SANTA ROSA BEACH"],
  // North Walton.
  "cook-road-reconstruction": ["COOK RD|WESTVILLE"],
  "county-line-road-paving-resurfacing": ["COUNTY LINE RD|LAUREL HILL"],
  "cr-280-bob-sikes-roadway-resurfacing-project-phase-1": ["BOB SIKES RD|DEFUNIAK SPRINGS"],
  "oak-grove-road-phase-2-reconstruction-resurfacing": ["OAK GROVE RD|WESTVILLE"],
  "watson-road-paving-resurfacing": ["WATSON RD|DEFUNIAK SPRINGS"]
};
const PAVEMENT_CONDITIONS_URL = new URL("../static-data/road-conditions.json?v=c6e001cae1", new URL("./", document.currentScript.src)).href;

// The study's own condition names and ranges (also in road-lookup.js).
const PAVEMENT_SCALE = [["Failed", 0, 10], ["Serious", 11, 25], ["Very Poor", 26, 40], ["Poor", 41, 55], ["Fair", 56, 70], ["Satisfactory", 71, 85], ["Good", 86, 100]];
function pavementCondition(score){
  return PAVEMENT_SCALE.find(step => score <= step[2])[0];
}
// A thin bar from 0 to 100 with a mark at each road's rating, and the ranges
// behind "See ratings".
function pavementScaleHtml(scores){
  const current = scores.map(pavementCondition);
  return `<div class="wc-project-pavement-bar" aria-hidden="true">${scores.map(score => `<i style="left:${score}%"></i>`).join("")}</div>
    <details class="wc-project-pavement-ratings"><summary>See ratings</summary><ul class="wc-road-scale wc-road-scale-list" aria-label="Rating scale">${PAVEMENT_SCALE.map(([name, low, high]) =>
    `<li data-condition="${name.toLowerCase().replace(" ", "-")}"${current.includes(name) ? ' aria-current="true"' : ""}><span>${name}</span> <span>${low}–${high}</span></li>`).join("")}</ul></details>`;
}

function showPavementCondition(project){
  const roads = PAVEMENT_PROJECT_ROADS[project.slug];
  const details = app.querySelector("[data-project-details]");
  if(!roads || !details) return;
  fetch(PAVEMENT_CONDITIONS_URL).then(response => response.ok ? response.json() : Promise.reject(new Error("Pavement ratings are unavailable"))).then(data => {
    const rated = roads.filter(road => data.roads[road]);
    if(!rated.length) return;
    const complete = String(project.sheet_status || "").trim().toLowerCase() === "complete";
    const lines = rated.map(road => {
      const score = data.roads[road][0];
      const name = roads.length > 1 ? road.split("|")[0].toLowerCase().replace(/\brd$/, "road").replace(/\bln$/, "lane").replace(/\be\b/, "east").replace(/\bw\b/, "west").replace(/\b[a-z]/g, letter => letter.toUpperCase()) + ": " : "";
      return `${escapeHtml(name)}${pavementCondition(score)}, ${score} out of 100`;
    });
    const study = data.studies[data.roads[rated[0]][4]];
    const slot = document.createElement("div");
    slot.className = "wc-project-list-item wc-project-pavement";
    slot.innerHTML = `<span>${complete ? "Pavement Condition Before Work" : "Pavement Condition"}</span><strong>${lines.join("<br>")}${study ? `<small>${escapeHtml(study)}</small>` : ""}</strong>`;
    details.appendChild(slot);
    details.insertAdjacentHTML("beforeend", pavementScaleHtml(rated.map(road => data.roads[road][0])));
  }).catch(() => { /* the page stands without it */ });
}

// The project's road on a map (road-map.js, project-roads-data.js). Rating colors
// show only where the page gives the pavement condition too.
const ROAD_SECTIONS_URL = new URL("../static-data/road-sections.json?v=6bd8563fba", new URL("./", document.currentScript.src)).href;
function projectRoads(project){
  return (!isStaffEditor() && window.wcRoadMap && window.wcProjectRoads && window.wcProjectRoads[project.slug]) || [];
}
// Intersections, turn lanes and bridges get a pin instead. Bridges open wider,
// since most are out of town.
function projectPins(project){
  if(isStaffEditor() || !window.wcRoadMap) return null;
  const crossing = (window.wcProjectIntersections || {})[project.slug];
  const bridge = (window.wcProjectBridges || {})[project.slug];
  return crossing ? { pins:crossing, zoom:16 } : bridge ? { pins:bridge, zoom:14 } : null;
}
function showRoadMap(project){
  const panel = app.querySelector("[data-project-map]");
  if(!panel) return;
  const spots = projectPins(project);
  if(spots) return wcRoadMap(panel.querySelector(".wc-road-map"), { label:escapeHtml(project.title), streets:[], focus:[], sections:[], ...spots });
  const listed = projectRoads(project);
  const roads = listed.filter(road => road !== "part");
  const names = [...new Set(roads.map(road => `'${road.split("|")[0]}'`))].join(",");
  const rated = PAVEMENT_PROJECT_ROADS[project.slug] || [];
  const complete = String(project.sheet_status || "").trim().toLowerCase() === "complete";
  Promise.all([wcRoadMap.sections(ROAD_SECTIONS_URL), wcRoadMap.streets({ where:`RoadFullName IN (${names})` })]).then(([sections, records]) => {
    const streets = records.filter(({ row }) => roads.includes(row.RoadFullName.trim() + "|" + String(row.LMunicipality || row.RMunicipality || "").trim())).flatMap(street => street.paths);
    const shown = rated.flatMap(sections);
    if(!streets.length) return panel.remove();
    wcRoadMap(panel.querySelector(".wc-road-map"), {
      label:escapeHtml(project.title), streets, focus:streets, sections:shown,
      note:[complete && shown.length ? "Ratings are from before the work." : "", listed.includes("part") ? `The map shows the full length of the road${roads.length > 1 ? "s" : ""}. This project may cover only part.` : ""].filter(Boolean).join(" ")
    });
  }).catch(() => panel.remove());
}

function renderUnifiedProjectTimeline(project){
  const startDate = formatTimelineDate(getProjectValue(project,["start_date","estimated_start_date"],""));
  const completionDate = formatTimelineDate(getProjectValue(project,["estimated_completion_date","est_completion_date","completion_date"],""));
  const isComplete = String(project.status_text || project.status || "").trim().toLowerCase() === "complete";
  const parts = [];

  if(hasDisplayValue(startDate)) parts.push(`<span>Start: ${displayValue(startDate)}</span>`);
  if(hasDisplayValue(completionDate)) parts.push(`<span>${isComplete ? "Completed" : "Est. Completion"}: ${displayValue(completionDate)}</span>`);

  return parts.length
    ? parts.join('<span class="wc-project-timeline-separator" aria-hidden="true">·</span>')
    : "";
}

// Month number since year 0, for putting phases in date order; null if the
// date is blank or TBD.
function phaseMonth(value){
  const text = formatTimelineDate(value);
  const match = String(text || "").trim().match(/^([A-Za-z]+) (\d{4})$/);
  const month = match ? TIMELINE_MONTHS.indexOf(match[1]) : -1;
  return month === -1 ? null : Number(match[2]) * 12 + month;
}

// The project's phases (design, construction...). A single phase that only
// repeats the status and dates above is left out.
function renderProjectPhases(project){
  const phases = (Array.isArray(project.phases) ? project.phases : []).filter(phase => hasDisplayValue(phase.name));
  if(!phases.length) return "";
  if(phases.length === 1){
    const only = phases[0];
    const completion = project.estimated_completion_date || "";
    const adds = (value, shown) => hasDisplayValue(value) && formatTimelineDate(value) !== formatTimelineDate(shown || "");
    if(!adds(only.start_date, project.start_date) && !adds(only.complete_date, completion)) return "";
  }
  const ordered = phases.slice();
  const months = phases.map(phase => phaseMonth(phase.start_date));
  if(months.every(month => month !== null)) ordered.sort((a, b) => phaseMonth(a.start_date) - phaseMonth(b.start_date));
  return `
            <ul class="wc-project-phases" aria-label="Project phases">${ordered.map(phase => {
    const dates = [
      hasDisplayValue(phase.start_date) ? "Start: " + displayValue(formatTimelineDate(phase.start_date)) : "",
      hasDisplayValue(phase.complete_date) ? (/^complete$/i.test(phase.status) ? "Completed" : "Est. Completion") + ": " + displayValue(formatTimelineDate(phase.complete_date)) : ""
    ].filter(Boolean).join(" &middot; ");
    return `
              <li><div><strong>${displayValue(phase.name)}</strong>${hasDisplayValue(phase.status) ? `<span class="wc-project-phase-status">${displayValue(phase.status)}</span>` : ""}</div>${dates ? `<p>${dates}</p>` : ""}</li>`;
  }).join("")}
            </ul>`;
}

function getYouTubeEmbedUrl(project){
  const rawValue = getProjectValue(project,["video_url","youtube_url","youtube_video","project_video","video"],"");

  if(!hasDisplayValue(rawValue)) return "";

  const value = String(rawValue).trim();
  let videoId = "";

  if(/^[a-zA-Z0-9_-]{11}$/.test(value)){
    videoId = value;
  }else{
    try{
      const url = new URL(value);
      const host = url.hostname.replace(/^www\./, "").toLowerCase();

      if(host === "youtu.be") videoId = url.pathname.split("/").filter(Boolean)[0] || "";
      if(host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com"){
        videoId = url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/)?.[1] || "";
      }
    }catch(error){
      return "";
    }
  }

  return /^[a-zA-Z0-9_-]{11}$/.test(videoId)
    ? `https://www.youtube-nocookie.com/embed/${videoId}?controls=1&modestbranding=1&rel=0&playsinline=1`
    : "";
}

function renderProjectVideo(project){
  const embedUrl = getYouTubeEmbedUrl(project);

  if(!embedUrl) return "";

  return `
    <section class="wc-project-panel wc-project-video-panel">
      <h2>Project Video</h2>
      <div class="wc-project-video-frame">
        <iframe src="${escapeHtml(embedUrl)}" title="${escapeHtml(project.title || "Capital project")} video" srcdoc="${wcVideoCoverSrcdoc((embedUrl.match(/embed\/([^?]+)/) || [])[1] || "", embedUrl + "&autoplay=1", (project.title || "Capital project") + " video")}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
    </section>
  `;
}

function normalizeProjectImages(project){
  if(Array.isArray(project.images) && project.images.length){
    return project.images
      .map(image => {
        if(typeof image === "string"){
          return {
            url:image,
            caption:""
          };
        }

        return {
          url:image.url || image.src || "",
          caption:image.caption || image.alt || ""
        };
      })
      .filter(image => image.url);
  }

  if(project.image_url){
    return [{
      url:project.image_url,
      caption:project.image_caption || project.image_alt || ""
    }];
  }

  const fallbackSlugs = [
    project.slug,
    normalizeProjectSlug(project.title),
    normalizeProjectSlug(project.name),
    normalizeProjectSlug(project.project_name),
    normalizeProjectSlug(project.proposal_name),
    normalizeProjectSlug(project.location),
    normalizeProjectSlug(project.location_name),
    normalizeProjectSlug(project.description),
    normalizeProjectSlug(project.pertinent_information)
  ].filter(Boolean);

  if(fallbackSlugs.some(slug => /hu(?:ck|ch)aba/.test(slug) && /(?:^|-)r(?:oa)?d(?:-|$)|bridge/.test(slug))){
    return [{
      url:"../assets/images/project-images/huckaba-road-604114-bridge-replacement-featured.webp",
      caption:""
    }];
  }

  return [];
}

function handleProjectImageError(imageElement){
  const imageCard = imageElement.closest(".wc-project-image-card");
  const imagePanel = imageElement.closest(".wc-project-panel");

  if(imageCard){
    imageCard.remove();
  }

  if(imagePanel && !imagePanel.querySelector(".wc-project-image-card")){
    imagePanel.remove();
  }
}

function openProjectLightbox(src, caption){
  const lightbox = document.getElementById("wcProjectLightbox");
  const image = document.getElementById("wcProjectLightboxImage");
  const captionEl = document.getElementById("wcProjectLightboxCaption");

  if(!lightbox || !image || !captionEl){
    return;
  }

  image.src = src;
  image.alt = caption || "Project image";
  captionEl.textContent = caption || "";
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}

function closeProjectLightbox(){
  const lightbox = document.getElementById("wcProjectLightbox");
  const image = document.getElementById("wcProjectLightboxImage");

  if(!lightbox || !image){
    return;
  }

  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden","true");
  image.src = "";
  document.body.style.overflow = "";
}

window.addEventListener("keydown", event => {
  if(event.key === "Escape"){
    closeProjectLightbox();
  }
});

function renderProjectImages(project){
  const images = normalizeProjectImages(project);

  if(!images.length){
    return "";
  }

  return `
    <section class="wc-project-panel" data-project-images>
      <h2>${images.length === 1 ? "Project Image" : "Project Images"}</h2>
      <div class="wc-project-image-grid">
        ${images.map(image => `
          <figure class="wc-project-image-card">
            <img src="${escapeHtml(image.url)}" alt="${escapeHtml(image.caption || project.title || "Project image")}" loading="lazy" decoding="async" onerror="handleProjectImageError(this)" onclick="openProjectLightbox('${escapeHtml(image.url)}','${escapeHtml(image.caption || project.title || "Project image")}')">
            ${image.caption ? `<figcaption>${escapeHtml(image.caption)}</figcaption>` : ""}
          </figure>
        `).join("")}
      </div>
    </section>
  `;
}

function normalizeFundingBreakdown(project){
  const possibleBreakdowns = [
    project.funding_by_year,
    project.fiscal_year_breakdown,
    project.funding_breakdown,
    project.yearly_funding,
    project.budget_by_year,
    project.fy_breakdown
  ];

  const breakdown = possibleBreakdowns.find(item => Array.isArray(item) && item.length);

  if(!breakdown){
    return [];
  }

  return breakdown
    .map(item => {
      if(Array.isArray(item)){
        return {
          year:item[0],
          amount:item[1]
        };
      }

      return {
        year:item.year || item.fiscal_year || item.fy || item.label,
        amount:item.amount || item.value || item.budget || item.funding || item.total
      };
    })
    .filter(item => item.year || item.amount);
}

function renderFundingBreakdown(project, heading, style){
  const yearlyFunding = normalizeFundingBreakdown(project);

  if(!yearlyFunding.length){
    return "";
  }

  return `
    <h2${style ? ` style="${style}"` : ""}>${heading}</h2>
    <div class="wc-project-year-breakdown">
      ${yearlyFunding.map(item => `
        <div class="wc-project-year-row">
          <span>${displayValue(item.year)}</span>
          <strong>${displayBudgetValue(item.amount)}</strong>
        </div>
      `).join("")}
    </div>
  `;
}


function renderStaffDeliveryValue(project){
  if(!project.has_in_house_engineering){
    return "";
  }

  const value = project.in_house_engineering_value_formatted || displayValue(project.in_house_engineering_value);
  const rows = Array.isArray(project.in_house_engineering_rows) ? project.in_house_engineering_rows : [];

  return `
    <section class="wc-project-panel">
      <h2>In-House Engineering</h2>
      <div class="wc-project-staff-value">
        <span class="wc-project-staff-label">Estimated Outsource Cost Avoidance</span>
        <strong>${displayValue(value)}</strong>
        <p>Engineering services for this project are being delivered by Walton County staff rather than external consultants.</p>

        ${rows.length ? `
          <div class="wc-project-staff-rows">
            ${rows.map(row => `
              <div class="wc-project-staff-row">
                <span>${displayValue(row.year,"Fiscal Year")}</span>
                <strong>${displayValue(row.amount)}</strong>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>
    </section>
  `;
}

// The staff update page draws this same page and puts its fields in the budget
// and status boxes, so those boxes are kept there.
function isStaffEditor(){
  return window.wcCipRowsSupplied === true;
}

// The sheet's status. Where it is blank, the project's phase stands in for it.
function projectStatusFact(project, statusText){
  const status = String(statusText || "").trim();
  const phase = String(project.phase_text || "").trim();
  if(!hasDisplayValue(status) || /^(none|identification|status not specified)$/i.test(status)) return { label:"Planned", note:"" };
  if(status === phase) return { label:phase + " phase", note:"" };
  return { label:status, note:phase && !/^(none|identification)$/i.test(phase) && !(/^complete$/i.test(status) && /construction/i.test(phase)) ? phase + " phase" : "" };
}

function renderProjectFacts(project, facts){
  const complete = facts.status.toLowerCase() === "complete";
  const status = projectStatusFact(project, facts.status);
  const completion = formatTimelineDate(getProjectValue(project,["estimated_completion_date","est_completion_date","completion_date"],""));
  const hasDate = hasDisplayValue(completion) && !/^none$/i.test(completion);
  const years = normalizeFundingBreakdown(project).map(item => String(item.year || "").replace(/^FY ?/, "FY ")).filter(Boolean);
  const items = [
    ["Status", status.label, status.note],
    [complete ? "Completed" : "Est. Completion", hasDate ? completion : complete ? "Date not listed" : "No date set yet", ""],
    ["Project Budget", facts.budget, years.length === 1 && !facts.showsYears ? years[0] : ""],
    ["Funding Source", facts.funding, ""]
  ].filter(item => hasDisplayValue(item[1]));
  return `<dl class="wc-project-facts">${items.map(([label, value, note]) =>
    `<div><dt>${label}</dt><dd>${escapeHtml(value)}${note ? `<small>${escapeHtml(note)}</small>` : ""}</dd></div>`).join("")}</dl>`;
}

// Long overviews show their first lines, with the rest behind "Read more".
function foldOverview(){
  const text = app.querySelector(".wc-project-overview-text");
  if(!text || isStaffEditor()) return;
  text.classList.add("is-folded");
  if(text.scrollHeight < text.clientHeight + 60){
    text.classList.remove("is-folded");
    return;
  }
  text.id = "wcProjectOverview";
  text.insertAdjacentHTML("afterend", '<button type="button" class="wc-project-read-more" aria-expanded="false" aria-controls="wcProjectOverview">Read more</button>');
  text.nextElementSibling.addEventListener("click", event => {
    const folded = text.classList.toggle("is-folded");
    event.currentTarget.textContent = folded ? "Read more" : "Show less";
    event.currentTarget.setAttribute("aria-expanded", String(!folded));
  });
}

function renderProjectPage(){
  const slug = getRequestedProjectSlug();
  const projects = Array.isArray(window.wcCipProjects) ? window.wcCipProjects : [];
  const matchedProject = projects.find(p => projectMatchesRequestedSlug(p, slug));
  const project = matchedProject ? mergeSameProjectRecords(matchedProject, projects) : null;
  if(!project){

    app.innerHTML = `
      <div class="wc-project-not-found">
        <h1>Project Not Found</h1>
        <p>The requested project could not be located.</p>
      </div>
    `;

    return;
  }

  const category = getProjectValue(project,["category_label","category"]);
  const title = getProjectValue(project,["title"],"Untitled Project");
  const description = getProjectValue(project,["description","overview","summary"],"");
  const statusText = getProjectValue(project,["status_text","status"],"Status not specified");
  const statusClass = escapeHtml(project.status_class || "wc-status-planning");
  const recordedBudget = getProjectValue(project,["budget","project_budget","total_budget","cost"]);
  const fundingBreakdownTotal = normalizeFundingBreakdown(project).reduce((sum, item) => {
    const amount = parseBudgetAmount(item.amount);
    return sum + (amount === null ? 0 : amount);
  }, 0);
  const recordedBudgetAmount = parseBudgetAmount(recordedBudget);
  // The fiscal-year breakdown includes both Past CIP and current/future
  // appropriations. Use its full total when it exceeds the stored headline
  // (historical-only records can otherwise carry a placeholder $0), while
  // preserving a larger authoritative total when the breakdown is partial.
  const budget = fundingBreakdownTotal > 0
    ? Math.max(fundingBreakdownTotal, recordedBudgetAmount === null ? 0 : recordedBudgetAmount)
    : recordedBudget;
  // Design, permitting and study work with no dollar figure was done by
  // County staff: say In-House instead of $0.
  const isInHouseWork = fundingBreakdownTotal <= 0 && !(recordedBudgetAmount > 0) &&
    (normalizeFundingBreakdown(project).some(item => item.amount === "In-House") ||
      !/construction/i.test(String(project.phase_text || project.phase || "")));
  const funding = getProjectValue(project,["funding_label","funding","funding_source","source"]);
  const district = getProjectValue(project,["district","commission_district"]);
  const target = getProjectValue(project,["target","target_year","year","fiscal_year"]);
  const department = getProjectValue(project,["department","related_department","dept"]);
  const location = getProjectValue(project,["location","project_location","address"]);

  const editing = isStaffEditor();
  const budgetText = isInHouseWork ? "In-House" : displayBudgetValue(project.past_budget_value ? "$" + project.past_budget_value.toLocaleString("en-US") : budget);
  // One year that holds the whole budget is already in the facts above.
  const years = normalizeFundingBreakdown(project);
  const showsYears = years.length > 1 || (years.length === 1 && !isInHouseWork && displayBudgetValue(years[0].amount) !== budgetText);
  const phases = renderProjectPhases(project);
  const hasMap = projectRoads(project).length || projectPins(project);

  app.innerHTML = `

    <div class="wc-project-page">

      <section class="wc-project-hero">
        <div class="page-eyebrow">${displayValue(category, "Capital Projects")}</div>
        <h1 class="wc-project-title page-title">
          ${displayValue(title)}
        </h1>
      </section>

      ${editing ? "" : renderProjectFacts(project, { status:statusText, budget:budgetText, funding, showsYears })}

      <div class="wc-project-grid">

        <div class="wc-project-stack">

          ${hasDisplayValue(description) ? `<section class="wc-project-panel">
            <h2>Project Overview</h2>
            <p class="wc-project-overview-text">${displayValue(description)}</p>
          </section>` : ""}

          ${renderProjectVideo(project)}

          ${editing ? `<section class="wc-project-panel">
            <h2>Budget & Funding Summary</h2>

            <div class="wc-project-budget-highlight">
              <span>Project Budget</span>
              <strong>${budgetText}</strong>
            </div>

            <div class="wc-project-list">
              ${renderListItem("Funding Source", funding)}
            </div>

            ${renderFundingBreakdown(project, "Fiscal Year Breakdown", "margin-top:26px;")}
          </section>` : showsYears ? `<section class="wc-project-panel">
            ${renderFundingBreakdown(project, "Budget by Fiscal Year", "")}
          </section>` : ""}

          ${renderStaffDeliveryValue(project)}

        </div>

        <div class="wc-project-stack">

          <section class="wc-project-panel">
            <h2>Project Details</h2>
            <div class="wc-project-list" data-project-details>
              ${renderListItem("Project Number", project.project_code)}
              ${renderListItem("Department", department)}
              ${renderListItem("Project Manager", project.project_manager)}
              ${renderListItem("District", district)}
              ${renderListItem("Location", location)}
              ${editing ? "" : renderListItem("Start Date", formatTimelineDate(getProjectValue(project,["start_date","estimated_start_date"],"")))}
            </div>
          </section>

          ${editing ? `<section class="wc-project-panel">
            <div class="wc-project-panel-heading">
              <h2>Status & Timeline</h2>
              <span class="wc-project-panel-status ${statusClass}">${displayValue(statusText)}</span>
            </div>
            <div class="wc-project-timeline">
              ${renderUnifiedProjectTimeline(project)}
            </div>${phases}
          </section>` : phases ? `<section class="wc-project-panel">
            <h2>Project Phases</h2>${phases}
          </section>` : ""}
${renderProjectContracts(project)}
${renderProjectGrants(project)}
${hasMap ? "" : renderProjectImages(project)}
        </div>

      </div>

      ${hasMap ? `<div class="wc-project-media">
        ${renderProjectImages(project)}
        <section class="wc-project-panel" data-project-map>
        <h2>${projectPins(project) ? "Location Map" : "Road Map"}</h2>
        <div class="wc-road-map"></div>
      </section>
      </div>` : ""}

      <div id="wcProjectLightbox" class="wc-project-lightbox" aria-hidden="true">
        <div class="wc-project-lightbox-inner">
          <button class="wc-project-lightbox-close" type="button" aria-label="Close image" onclick="closeProjectLightbox()">x</button>
          <img id="wcProjectLightboxImage" src="" alt="">
          <div id="wcProjectLightboxCaption" class="wc-project-lightbox-caption"></div>
        </div>
      </div>
      </div>
  `;
  foldOverview();
  showPavementCondition(project);
  balanceColumns(project);
  showRoadMap(project);

}

// Phases, contracts, grants and in-house engineering can sit in either column.
// Each stays where it starts unless moving it brings the columns closer in height.
function balanceColumns(project){
  const [left, right] = app.querySelectorAll(".wc-project-stack");
  if(isStaffEditor() || left.offsetTop !== right.offsetTop) return;
  const engineering = left.querySelector(".wc-project-staff-value")?.closest(".wc-project-panel");
  const boxes = [engineering, ...[...right.children].filter(panel => !panel.matches(":has([data-project-details]), [data-project-images]"))].filter(Boolean);
  const bottom = stack => stack.lastElementChild.getBoundingClientRect().bottom;
  // The pavement rating loads later and makes the details about this much taller.
  const rating = PAVEMENT_PROJECT_ROADS[project.slug] ? 120 : 0;
  const MOVE_COST = 60;
  const arrange = choice => boxes.forEach((box, i) => ((box === engineering) === Boolean(choice >> i & 1) ? right : left).append(box));
  let best = { choice:0, score:Infinity };
  for(let choice = 0; choice < 2 ** boxes.length; choice++){
    arrange(choice);
    const moves = boxes.filter((box, i) => choice >> i & 1).length;
    const score = Math.abs(bottom(left) - bottom(right) - rating) + moves * MOVE_COST;
    if(score < best.score) best = { choice, score };
  }
  arrange(best.choice);
}

function initProjectPage(){
  if(!app){
    return;
  }

  app.innerHTML = '<div class="wc-data-loading">Loading capital project...</div>';

  const ready = window.wcCipProjectsReady || Promise.resolve(window.wcCipProjects || []);

  ready.then(() => {
    renderProjectPage();
  }).catch(error => {
    console.error("Walton CIP: failed to initialize project detail", error);
    app.innerHTML = '<div class="wc-project-not-found"><h1>Project Not Found</h1><p>Capital project data could not be loaded.</p></div>';
  });
}

initProjectPage();
