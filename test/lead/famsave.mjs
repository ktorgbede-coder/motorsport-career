// families: a save read again gives the same groups, places and money, also with drivers who stayed home; watched meeting without them
import {Career} from '../../rc10/js/career.js';const m={},st={getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=String(v)}};const c=new Career({store:st,seed:3});let bad=0,home=0;const T0=Date.now();const J=c=>JSON.stringify(c.overview().rows.map(r=>[r.uid,r.group,r.qpos,r.hpts]));
const S=[];for(const e of c.ag.scouts().slice(0,2))c.ag.sign(e.uid);
for(let r=0;r<9;r++){const ab=c.L.veltro.entries.filter(e=>c.absent(e,r));home+=ab.length;const sc=c.ag.scouts();if(sc.some(x=>c.absent(c.E[x.uid],r)))bad++,console.log('scout of absent');
 c.simulateSession('qA');const d=new Career({store:st});if(J(c)!==J(d))bad++,console.log('mid weekend differs, round',r+1);c.playRound();const e=new Career({store:st});
 for(const u of c.L[r%2?'veltro':Object.keys(c.L)[r%8]].entries.map(e=>e.uid)){const a=c.report(u,r+1),b=e.report(u,r+1);if(!a||!b)continue;if(JSON.stringify([a.pos,a.points,a.home])!==JSON.stringify([b.pos,b.points,b.home])){bad++;if(bad<6)console.log('report',u,r+1)}if(a.home&&(a.points||c.E[u].grades[r]!=null))bad++,console.log('points at home',u);if(c.E[u].pos[r]!==a.pos){bad++;if(bad<9)console.log('pos',u,r+1,c.E[u].pos[r],a.pos,a.home)}}
 for(const x of ab){const y=c.driver(x.uid);S.push(`${y.first} ${y.last} r${r+1} ${y.family.who}`)}}
console.log('veltro at home',home,S.slice(0,4).join('; '),'bad',bad);console.log(Object.values(c.S.agency?.log||c.ag.S.log||{}).flat().slice(-3))
