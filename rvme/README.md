# RVme demo

A demo of RVme, a site for renting RVs from local owners on Vancouver Island. It is plain HTML, so GitHub Pages serves it as it is.

- `index.html`: the whole site
- `demo.js`: demo storage. Requests, logins, messages and reviews stay in the visitor's own browser and are never sent
- `photos/`: RV photos from the Island RV website, and `scene-*` photos of the coast and forest
- `logo.svg`: the RVme logo

Before a real launch:

1. Connect the Supabase database in place of `demo.js`.
2. Replace the sample nightly rates.
3. Remove `<meta name="robots" content="noindex">` from `index.html`, so search engines can list the site.

Photo credits are at the bottom of the site. Keep them.
