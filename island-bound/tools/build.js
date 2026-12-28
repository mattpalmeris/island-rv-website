/* Builds the pages Google reads: guides/*.html, sitemap.xml and the guide links on the home page.
 * Run after changing places, campsites, dump stations or trips:  node tools/build.js
 * Moving to a new web address? Change BASE, run it, then resubmit sitemap.xml in Google Search Console. */
'use strict';
const BASE = 'https://mattpalmeris.github.io/island-rv-website/island-bound/', CHECKED = '27 December 2026', DATE = '2026-12-27';
const V = '17'; // raise this when css, js or logos change, so browsers fetch the new ones
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
global.window = {}; global.localStorage = { getItem: () => null, setItem: () => {} };
['places', 'campsites', 'ideas', 'rv', 'partners', 'routes', 'legs'].forEach(f => require(path.join(ROOT, 'js', f + '.js')));
const { PLACES, LEGS, DUMPS, IDEAS, STAYS, CAMP_KINDS, RV_FIT, PARTNERS, partnerLink } = window;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const find = id => PLACES.find(p => p.id === id), plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const hours = min => { let m = Math.round(min / 5) * 5; const h = Math.floor(m / 60); m %= 60; return [h ? h + ' h' : '', m || !h ? m + ' min' : ''].filter(Boolean).join(' '); };
const drive = (a, b) => { const l = LEGS.get(a, b); return `${l.km} km, about ${hours(l.min)}`; };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const lower = s => s.charAt(0).toLowerCase() + s.slice(1), page = id => id + '-camping.html';
const all = [], seen = {}; PLACES.forEach(p => p.camps.forEach(c => { if (!seen[c.name]) { seen[c.name] = 1; all.push({ c, p }); } }));

// What a local would tell you. One per area, not covered by the lists.
const KNOW = {
  'tofino': 'Highway 4 is the only road in. It has hills, tight curves and the odd closure, so check DriveBC before you leave and allow extra time in an RV. Summer sites go early, so book the campground before you plan the rest.',
  'ucluelet': 'You take the same Highway 4 as for Tofino, then turn left instead of right at the junction. If Tofino is full, stay here and drive up for the day.',
  'parksville': 'This is an easy first or last night, since it’s close to the Nanaimo ferries. Look up a tide table before you go: the beach is at its best at low tide.',
  'sproat-lake': 'Port Alberni is the last good place to fill up on fuel and groceries before the west coast. The city also has a free dump station, which makes it a natural stop on the way out or back.',
  'comox-valley': 'There’s no public dump station in the valley, so use your campground’s or the one at Miracle Beach. The ferry from Comox goes to Powell River on the mainland.',
  'campbell-river': 'Most of the recreation sites west of town are on gravel logging roads. Drive with your lights on, give trucks the road, and download your map first because cell service runs out.',
  'strathcona': 'There are no stores or fuel at the Buttle Lake campgrounds. Fill up in Campbell River or Gold River first.',
  'lake-cowichan': 'The paved road from here to Port Renfrew links up with Highway 14, so you can loop around the south end of the Island. It’s narrow and winding with few services.',
  'victoria': 'Goldstream is the pick for big trees, and SMONEĆTEN is handy for an early sailing from Swartz Bay. Neither is downtown, so plan on driving or taking the bus into the city.',
  'sooke': 'Highway 14 gets narrow and winding past Sooke. Fuel up in town, because there’s little between here and Port Renfrew.',
  'port-renfrew': 'Botanical Beach is only worth it at low tide, so plan your day around the tide table. Cell service is poor, and it’s smart to arrive with fuel.',
  'telegraph-cove': 'The orca season runs roughly from early summer to early fall. The village is tiny, so buy groceries in Port McNeill or Campbell River.',
  'nanaimo': 'Ferries from the mainland land at Departure Bay and Duke Point, both in town, so this is a natural first or last night. The Nanaimo Lakes sites are behind a gate that’s open 8 am to 8 pm, so don’t arrive late.',
  'gulf-islands': 'You need a ferry for every island. For Salt Spring, use Crofton if you’re coming from the north, or Swartz Bay if you’re coming from Victoria. Our drive times use Crofton and leave out the wait. There are few campsites, so book before you get on the boat.',
  'bamfield': 'The road from Port Alberni got a chip-seal surface in 2023, but it’s still an active industrial road with a 60 km/h limit. Drive with your lights on, give trucks room, and fill up in Port Alberni first.',
  'gold-river': 'The road is paved as far as Gold River. Past the village, the routes to Tahsis and the inlet campgrounds are mostly gravel, so check your rental agreement and fill up before you go.',
  'port-hardy': 'San Josef Bay and Cape Scott are out past the end of the pavement, on active logging roads. Check your rental agreement first: many don’t allow gravel roads.'
};
const HEAD = { 'strathcona': 'Strathcona Park', 'comox-valley': 'the Comox Valley', 'gulf-islands': 'the Gulf Islands' };
const called = p => HEAD[p.id] || p.name;

const nav = `<header class="top">
  <a class="brand" href="../index.html"><img src="../logo/wide.svg?v=${V}" alt="Vancouver Island Bound" width="623" height="145"></a>
  <nav aria-label="Main"><a class="wide" href="../index.html#map">Map</a><a class="wide" href="../index.html#camps">Campgrounds</a><a class="wide" href="index.html">Guides</a><a class="wide" href="../index.html#rent">Need an RV?</a><details class="menu"><summary>Menu</summary><div><a href="../index.html#map">Map</a><a href="../index.html#camps">Campgrounds</a><a href="../index.html#ideas">Trip ideas</a><a href="index.html">Guides</a><a href="../index.html#dumps">Dump stations</a><a href="../index.html#rent">Need an RV?</a></div></details><a class="cart" href="../index.html#plan">My trip</a></nav>
</header>`;
const foot = `<footer><div class="in"><img class="mark" src="../logo/main-white.svg?v=${V}" alt="Vancouver Island Bound" width="395" height="219"><div><p class="big">Vancouver Island, one stop at a time</p><p class="flinks"><a href="../index.html#camps">Campgrounds</a><a href="index.html">Guides</a><a href="../index.html#dumps">Dump stations</a><a href="../index.html#rent">Need an RV?</a></p><p>Campground lists checked ${CHECKED}. Always confirm with the campground. Contains information licensed under the <a href="https://www2.gov.bc.ca/gov/content/data/open-data/open-government-licence-bc">Open Government Licence – British Columbia</a>. Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors.</p></div></div></footer>`;
const promo = spot => `<section class="promo"><span class="tag">Sponsored</span><h2>Need an RV for the trip?</h2><p>${esc(PARTNERS[0].name)} rents campervans, motorhomes and travel trailers from the Nanaimo area, and can deliver a trailer to many campgrounds. ${esc(PARTNERS[0].about)}</p><p class="do-now">${PARTNERS[0].kinds.map(k => `<a class="btn" href="${esc(partnerLink(k.url, spot))}" rel="sponsored noopener" target="_blank">${esc(k.name)}</a>`).join('')}</p></section>`;
const made = [];
// On phones each row becomes a card, so every cell carries its column name
const cards = html => html.replace(/<table>([\s\S]*?)<\/table>/g, t => { const heads = [...t.matchAll(/<th>(.*?)<\/th>/g)].map(m => m[1]); return t.replace(/<tr>(<td>[\s\S]*?)<\/tr>/g, r => { let i = 0; return r.replace(/<td>/g, () => `<td data-l="${heads[i++]}">`); }); });
function write(file, o) {
  o.body = cards(o.body);
  const url = BASE + 'guides/' + (file === 'index.html' ? '' : file), img = BASE + 'share/' + (o.share || 'island-bound') + '.jpg';
  const crumbs = [{ n: 'Vancouver Island Bound', u: BASE }].concat(file === 'index.html' ? [] : [{ n: 'Guides', u: BASE + 'guides/' }], [{ n: o.crumb, u: url }]);
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', '@id': url, url, name: o.title, description: o.desc, inLanguage: 'en-CA', dateModified: DATE, primaryImageOfPage: img, isPartOf: { '@type': 'WebSite', '@id': BASE + '#site', name: 'Vancouver Island Bound', url: BASE }, publisher: { '@type': 'Organization', '@id': BASE + '#org', name: 'Vancouver Island Bound', logo: BASE + 'logo/icon-512.png' } }, { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.n, item: c.u })) }].concat(o.ld || []) };
  if (o.title.length > 62 || o.desc.length > 160) console.log('LONG', file, o.title.length, o.desc.length);
  fs.writeFileSync(path.join(ROOT, 'guides', file), `<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#faf7ef">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="icon" href="../logo/icon.svg?v=${V}" type="image/svg+xml">
<link rel="apple-touch-icon" href="../logo/icon-512.png?v=${V}">
<link rel="manifest" href="../manifest.webmanifest">
<link rel="preload" href="../fonts/caprasimo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../fonts/cabin.woff2" as="font" type="font/woff2" crossorigin>
<meta property="og:type" content="article">
<meta property="og:site_name" content="Vancouver Island Bound">
<meta property="og:locale" content="en_CA">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="../css/site.min.css?v=${V}">
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body class="guide">
${nav}
<main><div class="in">
<p class="crumbs">${crumbs.slice(0, -1).map((c, i) => `<a href="${i ? 'index.html' : '../index.html'}">${c.n}</a> / `).join('')}${esc(o.crumb)}</p>
${o.body}
</div></main>
${foot}
</body>
</html>
`);
  made.push({ url, file, name: o.link || o.crumb, img });
}
const pics = s => `../${s.replace('photos/', 'photos/mid/')} 640w, ../${s} 1000w`;
const camp = c => c.name.replace(/^(Lake Helen|Mr\.)/, '$1');
const table = (rows, area) => `<div class="scroll"><table><thead><tr><th>Campground</th>${area ? '<th>Area</th>' : ''}<th>Sites</th><th>Good to know</th></tr></thead><tbody>${rows.map(({ c, p }) => `<tr><td><a href="${esc(c.url)}" rel="noopener">${esc(camp(c))}</a></td>${area ? `<td><a href="${page(p.id)}">${esc(p.name)}</a></td>` : ''}<td>${c.sites || 'Ask'}</td><td>${esc([c.tents && !c.tentOnly ? c.tents + '.' : '', !c.more && c.hookups ? c.hookups + '.' : '', c.note].filter(Boolean).join(' '))}</td></tr>`).join('')}</tbody></table></div>`;
const items = (name, rows) => ({ '@type': 'ItemList', name, numberOfItems: rows.length, itemListElement: rows.map(({ c }, i) => ({ '@type': 'ListItem', position: i + 1, item: Object.assign({ '@type': 'Campground', name: c.name, url: c.url }, c.lngLat ? { geo: { '@type': 'GeoCoordinates', latitude: c.lngLat[1], longitude: c.lngLat[0] } } : {}) })) });
fs.mkdirSync(path.join(ROOT, 'guides'), { recursive: true });
fs.readdirSync(path.join(ROOT, 'guides')).forEach(f => fs.unlinkSync(path.join(ROOT, 'guides', f)));

/* ----- One page for each camping area ----- */
PLACES.forEach(p => {
  const rows = p.camps.map(c => ({ c, p })), tents = rows.filter(r => r.c.tentOnly), drive_in = rows.filter(r => !r.c.tentOnly);
  const groups = [['RV parks and private campgrounds', r => r.c.kind === 'other'], ['Provincial and national park campgrounds', r => /parks|national/.test(r.c.kind)], ['Recreation sites and Mosaic campsites', r => /rec|mosaic/.test(r.c.kind)]].map(g => [g[0], drive_in.filter(g[1])]).filter(g => g[1].length);
  const full = drive_in.filter(r => /Full/.test(r.c.hookups || '')).map(r => r.c.name), dumps = DUMPS.filter(d => d.area === p.id), pic = p.photos[0];
  const next = PLACES.filter(x => x !== p).map(x => ({ x, l: LEGS.get(p.id, x.id) })).sort((a, b) => a.l.km - b.l.km).slice(0, 4), trips = IDEAS.filter(t => t.stops.some(s => s[0] === p.id));
  const starts = ['nanaimo', 'victoria', 'comox-valley'].filter(s => s !== p.id), n = called(p);
  write(page(p.id), {
    title: `${p.name} RV Parks and Campgrounds: ${rows.length} Places to Camp`, crumb: p.name, link: p.name, share: p.id,
    desc: `Compare ${rows.length} campgrounds near ${n}: ${full.length ? 'full-hookup RV parks, ' : ''}provincial parks, ${tents.length ? 'tent-only sites, ' : ''}dump stations, drive times and things to do.`.slice(0, 160),
    ld: [items(`Campgrounds near ${n}`, rows)],
    body: `<h1>Camping and RV parks near ${esc(n)}</h1>
<p class="lead">${esc(p.blurb)}</p>
<p class="do-now"><a class="btn main" href="../index.html#add-${p.id}">Add ${esc(p.name)} to my trip</a><a class="btn" href="../index.html#map">See it on the map</a></p>
<img class="hero" src="../${esc(pic.src)}" srcset="${pics(pic.src)}" sizes="(max-width: 1000px) 94vw, 960px" alt="${esc(pic.alt)}" width="1000" height="440" fetchpriority="high">
<p class="credit">${esc(pic.caption)}. Photo: <a href="${esc(pic.page)}" rel="noopener">${esc(pic.by)}</a>, ${esc(pic.license)}</p>
<dl class="facts">${starts.map(s => `<div><dt>From ${esc(LEGS.name(s))}</dt><dd>${drive(s, p.id).replace(', about ', '<br>')}</dd></div>`).join('')}<div><dt>Places to camp</dt><dd>${rows.length}</dd></div><div><dt>Full hookups</dt><dd>${full.length ? plural(full.length, 'campground') : 'None listed'}</dd></div></dl>
<h2>Before you go</h2>
<p>${esc(KNOW[p.id])}</p>
${full.length ? `<p>For power, water and sewer at your site, look at ${esc(list(full))}.</p>` : `<p>We haven’t found a campground here with full hookups, so arrive with full water and empty tanks.</p>`}
<h2>Where to camp near ${esc(n)}</h2>
${groups.map(g => `<h3>${g[0]}</h3>${table(g[1])}`).join('')}
${tents.length ? `<h3>Tent-only sites</h3><p>You walk, hike or boat in to these, so leave the RV behind.</p>${table(tents)}` : ''}
<h2>Dump stations near ${esc(n)}</h2>
${dumps.length ? `<ul>${dumps.map(d => `<li><a href="${esc(d.link)}" rel="noopener">${esc(d.name)}</a>: ${esc(lower(d.cost))}. ${esc(d.where)}.${d.ok ? ' ' + esc(d.when) + '.' : ' Reported by RVers, so call first.'}</li>`).join('')}</ul>` : `<p>We haven’t confirmed one here. Ask your campground, or plan a stop at one of the <a href="rv-dump-stations.html">dump stations on the Island</a>.</p>`}
<h2>Things to do in ${esc(n)}</h2>
<ul>${p.todo.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
<h2>Where to go next</h2>
<ul>${next.map(({ x, l }) => `<li><a href="${page(x.id)}">${esc(x.name)}</a>: ${l.km} km, about ${hours(l.min)}. ${esc(x.tagline)}</li>`).join('')}</ul>
${trips.length ? `<p>${esc(p.name)} is a stop on ${list(trips.map(t => `<a href="vancouver-island-rv-itinerary.html#${t.name.toLowerCase().replace(/\W+/g, '-')}">${esc(t.name)}</a>`))}.</p>` : ''}
${promo('guide-' + p.id)}`
  });
});

/* ----- Itineraries ----- */
const trips = IDEAS.map(t => { let at = t.start, day = 1; const st = t.stops.map(s => { const l = LEGS.get(at, s[0]), o = { p: find(s[0]), nights: s[1], camp: s[2], why: s[3], by: STAYS[s[4]], l, from: day }; at = s[0]; day += s[1]; return o; }), home = LEGS.get(at, t.start); return { t, st, home, nights: day - 1, km: st.reduce((a, s) => a + s.l.km, home.km), min: st.reduce((a, s) => a + s.l.min, home.min), id: t.name.toLowerCase().replace(/\W+/g, '-') }; });
const code = x => 'trip-' + x.t.start[0] + '1-' + x.t.stops.map(s => String.fromCharCode(97 + PLACES.findIndex(p => p.id === s[0])) + s[1]).join('');
write('vancouver-island-rv-itinerary.html', {
  title: `Vancouver Island RV Itinerary: ${trips.length} Routes, ${Math.min(...trips.map(x => x.nights))} to ${Math.max(...trips.map(x => x.nights))} Nights`, crumb: 'RV itineraries', link: 'Vancouver Island RV itineraries', share: 'tofino',
  desc: `${trips.length} Vancouver Island RV itineraries with drive times and the campgrounds real campers recommend at each stop. Open one in the planner and change it.`,
  ld: trips.map(x => ({ '@type': 'TouristTrip', name: x.t.name + ', Vancouver Island', description: x.t.line, itinerary: { '@type': 'ItemList', itemListElement: x.st.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Place', name: s.p.name, geo: { '@type': 'GeoCoordinates', latitude: s.p.lngLat[1], longitude: s.p.lngLat[0] } } })) } })),
  body: `<h1>Vancouver Island RV itineraries</h1>
<p class="lead">${trips.length} routes that work well in an RV, from ${Math.min(...trips.map(x => x.nights))} to ${Math.max(...trips.map(x => x.nights))} nights. Each stop has a campground that other campers recommend, with a link to their trip report. Open a route in the planner to change it.</p>
<div class="scroll"><table><thead><tr><th>Route</th><th>Nights</th><th>Distance</th><th>Driving</th><th>Stops</th></tr></thead><tbody>${trips.map(x => `<tr><td><a href="#${x.id}">${esc(x.t.name)}</a></td><td>${x.nights}</td><td>${x.km.toLocaleString('en-CA')} km</td><td>${hours(x.min)}</td><td>${x.st.map(s => esc(s.p.name)).join(', ')}</td></tr>`).join('')}</tbody></table></div>
${trips.map(x => `<h2 id="${x.id}">${esc(x.t.name)}: ${x.nights} nights from ${esc(LEGS.name(x.t.start))}</h2>
<p>${esc(x.t.line)}</p><img class="hero" src="../${x.t.photo}" srcset="${pics(x.t.photo)}" sizes="(max-width: 1000px) 94vw, 960px" alt="${esc(x.t.alt)}" loading="lazy" width="1000" height="440">
${x.st.map(s => { const pick = s.p.camps.find(c => c.name === s.camp); if (!pick) throw new Error('No campground called ' + s.camp); const top = s.p.camps.filter(c => !c.more && !c.tentOnly && c !== pick).slice(0, 2).map(c => c.name); return `<h3>${s.nights === 1 ? 'Night ' + s.from : 'Nights ' + s.from + ' to ' + (s.from + s.nights - 1)}: <a href="${page(s.p.id)}">${esc(s.p.name)}</a></h3><p>${s.l.km ? `Drive ${s.l.km} km, about ${hours(s.l.min)}. ` : ''}${esc(s.p.todo.slice(0, 2).join('. '))}.</p><p><b>Where to camp:</b> <a href="${esc(pick.url)}" rel="noopener">${esc(pick.name)}</a>. ${esc(s.why)} <a href="${esc(s.by[1])}" rel="noopener">${esc(s.by[0])}</a>.${top.length ? ` Also nearby: ${esc(top.join(' and '))}.` : ''}</p>`; }).join('')}
<p>The drive back to ${esc(LEGS.name(x.t.start))} is ${x.home.km} km, about ${hours(x.home.min)}.</p>
<p class="do-now"><a class="btn main" href="../index.html#idea-${x.id}">Open this trip in the planner</a></p>`).join('')}
<h2>Planning notes</h2>
<ul><li>Drive times are for a car, without traffic or stops. Allow more in an RV, most of all on Highway 4 to Tofino and Highway 14 past Sooke.</li><li>Reserve the ferry with your full length, including bike racks and hitches.</li><li>Book campgrounds for July and August as early as you can.</li><li>Plan tank stops with the <a href="rv-dump-stations.html">list of dump stations</a>, and check <a href="rv-length-limits.html">RV length limits</a> before you book.</li></ul>
${promo('guide-itinerary')}`
});

/* ----- Dump stations ----- */
const ok = DUMPS.filter(d => d.ok), maybe = DUMPS.filter(d => !d.ok), rowD = d => `<tr><td><a href="${esc(d.link)}" rel="noopener">${esc(d.name)}</a></td><td><a href="${page(d.area)}">${esc(find(d.area).name)}</a></td><td>${esc(d.cost)}</td><td>${esc([d.where, d.when].filter(Boolean).join('. '))}</td></tr>`;
const tableD = r => `<div class="scroll"><table><thead><tr><th>Dump station</th><th>Area</th><th>Cost</th><th>Where and when</th></tr></thead><tbody>${r.map(rowD).join('')}</tbody></table></div>`;
write('rv-dump-stations.html', {
  title: 'RV Dump Stations on Vancouver Island: Locations and Fees', crumb: 'Dump stations', link: 'RV dump stations', share: 'island-bound',
  desc: `${DUMPS.length} RV dump stations (sani-dumps) on Vancouver Island, from Victoria to Port Hardy, with locations, fees and seasons. ${ok.length} confirmed with the operator.`,
  body: `<h1>RV dump stations on Vancouver Island</h1>
<p class="lead">Where to empty your grey and black tanks, also called sani-dumps. We checked ${ok.length} of these on the operator’s own page in December 2026. The rest are reports from other RVers, so call before you count on them.</p>
<h2>Confirmed with the operator</h2>${tableD(ok)}
<h2>Reported by RVers</h2>${tableD(maybe)}
<h2>Closed or not available</h2>
<ul><li>Comox Valley: Cumberland told the regional district in 2024 that it would close its dump station, and there’s no public replacement yet. Use Miracle Beach or your campground. <a href="https://comoxvalleyrd.ca/sanidumps" rel="noopener">Regional district update</a></li><li>Port Alberni, Canadian Tire: listed by the city as out of service in September 2026. Use 4th Avenue and Napier Street instead.</li></ul>
<h2>Tips for emptying your tanks</h2>
<ul><li>Provincial park dump stations cost $5, and several close for the winter.</li><li>Many private RV parks have one for their own guests. Some let others use it for a fee.</li><li>Empty the black tank first, then use the grey water to rinse the hose.</li><li>Rinse taps at dump stations often aren’t drinking water. Fill your fresh tank somewhere else unless a sign says it’s safe.</li><li>Never empty tanks on the ground or into a storm drain.</li></ul>
${promo('guide-dump-stations')}`
});

/* ----- Tents, parks, length ----- */
const tentRows = all.filter(r => r.c.tentOnly), mixed = all.filter(r => r.c.tents && !r.c.tentOnly), by = k => tentRows.filter(r => r.c.access === k);
write('tent-only-camping.html', {
  title: 'Tent-Only Camping on Vancouver Island: Walk-In and Boat-In', crumb: 'Tent-only camping', share: 'port-hardy',
  desc: `${tentRows.length} tent-only places to camp on Vancouver Island and the Gulf Islands: walk-in, hike-in, foot-ferry and boat-in sites, plus campgrounds with tent areas.`,
  ld: [items('Tent-only camping on Vancouver Island', tentRows)],
  body: `<h1>Tent-only camping on Vancouver Island</h1>
<p class="lead">${tentRows.length} places with no RVs or generators next door, from an easy stroll from the car to a multi-day hike. Another ${mixed.length} campgrounds take RVs but keep some sites for tents.</p>
<h2>A short walk from the car</h2>${table(by('walk'), 1)}
<h2>By foot ferry</h2><p>Leave the car behind and carry your gear on. Good for a first car-free trip.</p>${table(by('ferry'), 1)}
<h2>Hike in</h2><p>Many of these need a backcountry permit, which you can buy from <a href="https://camping.bcparks.ca/" rel="noopener">BC Parks</a>. A permit usually doesn’t hold a site for you.</p>${table(by('hike'), 1)}
<h2>By boat or kayak</h2>${table(by('boat'), 1)}
<h2>Campgrounds with tent areas</h2>${table(mixed, 1)}
<p class="do-now"><a class="btn main" href="../index.html#camps">Filter tent sites on the map</a></p>`
});
const parks = all.filter(r => /parks|national/.test(r.c.kind) && !r.c.tentOnly);
write('provincial-park-campgrounds.html', {
  title: `Vancouver Island Provincial Park Campgrounds: Full List`, crumb: 'Provincial park campgrounds', share: 'strathcona',
  desc: `All ${parks.length} provincial and national park campgrounds with vehicle sites on Vancouver Island and nearby islands, with site counts and booking links.`,
  ld: [items('Park campgrounds on Vancouver Island', parks)],
  body: `<h1>Provincial and national park campgrounds on Vancouver Island</h1>
<p class="lead">${parks.length} park campgrounds you can drive to, from Goldstream near Victoria to Schoen Lake in the north. Most have no hookups, so arrive with water on board and empty tanks.</p>
${table(parks, 1)}
<h2>How booking works</h2>
<ul><li>Book provincial parks at <a href="https://camping.bcparks.ca/" rel="noopener">camping.bcparks.ca</a>, and national parks at <a href="https://reservation.pc.gc.ca/" rel="noopener">reservation.pc.gc.ca</a>.</li><li>Many parks also have first come, first served sites, mostly outside the summer peak.</li><li>BC Parks adds a $20 fee per stay for people who don’t live in BC.</li><li>Sites vary in length, so check the one you’re booking against your RV. See <a href="rv-length-limits.html">RV length limits</a>.</li></ul>
<p>For hike-in and boat-in park camping, see <a href="tent-only-camping.html">tent-only camping</a>.</p>
${promo('guide-parks')}`
});
const fit = Object.keys(RV_FIT).map(n => Object.assign({ v: RV_FIT[n] }, all.find(r => r.c.name === n))).filter(r => r.c), rowF = r => `<li><a href="${esc(r.c.url)}" rel="noopener">${esc(r.c.name)}</a>, <a href="${page(r.p.id)}">${esc(r.p.name)}</a></li>`;
write('rv-length-limits.html', {
  title: 'RV Length Limits at Vancouver Island Campgrounds', crumb: 'RV length limits', share: 'campbell-river',
  desc: 'Which Vancouver Island campgrounds take big RVs, which only suit vans, and how to check a site before you book. Includes ferry length tips.',
  body: `<h1>RV length limits on Vancouver Island</h1>
<p class="lead">Few campgrounds publish one limit for the whole place, because each site is different. Here’s what is published, and how to check the rest.</p>
<h2>Listed as fine for RVs of any size</h2><p>Described that way by the campground or the province. Confirm if you’re over 30 feet.</p><ul>${fit.filter(r => r.v === 'all').map(rowF).join('')}</ul>
<h2>Published limits</h2><ul>${fit.filter(r => typeof r.v === 'number').sort((a, b) => b.v - a.v).map(r => `<li><a href="${esc(r.c.url)}" rel="noopener">${esc(r.c.name)}</a>, <a href="${page(r.p.id)}">${esc(r.p.name)}</a>: some sites take up to ${r.v} feet${r.c.name === 'Caycuse' ? ', but many only fit a van' : ''}</li>`).join('')}</ul>
<h2>Best for vans and small trailers</h2><ul>${fit.filter(r => r.v === 'small').map(rowF).join('')}</ul>
<h2>Not suitable for motorhomes or trailers</h2><ul>${fit.filter(r => r.v === 'none').map(rowF).join('')}</ul>
<h2>How to check a site</h2>
<ol><li>Measure your full length, with the hitch, bike rack and tow vehicle.</li><li>For provincial parks, enter your equipment on the <a href="https://camping.bcparks.ca/" rel="noopener">booking site</a> and look at the details of each site.</li><li>For private parks, call and ask about the turns and trees as well as the pad.</li><li>For recreation sites, ask about the road in. Many are on gravel.</li><li>Give BC Ferries the same full length. An overlength vehicle that isn’t booked that way can miss the sailing.</li></ol>
<p class="do-now"><a class="btn main" href="../index.html#camps">Check my RV against every campground</a></p>
${promo('guide-length')}`
});

/* ----- The list of guides ----- */
const topics = made.filter(m => !/-camping\.html$/.test(m.file) || m.file === 'tent-only-camping.html'), areas = made.filter(m => !topics.includes(m));
const links = (a, pre) => `<ul class="guide-links">${a.map(m => `<li><a href="${pre}${m.file}">${esc(m.name)}</a></li>`).join('')}</ul>`;
write('index.html', {
  title: 'Camping and RV Guides | Vancouver Island Bound', crumb: 'Guides', link: 'All guides',
  desc: `Guides to camping and RV trips on Vancouver Island: ${areas.length} areas, ready-made itineraries, dump stations, RV length limits, park campgrounds and tent sites.`,
  body: `<h1>Vancouver Island camping and RV guides</h1><p class="lead">Every campground on our map, sorted by area and by what you need.</p><h2>Plan the trip</h2>${links(topics, '')}<h2>Camping by area</h2>${links(areas, '')}${promo('guides')}`
});

/* ----- Home page links and the sitemap ----- */
const home = path.join(ROOT, 'index.html'); let h = fs.readFileSync(home, 'utf8');
const old = (h.match(/rel="canonical" href="([^"]*)"/) || [])[1]; h = h.split(old).join(BASE);
h = h.replace(/<!-- guides:start -->[\s\S]*?<!-- guides:end -->/, `<!-- guides:start -->
  <section id="guides" class="band b2 guides" aria-labelledby="guides-h">
    <details><summary><h2 id="guides-h">Vancouver Island camping guides</h2><span>${topics.length + areas.length} guides</span></summary><div class="in">
      <h3>Plan the trip</h3>
      ${links(topics, 'guides/')}
      <h3>Camping by area</h3>
      ${links(areas, 'guides/')}
    </div></details>
  </section>
  <!-- guides:end -->`);
// The heading and the list of areas, in the page itself, so they show at once and search engines can read them. map.js draws over them.
h = h.replace(/<!-- map:start -->[\s\S]*?<!-- map:end -->/, `<!-- map:start --><div class="irvm-head"><h1 class="irvm-title">Vancouver Island, one stop at a time</h1><p class="irvm-lede">Plan your Vancouver Island RV trip. Pick a place, ride along, then choose a campground and add it.</p></div><div class="irvm-frame"><div class="irvm-panel"><div class="irvm-view"><div class="irvm-listhead"><h2>Camping areas</h2></div>${window.REGIONS.map(r => `<h3 class="irvm-region">${esc(r.name)}</h3><ul class="irvm-list">${r.areas.map(id => { const p = find(id); return `<li><a class="irvm-item" href="guides/${page(id)}"><span><b>${esc(p.name)}</b><span>${esc(p.tagline)}</span></span></a></li>`; }).join('')}</ul>`).join('')}</div></div><div class="irvm-stage"><p class="irvm-status">Loading the map…</p></div></div><!-- map:end -->`);
h = h.replace(/((?:src|href)="(?:css|js|logo)\/[^"?]+\.(?:css|js|svg|png))(?:\?v=\w+)?"/g, `$1?v=${V}"`);
fs.writeFileSync(home, h);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[{ url: BASE, img: BASE + 'share/island-bound.jpg' }].concat(made).map(m => `  <url><loc>${m.url}</loc><lastmod>${DATE}</lastmod><image:image><image:loc>${m.img}</image:loc></image:image></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(made.length, 'guides;', all.length, 'campgrounds');

/* ----- One small script and stylesheet, made from js/ and css/. Edit those, never the .min files. Needs: npm i esbuild ----- */
let esbuild; for (const at of ['esbuild', path.join(ROOT, 'node_modules/esbuild'), '/home/claude/lib/node_modules/esbuild']) { try { esbuild = require(at); break; } catch (e) { /* try the next place */ } }
if (!esbuild) throw new Error('Run "npm i esbuild" first, or the live site keeps the old scripts and styles');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), size = {};
const small = (out, files, loader) => { const code = esbuild.transformSync(files.map(read).join('\n;\n'.slice(loader === 'css' ? 2 : 0)), { loader, minify: true, charset: 'utf8', target: loader === 'css' ? ['chrome111', 'safari16', 'firefox113'] : 'es2020' }).code; fs.writeFileSync(path.join(ROOT, out), code); size[out] = Math.round(code.length / 1024) + ' KB'; };
small('js/app.min.js', ['places', 'campsites', 'ideas', 'rv', 'alerts', 'partners', 'routes', 'legs', 'strait', 'van', 'map', 'trip', 'extras'].map(f => `js/${f}.js`), 'js');
small('css/app.min.css', ['css/map.css', 'css/site.css'], 'css');
small('css/site.min.css', ['css/site.css'], 'css');
console.log(size);
