// The mechanics of a race for cars: they come out of the garage when their car is called in, change a nose or mend a wheel, send the driver off,
// and push the cars back into the garages after qualifying. race.js and pitstop.js decide when and where (k.stop, k.rail === 'push'); here they get bodies, the same people as the marshals.
import {CS} from './carclass.js';import * as THREE from 'three/webgpu';
import {Crew,loadBody,SK,hq,hold,POSE,hangq,SD} from './ceremony.js';
import {Man} from './marshals.js';import {strollers} from './paddocklife.js';import {PIT} from './surface.js';import {track as T} from './track.js';import {STOPS} from './tyrestop.js';import {tyreCrew} from './pittyres.js';import {kartColours} from './livery.js';
import {BIG,WORK} from './pitwall.js';
import {LIFT} from './pitstop.js';
import {FRONT,BACK} from './pittyres.js';
// ---- from here: pitbay.js, with names of its own
const {MEN,NEAR,bayCrew,lift,phase,urgent}=(()=>{
// Qualifying, in and in front of the garage: seven people per car. One jack man lifts the nose when the car stands, four push it back into its garage while he steers with the jack,
// a second jack man lifts the tail inside. There the four change the wheels when another run comes (karts.tyres, js/pittyres.js), otherwise they check the pressures.
// The seventh is the signal man: he brings the car in, later stands in front of the garage, looks down the lane and shows hold or go.
// Nothing here decides anything: race.js, pitstop.js and pitwall.js do (k.rail, k.stage, k.pT, k.svc, k.dropT, k.wall.go, k.away).


const M4=THREE.Matrix4,PI=Math.PI,v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const NEAR=90,MEN=7,UP=.055,TIP=.024;
// what happens to a car just now: null (nothing to do), 'in', 'lift', 'push', 'svc', 'stand', 'hold', 'go'
const phase=(k,race)=>{if(!race.live||!race.qs||k.bay==null)return null;if(k.rail==='push')return k.stage==='parked'?(k.svc&&k.svc.t<WORK+(k.svc.change?Math.max(...k.svc.corner)+1:7)?'svc':'stand'):k.pT<LIFT?'lift':'push';if(k.rail==='in')return k.spot&&k.spot.l-k.l<34?'in':null;if(k.rail==='out')return k.away?(k.path&&k.l<k.path.l0+16?'go':null):k.wall?.go?'hold':'stand';return null};
// how high the car stands on its jacks, and how far the nose alone is lifted; also for cars nobody looks at
const lift=(k,ph,o)=>{const s=k.svc;if(!ph||ph==='in'||ph==='go'){o.up=o.tip=0;return}
  if(ph==='lift'||ph==='push'){o.up=0;o.tip=TIP*ss(.85,1.6,k.pT);return}
  if(ph==='hold'){o.up=UP*(1-ss(1.05,1.6,k.dropT||0));o.tip=0;return}
  const e=s&&k.rail==='push'?ss(1.7,2.5,s.t):1;o.up=UP*e;o.tip=TIP*(1-e)};
const urgent={in:3,lift:4,push:4,svc:3.5,stand:1,hold:3.2,go:3};
function bayCrew({S,at,grab,bar,go,down,relax,both,set,POSE,SK,hangq,TC,karts}){
  const frame=(x,z,yaw)=>({yaw,m:new M4().makeRotationY(yaw).setPosition(x,S.h(x,z),z)}),code=k=>k.ty?.key||'M';
  const palm=(b,h)=>({p:v3(h*.20,1.50,.44),curl:.05,el:.3,q:hangq(SK[h>0?0:1],[0,1,.1],[0,0,1]),fq:2.4});
  const beckon=(b,h,q)=>{const e=.5+.5*Math.sin(q*5.4);return{p:v3(h*.30,lerp(1.22,1.50,e),lerp(.42,.20,e)),curl:.15,el:.3,q:hangq(SK[h>0?0:1],[0,lerp(.35,1,e),lerp(.9,-.1,e)],[0,lerp(1,.1,e),-1]),fq:3}};
  const sweep=(b,h,q)=>{const e=ss(0,.5,q%1.1);return{p:v3(h*lerp(.18,.64,e),1.32,lerp(.45,.05,e)),curl:.08,el:.3,q:hangq(SK[h>0?0:1],[h*.8,.1,.5],[0,.2,-1]),fq:3.4}};
  const tyre=(k,ph)=>({phase:'in',t:-1,corner:k.svc?.corner||[7,7,7,7],from:code(k),to:code(k)});
  const begin=(J,k,race,ph)=>{const x=PIT.bayX(k.bay),g=k.spot?.box&&k.push?PIT.at(k.push.A,k.push.L,{}):null;J.F=frame(x,-90.8,0);J.P0=g?frame(g.x,g.z,g.h):null;J.at=null;J.e=k.bay%2?1:-1;J.jy={1:0,'-1':0};J.put1=J['put-1']=null;J.snap=2;J.out=0;
    J.set=false;const Q=race.qs,more=ph==='svc'?k.svc.change:(ph==='in'||ph==='lift'||ph==='push')&&BIG&&race.wet<.5&&Q.end-race.t>150&&!k.wall?.over;if(more){J.sv=tyre(k);J.set=true;TC.begin(J,k)}};
  // a jack held by its man, in the frame G: he stands at z0 behind the handle. h: height of the handle, .92 up, .52 pressed down
  const jack=(J,G,e,m,a,h,dt,free)=>{const z=e>0?FRONT-.10:-BACK+.12,th=(.92-h)*.55,hy=.88*Math.cos(th)-.81*Math.sin(th),hz=.88*Math.sin(th)+.81*Math.cos(th);J['jack'+e]=h;J['put'+e]={p:at(G,0,0,z),yaw:G.yaw+(e>0?0:PI)};
    if(free)return;down(a,.28+(.92-h)*.9,.05,dt);both(a,'_jack',grab(G,s=>at(G,s*e*-.19,hy,z+e*hz),[0,-.35,-.95*e],[0,-.9,-.2*e],{curl:.9,fit:bar(G,hy,z+e*hz)}))};
  // the jack goes with its man
  const pull=(J,e,m,a,dt)=>{const s=Math.sin(m.yaw),c=Math.cos(m.yaw),x=m.x+s*1.20,z=m.z+c*1.20,G={yaw:m.yaw,m:new M4().makeRotationY(m.yaw).setPosition(x,S.h(x,z),z)};J['jack'+e]=.92;J['put'+e]={p:at(G,0,0,0),yaw:m.yaw+PI};down(a,.16,0,dt);both(a,'_jack',grab(G,h=>at(G,h*.19,.88,-.81),[0,-.35,.95],[0,-.9,.2],{curl:.9,fit:bar(G,.88,-.81)}))};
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
return{MEN,NEAR,bayCrew,lift,phase,urgent}})();
// ---- end of pitbay.js
const V=THREE.Vector3,M4=THREE.Matrix4,Qt=THREE.Quaternion,PI=Math.PI,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>a-2*PI*Math.round(a/(2*PI)),v3=(x=0,y=0,z=0)=>new V(x,y,z),Y=v3(0,1,0),X=v3(1,0,0);
const TYRES=STOPS,PER=4,POOL=28,NZ=3.42; // people per car, people in all, middle of the front wing seen from the rear axle
const NAT=['GBR','DEU','ITA','ESP','FRA','POL','NLD','AUT','BRA','IND','SEN','JPN'];
export async function buildPitCrew({scene,world:W,karts}){const root=new THREE.Group();scene.add(root);const B=await loadBody(),crew=new Crew(B,root,POOL),S={karts,h:(x,z)=>W.h(x,z),walls:[]};
  const men=Array.from({length:POOL},(_,i)=>{const m=new Man(S,crew.add({seed:i*29+11,cap:true,scale:1}));m.a.scale=[1,.97,1.03,.985,1.02,.955,1.01,.99,1.035,.965,1.005,.98][i%12];m.a.hs=1/m.a.scale;m.n=i;return m});
  const jobs=new Map(),eye=v3(),fr=new THREE.Frustum(),PM=new M4(),sph=new THREE.Sphere(v3(),2.4),o_={};let last=null,busy=false,TC=null;const ST=strollers(W),FREE=8,LOOK=['#e9e6dc','#1f3a5f','#7a2417','#3d4a3a','#c9b48a','#22252b','#8a8f93','#5b2333'];
  const reset=()=>{for(const m of men){m.free();m.go=null}jobs.clear();karts.spare?.clear();karts.tyres?.clear();TC?.reset();for(const p of[...crew.parts,...crew.heads.parts])p.m.visible=false;busy=false};
  const set=(a,q,name,f)=>{const c=a.mode[q];if(c?.name===name){if(f)c.f=f;return}if(!f)delete a.mode[q];else a.mode[q]={name,f,t0:a.t};a.arm[q].b=0},both=(a,n,f)=>{set(a,0,n,f);set(a,1,n,f)};
  // the place of the car while it stands: matrix from its axes (left, up, forward from the rear axle) to the world
  const frame=(l,lat,A)=>{const o=PIT.at(A,l,o_),s=Math.sin(o.h),c=Math.cos(o.h),x=o.x+c*lat,z=o.z-s*lat;return{yaw:o.h,m:new M4().makeRotationY(o.h).setPosition(x,S.h(x,z),z)}};
  const at=(F,x,y,z)=>v3(x,y,z).applyMatrix4(F.m);
  // a hand on a point of the car: f where the fingers point, p which way the palm looks, both in the car's axes
  // f: where the fingers point, p: where the palm looks, both may differ by hand; o.fit(a, s) -> the surface the fingers close on (SD in ceremony.js)
  const bar=(F,y,z)=>b=>SD.tube(b.toLocal(at(F,-.27,y,z)),b.toLocal(at(F,.27,y,z)),.020/b.scale);   // the handle of a jack
  const grab=(F,g,f,p,o={})=>(a,s)=>{const j=SK[s>0?0:1],yw=wrap(F.yaw-a.yaw),V_=e=>v3(...(typeof e==='function'?e(s):e)).applyAxisAngle(Y,yw),q=hq(j,V_(f),V_(p)),P=g(s);return{q,p:hold(j,q,a.toLocal(P)),curl:.7,thumb:.5,el:.35,lock:1,abs:1,...o,fit:o.fit?o.fit(a,s):null}};
  const dress=(m,d,k)=>{const g=k&&k.bay!=null&&W.garageTeams?.[k.bay>>1],key=(d.uid||d.last)+(g?g[1]+g[2]:'')+(TYRES&&k?.stop?'h':'');if(m.team===key)return;m.team=key;const c=g?[g[1],g[2]]:kartColours(d)||['#c8102e','#ffffff'],dk=m.n%3===0;crew.dress(m.a,{team:d.gear?.level>0?{gear:{...d.gear,col:[c[0],c[1]||'#ffffff',d.gear.col?.[2]||'#ffffff']}}:null,seed:m.n*29+11,top:c[0],leg:dk?'#1c1e23':'#25282e',accent:c[1]||'#ffffff',badge:'CREW',gloves:1,cap:true,capA:m.n%2?c[0]:'#17191d',capB:c[1]||'#ffffff',nation:NAT[m.n%12],helmet:!!TYRES&&!!k?.stop});m.helm=!!TYRES&&!!k?.stop};
  const take=(k,n)=>{const f=men.filter(m=>!m.used).sort((a,b)=>(a.go?1:0)-(b.go?1:0));if(f.length<n)return null;const c=f.slice(0,n);c.forEach(m=>{m.used=k;m.go=null;dress(m,k.drv,k);m.a.mode={};m.a.look=null;m.a.busy=false});return c};
  const drop=J=>{for(const m of J.c){m.free();m.a.bow=m.a.crouch=0}jobs.delete(J.id);karts.tyres?.delete(J.id);karts.spare?.delete(J.id);if(J.kind!=='bay')karts.K[J.id].up=karts.K[J.id].tip=0};
  const go=(m,p,yaw,dt,o={})=>{const d=Math.hypot(p.x-m.x,p.z-m.z);if(d>22)m.put(p.x,p.z,yaw);m.follow(p.x,p.z,d>.4&&!o.back?Math.atan2(p.x-m.x,p.z-m.z):yaw,o.v||0,dt,o.max||3.4,o.rate||(d>1.4?3.4:9),false);return d};
  const relax=(a,dt)=>{a.bow*=Math.exp(-dt*5);a.crouch*=Math.exp(-dt*5);a.lean*=Math.exp(-dt*5);for(const q of[0,1])if(a.mode[q]&&a.mode[q].name[0]==='_')delete a.mode[q]};
  const down=(a,bow,cr,dt)=>{const e=1-Math.exp(-dt*5);a.bow=lerp(a.bow,bow,e);a.crouch=lerp(a.crouch,cr,e)};
  // the new nose on its way: u = 0 on the car, 1 in the door of the garage; in the car's axes
  const nosePath=(u,M=new M4())=>{const f=ss(0,.35,u),s=ss(.22,1,u);return M.makeRotationY(-.35*s).setPosition(3.9*s-Math.sin(-.35*s)*NZ*1,.40*ss(.02,.25,u),1.05*f-1.3*s+(1-Math.cos(.35*s))*NZ)};

  // ---- a stop: nose or wheel
  function stop(J,k,dt){const c=J.c,F=J.F,s=k.stop,ph=s?s.phase:'out',t=s?.t||0,len=s?.len||1,p=ph==='in'?-1:ph==='work'?t/len:2,nose=J.part==='nose';J.dt+=dt;
    const side=J.side,wz=J.rear?0:CS.wb,wx=J.rear?CS.tr/2-.03:CS.tf/2-.03,HELD=[];
    if(nose){ // where the nose is just now, and who holds it
      const had=J.old,u=p<0?(had?0:1):had?(p<.10?0:p<.38?ss(.10,.38,p):p<.46?1:p<.74?1-ss(.46,.74,p):0):p<.06?1:p<.5?1-ss(.06,.5,p):0;J.u=u;if(p>=(had?.42:-9))J.fresh=true;
      const M=nosePath(u);if(ph!=='out'&&(!had||p>=0)&&p<=1)karts.spare.set(k.id,{nose:M,whole:J.fresh||!had});else karts.spare.delete(k.id);
      J.N=q=>v3(...q).applyMatrix4(M).applyMatrix4(F.m);J.Ny=-.35*ss(.22,1,u)}
    c.forEach((m,i)=>{const a=m.a;let d;
      if(ph==='out'){const q=at(F,6.2+(i%2)*1.1,0,(i-1.5)*1.0);d=go(m,q,F.yaw+PI/2,dt);relax(a,dt);both(a,null);a.look=J.out<2?()=>v3(k.x,k.y+.5,k.z):null;return}
      if(i<2&&nose){const w=i?-1:1,fit=J.u<.04,q=J.N([w*1.16,0,NZ+.02]),yw=F.yaw+J.Ny-w*PI/2,near=p<0&&J.old;
        if(near){const e=at(F,w>0?2.3:2.9,0,4.4+i*.9);d=go(m,e,F.yaw-PI/2,dt);relax(a,dt);both(a,null);a.look=()=>v3(k.x,k.y+.5,k.z);return}
        if(p>.955){d=go(m,at(F,w>0?2.0:1.75,0,w>0?4.3:5.4),F.yaw+PI,dt);relax(a,dt);set(a,0,null);set(a,1,null);if(d<.6)both(a,'_up',null);a.look=()=>v3(k.x,k.y+.6,k.z);return}
        if(fit&&p>(J.old?.76:.52)&&p<=1){ // down on one side each: the fasteners behind the wing
          d=go(m,at(F,w*.98,0,3.02),F.yaw-w*PI/2,dt,{rate:10});if(d<.45){down(a,.95,.42,dt);const wob=Math.sin(a.t*13+i)*.018;both(a,'_fix',grab(F,h=>at(F,w*(.20+(h*w>0?.05:0)),.36+wob*(h>0?1:-1),2.92+(h>0?.10:-.10)*w),[-w*.8,-.35,.2],[-w*.4,-.8,0],{curl:.8}));a.look=()=>at(F,0,.35,2.95)}else relax(a,dt);return}
        d=go(m,q,yw,dt,{rate:12,max:3.8,back:true});const hy=J.N([0,.16,NZ]).y-F.m.elements[13],e=cl((hy-.12)/.5,0,1);down(a,lerp(1.02,.55,e),lerp(.44,.16,e),dt);if(d<.5)both(a,'_hold',grab({yaw:F.yaw+J.Ny},h=>J.N([w*.80,.10,NZ+(h*w>0?-.20:.16)]),[-w*.95,-.1,0],[0,1,0],{curl:.75,el:.25}));a.look=()=>J.N([0,.2,NZ-.4]);return}
      if(i<2){const w=side; // the wheel: one with the gun, one with his hands on it
        if(p<0||p>.95){d=go(m,at(F,p<0?w*(1.9+i*.5):w>0?2.1+i*.5:2.2+i*.4,0,p<0?wz+(i?-.7:.7):4.4+i),F.yaw-w*PI/2,dt);relax(a,dt);both(a,null);a.look=()=>v3(k.x,k.y+.4,k.z);return}
        d=go(m,at(F,w*(wx+.72),0,wz+(i?-.36:.34)),F.yaw-w*PI/2+(i?.22:-.22)*w,dt,{rate:10});if(d<.45){down(a,1.0,.46,dt);const gun=!i&&(p<.22||p>.74),wob=gun?Math.sin(a.t*70)*.004:Math.sin(a.t*7+i)*.03,push=p>.3&&p<.65?Math.sin(a.t*3.1)*.05:0;
          both(a,gun?'_gun':'_whl',gun?grab(F,h=>at(F,w*(wx+.30+(h>0?0:.09)),.30+wob+(h>0?.01:-.05),wz+(h>0?.0:.02)),[-w*.95,-.1,.1],[0,-.5,-.8],{curl:.9}):grab(F,h=>at(F,w*(wx+.08+push),.29+(h*w>0?.17:-.02)+wob*(h>0?1:-1),wz+(h>0?.24:-.24)*-w),[-w*.7,-.1,0],[0,0,(h=>h)(0)||-.2],{curl:.55}));a.look=()=>at(F,w*wx,.3,wz)}else relax(a,dt);return}
      if(i===2){ // wheel work: the jack at the nose. Nose work: hands on the roll hoop, keeps the car from rolling
        if(!nose&&!J.rear){const wk=p>=0&&p<.95;d=go(m,at(F,wk?0:p<0?1.9:2.0,0,wk?4.55:5.2),F.yaw+PI,dt);if(wk&&d<.4){const pump=p<.10?Math.sin(a.t*8)*.5+.5:0;down(a,.75+pump*.2,.10,dt);both(a,'_jack',grab(F,h=>at(F,h*-.16,.86-pump*.22,4.30),[0,-.3,-.95],[0,-.9,-.2],{curl:.9,fit:bar(F,.86-pump*.22,4.30)}));a.look=()=>at(F,side*.5,.3,2.8)}else{relax(a,dt);both(a,null);a.look=()=>v3(k.x,k.y+.5,k.z)}return}
        const wk=p>=0&&p<.95;d=go(m,at(F,wk?.98:2.2,0,wk?.55:-.4),F.yaw-PI/2,dt);if(wk&&d<.4){down(a,.35,.05,dt);set(a,0,'_top',grab(F,()=>at(F,.24,.93,.42),[-.8,-.2,.2],[-.2,-1,0],{curl:.3}));set(a,1,'_top',grab(F,()=>at(F,.30,.72,.86),[-.8,-.3,.3],[-.2,-1,0],{curl:.3}));a.look=()=>at(F,0,.4,3.2)}else{relax(a,dt);both(a,null);a.look=()=>v3(k.x,k.y+.5,k.z)}return}
      // the one who brings the car in and sends it off: in front on the garage side, never in its way
      d=go(m,at(F,1.72,0,p<0||p>=1?5.6:5.2),F.yaw+PI,dt);relax(a,dt);a.look=()=>v3(k.x,k.y+.75,k.z);if(p<0){const n=Math.hypot(k.x-F.m.elements[12],k.z-F.m.elements[14]);both(a,n>5?'wave':'stop',n>5?POSE.wave:(b,h)=>({p:v3(h*.24,1.46,.44),curl:.05,el:.3,q:hangq(SK[h>0?0:1],[0,1,.1],[0,0,1]),fq:2.4}))}
      else if(p<.95){set(a,0,'halt',(b,h)=>({p:v3(h*.20,1.50,.44),curl:.05,el:.3,q:hangq(SK[h>0?0:1],[0,1,.1],[0,0,1]),fq:2.2}));set(a,1,null)}else{set(a,1,null);set(a,0,'sweep',(b,h,q)=>{const e=ss(0,.5,q%1.1);return{p:v3(h*lerp(.22,.62,e),1.30,lerp(.45,.05,e)),curl:.08,el:.3,q:hangq(SK[h>0?0:1],[h*.8,.1,.5],[0,.2,-1]),fq:3.4}})}});
    if(!nose&&!J.rear)karts.K[k.id].up=p<0||p>1?0:.055*ss(.04,.12,p)*(1-ss(.90,.95,p))}

  // nobody in the pits: up to eight of them walk about the paddock, half in team clothes, half guests
  const wear=m=>{const i=(m.n*5+(Math.random()*14|0))%14,g=m.n%2?null:W.garageTeams?.[i],s=(Math.random()*9999)|0;m.team='';crew.dress(m.a,g?{team:typeof g[0]==='string'?{gear:{level:2,team:g[0],col:[g[1],g[2],'#ffffff'],sponsor:[]}}:null,seed:s,top:g[1],leg:'#1c1e23',accent:g[2],badge:'CREW',cap:s%3>0,capA:g[1],capB:g[2]}:{seed:s,top:LOOK[s%8],leg:['#22252b','#2c3a52','#6b5f4a'][s%3],accent:LOOK[(s>>3)%8],cap:s%4===0,capA:LOOK[(s>>4)%8],capB:'#f0efe6'})};
  const walk=(dt,race)=>{const on=ST.near(eye)&&!(race.live&&eye.z>-90),fresh=on&&!men.some(m=>m.go);let n=0;men.forEach((m,i)=>{if(m.used||i>=FREE)return;if(!on){m.go=null;return}if(!m.go){m.a.mode={};m.a.look=null;if(!ST.start(m,eye,fresh))return;wear(m)}relax(m.a,dt);if(dt>0)ST.step(m,eye,dt);if(m.go)n++});return n};
  karts.spare=new Map();karts.tyres=new Map();TC=tyreCrew({root,karts,S,at,grab,go,down,relax,both,set,POSE,SK,hangq,SD});const BC=bayCrew({root,karts,S,at,grab,bar,go,down,relax,both,set,POSE,SK,hangq,TC});
  // whose garage has people in it: the car on the screen first, then where something happens, then the nearest
  const bays=(race,dt,focus)=>{const L=[];for(const k of race.karts){const ph=phase(k,race),o=karts.K[k.id];if(!o)continue;let J=jobs.get(k.id);if(ph||J?.kind==='bay')lift(k,ph,o);if(!J&&!ph||J&&J.kind!=='bay')continue;const d=Math.hypot(k.x-eye.x,k.z-eye.z);if(J&&!ph){J.out+=dt;if(J.out>5||d>NEAR+20){drop(J);continue}}if(d<NEAR+(J?15:0)||k===focus)L.push([(k===focus?-300:0)+d-(urgent[ph]||0)*14-(J?6:0),k,ph,J])}
    L.sort((a,b)=>a[0]-b[0]);const S_=new Set(L.slice(0,POOL/MEN|0).map(q=>q[1].id));for(const J of[...jobs.values()])if(J.kind==='bay'&&!S_.has(J.id))drop(J);
    for(const[,k,ph,J0]of L){if(!S_.has(k.id))continue;let J=J0;if(!J){if(!ph||ph==='go')continue;const c=take(k,MEN);if(!c)continue;J={id:k.id,k,kind:'bay',c,dt:0,out:0};jobs.set(k.id,J);BC.begin(J,k,race,ph)}J.k=k;BC.step(J,k,dt,race,ph||'go')}};
  return{root,men,crew,jobs,n:0,
    update(dt,race,camera,focus){if(race!==last){for(const o of karts.K)o.up=o.tip=0;if(busy||last===null)reset();last=race}if(!race)return;eye.copy(camera.position);
      if(race.live)bays(race,dt,focus);else for(const J of[...jobs.values()])if(J.kind==='bay')drop(J);
      for(const k of race.karts){let J=jobs.get(k.id);if(J?.kind==='bay')continue;const s=k.stop;
        if(!J&&TYRES&&s&&s.why==='tyres'&&s.box&&s.phase!=='go'){const c=take(k,7);if(!c)continue;const F=frame(s.box.l,s.box.lat,PIT.thru);J={id:k.id,k,kind:'tyres',c,F,dt:0,out:0};jobs.set(k.id,J);TC.begin(J,k)}
        if(!J&&s&&s.why==='repair'&&s.box&&(s.phase!=='go')){const c=take(k,PER);if(!c)continue;const F=frame(s.box.l,s.box.lat,PIT.thru),D=k.dmg||{},side=Math.max(...(D.punc||[0]))>.3?D.punc.indexOf(Math.max(...D.punc))%2?-1:1:(D.steer||0)<0?-1:1;J={id:k.id,k,kind:'stop',c,F,part:s.part==='nose'?'nose':'wheel',old:!D.cone,side,rear:s.part==='wing'||s.part!=='nose'&&(Math.max(...(D.punc||[0]))>.3?Math.max(D.punc[2],D.punc[3])>=Math.max(D.punc[0],D.punc[1]):(D.axle||0)>Math.abs(D.steer||0)),dt:0,out:0,u:1};jobs.set(k.id,J);c.forEach((m,i)=>{const p=at(F,6.6+(i%2)*1.2,0,(i-1.5)*1.1);m.put(p.x,p.z,F.yaw-PI/2)})}
        if(!J)continue;J.k=k;if(J.kind==='tyres'){if(!s||s.phase==='go'&&k.l>s.box.l+4)J.out+=dt;TC.step(J,k,dt);if(J.out>6)drop(J)}else if(J.kind==='stop'){if(!s||s.phase==='go'&&s.box&&k.l>s.box.l+4)J.out+=dt;stop(J,J.out>0&&s?{...k,stop:null}:k,dt);if(J.out>7)drop(J)}}
      const nw=walk(dt,race);busy=jobs.size>0||nw>0;if(!busy){if(this.n){TC?.props(jobs,men,eye);for(const p of[...crew.parts,...crew.heads.parts])p.m.visible=false;this.n=0}return}crew.load();
      PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fr.setFromProjectionMatrix(PM,camera.coordinateSystem);const tan=Math.tan(camera.fov*PI/360);
      for(const m of men){const a=m.a;if(!m.used&&!m.go){a.on=false;continue}sph.center.set(m.x,S.h(m.x,m.z)+.9,m.z);const see=fr.intersectsSphere(sph)&&eye.distanceTo(sph.center)*tan<40;if(see&&!a.on){a.on=true;const md=a.mode;a.place(m.x,m.z,m.yaw);a.mode=md;a.hipY=0;a.v=0;a.fresh=1;a.arm.forEach(q=>{q.q0=0;q.init=false});for(let i=0;i<3;i++)a.update(.02)}else if(!see)a.on=false}
      if(dt>0)crew.update(Math.min(dt,.1));TC?.props(jobs,men,eye);this.n=crew.list(eye,tan,4)},
    warm(on){for(const p of[...crew.parts,...crew.heads.parts]){p.m.visible=on;p.g.instanceCount=on?1:0}TC?.warm(on)}}}
