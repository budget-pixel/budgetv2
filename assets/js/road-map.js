// Road maps for "Look Up My Road" and the capital project pages: roads drawn over
// Esri's street map, with rated sections in the colors of the rating scale and
// the rest in gray. Small on purpose, so the pages need no map library.
//   wcRoadMap(holder, { label, streets, focus, sections, note, pins, zoom })
// streets and focus: lists of [[lng, lat], ...]; the map opens on focus, drawn
// in green on a road with no ratings.
// sections: [{ score, miles, paths }], in order along the road.
// pins: [[lng, lat], ...] marks spots instead; zoom is the closest it opens.
//   wcRoadMap.sections(url), wcRoadMap.streets(params): load those shapes.
(function () {
  "use strict";
  var TILES = "https://services.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/";
  var SIZE = 256, MIN = 9, MAX = 18;
  function world(point, zoom) {
    var scale = SIZE * Math.pow(2, zoom), sin = Math.sin(point[1] * Math.PI / 180);
    return [(point[0] / 360 + 0.5) * scale, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale];
  }
  // Points about every 12 meters along a path.
  function dense(path) {
    var out = [path[0]];
    path.forEach(function (point, i) {
      if (!i) return;
      var last = path[i - 1], n = Math.ceil(apart(last, point) / 12);
      for (var k = 1; k <= n; k++) out.push([last[0] + (point[0] - last[0]) * k / n, last[1] + (point[1] - last[1]) * k / n]);
    });
    return out;
  }
  function apart(a, b) { return Math.hypot((a[0] - b[0]) * 95900, (a[1] - b[1]) * 111000); }
  // The parts of the road with no rated section on them. The studies and the
  // street records draw the same road up to 30 meters apart.
  function unrated(streets, sections) {
    var rated = [].concat.apply([], [].concat.apply([], sections.map(function (section) { return section.paths; })).map(dense));
    var out = [];
    streets.forEach(function (path) {
      var run = [];
      dense(path).concat([null]).forEach(function (point) {
        if (point && !rated.some(function (other) { return apart(point, other) < 30; })) run.push(point);
        else { if (run.length > 4) out.push(run); run = []; }
      });
    });
    return out;
  }
  // The study's own condition names (also in road-lookup.js).
  function condition(score) {
    return [["Failed", 10], ["Serious", 25], ["Very Poor", 40], ["Poor", 55], ["Fair", 70], ["Satisfactory", 85], ["Good", 100]].filter(function (step) { return score <= step[1]; })[0][0];
  }
  window.wcRoadMap = function (holder, options) {
    var sections = options.sections, chosen = -1, pins = options.pins || [];
    var points = pins.length ? pins : [].concat.apply([], options.focus.length ? options.focus : options.streets);
    if (!points.length) { holder.remove(); return; }
    var plain = sections.length ? unrated(options.streets, sections) : options.streets;
    var note = [sections.length > 1 ? "Select a colored section to see its rating." : "", sections.length && plain.length ? "Gray parts are unpaved or were not rated." : "", options.note || ""].filter(Boolean).join(" ");
    holder.innerHTML = '<div class="wc-road-map-view" tabindex="0" role="group" aria-label="Map of ' + options.label + (sections.length > 1 ? ". Use the left and right arrow keys to step through its rated sections." : "") + '"><div class="wc-road-map-pan"><div class="wc-road-map-tiles" aria-hidden="true"></div><svg aria-hidden="true"></svg></div>' +
      '<div class="wc-road-map-zoom"><button type="button" data-zoom="1" aria-label="Zoom in">+</button><button type="button" data-zoom="-1" aria-label="Zoom out">−</button></div>' +
      '<small class="wc-road-map-credit">Map: Esri and its data providers</small></div>' + (note ? '<p class="wc-road-note" data-map-note>' + note + "</p>" : "");
    var view = holder.querySelector(".wc-road-map-view"), pan = view.querySelector(".wc-road-map-pan"), tiles = view.querySelector(".wc-road-map-tiles"), svg = view.querySelector("svg"), line = holder.querySelector("[data-map-note]");
    var zoomIn = view.querySelector('[data-zoom="1"]'), zoomOut = view.querySelector('[data-zoom="-1"]');
    // origin: where the drawing starts. Dragging only slides the drawing.
    var home, zoom, center, origin, layer = null, backdrop = null;

    function fit() {
      var w = view.clientWidth, h = view.clientHeight;
      for (zoom = options.zoom || 17; zoom > MIN; zoom--) {
        var box = bounds();
        if (box[2] - box[0] <= w - 70 && box[3] - box[1] <= h - 60) break;
      }
      box = bounds();
      home = zoom;
      center = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
    }
    function bounds() {
      return points.reduce(function (box, point) {
        var at = world(point, zoom);
        return [Math.min(box[0], at[0]), Math.min(box[1], at[1]), Math.max(box[2], at[0]), Math.max(box[3], at[1])];
      }, [Infinity, Infinity, -Infinity, -Infinity]);
    }
    function shape(paths) {
      return paths.map(function (path) {
        return "M" + path.map(function (point) { var at = world(point, zoom); return (at[0] - origin[0]).toFixed(1) + " " + (at[1] - origin[1]).toFixed(1); }).join("L");
      }).join("");
    }
    // Slides the drawing to the current center and adds the tiles it uncovers.
    function slide() {
      var left = Math.round(center[0] - view.clientWidth / 2), top = Math.round(center[1] - view.clientHeight / 2);
      pan.style.transform = "translate(" + (origin[0] - left) + "px," + (origin[1] - top) + "px)";
      var x1 = Math.floor((left - 100) / SIZE), x2 = Math.floor((left + view.clientWidth + 100) / SIZE), y1 = Math.floor((top - 100) / SIZE), y2 = Math.floor((top + view.clientHeight + 100) / SIZE);
      for (var y = y1; y <= y2; y++) for (var x = x1; x <= x2; x++) addTile(layer, x, y);
    }
    function addTile(to, x, y) {
      var key = to.zoom + "/" + y + "/" + x;
      if (to.has[key]) return;
      to.has[key] = true;
      var img = document.createElement("img");
      img.alt = "";
      img.draggable = false;
      img.style.left = x * SIZE - to.origin[0] + "px";
      img.style.top = y * SIZE - to.origin[1] + "px";
      to.waiting++;
      img.onload = img.onerror = function (event) {
        if (event.type === "error") img.remove();
        // The last zoom's tiles stay underneath until these are all in.
        if (!--to.waiting && to === layer) Array.from(tiles.children).forEach(function (old) { if (old !== to.el && old !== backdrop) old.remove(); });
      };
      img.src = TILES + key;
      to.el.appendChild(img);
    }
    function place(old) {
      var scale = Math.pow(2, zoom - old.zoom);
      old.el.style.transform = "translate(" + (old.origin[0] * scale - origin[0]) + "px," + (old.origin[1] * scale - origin[1]) + "px) scale(" + scale + ")";
    }
    function addLayer(at, start) {
      var el = document.createElement("div");
      tiles.appendChild(el);
      return el.wcLayer = { el: el, zoom: at, origin: start, has: {}, waiting: 0 };
    }
    // A wider view kept underneath, so zooming out quickly never shows a blank.
    function addBackdrop() {
      var at = Math.max(MIN, zoom - 3), scale = Math.pow(2, at - zoom), w = view.clientWidth, h = view.clientHeight;
      var left = Math.round(center[0] * scale - w / 2), top = Math.round(center[1] * scale - h / 2), under = addLayer(at, [left, top]);
      backdrop = under.el;
      for (var y = Math.floor(top / SIZE); y * SIZE < top + h; y++) for (var x = Math.floor(left / SIZE); x * SIZE < left + w; x++) addTile(under, x, y);
    }
    function draw() {
      origin = [Math.round(center[0] - view.clientWidth / 2), Math.round(center[1] - view.clientHeight / 2)];
      if (!backdrop) addBackdrop();
      if (!layer || layer.zoom !== zoom) layer = addLayer(zoom, origin);
      Array.from(tiles.children).forEach(function (el) { place(el.wcLayer); });
      var base = shape(plain);
      svg.innerHTML = '<path class="wc-road-map-edge" d="' + base + '"/><path class="wc-road-map-base" d="' + base + '"/>' +
        (sections.length ? "" : '<path class="wc-road-map-focus" d="' + shape(options.focus) + '"/>') + sections.map(function (section, i) {
          var d = shape(section.paths);
          return '<g data-section="' + i + '" data-condition="' + condition(section.score).toLowerCase().replace(" ", "-") + '"><path class="wc-road-map-edge" d="' + d + '"/><path class="wc-road-map-rated" d="' + d + '"/><path class="wc-road-map-hit" d="' + d + '"/></g>';
        }).join("") + pins.map(function (pin) {
          var at = world(pin, zoom);
          return '<g class="wc-road-map-pin" transform="translate(' + (at[0] - origin[0]).toFixed(1) + " " + (at[1] - origin[1]).toFixed(1) + ')"><path d="M0 0C-4 -10 -15 -17 -15 -29A15 15 0 1 1 15 -29C15 -17 4 -10 0 0Z"/><circle cy="-29" r="5.5"/></g>';
        }).join("");
      mark();
      slide();
      zoomIn.disabled = zoom >= MAX;
      zoomOut.disabled = zoom <= MIN;
      // At the opening size a finger on the map still scrolls the page.
      view.classList.toggle("can-drag", zoom > home);
    }
    // The chosen section, wider and on top.
    function mark() {
      svg.querySelectorAll(".is-chosen").forEach(function (el) { el.classList.remove("is-chosen"); });
      var el = svg.querySelector('[data-section="' + chosen + '"]');
      if (el) { el.classList.add("is-chosen"); svg.appendChild(el); }
    }
    function zoomBy(step, at) {
      var next = Math.max(MIN, Math.min(MAX, zoom + step));
      if (next === zoom) return;
      var scale = Math.pow(2, next - zoom), off = at || [0, 0];
      center = [(center[0] + off[0]) * scale - off[0], (center[1] + off[1]) * scale - off[1]];
      zoom = next;
      draw();
    }
    function choose(i) {
      if (sections.length < 2) return;
      chosen = i;
      var section = sections[i];
      line.innerHTML = "<strong>" + condition(section.score) + "</strong> This section is rated " + section.score + " out of 100 and is " + (section.miles < 0.1 ? "about " + Math.max(10, Math.round(section.miles * 528) * 10) + " feet" : section.miles.toFixed(1) + (section.miles.toFixed(1) === "1.0" ? " mile" : " miles")) + " long." + (options.note ? " " + options.note : "");
      mark();
    }

    view.addEventListener("click", function (event) {
      var button = event.target.closest("[data-zoom]"), section = event.target.closest("[data-section]");
      if (button) zoomBy(Number(button.dataset.zoom));
      else if (section && !moved) choose(Number(section.dataset.section));
    });
    view.addEventListener("dblclick", function (event) {
      if (event.target.closest("[data-zoom]")) return;
      var box = view.getBoundingClientRect();
      zoomBy(1, [event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2]);
    });
    view.addEventListener("keydown", function (event) {
      if (event.target !== view || sections.length < 2 || (event.key !== "ArrowRight" && event.key !== "ArrowLeft")) return;
      event.preventDefault();
      choose(chosen < 0 ? (event.key === "ArrowRight" ? 0 : sections.length - 1) : (chosen + (event.key === "ArrowRight" ? 1 : -1) + sections.length) % sections.length);
    });
    var from = null, moved = false;
    view.addEventListener("pointerdown", function (event) {
      moved = false;
      if (event.button || event.target.closest("[data-zoom]") || (event.pointerType !== "mouse" && zoom <= home)) return;
      from = [event.clientX, event.clientY, center[0], center[1], event.pointerId];
    });
    view.addEventListener("pointermove", function (event) {
      if (!from || event.pointerId !== from[4]) return;
      var dx = event.clientX - from[0], dy = event.clientY - from[1];
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; view.setPointerCapture(event.pointerId); }
      center = [from[2] - dx, from[3] - dy];
      slide();
    });
    ["pointerup", "pointercancel"].forEach(function (type) { view.addEventListener(type, function () { from = null; }); });

    fit();
    draw();
    var width = view.clientWidth;
    new ResizeObserver(function () {
      if (!view.clientWidth || view.clientWidth === width) return;
      width = view.clientWidth;
      if (zoom === home) fit();
      draw();
    }).observe(view);
  };

  // Google's polyline format, five decimal places.
  function decode(text) {
    var at = 0, x = 0, y = 0, out = [];
    function next() {
      var value = 0, shift = 0, byte;
      do { byte = text.charCodeAt(at++) - 63; value |= (byte & 31) << shift; shift += 5; } while (byte >= 32);
      return value & 1 ? ~(value >> 1) : value >> 1;
    }
    while (at < text.length) { y += next(); x += next(); out.push([x / 1e5, y / 1e5]); }
    return out;
  }
  // The rated sections of any road: a function of its "NAME|AREA".
  var loaded = null;
  window.wcRoadMap.sections = function (url) {
    if (!loaded) loaded = fetch(url).then(function (res) {
      if (!res.ok) throw new Error("Road sections are unavailable");
      return res.json();
    }).catch(function () { loaded = null; return {}; });
    return loaded.then(function (data) {
      return function (key) {
        return (data[key] || []).map(function (section) { return { score: section[0], miles: section[1], paths: section.slice(2).map(decode) }; });
      };
    });
  };
  // Shapes from the County's street records: [{ row, paths }].
  window.wcRoadMap.streets = function (params) {
    var body = new URLSearchParams(Object.assign({ outFields: "OBJECTID,RoadFullName,LMunicipality,RMunicipality", returnGeometry: "true", outSR: 4326, geometryPrecision: 5, f: "json" }, params));
    return fetch("https://services1.arcgis.com/TaXHPwWfIMuzJ7Ov/arcgis/rest/services/AddressVerification_Points/FeatureServer/1/query", { method: "POST", body: body }).then(function (res) { return res.json(); }).then(function (data) {
      if (!data.features) throw new Error("Road records are unavailable");
      return data.features.map(function (feature) { return { row: feature.attributes, paths: (feature.geometry && feature.geometry.paths) || [] }; });
    });
  };
})();
