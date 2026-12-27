/* Help Center: one search box, plus the campsite finder */
(function () {
  'use strict';
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var box = document.querySelector('[data-help-search]'), said = document.querySelector('[data-help-count]'), camps = $$('.camps li'), guides = $$('#guides details'), vids = $$('.vids li');
  var f = {}; $$('[data-f]').forEach(function (el) { f[el.dataset.f] = el; el.addEventListener('change', run); });
  function hit(el, words) { return words.every(function (w) { return el.dataset.text.indexOf(w) >= 0; }); }
  var list = document.querySelector('[data-camp-list]'), moving = camps.concat($$('.camp-group h3'));
  function run() { if (window.IRVshuffle) IRVshuffle(list, moving, filter); else filter(); }
  function filter() {
    var words = box.value.toLowerCase().trim().split(/\s+/).filter(Boolean), n = 0, g = 0, v = 0;
    camps.forEach(function (c) {
      var on = hit(c, words) && (!f.region.value || c.dataset.region === f.region.value) && (!f.site.value || c.dataset.site.indexOf(f.site.value) >= 0) && (!f.tow.checked || c.dataset.tow === '1');
      c.hidden = !on; n += on;
    });
    $$('.camp-group').forEach(function (s) { s.hidden = !s.querySelector('li:not([hidden])'); });
    guides.forEach(function (d) { var on = hit(d, words); d.hidden = !on; g += on; }); vids.forEach(function (d) { var on = hit(d, words); d.hidden = !on; v += on; });
    document.getElementById('guides').hidden = !g; document.getElementById('videos').hidden = !v;
    document.querySelector('[data-camp-count]').textContent = n + (n === 1 ? ' campground' : ' campgrounds'); document.querySelector('[data-camp-empty]').hidden = n > 0;
    said.textContent = words.length ? (g + n + v ? g + (g === 1 ? ' guide, ' : ' guides, ') + n + (n === 1 ? ' campground and ' : ' campgrounds and ') + v + (v === 1 ? ' video' : ' videos') : 'Nothing found. Try a shorter word, or ask our team.') : '';
  }
  box.addEventListener('input', run);
  var find = new URLSearchParams(location.search).get('find'); if (find) { box.value = find; filter(); } // a link straight to one campground
})();
