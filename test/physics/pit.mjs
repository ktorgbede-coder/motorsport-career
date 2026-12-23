import {Race} from '../../site/js/race.js';
const [,,kind='race',n0='18',seed='3',wet='0']=process.argv;const n=+n0;
const {makeField}=await import('../../site/js/race.js');
const r=new Race(+seed,+wet,{entries:makeField(n,+seed),kind,laps:kind==='qualifying'?3:+(process.env.LAPS||3)});
r.zz=0;let win=0,done=0,nan=0,ev={},prev='',maxgap=0,parked=0,leadT=0;const steps=240*700;const seen=new Map();let jump=0,ov=0;const t0=Date.now();
let last=r.karts.map(k=>[k.b.x,k.b.z]);let jl=[];
for(let i=0;i<steps;i++){r.step(1/240);

 for(const k of r.karts){const b=k.b;if(!(b.x===b.x))nan++;const p=last[k.i],d=Math.hypot(b.x-p[0],b.z-p[1]);if(d>.2){jump++;if(jl.length<6)jl.push([r.t.toFixed(1),k.i,k.stage,k.rail,d.toFixed(2),k.l.toFixed(1)])}p[0]=b.x;p[1]=b.z}
 for(;r.zz<r.events.length;r.zz++){const e=r.events[r.zz];if(process.env.C&&e.type==='contact'&&(win||r.live)){const f=x=>{const k=r.karts.find(k=>k.id===x);return [k.i,k.stage,k.rail||'-','v'+k.b.vf.toFixed(0),'d'+k.b.d.toFixed(1),k.fin?'F'+(r.t-k.ft).toFixed(0):''].join('/')};const k=r.karts.find(k=>k.id===e.id);console.log('C',r.t.toFixed(1),'s'+k.b.s.toFixed(0),f(e.id),f(e.other),'F'+(e.force||0).toFixed(1))}}
 if(i%60===0){for(const a of r.karts)for(const b of r.karts)if(a.i<b.i&&!a.park&&!b.park&&Math.hypot(a.b.x-b.b.x,a.b.z-b.b.z)<1){ov++;if(process.env.O&&ov%20==1)console.log('O',r.t.toFixed(1),a.i,a.stage,a.rail,a.l.toFixed(1),a.b.s.toFixed(0),a.b.d.toFixed(1),a.b.vf.toFixed(1),'|',b.i,b.stage,b.rail,b.l.toFixed(1),b.b.s.toFixed(0),b.b.d.toFixed(1),b.b.vf.toFixed(1))}}
 if(r.state==='flag'&&!win)win=r.t;if(r.state==='done'&&!done)done=r.t;
 if(!parked&&done&&r.karts.every(k=>k.stage==='parked'||k.park||k.out)){parked=r.t;break}}
const afterC=r.events.filter(e=>e.type==='contact'&&e.t>win).length;let ov2=99;for(const a of r.karts)for(const b of r.karts)if(a.i<b.i&&a.rail&&b.rail)ov2=Math.min(ov2,Math.hypot(a.b.x-b.b.x,a.b.z-b.b.z));console.log(process.env.VKR_TRACK||'valdoro','wet'+wet,'contacts after win',afterC,'min park dist',ov2.toFixed(2),kind,n,'winner',win.toFixed(1),'done',done.toFixed(1),'(+'+(done-win).toFixed(1)+')','parked',parked&&(parked-win).toFixed(1),'nan',nan,'jumps',jump,JSON.stringify(jl),'close',ov,'ms/step',((Date.now()-t0)/r.t/240).toFixed(3));
for(const e of r.events)ev[e.type]=(ev[e.type]||0)+1;console.log(JSON.stringify(ev));
if(!parked)console.log(r.karts.filter(k=>k.stage!=='parked').map(k=>[k.i,k.stage,k.rail,k.l.toFixed(1),k.b.s.toFixed(0),k.b.d.toFixed(1),k.b.vf.toFixed(1),k.out,k.lap].join(' ')).join('\n'));
if(kind==='qualifying')console.log(r.order.map(k=>k.i+':'+(k.best||0).toFixed(2)).join(' '));
