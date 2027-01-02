// Spare karts and mechanical faults between the sessions of a kart meeting. No drawing code.
// After the rules of international karting: at most two chassis and two engines for each driver; nobody changes kart during a race; a spare that is ready may be taken before the start,
// and whoever does that starts from the back. A driver without a spare waits for the mechanics, and may miss the session.
import {tierOf,setupId} from './teams.js';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return h>>>0},u01=s=>(hash(s)%1000003)/1000003;
// what stands ready for a driver: own = a second kart of his own, shared = one for all the team's drivers. fix: how good the mechanics are
export function spareOf(c,e){const id=setupId(c,e),k=id[0];if(k==='p'||k==='f')return{id,own:1,shared:0,engines:2,fix:.95};if(k==='i')return{id,own:0,shared:0,engines:c.background(e.uid).key==='ordinary'?1:2,fix:.62};
  const L=c.L[e.league],t=tierOf(c,L,L.teams.indexOf(e.crew));return t===3?{id,own:1,shared:0,engines:2,fix:.92}:t===2?{id,own:0,shared:1,engines:2,fix:.84}:{id,own:0,shared:0,engines:2,fix:.74}}
// speed of a kart that is not the usual one, in the units of career.js kitAt
export const LOSS={spare:-.22,shared:-.45,patched:-.35};
export const FAULT={engine:'the engine would not start',clutch:'the clutch stuck',fuel:'a fuel line leaked',brake:'the brakes lost pressure',ignition:'the ignition cut out'};
const GRID=['engine','clutch','fuel','brake','ignition'],BROKE=[['chain',.34],['axle',.6],['steering',.8],['crash',1.01]];
export const BROKEN={chain:'a broken chain',axle:'a bent axle',steering:'bent steering',crash:'a crash',damage:'damage'};
/* The karts of one session. o: {seed, sid, seats (in grid order), last(seat) -> {row,kart} of the session before or null, spare(seat) as above, wet}
   -> Map seat -> {kart:'own'|'spare'|'shared'|'patched', from: what broke before, back: fault before the start and from the back, dns: could not start} ; only seats that differ from the usual */
export function karts(o){const M=new Map(),used=new Set(),R=(i,k)=>u01(`${o.seed}/${o.sid}/${i}/${k}`);
  for(const i of o.seats){const p=o.last(i);if(p?.kart==='shared')used.add(o.spare(i).id)} // still being prepared after the session before: one session later it is free again
  for(const i of o.seats){const p=o.last(i),s=o.spare(i),f=p?.row;let kart='own',from=null,back=null,dns=null;const take=()=>s.own&&kart!=='spare'&&p?.kart!=='spare'?'spare':s.shared&&!used.has(s.id)&&kart!=='shared'?'shared':null;
    if(f&&!f.dns){const out=f.out?typeof f.out==='string'&&BROKEN[f.out]?f.out:typeof f.out==='string'?null:BROKE.find(b=>R(i,'what')<b[1])[0]:null,big=out&&out!=='chain'||(+f.damage||0)>=.75,small=out==='chain'||(+f.damage||0)>=.33;
      if(big){from=out||'damage';const t=take();if(t){kart=t;if(t==='shared')used.add(s.id)}else if(R(i,'mend')<s.fix)kart=R(i,'well')<s.fix-.25?'own':'patched';else dns=from}
      else if(small&&R(i,'mend')>s.fix+.12){from=out||'damage';kart='patched'}}
    if(!dns&&R(i,'grid')<.0045*(1+.6*(o.wet||0))*(s.id[0]==='i'?1.5:1)){const w=GRID[Math.floor(R(i,'which')*GRID.length)],t=take();if(t){kart=t;back=w;if(t==='shared')used.add(s.id)}else if(R(i,'quick')<(s.engines>1?.55:.35))back=w;else dns=w}
    if(kart!=='own'||back||dns)M.set(i,{kart,from,back,dns})}
  return M}
// a sentence about it, for the start and for the report
export const tell=(n,k)=>{const why=FAULT[k.back||k.dns];if(k.dns)return FAULT[k.dns]?`${n} could not start: ${why}`:`${n} could not start, the kart was not ready after ${BROKEN[k.dns]}`;const a=k.kart==='spare'||k.kart==='shared';
  if(k.back)return a?`${n} starts from the back in ${k.kart==='shared'?'the team\'s':'the'} spare kart: ${why}`:`${n} starts from the back: ${why}`;return a?`${n} drives ${k.kart==='shared'?'the team\'s':'the'} spare kart after ${BROKEN[k.from]}`:`${n} drives a repaired kart after ${BROKEN[k.from]}`};

// ================================================================ gearbox karting (was tender.js)
// Gearbox karting, the rules of a season: field sizes, the yearly tender for tyres, fuel and carburettors, and the KZ World Championship.
// Every name is invented. tender() depends on the career's seed and the season only, so a replayed career always meets the same material.
export const KZFIELD=54,WORLD='kzworld',WORLDNAME='KZ World Championship';
const TYRES=['Sorrento','Kaldan','Verrix','Ostman','Tresco'],FUELS=['Petrolux','Norvane','Helmar'],CARBS=['Dellaro','Virtanen','Tillmark'];
const rnd=n=>{n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return((n^n>>>15)>>>0)/4294967296};
// grip: speed through a lap, wear: how fast the tyres fade, power: engine. All small: together a few tenths on a lap
export function tender(seed,season){const R=(k,s=season)=>rnd(Math.imul(seed+7,0x9e3779b1)+s*7919+k*104729),pick=(A,k)=>{let a=-1;for(let s=1;s<=season;s++){const i=Math.floor(R(k,s)*A.length);a=s===1||R(k+1,s)<.55?i===a?(a+1)%A.length:i:a}return A[a]};
  const g=(R(1)+R(2)-1)*.007,p=(R(3)-.5)*.004,w=.8+R(4)*.5-g*20;return{season,tyre:pick(TYRES,10),fuel:pick(FUELS,20),carb:pick(CARBS,30),grip:g,power:p,wear:w,pace:1-g-p*.5,words:[g>.0025?'grippier tyre':g<-.0025?'harder tyre':'middle of the road tyre',w>1.18?'wears quickly':w<.92?'lasts well':'wears normally']}}
// tenths per lap against a neutral season, on a lap of the given length
export const shift=(t,lap)=>Math.round((t.pace-1)*lap*100)/100;
