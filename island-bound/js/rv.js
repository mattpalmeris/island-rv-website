/* The visitor's RV: does it fit a campground, and where can it empty its tanks?
 *
 * FIT holds only what a campground, the province or its operator has published:
 *   a number   the longest site, in feet
 *   'all'      described as taking any size of RV
 *   'small'    described as better for small RVs, or not suitable for large ones
 *   'none'     described as not suitable for motorhomes or trailers
 * Anything not listed shows as "ask". To add one, put the campground's name and its longest site in feet here.
 */
(function () {
  'use strict';
  var FIT = {
    'Caycuse': 34, 'Pedder Bay RV Resort': 59, 'Alder Bay RV Park': 'all', 'Moutcha Bay Resort': 'all', 'Ucluelet Campground': 42, 'Riverbend Resort': 45, 'Van Isle Cowichan RV Park': 45, 'Tsawaak RV Resort': 'all', 'Pine Point': 'all', 'Maple Grove': 'all', 'Lizard Lake Recreation Site': 'all', 'Fairy Lake Recreation Site': 'all',
    'Gosling Lake': 'small', 'Gosling Lake North': 'small', 'Dogwood Bay': 'small', 'Burnt Beach': 'small', 'Big Bay': 'small', 'Smelt Bay Park': 'small',
    'Arden Creek': 'none', 'Stella Bay': 'none', 'McCreight Lake': 'none', 'Brittany Bay': 'none'
  };
  window.RV_FIT = FIT;
  var SMALL = 21, KEY = 'island-bound-rv'; // "small" isn't defined by the province. 21 ft is our cut-off: vans, truck campers and the shortest trailers.

  /* Dump stations. ok: confirmed on the operator's own page in December 2026. The rest are older reports from RVers. */
  window.DUMPS = [
    { name: 'Rathtrevor Beach Park', area: 'parksville', lngLat: [-124.26199, 49.32257], cost: '$5', when: 'Open all year', where: 'On the main park road, across from the group campground', url: 'https://bcparks.ca/rathtrevor-beach-park/', ok: true },
    { name: 'Goldstream Park', area: 'victoria', lngLat: [-123.55508, 48.47185], cost: '$5', when: 'Main camping season', where: 'In the main campground', url: 'https://bcparks.ca/goldstream-park/', ok: true },
    { name: 'French Beach Park', area: 'sooke', lngLat: [-123.94263, 48.39273], cost: '$5', when: 'Closed in winter', where: 'Beside Highway 14, west of the park entrance', url: 'https://bcparks.ca/french-beach-park/', ok: true },
    { name: 'Miracle Beach Park', area: 'comox-valley', lngLat: [-125.09807, 49.84796], cost: '$5', when: 'Camping season', where: 'In the park. The Comox Valley has no public dump station in town', url: 'https://bcparks.ca/miracle-beach-park/', ok: true },
    { name: 'Elk Falls Park, Quinsam campground', area: 'campbell-river', lngLat: [-125.30699, 50.03775], cost: '$5', when: 'Closed in winter', where: 'In the campground', url: 'https://bcparks.ca/elk-falls-park/', ok: true },
    { name: 'Port Alberni', area: 'sproat-lake', lngLat: [-124.80612, 49.24019], cost: 'Free', when: 'Open all year', where: '4th Avenue and Napier Street, by Dry Creek Park', url: 'https://www.portalberni.ca/sani-dump-stations', ok: true },
    { name: 'Lake Cowichan', area: 'lake-cowichan', cost: 'By donation', where: 'South Shore Road, by the arena', find: 'Lake Cowichan sani dump South Shore Road' },
    { name: 'Ucluelet Campground', area: 'ucluelet', cost: 'About $5', where: '260 Seaplane Base Road', find: 'Ucluelet Campground 260 Seaplane Base Road' },
    { name: 'Tofino Co-op gas station', area: 'tofino', cost: 'About $5', where: 'In Tofino', find: 'Tofino Co-op gas station' },
    { name: 'Green Point Campground', area: 'tofino', cost: 'Cost not known', where: 'In the national park campground, so ask if non-guests can use it', find: 'Green Point Campground Pacific Rim' },
    { name: 'Triangle RV Centre, Sidney', area: 'victoria', cost: 'About $10', where: '10299 McDonald Park Road, near the Swartz Bay ferry', find: 'Triangle RV Centre 10299 McDonald Park Road Sidney BC' },
    { name: 'Gold River', area: 'gold-river', cost: 'Cost not known', where: 'By the visitor centre, Highway 28 and Muchalat Drive', find: 'Gold River Visitor Centre Muchalat Drive' },
    { name: 'Sayward', area: 'telegraph-cove', cost: 'Cost not known', where: 'Village campground, by the municipal office', find: 'Sayward village campground' },
    { name: 'Port Hardy, Storey’s Beach', area: 'port-hardy', cost: 'Cost not known', where: 'At Storey’s Beach', find: 'Storeys Beach Port Hardy sani dump' }
  ];
  window.DUMPS.forEach(function (d) { d.link = d.url || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(d.find); });

  var rv = { type: '', len: 0 };
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.type === 'tent') rv = { type: 'tent', len: 0 }; else if (s && /^(van|motorhome|trailer)$/.test(s.type) && s.len >= 10 && s.len <= 60) rv = { type: s.type, len: Math.round(s.len) }; } catch (e) { /* nothing saved */ }
  window.MY_RV = {
    get: function () { return rv; },
    set: function (type, len) { rv = { type: type, len: type && type !== 'tent' ? Math.max(10, Math.min(60, Math.round(+len) || 20)) : 0 }; try { localStorage.setItem(KEY, JSON.stringify(rv)); } catch (e) { /* private window */ } },
    /* yes, no or ask, with the reason in words */
    fit: function (c) {
      if (!rv.type) return null;
      var f = FIT[c.name], L = rv.len + ' ft', how = { walk: 'walk in', hike: 'hike in', boat: 'boat in', ferry: 'foot ferry' }[c.access];
      if (rv.type === 'tent') {
        if (c.tentOnly) return { k: 'yes', t: 'Tents only, ' + how };
        if (c.tents) return { k: 'yes', t: c.tents };
        if (/^Crystal Cove/.test(c.name)) return { k: 'no', t: 'RVs only, no tents' };
        return c.kind === 'other' ? { k: 'ask', t: 'Ask if they take tents' } : { k: 'ask', t: 'Drive-in sites, shared with RVs' };
      }
      if (c.tentOnly) return { k: 'no', t: 'Tents only' };
      if (c.access === '4x4') return { k: 'no', t: 'Needs 4-wheel drive' };
      if (typeof f === 'number') return rv.len <= f ? { k: 'yes', t: 'Fits: some sites take ' + f + ' ft' } : { k: 'no', t: 'Too long: sites stop at ' + f + ' ft' };
      if (f === 'all') return { k: 'yes', t: 'Listed as fine for RVs. Confirm ' + L };
      if (f === 'small') return rv.len <= SMALL ? { k: 'yes', t: 'Suits small RVs like yours' } : { k: 'no', t: 'Best for small RVs, so ' + L + ' is likely too big' };
      if (f === 'none') return rv.type === 'van' && rv.len <= SMALL ? { k: 'ask', t: 'Not for motorhomes. Ask about your van' } : { k: 'no', t: 'Not suitable for motorhomes or trailers' };
      if (c.kind === 'parks') return { k: 'ask', t: 'Length varies by site. Enter ' + L + ' when you book' };
      return { k: 'ask', t: 'Ask if they have a site for ' + L };
    }
  };
})();
