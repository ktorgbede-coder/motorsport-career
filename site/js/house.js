import {fame} from './bond.js';
import {rep} from './bond.js';
// ---- from here: goals.js, with names of its own
export const {FIRSTS,afterRound,canSwap,check,count,goalView,goals,guide,guideDone,guideOff,newSeason,swap}=(()=>{
// Goals: the guided first weekend, three targets a season and the firsts of a career. Pure logic; lane.js draws it.
// c.S.go={g:{step:1}, off:no guide, m:[[key,season,round,name]], s:season of the targets, t:[{k,x,lv,ok,r,n:swaps}], n:{counters of the season}, w:{driver:[class,status,program]}, rk:{driver:[place,of]}, nw:{s,r,L:[what was reached last]}, last:[targets of the season before]}
const ORD={cadet:0,junior:1,kz2:2,kz:3,nat:4,aur:4,reg:5,end:5,pro:6,oval:6,volt:6,cha:7,gp:8},GIVE=[0,1.5,3,5],SW=3,num=Number.isFinite;
const rnd=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);return((h^h>>>13)>>>0)/4294967296};
const rungOf=(a,u)=>{const e=a.e(u);return e.cars?a.c.wc.S.d[u]?.k:a.c.L[e.league].rung},many=(n,w)=>n===1?`one ${w}`:`${['no','one','two','three','four','five','six'][n]||n} ${w}s`;
const ordn=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
// ---- the firsts. Order = the road of a career
const FIRSTS={sign:['First driver signed','Somebody trusts you with a career'],pod:['First podium','One of your drivers in the top three'],win:['First win','One of your drivers wins a race'],team:['First kart team seat','A driver who raced alone gets a team'],prog:['First junior program','A Grand Prix team signs one of your drivers'],gear:['First gearbox kart driver','KZ2 or KZ'],title:['First champion','One of your drivers wins a championship'],
  home:['First own place','Out of the tent'],name:['A good name','Reputation 55'],car:['First car contract','A driver of yours moves from karts to cars'],reg:['Regional cars','A driver of yours steps up to Regional'],pro:['GP Prospect','A driver of yours steps up to GP Prospect'],big:['Ten drivers','A stable people talk about'],cha:['GP Challenger','One step below Grand Prix'],call:['Families ask for you by name','Reputation 72'],
  gp:['First Grand Prix seat','A driver of yours on the biggest grid of all'],gppod:['First Grand Prix podium','Top three in a Grand Prix'],gpwin:['First Grand Prix win','One of your drivers wins a Grand Prix'],house:['Agency house','The biggest place in the paddock'],world:['World Champion','A driver of yours is Grand Prix World Champion']};
// ---- the state. A career that is already running gets no guide, and what it has reached is taken over without a date
function goals(a){const c=a.c,C=c.S;if(C.go)return C.go;const G=C.go={g:{},m:[],n:{},w:{},rk:{},t:[],s:0};if(a.active||C.season>1||C.round>2){G.off=1;old(a,G)}return G}
function old(a,G){const add=k=>{if(!G.m.some(x=>x[0]===k))G.m.push([k,0,0,''])};for(const u of a.ids){const e=a.e(u),k=rungOf(a,u),here=a.S.m[u].since?.[0]<a.c.S.season;G.w[u]=snap(a,u);add('sign');const P=e.pos.filter(num);if(P.some(p=>p<=3))add('pod');if(P.includes(1))add('win');if(here){if(ORD[k]>=2&&ORD[k]<4)add('gear');if(ORD[k]>=4)add('car');for(const q of['reg','pro','cha','gp'])if(ORD[k]>=ORD[q])add(q);if(!e.cars&&e.status!=='i')add('team');if(e.program!=null)add('prog')}
  for(const p of P)tally(G,p,rungOf(a,u))}if(size(a))add('home');if(size(a)>3)add('house');if(a.ids.length>=10)add('big');if(a.S){if(rep(a)>=55)add('name');if(rep(a)>=72)add('call')}}
const snap=(a,u)=>{const e=a.e(u);return[rungOf(a,u),e.cars?'c':e.status,e.program??null]};
const tally=(G,p)=>{const n=G.n;if(p<=3)n.pod=(n.pod||0)+1;if(p===1)n.win=(n.win||0)+1;if(p<=10)n.ten=(n.ten||0)+1};
function first(a,k,who=''){const G=a.c.S.go;if(G.m.some(x=>x[0]===k))return;G.m.push([k,a.c.S.season,a.c.S.round,who]);fresh(a,`${FIRSTS[k][0]}${who?': '+who:''}`,1)}
function fresh(a,text,big){const G=a.c.S.go,s=a.c.S.season,r=a.c.S.round;if(G.nw?.s!==s||G.nw.r!==r)G.nw={s,r,L:[]};G.nw.L.push([text,big?1:0])}
// something that is counted: a promise kept (bond.js)
function count(a,k){const G=a.c.S.go;if(G)G.n[k]=(G.n[k]||0)+1}
// ---- who has moved, and which targets are reached. Called after a round, a signature, a move and in the new season
function check(a,end){const c=a.c,G=goals(a),S=a.S;if(!S)return G;
  for(const u of a.ids){const now=snap(a,u),was=G.w[u],n=a.e(u).driver,N=`${n.first} ${n.last}`;if(!was)first(a,'sign',N);else{const o=ORD[was[0]]??0,q=ORD[now[0]]??0;
      if(q>o){G.n.up=(G.n.up||0)+1;if(q>=2&&q<4)first(a,'gear',N);if(q>=4&&o<4){G.n.car=(G.n.car||0)+1;first(a,'car',N)}for(const k of['reg','pro','cha','gp'])if(now[0]===k)first(a,k,N);if(now[0]==='gp')G.n.gp=(G.n.gp||0)+1}
      if(was[1]==='i'&&(now[1]==='t'||now[1]==='f')){G.n.team=(G.n.team||0)+1;first(a,'team',N)}if(was[2]==null&&now[2]!=null){G.n.prog=(G.n.prog||0)+1;first(a,'prog',N)}}G.w[u]=now}
  for(const u in G.w)if(!S.m[u]){delete G.w[u];delete G.rk[u]}
  const z=size(a);if(z)first(a,'home');if(z>3)first(a,'house');if(a.ids.length>=10)first(a,'big');if(rep(a)>=55)first(a,'name');if(rep(a)>=72)first(a,'call');
  if(G.s===c.S.season||end)for(const t of G.t)if(!t.ok&&(end||!KIND[t.k].end)&&KIND[t.k].now(a,G,t).ok){t.ok=1;t.r=c.S.round;const nm=KIND[t.k].name(t,a);fame(a,GIVE[t.lv],`Target reached: ${nm}`);if(!end)fresh(a,`Target reached: ${nm}`)}
  return G}
// after every round: L = [{u:driver,p:place,of}]
function afterRound(a,L){const c=a.c,G=goals(a);if(!G.t.length||G.s!==c.S.season)set(a);for(const x of L){const e=a.e(x.u);if(!e||!num(x.p))continue;const k=rungOf(a,x.u),N=`${e.driver.first} ${e.driver.last}`;tally(G,x.p);G.rk[x.u]=[a.rank(e),a.size(e)];if(x.p<=3)first(a,'pod',N);if(x.p===1)first(a,'win',N);if(k==='gp'){if(x.p<=3)first(a,'gppod',N);if(x.p===1)first(a,'gpwin',N)}if(c.over&&G.rk[x.u][0]===1){G.n.title=1;first(a,'title',N);if(k==='gp')first(a,'world',N)}}check(a)}
// the season has turned and the seats are given out: settle the old targets, set new ones
function newSeason(a){const G=goals(a);if(!a.S)return;const run=G.t.length>0;check(a,run);if(run){G.last=G.t.map(t=>({k:t.k,x:t.x,lv:t.lv,ok:t.ok?1:0,s:G.s}));fresh(a,`${G.last.filter(t=>t.ok).length} of ${G.last.length} targets reached last season`)}G.n={};set(a)}
// ---- the targets. lv: how hard, 1 to 3. may: does it make sense today. end: counts on the last day only. now: {ok,f: 0 to 1,say}
const best=(a,G)=>{let b=null;for(const u of a.ids){const q=G.rk[u];if(q&&(!b||q[0]/q[1]<b[0]/b[1]))b=q}return b},q0=(a,G)=>{const b=best(a,G);return b?b[0]/b[1]:.5},cnt=(k,w)=>(a,G,t)=>{const n=G.n[k]||0;return{ok:n>=t.x,f:n/t.x,say:`${Math.min(n,t.x)} of ${t.x}`}};
const at=u=>(a,G,t)=>{const b=best(a,G),lim=u(t,b);return b?{ok:b[0]<=lim,f:b[0]<=lim?1:lim/b[0],say:`Now ${ordn(b[0])} of ${b[1]}`}:{ok:false,f:0,say:'No race yet'}},once=(k,w)=>(a,G)=>({ok:!!G.n[k],f:G.n[k]?1:0,say:G.n[k]?'Done':w}),has=(a,f)=>a.ids.some(u=>f(a.e(u),rungOf(a,u))),neu=(a,k)=>!a.c.S.go.m.some(x=>x[0]===k);
const KIND={
  ten:{lv:[1],x:(a,G)=>q0(a,G)<.3?4:2,name:t=>`${many(t.x,'top ten finish').replace(/finishs$/,'finishes')}`,now:cnt('ten')},
  half:{lv:[1],end:1,may:(a,G)=>q0(a,G)>.3,name:()=>'a driver in the better half of a championship',now:at((t,b)=>b?Math.floor(b[1]/2):0)},
  kept:{lv:[1],x:()=>2,name:t=>`${many(t.x,'promise')} kept`,now:cnt('kept')},
  trust:{lv:[1],end:1,name:()=>'every driver trusts you: nobody below 45',now:a=>{const L=a.ids.map(u=>a.S.m[u].tr),m=Math.round(Math.min(...L));return{ok:L.length>0&&m>=45,f:L.length?Math.min(1,m/45):0,say:L.length?`Lowest trust now ${m}`:'No driver'}}},
  three:{lv:[1],may:a=>a.ids.length<3&&a.max>=3,name:()=>'three drivers under contract',now:a=>({ok:a.ids.length>=3,f:a.ids.length/3,say:`${a.ids.length} of 3`})},
  pod:{lv:[2],x:(a,G)=>q0(a,G)<.12?4:1,may:(a,G)=>q0(a,G)<.75,name:(t,a)=>t.x>1?many(t.x,'podium'):a&&neu(a,'pod')?'your first podium':'a podium',now:cnt('pod')},
  rk10:{lv:[2],end:1,may:(a,G)=>q0(a,G)<.5,name:()=>'a driver in the top ten of a championship',now:at(()=>10)},
  team:{lv:[2],may:a=>has(a,e=>!e.cars&&e.status==='i'),name:(t,a)=>a&&neu(a,'team')?'your first kart team seat':'a kart team seat for a driver who races alone',now:once('team','Nobody has signed yet')},
  up:{lv:[2],end:1,may:a=>has(a,(e,k)=>k!=='gp'),name:()=>'a driver moves up a class for next season',now:once('up','Decided in the winter')},
  place:{lv:[2],may:a=>size(a)<2,name:(t,a)=>a&&size(a)<SIZE.length-1?`move into ${SIZE[size(a)+(t.ok?0:1)].a}`:'move into a bigger place',x:a=>size(a)+1,now:(a,G,t)=>{const n=SIZE[t.x],ok=size(a)>=t.x;return{ok,f:ok?1:Math.max(0,Math.min(1,a.S.money/n.buy)),say:ok?'Done':`${eur(Math.max(0,a.S.money))} of ${eur(n.buy)}`}}},
  name:{lv:[2,3],may:a=>rep(a)<80,x:a=>Math.min(90,Math.ceil((rep(a)+6)/5)*5),name:t=>`reputation ${t.x}`,now:(a,G,t)=>({ok:rep(a)>=t.x,f:rep(a)/t.x,say:`Now ${Math.round(rep(a))}`})},
  win:{lv:[3],x:(a,G)=>q0(a,G)<.08?3:1,may:(a,G)=>q0(a,G)<.5,name:(t,a)=>t.x>1?many(t.x,'win'):a&&neu(a,'win')?'your first win':'a win',now:cnt('win')},
  rk3:{lv:[3],end:1,may:(a,G)=>q0(a,G)<.3,name:()=>'a driver in the top three of a championship',now:at(()=>3)},
  title:{lv:[3],end:1,may:(a,G)=>q0(a,G)<.1,name:(t,a)=>a&&neu(a,'title')?'your first champion':'a champion',now:(a,G)=>{const b=best(a,G),ok=!!G.n.title;return{ok,f:ok?1:b?1/b[0]:0,say:ok?'Done':b?`Now ${ordn(b[0])} of ${b[1]}`:'No race yet'}}},
  prog:{lv:[3],may:a=>has(a,e=>e.program==null&&e.driver.age>=12&&e.driver.age<=18&&!e.cars),name:(t,a)=>a&&neu(a,'prog')?'your first driver in a junior program':'a driver signs with a junior program',now:once('prog','Nobody has signed yet')},
  car:{lv:[3],end:1,may:a=>has(a,e=>!e.cars&&e.driver.age>=14),name:(t,a)=>a&&neu(a,'car')?'your first car contract':'a karter moves into cars for next season',now:once('car','Decided in the winter')},
  gp:{lv:[3],end:1,may:a=>has(a,(e,k)=>k==='cha'),name:(t,a)=>a&&neu(a,'gp')?'your first Grand Prix seat':'a Grand Prix seat for next season',now:once('gp','Decided in the winter')}};
const WANT={gp:3,car:2,prog:1.4,pod:1.6,win:1.4,team:1.5,title:1.3};
function pick(a,G,lv,n,not){const s=a.c.S.season,L=Object.keys(KIND).filter(k=>KIND[k].lv.includes(lv)&&!not.includes(k)&&(!KIND[k].may||KIND[k].may(a,G))&&!(KIND[k].end&&a.c.over)).map(k=>{const t={k,lv,x:KIND[k].x?.(a,G)};return[t,rnd(`${a.c.S.seed}/${s}/${k}/goal`)*(WANT[k]||1)*(G.last?.some(q=>q.k===k)?.35:1)]}).filter(([t])=>!KIND[t.k].now(a,G,t).ok||KIND[t.k].end).sort((x,y)=>y[1]-x[1]);if(L.length)return L[n%L.length][0];const k=['kept','pod','win'][lv-1];return not.includes(k)?null:{k,lv,x:KIND[k].x(a,G)}}
function set(a){const G=a.c.S.go,T=[];G.s=a.c.S.season;G.sw=SW;for(const lv of[1,2,3]){const t=pick(a,G,lv,0,T.map(t=>t.k));if(t)T.push(t)}G.t=T}
// another target in the place of number i, up to three times a season and until round 4
function swap(a,i){const G=goals(a),t=G.t[i];if(!canSwap(a,t))return false;const not=[...G.t.map(x=>x.k),...(G.no?.s===G.s?G.no.L:[])],n=pick(a,G,t.lv,0,not);if(!n)return false;G.no={s:G.s,L:[...(G.no?.s===G.s?G.no.L:[]),t.k]};G.t[i]=n;G.sw--;a.c.V++;a.c.save();return true}
const canSwap=(a,t)=>{const G=a.c.S.go;return!!t&&!t.ok&&G.sw>0&&a.c.S.round<4&&!a.c.over};
// everything the pages show
function goalView(a){const G=goals(a),c=a.c;if(a.S&&(G.s!==c.S.season||!G.t.length)&&!c.over)set(a);const V=a.S?G.t.map((t,i)=>{const K=KIND[t.k],q=K.now(a,G,t),n=K.name(t,a);return{i,name:n[0].toUpperCase()+n.slice(1),lv:t.lv,ok:!!t.ok,r:t.r,end:!!K.end,say:t.ok?'Reached':q.say,f:t.ok?1:Math.max(0,Math.min(.97,q.f)),swap:canSwap(a,t)}}):[];
  return{t:V,sw:G.sw||0,season:c.S.season,m:Object.keys(FIRSTS).map(k=>{const x=G.m.find(q=>q[0]===k);return{k,n:FIRSTS[k][0],s:FIRSTS[k][1],on:!!x,season:x?.[1],round:x?.[2],who:x?.[3]}}),nw:G.nw&&G.nw.s===c.S.season&&G.nw.r===c.S.round?G.nw.L:[],last:G.last||null}}
// ---- the first weekend, step by step: [key, title, text, button, page]
const STEPS=[['sign','Sign your first driver','Three young drivers want to talk. Look at what they are good at and what they cost, then answer their questions.','Meet them'],
  ['plan','Plan the days before the race','Coaching and tests make a driver quicker, rest brings energy back. One button fills the empty days for you.','Open the calendar'],
  ['meet','Live the days','Go through the days one by one. Your driver will want to talk, and your answers move trust and confidence.','Go through the days'],
  ['race','The race weekend','Qualifying, heats and the final. Watch as much as you like and let the computer run the rest.','Go to the track'],
  ['read','Read the round report','What the work brought, what it cost, and what only you can decide.','Read it'],
  ['aim','Look at your targets','Three targets for the season, from safe to bold. Reaching them makes your reputation grow.','See the targets']];
function guide(a){const G=goals(a),c=a.c;if(G.off||G.g.end)return null;const g=G.g;if(a.active){g.sign=1;if(g.r0==null)g.r0=c.S.season*100+c.S.round}const on=c.S.season*100+c.S.round;
  if(a.active){const e=a.ids.map(u=>a.S.m[u]),gone=a.locked||on>g.r0;if(gone||e.some(m=>Object.keys(m.plan).length))g.plan=1;if(gone||!a.left)g.meet=1;if(on>g.r0)g.race=1}else if(g.sign&&!g.race)g.sign=0;
  const i=STEPS.findIndex(s=>!g[s[0]]);if(i<0){g.end=1;return null}const s=STEPS[i];return{i,n:STEPS.length,k:s[0],h:s[1],t:s[2],b:s[3],all:STEPS.map((q,j)=>({h:q[1],on:!!g[q[0]],now:j===i}))}}
const guideDone=(a,k)=>{const G=goals(a);if(!G.off&&!G.g.end&&!G.g[k]&&(k==='read'?G.g.race:G.g.read)){G.g[k]=1;a.c.save()}};
function guideOff(a,on){const G=goals(a);G.off=on?0:1;if(on)G.g={};a.c.V++;a.c.save()}
return{FIRSTS,afterRound,canSwap,check,count,goalView,goals,guide,guideDone,guideOff,newSeason,swap}})();
// ---- end of goals.js
// The agency as a business: the place in the paddock (five sizes), the assistants, what both cost, and which drivers come to it. Pure logic like bond.js (a = the Agency).
// S.hs={z:size 0-4, st:[assistants, index in HIRE], by:{uid:manager}, low:rounds below zero in a row, h:[[season,round,text]]}. A save without it has the tent and nobody, which is what the game was before.
const cl=(x,a,b)=>x<a?a:x>b?b:x,eur=v=>(v<0?'-':'')+'€'+Math.abs(Math.round(v)).toLocaleString('en-US'),fin=Number.isFinite;
// buy: paid once, run: rent, power and food for a season, max: drivers, desks: assistants, up: points a first talk starts better with
export const SIZE=[
  {n:'Tent and a table',a:'a tent',buy:0,run:0,max:3,desks:0,up:0,see:'Parents see somebody who works hard and has no office.',who:'Kart drivers without a team'},
  {n:'Motorhome',a:'a motorhome',buy:4000,run:1200,max:7,desks:1,up:5,see:'There is a door to close and coffee on the table.',who:'Drivers of kart teams and factories'},
  {n:'Hospitality trailers',a:'hospitality trailers',buy:24000,run:12000,max:14,desks:4,up:10,see:'Two trucks and a glass front, next to the race teams.',who:'Juniors of a program, National and Regional drivers'},
  {n:'Two floors and a terrace',a:'two floors in the paddock',buy:95000,run:45000,max:24,desks:8,up:16,see:'Team principals come up for lunch, and your drivers meet them there.',who:'GP Prospect, GP Challenger, endurance, open-wheel and electric drivers'},
  {n:'Agency house',a:'an agency house',buy:360000,run:130000,max:40,desks:14,up:22,see:'As big as the house of a Grand Prix team.',who:'Grand Prix drivers'}];
export const JOB={m:['Driver managers','Each runs the whole plan of a few drivers: meetings, coaching, tests, team and sponsor days. You only set the direction. This is what lets you sign more than three.'],s:['Sponsors','Finds firms that pay the families, so the tyres are bought in time.'],t:['Talent scouts','Bring names to your desk before other agencies have seen them.'],c:['Contracts','Reads every contract twice: your share is a tenth higher.'],p:['Trainer','Sees every driver between two races, in the gym and in the simulator.'],h:['Performance coaches','Hold the coach sessions themselves. A session costs you nothing any more, and brings more.'],e:['Race engineers','Prepare simulator and test days. The simulator costs you nothing, and both days bring more: training, knowledge of the circuit and a better set-up.']};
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
  {k:'p',n:'Marek Novotny',pay:4000,up:'Neck, reflexes, sleep: he looks after all of it.',down:'Drivers who like it soft fear his Mondays.'},
  // fx: how much more a day with them brings (entry)
  {k:'h',n:'Solveig Brandt',pay:3600,up:'Builds a driver step by step. Sessions bring 40% more up to the age of 16.',down:'With older drivers it is 15%.',fx:e=>e.driver.age<=16?1.4:1.15},
  {k:'h',n:'Gaspard Lemoine',pay:6400,up:'Worked on a Grand Prix pit wall. Sessions bring 45% more for drivers in cars.',down:'In karts it is 15%, and the salary is high.',fx:e=>e.cars?1.45:1.15},
  {k:'e',n:'Jonas Ekdal',pay:2900,up:'Grew up between chassis and carburettors. Simulator and test days bring 40% more in karts.',down:'In cars it is 10%.',fx:e=>e.cars?1.1:1.4},
  {k:'e',n:'Priya Raman',pay:5200,up:'Reads the data of a car like a letter. Simulator and test days bring 45% more in cars.',down:'In karts it is 15%.',fx:e=>e.cars?1.45:1.15}];
// the direction of a driver: set once, followed by whoever plans the days (advice in days.js). good, bad: what the driver wants from an agent
export const DIR={bal:{n:'Balanced',t:'A bit of everything, with enough rest.'},push:{n:'Push',t:'Hard sessions that bring 25% more. Less rest, more coaching, and the driver arrives with less energy.',good:['track','program'],bad:['time','school']},protect:{n:'Protect',t:'Rest, school and more meetings. Arrives fresh, but easy sessions bring 15% less.',good:['time','school'],bad:['track','program']},seat:{n:'Get a seat',t:'Lunches with teams, team meetings and sponsors come first.',good:['seat','program','money'],bad:[]}};
export const dir=(a,uid)=>DIR[a.S?.m[uid]?.dir]?a.S.m[uid].dir:'bal';
export const fitsDir=(a,uid,k=dir(a,uid))=>{const D=DIR[k],W=a.wantsOf(uid),g=W.some(w=>D.good?.includes(w)),b=W.some(w=>D.bad?.includes(w));return g===b?0:g?1:-1};
export function setDir(a,uid,k){const m=a.S?.m[uid];if(!m||!DIR[k])return false;m.dir=k;if(!a.locked&&!a.c.over&&Object.keys(m.plan).some(i=>+i>=a.S.i)){a.clear(uid,true);a.fill(uid)}a.c.V++;a.c.save();return true}
// what a coach or engineer of your own makes of a day (1: nobody there)
export const boost=(a,e,k)=>{const j=k==='coach'?'h':k==='sim'||k==='test'?'e':null;return(j?Math.max(1,...staff(a).filter(i=>HIRE[i].k===j).map(i=>HIRE[i].fx(e))):1)*({push:1.25,protect:.85}[dir(a,e.uid)]||1)};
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
export function grow(a){const n=next(a),S=a.make();if(!n||S.money<n.buy)return false;const h=make(a);S.money-=n.buy;h.z++;fame(a,3,`You moved into ${n.a}`);for(const u of a.ids)a.move(u,'tr',2,`Your agency moved into ${n.a}`,'hs');note(a,`Moved into ${n.a} for ${eur(n.buy)}`,'good');a.touch();check(a);a.c.save();return true}
export function shrink(a,why){const h=H(a);if(!h?.z)return false;const o=SIZE[h.z],v=o.buy/2;h.z--;a.S.money+=v;fame(a,why?-6:-3,`You had to go back to ${SIZE[h.z].a}`);while(h.st.length>SIZE[h.z].desks)fire(a,h.st.at(-1),true);for(const u of a.ids)a.move(u,'tr',why?-5:-2,`Your agency had to go back to ${SIZE[h.z].a}`,'hs');note(a,`${why?'The money had run out: ':''}${o.n} sold for ${eur(v)}, back to ${SIZE[h.z].a}`,'bad');settle(a);a.touch();a.c.save();return true}
export const canHire=(a,i)=>{if(staff(a).includes(i))return'Works for you';const Z=SIZE[size(a)];return staff(a).length>=Z.desks?Z.desks?`All ${Z.desks} desks are taken`:'A tent has no desk for an assistant':(a.S?.money??0)<HIRE[i].pay/5?'Not enough money for two months of salary':null};
export function hire(a,i){if(!HIRE[i]||!a.S||canHire(a,i))return false;make(a).st.push(i);note(a,`${HIRE[i].n} works for you now, ${eur(HIRE[i].pay)} a season`,'good');settle(a);a.touch();a.c.save();return true}
export function fire(a,i,broke){const h=H(a),k=h?.st.indexOf(i)??-1;if(k<0)return false;const L=load(a,i);h.st.splice(k,1);for(const u of L){delete h.by[u];a.move(u,'tr',-2.5,`${HIRE[i].n} has left, and nobody asked first`,'hs')}note(a,broke?`${HIRE[i].n} leaves: there was no money for the salary`:`${HIRE[i].n} no longer works for you`,broke?'bad':'plain');settle(a);a.touch();a.c.save();return true}
// ---- which size a driver wants to see before talking to you
export const NEED={nat:2,reg:2,aur:2,pro:3,cha:3,end:3,oval:3,volt:3,gp:4};
export const need=(a,uid)=>{const e=a.e(uid);return!e?9:e.cars?NEED[a.c.wc.S.d[uid]?.k]??3:e.program!=null?2:e.status==='i'?0:1};
export const small=(a,uid)=>{const n=need(a,uid);return n>size(a)?`Talks to you once you have ${SIZE[n]?.a||'a bigger place'}`:null};
// ---- when a driver with a manager still wants you in person. Returns the reason or null. Bad weekends, letters and everyday talks are the manager's work
export function person(a,uid,back=0){const m=a.S.m[uid],r=a.c.S.round-back;if(!m.met&&m.since[0]===a.S.s&&r-m.since[1]<=1&&r>=m.since[1])return'has just signed';if(m.rv)return'has an offer from another agency';if(m.hurt)return'was let down by a broken promise';if(!back&&m.tr<28)return'hardly trusts you any more';return null}
// ---- what only you can decide, most urgent first: [{uid,k,h,s,go}]. go: 'meet' (a meeting with you), or the page of the driver
export const decisions=a=>a.quick(()=>decide(a));
function decide(a){const S=a.S,O=[];if(!S||!a.active)return O;const left=a.left,add=(p,uid,k,h,s,go)=>O.push({p,uid,k,h,s,go});
  for(const uid of a.ids){const m=S.m[uid],e=a.e(uid),L=e.driver.last,P=Object.entries(m.plan).filter(([i])=>+i>=S.i).map(x=>x[1]),met=P.includes('talk')||(m.seen||0)<S.i&&Object.entries(m.plan).some(([i,k])=>+i<S.i&&k==='talk'),mg=mgr(a,uid)!=null,x=a.letters(uid),V=x?x.V.filter(v=>!v.gone):[];
    if(left&&!met){if(m.rv)add(1,uid,'rival',`${L} has an offer from another agency`,'The answer comes after the next round. Meet before then',  'meet');else if(m.hurt)add(2,uid,'hurt',`${L} was let down by a broken promise`,'Only you can put that right','meet');else if(m.tr<28)add(4,uid,'trust',`${L} hardly trusts you any more`,`Trust is at ${Math.round(m.tr)}`,'meet');else if(mg&&person(a,uid))add(6,uid,'new',`${L} has just signed`,'Wants to see you once, not only the manager','meet')}
    {const due=a.roundDue(uid);if(due)add(2,uid,'money',`${L} stays at home for round ${due.r+1}`,`The family has no money for it. You can pay the round: ${eur(due.cost)}`,'trust')}
    if(V.length)add(3,uid,'letter',V.length>1?`${V.length} teams want ${L}`:`${V[0].name} wants ${L}`,V.length>1?V.map(v=>v.name).join(', '):x.win?'An invitation for next season':'An invitation, from the next race on','offers');
    if(left&&a.free.some(d=>d.evaluation&&d.i>=S.i)&&a.inviter(uid)&&!P.includes('evaluation'))add(5,uid,'eval',`${L} is invited to an evaluation day`,a.inviter(uid).name,'offers');
    if(m.ct&&m.ct.n<=1&&S.r>=7&&(m.pf??0)>=0&&m.tr<45)add(7,uid,'end',`The contract of ${L} with ${m.ct.who} ends this season`,'Trust is low. A meeting now helps next season',left&&!met?'meet':'trust')}
  return O.sort((x,y)=>x.p-y.p)}
// puts a meeting with you on the first day that is free for both. Returns the day or null
export function meet(a,uid){const m=a.S?.m[uid];if(!m||!a.left)return null;const D=a.free.filter(d=>d.i>=a.S.i&&d.i>=1&&a.may(uid,d.i,'talk').ok),q=d=>['evaluation','test'].includes(m.plan[d.i])?2:m.plan[d.i]&&m.ow?.[d.i]?1:0,d=D.sort((x,y)=>q(x)-q(y)||x.i-y.i)[0];return d&&a.plan(uid,d.i,'talk')?d:null}
// the last round in numbers, for the round report: S.rr={s,r,L:[{u,n,i:manager,p,of,g,t:[trust before,after],e:energy after,d:{day:count},a:[[ability,points]],sp}]}
export const report=a=>a.S?.rr?.s===a.S?.s?a.S.rr:null;
// a round is over: what the assistants did, what everything costs. rows: [{uid,g,talk}]
export function round(a,rows,u01){const S=a.S,h=H(a);if(!h)return;const W0=`${a.c.S.seed}/${S.s}/${S.r}/`;
  for(const x of rows){if(!a.has(x.uid))continue;const i=mgr(a,x.uid),p=i==null?null:HIRE[i];if(!p)continue;const q=likes(a,x.uid,p),f=p.n.split(' ')[0];if(q>0)a.move(x.uid,'tr',1.1,`Gets on well with ${p.n}`,'mg');else if(q<0)a.move(x.uid,'tr',-1.6,`Does not get on with ${p.n}`,'mb');if(x.person&&!x.talk)a.move(x.uid,'tr',-2.4,`Wanted to see you, not only ${f}`,'mp')}
  for(const u of a.ids){const k=dir(a,u),q=k==='bal'?0:fitsDir(a,u,k);if(q)a.move(u,'tr',q*.8,q>0?`The direction "${DIR[k].n.toLowerCase()}" is what the driver wants`:`The direction "${DIR[k].n.toLowerCase()}" is not what the driver wants`,'dir')}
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
