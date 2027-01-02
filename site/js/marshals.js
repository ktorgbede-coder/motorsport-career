// After a retirement: the driver climbs out and goes behind the barrier, two marshals bring the kart in under a yellow flag.
// race.js decides where everybody is and when (k.rec); here they get bodies, from the same rig as the podium (ceremony.js).
import * as THREE from 'three/webgpu';
import {Fn,attribute,positionPrevious,normalLocal,positionLocal,vec3,mix} from 'three/tsl';
import {Crew,loadBody,SK,NB,hq,hold,hangq,POSE} from './ceremony.js';
import {SW,SA} from './driver.js';import {CGZ} from './physics.js';import {POSTS} from './surface.js';import {current} from './tracks.js';import {BOARD,MOUNT} from './scooter.js';import {track as T,HALF} from './track.js';import {U} from './world.js';
const V=THREE.Vector3,Qt=THREE.Quaternion,PI=Math.PI,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>a-2*PI*Math.round(a/(2*PI)),v3=(x=0,y=0,z=0)=>new V(x,y,z),Y=v3(0,1,0);
const Eu=new THREE.Euler(0,0,0,'YXZ'),qe=(x,y,z)=>new Qt().setFromEuler(Eu.set(x,y,z,'YXZ'));
// smooth curve through keys [t, ...values]: flat where two neighbours are equal, never beyond them
export const curve=K=>{const n=K.length,m=K[0].length-1,D=K.map(()=>new Float64Array(m));for(let e=0;e<m;e++){const d=[];for(let i=0;i<n-1;i++)d.push((K[i+1][e+1]-K[i][e+1])/(K[i+1][0]-K[i][0]));for(let i=1;i<n-1;i++)D[i][e]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i])}
  return t=>{if(t<=K[0][0])return K[0].slice(1);if(t>=K[n-1][0])return K[n-1].slice(1);let i=0;while(t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,a=(1+2*u)*(1-u)**2,b=u*(1-u)**2*h,c=u*u*(3-2*u),d=u*u*(u-1)*h;return Array.from({length:m},(_,e)=>a*K[i][e+1]+b*D[i][e]+c*K[i+1][e+1]+d*D[i+1][e])}};
const HX=.95; // the driver ends up this far beside the middle of the kart (see Recovery in race.js)
// ---------------------------------------------------------------- climbing out: seconds, then values; x counts towards the side he leaves by
const CL={pel:curve([[0,0,.155,.30],[.12,0,.155,.30],[.45,0,.175,.31],[.95,.0,.42,.44],[1.4,.05,.73,.60],[1.8,.16,.86,.62],[2.2,.52,.82,.56],[2.6,.84,.89,.48],[3,HX,.93,.445]]),
  // lean of pelvis, belly, chest, and leaning to the side
  rot:curve([[0,-.50,-.42,-.34,0],[.08,-.50,-.42,-.32,0],[.45,-.18,.06,.24,0],[.95,.38,.68,.86,.02],[1.4,.30,.52,.62,.05],[1.8,.12,.26,.36,.12],[2.2,.12,.24,.32,-.05],[2.6,.05,.10,.14,-.02],[3,.02,.03,.03,0]]),
  // ankles: both feet come back on to the floor, then one after the other goes over the side pod. last value: pitch of the foot, minus is toes up
  near:curve([[0,.165,.145,1.065,-.85],[.12,.165,.17,1.03,-.7],[.50,.15,.125,.76,0],[1.42,.15,.125,.76,.0],[1.58,.24,.30,.72,.55],[1.86,.62,.50,.60,.35],[2.05,.95,.27,.48,.05],[2.18,1.065,.085,.43,0],[3,1.065,.085,.43,0]]),
  far:curve([[0,-.165,.145,1.065,-.85],[.2,-.165,.17,1.02,-.7],[.60,-.13,.125,.70,0],[2.16,-.13,.125,.70,0],[2.30,-.02,.32,.70,.75],[2.52,.40,.52,.62,.55],[2.74,.76,.26,.48,.1],[2.86,.835,.085,.43,0],[3,.835,.085,.43,0]])};
const SEAT=[SK[0],SK[1]].map(j=>v3(j.s*.158,.472,.50)); // grips on the steering wheel, as in driver.js
const POLE=.92,NX=10,NYF=8,FW=.72,FH=.56,NF=4; // the flag: pole, cloth cells, cloth size, how many at once

export class Man{ // one person on the scene: follows a point given by the race, with a body that cannot walk through tyres
  constructor(S,a){this.S=S;this.a=a;a.ground=S.h;this.free()}
  free(){this.a.on=false;this.hide=this.carry=false;this.used=null;this.over=null;this.seat=null;this.v=0;this.a.sc=null}
  // appear here
  put(x,z,yaw){const a=this.a;this.x=x;this.z=z;this.yaw=this.dir=yaw;this.v=0;this.over=null;a.ext=null;a.free=null;a.place(x,z,yaw);a.hipY=0;a.ext={x,z,yaw,dir:yaw,v:0,rem:0};a.fresh=1;a.phase=0;a.hop=null;for(const k of['lean','twist','crouch','arch','bow','smile','nod','side','shove','jump'])a[k]=0;a.arm.forEach(q=>{q.q0=0;q.init=false;q.b=0});return this}
  // go after the target; rate says how tightly
  follow(tx,tz,ty,tv,dt,vmax=3.6,rate=9,solid=true){if(this.over)return this.cross(tx,tz,dt);if(dt<=0)return;const dx=tx-this.x,dz=tz-this.z,d=Math.hypot(dx,dz);let st=Math.min(d*(1-Math.exp(-dt*rate)),vmax*dt);
    if(solid&&d>.05&&this.S.walls.length){const w=this.S.wallAhead(this.x,this.z,dx/d,dz/d);if(w&&(dx*w.nx+dz*w.nz)>w.s1+.1){if(w.s0<=(w.hw>.9?.74:.52)){this.start(w);return this.cross(tx,tz,dt)}}
      else if(w){const c=(w.hw>.9?.72:.50)-w.s0,g=(dx*w.nx+dz*w.nz)/d;if(c>0)st=0;else st=Math.min(st,-c/Math.max(.05,g)+.001)}} // the race's point walks through the tyres: wait in front until it is on the other side
    this.x+=d?dx/d*st:0;this.z+=d?dz/d*st:0;const v=st/dt;this.v+=(v-this.v)*(1-Math.exp(-dt*11));if(this.v<.04)this.v=0;const mv=d>.02?Math.atan2(dx,dz):this.dir;if(v>.12)this.dir+=wrap(mv-this.dir)*(1-Math.exp(-dt*12));
    this.yaw+=wrap(ty-this.yaw)*(1-Math.exp(-dt*8));Object.assign(this.a.ext,{x:this.x,z:this.z,yaw:this.yaw,dir:this.dir,v:this.v,rem:d+tv*.9})}
  // ---- over a wall of tyres: a foot on top, the body over it, down on the other side. Everything hangs on s, the way across, so the same moves serve somebody who carries a kart
  start(w,carry){const a=this.a,f=a.f,n=v3(w.nx,0,w.nz),c=Math.cos(a.yaw),q=Math.sin(a.yaw),side=c*n.x-q*n.z; // side: how far to his left the wall lies
    const lead=Math.abs(side)>.5?(side>0?0:1):a.phase>.2&&a.phase<.7?1:0,o=v3(this.x,0,this.z),lt=v3(n.z,0,-n.x),wide=.13*(1-Math.abs(side)*.8);
    w.s0=Math.max(w.s0,.12);w.s1=Math.max(w.s1,w.s0+.30);
    this.over={...w,n,o,lt,s:0,lead,carry,wide,from:f.map(g=>Math.min(w.s0-.10,v3(g.p.x-o.x,0,g.p.z-o.z).dot(n))),lat:f.map(g=>v3(g.p.x-o.x,0,g.p.z-o.z).dot(lt)),deep:w.s1-w.s0>.95,yn:Math.atan2(n.x,n.z)};// a run at an angle leaves the feet far apart: they are gathered under the body first, one after the other
    {const O=this.over;O.off=[0,1].map(i=>{const p=Math.max(O.from[i],Math.min(-.24,O.s0-.12)),l=cl(O.lat[i],-.19,.19),q=[O.from[i]-p,O.lat[i]-l];O.from[i]=p;O.lat[i]=l;return q});if(Math.abs(O.lat[0]-O.lat[1])<.12){const m=(O.lat[0]+O.lat[1])/2,g=O.lat[0]>=O.lat[1]?1:-1,c=cl(m,-.13,.13);[0,1].forEach(i=>{const l=c+(i?-g:g)*.06;O.off[i][1]+=O.lat[i]-l;O.lat[i]=l})}}
    {const O=this.over,tp=s=>this.S.top(o.x+n.x*s,o.z+n.z*s);O.h1=O.h2=O.hw;O.f0=O.s0;O.f1=O.s1;O.sf=O.lead?1:-1;
      if(O.hw>.9){O.sit=!carry;const b=this.S.block(o.x,o.z,n.x,n.z);if(b){O.f0=Math.max(.14,b-.31);O.f1=O.f0+.62;let te=-1,ts=-1;for(let s=O.s0;s<=O.s1+.01;s+=.05){const y=tp(s);if(s<O.f0-.04&&y>0&&y<.9)te=s;if(s>O.f1+.04&&y>0&&y<.9&&ts<0)ts=s}O.pre=te>=0&&O.s0<O.f0-.35;O.post=ts>=0&&O.s1>O.f1+.35;if(!O.pre)O.s0=O.f0;if(!O.post)O.s1=O.f1;O.t0=O.pre?cl((O.s0+te)/2,O.f0-.74,O.f0-.36):0;O.t1=O.post?cl((ts+O.s1)/2,O.f1+.36,O.f1+.74):0;if(O.deep){O.h1=O.pre?.68:O.hw;O.h2=O.post?.68:O.hw}}else O.sit=false}O.deep=O.s1-O.s0>.95}this.v=.5;a.free=(b,h)=>this.climb(b,h);a.ext.v=0;a.mode={};
    if(!carry)a.mode.both={t0:a.t,f:(b,s)=>{const O=this.over;if(!O)return null;if(O.sit)return this.sitHand(b,s,O);const r=O.s-O.s0,g=ss(-.50,-.28,r)*(1-ss(-.08,.15,r)),j=SK[s>0?0:1];if(g<.03)return{p:v3(s*.27,.97,.15),curl:.4,el:.1,chest:1,fq:2.4};const top=this.S.h(O.o.x+O.n.x*(O.s0+.12),O.o.z+O.n.z*(O.s0+.12))+O.hw,pt=v3(O.o.x+O.n.x*(O.s0+.10)+O.lt.x*s*.30*this.flip(),top+.02,O.o.z+O.n.z*(O.s0+.10)+O.lt.z*s*.30*this.flip()),k=hq(j,v3(-s*.25,-.1,1),v3(0,-1,0));return{q:k,p:hold(j,k,b.toLocal(pt)),curl:.12,thumb:.1,el:.55,lock:g>.5?1:0,abs:1,fq:3}}}}
  flip(){return 1}
  gather(i){const O=this.over,q=O.off[i],d=Math.hypot(...q),a=i===O.lead?.07:0,t=cl((O.s-a)/.09,0,1),e=1-t*t*(3-2*t);return[q[0]*e,q[1]*e,d>.02?Math.sin(PI*t)*Math.min(.12,d*.4):0]}
  cross(tx,tz,dt){const O=this.over,a=this.a,end=O.s1+.58;if(O.carry){O.s=(tx-O.o.x)*O.n.x+(tz-O.o.z)*O.n.z;this.x=tx;this.z=tz}else{const w=Math.min(1,.35+.65*ss(0,.25,O.s)),up=O.hw>.9?.48:.62;this.v=up*w;O.s+=this.v*dt;this.x=O.o.x+O.n.x*O.s;this.z=O.o.z+O.n.z*O.s;const r=O.s-O.f0,D=O.f1-O.f0,yt=O.sit?O.yn+O.sf*1.3*ss(-.42,-.18,r)*(1-ss(D+.12,D+.5,r)):O.yn;this.yaw+=wrap(yt-this.yaw)*(1-Math.exp(-dt*7))}
    Object.assign(a.ext,{x:this.x,z:this.z,yaw:this.yaw,dir:O.yn,v:0,rem:0});
    if(O.s>=end||O.s<-.6){a.free=null;delete a.mode.both;const S=this.S;a.f.forEach((f,i)=>{const p=O.feet[i];f.p.set(p.x,0,p.z);f.y=S.h(p.x,p.z);f.yaw=this.yaw+(i?-.1:.1);f.sw=0;f.th=0});this.dir=O.yn;this.v=O.carry?this.v:.5;a.phase=O.lead?.45:.95;this.over=null}}
  // ---- over a wall as high as the hips: side on to it, hands on top, one leg over, a moment astride, the other leg after it, and down on the far side
  sitHand(b,s,O){const r=O.s-O.f0,D=O.f1-O.f0,g=ss(-.42,-.22,r)*(1-ss(D+.05,D+.25,r)),j=SK[s>0?0:1];if(g<.03)return{p:v3(s*.27,.97,.15),curl:.4,el:.1,chest:1,fq:2.4};
    const q=O.f0+cl(r+.02,.16,D-.10)-(s*O.sf)*.13,l=O.sf*.34,X=O.o.x+O.n.x*q+O.lt.x*l,Z=O.o.z+O.n.z*q+O.lt.z*l,k=hq(j,v3(-s*.2,-.15,1),v3(0,-1,0));return{q:k,p:hold(j,k,b.toLocal(v3(X,this.S.h(X,Z)+O.hw+.02,Z))),curl:.12,thumb:.1,el:.5,lock:g>.5?1:0,abs:1,fq:3}}
  sit(a,h){const O=this.over,S=this.S,{f0:s0,f1:s1,hw,s,pre,post}=O,r=s-s0,D=s1-s0,E1=O.s1-s0,f=O.sf,T_=.70,at=(p,l)=>({x:O.o.x+O.n.x*p+O.lt.x*l,z:O.o.z+O.n.z*p+O.lt.z*l}),c0=pre?-.40:Math.max(-.34,.02-s0),up=hw+.17,feet=[],an=[],lp=p=>a.toLocal(p);
    for(const i of[0,1]){const L=i===O.lead,l0=O.lat[i],w0=l0>=O.lat[1-i]?.11:-.11,p0=O.from[i],b0=.02-s0,near_=!pre&&!L&&s0>.5&&p0<s0-.40, // still a step away: the other foot comes up to the wall first
        // tyres in front of it: up on them first; tyres behind it: down on to them, then to the ground
        on=pre?(L?[[b0,p0,0,l0],[b0+.14,O.s0-.02,T_+.16,lerp(l0,w0,.5)],[b0+.27,O.t0,T_,w0]]:[[b0+.32,p0,0,l0],[b0+.48,O.s0-.02,T_+.18,lerp(l0,w0,.5)],[b0+.64,O.t0+.02,T_,w0]]):near_?[[b0+.05,p0,0,l0],[(b0-.17)/2,(p0+s0-.28)/2,.10,(l0+w0)/2],[-.22,s0-.28,0,w0]]:[],g0=pre?[O.t0+(L?0:.02),T_,w0]:near_?[s0-.28,0,w0]:[p0,0,l0],hang=pre?[O.t0+.04,T_,w0]:[s0-.16,hw-.72,f*.04],
        off=post?(L?[[D+.17,O.t1,T_,f*.04],[E1-.32,O.t1,T_,f*.04],[E1-.14,O.s1+.02,T_+.14,0],[E1+.10,O.s1+.32,0,-f*.06],[E1+.34,O.s1+.32,0,-f*.06],[E1+.46,O.s1+.46,.10,-f*.08],[E1+.57,O.s1+.64,0,-f*.10]]:[[D+.21,O.t1+.06,T_,f*.14],[E1-.02,O.t1+.06,T_,f*.14],[E1+.14,O.s1+.06,T_+.12,f*.12],[E1+.34,O.s1+.42,0,f*.10]])
          :L?[[D+.17,s1+.24,0,f*.02],[D+.33,s1+.24,0,f*.02],[D+.45,s1+.46,.12,0],[D+.56,s1+.66,0,-f*.10]]:[[D+.21,s1+.34,0,f*.14]],dn=post?T_+.10:0;
      const K=[...on,...(L?[[c0,...g0],[c0+.17,s0-.10,Math.max(hw*.62,g0[1]+.12),f*.26],[c0+.32,s0+.20,hw+.20,f*.36],[c0+.46,s1-.02,hw+.17,f*.30],[c0+.62,s1+.15,Math.max(hw-.72,dn),f*.10],[D+.02,s1+.17,Math.max(hw-.76,dn),f*.06]]
        :[[c0+.18,...g0],[c0+.34,...hang],[Math.max(c0+.40,D-.36),...hang],[D-.24,s0-.10,Math.max(hw*.8,hang[1]+.1),f*.30],[D-.14,s0+.16,hw+.20,f*.38],[D-.05,s1-.02,hw+.17,f*.32],[D+.07,s1+.16,Math.max(hw-.55,dn),f*.16]]),...off];
      const v=curve(K)(r),e=this.gather(i),q=at(v[0]+e[0],v[2]+e[1]),y=v[1]+e[2]+S.h(q.x,q.z);feet[i]={x:q.x,z:q.z,y,th:v[1]>.03?.30:0,up:v[1]}}
    O.feet=feet;feet.forEach((q,i)=>{const F=a.f[i];F.p.set(q.x,0,q.z);F.y=q.y;F.yaw=a.yaw+(i?-.12:.12);F.sw=0;F.th=0});
    const bb=.02-s0,kn=curve([...(pre?[[bb-.01,.915],[bb+.14,.95],[bb+.30,1.12],[bb+.52,T_+.80],[c0+.02,T_+.86]]:[[c0-.1,.915],[c0+.06,.90]]),[c0+.32,up+.02],[c0+.44,up],[D-.30,up],[D-.14,up+.03],[D-.02,up],...(post?[[D+.19,T_+.72],[E1-.30,T_+.76],[E1-.06,T_+.62],[E1+.16,.93],[E1+.58,.915]]:[[D+.19,.87],[D+.36,.90],[D+.58,.915]])])(r)[0],ln=curve([[-.55,.05],[-.25,.34],[.06,.36],[.24,.22],[D-.14,.02],[D+.05,.24],[D+.25,.22],[D+.55,.06]])(r)[0],P=at(s,0),y0=a.hipY,yw=S.h(P.x,P.z)+kn,pel=lp(v3(P.x,y0?cl(yw,y0-2.4*h,y0+2.2*h):yw,P.z));
    return{w:ss(-.02,.12,s)*(1-ss(O.s1+.40,O.s1+.58,s)),pel,qp:qe(ln*.45,0,0),qb:qe(ln*.75,0,0),qc:qe(ln,0,0),an:feet.map(q=>{const p=lp(v3(q.x,q.y,q.z));p.y+=.085+Math.sin(q.th)*.10;return p}),fQ:feet.map((q,i)=>qe(q.th,(i?-.12:.12),0)),ry:[.25,-.25],pu:.5}}
  // where feet and hips are for the present s
  climb(a,h){if(this.over.sit)return this.sit(a,h);const O=this.over,S=this.S,g=(s,l)=>S.h(O.o.x+O.n.x*s+O.lt.x*l,O.o.z+O.n.z*s+O.lt.z*l),{s0,s1,hw,s}=O,W_=S1=>({x:O.o.x+O.n.x*S1[0]+O.lt.x*S1[1],z:O.o.z+O.n.z*S1[0]+O.lt.z*S1[1]});
    const A=O.lead,top=O.deep?s0+.28:(s0+s1)/2,feet=[];
    for(const i of[0,1]){const L=i===A,side=(O.lat[i]>=O.lat[1-i]?1:-1)*O.wide; // [lift at, land at, to, height there]
      const st=L?[[s0-.52,s0-.16,top,O.h1],[s1+.06,s1+.52,s1+.62,0]]:O.deep?[[s0-.02,s1-.62,s1-.30,O.h2],[s1+.02,s1+.40,s1+.40,0]]:[[s0-.02,s1+.20,s1+.34,0]];if(!L&&O.deep)st[1]=[s1+.12,s1+.54,s1+.62,0];st[0][0]=Math.max(st[0][0],0);st[0][1]=Math.max(st[0][1],st[0][0]+.22);if(L&&O.deep)st[1]=[s1-.10,s1+.24,s1+.34,0];
      let p=O.from[i],y=0,l=O.lat[i],th=0;for(const[a0,a1,to,hy]of st){if(s<=a0)break;const t=cl((s-a0)/(a1-a0),0,1),e=t*t*(3-2*t),wall=Math.max(hy,y),clear=(p<s0&&to>s0||p<s1&&to>s1)?1:0,y0=y;const pk=(clear?Math.max(hw,wall):wall)+.16;
          y=t>=1?hy:lerp(y0,hy,ss(.15,.85,t))+(pk-Math.max(lerp(y0,hy,ss(.15,.85,t)),0))*Math.sin(PI*Math.pow(t,hy>y0?.75:hy<y0?1.0:1))**.8;if(hy<y0)y=t<.45?lerp(y0,pk,ss(0,.45,t)):lerp(pk,hy,ss(.45,1,t));else if(hy>y0)y=t<.6?lerp(y0,pk,ss(0,.6,t)):lerp(pk,hy,ss(.6,1,t));else if(t<1)y=lerp(y0,pk,Math.min(ss(0,.45,t),1-ss(.62,1,t)));
          p=lerp(p,to,hy>y0?ss(.25,1,t):e);l=lerp(l,side,e);th=t<1?Math.sin(PI*t)*.55*(1-t):0;if(t<1)break}
      const o=this.gather(i),q=W_([p+o[0],l+o[1]]);feet[i]={x:q.x,z:q.z,y:g(p+o[0],l+o[1])+y+o[2],th,up:y}}
    O.feet=feet;feet.forEach((q,i)=>{const f=a.f[i];f.p.set(q.x,0,q.z);f.y=q.y;f.yaw=a.yaw+(i?-.12:.12);f.sw=0;f.th=0});
    const r=s-s0,D_=s1-s0,b=g(s,0),stand=.915,on=O.h1+(O.h1>.9?.56:.60),of=O.h2+(O.h2>.9?.48:.52),ry=O.carry?wrap(a.yaw-O.yn):0,kn=curve([[-.55,stand],[-.28,stand-.03],[-.02,lerp(stand,on,.42)],[.22,on],[Math.max(.30,D_-.14),of],[Math.max(.40,D_+.02),lerp(stand,of,.42)],[Math.max(.52,D_+.18),stand-.04],[Math.max(.7,D_+.58),stand]]),ln=curve([[-.55,.05],[-.25,.34],[.10,.62],[D_*.6+.1,.46],[D_+.25,.22],[D_+.55,.06]]);
    const ln_=O.carry?a.bow*.9:ln(r)[0],lp=p=>a.toLocal(p),y0=a.hipY-.0,yw=b+kn(r)[0],pel=lp(v3(this.x-(O.carry?0:O.n.x*.06*Math.sin(cl(r+.4,0,1)*PI)),y0?cl(yw,y0-2.4*h,y0+1.9*h):yw,this.z-(O.carry?0:O.n.z*.06*Math.sin(cl(r+.4,0,1)*PI))));
    return{w:ss(-.02,.12,s)*(1-ss(s1+.40,s1+.58,s)),pel,qp:qe(ln_*.45,0,0),qb:qe(ln_*.75,0,0),qc:qe(ln_,0,0),an:feet.map(f=>{const q=lp(v3(f.x,f.y,f.z)),e=.085+Math.max(0,Math.sin(f.th))*.10;q.y+=e;return q}),fQ:feet.map((f,i)=>qe(f.th,(i?-.12:.12),0)),ry:[.25,-.25],pu:.5}}
  // ---- out of the kart. t runs from 0 to 3 as race.js counts it
  leave(k,t,s){const a=this.a,K=this.S.kart(k);if(!this.seat){const p=v3(HX*s,0,CGZ).applyMatrix4(K);this.put(p.x,p.z,k.yaw);const d=this.S.karts.rig.D[k.id];this.seat={s,w:d.wheel||0};a.sp.hp.set(.42);a.sp.hy.set(0);a.free=(b,h)=>this.out(b,k);
      const near=s>0?0:1;a.mode={both:{t0:a.t,f:(b,sd,_,dt,q)=>this.hands(b,sd,q,k)}};a.arm.forEach(q=>{q.b=1})}this.seat.t=t;a.crouch=0;
    if(t>1)a.look=null;a.nod=lerp(.45,0,ss(.1,1.1,t))}
  toK(k,p,a){return a.toLocal(p.applyMatrix4(this.S.kart(k)))}
  hands(a,sd,q,k){const t=this.seat.t,s=this.seat.s,j=SK[q],near=sd*s>0,K=p=>this.toK(k,p,a),pel=CL.pel(t),wheel=1-ss(.22,.34,t);
    if(t<.30){const p=SEAT[q].clone().sub(SW).applyAxisAngle(SA,this.seat.w).add(SW),h=hq(j,v3(-sd*.25,-.35,.9),v3(-sd*.55,-.35,-.6));return{q:h,p:hold(j,h,K(p)),curl:.85,thumb:.6,el:.45,lock:1,abs:1}}
    if(t<1.12){const p=v3(sd*.50,.262,.34),h=hq(j,v3(sd*.25,-.25,.9),v3(0,-1,-.1)),l=t>.52&&t<1.0;return{q:h,p:hold(j,h,K(p)),curl:.35,thumb:.3,el:.55,lock:l?1:0,abs:1,fq:3.2}}
    const e=ss(1.1,1.9,t),d=ss(2.2,3,t),p=v3(pel[0]*s+sd*lerp(.42,.27,d)+(near?.03:0)*s,pel[1]+lerp(.10,.0,d),pel[2]+lerp(.34,.05,d)-(near?0:.05));return{p:K(p),curl:.35,el:lerp(.55,.05,d),abs:1,fq:2.2}}
  out(a,k){const t=this.seat.t,s=this.seat.s,p=CL.pel(t),r=CL.rot(t),near=s>0?0:1,K=(x,y,z)=>this.toK(k,v3(x*s,y,z),a),an=[],fQ=[],ry=[];for(const i of[0,1]){const f=(i===near?CL.near:CL.far)(t),low=ss(.7,.85,f[0])*ss(.20,.085,f[1]);an[i]=K(f[0],f[1],f[2]);if(low>0){const w=a.toWorld(an[i]);an[i].y+=low*(this.S.h(w.x,w.z)+.085-w.y)}fQ[i]=qe(f[3],(i?-1:1)*.10,0);ry[i]=(i?-1:1)*lerp(.25,.7,ss(.05,.5,t))*(1-.8*ss(.7,1.5,t))}
    return{w:1-ss(2.62,2.98,t),pel:K(...p),qp:qe(r[0],0,-r[3]*s*.5),qb:qe(r[1],0,-r[3]*s*.8),qc:qe(r[2],0,-r[3]*s),an,fQ,ry,pu:2.2*(1-ss(.9,1.7,t))}}}

export async function buildMarshals({scene,world:W,A,karts}){const root=new THREE.Group();scene.add(root);const CAR=current.cls==='car',SC=CAR?await import('./scooter3d.js'):null,B=await loadBody(),ND=8,NC=8,NR=CAR?2:0,crew=new Crew(B,root,ND+NC+NR),S={karts,h:(x,z)=>W.h(x,z),walls:[]};
  // ---------------------------------------------------------------- what stands in the way: tyre walls and the higher foam blocks in front of some
  {const t=W.tyres||[];let m=t.length;while(m>1&&Math.hypot(t[m-1][0]-t[m-2][0],t[m-1][1]-t[m-2][1])>1.35)m--;if(m<t.length)m--;S.walls=t.map((p,i)=>{const n=T.nearest(p[0],p[1]);return{x:p[0],z:p[1],f:i>=m,tx:T.TX[n],tz:T.TZ[n],l:.8}});
    // foam blocks are as long as the gap between them and stand along their own line
    const L=S.walls;for(let i=m;i<L.length;i++){const w=L[i],q=[L[i-1],L[i+1]].filter(o=>o&&o.f&&Math.hypot(o.x-w.x,o.z-w.z)<3.4);if(!q.length)continue;let x=0,z=0,h=0;for(const o of q){let a=o.x-w.x,b=o.z-w.z;const d=Math.hypot(a,b),s=a*w.tx+b*w.tz<0?-1:1;x+=a/d*s;z+=b/d*s;h=Math.max(h,d/2)}const d=Math.hypot(x,z);w.nx_=[x/d,z/d];w.l=h+.06}for(const w of L)if(w.nx_)[w.tx,w.tz]=w.nx_}
  const G=new Map(),key=(x,z)=>Math.floor(x/2)*4096+Math.floor(z/2);for(const w of S.walls){const k=key(w.x,w.z);G.get(k)?.push(w)||G.set(k,[w])}
  const near=(x,z,f)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const L=G.get(key(x+a*2,z+b*2));if(L)for(const w of L)f(w)}};
  S.top=(x,z)=>{let y=0;near(x,z,w=>{const dx=x-w.x,dz=z-w.z;if(w.f){if(Math.abs(dx*w.tx+dz*w.tz)<w.l&&Math.abs(dx*w.tz-dz*w.tx)<.32)y=Math.max(y,1.13)}else if(dx*dx+dz*dz<.33*.33)y=Math.max(y,.68)});return y};
  // how far away the middle of the foam block on this line is
  S.block=(x,z,nx,nz)=>{let b=0,bd=1e9;near(x+nx*1.1,z+nz*1.1,w=>{if(!w.f)return;const dx=w.x-x,dz=w.z-z,s=dx*nx+dz*nz,l=Math.max(0,Math.abs(dx*w.tx+dz*w.tz-s*(nx*w.tx+nz*w.tz))-w.l),q=l*4+Math.abs(s-1.1)*.3;if(s>.05&&s<2.6&&l<.35&&q<bd){bd=q;const c=nx*w.tz-nz*w.tx,h=(dx*w.tz-dz*w.tx)/(Math.abs(c)>.3?c:1);b=h}});return b};
  // a wall within reach in the direction of travel, measured straight across it
  S.wallAhead=(x,z,ux,uz)=>{let b=null,bd=2;near(x,z,w=>{const dx=w.x-x,dz=w.z-z,f=dx*ux+dz*uz,l=Math.abs(dx*uz-dz*ux);if(f>-.1&&f<1.9&&l<(w.f?w.l+.1:.55)){const d=Math.hypot(dx,dz);if(d<bd){bd=d;b=w}}});if(!b)return null;let nx=b.tz,nz=-b.tx;if(nx*ux+nz*uz<0){nx=-nx;nz=-nz}if(nx*ux+nz*uz<.25)return null;return S.span(x,z,nx,nz)};
  S.span=(x,z,nx,nz)=>{let s0=-1,s1=0,hw=0;for(let s=0;s<3;s+=.05){let y=0;for(const l of[-.14,0,.14])y=Math.max(y,S.top(x+nx*s+nz*l,z+nz*s-nx*l));if(y>0){if(s0<0)s0=s;s1=s;hw=Math.max(hw,y)}else if(s0>=0&&s-s1>.55)break;else if(s0<0&&s>1.3)break}return s0<0?null:{nx,nz,s0,s1,hw,t:s0}};
  // ---------------------------------------------------------------- the kart in the world, with its lift
  const KM=new Map();let tick=0;S.kart=k=>{const c=KM.get(k.id);if(c&&c.t===tick)return c.m;const m=c?.m||new THREE.Matrix4(),q=new Qt().setFromEuler(Eu.set(-(k.pitch||0),k.yaw||0,k.roll||0,'YXZ'));m.compose(v3(k.x,k.y+(karts.K[k.id].up||0),k.z),q,v3(1,1,1));KM.set(k.id,{m,t:tick});return m};
  // ---------------------------------------------------------------- helmets
  const inst=(src,n)=>{const g=new THREE.BufferGeometry();for(const a in src.geometry.attributes)if(!src.geometry.attributes[a].isInstancedBufferAttribute)g.setAttribute(a,src.geometry.attributes[a]);g.setIndex(src.geometry.index);const o=new THREE.InstancedMesh(g,src.material,n);o.frustumCulled=false;o.receiveShadow=o.castShadow=true;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.visible=false;root.add(o);return o};
  const hel=inst(karts.S[0].helmet,ND),vis=inst(karts.S[0].head,ND+NR),kid=new THREE.InstancedBufferAttribute(new Float32Array(ND+NR),1);hel.geometry.setAttribute('kid',kid);vis.geometry.setAttribute('kid',kid);hel.count=vis.count=0;
  // ---------------------------------------------------------------- flags: a small cloth each, hung on a pole that a hand moves
  const CW=NX+1,CH=NYF+1,NP=CW*CH,PS=7,PR=[0,.02,.55,1],PN=PS*PR.length,VN=NF*(NP+PN),fp=new Float32Array(VN*3),fo=new Float32Array(VN*3),fn=new Float32Array(VN*3),fc=new Float32Array(VN),fi=[];
  for(let f=0;f<NF;f++){const o=f*(NP+PN);for(let j=0;j<NYF;j++)for(let i=0;i<NX;i++){const a=o+j*CW+i;fi.push(a,a+1,a+CW,a+1,a+CW+1,a+CW)}const p=o+NP;for(let i=0;i<PN;i++)fc[p+i]=1;for(let r=0;r<PR.length-1;r++)for(let i=0;i<PS;i++){const a=p+r*PS+i,b=p+r*PS+(i+1)%PS;fi.push(a,b,a+PS,b,b+PS,a+PS)}}
  const fg=new THREE.BufferGeometry(),dyn=(k,a,n)=>{const q=new THREE.BufferAttribute(a,n);q.setUsage(THREE.DynamicDrawUsage);fg.setAttribute(k,q);return q},qa=dyn('position',fp,3),qb=dyn('was',fo,3),qc=dyn('normal',fn,3);fg.setAttribute('pole',new THREE.BufferAttribute(fc,1));fg.setIndex(fi);
  const fm=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide,roughness:.72});fm.colorNode=mix(vec3(.92,.60,.0),vec3(.55,.42,.27),attribute('pole','float'));fm.emissiveNode=vec3(.08,.050,.0).mul(attribute('pole','float').oneMinus());fm.positionNode=Fn(()=>{positionPrevious.assign(attribute('was','vec3'));return positionLocal})();fm.positionNode.moves=true;const flagM=new THREE.Mesh(fg,fm);flagM.frustumCulled=false;flagM.castShadow=flagM.receiveShadow=true;flagM.visible=false;root.add(flagM);
  class Flag{constructor(i){this.i=i;this.on=false;this.p=new Float64Array(NP*3);this.q=new Float64Array(NP*3);this.b=v3();this.d=v3(0,1,0);this.roll=0;this.acc=0;this.t=i*7}
    pin(j){const s=POLE-.015-j/NYF*FH;return[this.b.x+this.d.x*s,this.b.y+this.d.y*s,this.b.z+this.d.z*s]}
    show(b,d){this.on=true;this.b.copy(b);this.d.copy(d);this.b0=b.clone();this.d0=d.clone();for(let j=0;j<CH;j++){const p=this.pin(j);for(let i=0;i<CW;i++){const k=(j*CW+i)*3;for(let e=0;e<3;e++)this.p[k+e]=this.q[k+e]=p[e]-(e===1?i/NX*FW*.8:0)+(e===0?i/NX*FW*.3:0)}}this.new=1}
    // b: foot of the pole, d: along it, furl 1 when it is rolled up
    step(b,d,furl,dt,wind){this.roll+=(furl-this.roll)*(1-Math.exp(-dt*3));const w=FW*lerp(1,.16,this.roll)/NX,hh=FH/NYF,n=Math.min(8,Math.max(1,Math.round(dt*120))),h=dt/n;if(dt<=0)return;const P=this.p,Q=this.q;
      for(let s=1;s<=n;s++){this.b.lerpVectors(this.b0,b,s/n);this.d.lerpVectors(this.d0,d,s/n).normalize();this.t+=h;const gx=wind.x*(1+.5*Math.sin(this.t*1.7)),gz=wind.z*(1+.5*Math.sin(this.t*1.3+2));
        for(let j=0;j<CH;j++)for(let i=1;i<CW;i++){const k=(j*CW+i)*3,l=k-3,m=((j<NYF?j+1:j-1)*CW+i)*3,sg=j<NYF?1:-1;
          // the air pushes against the face of the cloth
          const ax=P[k]-P[l],ay=P[k+1]-P[l+1],az=P[k+2]-P[l+2],bx=(P[m]-P[k])*sg,by=(P[m+1]-P[k+1])*sg,bz=(P[m+2]-P[k+2])*sg;let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
          const vx=(P[k]-Q[k])/h,vy=(P[k+1]-Q[k+1])/h,vz=(P[k+2]-Q[k+2])/h,fl=Math.sin(this.t*9+i*.9+j*.5)*.9*i/NX,rx=gx-vx,ry=-vy,rz=gz-vz,f=((rx*nx+ry*ny+rz*nz)*7+fl*Math.min(3,Math.hypot(rx,rz)))*(1-.8*this.roll),dr=.995-.02*this.roll;
          for(let e=0;e<3;e++){const x=P[k+e],a=e===0?f*nx+rx*.5:e===1?f*ny+ry*.5-9.81:f*nz+rz*.5;P[k+e]=x+cl((x-Q[k+e])*dr,-.12,.12)+a*h*h;Q[k+e]=x}}
        for(let it=0;it<5;it++){for(let j=0;j<CH;j++){const p=this.pin(j),k=j*CW*3;for(let e=0;e<3;e++)P[k+e]=p[e]}
          for(let j=1;j<CH;j++)for(let i=2;i<CW;i++){const a=(j*CW+i-2)*3,c=(j*CW+i)*3,x=P[c]-P[a],y=P[c+1]-P[a+1],z=P[c+2]-P[a+2],l=Math.hypot(x,y,z)||1e-6;if(l<w*1.75){const u=(l-w*1.75)/l*(i===2?.6:.3);P[c]-=x*u;P[c+1]-=y*u;P[c+2]-=z*u;if(i>2){P[a]+=x*u;P[a+1]+=y*u;P[a+2]+=z*u}}} // stiff enough not to crumple
          for(let i=1;i<CW;i++)for(let j=2;j<CH;j++){const a=((j-2)*CW+i)*3,c=(j*CW+i)*3,x=P[c]-P[a],y=P[c+1]-P[a+1],z=P[c+2]-P[a+2],l=Math.hypot(x,y,z)||1e-6;if(l<hh*1.8){const u=(l-hh*1.8)/l*.3;P[c]-=x*u;P[c+1]-=y*u;P[c+2]-=z*u;P[a]+=x*u;P[a+1]+=y*u;P[a+2]+=z*u}}
          const link=(a,c,L,fixA,loose)=>{const x=P[c]-P[a],y=P[c+1]-P[a+1],z=P[c+2]-P[a+2],l=Math.hypot(x,y,z)||1e-6;if(loose&&l<L)return;const u=(l-L)/l*(fixA?1:.5);P[c]-=x*u;P[c+1]-=y*u;P[c+2]-=z*u;if(!fixA){P[a]+=x*u;P[a+1]+=y*u;P[a+2]+=z*u}};
          for(let j=0;j<CH;j++)for(let i=1;i<CW;i++)link((j*CW+i-1)*3,(j*CW+i)*3,w,i===1);for(let j=1;j<CH;j++)for(let i=1;i<CW;i++)link(((j-1)*CW+i)*3,(j*CW+i)*3,hh,false);for(let j=1;j<CH;j++)for(let i=1;i<CW;i++){link(((j-1)*CW+i-1)*3,(j*CW+i)*3,Math.hypot(w,hh),i===1,1)}}}
      this.b0.copy(b);this.d0.copy(d)}
    write(){const o=this.i*(NP+PN),P=this.p;if(!this.on){fp.fill(0,o*3,(o+NP+PN)*3);fo.fill(0,o*3,(o+NP+PN)*3);return}const first=this.new;fo.set(fp.subarray(o*3,(o+NP+PN)*3),o*3);for(let i=0;i<NP*3;i++)fp[o*3+i]=P[i];
      for(let j=0;j<CH;j++)for(let i=0;i<CW;i++){const g=(a,b)=>(cl(b,0,NYF)*CW+cl(a,0,NX))*3,a=g(i+1,j),b=g(i-1,j),c=g(i,j+1),d=g(i,j-1),ax=P[a]-P[b],ay=P[a+1]-P[b+1],az=P[a+2]-P[b+2],bx=P[c]-P[d],by=P[c+1]-P[d+1],bz=P[c+2]-P[d+2];let x=-(ay*bz-az*by),y=-(az*bx-ax*bz),z=-(ax*by-ay*bx);const l=Math.hypot(x,y,z)||1,k=(o+j*CW+i)*3;fn[k]=x/l;fn[k+1]=y/l;fn[k+2]=z/l}
      const d=this.d0,x=v3(1,0,.01).cross(d).normalize(),z=x.clone().cross(d);let k=(o+NP)*3;for(const r of PR)for(let i=0;i<PS;i++){const a=i/PS*2*PI,c=Math.cos(a),s=Math.sin(a),R=(r===0||r===1)&&false?0:.0105-.003*r;const nx=x.x*c+z.x*s,ny=x.y*c+z.y*s,nz=x.z*c+z.z*s;fp[k]=this.b0.x+d.x*r*POLE+nx*R;fp[k+1]=this.b0.y+d.y*r*POLE+ny*R;fp[k+2]=this.b0.z+d.z*r*POLE+nz*R;fn[k++]=nx;fn[k++]=ny;fn[k++]=nz}
      if(first){this.new=0;fo.set(fp.subarray(o*3,(o+NP+PN)*3),o*3)}}}
  const flags=[0,1,2].map(i=>new Flag(i));
  // ---------------------------------------------------------------- the people who stand at the posts anyway are part of baked meshes: fold them away while they are out
  const fixed=(W.marshals||[]).map(p=>({x:p[0],z:p[1],L:[],away:false})),pv=v3();if(fixed.length)scene.traverse(o=>{const g=o.isMesh&&o.geometry.attributes;if(!g||!g.an||!g.pc||!o.parent)return;const c=o.parent.position,p=g.position,by=fixed.map(()=>[]);for(let i=0;i<p.count;i++){const x=p.getX(i)+c.x,z=p.getZ(i)+c.z;for(let f=0;f<fixed.length;f++){const q=fixed[f];if(Math.hypot(x-q.x,z-q.z)<.62||Math.hypot(x-q.x-.9,z-q.z-.5)<.5)by[f].push(i)}}by.forEach((I,f)=>{if(I.length)fixed[f].L.push({p,I,keep:I.map(i=>[p.getX(i),p.getY(i),p.getZ(i)])})})});
  const fold=(f,away)=>{if(!f||f.away===away)return;f.away=away;for(const{p,I,keep}of f.L){I.forEach((i,n)=>away?p.setXYZ(i,keep[0][0],keep[0][1]-6,keep[0][2]):p.setXYZ(i,...keep[n]));p.needsUpdate=true}},post=i=>fixed.find(f=>Math.hypot(f.x-POSTS[i][0],f.z-POSTS[i][1])<1.5);

  // ================================================================ who does what
  const men=[];for(let i=0;i<ND+NC+NR;i++)men.push(new Man(S,crew.add({seed:i*13+5,cap:true,scale:1})));const Dv=men.slice(0,ND),Mr=men.slice(ND,ND+NC);
  const NAT=['ITA','IND','POL','SEN','ESP','GHA'];Mr.forEach((m,i)=>{m.a.scale=[1.0,.965,1.03,.98,1.015,.95][i];m.a.hs=1/m.a.scale;crew.dress(m.a,{seed:i*17+3,top:'#ff5a08',leg:'#ff5a08',accent:'#1b1c20',badge:'MARSHAL',bands:1,gloves:1,cap:true,capA:i%2?'#f2f2ee':'#ff5a08',capB:'#1b1c20',nation:NAT[i],hairStyle:i===3?1:0})});
  // one scooter for each side of the track, each with its marshal (js/scooter.js, js/scooter3d.js): the same overalls, and a plain riding helmet
  const scoot=[],VIS=35;/* a row of the helmet table no car uses: a smoked visor */for(let i=0;i<NR;i++){const m=men[ND+NC+i],u=new SC.Scooter(root,S.h),src=karts.S[0].helmet.geometry,g=new THREE.BufferGeometry();for(const a of['position','normal'])g.setAttribute(a,src.attributes[a]);g.setIndex(src.index);m.a.scale=[1.01,.975][i];m.a.hs=1/m.a.scale;crew.dress(m.a,{seed:i*31+71,top:'#ff5a08',leg:'#ff5a08',accent:'#1b1c20',badge:'MARSHAL',bands:1,gloves:1,cap:false,helmet:true,nation:NAT[i*2]});
    const h=new THREE.Mesh(g,SC.helmet());h.matrixAutoUpdate=false;h.frustumCulled=false;h.castShadow=h.receiveShadow=true;h.visible=false;root.add(h);scoot.push({m,u,h,k:null})}
  const P2={// arms that ceremony.js does not have. f: where the fingers point, p: which way the palm looks
    cross:(a,s,t)=>({p:v3(-s*.075,1.135+(s>0?.035:-.01),.225+(s>0?.035:0)),q:hangq(SK[s>0?0:1],[-s,.18,-.10],[0,-.05,-1]),curl:.35,thumb:.3,el:.55,fq:1.5}),
    head:(a,s)=>{const j=SK[s>0?0:1],q=hq(j,v3(-s*.35,.85,-.25),v3(-s,-.15,.0)),h=a.headLocal||v3(0,1.6,0);return{q,p:hold(j,q,h.clone().add(v3(s*.150,.055,-.02))),curl:.35,thumb:.2,el:.9,abs:1,fq:2.2}},
    fling:(a,s,t)=>({p:v3(s*(.44+.03*Math.sin(t*3)),1.16+.10*ss(0,.25,t)-.05*ss(.7,1.3,t),.30),curl:.1,el:.4,q:hangq(SK[s>0?0:1],[s*.7,.1,.7],[0,1,.2]),fq:2.8}),
    stop:(a,s,t)=>({p:v3(s*.30,1.50,.42),curl:.05,el:.3,q:hangq(SK[s>0?0:1],[0,1,.1],[0,0,1]),fq:2}),
    knee:(a,s)=>{const f=a.f[s>0?0:1],p=a.toLocal(v3(f.p.x,a.root.y+.56*a.scale,f.p.z));p.z+=.16;const j=SK[s>0?0:1],q=hq(j,v3(-s*.3,-.35,.8),v3(0,-1,-.3));return{q,p:hold(j,q,p),curl:.3,el:.7,abs:1,fq:2.4}}};
  const kp=(k,x,y,z)=>v3(x,y,z).applyMatrix4(S.kart(k)),grab=(k,x,y,z,f,p,o={})=>(a,s)=>{const j=SK[s>0?0:1],yw=wrap(k.yaw-a.yaw),q=hq(j,v3(...f).applyAxisAngle(Y,yw),v3(...p).applyAxisAngle(Y,yw));return{q,p:hold(j,q,a.toLocal(kp(k,x,y,z))),curl:.7,thumb:.5,el:.35,lock:1,abs:1,...o}};
  const set=(a,q,name,f)=>{const c=a.mode[q];if(c?.name===name)return;if(!f)delete a.mode[q];else a.mode[q]={name,f,t0:a.t};a.arm[q].b=Math.min(a.arm[q].b,.0+(c?.lock?0:0))},both=(a,n,f)=>{set(a,0,n,f);set(a,1,n,f)};
  let last=null,recs=new Map(),lits=new Map(),eye=v3(),fr=new THREE.Frustum(),PM=new THREE.Matrix4(),sph=new THREE.Sphere(v3(),2.6),busy=false;const IM=new THREE.Matrix4();
  const reset=()=>{for(const m of men)m.free();for(const f of flags){f.on=false;f.by=null}lits.clear();for(const f of fixed)fold(f,false);for(const o of karts.K){o.empty=false;o.up=0}recs.clear();hel.visible=vis.visible=flagM.visible=false;for(const p of[...crew.parts,...crew.heads.parts])p.m.visible=false;place();busy=false};
  const nextKart=(race,x,z)=>{let b=null,bd=3600;for(const k of race.karts){if(k.park||k.v<4)continue;const d=(k.x-x)**2+(k.z-z)**2;if(d<bd){bd=d;b=k}}return b};

  const vis_=(x,z)=>{sph.center.set(x,S.h(x,z)+.8,z);return fr.intersectsSphere(sph)&&eye.distanceTo(sph.center)<330};
  // ---- from the barrier to his team: js/whereabouts.js keeps the time. He walks along behind the barrier until nobody sees him, and turns up at his team's place when he can have got there: one body, so never two of him
  const inView=m=>{sph.center.set(m.x,S.h(m.x,m.z)+.9,m.z);return fr.intersectsSphere(sph)&&eye.distanceTo(sph.center)<190},stop=(x,z)=>T.dist(x,z)<HALF+2.6||(W.solids||[]).some(b=>x>b.x0-.6&&x<b.x1+.6&&z>b.z0-.6&&z<b.z1+.6);
  const bare=(o,k)=>{const a=o.m.a;o.m.hide=true;a.on=false;o.m.over=null;a.free=null;a.mode={};a.look=null;a.nod=0;crew.dress(a,{seed:k.id+40,drv:k.drv,helmet:false,cap:false,gloves:false});o.m.carry=true};
  function homeward(o,k,B,race,dt){const m=o.m,a=m.a;if(B.state==='free'){m.hide=true;return}
    if(B.state==='walk'){if(m.hide)return;const w=o.way||(()=>{const i=T.nearest(m.x,m.z),s=i*T.ds,d=(m.x-T.X[i])*T.TZ[i]-(m.z-T.Z[i])*T.TX[i],to=B.to||{x:0,z:-100},at=g=>T.pos(s+g*9,d,{}),n=[1,-1].map(g=>{const q=at(g);return[Math.hypot(q.x-to.x,q.z-to.z)+(stop(q.x,q.z)?500:0),g]}).sort((a,b)=>a[0]-b[0]);return o.way={s,d,g:n[0][1],l:0,q:{}}})();
      const q=T.pos(w.s+w.g*(w.l+1.2),w.d,{});if(!stop(q.x,q.z))w.l+=1.4*dt;T.pos(w.s+w.g*w.l,w.d,w.q);both(a,null);a.busy=false;const n=nextKart(race,m.x,m.z);a.look=n&&w.l%14>9?()=>v3(n.x,n.y+.5,n.z):null;const mv=Math.hypot(w.q.x-m.x,w.q.z-m.z);m.follow(w.q.x,w.q.z,mv>.1?Math.atan2(w.q.x-m.x,w.q.z-m.z):m.yaw,1.4,dt,1.9,5);
      if(!m.over&&(B.t-B.t0>4&&!inView(m)||w.l>60))bare(o,k);return}
    const P=B.to;if(!P){m.hide=true;return}if(!o.in){if(!m.hide)bare(o,k);o.in=1;m.hide=false;m.put(P.from[0],P.from[1],Math.atan2(P.x-P.from[0],P.z-P.from[1]));a.mode={0:{name:'helmet',f:POSE.helmet,t0:a.t}};a.busy=false;o.tx=P.from[0];o.tz=P.from[1]}
    {const dx=P.x-o.tx,dz=P.z-o.tz,d=Math.hypot(dx,dz),st=Math.min(d,1.35*dt);if(d>1e-3){o.tx+=dx/d*st;o.tz+=dz/d*st}const mv=Math.hypot(o.tx-m.x,o.tz-m.z);m.follow(o.tx,o.tz,d>.3?Math.atan2(dx,dz):P.yaw,d>.05?1.35:0,dt,1.9,5,false);
      if(d<.05&&mv<.2){o.wait2=(o.wait2||0)+dt;const c=Math.floor(o.wait2/11+k.id)%3;set(a,1,c===1?'hips':null,c===1?POSE.hips:null);const n=c===0?nextKart(race,m.x,m.z):null;a.look=n?()=>v3(n.x,n.y+.5,n.z):c===2?()=>v3(P.x+1.4,S.h(P.x,P.z)+1.5,P.z-.9):null}}}

  // ---- the driver of kart k
  function driver(o,k,race,dt){const r=k.rec,D=r.driver;if(r.phase==='sit')return;karts.K[k.id].empty=true;
    if(!o.m){let m=Dv.find(m=>!m.used);if(!m){const q=[...recs.values()].filter(e=>e.m&&e.k.rec.phase==='safe').sort((a,b)=>eye.distanceTo(b.m.a.pos)-eye.distanceTo(a.m.a.pos))[0];if(!q||eye.distanceTo(q.m.a.pos)<60&&r.phase==='safe')return;m=q.m;q.m=null;m.free()}
      m.used=k;o.m=m;crew.dress(m.a,{seed:k.id+40,drv:k.drv,helmet:true,cap:false,gloves:true});m.a.scale=.985;m.a.hs=1/.985;const st=k.drv.stats||{};o.hot=cl(((st.aggression??60)-50)/45,0,1);m.a.busy=true;m.a.nod=0;m.a.look=null;m.a.mode={};m.seat=null;if(r.phase!=='climb')m.put(D.x,D.z,D.yaw)}
    const m=o.m,a=m.a;if(o.seated&&!m.hide&&!o.off||r.ride?.on)if(lift(o,k,dt))return;if(o.off&&o.seated){m.hide=true;if(!r.back||r.back.state==='barrier')return}
    if(r.back&&r.back.state!=='barrier'){homeward(o,k,r.back,race,dt);return}
    if(r.phase==='climb'){m.leave(k,cl(r.t,0,3),o.side??=(r.hop?r.hop[0]*Math.cos(k.yaw)-r.hop[1]*Math.sin(k.yaw):r.side)>=0?1:-1);return}
    if(m.seat){m.seat=null;a.free=null;a.mode={};a.nod=0;a.t2=0;m.x=a.pos.x;m.z=a.pos.z;m.yaw=a.yaw;m.v=0}
    const away=Math.hypot(D.x-m.x,D.z-m.z);if(!m.over&&away>14)m.put(D.x,D.z,D.yaw);
    const yw=D.v>.2||m.v>.4&&away>.3?Math.atan2(D.x-m.x,D.z-m.z):D.yaw;m.follow(D.x,D.z,away>.25&&!m.over?yw:D.yaw,D.v,dt,away>1.2?3.3:3.6,away>1.2?3:9);const still=m.v<.15&&!m.over;
    // before the road or the grass is crossed: a look both ways
    const q=o.o||(o.o={});if(r.phase==='walk'){if(D.act==='look'||r.t<1.1){const w=Math.sin(r.t*3.1+(o.side||1));T.pos(k.b.dist+(w>-.2?-26:18),0,q);const lx=q.x,lz=q.z,ly=q.y+.6;a.look=()=>v3(lx,ly,lz);if(still&&r.t<.9&&o.hot>.55)both(a,'fling',P2.fling);else both(a,null)}else{both(a,null);const n=nextKart(race,m.x,m.z);a.look=n&&Math.hypot(n.x-m.x,n.z-m.z)<32?()=>v3(n.x,n.y+.6,n.z):null}}
    else{if(still){o.wait=(o.wait||0)+dt;const w=o.wait,hot=o.hot>.5;if(w>.4){if(hot&&w<3.4){both(a,'head',P2.head);a.nod=.10;a.busy=true}else if(hot&&w<4.6){both(a,'fling',P2.fling);a.nod=0}else{a.nod=.02;a.busy=false;const c=Math.floor((w+k.id*5)/19)%2;both(a,c?'cross':'hips',c?P2.cross:POSE.hips)}}}else if(!m.over)both(a,null);
      if((o.lt=(o.lt||0)-dt)<0){o.lt=.7+(k.id%5)*.12;const n=nextKart(race,m.x,m.z);o.see=n&&(o.wait||0)>3.2&&(k.id+Math.floor(race.t/9))%4?n:k}const n=o.see||k;a.look=()=>v3(n.x,n.y+.5,n.z)}}

  // ---- the marshal who comes for the driver of car k with the scooter. The race knows how far along the way he is; here the machine glides there
  const place=()=>{for(const s of scoot){s.m.free();s.m.a.sc=null;s.m.a.free=null;s.m.a.mode={};s.u.free();s.h.visible=false;s.k=null}};
  function ride(o,k,race,dt){const r=k.rec,q=r.ride;if(!q||!q.path||o.off)return;const s=scoot[r.side>0?0:1];if(s.k!==k){if(q.st==='done'||s.k&&!s.end)return;karts.paints?.row(VIS,0,[.05,.055,.065,.30]);karts.paints?.row(VIS,1,[.03,.03,.035,.12]);s.k=k;s.end=0;s.u.free();s.m.free();s.m.used=k;s.m.a.sc=null;s.m.a.mode={};s.m.hide=true;s.wait=0;s.shown=false}
    const u=s.u,m=s.m;if(q.path!==u.path||Math.abs(q.l-u.l)>4){u.path=q.path;u.l=q.l}else if(dt>0){u.l+=q.v*dt;u.l+=(q.l-u.l)*Math.min(1,dt*5)}
    const pt=SC.at(q.path,u.l,s.p||(s.p={})),d=o.seated?o.m?.a:null;u.l_=u.l;
    // comes into being where nobody looks, and goes the same way
    const seen=vis_(pt.x,pt.z);if(!s.shown&&(!seen||q.path.len-q.l<70||q.st!=='come'))s.shown=true;
    if(q.st==='done'){s.wait+=dt;if(!seen||s.wait>20)s.end=1}if(r.back?.state==='free'&&(!seen||q.st==='board'))s.end=1;if(s.end){o.off=1;s.k=null;s.m.free();s.u.free();if(o.m&&o.seated){bare(o,k);o.m.a.sc=null}return}
    const stop=q.st==='board'||q.st==='done'||q.v<.6&&(q.st==='come'?q.path.len-q.l<.5:q.l<.35),tb=q.st==='board'?q.t:q.st==='come'?0:9,sg=q.hand||1;
    u.set(pt,q.st==='board'?0:q.v,dt,stop?1:0,(q.st==='board'?ss(MOUNT+1.9,MOUNT+2.4,q.t):q.st==='come'?0:1),q.st==='board'?-sg*.055*ss(MOUNT+.7,MOUNT+1.5,q.t)*(1-ss(MOUNT+2.1,MOUNT+3,q.t)):0);m.hide=!s.shown;u.carry(m);u.rider(m);
    const a=m.a,D=r.driver;if(q.st==='come'&&q.path.len-q.l<28)a.look=()=>v3(D.x,S.h(D.x,D.z)+1.35,D.z);else if(q.st==='board'&&q.t<BOARD-1.4)a.look=()=>v3(D.x,S.h(D.x,D.z)+(q.t<MOUNT+1?1.5:1.2),D.z);
    else{const f=SC.at(q.path,Math.min(q.path.len,u.l+7+q.v*.9),s.f||(s.f={}));a.look=()=>v3(f.x,S.h(f.x,f.z)+.9,f.z)}a.nod=q.st==='board'&&q.t>BOARD-1.5&&q.t<BOARD-.9?.22*Math.sin((q.t-BOARD+1.5)/.6*PI):0}
  // the driver: goes up to the seat, swings his leg over, holds on. false: he is still on his own feet
  function lift(o,k,dt){const r=k.rec,q=r.ride,s=scoot[r.side>0?0:1];if(!q||!q.path||o.off||!o.m||s.k!==k||!(q.st==='board'||q.st==='go'||q.st==='done'))return false;const m=o.m,a=m.a,u=s.u,sg=q.hand||1;
    if(q.st==='board'&&q.t<MOUNT){const p=v3(SC.STAND[0]*sg,0,SC.STAND[1]).applyMatrix4(u.R),d=Math.hypot(p.x-m.x,p.z-m.z);both(a,null);a.busy=true;m.follow(p.x,p.z,u.yaw,0,dt,1.3,4.5,false);a.look=()=>v3(u.x,u.y+1.2,u.z);return true}
    if(!o.seated){o.seated=1;a.sc=null}u.carry(m);u.pillion(m,sg);u.pt=q.st==='board'?q.t-MOUNT:9;const t=u.pt;const f=SC.at(q.path,Math.min(q.path.len,u.l+9),o.f_||(o.f_={})),w=v3(f.x+Math.cos(u.yaw)*sg*2.2,S.h(f.x,f.z)+1.1,f.z-Math.sin(u.yaw)*sg*2.2);a.nod=0;a.look=t<1.9?()=>v3(.0,.85,-.42).applyMatrix4(u.R):()=>w;return true}

  const flagUp=o=>(b,s,t)=>{const f=Math.sin(t*5.0),j=SK[1],ph=f*1.05,P=v3(-Math.sin(ph)*.98,Math.cos(ph)*.85+.12,.30).normalize(),fg=v3(.15,0,1),z3=fg.clone().addScaledVector(P,-fg.dot(P)).normalize(),q=hq(j,z3,z3.clone().cross(P).multiplyScalar(j.flip>0?1:-1));o.P=P;return{q,p:v3(-.30-f*.24,1.42+.07*Math.cos(ph*2),.36),curl:.95,thumb:.8,el:.35,fq:4}},flagBy=o=>(b,s,t)=>{const j=SK[1],P=v3(.22,.90,.42).normalize(),fg=v3(.35,-.1,1),z3=fg.clone().addScaledVector(P,-fg.dot(P)).normalize(),q=hq(j,z3,z3.clone().cross(P).multiplyScalar(j.flip>0?1:-1));o.P=P;return{q,p:v3(-.27,1.06+.02*Math.sin(b.phase*4*PI),.26),curl:.95,thumb:.8,el:.2,fq:3}}; // the flag waved, and carried
  // ---- the two marshals of kart k
  function crewOf(o,k,race,dt){const r=k.rec,C=r.crew;if(r.work!=='done')o.dt=0;const there=o.c&&o.c.every((m,j)=>!m.over&&Math.hypot(m.x-C[j].x,m.z-C[j].z)<.4);if(!C.length||r.work==='done'&&(there||(o.dt+=dt)>30||!o.c)){if(o.c){for(const m of o.c)m.free();o.c=null;if(o.flag){o.flag.on=false;o.flag.by=null;o.flag=null}fold(o.post,false)}return}
    if(!o.c){const f=Mr.filter(m=>!m.used);if(f.length<2){const q=[...recs.values()].find(e=>e!==o&&e.c&&e.k.rec.work==='done');if(q)q.dt=99;return}o.c=f.slice(0,2);o.post=r.post>=0?post(r.post):null;fold(o.post,true);o.c.forEach((m,j)=>{m.used=k;m.put(C[j].x,C[j].z+(o.post&&j?.5:0),C[j].yaw);m.a.mode={};m.a.look=null;m.a.busy=false;m.wait=0});o.flag=flags.find(f=>!f.on&&!f.by)||null;if(o.flag)o.flag.by=o;o.new=1;o.furl=.0}
    const W_=r.work,lift=ss(0,1,r.kart.lift||0);
    if(W_==='lift'){if(!o.H){const E=r.exit;let y=0;for(let q=0;q<=1;q+=.04)for(const e of[-.6,0,.6])y=Math.max(y,S.top(lerp(E.bar[0],E.x,q)+Math.sin(k.yaw)*e,lerp(E.bar[1],E.z,q)+Math.cos(k.yaw)*e));o.H=Math.max(.55,y+.14)}{const L=o.c.every((m,j)=>m.over||m.at)?1:0;o.grip=cl((o.grip||0)+(L?dt/.7:0),0,1);karts.K[k.id].up=lift*o.H*ss(0,1,o.grip)}KM.delete(k.id)}else{karts.K[k.id].up=0;o.grip=0;for(const m of o.c)m.at=0}
    o.c.forEach((m,j)=>{const a=m.a,c=C[j],w=j?1:-1,act=c.act,back=r.rev,flagman=j===0;let tx=c.x,tz=c.z,ty=c.yaw,rate=9,vm=3.6,solid=true,hold_=null,via=false;a.short=1;a.ext.wide=.085;
      const away=Math.hypot(tx-m.x,tz-m.z);if(!m.over&&away>16){m.put(tx,tz,ty)}
      if(act==='push'&&W_==='push'){const p=back?kp(k,w*.56,0,1.22):kp(k,w*.36,0,-.42);tx=p.x;tz=p.z;ty=k.yaw+(back?PI-w*.18:w*-.12);hold_='push';solid=false;a.short=.86}
      else if(act==='lift'&&W_==='lift'){const p=kp(k,w*.98,0,CGZ-.10);tx=p.x;tz=p.z;ty=k.yaw-w*PI/2;hold_='lift';rate=12;a.short=.62;a.ext.wide=.13}
      else if(away>.35)ty=Math.atan2(tx-m.x,tz-m.z);
      // round the kart, not over it
      if(hold_&&!m.over){const q=v3(m.x,0,m.z).applyMatrix4(IM.copy(S.kart(k)).invert()),sd=Math.sign(q.x)||w;let g=null;const by=Math.abs(q.x)<.92&&q.z>-.34&&q.z<1.72;
        if(hold_==='push'&&!back){if(q.z>-.34)g=by?[sd*1.12,q.z-.25]:[sd*1.12,-.62]}else if(hold_==='push'){if(sd!==w&&q.z<1.75)g=by?[sd*1.12,q.z+.25]:[sd*1.12,1.95];else if(q.z<-.2&&Math.abs(q.x)<1)g=[w*1.12,-.45]}else if(q.z<-.2&&w*q.x<.85)g=[w*1.05,-.42];else if(q.z>1.5&&w*q.x<.85)g=[w*1.05,1.75]
        if(g){const p=kp(k,g[0],0,g[1]);tx=p.x;tz=p.z;ty=Math.atan2(tx-m.x,tz-m.z);rate=12;via=true}}
      if(hold_==='lift'){const E=r.exit,ux=E.x-E.bar[0],uz=E.z-E.bar[1],l=Math.hypot(ux,uz);if(!m.over&&r.p!==undefined&&r.kart.lift>=.98){const n=S.span(m.x,m.z,ux/l,uz/l);if(n&&n.s0<.52&&n.s0>.02&&(E.x-k.b.x)*ux/l+(E.z-k.b.z)*uz/l>n.s1+.05)m.start(n,true)}
        if(m.over?.carry){m.yaw+=wrap(ty-m.yaw)*(1-Math.exp(-dt*8));m.cross(tx,tz,dt)}else{m.over=null;a.free=null;m.follow(tx,tz,ty,.6,dt,3.6,rate,false)}}
      else{if(m.over?.carry){m.over=null;a.free=null}m.follow(tx,tz,ty,c.v,dt,W_==='home'||W_==='done'?2.4:away>1.5?3.7:3.5,away>1.5?3.2:rate,solid)}
      const d=via?9:Math.hypot(tx-m.x,tz-m.z);if(hold_==='lift'&&d<.25)m.at=1;
      // bodies and hands
      if(hold_==='push'&&d<.5){const y=.47;a.lean=0;a.bow=lerp(a.bow,back?1.2:1.2,1-Math.exp(-dt*5));a.crouch=lerp(a.crouch,.19,1-Math.exp(-dt*5));
        const inn=back?(w>0?1:0):(w>0?1:0),out=1-inn; // the hand nearer the middle of the kart
        if(back){const h=w>0?0:1;set(a,h,'pf',grab(k,w*.09,.50,.72,[-w*.5,-.35,-.75],[0,-.75,-.6]));set(a,1-h,'pp',P2.knee)}
        else{set(a,inn,'ps',grab(k,w*.115,.475,.005,[-w*.15,-.25,.95],[0,-.65,.7]));set(a,out,'pb',P2.knee)}
        a.look=()=>kp(k,0,.3,back?-1.5:2.8)}
      else if(hold_==='lift'&&(m.over||d<.3)){const hy=.115+karts.K[k.id].up-(m.over&&a.hipY?Math.max(0,a.hipY-S.h(m.x,m.z)-.84):0),t=Math.pow(cl((hy-.12)/.85,0,1),1.25);a.bow=lerp(a.bow,lerp(1.25,.10,t),1-Math.exp(-dt*7));a.crouch=lerp(a.crouch,lerp(.47,.03,t),1-Math.exp(-dt*7));
        for(const q of[0,1]){const s=q?-1:1,z=CGZ-.10+(w>0?s:-s)*.25;set(a,q,'l',grab(k,w*.655,.115,z,[-w*.95,-.12,0],[0,1,0],{curl:.75,el:.25}))}a.look=()=>kp(k,0,.3,CGZ)}
      else{if(!m.over)for(const q of[0,1])if(['l','ps','pf','pb','pp'].includes(a.mode[q]?.name))delete a.mode[q];a.bow*=Math.exp(-dt*5);a.crouch*=Math.exp(-dt*5);if(m.over)return;set(a,0,null);if(!flagman)set(a,1,null);
        if(act==='wave'&&d<.6){}else if(!flagman&&act==='look'&&d<.6){if(r.phase==='sit'||r.phase==='climb')set(a,0,'show',POSE.show);else set(a,0,null)}
        const n=act==='look'||act==='wave'?nextKart(race,m.x,m.z):null;if(act==='wave'){T.pos(k.b.dist-34,0,o.q||(o.q={}));const q=o.q;a.look=n&&((n.x-k.x)**2+(n.z-k.z)**2<1600)?()=>v3(n.x,n.y+.5,n.z):()=>v3(q.x,q.y+.6,q.z)}else if(act==='look')a.look=()=>v3(k.x,k.y+.4,k.z);else a.look=null}
      // the flag: shown while they come and wait, rolled up and stuck in the belt when both hands are needed
      if(flagman&&o.flag){const F=o.flag,belt=hold_||m.over||W_==='home'||W_==='done';o.belt=cl((o.belt||0)+(belt?dt:-dt)/.45,0,1);o.furl=belt?1:0;
        if(!belt){if(act==='wave'&&d<.6)set(a,1,'fw',o.fw??=flagUp(o));
          else set(a,1,'fc',o.fc??=flagBy(o))}
        else if(a.mode[1]?.name==='fw'||a.mode[1]?.name==='fc')set(a,1,null)}})}
  // ---- the two who clear away a piece (Litter in js/race.js): one waves the flag, the other one runs, bends down, carries
  const BP=v3(),BQ=new Qt();
  function litterOf(o,J,race,dt){const C=J.crew;if(!C.length)return;const done=J.work==='done';if(!done)o.dt=0;const there=o.c&&o.c.every((m,j)=>!m.over&&Math.hypot(m.x-C[j].x,m.z-C[j].z)<.4);
    if(done&&(!o.c||(o.dt+=dt)>28||there&&o.dt>1&&!o.c.some(inView))){letGo(o);return}
    if(!o.c){const f=Mr.filter(m=>!m.used);if(f.length<2)return;o.c=f.slice(0,2);o.post=J.post>=0?post(J.post):null;fold(o.post,true);o.c.forEach((m,j)=>{m.used=J;m.put(C[j].x,C[j].z+(o.post&&j?.5:0),C[j].yaw);m.a.mode={};m.a.look=null;m.a.busy=false});o.flag=flags.find(f=>!f.on&&!f.by)||null;if(o.flag)o.flag.by=o;o.new=1;o.furl=0;o.up=0}
    o.c.forEach((m,j)=>{const a=m.a,c=C[j],act=c.act,held=j&&J.held.some(d=>d.st==='held');a.short=1;a.ext.wide=.085;const away=Math.hypot(c.x-m.x,c.z-m.z);if(!m.over&&away>16)m.put(c.x,c.z,c.yaw);const run=c.v>2.2;
      const bend=j&&(act==='pick'||act==='drop');m.follow(c.x,c.z,away>.35&&!bend?Math.atan2(c.x-m.x,c.z-m.z):c.yaw,c.v,dt,run?4.1:2.7,away>1.5?3.2:run?6:9);
      if(j){ // down to it with both hands, up again with it
        const e=J.d,P=karts.wreck?.pieces||[],low=bend&&!(CAR&&act==='drop')&&(act==='pick'?J.wt<.6:J.wt>.15&&J.wt<.85)?1:0;if(!m.over){a.bow=lerp(a.bow,low?1.18:held?.06:0,1-Math.exp(-dt*(low?7:5)));a.crouch=lerp(a.crouch,low?.46:0,1-Math.exp(-dt*(low?7:5)))}
        o.up=held?Math.min(1,o.up+dt/.55):0;const top=J.held[0],z0=top&&P.find(z=>z.deb===top),w=z0?.wheel,long=z0&&!w&&z0.h.z>z0.h.x*1.15,hx=z0?w?z0.h.x+.02:Math.min(.27,Math.max(.10,(long?z0.h.z:z0.h.x)-.05)):.2,hz=z0?w?z0.r:Math.min(.24,long?z0.h.x:z0.h.z):.2;
        if(held&&act!=='drop'||held&&(CAR||J.wt<.6)){if(m.over)delete a.mode.both;for(const q of[0,1]){const f=(b,s)=>{const j_=SK[q],h=w?hq(j_,v3(0,-.25,1),v3(-s,0,0)):hq(j_,v3(-s*.25,.05,1),v3(0,1,0));return{q:h,p:hold(j_,h,w?v3(s*hx,.98,.17+hz):v3(s*hx,.95,.16+hz*.8)),curl:w?.35:.6,thumb:.4,el:.3,lock:o.up>.6?1:0,chest:1,fq:3.5}};set(a,q,'car',f)}
          J.held.forEach((d,i)=>{const z=P.find(z=>z.deb===d);if(!z)return;z.still=true;const L=!z.wheel&&z.h.z>z.h.x*1.15,c0=v3(0,(w?.98:.975)+i*.09+(z.wheel?0:Math.min(.12,z.h.y)),.17+(z.wheel?z.r:Math.min(.24,L?z.h.x:z.h.z)));
            if(a.on&&a.root&&a.cq){BP.copy(a.toWorld(a.chest(c0)));BQ.copy(a.cq).premultiply(qy(a.yaw)).multiply(qy(L?PI/2:i*.35))}else{BP.set(m.x+Math.sin(m.yaw)*.35,S.h(m.x,m.z)+1,m.z+Math.cos(m.yaw)*.35);BQ.copy(qy(m.yaw+(L?PI/2:0)))}
            if(!z.by||z.by!==J){z.by=J;z.g0=[z.p.clone(),z.q.clone()];z.gt=0}z.gt=Math.min(1,z.gt+dt/.5);const u=ss(0,1,z.gt);z.p.lerpVectors(z.g0[0],BP,u);z.q.slerpQuaternions(z.g0[1],BQ,u)})}
        else{for(const q of[0,1])if(bend&&!m.over&&!(CAR&&act==='drop')){const t0=v3(e.x,S.h(e.x,e.z)+.10,e.z);set(a,q,'low',(b,s)=>{const g=hq(SK[q],v3(-s*.3,-.5,.8),v3(0,-1,0)),p=b.toLocal(act==='pick'?t0:v3(m.x+Math.sin(m.yaw)*.45,S.h(m.x,m.z)+.12,m.z+Math.cos(m.yaw)*.45));p.x+=s*.14;return{q:g,p:hold(SK[q],g,p),curl:.5,thumb:.3,el:.3,abs:1,fq:3}})}else if(['car','low'].includes(a.mode[q]?.name))delete a.mode[q]}
        // laid down behind the barrier, beside the post
        for(const d of J.list||J.held)if(d.st==='home'){const z=P.find(z=>z.deb===d);if(z&&!z.laid){z.laid=1;z.by=null;const i=T.nearest(m.x,m.z),X0=m.x-T.X[i],Z0=m.z-T.Z[i],l=Math.hypot(X0,Z0)||1,x=CAR?m.x+X0/l*1.5:m.x+Math.sin(m.yaw)*.55,Z=CAR?m.z+Z0/l*1.5:m.z+Math.cos(m.yaw)*.55;z.g1=[z.p.clone(),z.q.clone(),v3(x,S.h(x,Z)+(z.wheel?.16:Math.max(.03,z.h.y*.9))+.07*(J.held.indexOf(d)),Z),qy(m.yaw+1.1).multiply(z.wheel?new Qt().setFromAxisAngle(v3(0,0,1),PI/2):new Qt())];z.lt=0}if(z?.g1){z.lt=Math.min(1,z.lt+dt/(CAR?.8:.45));z.p.lerpVectors(z.g1[0],z.g1[2],ss(0,1,z.lt));if(CAR)z.p.y=lerp(z.g1[0].y+Math.sin(Math.min(1,z.lt*1.6)*PI)*.34,z.g1[2].y,ss(.5,1,z.lt));z.q.slerpQuaternions(z.g1[1],z.g1[3],ss(0,1,z.lt))}}
        if(act==='pick'||J.work==='dash')a.look=()=>v3(e.x,S.h(e.x,e.z)+.1,e.z);else if(J.work==='ready'){const s=race.t%3.2;if(s<2.3){T.pos(J.d.s-45,0,o.q||(o.q={}));const q=o.q;a.look=()=>v3(q.x,q.y+.7,q.z)}else a.look=()=>v3(e.x,S.h(e.x,e.z)+.1,e.z)}else a.look=null}
      else{const n=act==='wave'||act==='look'?nextKart(race,m.x,m.z):null;if(n||act==='wave'){T.pos(J.d.s-50,0,o.q1||(o.q1={}));const q=o.q1;a.look=n&&((n.x-m.x)**2+(n.z-m.z)**2<2500)?()=>v3(n.x,n.y+.5,n.z):()=>v3(q.x,q.y+.6,q.z)}else a.look=null;
        if(o.flag){const belt=m.over||J.work==='home'||J.work==='drop'||done;o.belt=cl((o.belt||0)+(belt?dt:-dt)/.45,0,1);o.furl=belt?1:0;if(!belt)act==='wave'&&away<.6?set(a,1,'fw',o.fw??=flagUp(o)):set(a,1,'fc',o.fc??=flagBy(o));else if(a.mode[1]?.name==='fw'||a.mode[1]?.name==='fc')set(a,1,null)}}})}
  const qy=y=>new Qt().setFromAxisAngle(Y,y),letGo=o=>{if(o.c){for(const m of o.c)m.free();o.c=null;if(o.flag){o.flag.on=false;o.flag.by=null;o.flag=null}fold(o.post,false)}};
  const fixFlag=(o,dt)=>{const F=o.flag;if(!F||!o.c)return;const a=o.c[0].a;if(!a.root||!a.arm[1].palm)return;const j=SK[1],q=a.arm[1].qh,hd=j.zc.clone().applyQuaternion(q),hb=a.arm[1].palm.clone().addScaledVector(hd,-.14),e=ss(0,1,o.belt||0),bp=a.chest(v3(-.10,.99,-.150)),bd=v3(.30,1,-.06).applyQuaternion(a.cq).normalize();const b=a.toWorld(hb.lerp(bp,e)),d=hd.lerp(bd,e).normalize().applyAxisAngle(Y,a.yaw);if(!F.on||o.new){F.show(b,d);o.new=0}const w=U.wind?.value??.5;F.step(b,d,o.furl||0,dt,{x:1.2+w*1.6,z:.6+w*.8})};

  return{root,men,crew,flags,S,recs,get tris(){return this.n||0},n:0,
    update(dt,race,camera){if(race!==last){if(busy||last===null)reset();last=race}if(!race||!race.recs||!race.recs.length&&!race.jobs?.length){if(busy){reset();if(karts.paints)karts.paints.extra=[]}return}busy=true;tick++;crew.load();const n=Math.max(1,Math.ceil(dt/.034));eye.copy(camera.position);
      for(const k of race.recs){if(!recs.has(k.id))recs.set(k.id,{k});const o=recs.get(k.id);o.k=k;if(NR)ride(o,k,race,dt);driver(o,k,race,dt);crewOf(o,k,race,dt)}
      for(const J of race.jobs||[]){if(!lits.has(J))lits.set(J,{});litterOf(lits.get(J),J,race,dt)}for(const[J,o]of lits)if(!race.jobs.includes(J)){letGo(o);lits.delete(J)}
      PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fr.setFromProjectionMatrix(PM,camera.coordinateSystem);const tan=Math.tan(camera.fov*PI/360);
      // nobody poses for a camera that does not see them; coming back into view they are put straight first
      for(const m of men){const a=m.a;if(!m.used||m.hide){a.on=false;continue}sph.center.set(m.x,S.h(m.x,m.z)+.9,m.z);const see=fr.intersectsSphere(sph)&&eye.distanceTo(sph.center)*tan<(m.a.sc?60:34)||m.seat||m.over;if(see&&!a.on){a.on=true;{const md=a.mode;a.place(m.x,m.z,m.yaw);a.mode=md;a.hipY=0;a.v=0}a.fresh=1;a.arm.forEach(q=>{q.q0=0;q.init=false});for(let i=0;i<3;i++)a.update(.02)}else if(!see){a.on=false}}
      if(dt>0)crew.update(Math.min(dt,.1));for(const o of[...recs.values(),...lits.values()])if(o.flag){if(o.c[0].a.on)fixFlag(o,Math.min(dt,.1));else{o.flag.on=false;o.new=1}}
      let any=0;for(const f of flags){f.write();any|=f.on}flagM.visible=!!any;if(any)qa.needsUpdate=qb.needsUpdate=qc.needsUpdate=true;
      this.n=crew.list(eye,tan,3);let c=0;const M=new THREE.Matrix4(),yq=new Qt(),one=v3(1,1,1);for(const m of Dv)if(m.used&&m.a.on&&(m.carry?m.a.cq:m.a.headLocal)){const a=m.a;yq.setFromAxisAngle(Y,a.yaw);if(m.carry)M.compose(a.toWorld(a.chest(v3(.290,1.10,.045))),a.cq.clone().multiply(qe(.12,.28,-.10)).premultiply(yq),one);else M.compose(a.toWorld(a.headLocal),a.headQ.clone().premultiply(yq),one);hel.setMatrixAt(c,M);vis.setMatrixAt(c,M);kid.setX(c,m.used.id+(m.carry?.25:0));c++}hel.count=c;hel.visible=c>0;for(const s of scoot){const a=s.m.a,on=!!s.k&&a.on&&!s.m.hide;s.u.view(on,on?eye.distanceTo(s.u.g.position.setFromMatrixPosition(s.u.R))*tan/.27:99);s.h.visible=on&&!!a.headLocal;if(s.h.visible){yq.setFromAxisAngle(Y,a.yaw);M.compose(a.toWorld(a.headLocal),a.headQ.clone().premultiply(yq),one);s.h.matrix.copy(M);s.h.matrixWorldNeedsUpdate=true;vis.setMatrixAt(c,M);kid.setX(c,VIS);c++}}vis.count=c;vis.visible=c>0;if(karts.paints)karts.paints.extra=c?Dv.filter(m=>m.used&&m.a.on&&(m.carry?m.a.cq:m.a.headLocal)).map(m=>m.used.id):[];if(c){kid.needsUpdate=hel.instanceMatrix.needsUpdate=vis.instanceMatrix.needsUpdate=true}},
    // round the warm-up frames of the loading screen
    warm(on){for(const p of[...crew.parts,...crew.heads.parts]){p.m.visible=on;p.g.instanceCount=on?1:0}hel.visible=vis.visible=flagM.visible=on;hel.count=vis.count=on?1:0;for(const s of scoot){s.u.warm(on);s.h.visible=on}},scoot}}

// ---- the people close to the camera, on every circuit
export const {cast}=(()=>{
// The people closest to a paddock camera: the bodies and faces of the podium (Crew in js/ceremony.js) take the place of the baked figures of js/crowd.js.
// One crew of N, instanced. A figure is folded away only when its double is ready to be drawn, and comes back when the camera has gone.


let N=6;const V=THREE.Vector3,v3=(x=0,y=0,z=0)=>new V(x,y,z),jj=s=>SK[s>0?0:1],cl=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI));
const CAPS=new Set(['cap','shade','team','capl','ears','bucket']),NAT=['FRA','GBR','DEU','ITA','ESP','BEL','NLD','POL','SEN','BRA','IND','JPN'],LAST=['Marlow','Okafor','Lindqvist','Tavares','Brandt','Novak','Ferro','Quinn'];
// arms: points in body space (x left, y up, z ahead), f where the fingers point, p which way the palm looks
const arm=(p,f,q,o={})=>(a,s,t)=>{const P=p(s,t,a);return{p:v3(...P),q:hangq(jj(s),f(s,t),q(s,t)),curl:.4,el:.3,fq:2,...o}};
const A={
  crossL:arm((s,t)=>[-s*.105,1.175+.004*Math.sin(t*1.7),.205],s=>[-s,.22,-.18],()=>[0,-.15,-1],{curl:.35,el:.42}),crossR:arm((s,t)=>[-s*.085,1.125+.004*Math.sin(t*1.7),.180],s=>[-s,.10,-.10],()=>[0,.1,-1],{curl:.5,el:.40}),
  pocket:arm(s=>[s*.188,.955,.085],s=>[-s*.22,-.95,.20],s=>[-s*.9,0,-.35],{curl:.55,el:.55}),
  cup:arm((s,t,a)=>{const u=Math.max(0,Math.sin(t*.42+a.seed)-.86)/.14,e=u*u*(3-2*u);return[s*(.15-.09*e),1.13+.30*e,.285-.07*e]},s=>[-s*.60,.20,.75],s=>[-s*.75,.1,-.45],{curl:.72,thumb:.55,el:.22}),
  point:arm((s,t)=>[s*.22,1.36+.012*Math.sin(t*2.1),.50],s=>[s*.10,.10,1],s=>[-s*.5,-.8,0],{curl:.22,thumb:.3,el:.3}),
  talk:arm((s,t,a)=>{const e=.5+.5*Math.sin(t*.55+a.seed*3);return[s*(.17+.05*Math.sin(t*2.1+a.seed)),1.02+.13*e+.03*Math.sin(t*3.7),.25+.05*e]},(s,t)=>[-s*.25,.25+.2*Math.sin(t*2.3),1],s=>[-s*.75,.65,0],{curl:.28,thumb:.25,el:.22,fq:1.8}),
  chin:arm(s=>[s*.045,1.385,.150],s=>[-s*.35,.92,.05],()=>[0,.1,-1],{curl:.70,thumb:.3,el:.25}),under:arm(s=>[-s*.115,1.130,.195],s=>[-s,.12,-.1],()=>[0,.35,-1],{curl:.4,el:.35}),
  photo:arm((s,t)=>[s*.062,1.455+.004*Math.sin(t*1.3),.345],s=>[-s*.28,.90,.30],s=>[-s,0,-.1],{curl:.55,thumb:.6,el:.35}),
  board:arm(()=>[.135,1.10,.225],()=>[-.75,.05,.65],()=>[-.1,1,-.2],{curl:.5,thumb:.7,el:.25}),write:arm((s,t)=>[-.035+.028*Math.sin(t*2.7),1.185,.265+.012*Math.sin(t*9)],()=>[.55,-.45,.7],()=>[.35,-.8,-.1],{curl:.72,thumb:.8,el:.35}),
  lap:arm((s,t)=>[s*.085,.935,.225],s=>[-s*.75,-.35,.55],s=>[-s*.2,-.9,-.3],{curl:.45,thumb:.3,el:.28,fq:1.6}),knee:arm(s=>[s*.135,.90,.40],s=>[-s*.15,-.25,1],s=>[-s*.1,-1,-.2],{curl:.35,thumb:.2,el:.35,fq:1.6}),
  talkS:arm((s,t,a)=>[s*(.19+.03*Math.sin(t*2.1+a.seed)),1.14+.035*Math.sin(t*2.9),.31+.02*Math.sin(t*1.7)],s=>[-s*.15,.55,.8],s=>[-s*.4,.7,-.3],{curl:.25,thumb:.25,el:.2}),
  rail:arm(s=>[s*.235,1.015,.385],s=>[-s*.12,-.10,1],()=>[0,-1,.05],{curl:.75,thumb:.6,el:.35,fq:4})};
// on a chair: hips at .585 m, feet on the ground in front
const SEAT=.585,se=new THREE.Euler(0,0,0,'YXZ'),sq=(x,y,z)=>new THREE.Quaternion().setFromEuler(se.set(x,y,z,'YXZ'));
const seat=a=>{const st=a.sitting,k=a.scale,lean=.05+(st.lean||0);return{w:1,pel:v3(0,SEAT/k,-.02),qp:sq(lean*.55-.10,0,0),qb:sq(lean*.8-.05,0,0),qc:sq(lean+.02,0,0),an:[0,1].map(q=>v3((q?-1:1)*.125,.085,.30/k)),fQ:[0,1].map(q=>sq(0,(q?-1:1)*.12,0)),ry:[.12,-.12],pu:.25}};
async function cast({scene,W,h,walkers,n=6}){const cr=W.crowd;if(!cr?.folk)return null;N=n;const root=new THREE.Group();root.name='cast';scene.add(root);const B=await loadBody(),crew=new Crew(B,root,N);crew.load();
  const S={h:(x,z)=>h(x,z),walls:[]},men=Array.from({length:N},(_,i)=>{const m=new Man(S,crew.add({seed:i*31+7,cap:true,scale:1}));m.n=i;return m}),meshes=()=>[...crew.parts,...crew.heads.parts];
  // things in the hands
  const prop=(g,col,ro)=>{const m=new THREE.MeshStandardNodeMaterial({color:col,roughness:ro}),o=new THREE.InstancedMesh(g,m,N);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.frustumCulled=false;o.receiveShadow=true;o.visible=false;o.count=0;root.add(o);return o};
  const cupG=new THREE.LatheGeometry([[0,-.045],[.027,-.045],[.036,.048],[.038,.050],[.038,.056],[.030,.060],[0,.060]].map(p=>new THREE.Vector2(...p)),16),cups=prop(cupG,0xe9e2d4,.6),phones=prop(new THREE.BoxGeometry(.074,.152,.009),0x0d0e10,.18),clips=prop(new THREE.BoxGeometry(.225,.012,.315),0x6d4a2c,.6),papers=prop(new THREE.BoxGeometry(.205,.004,.285),0xeceae2,.7);
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),one=v3(1,1,1),fr=new THREE.Frustum(),PM=new THREE.Matrix4(),sph=new THREE.Sphere(v3(),1.1),eye=v3(),was=v3(0,-999,0);let live=0,tick=0,primed=false;
  const wp={};for(const w of walkers)for(const p of w.s.userData.folk||[])p.group=w;
  const where=(p,o=wp)=>{const w=p.group;if(!w){o.x=p.x+(p.dx||0);o.z=p.z+(p.dz||0);o.r=p.r;o.v=0;return o}const c=Math.cos(w.r||0),s=Math.sin(w.r||0);o.x=w.g.position.x+c*p.x+s*p.z;o.z=w.g.position.z-s*p.x+c*p.z;o.r=(w.r||0)+p.r;o.v=w.v;return o};
  const ok=p=>!p.dead&&p.k!=='flag'&&(!p.lod||!!p.group||p.lod.parent===scene&&p.lod.visible),C=c=>new THREE.Color(c[0],c[1],c[2]),id=p=>p.uid??=Math.round(p.ph*99991)+1;
  const looks=p=>{const n=id(p),kid=p.kid,o={seed:n,scale:p.s*(p.girl&&!kid?.985:1),age:kid?9+n%3:p.old?61+n%9:22+n%26,girl:p.girl,nation:NAT[n%NAT.length],cap:CAPS.has(p.hd)};
    if(p.suit)return{...o,drv:{uid:'guest'+n,first:p.girl?'Emma':'Luca',last:LAST[n%LAST.length],num:n%89+2,art:n%24,nation:o.nation,age:15+n%6,sex:p.girl?'f':'m'}};
    const dark=c=>c[0]+c[1]+c[2]<.25;const g=p.team!=null&&p.crew!=null&&W.garageTeams?.[p.team];if(g)return{...o,top:g[1],leg:C(p.leg),accent:g[2],capA:g[2],capB:g[1],badge:'CREW',gloves:p.hand?1:0};return{...o,top:C(p.top),leg:C(p.leg),accent:p.crew!=null?C(p.cap):dark(p.top)?C([.30,.31,.32]):C(p.top.map(v=>v*.55)),capA:C(p.cap),capB:C(p.cap.map(v=>v*.6)),badge:p.crew!=null?'CREW':null,gloves:p.crew!=null&&p.hand?1:0}};
  const poses=(m,p)=>{const a=m.a,b=p.m<0?1:0,md={},set=(q,n)=>{md[q]={name:n,f:A[n]||POSE[n],t0:a.t}},k=p.k;m.prop=null;
    if(p.walk){if(k==='rail'){set(0,'rail');set(1,'rail')}else if(k==='drink'){set(b,'cup');m.prop=['cup',b]}}
    else if(k.startsWith('sit')){const n=id(p)%4;if(n===0){set(0,'lap');set(1,'lap')}else if(n===1){set(0,'knee');set(1,'knee')}else if(n===2){set(0,'lap');set(1,'talkS')}else{set(0,'knee');set(1,'lap')}}else if(k==='cross'||k==='clap'){set(b,'crossL');set(1-b,'crossR')}else if(k==='hips'){set(0,'hips');if(id(p)%2)set(1,'hips');else set(1,'talk')}else if(k==='pocket'){set(0,'pocket');set(1,id(p)%3?'pocket':'talk')}
    else if(k==='drink'){set(b,'cup');m.prop=['cup',b];if(id(p)%2)set(1-b,'pocket')}else if(k==='point'){set(b,'point');if(id(p)%2)set(1-b,'hips')}else if(k==='chin'){set(b,'chin');set(1-b,'under')}else if(k==='photo'){set(0,'photo');set(1,'photo');m.prop=['phone',b]}
    else if(k==='clip'){set(0,'board');set(1,'write');m.prop=['clip',0]}else if(k==='wave'||k==='cheer')set(b,'wave');else if(k==='rail'){set(0,'rail');set(1,'rail')}
    else{const n=id(p)%5;if(n===0){set(0,'behind');set(1,'behind')}else if(n<3)set(b,'talk');else if(n===3)set(b,'pocket')}
    a.mode=md};
  // whom somebody talks to: the others of the group
  const mates=p=>p.mates??=cr.folk.filter(q=>q!==p&&q.group===p.group&&Math.hypot(q.x-p.x,q.z-p.z)<2.1&&!q.dead);
  const enter=(m,p)=>{const a=m.a;if(!p.group&&p.dx==null&&!/^sit/.test(p.k)){p.dx=p.dz=0;for(let n=0;n<3;n++)for(const e of men)if(e!==m&&e.in&&!e.p.group){const u=p.x+p.dx-e.x,v=p.z+p.dz-e.z,d=Math.hypot(u,v);if(d<.66){const c=d>.05?u/d:Math.cos(id(p)),t=d>.05?v/d:Math.sin(id(p));p.dx+=c*(.67-d);p.dz+=t*(.67-d)}}}const o=where(p);a.ground=p.group?S.h:()=>p.y;m.put(o.x,o.z,o.r);a.scale=m.o.scale;const st=m.sit=/^sit/.test(p.k);a.sitting=st?{w:1,lean:(id(p)%5)*.03,yaw:0}:null;a.free=st?seat:null;a.hs=(p.kid?.90:1)/a.scale;poses(m,p);a.busy=p.k==='clip'||p.k==='photo';const f=mates(p);if(f.length&&!p.walk){m.turn=0;m.who=f[0];const g=wp;a.look=()=>{const q=where(m.who,g);return v3(q.x,a.root.y+1.52*(m.who.s||1),q.z)}}else a.look=null;a.fresh=1;cr.fold(p,true);m.in=true;for(let i=0;i<4;i++)a.update(.03);a.on=true};
  const leave=m=>{if(m.p)cr.fold(m.p,false);m.p=null;m.in=false;m.prop=null;m.sit=false;m.a.free=null;m.a.sitting=null;m.free()};
  const pads=()=>{try{return(W.paddock?.ids?.()||[]).slice(0,5).map(i=>W.paddock.spot(i)?.t).filter(Boolean).map(t=>[t[0],t[2]])}catch{return[]}};
  const put=(o,f)=>{let c=0;for(const m of men)if(m.in&&m.shown&&f(m,M)){o.setMatrixAt(c++,M)}o.count=c;o.visible=c>0;if(c)o.instanceMatrix.needsUpdate=true};
  return{men,crew,root,get tris(){return live},
    update(dt,cam,warm,o={}){const max=Math.min(N,o.max??6),NEAR=o.near??12.5,OFF=NEAR+4;if(warm){for(const p of meshes()){p.m.visible=true;p.g.instanceCount=1}for(const o of[cups,phones,clips,papers]){o.visible=true;o.count=1;o.setMatrixAt(0,M.makeScale(0,0,0))}this.w=1;return}
      if(this.w){this.w=0;for(const p of meshes()){p.m.visible=false;p.g.instanceCount=0}for(const o of[cups,phones,clips,papers]){o.visible=false;o.count=0}}
      eye.copy(cam.position);const inside=max>0&&eye.y<h(eye.x,eye.z)+6.5,cut=eye.distanceTo(was)>3;was.copy(eye);
      if(!inside){if(men.some(m=>m.p)){men.forEach(leave);for(const p of meshes())p.m.visible=false;for(const o of[cups,phones,clips,papers])o.visible=false}
        // while nobody needs them, work out the faces of those who stand near the fixed cameras
        if(!primed&&(tick++&3)===0){if(crew.heads.ready){primed=true;const l=[],f=cr.folk.filter(ok);for(const[x,z]of pads()){const n=f.filter(p=>!p.group).map(p=>[Math.hypot(p.x-x,p.z-z),p]).filter(e=>e[0]<8).sort((a,b)=>a[0]-b[0]).slice(0,8);for(const e of n)if(!l.includes(e[1]))l.push(e[1])}crew.soon_=l.slice(0,36).map(p=>crew.geneOf(looks(p)))}else crew.heads_()}else if(primed&&crew.soon_?.length&&(tick++&1)===0)crew.heads_(1,2);return}
      const zoom=Math.tan(cam.fov*Math.PI/360),z_=Math.min(1.25,zoom/.42);PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(PM,cam.coordinateSystem);
      const see=(x,y,z)=>{sph.center.set(x,y+.9,z);return fr.intersectsSphere(sph)};
      if(cut||(tick++&7)===0){const L=[];for(const p of cr.folk){if(!p.group&&(Math.abs(p.x-eye.x)>OFF*2||Math.abs(p.z-eye.z)>OFF*2)||!ok(p))continue;const o=where(p),d=Math.hypot(o.x-eye.x,o.z-eye.z,eye.y-1.5-(p.group?h(o.x,o.z):p.y))*z_;if(d>OFF)continue;const y=p.group?h(o.x,o.z):p.y,v=see(o.x,y,o.z),mine=men.some(m=>m.p===p);if(d>NEAR&&!mine||!v&&!mine)continue;L.push([d+(v?0:9)-(mine?2.2:0),p])}
        L.sort((a,b)=>a[0]-b[0]);const want=L.slice(0,max).map(e=>e[1]);for(const m of men)if(m.p&&!want.includes(m.p))leave(m);
        for(const p of want)if(!men.some(m=>m.p===p)){const m=men.find(m=>!m.p);if(!m)break;m.p=p;m.used=p;m.o=looks(p);m.a.scale=m.o.scale;crew.dress(m.a,m.o);m.a.on=false}
        crew.todo=crew.todo.filter(a=>men[a.i].p); // only who is wanted now
        if(cut&&crew.heads.ready)crew.heads_(1,6)}
      if(!men.some(m=>m.p)){if(!crew.heads.ready&&(tick&3)===0)crew.heads_();for(const p of meshes())p.m.visible=false;for(const o of[cups,phones,clips,papers])o.visible=false;live=0;return}
      for(const m of men){const p=m.p;if(!p)continue;if(p.dead){leave(m);continue}if(!m.in){if(crew.heads.ready&&crew.heads.g[m.a.i])enter(m,p);continue}
        const o=where(p);if(p.group){m.follow(o.x,o.z,o.r,o.v,dt,2.4,9,false);}else if(m.sit){m.a.twist=Math.sin(m.a.t*.31+m.a.seed)*.12}else{const ty=p.r;m.follow(o.x,o.z,ty,0,dt,1,6,false);m.turn=(m.turn||0)-dt;const f=mates(p);if(f.length&&m.turn<0){m.turn=2+m.a.R()*5;m.who=f[Math.floor(m.a.R()*f.length)]}m.a.twist=Math.sin(m.a.t*.31+m.a.seed)*.10}
        m.shown=see(m.x,m.a.root?m.a.root.y:p.y,m.z)}
      for(const m of men)m.a.on=!!m.in;crew.update(Math.min(Math.max(dt,0),.1));live=crew.list(eye,zoom,o.hi??2,a=>men[a.i].shown?0:1);
      const hand=(m,q)=>m.a.toWorld(m.a.arm[q].palm);
      put(cups,(m,M)=>{if(m.prop?.[0]!=='cup'||!m.a.arm[m.prop[1]].palm)return false;const w=hand(m,m.prop[1]),t=m.a.arm[m.prop[1]].p?.p.y||1.1;M.compose(w,Q.setFromEuler(E.set(-cl((t-1.2)*2.6,0,.75),m.a.yaw,0)),one);return true});
      put(phones,(m,M)=>{if(m.prop?.[0]!=='phone'||!m.a.arm[0].palm)return false;const w=hand(m,0).lerp(hand(m,1),.5);w.y+=.035;M.compose(w,Q.setFromEuler(E.set(-.12,m.a.yaw,Math.PI/2)),one);return true});
      const clip=up=>(m,M)=>{if(m.prop?.[0]!=='clip'||!m.a.arm[0].palm)return false;const w=hand(m,0),s=Math.sin(m.a.yaw),c=Math.cos(m.a.yaw);w.x+=-c*.09+s*.03;w.z+=s*.09+c*.03;w.y+=.018+up;M.compose(w,Q.setFromEuler(E.set(-.42,m.a.yaw,0)),one);return true};put(clips,clip(0));put(papers,clip(.009))}}}
return{cast}})();
