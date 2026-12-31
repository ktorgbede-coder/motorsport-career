// Walking worked out from measured human gait (locomotion.js, MIT, Margin Systems, see build/CREDITS.md) on the people of this game.
// natural(actor) gives an Actor (js/ceremony.js) a second pair of legs: they follow where the actor goes and hand over a pose for pelvis, trunk, legs and arms.
import * as THREE from 'three/webgpu';
import {Locomotion} from './locomotion.js';import {describe} from './rig.js';
const Y=new THREE.Vector3(0,1,0),Qt=THREE.Quaternion,v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function legs(SK,PEL){const J=SK[0],BODY=describe({thigh:J.k1,calf:J.k2l,ankle:J.ank.y,hip:[Math.abs(J.hip.x),J.hip.y-PEL.y,0],ball:[.03,J.ball.z-J.ank.z],broad:3,
  rear:[[-.064,.030],[-.056,.018],[-.035,.003],[-.02,0],[.06,.001],[.10,.001]],front:[[-.009,-.030],[0,-.030],[.045,-.030],[.072,-.024],[.084,-.010]]});
return function natural(a,style={}){
  const L=new Locomotion(BODY,{style}),R=new Qt(),X={w:0,pel:v3(),qp:new Qt(),qb:new Qt(),qc:new Qt(),an:[v3(),v3()],fQ:[new Qt(),new Qt()],tQ:[new Qt(),new Qt()],ry:[0,0],kn:[v3(),v3()],pu:0,hand:[v3(),v3()]};let on=false,last=0;
  let px=0,pz=0,pt=-9,dir=0,clear=1;
  // steps and stairs, crouching, bending over: the older legs do that better, they take over and give back afterwards
  const edge=(b,g)=>{const s=Math.sin(dir),c=Math.cos(dir),y=b.ground(b.pos.x,b.pos.z);let l=y;for(let i=1;i<6;i++){const q=b.ground(b.pos.x+s*i*.12,b.pos.z+c*i*.12);if(Math.abs(q-l)>.035)return true;l=q}l=y;for(let i=1;i<4;i++){const q=b.ground(b.pos.x-s*i*.12,b.pos.z-c*i*.12);if(Math.abs(q-l)>.035)return true;l=q}return false};
  a.nat=(b,h)=>{if(h<=0)return null;const k=b.scale,e=b.ext,dx=b.pos.x-px,dz=b.pos.z-pz,d=Math.hypot(dx,dz);px=b.pos.x;pz=b.pos.z;
    if(b.t-pt>.3||d>1.2){on=false;X.w=0;clear=1;pt=b.t;dir=e?e.dir:b.yaw;return null}pt=b.t;if(d>.004)dir=Math.atan2(dx,dz);else if(e)dir=e.dir;
    const go=b.v>.12||on&&L.active,no=b.crouch>.05||(b.bow||0)>.05||b.hop||b.sitting||edge(b);
    clear=no?0:clear+h;if(!on){if(!go||clear<.4)return null;L.reset(b.pos.x/k,b.pos.z/k,b.yaw);on=true;last=0;X.w=0}
    const P=L.update(Math.min(h,.1),{x:b.pos.x/k,z:b.pos.z/k,yaw:b.yaw,vx:Math.sin(dir)*b.v/k,vz:Math.cos(dir)*b.v/k}),W=P.world;
    last=go?0:last+h;const keep=last<.7&&!no;X.w+=((keep?1:0)-X.w)*(1-Math.exp(-h*(no?11:keep?12:5)));if(!keep&&(last>1.6||X.w<.02)){on=false;X.w=0;return null}
    R.setFromAxisAngle(Y,-b.yaw);const loc=(o,q)=>o.copy(R).multiply(q),lp=(o,p)=>o.set(p.x*k-b.root.x,p.y*k,p.z*k-b.root.z).applyQuaternion(R).divideScalar(k),lift=(x,z)=>(b.ground(x*k,z*k)-b.root.y)/k;
    lp(X.pel,P.position);loc(X.qp,W.hips);loc(X.qb,W.spine);loc(X.qc,W.chest);
    ['L','R'].forEach((id,i)=>{const g=L.legs[i];lp(X.an[i],g.ankle);X.an[i].y+=lift(g.ankle.x,g.ankle.z);loc(X.fQ[i],W['foot'+id]);X.kn[i].set(0,0,1).applyQuaternion(loc(new Qt(),W['thigh'+id]));loc(X.tQ[i],W['toe'+id]);const f=v3(0,0,1).applyQuaternion(X.tQ[i]);X.ry[i]=Math.atan2(f.x,f.z);
      // our own feet are kept where these stand, so that standing still goes on without a jump
      if(no)return;const F=b.f[i];F.p.set(g.ankle.x*k,0,g.ankle.z*k);F.y=b.ground(F.p.x,F.p.z);F.yaw=b.yaw+X.ry[i];F.sw=0;F.th=0});
    X.arm=(q,sh)=>{const id=q?'R':'L',j=SK[q];return X.hand[q].copy(sh).add(v3(0,-j.l1,0).applyQuaternion(loc(new Qt(),W['upper'+id]))).add(v3(0,-j.l2,0).applyQuaternion(loc(new Qt(),W['lower'+id])))};
    return X};
  return L}

}
