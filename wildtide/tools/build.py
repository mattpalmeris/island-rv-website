#!/usr/bin/env python3
"""Builds the Wild Tide pages. Run: python3 tools/build.py   (add --live when the site moves to www.wildtide.ca)
Preview builds ask Google not to index them, so they don't compete with the current site."""
import sys, os, json, html
LIVE = '--live' in sys.argv
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SITE = 'https://www.wildtide.ca/'
PHONE, TEL, MAIL = '(250) 465-8530', '+12504658530', 'adventure@wildtide.ca'

NAV = [('', 'Trips', '#trips'), ('surfing/', 'Surfing', ''), ('hiking/', 'Hiking', ''), ('mountain-biking/', 'Biking', ''), ('first-nations/', 'First Nations', ''), ('about/', 'About', '')]

SWELL = '''<svg class="swell" viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true">
<path fill="#f6b24f" d="M0 70C200 10 420 10 700 62s520 70 740 6v110H0z"/><path fill="#e8803a" d="M0 92C200 32 420 32 700 84s520 70 740 6v90H0z"/>
<path fill="#8f2f38" d="M0 114C200 54 420 54 700 106s520 70 740 6v70H0z"/><path fill="#dce8e1" d="M0 136C200 76 420 76 700 128s520 70 740 6v50H0z"/></svg>'''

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
<link rel="stylesheet" href="{root}site.css"><script type="application/ld+json">{ld}</script></head>
<body class="{'home' if not path else 'inner'}"><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="{root or './'}"><img src="{root}img/logo-light.webp" width="595" height="596" alt="Wild Tide, home"></a>
<button class="menu" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav" aria-label="Main">{nav}<a class="btn" href="{root or './'}#request">Plan my trip</a></nav></header>
<main id="main">{body}</main>
<footer><div class="wrap foot"><img src="{root}img/logo-light.webp" width="595" height="596" alt="" loading="lazy">
<div><p class="big">Vancouver Island. Wild. Yours.</p><p><a href="tel:{TEL}">{PHONE}</a><br><a href="mailto:{MAIL}">{MAIL}</a></p></div>
<div><p>Wild Tide plans trips and makes introductions. We don’t lead tours. Every tour, stay and rental is run by the independent business that offers it.</p>
<p>Vancouver Island is the home of the Kwakwa̱ka̱ʼwakw, Nuu-chah-nulth and Coast Salish peoples.</p><p>© 2026 Wild Tide</p></div></div></footer>
<script src="{root}site.js" defer></script></body></html>'''
    d = os.path.join(OUT, path); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w').write(doc)

# ---------- trips ----------
TRIPS = [
 (3, 'The long weekend', 'Tofino and Ucluelet',
  'Three days of surf, sand and rainforest on the west coast. Good for a first trip, or a first wave.',
  [('Day 1','Over the mountains','Leave Nanaimo and stop to walk among the giants at Cathedral Grove. It’s about three hours of driving to the coast, so you can be on the sand for sunset.'),
   ('Day 2','In the water','A surf lesson or a rented board in the morning. Cox Bay, Chesterman and Long Beach each suit a different day, and we’ll tell you which suits yours.'),
   ('Day 3','By boat or on foot','Head out with an Ahousaht-owned tour company from Tofino, or walk the Lighthouse Loop on Ucluelet’s Wild Pacific Trail. Then home.')],
  ['Book lessons and campsites early for summer','Winter brings bigger swell and storm watching']),
 (5, 'The north end', 'Port McNeill, Alert Bay and Cape Scott',
  'Whales, big houses and totem poles, then a white sand beach at the far end of a gravel road.',
  [('Day 1','Drive north','Nanaimo to Port McNeill is around four hours without stops. Break it at Elk Falls near Campbell River.'),
   ('Day 2','Alert Bay','Take the ferry to Cormorant Island and give the U’mista Cultural Centre a proper visit. It holds potlatch regalia that was seized by the government and brought home.'),
   ('Day 3','On the water','Whale or grizzly viewing with an Indigenous-owned company. The main season is June to September.'),
   ('Day 4','San Josef Bay','About two hours of gravel logging road from Port Hardy, then an easy 2.5 km walk to the beach. Go at low tide for the sea stacks.'),
   ('Day 5','Home, slowly','Breakfast in Port Hardy, then south down the island highway.')],
  ['The road to Cape Scott is an active logging road and no place for a motorhome. A shuttle from Port Hardy may be an option','Rain gear in every season']),
 (7, 'Both coasts', 'Tofino, Cumberland and Port Hardy',
  'Surf first, then singletrack, then the quiet north. The one to pick if you can’t choose.',
  [('Days 1 and 2','Tofino and Ucluelet','Two nights by the beach, with time for a lesson and a boat trip.'),
   ('Day 3','Across to Cumberland','Back over the mountains to an old coal town that now runs on coffee and bike trails.'),
   ('Day 4','Ride or rest','Rent a bike for the Cumberland trails, or take the lake and brewery version of the day.'),
   ('Days 5 and 6','Port Hardy','Stay at the Kwa’lilas Hotel, owned by the Gwa’sala-’Nakwaxda’xw Nations. Spend one day at San Josef Bay and one on the water.'),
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

def checks(name, opts, kind='checkbox'):
    return ''.join(f'<label class="chip"><input type="{kind}" name="{name}" value="{o}"><span>{o}</span></label>' for o in opts)
FORM = f'''<section id="request" class="request"><div class="wrap"><div class="req-intro"><h2>Tell us about your trip</h2>
<p>Fill in what you know and leave the rest. We’ll read it, then call or write to talk it through and match you with the right hosts.</p>
<p>Rather just talk? Call <a href="tel:{TEL}">{PHONE}</a>.</p></div>
<form id="trip-form" novalidate>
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
<div class="hero-in"><img class="badge" src="img/logo-light.webp" width="595" height="596" alt="Wild Tide Vancouver Island Adventures"><div><h1>Your friend on the wild side of the island</h1><p>Surf, forest and empty beaches on Vancouver Island’s west coast and north end. You bring the days. We plan the trip and introduce you to the people who host it.</p><a class="btn" href="#trips">Pick your days</a></div></div>{SWELL}</section>
<section class="how wrap"><h2>We’re the liaison, not the guide</h2><div class="how-grid"><p class="lead">Nobody marches you down a trail. We listen, sketch a trip around you, and connect you with local hosts who know their own place best.</p>
<ol class="steps"><li><h3>You tell us the rough idea</h3><p>Days, people, what you love, what you’d rather skip.</p></li><li><h3>We talk and shape it</h3><p>By phone or email. We check tides, roads, seasons and who’s open.</p></li><li><h3>You book with the hosts</h3><p>Each lesson, tour and stay is booked and paid directly with the business that runs it.</p></li></ol></div></section>
<section id="trips" class="trips"><div class="wrap"><h2>How long have you got?</h2><p class="lead">The longer the board, the longer the trip. Pick one as a starting point, then change anything you like.</p></div>
<div class="sand"><div class="rack" role="tablist" aria-label="Trip length">{rack}</div></div><div class="wrap panels">{panels}</div></section>
{FORM}
<section class="nations"><div class="wrap split"><div><h2>Go as a guest</h2><p>These beaches and forests are the territories of First Nations who have lived here for thousands of years and still do. The best way to know the place is through them.</p><p>So when we plan your trip, we look to Indigenous-owned tours, stays and galleries first, and we’ll share the protocols that go with visiting.</p><a class="btn" href="first-nations/">See Indigenous-owned hosts</a></div><figure>{pic('','beach-through-trees','Low sun over a wide beach, seen through spruce branches and driftwood',1399,786)}</figure></div></section>
<section class="ways wrap"><h2>Ways to spend the days</h2><div class="way-grid">
<a href="surfing/" class="way w1">{pic('','sunbeams','Sunbeams breaking through cloud over rolling surf',1399,786)}<span>Surfing</span></a>
<a href="hiking/" class="way w2">{pic('','boardwalk','Boardwalk curving through rainforest in Cape Scott Park',1000,667)}<span>Hiking</span></a>
<a href="mountain-biking/" class="way w3">{pic('','cumberland','Sunlight through mossy trees near Cumberland',1000,667)}<span>Mountain biking</span></a></div>
<p class="credit">Photos: {CREDIT['boardwalk']}. {CREDIT['cumberland']}.</p></section>'''
page('', 'Wild Tide | Custom Vancouver Island trips, Tofino to Cape Scott', 'Custom surf, hiking and culture trips on Vancouver Island’s west coast and north end. Pick 3, 5, 7 or 10 days and we’ll plan it and connect you with local hosts.', home, True)

def inner(path, title, desc, h1, lead, photo, body):
    page(path, title, desc, f'<section class="band"><div class="wrap split"><div><h1>{h1}</h1><p class="lead">{lead}</p><a class="btn" href="../#request">Plan my trip</a></div>{photo}</div>{SWELL.replace("#dce8e1","#dce8e1")}</section><div class="wrap prose">{body}</div>')

inner('surfing/','Surf trips in Tofino, Ucluelet and the North Island | Wild Tide','Plan a Vancouver Island surf trip: which beaches suit beginners, when the swell is best, and how we connect you with local surf schools and stays.',
 'Surfing','Cold water, long beaches and room to fall off. We’ll help you pick the right beach for the day and set you up with a local surf school if you want one.',
 f'<figure>{pic("../","sunbeams","Sunbeams breaking through cloud over rolling surf",1399,786,lazy=False)}</figure>',
 '''<h2>Where to paddle out</h2><p><b>Tofino.</b> Cox Bay, Chesterman and Long Beach are wide sandy beach breaks with schools and rentals close by. This is the place to learn.</p><p><b>Ucluelet.</b> A quieter base with easy access to the south end of the park beaches.</p><p><b>The north end.</b> San Josef Bay and Raft Cove are remote, with no lifeguards, no rentals and a long gravel road. They’re for surfers who already look after themselves.</p>
 <h2>When to come</h2><p>Summer is the gentle season and the easiest time to learn. Fall and winter bring bigger, more powerful surf and emptier beaches. You’ll want a thick wetsuit all year.</p>
 <h2>What we do</h2><p>We match dates, beaches and beds to your level, and put you in touch with a surf school for lessons. In the water, you’re with them or on your own.</p>
 <h2>Learn the names</h2><p>Tofino’s beaches had names long before surfers came. Ask your host for the Tla-o-qui-aht and Yuułuʔiłʔatḥ names of the breaks you ride.</p>''')
inner('hiking/','Hiking trips on Vancouver Island, Tofino to Cape Scott | Wild Tide','Vancouver Island hiking trips from short rainforest walks to San Josef Bay and Cape Scott. We help with routes, road conditions, permits and places to stay.',
 'Hiking','From a slow hour under old cedars to a week on the coast. We’ll find walks that fit your legs, your time and the weather.',
 fig('../','san-josef','White sand and forested headlands at San Josef Bay'),
 '''<h2>Easy days</h2><p><b>Cathedral Grove.</b> Giant Douglas firs beside the road to Tofino.</p><p><b>Lighthouse Loop, Ucluelet.</b> Cliffs, surf and benches in all the right places on the Wild Pacific Trail.</p><p><b>San Josef Bay.</b> 2.5 km each way on a good path to one of the best beaches on the island.</p>
 <h2>Bigger ones</h2><p><b>Cape Scott Trail.</b> 23.6 km each way to the cape, usually done over several days. Expect mud.</p><p><b>North Coast Trail.</b> A tough multi-day extension of the Cape Scott Trail for experienced backpackers. It needs a water taxi or shuttle, and we can help you line those up.</p><p><b>Strathcona Park.</b> Alpine lakes and ridges in the middle of the island, best once the snow has gone.</p>
 <h2>Before you go</h2><p>The road to Cape Scott is an active logging road. Drive with your lights on, pull over for trucks, and check that your rental agreement allows gravel. Look at <a href="https://bcparks.ca/cape-scott-park/">BC Parks</a> for current conditions the day before.</p>''')
inner('mountain-biking/','Mountain bike trips: Cumberland, Tzouhalem and Maple Mountain | Wild Tide','Plan a Vancouver Island mountain bike trip to Cumberland, Mount Tzouhalem and Maple Mountain, with local shops, rentals, stays and rest-day ideas.',
 'Mountain biking','Loamy, rooty, green and close to good coffee. We’ll link the riding areas into a trip and point you to the local shops for bikes and trail beta.',
 fig('../','cumberland','Sunlight through mossy trees near Cumberland'),
 '''<h2>Where to ride</h2><p><b>Cumberland.</b> A dense network of forest singletrack that starts a few minutes from the main street. The easiest place to base a riding trip.</p><p><b>Mount Tzouhalem.</b> Near Duncan, with trails for a wide range of riders and big valley views.</p><p><b>Maple Mountain.</b> Also near Duncan, with longer climbs and descents above the water.</p>
 <h2>Make it a trip</h2><p>Start at Tzouhalem and Maple Mountain, move north to Cumberland, then finish with a surf day in Tofino or a beach day near Port Hardy. A week is plenty.</p>
 <h2>Ride kindly</h2><p>These trails are kept up by volunteers, and many cross private forest land. Check closures, buy the trail pass or donate, and stay off the soft stuff after heavy rain.</p>''')

HOSTS = [
 ('West coast', [
  ('Ahous Adventures','Tofino','Eco and cultural boat tours owned and run by the Ahousaht Nation.','https://indigenousbc.com/listings/ahous-adventures'),
  ('Tla-o-qui-aht Tribal Parks','Tofino','The Nation’s own stewardship of its lands and waters, including Meares Island. Look for businesses that are Tribal Parks Allies.','https://www.indigenousbc.com/listings/tribal-parks-allies/'),
  ('Tin Wis Resort and Tsawaak RV Resort','Tofino','Indigenous-owned places to stay, one with rooms on the beach and one for RVs and camping.','https://tourismtofino.com/news-stories/treading-intentionally-in-naciqs-tofino/')]),
 ('North Island', [
  ('U’mista Cultural Centre','Alert Bay','Kwakwa̱ka̱ʼwakw museum and gallery, home to returned potlatch regalia.','https://www.umista.ca/'),
  ('Sea Wolf Adventures','Port McNeill','Wildlife and cultural tours, including grizzly viewing in season.','https://www.seawolfadventures.ca/'),
  ('Kwa’lilas Hotel','Port Hardy','The Gwa’sala-’Nakwaxda’xw Nations’ hotel, full of local art.','https://www.kwalilashotel.ca/'),
  ('k’awat’si Tours','Port Hardy','Cultural and boat tours in Gwa’sala-’Nakwaxda’xw territory.','https://www.indigenousbc.com/listings/kawatsi-tours/')]),
]
hosts = ''.join(f'<h2>{r}</h2><ul class="hosts">' + ''.join(f'<li><h3><a href="{u}">{n}</a></h3><p class="where">{p}</p><p>{t}</p></li>' for n,p,t,u in l) + '</ul>' for r,l in HOSTS)
inner('first-nations/','Indigenous-owned tours and stays on Vancouver Island | Wild Tide','Indigenous-owned tours, hotels, campgrounds and cultural centres in Tofino, Alert Bay, Port McNeill and Port Hardy, and how to visit respectfully.',
 'Go as a guest','You’ll be travelling through the living territories of Kwakwa̱ka̱ʼwakw, Nuu-chah-nulth and Coast Salish Nations. Here’s who we’d love you to meet, and how to visit well.',
 f'<figure>{pic("../","beach-through-trees","Low sun over a wide beach, seen through spruce branches and driftwood",1399,786,lazy=False)}</figure>',
 hosts + '''<p class="note">These are independent businesses that we recommend looking at first. A listing here doesn’t mean they endorse Wild Tide.</p>
 <h2>Visiting well</h2><ul class="plain"><li>Ask before taking photos of people, poles, regalia or ceremonies.</li><li>Leave everything on the beach and in the forest, including artifacts, shells at old village sites and marks on trees.</li><li>Some places need permission or are closed to visitors. If a Nation asks people not to go, don’t.</li><li>Buy art from the artist, or from a gallery that names them.</li><li>Learn how to say the name of the Nation you’re visiting. Your host will be glad to help.</li></ul>
 <h2>Are you a host?</h2><p>If you run an Indigenous-owned tour, stay or shop on the west coast or North Island and want to talk about working together, we’d like to hear from you. Call <a href="tel:'''+TEL+'''">'''+PHONE+'''</a> or write to <a href="mailto:'''+MAIL+'''">'''+MAIL+'''</a>.</p>''')
inner('about/','About Wild Tide, Vancouver Island trip liaisons','Wild Tide plans custom Vancouver Island trips and connects visitors with local hosts on the west coast and North Island.',
 'About Wild Tide','We’re from Vancouver Island, and we like showing people the parts we love: the wet, wild, uncrowded ones.',
 f'<figure class="tall">{pic("../","urchin","Red sea urchin tucked between rocks in a tide pool",441,786,lazy=False)}</figure>',
 '''<h2>What a liaison does</h2><p>We stand between you and a big, confusing island. We help you choose where to go, work out drives, tides and seasons, and introduce you to the people who run the lessons, tours and stays.</p>
 <h2>What we don’t do</h2><p>We don’t lead groups on the land or water, and we don’t run the activities. The hosts do. They set their own prices, safety rules and waivers, and you book with them directly.</p>
 <h2>How we choose hosts</h2><p>Local first, Indigenous-owned wherever we can, and careful with the places they work in.</p>
 <figure>'''+pic('../','barnacle-bottle','Glass bottle covered in gooseneck barnacles, washed up on a driftwood log',1399,786)+'''</figure>''')

urls = ''.join(f'<url><loc>{SITE}{p}</loc></url>' for p in ('','surfing/','hiking/','mountain-biking/','first-nations/','about/'))
open(os.path.join(OUT,'sitemap.xml'),'w').write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>')
open(os.path.join(OUT,'robots.txt'),'w').write(f'User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n')
print('built', 'LIVE' if LIVE else 'preview')
