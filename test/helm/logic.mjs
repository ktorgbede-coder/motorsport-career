// node logic.mjs : designs are fixed, spread over studios, survive age and status; offers
import * as H from '../../helm1/js/helmets.js';import {Career} from '../../helm1/js/career.js';
const c=new Career({seed:5}),L=[...new Set(Object.values(c.E||{}).map(e=>e.league))].slice(0,12);let n=0,own=0,by={},lv={},mot={},off=0,bad=0;
for(const e of Object.values(c.E)){let d;try{d=c.racer(e)}catch{continue}n++;const a=H.designOf(d),b=H.designOf({...d});if(JSON.stringify(a)!==JSON.stringify(b))bad++;by[a.studio||'own']=(by[a.studio||'own']||0)+1;mot[a.motif]=(mot[a.motif]||0)+1;const k=d.gear?.level;(lv[k]??={})[a.studio||'own']=(lv[k]?.[a.studio||'own']||0)+1;
 const o=H.offers(d,3);if(o[0].studio!==null||o.some(x=>!x.key||!x.text||!(x.price>0))||new Set(o.map(x=>x.key)).size!==o.length)bad++;for(const x of o){const q=H.designOf({...d,helm:x.key});if(q.key!==x.key||q.motif!==a.motif||q.col.join()!==a.col.join())bad++}off+=o.length;
 for(const age of[10,15,20,30]){const q=H.designOf({...d,age,cls:age>18?'gp':undefined});if(q.motif!==a.motif||q.col.join()!==a.col.join())bad++}
 if(H.designOf({...d,helm:'nonsense:3'}).key!==a.key)bad++}
console.log({n,bad,by,lv,mot,offersMean:off/n,byFile:H.designOf({}).key})
