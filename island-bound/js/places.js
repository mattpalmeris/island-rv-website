/* Destinations: text, campgrounds, things to do and photos. Edit this file to change them.
 * `id` must match an entry in routes.js. km and min are for the drive from Lantzville, which legs.js builds on.
 * `bubble` is the small picture on the map marker (about 400 px wide). Photos look best at 1080 x 720.
 * Keep by/license/page on each photo: several licences need the credit shown.
 */
window.PLACES = [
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
      { name: "Bella Pacifica Campground", hookups: "Full hookups", at: "", note: "On MacKenzie Beach. Ask about sewer and length for the site you want.", url: "https://bellapacifica.com/pages/camping/" },
      { name: "Crystal Cove Beach Resort", hookups: "Full hookups", at: "", note: "On MacKenzie Beach. RVs only, no tents.", url: "https://www.crystalcove.ca/tofino-rv-park-camping" },
      { name: "Green Point Campground", hookups: "Power", at: "", note: "The national park campground above Long Beach. Drive-in sites have 15 or 30 amp power.", url: "https://parks.canada.ca/pn-np/bc/pacificrim/activ/camping" },
      { name: "Surf Grove Campground", hookups: "Full hookups", at: "", note: "At Cox Bay. Full-service RV sites have 30 amp power.", url: "https://surfgrove.com/tofino-camping/full-service-rv-sites/" },
      { name: "Tsawaak RV Resort", hookups: "Full hookups", at: "", note: "Full-service sites have 50 amp power and take any size of RV.", url: "https://www.tsawaakrvresort.ca/accommodations/" }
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
      { name: "Island West Resort", hookups: "Full hookups, Power + water", at: "", note: "On the harbour. Choose full service if you need sewer.", url: "https://islandwestresort.com/camping.cfm" },
      { name: "Ucluelet Campground", hookups: "Full hookups", at: "", note: "Full-hookup sites fit RVs from 19 to 42 ft, depending on the site.", url: "https://uclueletcampground.com/" }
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
    ]
  },
  {
    id: "parksville",
    bubble: "photos/small/parksville.webp",
    name: "Parksville",
    tagline: "Huge tidal beach and warm shallows",
    blurb: "An easy first night on the road. At low tide the sea pulls back to leave a huge stretch of warm sand and shallow pools.",
    km: 20,
    min: 23,
    lngLat: [-124.26585, 49.32127],
    side: "l",
    camps: [
      { name: "Paradise RV Park", hookups: "Full hookups", at: "", note: "30 and 50 amp power. Open all year.", url: "https://www.paradiservpark.ca/" },
      { name: "Park Sands Beach Resort", hookups: "Full hookups", at: "", note: "Across from the beach, with sewer at the site.", url: "https://parksands.com/pages/rv-sites" },
      { name: "Pathfinder Camp Resorts", hookups: "Full hookups", at: "", note: "Full-hookup sites with 30 or 50 amp power.", url: "https://pathfindercampresorts.com/locations/parksville" },
      { name: "Rathtrevor Beach Provincial Park", hookups: "No hookups", at: "", note: "Right behind the beach, with showers and a dump station.", url: "https://rlcparks.ca/parks/rathtrevor-beach" },
      { name: "Riverbend Resort", hookups: "Full hookups", at: "", note: "On the Englishman River. Takes motorhomes up to 45 ft.", url: "https://riverbendresort.bc.ca/" },
      { name: "Little Qualicum Falls Park", hookups: "No hookups", at: "Qualicum Beach", note: "Upper and Lower campgrounds, both near the falls.", url: "https://rlcparks.ca/parks/little-qualicum-falls" },
      { name: "Coombs Country Campground", hookups: "Full hookups, Power + water", at: "Coombs", note: "30 amp power. Full service adds sewer.", url: "https://www.coombscampground.com/accommodations" },
      { name: "Englishman River Falls Park", hookups: "No hookups", at: "Errington", note: "Forest sites a short walk from the falls. Shared drinking water.", url: "https://rlcparks.ca/parks/englishman-river-falls" }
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
      { name: "Sproat Lake Park", hookups: "No hookups", at: "Port Alberni", note: "Lower campground is by the lake and has the showers. Upper is across the highway.", url: "https://rlcparks.ca/parks/sproat-lake" },
      { name: "Stamp River Park", hookups: "No hookups", at: "Port Alberni", note: "Quiet sites by the river. The water tap is near the entrance.", url: "https://rlcparks.ca/parks/stamp-river" },
      { name: "China Creek Campground and Marina", hookups: "Full hookups, Power + water", at: "Port Alberni", note: "On the Alberni Inlet, popular for fishing. Some sites have no hookups.", url: "https://campchinacreek.com/camping/" },
      { name: "Great Central Lake RV Resort and Marina", hookups: "Ask about hookups", at: "Port Alberni", note: "Mostly seasonal RV sites, so call to ask about short stays.", url: "https://greatcentrallake.ca/" }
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
      { name: "Seal Bay RV Park", hookups: "Full hookups", at: "", note: "Ask for a pull-through if you have a longer RV.", url: "https://sealbayrvpark.com/rv-park/" },
      { name: "Miracle Beach Provincial Park", hookups: "No hookups", at: "Black Creek", note: "A short walk from a sandy family beach. Shared washrooms.", url: "https://explorebcparks.ca/miracle-beach-provincial-park/" }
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
      { name: "Quinsam at Elk Falls Park", hookups: "No hookups", at: "", note: "On the Quinsam River, close to Elk Falls. Shared water and a dump station.", url: "https://explorebcparks.ca/elk-falls-provincial-park/" },
      { name: "Thunderbird RV Park", hookups: "Full hookups", at: "", note: "On the spit, with 30 or 50 amp power.", url: "https://thunderbirdrvpark.com/rv-park-rates/" },
      { name: "Brown’s Bay Resort", hookups: "Full hookups", at: "", note: "On the ocean north of town, with 30 or 50 amp power. Ask for directions for a big RV.", url: "https://brownsbayresort.com/rv-park/" },
      { name: "Morton Lake Provincial Park", hookups: "No hookups", at: "Campbell River area", note: "A small lake campground at the end of 12 km of gravel logging road.", url: "https://explorebcparks.ca/morton-lake-provincial-park/" }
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
      { name: "Buttle Lake, Strathcona Provincial Park", hookups: "No hookups", at: "Campbell River area", note: "Lakeside sites with a sandy beach. Choose Buttle Lake when you book Strathcona.", url: "https://bcparks.ca/strathcona-park/" }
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
      { name: "Gordon Bay Park", hookups: "No hookups", at: "Lake Cowichan", note: "A warm swimming beach on Cowichan Lake. Services are reduced in winter.", url: "https://bcparks.ca/gordon-bay-park/" },
      { name: "Lakeview Park Campground", hookups: "Power + water", at: "Lake Cowichan", note: "Sites 2 to 30 and 35 to 38 have power and water for an extra fee.", url: "https://lakecowichan.ca/camping.php" },
      { name: "Stoltz Pool", hookups: "No hookups", at: "Cowichan River", note: "Well-spaced sites by the Cowichan River.", url: "https://bcparks.ca/cowichan-river-park/" },
      { name: "Van Isle Cowichan RV Park", hookups: "Full hookups, Power + water", at: "Duncan", note: "Full-service sites take up to 40 ft, and pull-throughs up to 45 ft.", url: "https://vanislecowichanrvpark.com/" }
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
      { name: "Pedder Bay RV Resort", hookups: "Full hookups", at: "Metchosin", note: "A quiet marina resort on the ocean, about 40 minutes from downtown Victoria.", url: "https://pedderbay.com/rv-resort/rv-sites/" },
      { name: "Goldstream Park", hookups: "No hookups", at: "Langford", note: "Big cedars, 25 minutes from downtown Victoria.", url: "https://rlcparks.ca/parks/goldstream" },
      { name: "Island View Beach Regional Park", hookups: "No hookups", at: "Central Saanich", note: "Seasonal sites beside the beach. Shared drinking water. Book online.", url: "https://www.crd.ca/parks-recreation/find-park-or-trail/island-view-beach-regional-park" },
      { name: "Salish Seaside RV Resort (RV Haven)", hookups: "Full hookups", at: "", note: "By the water in Esquimalt, close to downtown.", url: "https://victoriarv.squarespace.com/rvresort" },
      { name: "Weir’s Beach RV Resort", hookups: "Full hookups", at: "Metchosin", note: "On the beach. Ask which sites have 50 amp power.", url: "https://www.weirsbeachrvresort.com/amenities" }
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
      { name: "Sunny Shores", hookups: "Full hookups", at: "", note: "By the water in Sooke. Hookups vary by site, and there’s a second entrance for big RVs.", url: "https://www.sunnyshorescamping.com/" },
      { name: "French Beach Park", hookups: "No hookups", at: "Shirley", note: "Forest sites a short walk from the beach. Shared taps and a seasonal dump station.", url: "https://rlcparks.ca/parks/french-beach" }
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
      { name: "Fairy Lake Recreation Site", note: "Simple lakeside sites just outside the village.", url: "https://www.sitesandtrailsbc.ca/resource/REC0268" },
      { name: "Lizard Lake Recreation Site", note: "Small swimming lake on the road to Lake Cowichan.", url: "https://www.sitesandtrailsbc.ca/resource/REC0269" }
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
      { name: "Alder Bay RV Park", hookups: "Full hookups", at: "Between Port McNeill and Telegraph Cove", note: "On the ocean, with a beach, boat launch and laundry. Power is 15 or 30 amp.", url: "https://www.alderbay.com/" },
      { name: "Forest Campground, Telegraph Cove Resort", hookups: "Full hookups, Power + water", at: "Telegraph Cove", note: "In the trees, a ten-minute walk from the boardwalk. Open May to September, with a dump station.", url: "https://telegraphcoveresort.com/campground/" },
      { name: "Cluxewe Resort", hookups: "Full hookups, Power + water, Power only", at: "Port McNeill", note: "On a pebble beach. Hookups vary, so check your exact site.", url: "https://cluxeweresort.com/rv-sites/" }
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
    ]
  },
  {
    id: "port-hardy",
    bubble: "photos/small/port-hardy.webp",
    name: "Port Hardy",
    tagline: "Gateway to Cape Scott",
    blurb: "The top of the Island Highway. Use it as a base for remote beaches, or as the last stop before the Inside Passage ferry.",
    note: "San Josef Bay and Cape Scott are reached by gravel logging roads. If you’re renting, check that your rental terms allow them.",
    km: 370,
    min: 289,
    lngLat: [-127.4882, 50.70127],
    side: "r",
    camps: [
      { name: "Port Hardy RV Resort", hookups: "Full hookups", at: "", note: "By the Quatse River. Ask for a full-hookup site.", url: "https://porthardyrvresort.com/camping/" },
      { name: "Cluxewe Resort", hookups: "Full hookups, Power + water, Power only", at: "Port McNeill", note: "On a pebble beach. Hookups vary, so check your exact site.", url: "https://cluxeweresort.com/rv-sites/" }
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
    ]
  },
  {
    id: "nanaimo",
    bubble: "photos/small/nanaimo.webp",
    name: "Nanaimo",
    tagline: "Harbour city, close to the ferries",
    blurb: "Where most trips begin. Camp by the ocean or a lake, walk the harbourfront, and hop a small ferry to a car-free island park.",
    km: 14,
    min: 13,
    lngLat: [-123.98031, 49.16607],
    side: "r",
    camps: [
      { name: "Living Forest Oceanside Campground and RV Park", hookups: "Full hookups", at: "Nanaimo", note: "On the ocean by the Nanaimo River estuary. Full, partial and no-service sites, open all year.", url: "https://www.livingforest.com/" },
      { name: "Westwood Lake Campgrounds", hookups: "Full hookups", at: "Nanaimo", note: "Beside Westwood Lake, with serviced RV sites and tent camping.", url: "https://www.westwoodlakecampgrounds.com/" },
      { name: "Brannen Lake RV Park and Campsite", hookups: "Full hookups", at: "North Nanaimo", note: "A sandy beach on Brannen Lake, next to a farm. Open May to mid-October.", url: "https://www.supernaturalbc.com/listings/brannen-lake-rv-park-and-campsite-4552800" },
      { name: "Mountainaire Campground and RV Park", hookups: "Full hookups, Power + water", at: "South of Nanaimo", note: "Open and wooded sites near the Nanaimo River, with 30 and 50 amp power.", url: "https://mountainairervpark.com/" },
      { name: "Rondalyn Resort", hookups: "Full hookups", at: "Near Ladysmith", note: "On Haslam Creek, with a pool and room for big rigs. Open all year.", url: "https://parkbridge.com/en/resort/resort-detail/rondalyn" }
    ],
    todo: [
      "Take the foot ferry to Saysutshun (Newcastle Island)",
      "Walk the harbourfront to the Bastion",
      "Swim at Westwood Lake",
      "Hike to the top of Mount Benson",
      "Try a Nanaimo bar where they were named"
    ],
    photos: [
      { src: "photos/nanaimo-harbour.webp", caption: "Nanaimo Harbour", alt: "Boats moored in Nanaimo Harbour with the city and hills behind", by: "galina75", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Nanaimo_harbour.jpg" }
    ]
  },
  {
    id: "gulf-islands",
    bubble: "photos/small/gulf-islands.webp",
    name: "Gulf Islands",
    tagline: "Quiet islands, one short ferry away",
    blurb: "Small farms, artists and calm water. Salt Spring has the most to do, Galiano and Pender are quieter, and Gabriola is 20 minutes from Nanaimo.",
    km: 1,
    min: 1,
    lngLat: [-123.38211, 48.77231],
    side: "r",
    note: "Every island needs a ferry. The drive shown goes to Salt Spring by the Crofton ferry, and leaves out the wait.",
    camps: [
      { name: "Ruckle Park", hookups: "No hookups", at: "Salt Spring Island", note: "Grassy tent sites above the water, and a few drive-in sites. Ferries go right past.", url: "https://bcparks.ca/ruckle-park/" },
      { name: "Cedar Beach Resort", hookups: "Full hookups", at: "Salt Spring Island", note: "RV sites with 30 amp power near St. Mary Lake.", url: "https://saltspring-accommodations.com/rv-and-campsites/" },
      { name: "Montague Harbour Marine Park", hookups: "No hookups", at: "Galiano Island", note: "Shell beaches and sunsets, with drive-in and walk-in sites.", url: "https://bcparks.ca/montague-harbour-marine-park/" },
      { name: "Prior Centennial Campground", hookups: "No hookups", at: "Pender Island", note: "A small forest campground in the national park. Open mid-May to September.", url: "https://parks.canada.ca/pn-np/bc/gulf/activ/camping/campinglavantpays-frontcountrycamping" },
      { name: "Descanso Bay Regional Park", hookups: "", at: "Gabriola Island", note: "By the ocean, about 1.5 km from the ferry. Book up to four months ahead.", url: "https://rdn.bc.ca/camping-at-descanso-bay" }
    ],
    todo: [
      "Browse the Saturday Market in Ganges",
      "Drive up Mount Maxwell for the view",
      "See the Malaspina Galleries on Gabriola",
      "Walk the shell beaches at Montague Harbour",
      "Paddle the calm water between the islands"
    ],
    photos: [
      { src: "photos/gulf-islands-ruckle.webp", caption: "The view from Ruckle Park", alt: "A BC Ferries ship passing the rocky shore of Ruckle Park on Salt Spring Island", by: "Michal Klajban", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:View_from_Ruckle_Campground_towards_North_Pender_Island,_Saltspring_Island,_Canada_05.jpg" }
    ]
  },
  {
    id: "bamfield",
    bubble: "photos/small/bamfield.webp",
    name: "Bamfield",
    tagline: "A boardwalk village on Barkley Sound",
    blurb: "The quiet side of the west coast. Half the village is reached by water, and the beach at Pachena Bay is wide, sandy and rarely busy.",
    km: 1,
    min: 1,
    lngLat: [-125.11447, 48.79312],
    side: "l",
    note: "The road from Port Alberni was sealed in 2023, but it’s still a working logging road.",
    camps: [
      { name: "Pachena Bay Campground", hookups: "", at: "Anacla", note: "Behind the beach, beside the start of the West Coast Trail. Run by the Huu-ay-aht First Nations. Ask about RV sites.", url: "https://www.pachenabaycampground.ca" },
      { name: "Eileen Scott Centennial Park", hookups: "No hookups listed", at: "Bamfield", note: "A small community campground by the boat launch, with fire pits and showers by donation.", url: "https://bamfieldparks.com/facilities/campground/" }
    ],
    todo: [
      "Walk the sand at Pachena Bay",
      "Hike to the Pachena Point Lighthouse",
      "Stroll the boardwalk in West Bamfield",
      "Hike to Brady’s Beach",
      "Kayak or fish in Barkley Sound"
    ],
    photos: [
      { src: "photos/bamfield-inlet.webp", caption: "Bamfield Inlet", alt: "Docks and boats on calm Bamfield Inlet with forest on both sides", by: "Grungaloo", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Bamfield_Inlet.jpg" }
    ]
  },
  {
    id: "gold-river",
    bubble: "photos/small/gold-river.webp",
    name: "Gold River",
    tagline: "Nootka Sound, mountains and caves",
    blurb: "Past Strathcona Park the highway drops to the sea. Fish and paddle Nootka Sound, or keep going on gravel to Tahsis.",
    km: 1,
    min: 1,
    lngLat: [-126.0513, 49.7815],
    side: "l",
    camps: [
      { name: "Gold River Municipal Campground", hookups: "No hookups", at: "Gold River", note: "On the river, about 5 km from the village, with pit toilets and fire pits.", url: "https://www.destinationgoldriver.ca/camping-picnics" },
      { name: "Muchalat Lake", hookups: "No hookups", at: "North of Gold River", note: "A lakeside recreation site with a beach, dock and boat launch.", url: "https://www.sitesandtrailsbc.ca/resource/REC0258" },
      { name: "Cougar Creek", hookups: "No hookups", at: "Nootka Sound", note: "A popular fishing campground on Tlupana Inlet, reached by gravel road.", url: "https://www.sitesandtrailsbc.ca/resource/REC0471" },
      { name: "Moutcha Bay Resort", hookups: "Power + water", at: "Nootka Sound", note: "A fishing resort with a marina and restaurant, about 40 minutes past Gold River on rough gravel.", url: "https://www.nootkamarineadventures.com/resorts/moutcha-bay-resort/rv-and-camping/" }
    ],
    todo: [
      "Take the working freight boat into Nootka Sound",
      "See the Upana Caves",
      "Drive the Tree to Sea road to Tahsis",
      "Fish or paddle in Muchalat Inlet",
      "Swim at Muchalat Lake"
    ],
    photos: [
      { src: "photos/gold-river-muchalat-inlet.webp", caption: "Muchalat Inlet", alt: "Fishing boats at a dock on Muchalat Inlet below steep green mountains", by: "Wasrts", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Muchalat_Inlet_Nootka_Sound.JPG" }
    ]
  }
];

/* Areas grouped the way people here talk about the Island. New areas go at the end of PLACES,
 * because links to shared trips count on the order. */
window.REGIONS = [
  { id: "central", name: "Central Island", areas: ["nanaimo", "parksville", "sproat-lake", "comox-valley"] },
  { id: "south", name: "South Island", areas: ["victoria", "sooke", "port-renfrew", "lake-cowichan"] },
  { id: "gulf", name: "Gulf Islands", areas: ["gulf-islands"] },
  { id: "west", name: "West Coast", areas: ["tofino", "ucluelet", "bamfield"] },
  { id: "north", name: "North Island", areas: ["campbell-river", "strathcona", "gold-river", "telegraph-cove", "port-hardy"] }
];
/* The areas as <option>s under their regions. picked is the id to select. */
/* Two sizes of each photo, for the browser to choose from */
window.photoSet = function (src) { return src.replace('photos/', 'photos/mid/') + ' 640w, ' + src + ' 1000w'; };
window.areaOptions = function (picked) {
  return window.REGIONS.map(function (r) {
    return '<optgroup label="' + r.name + '">' + r.areas.map(function (id) {
      var p = window.PLACES.filter(function (x) { return x.id === id; })[0];
      return '<option value="' + id + '"' + (id === picked ? ' selected' : '') + '>' + p.name + '</option>';
    }).join('') + '</optgroup>';
  }).join('');
};
