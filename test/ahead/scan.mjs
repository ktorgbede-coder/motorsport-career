import {Career} from '../../car8/js/career.js';import {outside,carNext} from '../../car8/js/ahead.js';import {placeOf} from '../../car8/js/authority.js';
const re=/undefined|NaN|\{F\}|\.\.|[?!]\.|\bnull\b|  /;const c=new Career({store:null});const seen=new Set();
function scan(tag){let n=0,b=0;const f=(k,t)=>{if(typeof t!=='string')return;n++;const m=t.match(re);if(m||t===''){b++;if(!seen.has(k)){seen.add(k);console.log('BAD',tag,k,JSON.stringify(t))}}};
for(const l of c.leagues())for(const e of c.ladder(l.key)){const o=c.outlook(e.uid),S=c.scoutsOn(e.uid);for(const k of['role','view','now','risk','review','target','verdict'])f(k,o[k]);o.steps.forEach(s=>f('step',s));S?.programs?.forEach(p=>f('prog',p.next));S?.teams?.forEach(p=>f('team',p.next));f('outside',outside(c,e));}
if(!c.over)for(const id in c.wc.S.d){const d=c.wc.S.d[id];try{carNext(c,id,d,c.wc.table(d.k,d.g),c.wc.card(id),placeOf).forEach(t=>f('car',t))}catch(x){console.log('CRASH',tag,x.message);break}}
console.log(tag,'texts',n,'bad',b,'over',c.over)}
scan('start');for(let i=0;i<12&&!c.over;i++){c.playRound();if([0,1,4,8,9].includes(i))scan('r'+(i+1))}if(c.over)scan('over');c.rollover();scan('s2 start');c.playRound();scan('s2 r1');
