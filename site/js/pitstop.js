// The pit lane during a race for cars: stewards' penalties served while the race runs, and repairs in front of the team's own garage.
// Rules follow a published national series: drive-through and ten second stop-and-go, to be served before the driver crosses the line three times; announced in the last five laps they become
// 30 or 40 seconds added to the race time. Work only in the lane beside the garages, no refuelling. Pure logic on the race's own clock; people and tools are drawn from k.stop.
// k.call: {why:'drive'|'stop'|'repair', t, lap, code, other} what the driver has been told; k.stop: {why, phase:'in'|'work'|'go', p, t, len, parts} while in the lane.
import {track as T} from './track.js';
import {PIT} from './surface.js';
import {H,CGZ} from './physics.js';
import {decide} from './stewards.js';
const L=T.L,near=x=>x-L*Math.round(x/L),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x,0,1);return x*x*(3-2*x)},LAST=5,ADD={drive:30,stop:40};
export const HOW={drive:'Drive-through',stop:'Ten second stop and go'};
// what a decision becomes for cars: a jump start or putting somebody out costs a drive-through, the next such case a stop and go
export function raise(D){const n={};for(const d of D){const hard=d.code==='jump'||d.out;if(!hard)continue;n[d.id]=(n[d.id]||0)+1;d.how=n[d.id]>1?'stop':'drive'}return D}
// a car changes its place across the lane: a smooth curve that begins and ends with a given offset and direction, so that the rear axle never slides sideways. e: {l0, D, a, b: offset, as, bs: slope at both ends}.
// Returns offset, slope and curvature at distance l along the lane
export const bend=(e,l)=>{const D=e.D;if(l>e.l0+D)return[e.b+(e.bs||0)*(l-e.l0-D),e.bs||0,0];const u=cl((l-e.l0)/D,0,1),u2=u*u,u3=u2*u,u4=u3*u,p=10*u3-15*u4+6*u3*u2,p1=30*u2-60*u3+30*u4,p2=60*u-180*u2+120*u3,d=e.b-e.a,A=(e.as||0)*D,B=(e.bs||0)*D;
  return[e.a+d*p+A*(u-6*u3+8*u4-3*u4*u)+B*(-4*u3+7*u4-3*u4*u),(d*p1+A*(1-18*u2+32*u3-15*u4)+B*(-12*u2+28*u3-15*u4))/D,u<=0||u>=1?0:(d*p2+A*(-36*u+96*u2-60*u3)+B*(-24*u+84*u2-60*u3))/D/D]};
const place=(k,E)=>{k.lat=E[0];k.ls=E[1];k.lk=E[2]};
export const LIFT=2.1,DROP=3;                                                    // seconds: the jack goes under the nose and lifts, before the push; the car comes down off its jacks, before it leaves
export const pitRace={
  // turned off the track: from wherever the car was into the middle of the lane
  laneIn(k,l){k.eq={l0:l,D:34,a:k.e0,as:Math.tan(cl(k.e1,-.35,.35)),b:0};k.e0=k.e1=0;k.ls=k.lk=0;k.off=null},
  // which garage: teams side by side, two cars each, in the order of the entry list
  garages(){const t=[...new Set(this.karts.map(k=>k.drv.team?.name||k.drv.team||''))],n={};for(const k of this.karts){const g=k.drv.team?.name||k.drv.team||'',i=t.indexOf(g);k.bay=cl(i*2+((n[g]=(n[g]||0)+1)-1)%2,0,PIT.bays-1)}
    const used=new Set();for(const k of this.karts){k.bay2=(k.bay>>1)*2+.5;for(let i=0;i<PIT.bays&&used.has(k.bay);i++)k.bay=(k.bay+1)%PIT.bays;used.add(k.bay)}this.garage=t},
  // qualifying starts inside the garage: nose to the lane, rear axle at the back wall
  inGarage(k,laneOf){const g=PIT.garOut(k.bay);k.path=laneOf(g.A,g.l0);k.join0=g.join;k.l=g.l0;k.lat=k.ls=k.lk=0;k.eq=k.off=null;k.dropT=0;k.away=false},
  // coming back: after qualifying to the own garage, after a race the first three under the podium, everybody else in two files further on
  whereTo(k,laneOf){if(this.live){const g=PIT.garIn(k.bay);k.push=laneOf(g.A);k.spot={l:g.stop,lat:g.lat,s:g.slope,D:26,box:1}}
    else if(k.fin&&k.fin<4)k.spot={l:PIT.atIn(99.5-(this.pod=(this.pod??-1)+1)*6.4),lat:4.7,box:1};else{const i=this.files++;k.spot={l:PIT.atIn(168-(i>>1)*6.4),lat:i%2?-1.6:1.6}}},
  carLane(k,q){const K=this.karts,i=Math.min(q.A.length-1,Math.max(0,Math.round((k.l-q.l0)/(q.L-q.l0)*(q.A.length-1)))),S=k.spot;let vt=q.v[i],stop=1e9,ov=0,lat=0,brake=2.2,fix=1e9;
    if(k.rail==='push'){if(k.stage==='parked'){k.rv=0;k.ra=0;if(k.svc)this.service(k);return this.railPose(k)}k.pT+=H;const go=k.pT>LIFT?1.75:0,left=k.l;vt=-Math.min(go,Math.sqrt(2*.55*Math.max(0,left))+.05);
      if(k.pT>LIFT&&k.l>q.L-.5&&K.some(o=>o!==k&&(o.bay===k.bay-1&&(o.rail==='push'&&o.l>7||o.boxed)||o.bay===k.bay+1&&o.rail==='push'&&o.l>7&&o.l<o.path.L-.5)))vt=0;
      k.rv+=cl(vt-k.rv,-1*H,1.6*H);k.l=Math.max(0,k.l+k.rv*H);if(k.l<=.02&&k.stage!=='parked'){k.rv=0;k.l=0;k.stage='parked';this.ev('parked',k.id);if(this.qs)this.qPark(k)}if(k.stage==='parked')k.rv=0;k.ra=0;return this.railPose(k)}
    if(k.stage==='parked'){k.rv=0;k.ra=0;return this.railPose(k)}
    if(k.rail==='out'){const past=k.l>PIT.light+.5,J=k.join0;
      if(!k.away){const tt=this.state==='grid'?this.clock-this.out:this.t;if(this.qs?!k.wall.go:tt<k.i*this.gap0-9)return this.railPose(k);k.dropT=(k.dropT||0)+H;if(k.dropT<DROP||this.qs&&this.busy(k)||K.some(o=>o!==k&&o.rail==='out'&&o.away&&(o.l>J-(this.qs?62:27)&&o.l<J+7||o.l<o.join0&&Math.abs(o.join0-J)<24)))return this.railPose(k);k.away=true;this.ev('leave',k.id)}
      if(k.l<J)vt=Math.min(vt,k.l<q.l0+7?3.4:6);
      for(const o of K){if(o===k)continue;if(o.rail==='out'){if(!o.away||o.l<=k.l&&!(o.l===k.l&&o.i<k.i))continue;const x=o.l-(past?11:6.4);if(x<stop){stop=x;ov=o.rv}}else if(this.qs&&o.rail==='in'){const x=o.b.x-CGZ+110-6.6;if(o.b.x>k.b.x&&k.l>J-12&&Math.abs(o.lat)<2.4&&x<stop){stop=x;ov=o.rv}}else if(!o.rail&&(this.qs?o.stage==='out'&&o.joinB!=null&&o.b.dist-o.joinB<PIT.join.s+9:o.lap===1&&o.b.dist<PIT.join.s+9)&&k.l>q.L-20){const x=q.L-4+(o.b.dist-(this.qs?o.joinB:0)-PIT.join.s);if(x<stop){stop=x;ov=0}}}
      if(!past&&(this.state==='grid'||this.t<(this.gone??-9)+this.gap0*.75||k.l>PIT.light-2&&(k.held=(k.held||0)+H)<8&&this.coming(7))){fix=PIT.light-.3;if(fix<stop){stop=fix;ov=0}}
      if(!k.gone&&past){k.gone=1;this.gone=this.t}}
    else{const D=S.D||(S.box?18:17);place(k,bend({l0:S.l-D,D,a:0,b:S.lat,bs:S.s},k.l));lat=k.lat;stop=S.l;
      if(this.live&&k.l<S.l-D&&K.some(o=>o!==k&&(o.rail==='in'&&(o.boxed&&!this.qs||o.l>k.l)||o.rail==='push'&&o.l>6)&&(o.bay===k.bay-1||o.bay===k.bay-2||o.bay===k.bay-3||o.bay===k.bay+1&&(o.boxed||o.rail==='push'))))stop=S.l-D-1;
      if(this.qs)for(const o of K)if(o!==k&&o.rail==='out'&&o.away){const near_=o.l<o.join0,ox=near_?PIT.bayX(o.bay)-8:o.b.x-CGZ-6.6,x=k.l+ox-(k.b.x-CGZ);if(o.b.x>k.b.x-(near_?6:0)&&k.l<S.l-14&&x<S.l-6&&x>k.l-6&&x<stop){stop=x;ov=near_?0:o.rv}}   // cars on their way out go first
      fix=Math.min(stop,S.l);
      for(const o of K){if(o===k||o.rail!=='in'&&o.rail!=='push'&&o.rail!=='thru'||o.rail==='push')continue;if(o.l<k.l||o.l===k.l&&o.i>k.i||Math.abs(o.lat-lat)>2.2&&Math.abs(o.lat-S.lat*(k.l>S.l-24?1:0))>2.2)continue;const x=o.l-6.4;if(x<stop){stop=x;ov=o.rv}}
      brake=this.live&&S.l-k.l<16?1.7:3}
    vt=Math.min(vt,fix-k.l<=.02?0:Math.sqrt(2*brake*(fix-k.l)));const g=stop-k.l;vt=Math.min(vt,g<=.02?Math.max(0,ov-.4):Math.sqrt(ov*ov*.8+2*brake*g));const a=cl((vt-k.rv)*(k.boxed?9:4),g<1.5&&k.rv>vt+.6?-7:-4.6,3);k.rv=Math.max(0,k.rv+a*H);if(vt===0&&k.rv<.25)k.rv=0;k.l+=k.rv*H;
    k.e0*=Math.exp(-k.rv*H/6);k.e1*=Math.exp(-k.rv*H/4);if(k.rail==='out')k.lat=lat;k.ra=a;this.railPose(k);
    if(k.rail==='in'){k.boxed=this.live&&k.l>S.l-13;if(k.rv<.05&&S.l-k.l<.15){k.rv=0;if(this.live){const E=PIT.at(k.push.A,k.push.L,{}),g={x:E.x,z:E.z,yaw:E.h},b=k.b,hx=Math.sin(b.yaw),hz=Math.cos(b.yaw);k.boxed=false;k.rail='push';k.path=k.push;k.l=k.push.L;k.off=[b.x-hx*CGZ-g.x,b.z-hz*CGZ-g.z,b.yaw-g.yaw-2*Math.PI*Math.round((b.yaw-g.yaw)/(2*Math.PI)),k.push.L];k.eq=null;k.lat=k.latO=k.ls=k.lk=0;k.e0=k.e1=0;k.pT=0}else{k.stage='parked';this.ev('parked',k.id)}}}
    else if(k.l>=q.L-.4){k.path=null;this.ontoTrack(k)}},
  // qualifying: is the lane in front of the own garage taken by a car that comes back?
  busy(k){const x=PIT.bayX(k.bay)+6.5;return this.karts.some(o=>{if(o===k||o.rail!=='in'&&o.rail!=='push'||o.stage==='parked')return false;if(o.boxed||o.rail==='push')return o.bay===k.bay-1&&(o.rail!=='push'||o.l>3.5);const X=o.b.x;return X>x-(o.rv<1?14:52)&&X<x+8&&PIT.bayX(o.bay)+5.2>x-16})},
  // once a tick of the scoring: does the wall have something to say to a driver?
  pitWall(){if(this.live||this.state==='grid')return;this.wallCalls();this.edge.length=0;for(const o of this.karts)if(!o.out&&(o.rail==='thru'?o.l<30||o.l>PIT.thruL-110:this.toPits(o)&&this.toLane(o.b.dist-CGZ)<240||o.joinD&&o.b.dist-o.joinD<130))this.edge.push(o);const E=this.events;
    for(;this.pw<E.length;this.pw++){const e=E[this.pw];if(e.type==='jump'||e.type==='contact'||e.type==='push'||e.type==='weave')this.look=this.t+(e.type==='jump'?9:7)}
    if(this.look&&this.t>this.look){this.look=0;for(const d of this.rulings(this.t).decisions){if(!d.how)continue;const key=d.id+d.code+d.t.toFixed(2);if(this.told[key])continue;const k=this.karts.find(k=>k.id===d.id);if(k.out||k.fin){this.told[key]={late:1};continue}
        const late=this.end-k.lap<LAST;this.told[key]={how:d.how,late,done:0};this.ev('call',k.id,d.other,{why:d.how,late,seconds:late?ADD[d.how]:0,code:d.code,reason:d.reason});if(!late)k.calls.push({why:d.how,key,t:this.t,lap:k.lap,code:d.code})}}
    for(const k of this.karts){if(k.out||k.fin||k.rail)continue;const D=k.dmg,left=this.end-k.lap;
      if(!k.fixing&&left>0){const part=D.noseOff===2&&left>1||D.noseOff===1&&left>3?'nose':(D.axle>.55||Math.abs(D.steer)>.6)&&left>3?'wheel':D.rw===2&&left>2?'wing':!this.duty&&Math.max(...D.punc)>.3&&left>0?'tyre':null;if(!part&&this.duty&&left>0&&Math.max(...D.punc)>.3&&!k.calls.some(c=>c.why==='tyres')){const to=k.plan&&!k.plan.done?k.plan.to:k.ty.key;k.calls.unshift({why:'tyres',to,t:this.t,lap:k.lap,reason:'puncture'});this.ev('call',k.id,null,{why:'tyres',to,reason:'puncture'})}if(part&&this.t>k.hitT+3){k.fixing=1;k.calls.unshift({why:'repair',part,t:this.t,lap:k.lap});this.ev('call',k.id,null,{why:'repair',part})}}
      k.call=left>0?k.calls[0]||null:null}},
  rulings(t=1e9){const r=decide({events:this.events.filter(e=>!(e.type==='yellow'&&e.id==null)),karts:this.karts,t:this.t,order:this.order});for(const d of r.decisions)if(d.other!=null&&(d.code==='contact'||d.code==='push'))d.out=this.events.some(e=>e.type==='retire'&&e.id===d.other&&e.t>=d.t-.3&&e.t<=d.t+4);raise(r.decisions);return r},
  // after the flag: what was served costs nothing more, what came too late or was ignored is added to the time
  settle(r){for(const d of r.decisions){const q=this.told?.[d.id+d.code+d.t.toFixed(2)];if(!d.how)continue;if(q?.done){d.seconds=0;d.served=true;d.reason+=', '+HOW[d.how].toLowerCase()+' served'}else{d.seconds=ADD[d.how];d.reason+=', '+HOW[d.how].toLowerCase()+' as time'}}return r},
  toPits(k){return!!k.call&&!k.fin&&!k.out&&!k.spin},
  // cars that are slow at the left edge because they turn into the lane or have just left it: everybody else keeps to the right of the painted line there
  leftEdge(k){const me=k.b.dist,v=k.b.vf;for(const o of this.edge){if(o===k)continue;const g=near(o.b.dist-me);if(g>-7&&g<50+v*2.4)return true}return false},
  // metres to where the lane leaves the track
  toLane:me=>((PIT.leave.s-me)%L+L)%L,
  pitIn(k){const b=k.b,g=((b.dist-CGZ-PIT.leave.s)%L+L)%L;if(g>8||b.d<PIT.leave.d-3||b.vf>24)return false;for(const o of this.karts)if(o.rail==='thru'&&o.l<g+8)return false;const o=PIT.at(PIT.thru,g,k.tp),s=Math.sin(o.h),c=Math.cos(o.h),rx=b.x-Math.sin(b.yaw)*CGZ-o.x,rz=b.z-Math.cos(b.yaw)*CGZ-o.z,w=k.call;
    this.endMove(k,'lost');k.rail='thru';k.l=g;k.rv=Math.max(0,b.vf);k.e0=rx*c-rz*s;k.e1=b.yaw-o.h;k.e1-=2*Math.PI*Math.round(k.e1/(2*Math.PI));k.lat=k.latO=0;k.lapB=undefined;k.still=0;b.push=0;this.laneIn(k,g);
    const D=k.dmg,len=w.why==='stop'?10:w.why==='repair'?({nose:9,wing:30,tyre:10}[w.part]||19)+this.R2()*4+(D.noseOff&&w.part!=='nose'?3:0):0;k.stop={why:w.why,part:w.part,phase:'in',p:0,t:0,len,box:w.why==='tyres'||w.why==='repair'&&this.duty?this.boxOf(k):w.why==='repair'?PIT.box(k.bay):w.why==='stop'?PIT.hold:null,t0:this.t};if(w.why==='tyres')this.tyreWork(k,k.stop,w);else if(w.why==='repair'&&k.plan&&!k.plan.done&&k.lap>=6&&this.end-k.lap>0){this.tyreWork(k,k.stop,{to:k.plan.to});k.calls=k.calls.filter(c=>c.why!=='tyres')}k.pitS=this.sc;this.ev('pitin',k.id,null,{why:w.why,part:w.part});return true},
  rideThru(k,q,vlane){const S=k.stop,B=S.box;let vt=vlane,lat=0,stop=1e9,ov=0;
    if(B){const D=S.phase==='go'?this.duty?13:15:this.duty?15:19;place(k,bend(S.phase==='go'?{l0:B.l,D,a:B.lat,b:0}:{l0:B.l-D,D,a:0,b:B.lat},k.l));lat=k.lat;if(S.phase==='in')stop=B.l}
    // the car ahead in the same lane
    for(const o of this.karts){if(o===k||o.rail!=='thru'||o.l<=k.l||Math.abs(o.lat-lat)>2.3&&!(o.stop.phase==='go'&&o.l-k.l<14))continue;const x=o.l-6.6;if(x<stop){stop=x;ov=o.rv}}
    if(S.phase==='work'){vt=0;S.t+=H;S.p=Math.min(1,S.t/S.len);if(S.t>=S.len&&!this.karts.some(o=>o!==k&&o.rail==='thru'&&o.l<k.l+2&&o.l>k.l-24&&o.stop.phase!=='work'&&o.rv>3)){if(S.why==='repair')this.mend(k);if(S.to)this.newTyres(k);S.phase='go';this.ev('pitstop',k.id,null,{why:S.why,part:S.part,to:S.to,slow:S.slow>=0?1:0,time:Math.round((S.t)*10)/10})}}
    // joining: not beside or right in front of a car that is at the left edge
    const jl=q.L-k.l;if(jl<70&&S.phase!=='work'){const t=jl/Math.max(6,k.rv);for(const o of this.karts){if(o.rail||o.park||o===k||o.b.d<PIT.join.d-3.6)continue;const x=near(o.b.dist+o.b.vf*t-PIT.join.s);if(x>-14-o.b.vf*.9&&x<8){vt=Math.min(vt,jl<4?0:k.rv*.8);if(jl<8)stop=Math.min(stop,q.L-1);break}}}
    const g=stop-k.l;if(S.phase!=='work'){if(g<200)vt=Math.min(vt,g<=.03?Math.max(0,ov-.4):Math.sqrt(ov*ov*.8+2*4.5*g))}
    const a=cl((vt-k.rv)*5,-7.5,S.phase==='go'?5:4);k.rv=Math.max(0,k.rv+a*H);if(vt===0&&k.rv<.3)k.rv=0;k.l+=k.rv*H;k.e0*=Math.exp(-k.rv*H/9);k.e1*=Math.exp(-k.rv*H/5);if(!B)k.lat=k.ls=k.lk=0;k.ra=a;this.railPose(k);
    if(S.phase==='in'&&B&&B.l-k.l<.12&&k.rv<.5){S.phase='work';k.rv=0}
    if(k.l>=q.L-.4)this.pitOut(k)},
  // in the garage between two runs, on its jacks. k.svc {t, change: new wheels go on, corner: when each of them is tight, at: when the set counts}
  service(k){const s=k.svc;s.t+=H;if(s.change&&!s.done&&s.t>=s.at){s.done=1;this.qFit(k)}},
  mend(k){const D=k.dmg;D.rw=D.cone=D.limp=0;for(const a of[D.susp,D.lost,D.punc,D.leak,D.shred])a.fill(0);D.noseOff=0;D.nose=0;D.steer=0;D.axle=0;D.left*=.5;D.right*=.5;k.lv.nose=0;k.fixing=0;this.fix(k)},
  pitOut(k){const b=k.b,w=k.calls.shift();if(w?.key)this.told[w.key].done=1;k.call=null;this.ev('pitout',k.id,null,{why:k.stop.why,lost:Math.round((this.t-k.stop.t0)*10)/10});k.rail=null;k.eq=null;k.lat=k.ls=k.lk=0;k.stop=null;k.pits=(k.pits||0)+1;b.locate();k.joinD=b.dist;k.tc=b.fi;k.dv=b.d-T.at(b.dist,this.E1);k.dvv=k.dva=0;b.sy=[0,0,0,0];b.we=Math.max(190,b.we);b.wr[0]=b.wr[1]=b.wa;b.lock=false;b.hv=b.ph=b.th=b.hd=b.pd=b.td=0;this.snap(k)}};
