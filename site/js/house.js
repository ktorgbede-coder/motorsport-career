// The agency as a business: the place in the paddock (five sizes), the assistants, what both cost, and which drivers come to it. Pure logic like bond.js (a = the Agency).
// S.hs={z:size 0-4, st:[assistants, index in HIRE], by:{uid:manager}, low:rounds below zero in a row, h:[[season,round,text]]}. A save without it has the tent and nobody, which is what the game was before.
const cl=(x,a,b)=>x<a?a:x>b?b:x,eur=v=>(v<0?'-':'')+'€'+Math.abs(Math.round(v)).toLocaleString('en-US'),fin=Number.isFinite;
// buy: paid once, run: rent, power and food for a season, max: drivers, desks: assistants, up: points a first talk starts better with
export const SIZE=[
  {n:'Tent and a table',a:'a tent',buy:0,run:0,max:3,desks:0,up:0,see:'Parents see somebody who works hard and has no office.',who:'Kart drivers without a team'},
  {n:'Motorhome',a:'a motorhome',buy:4000,run:1200,max:7,desks:1,up:5,see:'There is a door to close and coffee on the table.',who:'Drivers of kart teams and factories'},
  {n:'Hospitality trailers',a:'hospitality trailers',buy:24000,run:12000,max:14,desks:3,up:10,see:'Two trucks and a glass front, next to the race teams.',who:'Juniors of a program, National and Regional drivers'},
  {n:'Two floors and a terrace',a:'two floors in the paddock',buy:95000,run:45000,max:24,desks:6,up:16,see:'Team principals come up for lunch, and your drivers meet them there.',who:'GP Prospect, GP Challenger, endurance, open-wheel and electric drivers'},
  {n:'Agency house',a:'an agency house',buy:360000,run:130000,max:40,desks:10,up:22,see:'As big as the house of a Grand Prix team.',who:'Grand Prix drivers'}];
export const JOB={m:['Driver managers','Each looks after a few drivers: meetings, training days, calls to the family. This is what lets you sign more than three.'],s:['Sponsors','Finds firms that pay the families, so the tyres are bought in time.'],t:['Talent scouts','Bring names to your desk before other agencies have seen them.'],c:['Contracts','Reads every contract twice: your share is a tenth higher.'],p:['Trainer','Sees every driver between two races, in the gym and in the simulator.']};
const kart=e=>!e.cars;
// k: job, n: name, f: for the text, cap: drivers, pay: a season, good and bad: [when it applies (entry, wants, mood row), points of trust a round, words]
export const HIRE=[
  {k:'m',n:'Benedikt Oster',cap:5,pay:2600,up:'Was a kart mechanic. Parents trust him at once.',down:'Lost in the paperwork of the car series.',good:e=>kart(e),bad:e=>e.cars},
  {k:'m',n:'Ines Carvalho',cap:6,pay:4200,up:'Never misses a call. Six drivers are no problem for her.',down:'Expensive.',good:()=>true},
  {k:'m',n:'Tomasz Wilk',cap:4,pay:1900,up:'Good with the youngest ones.',down:'Has never read the rules of a car series.',good:e=>e.driver.age<=14,bad:e=>e.cars},
  {k:'m',n:'Hanne Lykke',cap:5,pay:3300,up:'Calm after a crash, honest after a bad race.',down:'Sends nobody home who only wants to have fun.',good:e=>(e.grades.at(-1)??6)<5.6,bad:(e,W,T)=>T('fun')>.55},
  {k:'m',n:'Rafael Duarte',cap:6,pay:4600,up:'Knows every Regional and GP Prospect team.',down:'Has little time for karts.',good:e=>e.cars,bad:e=>kart(e)},
  {k:'m',n:'Aiko Morita',cap:5,pay:3500,up:'Plans a season in one evening.',down:'Drivers who like it soft find her strict.',good:(e,W,T)=>W.includes('track')||T('plan')>.3,bad:(e,W,T)=>T('soft')>.45},
  {k:'m',n:'Callum Reid',cap:5,pay:3000,up:'Drivers laugh with him, and tell him everything.',down:'Promises too much to those who want a straight answer.',good:(e,W,T)=>T('fun')>0||T('care')>0,bad:(e,W)=>W.includes('honest')},
  {k:'s',n:'Vera Lindqvist',pay:3200,up:'Finds a new sponsor almost every race weekend.',down:'Only likes drivers in the front half.'},
  {k:'t',n:'Paolo Ferrante',pay:3000,up:'Sees talent in the rain.',down:'Falls for spectacular drivers.'},
  {k:'t',n:'Greta Hahn',pay:2600,up:'Watches lap times, not podiums.',down:'Looks at nobody who is new.'},
  {k:'c',n:'Adaeze Obi',pay:4800,up:'No team fools her twice.',down:'Costs more than most managers.'},
  {k:'p',n:'Marek Novotny',pay:4000,up:'Neck, reflexes, sleep: he looks after all of it.',down:'Drivers who like it soft fear his Mondays.'}];
export const FIRST=3;   // drivers you look after yourself
const H=a=>a.S?.hs,make=a=>a.S.hs||(a.S.hs={z:0,st:[],by:{},low:0,h:[]}),note=(a,t,tone='plain')=>{const S=a.S,h=make(a);S.log.push([S.s,a.day?.ms??null,'Your agency',t,tone,null]);h.h.push([S.s,S.r,t]);if(h.h.length>12)h.h.shift()};
export const size=a=>H(a)?.z||0,staff=a=>H(a)?.st||[],has=(a,k)=>staff(a).some(i=>HIRE[i].k===k);
export const care=a=>FIRST+staff(a).reduce((s,i)=>s+(HIRE[i].cap||0),0),places=a=>Math.min(SIZE[size(a)].max,care(a));
// who looks after a driver: the index in HIRE, or null for you
export const mgr=(a,uid)=>{const i=H(a)?.by[uid];return i!=null&&staff(a).includes(i)?i:null};
export const nameOf=(a,uid)=>{const i=mgr(a,uid);return i==null?null:HIRE[i].n};
export const load=(a,i)=>a.ids.filter(u=>mgr(a,u)===i),mine=a=>a.ids.filter(u=>mgr(a,u)==null);
export const free=(a,i)=>HIRE[i].cap-load(a,i).length;
export function give(a,uid,i){if(!a.has(uid))return false;const h=make(a);if(i==null){if(mgr(a,uid)==null)return true;if(mine(a).length>=FIRST)return false;delete h.by[uid]}else{if(mgr(a,uid)===i)return true;if(!staff(a).includes(i)||HIRE[i].k!=='m'||free(a,i)<1)return false;h.by[uid]=i}a.c.V++;a.c.save();return true}
const fits=(a,uid,i)=>{const p=HIRE[i],q=likes(a,uid,p);return q+(free(a,i))*.05};
const likes=(a,uid,p)=>{const e=a.e(uid),W=a.wantsOf(uid),T=t=>a.tasteOf(uid,t);return(p.good?.(e,W,T)?1:0)-(p.bad?.(e,W,T)?1.3:0)};
// whoever has room takes the drivers that are too many for you
export function settle(a){const h=H(a);if(!h)return;for(const u in h.by)if(!a.has(u)||!h.st.includes(h.by[u]))delete h.by[u];
  for(let M=mine(a);M.length>FIRST;M=mine(a)){const u=M.at(-1),L=h.st.filter(i=>HIRE[i].k==='m'&&free(a,i)>0).sort((x,y)=>fits(a,u,y)-fits(a,u,x));if(!L.length)break;h.by[u]=L[0]}}
export const bill=a=>Math.round((SIZE[size(a)].run+staff(a).reduce((s,i)=>s+HIRE[i].pay,0))/10);
// saving: the empty days are filled with what costs you nothing
export const saving=a=>!!H(a)?.save;export function save(a,on){if(!a.S)return;const h=make(a);if(on)h.save=1;else delete h.save;a.c.V++;a.c.save()}
export const next=a=>SIZE[size(a)+1]||null;
export function grow(a){const n=next(a),S=a.make();if(!n||S.money<n.buy)return false;const h=make(a);S.money-=n.buy;h.z++;S.rep=Math.min(100,(S.rep??40)+3);for(const u of a.ids)a.move(u,'tr',2,`Your agency moved into ${n.a}`,'hs');note(a,`Moved into ${n.a} for ${eur(n.buy)}`,'good');a.touch();a.c.save();return true}
export function shrink(a,why){const h=H(a);if(!h?.z)return false;const o=SIZE[h.z],v=o.buy/2;h.z--;a.S.money+=v;a.S.rep=Math.max(0,(a.S.rep??40)-(why?6:3));while(h.st.length>SIZE[h.z].desks)fire(a,h.st.at(-1),true);for(const u of a.ids)a.move(u,'tr',why?-5:-2,`Your agency had to go back to ${SIZE[h.z].a}`,'hs');note(a,`${why?'The money had run out: ':''}${o.n} sold for ${eur(v)}, back to ${SIZE[h.z].a}`,'bad');settle(a);a.touch();a.c.save();return true}
export const canHire=(a,i)=>{if(staff(a).includes(i))return'Works for you';const Z=SIZE[size(a)];return staff(a).length>=Z.desks?Z.desks?`All ${Z.desks} desks are taken`:'A tent has no desk for an assistant':(a.S?.money??0)<HIRE[i].pay/5?'Not enough money for two months of salary':null};
export function hire(a,i){if(!HIRE[i]||!a.S||canHire(a,i))return false;make(a).st.push(i);note(a,`${HIRE[i].n} works for you now, ${eur(HIRE[i].pay)} a season`,'good');settle(a);a.touch();a.c.save();return true}
export function fire(a,i,broke){const h=H(a),k=h?.st.indexOf(i)??-1;if(k<0)return false;const L=load(a,i);h.st.splice(k,1);for(const u of L){delete h.by[u];a.move(u,'tr',-2.5,`${HIRE[i].n} has left, and nobody asked first`,'hs')}note(a,broke?`${HIRE[i].n} leaves: there was no money for the salary`:`${HIRE[i].n} no longer works for you`,broke?'bad':'plain');settle(a);a.touch();a.c.save();return true}
// ---- which size a driver wants to see before talking to you
export const NEED={nat:2,reg:2,aur:2,pro:3,cha:3,end:3,oval:3,volt:3,gp:4};
export const need=(a,uid)=>{const e=a.e(uid);return!e?9:e.cars?NEED[a.c.wc.S.d[uid]?.k]??3:e.program!=null?2:e.status==='i'?0:1};
export const small=(a,uid)=>{const n=need(a,uid);return n>size(a)?`Talks to you once you have ${SIZE[n]?.a||'a bigger place'}`:null};
// ---- what a driver with a manager still wants from you in person. Returns the reason or null
export function person(a,uid,back=0){const m=a.S.m[uid],e=a.e(uid),r=a.c.S.round-back,G=e.grades.slice(0,back?-back:undefined).filter(fin);if(m.since[0]===a.S.s&&r-m.since[1]<=1&&r>=m.since[1])return'has just signed';if((G.at(-1)??6)<4.9)return'had a bad weekend';if(a.S.iv?.[uid]&&a.S.iv[uid].s===a.c.S.season&&a.S.iv[uid].yes==null&&!back)return'has a letter to answer';return null}
// a round is over: what the assistants did, what everything costs. rows: [{uid,g,talk}]
export function round(a,rows,u01){const S=a.S,h=H(a);if(!h)return;const W0=`${a.c.S.seed}/${S.s}/${S.r}/`;
  for(const x of rows){if(!a.has(x.uid))continue;const i=mgr(a,x.uid),p=i==null?null:HIRE[i];if(!p)continue;const q=likes(a,x.uid,p),f=p.n.split(' ')[0];if(q>0)a.move(x.uid,'tr',1.1,`Gets on well with ${p.n}`,'mg');else if(q<0)a.move(x.uid,'tr',-1.6,`Does not get on with ${p.n}`,'mb');if(x.person&&!x.talk)a.move(x.uid,'tr',-2.4,`Wanted to see you, not only ${f}`,'mp')}
  const M=mine(a);if(M.length>FIRST)for(const u of M)a.move(u,'tr',-2,`You have ${M.length} drivers and time for ${FIRST}`,'mo');
  if(has(a,'p'))for(const u of a.ids){const m=S.m[u];m.en=Math.min(100,m.en+5);m.g[m.foc]=Math.round(((m.g[m.foc]||0)+.12)*100)/100;(m.tl||(m.tl=[])).push([a.c.round,'trainer',m.foc,.12]);if(a.tasteOf(u,'soft')>.45)a.move(u,'mo',-1,'Another Monday with Marek','tm')}
  if(has(a,'s')&&u01(W0+'vera')<.72){const u=a.ids.map(u=>[u,a.e(u)]).filter(([u,e])=>a.rank(e)<=a.size(e)*.55&&!a.backedBy(u)).sort((x,y)=>a.rank(x[1])/a.size(x[1])-a.rank(y[1])/a.size(y[1]))[0];if(u)a.found_(u[0],'Vera Lindqvist')}
  const v=bill(a);if(v){S.money-=v;const run=SIZE[h.z].run/10;S.log.push([S.s,a.day?.ms??null,'Your agency',`Round ${a.c.S.round}: ${eur(run)} for the place${v>run?` and ${eur(v-run)} in salaries`:''}`,'plain',null])}
  if(S.money>=0){h.low=0;return}h.low=(h.low||0)+1;if(h.low===1){note(a,`${eur(-S.money)} below zero. After another round like this somebody has to leave`,'bad');return}
  const L=h.st.slice().sort((x,y)=>(HIRE[x].cap?1:0)-(HIRE[y].cap?1:0)||HIRE[y].pay-HIRE[x].pay);if(L.length)fire(a,L[0],true);else if(h.z)shrink(a,true)}
// how big another agency stands in the paddock
export const rivalSize=n=>n<12?1:n<20?2:n<32?3:4;
// everything the page shows
export function sheet(a){const z=size(a),st=staff(a),S=a.S,h=H(a);return{z,...SIZE[z],has:a.ids.length,places:places(a),care:care(a),bill:bill(a),season:bill(a)*10,staff:st.map(i=>({i,...HIRE[i],load:HIRE[i].cap?load(a,i):null})),next:next(a),money:S?.money??0,low:h?.low||0,save:!!h?.save,h:(h?.h||[]).slice().reverse()}}
