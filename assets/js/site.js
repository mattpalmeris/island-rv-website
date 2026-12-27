/* Shared by every page */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Photos: skeleton until loaded, then a fade. Already cached ones appear at once, with no flash. */
  function settle(img) {
    var box = img.parentElement;
    if (img.complete && img.naturalWidth) return box.classList.add('is-now', 'is-in');
    var done = function () { box.classList.add('is-in'); };
    img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true });
  }
  $$('.ph > img').forEach(settle);

  /* Header */
  var top = document.querySelector('.top');
  if (document.body.classList.contains('over')) {
    var solid = function () { top.classList.toggle('is-solid', scrollY > 40); };
    addEventListener('scroll', solid, { passive: true }); solid();
  }
  var menu = document.querySelector('.menu');
  document.querySelector('.burger').addEventListener('click', function () { menu.showModal(); });
  document.querySelector('.menu-x').addEventListener('click', function () { menu.close(); });
  matchMedia('(min-width: 1081px)').addEventListener('change', function (e) { if (e.matches && menu.open) menu.close(); });

  /* Embeds: fetched when near the screen, shown once they have drawn */
  function near(el, fn) {
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); } }, { rootMargin: '500px' }); io.observe(el);
  }
  /* Talks to Checkfront the way its own embed script does (lib/interface--30.js): it sends its height, we send back which part
   * of it is on screen so its pop-ups open there, and when a booking moves on to payment it asks this page to follow. */
  function link(f, sized) {
    var HOST = 'https://islandrv.checkfront.com', BAR = 72, port = null, due = 0; // BAR: the site header covers the top of the screen
    function where() { due = 0; if (port) port.postMessage({ windowHeight: innerHeight - BAR, windowWidth: innerWidth, frameTop: f.getBoundingClientRect().top - BAR }); }
    function soon() { if (port && !due) due = requestAnimationFrame(where); }
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon);
    addEventListener('message', function (e) {
      if (e.source !== f.contentWindow || e.origin !== HOST) return;
      if (e.data === 'request port') { var c = new MessageChannel(); f.contentWindow.postMessage('init port', HOST, [c.port2]); port = c.port1; where(); }
      else if (typeof e.data === 'number') { if (e.data >= 240 && e.data <= 14000) sized(Math.ceil(e.data)); }
      else if (typeof e.data === 'string' && e.data.indexOf(HOST + '/') === 0) location.href = e.data;
    });
  }
  $$('.cal-box, .frame-ph').forEach(function (box) {
    near(box, function () {
      var f = document.createElement('iframe'), msg = box.querySelector('.cal-msg'), cal = box.classList.contains('cal-box'), shown = false, hold = 0, tall = 0;
      /* Checkfront posts the calendar's height, but only to the address named in `src`, so that has to be wherever this page is ('*' when it was opened as a plain file, which has no address).
       * With it the calendar grows to its full length and scrolls with the page. Boxed in, it swallows the mouse wheel. */
      f.src = cal ? box.dataset.src.replace(/([?&]src=)[^&]*/, '$1' + encodeURIComponent(location.protocol === 'file:' ? '*' : location.origin)) : box.dataset.frame;
      f.title = box.dataset.title || 'Island RV booking calendar'; f.setAttribute('allow', 'payment');
      var show = function () { if (shown) return; shown = true; clearTimeout(slow); clearTimeout(hold); box.classList.add('is-in'); box.removeAttribute('aria-busy'); if (msg) msg.textContent = ''; };
      var slow = setTimeout(function () { if (msg) msg.textContent = 'This is taking a while. You can also open the calendar in a new tab, using the link above.'; }, 12000);
      f.addEventListener('load', function () { hold = setTimeout(show, cal ? 5000 : 350); }); // for the calendar, only a fallback: see below
      if (cal) link(f, function (h) {
        if (!shown && h < 420) return; // it reports an empty shell first, then the real thing
        if (h !== tall) { tall = h; box.style.height = h + 24 + 'px'; box.classList.add('is-sized'); f.setAttribute('scrolling', 'no'); } // full length now, so no scrollbar of its own
        if (!shown) { clearTimeout(hold); hold = setTimeout(show, 260); } // hand over once the height settles
      });
      box.appendChild(f);
    });
  });

  /* Rental gallery */
  var main = document.querySelector('.gal-main');
  if (main) $$('.gal-thumbs button').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.hasAttribute('aria-current')) return;
      $$('.gal-thumbs [aria-current]').forEach(function (x) { x.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'true');
      var img = main.querySelector('img'), next = img.cloneNode(), first = b === document.querySelector('.gal-thumbs button');
      if (!first) { next.removeAttribute('srcset'); next.removeAttribute('width'); next.removeAttribute('height'); next.src = b.dataset.full; } else { next.removeAttribute('srcset'); next.src = b.dataset.full; }
      next.alt = document.querySelector('h1').textContent + ', ' + b.getAttribute('aria-label').toLowerCase();
      var show = function () {
        if (!b.hasAttribute('aria-current')) return; // another photo was picked meanwhile
        var swap = function () { main.querySelector('img').replaceWith(next); main.classList.add('is-in', 'is-now'); main.classList.toggle('is-tall', b.dataset.tall === '1'); main.style.setProperty('--c', b.dataset.c); main.style.setProperty('--pic', 'url("' + b.querySelector('img').src + '")'); };
        if (document.startViewTransition && !calm) document.startViewTransition(swap); else swap();
      };
      var wait = setTimeout(function () { main.classList.remove('is-in', 'is-now'); }, 160); // only show the skeleton if it is slow
      (next.decode ? next.decode() : Promise.resolve()).catch(function () {}).then(function () { clearTimeout(wait); show(); });
      b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    });
  });

  /* A rental's photo travels between its card and its page */
  function slug(u) { var m = /product\/([\w-]+)\//.exec(u || ''); return m && m[1]; }
  function cardPic(id) {
    if (!id) return null;
    return $$('.rig[data-rv="' + id + '"] .rig-pic').filter(function (el) { var r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; })[0];
  }
  function lend(pic, vt) {
    if (!pic) return;
    if (main) main.style.viewTransitionName = 'none';
    pic.style.viewTransitionName = 'rv-photo';
    var tidy = function () { pic.style.viewTransitionName = ''; if (main) main.style.viewTransitionName = ''; };
    vt.finished.then(tidy, tidy);
  }
  function quiet(vt) { if (vt) [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (p) { p.catch(function () {}); }); } // a skipped transition is fine
  addEventListener('pageswap', function (e) { quiet(e.viewTransition); if (e.viewTransition && e.activation) lend(cardPic(slug(e.activation.entry && e.activation.entry.url)), e.viewTransition); });
  addEventListener('pagereveal', function (e) {
    quiet(e.viewTransition);
    var from = window.navigation && navigation.activation && navigation.activation.from;
    if (e.viewTransition && !main && from) lend(cardPic(slug(from.url)), e.viewTransition);
  });

  /* Button press: shrinks at once, then springs back. Held for a moment so even a quick tap shows it. */
  var PRESS = '.btn, .irvm-btn, .irvm-arrow, .row-nav button, .tabset button, .burger, .menu-x, .gal-thumbs button', pressed = null, since = 0;
  function mark(b, on) {
    b.classList.toggle('is-press', on); var twin = b.irvTwin; if (!twin) return; // a filter tab: its coloured copy has to move with it
    twin.classList.toggle('is-press', on); twin.parentNode.classList.toggle('is-squeezed', on && b.getAttribute('aria-pressed') === 'true');
  }
  function press(e) {
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ' || e.type === 'pointerdown' && e.button) return;
    var b = e.target.closest && e.target.closest(PRESS); if (!b || b.disabled || b === pressed) return;
    release(); pressed = b; since = performance.now(); mark(b, true);
  }
  function release() {
    var b = pressed; if (!b) return; pressed = null;
    setTimeout(function () { if (b === pressed) return; mark(b, false); }, Math.max(0, 110 - (performance.now() - since)));
  }
  ['pointerdown', 'keydown'].forEach(function (n) { document.addEventListener(n, press); });
  ['pointerup', 'pointercancel', 'keyup', 'dragstart'].forEach(function (n) { document.addEventListener(n, release); });
  addEventListener('blur', release); addEventListener('pageshow', release);

  /* A sliding indicator: a full-size layer, clipped down to the current tab. The edge in front moves first and the one behind
   * catches up, so it stretches as it travels. Durations and easing are in site.css (.slider). */
  function slider(el) {
    var at = null;
    return function (box, still) { // box: { l, t, r, b } insets in px
      if (still) el.classList.add('is-still');
      el.classList.toggle('to-left', !!at && box.l < at.l); at = box;
      ['l', 't', 'r', 'b'].forEach(function (k) { el.style.setProperty('--in-' + k, Math.max(0, box[k]).toFixed(1) + 'px'); });
      if (still) { void el.offsetWidth; el.classList.remove('is-still'); }
    };
  }
  function inset(el, wrap, x, top) { var l = el.offsetLeft, t = el.offsetTop; return { l: l + x, t: top ? t : 0, r: wrap.clientWidth - l - el.offsetWidth + x, b: top ? wrap.clientHeight - t - el.offsetHeight : 0 }; }

  /* Main menu: the underline follows the mouse, rests under the current page, and carries on from the last page's position */
  var nav = document.querySelector('.nav');
  if (nav) (function () {
    var bar = document.createElement('i'); bar.className = 'nav-bar slider'; bar.setAttribute('aria-hidden', 'true'); nav.appendChild(bar); nav.classList.add('is-live');
    var move = slider(bar), links = $$('a', nav), here = nav.querySelector('[aria-current]'), KEY = 'irv-nav', shown = false;
    function shut(a) { var i = inset(a, nav, 12), m = a.offsetWidth / 2 - 11; return { l: i.l + m, t: 0, r: i.r + m, b: 0 }; } // closed to a point under the link
    function to(a, still) {
      if (!nav.clientWidth) return; // hidden on small screens
      if (a) { if (!shown && !still) move(shut(a), true); move(inset(a, nav, 12), still); shown = true; nav.irvAt = a; }
      else { move(shut(nav.irvAt || links[0]), still); shown = false; }
    }
    function rest(still) { to(here, still === true); }
    links.forEach(function (a) { a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') to(a); }); a.addEventListener('focus', function () { if (a.matches(':focus-visible')) to(a); }); });
    nav.addEventListener('pointerleave', rest); nav.addEventListener('focusout', function (e) { if (!nav.contains(e.relatedTarget)) rest(); });
    function start() {
      var from = null; try { from = links[sessionStorage.getItem(KEY)]; sessionStorage.removeItem(KEY); } catch (e) { /* private mode */ }
      if (from && here && from !== here && !calm) { to(from, true); requestAnimationFrame(function () { rest(); }); } else rest(true);
    }
    addEventListener('pagehide', function () { try { if (shown) sessionStorage.setItem(KEY, links.indexOf(nav.irvAt)); } catch (e) { /* as above */ } });
    addEventListener('pageshow', function (e) { if (e.persisted) rest(true); });
    addEventListener('resize', function () { rest(true); });
    to(null, true); (document.fonts && document.fonts.ready || Promise.resolve()).then(start);
  })();

  /* Filter tabs: the same indicator, but the clipped layer is a copy of the tabs in their selected colours, so the text changes exactly as it passes */
  $$('.tabset').forEach(function (set) {
    var top = document.createElement('div'), tabs = $$('button', set); top.className = 'tabset-on slider'; top.setAttribute('aria-hidden', 'true');
    tabs.forEach(function (b) { var s = document.createElement('span'); s.textContent = b.textContent; top.appendChild(s); b.irvTwin = s; });
    set.appendChild(top); set.classList.add('is-live');
    var move = slider(top), go = function (still) { var on = set.querySelector('button[aria-pressed="true"]'); if (on) move(inset(on, set, 0, true), still === true); };
    new MutationObserver(function () { go(); }).observe(set, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    addEventListener('resize', function () { go(true); });
    go(true); (document.fonts && document.fonts.ready || Promise.resolve()).then(function () { go(true); });
  });

  /* Animated sorting. Call IRVshuffle(list, items, change): `change` hides, shows or reorders the items, and they then glide from
   * where they were to where they belong. Ones that leave shrink away, ones that arrive grow in, and what follows the list slides along.
   * Safe to call again part-way through: everything carries on from where it is on screen. */
  window.IRVshuffle = function (list, items, change) {
    if (calm || !list.animate) return change();
    var EASE = 'cubic-bezier(.3, .9, .25, 1)', near = function (r) { return r.bottom > -300 && r.top < innerHeight + 300; };
    var shown = function (el) { return el.getClientRects().length > 0; }, was = new Map(), h0 = list.getBoundingClientRect();
    items.forEach(function (el) { if (shown(el)) { var c = getComputedStyle(el); was.set(el, { r: el.getBoundingClientRect(), o: +c.opacity }); } });
    (list.irvRun || []).forEach(function (a) { a.cancel(); }); list.irvRun = [];
    var copies = new Map(); was.forEach(function (v, el) { if (near(v.r)) copies.set(el, el.cloneNode(true)); });
    change();
    var h1 = list.getBoundingClientRect(), dy = h1.top - h0.top, arrive = 0;
    if (Math.abs(h1.height - h0.height) > 1) list.irvRun.push(list.animate([{ height: h0.height + 'px' }, { height: h1.height + 'px' }], { duration: 460, easing: EASE }));
    var after = new Map(); items.forEach(function (el) { if (shown(el)) after.set(el, el.getBoundingClientRect()); });
    items.forEach(function (el) {
      var a = was.get(el), b = after.get(el);
      if (a && b) {
        var x = a.r.left - b.left, y = a.r.top - b.top + dy;
        if ((Math.abs(x) > .5 || Math.abs(y) > .5 || a.o < 1) && (near(a.r) || near(b))) list.irvRun.push(el.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)', opacity: a.o }, { transform: 'none', opacity: 1 }], { duration: 520, easing: EASE }));
      } else if (b && near(b)) {
        list.irvRun.push(el.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 90 + Math.min(arrive++, 8) * 32, easing: EASE, fill: 'backwards' }));
      } else if (a && copies.has(el)) {
        var g = copies.get(el); g.hidden = false; g.removeAttribute('id'); g.inert = true; g.setAttribute('aria-hidden', 'true'); g.classList.remove('rise'); g.classList.add('is-leaving');
        g.style.cssText += ';position:absolute;margin:0;left:' + (a.r.left - h0.left) + 'px;top:' + (a.r.top - h0.top) + 'px;width:' + a.r.width + 'px;height:' + a.r.height + 'px';
        list.appendChild(g); var out = g.animate([{ opacity: a.o, transform: 'none' }, { opacity: 0, transform: 'scale(.9)' }], { duration: 230, easing: 'ease-out', fill: 'forwards' });
        out.onfinish = out.oncancel = function () { g.remove(); };
      }
    });
  };

  /* Cards ease in as they scroll up */
  if (!calm && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.filter(function (x) { return x.isIntersecting; }).forEach(function (x, i) { x.target.style.setProperty('--i', i); x.target.classList.add('is-up'); io.unobserve(x.target); });
    }, { rootMargin: '0px 0px -6% 0px' });
    $$('.way, .rigs > .rig, .sale article, .sign, .specs-grid > div, .steps li').forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('rise'); io.observe(el); } });
  }

  /* A link to a guide opens it */
  function openHash() { var d = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (d && d.tagName === 'DETAILS') { d.open = true; setTimeout(function () { d.scrollIntoView(); }, 60); } }
  addEventListener('hashchange', openHash); openHash();

  /* Contact form: writes the email in the visitor's own mail app */
  var form = document.querySelector('[data-mail]');
  if (form) {
    var q = new URLSearchParams(location.search), rv = q.get('rv');
    if (q.get('type')) form.type.value = q.get('type');
    if (rv) form.message.value = 'I have a question about ' + rv + '.\n\n';
    var says = { name: 'Enter your name.', email: 'Enter an email address like name@example.com.', type: 'Choose what this is about.', message: 'Tell us how we can help.' };
    var check = function (el) {
      var old = el.parentElement.querySelector('.err'), bad = !el.checkValidity(); if (old) old.remove();
      el.classList.toggle('bad', bad); el.setAttribute('aria-invalid', bad); el.removeAttribute('aria-describedby');
      if (bad) { var m = document.createElement('span'); m.className = 'err'; m.id = 'err-' + el.name; m.textContent = says[el.name]; el.after(m); el.setAttribute('aria-describedby', m.id); }
      return !bad;
    };
    form.addEventListener('change', function (e) { if (e.target.classList.contains('bad')) check(e.target); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('[required]', form).filter(function (el) { return !check(el); }); if (bad.length) return bad[0].focus();
      var line = function (k, n) { var v = form.elements[n].value.trim(); return v ? k + ': ' + v + '\n' : ''; };
      var body = form.message.value.trim() + '\n\n' + line('Name', 'name') + line('Email', 'email') + line('Phone', 'phone') + line('Destination', 'destination') + line('Trip dates', 'dates');
      location.href = 'mailto:info@islandrv.ca?subject=' + encodeURIComponent(form.elements.type.value) + '&body=' + encodeURIComponent(body);
      form.querySelector('.form-msg').textContent = 'Your email app should open with the message ready to send. If it doesn’t, write to info@islandrv.ca.';
    });
  }
})();
