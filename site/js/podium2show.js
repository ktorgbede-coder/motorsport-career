// What happens at the podium of GP Challenger: cooldown room, the three called out one after another through the tunnel of light, anthem with rising flags, four trophies, spray, paper, the picture with the
// team, and the pictures of all that. A layer over Ceremony (js/ceremony.js); podium2.js builds the place.
import * as THREE from 'three/webgpu';
import {SK,POSE,PT,HB,grip,qe,hq,holdPoint as hold} from './ceremony.js';import {suitOf} from './livery.js';import {U} from './world.js';import {act as KA,colsOf,teamOf,v3} from './podium2kit.js';import {D,ST,SD,BK,HW,WZ,WALL,ROOM,PORT,zf} from './podium2.js';
const PI=Math.PI,Qt=THREE.Quaternion,Y=v3(0,1,0),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
// ---------------------------------------------------------------- more for the hands
const H=(s,f,p)=>hq(SK[s>0?0:1],v3(...f),v3(...p));
const HAND={
  // both hands tell of a move: one car goes round the other
  talk:(a,s,t)=>{const u=t*1.7,k=Math.sin(u),q=s>0?v3(.17+.03*Math.sin(u*.5),1.17+.02*Math.sin(t*3),.34+.05*k):v3(-.13-.07*Math.cos(u),1.22+.03*Math.sin(t*2.3),.35-.09*k);return{p:q,chest:1,curl:.16,thumb:.15,el:.45,q:H(s,[-s*.35+(s<0?.25*k:0),.02,.95],[0,-1,.12]),fq:2.4}},
  rest:(a,s,t)=>({p:v3(s*.335,1.045+.003*Math.sin(t*.9+s),.215),chest:1,curl:.35,thumb:.2,el:.55,q:H(s,[-s*.10,-.05,.98],[0,-1,.05]),fq:1.7}),
  lap:(a,s,t)=>({p:v3(s*.10,.955,.26),chest:1,curl:.4,thumb:.3,el:.4,q:H(s,[-s*.6,-.30,.7],[-s*.1,-.95,-.2]),fq:1.7}),
  cap:(a,s,t)=>{const h=a.headLocal,k=1/a.scale;return{p:v3(h.x+s*.10,h.y+.09*k+.05,h.z+.075),abs:1,curl:.45,thumb:.4,el:.75,q:H(s,[-s*.35,.62,.62],[-s*.75,-.55,.1]),fq:3}},
  chest:(a,s,t)=>s<0?{p:v3(.055,1.255,.175),chest:1,curl:.25,thumb:.2,el:.35,q:H(s,[.95,.22,.05],[-.05,0,-1]),fq:2}:{p:v3(.215,.90,.03),curl:.35,el:.02,fq:1.7},
  arm:(a,s,t)=>({p:v3(s*.50,1.40,.03),curl:.35,thumb:.2,el:.75,q:H(s,[s*.85,.05,.35],[0,-.75,-.6]),fq:2.2}),
  sides:o=>(a,s,t)=>{const p=a.toLocal(o.p),j=SK[s>0?0:1],q=H(s,[-s*.15,-.12,.95],[-s,0,.05]),pt=p.clone().add(v3(s*.125/a.scale,-.01,-.02));return{p:hold(j,q,pt),q,curl:.28,thumb:.3,el:.5,lock:1,abs:1}},
  sip:(a,s,t)=>POSE.clap(a,s,t)};
// sitting in a deep chair, after sit() of galafolk.js
const SEAT=.60;function sit(a){const w=ss(0,1,a.sitting.w),k=a.scale,up=w*(1-w)*4,le=(a.sitting.lean??-.16)*w+up*.62+.05,y=lerp(.936,SEAT/k,ss(0,1,(w-.12)/.88)),yw=a.sitting.yaw||0;return{w:ss(0,.10,a.sitting.w),pel:v3(0,y,lerp(0,-.50,w)+up*.05),qp:qe(le*.55-.10*w,yw*.2,0),qb:qe(le*.8-.05*w,yw*.6,0),qc:qe(le+.10*w,yw,0),an:[0,1].map(q=>v3((q?-1:1)*lerp(.115,.15,w),.085,lerp(-.012,-.02,w)/k)),fQ:[0,1].map(q=>qe(0,(q?-1:1)*.16,0)),ry:[.16,-.16],pu:.25*w}}
const REST=[.45,-.2]; // how much light the team colour gives the edges
export const Show=Base=>class extends Base{
  // the pictures change with a sweep, the edges of light take the colours of whoever it is about
  act(n,p,run){KA(this.st,n,p,run)}
  take(o,a,mode,bl=.5){o.from=[o.p.clone(),o.q.clone()];o.k=0;o.bl=bl;o.holder=a;o.mode=mode;o.mt=this.t;o.rest=null;o.m.visible=true}
  put(o,at,bl=.6){o.from=[o.p.clone(),o.q.clone()];o.k=0;o.bl=bl;o.holder=null;o.rest=at.clone?.()||at}
  cap(a,on){if(!a.o||!!a.k.cap===!!on)return;this.crew.dress(a,{...a.o,cap:!!on});let n=0;while(!this.crew.heads.g[a.i]&&n++<8&&this.crew.todo.length)this.crew.heads_()}
  person(o){const a=super.person(o);a.free=null;a.sitting=null;a.hipY=0;return a}
  drvO(d,helmet){const o=super.drvO(d,helmet);o.cap=!!o.capOn;return o}
  // faces wanted soon: with and without the cap
  near(race){if(!this.crew||this.on||!race)return;if(this.race_!==race){this.race_=race;this.pr=0}if(race.state!=='flag'&&race.state!=='done')return;const c=this.crew;c.load();if(!c.human)return;const n=(race.order||[]).filter(k=>k.ft||k.fin).length;if(c.heads.ready&&(!this.pr||n>=3&&this.pr<2)){this.pr=n>=3?2:1;const L=[];for(const k of race.order.slice(0,3))for(const cap of[false,true])L.push({...this.drvO(k.drv),cap});c.soon_=[...L,...this.staffO(),...this.fanO(14)].map(o=>c.geneOf(o));if(n>=3)try{this.teams(race.order.slice(0,3).map(k=>({driver:k.drv})))}catch(e){console.warn(e)}}c.todo.length=0;c.heads_(1,2.5)}
  staffO(){return[{seed:52,cap:false,hairStyle:1,age:34},{seed:61,cap:false,age:58},{seed:62,cap:false,hairStyle:1,age:41},{seed:63,cap:false,age:47},{seed:64,cap:false,hairStyle:1,age:36},{seed:71,cap:true,age:45}]}
  start(kind,data){if(!this.crew||kind!=='final')return false;this.warm(false);this.stop();this.kind=kind;this.data=data;this.on=this.active=true;this.t=0;this.events=[];this.used=0;this.cast||=[];for(const a of this.cast)a.on=false;for(const o of[...this.cups,...this.bottles,...this.waters]){o.holder=null;o.k=1;o.rest=null;o.m.visible=false;o.q.identity()}this.cups.forEach((c,i)=>{c.rest=this.PED[[0,2,3,1][i]].clone();c.p.copy(c.rest);c.m.visible=true;c.gy=c.H*.57;c.gr=c.H*.108});this.waters.forEach(o=>{o.rest=o.home.clone();o.p.copy(o.home);o.m.visible=true});
    this.root.visible=true;this.mic.visible=false;for(const c of this.capsM)c.visible=false;this.capAt=[null,null,null];this.conf.value=-1;this.paper.visible=this.rib.visible=false;this.gas.T.value=-1;this.gas.visible=false;this.rise.value=0;this.caption=null;this.cam=null;this.helAt=[];this.lk=null;
    if(this.world.crowd?.watch)this.world.crowd.watch.p=this.root.localToWorld(v3(0,2,0));const P=(data.podium||[]).slice(0,3),tr=data.track||this.world_?.info||{},w=colsOf(P[0]);this.c1.value.set(w[0]).multiplyScalar(.8);this.c2.value.set(w[1]).multiplyScalar(.8);
    this.paint({series:data.series||'GP Challenger',place:tr.name||this.placeName,brands:this.world.venue?.brands},P);const s=this.st;s.a.value=s.b.value=6;s.m.value=1;s.run.value=0;s.to.set('#ff5a1f');s.col.value.copy(s.to);this.teams(P);
    if(this.sun){const c=this.sun.shadow.camera;this.oldSh=[c.left,c.right,c.top,c.bottom,U.shadowR?.value];this.shW=0;this.shadow(13)}
    this.C=[];this.shots=[];this.final(data);this.C.sort((a,b)=>a[0]-b[0]);this.park(data);this.crew.load();this.crew.finish(500);this.crew.update(1/60);this.crew.update(1/60);this.say('start',{kind});return true}
  // helmet from the hip to its stand, both hands on it
  setDown(a,i,t){this.cue(t,()=>{const from=a.toWorld(a.chest(HB(1))),q0=a.cq.clone().multiply(qe(.12,.28,-.10)).premultiply(new Qt().setFromAxisAngle(Y,a.yaw)),o={i,p:from.clone(),q:q0.clone(),kid:a.kart+.25};a.helmet=null;this.helAt.push(o);const to=this.HS[i].clone().add(v3(0,.10,0)),q1=qe(0,[0,.12,-.10][i],0),up=v3(lerp(from.x,to.x,.4),to.y+.10,lerp(from.z,to.z,.45));o.mv={t:this.t,d:1.05,from,up,to,q0,q1};a.mode={both:{f:HAND.sides(o),t0:a.t}};a.lean=.10;a.look=()=>o.p.clone()});this.cue(t+1.2,()=>{a.mode={};a.lean=0})}
  sitDown(a,i,t,lean=-.14){this.cue(t,()=>{a.sitting={w:0,lean};a.free=sit;a.sitT=[this.t,1.15]});this.cue(t+.9,()=>{if(!a.mode.both&&!a.mode[0])this.arms(a,HAND.rest,HAND.rest)})}
  capOn(a,t,on,i=null){this.cue(t,()=>{a.keep=a.mode;a.mode={...(a.mode.both?{}:a.mode),both:undefined};delete a.mode.both;this.mode(a,0,HAND.cap);this.mode(a,1,HAND.cap)});this.cue(t+.75,()=>{this.cap(a,on);if(i!=null){this.capAt[i]=on?null:a}});this.cue(t+1.15,()=>{a.mode={}})}
  final(d){const P=d.podium.slice(0,3),A=this.drv=P.map((p,i)=>this.driver(p,i)),R=ROOM,n=A.length,BX=ST.map(s=>s.x),W=(a,y=1.5)=>()=>a.toWorld(v3(0,y,0)),SO=this.staffO();A.forEach(a=>{a.hold=0});
    // ================================ 1. the cooldown room
    const cH=this.CH,hs=this.HS,zS=-3.62,[w,s2,s3]=A;const of=this.staff({...SO[5],top:'#20242c',accent:'#ff5a1f',badge:'EVENT',capA:'#20242c',capB:'#ff5a1f'});of.place(12.15,-.55,1.35);of.busy=true;of.look=W(w);this.arms(of,'behind','behind');this.cue(5.6,()=>{of.look=s3?W(s3):W(w)});this.cue(9.0,()=>{of.look=W(w);this.mode(of,1,'show')});this.cue(11,()=>this.arms(of,'behind','behind'));
    const seat=(i,k=.62)=>{const[x,z,r]=cH[i];return[x+Math.sin(r)*k,z+Math.cos(r)*k,r]};
    A.forEach(a=>{a.helmet=1;this.arms(a,'helmet',null);a.smile=.7;a.busy=true});
    w.place(hs[0].x,zS+.12,PI);w.look=()=>hs[0].clone();this.setDown(w,0,.35);{const[x,z,r]=seat(0);this.cue(1.9,()=>{w.look=null;w.walk([[14.28,-2.95],[14.25,-1.35],[x,z]],r,1.15)});this.sitDown(w,0,5.7);this.cue(7.4,()=>{const o=this.waters[0];w.mode={0:{f:HAND.rest,t0:w.t},1:{f:grip(o),t0:w.t}};this.take(o,w,'low',.7);w.look=s2?W(s2):null})
      ;for(const t of[8.6,11.2]){this.cue(t,()=>{this.waters[0].mode='sip';this.waters[0].mt=this.t;w.arch=.06})}for(const t of[9.9,12.4])this.cue(t,()=>{this.waters[0].mode='low';this.waters[0].mt=this.t;w.arch=0})}
    if(s2){const[x,z,r]=seat(1);s2.place(12.05,-3.15,1.2);this.cue(.02,()=>s2.walk([[13.2,-3.0],[hs[1].x,zS+.12]],PI,1.15));this.setDown(s2,1,2.35);this.cue(3.8,()=>{s2.walk([[13.3,-3.0],[12.35,-2.6],[12.4,-1.1],[x,z]],r+.35,1.2);s2.look=W(w)});this.cue(7.0,()=>{this.arms(s2,HAND.talk,HAND.talk);s2.lean=.05});this.capOn(s2,11.7,true)}
    if(s3){const[x,z,r]=seat(2);s3.place(11.75,-4.05,1.2);s3.on=false;this.cue(1.0,()=>{s3.on=true;s3.place(11.75,-4.1,.6);s3.fresh=1;s3.look=()=>v3(15,1.4,-2.8);s3.walk([[12.6,-2.98],[hs[2].x-.5,-2.95],[hs[2].x,zS+.12]],PI,1.45)});this.setDown(s3,2,5.6);this.cue(7.0,()=>{s3.walk([[17.6,-3.0],[18.75,-2.5],[18.65,-1.1],[x,z]],r-.25,1.2);s3.look=s2?W(s2):null});this.capOn(s3,11.9,true)}
    this.cue(12.15,()=>{const o=this.waters[0];this.put(o,o.home,.5);this.waters[0].mode='low'});this.capOn(w,12.95,true);
    // ================================ 2. on the stage
    const T0=15.2,pr=this.staff({...SO[0],top:'#e8e9ea',leg:'#1f232b',accent:'#ff5a1f',badge:'',capA:'#111',capB:'#111'});pr.place(6.0,2.1,-.30);this.host=pr;this.micA=pr;this.mode(pr,1,'mic');this.gaze(pr);pr.busy=true;this.cue(T0-.2,()=>{this.mic.visible=true;this.act(0,null)});
    // those who hand over the trophies, and the man of the winning team
    const OX=[[-7.35,.35],[-8.1,-.75],[-8.75,-1.75],[-7.1,-1.3]],OFF=[1,2,3,4].map((k,i)=>{const o=this.staff({...SO[k],top:['#1a2030','#24262c','#1a2030','#3a2630'][i],leg:'#1c1f26',accent:'#e8e9ea',badge:'',scale:[1.02,.95,1.0,.96][i]});o.place(...OX[i],.55+i*.1);o.busy=true;o.look=()=>A[0].toWorld(v3(0,1.5,0));this.arms(o,'behind','behind');return o});this.off=OFF;
    const[ta,tb]=colsOf(P[0]),rep=this.rep=this.staff({team:(P[0].driver||P[0]).gear?.level>0?(P[0].driver||P[0]):null,seed:81,cap:false,age:44,top:ta,leg:'#1a1c21',accent:tb,badge:teamOf(P[0]).split(' ')[0].toUpperCase().slice(0,12)});rep.on=false;rep.busy=true;const ALL=[...A,rep];
    // into the tunnel while the crowd is on the picture
    this.cue(T0,()=>{A.forEach((a,i)=>{a.free=a.sitting=null;a.mode={};a.arch=a.lean=0;a.busy=false;a.on=false;this.cap(a,true);a.helmet=null})});
    const px=(PORT[0]+PORT[1])/2,go=[26.0,21.6,17.4],sp=[1.62,1.60,1.55];A.forEach((a,i)=>{this.cue(go[i]-.9,()=>{this.act(3-i,P[i]);this.caption={kind:'call',place:i+1,...P[i]};this.say('call',this.caption);this.mode(pr,0,'show');pr.look=()=>v3(px,1.6,-4);pr.goal=.5});
      this.cue(go[i],()=>{a.on=true;a.place(px,-6.4,0);a.fresh=1;a.smile=1;this.gaze(a);const b=BX[i];a.walk([[px,-3.0],[Math.min(b+1.2,px-1),-2.45],[b,-1.95],[b,-1.1],[b,.30]],0,sp[i],()=>this.arrive(a,i));this.say('applause',{level:[1,.75,.65][i]});this.cueSoon(1.4,()=>{if(!a.mode.both)this.mode(a,1,i===0?'fist':'wave')})});this.cue(go[i]+3.6,()=>{delete pr.mode[0];pr.goal=-.30;pr.look=W(a)})});
    this.cue(31.2,()=>{rep.on=true;rep.place(-px,-6.2,0);rep.fresh=1;rep.smile=1;this.gaze(rep);rep.walk([[-px,-3.0],[BX[3]-.5,-2.2],[BX[3],-1.4],[BX[3],.30]],0,1.62,()=>this.arms(rep,'clap','clap'));this.act(5,P[0]);this.caption=null;this.say('applause',{level:.7})});
    // ================================ 3. anthem
    const TA=39.6,TE=52.4;this.cue(TA-1.0,()=>{for(const a of ALL){a.goal=0;a.mode={}}for(const o of[...OFF,pr])this.arms(o,o===pr?null:'behind',o===pr?'mic':'behind')});A.forEach((a,i)=>this.capOn(a,TA-.9+i*.25,false,i));this.cue(TA,()=>{this.act(4,P[0]);this.anthem_=this.t;this.say('anthem');for(const a of ALL){a.look=()=>v3(a.pos.x*.4,5.4,18);a.busy=true;a.smile=.15}this.mode(rep,1,HAND.chest);rep.mode[1]={f:HAND.chest,t0:rep.t};if(A[0].calm>.5||true){}});
    this.cue(TA+.6,()=>{A.forEach((a,i)=>{a.mode={};if(i===0)this.arms(a,HAND.chest,HAND.chest);else this.arms(a,null,HAND.chest)})});
    this.cue(TE,()=>{this.say('applause',{level:1});this.act(3,P[0],1);A.forEach(a=>{a.smile=1;this.gaze(a)});this.gaze(rep);rep.mode={};this.arms(rep,'clap','clap')});A.forEach((a,i)=>this.capOn(a,TE+.3+i*.2,true,i));
    // ================================ 4. trophies: winner, team, second, third
    const TT=[56.6,60.8,64.8,68.8],who=[0,3,1,2];who.forEach((g,k)=>{const a=ALL[g];if(!a||g<3&&g>=n)return;const o=OFF[k],c=this.cups[g],t=TT[k],b=BX[g],sd=g===2?-1:-1,ox=b+sd*.26,oz=1.46,h=ST[g].h;const L_=Math.hypot(ox-OX[k][0],2.0-OX[k][1])+.8,sp_=1.42,lead=Math.max(1.4,L_/sp_+1.0);
      this.cue(t-lead-1.1,()=>{o.goal=Math.atan2(c.p.x-o.pos.x,c.p.z-o.pos.z);o.look=()=>c.p.clone()});this.cue(t-lead-.5,()=>{this.take(c,o,'carry',.7);o.mode={both:{f:grip(c),t0:o.t}}});this.cue(t-lead,()=>{o.look=W(a);o.walk([[lerp(OX[k][0],ox,.35),2.35],[ox+sd*.5,1.9],[ox,oz]],PI-sd*.2,sp_)});
      this.cue(t-1.2,()=>{this.act(g===3?5:3-g,P[g===3?0:g]);this.say('applause',{level:g===0?1:.7})});
      this.cue(t,()=>{c.meet=v3(b+sd*.05,D+h*.80+1.12,SD+.10);this.give(c,o,'offer',.7);a.busy=true;a.look=()=>c.p.clone().add(v3(0,c.gy,0));this.say('handover',{place:g===3?1:g+1})});
      this.cue(t+.35,()=>{a.lean=.12+h*.24;a.mode={both:{f:grip(c),t0:a.t}}});this.cue(t+.95,()=>{this.give(c,a,'chest',.6);o.mode={};a.lean=0});
      this.cue(t+1.35,()=>{this.give(c,a,'left',.45);a.mode={0:{f:grip(c),t0:a.t}};this.reach(a,o,1.0);a.look=W(o,1.55)});this.cue(t+2.4,()=>{a.mode={both:{f:grip(c),t0:a.t}};this.give(c,a,g===2&&a.hot<=.5?'face':'up',.5);c.pump=[.03,.015,.0,.01][g];a.smile=1.2;this.gaze(a);this.say('trophy',{place:g===0?1:2});o.walk(g===2?[[3.4,1.9],[4.9,.6],[5.35,-1.5]]:[[ox+sd*.4,1.95],[OX[k][0]+.4,1.7],OX[k]],g===2?-.5:.6+k*.05,1.35,()=>this.arms(o,'clap','clap'))});this.cue(t+4.1,()=>{if(c.mode!=='left'){this.give(c,a,'left',.6);a.mode={0:{f:grip(c),t0:a.t}};a.busy=false;if(g)this.mode(a,1,null)}})});
    // ================================ 5. all four up, paper and gas; then the bottles
    const TU=73.0;this.cue(TU,()=>{this.act(0,P[0]);ALL.forEach((a,i)=>{const c=this.cups[i];if(!c)return;a.mode={both:{f:grip(c),t0:a.t}};c.pump=[.045,.02,.015,.015][i];this.give(c,a,'up',[.45,.6,.7,.6][i]);a.arch=[.10,.06,.05,.05][i];a.smile=1.25;a.look=()=>v3(a.pos.x*.6,4.0,6);if(i===0)a.hop={t:-.3,n:a.calm>.75?1:3,h:.13}});this.conf.value=0;this.paper.visible=this.rib.visible=true;this.gas.T.value=0;this.gas.visible=true;this.say('confetti');this.say('trophy',{place:1})});
    const TS=78.2;this.cue(TS-.7,()=>{ALL.forEach((a,i)=>{const c=this.cups[i];a.arch=0;const f=v3(BX[i]+(i===3?-.62:i===0?-.95:i===1?-.85:.85),D+ST[i].h+.012,.62);this.put(c,f,.7);a.mode={}})});
    this.cue(TS,()=>{ALL.forEach((a,i)=>{const b=this.bottles[i];b.holder=null;b.p.copy(a.toWorld(v3(-.2,.95,.2)));this.take(b,a,'spray',.4);a.busy=true;a.mode={1:{f:grip(b),t0:a.t},0:{f:HAND.guard||POSE.hips,t0:a.t}};delete a.mode[0]});const g=[0,.75,-.75,.9];A.forEach((a,i)=>{a.goal=g[i];a.look=()=>i?A[0].toWorld(v3(0,1.55,0)):(A[1+(this.t*.55%2|0)%Math.max(1,n-1)]||rep).toWorld(v3(0,1.5,0))});rep.goal=.9;rep.look=W(A[1]||w)});this.cue(TS+.7,()=>{this.fizz=true;this.say('spray')});this.cue(TS+3.0,()=>{A[0].goal=-.6;if(A[1])A[1].walk([[BX[1]+.55,.35]],.95,.8);if(A[2])A[2].walk([[BX[2]-.55,.35]],-.95,.8)});
    this.cue(TS+6.0,()=>{this.fizz=false;ALL.forEach((a,i)=>{const b=this.bottles[i];a.goal=0;this.gaze(a);this.put(b,v3(BX[i]+(i===3?.70:i===0?.95:i===1?.55:-.55),D+ST[i].h+.012,.70),.6);a.mode={}})});
    // ================================ 6. everybody on the top step
    const TG=85.0,gx=[.33,-.33,.95,-.95];const join=(a,i)=>{const c=this.cups[i];this.take(c,a,'left',.5);a.mode={0:{f:grip(c),t0:a.t}};const to=[gx[i],.12+Math.abs(gx[i])*.12];a.walk(i===0?[to]:i===3?[[BX[1]-.2,-.2],[-1.4,-.2],to]:[[Math.sign(BX[i])*1.45,.1],to],-gx[i]*.12,i===3?1.6:1.1,()=>{if(i<3)this.mode(a,1,i===0?'fist':null)})};this.cue(TG-1.5,()=>join(rep,3));this.cue(TG,()=>{this.act(7,null);A.forEach(join)});
    this.cue(TG+3.6,()=>{ALL.forEach((a,i)=>{const c=this.cups[i];a.mode={both:{f:grip(c),t0:a.t}};this.give(c,a,'up',.6);c.pump=.015;a.smile=1.3;a.look=()=>v3(a.pos.x*.4,2.6,9)});this.say('applause',{level:1});this.say('trophy',{place:1})});
    for(let t=T0;t<92;t+=2.7)this.cue(t,()=>{if(!(this.t>TA-.5&&this.t<TE))this.say('applause',{level:.55})});
    this.end=94;this.idle_=true;this.fans(14);this.pictures(A,rep,{T0,TA,TE,TT,TU,TS,TG,go})}
  cueSoon(dt,f){this.soon(dt,f)}
  // front row at the barrier: people like those on the stage
  fans(n){let s=91;const R=()=>(s=s*16807%2147483647)/2147483647;this.fan=[];const O=this.fanO(n);for(let i=0;i<n;i++){const row=i%2,x=(i-(n-1)/2)*.46+(R()-.5)*.12,z=this.BZ+.42+row*.50+R()*.08,f=this.person(O[i]);f.place(x,z,PI-x*.03);f.smile=.6+R()*.8;const act=k=>k==='wave'?this.arms(f,null,'wave'):k==='cheer'?this.arms(f,R()<.5?'fist':null,'fist'):this.arms(f,k,k),K=['clap','cheer','wave','fists','cheer','clap'];act(K[Math.floor(R()*6)]);f.look=()=>v3(f.pos.x*.25,2.4,2);this.fan.push(f);for(let t=3+R()*4;t<92;t+=3.5+R()*4)this.cue(t,()=>{act(K[Math.floor(R()*6)]);if(R()<.3&&!(this.t>39&&this.t<52))f.hop={t:0,n:3,h:.07}})}}
  arrive(a,i){this.say('step',{place:i+1});if(i===0){this.arms(a,'fists','fists');a.arch=.08;a.hop={t:-.05,n:a.calm>.7?1:a.hot>.5?3:2,h:.14};this.say('applause',{level:1});this.soon(2.4,()=>{if(a.mode[0]?.f===POSE.fists){a.arch=0;this.arms(a,null,'wave')}});this.drv.forEach((b,k)=>{if(k&&!b.mode.both){this.arms(b,'clap','clap');b.look=()=>a.toWorld(v3(0,1.5,0))}})}else{this.arms(a,null,'wave');this.soon(2.2,()=>{if(a.mode[1]?.f===POSE.wave)i===1?this.arms(a,'clap','clap'):this.arms(a,'behind','behind')})}}
  // ================================ the pictures
  pictures(A,rep,{T0,TA,TE,TT,TU,TS,TG,go}){const H=(a,y=1.45)=>a.toWorld(v3(0,y,0)),G=(x,z)=>this.floor(x,z),R=ROOM,sh=(t,n,f,o)=>{this.shot(t,n,f);Object.assign(this.shots.at(-1),o)},[w,s2,s3]=A,y=D,BZ=this.BZ;
    const room={sh:7,sc:[15.4,-1.6],in:1};
    sh(0,'Cooldown room',t=>({p:[12.35+t*.10,y+1.72,.62],l:[15.0+t*.05,y+1.22,-3.0],f:47,fo:v3(15.0,1.4,-3.2),shake:1.9}),room);
    if(s3)sh(4.7,'Helmets',t=>({p:[14.55+t*.05,y+1.50,-2.05],l:[16.75,y+1.16,-4.1],f:36,fo:v3(16.8,1.45,-4.1),shake:1.5}),room);
    if(s2)sh(7.0,'A word about the move',t=>{const h=H(s2,1.30);return{p:[15.65-t*.06,y+1.50,.72],l:[h.x+.45,h.y-.12,h.z-.1],f:39,fo:h,shake:1.7}},room);
    sh(9.6,'Winner',t=>{const h=w.headLocal?w.toWorld(w.headLocal):H(w,1.0);return{p:[14.55+t*.04,y+1.32,.55],l:[h.x+.12,h.y-.08,h.z],f:27,fo:h,shake:1.5}},room);
    sh(12.2,'Caps on',t=>({p:[18.75,y+1.85,.45],l:[15.0,y+1.05,-1.6],f:44-t*.6,fo:v3(15.4,1.3,-1.3),shake:1.5}),room);
    // out of the crowd up to the stage
    sh(T0,'Stage',t=>{const e=ss(0,4.6,t),g=G(-9,27);return{p:[lerp(-9,-3.2,e),lerp(g+2.35,D+3.3,e),lerp(28,13.4,e)],l:[lerp(.5,.6,e),lerp(D+3.0,D+2.1,e),-2],f:lerp(50,42,e),fo:v3(0,2,0)}},{sh:22,sc:[0,10]});
    if(s3)sh(go[2]+2.2,'Third place',t=>({p:[4.2-t*.12,D+1.62,2.4+t*.1],l:[lerp(px_,H(s3).x,.75),D+1.30,H(s3).z*.8-.3],f:36,fo:H(s3),soft:.4}),{sh:12});
    if(s2)sh(go[1]+.5,'Second place',t=>{const h=H(s2,1.25);return{p:[lerp(5.6,3.2,ss(0,4,t)),D+1.75,lerp(1.8,5.0,ss(0,4,t))],l:[h.x,h.y+.05,h.z],f:34,fo:h,soft:.4}},{sh:12});
    sh(go[0]-1.4,'Crowd',t=>({p:[5.2-t*.35,G(3,20)+2.15,13.3],l:[-3.5-t*.3,G(0,20)+1.55,20.5],f:46,fo:v3(0,G(0,16)+1.5,17)}),{sh:16,sc:[0,18]});
    sh(go[0]+1.1,'Winner',t=>{const h=H(w,1.30);return{p:[lerp(4.9,1.35,ss(0,6.4,t)),D+lerp(1.55,1.75,ss(0,6,t)),lerp(1.2,5.9,ss(0,6.4,t))],l:[h.x,h.y+.05,h.z],f:lerp(38,30,ss(0,6,t)),fo:h,soft:.45}},{sh:12});
    sh(34.6,'Winning team',t=>({p:[-1.2-t*.18,D+2.05,6.6+t*.12],l:[-2.6,D+1.55,-.2],f:46,fo:v3(-2.4,2,0)}),{sh:14});
    // anthem
    sh(TA-1.1,'Anthem',t=>({p:[lerp(-2.6,-1.4,t/5),lerp(D+1.0,D+1.25,t/5),lerp(9.2,8.4,t/5)+1.2],l:[0,lerp(D+3.0,D+3.7,ss(0,5,t)),-1.5],f:52,fo:v3(0,2,0)}),{sh:15});
    sh(TA+3.4,'Faces',t=>{const e=ss(0,4,t),h=H(s3||w,1.52),k=H(w,1.52);return{p:[lerp(3.9,1.8,e),lerp(h.y,k.y,e)+.03,2.15],l:[lerp(h.x,k.x,e),lerp(h.y,k.y,e)-.02,lerp(h.z,k.z,e)],f:27,fo:v3(lerp(h.x,k.x,e),h.y,.4)}},{sh:10});
    sh(TA+7.4,'Flags',t=>({p:[-6.6+t*.2,D+.9,5.0],l:[.4,lerp(D+7.8,D+9.6,ss(0,3,t)),WZ-.7],f:44,fo:v3(0,D+9,-4.7)}),{sh:14});
    sh(TA+10.3,'From the stage',t=>({p:[1.9-t*.12,D+6.6+t*.06,-3.6],l:[-.5,D-4.2,15],f:54,fo:v3(0,-8,20)}),{sh:28,sc:[0,12]});
    sh(TE+.3,'Applause',t=>({p:[lerp(8.6,7.2,t/4),D+3.4,lerp(10.4,9.4,t/4)],l:[-.8,D+1.9,-1],f:42,fo:v3(0,2,0)}),{sh:15});
    // trophies
    const tr=(g,t0,side)=>{const a=g===3?rep:A[g];if(!a)return;sh(t0-.9,g===3?'Trophy, winning team':['Trophy, first','Trophy, second','Trophy, third'][g],t=>{const x=ST[g].x;return t<2.9?{p:[x+side*(2.7-t*.08),D+1.75+ST[g].h*.4,4.4],l:[x-.08,D+1.18+ST[g].h*.7,.8],f:30,fo:v3(x,1.6,.8)}:{p:[x+side*1.5,D+1.72+ST[g].h,3.9],l:[x,D+1.66+ST[g].h,.3],f:32,fo:H(a,1.6)}},{sh:10})};tr(0,TT[0],1);sh(TT[0]+2.7,'The trophy',t=>{const c=this.cups[0],p=c.p;return{p:[p.x+.95-t*.12,p.y+.10,p.z+1.95],l:[p.x,p.y+c.H*.45,p.z],f:27,fo:p.clone()}},{sh:9});tr(3,TT[1],1);tr(1,TT[2],-1);tr(2,TT[3],1);
    sh(TU-.6,'Podium',t=>({p:[Math.sin(t*.35)*.4,D+2.2+t*.03,11.2-t*.25],l:[-.2,D+2.75,0],f:48,fo:v3(0,2,.3)}),{sh:15});
    sh(TU+2.9,'From the crowd',t=>{const g=G(6,26);return{p:[7.5,g+2.1,25.5],l:[0,D+3.0,-1],f:44,fo:v3(0,3,0)}},{sh:22,sc:[2,12]});
    sh(TS-.3,'Celebration',t=>({p:[lerp(3.6,2.4,t/3.4),D+1.75,6.0],l:[-.35,D+1.75,.2],f:40,fo:v3(0,2,.2),shake:1.5}),{sh:12});
    sh(TS+3.2,'Celebration',t=>({p:[-3.4+t*.25,D+2.3,5.0],l:[.1,D+1.85,.2],f:38,fo:v3(0,2,.2),shake:1.5}),{sh:12});
    sh(TG+.4,'All together',t=>({p:[.9-t*.12,D+2.0,8.6-t*.25],l:[0,D+2.05,0],f:lerp(40,33,ss(0,4,t)),fo:v3(0,2.2,.2)}),{sh:12});
    sh(TG+5.2,'Goodbye',t=>{const e=ss(0,7,t);return{p:[lerp(8,34,e),lerp(D+3.2,D+11.5,e),lerp(14.5,23,e)],l:[lerp(0,-1.5,e),lerp(D+1.8,D-5.2,e),lerp(-.5,9,e)],f:lerp(42,53,e),fo:v3(0,2,0)}},{sh:26,sc:[0,8]})}
  // ================================ every frame
  objects(dt){for(const o of[...this.cups,...this.bottles,...this.waters]){const a=o.holder;let p,q;if(!a||!a.root){if(!o.rest)continue;p=o.rest.clone();q=new Qt()}
      else{const k=a.scale;if(o.water){const e=o.mode==='sip'?ss(0,.8,this.t-o.mt):1-ss(0,.8,this.t-o.mt),h=a.headLocal||v3(0,1.5,0);p=v3(-.26,.99,.30).lerp(v3(h.x-.045,h.y-.115,h.z+.155),e);q=qe(lerp(.02,-1.75,e),0,lerp(0,-.05,e));p.sub(v3(0,lerp(.10,.215,e),0).applyQuaternion(q))}
        else if(o.kind==='bottle'){const t=this.t+(a.i||0)*1.3,sp=o.mode==='spray';p=v3(sp?-.10:-.20,(sp?1.23:.98)+(this.fizz&&sp?.030*Math.sin(t*38):0),sp?.36:.22);q=sp?qe(1.02+.12*Math.sin(t*3.1),.30*Math.sin(t*1.7),0):qe(.1,0,.1);p.sub(v3(0,.10,0).applyQuaternion(q))}
        else{const e=1-Math.exp(-dt*7),hi=o.mode==='up'||o.mode==='face';o.gy+=(o.H*(hi?.075:.57)-o.gy)*e;o.gr+=(o.H*(hi?.150:.108)-o.gr)*e;[p,q]=PT[o.mode](a,this.t-(o.mt||0),o);p.sub(v3(0,o.gy/k,0).applyQuaternion(q))}
        p=a.toWorld(p);q=q.clone().premultiply(new Qt().setFromAxisAngle(Y,a.yaw));if(a.jump&&o.mode!=='offer')p.y+=Math.max(-.05,a.jump)*k}
      if(o.k<1){o.k=Math.min(1,o.k+dt/(o.bl||.4));const e=o.k*o.k*(3-2*o.k);p.lerpVectors(o.from[0],p,e);q=o.from[1].clone().slerp(q,e)}o.p.copy(p);o.q.copy(q);o.m.position.copy(p);o.m.quaternion.copy(q)}
    for(const o of this.helAt){const m=o.mv;if(!m)continue;const u=cl((this.t-m.t)/m.d,0,1),e=u*u*(3-2*u);o.p.copy(m.from.clone().lerp(m.up,e).lerp(m.up.clone().lerp(m.to,e),e));o.q.copy(m.q0).slerp(m.q1,e);if(u>=1)o.mv=null}
    for(const a of this.drv||[])if(a.sitting&&a.sitT)a.sitting.w=cl((this.t-a.sitT[0])/a.sitT[1],0,1)}
  props(){super.props();const M=new THREE.Matrix4(),one=v3(1,1,1);if(this.hel&&this.helAt.length&&this.cam?.in){let n=this.hel.count;for(const o of this.helAt){M.compose(o.p,o.q,one);this.hel.setMatrixAt(n,M);this.vis.setMatrixAt(n,M);this.hel.kid.setX(n,o.kid);n++}this.hel.count=this.vis.count=n;this.hel.visible=this.vis.visible=true;this.karts.paints?.want(Array.from(this.hel.kid.array.subarray(0,n),Math.floor));this.hel.kid.needsUpdate=true;this.hel.instanceMatrix.needsUpdate=this.vis.instanceMatrix.needsUpdate=true}
    this.capsM.forEach((c,i)=>{const a=this.capAt[i];c.visible=!!a?.arm?.[0]?.palm;if(!c.visible)return;const s=0,A=a.arm[s];c.col.value.set(suitOf(a.drv).cap[0]);const p=A.palm.clone().add(v3(.03,-.07,.03));c.position.copy(a.toWorld(p));c.quaternion.copy(qe(-1.2,.3,.25)).premultiply(new Qt().setFromAxisAngle(Y,a.yaw))})}
  update(dt,camera){if(!this.on)return;const st=this.st,l=this.lamp.value,W=U.wet.value;st.k.value=lerp(2.05,1.15,ss(.05,.8,l));st.m.value=Math.min(1,st.m.value+dt*1.5);st.col.value.lerp(st.to,1-Math.exp(-dt*3));st.beam.value=(ss(.35,.9,l)*.20+W*.12)*(this.t>14?1:0);if(this.gas.T.value>=0)this.gas.T.value+=dt;this.gas.visible=this.gas.T.value>=0&&this.gas.T.value<5;this.gas.dl.value=lerp(1.05,.55,Math.max(l,W));
    if(this.anthem_!=null&&this.t>this.anthem_){this.rise.value=ss(0,11.2,this.t-this.anthem_);if(this.t<this.anthem_)this.anthem_=null}
    super.update(dt,camera);if(!this.on)return;const S=this.cam;if(this.cut){this.shadow(S.sh||13);this.dcut=1}const c=S.sc;this.subject.copy(v3(c?c[0]:0,1,c?c[1]:1).applyMatrix4(this.root.matrixWorld));
    this.crew.fill.value=Math.max(l*.42,S.in?.30:0);for(const c of this.waters)c.m.visible=!!S.in;
    const e=this.inv,p=camera.position.clone().applyMatrix4(e),d=camera.getWorldDirection(v3());this.beams.eye.value.copy(p);this.gas.eye.value.copy(p);this.beams.visible=st.beam.value>.004;const mv=this.seen_;if(!mv||mv[0].distanceTo(p)>.8||mv[1].dot(d)<.997||Math.abs(mv[2]-camera.fov)>1.5){this.seen_=[p,d,camera.fov];this.crowdTris=this.th?.sort(p,Math.tan(camera.fov*PI/360),d,camera.aspect)||0}
    this.crowdG.visible=!S.in}
  stop(){super.stop();this.anthem_=null;this.seen_=null;this.shW=0}
};
const px_=(6.75+9.05)/2;
