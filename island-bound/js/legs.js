/* Works out the drive between any two places.
 * routes.js holds the drives that all begin in Lantzville. Two of them share the road until they split,
 * so the drive from A to B is: back along A's road to the split, then out along B's.
 * Distances and times are estimates.
 */
(function () {
  'use strict';
  var KX = 73.3, KY = 111.2, roads = {}, cache = {};
  function far(a, b) { return Math.hypot((a[0] - b[0]) * KX, (a[1] - b[1]) * KY); }
  function decode(str) {
    var i = 0, lat = 0, lng = 0, out = [];
    function next() { var r = 0, s = 0, b; do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << s; s += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }
    while (i < str.length) { lat += next(); lng += next(); out.push([lng / 1e5, lat / 1e5]); }
    return out;
  }
  function add(id, name, pts, km, min) {
    var cum = [0]; for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + far(pts[i], pts[i - 1]));
    var fix = km / cum[cum.length - 1];
    roads[id] = { name: name, pts: pts, cum: cum.map(function (d) { return d * fix; }), km: km, pace: min / km };
  }
  window.PLACES.forEach(function (p) { if (window.ROUTES[p.id]) add(p.id, p.name, decode(window.ROUTES[p.id]), p.km, p.min); });

  // Nanaimo is on the road south, so its drive is the first part of the one to Victoria
  var south = roads.victoria, town = [-123.98031, 49.16607], n = 0;
  south.pts.forEach(function (q, i) { if (far(q, town) < far(south.pts[n], town)) n = i; });
  add('nanaimo', 'Nanaimo', south.pts.slice(0, n + 1), south.cum[n], south.cum[n] * south.pace);

  // Highway 14 between French Beach and Port Renfrew is on none of the drives above
  var HWY14 = { km: window.HWY14[0], min: window.HWY14[1], pts: decode(window.HWY14[2]) };

  // Where on a line is the point nearest to q? [distance, segment, fraction]
  function near(pts, q) {
    var best = [1e9, 0, 0];
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = (b[0] - a[0]) * KX, dy = (b[1] - a[1]) * KY, l = dx * dx + dy * dy;
      var t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * KX * dx + (q[1] - a[1]) * KY * dy) / l)) : 0;
      var d = far(q, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      if (d < best[0]) best = [d, i - 1, t];
    }
    return best;
  }
  // Branches leave their main drive where the two lines part
  Object.keys(window.BRANCHES).forEach(function (id) {
    var b = window.BRANCHES[id], main = roads[b[0]], tail = decode(b[3]), i = 0, hit = near(main.pts, tail[0]), h, gone = 0, k;
    while (i + 1 < tail.length && (h = near(main.pts, tail[i + 1]))[0] < .25) { hit = h; i++; }
    for (k = 1; k <= i; k++) gone += far(tail[k], tail[k - 1]);
    var len = gone; for (k = i + 1; k < tail.length; k++) len += far(tail[k], tail[k - 1]);
    var on = main.cum[hit[1]] + (main.cum[hit[1] + 1] - main.cum[hit[1]]) * hit[2], left = 1 - gone / len;
    add(id, window.PLACES.filter(function (p) { return p.id === id; })[0].name, main.pts.slice(0, hit[1] + 1).concat(tail.slice(i)), on + b[1] * left, on * main.pace + b[2] * left);
  });
  window.PLACES.forEach(function (p) { p.km = Math.round(roads[p.id].km); p.min = Math.round(roads[p.id].km * roads[p.id].pace); });

  function tree(a, b) {
    var A = roads[a], B = roads[b], i = A.pts.length - 1, hit;
    for (; i > 0; i--) { hit = near(B.pts, A.pts[i]); if (hit[0] < .25) break; }
    if (!i) hit = [0, 0, 0];
    var on = B.cum[hit[1]] + (B.cum[hit[1] + 1] - B.cum[hit[1]]) * hit[2], ka = Math.max(0, A.km - A.cum[i]), kb = Math.max(0, B.km - on);
    return { pts: A.pts.slice(i).reverse().concat(B.pts.slice(hit[1] + 1)), km: ka + kb, min: ka * A.pace + kb * B.pace };
  }
  function join(x, y) { return { pts: x.pts.concat(y.pts), km: x.km + y.km, min: x.min + y.min }; }
  function flip(l) { return { pts: l.pts.slice().reverse(), km: l.km, min: l.min }; }

  window.LEGS = {
    name: function (id) { return roads[id].name; },
    point: function (id) { var p = roads[id].pts; return p[p.length - 1]; },
    network: function () { return Object.keys(roads).map(function (k) { return roads[k].pts; }).concat([HWY14.pts]); },
    get: function (a, b) {
      var key = a + '>' + b, l; if (cache[key]) return cache[key];
      if (a === b) return cache[key] = { pts: null, km: 0, min: 0 };
      l = tree(a, b);
      if (b === 'port-renfrew' && a !== 'sooke') { var v = join(tree(a, 'sooke'), HWY14); if (v.min < l.min) l = v; }
      if (a === 'port-renfrew' && b !== 'sooke') { var w = join(flip(HWY14), tree('sooke', b)); if (w.min < l.min) l = w; }
      if (a === 'sooke' && b === 'port-renfrew') l = HWY14;
      if (a === 'port-renfrew' && b === 'sooke') l = flip(HWY14);
      return cache[key] = { pts: l.pts, km: Math.max(1, Math.round(l.km)), min: Math.max(5, Math.round(l.min)) };
    }
  };
})();
