// "Who Maintains My Road?" on the Public Works page. Reads the County's live
// street layer (the one behind the County Maintained Roads map), so answers
// follow the County's own records. The street list is loaded once and searched
// in the browser; what a visitor types is not sent anywhere.
(function () {
  "use strict";
  var root = document.querySelector("[data-road-lookup]");
  if (!root) return;
  var SERVICES = "https://services1.arcgis.com/TaXHPwWfIMuzJ7Ov/arcgis/rest/services/";
  var STREETS = SERVICES + "AddressVerification_Points/FeatureServer/1/query";
  var CITY_LIMITS = SERVICES + "EnerGov/FeatureServer/52/query";
  // The County's own form for reporting a road problem.
  var SERVICE_REQUEST = "https://waltongis.maps.arcgis.com/apps/instant/reporter/index.html?appid=320d3381da284c64ade62a52f3f4ca6a";
  // Where the street layer leaves "Maintained By" blank, the answer comes from the
  // County's approved 2026 County Maintained Road list. Its 1,581 roads were
  // matched to the blank streets by name and length on December 28, 2026.
  // LISTED: on the list. PART: [miles on the list, miles of road]. UNSURE: the
  // name is on the list but the lengths don't settle which part. Any other
  // blank street is not on the list.
  var LISTED = [
    "2ND ST|DEFUNIAK SPRINGS", "BOBWHITE LN|DEFUNIAK SPRINGS", "CHARLES RUSHING RD|PONCE DE LEON", "CHURCH RD|PONCE DE LEON",
    "CLAREON DR|INLET BEACH", "CLAYTON LN|SANTA ROSA BEACH", "DOODLE'S FOREST RD|SANTA ROSA BEACH", "DOVER LN|INLET BEACH",
    "E BLUEBOTTLE CT|DEFUNIAK SPRINGS", "E CO HIGHWAY 30A|INLET BEACH", "E KATHY LN|FREEPORT", "EDEN GARDENS RD|SANTA ROSA BEACH",
    "EDGEWOOD TER|SANTA ROSA BEACH", "ELMWOOD RD|DEFUNIAK SPRINGS", "EMMA HUGGINS LN|SANTA ROSA BEACH", "FOREMAN RD|DEFUNIAK SPRINGS",
    "FORMBY ST|FREEPORT", "HOMESTEAD ST|NICEVILLE", "HOWLIN RD S|DEFUNIAK SPRINGS", "JANET LN|SANTA ROSA BEACH",
    "LAURAY CT|FREEPORT", "LONG CREEK LN|DEFUNIAK SPRINGS", "MATISSE LN|DEFUNIAK SPRINGS", "MICHAELA LN|SANTA ROSA BEACH",
    "MIDNIGHT DR|DEFUNIAK SPRINGS", "MIMOSA DR|FREEPORT", "N DENO DR|SANTA ROSA BEACH", "O'DANIELS WAY|DEFUNIAK SPRINGS",
    "PARK RD|FREEPORT", "PATRICK DR|DEFUNIAK SPRINGS", "PELICAN GLIDE LN|INLET BEACH", "RENOIR CT|DEFUNIAK SPRINGS",
    "RICHARDS LN|DEFUNIAK SPRINGS", "RODIN RD|DEFUNIAK SPRINGS", "S CHURCH ST|SANTA ROSA BEACH", "S DENO DR|SANTA ROSA BEACH",
    "S MOSSY CREEK RD|DEFUNIAK SPRINGS", "S SPOOKY LN|SANTA ROSA BEACH", "SANDY DUNES CIR|MIRAMAR BEACH", "SEA GRADE RD|SANTA ROSA BEACH",
    "SEABREEZE PL|INLET BEACH", "SIERRA CT|SANTA ROSA BEACH", "SPOTTED DOLPHIN RD|SANTA ROSA BEACH", "SUGAR DR|SANTA ROSA BEACH",
    "SUSSEX DR|DEFUNIAK SPRINGS", "SUZANNE DR|SANTA ROSA BEACH", "TOM NOLIN RD|WESTVILLE", "URBAN DR|DEFUNIAK SPRINGS",
    "W LAFAVRE LN|DEFUNIAK SPRINGS"
  ];
  var PART = {"FRAZIER RD|DEFUNIAK SPRINGS": [0.12, 0.21], "GRACE DR|DEFUNIAK SPRINGS": [0.05, 0.55], "JOYCE CREEK LNDG|FREEPORT": [0.1, 0.16], "WALTER'S RD|DEFUNIAK SPRINGS": [0.26, 0.33], "GARDEN LANE DR|SANTA ROSA BEACH": [0.08, 0.24], "MCDOWELL ST|SANTA ROSA BEACH": [0.06, 0.18], "D L GODWIN RD|FREEPORT": [0.07, 0.11], "E M WHITE RD|DEFUNIAK SPRINGS": [0.45, 4.62], "TEAK DR|SANTA ROSA BEACH": [0.05, 0.15], "DEWEY DR|DEFUNIAK SPRINGS": [0.14, 0.51]};
  var UNSURE = [
    "BAYVIEW DR|FREEPORT", "DOUG CASSIDAY RD|PONCE DE LEON", "E HEATHER AVE|DEFUNIAK SPRINGS", "FLOUNDER ST|SANTA ROSA BEACH",
    "GARRETT LN|FREEPORT", "HIGH LONESOME RD|DEFUNIAK SPRINGS", "HILL ST|DEFUNIAK SPRINGS", "OLD FERRY RD|SANTA ROSA BEACH",
    "PINES ST|NICEVILLE", "RAILROAD AVE|DEFUNIAK SPRINGS", "SITE C-6 RD|FREEPORT", "SUE LN|DEFUNIAK SPRINGS",
    "TURKEY CREEK RD|DEFUNIAK SPRINGS"
  ];
  var PAGE_SIZE = 2000;
  var MAX_RESULTS = 8;
  var input = root.querySelector("input");
  var list = root.querySelector("[data-road-results]");
  var statusEl = root.querySelector("[data-road-status]");
  var answer = root.querySelector("[data-road-answer]");
  var roads = null;
  var loading = null;
  var requestId = 0;

  var WORDS = {
    ALY: "Alley", AVE: "Avenue", BLVD: "Boulevard", CIR: "Circle", CO: "County", CRES: "Crescent", CRST: "Crest",
    CSWY: "Causeway", CT: "Court", CV: "Cove", DR: "Drive", HL: "Hill", HWY: "Highway", LN: "Lane", LNDG: "Landing",
    PKWY: "Parkway", PL: "Place", PSGE: "Passage", PT: "Point", RD: "Road", RDG: "Ridge", SQ: "Square", ST: "Street",
    TER: "Terrace", TRCE: "Trace", TRL: "Trail", XING: "Crossing", N: "North", S: "South", E: "East", W: "West"
  };
  // Other ways people write the same word.
  var ALIASES = { CO: ["CR"], STATE: ["SR"], HIGHWAY: ["HWY", "ROAD", "RD"], AVE: ["AV"], TRL: ["TR"], CIR: ["CR"], PKWY: ["PKY"] };
  var CITY = { DeFuniak_Springs: "DeFuniak Springs", Freeport: "Freeport", Paxton: "Paxton" };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function tokens(value) {
    return String(value || "").toUpperCase().replace(/[.'’]/g, "").split(/[^A-Z0-9]+/).filter(Boolean);
  }
  function titleCase(value) {
    return String(value || "").trim().replace(/\s+/g, " ").toLowerCase().replace(/[a-z0-9']+/g, function (word) {
      if (/^(us|i)$/.test(word) || /^\d+[a-z]$/.test(word)) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    }).replace(/\bDefuniak\b/g, "DeFuniak").replace(/\bPonce De Leon\b/g, "Ponce de Leon");
  }
  // "W CO HIGHWAY 30A" reads as "West County Highway 30A".
  function roadLabel(name) {
    var parts = String(name).trim().split(/\s+/);
    return parts.map(function (part, i) {
      if (part === "ST" && i === 0) return "St.";
      // Single letters are directions at either end of the name or after a route number.
      if (i === 0 && /^[A-Z]$/.test(parts[1] || "")) return part;
      if (/^[NSEW]$/.test(part) && i !== 0 && i !== parts.length - 1 && !/^\d+[A-Z]?$/.test(parts[i - 1])) return part;
      if (part === "CO" && parts[i + 1] !== "HIGHWAY") return "Co";
      return WORDS[part] || titleCase(part);
    }).join(" ").replace(/\bDefuniak\b/g, "DeFuniak");
  }

  function searchTokens(names) {
    var out = [];
    names.forEach(function (name) {
      tokens(name).forEach(function (token) {
        out.push(token);
        if (WORDS[token]) out.push(WORDS[token].toUpperCase());
        (ALIASES[token] || []).forEach(function (alias) { out.push(alias); });
      });
    });
    return out;
  }

  function query(url, params) {
    params.f = "json";
    return fetch(url, { method: "POST", body: new URLSearchParams(params) }).then(function (res) {
      if (!res.ok) throw new Error("Road records are unavailable");
      return res.json();
    }).then(function (data) {
      if (data.error) throw new Error(data.error.message || "Road records are unavailable");
      return data;
    });
  }

  function loadPage(offset) {
    return query(STREETS, {
      where: "RoadFullName IS NOT NULL",
      outFields: "OBJECTID,RoadFullName,AltRoadName,LMunicipality,RMunicipality,MaintBy,RouteType,MIN_FromLeft,MAX_ToLeft,MIN_FromRight,MAX_ToRight",
      returnGeometry: "false", orderByFields: "OBJECTID", resultOffset: offset, resultRecordCount: PAGE_SIZE
    }).then(function (data) {
      var rows = data.features.map(function (feature) { return feature.attributes; });
      if (!data.exceededTransferLimit) return rows;
      return loadPage(offset + rows.length).then(function (more) { return rows.concat(more); });
    });
  }

  function load() {
    if (roads) return Promise.resolve(roads);
    if (loading) return loading;
    statusEl.textContent = "Loading County road records…";
    loading = loadPage(0).then(function (rows) {
      var groups = new Map();
      rows.forEach(function (row) {
        var name = String(row.RoadFullName || "").trim().replace(/\s+/g, " ").toUpperCase();
        if (!name) return;
        var area = String(row.LMunicipality || row.RMunicipality || "").trim();
        var key = name + "|" + area;
        if (!groups.has(key)) groups.set(key, { name: name, label: roadLabel(name), area: titleCase(area), alt: "", rows: [] });
        var road = groups.get(key);
        if (!road.alt && row.AltRoadName && row.AltRoadName.trim().toUpperCase() !== name) road.alt = row.AltRoadName.trim();
        road.rows.push(row);
      });
      roads = Array.from(groups.values());
      roads.forEach(function (road) {
        road.nameTokens = searchTokens([road.name]);
        road.tokens = road.nameTokens.concat(searchTokens([road.alt]));
      });
      roads.sort(function (a, b) { return a.label.localeCompare(b.label, "en", { numeric: true }) || a.area.localeCompare(b.area); });
      statusEl.textContent = "";
      return roads;
    }).catch(function (error) { loading = null; throw error; });
    return loading;
  }

  function match(words) {
    if (!words.length) return [];
    return roads.map(function (road) {
      var score = 0;
      var ok = words.every(function (word) {
        if (road.nameTokens.indexOf(word) >= 0) { score += 3; return true; }
        // Numbers match whole, so "30" does not bring up County Highway 3040.
        var found = road.tokens.some(function (token) { return /^\d+$/.test(word) ? token === word || token.replace(/[A-Z]$/, "") === word : token.indexOf(word) === 0; });
        if (found) score += 1;
        return found;
      });
      if (ok && road.nameTokens[0] === words[0]) score += 2;
      return ok ? { road: road, score: score } : null;
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score || a.road.name.length - b.road.name.length; }).map(function (item) { return item.road; });
  }

  // "123 Main St" searches Main St and keeps 123 to find the right block.
  // The whole text is tried first, since some names start with a number.
  function find(text) {
    var words = tokens(text.split(",")[0]);
    var found = match(words);
    if (!found.length && words.length > 1 && /^\d+$/.test(words[0])) return { roads: match(words.slice(1)), number: Number(words[0]) };
    return { roads: found, number: null };
  }

  function maintainer(row) {
    var value = String(row.MaintBy || "").trim();
    var agreement = value.match(/^(.+?)\s*\/\s*Walton ILA$/);
    if (value === "County") return { key: "county", name: "Walton County", note: "Public Works handles repairs and upkeep." };
    if (agreement) {
      var partner = CITY[agreement[1]] || agreement[1];
      return { key: "county", name: "Walton County", detail: "by agreement with the City of " + partner, note: "Under an agreement with the City of " + partner + "." };
    }
    if (value === "State") return { key: "state", name: "State of Florida", note: "The Florida Department of Transportation handles repairs." };
    if (value === "Private") return { key: "private", name: "Private owner", note: "The County does not maintain it. Upkeep is up to the property owners or their association." };
    if (CITY[value]) return { key: "city", name: "City of " + CITY[value], note: "Please contact the city about repairs." };
    var id = String(row.RoadFullName || "").trim().replace(/\s+/g, " ").toUpperCase() + "|" + String(row.LMunicipality || row.RMunicipality || "").trim();
    if (LISTED.indexOf(id) >= 0) return { key: "county", name: "Walton County", note: "Public Works handles repairs and upkeep." };
    if (PART[id]) return { key: "county", name: "Walton County, in part", part: true, note: "The County’s approved 2026 road list covers about " + PART[id][0].toFixed(2) + " of its " + PART[id][1].toFixed(2) + " miles." };
    // An unmarked piece of a numbered highway is a gap in the records, not a private road.
    if (UNSURE.indexOf(id) >= 0 || /\bHIGHWAY\b/.test(id) || (row.RouteType && row.RouteType !== "Local")) return { key: "unlisted", name: "Not marked", note: "The County’s records don’t say who maintains it." };
    return { key: "unlisted", name: "Not Walton County", note: "It isn’t on the County’s approved 2026 road list." };
  }

  function inBlock(row, number) {
    return [[row.MIN_FromLeft, row.MAX_ToLeft], [row.MIN_FromRight, row.MAX_ToRight]].some(function (range) {
      return range[1] > 0 && number >= range[0] && number <= range[1] && (number - range[1]) % 2 === 0;
    });
  }
  function blockLabel(rows) {
    var ranges = rows.map(function (row) {
      var high = Math.max(row.MAX_ToLeft || 0, row.MAX_ToRight || 0);
      var lows = [row.MIN_FromLeft, row.MIN_FromRight].filter(function (n) { return n > 0; });
      return high ? [lows.length ? Math.min.apply(null, lows) : 1, high] : null;
    }).filter(Boolean).sort(function (a, b) { return a[0] - b[0]; });
    if (!ranges.length) return "None on record";
    return ranges.map(function (range) { return range[0] + "–" + range[1]; }).join(", ");
  }

  // For a road the records leave blank, say whether it is in a city.
  function cityLimits(rows) {
    return query(STREETS, { objectIds: rows.map(function (row) { return row.OBJECTID; }).join(","), returnGeometry: "true", outFields: "OBJECTID", outSR: 102100, maxAllowableOffset: 5 }).then(function (data) {
      var paths = [];
      data.features.forEach(function (feature) { paths = paths.concat((feature.geometry && feature.geometry.paths) || []); });
      if (!paths.length) return [];
      return query(CITY_LIMITS, {
        geometry: JSON.stringify({ paths: paths, spatialReference: { wkid: 102100 } }), geometryType: "esriGeometryPolyline", inSR: 102100,
        spatialRel: "esriSpatialRelIntersects", outFields: "Name", returnGeometry: "false"
      }).then(function (cities) { return cities.features.map(function (feature) { return feature.attributes.Name; }); });
    });
  }

  function show(road, number) {
    var current = ++requestId;
    var rows = number == null ? road.rows : road.rows.filter(function (row) { return inBlock(row, number); });
    var missed = number != null && !rows.length;
    if (missed) rows = road.rows;
    var groups = new Map();
    rows.forEach(function (row) {
      var who = maintainer(row);
      var key = who.name + (who.detail || "");
      if (!groups.has(key)) groups.set(key, { who: who, rows: [] });
      groups.get(key).rows.push(row);
    });
    var parts = Array.from(groups.values()).sort(function (a, b) { return (a.who.key === "unlisted") - (b.who.key === "unlisted"); });
    var single = parts.length === 1 ? parts[0].who : null;
    var name = (number != null && !missed ? number + " " : "") + road.label;
    var card = function (label, value, note, extra) {
      return '<div class="wc-road-card"' + (extra || "") + '><h3>' + label + '</h3><p class="wc-road-value">' + value + '</p><p class="wc-road-note">' + note + "</p></div>";
    };
    // Only the County's own roads go to the County's request form.
    var county = parts.some(function (part) { return part.who.key === "county"; });
    answer.innerHTML = '<div class="wc-road-cards' + (county ? " has-request" : "") + '">' +
      card("Road", escapeHtml(name), escapeHtml((road.area ? road.area + " area" : "") + (missed ? ". " + number + " isn’t in the addresses on record, so this covers the whole road." : ""))) +
      card("Maintained by", escapeHtml(single ? single.name : "Depends on the address"), '<span>' + escapeHtml(single ? single.note : "Different parts of this road have different maintainers.") + '</span> <span data-road-city></span>', ' data-road-who="' + (single ? single.key : "mixed") + '"') +
      (county ? '<div class="wc-road-card"><h3>Report a problem</h3><a class="wc-road-request" href="' + SERVICE_REQUEST + '" target="_blank" rel="noopener noreferrer">Submit a Service Request<span class="wc-visually-hidden"> (opens in a new tab)</span></a><p class="wc-road-note">' + (single && !single.part ? "Goes to Walton County Public Works." : "For the part Walton County maintains.") + "</p></div>" : "") + "</div>" +
      (single ? "" : '<table class="wc-road-parts"><thead><tr><th scope="col">Maintained by</th><th scope="col">Addresses</th></tr></thead><tbody>' + parts.map(function (part) {
        return "<tr><td><strong>" + escapeHtml(part.who.name) + "</strong>" + (part.who.detail ? " " + escapeHtml(part.who.detail) : "") + "</td><td>" + escapeHtml(blockLabel(part.rows)) + "</td></tr>";
      }).join("") + "</tbody></table>");
    input.value = name;
    answer.hidden = false;
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    statusEl.textContent = "";
    var blank = rows.filter(function (row) { return maintainer(row).key === "unlisted"; });
    if (!blank.length) return;
    cityLimits(blank).then(function (cities) {
      if (current !== requestId) return;
      var line = answer.querySelector("[data-road-city]");
      var subject = single ? "It is " : "The part that isn’t the County’s is ";
      if (blank.some(function (row) { return maintainer(row).name === "Not marked"; }) && !single) subject = "The part not marked is ";
      line.textContent = cities.length
        ? subject + "in or next to the city limits of " + cities.join(" and ") + ", so the city may maintain it."
        : subject + "outside the city limits" + (blank.some(function (row) { return maintainer(row).name === "Not marked"; }) ? "." : ", so it may be private.");
    }).catch(function () { /* the answer stands without it */ });
  }

  var results = { roads: [], number: null };
  function render() {
    var text = input.value.trim();
    requestId++;
    answer.hidden = true;
    if (text.length < 2) { list.hidden = true; input.setAttribute("aria-expanded", "false"); statusEl.textContent = ""; return; }
    load().then(function () {
      if (input.value.trim() !== text) return;
      results = find(text);
      var shown = results.roads.slice(0, MAX_RESULTS);
      list.innerHTML = shown.map(function (road, i) {
        return '<li><button type="button" data-road-index="' + i + '"><strong>' + escapeHtml(road.label) + "</strong><span>" + escapeHtml((road.area ? road.area + " area" : "") + (road.alt ? " · also " + roadLabel(road.alt.toUpperCase()) : "")) + "</span></button></li>";
      }).join("");
      list.hidden = !shown.length;
      input.setAttribute("aria-expanded", String(!!shown.length));
      statusEl.textContent = !shown.length ? "No matching street found. Please check the spelling or try just the street name."
        : results.roads.length > MAX_RESULTS ? "Showing " + MAX_RESULTS + " of " + results.roads.length + " matches. Keep typing to narrow the list."
        : "Please select your street.";
    }).catch(function () {
      list.hidden = true;
      statusEl.textContent = "County road records could not be loaded. Please try again, or open the map below.";
    });
  }

  function closeList() { list.hidden = true; input.setAttribute("aria-expanded", "false"); }
  document.addEventListener("click", function (event) {
    if (list.hidden || root.querySelector("form").contains(event.target)) return;
    closeList();
    statusEl.textContent = "";
  });
  root.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || list.hidden) return;
    event.stopPropagation();
    closeList();
    input.focus();
  });
  input.addEventListener("focus", function () { if (input.value) input.select(); });
  var timer = null;
  input.addEventListener("focus", function () { load().catch(function () { statusEl.textContent = ""; }); }, { once: true });
  input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(render, 150); });
  input.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown" && !list.hidden) { event.preventDefault(); list.querySelector("button").focus(); }
  });
  list.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    var item = event.target.closest("li");
    var next = event.key === "ArrowDown" ? item.nextElementSibling : item.previousElementSibling;
    (next ? next.querySelector("button") : input).focus();
  });
  root.querySelector("form").addEventListener("submit", function (event) {
    event.preventDefault();
    clearTimeout(timer);
    load().then(function () {
      results = find(input.value.trim());
      if (results.roads.length === 1) show(results.roads[0], results.number);
      else render();
    }).catch(render);
  });
  list.addEventListener("click", function (event) {
    var button = event.target.closest("[data-road-index]");
    if (!button) return;
    var road = results.roads[Number(button.dataset.roadIndex)];
    show(road, results.number);
    answer.focus();
  });
})();
