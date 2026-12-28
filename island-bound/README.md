# Island Bound

A static trip-planning site for Vancouver Island. Upload the folder to any web host, or serve it with GitHub Pages. After changing places, campsites, dump stations or trips, run `node tools/build.js` to rebuild the guides and sitemap.

- `js/places.js`: destinations, campgrounds, things to do, photos and their credits
- `js/campsites.js`: provincial, recreation and Mosaic campsites, with their sources and the date checked
- `js/rv.js`: which RVs fit which campground (`FIT`), and the dump stations (`DUMPS`)
- `js/partners.js`: Island RV and any other sponsored rental companies
- `js/trip.js`: the itinerary, the campground finder and saved places
- `js/ideas.js`: the ready-made trips
- `js/extras.js`: the trip builder, checklist, countdown, calendar and offline support (`sw.js`)
- `tools/build.js`: writes `guides/`, `sitemap.xml` and `robots.txt`. The web address is `BASE`, at the top
- `share/`: the pictures shown when a page is shared
- `js/routes.js`, `js/legs.js`: the roads, and the drive between any two places
- `js/map.js`, `js/van.js`: the map and the 3D van, adapted from Hudson Palmer's map for the Island RV website
- `logo/`: `wide` (header), `main` (stacked, footer), `icon` (browser and app), `one-colour` (decals, shirts). The `-white` ones go on dark backgrounds. Lettering is Caprasimo and Righteous, already turned into shapes
- `css/site.css`: colours and layout

Areas are grouped by `window.REGIONS` at the end of `js/places.js`. Add new areas at the end of `PLACES`, because shared trip links count on the order.

The live map uses OpenFreeMap tiles and AWS Terrain Tiles. If they can't be reached, a simpler map in `data/` is drawn.
Photos need their credits kept: see `by` and `license` in `js/places.js`. Map data © OpenStreetMap contributors (ODbL).

Look: headings are Caprasimo (the logo's lettering), text is Cabin. The brick, orange and gold stripes are `--bands` in `css/site.css`. `logo/road.svg` is the stripe drawing behind "Build me a trip".
Speed: `node tools/build.js` also joins and shrinks js/ and css/ into `app.min.js`, `app.min.css` and `site.min.css` (run `npm i esbuild` first). The live pages load only those, so always run it after an edit. New photos also need a 640-pixel copy in `photos/mid/`.
