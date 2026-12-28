/* Things that make a trip worth coming back to: the trip builder, the to-do list with a countdown,
 * calendar export, sharing, and working without a signal. Everything is kept in this browser only. */
(function () {
  'use strict';
  var T = window.TRIP, PLACES = window.PLACES, LEGS = window.LEGS, $ = function (id) { return document.getElementById(id); }, KEY = 'island-bound-done';
  var top = window.top === window.self;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function find(id) { return PLACES.filter(function (p) { return p.id === id; })[0]; }

  /* ----- Build me a trip ----- */
  var TASTES = {
    surf: ['Ocean beaches and surf', ['tofino', 'ucluelet', 'parksville', 'sooke', 'port-renfrew', 'bamfield', 'port-hardy']],
    lakes: ['Warm lakes and swimming', ['lake-cowichan', 'sproat-lake', 'strathcona', 'nanaimo', 'parksville', 'comox-valley']],
    wild: ['Whales, bears and salmon', ['telegraph-cove', 'campbell-river', 'tofino', 'bamfield', 'port-hardy', 'gold-river', 'sproat-lake']],
    kids: ['Easy days with kids', ['parksville', 'comox-valley', 'lake-cowichan', 'nanaimo', 'victoria', 'campbell-river']],
    trees: ['Big trees and hiking', ['port-renfrew', 'sproat-lake', 'tofino', 'strathcona', 'sooke', 'gold-river', 'campbell-river']],
    towns: ['Towns, food and gardens', ['victoria', 'gulf-islands', 'lake-cowichan', 'comox-valley', 'tofino', 'nanaimo']]
  };
  function order(start, ids) { // the shortest loop, trying every order (5 stops at most)
    var best = null;
    (function go(at, left, path, km) {
      if (best && km >= best.km) return;
      if (!left.length) { km += LEGS.get(at, start).km; if (!best || km < best.km) best = { km: km, path: path }; return; }
      left.forEach(function (id) { go(id, left.filter(function (x) { return x !== id; }), path.concat(id), km + LEGS.get(at, id).km); });
    })(start, ids, [], 0);
    return best.path;
  }
  function build(start, taste, nights) {
    var want = nights < 3 ? 1 : nights < 5 ? 2 : nights < 8 ? 3 : nights < 12 ? 4 : 5, list = TASTES[taste][1], reach = nights < 3 ? 170 : nights < 5 ? 260 : 999;
    list = list.filter(function (id) { return id !== start || nights < 3; }); // see somewhere new
    var ids = list.filter(function (id) { return LEGS.get(start, id).km <= reach; }); if (!ids.length) ids = list.slice().sort(function (a, b) { return LEGS.get(start, a).km - LEGS.get(start, b).km; });
    ids = ids.slice(0, want); var fav = ids.slice(), each = ids.map(function () { return Math.floor(nights / ids.length); });
    for (var i = 0, extra = nights - each[0] * ids.length; i < extra; i++) each[i]++; // spare nights go to the best match
    return { start: start, stops: order(start, ids).map(function (id) { return { id: id, nights: each[fav.indexOf(id)] }; }) };
  }
  $('buildStart').innerHTML = window.areaOptions('nanaimo');
  $('buildTaste').innerHTML = Object.keys(TASTES).map(function (k) { return '<option value="' + k + '">' + TASTES[k][0] + '</option>'; }).join('');
  $('builder').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = Math.max(1, Math.min(30, Math.round(+$('buildNights').value) || 7)); $('buildNights').value = n;
    T.load(build($('buildStart').value, $('buildTaste').value, n)); $('plan').scrollIntoView();
  });

  /* ----- Get ready: what's left to do before the trip ----- */
  var done = {}; try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* nothing saved */ }
  function list(t) {
    var out = [], tent = window.MY_RV.get().type === 'tent';
    t.stops.forEach(function (s) {
      var p = find(s.id), c = p.camps.filter(function (x) { return x.name === s.camp; })[0];
      out.push(c ? { k: 'book:' + s.id + ':' + c.name, t: 'Book ' + c.name, a: c.url, l: 'Their site' } : { k: 'pick:' + s.id, t: 'Choose a campground in ' + p.name, a: '#camp' + t.stops.indexOf(s), l: 'Choose' });
    });
    out.push({ k: 'ferry', t: 'Reserve the ferry, if you’re coming from the mainland', a: 'https://www.bcferries.com/', l: 'BC Ferries' });
    if (!tent) out.push({ k: 'rv', t: 'Sort out your RV, and know its full length', a: '#rent', l: 'Need an RV?' });
    out.push({ k: 'fire', t: 'Check for campfire bans', a: 'https://www2.gov.bc.ca/gov/content/safety/wildfire-status/prevention/fire-bans-and-restrictions', l: 'BC Wildfire' });
    out.push({ k: 'road', t: 'Check the roads the day before', a: 'https://www.drivebc.ca/', l: 'DriveBC' });
    return out;
  }
  function away(date) { var d = date.split('-'), n = new Date(); return Math.round((new Date(+d[0], d[1] - 1, +d[2]) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); }
  function draw() {
    var t = T.get(), box = $('ready'), keep = document.activeElement && document.activeElement.id; if (!t.stops.length) { box.innerHTML = ''; return; }
    var L = list(t), n = L.filter(function (x) { return done[x.k]; }).length, d = t.date ? away(t.date) : null;
    var was = box.querySelector('details'), open = was ? was.open : false;
    box.innerHTML = '<details class="ready"' + (open ? ' open' : '') + '><summary class="ready-top"><h3>Get ready</h3><p>' + (d > 1 ? '<b>' + d + ' days to go.</b> ' : d === 1 ? '<b>You leave tomorrow.</b> ' : d === 0 ? '<b>You leave today.</b> ' : '') + n + ' of ' + L.length + ' done</p></summary>' +
      '<progress max="' + L.length + '" value="' + n + '" aria-label="Trip preparation">' + n + ' of ' + L.length + '</progress><ul>' + L.map(function (x, i) {
        return '<li><label for="rd' + i + '"><input type="checkbox" id="rd' + i + '" data-k="' + esc(x.k) + '"' + (done[x.k] ? ' checked' : '') + '><span>' + esc(x.t) + '</span></label><a href="' + esc(x.a) + '"' + (x.a[0] === '#' ? '' : ' target="_blank" rel="noopener"') + '>' + esc(x.l) + '</a></li>';
      }).join('') + '</ul>' + (top ? '<div class="ready-do"><button class="btn" type="button" id="share">Share this trip</button>' + (t.date ? '<button class="btn" type="button" id="ics">Add to my calendar</button>' : '<p>Set a first day to get a countdown and calendar dates.</p>') + '</div>' : '') + '</details>';
    if (keep && /^rd/.test(keep) && $(keep)) $(keep).focus({ preventScroll: true });
  }
  $('ready').addEventListener('change', function (e) {
    if (!e.target.dataset.k) return; if (e.target.checked) done[e.target.dataset.k] = 1; else delete done[e.target.dataset.k];
    try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (x) { /* private window */ } draw();
  });
  $('ready').addEventListener('click', function (e) {
    if (e.target.id === 'ics') calendar();
    if (e.target.id === 'share') {
      var url = T.link(), b = e.target;
      if (navigator.share) navigator.share({ title: 'My Vancouver Island trip', url: url }).catch(function () { /* closed the share sheet */ });
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { b.textContent = 'Link copied'; }, function () { b.textContent = 'Couldn’t copy'; });
    }
  });
  function calendar() {
    var t = T.get(), at = 0, d = t.date.split('-'), day = function (n) { var x = new Date(+d[0], d[1] - 1, +d[2] + n); return x.getFullYear() + ('0' + (x.getMonth() + 1)).slice(-2) + ('0' + x.getDate()).slice(-2); };
    var tidy = function (s) { return String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n'); }, stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    var ev = t.stops.map(function (s, i) {
      var p = find(s.id), c = p.camps.filter(function (x) { return x.name === s.camp; })[0], from = at; at += s.nights;
      return ['BEGIN:VEVENT', 'UID:' + stamp + '-' + i + '@island-bound', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + day(from), 'DTEND;VALUE=DATE:' + day(at), 'SUMMARY:' + tidy('Camping in ' + p.name), 'DESCRIPTION:' + tidy((c ? c.name + '\n' + (c.url || '') : 'Campground not chosen yet') + (s.todo.length ? '\n\n' + s.todo.join('\n') : '')), 'GEO:' + p.lngLat[1] + ';' + p.lngLat[0], 'END:VEVENT'].join('\r\n');
    });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Island Bound//Trip//EN'].concat(ev, 'END:VCALENDAR').join('\r\n') + '\r\n'], { type: 'text/calendar' }));
    a.download = 'vancouver-island-trip.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function keepTicks(x) { done = x; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* private window */ } }
  document.addEventListener('trip:reset', function (e) { e.detail.done = done; keepTicks({}); });
  document.addEventListener('trip:undo', function (e) { if (e.detail.done) keepTicks(e.detail.done); });
  document.addEventListener('trip:change', draw); draw();

  /* ----- "Add Tofino to my trip" links from the guides ----- */
  function add() { var m = /^#add-([a-z-]+)$/.exec(location.hash); if (!m || !find(m[1])) return; T.add(m[1]); history.replaceState(null, '', location.pathname + location.search + '#plan'); requestAnimationFrame(function () { $('plan').scrollIntoView(); }); }
  window.addEventListener('hashchange', add); add();

  /* ----- Folded sections open when a link leads to them ----- */
  function unfold(hash) { var el = /^#[a-z-]+$/.test(hash) && document.querySelector('.band' + hash + ' > details'); if (el) el.open = true; }
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a) unfold(a.getAttribute('href')); }, true);
  window.addEventListener('hashchange', function () { unfold(location.hash); });
  if (/^#(dumps|guides|know)$/.test(location.hash)) { unfold(location.hash); requestAnimationFrame(function () { document.querySelector(location.hash).scrollIntoView(); }); }

  /* ----- Phone menu: close it after a choice or a tap elsewhere ----- */
  document.addEventListener('click', function (e) { var m = document.querySelector('.menu[open]'); if (m && (!m.contains(e.target) || e.target.closest('a'))) m.open = false; });

  /* ----- Keep working with no signal. The live map still needs one. ----- */
  if (top && 'serviceWorker' in navigator && location.protocol === 'https:' && !/claude/.test(location.hostname)) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* the site works without it */ }); });
})();
