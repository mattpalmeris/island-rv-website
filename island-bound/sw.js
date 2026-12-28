/* Island Bound offline: fresh pages when there's a signal, the last copy when there isn't. */
var NAME = 'island-bound-13', CORE = ['./', 'index.html', 'css/app.min.css', 'css/site.min.css', 'js/app.min.js', 'data/land.json', 'data/lakes.json', 'fonts/cabin.woff2', 'fonts/caprasimo.woff2', 'logo/wide.svg', 'logo/main-white.svg', 'logo/icon.svg', 'logo/road.svg', 'guides/index.html', 'guides/rv-dump-stations.html'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(NAME).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return /^island-bound-/.test(n) && n !== NAME; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url), ours = u.origin === location.origin && u.pathname.indexOf(new URL('./', location).pathname) === 0, lib = u.hostname === 'cdn.jsdelivr.net';
  if (e.request.method !== 'GET' || !(ours || lib)) return;
  var keep = function (r) { if (r.ok) { var copy = r.clone(); e.waitUntil(caches.open(NAME).then(function (c) { return c.put(e.request, copy); })); } return r; };
  if (lib || /\.(webp|woff2|jpg|png)$/.test(u.pathname)) e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request).then(keep); }));
  else e.respondWith(fetch(e.request).then(keep).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()); }); }));
});
