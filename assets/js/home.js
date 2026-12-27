/* Homepage: map skeleton, and sections that follow the place picked on the map */
(function () {
  'use strict';
  var root = document.querySelector('[data-island-rv-map]'), places = window.ISLAND_RV_DESTINATIONS || [];
  var DELIVERY = { 'parksville': 155, 'sproat-lake': 350, 'comox-valley': 350, 'campbell-river': 350, 'lake-cowichan': 350 };
  function by(id) { return places.filter(function (p) { return p.id === id; })[0]; }
  function time(min) { var m = Math.max(5, Math.round(min / 5) * 5), h = Math.floor(m / 60); m %= 60; return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : ''); }

  /* ----- Skeleton: draw the Island where the live map's opening camera will put it ----- */
  var stage = root.querySelector('.irvm-stage'), skel;
  function camera(w, h) { // same as overview() in island-map.js
    var c = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    return w > h * .95 ? { c: [-125.2, 49.45], b: 6, p: 46, z: c(Math.log2(Math.min(w, h * 1.25) / 7), 5.6, 7.9) } : { c: [-125.1, 49.4], b: -32, p: 38, z: c(Math.log2(Math.min(h, w * 1.5) / 7.2), 5.4, 7.6) };
  }
  function projector(w, h) {
    var v = camera(w, h), size = 512 * Math.pow(2, v.z), rad = Math.PI / 180, b = v.b * rad, p = v.p * rad, far = h / 2 / Math.tan(.6435011 / 2);
    var mx = function (l) { return (l + 180) / 360 * size; }, my = function (l) { return (.5 - Math.log(Math.tan(Math.PI / 4 + l * rad / 2)) / (2 * Math.PI)) * size; };
    var cx = mx(v.c[0]), cy = my(v.c[1]);
    return function (q) {
      var dx = mx(q[0]) - cx, dy = my(q[1]) - cy, x = dx * Math.cos(b) + dy * Math.sin(b), y = dy * Math.cos(b) - dx * Math.sin(b), k = far / (far - y * Math.sin(p));
      return [w / 2 + x * k, h / 2 + y * Math.cos(p) * k];
    };
  }
  function draw() {
    var w = stage.clientWidth, h = stage.clientHeight, at = projector(w, h), n = function (v) { return v.toFixed(1); };
    var d = (window.IRV_OUTLINE || []).map(function (q, i) { var s = at(q); return (i ? 'L' : 'M') + n(s[0]) + ' ' + n(s[1]); }).join('') + 'Z';
    skel.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '"><defs><clipPath id="sk-clip"><path d="' + d + '"/></clipPath><linearGradient id="sk-g"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path class="sk-land" d="' + d + '"/><g clip-path="url(#sk-clip)"><rect class="sk-shine" width="' + w + '" height="' + h + '" fill="url(#sk-g)"/></g>' +
      places.map(function (p, i) { var s = at(p.lngLat); return '<circle class="sk-pin" style="--n:' + i + '" cx="' + n(s[0]) + '" cy="' + n(s[1] - 24) + '" r="' + (innerWidth <= 860 ? 13 : 16) + '"/>'; }).join('') + '</svg><p>Loading the map</p>';
  }
  if (stage) {
    skel = document.createElement('div'); skel.className = 'sk-map'; skel.setAttribute('aria-hidden', 'true'); stage.appendChild(skel); root.classList.add('is-drawing'); draw();
    var size = new ResizeObserver(function () { if (skel) draw(); }); size.observe(stage);
    var off = function () { if (!skel) return; var s = skel; skel = null; size.disconnect(); watch.disconnect(); root.classList.remove('is-drawing'); s.classList.add('is-done'); setTimeout(function () { s.remove(); }, 1000); };
    var asked = false, watch = new MutationObserver(function () {
      var c = root.classList;
      if (c.contains('no-map') || c.contains('is-driving') || c.contains('is-there')) return off();
      if (c.contains('is-ready') && !asked) { asked = true; root.irvMap.once('idle', off); setTimeout(off, 5000); } // hand over once the live map has drawn, or after 5 s
    });
    watch.observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  /* ----- The rest of the page follows the place picked ----- */
  var head = document.querySelector('[data-ways-h]'), text = document.querySelector('[data-ways-p]'), was = [head.textContent, text.textContent], now = null;
  function follow(p) {
    if (p === now) return; now = p;
    head.textContent = p ? 'Three ways to reach ' + p.name : was[0];
    text.textContent = p ? p.name + ' is ' + p.km + ' km from our lot in Lantzville, about ' + time(p.min) + ' on the road.' : was[1];
    document.querySelectorAll('[data-way]').forEach(function (a) {
      var t = a.querySelector('.way-trip'), fee = p && DELIVERY[p.id];
      t.hidden = !p; if (!p) return;
      t.textContent = a.dataset.way === 'travel-trailers' ? (fee ? 'Delivered and set up for $' + fee : 'Outside our usual delivery area. Tow it or ask us') : p.km + ' km, about ' + time(p.min);
    });
  }
  root.addEventListener('irvm:place', function (e) { follow(e.detail); });
  if (location.hash && by(location.hash.slice(1))) follow(by(location.hash.slice(1)));

  /* ----- Fleet row ----- */
  var row = document.querySelector('.row'), btns = document.querySelectorAll('[data-row]');
  function ends() { btns[0].disabled = row.scrollLeft < 8; btns[1].disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 8; }
  btns.forEach(function (b) { b.addEventListener('click', function () { row.scrollBy({ left: b.dataset.row * 322 * Math.max(1, Math.floor(row.clientWidth / 322) - 1), behavior: 'smooth' }); }); });
  row.addEventListener('scroll', ends, { passive: true }); ends();
})();
