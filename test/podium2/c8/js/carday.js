// National car weekends that can be watched: which circuit a series visits, who is on the grid, and what a watched session leaves behind.
// Pure logic, runs in node. Installed on Career by career.js. A watched result is used by Authority.run() instead of its own draw.
import {STATS} from './race.js';import {programInfo} from './teams.js';import {nature,weights} from './style.js';import {TRACKS} from './tracks.js';import {kg,isCar,classOf,nameOf} from './carclass.js';import {CLASSES,natPlace,formPlace} from './authority.js';import {artOf,facts,LEAGUES} from './career.js';
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},cl=(x,a,b)=>x<a?a:x>b?b:x,r3=x=>Math.round(x*1000)/1000;
const bell=R=>(R()+R()+R()+R()-2)*1.72;
export const CARLAPS=9,QLAPS=3,LAPS={nat:CARLAPS,reg:10,pro:12};
// the National circuits that are or will be drawn, by their number in PLACES of authority.js. The calendar itself (ten rounds, ten circuits) is natPlace there
const CRAFT=[['Always gets the tyres ready, and always finds a free piece of road.','Waits until the track is at its best, and still has time in hand.','The engineer says "push" once. $ does the rest.','One warm-up lap, one gap, one lap. It looks easy with $.','When the road gets quicker in the last two minutes, $ is on it.','I never see $ in a queue. That is no accident.','Two runs, two clean laps. $ gives the team nothing to repair and nothing to explain.'],
 ['Knows the clock by now. The last run is usually the better one.','Listens to the pit wall and does not waste many laps.','$ gets one good lap out of a session. A second one would be welcome.','The tyres are ready, but the gap is not always there. $ still has to learn to make one.','Good on the first run. On the second one $ tries a little too hard.','$ asks the engineer where the others are. The best ones know it.','No drama on a Saturday, and no surprise either.'],
 ['Left it too late more than once. The clock is a rival too.','Pushes before the tyres are awake, and then wonders where the lap went.','$ is quicker on Sunday, because on Saturday there is always somebody in the way.','I heard the pit wall say "box" while $ was still looking for a gap.','$ finds traffic the way others find parking places.','The first corner of the fast lap is where $ loses it. Cold front tyres, every time.','$ counts on the last lap of the session. The flag does not wait.']];
export const CARTOUR={1:'auerwald',2:'kingsmere',4:'vernier',5:'sakurano',6:'serraalta',8:'castelnuovo'};
export const COL={'Ardenne Motorsport':['#0b3d2e','#d9b44a','#f4f1e6'],'Prima Linea':['#d7d9dc','#c4122f','#15171b'],'Hexagon Racing':['#f2a900','#14161a','#f5f5f2'],'Van Marle':['#f26a1b','#12305c','#f3f2ee'],'Carrera Norte':['#8e1b2f','#f0ede4','#e0a526'],'Kestrel Grand Prix':['#14284b','#e8452c','#f2f2ef'],Tricolore:['#f1f0ec','#1d4ea1','#d0202e'],Blackfen:['#15171a','#c9f03c','#8d939a'],'Rhine Engineering':['#9aa3ab','#0f6fb8','#14161a'],Silverline:['#c5cacf','#1a1c20','#e0342c'],'Ostara Racing':['#5b2a86','#f3c13a','#f4f2ee'],'Campo Verde':['#1d8a4c','#f4f2ec','#f2c230'],Aldergate:['#b9d7ea','#12233f','#e4572e'],'Fjord Racing':['#0d6e78','#f5f3ee','#e6492f']};
const FIRMS=['NORDEN','PULSAR','VALMET','ORBIS','TERRANOVA','KESTRA','LUMEN','HARTWELL','COBALT','MERIDA','AXIOM','STRADA'];
const u=k=>hash(k)/4294967296;
// what sets one driver apart from another of the same speed: points above or below the general level, always the same for the same driver
const carStats=id=>{const R=rng(hash(id+'/car-abilities')),s={};for(const t of STATS)s[t.key]=t.kind==='physical'?t.key==='weight'?56+Math.round(R()*14):Math.round(168+R()*14):t.kind==='style'?Math.round(cl(66+bell(R)*13,30,96)):t.kind==='live'?50:bell(R)*4;return s};
const KEYS=STATS.filter(t=>t.kind==='skill').map(t=>t.key);
const M={
  // the path of a driver in cars: the one chosen in karting or since, else what comes naturally. The abilities it is about stand out more with every season
  carPath(id){const d=this.wc.S.d[id],p=this.S.sp.p[id]?.at(-1)?.[1];return p||nature({uid:id,last:d?.l||'',stats:carStats(id)},KEYS)[0]},
  // key of a series: nat0 to nat2, reg0, reg1, pro0
  carGroup(key){const m=/^nat([0-2])$/.exec(key||'');return m?+m[1]:/^(reg[01]|pro0)$/.test(key||'')?key:-1},
  // every series of a class that has a race on a drawn circuit this weekend
  carsOpen(key){return CLASSES.filter(k=>/^(nat|reg|pro)$/.test(k.key)&&(!key||k.key===key)).flatMap(k=>k.groups.map((_,g)=>k.key==='nat'?g:k.key+g)).filter(g=>this.carOpen(g))},
  carTrack(g,r=this.S.round){const[k,q]=kg(g);return CARTOUR[k==='nat'?natPlace(q,r,this.S.season):formPlace(this.S.seed,k,q,r,this.S.season)]},
  // the circuit of a round if it is built, else null
  carDrawn(g,r){const id=this.carTrack(g,r),t=TRACKS[id];return t&&!t.soon?id:null},
  // can it be watched: the circuit is built and the season still has this round
  carOpen(g){if(g===-1||g==null)return false;const t=TRACKS[this.carTrack(g)];return !this.over&&!!this.S.wc&&this.wc.S.r===this.S.round&&!!t&&!t.soon},
  carDay(g,make){const W=this.S.wc,a=W.ev||(W.ev={}),o=a[g];if(o&&o.s===W.s&&o.r===W.r)return o;return make?a[g]={s:W.s,r:W.r}:null},
  carWet(g){return u(`${this.S.seed}/${this.S.season}/${this.S.round}/${nameOf(g)}/sky`)<.2?1:0},
  // a driver of the car world in the shape the race wants. Speed there is one figure; it is spread over the single abilities, always the same way for the same driver
  carRacer(id,d,used){const A=this.wc,own=d.sk+8+(A.car(d)-.5)*4+A.own(id)-A.lost(id,d,this.S.round),s=carStats(id),W=weights(this.carPath(id),KEYS),yr=Math.min(4,1+(d.cs||0));for(const t of STATS)if(t.kind==='skill')s[t.key]=cl(own+s[t.key]+(W[t.key]-1)*1.6*yr,25,99);
    const K=STATS.filter(t=>t.kind==='skill'),off=own-K.reduce((a,t)=>a+s[t.key],0)/K.length;for(const t of K)s[t.key]=Math.round(cl(s[t.key]+off,25,99));
    // karting teaches nothing about slicks that have to last half an hour: a newcomer to cars learns it round by round, and knows it after about two seasons
    s.tyres=Math.round(cl(s.tyres-8+Math.min(11,6*(d.cs||0)+.6*Math.max(0,this.S.round||0)),25,99));
    let num=d.num??2+hash(id)%88;while(used.n.has(num))num=num%97+2;used.n.add(num);const L=d.l.normalize('NFD').replace(/[^A-Za-z]/g,'').toUpperCase().padEnd(3,'X');let code=L.slice(0,3);for(let i=3;used.c.has(code)&&i<L.length;i++)code=L.slice(0,2)+L[i];for(let i=65;used.c.has(code)&&i<91;i++)code=L.slice(0,2)+String.fromCharCode(i);used.c.add(code);
    const team=A.team(d),col=COL[team]||COL['Prima Linea'],p=d.pr!=null?this.programs[d.pr]:null,f=hash(team)%FIRMS.length;let art=14+hash(id)%126;try{art=artOf(id)}catch{}
    const P=d.p||[],n=P.length,mo=n?Math.round(cl(50+(A.want(id,d)-P.slice(-3).reduce((a,x)=>a+x,0)/Math.min(3,n))*3.2,10,92)):50;
    return{uid:id,helm:this.S.hl?.[id]?.[0],cls:'car',first:d.f,last:d.l,code,num,age:d.a,nation:d.n,pace:Math.round((s.racePace*2+s.qualifying+s.cornering)/4),craft:Math.round((s.overtaking+s.defending+s.awareness)/3),cons:s.consistency,brave:Math.round((s.braking+s.aggression)/2),stats:s,art,momentum:mo,prep:.5,...(d.qx?{qx:Math.min(1,d.qx/30)}:null),team:{name:team,a:col[0],b:col[1]},
      gear:{level:3,col,suit:col[0],team,sponsor:[FIRMS[f],FIRMS[(f+5)%FIRMS.length]],pat:hash(team+'/p')%5,badge:p?{name:p.name,short:p.short,a:programInfo(d.pr).colour[0],b:programInfo(d.pr).colour[1]}:null,wear:.05}}},
  carField(g){const used={n:new Set(),c:new Set()};return this.wc.field(...kg(g)).sort((a,b)=>a[0]<b[0]?-1:1).map(([id,d])=>this.carRacer(id,d,used))},
  // kind: 'Q' on Saturday or 'R' on Sunday
  carSession(key){if(/^sd-/.test(key))return this.seatSession(key);if(/^fk-/.test(key))return this.factorySession(key);if(/^t[rp]-/.test(key))return this.testSession(key);this.flush();const[k,id='R']=key.split('-'),g=this.carGroup(k);if(!this.carOpen(g))return null;const t=TRACKS[this.carTrack(g)],F=this.carField(g),e=this.carDay(g),q=id==='Q',r=this.S.round,[K,gi]=kg(g),L=CLASSES.find(c=>c.key===K).groups[gi],laps=q?QLAPS:LAPS[K];if(e&&(e.res||q&&e.q))return null;let grid=null,tags=null;
    if(!q){const R=rng(hash(`${this.S.seed}/${this.S.season}/${r}/${nameOf(g)}/quali`)),at=e?.q?new Map((e.g||e.q.map(x=>x[0])).map((u,i)=>[u,i])):null,x=F.map((d,i)=>[i,at?at.get(d.uid)??99:-(d.stats.qualifying+.05*(d.qx||0)+bell(R)*4.5)]).sort((a,b)=>a[1]-b[1]);grid=x.map(a=>a[0])}
    const T=this.wc.table(K,gi);tags=F.map(d=>T.find(x=>x.id===d.uid).pts+' pts');
    return{id,kind:q?'qualifying':'final',name:q?'Qualifying':'Race',laps,round:r+1,season:this.S.season,wet:this.carWet(g),track:t.id,place:t.place,trackName:t.name,league:nameOf(g),klass:K,leagueName:L,format:{laps,kind:q?'qualifying':'final'},entries:F,grid,relations:this.relations(F.map(d=>d.uid)),tags,cars:true}},
  // keep what was seen: the grid after qualifying, the places after the race
  carDone(race,key){if(/^sd-/.test(key))return this.seatDone(race,key);if(/^fk-/.test(key))return this.factoryDone(race,key);if(/^t[rp]-/.test(key))return this.testDone(race,key);const[k,id='R']=key.split('-'),g=this.carGroup(k);if(!this.carOpen(g))return false;const e=this.carDay(g,true);if(id==='Q')e.q=race.order.map(k=>[k.drv.uid,k.best>0&&k.best<999?r3(k.best):0]),this.carBlocks(race,e);
    else{const by=new Map(race.karts.map(k=>[k.id,k.drv]));e.res=facts(race).sort((a,b)=>a.pos-b.pos).map(f=>[by.get(f.id).uid,f.out?null:r3(f.time||0),f.out?null:r3(f.gap||0)])}this.V++;this.save();return true},
  // what is said about a driver on a Saturday in cars: only after a few sessions against the clock, and always the same until the driver has learned more
  // how well a driver in cars works against the clock on a Saturday: 0 good, 1 fair, 2 weak
  clockLevel(id){const n=this.wc.S?.d[id]?.qx||0,s=carStats(id),v=(s.experience+s.awareness+s.qualifying)/3+n/6+(u(id+'/clock')-.5)*3;return v>3.2?0:v>.6?1:2},
  // what is said about it: only after a few sessions, and always the same until the driver has learned more. used: a set of sentences that stand on the same page already
  carCraft(id,used){const d=this.wc.S?.d[id],n=d?.qx||0;if(!d||n<4)return null;const A=CRAFT[this.clockLevel(id)],k=hash(id+'/say'+(n>>3));let x;for(let i=0;i<A.length;i++){x=A[(k+i)%A.length];if(!used?.has(x))break}used?.add(x);return x.replace('$',d.l)},
  // one season in karts of a driver who races cars now
  kartLine(p,id){const[l,pos,,,pod,wins]=p.all[id];return{league:LEAGUES[l].name,pos,wins:wins||0,champion:p.champs[LEAGUES[l].key]===id}},
  // what the stewards decided about cars that were in the way in qualifying: e.g the grid if it is not the order of the times, e.b [who, whom, places or 0 for a warning, seconds lost, crash]
  carBlocks(race,e){delete e.g;delete e.b;const B=race.blocks?race.blocks().filter(b=>b.res!=='none'):[];if(!B.length)return;const by=new Map(race.karts.map(k=>[k.id,k.drv.uid]));e.b=B.map(b=>[by.get(b.id),by.get(b.other),b.places,Math.round(b.lost*10)/10,b.hit?1:0]);if(B.some(b=>b.places))e.g=race.gridAfter().map(k=>k.drv.uid)},
  carResult(g){const e=this.carDay(g),row=(x,i,q)=>{const d=this.wc.S.d[x[0]];return d&&{uid:x[0],n:d.f[0]+'. '+d.l,last:d.l,pos:i+1,time:x[1],gap:q?0:x[2],out:x[1]==null}};return e?{q:e.q?.map((x,i)=>row(x,i,1)).filter(Boolean),res:e.res?.map((x,i)=>row(x,i)).filter(Boolean),grid:e.g,blocks:e.b?.filter(b=>this.wc.S.d[b[0]]&&this.wc.S.d[b[1]]).map(([a,o,places,lost,hit])=>({uid:a,last:this.wc.S.d[a].l,other:this.wc.S.d[o].l,places,lost,hit}))}:{}},
};
export const install=P=>{for(const k in M)P[k]=M[k]};
