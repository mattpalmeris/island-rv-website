/* Island RV trip map: destinations.
 * Edit this file to change text, photos or videos.
 * Campsites come from the Help Center's finder: source/build.py writes them in here, except for Port Renfrew.
 * Photos and videos are PLACEHOLDERS. To swap a photo, drop yours in /photos and change `src`
 * (a full https:// address works too), then remove by/license/page if no credit is needed.
 * `bubble` is the small picture shown when hovering over the map marker (about 400 px wide).
 * `caption` is the line shown on each photo in the carousel. Photos look best at 1080 x 720.
 * Videos are switched off for now: see SHOW_VIDEOS in island-map.js.
 * `id` must match an entry in island-map-routes.js. km and min are for the drive from Lantzville.
 */
window.ISLAND_RV_DESTINATIONS = [
  {
    id: "tofino",
    bubble: "photos/small/tofino.webp",
    name: "Tofino",
    tagline: "Surf beaches and old-growth rainforest",
    blurb: "The end of Highway 4 and the Island’s surf town. Wide sandy beaches face the open Pacific, with rainforest right behind them.",
    km: 193,
    min: 182,
    lngLat: [-125.9035, 49.15199],
    side: "l",
    camps: [
      { name: "Bella Pacifica Campground", hookups: "Full hookups", at: "", delivers: false, note: "Confirm sewer access and vehicle length for your specific site.", url: "https://bellapacifica.com/pages/camping/" },
      { name: "Crystal Cove Beach Resort", hookups: "Full hookups", at: "", delivers: false, note: "Choose a serviced RV campsite rather than a rental cabin.", url: "https://www.crystalcove.ca/tofino-rv-park-camping" },
      { name: "Green Point Campground", hookups: "Power, other services unconfirmed", at: "", delivers: false, note: "Drive-in sites have 15 or 30 amp power. Water and a sani-dump are listed for the campground. Confirm other connections at the pad.", url: "https://parks.canada.ca/pn-np/bc/pacificrim/activ/camping" },
      { name: "Surf Grove Campground", hookups: "Full hookups", at: "", delivers: false, note: "Full-service RV sites have 30 amp power.", url: "https://surfgrove.com/tofino-camping/full-service-rv-sites/" },
      { name: "Tsawaak RV Resort", hookups: "Full hookups", at: "", delivers: false, note: "Full-service sites list 50 amp power.", url: "https://www.tsawaakrvresort.ca/accommodations/" }
    ],
    todo: [
      "Take a surf lesson at Cox Bay or Chesterman Beach",
      "Walk Long Beach at low tide",
      "Follow the boardwalks of the Rainforest Trail",
      "Take a boat trip to Hot Springs Cove",
      "Go whale watching in Clayoquot Sound"
    ],
    photos: [
      { src: "photos/tofino-sunset-lookout.webp", caption: "Sunset over Tofino", alt: "Golden sunset over forested islands and the ocean near Tofino", by: "Rafael Peier", license: "Unsplash License", page: "https://unsplash.com/photos/PcfcJLkUNeA" },
      { src: "photos/tofino-cox-bay.webp", caption: "Cox Bay from the lookout", alt: "Turquoise surf curving along Cox Bay, seen from the hill above", by: "Micah McKerlich", license: "Unsplash License", page: "https://unsplash.com/photos/DxBy1DxZB1U" },
      { src: "photos/tofino-surfers.webp", caption: "Last wave at Cox Bay", alt: "Surfers carrying boards along Cox Bay Beach at dusk", by: "Shlomo Shalev", license: "Unsplash License", page: "https://unsplash.com/photos/_wM1ZSWlUIc" },
      { src: "photos/tofino-harbour.webp", caption: "Tofino’s harbour", alt: "Float houses on calm water with mountains behind, Tofino", by: "Caroline Ross", license: "Unsplash License", page: "https://unsplash.com/photos/AUR2lhdTftQ" },
      { src: "photos/tofino-beach-walk.webp", caption: "An evening beach walk", alt: "Person and dog walking a Tofino beach in golden light", by: "Spencer Watson", license: "Unsplash License", page: "https://unsplash.com/photos/eo3tBGMR9yY" }
    ],
    videos: [
      { youtube: "b9s8LkRhoJE", title: "Best things to do in Tofino", by: "Two Roaming Souls" },
      { youtube: "1sLDTbtf9E0", title: "Camping and surfing in Tofino", by: "Kyle Halverson" }
    ]
  },
  {
    id: "ucluelet",
    bubble: "photos/small/ucluelet.webp",
    name: "Ucluelet",
    tagline: "Lighthouse, cliffs and storm watching",
    blurb: "A working harbour town at the south end of the Pacific Rim. It’s quieter than Tofino, and the Wild Pacific Trail runs along the cliffs at the edge of town.",
    km: 168,
    min: 156,
    lngLat: [-125.54771, 48.94188],
    side: "b",
    camps: [
      { name: "Island West Resort", hookups: "Full hookups, Power + water", at: "", delivers: false, note: "Choose full service if you need a sewer connection.", url: "https://islandwestresort.com/camping.cfm" },
      { name: "Ucluelet Campground", hookups: "Full hookups", at: "", delivers: false, note: "Full-service pads vary in length. Ask about partial options separately.", url: "https://uclueletcampground.com/" }
    ],
    todo: [
      "Walk the Lighthouse Loop on the Wild Pacific Trail",
      "Visit the Ucluelet Aquarium in season",
      "Hike down to Halfmoon Bay",
      "Join a whale or bear watching tour",
      "Come in winter for the storms"
    ],
    photos: [
      { src: "photos/ucluelet-wild-pacific-sunset.webp", caption: "Sunset on the Wild Pacific Trail", alt: "Sun setting over rocky inlets on the Wild Pacific Trail", by: "James Wheeler", license: "Unsplash License", page: "https://unsplash.com/photos/Ztwif5dVoqg" },
      { src: "photos/ucluelet-lighthouse.webp", caption: "Amphitrite Point Lighthouse", alt: "White and red lighthouse above the rocks at Ucluelet", by: "Joel Wayne", license: "Unsplash License", page: "https://unsplash.com/photos/tILuVtTXsYM" },
      { src: "photos/ucluelet-sea-stacks.webp", caption: "Rugged shore, Wild Pacific Trail", alt: "Tree-topped rocks in the surf beside the Wild Pacific Trail", by: "Mike Benna", license: "Unsplash License", page: "https://unsplash.com/photos/VMXXCIwr5g0" },
      { src: "photos/ucluelet-coast.webp", caption: "Coastline by the lighthouse", alt: "Waves rolling in below evergreens near the Ucluelet lighthouse", by: "James Wilcox", license: "Unsplash License", page: "https://unsplash.com/photos/a54BciBGrhY" },
      { src: "photos/ucluelet-big-trees.webp", caption: "Tall trees at Combers Beach", alt: "Looking straight up into the rainforest canopy at Combers Beach", by: "Tim Kaper", license: "Unsplash License", page: "https://unsplash.com/photos/hg-fb5ceLn4" }
    ],
    videos: [
      { youtube: "HfYf06vDblM", title: "Oyster Jim and the Wild Pacific Trail", by: "Tourism Ucluelet" },
      { youtube: "Gf2uhd8JwU8", title: "Lighthouse Loop walk", by: "Frankbythefoot77" }
    ]
  },
  {
    id: "parksville",
    bubble: "photos/small/parksville.webp",
    name: "Parksville",
    tagline: "Huge tidal beach, close to home",
    blurb: "The easiest first night from Lantzville. At low tide the sea pulls back to leave a huge stretch of warm sand and shallow pools.",
    km: 20,
    min: 23,
    lngLat: [-124.26585, 49.32127],
    side: "l",
    camps: [
      { name: "Paradise RV Park", hookups: "Full hookups", at: "", delivers: true, note: "The park lists 30 and 50 amp connections.", url: "https://www.paradiservpark.ca/" },
      { name: "Park Sands Beach Resort", hookups: "Full hookups", at: "", delivers: true, note: "Full hookups include a sanitary drain at the site.", url: "https://parksands.com/pages/rv-sites" },
      { name: "Pathfinder Camp Resorts", hookups: "Full hookups", at: "", delivers: true, note: "Choose 30 or 50 amp full hookups.", url: "https://pathfindercampresorts.com/locations/parksville" },
      { name: "Rathtrevor Beach Provincial Park", hookups: "No hookups", at: "", delivers: true, note: "The operator lists 226 unserviced campsites.", url: "https://rlcparks.ca/parks/rathtrevor-beach" },
      { name: "Riverbend Resort", hookups: "Full hookups", at: "", delivers: true, note: "Confirm the amperage you need when reserving.", url: "https://riverbendresort.bc.ca/" },
      { name: "Little Qualicum Falls Park", hookups: "No hookups", at: "Qualicum Beach", delivers: true, note: "Both Upper and Lower campgrounds are unserviced.", url: "https://rlcparks.ca/parks/little-qualicum-falls" },
      { name: "Coombs Country Campground", hookups: "Full hookups, Power + water", at: "Coombs", delivers: false, note: "Both RV options offer 30 amp power. Full service adds sewer.", url: "https://www.coombscampground.com/accommodations" },
      { name: "Englishman River Falls Park", hookups: "No hookups", at: "Errington", delivers: false, note: "Shared drinking water is available at this unserviced campground.", url: "https://rlcparks.ca/parks/englishman-river-falls" }
    ],
    todo: [
      "Walk out on the sand at Rathtrevor at low tide",
      "See both falls at Englishman River",
      "Spot the goats on the roof at Coombs Old Country Market",
      "Go underground at Horne Lake Caves"
    ],
    photos: [
      { src: "photos/parksville-little-qualicum.webp", caption: "Little Qualicum Falls", alt: "Bright blue river running through the gorge at Little Qualicum Falls", by: "Mathijs Deerenberg", license: "Unsplash License", page: "https://unsplash.com/photos/JLclt3jDW1Y" },
      { src: "photos/parksville-beach-stones.webp", caption: "Parksville’s beachfront", alt: "Balanced stones on driftwood with the sea and mountains behind", by: "Sharissa Johnson", license: "Unsplash License", page: "https://unsplash.com/photos/bklT2TqjZB0" },
      { src: "photos/parksville-englishman-falls.webp", caption: "Englishman River Falls", alt: "Waterfall spilling over dark rock at Englishman River Falls", by: "Sandrine Gagnon-Petit", license: "Unsplash License", page: "https://unsplash.com/photos/DD4lLj-W0XM" },
      { src: "photos/parksville-rathtrevor.webp", caption: "Low tide at Rathtrevor Beach", alt: "Two people walking barefoot across the wide tide flats at Rathtrevor", by: "Gabriel Dalton", license: "Unsplash License", page: "https://unsplash.com/photos/VF9ZKVshL5U" }
    ],
    videos: [
      { youtube: "8gZnjcTabUM", title: "Rathtrevor Beach campground", by: "TheCampSight" },
      { youtube: "G508gdfDYkk", title: "Camping at Rathtrevor Beach", by: "Passports and Pavement" }
    ]
  },
  {
    id: "sproat-lake",
    bubble: "photos/small/sproat-lake.webp",
    name: "Sproat Lake",
    tagline: "Warm lake near Port Alberni",
    blurb: "A big, warm swimming lake just past Port Alberni. The road there passes straight through the giant Douglas firs of Cathedral Grove.",
    km: 81,
    min: 77,
    lngLat: [-124.92424, 49.2903],
    side: "b",
    camps: [
      { name: "Sproat Lake Park", hookups: "No hookups", at: "Port Alberni", delivers: true, note: "Both Lower and Upper are unserviced. Showers are at Lower.", url: "https://rlcparks.ca/parks/sproat-lake" },
      { name: "Stamp River Park", hookups: "No hookups", at: "Port Alberni", delivers: true, note: "A shared tap is near the campground entrance.", url: "https://rlcparks.ca/parks/stamp-river" },
      { name: "China Creek Campground and Marina", hookups: "Full hookups, Power + water", at: "Port Alberni", delivers: true, note: "Unserviced camping is also listed. Confirm RV access to those sites.", url: "https://campchinacreek.com/camping/" },
      { name: "Great Central Lake RV Resort and Marina", hookups: "Hookups unconfirmed", at: "Port Alberni", delivers: false, note: "Seasonal RV sites advertised. Confirm short stays and individual utilities before planning a visit.", url: "https://greatcentrallake.ca/" }
    ],
    todo: [
      "Stop at Cathedral Grove on the drive in",
      "Swim, paddle or boat on the lake",
      "See the petroglyphs at Sproat Lake Park",
      "Watch salmon at Stamp Falls in the fall",
      "Browse Harbour Quay in Port Alberni"
    ],
    photos: [
      { src: "photos/sproat-lake-shore.webp", caption: "Autumn at Sproat Lake", alt: "Autumn colour along the Sproat Lake shore", by: "marneejill", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Fall_colours_at_Sproat_Lake.jpg" },
      { src: "photos/sproat-lake-cathedral-grove.webp", caption: "Cathedral Grove", alt: "Moss-draped old-growth trees at Cathedral Grove", by: "Claude Laprise", license: "Unsplash License", page: "https://unsplash.com/photos/Gd1kqgX_KP0" },
      { src: "photos/sproat-lake-boardwalk.webp", caption: "Boardwalk in MacMillan Park", alt: "Curving wooden boardwalk through tall trees in MacMillan Provincial Park", by: "Claude Laprise", license: "Unsplash License", page: "https://unsplash.com/photos/SWCABHqPQKI" },
      { src: "photos/sproat-lake-mossy-giants.webp", caption: "Mossy giants, Cathedral Grove", alt: "Soft light on mossy branches and huge trunks at Cathedral Grove", by: "Faye Cornish", license: "Unsplash License", page: "https://unsplash.com/photos/kzrzRJ1wFmA" },
      { src: "photos/sproat-lake-road.webp", caption: "The road to Port Alberni", alt: "Car on a forest-lined highway with mist in the trees", by: "Ali Kazal", license: "Unsplash License", page: "https://unsplash.com/photos/04pq6Tqwj68" }
    ],
    videos: [
      { youtube: "VPEDA05dDJE", title: "Drive through Sproat Lake campground", by: "Kurt and Brenda" },
      { youtube: "Vp1zbtBXRAc", title: "Camping at Sproat Lake", by: "Adventure dude" }
    ]
  },
  {
    id: "comox-valley",
    bubble: "photos/small/comox-valley.webp",
    name: "Comox Valley",
    tagline: "Family beaches below the glacier",
    blurb: "Sandy, shallow beaches on one side and snowy peaks on the other. Miracle Beach is a favourite for families.",
    km: 123,
    min: 96,
    lngLat: [-125.09888, 49.8479],
    side: "r",
    camps: [
      { name: "Seal Bay RV Park", hookups: "Full hookups", at: "", delivers: true, note: "Ask about pull-through access for longer rigs.", url: "https://sealbayrvpark.com/rv-park/" },
      { name: "Miracle Beach Provincial Park", hookups: "No hookups", at: "Black Creek", delivers: false, note: "Shared washrooms are available. Plan for dry camping.", url: "https://explorebcparks.ca/miracle-beach-provincial-park/" }
    ],
    todo: [
      "Look for sand dollars at Miracle Beach",
      "Ride the mountain bike trails in Cumberland",
      "Walk the alpine trails at Paradise Meadows",
      "See local fossils at the Courtenay museum"
    ],
    photos: [
      { src: "photos/comox-valley-tide-pools.webp", caption: "Still water, Comox Valley shore", alt: "Driftwood stump mirrored in a tide pool on the Comox Valley shore", by: "Cole Freeman", license: "Unsplash License", page: "https://unsplash.com/photos/qZuWEL-CZIw" },
      { src: "photos/comox-valley-mount-washington.webp", caption: "Mount Washington in winter", alt: "Sunny snow slope and peaks at Mount Washington", by: "Raymond Wong", license: "Unsplash License", page: "https://unsplash.com/photos/wsIQ8-QLQIU" },
      { src: "photos/comox-valley-cumberland-forest.webp", caption: "Cumberland’s forest trails", alt: "Sunlight streaming through mossy trees in Cumberland", by: "Jesse Bauer", license: "Unsplash License", page: "https://unsplash.com/photos/SxX1tRdbEUE" },
      { src: "photos/comox-valley-pink-sunset.webp", caption: "Sunset over the valley", alt: "Bright pink sunset over the Comox Valley and the sea", by: "Cole Freeman", license: "Unsplash License", page: "https://unsplash.com/photos/IayaP6QzpWc" },
      { src: "photos/comox-valley-glacier.webp", caption: "The Comox Glacier", alt: "Comox Glacier on a winter morning", by: "paulhami", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Winter_Morning_Comox_Glacier.jpg" }
    ],
    videos: [
      { youtube: "OyMXlj2TVC0", title: "RV camping at Miracle Beach", by: "Love Your RV & Boat!" },
      { youtube: "-CWuWx22Cek", title: "Miracle Beach campsite guide", by: "Darren’s Adventures" }
    ]
  },
  {
    id: "campbell-river",
    bubble: "photos/small/campbell-river.webp",
    name: "Campbell River",
    tagline: "Waterfall, suspension bridge, salmon",
    blurb: "Known for its salmon fishing, and the last big town before the north Island. Elk Falls and its suspension bridge are minutes from the campground.",
    km: 143,
    min: 107,
    lngLat: [-125.30723, 50.03835],
    side: "r",
    camps: [
      { name: "Quinsam at Elk Falls Park", hookups: "No hookups", at: "", delivers: true, note: "Water posts and the dump station are shared.", url: "https://explorebcparks.ca/elk-falls-provincial-park/" },
      { name: "Thunderbird RV Park", hookups: "Full hookups", at: "", delivers: true, note: "Choose 30 or 50 amp service to match your RV.", url: "https://thunderbirdrvpark.com/rv-park-rates/" },
      { name: "Brown’s Bay Resort", hookups: "Full hookups", at: "", delivers: false, note: "Confirm approach directions and your 30 or 50 amp pad.", url: "https://brownsbayresort.com/rv-park/" },
      { name: "Morton Lake Provincial Park", hookups: "Hookups unconfirmed", at: "Campbell River area", delivers: false, note: "The approach includes 12 km of gravel on Menzies Main. Confirm road access and RV suitability before booking.", url: "https://explorebcparks.ca/morton-lake-provincial-park/" }
    ],
    todo: [
      "Cross the Elk Falls suspension bridge",
      "Hike to the Ripple Rock lookout",
      "Book a salmon fishing charter",
      "Snorkel with salmon in the river in late summer"
    ],
    photos: [
      { src: "photos/campbell-river-elk-falls.webp", caption: "Elk Falls", alt: "Elk Falls dropping into its forested canyon", by: "Ariana Kaminski", license: "Unsplash License", page: "https://unsplash.com/photos/Oe8TRS4l-VY" },
      { src: "photos/campbell-river-shore-road.webp", caption: "Shoreline drive, Strathcona region", alt: "Aerial view of a road winding between forest and deep blue-green water", by: "Anton Marchuk", license: "Unsplash License", page: "https://unsplash.com/photos/ZQ_O2Ac1TMc" },
      { src: "photos/campbell-river-suspension-bridge.webp", caption: "Elk Falls suspension bridge", alt: "The suspension bridge at Elk Falls", by: "Susan Daly", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Elk_Falls_Provincial_Park_%26_Suspension_Bridge.jpg" },
      { src: "photos/campbell-river-blue-hour.webp", caption: "Evening light, Strathcona region", alt: "Low sun on forested hills above still blue water", by: "Anton Marchuk", license: "Unsplash License", page: "https://unsplash.com/photos/afOiw5b0CS8" },
      { src: "photos/campbell-river-pier.webp", caption: "Campbell River’s long pier", alt: "Long wooden pier over blue water in Campbell River", by: "Xavier Barbot", license: "Unsplash License", page: "https://unsplash.com/photos/4Eks5YYUsPs" }
    ],
    videos: [
      { youtube: "JlrGW9ByTAA", title: "Elk Falls bridge and waterfall", by: "Epic Trip Adventures" },
      { youtube: "mRcip5AJZNQ", title: "Elk Falls suspension bridge", by: "West Coast Hiking" }
    ]
  },
  {
    id: "strathcona",
    bubble: "photos/small/strathcona.webp",
    name: "Strathcona Park",
    tagline: "Mountain lake and wild camping",
    blurb: "BC’s oldest provincial park, in the mountains at the centre of the Island. Buttle Lake is long, clear and lined with short waterfall walks.",
    km: 189,
    min: 152,
    lngLat: [-125.62766, 49.83277],
    side: "b",
    camps: [
      { name: "Buttle Lake, Strathcona Provincial Park", hookups: "Hookups unconfirmed", at: "Campbell River area", delivers: false, note: "Check Buttle Lake specifically when selecting a site in Strathcona.", url: "https://bcparks.ca/strathcona-park/" }
    ],
    todo: [
      "Swim or paddle on Buttle Lake",
      "Take the short walk to Lupin Falls",
      "Climb down the rock shelves at Lower Myra Falls",
      "Hike part of the Elk River Trail",
      "Fill up with fuel and food in Campbell River first"
    ],
    photos: [
      { src: "photos/strathcona-lake-island.webp", caption: "Alpine lake, Strathcona Park", alt: "Rocky island and evergreens mirrored in a lake in Strathcona Provincial Park", by: "Lesly Derksen", license: "Unsplash License", page: "https://unsplash.com/photos/5xqI5PIf6mE" },
      { src: "photos/strathcona-through-the-trees.webp", caption: "Through the trees", alt: "Small island in a mountain lake framed by tree trunks, Strathcona Provincial Park", by: "Lesly Derksen", license: "Unsplash License", page: "https://unsplash.com/photos/vvEYA6d_3jU" },
      { src: "photos/strathcona-buttle-lake.webp", caption: "Buttle Lake", alt: "Buttle Lake and its mountains from a pebble beach", by: "Ymblanter", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Buttle_Lake_from_below_the_Lupin_Falls_trail_1.jpg" },
      { src: "photos/strathcona-myra-falls.webp", caption: "Lower Myra Falls", alt: "Swimming hole at Lower Myra Falls", by: "Evsd1", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Lower_Myra_Falls_Upper_Waterfall_and_Swimming_Hole.jpg" },
      { src: "photos/strathcona-ponds.webp", caption: "Ponds in the high country", alt: "Alpine ponds in Strathcona Park", by: "Rick McCharles", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Castlecrag_Mountain,_Strathcona_Park_B.C.jpg" }
    ],
    videos: [
      { youtube: "jh0bl55CDI8", title: "Buttle Lake Campground", by: "Love Your RV & Boat!" },
      { youtube: "rPVdKTDDRFw", title: "Buttle Lake campground walkthrough", by: "Harry Payne - Outing" }
    ]
  },
  {
    id: "lake-cowichan",
    bubble: "photos/small/lake-cowichan.webp",
    name: "Cowichan Lake",
    tagline: "Warm swimming and river tubing",
    blurb: "One of the warmest lakes on the Island, in a sunny valley. Summer days here mean swimming, boating and floating down the river.",
    km: 102,
    min: 96,
    lngLat: [-124.19672, 48.83492],
    side: "b",
    camps: [
      { name: "Gordon Bay Park", hookups: "Hookups unconfirmed", at: "Lake Cowichan", delivers: true, note: "Check pad utilities separately from seasonal campground services.", url: "https://bcparks.ca/gordon-bay-park/" },
      { name: "Lakeview Park Campground", hookups: "Power + water", at: "Lake Cowichan", delivers: true, note: "Sites 2–30 and 35–38 have power and water for an extra fee.", url: "https://lakecowichan.ca/camping.php" },
      { name: "Stoltz Pool", hookups: "Hookups unconfirmed", at: "Cowichan River", delivers: false, note: "Ask about the drive-in sites at Stoltz Pool.", url: "https://bcparks.ca/cowichan-river-park/" },
      { name: "Van Isle Cowichan RV Park", hookups: "Full hookups, Power + water", at: "Duncan", delivers: false, note: "Choose a 30 amp full-service pull-through or 15 amp water and power site.", url: "https://vanislecowichanrvpark.com/" }
    ],
    todo: [
      "Tube down the Cowichan River in summer",
      "Swim at the Gordon Bay beach",
      "Cross the Kinsol Trestle",
      "See the rapids at Skutz Falls",
      "Visit a Cowichan Valley winery"
    ],
    photos: [
      { src: "photos/lake-cowichan-reflections.webp", caption: "Cowichan Lake reflections", alt: "Snowy peaks reflected in Cowichan Lake", by: "D.G. Brown", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Reflected_Peaks_Cowichan_Lake.jpg" },
      { src: "photos/lake-cowichan-kinsol-trestle.webp", caption: "The Kinsol Trestle", alt: "Towering curved wooden railway trestle in the Cowichan Valley", by: "Adele Cave", license: "Unsplash License", page: "https://unsplash.com/photos/CPDpKvoqocQ" },
      { src: "photos/lake-cowichan-clouds.webp", caption: "Clouds on the water", alt: "Clouds mirrored in the still lake", by: "Keannz", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Lake_Cowichan.jpg" },
      { src: "photos/lake-cowichan-sailboats.webp", caption: "Sailboats in Cowichan Bay", alt: "Sailboats at anchor on calm water in Cowichan Bay", by: "Izzy E", license: "Unsplash License", page: "https://unsplash.com/photos/wsodtZXBpsI" },
      { src: "photos/lake-cowichan-sunset.webp", caption: "Sunset at the lake", alt: "Sunset over Lake Cowichan", by: "Vankathryn", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Lake_Cowichan_Sunset.jpg" }
    ],
    videos: [
      { youtube: "x-NvUhiXyQg", title: "Gordon Bay campsite walk", by: "Island camping adventures" },
      { youtube: "e0SonE4LwvA", title: "Lake Cowichan and Gordon Bay", by: "Robert Vickers" }
    ]
  },
  {
    id: "victoria",
    bubble: "photos/small/victoria.webp",
    name: "Victoria",
    tagline: "Giant trees, minutes from the city",
    blurb: "Camp among giant cedars at Goldstream, then drive into the capital for gardens, museums and harbour walks.",
    km: 108,
    min: 99,
    lngLat: [-123.54835, 48.47993],
    side: "l",
    camps: [
      { name: "Goldstream Park", hookups: "Hookups unconfirmed", at: "Langford", delivers: false, note: "Group shelter services do not establish hookups at individual RV pads.", url: "https://rlcparks.ca/parks/goldstream" },
      { name: "Island View Beach Regional Park", hookups: "Hookups unconfirmed", at: "Central Saanich", delivers: false, note: "Seasonal beachfront RV sites. A drinking water station is shared. Confirm pad services.", url: "https://www.crd.ca/parks-recreation/find-park-or-trail/island-view-beach-regional-park" },
      { name: "Salish Seaside RV Resort (RV Haven)", hookups: "Full hookups", at: "", delivers: false, note: "Check electrical service for your assigned pad.", url: "https://victoriarv.squarespace.com/rvresort" },
      { name: "Weir’s Beach RV Resort", hookups: "Full hookups", at: "Metchosin", delivers: false, note: "Confirm 30 or 50 amp service for your pad.", url: "https://www.weirsbeachrvresort.com/amenities" }
    ],
    todo: [
      "Watch the fall salmon run at Goldstream",
      "Tour Fort Rodd Hill and Fisgard Lighthouse",
      "See The Butchart Gardens",
      "Stroll the Inner Harbour",
      "Climb the Malahat SkyWalk"
    ],
    photos: [
      { src: "photos/victoria-inner-harbour.webp", caption: "The Inner Harbour at sunset", alt: "Flowers and boats in golden light at Victoria’s Inner Harbour", by: "Vlad D", license: "Unsplash License", page: "https://unsplash.com/photos/rq8AVeBFauc" },
      { src: "photos/victoria-butchart.webp", caption: "The Butchart Gardens", alt: "Winding path and flower beds in the Sunken Garden at Butchart Gardens", by: "Mark Raptapolus", license: "Unsplash License", page: "https://unsplash.com/photos/lXtVJ6nP9lc" },
      { src: "photos/victoria-fisgard.webp", caption: "Fisgard Lighthouse", alt: "Fisgard Lighthouse on its rocky point at the mouth of Esquimalt Harbour", by: "Simone Scholten", license: "Unsplash License", page: "https://unsplash.com/photos/06ZJPhNIENk" },
      { src: "photos/victoria-goldstream.webp", caption: "Goldstream Provincial Park", alt: "Waterfall and swirling pool with autumn leaves at Goldstream", by: "Vlad D", license: "Unsplash License", page: "https://unsplash.com/photos/qPVxlZKEbsY" },
      { src: "photos/victoria-fishermans-wharf.webp", caption: "Fisherman’s Wharf", alt: "Colourful float homes on blue water at Fisherman’s Wharf", by: "Ronin", license: "Unsplash License", page: "https://unsplash.com/photos/UFpex5KXMrM" }
    ],
    videos: [
      { youtube: "0vyiQ3zFPWY", title: "Goldstream campground", by: "TheCampSight" },
      { youtube: "7AYOJeDhyk0", title: "Camping at Goldstream", by: "Government of BC" }
    ]
  },
  {
    id: "sooke",
    bubble: "photos/small/sooke.webp",
    name: "Sooke",
    tagline: "Pebble beaches and river pools",
    blurb: "Rugged beaches along the Juan de Fuca Strait, with the Olympic Mountains across the water and clear river pools inland.",
    km: 154,
    min: 154,
    lngLat: [-123.94296, 48.39296],
    side: "b",
    camps: [
      { name: "Sunny Shores", hookups: "Full hookups", at: "", delivers: false, note: "Choose a serviced RV site. Hookups vary by pad.", url: "https://www.sunnyshorescamping.com/" },
      { name: "French Beach Park", hookups: "Hookups unconfirmed", at: "Shirley", delivers: false, note: "Shared taps and a seasonal dump station do not establish pad hookups.", url: "https://rlcparks.ca/parks/french-beach" }
    ],
    todo: [
      "Swim at the Sooke Potholes",
      "Visit Sheringham Point Lighthouse",
      "Hike to the waterfall at Mystic Beach",
      "Walk Whiffin Spit",
      "Look for whales from French Beach"
    ],
    photos: [
      { src: "photos/sooke-sheringham.webp", caption: "Sheringham Point Lighthouse", alt: "Sheringham Point Lighthouse", by: "World of Travolution", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Sheringham_Point_Lighthouse,_Sooke,_Vancouver_Island.jpg" },
      { src: "photos/sooke-sunset.webp", caption: "Sunset at Sooke", alt: "Orange sun setting over a pebble beach in Sooke", by: "Stuart Davies", license: "Unsplash License", page: "https://unsplash.com/photos/Xjj8dpBVqLo" },
      { src: "photos/sooke-mystic-beach.webp", caption: "Mystic Beach", alt: "Forest meeting the sea at Mystic Beach", by: "Michal Klajban", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Mystic_Beach,_Vancouver_Island,_Canada_01.jpg" },
      { src: "photos/sooke-boardwalk.webp", caption: "Forest boardwalk, Sooke", alt: "Wooden boardwalk leading into mossy woods in Sooke", by: "Jasper Malchuk Rasmussen", license: "Unsplash License", page: "https://unsplash.com/photos/bROwwlRsKF4" },
      { src: "photos/sooke-east-sooke.webp", caption: "The East Sooke coast", alt: "Waves against rocky cliffs in East Sooke", by: "Martin Tollas", license: "Unsplash License", page: "https://unsplash.com/photos/ty4B2xhQKHw" }
    ],
    videos: [
      { youtube: "NarGrvvgDmk", title: "RV camping at French Beach", by: "Love Your RV & Boat!" },
      { youtube: "VfoUN_iLBGM", title: "Road trip and camping by French Beach", by: "BTvoyage" }
    ]
  },
  {
    id: "port-renfrew",
    bubble: "photos/small/port-renfrew.webp",
    name: "Port Renfrew",
    tagline: "Tide pools and ancient trees",
    blurb: "A small coastal village surrounded by some of Canada’s biggest trees. Time your visit for low tide at Botanical Beach.",
    km: 146,
    min: 149,
    lngLat: [-124.39706, 48.57735],
    side: "l",
    camps: [
      { name: "Pacheedaht Campground", note: "Beachfront camping run by the Pacheedaht First Nation.", url: "https://www.pacheedahtcampground.ca/" },
      { name: "Fairy Lake Recreation Site", note: "Simple lakeside sites just outside the village.", url: "https://www.sitesandtrailsbc.ca/" },
      { name: "Lizard Lake Recreation Site", note: "Small swimming lake on the road to Lake Cowichan.", url: "https://www.sitesandtrailsbc.ca/" }
    ],
    todo: [
      "Explore the tide pools at Botanical Beach",
      "Walk among the old giants of Avatar Grove",
      "Find the tiny tree growing in Fairy Lake",
      "Visit Sombrio Beach and its hidden waterfall"
    ],
    photos: [
      { src: "photos/port-renfrew-juan-de-fuca.webp", caption: "Juan de Fuca Marine Trail", alt: "Misty surf over smooth stones at sunset on the Juan de Fuca Marine Trail", by: "Eddie Lawhead", license: "Unsplash License", page: "https://unsplash.com/photos/cJA1_CGnM-0" },
      { src: "photos/port-renfrew-misty-lake.webp", caption: "Morning mist near Port Renfrew", alt: "Fallen tree in a still lake with mist rising off the forest", by: "Sergey Pesterev", license: "Unsplash License", page: "https://unsplash.com/photos/piBRivIsxEg" },
      { src: "photos/port-renfrew-inlet.webp", caption: "A quiet rocky inlet", alt: "Clear blue inlet between dark rocks and evergreens near Port Renfrew", by: "Thomas Chizzali", license: "Unsplash License", page: "https://unsplash.com/photos/ufjK_r1UNik" },
      { src: "photos/port-renfrew-foggy-mountains.webp", caption: "Low cloud on the mountains", alt: "Cloud drifting between mountains and forest near Port Renfrew", by: "Sergey Pesterev", license: "Unsplash License", page: "https://unsplash.com/photos/jWD3o-Ht8ZA" },
      { src: "photos/port-renfrew-sombrio.webp", caption: "Sunrise at Sombrio Beach", alt: "Soft sunrise light on the forest and sand at Sombrio Beach", by: "Sam Warren", license: "Unsplash License", page: "https://unsplash.com/photos/A5fUNv3waYk" }
    ],
    videos: [
      { youtube: "R4jv-zWHCEg", title: "The incredible Botanical Beach", by: "DownieLive" },
      { youtube: "ucrP6deJL5c", title: "Port Renfrew and nearby beaches", by: "Anna & Andy" }
    ]
  },
  {
    id: "telegraph-cove",
    bubble: "photos/small/telegraph-cove.webp",
    name: "Telegraph Cove",
    tagline: "Orcas, humpbacks and grizzlies",
    blurb: "A tiny boardwalk village on Johnstone Strait, one of the best places in BC to see orcas.",
    note: "A fire on December 31, 2024 damaged part of the boardwalk. Check with the resort for what’s open.",
    km: 341,
    min: 269,
    lngLat: [-126.83304, 50.545],
    side: "r",
    camps: [
      { name: "Cluxewe Resort", hookups: "Full hookups, Power + water, Power only", at: "Port McNeill", delivers: false, note: "Ocean View 126 and 127 are listed as power only. Check your exact site.", url: "https://cluxeweresort.com/rv-sites/" }
    ],
    todo: [
      "Take a whale watching tour in summer",
      "Book a grizzly bear trip",
      "Kayak Johnstone Strait",
      "Ferry to Alert Bay for the U’mista Cultural Centre"
    ],
    photos: [
      { src: "photos/telegraph-cove-cove.webp", caption: "The cove on a still morning", alt: "Boardwalks and boats on calm water at Telegraph Cove", by: "Buiobuione", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Telegraph_Cove_Vancouver_Island_British_Columbia_Canada_08.jpg" },
      { src: "photos/telegraph-cove-orca.webp", caption: "Orca offshore", alt: "Orca surfacing near Telegraph Cove", by: "Buiobuione", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Buiobuione_Killer_whale_near_the_beach_offshore_in_Telegraph_Cove_Vancouver_Island_01.jpg" },
      { src: "photos/telegraph-cove-boardwalk.webp", caption: "The historic boardwalk", alt: "Vintage red truck beside a red wooden building on the Telegraph Cove boardwalk", by: "Buiobuione", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Telegraph_Cove_12.jpg" },
      { src: "photos/telegraph-cove-humpback.webp", caption: "Humpback whale", alt: "Humpback whale lifting its tail", by: "Buiobuione", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Buiobuione_Humpback_Whale_on_the_coast_of_Telegraph_Cove_British_Columbia_04.jpg" },
      { src: "photos/telegraph-cove-bear.webp", caption: "Black bear on the shore", alt: "Black bear on the shore", by: "Buiobuione", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Black_Bear_in_Telegraph_Cove.jpg" }
    ],
    videos: [
      { youtube: "ISGWvkiMZ2Q", title: "Whale watching at Telegraph Cove", by: "The Ginger Globetrotters" },
      { youtube: "bYh1CxVNh9Y", title: "Discover Telegraph Cove", by: "Sayu Rinpoche’s Adventures" }
    ]
  },
  {
    id: "port-hardy",
    bubble: "photos/small/port-hardy.webp",
    name: "Port Hardy",
    tagline: "Gateway to Cape Scott",
    blurb: "The top of the Island Highway. Use it as a base for remote beaches, or as the last stop before the Inside Passage ferry.",
    note: "San Josef Bay and Cape Scott are reached by gravel logging roads. Check your rental terms before driving them.",
    km: 370,
    min: 289,
    lngLat: [-127.4882, 50.70127],
    side: "r",
    camps: [
      { name: "Port Hardy RV Resort", hookups: "Full hookups", at: "", delivers: false, note: "Request a full-hookup RV pad and confirm amperage.", url: "https://porthardyrvresort.com/camping/" },
      { name: "Cluxewe Resort", hookups: "Full hookups, Power + water, Power only", at: "Port McNeill", delivers: false, note: "Ocean View 126 and 127 are listed as power only. Check your exact site.", url: "https://cluxeweresort.com/rv-sites/" }
    ],
    todo: [
      "Walk to the sea stacks at San Josef Bay",
      "Beachcomb at Storey’s Beach",
      "Hike part of the Cape Scott Trail",
      "Visit the Quatse Salmon Stewardship Centre"
    ],
    photos: [
      { src: "photos/port-hardy-san-josef-bay.webp", caption: "San Josef Bay", alt: "White sand and forested headlands at San Josef Bay, Cape Scott Provincial Park", by: "David Stanley", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Long_White_Beach,_Cape_Scott_Provincial_Park.jpg" },
      { src: "photos/port-hardy-beach-camp.webp", caption: "Beach camping, Cape Scott", alt: "Orange tent among driftwood on the sand at Nels Bight", by: "Tim Gage", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Nels_Bight_(9553567762).jpg" },
      { src: "photos/port-hardy-boardwalk.webp", caption: "Boardwalk to the beach", alt: "Curving boardwalk through rainforest in Cape Scott Provincial Park", by: "David Stanley", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Wheelchair_Accessible_Trail,_Cape_Scott_Provincial_Park.jpg" },
      { src: "photos/port-hardy-san-josef-river.webp", caption: "San Josef River", alt: "Calm river winding past a sandy bank and forested hill at Cape Scott", by: "David Stanley", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:San_Josef_River_(28733407233).jpg" },
      { src: "photos/port-hardy-sea-stacks.webp", caption: "Sea stacks, Cape Scott", alt: "Black and white view of tree-topped sea stacks at Cape Scott", by: "Tim Gage", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Sea_Stacks,_Cape_Scott_(9550796987).jpg" }
    ],
    videos: [
      { youtube: "_WpzbIsoCiY", title: "San Josef Bay travel guide", by: "Alex & MJ" },
      { youtube: "yGmWUwYQFGY", title: "Hiking and camping at San Josef Bay", by: "Jules" }
    ]
  }
];
