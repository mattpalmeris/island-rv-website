/* The map with the van.
 * Fills <section data-trip-map>. Needs, loaded before it: places.js, routes.js, legs.js, strait.js, van.js
 * trip.js talks to it through root.vanMap and the events map:place, map:view and map:start.
 * MapLibre and three.js are fetched from a CDN only when the section is near the screen.
 */
(function () {
  'use strict';

  var MAPLIBRE = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl';
  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
  var TILES = 'https://tiles.openfreemap.org/planet';
  var GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
  var ELEVATION = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
  var OFFLINE = null; // { land, lakes } when the live map tiles can't be reached: a simpler map is drawn instead
  var SEA = '#b8cdc4', LAND = '#93a97f', ROUTE = '#cf6a32'; // SEA is the same as --sea in site.css
  // From strait.js. The line runs down the straits, then the shape closes far out over the Pacific.
  var ACROSS = window.STRAIT ? [STRAIT.concat([[-140, 47], [-140, 40], [-100, 40], [-100, 60], [-140, 60], [-140, 51.6], STRAIT[0]])] : null;
  ACROSS = ACROSS ? { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: ACROSS } } : { type: 'FeatureCollection', features: [] };
  var HQ = [0, 0]; // where the van sets off from
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/js\/[^/]*$/, '');

  var places = window.PLACES, LEGS = window.LEGS, STARTS = places.map(function (p) { return p.id; });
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
        { id: 'ground', type: 'background', paint: { 'background-color': '#dfdfc6' } },
        { id: 'woods', type: 'fill', source: 'osm', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': '#9db584', 'fill-opacity': .8 } },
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
  // Without the live tiles: coastline, lakes and the main roads, from files that ship with the site
  function plainStyle() {
    var full = mapStyle(), keep = { ground: 1, across: 1, 'route-edge': 1, 'route-line': 1 };
    var line = function (id, color, w) { return { id: id, type: 'line', source: 'mainroads', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, w * .5, 11, w * 2] } }; };
    var layers = full.layers.filter(function (l) { return keep[l.id]; });
    layers[0].paint['background-color'] = SEA;
    layers.splice(1, 0,
      { id: 'shore', type: 'line', source: 'island', paint: { 'line-color': '#e9f6f9', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 4, 11, 14] } },
      { id: 'island', type: 'fill', source: 'island', paint: { 'fill-color': LAND } },
      { id: 'lakes', type: 'fill', source: 'lakes', paint: { 'fill-color': SEA } },
      line('mainroads-edge', '#b98b35', 3.2), line('mainroads', '#f8d27c', 1.9));
    return { version: 8, sky: full.sky, layers: layers, sources: {
      island: { type: 'geojson', data: OFFLINE.land, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }, lakes: { type: 'geojson', data: OFFLINE.lakes },
      mainroads: { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: LEGS.network() } } },
      across: full.sources.across, route: full.sources.route } };
  }
  // The colour of the road behind the van, and pale ahead of it
  function trail(t) {
    t = clamp(t, 0, 1);
    if (t <= 0) return ['step', ['line-progress'], '#a9b3b1', 1, '#a9b3b1'];
    if (t >= 1) return ['step', ['line-progress'], ROUTE, 1, ROUTE];
    return ['step', ['line-progress'], ROUTE, t, '#a9b3b1'];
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
    if (OFFLINE) return;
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
    var pins = {}, routes = {}, packed = {}, start = 'nanaimo', from = start, view = null, settling = false, tidyTimer = 0, hqEl = null, hqMark = null, HOME = location.href.split('#')[0];

    root.classList.add('irvm');
    root.innerHTML =
      '<div class="irvm-head"><h1 class="irvm-title">Vancouver Island, one stop at a time</h1>' +
      '<p class="irvm-lede">Plan your Vancouver Island RV trip. Pick a place, ride along, then choose a campground and add it.</p></div>' +
      '<div class="irvm-frame"><div class="irvm-panel"></div><div class="irvm-stage"><div class="irvm-map"></div><div class="irvm-van is-out"><canvas aria-hidden="true"></canvas><span class="irvm-km"></span></div><details class="irvm-filter" id="mapFilter"><summary>Filter sites</summary><div></div></details><p class="irvm-status">Loading the map…</p><p class="irvm-plain" hidden>Simplified map: live terrain and roads can’t load on this page</p></div></div>' +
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
      var pic = on && el.querySelector('img:not([src])'); if (pic) pic.src = src(find(id).bubble); // only fetched when someone looks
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
      var box = $('.irvm-filter'); if (box.offsetWidth) add(box, 4, 4, 4, 4);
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
    // Lets the rest of the page react to the place that was picked
    function tell(p) { root.dispatchEvent(new CustomEvent('map:place', { bubbles: true, detail: p })); }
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

    /* Every place's km and min are measured from wherever the van is: the start, or the last stop */
    function aim(p, a) { var l = LEGS.get(a, p.id); p.km = l.km; p.min = l.min; p.from = a; routes[p.id] = l.pts ? new Route(l.pts) : null; }
    function reach(p) { return p.km ? p.km + ' km, about ' + driveTime(p.min) : 'You’re here'; }
    function aimAll(a, but) {
      from = a; places.forEach(function (p) {
        if (p !== but) { aim(p, a); packed[p.id] = false; }
        var el = pins[p.id]; if (el && p !== but) el.querySelector('.irvm-cap span').textContent = reach(p);
      });
    }

    /* Get a trip ready: route, scenery along it and the first photos. Runs on hover, so a click starts smoothly. */
    function pack(id) {
      var p = find(id), r = routes[id];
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
      var rows = function (r) { return places.filter(function (p) { return r.areas.indexOf(p.id) >= 0; }).sort(function (a, b) { return a.min - b.min; }); };
      var regions = window.REGIONS.map(function (r) { return { id: r.id, name: r.name, list: rows(r) }; }).sort(function (a, b) { return a.list[0].min - b.list[0].min; });
      swap('<div class="irvm-listhead"><h2>Camping areas</h2><p><label for="trip-start">Nearest first, starting from</label> <select id="trip-start">' + window.areaOptions(start) + '</select></p></div>' + regions.map(function (r) { var many = r.list.length > 1; return (many ? '<details class="irvm-fold" data-region="' + r.id + '"' + (r.id === pinned ? ' open' : '') + '><summary><h3 class="irvm-region">' + esc(r.name) + '</h3><span>' + r.list.length + ' areas</span></summary>' : '') + '<ul class="irvm-list' + (many ? '' : ' irvm-lone') + '">' + r.list.map(function (p) {
        return '<li><button type="button" class="irvm-item" data-go="' + esc(p.id) + '"><span><b>' + esc(p.name) + '</b><span>' + esc(p.tagline) + '</span></span><span class="irvm-dist">' + (p.km ? '<b>' + p.km + ' km</b>' + driveTime(p.min) : 'You’re here') + '</span></button></li>';
      }).join('') + '</ul>' + (many ? '</details>' : ''); }).join('') + credits(places.map(function (p) { return [p.name, p.photos[0]]; }), 'Map photo credits'));
    }
    /* The list shows only the regions. A mouse over one opens it, and leaving the panel closes it again.
     * A click, tap or key keeps one open. Nothing above the pointer ever closes while the mouse is here, so the list never slides out from under it. */
    var pinned = null, wait = 0;
    function folds() { return [].slice.call(view.querySelectorAll('.irvm-fold')); }
    function peek(d) {
      var all = folds(), at = all.indexOf(d);
      all.forEach(function (x, i) { if (i === at) x.open = true; else if (i > at && x.dataset.region !== pinned) x.open = false; });
    }
    panel.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') return; clearTimeout(wait);
      var d = e.target.closest('.irvm-fold'); if (d && !d.open) wait = setTimeout(function () { peek(d); }, 130);
    });
    panel.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return; clearTimeout(wait);
      wait = setTimeout(function () { folds().forEach(function (x) { if (x.dataset.region !== pinned && !x.contains(document.activeElement)) x.open = false; }); }, 450);
    });
    panel.addEventListener('click', function (e) {
      var s = e.target.closest('.irvm-fold > summary'); if (!s) return; e.preventDefault(); clearTimeout(wait);
      var d = s.parentNode, top = s.getBoundingClientRect().top; pinned = d.open && d.dataset.region === pinned ? null : d.dataset.region;
      folds().forEach(function (x) { x.open = x.dataset.region === pinned; });
      var by = s.getBoundingClientRect().top - top; if (by) { panel.scrollTop += by; by = s.getBoundingClientRect().top - top; if (by) window.scrollBy({ top: by, behavior: 'instant' }); } // keep what was tapped in place
    });
    function showDrive(p) {
      swap('<div class="irvm-drivebody"><p>' + esc(LEGS.name(p.from)) + ' to</p><h3>' + esc(p.name) + '</h3><p class="irvm-odo"><b>0</b> of ' + p.km + ' km</p><div class="irvm-track"><i></i></div><button type="button" class="irvm-btn irvm-btn-line" data-do="skip">Skip the drive</button><p class="irvm-blurb">' + esc(p.blurb) + '</p></div>');
    }
    function campList(list) { return '<ul class="irvm-camps">' + list.map(function (c) { return '<li data-kind="' + c.kind + '">' + (c.url ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.name) + '</a>' : '<b>' + esc(c.name) + '</b>') + (c.hookups ? '<p class="irvm-camp-at"><span>' + esc(c.hookups) + '</span>' + (c.at ? '<span>' + esc(c.at) + '</span>' : '') + '</p>' : '') + '<p class="fit" data-fit="' + esc(c.name) + '"></p><p>' + esc(c.note) + '</p>' + (c.delivers ? '<p class="bring"><a data-deliver target="_blank" rel="noopener">Island RV can deliver a trailer here</a></p>' : '') + '<button type="button" class="pick" data-camp="' + esc(c.name) + '" aria-pressed="false">Stay here</button></li>'; }).join('') + '</ul>'; }
    function more(p) {
      var list = p.camps.filter(function (c) { return c.more; }); if (!list.length) return '';
      return '<details class="irvm-more"><summary>' + list.length + ' more nearby: parks and forest sites</summary>' + campList(list) + '</details>';
    }
    function showPlace(p) {
      swap(
        '<div class="irvm-bar"><button type="button" class="irvm-link" data-do="home">All destinations</button>' + (map && p.km ? '<button type="button" class="irvm-link" data-do="again">Watch the drive again</button>' : '') + '</div>' +
        '<div class="irvm-body"><h3 tabindex="-1">' + esc(p.name) + '</h3><p class="irvm-meta">' + (p.km ? p.km + ' km from ' + esc(LEGS.name(p.from)) + ', about ' + driveTime(p.min) : 'Your trip starts here') + '</p>' + carousel(p) +
        '<div class="irvm-cta"><button type="button" class="irvm-btn irvm-btn-main" data-trip="add">Add to my trip</button></div><p class="irvm-blurb">' + esc(p.blurb) + '</p>' +
        (p.note ? '<p class="irvm-note">' + esc(p.note) + '</p>' : '') +
        '<h4>Where to camp</h4><p class="irvm-hid" hidden></p>' + campList(p.camps.filter(function (c) { return !c.more; })) + more(p) +
        '<h4>Things to do</h4><ul class="irvm-todo">' + p.todo.map(function (t) { return '<li><button type="button" data-todo="' + esc(t) + '" aria-pressed="false">' + esc(t) + '</button></li>'; }).join('') + '</ul>' +
        credits(p.photos.map(function (f) { return [f.caption || f.alt, f]; }), 'Photo credits') + '</div>');
      startCarousel(view.querySelector('.irvm-car'));
      root.dispatchEvent(new CustomEvent('map:view', { detail: p }));
    }

    /* ----- Photo carousel ----- */
    function carousel(p) {
      var n = p.photos.length; if (!n) return '';
      var arrow = function (dir, label, d) { return '<button type="button" class="irvm-arrow" data-slide="' + dir + '" aria-label="' + label + '"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg></button>'; };
      return '<div class="irvm-car" role="group" aria-roledescription="carousel" aria-label="Photos of ' + esc(p.name) + '"><ul class="irvm-slides" tabindex="0" aria-label="Photos">' + p.photos.map(function (f, i) {
        return '<li class="irvm-slide' + (i ? '' : ' is-now') + '"><figure><img src="' + esc(src(f.src)) + '" srcset="' + esc(src(f.src.replace('photos/', 'photos/mid/'))) + ' 640w, ' + esc(src(f.src)) + ' 1000w" sizes="(max-width: 860px) 88vw, 380px" alt="' + esc(f.alt) + '" width="1000" height="667" decoding="async" draggable="false"' + (i > 2 ? ' loading="lazy"' : '') + '>' + (f.caption ? '<figcaption>' + esc(f.caption) + '</figcaption>' : '') + '</figure></li>';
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
          var lot = map.project(HQ); s = { x: mix(s.x, lot.x, pose.parked), y: mix(s.y, lot.y, pose.parked) }; 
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
    function fadeRoute(on) { map.setPaintProperty('route-line', 'line-opacity', on ? 1 : 0); map.setPaintProperty('route-edge', 'line-opacity', on ? .9 : 0); }
    function camera() { var c = map.getCenter(); return { c: [c.lng, c.lat], z: map.getZoom(), b: map.getBearing(), p: map.getPitch(), d: map.getPadding().bottom }; }
    function look(v, ground) { var o = { center: v.c, zoom: v.z, bearing: v.b, pitch: v.p, padding: pad(v.d) }; if (ground !== undefined) o.elevation = ground; map.jumpTo(o); }
    function pad(bottom) { return { top: 0, right: 0, bottom: bottom || 0, left: 0 }; } // the part of the map that the details cover
    function span() { return Math.max(stage.clientWidth, stage.clientHeight); }
    function parking(p, bearing) { return { c: p.lngLat, z: OFFLINE ? 9.9 : small() ? 11.3 : 11.9, b: bearing, p: 60, d: lift() }; }
    // How high to fly: longer trips are watched from further up, so the road never rushes by
    function cruise(p) { return (OFFLINE ? -.9 : 0) + clamp(11.5 - .7 * Math.log2(p.km / 20), 8.6, 11.5) - (small() ? .4 : 0); }

    function home(focus) {
      var was = current; if (popup) { popup.remove(); popup = null; } stop(); current = null; HQ = LEGS.point(start); aimAll(start); tell(null); leave(); mode('idle'); kmEl.classList.remove('is-shown');
      Object.keys(pins).forEach(function (k) { pins[k].classList.remove('is-on'); });
      if (was) pinned = (window.REGIONS.filter(function (r) { return r.areas.length > 1 && r.areas.indexOf(was.id) >= 0; })[0] || {}).id || null;
      showList();
      if (map) {
        var park = function () { setRoute(null); pose.route = null; pose.parked = 0; pose.at = null; vanEl.classList.remove('is-out'); placeVan(); };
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
      pose.at = p.id;
      root.style.setProperty('--lift', lift() + 'px'); mode('there'); aimAll(p.id, p); kmEl.classList.remove('is-shown'); settling = true;
      showPlace(p); say.textContent = 'Arrived in ' + p.name + '. Photos, campsites and things to do are listed.';
      var h = view.querySelector('h3'); if (h) h.focus({ preventScroll: true });
    }

    // Straight there: with no map, with reduced motion, or after "Skip the drive"
    function arrive(p, r) {
      stop(); land(p); if (!map) return;
      if (!r) { // already there: just look closer
        map.stop(); fadeRoute(false); setRoute(null); pose.route = null; HQ = p.lngLat; placeVan(); vanEl.classList.remove('is-out'); settling = false;
        var v = parking(p, 0); if (calm.matches) look(v); else map.flyTo({ center: v.c, zoom: v.z, bearing: v.b, pitch: v.p, padding: pad(v.d), duration: 1600, essential: true });
        return;
      }
      var at = pose.route === r ? pose.t : 1; seat(p, r, at);
      map.stop();
      if (calm.matches) { look(parking(p, r.heading(.96, .04))); pose.t = 1; setTrail(1); placeVan(); settling = false; return; }
      var a = camera(), fly = flight(a, parking(p, a.b), span()), low = height(map.getCenter()), start = performance.now(), mine = trip;
      map.setCenterClampedToGround(false);
      (function step(now) {
        if (mine !== trip) return;
        var k = clamp((now - start) / 1200, 0, 1), v = fly(glide(k));
        pose.t = mix(at, 1, smooth(k / .8)); setTrail(pose.t);
        look(v, mix(low, height(v.c), glide(k)));
        if (k < 1) frame = requestAnimationFrame(step); else { map.setCenterClampedToGround(true); settling = false; }
      })(start);
    }

    /* The whole trip is one camera move with no cuts: swoop in as the van pulls out, follow it, ease down on arrival.
     * Start to finish is 8 to 9 seconds, whatever the distance. */
    var LEAD = 700, SWOOP = 1450, SETTLE = 950;
    function go(id, quick, a) { // a: where to drive from, if not from where the van is
      var p = find(id); if (!p) return;
      if (!ready && !root.classList.contains('no-map')) { waiting = [id, quick, a]; status.textContent = 'Loading the map. Your trip to ' + p.name + ' starts in a moment.'; return; }
      var here = current && !root.classList.contains('is-driving') ? current.id : null; a = a || (here && here !== id ? here : here ? p.from : from);
      if (popup) { popup.remove(); popup = null; }
      stop(); aim(p, a); current = p; tell(p); address(id); closeBubbles();
      Object.keys(pins).forEach(function (k) { pins[k].classList.toggle('is-on', k === id); pins[k].classList.remove('is-hot'); });
      if (!map || !routes[id]) return arrive(p, null);
      packed[id] = false; var r = pack(id); HQ = r.at(0);
      if (small()) root.querySelector('.irvm-frame').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
      if (calm.matches || quick) return arrive(p, r);

      map.stop(); mode('driving'); showDrive(p); say.textContent = 'Driving from ' + LEGS.name(p.from) + ' to ' + p.name + '.';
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
      var away = !!pose.route && pose.at !== p.from; // it has to get back to the lot first: fade out here, fade in there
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
          if (u >= 1) { landed = true;  setTrail(1); land(p); }
        }
        if (m < 1) frame = requestAnimationFrame(step); else { map.setCenterClampedToGround(true); settling = false; }
      })(last);
    }

    /* ----- Clicks and keys ----- */
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-go],[data-do]'); if (!b || !root.contains(b)) return;
      if (b.dataset.go) {
        var pin = b === pins[b.dataset.go], tapped = pin && b.irvTouch; if (pin) b.irvTouch = false;
        if (pin && current && current.id === b.dataset.go) return; // already there, or on the way
        // There is no hovering on a touch screen, so the first tap shows what the place is and the second goes there
        if (tapped && !b.classList.contains('is-hot') && !root.classList.contains('is-driving')) { closeBubbles(b.dataset.go); hot(b.dataset.go, true); say.textContent = find(b.dataset.go).name + '. Tap again to drive there.'; return; }
        return go(b.dataset.go);
      }
      switch (b.dataset.do) {
        case 'home': return home(true);
        case 'again': return go(current.id, false, current.from);
        case 'skip': return arrive(current, routes[current.id]);
      }
    });
    panel.addEventListener('change', function (e) { if (e.target.id === 'trip-start') { setStart(e.target.value); root.dispatchEvent(new CustomEvent('map:start', { detail: start })); var s = $('#trip-start'); if (s) s.focus({ preventScroll: true }); } });
    function setStart(id) { if (STARTS.indexOf(id) < 0) return; start = id; if (hqEl) hqEl.textContent = 'Start'; if (current) return; home(false); if (hqMark) hqMark.setLngLat(HQ); }
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('is-driving')) arrive(current, routes[current.id]); });
    // Photos fade in as they arrive
    ['load', 'error'].forEach(function (n) { panel.addEventListener(n, function (e) { if (e.target.tagName === 'IMG') e.target.classList.add('is-in'); }, true); });
    // Grabbing the map takes over from a camera that is still settling
    ['pointerdown', 'wheel'].forEach(function (n) { stage.addEventListener(n, function () { if (settling) stop(); }, { capture: true, passive: true }); });
    stage.addEventListener('pointerdown', function (e) { var pin = e.target.closest('.irvm-pin'); if (e.pointerType !== 'mouse') closeBubbles(pin && pin.dataset.go); });
    ['mouseover', 'mouseout'].forEach(function (n) { panel.addEventListener(n, function (e) { var b = e.target.closest('[data-go]'); if (b) hot(b.dataset.go, n === 'mouseover'); }); });

    /* ----- Start ----- */
    function addPins(maplibregl) {
      var hq = hqEl = document.createElement('div'); hq.className = 'irvm-hq'; hq.textContent = 'Start';
      hqMark = new maplibregl.Marker({ element: hq, anchor: 'left', offset: [30, 6], opacityWhenCovered: '1' }).setLngLat(HQ).addTo(map);
      ['role', 'aria-label', 'tabindex'].forEach(function (n) { hq.removeAttribute(n); }); // it is a label, not a button
      places.forEach(function (p, i) {
        var el = document.createElement('button'); el.type = 'button'; el.className = 'irvm-pin'; el.dataset.go = p.id; el.style.setProperty('--n', i);
        el.innerHTML = '<span class="irvm-tail"></span><span class="irvm-bub"><img alt="" width="400" height="267"><span class="irvm-cap"><b>' + esc(p.name) + '</b><span>' + reach(p) + '</span><span class="irvm-go">Drive here</span></span><span class="irvm-dot"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 6.500 6 20h16zM14 12.500l4 7.500h-8z" fill="#fff" fill-rule="evenodd"/></svg></span></span><span class="irvm-tag is-' + (p.side || 'r') + '">' + esc(p.name) + '</span>';
        el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hot(p.id, true); }); el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hot(p.id, false); });
        el.addEventListener('pointerdown', function (e) { el.irvTouch = e.pointerType !== 'mouse'; el.classList.toggle('is-tap', el.irvTouch); });
        el.addEventListener('keydown', function () { el.irvTouch = false; el.classList.remove('is-tap'); });
        el.addEventListener('focus', function () { if (el.matches(':focus-visible')) hot(p.id, true); }); el.addEventListener('blur', function () { hot(p.id, false); });
        new maplibregl.Marker({ element: el, anchor: 'bottom', opacityWhenCovered: '1' }).setLngLat(p.lngLat).addTo(map);
        el.setAttribute('aria-label', 'Drive to ' + p.name); // after addTo, which sets its own label
        pins[p.id] = el;
      });
    }
    /* A dot for every campground with a known position. Tap one for its details. */
    var popup = null;
    function dots(show) {
      return { type: 'FeatureCollection', features: [].concat.apply([], places.map(function (p) { return p.camps.map(function (c, i) {
        return c.lngLat && show(c, p) && { type: 'Feature', properties: { place: p.id, i: i, color: window.CAMP_KINDS[c.kind].color }, geometry: { type: 'Point', coordinates: c.lngLat } };
      }).filter(Boolean); })) };
    }
    function addDots(maplibregl) {
      map.addSource('camps', { type: 'geojson', data: dots(root.campFilter || function () { return true; }) });
      map.addLayer({ id: 'camps', type: 'circle', source: 'camps', paint: { 'circle-color': ['get', 'color'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 2.6, 9, 6, 12, 9], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 6, .8, 9, 1.8], 'circle-pitch-alignment': 'viewport' } });
      map.on('mousemove', 'camps', function () { map.getCanvas().style.cursor = 'pointer'; }); map.on('mouseleave', 'camps', function () { map.getCanvas().style.cursor = ''; });
      map.on('click', function (e) {
        var near = [[e.point.x - 9, e.point.y - 9], [e.point.x + 9, e.point.y + 9]], tank = map.queryRenderedFeatures([e.point.x, e.point.y], { layers: ['dumps'] })[0];
        var hit = tank || map.queryRenderedFeatures(near, { layers: ['camps'] })[0];
        if (tank) { dumpCard(okDumps[tank.properties.i]); if (!settling) map.easeTo({ center: tank.geometry.coordinates, offset: [0, -.32 * stage.clientHeight], duration: calm.matches ? 0 : 500 }); return; }
        if (!hit) return; card(hit.properties.place, +hit.properties.i);
        if (!settling) map.easeTo({ center: hit.geometry.coordinates, offset: [0, -.32 * stage.clientHeight], duration: calm.matches ? 0 : 500 }); // room for the card
      });
      function card(id, i) {
        var p = find(id), c = p.camps[i]; if (popup) popup.remove();
        popup = new maplibregl.Popup({ maxWidth: '270px', offset: 10, anchor: 'top', focusAfterOpen: false }).setLngLat(c.lngLat).setHTML('<div class="camp-pop"><b>' + esc(c.name) + '</b><p>' + esc(window.CAMP_KINDS[c.kind].name) + (c.sites ? ', ' + c.sites + (c.sites === 1 ? ' site' : ' sites') : '') + '</p><p class="fit" data-fit="' + esc(c.name) + '"></p><p>' + esc(c.note) + '</p><button type="button" data-add-camp="' + esc(c.name) + '" data-area="' + esc(id) + '">Add to my trip</button><a href="' + esc(c.url) + '" target="_blank" rel="noopener">See their page</a></div>').addTo(map);
        root.dispatchEvent(new CustomEvent('map:camp'));
      }
      function dumpCard(d) {
        if (popup) popup.remove();
        popup = new maplibregl.Popup({ maxWidth: '270px', offset: 10, anchor: 'top', focusAfterOpen: false }).setLngLat(d.lngLat).setHTML('<div class="camp-pop"><b>Dump station: ' + esc(d.name) + '</b><p>' + esc(d.cost) + '. ' + esc(d.when) + '</p><p>' + esc(d.where) + '</p><a href="' + esc(d.link) + '" target="_blank" rel="noopener">Check it’s open</a></div>').addTo(map);
      }
      var okDumps = window.DUMPS.filter(function (d) { return d.lngLat; });
      map.addSource('dumps', { type: 'geojson', data: { type: 'FeatureCollection', features: okDumps.map(function (d, i) { return { type: 'Feature', properties: { i: i }, geometry: { type: 'Point', coordinates: d.lngLat } }; }) } });
      map.addLayer({ id: 'dumps', type: 'circle', source: 'dumps', paint: { 'circle-color': '#fff', 'circle-stroke-color': '#0b6fc2', 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 2.4, 9, 5, 12, 7], 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 6, 2, 9, 4], 'circle-translate': [0, 9] } });
      root.vanMap.dumps = function (on) { map.setLayoutProperty('dumps', 'visibility', on ? 'visible' : 'none'); };
      if (root.dumpsOff) root.vanMap.dumps(false); // switched off before the map loaded
      root.vanMap.camp = function (id, i) {
        stop(); if (current) home(false); trip++;
        if (calm.matches) map.jumpTo({ center: find(id).camps[i].lngLat, zoom: 10 }); else map.flyTo({ center: find(id).camps[i].lngLat, zoom: 10, pitch: 45, offset: [0, -.32 * stage.clientHeight], duration: 1600, essential: true });
        card(id, i); setTimeout(function () { if (!current) { pose.route = null; vanEl.classList.remove('is-out'); placeVan(); } }, 330);
      };
      root.vanMap.filter = function (show) { root.campFilter = show; map.getSource('camps').setData(dots(show)); if (popup) popup.remove(); };
    }
    function noMap(err) {
      if (window.console) console.warn('Trip map:', err);
      if (map) { try { map.remove(); } catch (e) { /* already gone */ } map = null; }
      stop(); van = null; pins = {}; ready = false; root.classList.add('no-map');
      var w = waiting || (current && [current.id, true, current.from]); waiting = null; if (w) go(w[0], w[1], w[2]);
    }
    // Can this page reach the live map tiles? If not, fetch the plain coastline instead
    function scout() {
      var quit = new AbortController(), t = setTimeout(function () { quit.abort(); }, 6000), json = function (r) { if (!r.ok) throw new Error(r.status); return r.json(); };
      return fetch(TILES, { signal: quit.signal }).then(json).then(function () { clearTimeout(t); }, function () {
        return Promise.all(['land', 'lakes'].map(function (f) { return fetch(BASE + 'data/' + f + '.json').then(json); })).then(function (g) { OFFLINE = { land: g[0], lakes: g[1] }; });
      });
    }
    function begin() {
      var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = MAPLIBRE + '.css'; document.head.appendChild(css);
      var libs = Promise.all([window.maplibregl ? 0 : loadScript(MAPLIBRE + '.js'), scout()]), three = import(THREE_URL);
      libs.then(function (got) {
        var maplibregl = window.maplibregl;
        if (OFFLINE) $('.irvm-plain').hidden = false; else elevationProtocol(maplibregl);
        map = new maplibregl.Map(Object.assign({
          container: $('.irvm-map'), style: OFFLINE ? plainStyle() : mapStyle(), maxPitch: 70, minZoom: 5, maxZoom: 14.5, maxBounds: [[-133, 46], [-118, 53]],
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
          root.classList.add('is-ready'); addPins(maplibregl); addDots(maplibregl); tidy();
          // The map can be used as soon as it's drawn. The van joins when its own code arrives.
          three.then(function (THREE) { van = window.makeVan(THREE, vanEl.querySelector('canvas'), 200); }).catch(function (e) { console.warn('Van:', e); }).then(function () {
            vanEl.classList.remove('is-out'); placeVan();
            ready = true; if (waiting) { var w = waiting; waiting = null; go(w[0], w[1], w[2]); }
          });
        });
      }).catch(noMap);
    }
    HQ = LEGS.point(start); aimAll(start); showList();
    root.vanMap = { go: go, home: home, start: setStart, repaint: function () { if (current) root.dispatchEvent(new CustomEvent('map:view', { detail: current })); } };
    if (linked()) { // opened from a shared link
      requestAnimationFrame(function () { go(linked()); });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); begin(); } }, { rootMargin: '600px' });
      io.observe(root);
    } else begin();
  }

  function init() { document.querySelectorAll('[data-trip-map]').forEach(function (el) { if (!el.irvReady) { el.irvReady = true; TripMap(el); } }); }
  init(); // this script comes after the section, and trip.js needs the map to be there
})();
