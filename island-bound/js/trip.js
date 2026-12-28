/* My trip: the stops, nights, campgrounds and things to do, the ready-made ideas, and riding the whole trip on the map.
 * The trip is kept in this browser only. A copied link carries the stops and nights to someone else.
 */
(function () {
  'use strict';
  var PLACES = window.PLACES, LEGS = window.LEGS, KEY = 'island-bound-trip', OLD = 'go-up-island-trip', root = document.querySelector('[data-trip-map]'), map = root.vanMap;
  var $ = function (id) { return document.getElementById(id); }, calm = matchMedia('(prefers-reduced-motion: reduce)');
  var STARTS = PLACES.map(function (p) { return p.id; }), OLDS = { n: 'nanaimo', v: 'victoria', c: 'comox-valley' };
  var IDEAS = window.IDEAS;

  var trip = { start: 'nanaimo', date: '', back: true, stops: [] }, undo = null, ride = -1;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function find(id) { return PLACES.filter(function (p) { return p.id === id; })[0]; }
  function clean(t) { // only what we know: saved data and links can be old or edited
    t = t || {};
    return { start: STARTS.indexOf(t.start) < 0 ? 'nanaimo' : t.start, date: /^\d{4}-\d\d-\d\d$/.test(t.date) ? t.date : '', back: t.back !== false,
      stops: (Array.isArray(t.stops) ? t.stops : []).filter(function (s) { return s && find(s.id); }).slice(0, 30).map(function (s) {
        var p = find(s.id);
        return { id: s.id, nights: Math.max(1, Math.min(30, Math.round(+s.nights) || 1)), camp: p.camps.some(function (c) { return c.name === s.camp; }) ? s.camp : '', todo: (Array.isArray(s.todo) ? s.todo : []).filter(function (x) { return p.todo.indexOf(x) >= 0; }) };
      }) };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(trip)); } catch (e) { /* private window: the trip lasts until the page closes */ } }
  function copyOf() { return JSON.parse(JSON.stringify(trip)); }
  function hours(min) { var m = Math.round(min / 5) * 5, h = Math.floor(m / 60); m %= 60; return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m || !h ? m + ' min' : ''); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  /* A trip in a link: #trip-n1-d3a1 is start, back, then a letter for each place and its nights.
   * The start is n, v or c for the first three we had, or s and the place's letter for any other. */
  function letter(id) { return String.fromCharCode(97 + PLACES.indexOf(find(id))); }
  function startCode(id) { return Object.keys(OLDS).filter(function (k) { return OLDS[k] === id; })[0] || 's' + letter(id); }
  function code(t) { return 'trip-' + startCode(t.start) + (t.back ? 1 : 0) + '-' + t.stops.map(function (s) { return letter(s.id) + s.nights; }).join(''); }
  function read(hash) {
    var m = /^#?trip-([nvc]|s[a-z])([01])-((?:[a-z]\d{1,2})+)$/.exec(hash); if (!m) return null;
    return clean({ start: OLDS[m[1]] || (PLACES[m[1].charCodeAt(1) - 97] || {}).id, back: m[2] === '1', stops: m[3].match(/[a-z]\d+/g).map(function (x) { var p = PLACES[x.charCodeAt(0) - 97]; return p && { id: p.id, nights: +x.slice(1) }; }) });
  }

  function legs(t) {
    var at = t.start, out = t.stops.map(function (s) { var l = LEGS.get(at, s.id); at = s.id; return l; });
    if (t.back && t.stops.length) out.push(LEGS.get(at, t.start));
    return out;
  }
  function totals(t) {
    var l = legs(t), sum = function (k) { return l.reduce(function (a, x) { return a + x[k]; }, 0); };
    return { nights: t.stops.reduce(function (a, s) { return a + s.nights; }, 0), km: sum('km'), min: sum('min') };
  }
  function day(n) { var d = trip.date.split('-'); return new Date(+d[0], d[1] - 1, +d[2] + n).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function span(from, nights) { return trip.date ? day(from) + ' to ' + day(from + nights) : nights === 1 ? 'Night ' + (from + 1) : 'Nights ' + (from + 1) + ' to ' + (from + nights); }
  function legText(l) { return l.km ? l.km + ' km, about ' + hours(l.min) : 'No driving'; }

  function dumpLine(id) {
    var d = window.DUMPS.filter(function (x) { return x.area === id; })[0];
    return d ? '<p class="more">Dump station: <a href="' + esc(d.link) + '" target="_blank" rel="noopener">' + esc(d.name) + '</a>, ' + esc(d.cost.charAt(0).toLowerCase() + d.cost.slice(1)) + (d.ok ? '' : '. Call first') + '</p>' : '';
  }
  // The campground picker: hand-picked ones first, then everything else nearby
  function options(p, camp) {
    var one = function (x) { return '<option' + (x.name === camp ? ' selected' : '') + ' value="' + esc(x.name) + '">' + esc(x.name) + '</option>'; };
    var top = p.camps.filter(function (x) { return !x.more; }), rest = p.camps.filter(function (x) { return x.more; });
    return top.map(one).join('') + (rest.length ? '<optgroup label="More nearby">' + rest.map(one).join('') + '</optgroup>' : '');
  }

  var UP = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16V4M5 9l5-5 5 5"/></svg>', DOWN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M5 11l5 5 5-5"/></svg>', BIN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.500 5.500h13M8 5V3h4v2M5.500 5.500l.8 11.500h7.400l.8-11.500"/></svg>';
  function draw(keep) {
    var n = trip.stops.length, t = totals(trip), l = legs(trip), from = 0, focus = keep || (document.activeElement && document.activeElement.id);
    $('count').textContent = n; $('count').hidden = !n;
    $('tools').innerHTML = '<label class="field" for="start">Starting from<select id="start">' + window.areaOptions(trip.start) + '</select></label><label class="field" for="date">First day<input type="date" id="date" value="' + trip.date + '"></label>';
    $('reset').hidden = !n && !trip.date && trip.back && trip.start === 'nanaimo';
    if (!n) {
      $('stops').innerHTML = '<div class="none"><p>' + (undo && undo.wiped ? 'Your trip is cleared. Your RV details and saved places are still here.' : 'No stops yet.') + ' Pick a place on the map and choose “Add to my trip”, or start from one of the ideas below.</p><div class="none-do"><a class="btn main" href="#map">Go to the map</a>' + (undo ? '<button class="btn" id="undo" data-act="undo">Undo</button>' : '') + '</div></div>';
    } else {
      $('stops').innerHTML = '<div class="sum"><div><b>' + t.nights + '</b><span>' + (t.nights === 1 ? 'night' : 'nights') + '</span></div><div><b>' + n + '</b><span>' + (n === 1 ? 'stop' : 'stops') + '</span></div><div><b>' + t.km.toLocaleString('en-CA') + ' km</b><span>on the road</span></div><div><b>' + hours(t.min) + '</b><span>of driving</span></div></div>' +
        '<ol class="route"><li class="end">' + esc(LEGS.name(trip.start)) + '</li>' + trip.stops.map(function (s, i) {
          var p = find(s.id), c = p.camps.filter(function (x) { return x.name === s.camp; })[0], when = span(from, s.nights); from += s.nights;
          var b = function (act, label, icon, off) { return '<button class="icon" id="' + act + i + '" data-act="' + act + '" data-i="' + i + '" aria-label="' + label + ' ' + esc(p.name) + '"' + (off ? ' disabled' : '') + '>' + icon + '</button>'; };
          return '<li class="leg">' + legText(l[i]) + '</li><li class="stop"><span class="num">' + (i + 1) + '</span><article><img src="' + esc(p.photos[0].src.replace('photos/', 'photos/mid/')) + '" alt="" width="640" height="427" loading="lazy" decoding="async"><div class="what"><h3><a href="#' + p.id + '" data-act="see" data-i="' + i + '">' + esc(p.name) + '</a></h3><p class="days">' + when + '</p>' +
            '<label class="field" for="camp' + i + '">Campground<select id="camp' + i + '" data-camp-for="' + i + '"><option value="">Not chosen yet</option>' + options(p, s.camp) + '</select></label>' +
            (c ? '<p class="more">' + esc(c.hookups) + (c.url ? '. <a href="' + esc(c.url) + '" target="_blank" rel="noopener">Check dates on their site</a>' : '') + '</p>' : '') +
            (c ? fitLine(c) + window.PARK_ALERTS.html(c, true) : '') + dumpLine(s.id) +
            (s.todo.length ? '<ul class="todo">' + s.todo.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
            '</div><div class="do"><div class="nights">' + b('less', 'One night fewer in', '−', s.nights < 2) + '<output>' + plural(s.nights, 'night') + '</output>' + b('plus', 'One more night in', '+', s.nights > 29) + '</div><div class="move">' + b('up', 'Move earlier:', UP, !i) + b('down', 'Move later:', DOWN, i === n - 1) + b('drop', 'Remove', BIN) + '</div></div></article></li>';
        }).join('') + (trip.back ? '<li class="leg">' + legText(l[n]) + '</li>' : '') + '<li class="end last">' + esc(trip.back ? LEGS.name(trip.start) : 'Trip ends in ' + find(trip.stops[n - 1].id).name) + '<label for="back"><input type="checkbox" id="back"' + (trip.back ? ' checked' : '') + '>Drive back to the start</label></li></ol>' +
        '<div class="after"><button class="btn main" id="ride" data-act="ride">Ride the whole trip</button><a class="btn" href="#rent">Need an RV?</a><button class="btn" id="copy" data-act="copy">Copy itinerary</button>' + (window.top === window.self ? '<button class="btn" id="link" data-act="link">Copy link</button><button class="btn" id="print" data-act="print">Print</button>' : '') + (undo ? '<button class="btn" id="undo" data-act="undo">Undo</button>' : '') + '<button class="btn" id="clear" data-act="clear">Start over</button></div>';
    }
    var f = focus && $(focus); if (f && !f.disabled) f.focus({ preventScroll: true });
    paint(); if ($('rentBox')) rent(); document.dispatchEvent(new CustomEvent('trip:change'));
  }
  function change(fn, keep) { undo = copyOf(); fn(); save(); draw(keep); }
  // Back to a blank trip. One Undo brings it all back, ticks in the Get ready list included.
  function reset() {
    end();
    change(function () {
      undo.wiped = true; document.dispatchEvent(new CustomEvent('trip:reset', { detail: undo }));
      trip = clean({}); map.start(trip.start);
      if (/^#trip-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); // or a reload would load the shared trip again
    }, 'undo');
    $('say').textContent = 'Your trip is cleared. Choose Undo to bring it back.';
    if ($('plan').getBoundingClientRect().top < 0) $('plan').scrollIntoView();
  }
  $('reset').addEventListener('click', reset);

  /* ----- The visitor's RV ----- */
  var RV = window.MY_RV, campAt = {}; PLACES.forEach(function (p) { p.camps.forEach(function (c) { campAt[c.name] = campAt[c.name] || c; }); });
  function fitLine(c) { var f = RV.fit(c); return f ? '<p class="fit is-' + f.k + '">' + esc(f.t) + '</p>' : ''; }
  function paintFit() {
    root.querySelectorAll('[data-fit]').forEach(function (el) { var f = campAt[el.dataset.fit] && RV.fit(campAt[el.dataset.fit]); el.className = 'fit' + (f ? ' is-' + f.k : ''); el.textContent = f ? f.t : ''; });
    root.querySelectorAll('[data-deliver]').forEach(function (a) { a.href = window.partnerLink(window.PARTNERS[0].delivers, 'delivery'); });
  }
  root.addEventListener('map:camp', paintFit);

  /* ----- Buttons in the map's panel ----- */
  var seen = null;
  function stopFor(id) { return trip.stops.filter(function (s) { return s.id === id; })[0]; }
  function paint() {
    paintFit();
    if (!seen) return; var s = stopFor(seen.id), add = root.querySelector('[data-trip="add"]'); if (!add) return;
    add.textContent = s ? 'In your trip: ' + plural(s.nights, 'night') + '. See it' : 'Add to my trip'; add.classList.toggle('is-in', !!s);
    root.querySelectorAll('[data-camp]').forEach(function (b) { var on = !!s && s.camp === b.dataset.camp; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Staying here' : 'Stay here'; });
    root.querySelectorAll('[data-todo]').forEach(function (b) { b.setAttribute('aria-pressed', !!s && s.todo.indexOf(b.dataset.todo) >= 0); });
  }
  function ensure() { var s = stopFor(seen.id); if (!s) { s = { id: seen.id, nights: 2, camp: '', todo: [] }; trip.stops.push(s); } return s; }
  root.addEventListener('map:view', function (e) { seen = e.detail; paint(); bar(); });
  root.addEventListener('map:place', function (e) { if (!e.detail) { seen = null; if (ride >= 0) end(); } });
  root.addEventListener('map:start', function (e) { change(function () { trip.start = e.detail; }); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-trip],[data-camp],[data-todo],[data-ride],[data-go]'); if (!b) return;
    if (b.dataset.go) { if (ride >= 0) end(); return; }
    if (b.dataset.ride === 'stop') return end();
    if (b.dataset.ride === 'next') return next();
    if (b.dataset.trip) {
      if (stopFor(seen.id)) return $('plan').scrollIntoView();
      change(ensure); $('say').textContent = seen.name + ' added to your trip.'; return;
    }
    if (b.dataset.camp) return change(function () { var s = ensure(); s.camp = s.camp === b.dataset.camp ? '' : b.dataset.camp; });
    change(function () { var s = ensure(), i = s.todo.indexOf(b.dataset.todo); if (i < 0) s.todo.push(b.dataset.todo); else s.todo.splice(i, 1); });
  }, true);

  /* ----- Riding the whole trip, one drive at a time ----- */
  var box = document.createElement('div'); box.className = 'ride'; box.hidden = true; root.querySelector('.irvm-stage').appendChild(box);
  function bar() {
    box.hidden = ride < 0 || !root.classList.contains('is-there'); if (box.hidden) return;
    var n = trip.stops[ride + 1];
    box.innerHTML = '<span>Stop ' + (ride + 1) + ' of ' + trip.stops.length + '</span>' + (n ? '<button type="button" data-ride="next">Drive to ' + esc(find(n.id).name) + '</button>' : '') + '<button type="button" data-ride="stop">' + (n ? 'End' : 'Finish') + '</button>';
  }
  function next() {
    ride++; var s = trip.stops[ride]; if (!s) return end();
    box.hidden = true; map.go(s.id, false, ride ? trip.stops[ride - 1].id : trip.start);
  }
  function end() { ride = -1; box.hidden = true; }

  /* ----- The itinerary's controls ----- */
  function text() {
    var l = legs(trip), t = totals(trip), from = 0, n = trip.stops.length;
    return 'My Vancouver Island trip, from Vancouver Island Bound\n' + plural(t.nights, 'night') + ', ' + t.km.toLocaleString('en-CA') + ' km\n\nStart: ' + LEGS.name(trip.start) + '\n' + trip.stops.map(function (s, i) {
      var p = find(s.id), c = p.camps.filter(function (x) { return x.name === s.camp; })[0], when = span(from, s.nights); from += s.nights;
      return '\nDrive ' + legText(l[i]) + '\n' + (i + 1) + '. ' + p.name + ' (' + when + ')\n' + (c ? '   Camp: ' + c.name + (c.url ? ' ' + c.url : '') + '\n' : '   Camp: not chosen yet\n') + s.todo.map(function (x) { return '   - ' + x + '\n'; }).join('');
    }).join('') + (trip.back ? '\nDrive back to ' + LEGS.name(trip.start) + ': ' + legText(l[n]) + '\n' : '') + '\nDrive times are estimates. Campgrounds are not booked.';
  }
  function copy(what, b) {
    var was = b.textContent, done = function (m) { b.textContent = m; setTimeout(function () { b.textContent = was; }, 1800); };
    var old = function () { var a = document.createElement('textarea'); a.value = what; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* refused */ } a.remove(); done(ok ? 'Copied' : 'Couldn’t copy'); };
    if (navigator.clipboard) navigator.clipboard.writeText(what).then(function () { done('Copied'); }, old); else old();
  }
  $('stops').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return; var i = +b.dataset.i, s = trip.stops[i];
    switch (b.dataset.act) {
      case 'less': return change(function () { s.nights--; });
      case 'plus': return change(function () { s.nights++; });
      case 'up': return change(function () { trip.stops.splice(i - 1, 0, trip.stops.splice(i, 1)[0]); }, i > 1 ? 'up' + (i - 1) : 'down0');
      case 'down': return change(function () { trip.stops.splice(i + 1, 0, trip.stops.splice(i, 1)[0]); }, i < trip.stops.length - 2 ? 'down' + (i + 1) : 'up' + (i + 1));
      case 'drop': return change(function () { trip.stops.splice(i, 1); }, 'undo');
      case 'clear': return reset();
      case 'undo': document.dispatchEvent(new CustomEvent('trip:undo', { detail: undo })); trip = clean(undo); undo = null; $('say').textContent = ''; save(); map.start(trip.start); return draw('ride');
      case 'see': e.preventDefault(); end(); $('map').scrollIntoView(); return map.go(s.id, false, i ? trip.stops[i - 1].id : trip.start);
      case 'ride': $('map').scrollIntoView(); ride = -1; return next();
      case 'copy': return copy(text(), b);
      case 'link': return copy(location.href.split('#')[0] + '#' + code(trip), b);
      case 'print': return window.print();
    }
  });
  $('plan').addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'start') { change(function () { trip.start = t.value; }); map.start(t.value); }
    if (t.id === 'date') change(function () { trip.date = t.value; });
    if (t.id === 'back') change(function () { trip.back = t.checked; });
    if (t.dataset.campFor) change(function () { trip.stops[t.dataset.campFor].camp = t.value; });
  });

  /* ----- Find a campground ----- */
  var KINDS = window.CAMP_KINDS, on = {}; Object.keys(KINDS).forEach(function (k) { on[k] = true; });
  $('near').innerHTML = '<option value="">Anywhere on the Island</option><optgroup label="Whole region">' + window.REGIONS.filter(function (r) { return r.areas.length > 1; }).map(function (r) { return '<option value="r-' + r.id + '">All of ' + (/Island$/.test(r.name) ? '' : 'the ') + esc(r.name) + '</option>'; }).join('') + '</optgroup>' + window.areaOptions();
  $('kinds').insertAdjacentHTML('beforeend', Object.keys(KINDS).map(function (k) { return '<label for="k-' + k + '"><input type="checkbox" id="k-' + k + '" data-kind="' + k + '" checked><i style="background:' + KINDS[k].color + '"></i>' + KINDS[k].name + '</label>'; }).join(''));
  var saved = {}, SAVED = 'island-bound-saved'; try { (JSON.parse(localStorage.getItem(SAVED)) || []).forEach(function (n) { saved[n] = 1; }); } catch (e) { /* nothing saved */ }
  function hearts() { var n = Object.keys(saved).length; $('savedText').textContent = 'Only my saved places' + (n ? ' (' + n + ')' : ''); }
  hearts();
  function inRegion(r, id) { return window.REGIONS.some(function (x) { return 'r-' + x.id === r && x.areas.indexOf(id) >= 0; }); }
  function wanted(c, p) {
    var q = $('q').value.trim().toLowerCase(), near = $('near').value;
    return on[c.kind] && (!near || p.id === near || inRegion(near, p.id)) && (!q || c.name.toLowerCase().indexOf(q) >= 0) && (!$('savedOnly').checked || saved[c.name]) && (!$('tentOnly').checked || c.tentOnly || c.tents) &&
      (!$('reach').checked || (!c.closed && c.access !== '4x4' && ($('tentOnly').checked || (RV.get().type ? RV.fit(c).k !== 'no' : !c.tentOnly))));
  }
  var allAreas = false; $('allAreas').addEventListener('click', function () { allAreas = true; list(); var d = $('campList').children[6]; if (d) d.firstChild.focus({ preventScroll: true }); });
  function list() {
    var n = 0, narrow = $('q').value.trim() || $('near').value;
    $('campList').innerHTML = [].concat.apply([], window.REGIONS.map(function (r) { return r.areas.map(find); })).map(function (p) {
      var rows = p.camps.map(function (c, i) { return wanted(c, p) ? { c: c, i: i } : null; }).filter(Boolean); if (!rows.length) return ''; n += rows.length;
      return '<details' + (narrow ? ' open' : '') + '><summary><b>' + esc(p.name) + '</b> <span>' + plural(rows.length, 'campground') + '</span></summary><ul>' + rows.map(function (r) {
        var c = r.c; return '<li><div><h3><a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.name) + '</a></h3><p class="kind"><i style="background:' + KINDS[c.kind].color + '"></i>' + KINDS[c.kind].name + (c.sites ? ', ' + plural(c.sites, /^(Ruckle|Montague)/.test(c.name) ? 'drive-in site' : 'site') : '') + (c.tents && RV.get().type !== 'tent' ? (/^(Ruckle|Montague)/.test(c.name) ? ', plus ' : ', including ') + esc(c.tents.charAt(0).toLowerCase() + c.tents.slice(1)) : '') + (c.more ? '' : c.hookups ? '. ' + esc(c.hookups) : '') + '</p>' + fitLine(c) + '<p>' + esc(RV.get().type === 'tent' ? c.note.replace(/ ?(Check the longest RV or trailer it takes|Road access is listed for motorhomes. Check your length|Ask whether it suits your RV)\./, '') : c.note) + '</p>' + window.PARK_ALERTS.html(c) + (c.delivers ? '<p class="bring"><a href="' + esc(window.partnerLink(window.PARTNERS[0].delivers, 'delivery')) + '" target="_blank" rel="noopener">Island RV can deliver a trailer here</a></p>' : '') + '</div><div class="acts"><button class="btn" data-add-camp="' + esc(c.name) + '" data-area="' + p.id + '">Add to trip</button>' + (c.lngLat ? '<button class="btn" data-spot="' + r.i + '" data-area="' + p.id + '">On the map</button>' : '') + '<button class="btn heart" data-save="' + esc(c.name) + '" aria-pressed="' + !!saved[c.name] + '">' + (saved[c.name] ? 'Saved' : 'Save') + '</button></div></li>';
      }).join('') + '</ul></details>';
    }).join('');
    // On a phone, a handful of areas and a button for the rest
    var rows = $('campList').children.length; $('campList').classList.toggle('is-short', !narrow && !allAreas && rows > 6); $('allAreas').hidden = !!narrow || allAreas || rows < 7; $('allAreas').textContent = 'Show all ' + rows + ' areas';
    if ($('tentOnly').checked || $('savedOnly').checked || Object.keys(on).some(function (k) { return !on[k]; })) $('moreFilters').open = true;
    $('found').textContent = n ? plural(n, 'campground') : 'No campgrounds match. Try clearing the search or a filter.';
    root.campFilter = wanted; if (map.filter) map.filter(wanted); showFilter();
  }
  // The search box also fires change when it loses focus. Skip that one, or the list is redrawn under a tap.
  ['input', 'change'].forEach(function (ev) { $('camps').addEventListener(ev, function (e) { if ((ev === 'input') !== (e.target.id === 'q')) return; if (e.target.dataset.kind) setKind(e.target.dataset.kind, e.target.checked); list(); }); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add-camp]'), s = e.target.closest('[data-spot]');
    if (a) {
      change(function () {
        var stop = stopFor(a.dataset.area); if (!stop) { stop = { id: a.dataset.area, nights: 2, camp: '', todo: [] }; trip.stops.push(stop); }
        stop.camp = a.dataset.addCamp;
      });
      a.textContent = 'Added to your trip'; $('say').textContent = a.dataset.addCamp + ' added to your trip.';
    }
    var h = e.target.closest('[data-save]');
    if (h) {
      var name = h.dataset.save; if (saved[name]) delete saved[name]; else saved[name] = 1;
      try { localStorage.setItem(SAVED, JSON.stringify(Object.keys(saved))); } catch (x) { /* private window */ }
      h.setAttribute('aria-pressed', !!saved[name]); h.textContent = saved[name] ? 'Saved' : 'Save'; hearts();
    }
    if (s && map.camp) { end(); $('map').scrollIntoView(); map.camp(s.dataset.area, +s.dataset.spot); }
  });
  $('kinds').insertAdjacentHTML('beforeend', '<label for="k-dumps"><input type="checkbox" id="k-dumps" checked><i class="ring"></i>Dump stations</label>');
  function setDumps(yes) { $('k-dumps').checked = $('m-dumps').checked = yes; root.dumpsOff = !yes; if (map.dumps) map.dumps(yes); showFilter(); }
  $('k-dumps').addEventListener('change', function (e) { e.stopPropagation(); setDumps(e.target.checked); });

  /* The same switches on the map itself. They also hide campgrounds in the panel beside it. */
  function setKind(k, yes) { on[k] = yes; $('k-' + k).checked = $('m-' + k).checked = yes; root.classList.toggle('no-' + k, !yes); }
  function showFilter() {
    var kinds = Object.keys(KINDS), off = kinds.filter(function (k) { return !on[k]; }), box = $('mapFilter'); if (!$('m-dumps')) return;
    var n = off.length + ($('m-dumps').checked ? 0 : 1), more = root.querySelector('.irvm-more'), hid = root.querySelector('.irvm-hid');
    box.querySelector('summary').textContent = n ? 'Filter sites (' + n + ' hidden)' : 'Filter sites'; $('m-all').hidden = !n;
    $('m-reach').checked = $('reach').checked; $('m-reachText').textContent = $('reachText').textContent;
    if (more) { var left = [].filter.call(more.querySelectorAll('li'), function (li) { return on[li.dataset.kind]; }).length; more.hidden = !left; more.querySelector('summary').textContent = left + ' more nearby' + (off.length ? '' : ': parks and forest sites'); }
    if (hid) { hid.hidden = !off.length; hid.textContent = 'Hidden by your map filter: ' + off.map(function (k) { return KINDS[k].name; }).join(', ') + '.'; }
  }
  $('mapFilter').lastElementChild.innerHTML = '<fieldset><legend>Show on the map</legend>' + Object.keys(KINDS).map(function (k) { return '<label for="m-' + k + '"><input type="checkbox" id="m-' + k + '" data-kind="' + k + '" checked><i style="background:' + KINDS[k].color + '"></i>' + KINDS[k].name + '</label>'; }).join('') +
    '<label for="m-dumps"><input type="checkbox" id="m-dumps" checked><i class="ring"></i>Dump stations</label></fieldset><label class="irvm-reach" for="m-reach"><input type="checkbox" id="m-reach"><span id="m-reachText"></span></label><button type="button" id="m-all" hidden>Show every type</button>';
  $('mapFilter').addEventListener('change', function (e) {
    e.stopPropagation(); var t = e.target;
    if (t.id === 'm-dumps') return setDumps(t.checked);
    if (t.id === 'm-reach') $('reach').checked = t.checked;
    if (t.dataset.kind) setKind(t.dataset.kind, t.checked);
    list();
  });
  $('m-all').addEventListener('click', function () { Object.keys(KINDS).forEach(function (k) { setKind(k, true); }); setDumps(true); list(); $('mapFilter').querySelector('summary').focus(); });
  root.addEventListener('map:view', showFilter);


  var TYPICAL = { van: 20, motorhome: 25, trailer: 27 };
  function showRv() { var v = RV.get(); $('rvType').value = v.type; $('rvLen').value = v.len || ''; $('rvLenBox').hidden = v.type === 'tent'; $('rvLen').disabled = !v.type; $('reachText').textContent = v.type === 'tent' ? 'Hide closed and 4x4 sites' : v.type ? 'Hide sites that won’t fit, and closed ones' : 'Hide tent-only, 4x4 and closed sites'; }
  $('myrv').addEventListener('submit', function (e) { e.preventDefault(); });
  $('myrv').addEventListener('change', function (e) {
    e.stopPropagation(); var t = $('rvType').value;
    RV.set(t, e.target.id === 'rvType' ? TYPICAL[t] : $('rvLen').value); if (e.target.id === 'rvType') $('tentOnly').checked = t === 'tent'; showRv(); list(); draw(); rent();
  });

  /* ----- Dump stations ----- */
  function dumpRow(d) { return '<li><b>' + esc(d.name) + '</b><span>' + esc(d.cost) + (d.when ? '. ' + esc(d.when) : '') + '</span><span>' + esc(d.where) + '</span><a href="' + esc(d.link) + '" target="_blank" rel="noopener">' + (d.ok ? 'Check it’s open' : 'Find it on Google Maps') + '</a></li>'; }
  $('dumpCount').textContent = plural(window.DUMPS.length, 'place');
  $('dumpOk').innerHTML = window.DUMPS.filter(function (d) { return d.ok; }).map(dumpRow).join('');
  $('dumpMaybe').innerHTML = window.DUMPS.filter(function (d) { return !d.ok; }).map(dumpRow).join('');

  /* ----- Need an RV? ----- */
  var people = 0;
  function rent() {
    var P = window.PARTNERS, p = P[0], n = trip.stops.length, t = totals(trip), link = window.partnerLink, out = 'target="_blank" rel="noopener sponsored"';
    $('rentBox').innerHTML = '<div class="plan-head"><div><h2 id="rent-h">Need an RV?</h2><p class="sub">' + (n ? 'Your trip is ' + plural(t.nights, 'night') + ' and ' + t.km.toLocaleString('en-CA') + ' km. ' : '') + 'Choose how many are sleeping and see what suits you.</p></div>' +
      '<label class="field" for="people">People sleeping<select id="people">' + [[0, 'Any number'], [2, '1 or 2'], [4, '3 or 4'], [8, '5 to 8'], [9, '9']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === people ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>' +
      '<p class="tag"><b>Sponsored</b> ' + esc(p.name) + '. ' + esc(p.line) + '</p><div class="cards three">' + p.kinds.filter(function (k) { return !people || k.sleeps[1] >= people; }).map(function (k) {
        return '<article class="card"><img src="' + esc(k.photo) + '" srcset="' + esc(window.photoSet(k.photo)) + '" sizes="(max-width: 640px) 82vw, 390px" alt="" width="1000" height="667" loading="lazy" decoding="async"><div><h3>' + esc(k.name) + '</h3><p class="fig">Sleeps up to ' + k.sleeps[1] + '</p><p class="via">' + esc(k.line) + '</p><a class="btn main" href="' + esc(link(k.url, 'need-an-rv')) + '" ' + out + '>See ' + esc(k.name.toLowerCase()) + ' at ' + esc(p.name) + '</a></div></article>';
      }).join('') + '</div>' +
      (P.length > 1 ? '<h3 class="others">More places to rent</h3><ul class="plist">' + P.slice(1).map(function (x) { return '<li><div><b>' + esc(x.name) + '</b> <i>Sponsored</i><p>' + esc(x.line) + '</p></div><a class="btn" href="' + esc(link(x.url, 'need-an-rv')) + '" ' + out + '>Visit ' + esc(x.name) + '</a></li>'; }).join('') + '</ul>' : '') +
      '<p class="src">' + esc(p.about) + ' Photos show the Island, not the rental RVs. Check sizes, prices and dates with the rental company.' + (window.PARTNER_EMAIL ? ' Rent out RVs on the Island? <a href="mailto:' + esc(window.PARTNER_EMAIL) + '">List your company here: ' + esc(window.PARTNER_EMAIL) + '</a>' : '') + '</p>';
  }
  $('rentBox').addEventListener('change', function (e) { if (e.target.id === 'people') { people = +e.target.value; rent(); $('people').focus(); } });
  showRv(); $('tentOnly').checked = RV.get().type === 'tent'; list();

  /* ----- Ideas ----- */
  $('cards').innerHTML = IDEAS.map(function (d, i) {
    var t = totals(clean({ start: d.start, stops: d.stops.map(function (s) { return { id: s[0], nights: s[1] }; }) }));
    return '<article class="card"><img src="' + d.photo + '" srcset="' + window.photoSet(d.photo) + '" sizes="(max-width: 640px) 82vw, (max-width: 1000px) 46vw, 290px" alt="' + esc(d.alt) + '" width="1000" height="667" loading="lazy" decoding="async"><div><h3>' + esc(d.name) + '</h3><p class="fig">' + plural(t.nights, 'night') + ', ' + t.km.toLocaleString('en-CA') + ' km</p><p class="via">From ' + esc(LEGS.name(d.start)) + ': ' + d.stops.map(function (s) { return esc(find(s[0]).name); }).join(', ') + '</p><details class="stay"><summary>Where campers stay</summary><ul>' + d.stops.map(function (s) { var w = window.STAYS[s[4]]; return '<li><b>' + esc(s[2]) + '</b> ' + esc(s[3]) + ' <a href="' + esc(w[1]) + '" target="_blank" rel="noopener">' + esc(w[0]) + '</a></li>'; }).join('') + '</ul></details><button class="btn main" id="idea' + i + '" data-idea="' + i + '">Use this trip</button></div></article>';
  }).join('');
  $('cards').addEventListener('click', function (e) {
    var b = e.target.closest('[data-idea]'); if (b) use(IDEAS[b.dataset.idea]);
  });
  function use(d) {
    change(function () { trip = clean({ start: d.start, date: trip.date, stops: d.stops.map(function (s) { return { id: s[0], nights: s[1], camp: s[2] }; }) }); });
    map.start(trip.start); $('plan').scrollIntoView();
  }

  // For extras.js
  window.TRIP = {
    get: copyOf, link: function () { return location.href.split('#')[0] + '#' + code(trip); },
    load: function (t) { change(function () { t.date = trip.date; trip = clean(t); }); map.start(trip.start); },
    add: function (id) { if (!stopFor(id)) change(function () { trip.stops.push({ id: id, nights: 2, camp: '', todo: [] }); }); }
  };

  /* ----- Start ----- */
  try { trip = clean(JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD))); } catch (e) { /* nothing saved */ }
  function linked(jump) {
    var w = /^#idea-([a-z-]+)$/.exec(location.hash), d = w && IDEAS.filter(function (x) { return x.name.toLowerCase().replace(/\W+/g, '-') === w[1]; })[0]; // from the itineraries guide
    if (d) { history.replaceState(null, '', location.pathname + location.search + '#plan'); return use(d); }
    var t = read(location.hash); if (!t || !t.stops.length) return;
    if (trip.stops.length) undo = copyOf();
    trip = t; save(); map.start(trip.start); draw(); if (jump) requestAnimationFrame(function () { $('plan').scrollIntoView(); });
  }
  window.addEventListener('hashchange', function () { linked(true); });
  if (trip.start !== 'nanaimo') map.start(trip.start);
  draw(); linked(true);
})();
