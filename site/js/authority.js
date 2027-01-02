// The World Circuit Racing Authority (WCRA) and the car classes above karting. Pure data and logic: no DOM, runs in node, same seed gives the same world.
// Cars are simulated season by season. The normal road takes every class in turn; only an appeal that the council grants can shorten it, and that is meant to be rare.
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(x,a,b)=>x<a?a:x>b?b:x,mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,sum=a=>a.reduce((x,y)=>x+y,0),r1=x=>Math.round(x*10)/10,bell=R=>(R()+R()+R()+R()-2)*1.72;
export const RACES=10,BAR={age:82,cha:85,pro:77};
// lp: licence points for the places in the championship. needs: age, licence points over three seasons, seasons in cars
export const CLASSES=[
 {key:'nat',name:'National cars',size:28,groups:['Halvern National Cars','Corrada National Cars','Sundra Bay National Cars'],age:15,need:0,cars:0,lp:[12,10,7,5,3,2,1],sk:70,pay:150,text:'Five races on a lower licence and a car test'},
 {key:'reg',name:'Regional cars',size:28,groups:['Continental Regional Series','Pacific Regional Series'],age:16,need:0,cars:1,lp:[20,16,12,9,6,4,3,2,1],sk:76,pay:250,text:'One season in cars'},
 {key:'pro',name:'GP Prospect',size:28,groups:['GP Prospect'],age:16,need:0,cars:1,lp:[30,25,20,15,12,9,7,5,3,2],sk:81,pay:500,text:'One season in cars'},
 {key:'cha',name:'GP Challenger',size:22,groups:['GP Challenger'],age:17,need:14,cars:2,lp:[40,40,30,24,18,12,8,6,4,3],sk:85,pay:1100,text:'14 licence points and two seasons in cars'},
 {key:'gp',name:'Grand Prix',size:20,groups:['Grand Prix World Championship'],age:18,need:40,cars:2,lp:[],sk:90,pay:6000,text:'40 licence points, two seasons in cars and a theory test'}];
import {GP,homeTeam,onLoan,ready,contracts,constructors,politics,sacked,sackedOut,simOrders,seenOrders,inside,ORDERS} from './grandprix.js';
import {choose,fit,sheet,reason,model,fxOf} from './gpconcept.js';
import {SERIES,SER,ROLES,suits,offers,woman,WORKS,worksOf} from './series.js';import {adapts,carGap,reading} from './adapt.js';
const ALL=[...CLASSES,...SERIES],BY=Object.fromEntries(ALL.map(c=>[c.key,c])),AT=Object.fromEntries(CLASSES.map((c,i)=>[c.key,i])),PTS=[25,18,15,12,10,8,6,4,2,1];
// Grand Prix teams. The first eight belong to a junior program (same order as PROGRAMS in career.js), the ninth program only has a GP Challenger team
export const GPTEAMS=['Aurelio Corse','Norvane','Kronberg','Meridian','Castellane','Highmoor','Tessara','Akagane','Varnholt','Solenti']; // same order as GP in grandprix.js
import {CREWS,ALL14,TOP11,crewFor} from './carcrews.js';
const PLACES=['Montefiore','Auerwald','Kingsmere','Isla Ceniza','Lac Vernier','Sakurano','Serra Alta','Red Mesa','Castelnuovo','Dunmarrow','Coolara Ridge','Harbour Point','Port Aurelle','Qasr Marin','Lagoa Alta','Valmont Park'];
// The National cars: ten rounds at ten circuits. NAT[series] is one season as indices of PLACES; the four circuits that are or will be drawn (1, 2, 4, 6) are spread so that every weekend has one of them. Every season starts somewhere else
const NAT=[[5,1,9,8,2,10,11,4,3,6],[6,7,11,1,0,5,2,3,8,4],[0,8,4,9,10,1,3,6,2,7]];
const SPRINT=[10,8,6,5,4,3,2,1];
export const natPlace=(g,r,s=1)=>{const q=((r+(s-1)*3)%10+10)%10,p=NAT[g][q];return p===HOME&&only(s,r)?NATALT[g]:p};
// Castelnuovo belongs to GP Challenger and Grand Prix alone (the owner, 27 December 2026). A career that was under way keeps the races it has run: the rule holds from season, round SINCE on
const HOME=8,NATALT=[7,10,5];let SINCE=[1,0];export const since=a=>{SINCE=a};const only=(s,r)=>s>SINCE[0]||s===SINCE[0]&&r>=SINCE[1];
// Regional and GP Prospect: ten rounds at ten of the twelve circuits, another order every season
// GP Challenger and Grand Prix never leave out Castelnuovo, where their big podium stands: in a season without it, it takes the last round. Everybody else goes to one of the two circuits their season leaves out, a drawn one if there is one
export const formPlace=(seed,k,g,r,s)=>{const h=hash(`${seed}/${s}/${k}`)%12+(k==='reg'?g*3:0),p=(h+r*5)%12,top=k==='cha'||k==='gp';if(!only(s,r)||(top?r!==9:p!==HOME))return p;const a=(h+50)%12,b=(h+55)%12;return top?a===HOME||b===HOME?HOME:p:[1,2,5,6].includes(b)?b:a};
// GP Challenger has its own ten (the owner, 27 December 2026): without Harbour Point, Lac Vernier, Dunmarrow, Red Mesa, Montefiore and Serra Alta, with four circuits that no lower series visits: 12 a street circuit round a harbour, 13 desert by night, 14 a hilly bowl
// under changeable skies, 15 an old, very fast circuit in a park. All ten come every season in another order, Castelnuovo last. A season under way keeps the races it has run: the list holds from season, round OWN on
export const CHA=[1,2,3,5,10,12,13,14,15];let OWN=[1,0],QM=[1,0];export const ownFrom=a=>{OWN=a;chaL.clear()};
// Qasr Marin was drawn later: a season under way that would miss it goes there on the next weekend GP Challenger has not raced yet
export const qasrFrom=a=>{QM=a;chaL.clear()};const chaL=new Map();
const chaPlace=(seed,k,g,r,s)=>{const key=seed+'/'+s;let L=chaL.get(key);if(!L){if(chaL.size>40)chaL.clear();const n=s<OWN[0]?10:s===OWN[0]?Math.min(10,OWN[1]):0;L=[];for(let i=0;i<n;i++)L.push(formPlace(seed,k,g,i,s));const h=hash(`${seed}/${s}/cha10`),R=rng(h),D=CHA.filter(p=>!L.includes(p));for(let i=D.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[D[i],D[j]]=[D[j],D[i]]}
  // drawn circuits spread over the season, so that there is something to watch every other weekend
  const dr=p=>DRAWN.includes(p)||p===13&&(s>QM[0]||!QM[1]),A=D.filter(dr),B=D.filter(p=>!dr(p)),m=10-n-(L.includes(HOME)?0:1);for(let i=0;i<m;i++)L.push((i%2===h%2&&A.length||!B.length?A:B).shift());if(L.length<10)L.push(HOME);if(s===QM[0]&&QM[1]&&QM[1]<9&&!L.includes(13))L[QM[1]]=13;chaL.set(key,L)}return L[r]},DRAWN=[1,2,5,6,8];
// Grand Prix cars share their weekends with GP Challenger, as the two do in real life: same circuits, same order. A season under way keeps the Grands Prix it has run, from season, round GPQ on; a circuit that was already used gives way to one that was not
let GPQ=[1,0];const gpL=new Map();export const gpFrom=a=>{GPQ=a;gpL.clear()};
const gpPlace=(seed,g,r,s)=>{const c=i=>chaPlace(seed,'cha',0,i,s);if(s>GPQ[0]||s===GPQ[0]&&!GPQ[1])return c(r);if(s<GPQ[0])return formPlace(seed,'gp',g,r,s);const key=seed+'/'+s;let L=gpL.get(key);if(!L){L=[];for(let i=0;i<GPQ[1];i++)L.push(formPlace(seed,'gp',g,i,s));const all=[...Array(10).keys()].map(c);for(let i=GPQ[1];i<10;i++)L.push(all[i]);for(let i=GPQ[1];i<10;i++)if(L.indexOf(L[i])<i){const f=[13,8,5,1,2,...CHA].find(p=>!L.includes(p));if(f!=null)L[i]=f}gpL.set(key,L)}return L[r]};
export const carPlace=(seed,k,g,r,s)=>k==='gp'?gpPlace(seed,g,r,s):k==='cha'?chaPlace(seed,k,g,r,s):formPlace(seed,k,g,r,s);
export const placeOf=t=>PLACES[+t.slice(1)]||t;
export const COUNCIL=[0,3,6,9]; // the council meets before these rounds (0-based)
export const WEIGHT={results:40,test:20,clean:20,mature:20};
const OUT={granted:'Granted',practice:'Practice sessions only',second:'Second test',deferred:'Deferred',refused:'Refused'};
const WHAT={age:'for a Grand Prix licence at 17',cha:'to skip GP Prospect',pro:'to skip Regional cars'};

export class Authority{
  constructor(c,person){this.c=c;this.person=person}
  get S(){return this.c.S.wc}
  // the first time a save meets the car world: full grids of the right age for every class
  make(){const S=this.c.S;if(S.wc){contracts(this,hash);this.found();this.factory();return S.wc}const W=S.wc={v:1,seq:0,s:S.season,r:0,d:{},ap:[],rule:[],champ:[]};this.names=null;
    CLASSES.forEach((k,i)=>{for(let g=0;g<k.groups.length;g++)for(let j=0;j<k.size;j++){const d=this.spawn(k.key,g);if(k.key==='gp')d.t=j>>1}});for(let r=0;r<S.round;r++)this.round();contracts(this,hash);this.found();this.factory();return W}
  // the first time: the fastest driver of every works car who is young enough is under contract with the factory. d.fa: Grand Prix team that has the driver under contract
  factory(){const W=this.S;if(W.fx)return;W.fx=1;W.fac=[];WORKS.forEach((L,t)=>{for(const[k,i]of L){const F=this.field(k,0).filter(([id,d])=>d.t===i&&d.a<=34&&!this.c.ag?.has(id)).sort((a,b)=>b[1].sk-a[1].sk)[0];if(F)F[1].fa=t}})}
  // the factory a driver belongs to: its junior program, its contract, or the Grand Prix team that no longer has a seat
  house(d){return d.fa??(d.pr!=null?homeTeam(d.pr):d.k==='gp'?d.t??d.lt??null:null)}
  // everybody a Grand Prix team has under contract in other series
  placed(t){return Object.entries(this.S.d).filter(([,d])=>d.fa===t&&SER[d.k]).map(([id,d])=>({id,d,name:d.f+' '+d.l,series:SER[d.k],team:this.team(d),pos:d.p.length?this.rank(id):null}))}
  // the series beside Grand Prix start with full grids; an old career catches up with the rounds of the season
  found(){const W=this.S;if(W.ov)return;W.ov=1;W.staff={};W.sub=[];for(const k of SERIES)k.groups.forEach((_,g)=>{for(let j=0;j<k.size;j++){const d=this.spawn(k.key,g);d.t=k.pair?j>>1:j%k.teams.length;d.y=k.women?0:1+j%3;d.w=k.women?1:0;if(k.key==='end'&&g)d.sk=r1(d.sk-3)}});for(let r=0;r<W.r;r++)this.run(SERIES,r);this.hire()}
  used(){if(!this.names){this.names=new Set(Object.values(this.c.D).map(d=>d.first+' '+d.last));for(const u in this.S.d)this.names.add(this.S.d[u].f+' '+this.S.d[u].l)}return this.names}
  // a new face for a class; the women's series asks until the name fits
  pick(id,k){const U=this.used();let p=this.person(id,U);for(let i=0;k.women&&!woman(p)&&i<60;i++)p=this.person(id+'.'+i,U);return p}
  spawn(key,g,young){const W=this.S,id='w'+W.seq++,R=rng(hash(`${this.c.S.seed}/wc/${id}`)),k=BY[key],i=AT[key]??3,p=this.pick(id,k),age=SER[key]&&!k.women?22+Math.floor(R()*(young?8:16)):key==='gp'?young?19+Math.floor(R()*7):20+Math.floor(R()*R()*18):k.age+Math.floor(R()*(young?2:4)),sk=k.sk+bell(R)*(key==='gp'?3:3.6),po=Math.min(99,sk+(key==='gp'?2+R()*3:3+R()*(24-age>4?11:6)));
    return W.d[id]=this.join({f:p.first,l:p.last,n:p.nation,a:age,sk:r1(sk),po:r1(po),pr:null,cs:i,lp:[0,i>=3?16:0,i>=4?40:0],cl:r1(.35+R()*.6),mt:r1(.3+R()*.6),h:[],o:null},key,g)}
  join(d,key,g){delete d.sp;delete d.bo;d.k=key;d.g=g;d.y=0;d.t=key==='gp'?d.t:null;d.p=[];return d}
  // the grid of a class: [id, record]
  field(key,g=0){return Object.entries(this.S.d).filter(([,d])=>d.k===key&&d.g===g)}
  // the design every Grand Prix team races this season, chosen once and kept in the save
  concepts(){const W=this.S;if(!W)return[];if(W.gc?.s!==W.s){const l=W.champ?.at(-1),o=W.gc;W.gc={s:W.s,t:choose(this.c.S.seed,W.s,o&&o.s===W.s-1&&l?.s===o.s&&l.t?{t:o.t.map(x=>x.c),order:l.t}:null)}}return W.gc.t}
  gpFit(t,r){const o=this.concepts()[t];return o?fit(o,carPlace(this.c.S.seed,'gp',0,r,this.S.s),r):0}
  gpCar(t){const A=this.concepts(),o=A[t],l=this.S.champ?.at(-1),b=l?.t?.[0];return{...sheet(o,Array.from({length:RACES},(_,r)=>carPlace(this.c.S.seed,'gp',0,r,this.S.s)),A),why:reason(this.c.S.seed,this.S.s,t,o,GP[t].name,b==null?'':GP[b].name,b==null||b===t?null:A[b].old||A[b].c),model:model(o.c),fx:fxOf(o.c)}}
  car(d){return(d.pr!=null&&d.k!=='gp'?.25:0)+(d.k==='gp'?mod(hash(`${this.c.S.seed}/car/${d.t}/${Math.floor((this.S.s+d.t)/3)}`),1000)/1000:mod(hash(`${this.S.s}/${d.k}/${d.f}${d.l}/car`),1000)/1000)}
  // one race weekend for every class
  round(){const W=this.S;if(!W||W.r>=RACES)return;this.run(ALL,W.r);this.c.carFeuds?.(W.r);if(this.od)for(const[key,g,r,l]of this.od)l?seenOrders(this,r,l):0;this.od=null;politics(this,W.r);this.stand();W.r++}
  run(K,r){const W=this.S;for(const k of K)k.groups.forEach((_,g)=>{const F3=/^(nat|reg|pro|cha|gp)$/.test(k.key);if(F3)for(const[,d]of this.field(k.key,g))if((d.qx||0)<30)d.qx=(d.qx||0)+1;const seen=F3&&W.ev?.[k.key==='nat'?g:k.key+g];if(k.key==='cha')this.weekend2(g,r,seen?.s===W.s&&seen.r===r?seen:null);if(seen?.res&&seen.s===W.s&&seen.r===r){const at=new Map(seen.res.map((x,i)=>[x[0],i+1]));let n=seen.res.length;for(const[id,d]of this.field(k.key,g))d.p.push(at.get(id)??++n);if(seen.od)(this.od||(this.od=[])).push([k.key,g,r,seen.od]);return}const R=rng(hash(`${this.c.S.seed}/${W.s}/${r}/${k.key}${g}`)),F=this.field(k.key,g),x=F.map(([id,d])=>[id,d,d.sk+(this.car(d)-.5)*(k.key==='gp'?9:4)+(k.key==='gp'?this.gpFit(d.t,r):0)+bell(R)*(k.luck||3.3)-(R()<.05?25:0)+this.own(id)-this.lost(id,d,r)]);if(k.pair){const T={};for(const q of x)(T[q[1].t]||(T[q[1].t]=[])).push(q);const C=Object.values(T).map(q=>[q,mean(q.map(z=>z[2]))]).sort((a,b)=>b[1]-a[1]);C.forEach(([q],i)=>q.forEach(z=>z[1].p.push(i+1)))}else{x.sort((a,b)=>b[2]-a[2]);if(ORDERS[k.key])simOrders(this,k.key,g,r,x);x.forEach(([,d],i)=>d.p.push(i+1))}})}
  // a driver who is new in a class: d.nw=[season, step, rounds of learning a test has saved]
  lost(id,d,r){const w=d.nw;return w?carGap(adapts(d.o||id,d.ad),w[1],(this.S.s-w[0])*RACES+r+(w[2]||0)):0}
  adapting(id){const d=this.S?.d[id],w=d?.nw;if(!w)return null;const n=(this.S.s-w[0])*RACES+this.S.r;return{...reading(d.o||id,d.ad,w[1],n+(w[2]||0),true),step:w[1],n}}
  // now and then a Grand Prix driver is ill or hurt and the reserve races
  stand(){const W=this.S;if(!W.staff)return;const R=rng(hash(`${this.c.S.seed}/${W.s}/${W.r}/reserve`));for(let t=0;t<10;t++){const u=R(),v=R(),r=W.staff[t]?.r;if(u>.035||!r||!W.d[r])continue;const F=this.field('gp').filter(([,d])=>d.t===t),q=F[v<.5?0:1];if(!q)continue;const was=q[1].p.at(-1),pos=Math.round(cl(was+(q[1].sk-W.d[r].sk)*.6+1+R()*5,1,20)),o=this.field('gp').find(([,d])=>d!==q[1]&&d.p.at(-1)===pos);if(o)o[1].p[o[1].p.length-1]=was;q[1].p[q[1].p.length-1]=21;W.sub.push([W.s,W.r+1,t,r,W.d[r].f+' '+W.d[r].l,q[1].f+' '+q[1].l,pos]);if(W.sub.length>30)W.sub.shift();if(this.c.ag?.has(r))this.c.ag.write(r,`Raced for ${GP[t].name} as reserve and finished P${pos}`,'good',null)}}
  // the three jobs beside the race seats, given out before every season. A reserve needs a Grand Prix licence, a development driver is a junior
  hire(){const W=this.S,taken=new Set(),D=Object.entries(W.d),H=(id,t)=>hash(id+t+W.s)%100/50,lp=d=>sum(d.lp),best=(F,V)=>D.filter(([id,d])=>d.k!=='gp'&&!taken.has(id)&&F(d)).map(([id,d])=>[id,V(d,id)]).sort((a,b)=>b[1]-a[1])[0]?.[0]??null,old=W.staff||{},tried=(d,t)=>d.rk&&d.rk[1]===t&&W.s-d.rk[0]<=1;W.staff={};
    for(let t=0;t<10;t++){const o=old[t]||{},mine=d=>d.fa===t||d.pr!=null&&(homeTeam(d.pr)===t||t>7&&GP[t].takes.includes(d.pr)),q={};const put=(k,id)=>{if(id){taken.add(id);q[k]=id}};
      put('d',best(d=>d.a>=17&&d.a<=23&&(mine(d)||tried(d,t))&&['reg','pro','cha'].includes(d.k),(d,id)=>d.sk+(tried(d,t)?12:0)+H(id,t)));put('r',best(d=>d.a>=18&&d.a<=41&&(d.ex==='gp'||lp(d)>=40&&d.cs>=2)&&(d.k==='cha'||SER[d.k]),(d,id)=>d.sk+(mine(d)?4:0)+(o.r===id?5:0)+(tried(d,t)?5:0)+H(id,t)));put('s',best(d=>d.k!=='nat'&&d.k!=='reg'&&d.a>=20&&(SER[d.k]?d.k!=='aur'||d.a>=20:mine(d)),(d,id)=>d.sk*.5+(d.a>=28?4:0)+(d.ex==='gp'?4:0)+(o.s===id?6:0)+H(id,t)));W.staff[t]=q}}
  // the job of a driver at a Grand Prix team: {t, k: r, d or s} or null
  role(id){const S=this.S?.staff;for(const t in S)for(const k in S[t])if(S[t][k]===id)return{t:+t,k,...ROLES[k]};return null}
  offers(id){const d=this.S?.d[id];if(!d)return[];const h=this.house(d),L=offers(d,k=>hash(`${id}/${k}/${this.S.s}`)%1000/1000);
    if(h!=null)for(const[k,i]of WORKS[h].slice().reverse()){const s=SER[k];if(suits(s,d,0)<0)continue;const j=L.findIndex(o=>o.key===k),o={key:k,name:`${s.groups[0].split(',')[0]}, with ${s.teams[i]}`,pay:s.pay,text:`${GP[h].name} keeps the contract and can call the driver back.`,works:h};if(j>=0)L.splice(j,1);L.unshift(o)}
    const fo=this.c.factoryOffer?.(id);if(fo?.car&&fo.k!==d.k){const j=L.findIndex(o=>o.key===fo.k);if(j>=0)L.splice(j,1);L.unshift({key:fo.k,name:`${SER[fo.k].groups[0].split(',')[0]}, with ${fo.name}`,pay:SER[fo.k].pay,text:'The factory seat from the test. The contract is on the table until the new season begins.',works:fo.h})}
    return L.filter(o=>o.key!==d.k).slice(0,3)}
  // what the agency's work with a driver is worth on track
  own(id){const f=this.c.ag?.live(id),v=f?Object.values(f.s):[];return f?(v.length?sum(v)/10:0)+f.m*.07+f.k*2.5:0}
  // the weekend of GP Challenger beside the feature race: pole position, the sprint with the first ten turned round, and the points for the fastest laps. d.sp: places in the sprints, d.bo: extra points
  weekend2(g,r,seen){const W=this.S,F=this.field('cha',g),R=rng(hash(`${this.c.S.seed}/${W.s}/${r}/cha${g}/sprint`)),D=new Map(F),add=(id,n)=>{const d=D.get(id);if(d)d.bo=(d.bo||0)+n};let q;try{q=seen?.q?.map(x=>x[0])||this.c.carGrid('cha'+g,r)}catch{q=F.map(x=>x[0])}
    if(q[0])add(q[0],2);let S=seen?.sp?.map(x=>x[0]);if(!S){const G=[...q.slice(0,10).reverse(),...q.slice(10)];S=F.map(([id,d])=>[id,d.sk+(this.car(d)-.5)*4+bell(R)*3-(R()<.06?25:0)-G.indexOf(id)*.55]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
    S.forEach((id,i)=>{const d=D.get(id);if(d)(d.sp||(d.sp=[])).push(i+1)});add(seen?.sf||S[Math.floor(R()*R()*8)],1);add(seen?.rf||F.map(([id,d])=>[id,d.sk+bell(R)*3]).sort((a,b)=>b[1]-a[1])[0]?.[0],1)}
  inside(id){return inside(this,id)}
  points(d){return sum(d.p.map(p=>PTS[p-1]||0))+(d.k==='cha'?sum((d.sp||[]).map(p=>SPRINT[p-1]||0))+(d.bo||0):0)}
  table(key,g=0){return this.field(key,g).map(([id,d])=>({id,d,pts:this.points(d),best:Math.min(99,...d.p),wins:d.p.filter(p=>p===1).length+(d.k==='cha'?(d.sp||[]).filter(p=>p===1).length:0)})).sort((a,b)=>b.pts-a.pts||a.best-b.best||b.d.sk-a.d.sk)}
  // the first three of every car series: [{key,g,name,cls,other,top:[{uid (null when gone),name,team,nation,age,points (null in seasons from before they were kept),wins}]}], Grand Prix first
  best3(){return Object.fromEntries(ALL.flatMap(k=>k.groups.map((n,g)=>{const T=this.table(k.key,g),q=k.pair?2:1,o=[];for(let i=0;i<3;i++){const P=T.slice(i*q,i*q+q);if(P.length)o.push([P[0].id,P.map(x=>x.d.f+' '+x.d.l).join(' and '),this.team(P[0].d),P[0].d.n,P[0].d.a,P[0].pts,P[0].wins||0])}return[n,o]})))}
  titles(season){const W=this.S;if(!W)return[];let l=W.champ?.find(x=>x.s===season),B=l?.p;if(!l){if(W.s!==season||W.r<RACES)return[];B=this.best3()}const D=W.d,o=[];
    for(const k of[...CLASSES].reverse().concat(SERIES))k.groups.forEach((n,g)=>{let T=B?.[n];if(!T){/* seasons from before the first three were kept: out of the drivers' own records, the champion by name if he or she has stopped */const q=k.pair?2:1,P=[[],[],[]];for(const id in D)for(const h of D[id].h||[])if(h[0]===season&&h[1]===k.key&&(h[5]||0)===g&&h[2]<=3*q)P[Math.floor((h[2]-1)/q)].push([id,h]);
        T=P.map((L,i)=>{const nm=i?L.map(([id])=>D[id].f+' '+D[id].l).join(' and '):l.w[n],[id,h]=L[0]||[],t=h?.[3];return nm&&(i===0||L.length===q)?[id,nm,t==null?'':SER[k.key]?SER[k.key].teams[t%SER[k.key].teams.length]:k.key==='gp'?GPTEAMS[t]:CREWS[t]?.name||'',id?D[id].n:'',null,null,h?.[4]||0]:null})}
      const top=T.map((x,i)=>x&&{uid:D[x[0]]?x[0]:null,name:x[1],team:x[2]||'',nation:x[3]||'',age:x[4],points:x[5],wins:x[6],place:i+1}).filter(Boolean);if(top.length)o.push({key:k.key,g,name:n,cls:k.name,other:!!SER[k.key],top})});return o}
  // the championship of the teams in one series, best first: [{i, pts, wins, best, drivers}]
  crewTable(key,g=0){const M={};this.table(key,g).forEach((x,j)=>{this.crewOf(x.d);const i=x.d.tm[2],t=M[i]||(M[i]={i,pts:0,wins:0,best:99,drivers:[]});t.pts+=x.pts;t.wins+=x.wins;t.best=Math.min(t.best,x.best);t.drivers.push({...x,place:j+1})});return Object.values(M).sort((a,b)=>b.pts-a.pts||a.best-b.best||a.i-b.i)}
  rank(id){const d=this.S.d[id],T=this.table(d.k,d.g),i=T.findIndex(x=>x.id===id);return BY[d.k].pair?new Set(T.slice(0,i+1).map(x=>this.team(x.d))).size:i+1}
  licence(d,age=d.a){const lp=sum(d.lp);let top=null;for(const k of CLASSES)if(age>=k.age&&lp>=k.need&&d.cs>=k.cars)top=k;return{points:lp,top}}
  team(d){return SER[d.k]?SER[d.k].teams[d.t%SER[d.k].teams.length]:d.k==='gp'?GPTEAMS[d.t]:this.crewOf(d)}
  // fourteen teams with two cars each, eleven in GP Challenger (js/carcrews.js). d.tm = [season, class and group, team] holds for the whole season.
  // Juniors go to the team that is tied to their program, the fastest first. Others often stay where they were, the rest goes by the number of the name
  crewOf(d){const s=this.S.s,k=d.k+d.g,ok=x=>x.tm?.[0]===s&&x.tm[1]===k;if(ok(d))return CREWS[d.tm[2]].name;const L=this.field(d.k,d.g).map(e=>e[1]),A=d.k==='cha'?TOP11:ALL14,h=x=>hash(x.f+x.l+x.k)%A.length;
    if(!L.includes(d)){const o=L.find(x=>x.f===d.f&&x.l===d.l);return o?this.crewOf(o):CREWS[A[h(d)]].name}
    const n=CREWS.map(()=>0),put=(x,i)=>{n[i]++;x.tm=[s,k,i]};let N=[];for(const x of L)ok(x)?n[x.tm[2]]++:N.push(x);N.sort((a,b)=>b.sk-a.sk||hash(a.f+a.l)-hash(b.f+b.l));N=N.filter(x=>{const o=x.sg;if(!o||o[0]!==s||o[1]!==d.k||n[o[2]]>1||!A.includes(o[2]))return true;put(x,o[2])});
    N=N.filter(x=>{const i=x.pr==null?-1:crewFor(x.pr);if(i<0||n[i]>1)return true;put(x,i)});N=N.filter(x=>{const o=x.tm;if(!o||o[0]!==s-1||n[o[2]]>1||!A.includes(o[2])||hash(x.l+s+x.f)%100>(o[1]===k?70:40))return true;put(x,o[2])});
    for(const x of N){let i=h(x),t=0;while((n[A[i]]>1||A[i]===x.nt)&&t++<A.length)i=(i+1)%A.length;put(x,A[i])}return CREWS[d.tm[2]].name}
  // ---- appeals: filed after round 7 for a seat in the next season, heard by the council before round 10
  score(id,d,kind){const T=this.table(d.k,d.g),i=T.findIndex(x=>x.id===id),lead=i?0:cl((T[0].pts-T[1].pts)/70,0,1),tgt=kind==='age'?CLASSES[4]:CLASSES[AT[kind]];return{results:Math.round(40*cl((i===0?.74:i===1?.6:i===2?.5:.3)+lead*.26,0,1)),test:Math.round(20*cl((d.sk-(tgt.sk-(kind==='age'?20:7)))/(kind==='age'?12:9),0,1)),clean:Math.round(20*d.cl),mature:Math.round(20*cl(d.mt+(d.a-15)*.05,0,1))}}
  file(){const W=this.S,out=[];W.ap=[];if(!W)return;for(let p=0;p<9;p++){const C=Object.entries(W.d).filter(([,d])=>d.pr===p).map(([id,d])=>{const n=d.a+1,rk=this.rank(id);let kind=null;if(p<8&&n===17&&['reg','pro','cha'].includes(d.k)&&rk<=5&&d.sk>=77)kind='age';else if(d.k==='reg'&&n>=17&&rk<=3&&d.sk>=79)kind='cha';else if(d.k==='nat'&&n===16&&rk<=3&&d.sk>=73)kind='pro';return kind&&{id,p,kind,sk:d.sk-BY[d.k].sk}}).filter(Boolean).sort((a,b)=>b.sk-a.sk||(a.id<b.id?-1:1));if(C[0])out.push(C[0])}
    W.ap=out.sort((a,b)=>b.sk-a.sk).slice(0,3).map(({id,p,kind})=>({id,p,kind,add:0,s:W.s}));return W.ap}
  // the council rules on what has been filed. Rulings are published with the four marks and a reason
  council(){const W=this.S;if(!W)return[];const out=[];for(const a of W.ap){const d=W.d[a.id];if(!d||a.done||a.sec&&a.mk2==null)continue;const X=(this.c.S.td?.d||[]).find(x=>x.k==='skip'&&!x.v&&x.u[0]===a.id);if(X&&!X.two)this.c.testFinish(X.i);a.done=true;const s=this.score(a.id,d,a.kind);if(a.mk!=null)s.test=a.mk2!=null?Math.round(a.mk*.35+a.mk2*.65):a.mk;const t=Math.min(100,sum(Object.values(s))+a.add),bar=BAR[a.kind],res=t>=bar?'granted':a.kind==='pro'&&!a.sec&&t>=bar-3&&s.test<19?'second':t>=bar-5&&a.kind==='age'?'practice':t>=bar-8?'deferred':'refused',low=Object.keys(s).sort((x,y)=>s[x]/WEIGHT[x]-s[y]/WEIGHT[y])[0],hi=Object.keys(s).sort((x,y)=>s[y]/WEIGHT[y]-s[x]/WEIGHT[x])[0];
      const N={results:'the results',test:'the test',clean:'the driving record',mature:'maturity'},why=res==='granted'?`The council was convinced by ${N[hi]}. The licence is on probation for twelve months.`:res==='practice'?`Strong on ${N[hi]}, but ${N[low]} did not convince. The driver may take part in practice sessions.`:res==='second'?`Very close. The driver may move up if a second test after the last round is good enough.`:res==='deferred'?`The council wants to see more. It is not yet satisfied with ${N[low]}.`:`Not enough on ${N[low]}. The normal road is open to the driver.`;
      const x={s:W.s,id:a.id,name:d.f+' '+d.l,age:d.a,p:a.p,kind:a.kind,cls:d.k,res,marks:s,add:a.add,total:t,why};if(res==='second'){a.done=false;a.sec=1}W.rule.push(x);if(W.rule.length>40)W.rule.shift();d.ok=res==='granted'?a.kind:null;if(res==='practice')d.lp[0]+=4;out.push(x);if(this.c.ag?.has(a.id)){const m=this.c.ag.S.m[a.id];this.c.ag.write(a.id,`The council ruled on the appeal ${WHAT[a.kind]}: ${OUT[res].toLowerCase()}. ${why}`,res==='granted'?'good':res==='refused'?'bad':'plain');m.mo=cl(m.mo+(res==='granted'?12:res==='refused'?-9:-2),0,100);if(res==='refused')m.tr=cl(m.tr-4,0,100)}}
    W.ap=W.ap.filter(a=>!a.done);return out}
  // ---- end of the season. come: drivers who leave karting for cars [{uid,first,last,nation,age,sk,po,pr,cl}]
  turn(come=[]){const W=this.S;if(!W)return;while(W.r<RACES)this.round();this.council();const s0=this.c.S.seed+'/'+W.s+'/turn',R=rng(hash(s0)),D=W.d,K0=Object.fromEntries(Object.entries(W.d).map(([id,d])=>[id,d.k])),line={s:W.s,w:{}},left=[];for(const id in D){const m=this.c.ag?.S?.m[id],d=D[id];if(m?.st){const v=sum(Object.values(m.g))/11;d.sk=r1(d.sk+v);d.po=r1(Math.min(99,d.po+v*.6))}}
    // the practice sessions of a development driver are worth licence points and speed
    for(const t in W.staff){const d=D[W.staff[t].d];if(d){d.pt=4;d.sk=r1(d.sk+.6)}}
    const B3=this.best3();for(const k of ALL)k.groups.forEach((n,g)=>{const T=this.table(k.key,g);line.w[n]=T.slice(0,k.pair?2:1).map(x=>x.d.f+' '+x.d.l).join(' and ');T.forEach((x,i)=>{const d=x.d;d.q=i+1;const q=k.pair?i>>1:i;d.lp=[(k.lp[q]||0)+(d.pt||0),d.lp[0],d.lp[1]];delete d.pt;d.h.push([W.s,k.key,i+1,/^(nat|reg|pro|cha)$/.test(k.key)?(this.crewOf(d),d.tm?d.tm[2]:null):d.t??null,x.wins||0,g]);if(d.h.length>20)d.h.shift()})});line.t=constructors(this).map(x=>x.t);line.p=B3;line.c={};for(const k of CLASSES.slice(0,4))k.groups.forEach((n,g)=>{line.c[n]=this.crewTable(k.key,g)[0]?.i});W.champ.push(line);if(W.champ.length>20)W.champ.shift();
    for(const id in D){const d=D[id];if(d.rk&&d.rk[0]<W.s)delete d.rk;d.a++;d.cs++;d.y++;d.sk=r1(d.a<=20?d.sk+(d.po-d.sk)*(.22+R()*.12):d.a<=27?d.sk+(d.po-d.sk)*.14:d.a>33?d.sk-.5-R():d.sk);d.p=[];delete d.sp;delete d.bo}
    const out=id=>{const d=D[id];if(d&&d.a>=16)left.push([id,d]);delete D[id]},own=id=>!!this.c.ag?.has(id),of=key=>Object.entries(D).filter(([,d])=>d.k===key),go=(id,key,g=0,t=null)=>{const d=D[id];this.join(d,key,g);d.t=t;d.ok=null;d.new=W.s+1};
    // Grand Prix: who stops, whose contract ends, who comes in. A team looks at the juniors of its own program first, then at those it has on loan elsewhere
    const open=[],pool=[],call=t=>Object.entries(D).filter(([,d])=>d.fa===t&&SER[d.k]&&d.a<=29&&d.q<=(d.k==='end'?2:3)&&sum(d.lp)>=40&&d.sk>=86).sort((a,b)=>b[1].sk-a[1].sk)[0],sign=(id,t)=>{const f=D[id].fa;if(f!=null&&SER[D[id].k])this.move(id,D[id],f,'gp',t);delete D[id].fa;delete D[id].lt;go(id,'gp',0,t);D[id].c=W.s+1+Math.floor(R()*3)+(GP[t].way==='customer'?0:1)},next=t=>of('cha').filter(([,d])=>homeTeam(d.pr)===t&&d.pr<8&&ready(d)).sort((a,b)=>val(b[1],t)-val(a[1],t))[0],back=t=>of('gp').filter(([,d])=>d.pr===t&&onLoan(d)&&d.t!=null&&d.y>=1&&d.q<=15).sort((a,b)=>a[1].q-b[1].q)[0];
    for(let t=0;t<10;t++){const F=of('gp').filter(([,d])=>d.t===t),A=Object.entries(D).find(([,d])=>d.ok==='age'&&d.pr===t),way=GP[t].way;F.sort((a,b)=>b[1].q-a[1].q);let n=0;const wait=()=>!!(next(t)||back(t)),lim=way==='young'?6:way==='customer'?12:8;for(const[id,d]of F){const end=d.c<=W.s;
        if(d.a>=38||d.a>33&&d.q>9&&R()<.45||d.y>=2&&d.q>15&&R()<.5&&!own(id)){out(id);n++}
        else if(!n&&d.q>6&&sacked(this,id)&&(way==='customer'||wait())){sackedOut(this,id,'gp0/'+t);d.lt=d.t;d.t=null;pool.push(id);n++}
        else if(end&&!n&&d.y>=2&&(d.q>lim||d.a>32&&d.q>4)&&!(own(id)&&d.q<=12)&&(way==='customer'||wait())){d.lt=d.t;d.t=null;pool.push(id);n++}
        else if(end)d.c=W.s+1+Math.floor(R()*3)+(way==='steady'?1:0);if(d.y>=4&&onLoan(d)&&d.t!=null)d.pr=null}
      if(A){if(!n&&F[0]){out(F[0][0]);n++}sign(A[0],t);n--}for(let i=F.length;i<2;i++)n++;for(;n>0;n--)open.push(t)}
    for(let q=0;q<open.length;q++){const t=open[q],b=t<8&&back(t),C0=t<8?next(t):of('cha').filter(([,d])=>GP[t].takes.includes(d.pr)&&ready(d)).sort((a,b)=>val(b[1],t)-val(a[1],t))[0];
      if(b&&(!C0||b[1].sk>=C0[1].sk)){open.push(b[1].t);sign(b[0],t);continue}const w=call(t);if(w&&(!C0||w[1].sk>C0[1].sk+1)){sign(w[0],t);continue}if(C0){sign(C0[0],t);continue}
      const f=pool.filter(id=>D[id]&&D[id].t==null&&D[id].a<36&&D[id].q<=14).sort((a,b)=>D[b].sk-D[a].sk)[0],C=of('cha').filter(([,d])=>ready(d,9)).concat(Object.entries(D).filter(([,d])=>(d.k==='oval'||d.k==='volt')&&d.a<=27&&d.q<=2&&sum(d.lp)>=40&&d.sk>=87)).sort((a,b)=>val(b[1],t)-val(a[1],t))[0];
      if(C&&(!f||C[1].sk>=D[f].sk-2)){if(C[1].pr!=null&&homeTeam(C[1].pr)!==t&&t<8)C[1].pr=null;sign(C[0],t)}else if(f)sign(f,t);else{const d=this.spawn('gp',0,true);d.t=t;d.c=W.s+2}}
    for(const id of pool)if(D[id]&&D[id].t==null)out(id);
    // the champion of the women's series gets a paid seat in Regional cars and a place in the program of the team that backed the car
    {const A=of('aur').filter(([,d])=>d.a<=24).sort((a,b)=>a[1].q-b[1].q)[0];if(A&&A[1].q===1){A[1].ok='reg';A[1].w=2;A[1].cs=Math.max(1,A[1].cs);if(A[1].pr==null&&A[1].b<8)A[1].pr=A[1].b}}
    // who signed with a factory after its test goes first: the seat in that works car is theirs. A Grand Prix seat won meanwhile is worth more
    for(const[id,h,k]of this.c.factorySeats?.()||[]){const d=D[id];if(!d||d.k==='gp'||d.new===W.s+1)continue;d.fa=h;d.fo=1;left.push([id,d,k]);delete D[id]}
    // drivers of the agency who were told to change
    for(const id in D){const to=this.c.ag?.S?.m[id]?.road;if(to&&SER[to]&&D[id].k!==to){left.push([id,D[id],to]);delete D[id]}}
    // below: up strictly one class at a time, unless the council said otherwise
    for(const key of['cha','pro','reg']){const k=CLASSES[AT[key]],from=CLASSES[AT[key]-1];for(const[id,d]of of(key)){if(d.new===W.s+1)continue;if(d.y>=(key==='cha'?4:3)||d.a>(key==='cha'?25:22)||d.q>k.size*.75&&R()<.45)own(id)&&d.y<4?0:out(id)}
      k.groups.forEach((_,g)=>{let n=k.size-this.field(key,g).length;for(const[id,d]of Object.entries(D))if(n>0&&d.ok===key){go(id,key,g);n--}
        const C=of(from.key).filter(([,d])=>d.new!==W.s+1&&d.a>=k.age&&sum(d.lp)>=k.need&&d.cs>=k.cars&&(d.q<=from.size*(key==='reg'?.6:.55)||tst(d,W.s,key)>9)).sort((a,b)=>val(b[1])+tst(b[1],W.s,key)-val(a[1])-tst(a[1],W.s,key)),many=Math.ceil(C.length/(k.groups.length-g));for(const[id]of C.slice(0,Math.min(n,many))){go(id,key,g);n--}
        for(;n>0;n--){const d=this.spawn(key,g,true);d.sk=r1(d.sk-2)}})}
    for(const[id,d]of of('nat')){if(d.new===W.s+1)continue;if(d.y>=2||d.a>19||d.q>20&&R()<.5)own(id)&&d.y<3?0:out(id)}
    for(const x of come){const g=[0,1,2].sort((a,b)=>this.field('nat',a).length-this.field('nat',b).length)[0],F=this.field('nat',g);if(F.length>=28){const w=F.filter(([id])=>!own(id)&&D[id].new!==W.s+1).sort((a,b)=>b[1].q-a[1].q)[0];if(!w)continue;out(w[0])}D[x.uid]=this.join({f:x.first,l:x.last,n:x.nation,a:x.age,sk:r1(x.sk),po:r1(cl(x.po,x.sk+1,99)),pr:x.pr??null,cs:0,ad:x.ad,nw:[W.s+1,'car'],lp:[x.lp||0,0,0],cl:x.cl,mt:x.mt,h:[],o:x.uid,num:x.num,new:W.s+1},'nat',g)}
    CLASSES[0].groups.forEach((_,g)=>{for(let n=28-this.field('nat',g).length;n>0;n--)this.spawn('nat',g,true)});
    // programs sign the best young car drivers too, at most three in cars below Grand Prix
    // they keep up to four below Grand Prix, so that somebody is ready when a seat comes free, and also pick up late developers in the upper classes
    for(let p=0;p<9;p++){const M=Object.entries(D).filter(([,d])=>d.pr===p&&d.k!=='gp');for(const[id,d]of M)if(d.a>22||d.y>=1&&d.q>(d.k==='cha'?14:12)&&!own(id))d.pr=null}
    for(let n=0;n<4;n++)for(let p=0;p<9;p++){const M=Object.values(D).filter(d=>d.pr===p&&d.k!=='gp');if(M.length!==n)continue;const up=M.some(d=>d.k==='cha'||d.k==='pro'),C=Object.entries(D).filter(([,d])=>d.pr==null&&d.k!=='gp'&&(up?d.a<=18&&(d.k==='nat'||d.k==='reg'):d.a<=20&&(d.k==='pro'||d.k==='cha'))&&d.sk>BY[d.k].sk+(n<2?1:2.5)).sort((a,b)=>b[1].sk-BY[b[1].k].sk-a[1].sk+BY[a[1].k].sk)[0];if(C)C[1].pr=p}
    // a factory does not let a good junior wait for years: with somebody else in line, the one who has done two seasons in GP Challenger or GP Prospect goes to a works team
    for(let p=0;p<9;p++){const t=homeTeam(p),J=Object.entries(D).filter(([id,d])=>d.pr===p&&(d.k==='cha'||d.k==='pro')&&d.new!==W.s+1);if(J.length<2||!WORKS[t].length)continue;const x=J.filter(([id,d])=>!own(id)&&d.a>=19&&d.y>=2&&WORKS[t].some(([k])=>suits(SER[k],d,0)>=0)).sort((a,b)=>b[1].a-a[1].a||a[1].sk-b[1].sk)[0];if(!x)continue;left.push(x);delete D[x[0]];const k=BY[x[1].k],n=this.spawn(x[1].k,x[1].g,true);n.sk=r1(n.sk-2)}
    this.others(left,own,R);
    for(const id in D){const d=D[id],k=K0[id];if(k&&k!==d.k){d.nw=[W.s+1,d.k==='gp'?'gp':SER[d.k]?'side':'up'];if((this.c.S.td?.d||[]).some(x=>x.cl===d.k&&x.u.includes(id)))d.nw[2]=1}else if(d.nw&&d.nw[0]<W.s)delete d.nw}
    for(const id in D){const d=D[id];delete d.nt;if(ORDERS[d.k]!=null&&d.k!=='gp'&&d.tm?.[0]===W.s&&d.tm[1]===d.k+d.g&&!d.sg&&sacked(this,id)){sackedOut(this,id,d.k+d.g+'/'+d.tm[2]);d.nt=d.tm[2];delete d.tm}}
    W.s++;W.r=0;W.ap=[];for(const id in D)if(D[id].new<W.s)delete D[id].new}
  // the end of the season in the other series: who stops, and who of the drivers without a seat finds one there
  move(id,d,t,key,team){const F=this.S.fac||(this.S.fac=[]);F.push([this.S.s+1,t,id,d.f+' '+d.l,d.k,key,team]);if(F.length>30)F.shift()}
  others(left,own,R){const W=this.S,D=W.d,H=(id,k)=>hash(`${id}/${k}/${W.s}`)%1000/1000,sit=(id,d,k,g,t)=>{D[id]=d;if(!SER[d.k])d.ex=d.k;const keep=d.pr;this.join(d,k.key,g);d.t=t;d.ok=null;if(!k.women)d.pr=null;else{d.pr=keep;d.w=(d.w||0)}d.new=W.s+1;delete d.c};
    const seats=[];for(const k of SERIES)k.groups.forEach((_,g)=>{const F=this.field(k.key,g),n=k.size,hold=[];for(const[id,d]of F){if(d.new===W.s+1)continue;if(k.women)d.w=(d.w||0)+1;const old=d.a>k.max||k.stay&&d.w>=k.stay,weak=d.q>n*.62&&R()<k.open*2||R()<k.open*.12;if(old||weak&&!own(id)){delete D[id];if(!old||k.women)left.push([id,d])}else{if(d.fa!=null&&d.q>n*.8&&!own(id))delete d.fa;hold.push(d)}}
      const cars=k.pair?n/2:k.teams.length,cnt=Array(cars).fill(0),per=k.pair?2:Math.ceil(n/cars);for(const d of hold)if(d.t!=null&&d.t<cars)cnt[d.t]++;let m=n-hold.length;for(let i=0;m>0;i=(i+1)%cars)if(cnt[i]<per||hold.length+seats.length>1e4){cnt[i]++;m--;seats.push({k,g,t:i})}});
    // the factories first: each places up to two of its own in its works teams. If a car there is full, a slower driver without a factory contract makes room
    WORKS.forEach((L,h)=>{let n=0;const C=left.filter(([id,d,to])=>!D[id]&&this.house(d)===h&&(!to||L.some(w=>w[0]===to))).sort((a,b)=>(b[1].fo||0)-(a[1].fo||0)||own(b[0])-own(a[0])||b[1].sk-a[1].sk);
      for(const[id,d,to]of C){if(n>1&&!d.fo)break;const best=L.filter(([k])=>(!to||k===to)&&(k!==d.k||own(id)||d.fo)&&(d.fo||suits(SER[k],d,0)>=0)).sort((a,b)=>suits(SER[b[0]],d,H(id,b[0]))-suits(SER[a[0]],d,H(id,a[0])));
        for(const[k,i]of best){let s=seats.findIndex(s=>s.k.key===k&&s.g===0&&s.t===i);if(s<0){const o=this.field(k,0).filter(([q,x])=>x.t===i&&(x.fa==null||d.fo)&&!own(q)&&x.new!==W.s+1&&(x.sk<d.sk||d.fo)).sort((a,b)=>a[1].sk-b[1].sk)[0];if(!o)continue;delete D[o[0]];left.push(o);seats.push({k:SER[k],g:0,t:i});s=seats.length-1}
          const q=seats.splice(s,1)[0],was={...d};sit(id,d,q.k,0,q.t);d.fa=h;delete d.lt;delete d.fo;if(was.fa!==h||was.k!==k)this.move(id,was,h,k,q.t);if(own(id)&&was.k!==k)this.c.ag.write(id,`${GP[h].name} has a seat in ${SER[k].groups[0].split(',')[0]} with ${SER[k].teams[q.t]} and keeps the contract`,'good',null);n++;break}}});
    for(const[,d]of left)delete d.fo;for(const[,d]of left)if(d.fa!=null&&d.new!==W.s+1)delete d.fa;
    // the agency's drivers and the fastest choose first
    left.sort((a,b)=>own(b[0])-own(a[0])||(b[1].k==='gp')-(a[1].k==='gp')||b[1].sk-a[1].sk);for(const[id,d,to]of left){if(D[id])continue;let b=-1,v=.45;seats.forEach((s,i)=>{const x=to?(s.k.key===to?9:0)+suits(s.k,d,0)*.01-(s.g?.5:0):suits(s.k,d,H(id,s.k.key))-(s.g?(d.sk>=82?.3:-.1):0);if(x>v&&(d.k!==s.k.key||own(id))){v=x;b=i}});if(b<0&&own(id)&&seats.length)b=seats.findIndex(s=>!s.k.women);if(b<0)continue;const s=seats.splice(b,1)[0];sit(id,d,s.k,s.g,s.t)}
    for(const s of seats){const d=this.spawn(s.k.key,s.g,true);d.t=s.t;d.new=W.s+1;if(s.k.key==='end'&&s.g)d.sk=r1(d.sk-3)}
    // every Grand Prix team backs one car of the women's series
    of_(D,'aur').sort((a,b)=>b[1].sk-a[1].sk).forEach(([,d],i)=>{d.b=i<10?(i*7+W.s)%10:null});this.hire()}
  // ---- the same shape as a kart entry, for the agency (days.js)
  has(uid){return!!this.S?.d[uid]}
  entry(uid){const d=this.S?.d[uid];if(!d)return null;const k=BY[d.k],T=d.p,st=this.c.ag?.S?.m[uid]?.st;return{uid,cars:true,cls:k,league:d.k+d.g,status:'t',program:d.pr,num:d.num??(hash(uid)%89+10),code:d.l.slice(0,3).toUpperCase(),team:{name:this.team(d)},driver:{first:d.f,last:d.l,nation:d.n,age:d.a,stats:st||flat(d.sk)},grades:T.map(p=>r1(cl(6.1+(this.want(uid,d)/(k.pair?2:1)-p)/this.size(uid)*5+(1-p/this.size(uid))*.8+(p<=3?.8:0),1,10))),pos:T,pens:[],podiums:T.filter(p=>p<=3).length,wins:T.filter(p=>p===1).length,starts:T.length,points:this.points(d)}}
  want(uid,d){const F=this.field(d.k,d.g).map(x=>x[1].sk).sort((a,b)=>b-a);return F.filter(x=>x>d.sk).length+1}
  size(uid){const k=BY[this.S.d[uid].k];return k.pair?k.size/2:k.size}
  level(uid){return BY[this.S.d[uid].k].sk}
  track(uid,r){const d=this.S.d[uid];if(d.k==='nat')return'c'+natPlace(d.g,r,this.S.s);return'c'+carPlace(this.c.S.seed,d.k,d.g,r,this.S.s)}
  // what the screens show about a driver's licence
  card(uid){const d=this.S?.d[uid];if(!d)return null;const L=this.licence(d),n=CLASSES[AT[d.k]+1];return{cls:BY[d.k].name,group:BY[d.k].groups[d.g],top:L.top?.name,points:L.points,next:n?{name:n.name,age:n.age,need:n.need,cars:n.cars,okAge:d.a+1>=n.age,okPts:L.points>=n.need,okCars:d.cs+1>=n.cars}:null,rank:d.p.length?this.rank(uid):null,h:d.h.slice().reverse().map(([s,k,q])=>({season:s,cls:BY[k].name,pos:q}))}}
  rulings(n=20){return(this.S?.rule||[]).slice(-n).reverse().map(x=>({...x,what:WHAT[x.kind],out:OUT[x.res],program:this.c.programs[x.p].name,mine:!!this.c.ag?.has(x.id)}))}
  open(){return(this.S?.ap||[]).map(a=>{const d=this.S.d[a.id];return{...a,name:d.f+' '+d.l,age:d.a,cls:BY[d.k].name,what:WHAT[a.kind],program:this.c.programs[a.p].name,mine:!!this.c.ag?.has(a.id)}})}
}
const of_=(D,k)=>Object.entries(D).filter(([,d])=>d.k===k);
const mod=(a,b)=>(a%b+b)%b,flat=sk=>new Proxy({},{get:(_,k)=>typeof k==='string'?Math.round(sk):undefined});
// what a test day in the next class is worth when the seats are given out
const tst=(d,s,key)=>d.ts&&d.ts[0]===s&&d.ts[1]===key?{sign:24,touch:4,no:-3}[d.ts[3]]:0;
const val=(d,t)=>sum(d.lp)+d.sk*.9-(d.q||30)*.8+(t!=null&&d.pr===t?25:0)+(d.pr!=null?5:0)+(t!=null&&d.rk&&d.rk[1]===t?d.rk[2]==='seat'?14:5:0);
