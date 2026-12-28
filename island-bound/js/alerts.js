/* Live park alerts for the provincial park campgrounds, from the BC Parks open data API.
 * Two small requests at most every 30 minutes, made only when someone gets to a park listing.
 * We show BC Parks' own headline and link to the park's page for the rest. If it can't be reached, there's just the link. */
(function () {
  'use strict';
  var API = 'https://bcparks.api.gov.bc.ca/api/', KEY = 'island-bound-alerts', data = null, state = '', parks = {};
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  // Operators' pages use their own addresses, so work back to the park's name at bcparks.ca
  function slug(c) {
    if (c.kind !== 'parks' || !c.url) return '';
    var m = /^https:\/\/(rlcparks|explorebcparks|bcparks)\.ca\/(?:parks\/)?([a-z0-9-]+)/.exec(c.url); if (!m) return '';
    return m[1] === 'rlcparks' ? m[2] + '-park' : m[2].replace(/-provincial-park$/, '-park');
  }
  window.PLACES.forEach(function (p) { p.camps.forEach(function (c) { var s = slug(c); if (s) (parks[s] = parks[s] || []).push(c.name.split(',')[0].replace(/ (Provincial )?Park$/, '')); }); });

  function page(s) { return 'https://bcparks.ca/' + s + '/'; }
  // Closures and fire bans are shown outright. Anything else is folded under a count.
  function urgent(a, s, name) {
    if (!/^(campground|park|area) closure|campfire ban|wildfire|flood|evacuat/i.test(a.type) && a.access !== 'Closed') return false;
    var named = parks[s].filter(function (n) { return a.title.indexOf(n) >= 0; }); // "Buttle Lake Campground closed" isn't news for Ralph River
    return !named.length || parks[s].length === 1 || named.some(function (n) { return name.indexOf(n + ',') === 0 || name === n; });
  }
  function body(s, name) {
    var link = '<a href="' + page(s) + '" target="_blank" rel="noopener">';
    if (!data) return link + 'Check BC Parks for alerts</a>';
    var all = (data.alerts[s] || []), top = all.filter(function (a) { return urgent(a, s, name); }), rest = all.filter(function (a) { return top.indexOf(a) < 0; });
    if (data.bans.indexOf(s) >= 0) top.unshift({ title: 'Campfire ban in this park' });
    if (!top.length && !rest.length) return '<span>No park alerts right now.</span>';
    return top.map(function (a) { return '<p class="now"><b>Park alert:</b> ' + esc(a.title) + '</p>'; }).join('') +
      (rest.length ? '<details><summary>' + rest.length + (top.length ? ' more' : '') + ' park alert' + (rest.length === 1 ? '' : 's') + '</summary><ul>' + rest.map(function (a) { return '<li>' + esc(a.title) + '</li>'; }).join('') + '</ul>' + link + 'Details at BC Parks</a></details>' : link + 'Details at BC Parks</a>');
  }
  function fill() { document.querySelectorAll('[data-park]').forEach(function (el) { el.innerHTML = body(el.dataset.park, el.dataset.for); }); }

  function get(path) { return fetch(API + path).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function load() {
    if (state) return; state = 'on';
    try { var old = JSON.parse(sessionStorage.getItem(KEY)); if (old && Date.now() - old.at < 18e5) { data = old; return fill(); } } catch (e) { /* nothing kept */ }
    var list = Object.keys(parks), which = function (key) { return list.map(function (s, i) { return 'filters' + key + '[slug][$in][' + i + ']=' + s; }).join('&'); };
    Promise.all([
      get('public-advisories?' + which('[protectedAreas]') + '&fields[0]=title&populate[protectedAreas][fields][0]=slug&populate[urgency][fields][0]=sequence&populate[accessStatus][fields][0]=groupLabel&populate[eventType][fields][0]=eventType&pagination[pageSize]=250'),
      get('protected-areas?' + which('') + '&filters[hasCampfireBan][$eq]=true&fields[0]=slug&pagination[pageSize]=100')
    ]).then(function (r) {
      var out = {};
      r[0].data.forEach(function (a) {
        var x = { title: String(a.title || '').trim(), type: (a.eventType || {}).eventType || '', access: (a.accessStatus || {}).groupLabel || '', rank: (a.urgency || {}).sequence || 0, id: a.id };
        if (!x.title || x.type === 'Volunteer') return;
        (a.protectedAreas || []).forEach(function (p) { if (parks[p.slug]) (out[p.slug] = out[p.slug] || []).push(x); });
      });
      Object.keys(out).forEach(function (s) { out[s].sort(function (a, b) { return b.rank - a.rank || b.id - a.id; }); }); // most serious, then newest
      data = { at: Date.now(), alerts: out, bans: r[1].data.map(function (p) { return p.slug; }) };
      try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private window */ }
      fill();
    }).catch(function () { setTimeout(function () { state = ''; }, 6e4); /* the plain links stay. Try again in a minute */ });
  }
  // soon: this listing is on screen now, so fetch straight away
  window.PARK_ALERTS = { html: function (c, soon) { var s = slug(c); if (!s) return ''; if (soon) load(); return '<div class="palert" data-park="' + s + '" data-for="' + esc(c.name) + '">' + body(s, c.name) + '</div>'; }, slug: slug };
  var camps = document.getElementById('camps');
  if (camps && 'IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: '400px' }); io.observe(camps); }
})();
