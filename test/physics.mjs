// node test/physics.mjs [seeds] [karts]   whole races, dry and wet: safety checks, then how close, how clean and how smooth the racing is
// node test/physics.mjs --stats [seeds]   does every driver stat work in the right direction? (paired races, takes ten minutes or more)
import {Race,LAPS,DRIVERS,STATS,OVERALL,makeField} from '../site/js/race.js';import {BL,BW} from '../site/js/physics.js';
if(process.argv[2]==='--stats'){process.argv=[process.argv[0],process.argv[1],process.argv[3]||'14'];await import('./physics/stats.mjs')}
else{
const seeds=+(process.argv[2]||4),N=+(process.argv[3]||34),bad=[];const pct=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*p))]??0},need=(ok,t)=>{if(!ok)bad.push(t);return ok?'ok  ':'BAD '};
// not counted: one kart on the bridge and one under it; a kart freed from behind a wreck after 2.5 s at a standstill (race.js lets it through)
const over=(a,b)=>{if(Math.abs(a.y-b.y)>1||a.solid&&b.still>=2.5||b.solid&&a.still>=2.5)return 0;const c=.52,x=b.x+Math.sin(b.yaw)*c-a.x-Math.sin(a.yaw)*c,z=b.z+Math.cos(b.yaw)*c-a.z-Math.cos(a.yaw)*c;if(x*x+z*z>5.4)return 0;const D=Math.sin(b.yaw-a.yaw),C=Math.cos(b.yaw-a.yaw),s=Math.abs(D),q=Math.abs(C);
  const o=k=>{const S=Math.sin(k.yaw),W=Math.cos(k.yaw);return Math.min(BL+BL*q+BW*s-Math.abs(x*S+z*W),BW+BW*q+BL*s-Math.abs(x*W-z*S))};return Math.max(0,Math.min(o(a),o(b)))};
function run(seed,wet){const r=new Race(seed,wet,{entries:makeField(N)}),m={nan:0,ov:0,stuck:0,ms:0,top:0,near:[],grp:[],cov:[],sa:[],sf:[],ja:[],jf:[]},still={},pv={};let f=0;
  while(r.state!=='done'&&f<60*700){const t0=performance.now();r.step(1/60);m.ms+=performance.now()-t0;f++;
    for(const k of r.karts){if(!Number.isFinite(k.x+k.y+k.z+k.yaw+k.pitch+k.roll+k.v+k.rpm+k.gap+k.wheels[2].load))m.nan++;m.top=Math.max(m.top,k.v);
      if(r.state==='grid')continue;if(k.v<1&&r.t>12&&!k.park){if((still[k.id]=(still[k.id]||0)+1)===900)m.stuck++}else still[k.id]=0;
      if(r.state==='race'&&r.t>20&&!k.incident&&f%2===0){const p=pv[k.id];if(p){(k.atk?m.sa:m.sf).push(Math.abs(k.steer-p[0])*60);(k.atk?m.ja:m.jf).push(Math.abs(k.ay-p[1])*60)}}pv[k.id]=[k.steer,k.ay]}
    if(f%4===0){const O=r.road;for(let i=0;i<O.length;i++)for(let q=1;q<4;q++)m.ov=Math.max(m.ov,over(O[i],O[(i+q)%O.length]))}
    if(r.state==='race'&&f%60===0&&r.order[0].lap>=3){const O=r.order;m.near.push(O.slice(1).filter(k=>k.gapAhead<.35).length/(N-1));let g=1;while(g<N&&O[g].gapAhead<.4)g++;m.grp.push(g);m.cov.push(O[g-1].gap)}}
  const c=t=>r.events.filter(e=>e.type===t).length;return{r,m,wet,seed,ms:m.ms/f,near:pct(m.near,.5),grp:pct(m.grp,.5),cov:pct(m.cov,.5),flag:(()=>{const f=r.karts.filter(k=>k.fin).map(k=>k.ft);return Math.max(...f)-Math.min(...f)})(),p90:(()=>{const f=r.karts.filter(k=>k.fin).map(k=>k.ft);return pct(f,.9)-Math.min(...f)})(),pass:c('overtake'),con:c('contact'),hard:r.events.filter(e=>e.type==='contact'&&e.force>2.5).length,spin:c('spin'),off:c('off'),lim:c('limits'),lock:c('lockup'),best:Math.min(...r.karts.filter(k=>k.best).map(k=>k.best)),hash:r.karts.reduce((a,k)=>a+k.x*7+k.z*3+k.yaw+k.dist,0)}}
console.log(N+' karts, '+LAPS+' laps\ncond seed  best   top  near<.35  group covers  field passes contacts(hard) spin off limits lock  stuck nan overlap ms/step finish');
for(const wet of[0,1]){const A=[];for(let s=1;s<=seeds;s++){const o=run(s,wet);A.push(o);
    console.log(wet?'wet ':'dry ',String(s).padStart(3),o.best.toFixed(2),o.m.top.toFixed(1),(o.near*100).toFixed(0).padStart(6)+' %',String(o.grp).padStart(6),o.cov.toFixed(2).padStart(6),o.flag.toFixed(1).padStart(6),String(o.pass).padStart(5),String(o.con).padStart(6)+`(${o.hard})`.padEnd(6),'  ',o.spin,' ',o.off,'  ',o.lim,'  ',o.lock,'    ',o.m.stuck,' ',o.m.nan,' ',(o.m.ov*1000).toFixed(0)+' mm ',o.ms.toFixed(2),o.r.done);
    if(o.m.stuck)bad.push('stuck '+wet+'/'+s);if(o.m.nan)bad.push('NaN '+wet+'/'+s);if(o.r.done+o.r.outs<N)bad.push('not all in '+wet+'/'+s);if(o.m.ov>.03)bad.push('overlap '+wet+'/'+s)}
  const all=k=>A.flatMap(o=>o.m[k]),md=k=>pct(A.map(o=>o[k]),.5),mv=A.flatMap(o=>o.r.moves),P=mv.filter(v=>v.how==='pass'),clean=P.filter(v=>v.hit<.3).length/P.length;
  console.log((wet?'WET':'DRY')+' medians: within .35 s '+(md('near')*100).toFixed(0)+' %, lead group '+md('grp')+' in '+md('cov').toFixed(2)+' s, field '+md('flag').toFixed(1)+' s, place changes '+md('pass'));
  console.log('  attacks per race '+(mv.length/seeds).toFixed(1)+': '+['pass','abort','fail','lost'].map(h=>h+' '+(mv.filter(v=>v.how===h).length/seeds).toFixed(1)).join(', ')+' | passes without a touch '+(clean*100).toFixed(0)+' %, take '+pct(P.map(v=>v.dur),.5).toFixed(1)+' s, side by side '+pct(P.map(v=>v.sbs),.5).toFixed(1)+' s');
  console.log('  steering rate p95 attacking '+pct(all('sa'),.95).toFixed(2)+' free '+pct(all('sf'),.95).toFixed(2)+' rad/s | lateral jerk p95 '+pct(all('ja'),.95).toFixed(0)+' / '+pct(all('jf'),.95).toFixed(0)+' m/s3');
  if(!wet&&N>13){console.log(need(md('near')>=.55,'near')+'at least 55 % within .35 s');console.log(need(clean>.85,'clean')+'more than 85 % of passes clean');console.log(need(md('p90')<(N>20?30:12),'field')+'nine in ten within '+md('p90').toFixed(1)+' s at the flag')}
  console.log(need(pct(all('sa'),.95)<.8,'steer')+'steering stays smooth in attacks')}
{const a=run(3,0),b=run(3,0);console.log(need(a.hash===b.hash,'determinism')+'same seed, same race');
 const go=(h,n)=>{const r=new Race(5,0,{entries:makeField(N)});for(let i=0;i<n;i++)r.step(h);return r},p=go(1/60,3600),q=go(1/30,1800);const d=Math.max(...p.karts.map((k,i)=>Math.hypot(k.b.x-q.karts[i].b.x,k.b.z-q.karts[i].b.z)));console.log(need(d<.2,'frame rate')+'60 against 30 frames a second after a minute: '+d.toFixed(3)+' m apart');
 // even motion at uneven frame times: distance covered per frame against speed times frame time
 const r=new Race(2,0,{entries:makeField(N)});let e=0,x=1;const E=[];for(let i=0;i<4000;i++){x=(x*48271)%2147483647;const h=.004+.03*(x/2147483647),o=r.karts.map(k=>[k.x,k.z]);r.step(h);if(r.t>15)r.karts.forEach((k,j)=>{if(!k.incident)E.push(Math.abs(Math.hypot(k.x-o[j][0],k.z-o[j][1])-Math.abs(k.v)*h))})}
 e=pct(E,.99);console.log(need(e<.03,'smooth')+'uneven frames of 4 to 34 ms: a kart is never more than '+(e*1000).toFixed(1)+' mm (p99) from even motion');
 for(const n of[18,36]){const f=makeField(n,9),r=new Race(1,0,{entries:f,grid:f.map((_,i)=>n-1-i),format:{laps:2,kind:'heat'}});let g=0;while(r.state!=='done'&&g++<20000)r.step(1/60);console.log(need(r.done+r.outs===n&&r.karts[0].id===n-1&&new Set(f.map(d=>d.code)).size===n,'field '+n)+n+' entries with a given grid')}}
console.log(bad.length?'FAIL '+bad.join(', '):'PASS');process.exitCode=bad.length?1:0}
