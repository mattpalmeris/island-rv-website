/* Bakes the island shape and road routes into tools/map.json. Run from the repository root: node wildtide/tools/make-map.js
 * Roads and coastline © OpenStreetMap contributors (ODbL), from the Island Bound site. */
const fs=require('fs'),vm=require('vm');global.window=global;
for(const f of['island-bound/js/places.js','island-bound/js/routes.js','island-bound/js/legs.js'])vm.runInThisContext(fs.readFileSync(f,'utf8'));
const X=p=>[(p[0]+128.7)*180,(51.1-p[1])*280];
function simp(p,t){if(p.length<3)return p;let m=0,k=0,a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
 for(let i=1;i<p.length-1;i++){const d=L?Math.abs(dy*(p[i][0]-a[0])-dx*(p[i][1]-a[1]))/L:Math.hypot(p[i][0]-a[0],p[i][1]-a[1]);if(d>m){m=d;k=i}}
 return m>t?simp(p.slice(0,k+1),t).slice(0,-1).concat(simp(p.slice(k),t)):[a,b]}
const D=(p,z)=>'M'+p.map(q=>q.map(n=>Math.round(n*10)/10).join(' ')).join('L')+(z?'Z':'');
const rings=JSON.parse(fs.readFileSync('island-bound/data/land.json')).geometry.coordinates.map(r=>r[0]);
const ext=r=>[Math.min(...r.map(p=>p[0])),Math.max(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[1]))];
const main=rings.find(r=>r.length===2562);
const isles=rings.filter(r=>{const e=ext(r);return r!==main&&r.length>22&&r.length<200&&e[2]>48.6&&(e[1]<-126.5?e[3]<50.68:e[1]<-125.05?(e[3]<49.9||(e[0]>-125.4&&e[3]<50.32)):(e[0]>-125&&e[1]<-123.3&&e[3]<49.75))});
const half=r=>{const q=r.map(X),k=q.length>>1;return simp(q.slice(0,k+1),1.1).concat(simp(q.slice(k),1.1).slice(1))};
const cut=(a,b,t)=>{let l=LEGS.get(a,b).pts;if(t){let k=0,m=9;l.forEach((p,i)=>{const d=Math.hypot(p[0]-t[0],p[1]-t[1]);if(d<m){m=d;k=i}});l=l.slice(0,k+1)}return l};
const from=(a,b,s)=>{let l=LEGS.get(a,b).pts,k=0,m=9;l.forEach((p,i)=>{const d=Math.hypot(p[0]-s[0],p[1]-s[1]);if(d<m){m=d;k=i}});return l.slice(k)};
const CU=[-125.02,49.62],PM=[-127.11,50.57],SJ=[[-127.488,50.701],[-127.56,50.69],[-127.75,50.72],[-127.87,50.7],[-128.01,50.656],[-128.15,50.665],[-128.25,50.69],[-128.27,50.675]],AB=[PM,[-127.085,50.59],[-126.94,50.585]],GR=[[-125.6,49.89],[-125.72,49.88],[-125.87,49.86],[-126.05,49.78]];
const N='nanaimo',T='tofino',U='ucluelet',C='comox-valley',S='strathcona',H='port-hardy';
const R={3:[cut(N,U),cut(U,T)],5:[cut(N,H,PM),AB,from(N,H,PM),SJ],7:[cut(N,T),cut(T,C,CU),from(N,H,CU),SJ],10:[cut(N,T),cut(T,C,CU),cut(N,S,GR[0]).slice(cut(N,S,CU).length-1).concat(GR),from(S,H,GR[0]),SJ]};
const out={land:D(half(main),1),isles:isles.map(r=>D(half(r),1)).join(''),routes:{}};
for(const k in R)out.routes[k]=R[k].map(p=>D(simp(p.map(X),1.2)));
out.at={strathcona:X(LEGS.point(S)),comox:X(LEGS.point(C)),ph:X(LEGS.point(H)),n:X(LEGS.get(N,T).pts[0])};
fs.writeFileSync('wildtide/tools/map.json',JSON.stringify(out));console.log(out.land.length,out.isles.length,JSON.stringify(out.at),Object.values(out.routes).map(r=>r.map(x=>x.length)));
