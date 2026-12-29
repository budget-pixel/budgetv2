// "Look Up My Road" on the Public Works page. Reads the County's live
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
    }).replace(/\bDefuniak\b/g, "DeFuniak").replace(/\bPonce De Leon\b/g, "Ponce de Leon").replace(/\bMc([a-z])/g, function (all, letter) { return "Mc" + letter.toUpperCase(); });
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
        if (!groups.has(key)) groups.set(key, { name: name, label: roadLabel(name), area: titleCase(area), areaKey: area, alt: "", rows: [] });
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

  var PRIVATE_NOTE = "The County does not maintain it. Upkeep is up to the property owners or their association.";
  function maintainer(row) {
    var value = String(row.MaintBy || "").trim();
    var agreement = value.match(/^(.+?)\s*\/\s*Walton ILA$/);
    if (value === "County") return { key: "county", name: "Walton County", note: "Public Works handles repairs and upkeep." };
    if (agreement) {
      var partner = CITY[agreement[1]] || agreement[1];
      return { key: "county", name: "Walton County", detail: "by agreement with the City of " + partner, note: "Under an agreement with the City of " + partner + "." };
    }
    if (value === "State") return { key: "state", name: "State of Florida", note: "The Florida Department of Transportation handles repairs." };
    if (value === "Private") return { key: "private", name: "Private owner", note: PRIVATE_NOTE };
    if (CITY[value]) return { key: "city", name: "City of " + CITY[value], note: "Please contact the city about repairs." };
    var id = String(row.RoadFullName || "").trim().replace(/\s+/g, " ").toUpperCase() + "|" + String(row.LMunicipality || row.RMunicipality || "").trim();
    if (LISTED.indexOf(id) >= 0) return { key: "county", name: "Walton County", note: "Public Works handles repairs and upkeep." };
    if (PART[id]) return { key: "county", name: "Walton County, in part", part: true, note: "The County’s approved 2026 road list covers about " + PART[id][0].toFixed(2) + " of its " + PART[id][1].toFixed(2) + " miles." };
    // An unmarked piece of a numbered highway is a gap in the records, not a private road.
    if (UNSURE.indexOf(id) >= 0 || /\bHIGHWAY\b/.test(id) || (row.RouteType && row.RouteType !== "Local")) return { key: "unlisted", name: "Not marked", note: "The County’s records don’t say who maintains it." };
    // Blank in the records and not on the road list: shown as private. "assumed"
    // keeps the city limits note, since a city may maintain some of these.
    return { key: "private", name: "Private owner", assumed: true, note: PRIVATE_NOTE };
  }

  function hasNumber(row, number) {
    return [[row.MIN_FromLeft, row.MAX_ToLeft], [row.MIN_FromRight, row.MAX_ToRight]].some(function (range) {
      return range[1] > 0 && number >= range[0] && number <= range[1] && (number - range[1]) % 2 === 0;
    });
  }
  function span(row) {
    var high = Math.max(row.MAX_ToLeft || 0, row.MAX_ToRight || 0);
    var lows = [row.MIN_FromLeft, row.MIN_FromRight].filter(function (n) { return n > 0; });
    return high ? [lows.length ? Math.min.apply(null, lows) : 1, high] : null;
  }
  // One record can cover two stretches of a road, with addresses that run from
  // the start of the first to the end of the second. A record that falls inside
  // it is the stretch between them, so its addresses come out of the outer one.
  // On these roads the pieces don't line up that way, so both are shown.
  var OVERLAPPING = ["SPRING LAKE RD|DEFUNIAK SPRINGS", "WATERVIEW COVE DR|FREEPORT"];
  function between(road, row) {
    var outer = span(row);
    if (!outer || OVERLAPPING.indexOf(road.name + "|" + road.areaKey) >= 0) return [];
    return road.rows.filter(function (other) {
      var inner = span(other);
      return inner && other.MAX_ToLeft && other.MAX_ToRight && String(other.MaintBy || "").trim() !== String(row.MaintBy || "").trim() && inner[0] > outer[0] && inner[1] < outer[1];
    });
  }
  function inBlock(road, row, number) {
    return hasNumber(row, number) && !between(road, row).some(function (other) { return hasNumber(other, number); });
  }
  function blocks(road, rows) {
    var ranges = [];
    rows.forEach(function (row) {
      var pieces = [span(row)].filter(Boolean);
      between(road, row).map(span).forEach(function (gap) {
        pieces = pieces.reduce(function (out, piece) {
          if (gap[0] > piece[1] || gap[1] < piece[0]) return out.concat([piece]);
          return out.concat([[piece[0], gap[0] - 1], [gap[1] + 1, piece[1]]].filter(function (part) { return part[0] <= part[1]; }));
        }, []);
      });
      ranges = ranges.concat(pieces);
    });
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    return ranges.reduce(function (out, range) {
      var last = out[out.length - 1];
      if (last && range[0] <= last[1] + 1) last[1] = Math.max(last[1], range[1]);
      else out.push(range.slice());
      return out;
    }, []);
  }
  function blockLabel(ranges) {
    return ranges.length ? ranges.map(function (range) { return range[0] + "–" + range[1]; }).join(", ") : "None on record";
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

  /* Pavement condition. road-conditions.json is built from the County's
     pavement studies by scripts/data/build-road-conditions.py:
     "NAME|AREA": [average, lowest, highest, miles rated, study], with each
     study's name and date. */
  var ratings = null;
  function loadRatings() {
    if (!ratings) ratings = fetch(root.dataset.conditionsSrc).then(function (res) {
      if (!res.ok) throw new Error("Pavement ratings are unavailable");
      return res.json();
    }).catch(function () { ratings = null; return { studies: {}, roads: {} }; });
    return ratings;
  }
  // The study's own condition names, by rating.
  var SCALE = [["Failed", 0, 10], ["Serious", 11, 25], ["Very Poor", 26, 40], ["Poor", 41, 55], ["Fair", 56, 70], ["Satisfactory", 71, 85], ["Good", 86, 100]];
  function condition(score) {
    return SCALE.filter(function (step) { return score <= step[2]; })[0][0];
  }
  function scaleHtml(current) {
    return '<ul class="wc-road-scale" aria-label="Rating scale">' + SCALE.map(function (step) {
      return '<li data-condition="' + step[0].toLowerCase().replace(" ", "-") + '"' + (step[0] === current ? ' aria-current="true"' : "") + "><span>" + step[0] + "</span> <span>" + step[1] + "–" + step[2] + "</span></li>";
    }).join("") + "</ul>";
  }

  /* Capital projects, from the same live sheet as the CIP pages. A project goes
     with a road when its name includes the road's name. */
  var PROJECT_TYPES = ["Roads, Intersections & Bridges", "Drainage", "Sidewalks & Multi-use Paths"];
  // Where a project's name and the street records write a road differently.
  var SPELLINGS = [
    [/\bROADWAY\b/g, "ROAD"], [/\bMOSSYHEAD\b/g, "MOSSY HEAD"], [/\bROCKHILL\b/g, "ROCK HILL"], [/\bPOINTSETTA\b/g, "POINSETTIA"],
    [/\bJOE DUGGAR\b/g, "JOE DUGGER"], [/\bWC CURRINGTON\b/g, "W C CURRINGTON"], [/\bGEORGE MONTGOMERY\b/g, "G MONTGOMERY"],
    [/\bABT MARTIN\b/g, "ABT MARTIN AVENUE"], [/\bCHAT HOLLEY( ROAD)?\b/g, "CHAT HOLLY ROAD"], [/\bMACK BAYOU( ROAD)?\b/g, "MACK BAYOU ROAD"],
    [/\bDRIFTWOOD (?=ELLIS|US)/g, "DRIFTWOOD ROAD "], [/\bWHITFIELD BRIDGE\b/g, "WHITFIELD ROAD BRIDGE"], [/\bALLEN LOOP\b/g, "ALLEN LOOP DRIVE"],
    [/\bHINOTE SOUTHBOUND\b/g, "HINOTE ROAD SOUTHBOUND"], [/\bOPEN GULF NORWOOD\b/g, "OPEN GULF STREET NORWOOD DRIVE"],
    [/\bPINEWOOD WALTON LAKESHORE\b/g, "PINEWOOD LANE WALTON LAKESHORE DRIVE"], [/\bOAKWOOD LAKES\b/g, "OAKWOOD LAKES BOULEVARD"],
    [/\bWEST HEWETT\b/g, "WEST HEWETT ROAD"], [/\bWALTON MAGNOLIA AND PARK PLACE\b/g, "WALTON MAGNOLIA LANE PARK PLACE AVENUE"],
    [/\bALDERBERRY CONNECTOR\b/g, "ALDERBERRY ROAD CONNECTOR"]
  ];
  // Different roads that share a name: the area the project is in.
  var PROJECT_AREA = { "ADAMS ST": "LAUREL HILL", "THOMPSON RD": "SANTA ROSA BEACH", "WATSON RD": "DEFUNIAK SPRINGS", "DEFUNIAK ST": "SANTA ROSA BEACH", "COUNTY LINE RD": "LAUREL HILL", "CLOVER LN": "DEFUNIAK SPRINGS" };
  // One road that runs through two areas, unlike other shared names.
  var ONE_ROAD = ["LONG RD", "HINOTE RD", "ROCK HILL RD"];
  // The grant share of Rock Hill Rd Improvements Phase 2, listed on its own in the sheet.
  var PROJECT_SKIP = ["Grant Rockhill Road Const"];
  // Work on one end of a road whose project name leaves out which end.
  var PROJECT_LIMITS = {
    "CR 395 Roadway & Pedestrian Improvements (US 98 to Bay)": "N CR 395",
    "CR 30A & CR 393 Inters Signal Improvements": "W CR 30A, S CR 393",
    "CR 30A Sidewalk From Ventana Blvd To Blue Gulf Drive": "W CR 30A",
    "Multi-use Path - 30A Rebuild 83 to 393": "W CR 30A",
    "Multi-Use Path - 30A Rebuild 395 to Eastern Lake": "E CR 30A",
    "CR 30A Bike Path Improvements- CR 395 to Pelayo Dr": "E CR 30A",
    "CR 30A & S Watersound Parkway Signalized Intersection": "E CR 30A",
    "CR 280 Bob Sikes Roadway Resurfacing Project": "Bob Sikes Rd",
    "CR 280 Bob Sikes Roadway Resurfacing Project Phase 1": "Bob Sikes Rd"
  };
  var SIDES = ["NORTH", "SOUTH", "EAST", "WEST"];

  function fullWords(text) {
    return tokens(text).map(function (token) { return (WORDS[token] || token).toUpperCase(); });
  }
  // The roads named in a project title, without the limits of the work
  // ("from US 98 to Chat Holley").
  function titleWords(title) {
    var text = (PROJECT_LIMITS[title] || String(title)).replace(/\((?!dirt to pave)[^)]* to [^)]*\)/gi, " ").replace(/\bfrom\b.*$/i, " ").replace(/- *CR \w+ to .*$/i, " ").replace(/\brebuild \w+ to .*$/i, " ")
      .replace(/\b(\d+A?)([NSEW])\b/g, "$1 $2").replace(/\b(?:CR|County (?:Road|Highway))(?= *\d)/gi, " CO HIGHWAY ").replace(/(^|[^\w ] *|Path - )(30A)\b/i, "$1 CO HIGHWAY $2");
    var out = fullWords(text).join(" ");
    SPELLINGS.forEach(function (pair) { out = out.replace(pair[0], pair[1]); });
    return " " + out + " ";
  }
  function roadKeys(road) {
    // A second name counts only when it is a county highway number.
    return [road.name, /\bCO HIGHWAY \d/i.test(road.alt) ? road.alt : ""].filter(Boolean).map(function (name) {
      var words = fullWords(String(name).replace(/(\d) A$/i, "$1A"));
      var number = words.indexOf("COUNTY") >= 0 && words[words.indexOf("COUNTY") + 1] === "HIGHWAY" ? words[words.indexOf("HIGHWAY") + 1] : "";
      var side = words.filter(function (word, i) { return SIDES.indexOf(word) >= 0 && (i === 0 || (number && i === words.length - 1)); })[0] || "";
      return { number: number, side: side, full: words.join(" "), base: words.filter(function (word, i) { return !(i === 0 && word === side); }).join(" ") };
    });
  }
  // How much of the title the road's name accounts for; 0 when it is not there.
  function nameScore(words, road) {
    return Math.max.apply(null, road.keys.map(function (key) {
      if (key.number) {
        var found = words.match(new RegExp("(?: (NORTH|SOUTH|EAST|WEST))? COUNTY HIGHWAY " + key.number + "(?: (NORTH|SOUTH|EAST|WEST))? "));
        var side = found && (found[1] || found[2]);
        return found && (!side || !key.side || side === key.side) ? 100 : 0;
      }
      if (key.full.indexOf(" ") < 0) return 0;
      if (words.indexOf(" " + key.full + " ") >= 0) return key.full.length;
      if (!key.side || key.base.indexOf(" ") < 0) return 0;
      // A title without a side ("Iris Lane") covers both East and West.
      var at = words.indexOf(" " + key.base + " ");
      return at >= 0 && SIDES.indexOf(words.slice(0, at).split(" ").pop()) < 0 ? key.base.length : 0;
    }));
  }
  function connectProjects(projects) {
    roads.forEach(function (road) { road.keys = roadKeys(road); road.projects = []; });
    projects.forEach(function (project) {
      if (PROJECT_TYPES.indexOf(project.project_type) < 0 || PROJECT_SKIP.indexOf(project.title) >= 0) return;
      var words = titleWords(project.title);
      var hits = roads.map(function (road) { return { road: road, score: nameScore(words, road) }; }).filter(function (hit) { return hit.score; });
      hits.forEach(function (hit) {
        // "Mack Bayou Road" is not also Bayou Road.
        var has = function (text) { return words.indexOf(" " + text + " ") >= 0; };
        var inside = hit.road.keys.every(function (key) {
          var part = " " + (has(key.full) ? key.full : key.base);
          return !key.number && hits.some(function (other) {
            return other.road.keys.some(function (long) {
              return [long.full, long.base].some(function (text) { return has(text) && text.slice(-part.length) === part; });
            });
          });
        });
        var area = PROJECT_AREA[hit.road.name];
        if (!inside && (!area || area === hit.road.area.toUpperCase())) hit.road.projects.push(project);
      });
    });
  }
  var projectsReady = null;
  function loadProjects() {
    if (projectsReady) return projectsReady;
    projectsReady = new Promise(function (resolve, reject) {
      if (window.wcCipProjectsReady) return resolve();
      var script = document.createElement("script");
      script.src = root.dataset.projectsSrc;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    }).then(function () { return window.wcCipProjectsReady; }).then(function (projects) {
      if (!projects.some(function (project) { return project.project_type; })) throw new Error("Capital projects are unavailable");
      connectProjects(projects);
    }).catch(function (error) { projectsReady = null; throw error; });
    return projectsReady;
  }

  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function projectDate(value) {
    var text = String(value || "").trim();
    var parts = text.match(/^(\d{1,2})\/(?:\d{1,2}\/)?(\d{4})$/);
    if (parts) text = MONTHS[parts[1] - 1] + " " + parts[2];
    return /\d{4}/.test(text) ? text : "";
  }
  function projectOrder(project) {
    var text = projectDate(project.est_completion_date);
    var month = MONTHS.indexOf(text.split(" ")[0]);
    return text ? Number(text.match(/\d{4}/)[0]) * 12 + (month < 0 ? 6 : month) : 0;
  }
  function describeProject(project) {
    var status = String(project.sheet_status || "").toLowerCase();
    var phase = String(project.phase_text || "");
    var known = phase && !/^(none|identification)$/i.test(phase);
    var date = projectDate(project.est_completion_date);
    var built = /construction/i.test(phase);
    var years = (project.funding_by_year || []).filter(function (item) { return item.amount_value > 0; }).map(function (item) { return String(item.year).replace(/^FY ?/, "FY "); });
    if (status === "complete") {
      return { rank: 2, built: built, status: built ? "Complete" : phase + " complete", when: date ? (built ? date : phase + " finished " + date) : "Date not listed", note: "" };
    }
    return {
      rank: status === "in progress" ? 0 : 1,
      status: !known ? "Planned" : status === "in progress" ? phase + " in progress" : status === "programmed" ? phase + " planned" : phase + " phase",
      when: date ? "Expected " + date : "No date set yet",
      note: years.length ? "Budgeted in " + years.join(", ") : ""
    };
  }
  function sharesName(road) {
    var isCounty = function (item) { return item.rows.some(function (row) { return maintainer(row).key === "county"; }); };
    return !road.keys[0].number && !PROJECT_AREA[road.name] && ONE_ROAD.indexOf(road.name) < 0 &&
      roads.some(function (other) { return other !== road && other.name === road.name && isCounty(other); });
  }
  function projectTable(road) {
    var rows = road.projects.map(function (project) { return { project: project, info: describeProject(project) }; });
    rows.sort(function (a, b) {
      var first = projectOrder(a.project), second = projectOrder(b.project);
      return a.info.rank - b.info.rank || (a.info.rank === 2 ? second - first : (first || 1e6) - (second || 1e6));
    });
    return '<table class="wc-road-parts wc-road-projects"><thead><tr><th scope="col">Project</th><th scope="col">Status</th><th scope="col">Completion</th></tr></thead><tbody>' + rows.map(function (row) {
      return '<tr><td><a href="cip-project.html?project=' + encodeURIComponent(row.project.slug) + '">' + escapeHtml(row.project.title) + "</a></td><td>" + escapeHtml(row.info.status) + "</td><td>" + escapeHtml(row.info.when) + (row.info.note ? "<small>" + escapeHtml(row.info.note) + "</small>" : "") + "</td></tr>";
    }).join("") + "</tbody></table>" + (sharesName(road) ? '<p class="wc-road-none">The County has more than one ' + escapeHtml(road.label) + ", and the plan doesn’t say which one this is.</p>" : "");
  }
  // The latest road work finished since the road was rated. The north study
  // gives only the year 2024, so its roads count work from 2025 on.
  function workSinceRating(road, rating) {
    var since = (rating[4] === "north" ? 2025 : 2024) * 12;
    return (road.projects || []).filter(function (project) {
      return describeProject(project).built && projectOrder(project) >= since && /resurf|pav|road|reconstruct/i.test(project.title);
    }).sort(function (a, b) { return projectOrder(b) - projectOrder(a); })[0];
  }
  function ratingHtml(road, rating, studies) {
    if (!rating) return "";
    var name = condition(rating[0]);
    var newer = workSinceRating(road, rating);
    return '<div class="wc-road-condition" data-condition="' + name.toLowerCase().replace(" ", "-") + '"><div><h3>Pavement condition</h3><p><strong>' + name + "</strong> " +
      (rating[1] === rating[2] ? "Rated " + rating[0] + " out of 100." : "Average rating of " + rating[0] + " out of 100. Sections range from " + rating[1] + " to " + rating[2] + ".") +
      (newer ? " Work on this road finished in " + escapeHtml(projectDate(newer.est_completion_date)) + ", so its condition may have changed since it was rated." : "") + "</p>" +
      (studies[rating[4]] ? '<p class="wc-road-note">From the County’s ' + escapeHtml(studies[rating[4]]) + ".</p>" : "") + "</div>" + scaleHtml(name) + "</div>";
  }
  // Condition and projects, for roads the County maintains.
  function showCountyDetails(road, rows, current) {
    var holder = answer.querySelector("[data-road-county]");
    holder.innerHTML = '<p class="wc-road-none">Loading condition and projects…</p>';
    Promise.all([loadRatings(), loadProjects().then(function () { return true; }, function () { return false; })]).then(function (loaded) {
      if (current !== requestId) return;
      holder.innerHTML = ratingHtml(road, loaded[0].roads[road.name + "|" + road.areaKey], loaded[0].studies) + '<div class="wc-road-map" data-road-map></div>' +
        (loaded[1] && !road.projects.length ? "" : '<h3 class="wc-road-subhead">Projects on this road</h3>' + (loaded[1] ? projectTable(road) : '<p class="wc-road-none">Capital projects could not be loaded. Please try again later.</p>'));
      showMap(road, rows, current);
      scrollToAnswer();
    });
  }

  // The road on a map (road-map.js). road-sections.json has the shape and rating
  // of each rated section; the whole road comes from the street records.
  function showMap(road, rows, current) {
    var holder = answer.querySelector("[data-road-map]");
    Promise.all([window.wcRoadMap.sections(root.dataset.sectionsSrc), window.wcRoadMap.streets({ objectIds: road.rows.map(function (row) { return row.OBJECTID; }).join(",") })]).then(function (loaded) {
      if (current !== requestId) return;
      var focus = rows.map(function (row) { return row.OBJECTID; });
      var paths = function (streets) { return [].concat.apply([], streets.map(function (street) { return street.paths; })); };
      window.wcRoadMap(holder, {
        label: escapeHtml(road.label), sections: loaded[0](road.name + "|" + road.areaKey), streets: paths(loaded[1]),
        focus: paths(loaded[1].filter(function (street) { return focus.indexOf(street.row.OBJECTID) >= 0; }))
      });
    }).catch(function () { if (current === requestId) holder.remove(); });
  }

  // Moves the page just far enough to show the whole answer, and never past
  // the section heading. Only this page moves, not the site window around it.
  function scrollToAnswer() {
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var heading = root.querySelector("h2").getBoundingClientRect().top - 20;
    var hidden = root.getBoundingClientRect().bottom + 20 - window.innerHeight;
    var move = Math.min(heading, Math.max(0, hidden));
    if (Math.abs(move) > 1) window.scrollTo({ top: window.scrollY + move, behavior: calm ? "auto" : "smooth" });
  }

  function show(road, number) {
    var current = ++requestId;
    var rows = number == null ? road.rows : road.rows.filter(function (row) { return inBlock(road, row, number); });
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
    parts.forEach(function (part) { part.blocks = blocks(road, part.rows); });
    parts.sort(function (a, b) { return (a.blocks.length ? a.blocks[0][0] : 1e9) - (b.blocks.length ? b.blocks[0][0] : 1e9); });
    var overlap = parts.some(function (part, i) {
      return parts.slice(i + 1).some(function (other) {
        return part.blocks.some(function (a) { return other.blocks.some(function (b) { return a[0] <= b[1] && b[0] <= a[1]; }); });
      });
    });
    var name = (number != null && !missed ? number + " " : "") + road.label;
    var card = function (label, value, note, extra) {
      return '<div class="wc-road-card"' + (extra || "") + '><h3>' + label + '</h3><p class="wc-road-value">' + value + '</p><p class="wc-road-note">' + note + "</p></div>";
    };
    // Only the County's own roads go to the County's request form.
    var county = parts.some(function (part) { return part.who.key === "county"; });
    answer.innerHTML = '<div class="wc-road-cards' + (county ? " has-request" : "") + '">' +
      card("Road", escapeHtml(name), escapeHtml((road.area ? road.area + " area" : "") + (missed ? ". " + number + " isn’t in the addresses on record, so this covers the whole road." : ""))) +
      card("Maintained by", escapeHtml(single ? single.name : "Depends on the address"), '<span>' + escapeHtml(single ? single.note : "Different parts of this road have different maintainers.") + '</span> <span data-road-city></span>', ' data-road-who="' + (single ? single.key : "mixed") + '"') +
      (county ? '<div class="wc-road-card"><h3>Report a problem</h3><a class="wc-road-request" href="' + SERVICE_REQUEST + '" target="_blank" rel="noopener noreferrer">Submit a Service Request<span class="wc-visually-hidden"> (opens in a new tab)</span></a>' + (single && !single.part ? "" : '<p class="wc-road-note">For the part Walton County maintains.</p>') + "</div>" : "") + "</div>" +
      (single ? "" : '<table class="wc-road-parts"><thead><tr><th scope="col">Maintained by</th><th scope="col">Addresses</th></tr></thead><tbody>' + parts.map(function (part) {
        return "<tr><td><strong>" + escapeHtml(part.who.name) + "</strong>" + (part.who.detail ? " " + escapeHtml(part.who.detail) : "") + "</td><td>" + escapeHtml(blockLabel(part.blocks)) + "</td></tr>";
      }).join("") + "</tbody></table>" + (overlap ? '<p class="wc-road-none">The County’s records list some of these addresses under more than one maintainer.</p>' : "")) + (county ? "<div data-road-county></div>" : '<div class="wc-road-map" data-road-map></div>');
    if (county) showCountyDetails(road, rows, current);
    input.value = name;
    answer.hidden = false;
    if (!county) { showMap(road, rows, current); scrollToAnswer(); }
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    statusEl.textContent = "";
    var blank = rows.filter(function (row) { var who = maintainer(row); return who.key === "unlisted" || who.assumed; });
    if (!blank.length) return;
    cityLimits(blank).then(function (cities) {
      if (current !== requestId) return;
      var line = answer.querySelector("[data-road-city]");
      var subject = single ? "It is " : "The part that isn’t the County’s is ";
      if (blank.some(function (row) { return maintainer(row).name === "Not marked"; }) && !single) subject = "The part not marked is ";
      var unmarked = blank.some(function (row) { return maintainer(row).name === "Not marked"; });
      line.textContent = cities.length
        ? subject + "in or next to the city limits of " + cities.join(" and ") + (unmarked ? ", so the city may maintain it." : ". If it is a public street, the city may maintain it.")
        : unmarked ? subject + "outside the city limits." : "";
    }).catch(function () { /* the answer stands without it */ });
  }

  // "Browse roads by condition": the rating scale as buttons, then the County's
  // rated roads in that group, lowest first. A road opens the same answer as a
  // search, with a way back to the list.
  var browse = root.querySelector("[data-road-browse]");
  var browseToggle = browse.querySelector("button");
  var browsePanel = root.querySelector("[data-road-browse-panel]");
  var LIST_SIZE = 25;
  var rated = null;
  var picked = "";
  var listed = [];
  function closeBrowse() {
    browsePanel.hidden = true;
    browseToggle.setAttribute("aria-expanded", "false");
  }
  function loadRated() {
    if (rated) return Promise.resolve(rated);
    return load().then(loadRatings).then(function (data) {
      var found = roads.filter(function (road) {
        return data.roads[road.name + "|" + road.areaKey] && road.rows.some(function (row) { return maintainer(row).key === "county"; });
      }).map(function (road) { return { road: road, rating: data.roads[road.name + "|" + road.areaKey] }; });
      if (!found.length) throw new Error("Pavement ratings are unavailable");
      found.sort(function (a, b) { return a.rating[0] - b.rating[0] || a.rating[1] - b.rating[1] || a.road.label.localeCompare(b.road.label, "en", { numeric: true }); });
      found.studies = data.studies;
      rated = found;
      return found;
    });
  }
  function browseRows(from, to) {
    return listed.slice(from, to).map(function (item, i) {
      var rating = item.rating;
      return '<tr><td><button type="button" class="wc-road-open" data-road-listed="' + (from + i) + '">' + escapeHtml(item.road.label) + "</button><small>" + escapeHtml(item.road.area) + '</small></td><td data-label="Average rating">' + rating[0] + '</td><td data-label="Lowest section">' + rating[1] + "</td></tr>";
    }).join("");
  }
  function drawBrowse(found) {
    listed = found.filter(function (item) { return condition(item.rating[0]) === picked; });
    browsePanel.innerHTML = '<ul class="wc-road-scale wc-road-picks" aria-label="Pavement condition">' + SCALE.map(function (step) {
      var count = found.filter(function (item) { return condition(item.rating[0]) === step[0]; }).length;
      return '<li data-condition="' + step[0].toLowerCase().replace(" ", "-") + '"><button type="button" data-road-pick="' + step[0] + '" aria-pressed="' + (step[0] === picked) + '"' + (count ? "" : " disabled") + "><strong>" + step[0] + "</strong> <span>" + step[1] + "–" + step[2] + "</span> <span>" + count + (count === 1 ? " road" : " roads") + "</span></button></li>";
    }).join("") + '</ul><p class="wc-road-note">' + "Covers paved, County-maintained roads. Ratings are from the County’s " + escapeHtml(found.studies.north + " and its " + found.studies.south) + "." + "</p>" +
      (picked ? '<table class="wc-road-parts wc-road-list"><caption class="wc-visually-hidden">Roads rated ' + picked + '</caption><thead><tr><th scope="col">Road</th><th scope="col">Average rating</th><th scope="col">Lowest section</th></tr></thead><tbody>' + browseRows(0, LIST_SIZE) + "</tbody></table>" +
        (listed.length > LIST_SIZE ? '<button type="button" class="wc-road-browse-toggle" data-road-more>Show all ' + listed.length + " roads</button>" : "") : "");
  }
  function openBrowse() {
    var current = ++requestId;
    closeList();
    statusEl.textContent = "";
    answer.hidden = true;
    browsePanel.hidden = false;
    browseToggle.setAttribute("aria-expanded", "true");
    if (!browsePanel.innerHTML) browsePanel.innerHTML = '<p class="wc-road-note">Loading road conditions…</p>';
    return loadRated().then(function (found) {
      if (current !== requestId) return false;
      statusEl.textContent = "";
      drawBrowse(found);
      scrollToAnswer();
      return true;
    }).catch(function () {
      if (current !== requestId) return false;
      statusEl.textContent = "";
      browsePanel.innerHTML = '<p class="wc-road-note">Road conditions could not be loaded. Please try again later.</p>';
      return false;
    });
  }
  browseToggle.addEventListener("click", function () {
    if (!browsePanel.hidden) { closeBrowse(); return; }
    input.value = "";
    picked = "";
    openBrowse();
  });
  browsePanel.addEventListener("click", function (event) {
    var pick = event.target.closest("[data-road-pick]"), more = event.target.closest("[data-road-more]"), open = event.target.closest("[data-road-listed]");
    if (pick) {
      picked = pick.dataset.roadPick;
      openBrowse().then(function (drawn) { if (drawn) browsePanel.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); });
    } else if (more) {
      browsePanel.querySelector("tbody").insertAdjacentHTML("beforeend", browseRows(LIST_SIZE, listed.length));
      more.remove();
      browsePanel.querySelector('[data-road-listed="' + LIST_SIZE + '"]').focus({ preventScroll: true });
    } else if (open) {
      var at = open.dataset.roadListed;
      closeBrowse();
      show(listed[at].road, null);
      answer.insertAdjacentHTML("afterbegin", '<button type="button" class="wc-road-browse-toggle wc-road-back" data-road-back="' + at + '">← Back to ' + picked + " roads</button>");
      answer.focus({ preventScroll: true });
    }
  });
  answer.addEventListener("click", function (event) {
    var back = event.target.closest("[data-road-back]");
    if (!back) return;
    requestId++;
    input.value = "";
    answer.hidden = true;
    browsePanel.hidden = false;
    browseToggle.setAttribute("aria-expanded", "true");
    browsePanel.querySelector('[data-road-listed="' + back.dataset.roadBack + '"]').focus();
  });

  var results = { roads: [], number: null };
  function render() {
    var text = input.value.trim();
    requestId++;
    answer.hidden = true;
    closeBrowse();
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
      statusEl.innerHTML = 'County road records could not be loaded. Please try again, or open the <a href="https://waltongis.maps.arcgis.com/apps/instant/sidebar/index.html?appid=8129b07007bd4ee0a79cbef033934cd3" target="_blank" rel="noopener noreferrer">County maintained roads map</a>.';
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
      if (results.roads.length === 1) { closeBrowse(); show(results.roads[0], results.number); }
      else render();
    }).catch(render);
  });
  list.addEventListener("click", function (event) {
    var button = event.target.closest("[data-road-index]");
    if (!button) return;
    var road = results.roads[Number(button.dataset.roadIndex)];
    closeBrowse();
    show(road, results.number);
    answer.focus({ preventScroll: true });
  });
})();
