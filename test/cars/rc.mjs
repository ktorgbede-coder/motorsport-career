// node rc.mjs [seed] [laps] [n] [wet] [kind]: a race on Auerwald without pictures
globalThis.VKR_TRACK=process.env.TR||'auerwald';const D=`/home/user/game/${process.env.DIR||'car1'}/js/`,{Race,makeField}=await import(D+'race.js'),{track:T}=await import(D+'track.js');
const[seed=1,laps=6,n=28,wet=0,kind='final']=process.argv.slice(2).map((x,i)=>i<4?+x:x);
const F=makeField(n,seed),r=new Race(seed,wet,{entries:F,...(kind==='qualifying'?{}:{}),format:{laps,kind}});const t0=Date.now();let mx=0,side=0,sam=0,close=0;const pos=process.env.POS;
while(r.state!=='done'&&r.t<laps*110+400){r.step(1/30);if(pos&&Math.floor(r.t*30)%(pos*30)===0){console.log(r.t.toFixed(0),r.order.slice(0,28).map(k=>k.drv.code+':'+(k.dist/T.L).toFixed(2)+'/'+(k.v*3.6|0)+(k.out?'X':'')+(k.incident?k.incident[0]:'')).join(' '))}
  if(r.state==='race')for(const k of r.karts){mx=Math.max(mx,k.v);if(k.pos>1&&!k.out){sam++;if(k.gapAhead<1)close++;const o=r.order[k.pos-2];if(Math.abs(o.dist-k.dist)<4.5)side++}}}
const c={};r.events.forEach(e=>c[e.type]=(c[e.type]||0)+1);const cf=r.events.filter(e=>e.type==='contact').map(e=>e.force);
console.log('state',r.state,'t',r.t.toFixed(0),'wall',((Date.now()-t0)/1000).toFixed(1)+'s','vmax',(mx*3.6).toFixed(0),'ideal',r.W.P[1].time.toFixed(2),'zones',r.W.Z.map(z=>Math.round(z.i*T.ds)+'>'+Math.round(z.j*T.ds)+' h'+z.hard.toFixed(1)).join(' '));
console.log(JSON.stringify(c),'contact>1.2',cf.filter(x=>x>1.2).length,'>3',cf.filter(x=>x>3).length,'max',Math.max(0,...cf).toFixed(1),'within 1s',(close/sam*100).toFixed(0)+'%','alongside',(side/sam*100).toFixed(1)+'%');
console.log('attacks',r.moves.length,JSON.stringify(r.moves.reduce((a,m)=>(a[m.how]=(a[m.how]||0)+1,a),{})),'out',r.karts.filter(k=>k.out).map(k=>k.drv.code+':'+k.out).join(' '));
for(const k of r.order.slice(0,process.env.ALL?40:6).concat(r.order.slice(-3)))console.log(k.pos,k.drv.code,'g'+k.race.gridPos,'gap',k.gap.toFixed(1),'best',(k.best||0).toFixed(2),'laps',k.lt.map(x=>x.toFixed(1)).join(' '),k.out||'');
if(process.env.MV)for(const m of r.moves)console.log(m.how,'t',m.t.toFixed(0),'z',m.z,'pull',m.pull.toFixed(0),'ds',m.ds.toFixed(1),'pred',m.pred.toFixed(1),'rv0',m.rv0.toFixed(1),'end g',m.g.toFixed(1),'rv',m.rv.toFixed(1),'dur',m.dur.toFixed(1),m.out?'outside':'');
