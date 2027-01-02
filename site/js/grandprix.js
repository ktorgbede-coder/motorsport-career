import {CREWS} from './carcrews.js';
// The Grand Prix teams and what they do with their junior programs: who has which seat until when, who waits in line, and the way a junior is meant to take.
// Pure logic on the data of authority.js. w: the Authority of a career.
// way: how a team fills a seat. young: puts juniors in early, steady: keeps drivers for long, proven: wants results first
export const GP=[
 {name:'Aurelio Corse',way:'proven',text:'Wants proven drivers. Juniors usually spend two seasons at Varnholt before they get the red car.'},
 {name:'Norvane',way:'young',text:'Puts juniors in early and replaces them early. Its second home is Solenti.'},
 {name:'Kronberg',way:'young',text:'Patient in the lower classes, then straight into the works seat for the best of the line.'},
 {name:'Meridian',way:'young',text:'Builds the team around its own juniors and gives them long contracts.'},
 {name:'Castellane',way:'proven',text:'Trains many, promotes few. Juniors who are not needed go on loan to Varnholt.'},
 {name:'Highmoor',way:'young',text:'A small budget, so its own juniors are the cheapest way to a fast driver.'},
 {name:'Tessara',way:'steady',text:'Holds on to its drivers. A junior needs patience and a free seat.'},
 {name:'Akagane',way:'steady',text:'Loyal to drivers it has trained, slow to change a pair that works.'},
 {name:'Varnholt',way:'customer',text:'No junior program. Takes juniors on loan from Aurelio, Kronberg, Castellane and Tessara.',takes:[0,2,4,6]},
 {name:'Solenti',way:'customer',text:'No junior program. Takes juniors on loan from Norvane, Meridian, Highmoor and Akagane, and signs the best of Ostara.',takes:[1,3,5,7,8]}];
export const homeTeam=p=>p==null?null:p<8?p:9,loanTeam=p=>GP[8].takes.includes(p)?8:9;
const LAST=38,sum=a=>a.reduce((x,y)=>x+y,0),STEPS=['nat','reg','pro','cha','gp'],NAME={nat:'National cars',reg:'Regional cars',pro:'GP Prospect',cha:'GP Challenger',gp:'Grand Prix'};
export const onLoan=d=>d.k==='gp'&&d.pr!=null&&d.t!==homeTeam(d.pr);
// good enough for a seat now: licence and place in GP Challenger
export const ready=(d,q=11)=>d.k==='cha'&&d.a>=18&&sum(d.lp)>=40&&d.cs>=2&&d.q<=q;
// old saves have no contracts yet
export function contracts(w,hash){const W=w.S;for(const id in W.d){const d=W.d[id];if(d.k==='gp'&&d.c==null)d.c=W.s+hash(id+'/contract')%3}}
// the championship of the teams, best first
export function constructors(w){const F=w.table('gp'),o=GP.map((g,t)=>({t,name:g.name,pts:0,best:99,drivers:[]}));F.forEach((x,i)=>{const T=o[x.d.t];T.pts+=x.pts;T.best=Math.min(T.best,i+1);T.drivers.push({id:x.id,d:x.d,place:i+1,pts:x.pts})});return o.sort((a,b)=>b.pts-a.pts||a.best-b.best)}
// everybody a program has, the one closest to Grand Prix first: loans, cars from the top class down, then karts from the oldest down
export function line(w,p){const c=w.c,D=Object.entries(w.S.d).filter(([,d])=>d.pr===p&&(d.k!=='gp'||onLoan(d))).map(([id,d])=>({id,first:d.f,last:d.l,age:d.a,step:d.k==='aur'?0:STEPS.indexOf(d.k),where:d.k==='gp'?`${GP[d.t].name}, on loan`:d.k==='aur'?'Aurora Series':NAME[d.k],place:d.p.length?w.rank(id):null,sk:d.sk,mine:!!c.ag?.has(id)}));
  const K=Object.values(c.E).filter(e=>e.program===p).map(e=>({id:e.uid,first:e.driver.first,last:e.driver.last,age:e.driver.age,step:-1,where:c.L[e.league].name,place:null,sk:0,kart:true,mine:!!c.ag?.has(e.uid)}));
  return[...D.sort((a,b)=>b.step-a.step||b.sk-a.sk||(a.id<b.id?-1:1)),...K.sort((a,b)=>b.age-a.age||(a.id<b.id?-1:1))]}
// seasons that are still needed, going up one class a year, and the season in which it can happen at the earliest
const soonest=(w,x)=>{const s=w.S.s;if(x.step===4)return s+1;if(x.step>=0)return Math.max(s+4-x.step,s+18-x.age);const cars=Math.max(1,16-x.age);return s+cars+4};
// when the seats of a team come free: the end of each contract, or the age limit
const frees=(w,t)=>w.field('gp').filter(([,d])=>d.t===t).map(([id,d])=>({s:Math.max(w.S.s+1,Math.min(d.c+1,w.S.s+LAST-d.a)),id,name:d.f+' '+d.l,c:d.c})).sort((a,b)=>a.s-b.s);
// which seat everybody in the line of a program is meant for. Read by the screens and by the program when it decides whom to sign
export function plan(w,p){const t=homeTeam(p),l=loanTeam(p),open=[...frees(w,t).map(x=>({...x,t})),...(p<8?frees(w,l).slice(0,1).map(x=>({...x,t:l})):[])],way=GP[t].way,L=line(w,p);
  return L.map((x,i)=>{const at=soonest(w,x),C=open.filter(o=>o.t===t||x.step<4&&way!=='young'||x.step<4&&o.s+1<Math.min(...open.filter(q=>q.t===t).map(q=>Math.max(q.s,at)))).map(o=>({o,s:Math.max(o.s,at)})).sort((a,b)=>a.s-b.s||(b.o.t===t)-(a.o.t===t)),k=C[0],s=k.s,free=k.o.s===s&&k.o.id?k.o.name:null;k.o.s=s+(k.o.t===t?4:2);k.o.id=null;
    return{...x,team:k.o.t,teamName:GP[k.o.t].name,home:t,loan:k.o.t!==t,season:s,ageThen:x.age+s-w.S.s,ahead:i,after:free}})}
export const planOf=(w,p,uid)=>plan(w,p).find(x=>x.id===uid)||null;
// 0 to 1: how much a program needs new young drivers. A long line without free seats is no place for a child
export function hunger(w,p){if(!w.S)return .5;const L=line(w,p),y=L.filter(x=>x.step<3).length;return Math.max(0,1-y/5)}
// the road of one junior as steps: [{name,season,age,now}]
export function road(w,p,uid){const x=planOf(w,p,uid);if(!x)return null;const s=w.S.s,o=[],put=(name,season)=>o.push({name,season,age:x.age+season-s,now:season===s});if(x.step<0){put(x.where,s);let y=s+Math.max(1,16-x.age);for(const k of STEPS.slice(0,4))put(NAME[k],y++)}else if(x.step<4){for(let k=x.step,y=s;k<4;k++)put(k===x.step?x.where:NAME[STEPS[k]],y++)}else put(x.where,s);put(`${x.teamName}, Grand Prix${x.loan?' on loan':''}`,x.season);if(x.loan)put(`${GP[x.home].name}, Grand Prix`,x.season+2);return{...x,steps:o}}
// one sentence about the target
export function target(w,p,uid){const x=planOf(w,p,uid);if(!x)return null;const who=x.ahead?`${x.ahead} ${x.ahead>1?'drivers are':'driver is'} ahead in the line`:'First in the line',seat=x.after?`when the contract of ${x.after} ends`:'';return{...x,text:`${x.teamName} in the Grand Prix World Championship, about season ${x.season} at the age of ${x.ageThen}${seat?', '+seat:''}. ${who}.`,late:x.ageThen>25}}

// ---------------------------------------------------------------- team politics (2 January 2027): who is number one, who has the trust of the boss, team orders, seats at risk.
// W.pol = {s season, t:{'gp0/3':[uid of number one or null, since round, orders this season, 1 when equal treatment was promised, last round with an order]}, b:{uid:[trust 0-100, warnings 0-2, round of the last one, team key]},
// n:[[season, round, team key, code, uid, surname, other uid, other surname, number]]}. Everything follows from the seed; a watched race writes down what really happened (W.ev[...].od).
const H32=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},U=s=>H32(s)/4294967296,lim=(x,a,b)=>x<a?a:x>b?b:x;
const BOSSES=['Matteo Corvani','Ulrika Sandholm','Jost Ahlers','Rupert Ellingham','Soline Garnier','Fiona Macready','Davide Tessari','Kenji Morioka','Lothar Brandt','Ines Caldera'],GPM='shfshffffs'.split('').map((x,i)=>i===1||i===4||i===8?'h':x);
// how much a team gives orders in each class
export const ORDERS={gp:1,cha:.7,pro:.3,reg:0,nat:0};
const MAN={s:{k:'star',n:'Builds the team round its faster driver',at:.3,o:1.2},h:{k:'hard',n:'Counts points and says so',at:.46,o:1.1},f:{k:'fair',n:'Lets both drivers race as long as they can',at:.7,o:.55}},P5=/^(nat|reg|pro|cha|gp)$/;
export const bossOf=(w,key)=>{const[k,t]=key.split('/');if(k==='gp0')return{name:BOSSES[t],team:GP[t].name,...MAN[GPM[t]]};const c=CREWS[t];return{name:c.boss,team:c.name,...MAN['shf'[H32(c.name+'/way')%3]]}};
const book=w=>{const W=w.S;const B=W.pol||(W.pol={s:W.s,t:{},b:{},n:[]});if(B.s!==W.s){B.s=W.s;B.t={};for(const id in B.b)if(!W.d[id]||!P5.test(W.d[id].k))delete B.b[id];else{const b=B.b[id];b[0]=Math.round(b[0]*.6+55*.4);b[1]=0;b[2]=0}}return B};
export const garageOf=(w,id)=>{const d=w.S.d[id];if(!d||!P5.test(d.k))return null;if(d.k==='gp')return d.t==null?null:'gp0/'+d.t;w.crewOf(d);return d.tm?d.k+d.g+'/'+d.tm[2]:null};
const told=(w,r,key,code,a,b,x)=>{const D=w.S.d,n=book(w).n;n.push([w.S.s,r+1,key,code,a,D[a]?.l||'',b??null,b!=null?D[b]?.l||'':'',x??null]);if(n.length>180)n.shift()};
const trust=(w,id,key)=>{const b=book(w).b;let t=b[id];if(!t||t[3]!==key)t=b[id]=[55+Math.round(U(id+'/'+key)*12-6),0,0,key];return t};
const mine=(w,id)=>{const a=w.c.ag;return a?.has(id)?a.S.m[id]:null},letter=(w,id,text,tone)=>w.c.ag.write(id,text,tone,null);
const pair=(w,key)=>{const[k,t]=key.split('/');return w.field(k.slice(0,-1),+k.slice(-1)).filter(([id])=>garageOf(w,id)===key)};
// does this driver do what the pit wall says? 0 to 1
export const obeys=(w,id,to,key)=>{const d=w.S.d[id],o=w.S.d[to],m=mine(w,id);if(m?.oo==='y')return .96;if(m?.oo==='n')return .07;const p=w.points(d),q=Math.max(1,w.points(o));return lim(.78+(d.mt-.6)*.3+(trust(w,id,key)[0]-55)/220-(p/q>.85?.25:0)-(w.c.ag?0:0),.12,.96)};
// what an order does to the people: heat between the two, trust of the boss, mood of a driver of the agency. code: gave, kept, held, broke
function after(w,r,key,code,b,a){const T=trust(w,b,key),B=bossOf(w,key),no=code==='kept'||code==='broke',F=w.c.feudBook?.(),k=a<b?a+'|'+b:b+'|'+a,f=F&&(F[k]||(F[k]=[0,0,0,0,[w.S.s,key.split('/')[0]],[]]));T[0]=lim(T[0]+(no?B.k==='fair'?-6:-11:3),0,100);if(f){f[0]=lim(f[0]+(no?9:code==='gave'?4:2),0,100);f[2]=Math.max(f[2],f[0]);f[4]=[w.S.s,key.split('/')[0]]}
  const t=book(w).t[key];if(t){t[2]++;t[4]=r+1}told(w,r,key,code,b,a);const m=mine(w,b),n=mine(w,a),D=w.S.d;if(m){m.mo=lim(m.mo+(no?2:-5),0,100);letter(w,b,{gave:`Was told to let ${D[a].l} past, and did it`,kept:`Was told to let ${D[a].l} past, and refused. ${B.name} is not pleased`,held:`Was told to stay behind ${D[a].l}, and did`,broke:`Was told to stay behind ${D[a].l}, and attacked anyway. ${B.name} is not pleased`}[code],no?'bad':'plain')}
  if(n){n.mo=lim(n.mo+(no?-3:2),0,100);letter(w,a,no?`${D[b].l} did not follow the order of the team`:`${D[b].l} followed the order of the team`,no?'bad':'good')}}
// a race nobody watched: o is the finishing order [[id, d, ...]], changed in place
export function simOrders(w,key,g,r,o){if(!ORDERS[key])return;const B=book(w),at=new Map(o.map((x,i)=>[x[0],i]));for(const q in B.t){if(!q.startsWith(key+g+'/'))continue;const t=B.t[q];if(!t[0]||!at.has(t[0]))continue;const two=pair(w,q).map(x=>x[0]).find(x=>x!==t[0]);if(!two||!at.has(two))continue;const i=at.get(two),j=at.get(t[0]),S=`${w.c.S.seed}/${w.S.s}/${r}/${q}/order`,boss=bossOf(w,q),p=chance(w,q,r),u=U(S),v=U(S+'2');
    if(i<j&&j-i<=2&&j<13&&u<p){if(v<obeys(w,two,t[0],q)){const x=o[i];o[i]=o[j];o[j]=x;after(w,r,q,'gave',two,t[0])}else after(w,r,q,'kept',two,t[0])}
    else if(j===i-1&&i<12&&u<p*.3){if(v<obeys(w,two,t[0],q)+.1)after(w,r,q,'held',two,t[0]);else{if(U(S+'3')<.45){const x=o[i];o[i]=o[j];o[j]=x}after(w,r,q,'broke',two,t[0])}}}}
const chance=(w,q,r)=>{const t=book(w).t[q];return lim(.5*ORDERS[q.split('/')[0].slice(0,-1)]*bossOf(w,q).o*(t[3]?.3:1)+(r>=7?.15:0)-.12*t[2],0,.9)};
// what the pit walls of a watched race know before the start: [{one, two, p, ob, hold}]
export function wallPlan(w,key,g){if(!ORDERS[key])return null;const B=book(w),o=[];for(const q in B.t){if(!q.startsWith(key+g+'/')||!B.t[q][0])continue;const one=B.t[q][0],two=pair(w,q).map(x=>x[0]).find(x=>x!==one);if(two)o.push({one,two,p:chance(w,q,w.S.r),ob:obeys(w,two,one,q)})}return o}
export function seenOrders(w,r,list){for(const[code,b,a]of list||[]){const q=garageOf(w,b);if(q&&w.S.d[a])after(w,r,q,code,b,a)}}
// after every round: trust, warnings, number one
export function politics(w,r){const B=book(w),D=w.S.d;for(const k of['nat','reg','pro','cha','gp']){const gs=new Set(Object.values(D).filter(d=>d.k===k).map(d=>d.g));for(const g of gs){const F=w.field(k,g),val=d=>d.sk+(w.car(d)-.5)*(k==='gp'?9:4),S=F.map(x=>x[0]).sort((a,b)=>val(D[b])-val(D[a])),G={};S.forEach((id,i)=>{const q=garageOf(w,id);if(q)(G[q]||(G[q]=[])).push([id,i+1])});
      for(const q in G){const P=G[q],boss=bossOf(w,q);for(const[id,want]of P){const d=D[id],got=d.p.at(-1);if(!got)continue;const T=trust(w,id,q),o=P.find(x=>x[0]!==id),win=o?got<D[o[0]].p.at(-1)?1.3:-1.3:0;T[0]=Math.round(lim(T[0]+lim((want-got)*.55,-5.5,4.5)+(got===1?4:got<4?2:0)+win-(T[0]-55)*.06,0,100)*10)/10;
          const m=mine(w,id);if(T[1]&&T[0]>46){T[1]=0;told(w,r,q,'safe',id);if(m)letter(w,id,`${boss.name} is satisfied again. The seat is not in question any more`,'good')}
          else if(r>=2&&r<9&&T[0]<(T[1]?27:33)&&T[1]<2&&r+1-T[2]>1){T[1]++;T[2]=r+1;told(w,r,q,T[1]>1?'last':'warn',id,null,got);if(m){m.mo=lim(m.mo-4,0,100);letter(w,id,T[1]>1?`Last warning from ${boss.name}: the results have to come now, or ${boss.team} looks for somebody else`:`${boss.name} is not happy with the results and said so`,'bad')}}}
        if(P.length<2||!ORDERS[k]||r<2||r>8)continue;const t=B.t[q]||(B.t[q]=[null,0,0,0,0]),[a,b]=P.map(x=>x[0]).sort((x,y)=>w.points(D[y])-w.points(D[x])),pa=w.points(D[a]),pb=w.points(D[b]),lead=(pa-pb)/Math.max(24,pa);
        if(t[0]&&!D[t[0]]||t[0]&&!P.some(x=>x[0]===t[0]))t[0]=null;if(t[0]===b&&lead>.06){t[0]=null;t[1]=r+1;told(w,r,q,'equal',b,a)}else if(!t[0]&&lead>boss.at+(t[3]?.3:0)+(r<4?.12:0)&&pa>11){t[0]=a;t[1]=r+1;told(w,r,q,'one',a,b);if(mine(w,a))letter(w,a,`${boss.name} builds the plan for the next races round ${D[a].l}`,'good');if(mine(w,b)){const m=mine(w,b);m.mo=lim(m.mo-4,0,100);letter(w,b,`${boss.team} puts ${D[a].l} first from now on`,'bad')}}}}}}
// the end of a season: has the boss had enough?
export const sacked=(w,id)=>{const b=w.S.pol?.b?.[id];return!!b&&b[1]>1&&b[0]<38};
export const sackedOut=(w,id,key)=>{told(w,w.S.r-1,key,'out',id);if(mine(w,id))letter(w,id,`${bossOf(w,key).team} ended the contract after two warnings`,'bad');const o=pair(w,key).find(x=>x[0]!==id);return o?.[0]};
// ---- texts
const SAY={one:['{B} builds the races round {a}. {b} is asked to help.','{T} has a number one now: {a}. {b} found out on Monday morning.','New parts at {T} go to the car of {a} first.','{B}: "{a} is fighting for more points. That is all there is to say."','{a} gets the first call on strategy at {T}, {b} the second.'],
 equal:['{b} has overtaken {a} on points, and {T} goes back to equal treatment.','No more number one at {T}: {b} and {a} are treated alike again.','{B} tears up the plan. {a} no longer comes first, {b} is ahead on points.'],
 gave:['{a} was told to let {b} past, and did.','"Let {b} through, please." {a} lifted on the next straight.','{T} swapped its cars. {a} gave the place to {b} without a word.','{a} moved over for {b} and was very quiet afterwards.'],
 kept:['{a} was told to let {b} past. The answer was no.','{T} gave the order twice. {a} stayed ahead of {b}.','{a} ignored the pit wall, and {b} finished behind, furious.','"Tell {b} to overtake me, then." {a} did not move over.'],
 held:['{T} told {a} to stay behind {b}. Both cars came home.','{a} could have attacked {b}, and was told not to.','Places were frozen at {T}. {a} followed {b} to the flag.'],
 broke:['{a} was told to hold position, and attacked {b} anyway.','{T} wanted calm. {a} wanted the place of {b}.','{a} raced {b} against the order, and {B} walked off the pit wall.'],
 warn:['{B} wants to see more from {a}.','P{n} was not what {T} pays for. {a} was asked to come to the office.','{B} on {a}: "We know what the car can do."','The seat of {a} at {T} is being talked about.'],
 last:['Last warning for {a} at {T}.','{T} has phoned other drivers. {a} has a few races left to answer.','{B} no longer defends {a} in public.'],
 safe:['{a} has answered on the track. {B} is satisfied again.','Nobody at {T} talks about the seat of {a} any more.','{B} and {a} were seen laughing together. The worst is over.'],
 out:['{T} and {a} go separate ways.','{B} has ended the contract with {a}.']};
const fill=(w,n)=>{const[s,r,q,c,a,A,b,Bn,x]=n,L=SAY[c],B=bossOf(w,q),t=L[H32(`${s}/${r}/${q}/${a}/${c}`)%L.length];return t.replace(/\{(\w)\}/g,(_,k)=>({a:A,b:Bn,T:B.team,B:B.name,n:x})[k]??'')};
export const polNews=(w,most=12,key=null)=>(w.S?.pol?.n||[]).filter(n=>!key||n[2]===key).slice(-most).reverse().map(n=>({season:n[0],round:n[1],key:n[2],code:n[3],uid:w.S.d[n[4]]?n[4]:null,name:n[5],text:fill(w,n),bad:/kept|broke|warn|last|out/.test(n[3])}));
// what a page shows about one driver, null where there is no such thing
export function inside(w,id){if(!w?.S?.d[id])return null;const q=garageOf(w,id);if(!q)return null;const B=book(w),D=w.S.d,d=D[id],T=trust(w,id,q),boss=bossOf(w,q),o=pair(w,q).find(x=>x[0]!==id),t=B.t[q],k=d.k,m=mine(w,id),v=Math.round(T[0]),one=t?.[0]===id?'me':t?.[0]&&o?'mate':null;
  return{key:q,boss,mate:o?{id:o[0],name:o[1].f+' '+o[1].l,last:o[1].l,pts:w.points(o[1])}:null,pts:w.points(d),trust:v,warn:T[1],one,sour:(B.n||[]).some(n=>n[2]===q&&n[0]===w.S.s&&w.S.r-n[1]<4&&/kept|broke/.test(n[3])),orders:!!ORDERS[k],word:T[1]>1?'One more bad race can cost the seat':T[1]?'Has been told to do better':v>74?'The boss would not swap this driver for anybody':v>60?'Has the trust of the boss':v>45?'The boss is content':v>30?'The boss expects more':'The boss is losing patience',
    log:(B.n||[]).filter(n=>n[2]===q&&n[0]===w.S.s&&(n[4]===id||n[6]===id)).slice(-5).reverse().map(n=>({season:n[0],round:n[1],text:fill(w,n)})),mine:!!m,oo:m?.oo||null}}
// ---- what the agent can do, once per round and driver
const now=w=>w.S.s+'/'+w.c.S.round;
export function polActs(w,id){const m=mine(w,id),I=inside(w,id);if(!m||!I||w.c.over)return[];const B=book(w),t=B.t[I.key],d=w.S.d[id],L=[],share=I.mate?I.pts/Math.max(1,I.pts+I.mate.pts):.5,tr=(I.trust-50)/170,lastO=(B.n||[]).findLast(n=>n[0]===w.S.s&&n[2]===I.key&&n[4]===id&&/gave|held/.test(n[3])),rn=w.S.r;
  const put=(k,t,p,why)=>L.push({k,t,p:p==null?null:lim(p,.05,.95),why});
  if(I.one==='mate')put('equal','Ask for equal treatment',.36+(share-.36)*1.5+tr+(I.boss.k==='fair'?.18:I.boss.k==='star'?-.1:0),'Both cars get the same parts and the same calls');
  if(I.orders&&!I.one&&I.mate&&rn>=2)put('one','Ask the team to put your driver first',.1+(share-.5)*1.9+tr+(I.boss.k==='star'?.12:I.boss.k==='fair'?-.14:0),'New parts and the better call on strategy');
  if(lastO&&rn-lastO[1]<2)put('moan','Complain about the order',.36+tr+(share-.45)*.8+(I.boss.k==='fair'?.12:0),'Fewer orders for the rest of the season');
  if(I.warn||I.trust<42)put('ask','Ask what has to get better',null,'The boss sees that you take it seriously');put('back','Praise the team in public',null,'Small, and safe');return L.map(x=>({...x,done:m.pa===now(w)||x.k==='back'&&m.pb&&m.pb[0]===w.S.s&&rn-m.pb[1]<3}))}
export function polAct(w,id,k){const A=polActs(w,id).find(x=>x.k===k);if(!A||A.done)return null;const m=mine(w,id),I=inside(w,id),T=trust(w,id,I.key),B=book(w),t=B.t[I.key]||(B.t[I.key]=[null,0,0,0,0]),d=w.S.d[id],N=I.boss.name,ok=A.p==null||U(`${w.c.S.seed}/${now(w)}/${id}/${k}`)<A.p;m.pa=now(w);const ch=(tr,mo,tt)=>{T[0]=lim(T[0]+tr,0,100);m.mo=lim(m.mo+mo,0,100);m.tr=lim(m.tr+tt,0,100)};let say;
  if(k==='back'){m.pb=[w.S.s,w.S.r];ch(3.5,I.one==='mate'?-1:0,0);say=`${N} reads it and sends a short thank you.`}
  else if(k==='ask'){ch(5,-1,1);say=I.mate&&I.mate.pts>I.pts?`"${I.mate.last} has the same car and ${I.mate.pts-I.pts} points more," says ${N}. "I want to see that gap get smaller."`:`"Fewer lost places, more quiet races," says ${N}. Now everybody knows what it is about.`}
  else if(k==='equal'){if(ok){t[0]=null;t[3]=1;t[1]=w.S.r;ch(0,7,4);say=`${N} thinks about it for a night, and agrees. Same parts, same calls, until the end of the season.`}else{ch(-4,-3,1);say=`"When ${d.l} has the points, we talk again," says ${N}.`}}
  else if(k==='one'){if(ok){t[0]=id;t[3]=0;t[1]=w.S.r;ch(0,7,4);say=`${N} agrees. The next new part goes on the car of ${d.l}.`;if(I.mate){told(w,w.S.r-1,I.key,'one',id,I.mate.id)}}else{ch(-5,-2,1);say=`"I have two drivers, and I need both," says ${N}. It was not a long talk.`}}
  else{if(ok){t[3]=1;ch(1,6,4);say=`${N} admits that it was not necessary. It will happen less often.`}else{ch(-5,-2,2);say=`"The team comes first. That is in the contract," says ${N}.`}}
  w.c.ag.write(id,`${{back:'You praised the team in public',ask:`You asked ${N} what has to get better`,equal:'You asked for equal treatment',one:'You asked the team to put your driver first',moan:'You complained about the team order'}[k]}${A.p==null?'':ok?'. The boss agreed':'. The boss said no'}`,ok?'good':'bad');return{ok,say}}
export function stance(w,id,v){const m=mine(w,id);if(!m)return;if(v)m.oo=v;else delete m.oo}
// ---- on the pages. Looks: menu.css and hud.css, class gpl
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export function insideBox(c,id,go,act){const w=c.wc,I=inside(w,id);if(!I)return null;const B=el('div','gpl'),d=w.S.d[id],link=(n,u)=>{const b=el('button','rvn',n);b.type='button';b.addEventListener('click',e=>{e.stopPropagation();go(u)});return b};
  const p=el('p');p.append(el('b','',I.boss.name),` runs ${I.boss.team}. ${I.boss.n}.`);B.append(p);
  const t=el('div','gplt'),bar=el('i');t.setAttribute('role','img');t.setAttribute('aria-label',`Trust of the boss ${I.trust} of 100`);bar.style.setProperty('--v',I.trust+'%');t.append(el('span','','Trust of the boss'),bar,el('b','',I.trust));if(I.trust<35)t.classList.add('lo');B.append(t,el('p',I.warn?'gplw':'',I.word+'.'));
  if(I.mate){const q=el('p');q.append('In the other car: ',link(I.mate.name,I.mate.id),`, ${I.mate.pts} points to ${I.pts}. ${I.one==='me'?`${d.l} is number one.`:I.one==='mate'?`${I.mate.last} is number one.`:'Nobody is number one.'}`);B.append(q)}
  if(act){const L=polActs(w,id);if(I.orders){const f=el('label','gplo'),s=el('select');for(const[v,n]of[['',`${d.f} decides`],['y','Follow them'],['n','Refuse them']])s.append(new Option(n,v));s.value=I.oo||'';s.addEventListener('change',()=>{stance(w,id,s.value);c.save()});f.append(el('span','','If the team gives an order'),s);B.append(f)}
    const g=el('div','gpla');for(const a of L){const b=el('button','btn'),n=a.p==null?'':a.p>.62?'Good chance':a.p>.38?'Even chance':'Small chance';b.type='button';b.disabled=!!a.done;b.append(el('b','',a.t),el('span','',`${a.why}.${n?' '+n+'.':''}`));b.addEventListener('click',()=>{const r=polAct(w,id,a.k);if(r){c.V++;c.save();act(r)}});g.append(b)}B.append(g);if(L.length&&L.every(a=>a.done||a.k==='back')&&L.some(a=>a.done))B.append(el('p','gpls','One talk with the boss per race weekend.'))}
  if(I.log.length){const u=el('ul');for(const x of I.log)u.append(el('li','',`Round ${x.round}: ${x.text}`));B.append(u)}return B}
// what came of the orders of a watched race: [code, uid of the driver behind the order, uid of the other]
export function seenRace(race){const u=id=>race.karts.find(k=>k.id===id)?.drv.uid,o=[];for(const e of race.events){if(e.type==='gaveway')o.push(['gave',u(e.id),u(e.other)]);else if(e.type==='orderback'){const a=race.karts.find(k=>k.id===e.id),b=race.karts.find(k=>k.id===e.other);if(!e.yes)o.push([e.kind==='swap'?'kept':a.pos<b.pos?'broke':'held',u(e.id),u(e.other)]);else if(e.kind==='hold')o.push(['held',u(e.id),u(e.other)])}}return o.filter(x=>x[1]&&x[2])}
export function teamTalk(w,key,I,h){if(!w?.S?.d)return;const B=bossOf(w,key),t=w.S.pol?.t?.[key],L=polNews(w,5,key),k=key.split('/')[0].slice(0,-1);I.append(h('Inside the team'),el('p','',`${B.name}: ${B.n[0].toLowerCase()+B.n.slice(1)}. ${ORDERS[k]?t?.[0]&&w.S.d[t[0]]?`${w.S.d[t[0]].f} ${w.S.d[t[0]].l} is number one.`:'Nobody is number one at the moment.':'There are no team orders in this class.'}`));if(L.length){const u=el('ul','who2');for(const x of L)u.append(el('li','',`${x.season===w.S.s?'':`Season ${x.season}, `}round ${x.round}: ${x.text}`.replace(/^r/,'R')));I.append(u)}}
// ---- a watched race: the pit walls give their orders (called by race.js twice a second). Nothing here runs without `pol` in the session
export class Wall2{constructor(race,P,seed){this.r=race;let s=seed*7129+11|0;this.R=()=>(s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0,((s^s>>>13)>>>0)/4294967296);const K=new Map(race.karts.map(k=>[k.drv.uid,k]));this.L=P.map(p=>({A:K.get(p.one),B:K.get(p.two),p:p.p,ob:p.ob,n:0,st:0,u:this.R(),v:this.R(),w:this.R()})).filter(x=>x.A&&x.B)}
  tick(dt){const r=this.r;if(r.state!=='race'||r.sc||r.live)return;const end=r.end,lead=r.order[0],far=lead.lap/end;for(const x of this.L){const{A,B}=x,bad=k=>k.out||k.fin||k.rail||k.stop||k.spin>.2||k.dmg.limp>.3;
      if(x.st===2){if(bad(A)||bad(B)||r.t-x.t>75||end-B.lap<0){B.give=null;x.st=9;continue}if(A.b.dist>B.b.dist+6){B.give=null;x.st=9;B.stay=A.id;x.un=r.t+100;r.ev('gaveway',B.id,A.id)}continue}
      if(x.st===9&&x.un&&(r.t>x.un||A.dmg.limp>.3)){x.un=0;B.stay=null}
      if(x.st===1){if(r.t<x.at)continue;if(bad(A)||bad(B)||A.b.dist>B.b.dist&&x.k==='swap'){x.st=9;continue}const yes=x.v<x.ob;r.ev('orderback',B.id,A.id,{kind:x.k,yes});if(!yes){x.st=9;continue}x.t=r.t;if(x.k==='swap'){B.give=A.id;x.st=2}else{B.stay=A.id;x.un=1e9;x.st=9}continue}
      if(x.st||far<.18||end-B.lap<1||bad(A)||bad(B)){x.n=0;continue}const a=A.pos,b=B.pos,ask=k=>{x.st=1;x.k=k;x.at=r.t+5+7*x.w;r.ev('order',B.id,A.id,{kind:k})};
      if(b===a-1&&A.gapAhead<3.2){x.n+=dt;if(x.n>7){if(x.u<x.p)ask('swap');else x.st=9}}else if(a===b-1&&B.gapAhead<1.6&&far>.6){x.n+=dt;if(x.n>9){if(x.u<x.p*.6)ask('hold');else x.st=9}}else x.n=Math.max(0,x.n-2*dt)}}}
