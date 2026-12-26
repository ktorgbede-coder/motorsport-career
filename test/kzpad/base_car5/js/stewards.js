// Race stewards. Reads what happened in a race and, after the chequered flag, decides warnings and time penalties.
// Pure logic: no drawing, no randomness, works in node. Scale follows published karting catalogues (IAME penalty catalogue, Motorsport UK 2025 summary):
//   jump start 10 s | two wheels out of the start lane 3 s, all four 10 s | front fairing out of position 5 s, automatic
//   contact, crowding, weaving, short cuts: a warning if nothing was gained, 5 s if a place was gained, 10 s if somebody was put out or it happens again
//   overtaking under yellow 10 s. Track limits: our own count, three free, then 5 s for each further three.
export const LIMITS_FREE=3,LIMITS_STEP=3;
const TEXT={jump:'Jump start',lane2:'Two wheels outside the start lane',lane4:'Left the start lane',fairing:'Front fairing out of position',limits:'Track limits',short:'Gained a place off the track',contact:'Causing a collision',push:'Forcing another driver off the track',weave:'Weaving to defend',yellow:'Overtaking under yellow'};
export const reasonText=c=>TEXT[c]||c;
// race needs events, karts (id, fin, ft, laps, dmg, out). Returns {decisions, warnings}; seconds are added to the race time.
export function decide(race){
  const E=race.events,D=[],W=[],prior={},lapAt=(id,t)=>{let n=1;for(const e of E)if(e.type==='lap'&&e.id===id&&e.t<=t)n=e.lap+1;return n};
  const near=(type,id,t,dt,f)=>E.find(e=>e.type===type&&e.id===id&&e.t>=t-.3&&e.t<=t+dt&&(!f||f(e)));
  const give=(code,e,seconds,x)=>{D.push({id:e.id,seconds,code,reason:TEXT[code],t:e.t,lap:lapAt(e.id,e.t),...x});prior[e.id]=(prior[e.id]||0)+1},warn=(code,e,x)=>W.push({id:e.id,code,reason:TEXT[code],t:e.t,lap:lapAt(e.id,e.t),...x});
  // the start
  for(const e of E)if(e.type==='jump')give(e.kind||'jump',e,e.kind==='lane2'?3:10);
  // driving: contact, crowding and weaving. One case per pair of drivers within ten seconds
  const seen={},small={};
  for(const e of E){
    if(e.type!=='contact'&&e.type!=='push'&&e.type!=='weave')continue;
    const id=e.type==='contact'?e.by:e.id;if(id==null)continue;const other=id===e.id?e.other:e.id,key=id+'|'+other;if(e.t<(seen[key]??-99)+10)continue;
    const c={id,t:e.t},hurt=other!=null&&(near('spin',other,e.t,2.5)||near('off',other,e.t,2.5)||near('retire',other,e.t,4)),gain=other!=null&&near('overtake',id,e.t,3,o=>o.other===other);
    if(e.type==='contact'&&!hurt&&(e.force||0)<1.5)continue;            // a light touch is racing
    seen[key]=e.t;const code=e.type;
    if(hurt)give(code==='weave'?'contact':code,c,prior[id]?10:hurt.type==='retire'||hurt.type==='spin'?10:5,{other});
    else if(gain&&code!=='weave')give(code,c,prior[id]?10:5,{other});
    else{small[id]=(small[id]||0)+1;if(small[id]%3===0)give(code,c,5,{other,repeat:true});else warn(code,c,{other})}
  }
  for(const e of E)if(e.type==='yellow')give('yellow',e,10,{other:e.other});
  // track limits: leaving the track and passing somebody straight away is a short cut, otherwise it is counted
  const n={};
  for(const e of E)if(e.type==='limits'){
    const g=near('overtake',e.id,e.t,2.5);if(g){give('short',e,5,{other:g.other});continue}
    const c=n[e.id]=(n[e.id]||0)+1;if(c===LIMITS_FREE)warn('limits',e,{count:c});else if(c>LIMITS_FREE&&(c-LIMITS_FREE)%LIMITS_STEP===0)give('limits',e,5,{count:c})}
  // checked in the servicing park: no discussion, no appeal
  if(!race.garage)for(const k of race.karts)if(k.fin&&!k.out&&k.dmg?.noseOff)give('fairing',{id:k.id,t:k.ft??race.t},5,{final:true});
  D.sort((a,b)=>a.t-b.t);W.sort((a,b)=>a.t-b.t);return{decisions:D,warnings:W}}
// finishing order with the seconds added. Karts a lap down stay behind those on more laps; retired karts keep their place at the back
export function classify(race,decisions){
  const s={};for(const d of decisions)s[d.id]=(s[d.id]||0)+d.seconds;
  const row=k=>({id:k.id,laps:k.laps??0,time:k.ft??race.t,penalty:s[k.id]||0,total:(k.ft??race.t)+(s[k.id]||0),out:k.out||null,fin:k.fin||999});
  const all=race.karts.map(row),run=all.filter(r=>!r.out&&r.fin<999).sort((a,b)=>b.laps-a.laps||a.total-b.total||a.fin-b.fin),rest=race.order.map(k=>all.find(r=>r.id===k.id)).filter(r=>!run.includes(r));
  return run.concat(rest).map((r,i)=>({...r,pos:i+1}))}
