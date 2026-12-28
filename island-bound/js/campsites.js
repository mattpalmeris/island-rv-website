/* Every campground on the site beyond the hand-picked ones in places.js.
 * Sources, checked 27 December 2026:
 *   parks   BC Parks (bcparks.ca), vehicle sites
 *   rec     Recreation Sites and Trails BC, through the BC Geographic Warehouse
 *   national  Parks Canada (parks.canada.ca)
 *   mosaic  Mosaic Forest Management's campsite map and mosaiccampsites.com
 * Each row: [name, area id from places.js, longitude, latitude, sites, access, page, note, closed]
 *   access: rv = listed for motorhomes, car = 2-wheel drive or drive-in, 4x4 = 4-wheel drive
 *           tents only: walk = short walk in, hike = hike in, boat = by boat or kayak, ferry = island with a foot ferry, no cars
 *   closed: 1 = closed for safety or repairs when checked. Winter closures are not marked, as most places have one.
 * A row whose name matches a hand-picked campground only gives that one its place on the map.
 */
(function () {
  'use strict';
  var KINDS = {
    parks: { name: 'BC Parks', color: '#1c7a4d', page: function (s) { return 'https://bcparks.ca/' + s + '/'; } },
    national: { name: 'Parks Canada', color: '#c2185b', page: function (s) { return 'https://parks.canada.ca/pn-np/bc/' + s; } },
    rec: { name: 'Recreation site', color: '#7b3fa0', page: function (s) { return 'https://www.sitesandtrailsbc.ca/resource/REC' + s; } },
    mosaic: { name: 'Mosaic', color: '#d97a00', page: function (s) { return 'https://www.mosaiccampsites.com/book/' + s; } },
    other: { name: 'Private and community', color: '#12444f', page: function (s) { return s; } }
  };
  var ROWS = {
    parks: [
      ['Bamberton Park', 'victoria', -123.52678, 48.60592, 53, 'car', 'bamberton-park'],
      ['Goldstream Park', 'victoria', -123.55508, 48.47185, 150, 'car', 'goldstream-park'],
      ['Ruckle Park', 'gulf-islands', -123.38522, 48.78465, 8, 'car', 'ruckle-park', 'On Salt Spring Island, so you need a ferry.'],
      ['Montague Harbour Marine Park', 'gulf-islands', -123.40434, 48.9001, 16, 'car', 'montague-harbour-marine-park', 'On Galiano Island, so you need a ferry.'],
      ['French Beach Park', 'sooke', -123.94263, 48.39273, 69, 'car', 'french-beach-park'],
      ['Juan de Fuca Park', 'sooke', -124.25393, 48.48058, 99, 'car', 'juan-de-fuca-park', 'Vehicle camping is only in part of this long park. Check which campground you’re booking.'],
      ['Stoltz Pool', 'lake-cowichan', -123.91743, 48.78025, 39, 'car', 'cowichan-river-park'],
      ['Gordon Bay Park', 'lake-cowichan', -124.19832, 48.83432, 126, 'car', 'gordon-bay-park'],
      ['Rathtrevor Beach Provincial Park', 'parksville', -124.26199, 49.32257, 225, 'car', 'rathtrevor-beach-park'],
      ['Little Qualicum Falls Park', 'parksville', -124.59867, 49.2934, 96, 'car', 'little-qualicum-falls-park'],
      ['Englishman River Falls Park', 'parksville', -124.35168, 49.24728, 104, 'car', 'englishman-river-falls-park'],
      ['Sproat Lake Park', 'sproat-lake', -124.92817, 49.29719, 57, 'car', 'sproat-lake-park'],
      ['Stamp River Park', 'sproat-lake', -124.93084, 49.34291, 23, 'car', 'stamp-river-park'],
      ['Miracle Beach Provincial Park', 'comox-valley', -125.09807, 49.84796, 198, 'car', 'miracle-beach-park'],
      ['Kin Beach Park', 'comox-valley', -124.89743, 49.72789, 18, 'car', 'kin-beach-park'],
      ['Kitty Coleman Beach Park', 'comox-valley', -124.99602, 49.78849, 65, 'car', 'kitty-coleman-beach-park'],
      ['Fillongley Park', 'comox-valley', -124.76203, 49.54357, 10, 'car', 'fillongley-park', 'On Denman Island, so you need a ferry.'],
      ['Tribune Bay Park', 'comox-valley', -124.63917, 49.52824, 75, 'car', 'tribune-bay-park', 'On Hornby Island, so you need two ferries.'],
      ['Quinsam at Elk Falls Park', 'campbell-river', -125.30699, 50.03775, 122, 'car', 'elk-falls-park'],
      ['Morton Lake Provincial Park', 'campbell-river', -125.47872, 50.12439, 24, 'car', 'morton-lake-park'],
      ['Loveland Bay Park', 'campbell-river', -125.44684, 50.05018, 50, 'car', 'loveland-bay-park'],
      ['Smelt Bay Park', 'campbell-river', -124.99333, 50.03157, 24, 'car', 'smelt-bay-park', 'On Cortes Island, so you need two ferries.'],
      ['Buttle Lake, Strathcona Provincial Park', 'strathcona', -125.62766, 49.83277, 85, 'car', 'strathcona-park'],
      ['Ralph River, Strathcona Provincial Park', 'strathcona', null, null, 75, 'car', 'strathcona-park', 'About 35 km south of Buttle Lake campground.'],
      ['Saysutshun (Newcastle Island)', 'nanaimo', -123.93483, 49.19021, 18, 'ferry', 'saysutshun-newcastle-island-marine-park', 'A 10 minute foot ferry from downtown Nanaimo. Showers and flush toilets.'],
      ['Pirates Cove Marine Park', 'nanaimo', -123.72594, 49.0959, 6, 'boat', 'pirates-cove-marine-park', 'Tent pads above the south beach, off Nanaimo.'],
      ['Wallace Island Marine Park', 'gulf-islands', -123.55158, 48.94247, 20, 'boat', 'wallace-island-marine-park', 'Three camping areas between Salt Spring and Galiano.'],
      ['Dionisio Point Park', 'gulf-islands', -123.57406, 49.00737, 30, 'boat', 'dionisio-point-park', 'At the north end of Galiano Island.'],
      ['Discovery Island Marine Park', 'victoria', -123.23674, 48.42404, null, 'boat', 'discovery-island-marine-park', 'Open field camping, off Oak Bay.'],
      ['Juan de Fuca Marine Trail', 'port-renfrew', null, null, null, 'hike', 'juan-de-fuca-park', 'Beach and forest campgrounds along the trail, including Mystic, Bear, Chin and Sombrio beaches. You need a permit.'],
      ['Carmanah Walbran Park', 'lake-cowichan', -124.63118, 48.65354, null, 'hike', 'carmanah-walbran-park', 'Giant spruce, a long way down logging roads. You need a permit.'],
      ['Della Falls Trail, Strathcona Park', 'sproat-lake', -125.53222, 49.45639, null, 'hike', 'strathcona-park', 'Several free backcountry camps. The trail starts at the far end of Great Central Lake, so you need a boat to reach it.'],
      ['Cow Bay, Flores Island Park', 'tofino', -126.15611, 49.265, 3, 'boat', 'flores-island-park', 'Three tent platforms near the Wild Side trail.'],
      ['Gibson Marine Park', 'tofino', -126.07327, 49.26365, 3, 'boat', 'gibson-marine-park', 'Three tent platforms near the sand dunes on Flores Island.'],
      ['Lake Helen Mackenzie, Strathcona Park', 'comox-valley', null, null, null, 'hike', 'strathcona-park', 'From the Paradise Meadows trailhead at Mount Washington. You need a permit.'],
      ['Kwai Lake, Strathcona Park', 'comox-valley', -125.3375, 49.69722, null, 'hike', 'strathcona-park', 'From the Paradise Meadows trailhead at Mount Washington. You need a permit.'],
      ['Circlet Lake, Strathcona Park', 'comox-valley', -125.38417, 49.69667, null, 'hike', 'strathcona-park', 'From the Paradise Meadows trailhead at Mount Washington. You need a permit.'],
      ['Bedwell Lake, Strathcona Park', 'strathcona', -125.59472, 49.49278, null, 'hike', 'strathcona-park', 'Bedwell and Baby Bedwell lakes. You need a permit.'],
      ['Elk River Trail, Strathcona Park', 'strathcona', null, null, null, 'hike', 'strathcona-park', 'Backcountry camps along the trail. You need a permit.'],
      ['Buttle Lake boat-in camps, Strathcona Park', 'strathcona', null, null, 18, 'boat', 'strathcona-park', 'Four camps with tent pads: Titus, Wolf River, Phillips Creek and Rainbow Island. You need a permit.'],
      ['Bligh Island Marine Park', 'gold-river', -126.55263, 49.6332, null, 'boat', 'bligh-island-marine-park', 'Camping at Charlie’s Beach in Nootka Sound.'],
      ['Nuchatlitz Park', 'gold-river', -126.95785, 49.81019, null, 'boat', 'nuchatlitz-park', 'Small island camps off Nootka Island.'],
      ['Rugged Point Marine Park', 'telegraph-cove', -127.24219, 49.96283, 4, 'boat', 'rugged-point-marine-park', 'Four tent pads and a cooking shelter near Kyuquot.'],
      ['Broughton Archipelago Park', 'telegraph-cove', -126.7017, 50.6854, null, 'boat', 'broughton-archipelago-park', 'Kayak camps on small islands, most with room for one or two tents. Bring all your water.'],
      ['Eric Lake, Cape Scott Park', 'port-hardy', -128.26861, 50.70167, 11, 'hike', 'cape-scott-park', 'Tent pads on the Cape Scott trail. There’s a fee from May to September.'],
      ['Raft Cove Park', 'port-hardy', -128.23616, 50.58438, null, 'hike', 'raft-cove-park', 'Beach camping, with pit toilets and food caches only.'],
      ['Schoen Lake Park', 'telegraph-cove', -126.24537, 50.17661, 9, 'car', 'schoen-lake-park']
    ],
    national: [
      ['SMONEĆTEN Campground', 'victoria', -123.42545, 48.67316, 49, 'car', 'gulf/activ/camping/campinglavantpays-frontcountrycamping', 'Near the Swartz Bay ferry. Open mid-May to September.'],
      ['Prior Centennial Campground', 'gulf-islands', -123.27293, 48.76692, 17, 'car', 'gulf/activ/camping/campinglavantpays-frontcountrycamping', 'On Pender Island, so you need a ferry. Open mid-May to September.'],
      ['Sidney Spit', 'victoria', -123.3299, 48.63547, 29, 'ferry', 'gulf/activ/camping/campinglavantpays-frontcountrycamping', 'A summer foot ferry runs from Sidney. Book ahead, and bring water.'],
      ['Shingle Bay', 'gulf-islands', -123.31095, 48.78411, null, 'walk', 'gulf/activ/camping/campinglarrierepays-backcountrycamping', 'On Pender Island, down a steep path from the parking area.'],
      ['Narvaez Bay', 'gulf-islands', -123.09874, 48.7742, 7, 'hike', 'gulf/activ/camping/campinglarrierepays-backcountrycamping', 'On Saturna Island, 1.7 km from the trailhead.'],
      ['D’Arcy Island', 'victoria', -123.27366, 48.56748, 7, 'boat', 'gulf/activ/camping/campinglarrierepays-backcountrycamping', 'Off Sidney.'],
      ['Isle-de-Lis (Rum Island)', 'victoria', -123.28047, 48.66278, 3, 'boat', 'gulf/activ/camping/campinglarrierepays-backcountrycamping', 'Off Sidney.'],
      ['Shell Beach, Portland Island', 'gulf-islands', -123.38424, 48.72186, 6, 'boat', 'gulf/activ/camping/campinglarrierepays-backcountrycamping', 'Off Swartz Bay.'],
      ['Princess Bay, Portland Island', 'gulf-islands', -123.36962, 48.72092, 12, 'boat', 'gulf/activ/camping/campinglarrierepays-backcountrycamping', 'Off Swartz Bay.'],
      ['Arbutus Point, Portland Island', 'gulf-islands', -123.36719, 48.73452, 6, 'boat', 'gulf/activ/camping/campinglarrierepays-backcountrycamping', 'Off Swartz Bay.'],
      ['James Bay, Prevost Island', 'gulf-islands', -123.39718, 48.83968, 10, 'boat', 'gulf/activ/camping/campinglarrierepays-backcountrycamping', 'Off Salt Spring Island.'],
      ['Broken Group Islands', 'ucluelet', null, null, null, 'boat', 'pacificrim/activ/camping', 'Camping on seven islands in Barkley Sound.'],
      ['West Coast Trail', 'port-renfrew', null, null, null, 'hike', 'pacificrim/activ/camping', 'A multi-day trail for experienced hikers, with campsites along the way. Check permits well ahead.']
    ],
    mosaic: [
      ['Heather', 'lake-cowichan', -124.45771, 48.92249, 45, 'car', 'southisland/heather', 'At the west end of Cowichan Lake. There are also 13 walk-in beach sites.'],
      ['Little Shaw', 'lake-cowichan', -124.42322, 48.92113, 7, 'walk', 'southisland/littleshaw', 'On Cowichan Lake.'],
      ['Kissinger Lake', 'lake-cowichan', -124.48131, 48.92097, 28, 'car', 'southisland/kissingerlake', 'Past the west end of Cowichan Lake.'],
      ['Caycuse', 'lake-cowichan', -124.30714, 48.87206, 30, 'car', 'southisland/caycuse', 'On the south shore of Cowichan Lake. The longest sites take 34 ft, but many only fit a van.'],
      ['Old Mill', 'nanaimo', -124.16062, 49.09031, 37, 'car', 'centralisland/oldmill', 'At Nanaimo Lakes, 35 km southwest of Nanaimo. The main gate is open 8 am to 8 pm.'],
      ['Windy Point', 'nanaimo', -124.17724, 49.09578, 32, 'car', 'centralisland/windypoint', 'At Nanaimo Lakes, 35 km southwest of Nanaimo. The main gate is open 8 am to 8 pm.'],
      ['Riverside', 'nanaimo', -124.18036, 49.09657, 4, 'car', 'centralisland/riverside', 'At Nanaimo Lakes, 35 km southwest of Nanaimo. The main gate is open 8 am to 8 pm.'],
      ['Deadwood', 'nanaimo', -124.13609, 49.09437, 20, 'car', 'centralisland/deadwood', 'At Nanaimo Lakes, 35 km southwest of Nanaimo. The main gate is open 8 am to 8 pm.'],
      ['Macktush', 'sproat-lake', -124.83042, 49.10429, 61, 'car', 'centralisland/macktush', 'On the Alberni Inlet, a 30 km drive from Port Alberni.'],
      ['ʕaʔuk ʔaama k̓anis / Loon Lake', 'sproat-lake', -124.70207, 49.25251, 27, 'car', 'centralisland/loonlake', 'Near Port Alberni.'],
      ['Gooseneck Lake', 'campbell-river', -125.52658, 49.94688, null, 'car', 'northisland/goosenecklake', 'About 40 km west of Campbell River.'],
      ['Wokas Lake', 'campbell-river', -125.54485, 49.90123, null, 'car', 'northisland/wokaslake', 'About 46 km west of Campbell River, with docks and gravel boat launches.'],
      ['Willington Point', 'campbell-river', -125.545, 49.88287, null, 'car', 'northisland/willingtonpoint', 'About 45 km west of Campbell River, with waterfront sites on Upper Quinsam Lake.']
    ],
    rec: [
      ['Bald Mountain', 'lake-cowichan', -124.17228, 48.83522, 4, 'boat', '0208', 'On Cowichan Lake.'],
      ['Musgrave Point', 'gulf-islands', -123.54275, 48.74377, 1, 'boat', '107043', 'On Salt Spring Island, with room for 3 or 4 tents. Free.'],
      ['Blackies Beach', 'sproat-lake', -125.07078, 49.18358, 6, 'boat', '3295', 'On Nahmint Lake. There’s also a steep trail down from the road.'],
      ['McNair Lake', 'campbell-river', -125.57558, 50.22813, 2, 'walk', '0303', 'An easy 500 m walk from the parking lot, near Roberts Lake.'],
      ['Sitka Spruce Beach', 'campbell-river', -125.64897, 50.27936, null, 'walk', '0178', 'Mostly a day-use beach, with room for a few tents.'],
      ['Long Point', 'campbell-river', -125.55542, 50.01346, 6, 'boat', '0175', 'On Lower Campbell Lake.'],
      ['Brewster Point', 'campbell-river', -125.573, 50.11146, 3, 'boat', '16198', 'On the Sayward Forest Canoe Route.'],
      ['Mr. Canoehead', 'campbell-river', -125.56189, 50.15125, 8, 'boat', '3067', 'On the Sayward Forest Canoe Route.'],
      ['Lak La More', 'campbell-river', -125.53944, 50.17207, 2, 'boat', '3046', 'A sandy beach on the Sayward Forest Canoe Route.'],
      ['Mohun Island', 'campbell-river', -125.50478, 50.09205, 3, 'boat', '0429', 'On the Sayward Forest Canoe Route.'],
      ['Bedrock City', 'campbell-river', -125.50036, 50.14382, 4, 'boat', '6788', 'On the Sayward Forest Canoe Route.'],
      ['Mohun Beach', 'campbell-river', -125.49326, 50.11106, null, 'boat', '6787', 'On the Sayward Forest Canoe Route, with room for two or three tents.'],
      ['Blinkhorn Peninsula', 'telegraph-cove', -126.78538, 50.54178, 3, 'boat', '3189', 'A kayak camp near Telegraph Cove.'],
      ['Pine Point', 'lake-cowichan', -124.26123, 48.88799, 60, 'rv', '0205'],
      ['Maple Grove', 'lake-cowichan', -124.2859, 48.89488, 83, 'car', '0206'],
      ['Nixon Creek', 'lake-cowichan', -124.3858, 48.90207, 62, 'rv', '0211'],
      ['Fairy Lake Recreation Site', 'port-renfrew', -124.3537, 48.58739, 32, 'rv', '0268'],
      ['Lizard Lake Recreation Site', 'port-renfrew', -124.22539, 48.60717, 28, 'rv', '0269'],
      ['Arden Creek', 'sproat-lake', -124.81344, 49.1416, 6, 'car', '0214'],
      ['Father and Son Lake', 'sproat-lake', -124.6307, 49.11347, 3, 'walk', '0467', 'A short, steep climb of 15 to 20 minutes.'],
      ['Labour Day Lake', 'sproat-lake', -124.45279, 49.12169, 3, 'walk', '0468', '', 1],
      ['Flora Lake', 'bamfield', -124.71992, 48.86212, 5, 'car', '3130'],
      ['Nahmint Lake', 'sproat-lake', -125.06137, 49.18968, 12, 'car', '3068'],
      ['Lowry Lake', 'sproat-lake', -125.13211, 49.38775, 6, '4x4', '3129'],
      ['Scout Beach', 'sproat-lake', -125.12526, 49.36481, 12, 'car', '5750'],
      ['Snow Creek', 'sproat-lake', -125.1817, 49.27271, 30, 'car', '3128'],
      ['Miller Creek', 'campbell-river', -125.44293, 49.99387, 47, 'rv', '0188'],
      ['Campbell Lake', 'campbell-river', -125.53038, 50.01766, 25, 'rv', '0159'],
      ['Loon Bay', 'campbell-river', -125.55106, 50.02672, 8, 'rv', '0160'],
      ['Orchard Meadow', 'campbell-river', -125.57937, 50.02996, 14, 'rv', '0195'],
      ['Brewster Lake', 'campbell-river', -125.57755, 50.08813, 19, 'rv', '0173'],
      ['Brewster Camp', 'campbell-river', -125.58904, 50.07634, 6, 'rv', '3054'],
      ['Apple Point', 'campbell-river', -125.587, 50.07979, 7, 'rv', '0172'],
      ['Camp 5', 'campbell-river', -125.59156, 50.08027, 5, 'rv', '0171', '', 1],
      ['Stella Beach', 'campbell-river', -125.49467, 50.28796, 12, 'rv', '0166'],
      ['Little Bear Bay', 'campbell-river', -125.51791, 50.33738, 10, 'rv', '0187'],
      ['Pacific Yew', 'campbell-river', -125.508, 50.08553, 30, 'car', '261703'],
      ['Dogwood Bay', 'campbell-river', -125.54006, 50.01859, 5, 'car', '0182'],
      ['Fry Trestle', 'campbell-river', -125.57712, 50.03005, 2, 'car', '0196'],
      ['Fry Peninsula', 'campbell-river', -125.57033, 50.02894, 7, 'car', '6325'],
      ['Gray Lake', 'campbell-river', -125.59389, 50.0498, 6, 'car', '0162'],
      ['Brittany Bay', 'campbell-river', -125.59433, 50.05617, 2, '4x4', '6433'],
      ['Fir Grove', 'campbell-river', -125.50334, 50.03065, 2, '4x4', '0158'],
      ['Gosling Lake', 'campbell-river', -125.50057, 50.04502, 6, 'car', '0163'],
      ['Gosling Lake North', 'campbell-river', -125.50631, 50.06913, 2, 'car', '6345'],
      ['Petite Gosling', 'campbell-river', -125.49902, 50.03196, 1, 'car', '16068'],
      ['Gosling Bay', 'campbell-river', -125.49825, 50.0369, 5, 'car', '0167'],
      ['Burnt Beach', 'campbell-river', -125.4681, 50.03571, 6, 'car', '6344'],
      ['Big Bay', 'campbell-river', -125.42545, 50.02695, 6, 'car', '0156'],
      ['Mohun Lake', 'campbell-river', -125.51546, 50.08558, 2, 'car', '0184'],
      ['Amor Lake', 'campbell-river', -125.58081, 50.15799, 5, 'car', '0174'],
      ['Blackwater Point', 'campbell-river', -125.58948, 50.16838, 1, 'walk', '204456', 'Two tent pads, about 100 m from the road.'],
      ['Twin Lake', 'campbell-river', -125.51785, 50.17499, 6, 'car', '0185'],
      ['Cedar Lake', 'campbell-river', -125.56766, 50.20159, 3, 'car', '0190'],
      ['Pye Mountain', 'campbell-river', -125.52018, 50.24496, 20, 'car', '206138', '', 1],
      ['Elk Bay', 'campbell-river', -125.42697, 50.27453, 9, 'car', '5810'],
      ['Stella Bay', 'campbell-river', -125.4869, 50.285, 1, 'car', '0186', '', 1],
      ['Stella Lake North', 'campbell-river', -125.52482, 50.30321, 1, 'car', '0177'],
      ['Pye Beach', 'campbell-river', -125.57027, 50.28896, 16, 'car', '0297'],
      ['Pye Lake', 'campbell-river', -125.6023, 50.28937, 4, 'car', '0179'],
      ['Pye Bay', 'campbell-river', -125.58458, 50.29819, 8, 'car', '0181'],
      ['Pye Point', 'campbell-river', -125.57984, 50.29795, 2, 'car', '16069'],
      ['McCreight Lake', 'campbell-river', -125.64773, 50.28445, 3, 'car', '0165', '', 1],
      ['Alder Grove', 'campbell-river', -125.64853, 50.2814, 1, 'car', '0180'],
      ['Memekay Horse Camp', 'campbell-river', -125.77859, 50.21814, 11, 'car', '169767'],
      ['Elk Creek', 'campbell-river', -125.92782, 50.31237, 7, 'car', '0144', 'Near Sayward.'],
      ['Tlowils Lake', 'campbell-river', -125.99562, 50.26081, 5, 'car', '6444', 'Near Sayward.'],
      ['Stewart Lake', 'campbell-river', -125.99995, 50.05349, 5, '4x4', '6450'],
      ['Montague Creek', 'campbell-river', -126.19977, 50.34143, 2, 'car', '5735', 'Past Sayward.'],
      ['Junction Pool', 'campbell-river', -126.2481, 50.43895, 7, 'car', '3237', 'Past Sayward.'],
      ['Naka Creek', 'telegraph-cove', -126.42759, 50.47755, 7, 'car', '6356', 'On Johnstone Strait.'],
      ['Tsitika Crossing', 'telegraph-cove', -126.56386, 50.40295, 3, 'car', '6551', '', 1],
      ['Vernon Lake', 'telegraph-cove', -126.44409, 50.05498, 23, 'car', '160442', 'Near Woss.', 1],
      ['Little Espinosa', 'telegraph-cove', -126.86689, 49.95758, 1, 'car', '6446', 'Near Zeballos, well off the Island Highway.', 1],
      ['Rhodes Creek (Resolution Park)', 'telegraph-cove', -126.85901, 49.95513, 4, 'car', '0248', 'Near Zeballos, well off the Island Highway. Camping was closed on and off in fall 2026 for logging, so check first.'],
      ['Clint Beek (Keogh Lake)', 'telegraph-cove', -127.17219, 50.49391, 14, 'car', '16077'],
      ['Maynard Lake', 'port-hardy', -127.20934, 50.39356, 2, 'car', '3198'],
      ['Three Isle Lake', 'port-hardy', -127.214, 50.44922, 1, 'car', '3199'],
      ['Kathleen Lake', 'port-hardy', -127.26589, 50.39393, 1, 'car', '3201'],
      ['Spruce Bay', 'port-hardy', -127.36351, 50.34825, 5, 'car', '3204'],
      ['Marble River', 'port-hardy', -127.43404, 50.52681, 35, 'rv', '0242'],
      ['Georgie Lake', 'port-hardy', -127.61397, 50.74467, 6, 'car', '0150'],
      ['Nahwitti Lake', 'port-hardy', -127.86596, 50.70493, 8, 'car', '0125', '', 1],
      ['Gooding Cove', 'port-hardy', -127.95212, 50.39803, 2, '4x4', '3088'],
      ['Muchalat Lake', 'gold-river', -126.16278, 49.8736, 40, 'rv', '0258', 'Near Gold River.'],
      ['Cougar Creek', 'gold-river', -126.45741, 49.72167, 65, 'car', '0471', 'On Nootka Sound, past Gold River.'],
      ['Leiner River', 'gold-river', -126.62584, 49.91565, 8, 'car', '0276', 'Near Tahsis.']
    ],
    other: [
      ['Jordan River Regional Park', 'sooke', -124.05498, 48.42223, 23, 'car', 'https://www.crd.ca/parks-recreation/find-park-or-trail/jordan-river-regional-park', 'On the ocean beside Highway 14. Open all year, no bookings, cash only.'],
      ['Spring Salmon Place, Sooke Potholes', 'sooke', null, null, 67, 'car', 'https://tsoukenation.com/sooke-potholes-regional-park-spring-salmon-place-campground/', 'By the Sooke River, run by the T’Sou-ke Nation. Open May to September, no bookings, cash only.'],
      ['Surf Junction Campground', 'ucluelet', -125.5875, 48.9872, 75, 'car', 'https://www.surfjunction.com', 'In the forest between Ucluelet and Long Beach. Open spring to fall.'],
      ['Pachena Bay Campground', 'bamfield', -125.12071, 48.79592, null, 'car', 'https://www.pachenabaycampground.ca', 'On the beach near Bamfield, beside the start of the West Coast Trail.'],
      ['Living Forest Oceanside Campground and RV Park', 'nanaimo', -123.91338, 49.13032, 300, 'car', ''],
      ['Westwood Lake Campgrounds', 'nanaimo', -123.99654, 49.16433, null, 'car', ''],
      ['Brannen Lake RV Park and Campsite', 'nanaimo', -124.06478, 49.20379, null, 'car', ''],
      ['Mountainaire Campground and RV Park', 'nanaimo', -123.92196, 49.06649, null, 'car', ''],
      ['Rondalyn Resort', 'nanaimo', -123.90266, 49.0399, null, 'car', ''],
      ['Cedar Beach Resort', 'gulf-islands', -123.53638, 48.89703, null, 'car', ''],
      ['Descanso Bay Regional Park', 'gulf-islands', -123.8561, 49.1819, 32, 'car', ''],
      ['Eileen Scott Centennial Park', 'bamfield', -125.13076, 48.82796, 14, 'car', ''],
      ['Gold River Municipal Campground', 'gold-river', null, null, 20, 'car', ''],
      ['Nitinaht Campground', 'lake-cowichan', -124.67859, 48.80509, null, 'car', 'https://nitinahtcampground.com', 'Run by the Ditidaht First Nation on Nitinat Lake.'],
      ['Upper Campbell Reservoir', 'strathcona', -125.58078, 49.96459, null, 'car', 'https://www.bchydro.com/community/recreation_areas/vancouver-island/upper-campbell-reservoir.html', 'A BC Hydro recreation area.']
    ]
  };
  var ACCESS = {
    rv: 'Road access is listed for motorhomes. Check your length.',
    car: '',
    '4x4': 'The road is listed for 4-wheel drive, so it isn’t for RVs.',
    walk: 'Tents only. You walk in from the parking area.',
    hike: 'Tents only. You hike in with your gear.',
    boat: 'Tents only. You get there by boat or kayak.',
    ferry: 'Tents only. There are no cars on the island.'
  };
  // Campgrounds that also take RVs but keep some sites for tents
  var TENTS = {
    'Rathtrevor Beach Provincial Park': '25 walk-in tent sites', 'Ruckle Park': '78 walk-in tent sites', 'Montague Harbour Marine Park': '35 walk-in tent sites',
    'Little Qualicum Falls Park': '8 walk-in tent sites', 'Stoltz Pool': '4 walk-in tent sites', 'Miracle Beach Provincial Park': '3 walk-in or cycle-in sites',
    'Green Point Campground': '20 walk-in tent sites', 'Heather': '13 walk-in beach sites', 'Arden Creek': '2 walk-in tent pads', 'Jordan River Regional Park': '7 walk-in tent sites',
    'SMONEĆTEN Campground': 'Walk-in sites near the entrance', 'Lizard Lake Recreation Site': 'Some walk-in tent sites', 'Bella Pacifica Campground': 'Some tent-only sites',
    'Ucluelet Campground': 'Some tent-only sites', 'Surf Grove Campground': 'Some tent-only sites', 'Seal Bay RV Park': 'Tent sites, May to October', 'Spring Salmon Place, Sooke Potholes': 'Tent pads for cyclists',
    'Surf Junction Campground': 'Some tent-only sites', 'Living Forest Oceanside Campground and RV Park': 'Some tent-only sites', 'Westwood Lake Campgrounds': 'Tent sites', 'Mountainaire Campground and RV Park': 'Tent sites', 'Rondalyn Resort': 'Tent sites'
  };
  var PARKS = /Park\b|Stoltz Pool/, NOT_PARKS = /RV Park|Regional|Lakeview|Resort/;

  // Campgrounds in Island RV's trailer delivery area, from its own list
  var DELIVERS = ["Paradise RV Park", "Park Sands Beach Resort", "Pathfinder Camp Resorts", "Rathtrevor Beach Provincial Park", "Riverbend Resort", "Little Qualicum Falls Park", "Sproat Lake Park", "Stamp River Park", "China Creek Campground and Marina", "Seal Bay RV Park", "Quinsam at Elk Falls Park", "Thunderbird RV Park", "Gordon Bay Park", "Lakeview Park Campground"];

  window.CAMP_KINDS = KINDS;
  window.PLACES.forEach(function (p) {
    p.camps.forEach(function (c) { c.kind = /Recreation Site/.test(c.name) ? 'rec' : /^Green Point/.test(c.name) ? 'national' : PARKS.test(c.name) && !NOT_PARKS.test(c.name) ? 'parks' : 'other'; c.access = c.kind === 'parks' ? 'car' : 'rv'; c.delivers = DELIVERS.indexOf(c.name) >= 0; });
  });
  Object.keys(ROWS).forEach(function (kind) {
    ROWS[kind].forEach(function (r) {
      var p = window.PLACES.filter(function (x) { return x.id === r[1]; })[0], c = p.camps.filter(function (x) { return x.name === r[0]; })[0];
      if (c) { c.lngLat = r[2] ? [r[2], r[3]] : null; c.sites = r[4]; c.kind = kind; return; }
      var road = ACCESS[r[5]] || (kind === 'rec' ? 'Road access is listed for 2-wheel drive. Ask whether it suits your RV.' : 'Check the longest RV or trailer it takes.');
      p.camps.push({
        name: r[0], more: true, kind: kind, lngLat: r[2] ? [r[2], r[3]] : null, sites: r[4], access: r[5], closed: !!r[8], url: KINDS[kind].page(r[6]),
        hookups: KINDS[kind].name, at: r[4] ? r[4] + (r[4] === 1 ? ' site' : ' sites') : '', note: (r[8] ? 'Closed when we checked in December 2026. ' : '') + (r[7] ? r[7] + ' ' : '') + road
      });
    });
  });
  // Where the hand-picked campgrounds are: BC's address geocoder and OpenStreetMap, December 2026
  var PINS = {"Alder Bay RV Park": [-126.91077, 50.5591], "Pedder Bay RV Resort": [-123.57436, 48.34913], "Bella Pacifica Campground": [-125.90362, 49.13433], "Crystal Cove Beach Resort": [-125.90011, 49.12721], "Green Point Campground": [-125.72318, 49.0571], "Surf Grove Campground": [-125.86884, 49.10352], "Tsawaak RV Resort": [-125.89657, 49.12883], "Island West Resort": [-125.55164, 48.9458], "Ucluelet Campground": [-125.55746, 48.94646], "Paradise RV Park": [-124.32269, 49.32385], "Park Sands Beach Resort": [-124.31214, 49.32121], "Riverbend Resort": [-124.28133, 49.31287], "Pathfinder Camp Resorts": [-124.28603, 49.31313], "China Creek Campground and Marina": [-124.79486, 49.15306], "Seal Bay RV Park": [-124.96192, 49.75048], "Thunderbird RV Park": [-125.25096, 50.04421], "Brown’s Bay Resort": [-125.3829, 50.16153], "Lakeview Park Campground": [-124.09674, 48.82415], "Van Isle Cowichan RV Park": [-123.70099, 48.76922], "Salish Seaside RV Resort (RV Haven)": [-123.39539, 48.42601], "Weir’s Beach RV Resort": [-123.54585, 48.35194], "Sunny Shores": [-123.66483, 48.39033], "Cluxewe Resort": [-127.16856, 50.60872], "Port Hardy RV Resort": [-127.47846, 50.69824], "Island View Beach Regional Park": [-123.3681, 48.57466]};
  window.PLACES.forEach(function (p) { p.camps.forEach(function (c) { if (!c.lngLat && PINS[c.name]) c.lngLat = PINS[c.name]; }); });
  window.PLACES.forEach(function (p) { p.camps.forEach(function (c) { c.tents = TENTS[c.name] || ''; c.tentOnly = /^(walk|hike|boat|ferry)$/.test(c.access); }); });
})();
