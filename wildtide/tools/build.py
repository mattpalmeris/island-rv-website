#!/usr/bin/env python3
"""Builds the Wild Tide pages. Run: python3 tools/build.py   (add --live when the site moves to www.wildtide.ca)
Preview builds ask Google not to index them, so they don't compete with the current site."""
import sys, os, json, html
LIVE = '--live' in sys.argv
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SITE = 'https://www.wildtide.ca/'
PHONE, TEL, MAIL = '(250) 465-8530', '+12504658530', 'adventure@wildtide.ca'

NAV = [('', 'Trips', '#trips'), ('surfing/', 'Surfing', ''), ('hiking/', 'Hiking', ''), ('mountain-biking/', 'Biking', ''), ('first-nations/', 'First Nations', ''), ('about/', 'About', '')]

SWELL = '''<svg class="swell" viewBox="0 0 1440 206" preserveAspectRatio="none" aria-hidden="true">
<path fill="#f6b24f" d="M0 70C200 10 420 10 700 62s520 70 740 6V240H0z"/><path fill="#e8803a" d="M0 92C200 32 420 32 700 84s520 70 740 6V240H0z"/>
<path fill="#8f2f38" d="M0 114C200 54 420 54 700 106s520 70 740 6V240H0z"/><path fill="#dce8e1" d="M0 136C200 76 420 76 700 128s520 70 740 6V240H0z"/></svg>'''

def pic(root, name, alt, w, h, cls='', lazy=True):
    big = 1000 if name in ('san-josef','boardwalk','cumberland','cathedral-grove') else w
    return f'<img class="{cls}" src="{root}img/{name}-760.webp" srcset="{root}img/{name}-760.webp 760w, {root}img/{name}.webp {big}w" sizes="(min-width:900px) 50vw, 100vw" width="{w}" height="{h}" alt="{html.escape(alt)}"{" loading=lazy" if lazy else ""}>'

CREDIT = {
 'san-josef': '<a href="https://commons.wikimedia.org/wiki/File:Long_White_Beach,_Cape_Scott_Provincial_Park.jpg">San Josef Bay, by David Stanley</a>, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>',
 'boardwalk': '<a href="https://commons.wikimedia.org/wiki/File:Wheelchair_Accessible_Trail,_Cape_Scott_Provincial_Park.jpg">Boardwalk in Cape Scott Park, by David Stanley</a>, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>',
 'cumberland': '<a href="https://unsplash.com/photos/SxX1tRdbEUE">Cumberland forest, by Jesse Bauer</a>',
 'cathedral-grove': '<a href="https://unsplash.com/photos/Gd1kqgX_KP0">Cathedral Grove, by Claude Laprise</a>',
}
def fig(root, name, alt, w=1000, h=667):
    c = CREDIT.get(name)
    return f'<figure>{pic(root,name,alt,w,h)}' + (f'<figcaption>{c}</figcaption>' if c else '') + '</figure>'

def page(path, title, desc, body, hero_img=False):
    root = '../' if path else ''
    nav = ''.join(f'<a href="{(root or "./") + p + h if p or h else root}"' + (' aria-current="page"' if p and p == path else '') + f'>{n}</a>' for p, n, h in NAV)
    ld = json.dumps({"@context":"https://schema.org","@type":"Organization","name":"Wild Tide","alternateName":"Wild Tide Vancouver Island Adventures","url":SITE,"logo":SITE+"img/icon.png","telephone":TEL,"email":MAIL,"areaServed":"Vancouver Island, British Columbia"})
    pre = f'<link rel="preload" as="image" href="img/sunset-driftwood.webp" media="(min-width:700px)"><link rel="preload" as="image" href="img/sunset-driftwood-tall.webp" media="(max-width:699px)">' if hero_img else ''
    doc = f'''<!DOCTYPE html>
<html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
{'' if LIVE else '<meta name="robots" content="noindex">'}
<link rel="canonical" href="{SITE}{path}"><link rel="icon" href="{root}img/icon.png"><meta name="theme-color" content="#123b3a">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{SITE}img/share.jpg"><meta property="og:type" content="website"><meta property="og:url" content="{SITE}{path}">
<link rel="preload" href="{root}fonts/shrikhand.woff2" as="font" type="font/woff2" crossorigin>{pre}
<link rel="stylesheet" href="{root}site.css?v=8"><script type="application/ld+json">{ld}</script></head>
<body class="{'home' if not path else 'inner'}"><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="{root or './'}"><img src="{root}img/logo-light.webp" width="595" height="596" alt="Wild Tide, home"></a>
<button class="menu" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav" aria-label="Main">{nav}<a class="btn" href="{root or './'}#request">Plan my trip</a></nav></header>
<main id="main">{body}</main>
<footer><div class="wrap foot"><img src="{root}img/logo-light.webp" width="595" height="596" alt="" loading="lazy">
<div><p class="big">Vancouver Island. Wild. Yours.</p><p><a href="tel:{TEL}">{PHONE}</a><br><a href="mailto:{MAIL}">{MAIL}</a></p></div>
<div><p>Wild Tide designs self-guided Vancouver Island experiences. If part of your trip needs a licensed operator, such as a boat trip or a surf lesson, we’ll tell you who runs it before you commit.</p>
<p>Vancouver Island is the home of the Kwakwa̱ka̱ʼwakw, Nuu-chah-nulth and Coast Salish peoples.</p><p>© 2026 Wild Tide</p></div></div></footer>
<script src="{root}site.js?v=3" defer></script>{"" if path else "<script src=play.js?v=6 defer></script>"}</body></html>'''
    d = os.path.join(OUT, path); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w').write(doc)

# ---------- trips ----------
TRIPS = [
 (3, 'The long weekend', 'Tofino and Ucluelet',
  'Three days of surf, sand and rainforest on the west coast. Good for a first trip, or a first wave.',
  [('Day 1','Over the mountains','Leave Nanaimo and stop to walk among the giants at Cathedral Grove. It’s about three hours of driving to the coast, so you can be on the sand for sunset.'),
   ('Day 2','In the water','A surf lesson or a rented board in the morning. Cox Bay, Chesterman and Long Beach each suit a different day, and we’ll tell you which suits yours.'),
   ('Day 3','By boat or on foot','Get out on Clayoquot Sound, or walk the Lighthouse Loop on Ucluelet’s Wild Pacific Trail. Then home.')],
  ['Book lessons and campsites early for summer','Winter brings bigger swell and storm watching']),
 (5, 'The north end', 'Port McNeill, Alert Bay and Cape Scott',
  'Whales, big houses and totem poles, then a white sand beach at the far end of a gravel road.',
  [('Day 1','Drive north','Nanaimo to Port McNeill is around four hours without stops. Break it at Elk Falls near Campbell River.'),
   ('Day 2','Alert Bay','Take the ferry to Cormorant Island and give the U’mista Cultural Centre a proper visit. It holds potlatch regalia that was seized by the government and brought home.'),
   ('Day 3','On the water','A day for whales or grizzlies. The main season is June to September.'),
   ('Day 4','San Josef Bay','About two hours of gravel logging road from Port Hardy, then an easy 2.5 km walk to the beach. Go at low tide for the sea stacks.'),
   ('Day 5','Home, slowly','Breakfast in Port Hardy, then south down the island highway.')],
  ['The road to Cape Scott is an active logging road and no place for a motorhome. A shuttle from Port Hardy may be an option','Rain gear in every season']),
 (7, 'Both coasts', 'Tofino, Cumberland and Port Hardy',
  'Surf first, then singletrack, then the quiet north. The one to pick if you can’t choose.',
  [('Days 1 and 2','Tofino and Ucluelet','Two nights by the beach, with time for a lesson and a boat trip.'),
   ('Day 3','Across to Cumberland','Back over the mountains to an old coal town that now runs on coffee and bike trails.'),
   ('Day 4','Ride or rest','Rent a bike for the Cumberland trails, or take the lake and brewery version of the day.'),
   ('Days 5 and 6','Port Hardy','Spend one day at San Josef Bay and one on the water.'),
   ('Day 7','South again','About four and a half hours back to Nanaimo, plus stops.')],
  ['Two long driving days. We can cut one if you fly home from the north','Works with a tent, a van or hotel rooms']),
 (10, 'The slow one', 'West coast, Strathcona and the north',
  'Time to wait out the rain, catch the good swell and stay an extra night where you like it.',
  [('Days 1 to 3','Tofino and Ucluelet','Three nights, so one bad-weather day doesn’t matter.'),
   ('Day 4','Cumberland','Forest trails on foot or by bike.'),
   ('Days 5 and 6','Strathcona and Gold River','Alpine lakes and day hikes in BC’s oldest provincial park, then the inlets of Nootka Sound.'),
   ('Days 7 to 9','Alert Bay, Port Hardy and San Josef Bay','Culture, whales and the big empty beach, with a night camped on the sand if you’re set up for it.'),
   ('Day 10','Home','One last coffee in Port McNeill, then the highway south.')],
  ['Gives you the best odds on weather and wildlife','Beach camping needs a backcountry permit and bear-safe food storage']),
]
STRIPES = {3:('#f6b24f','#8f2f38','#123b3a'),5:('#f7faf6','#e8803a','#8f2f38'),7:('#8f2f38','#f6b24f','#f7faf6'),10:('#123b3a','#e8803a','#f6b24f')}
def board(d, H):
    a,b,c = STRIPES[d]; txt = '#f7faf6' if d in (7,10) else '#123b3a'
    p = f'M50 3C74 {H*.13:.0f} 91 {H*.3:.0f} 91 {H*.55:.0f}C91 {H*.8:.0f} 80 {H-14} 66 {H-3}L34 {H-3}C20 {H-14} 9 {H*.8:.0f} 9 {H*.55:.0f}C9 {H*.3:.0f} 26 {H*.13:.0f} 50 3Z'
    y = H*.66
    bands = ''.join(f'<path fill="none" stroke="{s}" stroke-width="13" d="M-10 {y+i*13:.0f}Q25 {y-26+i*13:.0f} 50 {y+i*13:.0f}T110 {y+i*13:.0f}"/>' for i,s in enumerate((b,c,b)))
    return f'''<svg viewBox="0 0 100 {H}" aria-hidden="true"><defs><clipPath id="c{d}"><path d="{p}"/></clipPath></defs><g clip-path="url(#c{d})"><path fill="{a}" d="{p}"/>{bands}<path stroke="{txt}" stroke-opacity=".35" stroke-width="1.5" d="M50 0V{H}"/></g><rect x="24" y="{H*.29-4:.0f}" width="52" height="58" fill="{a}"/><text x="50" y="{H*.29+36:.0f}" text-anchor="middle" fill="{txt}" font-size="42">{d}</text><text x="50" y="{H*.29+51:.0f}" text-anchor="middle" fill="{txt}" font-size="13" class="u">days</text></svg>'''
rack = ''.join(f'<button type="button" role="tab" id="tab{d}" aria-controls="trip{d}" aria-selected="{"true" if d==3 else "false"}" aria-label="{d} days: {n}" data-d="{d}" style="--h:{h/3.4:.1f}">{board(d,h)}</button>' for (d,n,*_),h in zip(TRIPS,(215,250,290,340)))
panels = ''.join(f'''<article class="trip" role="tabpanel" id="trip{d}" aria-labelledby="tab{d}"><div class="trip-head"><h3>{n}</h3><p class="where">{d} days in {w}</p><p>{s}</p>
<ul class="know">{''.join(f'<li>{k}</li>' for k in kn)}</ul><a class="btn" href="#request" data-pick="{d}">Start with this trip</a></div>
<ol>{''.join(f'<li><span class="when">{a}</span><div><h4>{b}</h4><p>{c}</p></div></li>' for a,b,c in days)}</ol></article>''' for d,n,w,s,days,kn in TRIPS)

# ---------- map, seasons, quiz ----------
GEO = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'map.json')))
def xy(lon, lat): return ((lon+128.7)*180-20, (51.1-lat)*280-30)
# key: name, lon, lat, label side, trips, text, photo
STOPS = [
 ('nanaimo','Nanaimo',-123.98,49.166,'b',(3,5,7,10),'Where most trips begin. Ferries arrive here from the Vancouver side.',''),
 ('grove','Cathedral Grove',-124.665,49.288,'t',(3,),'Giant Douglas firs right beside the highway. Stop, walk slowly, look up.','cathedral-grove'),
 ('ucluelet','Ucluelet',-125.547,48.942,'l',(3,),'A working harbour town with the Wild Pacific Trail along its cliffs.',''),
 ('tofino','Tofino',-125.905,49.153,'l',(3,7,10),'Long sandy beaches and the easiest place on the island to catch a first wave.','sunbeams'),
 ('cumberland','Cumberland',-125.03,49.62,'r',(7,10),'An old coal town where the forest trails start a few minutes from the main street.','cumberland'),
 ('gold','Gold River',-126.05,49.78,'l',(10,),'The road’s end near Nootka Sound, past the peaks and lakes of Strathcona Park.',''),
 ('elk','Elk Falls',-125.33,50.04,'r',(5,),'A suspension bridge over a deep canyon, just outside Campbell River.',''),
 ('alert','Alert Bay',-126.93,50.585,'r',(5,),'A short ferry ride to Cormorant Island and the U’mista Cultural Centre.',''),
 ('hardy','Port Hardy',-127.488,50.71,'t',(5,7,10),'The end of the island highway and the start of the wild part.',''),
 ('sanjo','San Josef Bay',-128.27,50.675,'b',(5,7,10),'About two hours of gravel, an easy walk through rainforest, then white sand.','san-josef'),
 # north end extras: shown in the close-up
 ('capescott','Cape Scott',-128.42,50.775,'t',(),'The far tip of the island. It’s 23.6 km each way on foot from the trailhead, so plan on several days and plenty of mud.','boardwalk'),
 ('raft','Raft Cove',-128.235,50.585,'l',(),'A wild surf beach at the mouth of the Macjack River, reached by a short, rough forest trail. No lifeguards, no services.',''),
 ('grant','Grant Bay',-128.09,50.475,'l',(),'A long, remote sandy beach near the mouth of Quatsino Sound. Few people make it this far.',''),
 ('winter','Winter Harbour',-128.03,50.515,'r',(),'A tiny boardwalk fishing village at the end of the road. Bring what you need with you.',''),
 ('holberg','Holberg',-128.01,50.656,'r',(),'The last stop before Cape Scott. Watch for the Shoe Tree on the gravel road in.',''),
 ('coal','Coal Harbour',-127.58,50.60,'r',(),'A quiet harbour on Quatsino Sound, a short drive from Port Hardy. It was once a whaling station.',''),
 ('alice','Port Alice',-127.49,50.43,'r',(),'A small town on a long inlet, with mountains, sea caves and rough roads to the outer coast nearby.',''),
 ('mcneill','Port McNeill',-127.085,50.59,'l',(),'The ferry town for Alert Bay and Sointula, and a handy base for whale and bear trips.',''),
 ('sointula','Sointula',-127.02,50.63,'t',(),'A Finnish settlement on Malcolm Island, founded as a utopia. Orcas sometimes rub on the pebbles at Bere Point.',''),
 ('telegraph','Telegraph Cove',-126.83,50.547,'b',(),'A boardwalk village on stilts, rebuilt after the 2024 fire. The new Whale Interpretive Centre opened in 2026. Open in season.',''),
 ('huson','Little Huson Caves',-126.94,50.27,'r',(),'Limestone arches and clear green pools down a short trail, about 9 km of gravel off the highway.',''),
 ('zeballos','Zeballos',-126.845,49.98,'l',(),'An old gold mining village at the head of a steep inlet. Gravel road in, bears often seen along it in spring.',''),
 ('kyuquot','Kyuquot',-127.37,50.03,'l',(),'A remote community reached only by boat or floatplane, usually from Fair Harbour past Zeballos. Sea otter country.',''),
 ('tahsis','Tahsis',-126.66,49.92,'t',(),'A small village deep in Nootka Sound, at the end of a winding gravel road from Gold River.',''),
 # up island
 ('sayward','Sayward',-125.96,50.385,'t',(),'A quiet valley by Johnstone Strait, and a good place to break the long drive north.',''),
 ('campbell','Campbell River',-125.245,50.025,'r',(),'The last big town going north. Stock up, stroll the pier, then head for the wild end.',''),
 ('quadra','Quadra Island',-125.22,50.16,'t',(),'A ten minute ferry from Campbell River for beaches, lakes and easy forest trails.',''),
 ('strathcona','Strathcona Park',-125.6,49.78,'l',(),'BC’s oldest provincial park. Alpine lakes, big peaks and summer wildflower meadows.',''),
 ('hornby','Hornby Island',-124.65,49.53,'r',(),'Two short ferries to pale sand, carved sandstone and some of the warmest swimming around.',''),
 # west coast
 ('yuquot','Yuquot (Friendly Cove)',-126.615,49.595,'r',(),'Ancestral home of the Mowachaht/Muchalaht on Nootka Island. Reached by boat or floatplane, and the Nation charges a landing fee.',''),
 ('hotsprings','Hot Springs Cove',-126.26,49.365,'l',(),'Natural hot pools in Nism̓aakqin Park, by boat or plane from Tofino. The Ahousaht help manage it, and visitor numbers are limited.',''),
 ('meares','Meares Island',-125.84,49.185,'r',(),'A Tla-o-qui-aht Tribal Park a short boat ride from Tofino, with a boardwalk among enormous old cedars.',''),
 ('longbeach','Long Beach',-125.73,49.06,'l',(),'Kilometres of open sand and surf in Pacific Rim National Park Reserve. You need a park pass.','beach-through-trees'),
 ('brokengroup','Broken Group Islands',-125.33,48.9,'t',(),'More than a hundred small islands in Barkley Sound, loved by experienced kayakers. Boat access only.',''),
 ('bamfield','Bamfield',-125.14,48.83,'r',(),'A village split by an inlet, in Huu-ay-aht territory. The road from Port Alberni was resurfaced in 2023. Check it before you go.',''),
 ('sproat','Sproat Lake',-125.0,49.29,'t',(),'A warm summer lake on the way to Tofino, with ancient petroglyphs near the shore. Look, don’t touch.',''),
 ('alberni','Port Alberni',-124.805,49.235,'r',(),'The last full-size town before the west coast. Fuel up here, then take the mountain road slowly.',''),
 ('renfrew','Port Renfrew',-124.42,48.555,'l',(),'Tide pools at Botanical Beach, giant trees nearby, and the south end of the West Coast Trail.',''),
]
NORTH = {'alert','hardy','sanjo','capescott','raft','grant','winter','holberg','coal','alice','mcneill','sointula','telegraph','huson','zeballos','kyuquot','tahsis'}
WEST = {'tofino','ucluelet','gold','grove','yuquot','hotsprings','meares','longbeach','brokengroup','bamfield','alberni','renfrew','sproat'}
pins = ''
for k,n,lon,lat,side,trips,t,ph in STOPS:
    x,y = xy(lon,lat)
    pins += f'<button type="button" aria-label="{n}" class="pin {side}{" east" if (x > 230 if k in NORTH else x > 560) else ""}" data-trips="{",".join(map(str,trips)) or 0}" data-text="{t}" data-photo="{ph}"{" data-north" if k in NORTH else ""}{" data-west" if k in WEST else ""} data-x="{x+20:.1f}" data-y="{y+30:.1f}" style="left:{x/9.6:.2f}%;top:{y/7.9:.2f}%"><i></i><span>{n}</span></button>'
trees = ''.join(f'<use href="#tr" x="{x}" y="{y}"/>' for x,y in ((365,215),(395,240),(700,570),(740,595),(675,600),(610,455),(560,500),(800,650),(845,690)))
peaks = ''.join(f'<use href="#pk" x="{x}" y="{y}"/>' for x,y in ((455,300),(500,330),(585,365),(430,255)))
routes = ''.join(f'<g class="route" data-d="{d}">' + ''.join(f'<path class="case" d="{p}"/><path class="line" pathLength="1" d="{p}"/>' for p in ps) + '</g>' for d,ps in GEO['routes'].items())
MAP = f'''<div class="mapband"><div class="wrap"><div class="zooms" role="group" aria-label="Map view"><button type="button" data-z="" aria-pressed="true">Whole island</button><button type="button" data-z="north" aria-pressed="false">North Island</button><button type="button" data-z="west" aria-pressed="false">West coast</button></div><div class="map" id="map"><svg viewBox="20 30 960 790" role="img" aria-label="Illustrated map of Vancouver Island showing the route of the trip you picked">
<defs><g id="tr"><path fill="#123b3a" d="M0-20 9-4H5L12 9H-12L-5-4H-9z"/><path stroke="#123b3a" stroke-width="3" d="M0 8v7"/></g><g id="pk"><path fill="#b5c7bc" stroke="#123b3a" stroke-width="3" stroke-linejoin="round" d="M-30 18 0-24 30 18z"/><path fill="#f7faf6" d="M0-22 10-8 4-10 0-4-5-9-10-8z"/></g></defs>
<g class="rays"><circle cx="862" cy="150" r="104" fill="#8f2f38"/><circle cx="862" cy="150" r="80" fill="#e8803a"/><circle cx="862" cy="150" r="56" fill="#f6b24f"/></g>
<g fill="none" stroke-linejoin="round"><path stroke="#8f2f38" stroke-width="54" d="{GEO['land']}"/><path stroke="#e8803a" stroke-width="37" d="{GEO['land']}"/><path stroke="#f6b24f" stroke-width="20" d="{GEO['land']}"/></g>
<path fill="#dce8e1" d="{GEO['isles']}"/><path fill="#dce8e1" d="{GEO['land']}"/>{peaks}{trees}{routes}
<g class="whale" fill="#dce8e1"><path d="M560 96c18-30 66-32 92-6 8 8 20 6 26-6 4 18-8 30-26 28-28 14-68 12-92-16z"/><path fill="none" stroke="#dce8e1" stroke-width="4" stroke-linecap="round" d="M590 66c-2-14-14-16-18-8M594 66c2-14 14-16 18-8"/></g></svg>
<div class="pins">{pins}</div><div class="stop"><div aria-live="polite"><h3></h3><p></p></div><button type="button" class="add">Add to my trip</button></div></div>
<div class="mapbar"><div class="chips"></div></div>
<p class="credit">{len(STOPS)} places to explore. Tap a dot to see what’s there, or zoom in. Many remote roads are active gravel logging roads. Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors. The gravel and ferry legs are drawn by hand.</p></div></div>'''

# surf 1-5, rain 1-5, people 1-5
MONTHS = [
 ('January','Big storms, big surf and beaches to yourself. Bring good rain gear and book somewhere with a fireplace.',5,5,1),
 ('February','Still stormy, with calm bright days between the fronts. A quiet month for long walks.',5,4,1),
 ('March','Gray whales start passing the west coast on their way north. The forest is at its greenest.',4,4,2),
 ('April','Whales are still moving through and the days are stretching out. Pack for four seasons.',3,3,2),
 ('May','Bears come down to the shoreline to feed. Trails dry out and campsites are easier to find.',3,2,3),
 ('June','The longest days of the year. Whale and wildlife season gets going in the north.',2,2,3),
 ('July','Gentle surf and the easiest time to learn. Book campsites well ahead.',2,1,5),
 ('August','Warm inland, often foggy on the outer coast. Busy beaches in Tofino, room to breathe up north.',2,1,5),
 ('September','A local favourite: mild water, fewer people, and grizzlies gathering for the salmon.',3,2,3),
 ('October','Salmon in the rivers, golden light, and the first real storms rolling in.',4,4,2),
 ('November','Storm season is here. Watch it from a window, then walk the beach when it clears.',5,5,1),
 ('December','Short days, huge skies and very few footprints. Bring a book and a thick wetsuit.',5,5,1),
]
SEASON = f'''<section class="season"><div class="wrap split"><div><h2>When should you come?</h2><h3 class="month" aria-live="polite">July</h3><p class="mtext">{MONTHS[6][1]}</p>
<label class="slide"><span>Slide through the year</span><input type="range" min="1" max="12" value="7" step="1" id="month"><span class="ends" aria-hidden="true"><b>January</b><b>December</b></span></label>
<p class="tonight"></p><p class="fine2">Planning a beach walk? Check the <a href="https://tides.gc.ca/">official tide tables</a> first.</p></div>
<div class="scene" role="img" aria-label="Drawing of the coast that changes with the month"><svg viewBox="0 0 500 380" preserveAspectRatio="xMidYMid slice"><rect class="sky" width="500" height="380"/><circle class="sun3" cx="330" r="62" fill="#8f2f38"/><circle class="sun2" cx="330" r="48" fill="#e8803a"/><circle class="sun1" cx="330" r="34" fill="#f6b24f"/>
<path fill="#0d2c2c" d="M0 236c30-30 60-20 84-44 20 14 44 4 60 26 24 0 40 16 58 26H0z"/><g class="rain" stroke="#f7faf6" stroke-width="2.5" stroke-linecap="round">{''.join(f'<path d="M{(i*67)%500} {(i*113)%230}l-10 26"/>' for i in range(34))}</g>
<path class="w1" fill="#1c5f5c"/><path class="w2" fill="#174b49"/><path class="w3" fill="#123b3a"/><path fill="#efdcb4" d="M0 356c120-22 300 14 500-10v40H0z"/><g class="folk" fill="#8f2f38"></g></svg>
<dl><div><dt>Surf</dt><dd class="v0"></dd></div><div><dt>Rain</dt><dd class="v1"></dd></div><div><dt>Beaches</dt><dd class="v2"></dd></div><div><dt>Daylight</dt><dd class="v3"></dd></div></dl></div></div>
<script type="application/json" id="months">{json.dumps(MONTHS, ensure_ascii=False)}</script></section>'''
QUIZ = '''<section class="quiz" id="quiz"><div class="wrap"><h2>What’s your tide?</h2><p class="lead">Five quick picks and we’ll match you with a trip.</p><div class="qbox" tabindex="-1"><button type="button" class="btn go">Start the quiz</button><noscript><p>The quiz needs JavaScript. You can still send us a trip request below.</p></noscript></div></div></section>'''

def checks(name, opts, kind='checkbox'):
    return ''.join(f'<label class="chip"><input type="{kind}" name="{name}" value="{o}"><span>{o}</span></label>' for o in opts)
FORM = f'''<section id="request" class="request"><div class="wrap"><div class="req-intro"><h2>Tell us about your trip</h2>
<p>Fill in what you know and leave the rest. We’ll read it, then call or write to talk it through and start shaping it.</p>
<p>Rather just talk? Call <a href="tel:{TEL}">{PHONE}</a>.</p></div>
<form id="trip-form" novalidate><input type="hidden" name="Starting from"><input type="hidden" name="Quiz result"><input type="hidden" name="Stops to include"><p class="mystops" hidden></p>
<div class="row"><label>Days you have<input name="Days" type="number" min="1" max="60" inputmode="numeric" placeholder="5"></label><label>When<input name="When" placeholder="Mid July, or flexible"></label><label>People<input name="People" placeholder="2 adults, 1 kid"></label></div>
<fieldset><legend>What sounds good?</legend>{checks('Interests',['Surfing','Hiking','Mountain biking','First Nations culture','Whales and bears','Beach camping','Storm watching','Doing very little'])}</fieldset>
<fieldset><legend>Where to?</legend>{checks('Places',['West coast','North Island','Both','Surprise me'])}</fieldset>
<fieldset><legend>Where will you sleep?</legend>{checks('Sleeping',['Tent','Van or RV','Cabin','Hotel or lodge'])}</fieldset>
<fieldset><legend>How are you getting around?</legend>{checks('Getting around',['Our own vehicle','We need a vehicle','We need an RV or van'],'radio')}</fieldset>
<label>Anything else we should know?<textarea name="Notes" rows="4" placeholder="Experience, fitness, budget, a birthday, a dog"></textarea></label>
<div class="row two"><label>Your name<input name="Name" autocomplete="name" required></label><label>Phone or email<input name="Reach me at" autocomplete="email" required></label></div>
<p class="err" role="alert" hidden></p>
<button class="btn big-btn" type="submit">Write my trip request</button><p class="fine">This opens an email to us with your answers filled in. You press send.</p>
<div class="done" hidden tabindex="-1"><h3>Your email should be open</h3><p>Press send and it’s on its way. If nothing opened, copy the request below and email it to <a href="mailto:{MAIL}">{MAIL}</a>.</p><textarea readonly rows="8" aria-label="Your trip request"></textarea><button type="button" class="btn copy">Copy request</button></div>
</form></div></section>'''

home = f'''<section class="hero"><picture><source media="(max-width:699px)" srcset="img/sunset-driftwood-tall.webp"><img src="img/sunset-driftwood.webp" width="1399" height="786" alt="Sunset behind a forested headland, with driftwood scattered over an empty beach" fetchpriority="high"></picture>
<div class="hero-in"><img class="badge" src="img/logo-light.webp" width="595" height="596" alt="Wild Tide Vancouver Island Adventures"><div><h1>Your friend on the wild side of the island</h1><p>Surf, forest and empty beaches on Vancouver Island’s west coast and north end. You bring the days. We put the whole experience together, and you explore it at your own pace.</p><a class="btn" href="#trips">Pick your days</a></div></div>{SWELL}</section>
<section class="how wrap"><h2>Your trip, your pace, our island</h2><div class="how-grid"><p class="lead">Nobody marches you down a trail. We’re your local liaison: we listen, build the experience around you, and set you up to enjoy it on your own terms.</p>
<ol class="steps"><li><h3>You tell us the rough idea</h3><p>Days, people, what you love, what you’d rather skip.</p></li><li><h3>We talk and shape it</h3><p>By phone or email. We work out the tides, roads, seasons and stops.</p></li><li><h3>You go, with us behind you</h3><p>You head out with a plan made for you, and local support from people who know the place.</p></li></ol></div></section>
<section id="trips" class="trips"><div class="wrap"><h2>How long have you got?</h2><p class="lead">The longer the board, the longer the trip. Pick one as a starting point, then change anything you like.</p></div>
<div class="sand"><div class="rack" role="tablist" aria-label="Trip length">{rack}</div></div>{MAP}<div class="wrap panels">{panels}</div></section>
{SEASON}{QUIZ}
{FORM}
<section class="nations"><div class="wrap split"><div><h2>Go as a guest</h2><p>These beaches and forests are the territories of First Nations who have lived here for thousands of years and still do. The best way to know the place is through them.</p><p>So First Nations culture is part of how we plan every trip, and we’ll share the protocols that go with visiting.</p><a class="btn" href="first-nations/">How to visit well</a></div><figure>{pic('','beach-through-trees','Low sun over a wide beach, seen through spruce branches and driftwood',1399,786)}</figure></div></section>
<section class="ways wrap"><h2>Ways to spend the days</h2><div class="way-grid">
<a href="surfing/" class="way w1">{pic('','sunbeams','Sunbeams breaking through cloud over rolling surf',1399,786)}<span>Surfing</span></a>
<a href="hiking/" class="way w2">{pic('','boardwalk','Boardwalk curving through rainforest in Cape Scott Park',1000,667)}<span>Hiking</span></a>
<a href="mountain-biking/" class="way w3">{pic('','cumberland','Sunlight through mossy trees near Cumberland',1000,667)}<span>Mountain biking</span></a></div>
<p class="credit">Photos: {CREDIT['boardwalk']}. {CREDIT['cumberland']}. {CREDIT['san-josef']}. {CREDIT['cathedral-grove']}.</p></section>'''
page('', 'Wild Tide | Custom Vancouver Island trips, Tofino to Cape Scott', 'Custom surf, hiking and culture trips on Vancouver Island’s west coast and north end. Pick 3, 5, 7 or 10 days and we’ll shape it around you.', home, True)

def inner(path, title, desc, h1, lead, photo, body):
    page(path, title, desc, f'<section class="band"><div class="wrap split"><div><h1>{h1}</h1><p class="lead">{lead}</p><a class="btn" href="../#request">Plan my trip</a></div>{photo}</div>{SWELL.replace("#dce8e1","#dce8e1")}</section><div class="wrap prose">{body}</div>')

inner('surfing/','Surf trips in Tofino, Ucluelet and the North Island | Wild Tide','Plan a Vancouver Island surf trip: which beaches suit beginners, when the swell is best, and how we build the trip around your level.',
 'Surfing','Cold water, long beaches and room to fall off. We’ll help you pick the right beach for the day, and set up a lesson if you want one.',
 f'<figure>{pic("../","sunbeams","Sunbeams breaking through cloud over rolling surf",1399,786,lazy=False)}</figure>',
 '''<h2>Where to paddle out</h2><p><b>Tofino.</b> Cox Bay, Chesterman and Long Beach are wide sandy beach breaks with schools and rentals close by. This is the place to learn.</p><p><b>Ucluelet.</b> A quieter base with easy access to the south end of the park beaches.</p><p><b>The north end.</b> San Josef Bay and Raft Cove are remote, with no lifeguards, no rentals and a long gravel road. They’re for surfers who already look after themselves.</p>
 <h2>When to come</h2><p>Summer is the gentle season and the easiest time to learn. Fall and winter bring bigger, more powerful surf and emptier beaches. You’ll want a thick wetsuit all year.</p>
 <h2>What we do</h2><p>We match dates, beaches and beds to your level. Want a lesson? We’ll set one up with a qualified instructor. The rest of the time, the water is yours.</p>
 <h2>Learn the names</h2><p>Tofino’s beaches had names long before surfers came. Learn the Tla-o-qui-aht and Yuułuʔiłʔatḥ names of the breaks you ride.</p>''')
inner('hiking/','Hiking trips on Vancouver Island, Tofino to Cape Scott | Wild Tide','Vancouver Island hiking trips from short rainforest walks to San Josef Bay and Cape Scott. We help with routes, road conditions, permits and places to stay.',
 'Hiking','From a slow hour under old cedars to a week on the coast. We’ll find walks that fit your legs, your time and the weather.',
 fig('../','san-josef','White sand and forested headlands at San Josef Bay'),
 '''<h2>Easy days</h2><p><b>Cathedral Grove.</b> Giant Douglas firs beside the road to Tofino.</p><p><b>Lighthouse Loop, Ucluelet.</b> Cliffs, surf and benches in all the right places on the Wild Pacific Trail.</p><p><b>San Josef Bay.</b> 2.5 km each way on a good path to one of the best beaches on the island.</p>
 <h2>Bigger ones</h2><p><b>Cape Scott Trail.</b> 23.6 km each way to the cape, usually done over several days. Expect mud.</p><p><b>North Coast Trail.</b> A tough multi-day extension of the Cape Scott Trail for experienced backpackers. It needs a water taxi or shuttle, and we’ll build those into the plan.</p><p><b>Strathcona Park.</b> Alpine lakes and ridges in the middle of the island, best once the snow has gone.</p>
 <h2>Before you go</h2><p>The road to Cape Scott is an active logging road. Drive with your lights on, pull over for trucks, and check that your rental agreement allows gravel. Look at <a href="https://bcparks.ca/cape-scott-park/">BC Parks</a> for current conditions the day before.</p>''')
inner('mountain-biking/','Mountain bike trips: Cumberland, Tzouhalem and Maple Mountain | Wild Tide','Plan a Vancouver Island mountain bike trip to Cumberland, Mount Tzouhalem and Maple Mountain, with bikes, stays and rest-day ideas.',
 'Mountain biking','Loamy, rooty, green and close to good coffee. We’ll link the riding areas into a trip and sort out bikes if you’re not bringing your own.',
 fig('../','cumberland','Sunlight through mossy trees near Cumberland'),
 '''<h2>Where to ride</h2><p><b>Cumberland.</b> A dense network of forest singletrack that starts a few minutes from the main street. The easiest place to base a riding trip.</p><p><b>Mount Tzouhalem.</b> Near Duncan, with trails for a wide range of riders and big valley views.</p><p><b>Maple Mountain.</b> Also near Duncan, with longer climbs and descents above the water.</p>
 <h2>Make it a trip</h2><p>Start at Tzouhalem and Maple Mountain, move north to Cumberland, then finish with a surf day in Tofino or a beach day near Port Hardy. A week is plenty.</p>
 <h2>Ride kindly</h2><p>These trails are kept up by volunteers, and many cross private forest land. Check closures, buy the trail pass or donate, and stay off the soft stuff after heavy rain.</p>''')

inner('first-nations/','First Nations culture and visiting respectfully on Vancouver Island | Wild Tide','Whose territories you’ll travel through on Vancouver Island’s west coast and north end, places to learn, and how to visit respectfully.',
 'Go as a guest','You’ll be travelling through the living territories of Kwakwa̱ka̱ʼwakw, Nuu-chah-nulth and Coast Salish Nations. Here’s whose home it is, and how to visit well.',
 f'<figure>{pic("../","beach-through-trees","Low sun over a wide beach, seen through spruce branches and driftwood",1399,786,lazy=False)}</figure>',
 '''<h2>Whose home you’re in</h2><p><b>West coast.</b> Tofino and Clayoquot Sound are in the territories of the Tla-o-qui-aht and Ahousaht, two of the Nuu-chah-nulth Nations. Meares Island, across from Tofino, was declared a Tribal Park by the Tla-o-qui-aht in 1984.</p><p><b>North Island.</b> The north end is Kwakwa̱ka̱ʼwakw territory, home to many Nations, including the Kwakiutl around Port Hardy.</p>
 <h2>A place to start</h2><p>In Alert Bay, the U’mista Cultural Centre is home to potlatch regalia that was seized by the government and later returned. We build time for it into our north end trips.</p>
 <h2>Visiting well</h2><ul class="plain"><li>Ask before taking photos of people, poles, regalia or ceremonies.</li><li>Leave everything on the beach and in the forest, including artifacts, shells at old village sites and marks on trees.</li><li>Some places need permission or are closed to visitors. If a Nation asks people not to go, don’t.</li><li>Buy art from the artist, or from a gallery that names them.</li><li>Learn how to say the name of the Nation you’re visiting. People will be glad you tried.</li></ul>
 <h2>Work with us</h2><p>We’d like First Nations to help shape these trips. If you’re from a Nation on the west coast or North Island and want to talk, we’d like to hear from you. Call <a href="tel:'''+TEL+'''">'''+PHONE+'''</a> or write to <a href="mailto:'''+MAIL+'''">'''+MAIL+'''</a>.</p>''')
inner('about/','About Wild Tide, custom Vancouver Island experiences','Wild Tide creates custom, self-guided Vancouver Island experiences on the west coast and North Island.',
 'About Wild Tide','We’re from Vancouver Island, and we like showing people the parts we love: the wet, wild, uncrowded ones.',
 f'<figure class="tall">{pic("../","urchin","Red sea urchin tucked between rocks in a tide pool",441,786,lazy=False)}</figure>',
 '''<h2>What we offer</h2><p>A whole island experience, designed around you. We choose the places, work out the drives, tides and seasons, and support you while you’re out there.</p>
 <h2>Why self-guided</h2><p>You get local knowledge without a group or a schedule. Think of us as your liaison: we open the door, and you explore at your own pace. We don’t lead people on the trail or in the water.</p>
 <h2>When someone else is involved</h2><p>Some things, like boat trips and surf lessons, need a licensed operator. If your trip includes one, we’ll tell you who it is before you commit.</p>
 <figure>'''+pic('../','barnacle-bottle','Glass bottle covered in gooseneck barnacles, washed up on a driftwood log',1399,786)+'''</figure>''')

urls = ''.join(f'<url><loc>{SITE}{p}</loc></url>' for p in ('','surfing/','hiking/','mountain-biking/','first-nations/','about/'))
open(os.path.join(OUT,'sitemap.xml'),'w').write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>')
open(os.path.join(OUT,'robots.txt'),'w').write(f'User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n')
print('built', 'LIVE' if LIVE else 'preview')
