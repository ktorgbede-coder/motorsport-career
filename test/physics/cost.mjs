// milliseconds per 1/60 s step for 14, 24 and 36 karts
import {Race,makeField} from '../../site/js/race.js';
for(const n of[14,24,36,36]){const r=new Race(1,0,{entries:makeField(n)}),a=[];while(r.t<150){const t=performance.now();r.step(1/60);a.push(performance.now()-t)}a.sort((x,y)=>x-y);const C={};for(const e of r.events)C[e.type]=(C[e.type]||0)+1;console.log(n,'karts mean',(a.reduce((x,y)=>x+y)/a.length).toFixed(3),'p99',a[a.length*.99|0].toFixed(2),'max',a.at(-1).toFixed(2),JSON.stringify(C))}
