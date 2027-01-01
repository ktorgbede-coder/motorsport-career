// The drivers' bodies: a small skeleton per driver, moved by springs, with arms that hold the steering wheel and reactions to what happens in the race.
import * as THREE from 'three/webgpu';
import {track as TR} from './track.js';import {bones as carBones} from './carseat.js';
const V=THREE.Vector3,Qt=THREE.Quaternion,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI)),lp=(a,b,t)=>a+(b-a)*t;
const GAIN=12.5,PULL=.12,CLOSE=[.75,.80]; // how far thumb and forefinger close round the gear lever
export const BONES=15; // 0 pelvis, 1 chest, 2-4 left arm (upper, fore, hand), 5-7 right arm, 8-9 left leg, 10-11 right leg, 12 head, 13-14 right thumb and forefinger
export const SW=new V(0,.455,.505),SA=new V(0,.62,-.78).normalize();
// how the driver of a class sits: the joints at rest come with the model (driver_jr / driver_kz.glb)
export function seat(k){const v=a=>new V(...a),J=[1,-1].map(s=>{const j={s};for(const n of['sh','el','wr','gr','hip','kn','an']){j[n]=v(k[n]);j[n].x*=s}
    j.l1=j.sh.distanceTo(j.el);j.l2=j.el.distanceTo(j.wr);j.d1=j.el.clone().sub(j.sh).normalize();j.d2=j.wr.clone().sub(j.el).normalize();j.k1=j.hip.distanceTo(j.kn);j.k2=j.kn.distanceTo(j.an);j.e1=j.kn.clone().sub(j.hip).normalize();j.e2=j.an.clone().sub(j.kn).normalize();return j});
  return{J,PV:new V(0,k.hip[1]+.035,k.hip[2]-.05),NECK:v(k.neck),HEAD:v(k.head),knob:k.knob?v(k.knob):null,gears:k.gears,fing:[k.thumb,k.index].map(f=>({p:v(f.p),ax:v(f.ax)}))}}

class Spring{constructor(f,z){this.x=0;this.v=0;this.w=2*Math.PI*f;this.z=z}to(t,dt){const n=dt>.012?Math.ceil(dt/.012):1,h=dt/n;for(let i=0;i<n;i++){this.v+=(this.w*this.w*(t-this.x)-2*this.z*this.w*this.v)*h;this.x+=this.v*h}return this.x}}
const T0=new V(),T1=new V(),T2=new V(),T3=new V(),Qa=new Qt(),Qb=new Qt(),Qc=new Qt(),E=new THREE.Euler(0,0,0,'YXZ'),Y=new V(0,1,0),X=new V(1,0,0);

export class Rig{
  constructor(n,st){this.n=n;this.st=st;this.W=(this.B=st.parts||BONES)*3;this.data=new Float32Array(this.W*n*2*4);this.tex=new THREE.DataTexture(this.data,this.W,n*2,THREE.RGBAFormat,THREE.FloatType);this.tex.needsUpdate=true;
    this.D=Array.from({length:n},(_,i)=>({i,roll:new Spring(1.5,.72),pitch:new Spring(2.1,.68),twist:new Spring(3.2,.8),up:new Spring(5.5,.30),side:new Spring(1.6,.75),hy:new Spring(1.7,.92),hp:new Spring(3.4,.50),hr:new Spring(2.9,.50),wh:new Spring(4.5,.9),el:new Spring(2,.8),gl:new Spring(2.2,.85),gr:new Spring(2.2,.85),knee:new Spring(2.4,.4),lev:new Spring(5.2,.88),reach:0,
      look:0,lookT:0,ges:null,gesT:0,next:Math.random()*4,bump:0,mood:0,moodT:0,q:new Qt(),head:new THREE.Matrix4(),wheel:0,seed:Math.random()*50}));for(let i=0;i<n*2;i++)for(let b=0;b<this.B;b++)this.set(i,b,Qa.identity(),T0.set(0,0,0),T0);
    this.race=null;this.ev=0;this.t=0}
  // bone = rotation q that carries rest point `a` to `b`
  set(row,b,q,a,to){const o=(row*this.W+b*3)*4,d=this.data,x=q.x,y=q.y,z=q.z,w=q.w;const m0=1-2*(y*y+z*z),m1=2*(x*y-z*w),m2=2*(x*z+y*w),m3=2*(x*y+z*w),m4=1-2*(x*x+z*z),m5=2*(y*z-x*w),m6=2*(x*z-y*w),m7=2*(y*z+x*w),m8=1-2*(x*x+y*y);
    d[o]=m0;d[o+1]=m1;d[o+2]=m2;d[o+3]=to.x-(m0*a.x+m1*a.y+m2*a.z);d[o+4]=m3;d[o+5]=m4;d[o+6]=m5;d[o+7]=to.y-(m3*a.x+m4*a.y+m5*a.z);d[o+8]=m6;d[o+9]=m7;d[o+10]=m8;d[o+11]=to.z-(m6*a.x+m7*a.y+m8*a.z)}
  // is a change of gear on its way? the same rules as the gearbox in physics.js, a moment ahead; a hand that is already there looks further ahead, so it stays for the next one.
  // the lever itself (d.lever, radians, minus = back towards the driver = higher gear) only moves once the hand has closed round it
  change(d,k,dt){const b=k.b,G=this.st.gears;if(!b||!G||G.length<2){d.lever=k.shift||0;return Math.abs(d.lever)>.012}
    const now=b.shift>0?b.next:b.gear,Q=d.moves??=[];if(d.was!==undefined&&now!==d.was&&Q.length<3)Q.push(now>d.was?-1:1);d.was=now;
    if(d.pull>0){d.pull-=dt;if(d.pull<=0)d.pull=0}else if(Q.length&&d.hold0>.93){d.dir=Q.shift();d.pull=PULL}d.lever=d.pull>0?d.dir*.078*Math.sin(Math.PI*(1-d.pull/PULL)):0;
    const v=b.vf||0;d.acc=d.vp===undefined?0:d.acc+((v-d.vp)/dt-d.acc)*(1-Math.exp(-dt*14));d.vp=v;if(Q.length||d.pull>0)return true;if(!b.lock&&b.gear===0)return false;
    const there=d.reach>0,g=b.gear,brk=b.brk>.12,at=T=>Math.max(0,v+cl(d.acc,-20,12)*T)/.139*9.549;
    return g<G.length-1&&b.thr>.85&&b.brk<.03&&d.acc>.3&&at(there?.10:.035)*G[g]>13900||g>0&&b.brk>.2&&d.acc<-6&&at(there?.30:.06)*G[g-1]<12900}
  gesture(d,kind,len){if(d.ges)return;d.ges=kind;d.gesT=len;d.gesL=len}
  // things that happened since the last frame
  listen(race){const R=race.karts,by=id=>R.find(k=>k.id===id);if(this.race!==race){this.race=race;this.ev=0;for(const d of this.D){d.ges=null;d.gesT=0;d.lookT=0;d.moodT=0}}
    for(;this.ev<race.events.length;this.ev++){const e=race.events[this.ev],a=by(e.id),b=e.other!=null?by(e.other):null;if(!a)continue;const A=this.D[a.id],B=b&&this.D[b.id];
      if(e.type==='contact'&&b){const f=cl((e.force||1)/3,.25,1.6);for(const[k,d,o]of[[a,A,b],[b,B,a]]){const dx=o.x-k.x,dz=o.z-k.z,s=Math.sign(dx*Math.cos(k.yaw)-dz*Math.sin(k.yaw))||1,fw=dx*Math.sin(k.yaw)+dz*Math.cos(k.yaw);d.roll.v-=s*2.6*f;d.side.v-=s*.55*f;d.hr.v-=s*4.2*f;d.pitch.v+=(fw>0?1.7:-1.5)*f;d.hp.v+=(fw>0?3:-3)*f;d.up.v+=.25*f;d.wh.v+=s*3.2*f;d.look=s*cl(Math.abs(Math.atan2(Math.abs(dx*Math.cos(k.yaw)-dz*Math.sin(k.yaw)),fw)),.35,1.25);d.lookT=.75+.5*Math.random();d.elb=1.2}
        // the one who was hit from behind lets the other know about it
        const hit=b.dist>a.dist?[b,B]:[a,A],hot=(hit[0].drv.stats?.aggression??hit[0].drv.brave??60)/100;if((e.force||0)>1.7&&Math.random()<.25+.6*hot)hit[1].angry=1.1+Math.random()}
      else if(e.type==='overtake'&&b){A.mood=1;A.moodT=2;if(e.mistake||Math.random()<.35){B.mood=-1;B.moodT=1.8}}
      else if(e.type==='spin'){A.angry=0;A.gone=1}
      else if(e.type==='finish'){if(a.gesture!==undefined){if(e.pos>8){A.mood=-1;A.moodT=4}}else if(e.pos===1){A.ges=null;this.gesture(A,'pump',5.5)}else if(e.pos<=3)this.gesture(A,'pump',2.6);else if(e.pos<9)this.gesture(A,'wave',2.4);else{A.mood=-1;A.moodT=4}}}}
  update(dt,race,W){this.t+=dt;this.listen(race);const n=this.n,W4=this.W*4;this.data.copyWithin(n*W4,0,n*W4);const h=Math.min(dt,.05);if(h>0)for(const k of race.karts)this.pose(this.D[k.id],k,h,race);else for(const k of race.karts)if(!this.D[k.id].posed)this.pose(this.D[k.id],k,.016,race);this.tex.needsUpdate=true}
  pose(d,k,dt,race){const{J,PV,NECK,HEAD,knob,fing}=this.st;d.posed=true;const t=this.t+d.seed,st=k.drv.stats||{},hot=(st.aggression??k.drv.brave??60)/100,v=k.v||0,ay=k.ay||0,ax=k.ax||0,w=k.wheels||[];
    // rough ground under the wheels throws the driver about
    let kerb=0,grass=0;for(const q of w){kerb+=q.kerb?.25:0;grass+=q.grass?.25:0}const live=cl(v/9,0,1),rough=(kerb*.55+grass*1.25)*live;d.bump=Math.max(rough,d.bump-dt*2.5);
    if(d.bump>.02){const p=Math.sqrt(dt)*d.bump,r=()=>Math.random()*2-1;d.up.v+=r()*3.6*p;d.pitch.v+=r()*9*p;d.roll.v+=r()*11*p;d.hp.v+=r()*21*p;d.hr.v+=r()*17*p;d.wh.v+=r()*22*p*(.35+grass);d.knee.v+=r()*10*p}
    else{const r=()=>Math.random()*2-1,p=Math.sqrt(dt)*live;d.up.v+=r()*.35*p;d.hp.v+=r()*2*p;d.hr.v+=r()*1.4*p}
    const off=grass>.6&&v>2,spin=k.incident==='spin',racing=race.state!=='grid'||!!race.rolling||race.lap0===2,atk=(k.atk||k.ph)?1:0,def=k.def>0?1:0,g=ay/9.81;
    // steering wheel: about 90 degrees in a hairpin
    const wa=d.wheel=cl(d.wh.to(1.75*Math.tanh((k.steer||0)*GAIN/1.75),dt),-2.05,2.05),turn=cl(Math.abs(wa)/1.2,0,1);
    // where the eyes go: the point the kart reaches in about a second. A racing driver's head turns that long before the car does (Land and Tatler, 2001), and up to 45 degrees in a hairpin
    let ahead=0,soon=0;if(racing&&v>2&&k.s!=null&&!spin){const a=TR.pos(k.s+cl(v*.95,4,46),(k.d||0)*.45,d.pa??={}),c=TR.pos(k.s+cl(v*.30,1.5,14),(k.d||0)*.8,d.pc??={});ahead=cl(wrap(Math.atan2(a.x-k.x,a.z-k.z)-k.yaw),-.82,.82);const h=wrap(Math.atan2(c.x-k.x,c.z-k.z)-k.yaw);soon=cl(h*v*.28,-1,1)}d.ahead=ahead;
    const straight=ss(17,25,v)*(1-ss(.10,.32,Math.abs(wa)))*(k.brake>.05?0:1)*(grass?0:1);
    // who is next to me?
    let side=0,near=9;for(const o of race.karts){if(o===k)continue;const dx=o.x-k.x,dz=o.z-k.z;if(dx*dx+dz*dz>30)continue;const f=dx*Math.sin(k.yaw)+dz*Math.cos(k.yaw),l=dx*Math.cos(k.yaw)-dz*Math.sin(k.yaw);if(f>-1.9&&f<2.6&&Math.abs(l)<3.4&&Math.abs(l)<near){near=Math.abs(l);side=Math.sign(l);d.rel=Math.atan2(l,f)}}
    // now and then a glance: at the kart alongside, or over the shoulder when somebody is right behind
    d.next-=dt;if(d.next<0&&d.lookT<=0){d.next=1.4+Math.random()*3.2;if(!racing){d.look=(Math.random()*2-1)*1.0;d.lookT=.5+Math.random()*.9}else if(side&&turn<.6){d.look=cl(d.rel,-1.25,1.25);d.lookT=.35+Math.random()*.35;d.next*=.5}else if(def&&straight>.4){d.look=(Math.random()<.5?-1:1)*1.35;d.lookT=.42;d.next=1.2+Math.random()}else if(straight>.8&&Math.random()<.18){d.look=(Math.random()<.5?-1:1)*.9;d.lookT=.3}}
    d.lookT-=dt;d.moodT-=dt;const mood=d.moodT>0?d.mood:0;
    const rg=k.gest||0;d.shake=k.gesture===2?rg:0;if(k.gesture===1&&!d.ges){d.ges=k.fin===1||k.pos===1?'pump':'wave';d.gesL=d.gesT=9;d.byRace=1}if(d.byRace){if(!k.gesture&&rg<=.01){d.ges=null;d.byRace=0}else d.gesT=Math.max(d.gesT,1)}
    if(d.angry>0&&k.gesture===undefined&&turn<.35&&k.brake<.1&&v>6){this.gesture(d,'fist',1.3);d.look=cl((d.rel||1),-1,1);d.lookT=.9;d.angry=0}else if(d.angry>0)d.angry-=dt*.25;
    if(d.gone&&v<2){d.gone=0;this.gesture(d,'throw',1.7)}
    // body: thrown outwards by cornering, leaning on the outside wheels, forward under braking, down out of the wind on the straight
    const out=cl(-g,-2.4,2.4),push=atk?side*.05*(1-turn):0,tense=!racing&&race.lightsOn>=3?1:0;
    // the lean to the outside begins with the turn-in, a moment before the full load; under braking the back is pressed into the seat
    const roll=d.roll.to(cl(out*.100-soon*.045*live+push*-1,-.30,.30),dt),sideX=d.side.to(cl(out*.026,-.055,.055),dt),pitch=d.pitch.to(cl(ax<0?ax*.0045:-ax*.0085,-.09,.06)+straight*(.15+.05*atk)+atk*.045+(mood<0?.05:0)+tense*.05-(d.ges==='pump'?.09:0),dt),twist=d.twist.to(cl(wa*.17,-.27,.27)+roll*.25,dt),up=d.up.to(-.010*straight+(d.ges==='pump'?.012:0),dt),knee=d.knee.to(cl(out*.10,-.2,.2),dt);
    // left in kart space is +x; a positive roll here tips the shoulders to the left
    E.set(pitch,twist,-roll,'YXZ');const C=Qa.setFromEuler(E).clone();const root=T0.set(PV.x+sideX*.35,PV.y+up*.6,PV.z).clone(),row=d.i;const chest=p=>p.clone().sub(PV).applyQuaternion(C).add(root).add(T1.set(sideX*.65,up*.4,0));
    this.set(row,0,Qb.identity(),PV,T1.set(PV.x+sideX*.25,PV.y+up*.4,PV.z));this.set(row,1,C,PV,chest(PV));
    // hands
    const gm=d.ges,ph=gm?(d.gesL-d.gesT):0;if(gm){d.gesT-=dt;if(d.gesT<=0)d.ges=null}const env=gm?(d.byRace?ss(0,1,rg):ss(0,.28,ph)*ss(0,.35,d.gesT)):0;const both=gm==='throw',hand1=gm?(gm==='fist'?(d.rel>0?0:1):1):-1;
    const elb=d.elb>0?(d.elb-=dt*.7,.6):0,lift=d.el.to(turn*.55+(atk?.35:0)+(off?.7:0)+elb+(1-straight)*.05,dt);
    for(const j of J){const o=j.s>0?0:1,spr=o?d.gr:d.gl,on=cl(spr.to(gm&&(both||hand1===o)?1:0,dt),0,1)*(gm?Math.max(env,.0):1);const sh=chest(j.sh);sh.y+=lift*.012;
      const gp=T1.copy(j.gr).sub(SW).applyAxisAngle(SA,wa).add(SW).clone(),qh=new Qt().setFromAxisAngle(SA,wa*.72);const wr=T2.copy(j.wr).sub(j.gr).applyQuaternion(qh).add(gp).clone();let qhand=qh;
      if(on>.001){const s=j.s,tt=ph;const tg=T3;if(gm==='pump')tg.set(s*(.30+.03*Math.sin(tt*9)),.86+.13*Math.sin(tt*9.5),.30);else if(gm==='wave')tg.set(s*(.36+.10*Math.sin(tt*8)),.86,.30);else if(gm==='fist')tg.set(s*.40,.66+.05*Math.sin(tt*17),.44+.06*Math.sin(tt*17));else tg.set(s*.44,.66+.09*ss(0,.4,tt),.36);wr.lerp(chest(tg).lerp(tg,.5),on)}
      // gearbox kart: the right hand is on the lever just before a change, pulls it back for a higher gear or pushes it forward for a lower one, and goes back to the rim
      if(o&&knob){d.hold0=d.hold||0;d.hold=0;const want=this.change(d,k,dt)&&on<.05;d.reach=want?.06:d.reach-dt;const a=cl(d.lev.to(d.reach>0?1:0,dt),0,1);if(a>.002){const s=d.hold=ss(0,1,a),q=d.lever;Qb.setFromAxisAngle(X,.45);
        wr.lerp(T3.copy(j.wr).sub(j.gr).applyQuaternion(Qb).add(knob).add(T1.set(0,.106*q,.29*q)),s);wr.x-=.02*Math.sin(Math.PI*s);qh.slerp(Qb,s)}}
      // two-bone arm: shoulder, elbow, wrist
      const D=wr.clone().sub(sh);let L=D.length();const mx=(j.l1+j.l2)*.995;if(L>mx){D.multiplyScalar(mx/L);wr.copy(sh).add(D);L=mx}D.normalize();const a=(j.l1*j.l1-j.l2*j.l2+L*L)/(2*L),hh=Math.sqrt(Math.max(0,j.l1*j.l1-a*a));
      const pole=new V(j.s*(.80+.35*lift),-.62+.75*lift+on*.1,-.10);pole.addScaledVector(D,-pole.dot(D)).normalize();const el=sh.clone().addScaledVector(D,a).addScaledVector(pole,hh);
      const q1=new Qt().setFromUnitVectors(T1.copy(j.d1).applyQuaternion(C),T2.copy(el).sub(sh).normalize()).multiply(C),q2=new Qt().setFromUnitVectors(T1.copy(j.d2).applyQuaternion(q1),T2.copy(wr).sub(el).normalize()).multiply(q1);
      if(on>.001)qhand=qh.clone().slerp(q2,on);const b=2+o*3;this.set(row,b,q1,j.sh,sh);this.set(row,b+1,q2,j.el,el);this.set(row,b+2,qhand,j.wr,wr);if(o)for(let f=0;f<2;f++){const F=fing[f];this.set(row,13+f,Qb.setFromAxisAngle(F.ax,CLOSE[f]*(d.hold||0)).premultiply(qhand),F.p,T1.copy(F.p).sub(j.wr).applyQuaternion(qhand).add(wr))}
      // legs: feet stay on the pedals, knees sway and brace against the tank
      const hip=T1.copy(j.hip).clone();hip.x+=sideX*.25;hip.y+=up*.4;const an=j.an,A=an.clone().sub(hip),l=A.length();A.normalize();const ka=(j.k1*j.k1-j.k2*j.k2+l*l)/(2*l),kh=Math.sqrt(Math.max(0,j.k1*j.k1-ka*ka)),kp=j.kn.clone().sub(j.hip);kp.x+=knee*.25+(j.s*(off?.02:0));kp.addScaledVector(A,-kp.dot(A)).normalize();const kn=hip.clone().addScaledVector(A,ka).addScaledVector(kp,kh);
      const r1=new Qt().setFromUnitVectors(j.e1,T2.copy(kn).sub(hip).normalize()),r2=new Qt().setFromUnitVectors(T1.copy(j.e2).applyQuaternion(r1),T2.copy(an).sub(kn).normalize()).multiply(r1),lb=8+o*2;this.set(row,lb,r1,j.hip,hip);this.set(row,lb+1,r2,j.kn,kn)}
    // head: looks into the corner, stays level while the body leans, bobs over bumps
    let yaw=racing&&!spin&&v>2?ahead+wa*.05:cl(wa*.42+g*.10,-.75,.75),nod=.03+straight*-.10+cl(-ax*.010,-.10,.14),tilt=cl(g*.055+soon*.05,-.17,.17);if(d.lookT>0){yaw=d.look;nod+=.03}if(off&&!d.ges){yaw=cl(yaw+Math.sin(t*2.3)*.2,-1,1);nod+=.05}if(spin)yaw=cl(-(k.slip||0)*.8,-1,1);
    if(mood<0){nod+=.12;yaw+=Math.sin(t*9)*.22*ss(0,.4,d.moodT)}if(mood>0)nod-=.04;if(d.shake>0){yaw+=Math.sin(t*11)*.34*d.shake;nod+=.05*d.shake}if(!racing&&!tense)nod+=.06*Math.sin(t*.9);if(gm==='throw')nod-=.16;if(k.rec){d.lookT=0;nod=lp(nod,.46,d.slump=Math.min(1,(d.slump||0)+dt*1.1));yaw*=1-d.slump}else d.slump=0; // it is over: head down, hands still on the wheel
    E.set(d.hp.to(nod,dt)+pitch*.35,d.hy.to(yaw,dt)+twist*.3,-roll*.35+d.hr.to(tilt,dt)*-1,'YXZ');Qc.setFromEuler(E);const nk=chest(NECK);T1.copy(HEAD).sub(NECK).applyQuaternion(Qc).add(nk);d.head.compose(T1,Qc,T2.set(1,1,1));this.set(row,12,Qc,HEAD,T1)}}
// a driver in a car: strapped in, so only the head, the arms and a little of the shoulders move. The helmet is pushed outwards and forward by the load, the eyes stay on the point a second ahead
export class CarRig extends Rig{
  constructor(n,st,seat,sk){const c=sk.car;super(n,c?{...st,parts:45}:st);this.seat=c?{...seat,grip:[.140,.012,.004]}:seat;this.sk=c?{...sk,gr:c.gr}:sk;
    // the hands of the kart driver closed round the handles of a car's wheel (build/people/cargrip.py): 15 joints a hand, thumb first, each a turn and a shift on top of the hand
    this.joints=c?[1,-1].map(s=>c.joints.map(([x,y,z,w,a,b,e,p,q,r,u,v,t])=>({m:new M4().makeRotationFromQuaternion(new Qt(x,y*s,z*s,w)).setPosition(a*s,b,e),p:new V(p*s,q,r),ax:new V(u,v*s,t*s)}))):null}
  // the fingers: they lie still on the wheel, but the forefinger pulls the paddle when the gear changes, right for up and left for down
  fingers(d,k,dt,H,D,o0){const g=k.b?.gear;if(g!==undefined){if(d.gear0!==undefined&&g!==d.gear0&&g>0&&d.gear0>0){d.pad=g>d.gear0?1:0;d.padT=0}d.gear0=g}d.padT=(d.padT??9)+dt;const pull=d.padT<.24?Math.sin(Math.PI*d.padT/.24):0;
    for(const q of[0,1]){const h=H[q?7:4];this.joints[q].forEach((j,i)=>{MJ.multiplyMatrices(h,j.m);
        if(i>2&&i<6&&pull>0&&d.pad===q){const a=-(.34-.10*(i-3))*pull;if(i===3)MP.identity();MK.makeRotationFromQuaternion(Qa.setFromAxisAngle(j.ax,a));T0.copy(j.p).applyQuaternion(Qa);MK.setPosition(j.p.x-T0.x,j.p.y-T0.y,j.p.z-T0.z);MP.multiply(MK);MJ.multiplyMatrices(h,MK.multiplyMatrices(MP,j.m))}
        const e=MJ.elements,o=o0+(15+q*15+i)*12;for(let r=0;r<3;r++){D[o+r*4]=e[r];D[o+r*4+1]=e[4+r];D[o+r*4+2]=e[8+r];D[o+r*4+3]=e[12+r]}})}}
  pose(d,k,dt,race){d.posed=true;const v=k.v||0,ay=(k.ay||0)/9.81,ax=(k.ax||0)/9.81,w=k.wheels||[],racing=(race.state!=='grid'||!!race.rolling||race.lap0===2)&&!k.rail,spin=k.incident==='spin';let kerb=0,grass=0;for(const q of w){kerb+=q.kerb?.25:0;grass+=q.grass?.25:0}
    // the car is stiff: the helmet trembles with speed, more over kerbs and grass
    const p=Math.sqrt(dt)*cl(v/60,0,1),r=()=>Math.random()*2-1,b=.5+kerb*2.2+grass*4;d.hp.v+=r()*3.2*p*b;d.hr.v+=r()*2.6*p*b;d.up.v+=r()*.5*p*b;d.wh.v+=r()*3*p*(kerb+grass*2);
    const wa=d.wheel=cl(d.wh.to(cl((k.steer||0)*CARGAIN,-2.2,2.2),dt),-2.3,2.3);
    let look=wa*.15;if(racing&&v>3&&k.s!=null&&!spin){const a=TR.pos(k.s+cl(v*.95,8,70),(k.d||0)*.45,d.pa??={});look=cl(wrap(Math.atan2(a.x-k.x,a.z-k.z)-k.yaw),-.62,.62)}
    let side=0;d.next-=dt;d.lookT-=dt;if(d.next<0&&d.lookT<=0){d.next=1.6+Math.random()*3.4;if(racing&&Math.abs(wa)<.25&&v>20){for(const o of race.karts){if(o===k)continue;const dx=o.x-k.x,dz=o.z-k.z;if(dx*dx+dz*dz>90)continue;const f=dx*Math.sin(k.yaw)+dz*Math.cos(k.yaw),l=dx*Math.cos(k.yaw)-dz*Math.sin(k.yaw);if(Math.abs(l)<4&&f<3)side=Math.sign(l)}if(side||k.def>0){d.look=(side||(Math.random()<.5?-1:1))*.55;d.lookT=.38}}else if(!racing&&v<2){d.look=r()*.5;d.lookT=.5+Math.random()}}   // a glance into a mirror
    if(d.lookT>0)look=d.look;
    const yaw=d.hy.to(look,dt),nod=d.hp.to(.03-cl(ax*.05,-.13,.05),dt),tilt=d.hr.to(cl(ay*.055,-.20,.20),dt),lean=d.roll.to(cl(-ay*.16,-.55,.55),dt);d.up.to(0,dt);
    const B=carBones(this.seat,this.sk,{steer:wa,nod,yaw,lean}),o0=d.i*this.W*4,D=this.data;B.bones.forEach((m,b)=>{const e=m.elements,o=o0+b*12;for(let q=0;q<3;q++){D[o+q*4]=e[q];D[o+q*4+1]=e[4+q];D[o+q*4+2]=e[8+q];D[o+q*4+3]=e[12+q]}});if(this.joints)this.fingers(d,k,dt,B.bones,D,o0);
    // the head's tilt: on top of what the seat gives
    d.head.copy(B.head);if(tilt){Qb.setFromAxisAngle(ZA,-tilt);HMx.makeRotationFromQuaternion(Qb);d.head.multiply(HMx)}}}
const M4=THREE.Matrix4,MJ=new M4(),MK=new M4(),MP=new M4(),ZA=new V(0,0,1),HMx=new THREE.Matrix4(),CARGAIN=11;
