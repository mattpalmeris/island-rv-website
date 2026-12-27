/* All rentals: filter by type, and carry the destination over from the homepage */
(function () {
  'use strict';
  var FEE = { 'Parksville': 155, 'Sproat Lake': 350, 'Comox Valley': 350, 'Campbell River': 350, 'Cowichan Lake': 350 };
  var NAMES = { 'parksville': 'Parksville', 'sproat-lake': 'Sproat Lake', 'comox-valley': 'Comox Valley', 'campbell-river': 'Campbell River', 'lake-cowichan': 'Cowichan Lake', 'port-hardy': 'Port Hardy', 'port-renfrew': 'Port Renfrew', 'sooke': 'Sooke', 'strathcona': 'Strathcona Park', 'telegraph-cove': 'Telegraph Cove', 'tofino': 'Tofino', 'ucluelet': 'Ucluelet', 'victoria': 'Victoria' };
  var q = new URLSearchParams(location.search), cards = Array.prototype.slice.call(document.querySelectorAll('[data-rigs] .rig')), tabs = document.querySelectorAll('[data-filter]'), count = document.querySelector('[data-count]');
  var grid = document.querySelector('[data-rigs]');
  function pick(type, still) {
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.filter === type)); });
    var n = cards.filter(function (c) { return !type || c.dataset.cat === type; }).length; count.textContent = n + ' rentals';
    var change = function () { cards.forEach(function (c) { c.hidden = !!type && c.dataset.cat !== type; if (!c.hidden) c.classList.remove('rise'); }); };
    if (still || !window.IRVshuffle) change(); else IRVshuffle(grid, cards, change);
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () {
    pick(t.dataset.filter); var u = new URL(location.href); if (t.dataset.filter) u.searchParams.set('type', t.dataset.filter); else u.searchParams.delete('type'); try { history.replaceState(history.state, '', u); } catch (e) { /* not allowed when opened as a plain file */ }
  }); });
  var type = q.get('type'); if (type && cards.some(function (c) { return c.dataset.cat === type; })) pick(type, true);
  var d = q.get('destination'), name = NAMES[d] || Object.keys(NAMES).map(function (k) { return NAMES[k]; }).filter(function (v) { return v === d; })[0];
  if (name) {
    var note = document.querySelector('[data-trip]'); note.hidden = false;
    note.textContent = 'Heading to ' + name + '? ' + (FEE[name] ? 'We deliver trailers there, set up for $' + FEE[name] + '.' : 'It’s outside our usual trailer delivery area, so plan on a campervan, a motorhome or towing. You can also ask us about delivery.');
  }
})();
