// paired test: same seeds, three drivers (BRA, MAR, NAI) with one stat at 40, then at 95
import {execFile} from 'node:child_process';import {fileURLToPath} from 'node:url';
const W=fileURLToPath(new URL('./statrun.mjs',import.meta.url)),seeds=+(process.argv[2]||16),only=process.argv[3]?.split(',');
// stat: [metric it must move, direction for a higher value]
export const CHECK={qualifying:['grid',-1],racePace:['soloLap',-1],braking:['soloLap',-1],cornering:['soloLap',-1],traction:['soloLap',-1],overtaking:['won',1],defending:['heldOff',1],starts:['startGain',1],awareness:['contacts',-1],aggression:['attempts',1],wet:['soloLap',-1],tyres:['soloLate',-1],adaptability:['soloOpen',-1],consistency:['soloSpread',-1],composure:['mistakes',-1],experience:['mistakes',-1],fitness:['soloLate',-1],weight:['soloLap',1],momentum:['soloLap',-1]};
const run=(k,v)=>new Promise((ok,no)=>execFile('node',[W,k,v,seeds],(e,o)=>e?no(e):ok(JSON.parse(o))));
const jobs=[];for(const k in CHECK)if(!only||only.includes(k))for(const v of k==='weight'?[42,62]:[40,95])jobs.push([k,v]);const res={};
await Promise.all([0,1,2,3].map(async()=>{let j;while(j=jobs.shift())(res[j[0]]??=[])[j[1]===40||j[1]===42?0:1]=await run(...j)}));
let bad=0;const f=x=>x.toFixed(3);console.log('stat (40 -> 95)      metric it should move        finishing place   avg race lap   passes/lost  contacts  mistakes');
for(const k in CHECK){const r=res[k];if(!r)continue;const[m,d]=CHECK[k],a=r[0][m],b=r[1][m],ok=(b-a)*d>0;if(!ok)bad++;
  console.log((ok?'ok  ':'BAD ')+k.padEnd(13),m.padEnd(13),f(a)+' -> '+f(b).padEnd(9),'  '+r.map(x=>x.finish.toFixed(1)).join(' -> '),'  '+r.map(x=>x.avgLap.toFixed(2)).join(' -> '),'  '+r.map(x=>x.passes.toFixed(1)+'/'+x.passed.toFixed(1)).join(' -> '),'  '+r.map(x=>x.contacts.toFixed(1)).join(' -> '),'  '+r.map(x=>x.mistakes.toFixed(1)).join(' -> '))}
console.log(bad?'STATS: '+bad+' in the wrong direction':'STATS: every stat moves its metric the right way');process.exitCode=bad?1:0;
