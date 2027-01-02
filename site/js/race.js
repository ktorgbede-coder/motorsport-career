// Race simulation: fourteen drivers racing each other through the physics in physics.js. Runs without any graphics.
// Each driver only has a steering wheel and two pedals; nothing here moves a kart directly, and nobody gets catch-up help:
// packs form because a kart in the tow has less drag and because following the kart ahead costs nothing in the corners.
import {CS} from './carclass.js';
import {track as T,HALF} from './track.js';
import {KERBS,PIT,POSTS,BIG,RUN,STREET} from './surface.js';import {carBrain,LEN as CLEN} from './carbrain.js';import {formUp} from './formup.js';import {Ride} from './scooter.js';
import {pitRace,bend} from './pitstop.js';import {pitWalls,NATIONAL} from './pitwall.js';import {fit,TY,STINT} from './tyres.js';import {tyreStops} from './tyrestop.js';import {safety} from './safety.js';
import {decide,classify} from './stewards.js';import {styleOf,slipsOf,rungOfKey} from './style.js';
import {choose,fxOf,model} from './gpconcept.js';import {Wall2} from './grandprix.js';import {LOOK as GPL} from './gpteams.js';
import {charge,banked,Body,collide,HIT,LINES,WALLD,groundOff,profile,muRoad,H,M,G,CGZ,WB,AP,BRK,GEARS,KZ,CAR,RF,RR} from './physics.js';
// ---- from here: blocked.js, with names of its own
const {blocking}=(()=>{
// Held up in qualifying: the team of the car on the fast lap reports it, the stewards look at it after the flag and may move the offender back on the grid.
// As in real single-seater racing the penalty is places on the grid, usually three, because a qualifying session has no race time to add seconds to.
// Pure logic, mixed into Race by race.js next to pitwall.js.
//   w.bk      Map id -> {lost, aside, t}: seconds this car lost behind somebody on a slow lap, and how much of that time the other one was off the line
//   race.claims [{id: offender, other: victim, lap, t, lost, moved, warned, hit, own}]   own: seen by race control, nobody had to report it
//   race.blocks() -> [{...claim, places, res: 'grid'|'warn'|'none'}]   race.gridAfter() -> the cars in the order of the grid, after the penalties
const cl=(x,a,b)=>x<a?a:x>b?b:x,hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
const KEEP=.9,BACK=3,HARD=5;                                      // seconds that are worth a report, places for blocking, places when it ended in a crash or happened again
const blocking={
  // called by the driver's brain while a fast lap loses time behind car o
  qHeld(k,o,s){if(o.stage==='fly'||o.out||o.rail||o.spin)return;const w=k.wall,M=w.bk||(w.bk=new Map());let b=M.get(o.id);if(!b)M.set(o.id,b={lost:0,aside:0,warned:false});b.lost+=s;if(o.asd)b.aside+=s;if(this.t-(o.wall?.warnT??-99)<20)b.warned=true},
  // a fast car and a slow one have touched
  qTouch(a,b,force){if(!this.qs||force<3)return;const p=x=>x.wall?.phase==='push',k=p(a)?a:p(b)?b:null,o=k===a?b:a;if(!k||p(o)||o.rail||k.rail)return;const w=k.wall,M=w.bk||(w.bk=new Map());let x=M.get(o.id);if(!x)M.set(o.id,x={lost:0,aside:0,warned:false});x.hit=Math.max(x.hit||0,force);
    // off the line: at the edge of the road or beyond. Then the fast one was the careless one
    x.edge=!!o.asd&&Math.abs(o.b.d)>3.4;this.qReport(k)},
  // the lap is over, given up or ruined: does the team go to the stewards?
  qReport(k){const w=k.wall,M=w.bk;w.bk=null;if(!M)return;let id=null,b=null;for(const[i,x]of M)if(!b||x.lost+(x.hit?9:0)>b.lost+(b.hit?9:0)){id=i;b=x}if(!b||!(b.hit&&!b.edge)&&b.lost<KEEP)return;
    const C=this.claims||(this.claims=[]);if(C.some(c=>c.id===id&&c.other===k.id&&c.lap===k.lap))return;
    const own=!!b.hit||b.lost>1.6;if(!own&&hash(this.seed+'/'+k.id+'/'+k.lap+'/claim')>.45+.5*w.wq)return;                                    // a weaker pit wall lets it pass
    C.push({id,other:k.id,lap:k.lap,t:this.t,lost:b.lost,moved:b.lost>0?cl(b.aside/b.lost,0,1):0,warned:b.warned,hit:b.hit||0,edge:!!b.edge,own});this.ev('claim',k.id,id,{lost:b.lost,hit:!!b.hit,own});this.say(k,b.hit?'crashed':'report','wall',id,{x:this.karts.find(x=>x.id===id)?.drv.last||'that car'})},
  // after the flag. The later cases of a driver weigh more than the first one
  blocks(){if(this.ruled_&&this.ruled_.n===(this.claims||[]).length)return this.ruled_.R;const seen={},R=[];
    for(const c of(this.claims||[]).slice().sort((a,b)=>a.t-b.t)){const again=seen[c.id]||0;let v=c.hit?(c.edge?.2:1.0):.50*c.lost-.40*c.moved+(c.warned?.12:0);v+=.35*again+.24*(hash(this.seed+'/'+c.id+'/'+c.other+'/'+c.lap)-.5);
      const res=v>=.80?'grid':v>=.52?'warn':'none',places=res==='grid'?(c.hit&&!c.edge||again?HARD:BACK):0;if(res!=='none')seen[c.id]=again+1;R.push({...c,res,places})}
    this.ruled_={n:(this.claims||[]).length,R};return R},
  gridAfter(){const P={};for(const b of this.blocks())if(b.places)P[b.id]=Math.min(10,(P[b.id]||0)+b.places);const n=this.order.length,G=Array(n).fill(null),rest=[];
    // everybody with a penalty takes the place he qualified in plus the penalty; the others fill the free places in their order
    this.order.forEach((k,i)=>{if(!P[k.id])return rest.push(k);let j=Math.min(n-1,i+P[k.id]);while(j<n&&G[j])j++;if(j>=n){j=n-1;while(G[j])j--}G[j]=k});for(let j=0;j<n;j++)G[j]||=rest.shift();return G}};
return{blocking}})();
// ---- end of blocked.js
export function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

const cl=(x,a,b)=>x<a?a:x>b?b:x;
// ---- drivers and their stats ----------------------------------------------------------------------------------------
// Everything listed here changes what the driver does in the simulation (test/physics.mjs --stats measures each one).
export const STATS=[
 {key:'qualifying',label:'Qualifying',group:'Speed',kind:'skill',hint:'One perfect lap on an empty track: decides the starting place'},
 {key:'racePace',label:'Race pace',group:'Speed',kind:'skill',hint:'Speed kept up lap after lap in the race'},
 {key:'braking',label:'Braking',group:'Speed',kind:'skill',hint:'Brakes later and closer to the limit'},
 {key:'cornering',label:'Cornering',group:'Speed',kind:'skill',hint:'Carries more speed through the middle of a corner and hits the same line every lap'},
 {key:'traction',label:'Exits',group:'Speed',kind:'skill',hint:'Gets back on the throttle earlier out of corners'},
 {key:'overtaking',label:'Overtaking',group:'Racecraft',kind:'skill',hint:'Picks the right moment and finishes the move'},
 {key:'defending',label:'Defending',group:'Racecraft',kind:'skill',hint:'Covers the inside in time and makes the kart behind wait'},
 {key:'starts',label:'Starts',group:'Racecraft',kind:'skill',hint:'Reacts faster when the lights go out and launches better'},
 {key:'awareness',label:'Awareness',group:'Racecraft',kind:'skill',hint:'Reads the traffic: stays in the tow, leaves room, sees trouble early'},
 {key:'aggression',label:'Aggression',group:'Racecraft',kind:'style',hint:'Tries more moves and takes smaller gaps, which also means more contact'},
 {key:'wet',label:'Rain',group:'Car feel',kind:'skill',hint:'Finds grip on a wet track'},
 {key:'tyres',label:'Tyre care',group:'Car feel',kind:'skill',hint:'Wears the tyres less, so the last laps stay fast'},
 {key:'adaptability',label:'Adaptability',group:'Car feel',kind:'skill',hint:'Up to speed in the first laps instead of the third or fourth'},
 {key:'consistency',label:'Consistency',group:'Mind and body',kind:'skill',hint:'Lap times that hardly vary'},
 {key:'composure',label:'Composure',group:'Mind and body',kind:'skill',hint:'Makes fewer mistakes when leading, when chased and on the last laps'},
 {key:'experience',label:'Experience',group:'Mind and body',kind:'skill',hint:'Makes fewer mistakes of any kind and judges risk better'},
 {key:'fitness',label:'Fitness',group:'Mind and body',kind:'skill',hint:'Does not tire and slow down in the second half of the race'},
 {key:'weight',label:'Weight',group:'Mind and body',kind:'physical',hint:'In kg. Light drivers carry ballast. Above 52 kg in a junior kart, 66 kg in KZ and 71 kg in KZ2 the kart is over the minimum and accelerates a little less'},
 {key:'momentum',label:'Momentum',group:'Form',kind:'live',hint:'Rises with passes and clean fast laps, falls with mistakes and lost places; adds or takes a little confidence'}];
const KEY=STATS.map(s=>s.key);
// pace, craft, cons, brave: older summary fields, derived from the stats below.
// potential: hidden, does nothing in the simulation and is not in STATS. It waits for trainers and driver development.
//                    first    last      code num age  qua pac bra cor exi ove def sta awa agg wet tyr ada con com exp fit kg mom  potential
export const DRIVERS=[
 ['Mateo','Varga','VAR',7,14,                          88,84,86,82,80,84,74,82,76,78,70,72,80,76,78,74,80,49,54, 90],   // complete front runner
 ['Isla','Brandt','BRA',22,13,                         78,86,80,85,82,91,82,74,90,62,78,84,76,84,85,70,82,44,52, 95],   // starts mid-pack, comes forward
 ['Kofi','Mensah','MEN',11,14,                         90,79,92,80,76,79,68,90,60,93,64,58,86,64,60,66,84,53,50, 88],   // the wild one
 ['Luca','Ferrante','FER',46,15,                       80,85,78,83,84,80,88,72,89,48,80,90,70,90,92,93,76,56,50, 78],   // the calm veteran
 ['Noah','Lindqvist','LIN',3,13,                       75,80,74,79,81,74,72,70,78,58,95,80,82,78,74,62,74,43,48, 87],   // rain specialist
 ['Amara','Diallo','DIA',18,14,                        92,78,85,88,78,76,70,84,70,74,72,60,90,70,66,72,64,47,52, 86],   // qualifier who fades
 ['Théo','Marchand','MAR',29,15,                       74,80,75,77,80,82,92,68,86,54,84,78,66,86,88,88,80,58,48, 72],   // hard to pass
 ['Ryo','Takeda','TAK',55,14,                          84,87,77,89,85,68,74,66,80,42,76,93,72,95,80,76,88,45,50, 84],   // the metronome
 ['Oscar','Whitlock','WHI',8,13,                       76,76,84,74,75,77,64,92,62,84,66,64,84,68,62,56,72,50,50, 82],   // rocket starts
 ['Sofia','Reyes','REY',33,14,                         82,82,82,80,83,84,78,78,83,70,88,76,78,80,82,75,83,46,52, 85],   // good at everything
 ['Jonas','Keller','KEL',64,15,                        73,81,72,78,79,72,86,64,84,45,82,88,62,88,90,90,92,59,46, 70],   // slow starter, strong finish
 ['Arjun','Nair','NAI',21,13,                          86,77,83,84,74,78,66,80,68,76,60,66,88,66,68,58,70,42,50, 91],   // raw talent
 ['Finn','O’Dowd','ODO',99,14,                         72,79,88,75,78,89,76,86,72,90,86,62,76,65,72,73,86,54,50, 80],   // slow on Saturday, fights on Sunday
 ['Emil','Novak','NOV',5,13,                           77,75,76,76,86,70,69,76,74,60,74,82,74,79,70,60,68,41,48, 89]    // great exits, still learning
].map(d=>{const stats={};KEY.forEach((k,i)=>stats[k]=d[5+i]);const s=stats;
  return{first:d[0],last:d[1],code:d[2],num:d[3],age:d[4],pace:Math.round((s.racePace*2+s.qualifying+s.cornering)/4),craft:Math.round((s.overtaking+s.defending+s.awareness)/3),cons:s.consistency,brave:Math.round((s.braking+s.aggression)/2),stats,potential:d[5+KEY.length]}});
DRIVERS.forEach((d,i)=>d.uid='veltro-'+i);
// a full entry list: the fourteen above first, then more drivers made from the seed. The career file passes its own entries instead.
const FN='Bruno Elsa Tobias Nadia Felix Petra Anders Livia Hugo Marisol Kenji Freja Dario Selma Rafael Ingrid Milan Zoya Casper Leila Stefan Mirela Joao Astrid Omar Talia Viktor Noemi Eamon Yuki'.split(' '),
  LN='Aldane Borgesen Castellin Dravik Eskelund Farrant Grimaldo Hovland Ivarsen Jorvik Karvonen Lisowe Marchetto Nordahl Ostrava Pellerin Quintrell Rosvall Santorre Tavener Ulstrup Valcourt Westbrook Yarrow Zambrini Ackerby Brandvold Corvell Deschain Elwood Fenwick Garnier Hestrand Isaksen'.split(' ');
export function makeField(n=34,seed=1){const F=DRIVERS.slice(0,n),R=rng(seed*104729+77),nums=new Set(DRIVERS.map(d=>d.num)),codes=new Set(DRIVERS.map(d=>d.code)),used=new Set(DRIVERS.map(d=>d.last)),bell=()=>(R()+R()+R()-1.5)/1.5;
  for(let i=F.length;i<n;i++){let l=Math.floor(R()*LN.length);while(used.has(LN[l%LN.length])&&used.size<LN.length+14)l++;const last=LN[l%LN.length];used.add(last);
    let c=last.slice(0,3).toUpperCase(),q=3;while(codes.has(c))c=(last.slice(0,2)+(last[q++]||String(i%10))).toUpperCase();codes.add(c);let num=2+Math.floor(R()*97);while(nums.has(num))num=num%98+2;nums.add(num);
    const own=74+bell()*9,stats={};for(const t of STATS)stats[t.key]=Math.round(t.kind==='physical'?50+bell()*7:t.kind==='style'?cl(66+bell()*22,30,96):t.kind==='live'?50:cl(own+bell()*11,35,96));
    F.push({first:FN[Math.floor(R()*FN.length)],last,code:c,num,age:12+Math.floor(R()*4),pace:Math.round((stats.racePace*2+stats.qualifying+stats.cornering)/4),craft:Math.round((stats.overtaking+stats.defending+stats.awareness)/3),cons:stats.consistency,brave:Math.round((stats.braking+stats.aggression)/2),stats,potential:Math.round(cl(own+4+R()*14,40,99)),uid:'field-'+seed+'-'+i})}
  // without a career (tests, direct links): the ten Grand Prix teams with two cars each
  if(CS.key==='gp'){const des=choose(seed,0,null);return F.map((d,i)=>{const t=(i>>1)%10,L=GPL[t],col=[L.a,L.b,L.c];return{...d,cls:'car',tier:'gp',team:{name:L.name,a:L.a,b:L.b},fx:fxOf(des[t].c),gear:{level:3,col,suit:L.a,team:L.name,sponsor:[],pat:0,badge:null,wear:.05,gp:t,concept:model(des[t].c),flake:L.flake??.2}}})}
  return F}
export const WT={qualifying:1.2,racePace:1.8,braking:1,cornering:1,traction:1,overtaking:1.2,defending:.7,starts:.6,awareness:.8,wet:.5,tyres:.6,adaptability:.4,consistency:.9,composure:.7,experience:.8,fitness:.5};
export const OVERALL=d=>{const s=d.stats||d;let a=0,b=0;for(const k in WT){a+=WT[k]*(s[k]??75);b+=WT[k]}return Math.round(a/b)};
export const LAPS=6;
// distance of a starting place from the line: two staggered columns, 4.3 m from one row to the next
export const GRID=CAR?p=>-9-p*8:p=>-6-p*2.15,LANE0=CAR?3:1.9;   // cars: 8 m from one place to the next

const N=T.N,L=T.L,DS=T.ds,wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI)),near=x=>x-L*Math.round(x/L);
const at=(a,s)=>{const f=((s%L+L)%L)/DS,i=Math.floor(f)%N,t=f-Math.floor(f);return a[i]+(a[(i+1)%N]-a[i])*t};
const FS=M*G*CGZ/WB/2,RS=M*G*(WB-CGZ)/WB/2,STEP=4,ADT=STEP*H,LEN=CAR?CLEN:1.86,GAPQ=10,EDGE=HALF-.70,BROAD=cl((HALF-5.2)/1.2,0,1);   // drivers think at 60 Hz; BROAD: 1 where three karts fit side by side with room to spare
// how hungry the drivers are, most of all in the first lap and the last two (in between they sit in the tow and get away together): outside karts hang on, attacks begin in the first corner, covered karts are tried round the outside, a lost place is fought for at once
const X1=.010,X2=3,X3=.25,X4=.5,X5=1,X6=.9,X7=.25,X8=1.2;const QP=globalThis.XP??.0012,QO=globalThis.XO??1.5;
const E0=LINES[0].E,E1=LINES[1].E,E2=LINES[2].E,K1=LINES[1].K,SEP=1.84;                            // SEP: room left between two karts side by side
const WX=CAR?[.07,.9,.03]:[-.03,-.06,.03];                                                                              // rain: following gap in s and m, grip read from the kart ahead
const PREP=.001;                                                                                         // how well the kart is prepared: drv.prep -0.7 (worn) .. 0 (normal) .. 1 (factory)
const BX=2.8;                                                                                          // same lane within this many metres counts as blocked
// how much a corner invites a pass around the outside: a fast one, or one with the next corner the other way, where the outside becomes the inside
const outer=(Z,V)=>{if(Z.out==null){const j=Z.j??Z.i,fast=cl((V[j]-14)/12,0,1);let sw=0;for(let x=12;x<80;x+=3){const c=at(K1,j*DS+x)*Z.s;if(c<-.02){sw=1-x/140;break}}Z.out=fast+sw}return Z.out};
const LOOK=[.45,.9,1.35],HUNT=.75,PATH=[LINES[0],LINES[1],LINES[2]];
// exits where the kerb and the painted strip invite a driver to run wide: [first node, last node, side]
const WIDE=KERBS.filter(k=>k[3]==='exit'&&!KERBS.some(q=>q[3]==='apex'&&q[2]===k[2]&&((q[0]-k[0]+2*N)%N)*DS<(CAR?150:72))&&!(T.LEVEL&&T.LEVEL.some((x,i)=>x&&((i-k[0]+2*N)%N)*DS<60))).map(k=>[k[0]%N,(k[0]+k[1]-20)%N,k[2]]),wideAt=new Int8Array(N).fill(-1);WIDE.forEach((w,q)=>{for(let i=-Math.round(17/DS);i<0;i++)wideAt[(w[0]+i+N)%N]=q});
// pit lane: speed a kart can carry at each point, from its curvature. Karts in the lane follow it as if on a rail, everything else drives.
const LANEV=CAR?16.7:11.1,laneOf=(A,l0=0)=>{const n=A.length,k=new Float32Array(n),v=new Float32Array(n);for(let i=0;i<n;i++){const a=A[Math.max(0,i-2)],b=A[Math.min(n-1,i+2)];k[i]=wrap(b.h-a.h)/Math.max(.1,b.l-a.l);v[i]=Math.min(LANEV,Math.sqrt(4.6/Math.max(.01,Math.abs(k[i]))))}for(let i=n-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*2.6*(A[i+1].l-A[i].l)));return{A,k,v,l0,L:A[n-1].l+l0}};
const LANE={out:laneOf(PIT.out),in:laneOf(PIT.in),thru:PIT.thru&&laneOf(PIT.thru)},SEC=[L/3,2*L/3,L];
const cache=new Map();                                                                            // speed profiles depend only on the weather
function weatherData(wet){const key=wet.toFixed(3);let w=cache.get(key);if(w)return w;
  const g=(CAR?1.47*(CS.gk||1):1.80)*muRoad(wet)/muRoad(0)*(1-.02*wet),bk=BRK.bk*muRoad(wet)/muRoad(0);let cut=0;if(CAR&&CS.el)for(let j=0;j<3;j++)cut=charge(profile(PATH[1],g,bk).real).cut;const P=PATH.map(l=>profile(l,g,bk)),V=P[1].V,R=P[1].real;
  // passing zones: where the ideal line has to lose a lot of speed. zn: metres to the next one, zi: its number, ins: inside, ap: metres to the slowest point
  const Z=[];for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N;if(R[i]>=R[a]&&R[i]>R[b]){let j=i,q=i,c=0;while(R[q]<R[j]+(CAR?7:3.5)&&c++<(CAR?420:240)){q=(q+1)%N;if(R[q]<R[j])j=q}c=(j-i+N)%N;if(R[i]-R[j]>(CAR?6.5:5)&&!Z.some(z=>(i-z.i+N)%N<=(z.j-z.i+N)%N))Z.push({i,j,c:c*DS,s:K1[j]>0?1:-1,hard:0})}}   // a corner with two apexes is one zone
  // how hard a corner is to attack: little room to draw alongside before it, or a line that already covers the inside
  Z.forEach((z,q)=>{const run=((z.i-Z[(q+Z.length-1)%Z.length].j+N)%N)*DS;z.hard=cl(CAR?(200-run)/140:(62-run)/26,0,1.5)+cl((z.s*E1[z.i]-1.45)*2.4,0,1.5);z.arm=BANKED?(Math.abs(T.BANK[z.j])>.03&&run>60?1:-1):0;if(z.arm>0)z.hard*=.3;if(globalThis.ZD)console.log(Math.round(z.i*DS),Math.round(z.j*DS),run.toFixed(0),z.hard.toFixed(2),z.arm)});
  const zn=new Float32Array(N),zi=new Int8Array(N),past=new Float32Array(N),nb=new Float32Array(N);
  for(let i=0;i<N;i++){let bd=1e9,bz=0,pd=1e9;Z.forEach((z,q)=>{const d=((z.i-i+N)%N)*DS;if(d<bd){bd=d;bz=q}const e=((i-z.j+N)%N)*DS;if(e<pd)pd=e});zn[i]=bd;zi[i]=bz;past[i]=pd}
  {let d=0;for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--){const n=(i+1)%N;d+=DS;if(V[n]<V[i]-.13)d=0;nb[i]=d}}
  w={P,V,cut,Z,zn,zi,past,nb,wetT:P[1].time*1.088};cache.set(key,w);return w}

const CLR=CAR?2.6:1.5,K0=r=>r.karts,mw=x=>wrap(x);
/* After a retirement: the driver sits a moment, climbs out, walks behind the barrier. Two marshals come from the nearest free post, one shows the yellow flag, then they push the kart
   to the barrier, lift it over and go home. Everything moves by simple rules on the race's own clock, so the same race always looks the same. No drawing here.
   On circuits for cars a driver far from the pits is fetched by a marshal on a scooter: k.rec.ride, see scooter.js.
   k.rec: phase (driver) sit climb walk safe; p 0..1 through the phase; t seconds in it; side 1 left -1 right of the road; driver and crew[2] {x,z,yaw,v,act}; kart.lift 0..1; work (crew) wait come push lift home done */
// foam blocks stand in front of the tyres outside the heavy braking zones: the wall is thicker there
const foam=(i,side)=>BIG.some(c=>c.s===-side&&(i-c.a+Math.round(11/DS)+2*N)%N<=Math.round(39/DS));
class Recovery{
  constructor(R,k){const b=k.b,q=R.R3;this.k=k;this.phase='sit';this.p=0;this.t=0;this.work='wait';this.wt=0;this.kart={lift:0};this.sitT=2+q()*2;this.age=0;this.post=-1;this.zone=null;this.slow=0;
    const E=this.exit=this.plan(b);this.side=E.side;const c=k.pass=Math.abs(b.d)<1.2?-(k.side0||E.side):b.d>0?-1:1;
    const lx=Math.cos(b.yaw),lz=-Math.sin(b.yaw),o=T.pos(b.dist,0,{}),out=(lx*Math.cos(o.h)-lz*Math.sin(o.h))*E.side>=0?1:-1;this.hop=[lx*out,lz*out];
    this.driver={x:b.x,z:b.z,yaw:b.yaw,v:0,act:'idle',hold:0};this.crew=[];this.home=null;   // the crew appears at its post when it is sent
    if(CAR)this.ride=new Ride(R,this,()=>R.recs.filter(o=>o!==k&&o.rec&&o.rec.side===E.side).map(o=>o.rec.exit.s));   // too far to walk: a marshal fetches him with the scooter
    this.goal=this.spot(E,this.ride?.p?3.2*this.ride.g:3.2);this.path=E.path.slice();R.ev('yellow',null,null,{zone:this.zone={s0:mod2(b.s-(CAR?180:75)),s1:mod2(b.s+8),len:CAR?188:83},s0:mod2(b.s-(CAR?180:75)),s1:mod2(b.s+8),kart:k.id});R.zones.push(this.zone)}
  // where the kart leaves the circuit: over the barrier on the nearest side that has open ground behind it, never into the pit lane, along the edge first if there is a wall in the way
  plan(b){let best=null,o={};for(let off=0;off<=110;off+=off<12?3:7)for(const g of off?[1,-1]:[1])for(const side of[1,-1]){const s=b.dist+off*g,i=mod2n(s),w=WALLD[side>0?0:1][i],d=Math.max(w+(CAR?3.6:1.9)+(foam(i,side)&&w>HALF+RUN-1.2?1.4:0),STREET?0:HALF+RUN-1.2);T.pos(s,side*d,o);const x=o.x,z=o.z,free=T.dist(x,z);if(STREET&&free<d-1.5)continue;if(z<T.z0-HALF&&(CAR?x>-450&&x<310:x>-90&&x<62))continue;if(T.LEVEL[i]||w<HALF+4)continue;
      const along=off>0,cross=b.d*side<-.8?18+7*Math.abs(b.d):0,c=(d-b.d*side)+off*1.35+cross+Math.max(0,Math.min(d,HALF+RUN-.1)-free)*9;if(!best||c<best.c)best={c,side,s,d,w,x,z,off:off*g}}
    if(!best){const side=b.d>0?1:-1;T.pos(b.dist,side*(HALF+3),o);best={c:0,side,s:b.dist,d:HALF+3,w:HALF+2,x:o.x,z:o.z,off:0}}
    const P=[],e=HALF+1.35;if(Math.abs(best.off)>13){const n=Math.ceil(Math.abs(best.off)/4),tight=j=>Math.min(e,WALLD[best.side>0?0:1][mod2n(j)]-.45);for(let q=0;q<=n;q++){const s=b.dist+best.off*q/n,d=Math.max(tight(s),0);if(q===0&&Math.abs(b.d)>d)continue;T.pos(s,best.side*d,o);P.push([o.x,o.z])}}
    T.pos(best.s,best.side*Math.max(HALF+1.6,best.w-1),o);best.bar=[o.x,o.z];P.push(best.bar);best.path=P;return best}
  spot(E,along){const o={};for(const a of[along,-along,along*2,0]){T.pos(E.s+a,E.side*(E.d+1.1),o);if(T.dist(o.x,o.z)>HALF+4)return[o.x,o.z]}return[E.x,E.z]}
  // the way for the crew: straight there if no road lies between, else round the outside of the same side, else across the road (dear: they have to wait for a gap)
  route(p,x,z,s1){const d=Math.hypot(p[0]-x,p[1]-z);if(!crosses(p[0],p[1],x,z))return{c:d,w:[]};
    if(p[3]===this.side){let g=s1-p[2]*DS;g-=L*Math.round(g/L);if(Math.abs(g)<170){const n=Math.max(1,Math.round(Math.abs(g)/6)),w=[],o={};let c=6,px=p[0],pz=p[1],ok=true;for(let q=0;q<=n&&ok;q++){const s=p[2]*DS+g*q/n;if(!STREET&&WALLD[p[3]>0?0:1][mod2n(s)]<HALF+3)ok=false;T.pos(s,p[3]*(STREET?STREET[p[3]>0?0:1][mod2n(s)]+1.7:HALF+4.2),o);if(T.dist(o.x,o.z)<HALF+2.4)ok=false;c+=Math.hypot(o.x-px,o.z-pz);px=o.x;pz=o.z;w.push([px,pz])}if(ok)return{c,w}}}
    return{c:d+95,w:[]}}
  near(x,z,free,R){let b=-1,bd=1e9;POSTS.forEach((p,i)=>{if(free&&R.posts[i]||Math.hypot(p[0]-x,p[1]-z)>230)return;const e=this.route(p,x,z,this.k.b.dist);if(e.c<bd){bd=e.c;b=i;this.way=e.w}});return b}
  // would somebody standing here be too near a moving kart within the next seconds?
  danger(R,x,z,sec,rad){for(const o of R.karts){const b=o.b;if(o===this.k||o.park||o.stage==='parked')continue;const v2=b.vx*b.vx+b.vz*b.vz;const dx=x-b.x,dz=z-b.z;if(v2<1){if(!o.out&&o.still<2.5&&R.t>5&&dx*dx+dz*dz<(rad+1.6)**2)return true;continue}if(dx*dx+dz*dz>3600)continue;const q=cl((dx*b.vx+dz*b.vz)/v2,0,sec);if((dx-b.vx*q)**2+(dz-b.vz*q)**2<rad*rad)return true}return false}
  // is the road here free for long enough to cross it?
  gap(R,x,z,sec,ex=4){const s=T.nearest(x,z)*DS;for(const o of R.karts){const b=o.b;if(o===this.k||o.park||o.rail||o.still>2.5)continue;const g=((s-b.s)%L+L)%L;if(g<(Math.max(b.vf,3)+ex)*sec+4||g>L-10)return false}return true}
  // walk or run towards a place, looking before stepping on to the road and stopping for whatever comes
  go(R,m,x,z,sp,dt,own){if(m.hold>0)m.hold-=dt;if(m.cr&&Math.hypot(m.cr[0]-m.x,m.cr[1]-m.z)<.4)m.cr=null;if(m.cr){x=m.cr[0];z=m.cr[1]}const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz);let v=sp;
    if(d<.12){m.v=0;return true}const ux=dx/d,uz=dz/d,f=Math.min(d,.9),nx=m.x+ux*f,nz=m.z+uz*f;
    if(m.cr)v=3.4;else if(m.hold>0)v=0;else if(!own&&T.dist(nx,nz)<HALF+(this.edge||.7)){                               // the road: straight across, and only when there is time for it
      const hurry=(m.wait=(m.wait||0)+dt)>12;if(this.gap(R,m.x,m.z,(2*HALF+3.4)/3.4+(hurry?.3:.8),hurry?1:4)){const i=T.nearest(m.x,m.z),e=dx*T.TZ[i]-dz*T.TX[i]>0?1:-1,o=T.pos(i*DS,e*(HALF+Math.max(2.2,(this.edge||0)+1.2)),{});m.wait=0;m.cr=[o.x,o.z];v=3.4}else{v=0;m.hold=.2;if(this.edge)m.v=0}}
    else if(this.danger(R,nx,nz,.9,2.3)){v=0;m.hold=.25}
    if(!v&&!m.cr&&this.danger(R,m.x,m.z,.9,2.1)){const i=T.nearest(m.x,m.z),e=(m.x-T.X[i])*T.TZ[i]-(m.z-T.Z[i])*T.TX[i]>0?1:-1;m.x+=T.TZ[i]*e*3.2*dt;m.z-=T.TX[i]*e*3.2*dt;m.v=3.2;m.act='run';m.yaw+=mw(Math.atan2(T.TZ[i]*e,-T.TX[i]*e)-m.yaw)*Math.min(1,dt*8);return false}   // jumps back
    m.v+=cl(v-m.v,-6*dt,3*dt);if(m.v<.05&&!v){m.act='look';return false}const st=Math.min(d,m.v*dt);m.x+=ux*st;m.z+=uz*st;m.yaw+=mw(Math.atan2(ux,uz)-m.yaw)*Math.min(1,dt*7);m.act=m.v>2.2?'run':m.v>.1?'walk':'look';return false}
  face(m,x,z,dt){m.yaw+=mw(Math.atan2(x-m.x,z-m.z)-m.yaw)*Math.min(1,dt*5)}
  tick(R,dt){const Q=this.ride;if(this.work==='done'&&this.phase==='safe'&&(!Q||Q.over))return false;this.age+=dt;this.t+=dt;const k=this.k,b=k.b,D=this.driver;
    // ---- the driver
    if(this.phase==='sit'){this.p=cl(this.t/this.sitT,0,1);D.act='idle';D.x=b.x;D.z=b.z;D.yaw=b.yaw;if(this.t>this.sitT&&(!this.danger(R,b.x+this.hop[0]*.9,b.z+this.hop[1]*.9,1.1,1.9)||this.t>25))this.to('climb')}
    else if(this.phase==='climb'){const p=this.p=cl(this.t/3,0,1),e=p*p*(3-2*p);D.act='climbout';D.x=b.x+this.hop[0]*.95*e;D.z=b.z+this.hop[1]*.95*e;if(p>=1)this.to('walk')}
    else if(this.phase==='walk'){this.p=cl(1-Math.hypot(this.goal[0]-D.x,this.goal[1]-D.z)/(this.wd??=Math.hypot(this.goal[0]-D.x,this.goal[1]-D.z)+.1),0,1);if(this.t<.9){D.act='look';D.v=0}
      else if(this.go(R,D,this.goal[0],this.goal[1],Math.abs(k.b.d)<HALF+2&&this.t<9?2.5:1.7,dt,T.dist(D.x,D.z)<HALF+2&&b.d*this.side>-.8))this.to('safe')}
    else if(Q&&!Q.over&&Q.st!=='wait')this.p=1;else{this.p=1;D.v=0;D.act='stand';const o=T.pos(b.dist,0,this.o||(this.o={}));this.face(D,o.x,o.z,dt)}
    if(Q)Q.tick(dt);if(this.work==='done')return false;
    // ---- the crew
    this.wt+=dt;const C=this.crew;
    if(this.work==='wait'){for(const m of C){m.act='stand';m.v=0}if(this.age>2.5&&R.recs.filter(o=>o.rec.post>=0&&o.rec.work!=='done').length<3){const i=POSTS.length?this.near(b.x,b.z,true,R):-1;if(i>=0){this.post=i;R.posts[i]=k;const p=POSTS[i];for(const j of[0,1])C.push({x:p[0]+j*.9-.45,z:p[1],yaw:Math.atan2(b.x-p[0],b.z-p[1]),v:0,act:'stand',at:0,hold:0});this.home=p;this.set('come')}}}
    else if(this.work==='come'){const E=this.exit,o=this.o1||(this.o1={}),e=Math.max(HALF+3.2,Math.min(b.d*this.side+2.6,E.w-.6));if(!this.w0){const f=(a,d)=>{T.pos(b.dist+a,this.side*d,o);return[o.x,o.z]};this.way??=[];this.w0=[f(-14,Math.min(HALF+4.6,WALLD[this.side>0?0:1][mod2n(b.dist-14)]+1)),f(-1.6,e)]}
      let n=0;C.forEach((m,j)=>{const w=this.w0[j];const v0=this.way[m.wp||0];if(!m.at&&v0){if(this.go(R,m,v0[0]+j*.5,v0[1]+j*.5,3.1,dt)||Math.hypot(v0[0]-m.x,v0[1]-m.z)<1.2)m.wp=(m.wp||0)+1;return}if(m.at||this.go(R,m,w[0],w[1],3.1,dt)){m.at=1;n++;m.v=0;if(this.danger(R,m.x,m.z,.9,2.1)){this.go(R,m,w[0]*2-T.X[mod2n(b.dist)],w[1]*2-T.Z[mod2n(b.dist)],3,dt);return}if(j===0){m.act='wave';T.pos(b.dist-40,0,o);this.face(m,o.x,o.z,dt)}else{m.act='look';this.face(m,b.x,b.z,dt)}}});
      const clear=this.phase==='safe'||this.phase==='walk'&&Math.hypot(D.x-b.x,D.z-b.z)>3;if(n===2)this.rdy=(this.rdy||0)+dt;
      if((n===2||this.wt>45&&C[1].at)&&clear&&(!k.solid||this.gap(R,b.x,b.z,3.2)||this.rdy>14&&this.gap(R,b.x,b.z,2.2,1)||this.rdy>35&&this.gap(R,b.x,b.z,1.5,0))&&!this.danger(R,b.x,b.z,1.2,2.2))this.set('push')}
    else if(this.work==='push')this.push(R,dt);
    else if(this.work==='lift'){const E=this.exit,p=cl(this.wt/6.5,0,1),e=cl((p-.2)/.6,0,1),q=e*e*(3-2*e);this.kart.lift=CAR?0:p<.2?p/.2:p>.8?1-(p-.8)/.2:1;this.lay(k,E.bar[0]+(E.x-E.bar[0])*q,E.bar[1]+(E.z-E.bar[1])*q,b.yaw,0);CAR?this.hold(C,b,dt,.6,-1.9,'push'):this.hold(C,b,dt,.95,-.1,'lift');if(p>=1){this.kart.lift=0;R.ev('recovered',k.id);this.set('home')}}
    else if(this.work==='home'){let n=0;C.forEach((m,j)=>{if(m.wp>0){const v0=this.way[m.wp-1];if(this.go(R,m,v0[0]+j*.5,v0[1]+j*.5,2.1,dt)||Math.hypot(v0[0]-m.x,v0[1]-m.z)<1.2)m.wp--;return}if(this.go(R,m,this.home[0]+j*.9-.45,this.home[1],2.1,dt)){n++;m.act='stand';m.v=0}});if(n===2||this.wt>45&&!C.some(m=>m.cr||T.dist(m.x,m.z)<HALF+1.8)){R.posts[this.post]=null;this.post=-1;this.set('done');return true}}
    return false}
  to(p){this.phase=p;this.t=0;this.p=0}
  set(w){this.work=w;this.wt=0}
  // both hands on the bumper: the kart turns to where it has to go and rolls there
  push(R,dt){const k=this.k,b=k.b,P=this.path,w=P[0],dx=w[0]-b.x,dz=w[1]-b.z,d=Math.hypot(dx,dz),last=P.length===1;if(d<(last?.12:.7)){P.shift();if(last){if(k.solid||this.zone)this.off(R);this.set('lift')}return}
    const want=Math.atan2(dx,dz),e=mw(want-b.yaw),back=this.rev??=Math.abs(e)>2.1,h=back?mw(e+Math.PI):e,m=1.45,ready=this.crew.every(c=>c.at===2);
    if(!ready){this.hold(this.crew,b,dt,.46,back?(CAR?3.3:1.5):CAR?-1.9:-1.05,'push',R);return}
    const free=!this.danger(R,b.x+dx/d*1.2,b.z+dz/d*1.2,.9,2.2),v=this.slow+=cl((free||k.solid&&b.d*this.side>-.5&&Math.abs(b.d)>1.5?m*cl(1.25-Math.abs(h)*1.3,.15,1):0)-this.slow,-3*dt,1.2*dt),st=Math.min(d,v*dt),c=cl(h,-1.1*dt,1.1*dt);
    this.lay(k,b.x+dx/d*st,b.z+dz/d*st,b.yaw+c,back?-st:st);this.hold(this.crew,b,dt,.46,back?(CAR?3.3:1.5):CAR?-1.9:-1.05,'push');if(k.solid&&Math.abs(b.d)>HALF+1.6)this.off(R);if(this.zone&&Math.abs(b.d)>HALF+3)this.off(R)}
  off(R){this.k.solid=false;if(this.zone){const z=this.zone;R.zones.splice(R.zones.indexOf(z),1);this.zone=null;R.ev('clear',null,null,{zone:z,s0:z.s0,s1:z.s1,kart:this.k.id})}}
  // marshals at their places beside the kart: a to each side, f ahead of the centre of mass
  hold(C,b,dt,a,f,act,R){const s=Math.sin(b.yaw),c=Math.cos(b.yaw);C.forEach((m,j)=>{const w=j?a:-a,x=b.x+s*f+c*w,z=b.z+c*f-s*w,d=Math.hypot(x-m.x,z-m.z);if(R&&m.at!==2){if(d<.25)m.at=2;else{const v=Math.min(3,d*2+.6),q=Math.min(1,v*dt/d);m.x+=(x-m.x)*q;m.z+=(z-m.z)*q;m.v=v;m.act=v>2.2?'run':'walk';this.face(m,x,z,dt);return}}
      const q=Math.min(1,dt*9,3.2*dt/Math.max(.001,d));m.v=Math.hypot(x-m.x,z-m.z)*q/dt;m.x+=(x-m.x)*q;m.z+=(z-m.z)*q;m.act=act;m.yaw+=mw(b.yaw+(act==='lift'?(j?-1.57:1.57):f>0?Math.PI:0)-m.yaw)*Math.min(1,dt*7)})}
  lay(k,x,z,yaw,roll){const b=k.b;b.x=x;b.z=z;b.yaw=yaw;b.vx=b.vz=b.r=0;b.locate();this.roll=(this.roll||0)+roll;b.slope*=Math.abs(b.d)>HALF+1?.0:1;const g=groundOff(b.fi,b.d,x,z,b.y0);this.g0??=(k.rh||0)-groundOff(b.fi,b.d,x,z,b.y0);k.rh=g+this.g0*Math.max(0,1-this.wt*.5);k.rp=(k.rp||0)*.97;k.rr=(k.rr||0)*.97}
  wheels(k){if(this.roll){const w=k.wheels;for(let i=0;i<4;i++)w[i].ang+=this.roll/(i<2?RF:RR)}}
}
// Pieces that came off and lie about (R.debris), and the two marshals who clear one away: one waves the flag, the other waits for a gap, runs out, picks it up and carries it behind the barrier.
// A piece: {id, kart, key, x, z, s (distance along the lap), d (offset), t0, T (time it slides), n (times somebody drove over it), w (half width), st: 'fly' | 'lie' | 'held' | 'home' | 'gone'}
class Litter{
  constructor(R,d){this.d=d;this.work='wait';this.wt=0;this.age=0;this.crew=[];this.held=[];this.post=-1;this.zone=null;this.k={b:{dist:d.s}};this.asked=0;d.job=this;this.edge=CAR?2:1.5;
    let best=null;for(const sd of d.d>0?[1,-1]:[-1,1]){this.side=sd;this.way=[];const i=this.near(d.x,d.z,true,R);if(i<0)continue;const c=this.route(POSTS[i],d.x,d.z,d.s).c+(sd*d.d<0?Math.abs(d.d)*3+(Math.abs(d.d)>HALF?90:0):0);if(!best||c<best.c)best={c,i,sd,way:this.way}}
    if(!best){d.job=null;d.no=R.t+12;this.work='none';return}
    this.side=best.sd;this.way=best.way||[];this.post=best.i;R.posts[best.i]=this;const p=this.home=POSTS[best.i];for(const j of[0,1])this.crew.push({x:p[0]+j*.9-.45,z:p[1],yaw:Math.atan2(d.x-p[0],d.z-p[1]),v:0,act:'stand',at:0,hold:0});this.places()}
  places(){const d=this.d,o={},S=this.side>0?0:1,w=WALLD[S][mod2n(d.s)],e=cl(Math.max(d.d*this.side+.9,HALF+(CAR?3:2.3)),0,Math.max(w-.7,HALF+2.3)),f=(a,q)=>{T.pos(d.s+a,this.side*q,o);return[o.x,o.z]};this.w0=[f(CAR?-22:-14,Math.min(HALF+4.6,WALLD[S][mod2n(d.s-(CAR?22:14))]+1)),f(0,e)]}
  set(w){this.work=w;this.wt=0}
  // has nobody the time to get here within sec? They come as fast as the circuit allows, not as fast as they are now
  clearFor(R,s,sec){for(const o of R.karts){const b=o.b;if(o.park||o.rail||o.still>2.5)continue;const g=((s-b.s)%L+L)%L;if(g>L-9)return false;if(g>sec*95)continue;let t=0;for(let x=0;x<g&&t<=sec;x+=12)t+=Math.min(12,g-x)/Math.max(4,1.07*at(R.V,b.s+x));if(t<=sec)return false}return true}
  gap(R,x,z,sec){return this.clearFor(R,T.nearest(x,z)*DS,sec+2)}
  flag(R,on){if(on&&!this.zone){const s=this.d.s,len=CAR?158:63;this.zone={s0:mod2(s-(CAR?150:55)),s1:mod2(s+8),len};R.zones.push(this.zone);R.ev('yellow',null,null,{zone:this.zone,s0:this.zone.s0,s1:this.zone.s1,debris:this.d.key});R.ev('debris',this.d.kart,null,{key:this.d.key,s:this.d.s})}
    else if(!on&&this.zone){const z=this.zone;R.zones.splice(R.zones.indexOf(z),1);this.zone=null;R.ev('clear',null,null,{zone:z,s0:z.s0,s1:z.s1})}}
  need(m,d){return 2*(Math.hypot(d.x-m.x,d.z-m.z)+.5)/3.1+2.3}
  tick(R,dt){this.wt+=dt;this.age+=dt;if(this.work==='done')return;const[A,B]=this.crew,o=this.o1||(this.o1={}),road=Math.abs(this.d.d)<HALF+1.5;
    const walk=(m,w,j,sp)=>{const v=!m.at&&this.way[m.wp||0];if(v){if(this.go(R,m,v[0]+j*.5,v[1]+j*.5,sp,dt)||Math.hypot(v[0]-m.x,v[1]-m.z)<1.2)m.wp=(m.wp||0)+1;return false}if(m.at||this.go(R,m,w[0],w[1],sp,dt)){m.at=1;m.v=0;return true}return false};
    // the one with the flag: stays beside the road until the other one is off it
    if(this.work!=='home'&&this.work!=='drop'){if(walk(A,this.w0[0],0,3.1)){A.act=this.zone?'wave':'look';T.pos(this.d.s-50,0,o);this.face(A,o.x,o.z,dt);if(this.danger(R,A.x,A.z,.9,2.1))A.at=0}}
    const d=this.d,lost=d.st==='gone'||d.st==='home';
    if(this.work==='wait'){if(lost)return this.set('home');if(this.wt>1.2)this.set('come')}
    else if(this.work==='come'){if(lost||this.wt>150&&!this.crew.some(m=>m.cr))return this.set('home');if(walk(B,this.w0[1],1,3.1)&&A.at){this.flag(R,road);this.set('ready')}}
    else if(this.work==='ready'){if(lost)return this.set('back');if(d.n!==this.n0){this.n0=d.n;this.k.b.dist=d.s;this.places()}
      if(Math.hypot(this.w0[1][0]-B.x,this.w0[1][1]-B.z)>.5){this.go(R,B,this.w0[1][0],this.w0[1][1],2.2,dt);return}
      B.act='look';B.v=0;T.pos(d.s-45,0,o);this.face(B,o.x,o.z,dt);if(this.danger(R,B.x,B.z,.9,1.9)){const q=T.pos(d.s,this.side*(Math.abs(this.w0[1][2]??HALF+2.3)+3),{});this.go(R,B,q.x,q.z,3.1,dt);return}
      if(this.wt>1&&d.st==='lie'&&(road||d.d*this.side<0||Math.abs(d.d)<HALF+3.5?this.clearFor(R,d.s,road||d.d*this.side<0?this.need(B,d):1.5+this.need(B,d)*.5):!this.danger(R,d.x,d.z,2.5,2.6)))this.set('dash');
      // a big piece where everybody drives and no gap comes: that takes the safety car
      else if(CAR&&road&&this.wt>45&&!this.asked&&d.big&&Math.abs(d.d)<HALF&&R.state==='race'&&!R.live&&!R.sc&&!R.scOff&&(R.scN||0)<2&&R.end-R.order[0].lap>3&&!R.order[0].fin){this.asked=1;R.scAsk=1}}
    else if(this.work==='dash'){if(d.st!=='lie')return this.set('back');const dx=d.x-B.x,dz=d.z-B.z,q=Math.hypot(dx,dz);if(q<.62||this.go(R,B,d.x-dx/q*.5,d.z-dz/q*.5,3.5,dt,true)){B.v=0;this.face(B,d.x,d.z,dt);this.set('pick')}else if(this.wt>12||this.wt>.6&&this.danger(R,d.x,d.z,1.6,2.2))this.set('back')}
    else if(this.work==='pick'){B.act='pick';B.v=0;this.face(B,d.x,d.z,dt*2);if(d.st==='lie'){if(this.wt>.55){d.st='held';d.by=this;this.held.push(d)}}else if(this.wt>1.1){
        // another one close by comes along, if there is the time
        const n=d.wheel||this.held.length>2?null:R.debris.filter(e=>e.st==='lie'&&!e.wheel&&(!e.job||e.job===this)&&Math.hypot(e.x-B.x,e.z-B.z)<11).sort((a,b)=>Math.hypot(a.x-B.x,a.z-B.z)-Math.hypot(b.x-B.x,b.z-B.z))[0];
        if(n&&this.clearFor(R,n.s,(Math.hypot(n.x-B.x,n.z-B.z)+Math.hypot(n.x-this.w0[1][0],n.z-this.w0[1][1]))/3.1+2.4)){n.job=this;this.d=n;this.set('dash')}else this.set('back')}}
    else if(this.work==='back'){if(!this.held.length&&!lost&&d.st==='lie'){if(this.go(R,B,this.w0[1][0],this.w0[1][1],3.4,dt,true))this.set('ready');return}
      if(this.go(R,B,this.w0[1][0],this.w0[1][1],this.held.some(e=>e.wheel)?2.9:3.4,dt,true)){this.flag(R,false);this.set('home')}}
    else if(this.work==='home'){this.flag(R,false);let n=0;this.crew.forEach((m,j)=>{if(m.wp>0){const v=this.way[m.wp-1];if(this.go(R,m,v[0]+j*.5,v[1]+j*.5,2.0,dt)||Math.hypot(v[0]-m.x,v[1]-m.z)<1.2)m.wp--;return}if(this.go(R,m,this.home[0]+j*.9-.45,this.home[1],2.0,dt)){n++;m.act='stand';m.v=0}});
      if(n===2||this.wt>60&&!this.crew.some(m=>T.dist(m.x,m.z)<HALF+1.8))this.held.length?this.set('drop'):this.end(R)}
    else if(this.work==='drop'){B.act='drop';if(CAR){const i=T.nearest(B.x,B.z);this.face(B,2*B.x-T.X[i],2*B.z-T.Z[i],dt)}if(this.wt>(CAR?1:.6))for(const e of this.held)if(e.st==='held'){e.st='home';e.x=B.x;e.z=B.z}if(this.wt>(CAR?1.9:1.4))this.end(R)}}
  end(R){this.flag(R,false);if(R.posts[this.post]===this)R.posts[this.post]=null;if(this.d.job===this&&(this.d.st==='lie'||this.d.st==='fly')){this.d.job=null;this.d.no=R.t+8}for(const m of this.crew)m.act='stand';this.set('done')}
}
for(const m of['route','near','danger','go','face'])Litter.prototype[m]=Recovery.prototype[m];
const mod2=s=>(s%L+L)%L,mod2n=s=>Math.floor(mod2(s)/DS)%N,crosses=(x,z,u,v)=>{const n=Math.ceil(Math.hypot(u-x,v-z)/2);for(let i=1;i<n-3;i++)if(T.dist(x+(u-x)*i/n,z+(v-z)*i/n)<HALF+.3)return true;return false};

const NARROW=HALF<4.3?1:0,PRECISE=T.cross?1:0;
const BANKED=T.BANK.some(x=>Math.abs(x)>.03);
// Direct-drive karts roll to the start: one formation lap behind the pole kart, two files, nose to tail through the last bends into the corridors,
// steady pace up to the yellow line; the red lights go out when the starter likes what he sees. Gearbox karts and cars start from a standstill.
export const ROLL=!KZ&&!CAR,YELLOW=25,CORR=110,LAMPS=CAR?5:4;const ROLL0=430,VROLL=14.2;
let LASTC=-CORR;for(let x=-24;x>-300;x-=1)if(Math.abs(at(K1,x))>.016){LASTC=x;break}export const CORR0=Math.min(CORR,Math.max(45,-LASTC-4));   // the corridors begin after the last corner
// what the engineers of a Grand Prix team chose for the season (fxOf in gpconcept.js, points around 0) as downforce, drag, grip in slow corners, loss in dirty air, tyre life, warm-up and power of a hot car
export const built=(b,f)=>{b.kl=1+.0075*f.fast;b.kd=1+.011*f.drag;b.km=.0042*f.slow;b.kw=1+.09*f.dirty;b.kt=f.wear;b.kr=f.ready;b.power*=1+Math.min(0,f.cool)*.003};
export class Race{
  // opt: {entries:[driver], grid:[slot, first to last], format:{laps,kind:'qualifying'|'heat'|'final'}, career:{slot or uid:{momentum}}}, or just a number of karts.
  // Without entries there are 34 karts. k.id is the place in entries. Without a grid the starting order comes from a simulated qualifying (race.quali).
  constructor(seed=1,wet=0,opt=null,career=null){const o0=typeof opt==='number'?{n:opt}:opt||{};this.session=o0.kind||o0.id?o0:null;this.seat=o0.seat||null;const ent=o0.entries||makeField(Math.max(o0.n??(CS.key==='gp'?20:CAR?28:34),14)),count=o0.n??ent.length;career=o0.career||career;
    this.stops=o0.format?.stops|0;this.limit=o0.format?.limit||0;    this.kind=o0.format?.kind||o0.kind||'final';const LP=this.laps=o0.format?.laps||o0.laps||(this.kind==='qualifying'?3:LAPS),live=this.live=this.kind==='qualifying',qw=CAR&&live&&!this.seat&&o0.wall!==false;this.end=qw?9:live?LP+1:LP;   // qw: cars qualify against the clock (js/pitwall.js), a single-seater day keeps its fixed laps
    
    {const T=o0.tender;this.TG=T?1+T.grip*2:1;this.TF=T?T.grip+T.power*.5:0;this.TW=T?T.wear:1}this.r=rng(seed*7919+13);this.wet=wet=cl(+wet||0,0,1);this.seed=seed;this.t=0;this.clock=0;this.tick=0;this.acc=0;this.state='grid';this.lightsOn=0;this.done=0;this.events=[];this.out=6+this.r()*.5;if(!CAR&&!this.live)this.out=5+this.r()*2;const RE=o0.resume;this.rolling=ROLL&&!this.live&&!RE;if(this.rolling)this.out=1e9;
    const W=weatherData(wet);this.W=W;this.RT=this.end*W.wetT;this.P=W.P;this.V=W.V;const R=this.r,rn=()=>(R()+R()+R()-1.5)*.8;                      // rn: bell-shaped, about -1..1
    const RAWM=ent.reduce((a,d)=>a+(d.raw??0),0)/ent.length;   // the middle of the field: abilities stop at 99, `raw` goes on
    // qualifying: one flying lap each
    let Q=ent.map((d,i)=>{const s=d.stats,m=cl((career?.[i]??career?.[d.uid])?.momentum??d.momentum??s.momentum??50,0,100);
      const c=(CS.gap&&d.raw!=null?CS.gap*.8*(d.raw-RAWM):0)+.0085*(s.qualifying-80)/20+.0022*((s.braking+s.cornering+s.traction)/3-80)/20+.007*wet*(s.wet-78)/20+.0015*(s.experience-75)/20+.0012*(m-50)/50+rn()*(.0056+.003*wet);
      return{id:i,time:W.wetT*(1-c),m}}).sort((a,b)=>a.time-b.time).slice(0,count);
    if(o0.grid)Q=o0.grid.map(i=>Q.find(q=>q.id===i)).filter(Boolean);
    this.quali=o0.grid||live?[]:Q.map(q=>({id:q.id,time:Math.round(q.time*1000)/1000,gap:Math.round((q.time-Q[0].time)*1000)/1000}));
    const n=Q.length;
    // KZ: 170 kg with the driver and free brakes, KZ2: 175 kg and homologated ones
    const top=/-kz$/.test(o0.league||'');
    if(CAR)this.plans();this.karts=Q.map((o,p)=>{const a=ent[o.id],s=a.stats,b=new Body();b.place(GRID(p),p%2?-LANE0:LANE0);b.power=1+rn()*.004;if(o.fx)built(b,o.fx);b.mk=CAR?1:KZ?M/Math.max(top?170:175,104+s.weight):165/Math.max(165,113+s.weight);
      const x=k=>(s[k]-78)/20;                                                                      // -1..1 or so
      const k={id:o.id,drv:a,dist:0,s:0,d:0,lap:0,pos:p+1,gap:0,gapAhead:0,last:0,best:0,fin:0,ft:0,x:0,y:0,z:0,yaw:0,pitch:0,roll:0,v:0,slip:0,steer:0,throttle:0,brake:1,rpm:CAR?1800:3500,ax:0,ay:0,leanX:0,
        wheels:[0,1,2,3].map(()=>({load:1,slide:0,lift:0,ang:0,kerb:0,grass:0})),incident:null,out:null,retired:false,penalty:0,dmg:{nose:0,left:0,right:0,rear:0,steer:0,axle:0,chain:0,noseOff:0,side:1,cone:0,pod:[0,0],tail:0,rw:0,limp:0,susp:[0,0,0,0],lost:[0,0,0,0],punc:[0,0,0,0],leak:[0,0,0,0],shred:[0,0,0,0]},momentum:o.m,tyre:1,
        race:{passes:0,passed:0,attempts:0,cleanPasses:0,defended:0,mistakes:0,contacts:0,caused:0,limits:0,bestLap:0,avgLap:0,gridPos:p+1},
        b,i:p,ri:p,lt:[],wide:null,jam:false,squeeze:0,solid:false,wq:-1,crowd:-1,crowdT:0,sdT:-1,pushed:0,lapDel:0,lv:{nose:0,left:0,right:0,rear:0},park:0,rub:0,seen:new Int32Array(n),
        // what the stats turn into
        q:{f:(CS.gap&&a.raw!=null?CS.gap*cl(a.raw-RAWM,-9,9):0)+(live?.970+.0062*x('qualifying')+.004*wet*x('wet')+rn()*.0030+PREP*cl(a.prep||0,-.7,1):.966+.0040*x('racePace')+.004*wet*x('wet')+rn()*.0016+PREP*cl(a.prep||0,-.7,1)),late:.75*x('braking'),bk:(top?1.02:1)+.02*x('braking'),mid:(.0045+.0025*PRECISE)*x('cornering'),thr:cl(.22-.19*x('traction'),0,.52),nz:(.0028-.0021*x('consistency'))*(1+.6*NARROW+.35*PRECISE),nl:cl((.12-.07*x('consistency')-.05*x('cornering'))*(1+.35*NARROW+.5*PRECISE),.02,.3),brave:NARROW*(s.aggression-68)/25,steady:NARROW*.0016*x('consistency'),
          fade:.0060*(1-1.1*x('tyres')),tire:cl(.0035*(1-1.5*x('fitness')),0,.012),warm:cl(.007*(1-1.3*x('adaptability')),.0005,.018),warmT:cl(45*(1-.6*x('adaptability')),14,90),
          err:cl(1-.55*x('experience')-(.45*NARROW+.35*PRECISE)*x('consistency'),.25,2.2)*(1-.25*wet*x('wet'))*(CAR?1:slipsOf(a.age,rungOfKey(o0.league))),comp:cl(1-.9*x('composure'),.1,2.4),ovt:x('overtaking'),def:x('defending'),aw:x('awareness'),ag:(s.aggression-68)/25,exp:x('experience')},
        react:live?0:cl(.215-.075*x('starts')+R()*.13,.09,.6)+(R()<.05-.03*x('starts')?.22:0),launch:cl(.86+.10*x('starts')+rn()*.05,.55,1),
        noise:0,nG:0,nT:0,lat:0,latG:0,bias:rn()*.10,dv:0,dvv:0,dva:0,lu:0,lg0:0,lg1:0,sd:new Int8Array(n),
        ph:0,tgt:null,side:0,zone:-1,zDone:-1,zN:0,zRoll:0,pT:0,ran:0,hit:0,def:0,defZ:-1,cool:0,atk:0,
        brz:false,err:0,errT:0,spin:0,spinT:-99,still:0,wait:0,incT:0,lockT:0,wideT:0,offT:0,hitT:0,blip:R()*9,lapStart:0,lapMiss:0,ld:[1,1,1,1],times:new Float32Array(Math.ceil((this.end+2)*L/GAPQ)+4).fill(-1),tq:0,look:0,
        rec:null,halt:0,rail:null,l:0,lat:0,rv:0,stage:live?'pit':undefined,sect:[],sec:[],secB:[0,0,0],secT:0,secN:0,qg:0,lapF:0,gesture:0,gest:0,gT:0,gL:0,gQ:0,gC:0,gA:0,nc:a.nc?{...a.nc,tel:null}:null,tel:o0.seat?.run==='A'?[]:null,tr:new Float32Array(N),tt:new Float32Array(N).fill(-99),tc:b.fi,stat:{},pv:new Float64Array(13),tp:{}};
      // the habits of the driver: they move time from one part of the corner to another
      const y=k.sty=a.style||styleOf(a),Q=k.q;Q.late+=.85*y.line;Q.mid-=.0062*y.line;Q.thr=cl(Q.thr-.10*y.line-.03*y.rear,0,.6);
      Q.warm=Math.max(.0004,Q.warm*(1-.30*y.hands-.12*y.rear));Q.fade+=.0011*y.hands+.0009*y.rear;Q.nz*=1+.25*Math.max(0,y.hands);Q.mid+=.0014*y.rear;Q.err*=1+.10*y.rear+.06*y.hands;Q.f+=.0018*y.hands+.0008*Math.abs(y.hands)-.0017*y.rear+.0008*Math.abs(y.rear)-.0009*y.line+.0005*Math.abs(y.line)+(.0022*y.rear+.0010*y.hands)*wet;Q.catch=1-.30*y.rear;Q.busy=.0020+.0042*Math.max(0,.35+y.hands)+.0012*Math.max(0,y.rear);Q.turn=1+.10*y.line;k.hn=0;k.hv=0;k.sld=1;
      k.dv=b.d-at(E1,b.dist);k.slow=0;if(CAR){Q.care=cl(.5+.45*x('tyres'),.05,1);k.careT=cl(x('tyres'),-1,1)-.35*y.hands-.25*y.rear-.2*Q.ag;fit(k,{wet,care:k.careT-(b.kt||0)*.09,warm:live||o0.form!==false?0:34,cmp:o0.cmp||this.firstTyre(o.id,p,n)});k.ty.lap0=1;if(CS.burn)b.fuel=CS.burn*(live?18:(this.end+(o0.form!==false?1:0))*L/1000+3);this.planOf(k)}return k});
    if(live){this.out=4+this.r()*1.5;this.solo=!CAR&&!this.seat&&(this.session?.fk||this.session?.id==='test');this.gap0=this.solo?this.W.P[1].time*1.04/n:this.seat?Math.min(9,this.W.P[1].time*1.03/n):Math.max(1.3,Math.min(3.2,50/n));if(CAR)this.garages();this.karts.forEach((k,i)=>{const s=k.drv.stats,x=(s.awareness+s.overtaking)/2+ (this.r()-.5)*40;k.rail='out';if(CAR)this.inGarage(k,laneOf);else{k.l=PIT.slots(i,n);k.lat=PIT.lat(i,n)}k.qg=x>84?.7+this.r()*.5:Math.min(1.5+this.r()*3,.82*W.wetT/n);k.peak=this.r()<.55?2:3;this.railPose(k)})
      if(this.solo)for(const k of this.karts)k.qg=2.2;   // an evaluation day: everybody gets a piece of the circuit alone, nobody waits for a tow
      else if(!CAR&&!this.seat){const P=this.karts,f=k=>k.q.f+k.q.mid*.6,top=.82*W.wetT/n;P.forEach((k,i)=>{if(!i)return;const d=f(k)-f(P[i-1]);k.qg=d>.0012?Math.max(k.qg,Math.min(1.2+W.wetT*3*d,1.5*top)):d<-.003?Math.min(k.qg,1.3):k.qg})}}   // a driver who knows the one ahead is slower leaves more room before the fast laps
    this.order=this.karts.slice();this.ahead=new Int8Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<n;j++)this.ahead[i*n+j]=i<j?1:0; // indexed by grid slot
    this.road=this.karts.slice();this.hitT=new Float32Array(n*n).fill(-99);this.hitF=new Float32Array(n*n);this.outs=0;this.inn=[];this.secB=[0,0,0];this.pit=live?{green:false}:null;this.pw=0;this.look=0;this.told={};this.edge=[];this.E1=E1;this.files=0;if(CAR){for(const k of this.karts){k.calls=[];k.call=k.stop=null;k.fixing=0}this.garages()}this.haz=[];this.zones=[];this.recs=[];this.debris=[];this.jobs=[];this.R4=rng(seed*8269+41);this.posts=POSTS.map(()=>null);this.R3=rng(seed*4513+29);this.result=null;this.provisional=null;this.stewards=null;this.R2=rng(seed*6007+5);
    // what happened between two drivers in earlier races: heat 0..1, respect 0..1
    if(CAR&&o0.pol?.length)this.pol=new Wall2(this,o0.pol,this.seed);
    if(o0.relations)for(const a of this.karts){a.rel=null;for(const b of this.karts){if(a===b)continue;const u=a.drv.uid,w=b.drv.uid,x=o0.relations[u<w?u+'|'+w:w+'|'+u]||o0.relations[Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id)];if(x&&(x.heat||x.respect))(a.rel??=[])[b.i]={h:cl((x.heat||0)/100,0,1),r:cl((x.respect||0)/100,0,1)}}}
    // a chain sometimes gives up on its own, more often in the rain
    for(const k of this.karts){const q=k.q,p=this.R2(),x=(live?0:.036)*Math.exp(.8*q.ag-.45*(k.drv.stats.consistency-78)/20-.45*q.exp),b=k.b;k.lane0=b.d;k.laneX=0;k.wideP=Math.min(HALF===4.5&&!PRECISE?9:.3,.17*Math.exp(1.7*Math.min(q.ag,.8)-.35*(k.drv.stats.consistency-78)/20-.2*q.exp))*(live?.35:1)*(1-.3*wet);
      k.jump=p<x*.55?.12+.4*this.R2():0;k.cut=p>=x*.55&&p<x*1.3&&k.i>3?(p<x*.95?1.35:2.7):0}
    for(const k of this.karts)k.chainT=!live&&this.R2()<.0016*LP*(1+.6*wet)*(1-.25*k.q.exp)?this.R2()*this.RT*.95+15:1e9;
    if(CAR&&!live&&!this.rolling)this.getaways();
    if(qw)this.qUp(o0.format?.parts||NATIONAL);if(this.rolling)this.form8();this.lap0=0;this.l0=0;if(CAR&&!live&&!RE&&o0.form!==false){this.rng4=rng(seed*3571+17);this.lineUp()}this.pairT=new Float32Array(n*n).fill(-9);this.touch=0;this.moves=[];if(RE)this.takeUp(RE);
    for(const k of this.karts){this.snap(k);this.publish(k,1)}}
  // a race that has been running on a small screen goes on here, from the lap and with the gaps it has reached (js/screens.js)
  // R: {t, order:[{uid, grid, prog laps done with fraction, C:[time over the line per lap, C[0] at the start], out, n:{passes,...}}]}, the running ones first
  clockwork(){if(this.cw)return this.cw;const V=this.V,n=V.length,ds=L/n,A=new Float64Array(n+1);for(let i=0;i<n;i++)A[i+1]=A[i]+ds/Math.max(4,V[i]);return this.cw={A,T:A[n],n,ds,at:f=>{const t=cl(f,0,.9999)*A[n];let a=0,b=n;while(b-a>1){const m=a+b>>1;A[m]<=t?a=m:b=m}return(a+(t-A[a])/(A[b]-A[a]))*ds},of:s=>{const x=cl(s/ds,0,n-1e-6),i=x|0;return(A[i]+(x-i)*(A[i+1]-A[i]))/A[n]}}}
  takeUp(R){const W=this.clockwork(),K=this.karts,by=new Map(R.order.map(o=>[o.uid,o])),used=[],room=v=>CAR?LEN+2.5+v*.05:LEN+.6+v*.02,E=this.events=[{t:0,type:'start',id:K[0].id}],laps=[];
    this.t=R.t;this.state='race';this.lightsOn=0;this.out=0;
    for(const k of K){const o=by.get(k.drv.uid),b=k.b;if(!o)continue;const done=Math.floor(o.prog),cr=o.C;let di=done*L+W.at(o.prog-done);const sp=x=>this.V[Math.floor(mod2(x)/W.ds)%W.n];
      k.race.gridPos=o.grid||k.i+1;Object.assign(k.race,o.n);k.lap=done+1;k.lt=[];for(let i=1;i<=done&&i<cr.length;i++){const x=Math.round((cr[i]-cr[i-1]+(i===1?cr[0]:0))*1000)/1000;k.lt.push(x);laps.push({t:cr[i],type:'lap',id:k.id,lap:i,time:x})}
      k.last=k.lt.at(-1)||0;k.best=k.lt.length?Math.min(...k.lt):0;k.lapStart=done?cr[done]:0;k.race.bestLap=k.best;k.race.avgLap=done?cr[done]/done:0;if(k.chainT<R.t)k.chainT=1e9;k.lane0=0;k.jump=k.cut=0;k.wideP=0;
      if(o.out){const h=Math.abs(Math.sin(k.id*12.9+done*7.3))*43758%1,sd=h>.5?1:-1;di=done*L+W.at(.08+.84*h);b.place(di,0);const wl=WALLD[sd>0?0:1][b.fi],d=sd*Math.max(Math.min(wl-(CAR?1.6:.9),HALF+(CAR?9:5.4)),HALF-.3);b.place(di,d);b.yaw+=sd*(.3+h);b.brkC=1;k.out=typeof o.out==='string'?o.out:'stuck';k.retired=true;this.outs++;k.park=1;k.side0=sd;k.solid=false;k.dmg.axle=.6;this.fix(k);E.push({t:o.at??(done?cr[done]:1),type:'retire',id:k.id,reason:k.out,lap:k.lap})}
      else{for(let n=0;n<60;n++){const v=sp(di),r=room(v),q=used.find(s=>Math.abs(near(s-di))<r);if(q===undefined)break;di+=near(q-di)-r-.01}used.push(di);let v=sp(di);for(let x=0;x<v*1.2;x+=5)v=Math.min(v,Math.sqrt(sp(di+x)**2+2*(CAR?9:4)*x));v*=(this.wet>.3?.84:.93)-.1*Math.min(1,Math.abs(at(K1,di))/.012);b.place(di,cl(at(E1,di),-HALF+1,HALF-1));{const w=3,o=T.pos(di+CGZ-w,cl(at(E1,di-w),-HALF+1,HALF-1),{}),x0=o.x,z0=o.z,u=T.pos(di+CGZ+w,cl(at(E1,di+w),-HALF+1,HALF-1),{}),h=Math.atan2(u.x-x0,u.z-z0);b.yaw=h;b.vx=Math.sin(h)*v;b.vz=Math.cos(h)*v;const o2=T.pos(di+CGZ+3*w,cl(at(E1,di+3*w),-HALF+1,HALF-1),{});b.r=wrap(Math.atan2(o2.x-u.x,o2.z-u.z)-h)/(2*w)*v*.9}b.vf=v;b.wa=v/RR;b.wf[0]=b.wf[1]=v/RF;if(Array.isArray(b.wr))b.wr[0]=b.wr[1]=b.wa;let g=0;const lim=CAR?CS.up:13600;while(g<GEARS.length-1&&b.wa*GEARS[g]*60/(2*Math.PI)>lim)g++;b.gear=g;b.shift=0;b.lock=true;b.we=b.wa*GEARS[g];b.thr=b.thrC=.6;b.brk=b.brkC=0;k.brake=0;k.throttle=.6}
      const lapT=cr.length>1?(cr.at(-1)-cr[0])/(cr.length-1):W.T;for(k.tq=0;k.tq*GAPQ<=di-0&&k.tq<k.times.length;k.tq++){const x=k.tq*GAPQ,l=Math.floor(x/L),f=W.of(x-l*L),a=cr[l]??0,z=cr[l+1]??a+Math.max(1,(R.t-a)/Math.max(.02,o.prog-l));k.times[k.tq]=Math.min(R.t,a+(z-a)*f)}
      k.tc=b.fi;k.dv=b.d-at(E1,b.dist);
      if(CAR&&!o.out){const P=k.plan;let since=done;if(P?.list){while(P.n<P.list.length&&P.lap<=done+1){since=done-P.lap;fit(k,{wet:this.wet,care:k.careT,cmp:P.to});P.ok=true;P.n++;const x=P.list[P.n];if(x)Object.assign(P,x);else P.done=true}}else if(P&&P.lap<=done+1){since=Math.max(0,done-P.lap);fit(k,{wet:this.wet,care:k.careT,cmp:P.to});P.done=true}
        const y=k.ty,mid=(TY.low+TY.high)/2-y.sh,sh=cl(since/(this.stops?STINT:Math.max(6,this.end)),0,1);for(let i=0;i<4;i++){y.S[i]=y.C[i]=mid;y.w[i]=.38*sh*(y.c.wear||1)}y.lap0=k.lap-since;if(CS.burn)b.fuel=CS.burn*Math.max(1,this.end-o.prog)*L/1000+3}}
    laps.sort((a,b)=>a.t-b.t);const F=K.filter(k=>k.best).sort((a,b)=>a.best-b.best)[0];if(F)this.fast=F.best;E.push(...laps);E.sort((a,b)=>a.t-b.t);
    this.order=K.slice().sort((a,b)=>(a.out?1:0)-(b.out?1:0)||b.b.dist-a.b.dist);const n=K.length;for(let i=0;i<n;i++)for(let j=0;j<n;j++)this.ahead[i*n+j]=K[i].b.dist>K[j].b.dist?1:0;
    // who stopped earlier has been cleared away meanwhile
    for(const k of K)if(k.out){this.recover(k);for(let i=0;i<60*400;i++)if(k.rec.tick(this,1/30)){k.rec.work='done';break}else if(k.rec.work==='done'&&k.rec.phase==='safe')break}
    const ld=this.order[0];this.order.forEach((k,i)=>{k.pos=i+1;k.gap=this.gapTo(k,ld);k.gapAhead=i?this.gapTo(k,this.order[i-1]):0});this.scPre=new Set(K.filter(k=>k.out).map(k=>k.id));this.resumed=true}
  // the other way round: what a small screen needs to go on with this race
  putDown(){const W=this.clockwork();return{t:this.t,order:this.order.map(k=>{const di=Math.max(0,k.b.dist-CGZ),l=Math.max(0,k.lap-1);let a=k.lapStart;const C=[0];for(const x of k.lt)C.push(C.at(-1)+x);return{uid:k.drv.uid,grid:k.race.gridPos,prog:k.fin?(k.laps||l):l+(k.out?.5:cl(W.of(mod2(di)),0,.999)),C,at:k.out?this.t:undefined,out:k.out||null,fin:k.fin?k.ft:0,n:{passes:k.race.passes,passed:k.race.passed,attempts:k.race.attempts,contacts:k.race.contacts,mistakes:k.race.mistakes,caused:k.race.caused,limits:k.race.limits,defended:k.race.defended}}})}}
  form(){const o={};for(const k of this.karts)o[k.id]={momentum:Math.round(cl(50+(k.momentum-50)*.75+(k.race.gridPos-k.pos)*1.1+(k.pos<4?5-k.pos:0),5,95))};return o}
  mood(k,x){k.momentum=cl(k.momentum+(x>0?x*(1-k.momentum/130):x*(.35+k.momentum/130)),0,100)}
  ev(type,id,other,x){const e={t:this.t,type,id};if(other!=null)e.other=other;if(x)Object.assign(e,x);this.events.push(e)}
  step(dt){if(!(dt>0))return;this.acc+=Math.min(dt,2);const K=this.karts;
    while(this.acc>=H){this.acc-=H;if(this.acc<H)for(const k of K)this.snap(k);this.sub()}
    this.clock=this.tick*H+this.acc;const f=this.acc/H;for(const k of K)this.publish(k,f)}
  sub(){
    const K=this.karts,n=K.length,tk=this.tick++;this.clock=this.tick*H;
    if(this.state==='grid'){if(this.rolling){const d=K[0].b.dist;this.lightsOn=d>-170?LAMPS:0;if(d>this.goAt)this.out=Math.min(this.out,this.clock)}else if(this.lap0)this.formTick();else this.lightsOn=this.live?0:cl(Math.floor(this.clock-this.l0),0,LAMPS);if(this.clock>=this.out){this.lightsOn=0;this.state='race';this.t=0;if(this.pit)this.pit.green=true;this.ev('start',this.order[0].id)}}else this.t+=H;
    for(let i=0;i<n;i++)if((tk+i)%STEP===0&&!K[i].park&&!K[i].rail)this.think(K[i]);
    for(let i=0;i<n;i++){const k=K[i],b=k.b;if(k.park)continue;if(k.rail){this.ride(k);continue}b.step(this.wet);k.rh=(k.rh||0)+(b.hv-(k.rh||0))*.35;k.rp=(k.rp||0)+(b.th-(k.rp||0))*.35;const ro=b.ph-.5*b.tw;k.rr=(k.rr||0)+(ro-(k.rr||0))*.35}
    this.sortRoad();const O=this.road;                                                                 // only karts next to each other on the road can touch
    for(let i=0;i<n;i++)for(let q=1;q<n;q++){const u=O[i],w=O[(i+q)%n];let g=w.b.s-u.b.s;if(g<0)g+=L;if(g>(CAR?7:4.6))break;if((u.park||w.park)&&!(u.solid&&w.still<2.5||w.solid&&u.still<2.5)||u.park&&w.park||u.rail&&w.rail||(u.rail||w.rail)&&Math.max(Math.abs(u.b.d),Math.abs(w.b.d))>HALF+(CAR?.3:1))continue;const a=u.b,b=w.b,dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>(CAR?30:5.8))continue;const c=collide(a,b);if(c>0){this.touch++;if(u.park||w.park){const p=(u.park?u:w).b;p.vx=p.vz=p.r=0;p.locate()}if(c>.3)this.contact(u,w,c)}}
    if(this.sc)this.scMove();if(tk%STEP===0)this.score()}
  // ---- the formation lap: places in the two files, and the driving until the lights go out
  form8(){const R=rng(this.seed*911+3),K=this.karts;this.goAt=-YELLOW+2+R()*13;const F=[0,.3];
    for(const k of K){const p=k.i,b=k.b,q=k.q;if(p>1)F[p]=F[p-2]+LEN+.42-.10*cl(q.aw,-1,1)-.08*cl(q.ag,-1,1)+.30*R()*R();k.fd=F[p];k.fz=R()*6.28;k.fw=.5+.5*R();
      b.place(-ROLL0-(p>>1)*4.6-(p%2?.3:0)-CGZ,Math.sign(k.lane0)*1.3);const v=9;b.vx=b.tx*v;b.vz=b.tz*v;b.vf=v;b.wa=v/RR;b.wf[0]=b.wf[1]=v/RF;b.we=Math.max(366,b.wa*GEARS[b.gear]);k.tc=b.fi}}
  rollUp(k){const b=k.b,K=this.karts,p=K[0].b,v=b.vf,me=b.dist,d=p.dist,sm=(a,z,x)=>{const t=cl((x-a)/(z-a),0,1);return t*t*(3-2*t)};
    const row=k.i>>1,loose=4.6-1.3*sm(-340,-190,me),tight=sm(LASTC+2,LASTC+46,me),off=(row*loose+(k.i%2?.3:0))*(1-tight)+k.fd*tight,play=1-sm(-300,-190,me);
    let vt;if(k===K[0]){let c=.004;for(let x=-12;x<v*1.6;x+=4)c=Math.max(c,Math.abs(at(K1,me+x)));for(let i=1;i<K.length;i+=5)c=Math.max(c,Math.abs(at(K1,K[i].b.dist)));vt=Math.min(VROLL,Math.sqrt(5.8/c));this.vr=(this.vr??9);this.vr+=cl(vt-this.vr,-2.2*ADT,1.9*ADT);vt=this.vr}
    else{vt=(this.vr??9)+cl(.9*(d-off-me),-2.5,3.2);const o=k.i>1?K[k.i-2]:null;if(o){const g=o.b.dist-me-LEN;if(g<.3)vt=Math.min(vt,o.b.vf-(.3-g)*4)}}
    // files: close to the middle through the bends, warming the tyres while there is room, then into the painted corridor
    const w=1.35+(LANE0-1.35)*sm(LASTC+4,LASTC+30,me),td0=Math.sign(k.lane0)*w+play*.42*Math.sin(me*.16+k.fz)*k.fw*(Math.abs(at(K1,me+4))<.03?1:.2);k.fo=(k.fo??b.d)+cl(td0-(k.fo??b.d),-2.4*ADT,2.4*ADT);
    const Lp=3+v*.28,o=T.pos(me+Lp,k.fo,k.tp),cr=Math.atan2(b.vx,b.vz),eta=wrap(Math.atan2(o.x-b.x,o.z-b.z)-cr),kd=2*Math.sin(cl(eta,-1.2,1.2))/Math.max(1.5,Math.hypot(o.x-b.x,o.z-b.z)),mu=muRoad(this.wet)*b.grip,need=cl(kd*v*v/(mu*G),-.95,.95);
    b.steerC=cl(Math.atan2(b.vl+b.r*(WB-CGZ),Math.max(1,v))+Math.tan(Math.asin(need)/1.4)/2.0765*AP+kd*WB*.35+(kd*v-b.r)*.085,-.5,.5);
    const e=vt-v;b.thrC=e<-.5?0:cl(.16+e*.42,0,.9);b.brkC=e<-.7?cl((-e-.6)*.16,0,.6):0;b.push=0;k.dv=b.d-at(E1,me);k.dvv=k.dva=0}
  // straight to the last bends, for whoever does not want to see the field form up
  skipRoll(to=-150){if(this.rolling&&this.state==='grid')for(let i=0;i<9000&&this.karts[0].b.dist<to&&this.state==='grid';i++)this.step(1/60)}
  // ---- in the pit lane. l: distance of the rear axle along the lane, lat: offset, + = left
  ride(k){if(CAR&&k.rail!=='thru')return this.carLane(k,k.path||LANE[k.rail]);const n=this.karts.length,q=LANE[k.rail],i=Math.min(q.A.length-1,Math.max(0,Math.round(k.l/q.L*(q.A.length-1))));if(k.rail==='thru')return this.rideThru(k,q,q.v[i]);let vt=q.v[i],stop=1e9,lat=0,ov=0;
    if(k.rail==='out'){const O=this.karts,me=k.i,files=PIT.files(n),past=k.l>PIT.light+.5,ql=CAR?6.4:2.5,qp=CAR?11:4.2;                                        // karts leave in the order they queue
      for(let j=me-1;j>=0;j--){const o=O[j];if(o.rail!=='out'){if(o.b.dist<PIT.join.s+9&&o.lap===1&&k.l>q.L-20)stop=Math.min(stop,q.L-4+(o.b.dist-PIT.join.s));break}if(files>1&&!past&&o.l<PIT.light+.5&&(me-j)%2)continue;stop=Math.min(stop,o.l-(past?qp:ql));if(!(files>1)||past||(me-j)%2===0)break}
      if(!past&&(this.state==='grid'||this.t<k.i*this.gap0+.4||k.l>PIT.light-2&&(k.held=(k.held||0)+H)<8&&this.coming(7)))stop=Math.min(stop,PIT.light-.3);
      lat=files>1?PIT.lat(me,n)*(1-cl((k.l-PIT.light)/9,0,1)):0}
    else{const me=k.slot,o=me?this.inn[me-1]:null,P=PIT.park(me,n),z=cl((P-(CAR?9:3.6)-k.l)/9,0,1);lat=PIT.parkLat(me)*(1-z*z*(3-2*z));stop=P;if(o){const side=me%2&&z===0&&o.l>=PIT.park(me-1,n)-(CAR?12:4.5);if(!side){stop=Math.min(stop,o.l-(CAR?6.6:2.7));ov=o.rv}}
      if(me>1){const x=this.inn[me-2].l-(CAR?5.6:2.3);if(x<stop)stop=x,ov=this.inn[me-2].rv}if(P<=stop)ov=0}
    const g=stop-k.l;vt=Math.min(vt,g<=.02?Math.max(0,ov-.4):Math.sqrt(ov*ov*.8+2*2.2*g));const a=cl((vt-k.rv)*4,g<1.5&&k.rv>vt+.6?-7:-4.2,2.4);k.rv=Math.max(0,k.rv+a*H);if(vt===0&&k.rv<.25)k.rv=0;k.l+=k.rv*H;
    k.e0*=Math.exp(-k.rv*H/6);k.e1*=Math.exp(-k.rv*H/4);k.lat=lat;k.ra=a;this.railPose(k);
    if(k.rail==='in'&&k.rv===0&&k.stage!=='parked'&&k.l>PIT.park(k.slot,n)-1.5&&(!k.slot||this.inn[k.slot-1].stage==='parked')){k.stage='parked';this.ev('parked',k.id)}
    if(k.rail==='out'&&k.l>=q.L-.4)this.ontoTrack(k)}
  ontoTrack(k){{const lap0=this.qs?Math.round((k.lapB||0)/L):0;k.rail=null;k.stage='out';k.lap=lap0+1;k.lapStart=this.t;k.joinT=this.t;const b=k.b;b.dist=T.near?b.dist:lap0*L+PIT.join.s+CGZ;b.locate();k.joinB=lap0*L;k.tc=b.fi;k.dv=b.d-at(E1,b.dist);k.dvv=k.dva=0;b.sy=[0,0,0,0];b.we=Math.max(CAR?190:366,b.wa*GEARS[b.gear]);if(CAR)b.wr[0]=b.wr[1]=b.wa;b.lock=false;b.hv=b.ph=b.th=b.hd=b.pd=b.td=0;this.snap(k)}}
  railPose(k){const q=k.path||LANE[k.rail],b=k.b,o=PIT.at(q.A,k.l-q.l0,k.tp),i=Math.min(q.A.length-1,Math.max(0,Math.round((k.l-q.l0)/(q.L-q.l0)*(q.A.length-1)))),lat0=k.lat+(k.e0||0),E=CAR&&k.eq?bend(k.eq,k.l):null,sl=CAR?(k.ls||0)+(E?E[1]:0):0,of=k.off?(k.l/k.off[3])**2:0,h=o.h+(k.e1||0)+(of?k.off[2]*of:0)+(CAR?Math.atan(sl):cl((k.lat-(k.latO??k.lat))/Math.max(.004,k.rv*H),-.3,.3)),s=Math.sin(o.h),c=Math.cos(o.h),v=k.rv;k.latO=k.lat;
    const hx=Math.sin(h),hz=Math.cos(h),lat=lat0+(E?E[0]:0),kp=q.k[i]+(CAR?((k.lk||0)+(E?E[2]:0))/(1+sl*sl)**1.5:0),x=o.x+c*lat+(of?k.off[0]*of:0),z=o.z-s*lat+(of?k.off[1]*of:0);b.yaw+=wrap(h-b.yaw);b.x=x+hx*CGZ;b.z=z+hz*CGZ;b.vx=hx*v;b.vz=hz*v;b.vf=v;b.vl=0;b.r=kp*v;b.tx=hx;b.tz=hz;b.y0=o.y;b.slope=0;b.d=T.z0-z;b.bk=0;
    {const base=k.lapB??=k.rail==='out'?0:Math.round((b.dist-(x+10))/L)*L;b.dist=base+x+10+CGZ*hx;b.s=(b.dist%L+L)%L;b.fi=Math.floor(b.s/DS)%N}
    const st=Math.atan(WB*kp)*(v>.3||CAR?1:.4);b.steer+=(st-b.steer)*.03;b.wa=v/RR;b.wf[0]=b.wf[1]=v/RF;if(CAR){b.wr[0]=b.wr[1]=b.wa;b.gear=v>13?1:0}for(let w=0;w<4;w++){b.fz[w]=w<2?FS:RS;b.ang[w]+=(w<2?b.wf[w]:b.wa)*H;b.sl[w]=0;b.lift[w]=0;b.kerb[w]=0;b.grass[w]=0}
    const idle=CAR?1800:3500,rp=Math.max(idle,b.wa*GEARS[b.gear]*9.549+(v>.5&&(k.ra||0)>.3?1800:0));b.we+=(rp/9.549-b.we)*.02;b.thr+=(((k.ra||0)>.3?.4:v>.5?.12:0)-b.thr)*.05;b.brk+=((k.rv<.05||(k.ra||0)<-1?.35:0)-b.brk)*.05;b.ax+=((k.ra||0)-b.ax)*.05;b.ay+=(b.r*v-b.ay)*.05;b.draft=0;
    k.rh=(k.rh||0)*.98;k.rp=(k.rp||0)*.98;k.rr=(k.rr||0)*.98}
  coming(sec){for(const o of this.karts){if(o.rail||o.park||!(o.stage==='fly'||o.stage==='out'&&(this.qs?o.b.s:o.b.dist)>L*.5))continue;const g=((PIT.join.s-o.b.dist)%L+L)%L;if(g<Math.max(20,o.b.vf*sec)&&g>Math.max(0,o.b.vf*(sec-3.6)))return true}return false}  // somebody on a fast lap would arrive as I join
  // on the last lap home: turn off into the lane where it leaves the track
  turnIn(k){const b=k.b,g=((b.dist-CGZ-PIT.leave.s)%L+L)%L;const z=this.inn[this.inn.length-1];if(g>(CAR?6:2.5)||z&&z.l<g+(CAR?7:2.6)||b.dist-k.finD<150||b.d<(CAR?1:-1)||this.inn.length>=this.karts.length)return false;const o=PIT.at(PIT.in,g,k.tp),s=Math.sin(o.h),c=Math.cos(o.h),rx=b.x-Math.sin(b.yaw)*CGZ-o.x,rz=b.z-Math.cos(b.yaw)*CGZ-o.z;
    k.rail='in';k.path=null;k.l=g;k.slot=this.inn.length;this.inn.push(k);if(CAR)this.whereTo(k,laneOf);k.rv=Math.max(0,b.vf);k.e0=rx*c-rz*s;k.e1=wrap(b.yaw-o.h);k.lat=k.latO=0;k.lapB=undefined;k.spin=0;k.still=0;b.push=0;if(CAR)this.laneIn(k,g);return true}
  // under a yellow, or with one before the next bend: no attack
  yellowAt(s,zn){for(const z of this.haz){let g=z-s;if(g<-L/2)g+=L;if(g>L/2)g-=L;if(g>-9&&g<(CAR?220:95))return true}for(const z of this.zones){const u=CAR?120:30,g=((s-z.s0+u)%L+L)%L;if(g<z.len+u)return true}return false}
  // karts in order round the lap; nearly sorted already, so this costs next to nothing
  sortRoad(){const O=this.road;for(let i=1;i<O.length;i++){const k=O[i],s=k.b.s;let j=i-1;while(j>=0&&O[j].b.s>s){O[j+1]=O[j];j--}O[j+1]=k}for(let i=0;i<O.length;i++)O[i].ri=i}
  // f: who caused it. The kart behind, unless the one in front was spinning, or the one moving across when they are side by side
  contact(a,b,c){const n=this.karts.length,p=Math.min(a.i,b.i)*n+Math.max(a.i,b.i);const last=this.pairT[p],hx=HIT.x,hz=HIT.z,nx=HIT.nx,nz=HIT.nz;this.pairT[p]=this.t;
    if(c>.45){this.hurt(a,c,hx,hz,nx,nz,b);this.hurt(b,c,hx,hz,-nx,-nz,a)}
    if(c>this.hitF[p]||this.t-this.hitT[p]>3){this.hitF[p]=c;this.hitT[p]=this.t}if(a.tgt===b)a.hit=Math.max(a.hit,c);if(b.tgt===a)b.hit=Math.max(b.hit,c);if(this.t-last<1.2)return;
    const along=Math.abs(nx*Math.sin(a.b.yaw)+nz*Math.cos(a.b.yaw))>.7,f=a.spin||a.out?a:b.spin||b.out?b:along?(near(a.b.dist-b.b.dist)<0?a:b):a.b.vx*nx+a.b.vz*nz-(a.b.tx*nx+a.b.tz*nz)*a.b.vf>-(b.b.vx*nx+b.b.vz*nz-(b.b.tx*nx+b.b.tz*nz)*b.b.vf)?a:b;
    const e=near(a.b.dist-b.b.dist)<0?a:b;if(c>1.2)f.race.caused++;this.ev('contact',e.id,e===a?b.id:a.id,{by:f.id,force:c,x:(a.b.x+b.b.x)/2,z:(a.b.z+b.b.z)/2});if(this.qs)this.qTouch(a,b,c);
    if(c>1.2){a.hitT=b.hitT=.7;a.race.contacts++;b.race.contacts++;this.mood(f,-2.5);{const o=f===a?b:a;if(c>1.8&&!o.fin&&!o.spin){o.gQ=2;o.gA=this.t}}if(c>2.5)this.mood(f===a?b:a,-1.5)}}

  // ------------------------------------------------------------------------------------------------- damage
  // c: closing speed in m/s, (nx,nz): from this kart towards what it hit
  hurt(k,c,x,z,nx,nz,o=null){if(CAR)return this.hurtCar(k,c,x,z,nx,nz,o);const b=k.b,D=k.dmg,R=this.R2,s=Math.sin(b.yaw),q=Math.cos(b.yaw),fw=nx*s+nz*q,le=nx*q-nz*s,lz=(x-b.x)*s+(z-b.z)*q,part=fw>.7?'nose':fw<-.7?'rear':le>0?'left':'right';
    if(k.out&&k.park)return;const lx=(x-b.x)*q-(z-b.z)*s,cor=(part==='nose'||part!=='rear'&&lz>=.5?0:2)+((part==='left'||part==='right'?le:lx)>0?0:1),care=1-.12*cl(k.q.exp,-1,1)-.10*cl(k.q.aw,-1,1),e=c*care*(1+(CAR?.10:.35)*this.wet)*(.75+.5*R());k.cor=cor;k.hitE=e;
    this.wear(k,part,.008*Math.min(e,3)+(e>2?.060*(e-2)**1.35:0),e,x,z);
    if(part==='nose'){
      if(!D.noseOff&&e>2.7&&R()<(e-2.7)*.45){this.noseOff(k,e>7?2:1,e,x,z)}else if(D.noseOff===1&&e>2.6)this.noseOff(k,2,e,x,z)}
    else if(e>2.4){const h=e-2.4,wheel=lz<0;this.panel(k,part,e,x,z);D.susp[cor]=cl(D.susp[cor]+h*.16*R(),0,1);   // a wheel takes it: steering at the front, axle at the back
      if(part!=='rear'){if(wheel)D.axle=cl(D.axle+h*.10*R(),0,1);else D.steer=cl(D.steer+(part==='left'?-1:1)*h*.12*R(),-1,1)}
      else{D.axle=cl(D.axle+h*.06*R(),0,1);if(R()<h*.05)D.chain=Math.max(D.chain,.15)}
      if(D.axle>=.95||e>5&&R()<.10)this.retire(k,part==='rear'||wheel?'axle':'steering');else if(Math.abs(D.steer)>=.95)this.retire(k,'steering')}
    if(e>9)this.retire(k,'crash');this.fix(k)}
  // side pods and the rear bumper of a kart: first a bracket goes and the panel hangs and drags, then it is off. State 1 and 2, like the nose
  panel(k,part,e,x,z){const D=k.dmg,R=this.R2,i=part==='left'?0:1,o=part==='rear'?D.tail:D.pod[i];if(o>1)return;const g=o?(e-2.6)*.45:(e-2.9)*.26+(D[part]>.6?.12:0);if(R()>=g)return;const l=e>6.5||o?2:1;if(part==='rear')D.tail=l;else D.pod[i]=l;D[part]=Math.max(D[part],l>1?.8:.5);k.lv[part]=Math.max(k.lv[part],l);this.ev('damage',k.id,null,{part,off:l,level:l,x,z,force:e})}
  // A car breaks at one corner or one wing. susp, lost, punc, leak and shred go by wheel: front left, front right, rear left, rear right
  hurtCar(k,c,x,z,nx,nz,o){const b=k.b,D=k.dmg,R=this.R2,s=Math.sin(b.yaw),q=Math.cos(b.yaw),fw=nx*s+nz*q,le=nx*q-nz*s,lz=(x-b.x)*s+(z-b.z)*q,lx=(x-b.x)*q-(z-b.z)*s,part=fw>.7?'nose':fw<-.7?'rear':le>0?'left':'right',cor=(part==='nose'||part!=='rear'&&lz>=0?0:2)+((part==='left'||part==='right'?le:lx)>0?0:1);
    if(k.out&&k.park)return;const care=1-.12*cl(k.q.exp,-1,1)-.10*cl(k.q.aw,-1,1),e=c*care*(1+.10*this.wet)*(.75+.5*R());k.cor=cor;k.hitE=e;
    this.wear(k,part,.008*Math.min(e,3)+(e>2?.060*(e-2)**1.35:0),e,x,z);
    if(part==='nose'){if(!D.noseOff&&e>2.7&&R()<(e-2.7)*.45){D.side=Math.abs(lx)<.2?R()<.5?1:-1:Math.sign(lx);this.noseOff(k,e>7?2:1,e,x,z)}else if(D.noseOff===1&&e>2.6)this.noseOff(k,2,e,x,z);
      if(Math.abs(lx)>.5&&e>3.4){D.susp[cor]=cl(D.susp[cor]+(e-3.4)*.12*R(),0,1);D.steer=cl(D.steer+(lx>0?-1:1)*(e-3.4)*.06*R(),-1,1)}}
    else if(e>2.4){const h=e-2.4,wheel=lz<0,u=R();
      if(part!=='rear'){if(wheel)D.axle=cl(D.axle+h*.10*u,0,1);else D.steer=cl(D.steer+(part==='left'?-1:1)*h*.12*u,-1,1)}else D.axle=cl(D.axle+h*.06*u,0,1);
      D.susp[cor]=cl(D.susp[cor]+h*.12*u,0,1);if(part==='rear'&&e>3&&R()<(e-3)*.20)this.wingOff(k,e>6.5||D.rw?2:1,e,x,z)}
    // the edge of a front wing cuts the tyre ahead; a hard knock against a wheel or the wall can also break the bead
    if(part!=='nose'&&!D.punc[cor]&&e>1.3&&(o||e>3)&&R()<(part==='rear'||cor>1?.017:.010)*Math.min(4,e-.8))this.puncture(k,cor,R()<.35);
    if(part!=='nose'&&e>2.4&&(D.axle>=.95||e>5&&R()<.10))this.retire(k,cor>1?'axle':'steering');else if(Math.abs(D.steer)>=.95)this.retire(k,'steering');
    if(e>9)this.retire(k,'crash');this.fix(k)}
  // w: which wheel. now: it goes at once, otherwise it loses its air over half a minute or more
  puncture(k,w,now){const D=k.dmg;if(D.punc[w]||k.fin||this.live&&!this.qs)return;D.punc[w]=now?1:.02;k.race.punct||=k.lap;D.leak[w]=now?0:.010+.022*this.R2();this.ev('puncture',k.id,null,{wheel:w,slow:!now,level:now?2:1,x:k.x,z:k.z});this.fix(k)}
  wingOff(k,l,e,x,z){const D=k.dmg;if(D.rw>=l)return;D.rw=l;D.rear=Math.max(D.rear,l>1?1:.5);this.ev('damage',k.id,null,{part:'wing',level:l,x,z,force:e})}
  // the same for a kart: a rear wheel slides off the end of a bent axle, a front stub axle folds away
  broken(k,why){const D=k.dmg,R=this.R2,e=k.hitE||4,s=D.steer<0?0:1,c=why==='axle'?k.cor>1?k.cor:2+(R()*2|0):why==='steering'?k.cor<2?k.cor:s:k.cor??(R()*4|0),tear=w=>{D.susp[w]=1;D.lost[w]=Math.max(D.lost[w],e>5.5&&R()<(w>1?.5:.22)?2:1)};tear(c);
    if(why==='crash'){if(R()<.4)tear(c^2);if(c<2||R()<.4){D.noseOff=2;D.nose=1}if(R()<.5)D.pod[c&1]=Math.max(D.pod[c&1],1+(R()*2|0));if(c>1&&R()<.6)D.tail=Math.max(D.tail,1+(R()*2|0))}}
  // the end of a race for this car: what hangs off it
  wreckage(k,why){const D=k.dmg,R=this.R2,e=k.hitE||5,c=why==='axle'?k.cor>1?k.cor:2+(R()*2|0):why==='steering'?k.cor<2?k.cor:D.steer<0?0:1:k.cor??(R()*4|0),tear=w=>{D.susp[w]=1;D.lost[w]=Math.max(D.lost[w],e>7&&R()<.32?2:1)};tear(c);
    if(why==='crash'){if(R()<.45)tear(c^2);if(c<2||R()<.3){if(D.noseOff<2)D.side=c%2?-1:1;D.noseOff=2;D.nose=1;D.cone=R()<.45?1:0}else{D.rw=2;D.rear=1}}}
  wear(k,part,x,e,px,pz){const D=k.dmg,o=D[part];D[part]=cl(o+x,0,1);const l=D[part]>=.75?2:D[part]>=.33?1:0;if(l>k.lv[part]){k.lv[part]=l;this.ev('damage',k.id,null,{part,level:l,x:px,z:pz,force:e})}}
  noseOff(k,l,e,x,z){k.dmg.noseOff=l;k.dmg.nose=Math.max(k.dmg.nose,l>1?1:.5);if(k.lv.nose<l||l===2){k.lv.nose=l;this.ev('damage',k.id,null,{part:'nose',level:l,x,z,force:e})}}
  retire(k,why){if(k.out||k.fin||this.state==='grid')return;if(this.live&&!(CAR&&why==='stuck'&&this.qs&&!k.rail)){k.dmg.axle=Math.min(k.dmg.axle,.8);k.dmg.steer=cl(k.dmg.steer,-.8,.8);k.dmg.chain=Math.min(k.dmg.chain,.5);return}  // bent, but it finishes the session
    this.endMove(k,'lost');k.out=why;k.retired=true;if(why!=='stuck')k.dmg[why==='steering'?'steer':why==='crash'?'axle':why]=1;this.outs++;k.side0=0;if(/axle|steering|crash/.test(why))CAR?this.wreckage(k,why):this.broken(k,why);this.ev('retire',k.id,null,{reason:why,lap:k.lap});this.fix(k)}
  // what the damage does to the kart
  fix(k){const D=k.dmg,b=k.b,f=k.fresh??=b.power;b.bend=.016*D.steer;b.gr=1-.045*D.axle;b.wob=D.axle;b.air=1+(D.noseOff===2?.035:D.noseOff?.05:0)+.02*D.nose;b.gf=1-(D.noseOff?.012:0)-.01*Math.abs(D.steer);b.power=f*(1-.5*D.chain);if(CAR){b.wing=1-(D.noseOff===2?.55:D.noseOff?.22:0);b.wingR=1-(D.rw===2?.55:D.rw?.14:0);if(D.rw)b.air+=D.rw===2?-.10:.03;let m=0;for(let i=0;i<4;i++){const p=D.punc[i],f=p*p,l=D.lost[i];m=Math.max(m,p>.3?.35+.65*p:0);b.tp[i]=l?.35:1-.34*f-.12*D.shred[i];b.trr[i]=l?.30:.035*f+.05*D.shred[i];b.sink[i]=l?.07:.040*f+.022*D.shred[i]}D.limp=D.rw===2?Math.max(m,.8):m}k.slow=(CAR&&D.noseOff?.02*D.noseOff:0)+.008*Math.abs(D.steer)+.010*D.axle+(D.noseOff?.003:0)+(CAR?.02*D.rw:0);if(!CAR){const u=D.pod[0]+D.pod[1];b.air+=.012*u+.010*D.tail;k.slow+=.0015*u+.001*D.tail;let m=0;for(const x of D.susp)m=Math.max(m,x);b.gr-=.012*Math.max(D.susp[2],D.susp[3]);b.gf-=.010*Math.max(D.susp[0],D.susp[1])}}
  // slow wear: rough ground, big landings, the wall, a chain on its way out
  ageing(k,dt){const b=k.b,D=k.dmg,gw=b.grass[0]+b.grass[1]+b.grass[2]+b.grass[3];if(b.wall>0){const c=b.wall;b.wall=0;if(c>.6){const n=b.d>0?1:-1;this.hurt(k,c*.8,b.x+b.tz*n*.8,b.z-b.tx*n*.8,b.tz*n,-b.tx*n)}}
    if(gw>1&&b.vf>9){this.wear(k,'nose',.012*dt*gw/4*b.vf/15,1,k.x,k.z);if(b.vf>16)D.axle=cl(D.axle+.004*dt,0,1);if(this.R2()<.0004*dt*60)D.steer=cl(D.steer+(this.R2()-.5)*.2,-1,1);this.fix(k)}
    if(CAR&&!k.out){let ch=0;for(let w=0;w<4;w++){const p=D.punc[w];if(!p)continue;if(p<1){D.punc[w]=Math.min(1,p+D.leak[w]*dt*(p>.6?4:1));if(p<.3&&D.punc[w]>=.3)this.ev('puncture',k.id,null,{wheel:w,slow:true,level:2,x:k.x,z:k.z});ch=1}else if(D.shred[w]<1){D.shred[w]=Math.min(1,D.shred[w]+dt*Math.max(0,b.vf-12)/3200);ch=1}}if(ch&&(k.fixT=(k.fixT||0)+dt)>.25){k.fixT=0;this.fix(k)}}
    if(this.t>k.chainT&&!D.chain&&!k.fin)D.chain=.12;
    if(D.chain&&!k.out&&!k.fin){D.chain=cl(D.chain+dt*(.010+.02*k.b.thr*D.chain),0,1);if(D.chain>=1)this.retire(k,'chain');this.fix(k)}}
  // out of the race: lift, look for the nearer side, roll onto the grass and stop well clear of the track
  recover(k){k.rec=new Recovery(this,k);this.recs.push(k)}
  pullOff(k,h,sp){const b=k.b;k.incT=.3;k.inc='off';if(!k.side0)k.side0=Math.abs(b.d)>.6?Math.sign(b.d):-turnOf0(b.dist);const sd=k.side0,a=b.d*sd,wl=WALLD[sd>0?0:1],tight=Math.min(wl[b.fi],wl[(b.fi+Math.round(9/DS))%N])<HALF+5.6,far=tight?Math.min(wl[b.fi]-.5,HALF+1.1):HALF+5.4;   // between the walls of a bridge or cutting nobody stops: roll or be pushed on to the grass beyond
    if(sp<1.3&&(a>HALF+4.4||sp<.5||k.halt>2)){if((k.halt+=ADT)>.4){k.park=1;b.brkC=1;b.thrC=0;b.steerC=0;b.push=0;b.vx=b.vz=b.r=0;b.wa=b.wf[0]=b.wf[1]=0;k.incT=k.spin=0;k.solid=Math.abs(b.d)<HALF+1.2;this.recover(k)}}else if(sp<1.3)k.halt+=ADT;else k.halt=0;
    const o=T.pos(b.dist+5+sp*.25,sd*Math.min(far,Math.max(a+.6+sp*.10,0)),k.tp),cr=sp>3?Math.atan2(b.vx,b.vz):b.yaw,eta=wrap(Math.atan2(o.x-b.x,o.z-b.z)-cr),kd=2*Math.sin(cl(eta,-1.2,1.2))/Math.max(4,Math.hypot(o.x-b.x,o.z-b.z));
    b.steerC=cl(kd*WB*(1+sp*.03)+(kd*sp-b.r)*.07,-.45,.45);b.thrC=k.out==='chain'||k.out==='crash'?0:sp<7&&a<HALF+4?.3:0;const want=a>HALF+3.6?0:Math.max(6,Math.sqrt(1.2*G/Math.max(.004,Math.abs(kd))));b.brkC=b.vf<-.2?.7:sp>want+1?cl((sp-want)*.06,0,.4):0;if(b.vf<-.2)b.thrC=0;b.push=0;
    }

  // ------------------------------------------------------------------------------------------------- one driver, 60 times a second
  think(k){
    const b=k.b,q=k.q,v=b.vf,sp=Math.hypot(b.vx,b.vz),R=this.r,wet=this.wet,W=this.W,K=this.karts,{TG,TF,TW}=this;
    if(this.rolling&&(this.state==='grid'||this.t<k.react)&&!k.jumped){if(this.state==='grid'&&k.jump&&k.i<2&&k.b.dist>-YELLOW-14*k.jump&&k.b.dist<0){k.jumped=1;this.ev('jump',k.id,null,{kind:'jump'})}else{this.rollUp(k);return}}
    if(this.state==='grid'&&!this.rolling&&k.jump&&this.clock>this.out-k.jump){b.brkC=0;b.thrC=.75;b.steerC=0;if(!k.jumped&&b.vf>.5){k.jumped=1;this.ev('jump',k.id,null,{kind:'jump'})}return}
    if(this.state==='grid'&&!this.rolling){k.blip+=ADT;b.steerC=0;b.brkC=1;const up=this.lightsOn>=3;b.thrC=KZ?up?cl((9800+900*Math.sin(k.blip*3+k.i)-b.we*9.549)/2600,0,.55):Math.max(0,Math.sin(k.blip*2.2+k.i)-.6)*.5:up?cl(.10+.10*Math.sin(k.blip*7)+.05*Math.sin(k.blip*17),0,.22):Math.max(0,Math.sin(k.blip*2.2+k.i)-.8)*.6;return}
    {const c=b.fi;if(k.tc!==c){const g=(c-k.tc+N)%N;if(g<8)for(let i=1;i<=g;i++){const j=(k.tc+i)%N;k.tr[j]=v;k.tt[j]=this.t}k.tc=c}}      // where and when: what a follower sees
    if(this.t<k.react&&!k.jumped&&!this.rolling){b.brkC=1;b.thrC=KZ?cl((10400-b.we*9.549)/2600,0,.55):.15;return}
    const h=wrap(b.yaw-Math.atan2(b.tx,b.tz)),off=Math.abs(b.d)-HALF,beta=sp>2.5?Math.atan2(b.vl,b.vf):0;
    b.push=0;k.cool-=ADT;k.errT-=ADT;
    if(k.fin&&!k.out&&this.turnIn(k))return;
    if(k.out&&!k.spin){k.dv=b.d-at(E1,b.dist);k.dvv=k.dva=0;this.pullOff(k,h,sp);return}
    // ---- a spin: feet on the brake until it stops, look for a gap, get turned round, go again
    if(!k.spin&&sp>3&&Math.abs(h)>1.3&&this.t<k.spinT+3)k.spin=.5;                                             // same accident, not a new one
    if(!k.spin&&((Math.abs(beta)>1.05&&sp>6)||Math.abs(h)>1.75)){k.spinT=this.t;k.spin=.01;k.errT=0;this.endMove(k,'lost');this.ev('spin',k.id);k.stat.spin=(k.stat.spin||0)+1;this.slip(k,-12);k.wait=.6+R()*.8}
    if(k.spin){k.spin+=ADT;k.incT=1.2;k.inc='spin';b.brkC=1;b.thrC=0;b.steerC=cl(beta,-.4,.4)*(sp>4?1:0);
      if(sp<1.4||k.spin>7){k.wait-=ADT;b.steerC=cl(-h*.5,-.5,.5);
        if(k.wait<0&&(this.clearBehind(k,Math.abs(h)>.7?26:15)||k.spin>7)){
          if(Math.abs(h)>.55){b.brkC=0;b.push=1;b.pushV=k.spin>14?1:k.spin>9?-.8:.15;b.pushYaw=-Math.sign(h)*1.5}
          else k.spin=0}}
      k.dv=b.d-at(E1,b.dist);k.dvv=k.dva=0;return}
    // ---- stopped without wanting to: a push from a marshal
    if(k.still>3.4)k.still+=ADT;else if(sp<1.1&&this.t>8)k.still+=ADT;else k.still=0;if(k.still>4&&(sp>4||(sp>2&&b.vf>2&&Math.abs(h)<.7)))k.still=0;

    // ---- where am I going and what is coming
    const me=b.dist,ix=b.fi,racing=!this.live&&!k.fin,Lp=Math.max(4.4,2.0+v*.235*(off>0?1.25:1)),sa=me+Lp;
    const e1=at(E1,sa),e0=at(E0,sa),e2=at(E2,sa),dHere=b.d-at(E1,me),zn=W.zn[ix],zi=W.zi[ix],Z=W.Z[zi],prevZ=W.Z[(zi+W.Z.length-1)%W.Z.length],kA=at(K1,me+Lp+v*.35);
    const nb=W.nb[ix],turn=Math.abs(kA)>.010?Math.sign(kA):zn<v*.8?Z.s:0;                                       // the inside of the corner that matters now
    // a kart in the inside or outside lane keeps its place in that lane as the ideal line swings across the road
    {const side=k.dv>0?1:0,g=(side?e2:e0)-e1,g0=side?k.lg1:k.lg0;if(Math.abs(g0)>.8)k.lu=cl(k.dv/g0,0,1);else k.lu+=((nPairs(k)?1:0)-k.lu)*ADT*1.5;
      if(Math.abs(g-g0)<.6)k.dv+=k.lu*(g-g0);k.lg0=e0-e1;k.lg1=e2-e1}
    // ---- who is around: tow, neighbours, the kart in front
    let sqv=99,outN=99,outS=0,outD=0,jam=false;let A=null,ag=1e9,B=null,bg=1e9,draft=0,lo=-9,hi=9,cap=99,capT=99,capA=0,urgent=0,wildNear=false,close=0,nPair=0,ease=0;const mu0=1-.33*wet;
    const O=this.road,nk=O.length,tk=++k.look,slowly=k.fin||this.live&&k.stage==='out',back=slowly?-55:-12;let fl=null,flg=1e9;
    for(let dir=1;dir>-2;dir-=2)for(let e=1;e<nk;e++){const o=O[(k.ri+dir*e+nk)%nk],oi=o.i,c=o.b,ds=gapM(b,c);if(dir>0?ds>48||ds<-3:ds<back||ds>3)break;if(k.seen[oi]===tk)continue;k.seen[oi]=tk;if(slowly&&ds<2&&-ds<flg&&!o.fin&&!o.out&&!o.rail&&(!this.live||o.stage==='fly')&&c.vf>8){flg=-ds;fl=o}if(ds<-12)continue;
      const dq=b.d-c.d,aq=Math.abs(dq),rv=v-c.vf,lost=Math.abs(c.d)>HALF+1.4,wild=o.spin>0||c.push>0,od=c.d-at(E1,c.dist);
      if(o.out!==null){                                                                                           // out of the race: nobody's rival, tow or guide, only something to drive past, everybody on the same side
        const men=o.rec&&o.rec.work==='push';if((o.park?!o.solid&&!(men&&Math.abs(c.d)<HALF+2.4):Math.abs(c.d)>HALF+1.6)||ds<-3)continue;wildNear=true;const w=men?3.4:o.rec?2.9:2.35,room=HALF-.45,fi=c.fi,lv=o.park?0:c.vx*T.TZ[fi]-c.vz*T.TX[fi],cd=cl(c.d+lv*cl((ds-1.5)/Math.max(3,b.vf-Math.max(0,c.vf)),0,1.3),-HALF-1.5,HALF+1.5),ad=Math.abs(b.d-cd);let s=o.pass||(o.side0?-o.side0:cd>0?-1:1);if(o.park&&!men&&ad>.4&&Math.abs(cd)+w<room+.6)s=Math.sign(b.d-cd);if(ad>(ds<6?1.2:o.park?1.5:.9)&&ds<Math.max(6,b.vf*(o.park?.9:1.6)))s=Math.sign(b.d-cd);if(ds>1&&outN>ds)outN=ds,outS=s,outD=cd;else if(ds>1&&outN<90&&ds-outN<9)s=(cd-outD)*outS>4.3&&(Math.abs(cd+outS*w)>EDGE||(b.d-cd)*outS<0)?-outS:outS;urgent=Math.max(urgent,s*(b.d-cd)<w-.5&&ds<b.vf*1.3?1:.6);
        const l=at(E1,c.dist),t=s>0?Math.min(cd+w,Math.max(room,cd+(men?2.3:1.75))):Math.max(cd-w,Math.min(-room,cd-(men?2.3:1.75)));if(s>0)lo=Math.max(lo,t-l);else hi=Math.min(hi,t-l);if(Math.abs(t)>EDGE)k.squeeze=this.t+.5;
        if(ds>0){cap=Math.min(cap,Math.max((men&&Math.abs(c.d)<HALF+1.5?12:17)-3*wet,v-4*ADT*60*.02));if(s*dq<1.55)cap=Math.min(cap,Math.max(s*dq>1.2?9:6.5,Math.sqrt(Math.max(0,c.vf)**2+2*4.6*mu0*Math.max(0,ds-LEN-1.6))))}continue}
      if(v<3&&c.vf<3&&!o.spin&&!k.spin&&this.t>12&&!o.rail){if(ds<-.3||ds<=.3&&oi>k.i)continue;if(ds<4.2&&aq<2.3&&(o.jam||o.still<2.5)){cap=0;jam=true;continue}}
      if(ds>1.2&&ds<30&&aq<1.95)draft=Math.max(draft,(Z.arm>0?.86:.68+.08*BROAD)*(1-ds/36)*(1-aq*aq/4));
      else if(ds<-1.2&&ds>-3.6&&aq<1)close=Math.max(close,.05);                                                   // a kart tucked right behind fills the hole in the air
      if(lost&&!wild){k.sd[oi]=0;continue}
      if(ds>0){const easy=!slowly&&(o.fin||this.live&&o.stage==='out')&&!wild,slow=easy?rv>-1&&ds<9+rv*2.4:(wild||(rv>3&&c.vf<.62*this.V[c.fi]))&&ds<(wild?14+6*q.aw:8)+rv*rv*.11+v*.5;
        if(slow&&!lost){wildNear=wildNear||wild;urgent=1;const w=wild?2.4:easy?2.35:1.8,s=aq>.9&&(dq>0?HALF-.5-c.d:c.d+HALF-.5)>w-.4?Math.sign(dq):c.d>0?-1:1,l=at(E1,easy?c.dist+c.vf*cl((ds-1.2)/Math.max(1,rv),0,2.6):c.dist);
          if(s>0)lo=Math.max(lo,Math.min(c.d+w,HALF-.5)-l);else hi=Math.min(hi,Math.max(c.d-w,-HALF+.5)-l);
          if(wild)cap=Math.min(cap,Math.max(9,v-1.5+Math.max(0,ds-12)*.6));
          if(aq<w-(easy?.6:.05))cap=Math.min(cap,Math.max(aq>1.55?5:1,Math.sqrt(Math.max(1,c.vf*Math.abs(c.vf)+2*4.8*mu0*Math.max(0,ds-LEN-.8)))))}
        if(ds<ag&&!lost&&(aq<3.4||ds>3)){ag=ds;A=o}}
      else if(-ds<bg){bg=-ds;B=o}
      if(wild||lost)continue;
      // side by side: decided once, kept until one of the two is clearly clear
      const latv=b.vl-c.vl+(h-wrap(c.yaw-Math.atan2(c.tx,c.tz)))*v;
      if(k.sd[oi]){if(Math.abs(ds)>2.75||(ds>1.75&&k.tgt!==o&&k.ph===0&&Math.abs(od)<.6)||(Math.abs(ds)>2.35&&o.tgt!==k&&Math.abs(dHere)<.55))k.sd[oi]=0}
      else if(aq>.95&&(ds>=0?ds<1.95:ds>-(1.72+.25*cl(q.aw,-1,1))))k.sd[oi]=dq>0?1:-1;
      if(!k.sd[oi]&&ds<0&&ds>-3&&aq>.95&&Math.abs(dHere)>.55&&dHere*dq>0)k.sd[oi]=dq>0?1:-1;                  // coming back from a wide moment: looks before closing the door
      if(!k.sd[oi]&&o.tgt===k&&o.ph>0&&ds<0&&ds>-2.7-.4*q.aw&&aq>.8)k.sd[oi]=dq>0?1:-1;                              // sees the attack coming and leaves the room
      let s=k.sd[oi];if(k.tgt===o&&k.ph>0&&ds>0){if(k.mz===-2&&ds<LEN+2.6&&aq>.6&&dq*k.side<0)k.side=-k.side;s=k.side}   // the other one crossed over: take the side I am on
      if(s){nPair++;if(ds>.25&&k.ph===0){const out=turn!==0&&s!==turn;ease=Math.max(ease,(out?X1:.008)*(out&&X6?cl(ds-X6,0,1.6):cl(ds,.3,1.6)))}const oDev=.6*o.dv+.4*od,inner=turn!==0&&s===turn;
        // the kart on the inside takes the inside lane; the one outside leaves it that room and no more
        const re=k.rel&&k.rel[oi],room=SEP+.42*BROAD+(Z.arm>0?.22:0)+.1*NARROW+(re?.07*re.r-.13*re.h:0)+.10*wet+(turn?.10+.22*cl((Math.abs(kA)-.02)/.05,0,1):0)+(slowly||o.fin||this.live&&o.stage==='out'?.4:0);let need=oDev+s*room;
        if(!slowly&&(o.fin||this.live&&o.stage==='out'))for(let w=0;w<1.3;w+=.3){const x=c.d-at(E1,sa+v*w)+s*room;need=s>0?Math.max(need,x):Math.min(need,x)}   // it stays at the edge while my line swings
        // the road closes in at the apex: look half a second and a second ahead so the room is there in time
        if(!inner)for(const w of LOOK){const l=s*EDGE*-1-at(E1,sa+v*w),od2=s>0?Math.max(oDev,l):Math.min(oDev,l),n2=od2+s*room;need=s>0?Math.max(need,n2):Math.min(need,n2)}
        if(inner&&!(!slowly&&(o.fin||this.live&&o.stage==='out'))){const inn=(s>0?e2:e0)-e1;need=s>0?Math.min(need,Math.max(inn,oDev+1.5)):Math.max(need,Math.min(inn,oDev-1.5))}
        if(inner&&k.sdT!==zi){k.sdT=zi;k.crowd=this.R2()<.04*Math.exp(1.5*q.ag+(re?.9*re.h-.9*re.r:0)-.4*q.exp)?oi:-1}
        if(inner&&k.crowd===oi){need-=s*.5*cl((25-W.past[ix])/10,0,1);if(ds>-1.2&&W.past[ix]<30)o.crowdT=this.t+.4}
        if(racing&&Math.abs(c.d)>HALF+.30&&c.d*s<0&&aq<2.3&&Math.abs(ds)<1.6&&v>8&&o.errT<=0&&!o.spin&&!o.wide&&!(k.pushed>this.t)&&this.t>(k.pushT||0)){k.pushT=this.t+8;o.pushed=this.t+1.5;this.ev('push',k.id,o.id,{x:c.x,z:c.z})}
        if(s>0)lo=Math.max(lo,need);else hi=Math.min(hi,need);if(ds>.35||ds>-.35&&(turn===0?oi<k.i:!inner))sqv=Math.min(sqv,c.vf);
        const sep=s*dq,pred=sep+s*latv*.35;
        if(Math.abs(ds)<2.1&&Math.min(sep,pred)<1.66+.2*BROAD){urgent=Math.max(urgent,.6);if(ds>.35&&Math.min(sep,pred)<1.5)cap=Math.min(cap,Math.max(5,c.vf-.5-1.6*cl(1.5-Math.min(sep,pred),0,1.2)))}}
      // nose to tail: drive the speed the kart ahead had at this very spot, a fixed time later
      if(ds>1.2&&ds<40){const pq=Math.abs(dq+latv*.30),pl=Math.abs(k.dv-o.dv),own=s||(k.tgt===o&&k.ph>0),tc=cl((ds-LEN-.15)/Math.max(.3,rv),0,1.3),aim=aq+(dq*latv>0?1:-1)*Math.abs(latv)*tc,blk=own?(k.tgt===o&&k.ph===1?(k.mz===-2?Math.min(aim,aq)<1.7&&aq<1.85:aim<1.42&&aq<1.42):Math.min(aq,pq)<1.42):Math.min(aq,Math.max(pq,.5*(pq+pl)))<1.8||pl<1.15&&aq<BX||this.live&&!slowly&&o.stage==='fly'&&rv<7||!own&&rv>.3&&ds<14&&this.meets(k,o,c.dist+c.vf*Math.min(1.8,(ds-1.2)/rv));
        if(blk){const g=ds-LEN*(1+.12*Math.abs(Math.sin(c.yaw-b.yaw))),set=(k.ph===1&&k.tgt===o)||k.run===o;
          const cv=c.vf+cl(c.ax,-8,0)*(set?.10:.20+.12*wet)*(1+.6*cl(q.aw,-1.2,1))+(set?0:cl((o.vt??c.vf)-c.vf,-3,0)*(.35+(.25+.25*BROAD)*wet));cap=Math.min(cap,g>.2?cv+Math.sqrt(2*(set?3.4:2.5)*mu0*Math.max(0,g-(.32+.10*q.aw+(.10+.45*BROAD)*wet+(zn<v*1.6?(Z.arm>0?.35:.4*NARROW+.3*PRECISE):0)+(k.fin?2.2:this.live?(set||k.qd?0:.9):this.t<62?.15+.55*wet:0)))):c.vf-(set&&own?(g>.1?-.05:.25):.7+1.6*cl((.2-g)/.4,0,1)));
          const cell=(ix+Math.round(v*.115/DS))%N,ta=o.tt[ix];
          if(ta>0&&this.t-ta<1.6&&!set&&!(k.lap<2&&this.t<16&&c.ax>-2)){                                          // away from the start everybody accelerates together and the gaps open by themselves
const gs=this.t-ta,hu=k.hunt&&k.zone===zi&&this.t>8,des=Math.max(k.ran+((hu?.140:.170)+(WX[0]+.05*BROAD)*wet)+(k.fin?.22:0)+(this.live&&!k.qd?.16:0)+(this.t<14?.05:this.t<45?.02:0),(LEN+(hu?.90:1.12)+WX[1]*wet+(Math.abs(o.dv)>.9?.5:0))/Math.max(4,o.tr[cell]<v&&o.tt[cell]>ta?o.tr[cell]:v)),r=o.tt[cell]>ta?cell:c.fi;
            const vf=o.tr[r]+(gs-des)*v*(1.5+.45*Math.min(0,q.aw));if(vf<capT){capT=Math.max(vf,c.vf-(this.t<16?1.5:4));const r2=(r+3)%N;capA=o.tt[r2]>ta?(o.tr[r2]-o.tr[r])/(3*DS)*v:0}}}}}
    if(jam&&k.still>2)for(const s of b.d>0?[-1,1]:[1,-1]){const t=b.d+s*2.4;if(Math.abs(t)>EDGE+.2)continue;let free=true;for(let e=-6;e<=6&&free;e++){const o=O[(k.ri+e+nk*6)%nk];if(o===k||o.park&&!o.solid)continue;const g=near(o.b.dist-me);if(g>-2.6&&g<5&&(o.b.d-b.d)*s>.2&&Math.abs(o.b.d-t)<1.7)free=false}if(free&&this.clearBehind(k,25)){jam=false;cap=5;urgent=1;if(s>0)lo=t-e1;else hi=t-e1;break}}   // nobody beside: round the lot of them
    k.jam=jam;                                                                                                   // held up by one that is itself held up; one that just stands there gets driven round
    if(nk>1)for(let i=0;i<nk;i++)if(k.sd[i]&&k.seen[i]!==tk)k.sd[i]=0;
    let yel=0,nh=0,hg=999;for(const z of this.haz){let g=z-b.s;if(g<0)g+=L;if(g>4&&g<130){nh++;hg=Math.min(hg,g)}if(g>8&&g<95)yel=Math.max(yel,g<60?1:(95-g)/35)}
    if(Z.arm>0&&k.ph===1)draft=Math.max(draft,.85);b.draft+=(draft+close-b.draft)*.06;                              // pulls out late: the swing out of the tow carries it alongside
    // out laps and laps home: well off the pace, off the line when somebody on a fast lap comes up
    if(fl&&flg<18+Math.max(0,fl.b.vf-v)*4.5){if(!k.asd){const x=at(E1,me+v*1.2)+e1,y=b.d-fl.b.d;k.asd=flg<9?(Math.abs(y)>.5?Math.sign(y):b.d>0?1:-1):Math.abs(b.d)>1.6?Math.sign(b.d):x>0?-1:1}}else k.asd=0;
    const aside=k.asd||0;
    const pressed=B&&bg<v*.35?1:0,m5=(k.momentum-50)/50;

    // ---- racecraft. One decision per braking zone, then the driver sticks to it
    // qualifying: a slower kart on its own fast lap gets passed as soon as it costs time; one that is as quick is worth following for its tow
    let duel=racing;if(this.live&&!CAR&&k.stage==='fly'&&!k.fin){const q2=A&&A.stage==='fly'&&!A.out&&ag<LEN+v*.5;k.trf=q2?(k.trf||0)+ADT:Math.max(0,(k.trf||0)-ADT*.5);const d=q2?k.q.f+k.q.mid-A.q.f-A.q.mid:0;duel=!!q2&&!this.seat&&(d+k.lapF-A.lapF>QP&&k.trf>.4||d>.0005&&k.trf>4);k.qd=duel}
    k.run=null;                                                                                                   // the kart I am taking a run at: close right up instead of holding the gap
    if(k.ph)this.move(k,zn,zi,v,off);
    else if(A&&duel&&!A.fin&&!A.out&&this.t>X2&&zi!==k.zDone&&k.cool<=0&&off<-.2&&!wildNear&&k.errT<=0&&!this.yellowAt(b.s,zn)){
      const back=k.lostTo===A&&this.t-k.lostAt<9;                                                                  // the kart that just went by: its exit was compromised, go straight back at it
      if(k.zone!==zi){k.zone=zi;k.zRoll=(R()+R()-1)*cl(1.3-.6*q.ovt-.3*q.exp,.2,3);k.zN=R();k.zO=this.R2()<cl(.20+.32*outer(Z,this.W.V)+.08*q.ag+.10*q.ovt+.05*m5+.10*wet,.02,.6);k.hot=k.lap<2||k.lap>=this.end-1;k.hunt=!racing||R()<cl(HUNT+(k.hot?X7:.10)+.15*q.ag+.10*q.ovt+.10*m5+(back?.35:0)+(k.rel&&k.rel[A.i]?.25*k.rel[A.i].h:0)-.20*Z.hard+NARROW*(-.12+.3*q.brave)-.2*PRECISE+(Z.arm>0?.45:Z.arm*.25),.03,.95)}  // sit in the tow this time, or go for it
      const kx=Math.min(zn>v*1.1?9:0,9)&&Math.max(Math.abs(at(K1,me+v*.45)),Math.abs(at(K1,me+v*.8)),Math.abs(at(K1,me+v*1.1))),calm=Math.abs(kA)<.018&&Math.abs(at(K1,me))<.018&&v*v*Math.max(Math.abs(kA),Math.abs(at(K1,me)),kx)<7.5*mu0,rv=v-A.b.vf,TT=zn/Math.max(12,.5*(v+W.V[Z.i])),exit=calm&&W.past[ix]<40&&rv>(k.lostTo===A&&this.t-k.lostAt<5?.1:.7)&&ag<LEN+2.8,win=calm&&zn>9&&zn<v*4.2+6;
      if(k.hunt&&calm&&zn>12&&ag<LEN+v*.6)k.run=A;
      if((win||exit)&&(k.hunt||ag<LEN+1)&&ag<LEN+v*.42&&nPair<2){
        const tow=.6*((b.draft-.7*A.b.draft)/.45),pred=ag-cl(rv,-1,3)*TT*.7-.5*tow*TT*TT*.8-.55-.3*q.ovt-.25*q.late;
        const ok=pred+k.zRoll+Z.hard-(racing?0:QO)<LEN*.62+(Z.arm>0?1.1:Z.arm*.5)+NARROW*(-.35+1.3*q.brave)-.45*PRECISE+.42*q.ag+.10*q.ovt+.35*m5+(back?.9+X4+.4*q.ovt:0)+(k.rel&&k.rel[A.i]?.5*k.rel[A.i].h-.25*k.rel[A.i].r:0);
        if(ok){const inD=Z.s*A.b.d,covered=(inD>1.5&&zn<v*1.4)||(A.def>0&&zn<v*1.8);let s=Z.s;
          if(covered)s=(k.zN<.30+X3+.3*q.ovt||exit)&&pred<1.0+X3||k.zO&&pred<1.3?-Z.s:0;else if(k.zO&&rv>-.1&&pred<LEN+.2&&Math.abs(A.b.d-Z.s*SEP)<EDGE+.8)s=-Z.s;                                                // over-under: give up the inside, aim for the better exit
          if(s){const want=A.b.d+s*SEP;let free=Math.abs(want)<EDGE+(s===-Z.s?.8:.35);
            for(let e=-4;e<=4;e++){const o=O[(k.ri+e+nk*4)%nk];if(o===k||o===A)continue;const g=near(o.b.dist-me);if(g>-2.5&&g<ag+LEN+.8&&(Math.abs(o.b.d-want)<1.55||g<2.6&&(o.b.d-b.d)*(want-b.d)>0&&Math.abs(o.b.d-b.d)<Math.abs(want-b.d)+1.5))free=false}   // nor through somebody beside me
            // pull out only when close enough to need it, or when the zone is about to begin
            if(free&&(ag<LEN+.55+Math.max(0,rv)*(s===-Z.s?1.9:1.45)||(zn<v*1.2&&ag<LEN+1.7))){k.ph=1;k.tgt=A;k.side=s;k.pT=0;k.hit=0;k.mz=zi;k.ext=s!==Z.s;k.race.attempts++;k.mvr={t:this.t,id:k.id,tgt:A.id,out:k.ext,pull:zn,ds:ag,pred,roll:k.zRoll,rv0:rv,z:zi,sbs:0}}}
          else k.zDone=zi}}
      if(zn<8)k.zDone=zi}
    if((BROAD||k.zN<(k.hot?X5:.8)&&k.hunt)&&A&&!k.ph&&duel&&!A.fin&&!A.out&&!A.spin&&this.t>14&&k.cool<=0&&off<-.2&&!wildNear&&k.errT<=0&&nPair<2&&zn>v*.7&&v>13&&ag<LEN+2.6+(nPairs(A)?2.4:0)&&v-A.b.vf>(nPairs(A)?-.6:-.05)+.35*wet&&!k.wide&&!this.yellowAt(b.s,zn)&&v*v*Math.max(Math.abs(kA),Math.abs(at(K1,me)),Math.abs(at(K1,me+v*.5)),Math.abs(at(K1,me+v)))<(10.5-5*wet)*mu0){
      const g1=EDGE-A.b.d,g2=EDGE+A.b.d,pf=zn<v*2.2?Z.s:g1>g2?1:-1;let sd=0;
      for(const s of[pf,-pf]){const want=A.b.d+s*(SEP+.25);if(Math.abs(want)>EDGE)continue;let free=true;for(let e=-5;e<=5&&free;e++){const o=O[(k.ri+e+nk*5)%nk];if(o===k||o===A)continue;const g=near(o.b.dist-me);if(g>-3-.8*Math.max(0,o.b.vf-v)&&g<ag+LEN+1.2&&(Math.abs(o.b.d-want)<1.8||g<3&&(o.b.d-b.d)*(want-b.d)>0&&Math.abs(o.b.d-b.d)<Math.abs(want-b.d)+1.7))free=false}if(free){sd=s;break}}
      if(sd){k.ph=1;k.tgt=A;k.side=sd;k.pT=0;k.hit=0;k.mz=-2;k.ext=false;k.race.attempts++;k.mvr={t:this.t,id:k.id,tgt:A.id,out:false,pull:zn,ds:ag,pred:0,roll:0,rv0:v-A.b.vf,z:zi,sbs:0}}else k.cool=.25}
    if(zi!==k.zDone&&zn>60&&k.ph===0)k.zDone=-1;
    // one move to cover the inside, made early or not at all
    if(k.def>0){k.def-=ADT;if(nPair)k.def=0}
    else if(B&&racing&&!k.ph&&this.t>10&&k.defZ!==zi&&zn<v*2.0&&zn>v*1.0){k.defZ=zi;const near2=bg<LEN+v*.13&&B.b.vf>v+.1;if(near2&&R()<cl(.40+.40*q.def+.10*q.ag+(k.rel&&k.rel[B.i]?.35*k.rel[B.i].h-.15*k.rel[B.i].r:0),.02,.95)){k.def=zn/v+1.1;k.wv=this.R2()<.11*Math.exp(1.2*q.ag-.5*q.exp-.3*q.def)?1:0;k.defT=0;k.defB=B}}
    k.atk=k.ph?1:0;

    // ---- the line: the ideal one plus an offset that moves like a kart does, never in a jump
    if((k.nT-=ADT)<0){const tired=this.t/this.RT*q.tire*260;k.nT=1.6+R()*3.2;k.nG=rn2(R)*q.nz*(1+tired);k.latG=rn2(R)*q.nl*(1+tired)}
    k.noise+=(k.nG-k.noise)*ADT*.9;k.lat+=(k.latG-k.lat)*ADT*1.1;
    let want=k.bias+k.lat;
    if(aside)want=aside*(HALF-.1)-e1;
    {const g=((PIT.leave.s-me)%L+L)%L;if(k.fin&&g<55&&me-k.finD>150)want=PIT.leave.d-e1;const j=me-PIT.join.s;if(k.stage==='out'&&k.lap===1&&j<PIT.blend.s1-PIT.join.s+6)want=Math.max(want,PIT.join.d-e1)}
    if(k.def>0){k.defT+=ADT;let sd=1;if(k.wv&&k.defT>.75&&zn>v*.7){sd=-1;if(k.wv===1&&k.defT>1.15){k.wv=2;this.ev('weave',k.id,k.defB.id)}}want=Z.s*1.75*sd-e1}
    if(A&&!k.ph&&ag<12&&v>19&&nb>12&&Math.abs(kA)<.006&&!nPair)want+=cl(A.dv,-.9,.9)*(.55+.3*q.aw);               // stay in the hole the kart ahead makes in the air
    {const q=wideAt[ix];if(q>=0&&k.wq!==q){k.wq=q;if(racing!==false||this.live){if(R2x(this)<k.wideP&&k.errT<=0&&!k.def&&!nPair&&bg>6&&ag>5&&zn>58)k.wide=WIDE[q]}}else if(q<0&&!k.wide)k.wq=-1;
      if(k.wide){const w=k.wide,n1=(w[1]-ix+N)%N;if(n1>N/2||nPair&&(w[2]>0?hi<9:lo>-9))k.wide=null;else{want=w[2]*(HALF+1.0)-e1}}}
    // squeezed: rather over the white line than into the other kart
    const edge=k.wide?HALF+1.05:k.squeeze>this.t?HALF+.5:aside?HALF-.1:k.crowdT>this.t?HALF+1.1:EDGE;
    if(sqv<99){const x=Math.max(lo>-9&&hi<9?lo-hi:0,lo+e1-HALF+.45,-HALF+.45-hi-e1);if(x>.12)cap=Math.min(cap,Math.max(6,sqv-.6-1.6*Math.min(x,1)))}
    if(lo>hi){const m=(lo+hi)/2;lo=hi=m}
    if(this.debris.length)want=this.dodge(me,v,want);
    want=cl(want,lo,hi);want=cl(want,-edge-e1,edge-e1);
    const er=k.errT>0?k.err:0;if(er===2)want=cl(dHere-turnOf(prevZ,Z,W.past[ix],zn)*.5,-HALF-.9-e1,HALF+.9-e1);
    {const w0=urgent>=1?4.6:urgent>0?3.7:k.ph===1?3.3:nPair||k.wide?2.8:1.9,am=urgent>=1?9:urgent>0?6:4.2;let a=cl(w0*w0*(want-k.dv)-2*w0*k.dvv,-am,am);const jm=(urgent>=1?70:urgent>0?38:20)*ADT;
      k.dva+=cl(a-k.dva,-jm,jm);k.dvv+=k.dva*ADT;k.dv+=k.dvv*ADT;const e=dHere-k.dv;if(Math.abs(e)>1.3){k.dv+=(Math.abs(e)-1.3)*Math.sign(e)*.1;k.dvv*=.95}}

    // ---- concentration: now and then it goes wrong in a braking zone
    const zone=nb<3&&v>17;if(zone&&!k.brz&&racing&&k.errT<=0&&this.t>7){
      const last=k.lap>=this.end-1?.5:0,press=(pressed||k.pos===1||last?1:0)*(.8*q.comp)+last*q.comp*.4+(pressed&&k.rel&&k.rel[B.i]?.5*k.rel[B.i].h:0);
      const c=q.err*(1+.5*wet)*(.48+press)*(1-.25*m5)*(k.ph?1.15+.25*q.ag:1)*(1+(this.t/this.RT)*q.tire*45),u=R();
      if(u<.0052*c){k.err=1;k.errT=1.3+R()*.4;this.slip(k,-5)}else if(u<.0082*c){k.err=2;k.errT=1.5;this.slip(k,-7)}else if(u<.00852*c){k.err=3;k.errT=1.6;this.slip(k,-3)}}k.brz=zone;

    // ---- speed from the profile, blended between the three lines at the kart's own offset
    const prog=this.t/this.RT;k.tyre=1-q.fade*TW*prog*(1+.4*q.ag*.3);b.grip=k.tyre*TG;
    let f=q.f+TF+q.steady+(b.slope<-.03?.006*q.brave:0)+k.noise-q.fade*.7*prog-(prog>.5?q.tire*(prog-.5)*2:0)-q.warm*Math.exp(-(this.t-(k.joinT||0))/q.warmT)+.0032*m5;
    const cornering=Math.abs(at(K1,me))>.02;if(cornering)f+=q.mid;
    if(this.live&&k.stage==='fly')f+=k.lapF;f-=ease*(nPair>1?1.6:1)+k.slow;if(wet&&racing&&this.t>10){const x=A&&!A.out&&!A.spin&&ag<46?cl((ag/Math.max(8,v)-.19)/.16,0,1):-.25;f+=.5*x*WX[2]*wet;b.grip*=1+x*WX[2]*wet}   // in the rain the kart ahead shows where the grip is; the first one has to find it
    if(BROAD&&A&&A.nT!==undefined&&!A.out&&ag<9&&nPairs(A))f+=.007*BROAD;                                     // two karts abreast punch a bigger hole: the third gets a run at both
    if(k.ph)f+=(k.ph===2?.004+.002*q.ag:0)+.004*q.ovt+(k.ext?.007:0);if(k.def>0)f-=.004;if(er===1)f+=.010;if(er===2)f+=.045;
    const late=q.late+(b.slope<-.03?.55*q.brave:0)+(k.ph&&Z.arm>0?1.2:0)+(k.ph?1.5+1.25*q.ovt+.3*q.ag:B&&B.tgt===k&&B.ph&&!k.def?(this.live?-.35:.1+1.1*q.def):0)+(er===1?2.2:er===2?1.6:0)+k.lat*.8,look=v*.085,dd=cl(b.d,.6-HALF,HALF-.6),h1=at(E1,me),h0=at(E0,me),h2=at(E2,me),P=this.P;
    const vAt=s=>{const p1=at(P[1].V,s);if(dd>h1){const t=cl((dd-h1)/Math.max(.6,h2-h1),0,1);return p1+(at(P[2].V,s)-p1)*t}const t=cl((h1-dd)/Math.max(.6,h1-h0),0,1);return p1+(at(P[0].V,s)-p1)*t};
    const vNow=vAt(me+look-late);let vt=Math.min(vNow,vAt(me+look*.4)*1.035)*f,ff=cl((vAt(me+look-late+2.2)-vNow)/2.2*v,-7.5*mu0,0);
    if(k.fin){const g=((PIT.leave.s-me)%L+L)%L,late=me-k.finD>150;vt=Math.min(vt*(aside?.72:this.live?.88:.80),Math.max(17,30-(this.t-k.ft)*1.5));if(late&&g<70)vt=Math.min(vt,Math.sqrt(11.5*11.5+2*2.2*g));ff=Math.max(ff,-2.4);
      if(late&&g<110){let sg=1e9,sv=0;const z=this.inn[this.inn.length-1];if(z&&z.l<40){sg=g+z.l;sv=z.rv}for(const o of K)if(o!==k&&o.fin&&!o.rail&&!o.park&&!o.out&&o.b.dist-o.finD>150){const go=((PIT.leave.s-o.b.dist)%L+L)%L,x=g-go;if((x>0||x===0&&o.i<k.i)&&x<sg&&go<110){sg=x;sv=o.b.vf}}  // one queue into the lane
        cap=Math.min(cap,Math.sqrt(Math.max(0,sv)**2+2*2.4*Math.max(0,sg-3.2)))}}
    else if(this.live&&k.stage==='out'){vt*=this.solo?.88:.80+.15*k.i/nk;ff*=.8;if(A&&ag<v*k.qg)vt*=me%L>L*.35||me>L*.35?.80:.93;if(me>L*.93)vt=Math.max(vt,Math.min(vNow*.97,v+2));if(aside)vt*=.85}
    // qualifying: this lap is spoiled by the kart ahead anyway, so lift before the line and start the next one with room
    if(this.live&&!CAR&&!this.seat&&k.stage==='fly'&&!k.fin){const p=me-CGZ-(k.lap-1)*L;if(k.drop){if(!A||ag>v*1.5||p<L*.5)k.drop=0;else if(!k.ph)vt*=.80}
      else if(k.trf>9&&!k.ph&&p>L*.80&&p<L*.93&&k.lap<this.end&&k.best&&A&&A.stage==='fly'&&!A.fin){const u=O[(k.ri-1+nk)%nk],w=k.times[Math.round((me-CGZ-L)/GAPQ)];if((u===A||u.rail||-gapM(b,u.b)>v*2.6||gapM(b,u.b)>0)&&this.t-w>k.best+.08)k.drop=1}}
    if(off>-.1){const easy=edge>EDGE&&b.grass[2]+b.grass[3]===0;vt=Math.min(vt,off>.8&&!easy?13-2*wet:vt*(easy?.985:.96));if(off>.8&&!easy)ff=0}
    let held=false;if(capT<vt){vt=capT;ff=cl(capA,-7.5*mu0,0);held=true}
    if(cap<vt){vt=cap;held=true}
    if(nh>1){const y=Math.sqrt(cl(14-1.3*(nh-2),8,13)**2+2*3.2*Math.max(0,hg-14));if(y<vt){vt=y;ff=Math.max(ff,-3.5)}}
    if(yel&&v>9){const y=Math.max(9,Math.min(vNow*(1-.24*yel),19+6*(1-yel)));if(y<vt){vt=y;ff=Math.max(ff,-3)}}

    // ---- steering: aim at a point ahead on the chosen path, ask the front tyres for the slip angle that corner needs
    if(er!==2&&(off<.2||edge>EDGE))k.dv=cl(k.dv,-edge-.1-e1,edge+.1-e1);
    const inLane=me<0&&!this.live&&!k.fin;if(inLane){let w=k.lane0;if(k.cut&&this.t>k.react+.7){w-=Math.sign(k.lane0)*k.cut}k.dv+=cl(w-e1-k.dv,-2.6*ADT,2.6*ADT);k.dvv=k.dva=0;k.laneX=Math.max(k.laneX,Math.abs(b.d-k.lane0))}
    else if(k.laneX>1.02&&!k.laneE){k.laneE=1;this.ev('jump',k.id,null,{kind:k.laneX>2.22?'lane4':'lane2'})}
    let td=e1+k.dv;{const m=Lp*(this.t<5?.14:.34);const c=b.d+e1-at(E1,me);td=cl(td,Math.min(c,b.d)-m,Math.max(c,b.d)+m)}
    if(off>.7&&v<9&&!this.clearBehind(k,30)&&k.still<4&&off<2.6){td=Math.sign(b.d)*(HALF+1.6);vt=Math.min(vt,4)}
    if(off>2.2&&sp<5)td=Math.sign(b.d)*Math.max(HALF-.8,Math.abs(b.d)-5);
    const o=T.pos(sa,td,k.tp),tx=o.x-b.x,tz=o.z-b.z,cr=sp>3?Math.atan2(b.vx,b.vz):b.yaw,eta=wrap(Math.atan2(tx,tz)-cr),dist2=Math.hypot(tx,tz);
    const kd=2*Math.sin(cl(eta,-1.4,1.4))/Math.max(1.5,dist2);
    const mu=muRoad(wet)*(b.grass[0]+b.grass[1]>1?.5:1)*b.grip;
    const mb=b.bk?banked(b.fi,kd,mu):mu;
    vt=Math.min(vt,Math.sqrt(mb*.97*(G+v*v*b.vc)/Math.max(.004,Math.abs(kd))));
    const need=cl(kd*v*v/(mb*G),-.985,.985),as=Math.tan(Math.asin(need)/1.4)/2.0765*AP;
    const bf=sp>2.5?Math.atan2(b.vl+b.r*(WB-CGZ),Math.max(1,b.vf)):0;
    // a slide: unload the front tyres, then steer into it
    // The front wheels follow the slide by themselves (castor, the bf term); the hands answer about a tenth of a second later and come back a little late, as people do
    const sd=beta*kd<0&&v>5&&er!==3?cl(1-(Math.abs(beta)-.11-.018*k.sty.rear)*7*q.catch,-.7,1):1,sld=k.sld+=(sd-k.sld)*Math.min(1,ADT/(sd<k.sld?.09:.13));
    let st=bf*cl((sp-2.5)/3,0,1)+cl(as,-AP*1.12,AP*1.12)*sld+kd*WB*(sp<6?1:.35)+(kd*v-b.r)*(v>4?.085:.02);
    if(er===3&&k.errT>.9)st+=.1*Math.sign(kd);
    // hands: small corrections while the tyres are near the limit, two or three a second, more of them for a busy driver. Never on a calm straight
    {const w=cl((corner0(need)-.45)*2.2,0,1)*cl((v-6)/6,0,1);k.hv+=(-k.hn*260-k.hv*9)*ADT+rn2(R)*w*q.busy*62*Math.sqrt(ADT*60)*.34;k.hn+=k.hv*ADT;st+=cl(k.hn,-.022,.022)}
    b.steerC=cl(st,-.55,.55);
    // ---- pedals: brake for what is coming, correct for the rest
    const e=vt-v,corner=Math.abs(need),bmax=(BRK.max-.23*wet)*q.bk*Math.sqrt(1.04-Math.min(1,corner*corner));
    let br=cl((-ff-1.1)/BRK.dec*(e<1.2?1:0)+(-e-(held?.03:.20))*(held?.55:.40),0,bmax),th=br>.015?0:cl(.42+e*.75,0,1);if(br<.03)br=0;
    if(b.grass[2]+b.grass[3]&&v>8)br*=b.grass[2]+b.grass[3]>1?.35:.7;
    if(corner>.45&&e>.3&&W.past[ix]<30)th*=1-q.thr*cl((corner-.45)*1.8,0,1);                                     // waits for the kart to straighten before full throttle
    if(this.t<k.react+2.2&&v<9||this.rolling&&this.t<k.react+1.1)th=Math.min(th,k.launch*(1-.35*wet));
    const rs=(b.wa*.139-v)/Math.max(3,v);if(rs>.09&&v<26)th*=cl(1-(rs-.09)*7,.15,1);                    // feel for wheelspin
    if(Math.abs(beta)>.10&&v>6){th*=cl(1.5-Math.abs(beta)*3,0,1);br*=cl(1-(Math.abs(beta)-.10)*9,0,1)}
    if(br>0&&rs<-.14&&er!==1&&er!==3)br*=.55;                                                                // and for a locking axle
    if(er===1&&br>.05)br=corner<.55?1:.55;                                                                                     // too much pedal: the rears lock and it runs deep
    if(er===3&&corner>.35&&k.errT>.5){br=1;th=0}                                                              // brake with lock on: round it goes
    if(er===1&&k.errT<.6)k.err=0;
    const soft=b.grass[2]+b.grass[3];if(soft&&v<8){th=Math.min(th,.5);if(rs>.22)th*=.25}
    if(soft===2&&off>.4&&sp<2.4&&k.still<=3.4){b.push=.8;b.pushV=2.6;b.pushYaw=cl(eta*1.2,-1.2,1.2)}
    if(!jam&&k.still>(outN<9?1.6:3.4)){b.push=1;b.pushV=k.still%9>7?-1.2:2.6;b.pushYaw=cl(eta*1.6,-1.4,1.4);br=0;th=.6;if(outN<4.2&&(b.d-outD)*outS<1.75){const w=outS*.95*ADT;b.x+=b.tz*w;b.z-=b.tx*w;b.pushV=outN>2.6?.5:-.3;b.pushYaw=0;th=0}}
    if(k.ph===1&&held&&e>-.8&&zn>6){br=0;th=Math.max(th,.45)}                                                     // eases, does not brake, while drawing up
    b.thrC=th;b.brkC=br;
    // ---- what the commentators would call it
    const lockd=br>.3&&v>9&&b.wa*.139<v*.62;if(lockd){if(k.lockT<=0){this.ev('lockup',k.id);k.stat.lock=(k.stat.lock||0)+1}k.lockT=1.5}else k.lockT-=ADT;
    const gw=b.grass[0]+b.grass[1]+b.grass[2]+b.grass[3];
    if(gw===4&&off>(k.wide||k.lim?1.25:.55)){if(k.offT<=0){this.ev('off',k.id);k.stat.off=(k.stat.off||0)+1;this.slip(k,-6)}k.offT=2;k.incT=.6;k.inc='off'}else{k.offT-=ADT;if(gw>=2&&k.incT<.1){if(k.wideT<=0)k.stat.wide=(k.stat.wide||0)+1;k.wideT=1.5;k.incT=.5;k.inc='wide'}else k.wideT-=ADT}
    if(off>.72&&!k.spin&&!(k.pushed>this.t)&&k.errT<=0){if(!k.lim){k.lim=1;k.race.limits++;k.wideP*=k.race.limits<5?1:.6;k.lapMiss=1;if(this.live&&k.stage==='fly')k.lapDel=1;this.ev('limits',k.id,null,{count:k.race.limits})}if(k.incT<.1){k.incT=.5;k.inc='wide'}}else if(off<0)k.lim=0;
    k.vt=vt;k.dbg=[cap,capT,kd?Math.sqrt(mu*.97*G/Math.abs(kd)):99,f,off]}
  // what the driver does with a free arm: 1 fist or wave, 2 shaking the head at a rival. Only where the road is straight
  arm(k,dt){const b=k.b;if(k.gesture){k.gT+=dt;const calm=k.gT<k.gL&&!k.spin&&!k.rail&&!k.out&&!k.inTurn;if(!calm&&k.gT<k.gL)k.gT=k.gL;k.gest=k.gT<k.gL?Math.min(1,k.gest+dt/.25):Math.max(0,k.gest-dt/.22);if(k.gT>=k.gL&&k.gest<=0){k.gesture=0;k.gT=0}return}
    if(!k.gQ||k.spin||k.out||k.rail||b.vf<8)return;if(k.gQ===2&&this.t-k.gA>9){k.gQ=0;return}
    if(this.t<k.gC||k.inTurn||this.t-k.gA<.8)return;const v=b.vf,me=b.dist;for(let x=0;x<v*1.7;x+=5)if(Math.abs(at(K1,me+x))>.012)return;
    // the lap after the flag belongs to the winner: long celebrations, one soon after the other. Second and third raise an arm twice, somebody who came from far back once
    const win=k.cel===1;k.gesture=k.gQ;k.gT=0;k.gL=k.gQ===2?1.2:win?(k.celN===99?4.4:3.4):1.8;if(k.gQ===2)k.gQ=0;else{k.celN--;k.gC=this.t+k.gL+(win?k.celN>93?2.2:6:11+k.i%4);if(k.celN<=0)k.gQ=0}}
  // two karts in different lanes: do their lanes run into each other where the one behind catches the other
  meets(k,o,s){const a=at(E0,s),e=at(E1,s),z=at(E2,s),f=x=>x.dv>0?x.lu*(z-e):x.lu*(a-e);return Math.abs(f(k)-f(o))<1.6}
  slip(k,m){if(this.t-(k.slipT??-9)>4)k.race.mistakes++;k.slipT=this.t;k.lapMiss=1;this.mood(k,m)}

  // an attack in progress: 1 pulling out and drawing alongside, 2 committed on the brakes, 3 settling it on the way out
  move(k,zn,zi,v,off){const o=k.tgt,g=gapM(k.b,o.b);k.pT+=ADT;if(Math.abs(g)<1.7)k.mvr.sbs+=ADT;
    if(k.fin||o.fin||off>.4||k.errT>1||o.spin){this.endMove(k,g<-1.5?'pass':'lost');return}
    if(k.mz===-2){if(g<-2.2)this.endMove(k,'pass');else if(k.pT>2.5&&g>LEN+.9||g>LEN+4||k.pT>28)this.endMove(k,'abort');return}   // a lane of its own: alongside for as long as it lasts
    if(k.ph===1){
      if(zi!==k.mz||zn<1.5){if(g<LEN+.25+(k.ext?.35:0)+.15*k.q.ag+.35*k.q.ovt+(this.W.Z[k.mz]?.arm>0?.15:0)){k.ph=2;k.mt=k.pT;k.mvr.along=g}else this.endMove(k,'abort')}
      else if(k.pT>4.5||g>LEN+v*.42+1.5)this.endMove(k,'abort');
      else if(g<-2.2)this.endMove(k,'pass')}
    else if(k.ph===2&&g>(k.ext?2.1:1.62)&&k.pT-k.mt>.55&&k.pT-k.mt<.6)this.endMove(k,'abort');                                // not alongside when it matters: give it up and tuck back in
    else if(g<-2.2)this.endMove(k,'pass');
    else if(g>2.35)this.endMove(k,'fail');
    else if(k.ph===2&&this.W.past[k.b.fi]<20&&zi!==k.mz)k.ph=3;
    else if(k.pT>14)this.endMove(k,g<0?'pass':'fail')}
  endMove(k,how){if(!k.ph)return;const o=k.tgt;k.ph=0;k.tgt=null;k.zDone=this.W.zi[k.b.fi];k.cool=how==='pass'?.3:(k.mz===-2?2.6-X8:1.1-.5*X8)-.3*k.q.ag;
    if(how==='pass'){if(k.hit<1.2){k.race.cleanPasses++}}else if(how!=='lost'&&o){o.race.defended++;this.mood(o,1);this.mood(k,-1)}
    k.mvr.how=how;k.mvr.g=o?near(o.b.dist-k.b.dist):0;k.mvr.rv=o?k.b.vf-o.b.vf:0;k.mvr.dur=k.pT;k.mvr.hit=k.hit;this.moves.push(k.mvr)}
  clearBehind(k,r){const me=k.b.dist;for(const o of this.karts){if(o===k)continue;const g=near(me-o.b.dist);if(g>-2&&g<r&&o.b.vf>3&&g<4+o.b.vf*1.6)return false}return true}

  // ------------------------------------------------------------------------------------------------- laps, positions, flags
  // ---- pieces on the road: what comes off a car or a kart stays where it lands until somebody fetches it
  litter(dt){const B=this.debris,first=!this.litOn;this.litOn=1;
    for(const k of this.karts){const D=k.dmg;if(!D?.lost)continue;const sd=D.side||1,G=(key,on,out,wheel,big)=>{const h=k.deb?.has(key);if(on){if(!h)this.shed(k,key,out,wheel,big,first)}else if(h){const d=k.deb.get(key);if(d&&d.st!=='home')d.st='gone';k.deb.delete(key)}};
      if(CAR){if(D.noseOff===1){if(k.b.vf>18)k.hang=(k.hang||0)+dt;if((k.hang||0)>=((k.id*7+(this.seed|0))%3?4+((k.id*13)%7):0))G('flap',1,sd)}else if(!D.noseOff&&k.hang!==undefined){k.hang=undefined;G('flap',0)}G('wing',D.noseOff>1,sd,0,1);G('cone',D.cone,-sd*.6);G('rear',D.rw>1,k.id%2?1:-1,0,1)}
      else{G('nose',D.noseOff>1,sd,0,1);G('pod0',D.pod[0]>1,1,0,1);G('pod1',D.pod[1]>1,-1,0,1);G('tail',D.tail>1,sd,0,1)}
      for(let w=0;w<4;w++)G('w'+w,D.lost[w]>1,w%2?-1:1,1,1)}
    for(let i=B.length-1;i>=0;i--){const d=B[i];if(d.st==='fly'&&this.t-d.t0>=d.T)d.st='lie';if(d.st==='gone'||d.st==='home')B.splice(i,1);else if(d.st==='lie')this.over(d,dt)}
    for(const J of this.jobs)J.tick(this,dt);this.jobs=this.jobs.filter(J=>J.work!=='done'||J.wt<32);
    // who goes next: what lies on the road first
    if((this.litT=(this.litT||0)-dt)<0){this.litT=.5;const on=this.jobs.filter(J=>J.work!=='done').length,busy=this.recs.filter(k=>k.rec.post>=0&&k.rec.work!=='done').length;
      if(on<2&&on+busy<4&&POSTS.length){let b=null,bc=1e9;for(const d of B){if(d.st!=='lie'||d.job||d.no>this.t)continue;const road=Math.abs(d.d)<HALF+1.5;if(this.t-d.t0-d.T<(road?1.5:7))continue;const c=Math.abs(d.d)+(road?0:60)-(d.big?4:0);if(c<bc){bc=c;b=d}}
        if(b){const J=new Litter(this,b);if(J.work!=='none')this.jobs.push(J)}}}}
  shed(k,key,out,wheel,big,old){(k.deb??=new Map());if(old){k.deb.set(key,null);return}const R=this.R4,b=k.b,v=Math.max(0,b.vf),al=Math.min(wheel?70:45,v*(wheel?.9+R()*.6:.36+R()*.34)),la=out*(wheel?2+R()*7:.6+R()*3.4);
    const d={id:this.debN=(this.debN||0)+1,kart:k.id,key,wheel:!!wheel,big:!!big,w:wheel?.28:big?.45:.25,t0:this.t,T:wheel?2.2+v*.05:1.3+v*.018,n:0,st:'fly',job:null,no:0};this.put(d,b.dist+al,b.d+la);k.deb.set(key,d);this.debris.push(d);
    if(this.debris.length>26){const q=this.debris.find(e=>e.st==='lie'&&!e.job&&Math.abs(e.d)>HALF+1.5)||this.debris.find(e=>e.st==='lie'&&!e.job);if(q)q.st='gone'}}
  put(d,s,q){const i=mod2n(s),o=this.pO||(this.pO={});d.d=cl(q,-WALLD[1][i]+.7,WALLD[0][i]-.7);d.s=s;T.pos(s,d.d,o);d.x=o.x;d.z=o.z}
  // somebody drives over it: it slides on a little way, and now and then it costs a tyre
  over(d,dt){if(Math.abs(d.d)>HALF+3)return;for(const k of this.karts){const b=k.b;if(k.park||k.rail||b.vf<5)continue;const g=near(d.s-b.dist);if(g<-.5||g>b.vf*dt+1.2||Math.abs(d.d-b.d)>(CAR?.85:.62)+d.w*.5)continue;const R=this.R4;this.hitsD=(this.hitsD||0)+1;
      this.put(d,b.dist+g+2+b.vf*(.08+R()*.16),d.d+(d.d>b.d?1:-1)*(.8+R()*2.2));d.t0=this.t;d.T=.9+b.vf*.008;d.n++;d.st='fly';if(CAR&&R()<(d.wheel?.12:.05))this.puncture(k,(d.d>b.d?0:1)+(R()<.5?2:0),false);return}}
  // round a piece on the road, on the side that costs less
  dodge(me,v,want){for(const d of this.debris){if(d.st!=='lie'||Math.abs(d.d)>HALF+.8)continue;const g=near(d.s-me);if(g<-2||g>v*2.7+5)continue;const p=d.d-at(E1,d.s),c=(CAR?1.15:.82)+d.w;if(Math.abs(p-want)>=c)continue;const e=at(E1,d.s),a=p+c,b=p-c,ca=Math.abs(a-want)+(a+e>HALF-.5?9:0),cb=Math.abs(b-want)+(b+e<-HALF+.5?9:0);want=ca<cb?a:b}return want}
  score(){const K=this.karts,n=K.length,dt=STEP*H;if(this.state==='grid')return;for(const k of this.recs)if(k.rec.tick(this,dt))k.rec.work='done';this.litter(dt);if(this.state==='done'){for(const k of K){k.incT-=dt;k.hitT-=dt;if(!k.rail){k.inTurn=Math.abs(at(K1,k.b.dist+k.b.vf*.35))>.012||Math.abs(at(K1,k.b.dist))>.012;this.arm(k,dt)}else if(k.gesture)k.gesture=k.gest=0}return}
    // yellow flags: a kart that has spun or stopped on the road, seen from well before it
    this.haz.length=0;if(this.t>12)for(const k of K)if(k.park?k.solid:Math.abs(k.b.d)<HALF+1.4&&(k.spin>.25||k.b.vf<4.5||k.out&&k.b.vf<11))this.haz.push(k.b.s);
    if(CAR){this.pitWall();this.scTick(dt);this.pol&&this.pol.tick(dt)}if(this.qs)this.qTick(dt);
    for(const k of K){if(k.rail&&k.rail!=='thru'){k.incT-=dt;k.hitT-=dt;k.gesture=k.gest=0;continue}const di=k.b.dist-CGZ;if(!k.rail)this.ageing(k,dt);k.incT-=dt;k.hitT-=dt;k.inTurn=Math.abs(at(K1,k.b.dist+k.b.vf*.35))>.012||Math.abs(at(K1,k.b.dist))>.012;if(!k.rail)this.arm(k,dt);if(!k.fin)k.momentum+=(50-k.momentum)*dt*.0014;
      while(k.tq*GAPQ<=di&&k.tq<k.times.length)k.times[k.tq++]=this.t;
      const lp=Math.max(0,Math.floor(di/L)+1);
      if(this.live&&k.stage==='fly'&&!k.fin&&k.secN<3){const n=k.secN,x=di-(k.lap-1)*L;if(x>=SEC[n])this.sector(k,n,this.t-(x-SEC[n])/Math.max(4,k.b.vf))}
      if(lp>k.lap&&this.qs){this.qLap(k,lp,this.t-(di-(lp-1)*L)/Math.max(4,k.b.vf),di);continue}
      if(lp>k.lap){const tc=this.t-(di-(lp-1)*L)/Math.max(4,k.b.vf);if(this.live){k.secN=0;k.secT=tc;k.sect=[];k.sec=[];if(k.lap===1)k.stage='fly';k.lapF=(this.seat?0:[0,-.0032,0,0,0][Math.min(4,lp-1)]+(lp-1===k.peak?.0014:0))+rn2(this.r)*k.q.nz*1.1}
        if(this.live&&k.lap===1&&!k.fin){k.lapStart=tc;k.lapDel=0;k.lapMiss=0}else if(k.lap>0&&!k.fin&&!k.out){k.last=tc-k.lapStart;k.lt.push(Math.round(k.last*1000)/1000);const del=k.lapDel;k.lapDel=0;if(del)this.ev('lapDeleted',k.id,null,{lap:k.lap,time:k.last});const pb=!del&&(!k.best||k.last<k.best);if(pb)k.best=k.last;this.ev('lap',k.id,null,{lap:k.lap,time:k.last});
          k.race.bestLap=k.best;k.race.avgLap=tc/k.lap;if(k.lap>1){if(!k.lapMiss)this.mood(k,1.6);if(pb)this.mood(k,1.2)}k.lapMiss=0;
          if(pb&&k.lap>1&&(!this.fast||k.last<this.fast)){this.fast=k.last;this.mood(k,3);this.ev('fastest',k.id,null,{time:k.last,lap:k.lap})}}
        k.lapStart=tc;k.lap=lp;
        // the clock beats the distance: when the time is up at the line, the leader gets one more lap
        if(this.limit&&tc>this.limit&&k.pos===1&&!this.done&&lp<this.end){this.end=this.laps=lp;this.limit=0;this.ev('timeup',k.id,null,{laps:lp})}
        if((lp>this.end||(this.state==='flag'&&lp>1&&!this.live))&&!k.fin&&!k.out&&(lp>this.end||this.done)){k.fin=++this.done;k.ft=tc;k.finD=di;k.stage='in';k.wide=null;this.endMove(k,'lost');k.laps=this.live?lp-2:lp-1;if(k.fin===1){this.state='flag';this.ev('flag',k.id)}if(this.live?k.pos===1:k.fin<4||k.race.gridPos-k.fin>=8){k.gQ=1;k.gA=tc;k.cel=this.live?1:k.fin;k.celN=this.live?2:k.fin===1?99:k.fin<4?2:1}this.ev('finish',k.id,null,{pos:k.fin})}}}
    // a pass counts once it is clear by a metre and a half, so side-by-side karts do not flicker
    if(!this.live)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=K[i],b=K[j],p=i*n+j,g=a.b.dist-b.b.dist,was=this.ahead[p];if(was?g<-CLR:g>CLR){this.ahead[p]=was?0:1;if(!a.rail&&!b.rail&&!a.fin&&!b.fin&&!a.out&&!b.out){const w=was?b:a,l=was?a:b;const e=l.spin||l.offT>0||l.incT>0;const hf=this.t-this.hitT[p]<4?this.hitF[p]:0;this.ev('overtake',w.id,l.id,e?{mistake:true,clean:false}:{clean:hf<1.2,forceful:hf>=1.2,...(hf?{force:hf}:null)});
        l.lostTo=w;l.lostAt=this.t;{const m=l.duel||(l.duel=new Map());m.set(w.id,(m.get(w.id)||0)+1)}w.race.passes++;l.race.passed++;this.mood(w,e?1.5:4);if(!e)this.mood(l,-3)}}}
    if(this.live){this.order.sort(this.qs?this.qSort:(a,b)=>(a.best||999)-(b.best||999)||b.b.dist-a.b.dist);const f=this.order[0].best;this.order.forEach((k,i)=>{k.pos=i+1;k.gap=k.best?k.best-f:0;k.gapAhead=i&&k.best?k.best-this.order[i-1].best:0});
      if(this.done+this.outs>=n&&this.state!=='done'){this.state='done';this.quali=this.order.map(k=>({id:k.id,time:Math.round(k.best*1000)/1000,gap:Math.round(k.gap*1000)/1000}))}return}
    this.order.sort((a,b)=>(a.fin||99)-(b.fin||99)||(a.fin?0:(a.out?1:0)-(b.out?1:0)||b.b.dist-a.b.dist));
    const ld=this.order[0];for(let i=0;i<n;i++){const k=this.order[i];k.pos=i+1;k.gap=this.gapTo(k,ld);k.gapAhead=i?this.gapTo(k,this.order[i-1]):0}
    if(this.state==='flag'&&(this.done+this.outs>=n||this.t>ld.ft+80)){this.state='done';this.finalise()}}
  // after the flag of a heat or final: the stewards look at everything that happened, add their seconds, and the order becomes final
  finalise(){const w=x=>Math.round(x*1000)/1000;this.provisional=this.order.map(k=>k.id);const S=this.stewards=CAR?this.settle(this.rulings()):decide({events:this.events.filter(e=>!(e.type==='yellow'&&e.id==null)),karts:K0(this),t:this.t,order:this.order});for(const d of S.decisions){const k=this.karts.find(k=>k.id===d.id);k.penalty+=d.seconds;if(d.seconds)this.ev('penalty',d.id,d.other,{seconds:d.seconds,reason:d.reason,code:d.code,lap:d.lap})}
    const C=this.result=classify(this,S.decisions),by=new Map(this.karts.map(k=>[k.id,k])),f=C[0];let last=null;C.forEach(o=>{const k=by.get(o.id),in_=!o.out&&k.fin;o.gap=in_&&o.laps===f.laps?w(o.total-f.total):0;k.pos=o.pos;k.gap=in_?o.total-f.total:k.gap;k.gapAhead=last&&in_?Math.max(0,o.total-last.total):0;last=in_?o:last});this.order=C.map(o=>by.get(o.id));this.ev('result',f.id)}
  // plain facts per driver for the notes, in result order; report.duels: who raced whom
  report(){const live=this.live,Q=new Map(this.quali.map(q=>[q.id,q])),w=x=>Math.round(x*1000)/1000,by=new Map(this.karts.map(k=>[k.id,k])),f0=this.order[0].best;
    const rows=(live||!this.result?(live?this.order:classify(this,[]).map(o=>by.get(o.id))).map((k,i)=>({id:k.id,pos:i+1,time:live?w(k.best):k.fin?w(k.ft):0,gap:live?(k.best?w(k.best-f0):0):w(k.gap),penalty:0,out:k.out})):this.result.map(o=>({...o,time:o.fin<999&&!o.out?w(o.total):0}))).map(o=>{const k=by.get(o.id),q=Q.get(o.id),L=k.lt,run=L.length>2?L.slice(1):L,avg=run.length?run.reduce((a,b)=>a+b,0)/run.length:0,D=k.dmg;
      return{id:o.id,uid:k.drv.uid,grid:k.race.gridPos,pos:o.pos,time:o.time,gap:o.gap,qTime:live?w(k.best)||undefined:q?.time,qGap:live?o.gap:q?.gap,laps:L.slice(),best:k.best?w(k.best):undefined,avg:avg?w(avg):undefined,spread:run.length>1?w(Math.sqrt(run.reduce((a,b)=>a+(b-avg)**2,0)/run.length)):undefined,
        passes:k.race.passes,passesTried:Math.max(k.race.attempts,k.race.passes),cleanPasses:k.race.cleanPasses,lost:k.race.passed,held:k.race.defended,contacts:k.race.contacts,caused:k.race.caused,mistakes:k.race.mistakes,limits:k.race.limits,spins:k.stat.spin||0,offs:k.stat.off||0,lockups:k.stat.lock||0,
        damage:w(Math.max(D.nose,D.left,D.right,D.rear,Math.abs(D.steer),D.axle,D.noseOff?.5*D.noseOff:0))>=.33?w(Math.max(D.nose,D.left,D.right,D.rear,Math.abs(D.steer),D.axle,D.noseOff?.5*D.noseOff:0)):0,parts:{...D},punct:k.race.punct||0,penalty:o.penalty,penalties:this.stewards?this.stewards.decisions.filter(d=>d.id===o.id).map(d=>({seconds:d.seconds,code:d.code,reason:d.reason,lap:d.lap,...(d.served?{served:d.how}:null)})):[],provisional:this.provisional?this.provisional.indexOf(o.id)+1:o.pos,out:o.out||(!live&&this.state==='done'&&!k.fin?'time':null),wet:this.wet}});
    const M=new Map(),g=(a,b)=>{const x=Math.min(a,b),y=Math.max(a,b),i=x*1000+y;let o=M.get(i);if(!o)M.set(i,o={a:x,b:y,laps:0,passes:[0,0],contacts:0});return o},X={};
    for(const e of this.events){if(e.type==='overtake'&&!e.mistake)g(e.id,e.other).passes[e.id<e.other?0:1]++;else if(e.type==='contact'&&e.force>1.2)g(e.id,e.other).contacts++;else if(e.type==='lap')(X[e.lap]??=[]).push(e)}
    for(const l in X){const C=X[l].sort((a,b)=>a.t-b.t);for(let i=1;i<C.length;i++)if(C[i].t-C[i-1].t<.6)g(C[i].id,C[i-1].id).laps++}
    const pos=new Map(rows.map(o=>[o.id,o]));rows.duels=[...M.values()].filter(o=>o.contacts||o.laps>2||o.passes[0]+o.passes[1]>1).map(o=>{const a=pos.get(o.a),b=pos.get(o.b);return{...o,gapAtFinish:a.out||b.out||!a.time||!b.time?null:w(Math.abs(a.time-b.time))}});return rows}
  sector(k,n,t){const x=t-k.secT,B=this.secB,m=k.secB,w=Math.round(x*1000)/1000;k.secT=t;k.secN=n+1;const best=k.lapDel?null:!B[n]||x<B[n]?'purple':!m[n]||x<m[n]?'green':null;if(best){if(best==='purple')B[n]=x;m[n]=x}k.sect[n]=w;k.sec[n]=best||'yellow';this.ev('sector',k.id,null,{n:n+1,time:w,best})}
  gapTo(k,o){if(o===k)return 0;if(k.fin&&o.fin&&(k.laps||0)>=this.laps)return k.ft-o.ft;
    const c=k.b.fi,ds=o.b.dist-k.b.dist;if(ds<L*.9&&o.tt[c]>0&&o.tt[c]<=this.t&&this.t-o.tt[c]<30)return Math.max(0,this.t-o.tt[c]);
    const q=k.tq-1;return q>=0&&o.times[q]>=0?Math.max(0,this.t-o.times[q]-(k.b.dist-CGZ-q*GAPQ)/Math.max(8,k.b.vf)):Math.max(0,ds)/Math.max(9,k.b.vf)}

  // the physics state before the latest tick; publish() blends from it to the state after, so motion is even at any frame rate
  snap(k){const b=k.b,p=k.pv;p[0]=b.x;p[1]=b.z;p[2]=b.yaw;p[3]=b.dist;p[4]=b.d;p[5]=k.rh||0;p[6]=k.rp||0;p[7]=k.rr||0;p[8]=b.y0;p[9]=b.slope;p[10]=b.steer;p[11]=b.we;p[12]=b.bk}
  publish(k,f){const b=k.b,p=k.pv,m=(i,x)=>p[i]+(x-p[i])*f,yaw=m(2,b.yaw),s=Math.sin(yaw),c=Math.cos(yaw),x=m(0,b.x),z=m(1,b.z);k.x=x-s*CGZ;k.z=z-c*CGZ;k.yaw=yaw;
    const cr=s*b.tx+c*b.tz,sr=c*b.tx-s*b.tz,sl=m(9,b.slope),bk=m(12,b.bk),gf=sl*cr-bk*sr,th=m(6,k.rp||0);
    k.dist=m(3,b.dist)-CGZ*cr;k.s=(k.dist%L+L)%L;k.d=m(4,b.d)-CGZ*(s*b.tz-c*b.tx);
    k.pitch=Math.atan(gf)+th;k.roll=Math.atan(sl*sr+bk*cr)+m(7,k.rr||0);
    k.y=m(8,b.y0)-gf*CGZ+m(5,k.rh||0)-CGZ*th;
    k.v=Math.hypot(b.vx,b.vz)*(b.vf<-.3?-1:1);k.slip=k.v>1.5?Math.atan2(b.vl,Math.abs(b.vf)):0;k.steer=m(10,b.steer);k.throttle=b.shift>0?0:b.thr;if(CAR)k.drs=b.drs;k.gear=KZ||CAR?b.gear+1:0;if(KZ)k.shift=(k.shift||0)+((b.shift>0?(b.next>b.gear?-.07:.07):0)-(k.shift||0))*.3;k.brake=b.brk;k.rpm=Math.max(CAR?1700:3300,m(11,b.we)*60/(2*Math.PI));
    k.ax=b.ax;k.ay=b.ay;k.leanX=cl(-b.ay/21,-1,1);
    for(let w=0;w<4;w++){const q=k.wheels[w],u=b.fz[w]/(w<2?FS:RS);k.ld[w]+=(u-k.ld[w])*.45;q.load=k.ld[w];q.slide=cl((b.sl[w]-.75)/1.5,0,1)*(b.fz[w]>15?1:0)*Math.min(1,Math.abs(k.v)/2);q.lift=b.lift[w];q.ang=b.ang[w]-(w<2?b.wf[w]:b.wa)*H*(1-f);q.kerb=b.kerb[w];q.grass=b.grass[w]}
    if(k.park&&k.rec)k.rec.wheels(k);k.incident=k.spin?'spin':k.hitT>0?'contact':k.incT>0?k.inc:null}
}
// metres between two karts along the road they drive on: on the inside of a hairpin a metre of centre line is only two thirds of a metre
const gapM=(b,c)=>{const g=near(c.dist-b.dist),q=Math.abs(g);return q>16?g:g*(1-cl(T.K[(b.fi+Math.round(cl(g,-8,8)/2/DS)+N)%N]*(b.d+c.d)/2,-.6,.45)*cl((16-q)/8,0,1))};
const R2x=r=>r.R2();
const nPairs=k=>{for(let i=0;i<k.sd.length;i++)if(k.sd[i])return true;return false};
const turnOf0=s=>{const i=((Math.round(s/DS)+20)%N+N)%N;return T.K[i]>=0?1:-1};
const corner0=Math.abs,rn2=R=>(R()+R()+R()-1.5)*1.33,turnOf=(p,z,past,zn)=>zn<4||past>60?z.s:p.s;
if(CAR)Object.assign(Race.prototype,carBrain({ADT,PIT}),formUp({ADT,GRID}),pitRace,pitWalls({laneOf,rng}),tyreStops({rng}),blocking,safety({ADT,STEP}),{wideFor:i=>{const q=wideAt[i];return q<0?null:WIDE[q]}});
