(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var m=$('.menu'),n=$('#nav');
function shut(){n.classList.remove('open');m.setAttribute('aria-expanded','false')}
m.onclick=function(){m.setAttribute('aria-expanded',String(n.classList.toggle('open')))};
n.addEventListener('click',function(e){if(e.target.closest('a'))shut()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')shut()});
var tabs=$$('.rack [role=tab]');
function pick(t){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#trip'+x.dataset.d).hidden=!on});document.dispatchEvent(new CustomEvent('trip',{detail:t.dataset.d}))}
if(tabs.length){pick(tabs[0]);tabs.forEach(function(t,i){t.onclick=function(){pick(t)};t.onkeydown=function(e){var k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();var x=tabs[(i+k+tabs.length)%tabs.length];pick(x);x.focus()}})}
var f=$('#trip-form');if(!f)return;
$$('[data-pick]').forEach(function(a){a.addEventListener('click',function(){f.elements.Days.value=a.dataset.pick;f.elements['Starting from'].value=a.closest('.trip').querySelector('h3').textContent})});
var box=$('.done'),out=$('.done textarea'),err=$('.err');
f.onsubmit=function(e){e.preventDefault();
 var name=f.elements.Name,reach=f.elements['Reach me at'];
 var bad=!name.value.trim()?name:!reach.value.trim()?reach:null;
 [name,reach].forEach(function(x){x.setAttribute('aria-invalid',x===bad)});
 err.hidden=!bad;if(bad){err.textContent=bad===name?'Add your name so we know who to ask for.':'Add a phone number or email so we can reach you.';bad.focus();return}
 var got={},order=[];new FormData(f).forEach(function(v,k){v=String(v).trim();if(!v)return;if(!got[k]){got[k]=[];order.push(k)}got[k].push(v)});
 var lines=order.map(function(k){return k+': '+got[k].join(', ')});
 var body=lines.join('\n');out.value=body;box.hidden=false;box.focus();
 location.href='mailto:adventure@wildtide.ca?subject='+encodeURIComponent('Trip request from '+name.value.trim())+'&body='+encodeURIComponent(body.replace(/\n/g,'\r\n'))};
$('.copy').onclick=function(){var b=this;function ok(){b.textContent='Copied'}out.select();if(navigator.clipboard)navigator.clipboard.writeText(out.value).then(ok,function(){document.execCommand('copy');ok()});else{document.execCommand('copy');ok()}};
})();
