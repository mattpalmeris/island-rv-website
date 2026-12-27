# Island Bound

A static trip-planning site for Vancouver Island. No build step: upload the folder to any web host, or serve it with GitHub Pages.

- `js/places.js`: destinations, campgrounds, things to do, photos and their credits
- `js/campsites.js`: provincial, recreation and Mosaic campsites, with their sources and the date checked
- `js/rv.js`: which RVs fit which campground (`FIT`), and the dump stations (`DUMPS`)
- `js/partners.js`: Island RV and any other sponsored rental companies
- `js/trip.js`: the itinerary, and the ready-made trips (`IDEAS`, near the top)
- `js/routes.js`, `js/legs.js`: the roads, and the drive between any two places
- `js/map.js`, `js/van.js`: the map and the 3D van, adapted from Hudson Palmer's map for the Island RV website
- `logo/`: `main` (name on the road), `wide` (header, van side), `icon` (browser and app)
- `css/site.css`: colours and layout

To do before launch: replace the hand-placed Highway 14 line (French Beach to Port Renfrew) in `js/legs.js` with a real route.

The live map uses OpenFreeMap tiles and AWS Terrain Tiles. If they can't be reached, a simpler map in `data/` is drawn.
Photos need their credits kept: see `by` and `license` in `js/places.js`. Map data © OpenStreetMap contributors (ODbL).
