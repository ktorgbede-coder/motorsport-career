// node close.mjs path seeds wet
const M=await import(process.argv[2]==='v1'?'./v1/race.js':'../../site/js/race.js');const {Race}=M;const NK=+(process.env.N||(process.argv[2]==='v1'?14:34));const seeds=+(process.argv[3]||4),wet=+(process.argv[4]||0);
const pct=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*p))]??0},med=a=>pct(a,.5);
const all={n35:[],lg:[],lc:[],ff:[],p:[],mv:[]},J={at:{s:[],j:[]},fr:{s:[],j:[]}};const c1={};let forces=[];
for(let s=1;s<=seeds;s++){const r=new Race(s,wet,...(process.argv[2]==='v1'?[]:[{entries:M.makeField(NK)}]));const n35=[],lg=[],lc=[];const st=new Map();let f=0;
 while(r.state!=='done'&&f<40000){r.step(1/60);f++;if(r.state!=='race'||r.t<20)continue;
  for(const k of r.karts){if(k.incident)continue;const p=st.get(k.id);const o=[k.steer,k.ay];if(p&&f%2===0){const q=k.atk>0?J.at:J.fr;q.s.push(Math.abs(o[0]-p[0])*60);q.j.push(Math.abs(o[1]-p[1])*60)}st.set(k.id,o)}
  if(f%60===0&&r.order[0].lap>=3&&r.order[0].lap<=5){n35.push(r.order.slice(1).filter(k=>k.gapAhead<.35).length/(NK-1));let g=1;while(g<NK&&r.order[g].gapAhead<.4)g++;lg.push(g);lc.push(r.order[g-1].gap)}}
 const cv=Math.max(...r.karts.filter(k=>k.fin).map(k=>k.gap));all.n35.push(med(n35));all.lg.push(med(lg));all.lc.push(med(lc));all.ff.push(cv);all.p.push(r.events.filter(e=>e.type==='overtake').length);forces.push(...r.events.filter(e=>e.type==='contact').map(e=>e.force));
 if(r.moves)all.mv.push(...r.moves);for(const e of r.events)c1[e.type]=(c1[e.type]||0)+1;
 if(process.env.V)console.log(s,'near',med(n35).toFixed(2),'group',med(lg),med(lc).toFixed(2),'cover',cv.toFixed(1),'pass',all.p.at(-1),r.order.map(k=>k.gap.toFixed(1)).join(' '))}
console.log('share <.35s',med(all.n35).toFixed(2),'| lead group',med(all.lg),'covered',med(all.lc).toFixed(2),'| field at flag',med(all.ff).toFixed(1),'| passes',med(all.p));
for(const [n,q] of Object.entries(J))console.log(n==='at'?'attacking':'free     ','steer rate p50/95/99',[.5,.95,.99].map(x=>pct(q.s,x).toFixed(2)).join(' '),' lat jerk p50/95/99',[.5,.95,.99].map(x=>pct(q.j,x).toFixed(0)).join(' '));
console.log('contacts/race',(forces.length/seeds).toFixed(1),'over1.2',(forces.filter(x=>x>1.2).length/seeds).toFixed(1),'over 2.5',(forces.filter(x=>x>2.5).length/seeds).toFixed(1));
const mv=all.mv,h={};for(const m of mv)(h[m.how]=h[m.how]||[]).push(m);for(const k in h)console.log(k,(h[k].length/seeds).toFixed(1),'dur',med(h[k].map(m=>m.dur)).toFixed(1),'sbs',med(h[k].map(m=>m.sbs)).toFixed(1),'no touch',(h[k].filter(m=>m.hit<.3).length/h[k].length).toFixed(2),'<=rub',(h[k].filter(m=>m.hit<1.2).length/h[k].length).toFixed(2),'outside',h[k].filter(m=>m.out).length);
console.log(Object.entries(c1).map(([k,v])=>k+' '+(v/seeds).toFixed(1)).join(', '));
