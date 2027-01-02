// Qualifying of the National cars against the clock: one shared session, everybody starts in the garage, and a pit wall per team decides when its cars go out.
// The wall looks for a gap at the pit exit and for a free piece of road at the start of the push lap, talks to the driver on the radio, and calls the car in for a second run near the end.
// The driver warms the tyres, lets faster cars by, opens a gap before the last corner and pushes. Pure logic on the race's own clock, mixed into Race by race.js like pitstop.js; all chances come from the seed.
//   race.qs    the session: a list of parts {seconds, drop}. The National class has one part; a Grand Prix weekend has three (GRANDPRIX), the slowest `drop` cars stop after each.
//   k.wall     {phase:'garage'|'out'|'prep'|'push'|'cool'|'in', run, tries, plan, next, eta, ...} what the wall wants from this car. k.stage and k.rail follow it (pit out fly in parked).
//   events     'radio' {id, other, code, text, from:'wall'|'driver'}, 'fly' (a push lap begins), 'part' (a part of a knockout session is over)
import {track as T} from './track.js';
import {PIT} from './surface.js';
import {LINES,CGZ} from './physics.js';
import {AIR,LOW,HIGH,CMP,fit,TODAY} from './tyres.js';import {CK} from './carclass.js';
export const BIG=CK!=='nat',SECONDS=globalThis.QSEC??(BIG?1200:720);                                          // length of the session: twelve minutes for National, twenty for Regional, GP Prospect and GP Challenger: two runs on new tyres with two warm-up laps each. The only place where it is written
const WARM=LOW-(SECONDS>=1200?globalThis.WM??10:19);                                                                        // degrees in the core at which a Regional or GP Prospect wall sends its driver into a push lap
export const NATIONAL=[{seconds:SECONDS,drop:0}],GRANDPRIX=[{seconds:1080,drop:6},{seconds:900,drop:6},{seconds:720,drop:0}];
export const WORK=4.6;                                                                     // seconds after the car stands in its garage until the four at the wheels begin: it goes up on its jacks first
export const TURN=[62,92],BREAK=60;                                                       // seconds in the garage between two runs, and between two parts
const L=T.L,cl=(x,a,b)=>x<a?a:x>b?b:x,K1=LINES[1].K,DS=T.ds,N=T.N,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
const curve=s=>Math.abs(K1[Math.floor(((s%L+L)%L)/DS)%N]),LX=175,JS=PIT.join.s/L;
// the parts of a session. Pure bookkeeping, no cars: which part is on, how long it still runs, who is out after it
export class Parts{
  constructor(list=NATIONAL){this.list=list;this.i=0;this.t0=0;this.flag=false;this.cut=[]}
  get part(){return this.list[this.i]} get end(){return this.t0+this.part.seconds} get last(){return this.i===this.list.length-1}
  left(t){return Math.max(0,Math.min(this.part.seconds,this.end-t))}
  // order: ids still in, fastest first. Returns the ids that are out; the next part begins after a break
  close(order,t,pause=BREAK){const n=this.part.drop||0,out=n?order.slice(-n):[];if(this.last)return[];this.cut.unshift(...out);this.i++;this.t0=t+pause;this.flag=false;return out}
  // the whole result: who reached the last part first, then those cut later before those cut earlier
  result(order){return[...order.filter(x=>!this.cut.includes(x)),...this.cut]}}
// what is said. {n} seconds of a gap, {s} seconds to the flag, {p} place
const SAY={wall:{
  release:['Go now, the lane is clear.','Out you go. Build the tyres on this lap.','You have a gap, go, go.','Pit exit is clear. Off you go.'],
  again:['Second run. Same again, but tidier.','Out for the last run. Get the tyres ready.','Track is better now. Go, go.'],
  fresh:['New {c}s are on. Heat first, then everything.','Fresh set of {c}s. Bring them in gently, then push.','Last set of {c}s fitted. This is the one that counts.','New tyres on, {c}s again. Take your time with the warm-up lap.'],
  ahead:['Car ahead is {n} seconds up the road.','{n} seconds to the car in front. Leave some room.','Watch the car ahead, {n} seconds.'],
  behind:['Fast car behind, let it by.','Car on a quick lap behind you. Stay off the line.','Let the car behind go, it is pushing.'],
  cold:['Tyres are still cold. Work them harder.','Not enough heat yet. Weave and brake.','We need more temperature in the tyres.'],
  ready:['Tyres look good. Get your gap.','Temperatures are fine. Build your gap now.','Tyres are coming in nicely.'],
  prep:['One more warm-up lap, then we push.','Tyres are not there. Do another slow lap.'],
  push:['Push now, push now.','This is the lap. Push.','Clear road, push now.','Go for it, everything you have.'],
  more:['Good. Stay on it, push again.','Tyres are warmer now, go again.','One more like that. Push.'],
  coldpush:['No time to wait. Push, but mind the tyres.','Tyres are cold, but we have to go. Push.'],
  cool:['Slow lap now. Cool down and let them by.','Take a breath. One slow lap, then again.','Back off, let the tyres rest.'],
  abort:['Abort the lap, traffic ahead.','Traffic. Back off, we go again.','Forget this lap, too many cars. Reset.'],
  report:['{x} held us up. We are taking that to the stewards.','That was blocking by {x}. We report it.','We saw it. {x} was in the way, race control gets the pictures.','Understood, {x} cost you that lap. The stewards will hear from us.'],
  crashed:['Are you okay? The stewards are looking at {x}.','Contact with {x}. Race control has seen it.','That was {x}. The stewards have the pictures already.'],
  box:['Box, box. We send you out again later.','Come in this lap. We have time for another run.','Box now. Well done so far.'],
  more1:['There is time for one more.','One more lap is possible. Make it count.','We can do one more. Keep the tyres warm.'],
  hurry:['You must cross the line in {s} seconds.','{s} seconds to the flag. Pick up the pace.','Speed up. The line in {s} seconds or we miss it.'],
  missed:['We missed the flag. Box, box.','Too late, the flag is out. Come in.','That is time up. Sorry, that one is on us.'],
  lap:['That is P{p}.','P{p} with that lap.','P{p} for now.'],
  slower:['No gain on that one.','That was slower. Shake it off.'],
  gone:['Lap deleted, track limits.','They took that lap away. Track limits.'],
  flag:['Chequered flag. Bring it home.','Session over. Nice and slow back to the garage.'],
  broken:['The car is damaged. Box, we mend it.','Box this lap, we have to repair the car.'],
  stay:['We stay in. That is all for today.','No time for another run. Out you get.']},
 driver:{
  notyet:['No grip yet.','The front is still cold.','Tyres are not awake yet.'],
  traffic:['I had traffic there.','There was a car in my way.','They were right in front of me.'],
  lock:['Locked up. Sorry.','I braked too late there.','Lost it there, my mistake.'],
  good:['That felt good.','Clean lap. The car is nice.','That was all I had.'],
  copy:['Understood.','Okay, copy.','Got it.']}};
export const CODES=Object.keys(SAY.wall).concat(Object.keys(SAY.driver));

export function pitWalls({laneOf,rng}){return{
  // called once at the end of the constructor
  qUp(parts){const Q=this.qs=new Parts(parts),R=this.rq=rng(this.seed*8111+47);this.rs=rng(this.seed*6151+9);this.par=this.W.P[1].time/(.962-.004*this.wet);this.rub=0;this.RT=Q.list.reduce((a,p)=>a+p.seconds,0)*1.15;this.walls=new Map();this.pit.left=Q.part.seconds;
    for(const k of this.karts){const s=k.drv.stats,x=n=>(s[n]-78)/20,g=k.drv.team?.name||k.drv.team||'car '+k.bay;if(!this.walls.has(g))this.walls.set(g,{name:g,q:.15+.8*hash(g+'/pit wall')});const w=this.walls.get(g).q;
      // craft: how well the driver handles a session like this. It comes with experience, awareness and a feel for the one lap, and a little with every session done
      const craft=cl(.46+.16*x('experience')+.12*x('awareness')+.30*x('qualifying')+.25*(k.drv.qx||0),0,1);
      k.wall={one:.0160*cl(x('qualifying'),-1.3,1),phase:'garage',run:0,tries:0,n1:0,part:0,wq:w,craft,smart:.55*w+.45*craft,pace:(BIG?.915:.89)+.04*R(),work:cl(.48+.50*craft+.08*x('adaptability')+.12*(R()-.5)-.3*this.wet,.2,1),ph:R()*6.28,fr:2.4+.5*R(),drag:R()*4,wv:0,go:0,lost:0,said:-99,code:'',log:[],next:null,eta:0,res:[]};this.qDraw(k)}},
  // the plan for one part. Most teams do a first run early and a second one near the end; a few stay out, a few come late
  qDraw(k){const w=k.wall,R=this.rq,S=this.qs.part.seconds,f=S/SECONDS,u=R(),t0=this.qs.t0,laps=S/this.par,wet=this.wet;
    w.plan=laps<6.3||u<.06+.10*wet?'long':u<.94?'two':'late';w.laps=w.plan==='two'?(R()<.62+.2*wet?2:1):9;
    w.pre=CK==='gp'?(wet>.5?1:0):BIG?(SECONDS>=1200?2:1):0;const pre=w.pre*this.par*1.07,room=S-pre*2-2*(this.qLane(k)+this.qOut(k))-w.laps*this.par-this.qIn(k)-TURN[1]-12;                 // how long a car with two runs can wait before the first
    w.from=t0+(w.plan==='late'?f*(150+R()*70):w.plan==='long'?f*R()*30:R()*cl(room,8,78));
    // how early the last push lap should begin: late is faster because the road gets better, but a slow lap or a queue then costs everything
    w.margin=pre+4+3*w.smart+R()*44*Math.min(1,f)+(R()<.72?this.par*1.02:0)-(R()<.5*(1-w.smart)?18+14*R():0);w.off=(R()+R()-1)*5*(1-w.wq);w.go=0;w.run=0;w.tries=0;w.over=0;w.ready=t0;w.missed=0;w.rest=0},
  say(k,code,from='wall',other=null,v={}){const w=k.wall,A=SAY[from][code];if(!A)return;const i=Math.floor(this.rs()*A.length);w.said=this.t;w.code=code;
    this.ev('radio',k.id,other,{code,from,text:A[i].replace(/\{(\w)\}/g,(_,x)=>v[x]??'')})},
  mark(k,x){const w=k.wall;if(w.log.length<40)w.log.push(x+'@'+Math.round(this.t))},
  // ---- how long things take, as the wall reckons it
  qLane(k){return(285-PIT.bayX(k.bay))/15.2+8.5},                                          // garage to the track
  qOut(k){return this.par/k.wall.pace*(1-JS)+2},                                           // joining to the line
  qIn(k){return this.par/.86+(PIT.bayX(k.bay)+430)/15+17},                                 // line, round once, down the lane and pushed back
  // ---- five times a second
  qTick(dt){const Q=this.qs;if(this.state==='grid')return;this.pit.left=Q.left(this.t);if((this.qT=(this.qT||0)-dt)>0)return;this.qT=.2;const K=this.karts,on=this.t>=Q.t0&&!Q.flag;this.pit.green=on;
    if(on&&this.t>=Q.end){Q.flag=true;this.pit.green=false;this.ev('flag',this.order[0].id);if(Q.last)this.state='flag'}
    for(const k of K){const w=k.wall;if(k.out)continue;if(w.phase==='garage'){if(on)this.qWait(k)}else if(!k.rail)this.qWatch(k)}
    // slow at the left edge because they join or turn in: the others keep to the right of the painted line there
    const ed=this.edge;ed.length=0;for(const k of K)if(!k.out&&(k.rail==='out'?k.l>(k.path?.L??1e9)-45:!k.rail&&(k.wall.phase==='in'&&k.b.dist-k.finD>400&&this.toLane(k.b.dist-CGZ)<200||k.stage==='out'&&k.b.dist-k.joinB-JS*L<130)))ed.push(k);
    if(!Q.flag)this.qSlots();else{    if(Q.last){for(const k of K)if(!k.fin&&!k.out&&(k.wall.phase==='garage'||k.wall.phase==='in'))this.qHome(k)}
    else if(K.every(k=>k.out||k.wall.phase==='garage'))this.qNextPart()}},
  // the walls share out the start line: whoever is on a slow lap gets a moment to begin the push lap, in the order of the road, some seconds apart and not in front of a car that finishes a lap
  qSlots(){const t=this.t,end=this.qs.end,A=[],B=[];for(const k of this.karts){const w=k.wall,p=w.phase;if(k.out||p==='garage'||p==='in')continue;if(p==='push'){const x=k.lapStart+this.par;if(x>t)B.push(x);continue}A.push(k)}
    A.sort((a,b)=>a.wall.eta-b.wall.eta||a.i-b.i);B.sort((a,b)=>a-b);let prev=-1e9;for(const k of A){const w=k.wall,e=w.eta;let s=Math.max(e,prev+2.6+1.2*w.smart);for(const x of B)if(s>x-1.8&&s<x+2.6)s=x+2.6;if(s>end-1.5)s=Math.max(e,Math.min(s,Math.max(prev+1.7,end-1.5)));w.slot=s+w.off*.35;prev=s}},
  qHome(k){if(k.fin)return;k.fin=++this.done;k.ft=this.t;k.laps=k.wall.tries},
  // a knockout part is over: the slowest stay in the garage, the others start from nothing
  qNextPart(){const Q=this.qs,by=new Map(this.karts.map(k=>[k.id,k])),out=Q.close(this.order.filter(k=>!k.fin).map(k=>k.id),this.t);this.ev('part',this.order[0].id,null,{n:Q.i,out});for(const id of out.slice().reverse()){const k=by.get(id);k.wall.cut=Q.i;this.qHome(k)}
    for(const k of this.karts){k.wall.res.push(k.best);if(k.fin)continue;k.best=0;k.wall.part=Q.i;k.wall.at=0;this.qDraw(k)}this.fast=0},
  // best lap first; the same time twice: who set it earlier. After a knockout the part reached counts first
  qSort(a,b){return(b.wall.part-a.wall.part)||(a.best||999)-(b.best||999)||(a.wall.at||1e9)-(b.wall.at||1e9)||a.i-b.i},
  // ---- in the garage: when to go
  qWait(k){const w=k.wall,Q=this.qs,t=this.t;if(w.go||w.over)return;const way=this.qLane(k)+this.qOut(k),end=Q.end-way;
    if(w.run&&!w.over&&t>w.ready-5&&end-w.ready<-3&&t<w.ready){w.over=1;if(!Q.flag)this.say(k,'stay');return}
    if(t<w.ready)return;const last=end-w.margin,first=w.run?last-14-20*w.smart:w.from;if(t<first)return;
    if(t>end+2){w.over=1;this.say(k,'stay');return}
    const dl=w.run?last:first+45,eta=t+way+w.off,rush=cl((t-first)/Math.max(8,dl-first),0,1),need=(5.2-1.2*this.karts.length/28)*(1-.8*rush);
    if(t<dl)for(const o of this.karts){const x=o.wall;if(o===k||o.out)continue;if(x.go&&!o.rail||x.go&&o.rail==='out'){if((x.phase==='out'||x.phase==='prep'||x.phase==='cool')&&Math.abs(x.eta-eta)<need)return}else if(x.phase==='push'){const g=o.lapStart+this.par-eta;if(Math.abs(g)<need*.8)return}}
    this.qGo(k)},
  qGo(k){const w=k.wall,t=this.t;w.run++;w.n1=0;w.np=0;w.go=1;w.phase='out';w.next=null;w.lost=0;w.eta=t+this.qLane(k)+this.qOut(k);k.stage='pit';k.rail='out';k.held=k.gone=0;k.e0=k.e1=0;k.pT=0;k.spot=null;k.boxed=false;this.inGarage(k,laneOf);
    // the classes above National have a second new set for the second run, fitted while the car stands in the garage. Cold, as there are no blankets; Grand Prix cars have them, and a new set for every part as well
    const c=(w.run>1||CK==='gp'&&this.qs.i>0)&&BIG&&this.wet<.5;if(c){if(!k.svc?.done)this.qFit(k)}else this.rest(k);k.svc=null;this.mark(k,'go');this.say(k,c?'fresh':w.run>1?'again':'release','wall',null,{c:k.ty.c.name})},
  // the new set is on. Normally the mechanics do it while the car stands in the garage (k.svc, js/pitstop.js service), at the latest when it leaves
  qFit(k){const w=k.wall;fit(k,{wet:this.wet,care:k.careT,cmp:CMP[k.ty.key]?k.ty.key:undefined});k.ty.lap0=1;k.ty.set=w.run+(k.stage==='parked'?1:0);w.parked=0;this.mark(k,'new')},
  // the tyres lose their heat while the car stands
  rest(k){const w=k.wall,y=k.ty;if(!w.parked)return;const s=this.t-w.parked,a=Math.exp(-s/1150),b=Math.exp(-s/60);for(let i=0;i<4;i++){const c=AIR+4+(y.C[i]-AIR-4)*a;y.S[i]=c+(y.S[i]-c)*b;y.C[i]=c}w.parked=0},
  // back inside: repairs, and the clock of the turnaround
  qPark(k){const w=k.wall,i=this.inn.indexOf(k);if(i>=0)this.inn.splice(i,1);w.phase='garage';w.go=0;w.parked=this.t;w.ready=this.t+TURN[0]+(TURN[1]-TURN[0])*(1-w.wq)*(.5+.5*this.rq())+(k.dmg.noseOff||k.dmg.axle>.3?25:0);k.dmg.chain=0;this.mend(k);this.mark(k,'in');if(this.qs.flag)w.over=1;
    // is there time for another run on new tyres? Then they go on now, without the hurry of a race; otherwise the wheels are only looked at
    const Q=this.qs,again=!w.over&&w.run>0&&BIG&&this.wet<.5&&Q.end-this.qLane(k)-this.qOut(k)-w.ready>=-3,c=[0,1,2,3].map(q=>6.2+2.6*hash(`${this.seed}/${k.id}/${w.run}/${q}`)-1.2*w.wq);k.svc={t:0,change:again,done:0,corner:c,at:WORK+Math.max(...c)+.2,from:k.ty.key,to:k.ty.key}},
  // ---- on the track
  qWatch(k){const w=k.wall,Q=this.qs,t=this.t,b=k.b,u=((b.dist-CGZ)%L+L)%L/L,p=w.phase,v=Math.max(20,b.vf);if(k.spin||k.out)return;
    if(p==='in'){return}
    // a broken car comes in at once: it is slow, in the way, and the mechanics can mend it
    if((k.dmg.noseOff||k.dmg.limp||k.dmg.chain||k.dmg.axle>.07||Math.abs(k.dmg.steer)>.06)&&u<.86&&this.t>k.hitT+2){this.mark(k,'broken');this.say(k,'broken');this.qBox(k,b.dist-1000);w.missed=0;return}
    if(p==='push'){// a lap that is spoilt early is given up if there is time for another one
      if(w.lost>1.7+.8*(1-w.smart)&&!w.saw){w.saw=1;const back=(1-u)*this.par/.86,ok=u<.45&&!Q.flag&&t+back+4<Q.end;if(ok){this.mark(k,'abort');this.say(k,'abort','wall',w.by);this.qReport(k);w.phase='cool';w.next=null;w.ab=(w.ab||0)+1;w.slow=u;k.stage='out';k.secN=3;k.lapDel=0}else this.say(k,'traffic','driver',w.by)}
      return}
    const pace=(p==='cool'?.90:w.pace+.03),eta=t+Math.max(0,.945-u)*this.par/pace+Math.min(.055,1-u)*this.par/.93,left=Q.end-eta;w.eta=eta;
    if(k.asd&&w.yield!==k.lap){w.yield=k.lap;if(t-w.said>4){w.warnT=t;this.say(k,'behind')}}
    // will the line be reached before the flag? The wall sees it early or late
    const see=.30+.45*(1-w.smart);w.hurry=!Q.flag&&u>see&&left<3.5;if(w.hurry&&w.hs!==k.lap&&Q.end-t<75){w.hs=k.lap;this.say(k,'hurry','wall',null,{s:Math.max(1,Math.round(Q.end-t))})}
    if((Q.flag||t+(1-u)*this.par/.99>Q.end+1)&&u>.3&&u<.94){this.qMiss(k);return}
    if(u>.45&&u<.75&&w.hs!==k.lap&&w.ts!==k.lap&&t-w.said>6){w.ts=k.lap;const c=k.ty.temp+k.ty.sh<(BIG?WARM-3:44);if(c&&w.craft<.5&&this.rs()<.4)this.say(k,'notyet','driver');else this.say(k,c?'cold':'ready')}
    // the plan for the next lap: another slow one only while the tyres are far too cold and there is time enough
    if(u>.76&&!w.next){const T0=k.ty.temp+k.ty.sh,cold=T0<37.5+3*w.wq,long=(w.plan!=='two'?3.4:2.3)*this.par;
      // the bigger tyres get a preparation lap in every run, and a second one when they are still cold: as long as the push lap can begin before the flag
      if(BIG)w.next=p!=='cool'&&T0<WARM+4*(w.smart-.5)-(w.np||0)*5&&(w.np||0)<2&&left>this.par/w.pace+6+4*w.wq?'prep':'push';else w.next=cold&&p==='out'&&w.smart>.4&&left>long+this.par*(w.run>1?1:0)?'prep':'push';
      if(w.next==='push'&&!w.hurry&&t-w.said>5){const a=this.qAhead(k);if(a&&a.g<7)this.say(k,'ahead','wall',a.o.id,{n:Math.max(1,Math.round(a.g))})}}
    if(u>.955&&w.next==='push'&&w.ps!==k.lap&&t<Q.end){w.ps=k.lap;this.say(k,k.ty.temp+k.ty.sh<(BIG?WARM-9:40)?'coldpush':'push')}},
  qMiss(k){const w=k.wall;if(w.phase==='in')return;w.missed=1;this.mark(k,'MISSED');this.say(k,'missed');this.qBox(k,k.b.dist-1000)},
  qBox(k,from){const w=k.wall;w.phase='in';w.next=null;w.inT=this.t;k.stage='in';k.finD=from;k.wide=null;k.secN=3},
  // the next car ahead on the road that matters for my lap, and the time to it at this place
  qAhead(k){const O=this.road,n=O.length,ix=k.b.fi;for(let e=1;e<n;e++){const o=O[(k.ri+e)%n];if(o===k||o.rail||o.park||o.out)continue;const d=((o.b.dist-k.b.dist)%L+L)%L;if(d>700)return null;if(o.stage==='in')continue;const g=this.t-o.tt[ix];return{o,g:g>0&&g<40?g:d/Math.max(20,k.b.vf),d}}return null},
  // ---- across the line
  qLap(k,lp,tc,di){const w=k.wall,Q=this.qs,was=w.phase,over=tc>=Q.end||Q.flag;let ok=false;k.lap=lp;
    if(was==='push'){k.last=tc-k.lapStart;w.tries++;w.n1++;this.rub+=1.2;const del=k.lapDel,time=k.last;k.lt.push(Math.round(time*1000)/1000);if(del)this.ev('lapDeleted',k.id,null,{lap:lp-1,time});ok=!del;const pb=ok&&(!k.best||time<k.best);if(pb){k.best=time;w.at=tc}
      this.ev('lap',k.id,null,{lap:lp-1,time});k.race.bestLap=k.best;k.race.avgLap=k.lt.reduce((a,b)=>a+b,0)/k.lt.length;if(!k.lapMiss)this.mood(k,1.6);if(pb)this.mood(k,1.2);if(pb&&(!this.fast||time<this.fast)){this.fast=time;this.mood(k,3);this.ev('fastest',k.id,null,{time,lap:lp-1})}
      if(ok)this.par+=(cl(time,this.par*.97,this.par*1.03)-this.par)*.12;this.mark(k,(del?'del':'lap')+time.toFixed(1));this.order.sort(this.qSort);const p=this.order.indexOf(k)+1;
      if(del)this.say(k,'gone');else if(w.lost>.35&&!w.saw)this.say(k,'traffic','driver',w.by);else if(pb)this.say(k,'lap','wall',null,{p});else this.say(k,'slower');this.qReport(k)}
    else this.rub+=.7;w.bk=null;
    k.secN=0;k.secT=tc;k.sect=[];k.sec=[];k.lapDel=0;k.lapMiss=0;k.lapStart=tc;w.lost=0;w.saw=0;w.slow=0;
    const go=this.qChoose(k,was,over,Q.end-tc,ok);w.next=null;
    if(go==='push'){w.phase='push';k.stage='fly';k.secN=0;w.cold=k.tyre;k.lapF=(this.r()+this.r()+this.r()-1.5)*1.33*k.q.nz*.6+.0012*(w.craft-.5);this.ev('fly',k.id);if(was==='push')this.say(k,'more');this.mark(k,'push')}
    else if(go==='in'){this.qBox(k,di);if(over){if(Q.last&&!k.fin){this.qHome(k);this.ev('finish',k.id,null,{pos:k.fin})}if(was==='push')this.say(k,'flag');else if(!w.missed){w.missed=1;this.mark(k,'MISSED');this.say(k,'missed')}}else{this.say(k,'box');this.mark(k,'box')}}
    else{w.phase=go;if(go==='prep')w.np=(w.np||0)+1;k.stage='out';k.secN=3;if(was==='push')w.rest=0;this.say(k,go==='prep'?'prep':Q.end-tc<this.par*2.4&&w.tries>1?'more1':'cool');this.mark(k,go)}},
  // push again, slow down, or come in. left: seconds to the flag at this moment
  qChoose(k,was,over,left,ok){const w=k.wall,P=this.par,C=P/.86,m=4+8*w.wq;if(over)return'in';if(was==='out'||was==='prep'||was==='cool')return w.next==='prep'?'prep':'push';
    const turn=this.qIn(k)+TURN[1]+this.qLane(k)+this.qOut(k)+5,again=left>turn,time=k.best>0;
    // a first run ends when the planned laps are done and there is a time on the board
    if(w.plan==='two'&&w.run===1&&w.n1>=w.laps&&time&&again)return'in';
    if(w.run>1||!again||w.plan!=='two'){if(w.tries>=5&&time)return'in';if(left<C+m)return'push';                                                                    // no time to slow down first: straight on
      const hot=k.ty.temp+k.ty.sh>(BIG?LOW+20:92),row=(w.rest||0)+1;w.rest=row;if(w.plan!=='two'&&row<2&&!hot)return'push';if(left<P+C+m&&left>C+m)return'cool';if(row>=2||hot){return again&&w.tries>=2&&time?'in':'cool'}return'push'}
    return w.n1>=3?'cool':'push'},
  // ---- the driver on a lap that does not count: speed. vt: the speed of a fast lap at this place, full: the same before anything was taken off
  qPace(k,vt,full,v,aside){const w=k.wall,dt=1/60,u=((k.b.dist-CGZ)%L+L)%L/L,cool=w.phase==='cool';let f=w.pace;if(w.hurry)f=.985;
    else{if(cool)f=u<.3?.86:.91;else f+=.05*w.work*(1-.5*this.wet);
      // hold the speed that brings the car to the line at the moment the wall has picked: a little slower all the way round, most of it before the last corner. Nobody stops for it
      if(u<.945&&w.slot){const T0=w.slot-this.t-.055*this.par/.93,x=(.945-u)*this.par/Math.max(1,T0),lo=u<.6?.84:w.craft<.3?.74:.68;w.want=cl(x,lo,w.pace+.07);f=u>.12?cl(x,lo,w.pace+.07):f}}
    if(aside)f*=.9;let x=Math.max(vt*f,Math.min(full*.55,13));if(u>.945&&w.next==='push')x=Math.max(x,Math.min(full*.97,v+3));return x},
  // heat for the tyres: weaving where the road is straight and free, brake against engine. Returns metres to add to the line; k.wall.brk is the share of the pedal
  qWarm(k,v,me,free){const w=k.wall,dt=1/60,u=((me%L)+L)%L/L,y=k.ty,T0=y.temp+y.sh,wet=this.wet,end=(BIG?LOW+6:84)-16*wet,hot=T0>end||(y.S[2]+y.S[3])/2+y.sh>112,c=Math.max(curve(me),curve(me+v*.8),curve(me+v*1.6)),on=!hot&&free&&w.phase!=='in'&&!w.hurry?(1-sm(.0025,.006,c))*sm(16,24,v)*(1-sm(.90,.94,u)):0,work=w.work*(w.phase==='cool'?.45:1)*(1-.62*wet)*(1-.65*wet*(1-sm(end,end-14,T0)));   // the closer to their window, the less; on a wet road small and calm, it only costs grip
    w.wv+=(on-w.wv)*dt*2.2;w.ph+=w.fr*dt;w.drag-=dt;if(w.drag<-(1.8+1.6*work))w.drag=3+2.5*this.rq();w.brk=w.drag<0&&w.wv>.3&&v>20?.14+.16*work:0;return 3.1*work*w.wv*Math.sin(w.ph)},
  // how much better the road is than at the start of the session: every lap of anybody lays rubber. Nothing of that in the rain
  qRoad(){return .006*(1-Math.exp(-this.rub/(1.9*this.karts.length)))*(1-this.wet)}
}}
// ---- the race on the radio: what the engineer and the followed driver say to each other. Only what the race shows is said, nothing here changes it.
// Y: the junior classes, longer and warmer. G: Grand Prix, short and calm. GP Challenger uses both. d: the driver speaks
const RT={
 check:{Y:['Radio check. Do you hear me?','Everything looks good from here. Have fun out there.','Warm hands, calm head. You know the start.','Clutch as we practised it. Nothing special.'],G:['Radio check.','Mode is set. Your start.','Clutch bite is confirmed.','All good on our side.']},
 form:{Y:['Heat into the front tyres now. Brake hard, let go, brake again.','Weave more. The tyres are at {c} degrees.','Keep the gap small and get the brakes warm.'],G:['Fronts at {c}. Burnouts when you can.','Brake warming now.','Tyres {c} degrees. More in the rear.']},
 up:{Y:['Great start! P{p}, that is {n} up.','P{p}! You passed {n} on lap one. Settle down now.','That was brave. P{p}, breathe.'],G:['Good launch. P{p}.','P{p}, plus {n}. Good job.','{n} up on lap one. P{p}.']},
 down:{Y:['P{p}. We lost {n} there. The race is long, keep going.','Forget the start. P{p}, one at a time.','Not our best start. P{p}, and plenty of laps left.'],G:['P{p}. Minus {n}. Head down.','Okay, P{p}. Pace is good, plenty of time.','We are P{p}. We go through the start later.']},
 same:{Y:['P{p} after the first lap. Clean, well done.','Still P{p}. That was tidy.'],G:['P{p}. Clean lap.','P{p}, holding position.']},
 cold:{Y:['The tyres are still cold. Give them another lap.','Careful in the slow corners, no heat in the tyres yet.'],G:['Tyres below the window. One more lap.','Fronts still cold.']},
 hot:{Y:['Tyres are getting too hot. Smoother hands, please.','Too much heat in the tyres. Lift a little earlier.'],G:['Rears are hot. Lift and coast into the heavy stops.','Surface temperatures high. Manage.']},
 worn:{Y:['The tyres are past their best. Do not slide them.','Look after the rears, they have to last {l} more laps.'],G:['Tyre life is low. {l} laps to go.','Rears are going. Bring it home on these.','Deg is as expected. {l} laps.']},
 gapa:{Y:['{x} is {g} seconds in front of you.','{g} to {x}. Keep those laps coming.','Next one is {x}, {g} seconds away.'],G:['Gap ahead {g}, {x}.','{x}, {g} ahead.','{g} to {x}.']},
 catch:{Y:['You are catching {x}! {g} seconds now.','{x} is getting closer, {g}. Come on.','{g} to {x}, and you are quicker.'],G:['{x} is {g}. You are quicker.','Closing on {x}. {g}.','{g} to {x}, and coming down.']},
 gapb:{Y:['{x} is {g} behind. You are fine.','Clear behind for now, {g} to {x}.'],G:['{x} behind, {g}.','{g} behind to {x}. No threat.']},
 press:{Y:['{x} is coming, {g} seconds behind you.','Mirrors. {x} is quicker right now, {g}.'],G:['{x} is catching. {g}.','{g} behind, {x} is on fresher pace.']},
 attack:{Y:['You are right there. Pick your place, no silly moves.','{x} is slow out of the last corner. Use that.','Get the exit right, then go past {x}.','Stay close, wait for the mistake.','{x} covers the inside. Think about the outside.','Drop back a little, cool the tyres, then go again.','Show your nose. Make {x} nervous.'],G:['In range of {x}. Your call.','{x} is struggling on exits.','You have the pace. Get it done.','Look at the exit of the last corner.','{x} is defending the inside. Outside is open.','Cool the tyres for half a lap, then attack.']},
 defend:{Y:['{x} is right behind. Cover the inside.','Good exit now, {x} wants to come past.','Stay calm with {x} there. One move only.','{x} tries it on the brakes every time. Be ready.','You are doing well with {x} behind you. Same again.','Middle of the road, late turn, good exit.'],G:['{x} in range behind. Defend.','{x} is still there. You have been perfect so far.','Protect the inside into the heavy stop.','Car behind, {x}. Exits.','{x} within a second.']},
 pass:{Y:['Yes! P{p}! What a move!','Past {x}. P{p}, now pull away.','Beautiful. P{p}.'],G:['Good move. P{p}.','P{p}. Next one is {y}.','Nicely done. P{p}, now manage.']},
 lead:{Y:['P1! You are leading the race!','You are in front! Clear road, drive your own race.','P1. Now nobody is in your way.'],G:['P1. You lead the race.','That is the lead. Clean air now, manage the tyres.','P1. Build the gap in the first two laps.']},
 lost:{Y:['{x} is through. Stay with them, use the slipstream.','P{p}. Do not worry, get right behind {x}.'],G:['P{p}. Stay in range of {x}.','Okay. Reset. P{p}.']},
 mate:{Y:['That is {x} in front, your team mate. Race, but leave room.','{x} is your team mate. No contact, please.'],G:['Car ahead is {x}. You are free to race. Keep it clean.','{x} is team. No risks between the two of you.','Remember what we agreed for {x}: a car\u2019s width, always.']},
 sc:{Y:['Safety car, safety car. Slow down, no passing.','Safety car is out. Watch your lap time on the wheel.'],G:['Safety car. Positive to the delta.','Safety car, safety car. No overtaking.']},
 scin:{Y:['Safety car comes in this lap. Tyres warm, close the gap.','It goes this lap. Be ready, and do not overlap.'],G:['Safety car in this lap. Tyres and brakes.','In this lap. Mode for the restart.']},
 go:{Y:['Go, go, go! Green!','Green flag, attack!'],G:['Green. Go.','Track is clear. Push.']},
 undercut:{Y:['Box this lap. We try to jump them.'],G:['Box, box. We go for the undercut.','Box now. Undercut.']},cover:{Y:['Box now, we cover the car behind.'],G:['Box, box. We cover.','Box this lap, car behind has stopped.']},wornbox:{Y:['These tyres are finished. Box this lap.'],G:['Box, box. Tyres are done.','Box this lap, tyre life.']},last:{Y:['We have to stop now. Box, box.'],G:['Last chance for the stop. Box.']},safety:{Y:['Box now! The stop is cheap behind the safety car.'],G:['Box, box. Cheap stop.','Safety car window. Box now.']},plan:{Y:['Box this lap. {t} tyres are ready.','Come in this lap, {t} tyres. Hit your marks.'],G:['Box, box. {t}s.','Box this lap. {t} tyres.','In this lap, {t}. Mind the entry line.']},
 fix:{Y:['The car is damaged. Box, we mend it.','Come in, we fix that. The race is not over.'],G:['Box, box. We have to repair the car.','Damage confirmed. Box this lap.']},
 slow:{Y:['Sorry, that stop was ours. P{p}, go get them back.'],G:['Slow stop. That is on us. P{p}.','Apologies for the stop. P{p}, head down.']},
 out:{Y:['Good stop. P{p}. Easy on the cold tyres for one lap.','You are P{p}. New {t}s, bring them in gently.'],G:['P{p} on exit. Out lap is critical.','Good stop. P{p}. Now push.']},
 dmg:{Y:['We see some damage at the front. How does it feel?','Something is bent. Tell me if it pulls to one side.'],G:['We see front wing damage. Checking the data.','Some load lost at the front. Manageable.']},
 punc:{Y:['You have a puncture! Slow down and bring it home to the box.','The tyre is flat. Stay off the line, box this lap.'],G:['Puncture, {w}. Box, box. Keep the speed down.','{w} is losing pressure. Box this lap.']},
 puncd:{d:1,Y:['The car pulls to one side, something is wrong with a tyre!','I think I have a puncture!'],G:['Puncture. {w}.','Something is wrong, {w}. I am losing pressure.']},
 rwing:{Y:['The rear wing is broken. Careful, it will slide in the fast corners.'],G:['Rear wing damage. Expect less load at the back.','We have lost load at the rear. Mind the fast corners.']},
 dmgd:{d:1,Y:['Something broke! It does not turn!','The front is damaged, I think.'],G:['I have damage. Front end is gone.','Check the front wing. Understeer everywhere.']},
 hitd:{d:1,Y:['{x} drove into me! Did you see that?','What was {x} doing?','{x} just turned in on me!'],G:['{x} has hit me. Look at that.','Contact with {x}. Check the car.','What is {x} doing there?']},
 spind:{d:1,Y:['I spun. Sorry. Sorry!','Lost the rear, I am going again.'],G:['Lost it. My mistake.','Sorry, guys. Carrying on.']},
 stalld:{d:1,Y:['It died on me! Stalled, stalled!','No, no, the engine is off!'],G:['Stalled. Restarting.','Anti-stall, I lost the engine.']},
 launchd:{d:1,Y:['Way too much wheelspin, sorry.','That start was awful, sorry guys.','The rears just lit up.'],G:['Poor launch. Wheelspin.','Bad initial grip, I lost places.']},
 lockd:{d:1,Y:['Locked the front. I have a vibration now.','Flat spot, sorry.'],G:['Lock-up. Slight vibration.','Flat-spotted the front left.']},
 tyred:{d:1,Y:['The rear is sliding everywhere.','I have no grip left!'],G:['Tyres are gone.','No traction at all.','These rears are finished.']},
 raind:{d:1,Y:['I cannot see anything in the spray!','It is so wet in the last sector.'],G:['Visibility is zero behind them.','Standing water on the straight. Careful with everybody.']},
 warn:{Y:['Track limits. You have had {n} warnings, stay inside the line.','That was wide again. The stewards are counting.'],G:['Track limits, strike {n}.','Watch the white line. {n} now.']},
 blue:{Y:['Blue flags. The leader is behind you, let them by on the straight.','Leaders coming. Stay predictable and let them go.'],G:['Blue flags. {x} behind.','{x} is lapping you. Lift on the straight.']},
 traffic:{Y:['You are lapping {x}. They see blue flags, but be careful.'],G:['Traffic ahead, {x}. Blue flags are out.','Backmarker, {x}.']},
 half:{Y:['Half way. You are P{p}, it is going well.','Half of it is done. Drink something.'],G:['Half distance. P{p}.','Half distance. Drink.']},
 five:{Y:['Five laps to go. Keep it clean.','Five more. You can do this.'],G:['Five laps remaining.','Five to go. Everything you have left.']},
 lastlap:{Y:['Last lap! Everything now!','Last lap. Bring it home.'],G:['Last lap.','Final lap. Nothing silly.']},
 best:{Y:['Your best lap so far, {t}.','{t}! More of those.'],G:['{t}. Good lap.','Personal best, {t}.']},
 ordg:{Y:['{x} is quicker behind you. Please let {x} through, on the next straight.'],G:['{x} is faster than you. Can you confirm you understood that message?','We need to swap the cars. Let {x} by, please. On the straight.','Let {x} past. That is an instruction.','Team order: {x} goes ahead. Lift where it is safe.']},
 ordt:{Y:['We swap the cars. Stay close to {x}, you will get the place.'],G:['{x} has been told to let you by. Stay close.','We are swapping the cars. Be ready on the next straight.','{x} will give you the place. Use it.']},
 ordh:{Y:['Stay where you are, please. Bring both cars home.'],G:['Hold position behind {x}. Both cars home, please.','No more racing with {x} today. Hold station.','Positions are frozen. Keep the gap to {x}.']},
 ordq:{Y:['{x} has been told to stay behind you. Just bring it home.'],G:['{x} holds position behind you. Manage the car.','No threat from {x}. Team order.']},
 ordy:{d:1,Y:['Okay. I do it.','Understood. But we talk about this later.'],G:['Understood.','Copy. I am not happy about it.','Yes. I heard you.','Fine. We speak after the race.']},
 ordn:{d:1,Y:['No! I am the one in front!','Why? I did nothing wrong. No.'],G:['No. Tell {x} to overtake me.','Say again? I cannot hear you.','I am not slow. I stay where I am.','Ask me again after the race. No.']},
 ordx:{Y:['{x} does not want to move. You have to do it yourself.'],G:['{x} is not moving over. You are on your own.','Negative from {x}. Race as you like.']},
 ordz:{Y:['Thank you. That was big of you.'],G:['Thank you for that. We will not forget it.','Appreciated. Now push, {x} is no concern of yours.','Good teamwork. Thank you.']},
 win:{Y:['P1! P1! You have won it!','You did it! You won the race!'],G:['P1. Brilliant drive. Thank you.','That is the win. Superb job all day.']},wind:{d:1,Y:['Yes! YES! Thank you, everybody!'],G:['Yes, everybody! What a car today!']},
 pod:{Y:['P{p}! We are on the podium!'],G:['P{p}. Podium. Great job with the tyres.','P{p}. That is a podium, well deserved.']},
 endgood:{Y:['P{p}. {n} places better than the grid. Well done!'],G:['P{p}, from {q}. Strong race.']},endbad:{Y:['P{p}. Not our day. We talk later, come home.'],G:['P{p}. Difficult one. We will look at it.','P{p}. Thanks for keeping at it.']},end:{Y:['P{p}. Good solid race.'],G:['P{p}. Thank you. Pick up some rubber on the way in.','P{p} at the flag. Box when ready.']}};
export const RADIO=RT;
const WHEEL=k=>{const p=k.dmg?.punc||[0],i=p.indexOf(Math.max(...p));return['front left','front right','rear left','rear right'][i]};
const TONE=CK==='gp'?['G']:CK==='cha'?['G','Y']:['Y'],PRI={ordg:8,ordt:8,ordh:8,ordq:5,ordy:8,ordn:8,ordx:7,ordz:7,wind:9,win:9,pod:9,endgood:9,endbad:9,end:9,sc:8,scin:8,go:8,undercut:8,cover:8,wornbox:8,last:8,safety:8,plan:8,fix:8,slow:7,out:7,punc:9,puncd:8,rwing:8,dmgd:7,dmg:6,hitd:7,spind:7,pass:7,lead:7,lost:6,lastlap:8,five:6,up:6,down:6,same:5,warn:6,blue:6,check:5,half:4,form:4};
export class RaceTalk{
  constructor(race){this.r=race;this.n=0;this.last=-20;this.box=[];this.used=[];this.at={};this.f=null}
  say(code,v={},key=code,gap=1e9){const t=this.r.t,q=this.at[key];if(q!=null&&t-q<gap*(gap<100?1+.8*(this.cn?.[key]||0):1))return;this.box=this.box.filter(b=>b.key!==key);this.box.push({code,v,key,t,gap,p:PRI[code]||3})}
  // once a tick of the screen; free: nothing else is being shown. Returns {who:'eng'|'drv',text,sec} or null
  tick(k,laps,free){const r=this.r,t=r.t,E=r.events;if(!k)return null;if(k!==this.f){this.f=k;this.box.length=0;this.lap=k.lap;this.g=null;this.mt=null;this.at={};this.cn={}}
    if(this.n>E.length)this.n=0;for(;this.n<E.length;this.n++){const e=E[this.n],me=e.id===k.id,x=r.karts.find(o=>o.id===(me?e.other:e.id)),X=x?.drv.last;if(t-e.t>3)continue;
      if(e.type==='safety')this.say('sc',{},'sc',20);else if(e.type==='safetyin')this.say('scin',{},'scin',20);else if(e.type==='restart'&&!k.fin)this.say('go',{},'go',20);
      else if(e.type==='overtake'&&e.other!=null&&t>25){if(me)this.say(r.order[0]===k?'lead':'pass',{x:X},'pos',7);else if(e.other===k.id)this.say('lost',{x:X},'pos',7)}
      else if(e.type==='contact'&&(me||e.other===k.id)&&(e.force||0)>1.5&&e.by!==k.id&&X)this.say('hitd',{x:X},'hit',40);
      else if(!me)continue;
      else if(e.type==='call'&&e.why==='tyres')this.say({puncture:'punc',undercut:'undercut',cover:'cover',worn:'wornbox',last:'last',safety:'safety'}[e.reason]||'plan',{t:CMP[e.to]?.name||'New',w:WHEEL(k)},'box',5);else if(e.type==='call'&&e.why==='repair')this.say(e.part==='tyre'?'punc':'fix',{w:WHEEL(k)},'box',5);
      else if(e.type==='order'&&X)this.say(me?e.kind==='swap'?'ordg':'ordh':e.kind==='swap'?'ordt':'ordq',{x:X},'ord',5);else if(e.type==='orderback'&&X){if(me)this.say(e.yes?'ordy':'ordn',{x:X},'orda',5);else if(!e.yes&&e.kind==='swap')this.say('ordx',{x:X},'orda',5)}else if(e.type==='gaveway'&&me&&X)this.say('ordz',{x:X},'orda',5);
      else if(e.type==='puncture')this.say('puncd',{w:['front left','front right','rear left','rear right'][e.wheel]},'puncd',90);
      else if(e.type==='damage'&&e.part==='wing')this.say('rwing',{},'dmg',60);
      else if(e.type==='pitstop'&&e.slow)this.slow=t;else if(e.type==='pitout'&&e.why==='tyres')this.say(this.slow&&t-this.slow<30?'slow':'out',{t:(k.ty?.c?.name||'tyre').toLowerCase()},'out',10);
      else if(e.type==='damage'&&(e.part==='nose'||e.level>1)){this.say(e.part==='nose'&&hash(k.id+t)<.6?'dmgd':'dmg',{},'dmg',60)}
      else if(e.type==='stall')this.say('stalld',{},'stall',90);else if(e.type==='spin')this.say('spind',{},'spin',20);else if(e.type==='lockup'&&k.ty)this.say('lockd',{},'lock',90);else if(e.type==='limits'&&e.count>1)this.say('warn',{n:e.count},'warn',25)
      else if(e.type==='fastest'&&k.lap>3&&k.lap<laps)this.say('best',{t:tm(e.time)},'best',60);
      else if(e.type==='finish'){const d=(k.race?.gridPos||k.fin)-k.fin;this.box.length=0;if(k.fin===1){this.say('win');this.wn=1}else this.say(k.fin<=3?'pod':d>=4?'endgood':d<=-5?'endbad':'end',{n:d,q:k.race?.gridPos})}}
    if(this.wn===1&&this.at.win!=null&&t-this.at.win>3){this.wn=2;this.say('wind')}
    if((this.pt=(this.pt||0)-1)<=0){this.pt=20;this.poll(k,laps,t)}
    this.box=this.box.filter(b=>t-b.t<(b.p>=8?9:5));if(!free||!this.box.length)return null;const b=this.box.slice().sort((p,q)=>q.p-p.p||q.t-p.t)[0];if(t-this.last<(b.p>=7?2.2:b.p>=5?6:11))return null;
    this.box=this.box.filter(o=>o!==b);const D=RT[b.code],A=TONE.flatMap(q=>D[q]),i0=Math.floor(hash(`${r.seed}/${k.id}/${b.code}/${Math.round(t)}`)*A.length);let s=A[i0];for(let j=0;j<A.length;j++){const q=A[(i0+j)%A.length];if(!this.used.includes(q)){s=q;break}if(j===A.length-1)s=A.slice().sort((p,q)=>this.used.lastIndexOf(p)-this.used.lastIndexOf(q))[0]}
    this.used.push(s);if(this.used.length>60)this.used.shift();this.last=t;this.at[b.key]=t;(this.cn||(this.cn={}))[b.key]=(this.cn[b.key]||0)+(b.key==='att'||b.key==='def'?1:0);if(b.key!==b.code)this.at[b.code]=t;const O=r.order,p=O.indexOf(k)+1,y=O[p-2],v={p,l:Math.max(1,laps-k.lap),y:y?.drv.last||'',...b.v};
    return{who:D.d?'drv':'eng',code:b.code,text:s.replace(/\{(\w)\}/g,(_,q)=>v[q]??''),sec:cl(1.7+s.length*.045,2.4,4.8)}}
  poll(k,laps,t){const r=this.r,O=r.order,i=O.indexOf(k),y=k.ty;if(r.live||k.out||k.fin||i<0)return;
    if(r.state==='grid'){if(r.lap0||r.rolling){if(y&&t>=0)this.say('form',{c:Math.round(y.temp)},'form',1e9)}else this.say('check',{},'check',1e9);return}
    if(k.go&&k.go!=='stall'&&t>6&&t<12&&(k.race?.gridPos||0)<i)this.say('launchd',{},'launch',1e9);
    if(r.state!=='race'||k.rail)return;const v=Math.max(20,k.b.vf),G=o=>Math.abs(o.b.dist-k.b.dist)/v,on=o=>o&&!o.out&&!o.rail&&!o.fin,A=on(O[i-1])?O[i-1]:null,B=on(O[i+1])?O[i+1]:null,ga=A?G(A):99,gb=B?G(B):99,grid=k.race?.gridPos||i+1,team=o=>o&&k.drv.team&&(o.drv.team?.name||o.drv.team)===(k.drv.team?.name||k.drv.team);
    if(r.sc)return;if(this.wetd==null&&r.wet>.5&&t>25&&ga<1.6){this.wetd=1;this.say('raind')}
    if(k.lap!==this.lap){this.lap=k.lap;const L=k.lap,left=laps-L+1,n=grid-i-1;if(L===2)this.say(n>1?'up':n<-1?'down':'same',{n:Math.abs(n)});else if(left===1)this.say('lastlap');else if(left===5&&laps>9)this.say('five');else if(laps>11&&L===Math.floor(laps/2)+1)this.say('half');
      // once a lap one thing about the tyres or the gaps, whichever says more
      else{const g=this.g,da=g&&A&&g.a===A.id?g.ga-ga:0,db=g&&B&&g.b===B.id?g.gb-gb:0,w=y&&!r.wet?y.worn:0;if(y&&y.temp<LOW-8&&L<5&&!(r.wet>.5))this.say('cold',{},'cold',200);else if(y&&HIGH&&y.temp>HIGH+4)this.say('hot',{},'hot',240);else if(w>.62&&hash(k.id+L)<.5)this.say(hash(L+k.id)<.4?'tyred':'worn',{},'worn',260);
        else if(da>.25&&ga<6)this.say('catch',{x:A.drv.last,g:ga.toFixed(1)},'gap',50);else if(db>.25&&gb<4)this.say('press',{x:B.drv.last,g:gb.toFixed(1)},'gap',50);else if(L%3===0&&A&&ga<12&&ga>1)this.say('gapa',{x:A.drv.last,g:ga.toFixed(1)},'gap',100);else if(L%4===0&&B&&gb>1.5&&gb<12)this.say('gapb',{x:B.drv.last,g:gb.toFixed(1)},'gap',100)}
      this.g={a:A?.id,ga,b:B?.id,gb}}
    if(k.lap<2||t<40)return;if(A&&ga<1&&team(A))this.say('mate',{x:A.drv.last},'mate',900);else if(A&&ga<.7)this.say('attack',{x:A.drv.last},'att',55);if(B&&gb<.6)this.say(team(B)&&CK==='gp'?'mate':'defend',{x:B.drv.last},'def',60);
    // cars a lap apart
    for(const o of r.karts){if(o===k||!on(o))continue;const d=o.b.dist-k.b.dist;if(d>L*.6){const m=((-d%L)+L)%L;if(m<v*1.6&&m>4){this.say('blue',{x:o.drv.last},'blue',45);break}}else if(d<-L*.6){const m=((d%L)+L)%L;if(m<v*1.6&&m>4){this.say('traffic',{x:o.drv.last},'traf',70);break}}}}
}
const tm=x=>`${Math.floor(x/60)}:${(x%60).toFixed(3).padStart(6,'0')}`;
