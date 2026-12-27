// Qualifying, in and in front of the garage: seven people per car. One jack man lifts the nose when the car stands, four push it back into its garage while he steers with the jack,
// a second jack man lifts the tail inside. There the four change the wheels when another run comes (karts.tyres, js/pittyres.js), otherwise they check the pressures.
// The seventh is the signal man: he brings the car in, later stands in front of the garage, looks down the lane and shows hold or go.
// Nothing here decides anything: race.js, pitstop.js and pitwall.js do (k.rail, k.stage, k.pT, k.svc, k.dropT, k.wall.go, k.away).
import * as THREE from 'three/webgpu';
import {CS} from './carclass.js';import {PIT} from './surface.js';import {BIG,WORK} from './pitwall.js';import {LIFT} from './pitstop.js';import {FRONT,BACK} from './pittyres.js';
const M4=THREE.Matrix4,PI=Math.PI,v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
export const NEAR=90,MEN=7,UP=.055,TIP=.024;
// what happens to a car just now: null (nothing to do), 'in', 'lift', 'push', 'svc', 'stand', 'hold', 'go'
export const phase=(k,race)=>{if(!race.live||!race.qs||k.bay==null)return null;if(k.rail==='push')return k.stage==='parked'?(k.svc&&k.svc.t<WORK+(k.svc.change?Math.max(...k.svc.corner)+1:7)?'svc':'stand'):k.pT<LIFT?'lift':'push';if(k.rail==='in')return k.spot&&k.spot.l-k.l<34?'in':null;if(k.rail==='out')return k.away?(k.path&&k.l<k.path.l0+16?'go':null):k.wall?.go?'hold':'stand';return null};
// how high the car stands on its jacks, and how far the nose alone is lifted; also for cars nobody looks at
export const lift=(k,ph,o)=>{const s=k.svc;if(!ph||ph==='in'||ph==='go'){o.up=o.tip=0;return}
  if(ph==='lift'||ph==='push'){o.up=0;o.tip=TIP*ss(.85,1.6,k.pT);return}
  if(ph==='hold'){o.up=UP*(1-ss(1.05,1.6,k.dropT||0));o.tip=0;return}
  const e=s&&k.rail==='push'?ss(1.7,2.5,s.t):1;o.up=UP*e;o.tip=TIP*(1-e)};
export const urgent={in:3,lift:4,push:4,svc:3.5,stand:1,hold:3.2,go:3};
export function bayCrew({S,at,grab,go,down,relax,both,set,POSE,SK,hangq,TC,karts}){
  const frame=(x,z,yaw)=>({yaw,m:new M4().makeRotationY(yaw).setPosition(x,S.h(x,z),z)}),code=k=>k.ty?.key||'M';
  const palm=(b,h)=>({p:v3(h*.20,1.50,.44),curl:.05,el:.3,q:hangq(SK[h>0?0:1],[0,1,.1],[0,0,1]),fq:2.4});
  const beckon=(b,h,q)=>{const e=.5+.5*Math.sin(q*5.4);return{p:v3(h*.30,lerp(1.22,1.50,e),lerp(.42,.20,e)),curl:.15,el:.3,q:hangq(SK[h>0?0:1],[0,lerp(.35,1,e),lerp(.9,-.1,e)],[0,lerp(1,.1,e),-1]),fq:3}};
  const sweep=(b,h,q)=>{const e=ss(0,.5,q%1.1);return{p:v3(h*lerp(.18,.64,e),1.32,lerp(.45,.05,e)),curl:.08,el:.3,q:hangq(SK[h>0?0:1],[h*.8,.1,.5],[0,.2,-1]),fq:3.4}};
  const tyre=(k,ph)=>({phase:'in',t:-1,corner:k.svc?.corner||[7,7,7,7],from:code(k),to:code(k)});
  const begin=(J,k,race,ph)=>{const x=PIT.bayX(k.bay),g=k.spot?.box&&k.push?PIT.at(k.push.A,k.push.L,{}):null;J.F=frame(x,-90.8,0);J.P0=g?frame(g.x,g.z,g.h):null;J.at=null;J.e=k.bay%2?1:-1;J.jy={1:0,'-1':0};J.put1=J['put-1']=null;J.snap=2;J.out=0;
    J.set=false;const Q=race.qs,more=ph==='svc'?k.svc.change:(ph==='in'||ph==='lift'||ph==='push')&&BIG&&race.wet<.5&&Q.end-race.t>150&&!k.wall?.over;if(more){J.sv=tyre(k);J.set=true;TC.begin(J,k)}};
  // a jack held by its man, in the frame G: he stands at z0 behind the handle. h: height of the handle, .92 up, .52 pressed down
  const jack=(J,G,e,m,a,h,dt,free)=>{const z=e>0?FRONT-.10:-BACK+.12,th=(.92-h)*.55,hy=.88*Math.cos(th)-.81*Math.sin(th),hz=.88*Math.sin(th)+.81*Math.cos(th);J['jack'+e]=h;J['put'+e]={p:at(G,0,0,z),yaw:G.yaw+(e>0?0:PI)};
    if(free)return;down(a,.28+(.92-h)*.9,.05,dt);both(a,'_jack',grab(G,s=>at(G,s*e*-.19,hy,z+e*hz),[0,-.35,-.95*e],[0,-.9,-.2*e],{curl:.9}))};
  // the jack goes with its man
  const pull=(J,e,m,a,dt)=>{const s=Math.sin(m.yaw),c=Math.cos(m.yaw),x=m.x+s*1.20,z=m.z+c*1.20,G={yaw:m.yaw,m:new M4().makeRotationY(m.yaw).setPosition(x,S.h(x,z),z)};J['jack'+e]=.92;J['put'+e]={p:at(G,0,0,0),yaw:m.yaw+PI};down(a,.16,0,dt);both(a,'_jack',grab(G,h=>at(G,h*.19,.88,-.81),[0,-.35,.95],[0,-.9,.2],{curl:.9}))};
  const step=(J,k,dt,race,ph)=>{const F=J.F,P=J.P0||F,c=J.c,C=frame(k.x,k.z,k.yaw),snap=J.snap>0;J.dt+=dt;if(J.snap&&dt>0)J.snap--;if(ph!==J.at){J.at=ph;J.t0=J.dt}const T=J.dt-J.t0,sv=k.rail==='push'?k.svc:null,t=sv?sv.t:99,near=k.spot?k.spot.l-k.l:0,face=()=>v3(k.x,k.y+.55,k.z);
    const G=(m,p,yaw,o={})=>{if(snap){m.put(p.x,p.z,yaw);return 0}return go(m,p,yaw,dt,o)};
    // the set that waits beside the place, and the change itself
    if(ph==='svc'&&k.svc.change&&!J.full){if(!J.set){J.sv=tyre(k);J.set=true}J.sv.corner=k.svc.corner;TC.begin(J,k);J.full=true}
    const work=ph==='svc'&&k.svc.change;if(J.set&&J.sv){J.sv.phase=J.full?(t-WORK>0?'work':'in'):'in';J.sv.t=J.full?(sv?t-WORK:99):-1;TC.wheels(J,k)}
    J.guns=work&&t>2.2;
    // ---- the four at the wheels
    if(work&&t>2.2)TC.hands(J,k,dt,snap);else for(let i=0;i<4;i++){const m=c[i],a=m.a,w=i%2?-1:1,f=i<2;m.gunAt=null;
      if(ph==='in'){const far=near>17;G(m,far?at(F,w*(f?2.0:2.6),0,f?8.6:7.7):at(P,w*(w>0?1.95:1.75),0,f?3.7:2.3),far?0:P.yaw+PI*(w>0?-.72:.72)+0,{max:4.2,rate:3});relax(a,dt);both(a,null);a.look=face;continue}
      if(ph==='lift'||ph==='push'){const go_=ph==='push',lean=go_?1:ss(1.1,1.9,k.pT),d=f?G(m,at(C,w*.88,0,3.66),C.yaw+PI+w*.12,{rate:14,v:Math.abs(k.v||0),back:true,max:4.4}):G(m,at(C,w*1.12,0,2.02),C.yaw+PI+w*.30,{rate:14,v:Math.abs(k.v||0),back:true,max:4.4});
        if(d<.6&&lean>0){down(a,(f?1.02:.72)*lean,.14*lean,dt);both(a,'_push',f?grab(C,h=>at(C,w*(.62+(h*w<0?.16:-.14)),.50,2.98),[0,-.25,-.95],[0,-.6,-.75],{curl:.35,el:.45}):grab(C,h=>at(C,w*(.74+(h*w>0?.06:-.10)),.60,1.42+(h*w>0?-.10:.06)),[-w*.25,-.35,-.9],[-w*.1,-.95,-.2],{curl:.3,el:.4}));a.look=()=>at(C,0,.6,-3)}else{relax(a,dt);both(a,null);a.look=face}continue}
      const g=TC.Q[i];
      if(ph==='svc'&&t>2.2&&t<WORK+5.5+i*.4){const d=G(m,at(F,g.x+w*.82,0,g.z+(f?.05:-.05)),F.yaw-w*PI/2,{rate:7});if(d<.5){down(a,.95,.50,dt);both(a,'_whl',grab(F,h=>at(F,g.x+w*(g.hw+(h*w>0?.05:.02)),g.R+(h*w>0?.16:-.02)+.012*Math.sin(a.t*3+i),g.z+(h*w>0?.10:-.16)),[-w*.75,-.1,0],[0,-.3,-.6],{curl:.6}));a.look=()=>at(F,g.x,.33,g.z)}else relax(a,dt);continue}
      if(ph==='hold'||ph==='go'){G(m,at(F,w*(f?1.75:2.05),0,f?1.9:-.3),f?w*-.35:-w*.2,{max:3});relax(a,dt);both(a,null);a.look=T<9?face:null;continue}
      G(m,at(F,w*(f?1.65:2.0),0,f?(w>0?4.6:5.0):.55),f?PI-w*.55:-w*PI/2+(w>0?.5:-.5),{max:1.6});relax(a,dt);if(i===1||i===2)both(a,'hips',POSE.hips);else both(a,null);a.look=(a.t+i*3)%13<7?face:null}
    // ---- the man with the front jack
    {const m=c[4],a=m.a;
      if(ph==='in'){const ready=near<17,q=cl(near/6,0,1);G(m,ready?at(P,lerp(.25,1.15,q),0,FRONT+1.14+1.2*q):at(F,1.0,0,8.9),ready?P.yaw+PI+.18*q:.7,{max:4.2,rate:4});a.look=face;pull(J,1,m,a,dt)}
      else if(ph==='lift'||ph==='push'){const h=ph==='push'?.52:lerp(.92,.52,ss(.80,1.6,k.pT)),fit=ph==='push'||k.pT>.70,d=G(m,at(C,0,0,FRONT+1.14-(h<.9?.05:0)),C.yaw+PI,{rate:14,max:4.4,v:Math.abs(k.v||0),back:true});if(fit&&d<.7)jack(J,C,1,m,a,h,dt);else pull(J,1,m,a,dt);a.look=ph==='push'?()=>at(C,0,.5,-4):()=>at(C,0,.3,2.6)}
      else if(ph==='svc'&&t<3){const d=G(m,at(F,0,0,FRONT+1.10),PI,{rate:10,back:true});jack(J,F,1,m,a,.52,dt,d>.7);a.look=()=>at(F,0,.4,2)}
      else if(ph==='hold'&&(k.dropT||0)<1.65){const h=lerp(.52,.92,ss(1.05,1.6,k.dropT||0));const d=G(m,at(F,0,0,FRONT+1.12),PI,{rate:6,max:2.6});jack(J,F,1,m,a,h,dt,d>.6);a.look=()=>at(F,0,.3,2.6)}
      else if(ph==='hold'||ph==='go'){G(m,at(F,-2.05,0,FRONT+.75),PI*.80,{rate:4,max:2.8,back:true});pull(J,1,m,a,dt);a.look=face}
      else{G(m,at(F,J.e*1.75,0,FRONT+.35),PI+J.e*.7,{max:1.4});relax(a,dt);both(a,null);jack(J,F,1,m,a,.52,dt,1);a.look=(a.t%17)<9?face:()=>at(F,-4,1.2,14)}}
    // ---- the man with the rear jack: beckons the car in, then lifts the tail
    {const m=c[5],a=m.a,z0=-BACK-1.10;
      if(ph==='in'||ph==='lift'||ph==='push'){G(m,at(F,0,0,z0-.55),0,{rate:5});J['jack-1']=.92;J['put-1']={p:at(F,0,0,-BACK-.45),yaw:PI};relax(a,dt);if(ph==='push'){set(a,1,null);set(a,0,'beckon',k.l>.8?beckon:palm)}else both(a,null);a.look=face}
      else if(ph==='svc'&&t<3.2){const h=lerp(.92,.52,ss(1.7,2.4,t)),d=G(m,at(F,0,0,z0+(h<.9?.05:0)),0,{rate:10,max:3});const u=ss(.2,1.2,t);jack(J,F,-1,m,a,h,dt,d>.7);if(u<1){J['put-1']={p:at(F,0,0,lerp(-BACK-.45,-BACK+.12,u)),yaw:PI};both(a,null)}a.look=()=>at(F,0,.4,-.2)}
      else if(ph==='hold'&&(k.dropT||0)<1.75){const h=lerp(.52,.92,ss(1.05,1.6,k.dropT||0)),d=G(m,at(F,0,0,z0),0,{rate:6,max:2.6});jack(J,F,-1,m,a,h,dt,d>.6);a.look=()=>at(F,0,.4,0)}
      else if(ph==='hold'||ph==='go'){G(m,at(F,0,0,z0-.55),0,{rate:6,back:true});J['jack-1']=.92;J['put-1']={p:at(F,0,0,-BACK-.45),yaw:PI};relax(a,dt);both(a,null);a.look=face}
      else{G(m,at(F,.85,0,z0+.1),-.35,{max:1.4});relax(a,dt);both(a,null);jack(J,F,-1,m,a,.52,dt,1);a.look=(a.t%15)<8?face:null}}
    // ---- the signal man
    {const m=c[6],a=m.a,post=at(F,-2.55,0,10.45),lane=()=>at(F,-26,1.0,15.5),t_=a.t;
      if(ph==='in'||ph==='lift'||ph==='push'&&k.l>4.5){const w=near<17||ph!=='in';G(m,w?at(P,2.35,0,FRONT+1.5):at(F,2.4,0,9.4),w?P.yaw+PI-.35:-.9,{max:4,rate:3});relax(a,dt);a.look=face;if(ph==='in'&&near>1.6){set(a,1,null);set(a,0,'wave',near>4?beckon:palm)}else if(ph==='lift'&&k.pT<.9){both(a,'halt',palm)}else both(a,null)}
      else if(ph==='hold'){G(m,post,PI,{rate:6});relax(a,dt);set(a,1,null);set(a,0,'halt',palm);a.look=(t_%3.4)<2.3?lane:face}
      else if(ph==='go'){G(m,post,PI+.25,{rate:6});relax(a,dt);set(a,0,null);if(k.path&&k.l<k.path.l0+13)set(a,1,'sweep',sweep);else set(a,1,null);a.look=face}
      else{G(m,post,PI-.5,{max:2.4});relax(a,dt);both(a,(t_+m.n)%22<13?'hips':null,(t_+m.n)%22<13?POSE.hips:null);a.look=(t_%9)<5?lane:face}}
  };
  return{begin,step}}
