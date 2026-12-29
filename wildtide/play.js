(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---- map ---- */
var map=$('#map'),card=$('.stop'),seen=false,now='3',anims=[];
var pins=$$('.pin'),svg=$('svg',map),FULL=[20,30,960,790],VIEW={north:[20,62,365,300],west:[355,330,470,387]},box0=FULL,near='',sel=null,mine=[],raf;
function nm(p){return $('span',p).textContent}
function stop(p){sel=p;pins.forEach(function(x){x.setAttribute('aria-pressed',x===p)});$('h3',card).textContent=nm(p);$('p',card).textContent=p.dataset.text;
 var im=$('img',card);if(im)im.remove();if(p.dataset.photo){im=new Image();im.alt='';im.width=760;im.height=507;im.src='img/'+p.dataset.photo+'-760.webp';card.prepend(im)}
 $$('.chips button').forEach(function(c){c.setAttribute('aria-pressed',c.textContent===nm(p))});mark()}
function mark(){var on=mine.indexOf(nm(sel))>=0,b=$('.add');b.textContent=on?'Added. Tap to remove':'Add to my trip';b.setAttribute('aria-pressed',on);
 pins.forEach(function(p){p.classList.toggle('mine',mine.indexOf(nm(p))>=0)});
 var f=$('#trip-form'),m=$('.mystops',f);f.elements['Stops to include'].value=mine.join(', ');m.hidden=!mine.length;m.textContent='Stops you picked: '+mine.join(', ')}
$('.add').onclick=function(){var n=nm(sel),i=mine.indexOf(n);i<0?mine.push(n):mine.splice(i,1);mark()};
function frame(v){box0=v;svg.setAttribute('viewBox',v.join(' '));pins.forEach(function(p){p.style.left=(p.dataset.x-v[0])/v[2]*100+'%';p.style.top=(p.dataset.y-v[1])/v[3]*100+'%'})}
function trip(p){return p.dataset.trips.split(',').indexOf(now)>=0}
function show(){pins.forEach(function(p){p.hidden=near?!(near in p.dataset):false;p.classList.toggle('x',!near&&!trip(p))});
 var c=$('.chips');c.textContent='';pins.filter(function(p){return near?!p.hidden:trip(p)}).sort(function(a,b){return near?(nm(a)<nm(b)?-1:1):0}).forEach(function(p){var b=document.createElement('button');b.type='button';b.textContent=nm(p);b.setAttribute('aria-pressed',p===sel);b.onclick=function(){stop(p)};c.appendChild(b)})}
function zoom(z){near=z;map.classList.toggle('near',!!z);$$('.zooms button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.z===z)});show();
 var from=box0,to=z?VIEW[z]:FULL,t0;cancelAnimationFrame(raf);if(calm){frame(to);return}
 raf=requestAnimationFrame(function go(t){t0=t0||t;var k=Math.min(1,(t-t0)/800),e=k<.5?2*k*k:1-Math.pow(2-2*k,2)/2;frame(from.map(function(n,i){return n+(to[i]-n)*e}));if(k<1)raf=requestAnimationFrame(go)})}
$$('.zooms button').forEach(function(b){b.onclick=function(){var z=b.dataset.z;zoom(z);if(z){var n={north:'Telegraph Cove',west:'Tofino'}[z];if(!(z in sel.dataset))stop(pins.filter(function(p){return nm(p)===n})[0])}}});
function draw(){anims.forEach(function(a){a.cancel()});anims=[];var t=0;
 $$('.route').forEach(function(g){g.style.display=g.dataset.d===now?'':'none'});
 show();
 stop(pins.filter(trip).pop());
 if(calm||!seen)return;
 $$('.route[data-d="'+now+'"] .line').forEach(function(l){var d=Math.max(300,Math.min(1300,l.getTotalLength()*2.2));
  anims.push(l.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:d,delay:t,fill:'backwards',easing:'ease-in-out'}));t+=d})}
document.addEventListener('trip',function(e){now=e.detail;if(near)zoom('');draw()});
/* a tap picks the nearest dot, so crowded spots still work; keyboard presses use the focused dot */
$('.pins').onclick=function(e){var own=e.target.closest('.pin'),best=null,m=34;
 if(own&&!e.detail){stop(own);return}
 pins.forEach(function(p){if(p.hidden)return;var r=$('i',p).getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(d<m){m=d;best=p}});
 if(own&&e.target.tagName==='SPAN'&&m>12)best=own;if(best)stop(best)};
var on=$('.rack [aria-selected=true]');if(on)now=on.dataset.d;draw();
if('IntersectionObserver' in window)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){seen=true;o.disconnect();draw()}},{threshold:.35}).observe(map);
/* ---- seasons ---- */
var M=JSON.parse($('#months').textContent),r=$('#month'),LAT=49.15,LON=-125.91;
function sun(d){var y0=Date.UTC(d.getUTCFullYear(),0,0),n=(d-y0)/864e5,g=2*Math.PI/365*(n-1);
 var eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
 var dc=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 var p=LAT*Math.PI/180,h=Math.acos(Math.cos(90.833*Math.PI/180)/(Math.cos(p)*Math.cos(dc))-Math.tan(p)*Math.tan(dc))*180/Math.PI;
 return {set:720-4*(LON-h)-eq,len:h/7.5}}
function wave(y,a,ph){var s='M0 '+(y+a*Math.sin(ph)).toFixed(1);for(var x=20;x<=500;x+=20)s+='L'+x+' '+(y+a*Math.sin(x/62+ph)+a*.35*Math.sin(x/27+ph*2)).toFixed(1);return s+'V380H0z'}
var words=[['','Gentle','Gentle','Playful','Big','Huge'],['','Mostly dry','Some showers','Mixed','Wet','Very wet'],['','Nearly empty','Quiet','Friendly','Busy','Busy']];
function month(){var i=r.value-1,m=M[i],s=sun(new Date(Date.UTC(2027,i,15,20)));
 $('.month').textContent=m[0];$('.mtext').textContent=m[1];r.setAttribute('aria-valuetext',m[0]);
 [2,3,4].forEach(function(k,n){$('.v'+n).textContent=words[n][m[k]]});$('.v3').textContent=Math.round(s.len)+' hours';
 var cy=300-(s.len-7)*24;$$('.scene circle').forEach(function(c){c.setAttribute('cy',cy)});
 $('.sky').style.fill=['','#9fc7c4','#8fb8b6','#86a9a8','#6d8f91','#58777c'][m[3]];$('.rain').style.opacity=(m[3]-1)/5;
 [1,2,3].forEach(function(k){$('.w'+k).setAttribute('d',wave(226+k*30,3+m[2]*(k===1?4.4:3.2),i*.9+k*2))});
 var g=$('.folk'),h='';for(var k=0;k<m[4]*3-2;k++){var x=30+(k*83)%450,y=358+(k*7)%12;h+='<circle cx="'+x+'" cy="'+(y-15)+'" r="4"/><path d="M'+(x-5)+' '+y+'q5-16 10 0z"/>'}g.innerHTML=h}
r.value=new Date().getMonth()+1;r.oninput=month;month();
/* BC stays seven hours behind UTC all year */
var t=new Date(Date.now()-7*36e5),s=sun(new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate(),20))),mn=Math.round(s.set-420),H=Math.floor(mn/60);
$('.tonight').textContent='The sun '+(t.getUTCHours()*60+t.getUTCMinutes()<mn?'sets':'set')+' in Tofino today at about '+((H+11)%12+1)+':'+('0'+mn%60).slice(-2)+(H<12?' am':' pm')+'.';
/* ---- quiz ---- */
var Q=[['How long can you get away?',['A long weekend','About five days','A week','Ten days or more']],
['You and the waves?',['Teach me to ride one','I’ll watch, thanks','Give me calm water']],
['Best hour of the day?',['First light, coffee, go','A long wander after lunch','Late, by the fire']],
['Where do you want to wake up?',['Tent','Van or RV','Cabin','Hotel or lodge']],
['Who else is on the beach?',['Hopefully nobody','A few friendly faces']]];
var box=$('.qbox'),ans=[];
function ask(){var i=ans.length,q=Q[i];box.innerHTML='<p class="count">Question '+(i+1)+' of '+Q.length+'</p><h3>'+q[0]+'</h3><div class="opts">'+q[1].map(function(o,k){return '<button type="button" data-k="'+k+'">'+o+'</button>'}).join('')+'</div>'+(i?'<button type="button" class="back">Go back</button>':'');
 $$('.opts button',box).forEach(function(b){b.onclick=function(){ans.push(+b.dataset.k);ans.length<Q.length?ask():done()}});if(i)$('.back',box).onclick=function(){ans.pop();ask()};box.focus({preventScroll:true})}
function done(){var days=[3,5,7,10][ans[0]],trip=days,e=(ans[1]===0?2:ans[1]===1?1:0)+(ans[2]===0?2:ans[2]===1?1:0),extra='';
 if(ans[0]===1&&ans[1]===0){trip=3;extra=' Stretch it to five days and you’ll have two more to practise.'}
 var tide=e>=3?['High tide','You’re all in: early mornings, salty hair, one more wave.']:e===2?['Rising tide','You like a bit of adventure and a bit of nothing at all.']:['Slack tide','You came to slow right down, and the coast is very good at that.'];
 var T=$('#trip'+trip),name=$('h3',T).textContent,where=$('.where',T).textContent.replace(/^\d+ days in /,'');
 var quiet=ans[4]===0?(trip===3?' Come outside July and August for the quietest sand.':' There’s lots of empty sand up north.'):'';
 box.innerHTML='<p class="count">Your tide</p><h3 class="tide">'+tide[0]+'</h3><p>'+tide[1]+'</p><p><b>Try '+name+':</b> '+where+'.'+extra+quiet+'</p><div class="qact"><a class="btn use" href="#request">Use this for my trip</a><a class="see" href="#trips">See it on the map</a><button type="button" class="back">Start over</button></div>';
 $('.back',box).onclick=function(){ans=[];ask()};$('.see',box).onclick=function(){$('#tab'+trip).click()};
 $('.use',box).onclick=function(){var f=$('#trip-form');f.elements.Days.value=days;f.elements['Starting from'].value=name;f.elements['Quiz result'].value=tide[0]+(ans[4]===0?', wants quiet beaches':'');
  function tick(n,v){$$('[name="'+n+'"]',f).forEach(function(c){if(c.value===v)c.checked=true})}
  if(ans[1]===0)tick('Interests','Surfing');if(ans[2]===1)tick('Interests','Hiking');tick('Sleeping',Q[3][1][ans[3]]);tick('Places',{3:'West coast',5:'North Island'}[trip]||'Both')};
 box.focus({preventScroll:true})}
$('.go',box).onclick=ask;
})();
