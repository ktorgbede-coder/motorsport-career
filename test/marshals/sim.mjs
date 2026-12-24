// forced retirements: where do people and karts go, relative to what the world has built there?
import fs from 'fs';import {track as T,HALF} from '../../site/js/track.js';import {POSTS,height} from '../../site/js/surface.js';import {Race} from '../../site/js/race.js';
const id=T.info.id,f='w_'+id+'.json',W=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):null;console.log(id,'HALF',HALF,'posts',POSTS.length);
if(W)console.log('nearest built post to each POST',POSTS.map(p=>Math.min(...W.marshals.map(m=>Math.hypot(m[0]-p[0],m[1]-p[1]))).toFixed(0)).join(' '));
for(const seed of[3,4,5]){const R=new Race(seed,0,null);const log={};for(let i=0;i<60*150;i++){R.step(1/60);if(R.t>20&&R.outs<3&&i%600===0){const k=R.karts[(i/600)%R.karts.length];R.retire(k,['crash','steering','axle'][R.outs%3])}
 for(const k of R.recs){const r=k.rec,L=log[k.id]??={t0:R.t,ph:[],w:[],hit:new Set()};if(L.ph.at(-1)?.[0]!==r.phase)L.ph.push([r.phase,(R.t-L.t0).toFixed(1)]);if(L.w.at(-1)?.[0]!==r.work)L.w.push([r.work,(R.t-L.t0).toFixed(1)]);L.k=k;
  if(W)for(const[n,m]of[['drv',r.driver],...r.crew.map((c,j)=>['c'+j,c])]){for(const p of W.tyres)if(Math.hypot(p[0]-m.x,p[1]-m.z)<.35)L.hit.add(n+' tyre '+r.phase+'/'+r.work);for(const b of W.banners)if(Math.hypot(b[1]-m.x,b[2]-m.z)<.6)L.hit.add(n+' banner '+r.phase+'/'+r.work)}}}
 for(const i in log){const L=log[i],E=L.k.rec.exit;console.log(seed,'k'+i,'d',L.k.b.d.toFixed(1),'bar',T.dist(...E.bar).toFixed(1),'end',T.dist(E.x,E.z).toFixed(1),'goal',T.dist(...L.k.rec.goal).toFixed(1),JSON.stringify(L.ph),JSON.stringify(L.w),[...L.hit].join(', '))}}
