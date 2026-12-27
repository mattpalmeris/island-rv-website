/* Island RV trip map.
 * Fills every <section data-island-rv-map> on the page. Needs, loaded before it:
 *   island-map-data.js, island-map-routes.js, island-map-van.js
 * MapLibre and three.js are fetched from a CDN only when the section is near the screen.
 */
(function () {
  'use strict';

  var MAPLIBRE = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl';
  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
  var TILES = 'https://tiles.openfreemap.org/planet';
  var GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
  var ELEVATION = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
  var BOOK_URL = '../../book-now/index.html#booking-calendar';
  var SEA = '#a5d8e6'; // Site: same as --sea in site.css, so the water runs into the page
  // Site: from map-outline.js. The line runs down the straits, then the shape closes far out over the Pacific.
  var ACROSS = window.IRV_STRAIT ? [IRV_STRAIT.concat([[-140, 47], [-140, 40], [-100, 40], [-100, 60], [-140, 60], [-140, 51.6], IRV_STRAIT[0]])] : null;
  ACROSS = ACROSS ? { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: ACROSS } } : { type: 'FeatureCollection', features: [] };
  var SHOW_VIDEOS = false; // true brings back the videos at the bottom of the panel
  var HQ = [-124.08569, 49.24541]; // 6873 Mart Road, Lantzville
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');

  var places = window.ISLAND_RV_DESTINATIONS || [], lines = window.ISLAND_RV_ROUTES || {};
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Small helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function src(p) { return /^(https?:)?\/\//.test(p) ? p : BASE + p; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function glide(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); } // like smooth, softer at both ends
  /* The van's foot on the pedal: distance covered (0 to 1) at time u (0 to 1).
   * It pulls away gently for the first UP of the trip, cruises, then brakes over the last DOWN. */
  var UP = .6, DOWN = .38, CRUISE = 1 / (1 - UP / 2 - DOWN * (1 - 2 / Math.PI));
  function pedal(u) {
    u = clamp(u, 0, 1); var x;
    if (u < UP) { x = u / UP; return CRUISE * UP * x * x * x * (1 - x / 2); }
    if (u <= 1 - DOWN) return CRUISE * (u - UP / 2);
    x = (1 - u) / DOWN; return 1 - CRUISE * DOWN * (1 - Math.cos(x * Math.PI / 2)) * 2 / Math.PI;
  }
  function mix(a, b, k) { return a + (b - a) * k; }
  function turn(a, b) { return ((b - a + 540) % 360) - 180; } // shortest turn from a to b
  function driveTime(min) {
    var m = Math.max(5, Math.round(min / 5) * 5), h = Math.floor(m / 60); m %= 60;
    return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : '');
  }
  function loadScript(url) {
    return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { bad(new Error('Could not load ' + url)); }; document.head.appendChild(s); });
  }
  function decode(str) {
    var i = 0, lat = 0, lng = 0, out = [];
    function next() { var r = 0, s = 0, b; do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << s; s += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }
    while (i < str.length) { lat += next(); lng += next(); out.push([lng / 1e5, lat / 1e5]); }
    return out;
  }
  function mercY(lat) { return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI; }

  function unmercY(y) { return Math.atan(Math.exp(y * Math.PI / 180)) * 360 / Math.PI - 90; }

  /* A camera is { c: [lng, lat], z: zoom, b: bearing, p: pitch }.
   * flight() gives the smoothest path between two of them (van Wijk and Nuij): rise, cross, descend. */
  function flight(a, b, size) {
    var world = 512 * Math.pow(2, a.z) / 360, ay = mercY(a.c[1]), by = mercY(b.c[1]);
    var u1 = Math.max(.5, Math.hypot(b.c[0] - a.c[0], by - ay) * world), w1 = size * Math.pow(2, a.z - b.z), R = 1.42, R2 = R * R;
    function r(w, sign) { var q = (w1 * w1 - size * size + sign * R2 * R2 * u1 * u1) / (2 * w * R2 * u1); return Math.log(Math.sqrt(q * q + 1) - q); }
    var r0 = r(size, 1), S = (r(w1, -1) - r0) / R, spin = turn(a.b, b.b);
    return function (k) {
      if (k >= 1) return { c: b.c, z: b.z, b: a.b + spin, p: b.p, d: b.d };
      var g = r0 + R * S * k, u = size * (Math.cosh(r0) * Math.tanh(g) - Math.sinh(r0)) / R2 / u1;
      return { c: [mix(a.c[0], b.c[0], u), unmercY(mix(ay, by, u))], z: a.z + Math.log2(Math.cosh(g) / Math.cosh(r0)), b: a.b + spin * k, p: mix(a.p, b.p, k), d: mix(a.d || 0, b.d || 0, k) };
    };
  }

  /* A route that can be asked "where am I at fraction t, and which way am I facing?" */
  function Route(pts) {
    var cum = [0], xy = pts.map(function (p) { return [p[0], mercY(p[1])]; });
    for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]));
    var total = cum[cum.length - 1];
    function find(t) {
      var d = clamp(t, 0, 1) * total, a = 0, b = cum.length - 1;
      while (b - a > 1) { var m = (a + b) >> 1; if (cum[m] <= d) a = m; else b = m; }
      return [a, b, (d - cum[a]) / ((cum[b] - cum[a]) || 1)];
    }
    this.pts = pts;
    /* Drive it like a person: pull away, ease off for bends, brake before the end.
     * Returns a function from time (0 to 1) to place on the route (0 to 1). */
    this.pace = function (span) {
      var N = 700, slow = [], soft = [], sum = [0], i, j;
      for (i = 0; i <= N; i++) {
        var t = clamp(i / N, span, 1 - span);
        slow.push(Math.min(2, 1 + Math.abs(turn(this.heading(t - span, span * .5), this.heading(t + span, span * .5))) / 42));
      }
      for (i = 0; i <= N; i++) {
        var a = 0, n = 0; for (j = Math.max(0, i - 8); j <= Math.min(N, i + 8); j++) { a += slow[j]; n++; }
        soft.push(a / n);
      }
      for (i = 1; i <= N; i++) sum.push(sum[i - 1] + (soft[i] + soft[i - 1]) / 2);
      return function (u) {
        var want = pedal(u) * sum[N], lo = 0, hi = N;
        while (hi - lo > 1) { var m = (lo + hi) >> 1; if (sum[m] <= want) lo = m; else hi = m; }
        return (lo + (want - sum[lo]) / (sum[hi] - sum[lo] || 1)) / N;
      };
    };
    this.at = function (t) { var f = find(t), p = pts[f[0]], q = pts[f[1]]; return [p[0] + (q[0] - p[0]) * f[2], p[1] + (q[1] - p[1]) * f[2]]; };
    this.heading = function (t, span) {
      var a = this.at(t - span), b = this.at(t + span);
      return (Math.atan2(b[0] - a[0], mercY(b[1]) - mercY(a[1])) * 180 / Math.PI + 360) % 360;
    };
  }

  /* ---------- Map look ---------- */
  function mapStyle() {
    var name = ['coalesce', ['get', 'name_en'], ['get', 'name']];
    var road = function (id, classes, color, widths, min) {
      return { id: id, type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom: min || 0, filter: ['in', ['get', 'class'], ['literal', classes]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': ['interpolate', ['exponential', 1.4], ['zoom']].concat(widths) } };
    };
    var dem = function () { return { type: 'raster-dem', tiles: ['irvdem://{z}/{x}/{y}'], tileSize: 256, maxzoom: 12, encoding: 'terrarium' }; };
    return {
      version: 8, glyphs: GLYPHS,
      sources: {
        osm: { type: 'vector', url: TILES, attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' },
        land: Object.assign(dem(), { attribution: 'Elevation: <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a>' }),
        shade: dem(),
        // Site: everything across the water, so it can be faded back and the Island stands out
        across: { type: 'geojson', data: ACROSS },
        route: { type: 'geojson', lineMetrics: true, data: { type: 'FeatureCollection', features: [] } }
      },
      terrain: { source: 'land', exaggeration: 1.7 },
      sky: { 'sky-color': SEA, 'horizon-color': SEA, 'fog-color': SEA, 'fog-ground-blend': .75, 'horizon-fog-blend': .6, 'sky-horizon-blend': .8, 'atmosphere-blend': 0 },
      layers: [
        { id: 'ground', type: 'background', paint: { 'background-color': '#e4e6cd' } },
        { id: 'woods', type: 'fill', source: 'osm', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': '#b5cf98', 'fill-opacity': .8 } },
        { id: 'grass', type: 'fill', source: 'osm', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'grass'], paint: { 'fill-color': '#d3dfae', 'fill-opacity': .7 } },
        { id: 'parks', type: 'fill', source: 'osm', 'source-layer': 'park', paint: { 'fill-color': '#8fbf7c', 'fill-opacity': .42 } },
        { id: 'towns', type: 'fill', source: 'osm', 'source-layer': 'landuse', filter: ['==', ['get', 'class'], 'residential'], paint: { 'fill-color': '#ece4d3', 'fill-opacity': .8 } },
        { id: 'ice', type: 'fill', source: 'osm', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'ice'], paint: { 'fill-color': '#ffffff', 'fill-opacity': .85 } },
        { id: 'relief', type: 'hillshade', source: 'shade', paint: { 'hillshade-exaggeration': .62, 'hillshade-shadow-color': '#4f6a50', 'hillshade-highlight-color': '#fffdf0', 'hillshade-accent-color': '#7b9372', 'hillshade-illumination-direction': 315 } },
        { id: 'sand', type: 'fill', source: 'osm', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'sand'], paint: { 'fill-color': '#f6e6b8' } },
        { id: 'rivers', type: 'line', source: 'osm', 'source-layer': 'waterway', minzoom: 9, paint: { 'line-color': '#76c1df', 'line-width': 1.2 } },
        { id: 'water', type: 'fill', source: 'osm', 'source-layer': 'water', paint: { 'fill-color': SEA } },
        { id: 'ferries', type: 'line', source: 'osm', 'source-layer': 'transportation', filter: ['==', ['get', 'class'], 'ferry'], paint: { 'line-color': '#4d9fc2', 'line-width': 1, 'line-dasharray': [4, 4] } },
        road('streets', ['minor', 'service'], '#ffffff', [11, .5, 14, 4], 11),
        road('roads-edge', ['secondary', 'tertiary'], '#cdbf93', [8, .8, 14, 7], 8),
        road('roads', ['secondary', 'tertiary'], '#fffaf0', [8, .3, 14, 5], 9),
        road('highways-edge', ['motorway', 'trunk', 'primary'], '#b98b35', [6, 1.6, 10, 4, 14, 12]),
        road('highways', ['motorway', 'trunk', 'primary'], '#f8d27c', [6, .8, 10, 2.6, 14, 9]),
        { id: 'across', type: 'fill', source: 'across', paint: { 'fill-color': SEA, 'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 8.5, .68, 11.5, .4] } },
        { id: 'route-edge', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 9, 'line-opacity': 0, 'line-opacity-transition': { duration: 260 } } },
        { id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-width': 5, 'line-gradient': trail(0), 'line-opacity': 0, 'line-opacity-transition': { duration: 260 } } },
        { id: 'shields', type: 'symbol', source: 'osm', 'source-layer': 'transportation_name', minzoom: 8.5, filter: ['all', ['has', 'ref'], ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]]], layout: { 'symbol-placement': 'line', 'symbol-spacing': 420, 'text-field': ['concat', 'Hwy ', ['get', 'ref']], 'text-font': ['Noto Sans Bold'], 'text-size': 11, 'text-rotation-alignment': 'viewport', 'text-pitch-alignment': 'viewport' }, paint: { 'text-color': '#5b4310', 'text-halo-color': '#fff6de', 'text-halo-width': 2.5 } },
        { id: 'sea-names', type: 'symbol', source: 'osm', 'source-layer': 'water_name', filter: ['in', ['get', 'class'], ['literal', ['ocean', 'sea', 'strait', 'bay', 'lake']]], layout: { 'text-field': name, 'text-font': ['Noto Sans Italic'], 'text-size': 12, 'text-max-width': 7 }, paint: { 'text-color': '#23657f', 'text-halo-color': 'rgba(255,255,255,.45)', 'text-halo-width': 1 } },
        { id: 'villages', type: 'symbol', source: 'osm', 'source-layer': 'place', minzoom: 9.5, filter: ['in', ['get', 'class'], ['literal', ['village', 'hamlet']]], layout: { 'text-field': name, 'text-font': ['Noto Sans Regular'], 'text-size': 12 }, paint: { 'text-color': '#3a3f42', 'text-halo-color': '#fff', 'text-halo-width': 1.4 } },
        { id: 'cities', type: 'symbol', source: 'osm', 'source-layer': 'place', minzoom: 8, filter: ['in', ['get', 'class'], ['literal', ['city', 'town']]], layout: { 'text-field': name, 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 8, 12, 12, 17] }, paint: { 'text-color': '#202224', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } }
      ]
    };
  }
  // Amber behind the van, pale ahead of it
  function trail(t) {
    t = clamp(t, 0, 1);
    if (t <= 0) return ['step', ['line-progress'], '#a9b3b1', 1, '#a9b3b1'];
    if (t >= 1) return ['step', ['line-progress'], '#d9822b', 1, '#d9822b'];
    return ['step', ['line-progress'], '#d9822b', t, '#a9b3b1'];
  }

  /* Elevation tiles include the sea floor. Flatten it to sea level so the ocean sits flat.
   * Tiles are kept in memory, so the ones along a route can be fetched before the van sets off. */
  var dems = new Map();
  function demTile(key) {
    var hit = dems.get(key); if (hit) return hit;
    var job = fetch(ELEVATION + key + '.png').then(function (r) { if (!r.ok) throw new Error('Elevation ' + r.status); return r.blob(); })
      .then(function (b) { return createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); })
      .then(function (bmp) {
        var c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
        var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0); bmp.close();
        var d = x.getImageData(0, 0, c.width, c.height), a = d.data;
        for (var i = 0; i < a.length; i += 4) if (a[i] < 128) { a[i] = 128; a[i + 1] = 0; a[i + 2] = 0; }
        x.putImageData(d, 0, 0);
        return new Promise(function (ok) { c.toBlob(ok, 'image/png'); });
      }).then(function (b) { return b.arrayBuffer(); });
    dems.set(key, job); job.catch(function () { dems.delete(key); });
    if (dems.size > 260) dems.delete(dems.keys().next().value);
    return job;
  }
  function elevationProtocol(maplibregl) {
    if (window.__irvDem) return; window.__irvDem = true;
    maplibregl.addProtocol('irvdem', function (req) { return demTile(req.url.slice(9)).then(function (buf) { return { data: buf.slice(0) }; }); });
  }
  function preload(route, zoom, vector) {
    [Math.floor(zoom), Math.floor(zoom) + 1].forEach(function (z, i) {
      var n = Math.pow(2, z), seen = {};
      for (var t = 0; t <= 1; t += .02) {
        var p = route.at(t), x = Math.floor((p[0] + 180) / 360 * n), y = Math.floor((1 - mercY(p[1]) / 180) / 2 * n);
        for (var j = -1; j <= 1; j++) for (var k = -1; k <= 1; k++) seen[z + '/' + (x + j) + '/' + (y + k)] = 1;
      }
      var keys = Object.keys(seen);
      keys.slice(0, 90).forEach(function (key) { demTile(key).catch(function () {}); });
      if (vector && i === 0) keys.slice(0, 40).forEach(function (key) { // roads and forests, into the browser's cache
        var q = key.split('/'); fetch(vector.replace('{z}', q[0]).replace('{x}', q[1]).replace('{y}', q[2])).catch(function () {});
      });
    });
  }

  /* ---------- One map section ---------- */
  function TripMap(root) {
    var ready = false, waiting = null; // a trip can be picked before the map has loaded
    var map = null, van = null, frame = 0, trip = 0, current = null;
    var pose = { route: null, t: 0, km: 1, parked: 0, tilt: 0, lean: 0, when: 0, drawn: '' }, vanSize = .42, vanGoal = .42;
    var pins = {}, routes = {}, packed = {}, view = null, settling = false, tidyTimer = 0, hqEl = null, HOME = location.href.split('#')[0];

    root.classList.add('irvm');
    root.innerHTML =
      '<div class="irvm-head"><p class="irvm-eyebrow">Plan your trip</p><h2 class="irvm-title">Where will the van take you?</h2>' +
      '<p class="irvm-lede">Pick a camping spot and watch the drive from our lot in Lantzville. When you get there, we’ll show you where to camp and what to do.</p></div>' +
      '<div class="irvm-frame"><div class="irvm-panel"></div><div class="irvm-stage"><div class="irvm-map"></div><div class="irvm-van is-out"><canvas aria-hidden="true"></canvas><span class="irvm-km"></span></div><p class="irvm-status">Loading the map…</p></div></div>' +
      '<p class="irvm-sr" aria-live="polite"></p>';
    var $ = function (s) { return root.querySelector(s); };
    var panel = $('.irvm-panel'), stage = $('.irvm-stage'), vanEl = $('.irvm-van'), kmEl = $('.irvm-km'), say = $('.irvm-sr'), status = $('.irvm-status');

    function mode(m) {
      root.classList.toggle('is-driving', m === 'driving'); root.classList.toggle('is-there', m === 'there');
      vanGoal = m === 'idle' ? (small() ? .36 : .42) : (small() ? .43 : .49);
    }
    function later(ms, fn) { var mine = trip; setTimeout(function () { if (mine === trip) fn(); }, ms); }
    function small() { return window.innerWidth <= 860; }
    function hot(id, on) {
      var el = pins[id], b = view && view.querySelector('[data-go="' + id + '"]');
      if (b) b.classList.toggle('is-hot', on);
      if (on) { hot.id = id; setTimeout(function () { if (hot.id === id) pack(id); }, 120); } else if (hot.id === id) hot.id = null;
      if (!el || (on && root.classList.contains('is-driving'))) return;
      if (on) { // keep the open bubble inside the map
        var m = stage.getBoundingClientRect(), e = el.getBoundingClientRect(), x = e.left + e.width / 2 - m.left, y = e.bottom - m.top;
        el.style.setProperty('--dx', (clamp(x, 106, Math.max(106, m.width - 106)) - x).toFixed(1) + 'px');
        el.style.setProperty('--dy', Math.max(0, (el.classList.contains('is-tap') ? 224 : 180) - y).toFixed(1) + 'px');
      }
      el.classList.toggle('is-hot', on);
    }
    function closeBubbles(but) { Object.keys(pins).forEach(function (k) { if (k !== but && pins[k].classList.contains('is-hot')) hot(k, false); }); }

    /* Keep the pins readable: nudge apart any that crowd each other, and show each name only where it fits.
     * Runs whenever the map comes to rest. */
    function tidy() {
      if (!map || settling || root.classList.contains('is-driving')) return;
      var m = stage.getBoundingClientRect(), d = small() ? 26 : 32, there = root.classList.contains('is-there'), gap = small() ? 40 : 0;
      var list = places.filter(function (p) { return pins[p.id] && !(there && current === p); }).map(function (p) {
        var r = pins[p.id].getBoundingClientRect(); return { p: p, el: pins[p.id], x: r.left + r.width / 2 - m.left, y: r.bottom - m.top, ox: 0, oy: 0 };
      });
      for (var n = 0; gap && n < 14; n++) list.forEach(function (a, i) { list.slice(i + 1).forEach(function (b) {
        var dx = b.x + b.ox - a.x - a.ox, dy = b.y + b.oy - a.y - a.oy, far = Math.hypot(dx, dy) || 1, push = (gap - far) / 4 / far;
        if (push > 0) { a.ox -= dx * push; a.oy -= dy * push; b.ox += dx * push; b.oy += dy * push; }
      }); });
      var taken = [[m.width - 56, 0, m.width, 124]];
      function add(el, l, t, r, b) { var q = el.getBoundingClientRect(); taken.push([q.left - m.left - l, q.top - m.top - t, q.right - m.left + r, q.bottom - m.top + b]); }
      if (hqEl) add(hqEl, pose.route ? 2 : 66, pose.route ? 2 : 16, 2, pose.route ? 2 : 14);
      if (pose.route) { var v = vanEl.getBoundingClientRect(); taken.push([v.left - m.left - 48, v.top - m.top - 56, v.left - m.left + 48, v.top - m.top + 26]); }
      list.forEach(function (a) {
        a.x += a.ox = clamp(a.ox, -12, 12); a.y += a.oy = clamp(a.oy, -12, 12);
        a.el.style.setProperty('--ox', a.ox.toFixed(1) + 'px'); a.el.style.setProperty('--oy', a.oy.toFixed(1) + 'px');
        taken.push([a.x - d / 2 - 1, a.y - d - 9, a.x + d / 2 + 1, a.y]);
      });
      list.forEach(function (a) {
        var tag = a.el.querySelector('.irvm-tag'), w = tag.offsetWidth, h = tag.offsetHeight, top = a.y - d - 8, mid = top + (d - h) / 2, side = null;
        [a.p.side || 'r', 'r', 'l', 'b', 't', 'br', 'bl'].some(function (k) {
          var x = k === 'r' ? a.x + d / 2 + 3 : k === 'l' ? a.x - d / 2 - 3 - w : k === 'br' ? a.x - d / 2 : k === 'bl' ? a.x + d / 2 - w : a.x - w / 2, y = k[0] === 'b' ? a.y + 1 : k === 't' ? top - h - 3 : mid;
          if (x < 3 || y < 3 || x + w > m.width - 3 || y + h > m.height - 3) return false;
          if (taken.some(function (q) { return x + 2 < q[2] && x + w - 2 > q[0] && y + 2 < q[3] && y + h - 2 > q[1]; })) return false;
          taken.push([x - 1, y - 1, x + w + 1, y + h + 1]); return side = k;
        });
        tag.classList.toggle('is-hid', !side);
        if (side) ['r', 'l', 'b', 't', 'br', 'bl'].forEach(function (k) { tag.classList.toggle('is-' + k, k === side); });
      });
    }
    function tidySoon() { clearTimeout(tidyTimer); tidyTimer = setTimeout(tidy, 60); }

    /* Each place has its own address (#tofino), so Back returns to the list and a link can open a place. */
    // Site: lets the rest of the page react to the place that was picked
    function tell(p) { root.dispatchEvent(new CustomEvent('irvm:place', { bubbles: true, detail: p })); }
    function linked() { var id = decodeURIComponent(location.hash.slice(1)); return find(id) ? id : null; }
    function address(id) {
      if (linked() === id) return;
      try { if (linked()) history.replaceState(history.state, '', HOME + '#' + id); else history.pushState({ irvm: 1 }, '', HOME + '#' + id); } catch (e) { /* a sandboxed page may refuse */ }
    }
    function leave() {
      if (!linked()) return;
      try { if (history.state && history.state.irvm) history.back(); else history.replaceState(null, '', HOME); } catch (e) { /* as above */ }
    }
    window.addEventListener('popstate', function () {
      var id = linked(); if (id ? current && current.id === id : !current) return;
      if (id) go(id, true); else home(true);
    });

    /* On phones the details slide up over the map, far enough to bring the booking button on screen */
    function lift() {
      if (!small() || root.classList.contains('no-map')) return 0;
      return Math.round(clamp(stage.clientHeight + 274 + (window.innerWidth - 64) / 1.5 - window.innerHeight, 0, Math.max(0, stage.clientHeight - 186)));
    }

    /* Get a trip ready: route, scenery along it and the first photos. Runs on hover, so a click starts smoothly. */
    function pack(id) {
      var p = find(id), r = routes[id] || (lines[id] && (routes[id] = new Route(decode(lines[id]))));
      if (p && !packed[id] && ready && map) {
        packed[id] = true;
        var source = map.getSource('osm'); if (r) preload(r, cruise(p), source && source.tiles && source.tiles[0]);
        p.photos.slice(0, 3).forEach(function (f) { new Image().src = src(f.src); });
      }
      return r;
    }
    function find(id) { return places.filter(function (x) { return x.id === id; })[0]; }

    /* ----- Panel views ----- */
    // Fade the old view away while the new one rises into place
    function swap(html) {
      var old = view, from = panel.offsetHeight, top = panel.scrollTop, move = old && !calm.matches;
      view = document.createElement('div'); view.className = 'irvm-view' + (move ? ' is-new' : ''); view.innerHTML = html;
      view.querySelectorAll('.irvm-list > li, .irvm-body > *, .irvm-drivebody > *').forEach(function (el, i) { el.style.setProperty('--i', Math.min(i, 12)); });
      panel.querySelectorAll('.irvm-ghost').forEach(function (g) { g.remove(); });
      if (old) old.remove();
      panel.appendChild(view); panel.scrollTop = 0;
      if (!move) return;
      var ghost = document.createElement('div'); ghost.className = 'irvm-ghost'; ghost.inert = true; ghost.style.height = Math.min(from, 2400) + 'px';
      ghost.appendChild(old); panel.appendChild(ghost); ghost.scrollTop = top;
      ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { ghost.remove(); };
      if (small()) { // stacked layout: the panel sets the section's height, so ease that too
        var to = view.offsetHeight; panel.classList.add('is-sizing');
        panel.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)' }).onfinish = function () { panel.classList.remove('is-sizing'); };
      }
    }
    function credits(list, label) {
      list = list.filter(function (x) { return x[1] && x[1].by; }); if (!list.length) return '';
      return '<details class="irvm-credits"><summary>' + label + '</summary><p>' + list.map(function (x) {
        var f = x[1]; return esc(x[0]) + ': ' + (f.page ? '<a href="' + esc(f.page) + '" target="_blank" rel="noopener">' + esc(f.by) + '</a>' : esc(f.by)) + (f.license ? ', ' + esc(f.license) : '');
      }).join('<br>') + '</p></details>';
    }
    function showList() {
      var sorted = places.slice().sort(function (a, b) { return a.min - b.min; });
      swap('<div class="irvm-listhead"><h3>Popular camping areas</h3><p>Nearest first, from Lantzville</p></div><ul class="irvm-list">' + sorted.map(function (p) {
        return '<li><button type="button" class="irvm-item" data-go="' + esc(p.id) + '"><span><b>' + esc(p.name) + '</b><span>' + esc(p.tagline) + '</span></span><span class="irvm-dist"><b>' + p.km + ' km</b>' + driveTime(p.min) + '</span></button></li>';
      }).join('') + '</ul>' + credits(places.map(function (p) { return [p.name, p.photos[0]]; }), 'Map photo credits'));
    }
    function showDrive(p) {
      swap('<div class="irvm-drivebody"><p>On the road to</p><h3>' + esc(p.name) + '</h3><p class="irvm-odo"><b>0</b> of ' + p.km + ' km</p><div class="irvm-track"><i></i></div><button type="button" class="irvm-btn irvm-btn-line" data-do="skip">Skip the drive</button><p class="irvm-blurb">' + esc(p.blurb) + '</p></div>');
    }
    function showPlace(p) {
      swap(
        '<div class="irvm-bar"><button type="button" class="irvm-link" data-do="home">All destinations</button>' + (map ? '<button type="button" class="irvm-link" data-do="again">Watch the drive again</button>' : '') + '</div>' +
        '<div class="irvm-body"><h3 tabindex="-1">' + esc(p.name) + '</h3><p class="irvm-meta">' + p.km + ' km from Lantzville, about ' + driveTime(p.min) + '</p>' + carousel(p) +
        '<div class="irvm-cta"><a class="irvm-btn irvm-btn-main" href="' + esc(bookLink(p)) + '">Check dates for this trip</a></div><p class="irvm-blurb">' + esc(p.blurb) + '</p>' +
        (p.note ? '<p class="irvm-note">' + esc(p.note) + '</p>' : '') +
        (p.camps.length ? '<h4>Where to camp</h4>' : '') + '<ul class="irvm-camps">' + p.camps.map(function (c) { return '<li>' + (c.url ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.name) + '</a>' : '<b>' + esc(c.name) + '</b>') + (c.hookups ? '<p class="irvm-camp-at"><span>' + esc(c.hookups) + '</span>' + (c.at ? '<span>' + esc(c.at) + '</span>' : '') + '</p>' : '') + '<p>' + esc(c.note) + '</p>' + (c.delivers ? '<p class="irvm-camp-tow">We deliver trailers here</p>' : '') + '</li>'; }).join('') + '</ul>' +
        '<h4>Things to do</h4><ul class="irvm-todo">' + p.todo.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        (SHOW_VIDEOS && p.videos.length ? '<h4>Videos</h4><div class="irvm-videos">' + p.videos.map(function (v) {
          return '<div><button type="button" class="irvm-video" data-video="' + esc(v.youtube) + '" aria-label="Play video: ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + esc(v.youtube) + '/hqdefault.jpg" alt="" loading="lazy"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#e5ac5a"/><path d="M24 19v22l18-11z" fill="#202224"/></svg></button><p>' + esc(v.title) + ' <span>by ' + esc(v.by) + '</span></p></div>';
        }).join('') + '</div>' : '') +
        credits(p.photos.map(function (f) { return [f.caption || f.alt, f]; }), 'Photo credits') + '</div>');
      startCarousel(view.querySelector('.irvm-car'));
    }

    // Adds ?destination=Tofino, ready for the booking page or its analytics to read
    function bookLink(p) { var u = new URL(BOOK_URL, BASE || location.href); u.searchParams.set('destination', p.name); return u.href; }

    /* ----- Photo carousel ----- */
    function carousel(p) {
      var n = p.photos.length; if (!n) return '';
      var arrow = function (dir, label, d) { return '<button type="button" class="irvm-arrow" data-slide="' + dir + '" aria-label="' + label + '"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg></button>'; };
      return '<div class="irvm-car" role="group" aria-roledescription="carousel" aria-label="Photos of ' + esc(p.name) + '"><ul class="irvm-slides" tabindex="0" aria-label="Photos">' + p.photos.map(function (f, i) {
        return '<li class="irvm-slide' + (i ? '' : ' is-now') + '"><figure><img src="' + esc(src(f.src)) + '" alt="' + esc(f.alt) + '" width="1080" height="720" draggable="false"' + (i > 2 ? ' loading="lazy"' : '') + '>' + (f.caption ? '<figcaption>' + esc(f.caption) + '</figcaption>' : '') + '</figure></li>';
      }).join('') + '</ul>' + (n > 1 ? '<div class="irvm-carbar"><div class="irvm-dots">' + p.photos.map(function (f, i) { return '<button type="button" data-slide="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + n + '"' + (i ? '' : ' aria-current="true"') + '></button>'; }).join('') + '</div>' +
        arrow('prev', 'Previous photo', 'M12 4.500 6.500 10l5.500 5.500') + arrow('next', 'Next photo', 'm8 4.500 5.500 5.500L8 15.500') + '</div>' : '') + '</div>';
    }
    function startCarousel(car) {
      if (!car) return;
      var rail = car.querySelector('.irvm-slides'), slides = rail.children, now = 0, queued = false, drag = null, n = slides.length;
      var dots = car.querySelectorAll('.irvm-dots button'), prev = car.querySelector('[data-slide="prev"]'), next = car.querySelector('[data-slide="next"]');
      function step() { return n > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : 1; }
      function mark(i) {
        now = i;
        for (var k = 0; k < n; k++) { slides[k].classList.toggle('is-now', k === i); if (dots[k]) { if (k === i) dots[k].setAttribute('aria-current', 'true'); else dots[k].removeAttribute('aria-current'); } }
        if (prev) { prev.setAttribute('aria-disabled', i === 0); next.setAttribute('aria-disabled', i === n - 1); }
      }
      function show(i) { rail.scrollTo({ left: clamp(i, 0, n - 1) * step(), behavior: calm.matches ? 'auto' : 'smooth' }); }
      rail.addEventListener('scroll', function () {
        if (queued) return; queued = true;
        requestAnimationFrame(function () { queued = false; var i = clamp(Math.round(rail.scrollLeft / step()), 0, n - 1); if (i !== now) mark(i); });
      }, { passive: true });
      car.addEventListener('click', function (e) {
        var b = e.target.closest('[data-slide]'); if (!b) return;
        show(b.dataset.slide === 'prev' ? now - 1 : b.dataset.slide === 'next' ? now + 1 : +b.dataset.slide);
      });
      rail.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); show(now + d); } });
      // Touch swipes natively. This lets a mouse drag the photos too.
      rail.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: rail.scrollLeft, from: now, moved: 0 }; });
      rail.addEventListener('pointermove', function (e) {
        if (!drag) return; drag.moved = e.clientX - drag.x;
        if (Math.abs(drag.moved) > 4 && !rail.classList.contains('is-dragging')) { rail.classList.add('is-dragging'); rail.setPointerCapture(e.pointerId); }
        rail.scrollLeft = drag.left - drag.moved;
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (name) { rail.addEventListener(name, function () {
        if (!drag) return; var d = drag; drag = null; if (Math.abs(d.moved) <= 4) return;
        show(Math.abs(d.moved) > 40 ? d.from - Math.sign(d.moved) * Math.max(1, Math.round(Math.abs(d.moved) / step())) : d.from);
        setTimeout(function () { if (!drag) rail.classList.remove('is-dragging'); }, 420); // snap points come back once it has glided home
      }); });
      mark(0);
    }

    /* ----- Van overlay ----- */
    var PX_PER_M = 27.07, AXLE = 1.55; // of the van's canvas at full size; metres from its middle to an axle
    function groundPerPx() { return 40075016.7 * Math.cos(map.getCenter().lat * Math.PI / 180) / (512 * Math.pow(2, map.getZoom())); }
    // How far each axle is from the middle of the van, as a fraction of the route
    function axleSpan(km) { return Math.min(.2, AXLE * PX_PER_M * vanSize * groundPerPx() / (km * 1000)); }
    function height(p) { return map.queryTerrainElevation(p) || 0; }

    /* Both axles sit on the road line, so the van turns exactly as the road does.
     * Ground height under it sets the climb and the lean. */
    function placeVan() {
      if (!van || !map) return;
      var now = performance.now(), dt = Math.min(60, now - pose.when); pose.when = now;
      if (vanSize !== vanGoal) { // grow and shrink smoothly between views
        vanSize += (vanGoal - vanSize) * (calm.matches ? 1 : 1 - Math.exp(-dt / 190));
        if (Math.abs(vanGoal - vanSize) < .001) vanSize = vanGoal; else map.triggerRepaint();
        vanEl.style.setProperty('--van', vanSize.toFixed(4));
      }
      var b = map.getBearing(), pitch = Math.min(map.getPitch(), 64), s, heading = 300, tilt = 0, lean = 0;
      if (pose.route) {
        var r = pose.route, half = axleSpan(pose.km), t = clamp(pose.t, half, 1 - half), front = r.at(t + half), back = r.at(t - half);
        var f = map.project(front), k = map.project(back); s = { x: (f.x + k.x) / 2, y: (f.y + k.y) / 2 };
        heading = r.heading(t, half);
        var reach = half * pose.km * 1000, a = heading * Math.PI / 180, mid = r.at(t);
        var dy = reach * .6 / 110540, dx = reach * .6 / (111320 * Math.cos(mid[1] * Math.PI / 180));
        var left = [mid[0] - Math.cos(a) * dx, mid[1] + Math.sin(a) * dy], right = [mid[0] + Math.cos(a) * dx, mid[1] - Math.sin(a) * dy];
        tilt = clamp(Math.atan2(height(front) - height(back), reach * 2) * 57.3, -24, 24);
        lean = clamp(Math.atan2(height(left) - height(right), reach * 1.2) * 57.3 * .45, -9, 9);
        if (pose.parked > 0) { // pulling out of the lot and onto the road
          var lot = map.project(HQ); s = { x: mix(s.x, lot.x, pose.parked), y: mix(s.y, lot.y, pose.parked) }; heading += turn(heading, 300) * pose.parked;
        }
      } else s = map.project(HQ);
      // Terrain sharpens in steps as it loads. Take the edge off those steps only.
      var ease = 1 - Math.exp(-dt / 70);
      pose.tilt += (tilt - pose.tilt) * ease; pose.lean += (lean - pose.lean) * ease;
      if (Math.abs(tilt - pose.tilt) + Math.abs(lean - pose.lean) > .3) map.triggerRepaint();
      vanEl.style.transform = 'translate(' + s.x.toFixed(2) + 'px,' + s.y.toFixed(2) + 'px)';
      var rolled = pose.route ? pose.t * pose.km * 4 : 0, key = [heading, b, pitch, rolled, pose.tilt, pose.lean].map(function (n) { return n.toFixed(2); }).join();
      if (key !== pose.drawn) { pose.drawn = key; van.draw(heading, b, pitch, rolled, pose.tilt, pose.lean); }
    }

    /* ----- Cameras ----- */
    function overview() {
      var w = stage.clientWidth, h = stage.clientHeight, wide = w > h * .95;
      // The island runs corner to corner on a wide map, and top to bottom on a tall one
      return wide ? { center: [-125.2, 49.45], bearing: 6, pitch: 46, zoom: clamp(Math.log2(Math.min(w, h * 1.25) / 7), 5.6, 7.9) }
        : { center: [-125.1, 49.4], bearing: -32, pitch: 38, zoom: clamp(Math.log2(Math.min(h, w * 1.5) / 7.2), 5.4, 7.6) };
    }
    function setTrail(t) { map.setPaintProperty('route-line', 'line-gradient', trail(t)); }
    function setRoute(r) { map.getSource('route').setData(r ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: r.pts } } : { type: 'FeatureCollection', features: [] }); }
    function fadeRoute(on) { map.setPaintProperty('route-line', 'line-opacity', on ? 1 : 0); map.setPaintProperty('route-edge', 'line-opacity', on ? .85 : 0); }
    function camera() { var c = map.getCenter(); return { c: [c.lng, c.lat], z: map.getZoom(), b: map.getBearing(), p: map.getPitch(), d: map.getPadding().bottom }; }
    function look(v, ground) { var o = { center: v.c, zoom: v.z, bearing: v.b, pitch: v.p, padding: pad(v.d) }; if (ground !== undefined) o.elevation = ground; map.jumpTo(o); }
    function pad(bottom) { return { top: 0, right: 0, bottom: bottom || 0, left: 0 }; } // the part of the map that the details cover
    function span() { return Math.max(stage.clientWidth, stage.clientHeight); }
    function parking(p, bearing) { return { c: p.lngLat, z: small() ? 11.3 : 11.9, b: bearing, p: 60, d: lift() }; }
    // How high to fly: longer trips are watched from further up, so the road never rushes by
    function cruise(p) { return clamp(11.5 - .7 * Math.log2(p.km / 20), 8.6, 11.5) - (small() ? .4 : 0); }

    function home(focus) {
      var was = current; stop(); current = null; tell(null); leave(); mode('idle'); kmEl.classList.remove('is-shown');
      Object.keys(pins).forEach(function (k) { pins[k].classList.remove('is-on'); });
      showList();
      if (map) {
        var park = function () { setRoute(null); pose.route = null; pose.parked = 0; vanEl.classList.remove('is-out'); placeVan(); };
        map.stop(); fadeRoute(false);
        if (calm.matches) { map.jumpTo(Object.assign(overview(), { padding: pad(0) })); park(); }
        else { if (pose.route) vanEl.classList.add('is-out'); map.flyTo(Object.assign(overview(), { padding: pad(0), duration: 1700, essential: true })); later(320, park); }
      }
      if (focus) { // back to the place they were looking at
        var b = view.querySelector(was ? '[data-go="' + was.id + '"]' : 'button');
        if (b) { b.focus({ preventScroll: true }); if (!small()) panel.scrollTop = b.offsetTop - panel.clientHeight / 2; }
      }
    }
    function stop() { trip++; settling = false; cancelAnimationFrame(frame); if (map) map.setCenterClampedToGround(true); }

    // Put the van and its road on the map
    function seat(p, r, t, parked) { setRoute(r); setTrail(t); fadeRoute(true); pose.route = r; pose.t = t; pose.km = p.km; pose.parked = parked || 0; placeVan(); vanEl.classList.remove('is-out'); }

    // The van has pulled in: show the place
    function land(p) {
      root.style.setProperty('--lift', lift() + 'px'); mode('there'); kmEl.classList.remove('is-shown'); settling = true;
      showPlace(p); say.textContent = 'Arrived in ' + p.name + '. Photos, campsites and things to do are listed.';
      var h = view.querySelector('h3'); if (h) h.focus({ preventScroll: true });
    }

    // Straight there: with no map, with reduced motion, or after "Skip the drive"
    function arrive(p, r) {
      stop(); land(p); if (!map || !r) return;
      var from = pose.route === r ? pose.t : 1; seat(p, r, from);
      map.stop();
      if (calm.matches) { look(parking(p, r.heading(.96, .04))); pose.t = 1; setTrail(1); placeVan(); settling = false; return; }
      var a = camera(), fly = flight(a, parking(p, a.b), span()), low = height(map.getCenter()), start = performance.now(), mine = trip;
      map.setCenterClampedToGround(false);
      (function step(now) {
        if (mine !== trip) return;
        var k = clamp((now - start) / 1200, 0, 1), v = fly(glide(k));
        pose.t = mix(from, 1, smooth(k / .8)); setTrail(pose.t);
        look(v, mix(low, height(v.c), glide(k)));
        if (k < 1) frame = requestAnimationFrame(step); else { map.setCenterClampedToGround(true); settling = false; }
      })(start);
    }

    /* The whole trip is one camera move with no cuts: swoop in as the van pulls out, follow it, ease down on arrival.
     * Start to finish is 8 to 9 seconds, whatever the distance. */
    var LEAD = 700, SWOOP = 1450, SETTLE = 950;
    function go(id, quick) {
      var p = find(id); if (!p) return;
      if (!ready && !root.classList.contains('no-map')) { waiting = id; status.textContent = 'Loading the map. Your trip to ' + p.name + ' starts in a moment.'; return; }
      stop(); current = p; tell(p); address(id); closeBubbles();
      Object.keys(pins).forEach(function (k) { pins[k].classList.toggle('is-on', k === id); pins[k].classList.remove('is-hot'); });
      if (!map || !lines[id]) return arrive(p, null);
      var r = pack(id);
      if (small()) root.querySelector('.irvm-frame').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
      if (calm.matches || quick) return arrive(p, r);

      map.stop(); mode('driving'); showDrive(p); say.textContent = 'Driving from Lantzville to ' + p.name + '.';
      view.querySelector('[data-do="skip"]').focus({ preventScroll: true });
      kmEl.textContent = '0 km';
      var odo = view.querySelector('.irvm-odo b'), bar = view.querySelector('.irvm-track i');

      var time = clamp(6350 + p.km * 2.6, 6400, 7200), far = cruise(p);
      var perPx = 40075016.7 * .65 / (512 * Math.pow(2, far)) / (p.km * 1000), pace = r.pace(Math.min(.1, AXLE * PX_PER_M * vanGoal * perPx * 1.4));
      var pan = Math.min(.12, perPx * 130), swing = Math.min(.2, perPx * 420), bearing = r.heading(.08, .08), ahead = perPx * 14;
      var pitch = mix(58, 49, clamp((11.5 - far) / 2.9, 0, 1)); // from high up, look down a little more
      function chase(t, u, dt) { // glides along the general line of the road. The van does the turning.
        var c = [0, 0], i; for (i = -4; i <= 4; i++) { var q = r.at(t + pan * (i / 4 + .15 * smooth((1 - t) / .1))); c[0] += q[0] / 9; c[1] += q[1] / 9; }
        bearing += turn(bearing, r.heading(clamp(t + swing * .4, 0, .98), swing)) * (1 - Math.exp(-dt / (time * .3)));
        return { c: c, z: far + .5 * (1 - smooth(u / .5)), b: bearing, p: pitch };
      }
      var first = chase(0, 0, 0), a = camera(), swoop = flight(a, first, span()), lift = swoop(1).b - first.b;
      var last = performance.now(), clock = 0, tick = 0, mine = trip, seated = false, landed = false, ground = height(map.getCenter());
      var away = !!pose.route; // it has to get back to the lot first: fade out here, fade in there
      if (away) { vanEl.classList.add('is-out'); fadeRoute(false); }
      map.setCenterClampedToGround(false); // otherwise the camera bobs over every hill
      (function step(now) {
        if (mine !== trip) return;
        var dt = clamp(now - last, 0, 110); last = now; clock += dt;
        if (!seated && clock >= (away ? 280 : 0)) { seated = true; seat(p, r, 0, 1); kmEl.classList.add('is-shown'); }
        var u = clamp((clock - LEAD) / time, 0, 1), t = u ? pace(u) : 0, v = chase(t, u, dt), k = glide(clock / SWOOP), m = glide((clock - LEAD - time + 450) / (SETTLE + 450));
        if (seated) { pose.t = t; pose.parked = 1 - smooth((clock - LEAD * .5) / 1500); }
        if (k < 1) { var f = swoop(k); v = { c: [f.c[0] + v.c[0] - first.c[0], f.c[1] + v.c[1] - first.c[1]], z: f.z + v.z - first.z, b: f.b + v.b - first.b, p: f.p, d: f.d }; } else v.b += lift;
        if (m > 0) { var end = parking(p, v.b + 12 * m), z = mix(v.z, end.z, m), off = (1 - m) * Math.pow(2, v.z - z); v = { c: [mix(end.c[0], v.c[0], off), mix(end.c[1], v.c[1], off)], z: z, b: end.b, p: mix(v.p, end.p, m), d: mix(v.d || 0, end.d, m) }; }
        ground += (height(v.c) - ground) * Math.max(m * m * m, 1 - Math.exp(-dt / 420));
        look(v, ground);
        if (!landed) {
          if (seated && tick++ % 2 === 0) setTrail(Math.min(t + ahead, .999)); // redrawing the line is costly, so its end hides under the van
          var km = Math.round(t * p.km); kmEl.textContent = km + ' km'; odo.textContent = km; bar.style.transform = 'scaleX(' + t.toFixed(4) + ')';
          if (u >= 1) { landed = true; setTrail(1); land(p); }
        }
        if (m < 1) frame = requestAnimationFrame(step); else { map.setCenterClampedToGround(true); settling = false; }
      })(last);
    }

    /* ----- Clicks and keys ----- */
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-go],[data-do],[data-video]'); if (!b || !root.contains(b)) return;
      if (b.dataset.go) {
        var pin = b === pins[b.dataset.go], tapped = pin && b.irvTouch; if (pin) b.irvTouch = false;
        if (pin && current && current.id === b.dataset.go) return; // already there, or on the way
        // There is no hovering on a touch screen, so the first tap shows what the place is and the second goes there
        if (tapped && !b.classList.contains('is-hot') && !root.classList.contains('is-driving')) { closeBubbles(b.dataset.go); hot(b.dataset.go, true); say.textContent = find(b.dataset.go).name + '. Tap again to drive there.'; return; }
        return go(b.dataset.go);
      }
      if (b.dataset.video) {
        if (location.protocol === 'file:') return void window.open('https://www.youtube.com/watch?v=' + b.dataset.video, '_blank', 'noopener');
        var f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.dataset.video) + '?autoplay=1&rel=0';
        f.title = b.getAttribute('aria-label').replace('Play video: ', ''); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
        b.replaceWith(f); return f.focus();
      }
      switch (b.dataset.do) {
        case 'home': return home(true);
        case 'again': return go(current.id);
        case 'skip': return arrive(current, routes[current.id]);
      }
    });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('is-driving')) arrive(current, routes[current.id]); });
    // Photos fade in as they arrive
    ['load', 'error'].forEach(function (n) { panel.addEventListener(n, function (e) { if (e.target.tagName === 'IMG') e.target.classList.add('is-in'); }, true); });
    // Grabbing the map takes over from a camera that is still settling
    ['pointerdown', 'wheel'].forEach(function (n) { stage.addEventListener(n, function () { if (settling) stop(); }, { capture: true, passive: true }); });
    stage.addEventListener('pointerdown', function (e) { var pin = e.target.closest('.irvm-pin'); if (e.pointerType !== 'mouse') closeBubbles(pin && pin.dataset.go); });
    ['mouseover', 'mouseout'].forEach(function (n) { panel.addEventListener(n, function (e) { var b = e.target.closest('[data-go]'); if (b) hot(b.dataset.go, n === 'mouseover'); }); });

    /* ----- Start ----- */
    function addPins(maplibregl) {
      var hq = hqEl = document.createElement('div'); hq.className = 'irvm-hq'; hq.textContent = 'Island RV';
      new maplibregl.Marker({ element: hq, anchor: 'left', offset: [30, 6], opacityWhenCovered: '1' }).setLngLat(HQ).addTo(map);
      ['role', 'aria-label', 'tabindex'].forEach(function (n) { hq.removeAttribute(n); }); // it is a label, not a button
      places.forEach(function (p, i) {
        var el = document.createElement('button'); el.type = 'button'; el.className = 'irvm-pin'; el.dataset.go = p.id; el.style.setProperty('--n', i);
        el.innerHTML = '<span class="irvm-tail"></span><span class="irvm-bub"><img alt="" src="' + esc(src(p.bubble)) + '"><span class="irvm-cap"><b>' + esc(p.name) + '</b>' + p.km + ' km, about ' + driveTime(p.min) + '<span class="irvm-go">Drive here</span></span><span class="irvm-dot"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 6.500 6 20h16zM14 12.500l4 7.500h-8z" fill="#fff" fill-rule="evenodd"/></svg></span></span><span class="irvm-tag is-' + (p.side || 'r') + '">' + esc(p.name) + '</span>';
        el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hot(p.id, true); }); el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hot(p.id, false); });
        el.addEventListener('pointerdown', function (e) { el.irvTouch = e.pointerType !== 'mouse'; el.classList.toggle('is-tap', el.irvTouch); });
        el.addEventListener('keydown', function () { el.irvTouch = false; el.classList.remove('is-tap'); });
        el.addEventListener('focus', function () { if (el.matches(':focus-visible')) hot(p.id, true); }); el.addEventListener('blur', function () { hot(p.id, false); });
        new maplibregl.Marker({ element: el, anchor: 'bottom', opacityWhenCovered: '1' }).setLngLat(p.lngLat).addTo(map);
        el.setAttribute('aria-label', 'Drive to ' + p.name); // after addTo, which sets its own label
        pins[p.id] = el;
      });
    }
    function noMap(err) {
      if (window.console) console.warn('Island RV map:', err);
      if (map) { try { map.remove(); } catch (e) { /* already gone */ } map = null; }
      stop(); van = null; pins = {}; ready = false; root.classList.add('no-map');
      var id = waiting || (current && current.id); waiting = null; if (id) go(id);
    }
    function start() {
      var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = MAPLIBRE + '.css'; document.head.appendChild(css);
      var libs = Promise.all([window.maplibregl ? 0 : loadScript(MAPLIBRE + '.js'), import(THREE_URL)]);
      libs.then(function (got) {
        var maplibregl = window.maplibregl, THREE = got[1];
        elevationProtocol(maplibregl);
        map = new maplibregl.Map(Object.assign({
          container: $('.irvm-map'), style: mapStyle(), maxPitch: 70, minZoom: 5, maxZoom: 14.5, maxBounds: [[-133, 46], [-118, 53]],
          cooperativeGestures: true, attributionControl: { compact: true }, pixelRatio: Math.min(window.devicePixelRatio || 1, 2), fadeDuration: 150
        }, overview()));
        root.irvMap = map;
        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
        map.getCanvas().setAttribute('aria-label', '3D map of Vancouver Island');
        map.on('moveend', tidySoon);
        map.once('idle', function () { // on phones, fold the map credits behind their "i" button
          var c = root.querySelector('.maplibregl-ctrl-attrib');
          if (small() && c) { c.classList.remove('maplibregl-compact-show'); c.removeAttribute('open'); }
        });
        map.on('render', function () {
          // MapLibre asks the graphics card many times a frame whether a hill hides each marker. Ours always
          // show (opacityWhenCovered: 1), so answer "no" at once. This more than doubles the frame rate.
          var land = map.terrain; if (land && land.depthAtPoint && !land.irvOpen) { land.irvOpen = true; land.depthAtPoint = function () { return 1; }; }
          placeVan();
        });
        map.on('resize', function () {
          if (!current && !map.isMoving()) map.jumpTo(overview());
          else if (root.classList.contains('is-there') && !settling) { root.style.setProperty('--lift', lift() + 'px'); map.jumpTo({ padding: pad(lift()) }); }
          tidySoon();
        });
        map.once('style.load', function () {
          try { van = window.IslandRvVan(THREE, vanEl.querySelector('canvas'), 200); } catch (e) { console.warn('Island RV van:', e); }
          root.classList.add('is-ready'); vanEl.classList.remove('is-out'); addPins(maplibregl); placeVan(); tidy();
          ready = true; if (waiting) { var id = waiting; waiting = null; go(id); }
        });
      }).catch(noMap);
    }
    showList();
    if (linked()) { // opened from a shared link
      requestAnimationFrame(function () { root.scrollIntoView({ block: 'start' }); go(linked()); });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: '600px' });
      io.observe(root);
    } else start();
  }

  function init() { document.querySelectorAll('[data-island-rv-map]').forEach(function (el) { if (!el.irvReady) { el.irvReady = true; TripMap(el); } }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
