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
