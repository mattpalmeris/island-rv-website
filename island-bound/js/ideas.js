/* Ready-made trips: edit, add or remove. Also used to build guides/vancouver-island-rv-itinerary.html
 * Each stop is [place id, nights, campground, why campers rate it, who said so]. The campground must match a name in places.js or campsites.js.
 * The reasons are our own short summaries of trip reports, read in December 2026. STAYS lists the reports. */
window.STAYS = {
  forum: ['Airstream owners’ forum', 'https://www.airforums.com/threads/vancouver-island-british-columbia-where-to-camp-what-should-we-visit.1439141/'],
  canucks: ['Traveling Canucks', 'https://travelingcanucks.com/2021/09/family-rv-camping-trip/'],
  planit: ['PlanIt Adventures', 'https://planitadventures.com/camping-in-beautiful-north-vancouver-island-ultimate-6-day-road-trip/'],
  offtrack: ['Off Track Travel', 'https://offtracktravel.ca/camping-vancouver-island/'],
  circle: ['Off Track Travel', 'https://offtracktravel.ca/pacific-marine-circle-route/'],
  happiest: ['Happiest Outdoors', 'https://happiestoutdoors.ca/pacific-marine-circle-route/'],
  trek: ['Time.Travel.Trek.', 'https://timetraveltrek.com/vancouver-island-camping-road-trip/'],
  tonic: ['Travel Bug Tonic', 'https://www.travelbugtonic.com/travel-blog/north-vancouver-island']
};
window.IDEAS = [
  { name: 'Surf and rainforest', start: 'nanaimo', photo: 'photos/tofino-cox-bay.webp', alt: 'Turquoise surf along Cox Bay near Tofino', stops: [
    ['sproat-lake', 1, 'Sproat Lake Park', 'An Islander’s pick for paddling and swimming, once the lake warms up in July.', 'forum'],
    ['tofino', 3, 'Surf Grove Campground', 'Three campers on the forum recommend it, close to the beach at Cox Bay. One calls it pricey.', 'forum'],
    ['ucluelet', 1, 'Surf Junction Campground', 'A forest camp with a hot tub and sauna, for after the surf.', 'offtrack'],
    ['parksville', 1, 'Rathtrevor Beach Provincial Park', 'Big low-tide beach, sunsets, hot showers and a playground.', 'trek']],
    line: 'Cross the Island through Cathedral Grove, spend your time on the open Pacific, then finish on warm sand.' },
  { name: 'South Island loop', start: 'nanaimo', photo: 'photos/sooke-mystic-beach.webp', alt: 'Mystic Beach near Sooke', stops: [
    ['lake-cowichan', 2, 'Gordon Bay Park', 'A sandy beach on Cowichan Lake that’s good for swimming and paddling.', 'offtrack'],
    ['port-renfrew', 2, 'Pacheedaht Campground', 'Right on the beach. The writer loves it, most of all at sunset.', 'happiest'],
    ['sooke', 1, 'Jordan River Regional Park', 'A favourite for its oceanfront sites, though few have shade or privacy. No bookings, so keep French Beach as a backup.', 'offtrack'],
    ['victoria', 2, 'Salish Seaside RV Resort (RV Haven)', 'You can walk downtown from your site.', 'forum']],
    line: 'A warm lake, big trees and tide pools, wild beaches, then the city. Short drives, and you never retrace much of the road.' },
  { name: 'North for the whales', start: 'nanaimo', photo: 'photos/telegraph-cove-boardwalk.webp', alt: 'The boardwalk at Telegraph Cove', stops: [
    ['comox-valley', 2, 'Kitty Coleman Beach Park', 'Low-cost oceanfront sites with wide sea views. First come, first served, with less privacy.', 'offtrack'],
    ['telegraph-cove', 3, 'Alder Bay RV Park', 'Oceanfront between Port McNeill and Telegraph Cove. Kids can fish and search the beach at low tide.', 'canucks'],
    ['campbell-river', 2, 'Quinsam at Elk Falls Park', 'Close to the waterfall and suspension bridge. It was full by evening, so book ahead.', 'trek']],
    line: 'Break the drive north with beach days, then give Johnstone Strait three nights for the best chance of seeing orcas.' },
  { name: 'The whole Island', start: 'victoria', photo: 'photos/port-hardy-san-josef-bay.webp', alt: 'White sand at San Josef Bay, Cape Scott', stops: [
    ['victoria', 2, 'Pedder Bay RV Resort', 'Liked for its peace and quiet, about 25 km from downtown.', 'forum'],
    ['lake-cowichan', 1, 'Gordon Bay Park', 'A sandy beach on Cowichan Lake that’s good for swimming and paddling.', 'offtrack'],
    ['tofino', 3, 'Green Point Campground', 'On a forested bluff above Long Beach, with a short trail to the sand.', 'offtrack'],
    ['strathcona', 2, 'Ralph River, Strathcona Provincial Park', 'Quiet lakeside sites in old-growth forest.', 'offtrack'],
    ['port-hardy', 2, 'Port Hardy RV Resort', 'Some sites back onto the Quatse River, where the kids fished for hours.', 'canucks'],
    ['telegraph-cove', 2, 'Cluxewe Resort', 'Oceanfront on a spit, with calm water for kayaking, eagles and otters.', 'tonic'],
    ['parksville', 2, 'Rathtrevor Beach Provincial Park', 'Big low-tide beach, sunsets, hot showers and a playground.', 'trek']],
    line: 'Two weeks from the capital to the top of the Island Highway and back, with the west coast and the mountains on the way.' },
  { name: 'Wild coast long weekend', start: 'victoria', photo: 'photos/port-renfrew-sombrio.webp', alt: 'Sombrio Beach near Port Renfrew', stops: [
    ['sooke', 1, 'French Beach Park', 'Suggested as the first night on this route, close to the beaches past Sooke.', 'circle'],
    ['port-renfrew', 1, 'Pacheedaht Campground', 'Right on the beach. The writer loves it, most of all at sunset.', 'happiest'],
    ['lake-cowichan', 1, 'Gordon Bay Park', 'A sandy beach on Cowichan Lake that’s good for swimming and paddling.', 'offtrack']],
    line: 'The Pacific Marine Circle Route: surf beaches, giant trees and a warm lake, all in three nights from Victoria.' },
  { name: 'North Island fishing trip', start: 'nanaimo', photo: 'photos/gold-river-muchalat-inlet.webp', alt: 'Fishing boats on Muchalat Inlet near Gold River', stops: [
    ['campbell-river', 1, 'Quinsam at Elk Falls Park', 'They rate the salmon fishing, the waterfall and the suspension bridge.', 'planit'],
    ['telegraph-cove', 2, 'Alder Bay RV Park', 'A great little beach and a fish and chips truck. It’s open and busy with RVs.', 'planit'],
    ['port-hardy', 2, 'Port Hardy RV Resort', 'Some sites back onto the Quatse River, where the kids fished for hours.', 'canucks'],
    ['gold-river', 3, 'Moutcha Bay Resort', 'The highlight of one family’s RV trip, for its privacy and fishing. The road in is rough gravel, so ask your rental company first.', 'canucks']],
    line: 'Salmon rivers, whales and Nootka Sound, based on a route one Canadian family drove in a rented RV.' }
];
