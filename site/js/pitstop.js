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
export const pitRace={
  // which garage: teams side by side, two cars each, in the order of the entry list
  garages(){const t=[...new Set(this.karts.map(k=>k.drv.team?.name||k.drv.team||''))],n={};for(const k of this.karts){const g=k.drv.team?.name||k.drv.team||'',i=t.indexOf(g);k.bay=cl(i*2+((n[g]=(n[g]||0)+1)-1)%2,0,PIT.bays-1)}
    const used=new Set();for(const k of this.karts){while(used.has(k.bay))k.bay=(k.bay+1)%PIT.bays;used.add(k.bay)}this.garage=t},
  // once a tick of the scoring: does the wall have something to say to a driver?
  pitWall(){if(this.live||this.state==='grid')return;this.edge.length=0;for(const o of this.karts)if(!o.out&&(o.rail==='thru'?o.l<30||o.l>PIT.thruL-110:this.toPits(o)&&this.toLane(o.b.dist-CGZ)<240||o.joinD&&o.b.dist-o.joinD<130))this.edge.push(o);const E=this.events;
    for(;this.pw<E.length;this.pw++){const e=E[this.pw];if(e.type==='jump'||e.type==='contact'||e.type==='push'||e.type==='weave')this.look=this.t+(e.type==='jump'?9:7)}
    if(this.look&&this.t>this.look){this.look=0;for(const d of this.rulings(this.t).decisions){if(!d.how)continue;const key=d.id+d.code+d.t.toFixed(2);if(this.told[key])continue;const k=this.karts.find(k=>k.id===d.id);if(k.out||k.fin){this.told[key]={late:1};continue}
        const late=this.end-k.lap<LAST;this.told[key]={how:d.how,late,done:0};this.ev('call',k.id,d.other,{why:d.how,late,seconds:late?ADD[d.how]:0,code:d.code,reason:d.reason});if(!late)k.calls.push({why:d.how,key,t:this.t,lap:k.lap,code:d.code})}}
    for(const k of this.karts){if(k.out||k.fin||k.rail)continue;const D=k.dmg,left=this.end-k.lap;
      if(!k.fixing&&left>0){const part=D.noseOff===2&&left>1||D.noseOff===1&&left>3?'nose':(D.axle>.55||Math.abs(D.steer)>.6)&&left>3?'wheel':null;if(part&&this.t>k.hitT+3){k.fixing=1;k.calls.unshift({why:'repair',part,t:this.t,lap:k.lap});this.ev('call',k.id,null,{why:'repair',part})}}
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
    this.endMove(k,'lost');k.rail='thru';k.l=g;k.rv=Math.max(0,b.vf);k.e0=rx*c-rz*s;k.e1=b.yaw-o.h;k.e1-=2*Math.PI*Math.round(k.e1/(2*Math.PI));k.lat=k.latO=0;k.lapB=undefined;k.still=0;b.push=0;
    const D=k.dmg,len=w.why==='stop'?10:w.why==='repair'?(w.part==='nose'?9:19)+this.R2()*4+(D.noseOff&&w.part!=='nose'?3:0):0;k.stop={why:w.why,part:w.part,phase:'in',p:0,t:0,len,box:w.why==='repair'?PIT.box(k.bay):w.why==='stop'?PIT.hold:null,t0:this.t};this.ev('pitin',k.id,null,{why:w.why,part:w.part});return true},
  rideThru(k,q,vlane){const S=k.stop,B=S.box;let vt=vlane,lat=0,stop=1e9,ov=0;
    if(B){const side=B.lat;lat=side*(S.phase==='go'?1-ss((k.l-B.l)/13):ss((k.l-B.l+16)/14));if(S.phase==='in')stop=B.l}
    // the car ahead in the same lane
    for(const o of this.karts){if(o===k||o.rail!=='thru'||o.l<=k.l||Math.abs(o.lat-lat)>2.3&&!(o.stop.phase==='go'&&o.l-k.l<14))continue;const x=o.l-6.6;if(x<stop){stop=x;ov=o.rv}}
    if(S.phase==='work'){vt=0;S.t+=H;S.p=Math.min(1,S.t/S.len);if(S.t>=S.len&&!this.karts.some(o=>o!==k&&o.rail==='thru'&&o.l<k.l+2&&o.l>k.l-24&&o.stop.phase!=='work'&&o.rv>3)){if(S.why==='repair')this.mend(k);S.phase='go';this.ev('pitstop',k.id,null,{why:S.why,part:S.part,time:Math.round((S.t)*10)/10})}}
    // joining: not beside or right in front of a car that is at the left edge
    const jl=q.L-k.l;if(jl<70&&S.phase!=='work'){const t=jl/Math.max(6,k.rv);for(const o of this.karts){if(o.rail||o.park||o===k||o.b.d<PIT.join.d-3.6)continue;const x=near(o.b.dist+o.b.vf*t-PIT.join.s);if(x>-14-o.b.vf*.9&&x<8){vt=Math.min(vt,jl<4?0:k.rv*.8);if(jl<8)stop=Math.min(stop,q.L-1);break}}}
    const g=stop-k.l;if(S.phase!=='work'){if(g<200)vt=Math.min(vt,g<=.03?Math.max(0,ov-.4):Math.sqrt(ov*ov*.8+2*4.5*g))}
    const a=cl((vt-k.rv)*5,-7.5,S.phase==='go'?5:4);k.rv=Math.max(0,k.rv+a*H);if(vt===0&&k.rv<.3)k.rv=0;k.l+=k.rv*H;k.e0*=Math.exp(-k.rv*H/9);k.e1*=Math.exp(-k.rv*H/5);k.lat=lat;k.ra=a;this.railPose(k);
    if(S.phase==='in'&&B&&B.l-k.l<.12&&k.rv<.5){S.phase='work';k.rv=0}
    if(k.l>=q.L-.4)this.pitOut(k)},
  mend(k){const D=k.dmg;D.noseOff=0;D.nose=0;D.steer=0;D.axle=0;D.left*=.5;D.right*=.5;k.lv.nose=0;k.fixing=0;this.fix(k)},
  pitOut(k){const b=k.b,w=k.calls.shift();if(w?.key)this.told[w.key].done=1;k.call=null;this.ev('pitout',k.id,null,{why:k.stop.why,lost:Math.round((this.t-k.stop.t0)*10)/10});k.rail=null;k.stop=null;k.pits=(k.pits||0)+1;b.locate();k.joinD=b.dist;k.tc=b.fi;k.dv=b.d-T.at(b.dist,this.E1);k.dvv=k.dva=0;b.sy=[0,0,0,0];b.we=Math.max(190,b.we);b.wr[0]=b.wr[1]=b.wa;b.lock=false;b.hv=b.ph=b.th=b.hd=b.pd=b.td=0;this.snap(k)}};
