// worker: node statrun.mjs key value seeds -> JSON averages for the changed drivers
import {Race,DRIVERS} from '../../site/js/race.js';
const [,,key,val,seeds]=process.argv,V=+val,ids=[1,6,11],m={},add=(k,v)=>{if(Number.isFinite(v)){(m[k]??=[0,0]);m[k][0]+=v;m[k][1]++}};
const wet=key==='wet'?1:0,save=DRIVERS.map(d=>({...d.stats}));
for(const i of ids)DRIVERS[i].stats[key]=V;
for(let s=1;s<=+seeds;s++){const r=new Race(s+100,wet,14);for(const q of r.quali)if(ids.includes(q.id)){add('qualiTime',q.time);add('grid',r.quali.indexOf(q)+1)}
  const K=r.karts.filter(k=>ids.includes(k.id));let early=false,tow=0,tn=0;const sp0=new Map();
  while(r.state!=='done'){r.step(1/20);if(!early&&r.t>14){early=true;for(const k of K)add('startGain',k.race.gridPos-k.pos)}
    if(r.state==='race'&&r.t>20)for(const k of K)if(k.pos>1){tn++;if(k.b.draft>.1)tow++}}
  add('towShare',tow/tn);let held=0,att=0;for(const v of r.moves)if(ids.includes(v.tgt)&&v.how!=='lost'){att++;if(v.how!=='pass')held++}add('heldOff',att?held/att:NaN);
  for(const k of K){add('finish',k.pos);add('avgLap',k.race.avgLap);add('passes',k.race.passes);add('passed',k.race.passed);add('attempts',k.race.attempts);add('contacts',r.events.filter(e=>e.type==='contact'&&(e.id===k.id||e.other===k.id)).length);add('mistakes',k.race.mistakes)}
  const mv=r.moves.filter(v=>ids.includes(v.id));m.won??=[0,0];m.won[0]+=mv.filter(v=>v.how==='pass').length;m.won[1]+=mv.filter(v=>v.how!=='lost').length;}
// alone on the track: pure pace
for(const i of ids)for(let s=1;s<=seeds;s++){DRIVERS[i].stats.qualifying=400;const r=new Race(s+300,wet,1);DRIVERS[i].stats.qualifying=key==='qualifying'?V:save[i].qualifying;const k=r.karts[0],L=[];let n=0;
  while(r.state!=='done'){r.step(1/20);for(;n<r.events.length;n++)if(r.events[n].type==='lap')L.push(r.events[n].time)}
  const md=[...L].sort((a,b)=>a-b)[L.length>>1];add('soloLap',md);add('soloOpen',L[1]-md);add('soloLate',(L[4]+L[5])/2-(L[2]+L[3])/2);const c=L.slice(2).filter(x=>x<md+.7),a=c.reduce((x,y)=>x+y,0)/c.length;add('soloSpread',Math.sqrt(c.reduce((x,y)=>x+(y-a)**2,0)/c.length));add('soloMistakes',k.race.mistakes)}
const o={};for(const k in m)o[k]=m[k][0]/m[k][1];console.log(JSON.stringify(o));
