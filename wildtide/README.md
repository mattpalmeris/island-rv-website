# Wild Tide

Static site for www.wildtide.ca. Edit the words in `tools/build.py`, then run `python3 tools/build.py`.

- `play.js`: the map, season picker, quiz and ocean sound on the home page. `node wildtide/tools/make-map.js` (from the repository root) rebakes the map.
- Tide times are linked, not shown: the Canadian Hydrographic Service licence bars commercial use of its data without permission.
- Preview builds carry a `noindex` tag. When the domain is pointed here, run `python3 tools/build.py --live`.
- The trip request form opens an email to adventure@wildtide.ca. Nothing is stored.
- When moving the domain, change only the web records. Leave the MX (mail) records alone so the email keeps working.
- Beach, urchin and bottle photos are from the original Wild Tide site. Other photos keep their credits (`CREDIT` in `tools/build.py`).
- Wording: Wild Tide offers self-guided experiences and acts as liaison. Don't list or promote other tour companies. Don't write "guide" for our own service, and don't name a Nation or business as a partner without its written okay.
- Don't add First Nations designs or art unless commissioned from the artist.
