// Kart physics: rigid chassis on four sprung tyres, live rear axle, centrifugal clutch, contact. No rendering, no randomness.
// Signs: yaw, steer, roll-rate and lateral values are + to the driver's LEFT. pitch + = nose up, roll + = left side up
// (three.js: rotation.set(-pitch, yaw, roll, 'YXZ')).
import {track as T,HALF} from './track.js';import {current} from './tracks.js';import {CS} from './carclass.js';import {EL,CAP,EXTRA,HARV,CLIP,PART,EFF,LAPMAX,allowed,balance,fresh} from './carclass.js';
import {KERB,GRAVEL,GRAVEL1,TARMAC,WALLD as WALLS,height,land,RUN,OUT0} from './surface.js';
export const HZ=240,H=1/HZ,G=9.81;
// Two machines: the direct-drive junior kart, and the KZ gearbox kart (six speeds, front brakes). A circuit belongs to one of them (cls in tracks.js), so they are constants here.
export const KZ=current.cls==='kz',CAR=current.cls==='car';   // CAR: one of the three single-seaters of carclass.js (CS)
export const WB=CAR?CS.wb:1.045,M=CAR?CS.m:KZ?175:165,CGZ=CAR?CS.cgz:.445,CGH=CAR?CS.cgh:.262,TF=CAR?CS.tf:1.05,TR=CAR?CS.tr:1.22,RF=CAR?CS.rf:.128,RR=CAR?CS.rr:.139;       // CGZ: centre of mass ahead of the rear axle
const A=WB-CGZ,IZ=CAR?CS.iz:24,IX=CAR?CS.ix:15,IY=CAR?CS.iy:22,KT=88000,CT=680,TWK=10500,JACK=.115;                   // tyre rate, damping, chassis torsion, steering jacking (m per rad)
const IENG=CAR?CS.ieng:KZ?.0046:.0042,IAX=KZ?.135:.13,IFW=CAR?CS.ifw:KZ?.031:.022,CDA=CAR?CS.cda:KZ?.78:.74,RHO=1.2;
// car: downforce (area x coefficient), share of it on the front axle, spring rate per wheel front and rear, dampers, inertia of a rear wheel, final drive
const CLA=CAR?CS.cla:0,AF=CS.af,KF=CS.kf,KB=CS.kb,CF=CS.cf,CB=CS.cb,IRW=CS.irw,DRS=CS.drs,BOOST=CS.boost,IDLE=CS.idle,DLB=CS.dl??DRS*2.1,DLF=CS.dlf||0;
export const AERO=.5*RHO*CLA/M;                                                            // extra m/s2 of load per (m/s)2
// KZ: primary 18/71 and the six pairs of the homologated TM gearbox, final drive 17/25; engine turns per turn of the axle
export const GEARS=CAR?CS.gears:KZ?[33/13,29/16,27/18,27/22,23/22,25/27].map(g=>g*71/18*25/17):[6.45],RATIO=GEARS[GEARS.length-1],NG=GEARS.length-1;
const UP=CAR?CS.up:13900,DOWN=CAR?CS.down:12900,SHIFT=CAR?CS.shift:.065;                                                    // rpm at which the lever is pulled, highest rpm a lower gear may be asked for, s without drive
// brakes, Nm at full pedal: each front wheel, rear axle. dec: m/s2 at full pedal, bk: what a driver counts on, max: how far the pedal goes down on a dry road
const FB=CAR?CS.fb:KZ?128:0,RB=CAR?CS.rb:KZ?92:285;export const BRK=CAR?CS.brk:KZ?{dec:15.3,bk:10.8,max:.86}:{dec:12.4,bk:6.6,max:.62};
const PC=1.4,PB=2.0765;                                                                  // slip curve: peak at 1, slides at 81 %
export const AP=CAR?CS.ap:.165,KP=CAR?CS.kp:.105;                                                            // peak slip: lateral (tan), longitudinal
const RPM=60/(2*Math.PI);
const TQ=CAR?CS.tq:KZ?[[0,0],[3000,6],[5000,10],[7000,14],[8500,18.5],[10000,23],[11000,25.4],[12000,26.4],[13000,26],[13800,24.8],[14400,21],[15000,13],[15500,0],[30000,0]]:[[0,0],[2500,3],[3500,6],[5000,10.5],[6500,14],[8000,17.2],[9500,19],[10500,19.4],[11500,18.6],[13000,16],[14000,13.6],[15000,9.6],[15400,0],[30000,0]];
const TQT=new Float32Array(301);{let j=0;for(let i=0;i<=300;i++){const r=i*100;while(j<TQ.length-2&&TQ[j+1][0]<r)j++;const a=TQ[j],b=TQ[j+1];TQT[i]=a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(r-a[0])/(b[0]-a[0])))}}
export const torque=rpm=>{const f=Math.max(0,Math.min(299.9,rpm/100)),i=f|0;return TQT[i]+(TQT[i+1]-TQT[i])*(f-i)};
const cl=(x,a,b)=>x<a?a:x>b?b:x,N=T.N,L=T.L,DS=T.ds,mod=i=>(i%N+N)%N;
const bite=rpm=>KZ?48*cl((rpm-8600)/2400,0,1):23*cl((rpm-5500)/3500,0,1.5);                                            // what the centrifugal clutch can carry, Nm
// how far the pedal may go down before the rear tyres spin: what they carry in this corner against what the engine sends in this gear. The strong cars need it on every exit, the National car only at the start
export const foot=(b,mu,need)=>{const F=Math.max(20,torque(b.we*RPM)*GEARS[b.gear]/RR*.92+(EL&&b.el&&b.el.use>0?b.el.use*allowed(b.vf,b.el.over)/Math.max(9,b.vf):0)),v=b.vf,load=M*(G*(WB-CGZ)/WB+(1-AF)*AERO*v*v)*1.12;return Math.sqrt(Math.max(.02,1-need*need))*mu*load/F};
export const muRoad=wet=>(CAR?CS.mu:1.88)*(1-(CAR?CS.wetmu:.33)*wet);

// ---- surface tables ------------------------------------------------------------------------------------------------
// Kerbs, asphalt run-off and gravel come from surface.js, the same tables the scenery is drawn from: [left,right][node].
export {KERB};
// Where the lap crosses itself the two roads lie over each other: every height belongs to the kart's own piece of road, found by distance along the lap, never by x,z.
const LV=T.LEVEL||new Int8Array(N),CX=T.cross,NEARX=new Uint8Array(N);
if(CX)for(let i=0;i<N;i++)for(const c of[CX.upper,CX.lower])if(Math.abs(((i-c+N*1.5)%N)-N/2)*DS<75)NEARX[i]=1;
const offY=(i,a,x,z,y)=>{if(!NEARX[i])return LV[i]?y:height(x,z);if(LV[i])return y;const t=cl((a-HALF-1)/(OUT0-1-HALF),0,1),f=t*t*(3-2*t);return(y-.02)*(1-f)+land(x,z)*f};
// what stops a kart: the barriers of surface.js, and the parapets of the bridge and walls of the cutting, both PARA from the centre line
export const PARA=CX?CX.cut:0,WALLD=WALLS.map(w=>{const o=Float32Array.from(w);if(CX)for(let i=0;i<N;i++){let g=99;for(const c of[CX.upper,CX.lower])g=Math.min(g,Math.abs(((i-c+N*1.5)%N)-N/2)*DS);if(g<30)o[i]=Math.min(o[i],PARA-.72+(g>18?(g-18)*.3:0))}return o});
// how sharply the road curves upwards (+ in a dip, - over a crest), 1/m: at speed a dip presses the tyres down and a crest lifts them
export const VC=(()=>{const q=Math.round(3/DS)||1;let c=Float64Array.from({length:N},(_,i)=>(T.Y[mod(i+q)]-2*T.Y[i]+T.Y[mod(i-q)])/(q*DS)**2);for(let n=0;n<3;n++)c=c.map((_,i)=>(c[mod(i-2)]+c[mod(i-1)]+c[i]+c[mod(i+1)]+c[mod(i+2)])/5);return c})();
export const GRADE=Float64Array.from({length:N},(_,i)=>(T.Y[mod(i+2)]-T.Y[mod(i-2)])/(4*DS));
const BN=8192,BUMP=new Float32Array(BN);                                                 // road roughness, metres, every 0.12 m, periodic
{const P=[[3,1],[5,.8],[11,.9],[23,.7],[41,.55],[97,.45],[173,.5],[311,.42],[523,.33],[911,.24],[1507,.15],[2203,.08]];let m=0;
 for(let i=0;i<BN;i++){let y=0;P.forEach(([f,a],q)=>y+=a*Math.sin(i/BN*2*Math.PI*f*7%(2*Math.PI)+q*2.399*q));BUMP[i]=y;m=Math.max(m,Math.abs(y))}for(let i=0;i<BN;i++)BUMP[i]/=m}
const bump=(s,lane)=>{const f=s*8.333+lane,i=Math.floor(f),t=f-i;return BUMP[i&8191]*(1-t)+BUMP[i+1&8191]*t};
const S={h:0,mu:1,rr:.018,kerb:0,grass:0};                                               // result of surf()
function surf(s,i,d,x,z,ybase,wet){
  const a=d<0?-d:d,b=d>=0?0:1;S.kerb=0;S.grass=0;S.mu=1;S.rr=.018;
  S.h=.0011*bump(s,d*5.3)+.0009*bump(s*2.3,d*9+1000);
  if(a<=HALF)return;const e=a-HALF,k=KERB[b][i];
  if(k>0&&e<1.0){const hh=.055*k;S.kerb=1;S.mu=.95-.22*wet;S.rr=.024;
    S.h+=e<.1?.004+(e/.1)*(.008+hh*.35):e<.55?.012+hh*(.35+.65*(e-.1)/.45):.012+hh-(e-.55)/.45*(.006+hh*.3);
    S.h+=.0028*k*Math.max(0,Math.sin(s*2*Math.PI/.42));return}
  if(a<TARMAC[b][i]||LV[i]){S.mu=.97;S.rr=.021;if(e>1)S.h+=(offY(i,a,x,z,ybase)-ybase)*slopeOff(a);return}
  S.grass=1;const g0=GRAVEL[b][i],gr=g0>0&&a>g0&&a<GRAVEL1[b][i];S.mu=gr?.52:.50-.17*wet;S.rr=gr?.23:.085+.05*wet;
  S.h+=.010*bump(s*.55,d*3)+.006*bump(s*1.4,d*11+400)-.02;
  if(e>1)S.h+=(offY(i,a,x,z,ybase)-ybase)*slopeOff(a)}
// height of the ground over the road surface at this place: what a kart beside the track stands on
export const groundOff=(i,d,x,z,y)=>{const a=Math.abs(d);return a>HALF+1?(offY(i,a,x,z,y)-y)*slopeOff(a):0};
const slopeOff=a=>{const f=cl((a-HALF-1)/(OUT0-1-HALF),0,1);return f*f*(3-2*f)};
export const WALL=HALF+RUN;

// ---- racing lines and speed profiles -------------------------------------------------------------------------------
const NX=i=>T.TZ[i],NZ=i=>-T.TX[i];
function relax(lo,hi){                                                                   // least-curvature path inside [lo,hi]: minimises the integral of curvature squared
  const E=new Float64Array(N).fill((lo+hi)/2),X=new Float64Array(N),Z=new Float64Array(N),put=i=>{X[i]=T.X[i]+NX(i)*E[i];Z[i]=T.Z[i]+NZ(i)*E[i]};
  for(let i=0;i<N;i++)put(i);
  for(const g of[32,16,8,4])for(let it=0;it<220;it++)for(let i=0;i<N;i++){let num=0,den=1e-9;
    for(let q=-1;q<=1;q++){const j=mod(i+q*g),a=mod(j-g),b=mod(j+g),cx=X[b]-X[a],cz=Z[b]-Z[a],h=Math.sqrt(cx*cx+cz*cz)/2,nx=cz/(2*h),nz=-cx/(2*h),w=1/(h*h*h);
      const D=(X[a]+X[b]-2*X[j])*nx+(Z[a]+Z[b]-2*Z[j])*nz,c=(q?1:-2)*(NX(i)*nx+NZ(i)*nz);num+=w*c*D;den+=w*c*c}
    E[i]=cl(E[i]-1.3*num/den,lo,hi);put(i)}
  for(let r=0;r<4;r++){const c=E.slice();for(let i=0;i<N;i++)E[i]=(c[mod(i-2)]+c[mod(i-1)]+c[i]+c[mod(i+1)]+c[mod(i+2)])/5}
  return E}
function curv(E){const R=new Float64Array(N),q=k=>{k=mod(k);return[T.X[k]+NX(k)*E[k],T.Z[k]+NZ(k)*E[k]]};
  for(let i=0;i<N;i++){const a=q(i-4),b=q(i),c=q(i+4),x=Math.hypot(b[0]-a[0],b[1]-a[1]),y=Math.hypot(c[0]-b[0],c[1]-b[1]),w=Math.hypot(c[0]-a[0],c[1]-a[1]);
    R[i]=2*((c[0]-a[0])*(b[1]-a[1])-(b[0]-a[0])*(c[1]-a[1]))/(x*y*w)}
  let r=R;for(let n=0;n<2;n++){const o=r;r=new Float64Array(N);for(let i=0;i<N;i++)r[i]=(o[mod(i-1)]+2*o[i]+o[mod(i+1)])/4}return r}
// The relaxing works from the middle of the road outwards and never reaches the sides on a long straight. Real cars let it run to the edge out of the last corner and stay
// there, or cross slowly when the next corner wants the other side: join the outermost points at both ends of every straight with one gentle curve.
const worst=(E,i,a,z)=>{let m=0;const g=4,P=k=>{k=mod(k);return[T.X[k]+NX(k)*E[k],T.Z[k]+NZ(k)*E[k]]};for(let q=a;q<=z;q+=2){const A=P(i+q-g),B=P(i+q),C=P(i+q+g),x=B[0]-A[0],y=B[1]-A[1],u=C[0]-B[0],w=C[1]-B[1];m=Math.max(m,Math.abs(x*w-y*u)*2/(Math.hypot(x,y)*Math.hypot(u,w)*Math.hypot(x+u,y+w)))}return m};
function hold(E){const S=new Uint8Array(N);for(let i=0;i<N;i++)S[i]=Math.abs(T.K[i])<.0012?1:0;const i0=S.indexOf(0);if(i0<0)return E;
  for(let n=0;n<N;){let i=mod(i0+n);if(!S[i]){n++;continue}let m=0;while(m<N&&S[mod(i+m)])m++;const len=m*DS;n+=m;if(len<220)continue;
    const h=Math.round(Math.min(len*.45,260)/DS),top=(q0,d)=>{let b=0,v=-1;for(let q=0;q<h;q++){const x=Math.abs(E[mod(q0+d*q)]);if(x>v+.004){v=x;b=q}}return b},a=top(i,1),z=m-1-top(i+m-1,-1),e0=E[mod(i+a)],e1=E[mod(i+z)];if(z-a<120/DS)continue;
    const O=E.slice(),k0=worst(E,i,a-9,z+9);
    for(let q=a;q<=z;q++){const t=(q-a)/(z-a);let e=e0+(e1-e0)*t*t*t*(10-15*t+6*t*t);const c=HALF-1.7,w=cl(Math.min(q-a,z-q)*DS/90,0,1);if(Math.abs(e)>c)e-=Math.sign(e)*(Math.abs(e)-c)*w*w*(3-2*w);E[mod(i+q)]=e}   // a metre off the very edge at full speed
    for(let r=0;r<6;r++){const c=E.slice();for(let q=a-6;q<=z+6;q++){const j=mod(i+q);E[j]=(c[mod(j-2)]+c[mod(j-1)]+c[j]+c[mod(j+1)]+c[mod(j+2)])/5}}
    if(worst(E,i,a-9,z+9)>Math.max(.0016,k0*1.05))E.set(O)}   // it bends after all: the old line was quicker
  return E}
const line=(lo,hi)=>{const E=CAR?hold(relax(lo,hi)):relax(lo,hi);return{E,K:curv(E)}};
// LINES[0] right-hand lane, [1] ideal line, [2] left-hand lane. LINES[1].E is where the rubber should be.
export const LINES=[line(-(HALF-.86),-.90),line(-(HALF-.82),HALF-.82),line(.90,HALF-.86)];
// the best gear for a speed, and what the rear tyres can put down in it
const pull=v=>{let f=0;if(CAR){for(const g of GEARS){const n=v/RR*g*RPM;if(n<CS.rev)f=Math.max(f,torque(Math.max(n,g===GEARS[0]?CS.launch:0))*g/RR*.92)}return Math.min(f*.97,1.5*(M*G*A/WB+(1-AF)*AERO*M*v*v)/(1-1.5*CGH/WB))}for(const g of GEARS)f=Math.max(f,torque(Math.max(v/RR*g*RPM,g===GEARS[0]?KZ?9500:7600:0))*g/RR*.93);return KZ?Math.min(f*.965,1.62*M*G*A/WB/(1-1.62*CGH/WB)):f};
// with the wings open on a straight and the battery helping up to a speed that the circuit allows (js/energy.js). Set once the first plan is made
let CUT=0;const eF=v=>EL&&v>14?allowed(v)*cl((CUT-v)/3,0,1)/v*EFF:0;
const PULL=(KZ||CAR)&&Float32Array.from({length:CAR?1050:480},(_,i)=>pull(i/10));
export function driveForce(v,i=-1){const p=PULL?PULL[Math.min(PULL.length-1,Math.round(v*10))]:pull(v),q=.5*RHO*CDA*v*v;if(!EL||i<0)return p-q-.018*M*G;const lim=1.5*(M*G*A/WB+(1-AF)*AERO*M*v*v)/(1-1.5*CGH/WB);return Math.min(lim,p+eF(v))-q*(Math.abs(LINES[1].K[i])<.0021?1-DRS*.9:1)-.018*M*G}
// cornering grip in g on a banked road
export const banked=(i,k,g)=>{const b=k>0?-T.BANK[i]:T.BANK[i];return b?(g+b)/(1-g*b):g};
const BCAP=CAR&&CS.brkCap||1e9,ELL=CAR&&CS.trail||1.02;      // brkCap: the brakes themselves give no more (m/s2). trail: below 1.02 the plan brakes less while turning. The slower, the less pedal (as in carbrain.js bmax): a plan that braked harder sent everybody wide in tightening hairpins
export function profile(ln,g,brk){const V=new Float64Array(N);                           // achievable speed: grip g (in g), braking brk (m/s2)
  for(let i=0;i<N;i++){const e=banked(i,ln.K[i],g);V[i]=Math.min(CAR?CS.vmax:KZ?44:35,Math.sqrt(e*G/Math.max(1e-4,Math.abs(ln.K[i])-e*(cl(VC[i],-.02,.004)+AERO))))};
  const ell=(i,v)=>Math.sqrt(Math.max(.04,1-(Math.abs(ln.K[i])*v*v/(g*(G+AERO*v*v)*ELL))**2));
  const step=i=>DS*(1-T.K[i]*ln.E[i]);
  for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--){const n=mod(i+1),v=V[n];V[i]=Math.min(V[i],Math.sqrt(v*v+2*step(i)*Math.max(1,(CAR?Math.min(BCAP,brk*(1+AERO*v*v/G)*(1-(CS.flat?0:.3)*(1-cl((v-12)/40,0,1)))):brk)*ell(n,v)+(CAR?.0007:.0025)*v*v+G*GRADE[i])))}
  const B=V.slice();for(let r=0;r<2;r++)for(let i=0;i<N;i++){const n=mod(i+1),v=V[i];V[n]=Math.min(V[n],Math.sqrt(Math.max(9,v*v+2*step(i)*(driveForce(v,EL?i:-1)/M-G*GRADE[i]))))}
  let t=0;for(let i=0;i<N;i++)t+=step(i)/V[i];
  return{V:B,real:V,time:t}}                                                             // V: limit to brake for, real: with engine

// ---- the kart ------------------------------------------------------------------------------------------------------
class Kart{
  constructor(){this.x=0;this.z=0;this.yaw=0;this.vx=0;this.vz=0;this.r=0;               // centre of mass, world velocity, yaw rate
    this.hv=0;this.hd=0;this.ph=0;this.pd=0;this.th=0;this.td=0;this.tw=0;               // heave, roll, pitch, chassis twist
    this.gear=0;this.shift=0;this.next=0;this.wf=[0,0];this.wa=0;this.we=3500/RPM;this.lock=false;this.sy=[0,0,0,0];
    this.fz=[M*G*CGZ/WB/2,M*G*CGZ/WB/2,M*G*A/WB/2,M*G*A/WB/2];this.sl=[0,0,0,0];this.lift=[0,0,0,0];this.ang=[0,0,0,0];this.kerb=[0,0,0,0];this.grass=[0,0,0,0];this.gh=[0,0,0,0];
    this.steer=0;this.sr=0;this.thr=0;this.brk=0;this.steerC=0;this.thrC=0;this.brkC=0;
    this.fi=0;this.s=0;this.d=0;this.dist=0;this.vf=0;this.vl=0;this.ax=0;this.ay=0;this.y0=0;this.slope=0;this.vc=0;this.bk=0;this.tx=0;this.tz=1;
    this.draft=0;this.power=1;this.mk=1;this.grip=1;this.bend=0;this.air=1;this.gf=1;this.gr=1;this.wob=0;this.push=0;this.pushYaw=0;this.pushV=0;this.hit=0;this.wall=0}
  place(s,d){const o=T.pos(s,d,{});this.yaw=o.h;this.x=o.x+Math.sin(o.h)*CGZ;this.z=o.z+Math.cos(o.h)*CGZ;this.dist=s+CGZ;this.locate()}
  // distance and lateral offset of the centre of mass, tracked from the last known place (never jumps to another part of the track)
  locate(){let f=(this.dist/DS%N+N)%N;
    for(let q=0;q<2;q++){const i=Math.floor(f)%N,j=(i+1)%N,t=f-Math.floor(f),u=1-t;
      const tx=T.TX[i]*u+T.TX[j]*t,tz=T.TZ[i]*u+T.TZ[j]*t,l=1/Math.sqrt(tx*tx+tz*tz),dx=this.x-(T.X[i]*u+T.X[j]*t),dz=this.z-(T.Z[i]*u+T.Z[j]*t);
      this.tx=tx*l;this.tz=tz*l;const al=dx*this.tx+dz*this.tz,la=dx*this.tz-dz*this.tx;this.d=la;
      const k=T.K[i]*u+T.K[j]*t,mv=cl(al/cl(1-k*la,.35,2),-3,3);this.dist+=mv;f=((f+mv/DS)%N+N)%N;
      this.k=k;this.bk=Math.abs(la)<HALF+1?T.BANK[i]*u+T.BANK[j]*t:0;this.y0=T.yAt(i,la)*u+T.yAt(j,la)*t;this.vc=VC[i]*u+VC[j]*t;this.slope=((T.Y[j]-T.Y[(i+N-1)%N])*u+(T.Y[(i+2)%N]-T.Y[i])*t)/(2*DS)}
    this.fi=Math.floor(f)%N;this.s=f*DS}
  step(wet){
    const sy=Math.sin(this.yaw),cy=Math.cos(this.yaw),sp=Math.hypot(this.vx,this.vz);
    // controls: hands and feet are not instantaneous
    {const e=cl((this.steerC-this.steer)*26,-3.4,3.4);this.sr+=cl(e-this.sr,-85*H,85*H);this.steer+=this.sr*H};this.thr+=cl(this.thrC-this.thr,-14*H,7*H);this.brk+=cl(this.brkC-this.brk,-14*H,9*H);
    const vf=this.vx*sy+this.vz*cy,vl=this.vx*cy-this.vz*sy,r=this.r;this.vf=vf;this.vl=vl;
    const de=this.steer+this.bend,dL=de*(1+.55*de),dR=de*(1-.55*de),mu0=muRoad(wet)*this.grip;
    // vertical: tyres as springs under a chassis that heaves, rolls, pitches and twists
    const fzs=this.fz,FS=M*G*CGZ/WB/2,RS=M*G*A/WB/2,tn=this.tx,tm=this.tz,cx=T.X,sinr=sy*tm-cy*tn; // sinr: heading left of the track
    const cosr=sy*tn+cy*tm;let Fx=0,Fz=0,Mz=0,Fv=0,Mp=0,Mr=0,Mf=0,Mb=0,fwL=0,sumR=0,CR=0;
    // engine and clutch
    // KZ gearbox: one gear at a time by the hand lever, foot off for an instant; the clutch only gets the kart off the line
    if(KZ){const g=this.gear,road=Math.max(0,vf)/RR*RPM;
      if(this.shift>0){this.shift-=H;if(this.shift<=0){this.gear=this.next;this.lock=true;this.we=Math.max(3000/RPM,this.wa*GEARS[this.gear])}}
      else if(this.lock||g>0){if(g<NG&&this.thr>.25&&road*GEARS[g]>UP){this.next=g+1;this.shift=SHIFT;this.lock=false}
        else if(g>0&&road*GEARS[g-1]<(this.brk>.12?DOWN:DOWN-700)&&(this.brk>.12||road*GEARS[g]<10600)){this.next=g-1;this.shift=SHIFT*1.25;this.lock=false}}}
    const RATIO=GEARS[this.gear],wa=this.wa*RATIO,rpm=this.we*RPM;let te=this.thr*torque(rpm)*this.power*this.mk-(1-this.thr)*(1.6+rpm*.00022);
    if(rpm<3500)te=Math.max(te,(3500-rpm)*.004);
    let axT=0,I=IAX;const off=KZ&&(this.shift>0||this.brk>.5&&vf<2);if(this.shift>0)te=-(1.6+rpm*.00022);   // clutch in, or between two gears
    if(this.lock){I+=IENG*RATIO*RATIO;axT=te*RATIO*.93;if(KZ?this.gear===0&&wa*RPM<6400||off:wa*RPM<5000||bite(wa*RPM)<te)this.lock=false}
    else{const cap=off?0:bite(rpm),tc=cap*cl((this.we-wa)/40,-1,1);this.we+=(te-tc)/IENG*H;axT=tc*RATIO*.93;if(this.we<2600/RPM)this.we=2600/RPM;if(!off&&wa*RPM>(KZ?6800:5400)&&this.we<=wa+22&&(KZ||bite(wa*RPM)>te+.5))this.lock=true}
    const spanV=vf<0?-1:1;
    for(let w=0;w<4;w++){const fr=w<2,left=(w&1)===0,xl=(fr?TF:TR)*(left?.5:-.5),zf=fr?A:-CGZ;
      // place on the track
      const wx=this.x+cy*xl+sy*zf,wz=this.z-sy*xl+cy*zf,al=xl*-sinr+zf*cosr,la=xl*cosr+zf*sinr,d=this.d+la-.5*this.k*al*al,sw=this.s+al;
      surf(sw,mod(this.fi+Math.round(al/DS)),d,wx,wz,this.y0+this.slope*al,wet);
      const roll=this.ph+(fr?.5:-.5)*this.tw,jack=fr?JACK*(left?de:-de)-JACK*.35*Math.abs(de):0;
      // jacking: caster and kingpin push the inside front wheel down and let the outside one up
      const c=(fr?FS:RS)/KT+S.h+jack+(fr||!this.wob?0:this.wob*.004*Math.sin(this.ang[2]+(left?0:2.4)))-(this.hv+roll*xl+this.th*zf),cd=-(this.hd+this.pd*xl+this.td*zf);
      let fz=c>0?c*KT+cd*CT:0;if(fz<0)fz=0;else if(fz>3600)fz=3600;fzs[w]=fz;this.lift[w]=c<0?-c:0;this.gh[w]=S.h;this.kerb[w]=S.kerb;this.grass[w]=S.grass;
      Fv+=fz;Mr+=fz*xl;Mp+=fz*zf;if(fr)Mf+=fz*xl;else Mb+=fz*xl;
      // contact patch velocity in wheel axes
      const pf=vf-r*xl,pl=vl+r*zf,dl=fr?(left?dL:dR):0,sd=fr?Math.sin(dl):0,cd2=fr?Math.cos(dl):1,vlo=pf*cd2+pl*sd,vla=-pf*sd+pl*cd2;
      const den=Math.max(Math.abs(vlo),2.6),rad=fr?RF:RR,om=fr?this.wf[w]:this.wa;
      let t=-vla/(den*AP);t=cl(t,-9,9);this.sy[w]+=(t-this.sy[w])*Math.min(1,(sp+3)*H/.13);
      const a=this.sy[w],k=cl((om*rad-vlo)/(den*KP),-12,12),s=Math.sqrt(a*a+k*k)+1e-6;
      const fn=(fr?FS:RS)*1.0,mu=mu0*(fr?this.gf:this.gr)*S.mu*cl(1.045-.115*(fz/fn-1)*(fr?.8:1),.62,1.16),f=mu*fz*Math.sin(PC*Math.atan(PB*s))/s;
      const fl=f*k,ft=f*a,rr=-S.rr*fz*cl(vlo*2,-1,1);this.sl[w]=s;
      // wheel spin, integrated implicitly so the stiff tyre stays stable at walking pace
      const stiff=f*rad*rad/(den*KP)*H;
      if(fr){this.wf[w]+=-fl*rad*H/(IFW+stiff);if(FB){const b=this.brk*FB*H/(IFW+stiff),o=this.wf[w];this.wf[w]=Math.abs(o)<=b?0:o-Math.sign(o)*b}this.ang[w]+=this.wf[w]*H}else{sumR+=fl*rad;CR+=stiff}
      const flo=fl+rr,ff=flo*cd2-ft*sd,fs=flo*sd+ft*cd2;Fz+=ff;Fx+=fs;Mz+=fs*zf-ff*xl}
    // live rear axle: one speed for both rear wheels, brake on the axle only
    {const Ie=I+CR;let w=this.wa+(axT-sumR)*H/Ie;const b=this.brk*RB*H/Ie;w=Math.abs(w)<=b?0:w-Math.sign(w)*b;this.wa=w;this.ang[2]+=w*H;this.ang[3]=this.ang[2];if(this.lock)this.we=Math.max(2600/RPM,w*RATIO)}
    // air, slope, a marshal's push
    const drag=.5*RHO*CDA*this.air*(1-this.draft)*vf*Math.abs(vf);Fz-=drag;Fz-=M*G*(this.slope*cosr+this.bk*sinr);Fx-=M*G*(this.bk*cosr-this.slope*sinr);
    if(this.push){Fz+=cl((this.pushV-vf)*500,-450,650);Mz+=cl((this.pushYaw-r)*1500,-1500,1500);Fx-=vl*200} // two marshals lift the bumper and swing it round
    const af=(Fz+(1-this.mk)*drag)/M,as=Fx/M;this.ax+=(af-this.ax)*.12;this.ay+=(as-this.ay)*.12;
    this.vx+=(af*sy+as*cy)*H;this.vz+=(af*cy-as*sy)*H;this.r+=Mz/IZ*H;
    if(sp<.6){this.r*=.97}
    {const gs=M*G*this.slope,gb=M*G*this.bk;this.hd+=(Fv/M-G-cl(vf*vf*(this.vc-this.k*this.bk),-6,14))*H;this.pd+=(Mr+CGH*(Fx+gb*cosr-gs*sinr))/IX*H;this.td+=(Mp+CGH*(Fz+gs*cosr+gb*sinr))/IY*H} // the slope pulls at the centre of mass, the tyres push at the ground: uphill the rear carries more
    {const g=this.gh,lo=Math.min(g[0],g[1],g[2],g[3]),hi=Math.max(g[0],g[1],g[2],g[3]);this.hv=cl(this.hv+this.hd*H,Math.min(lo,0)-.12,Math.max(hi,0)+.35)}   // measured from the ground under the wheels: beside the road it can lie a metre lower
    this.ph=cl(this.ph+this.pd*H,-.3,.3);this.th=cl(this.th+this.td*H,-.25,.25);
    // frame twist follows the difference between the moments at the two axles
    this.tw+=(cl((Mf-Mb)/(2*TWK),-.03,.03)-this.tw)*.25;
    this.x+=this.vx*H;this.z+=this.vz*H;this.yaw+=this.r*H;
    // barrier
    this.locate();const over=Math.abs(this.d)-WALLD[this.d>0?0:1][this.fi];if(over>0){const n=this.d>0?-1:1,nx=this.tz*n,nz=-this.tx*n,vn=this.vx*nx+this.vz*nz;this.x+=nx*over;this.z+=nz*over;if(vn<0){this.vx-=nx*vn*1.25;this.vz-=nz*vn*1.25;this.vx*=.8;this.vz*=.8;this.r*=.6;this.wall=Math.max(this.wall,-vn)}}
  }
}
// ---- the National car: four wheels on wishbones, springs and dampers, wings, a differential, six gears by paddle -----------
const M0=M;
class Car extends Kart{
  constructor(){super();this.fuel=0;this.wr=[0,0];this.we=(IDLE+100)/RPM;this.drs=0;this.boost=0;this.kl=1;this.kd=1;this.km=0;this.kw=1;this.el=EL?fresh():null;this.pedal=0;this.fz=[M*G*CGZ/WB/2,M*G*CGZ/WB/2,M*G*A/WB/2,M*G*A/WB/2];this.wash=0;this.wing=1;this.wingR=1;this.tp=[1,1,1,1];this.trr=[0,0,0,0];this.sink=[0,0,0,0];this.lock=false;this.te=[0,0,0,0];this.tg=[1,1,1,1]}  // te: heat made by each contact patch since the last look, tg: what tyres.js makes of it
  step(wet){
    const M=M0+this.fuel;                                                               // a full tank makes the car lazy: it gets quicker as the race goes on
    const sy=Math.sin(this.yaw),cy=Math.cos(this.yaw),sp=Math.hypot(this.vx,this.vz);
    {const e=cl((this.steerC-this.steer)*22,-1.5,1.5);this.sr+=cl(e-this.sr,-40*H,40*H);this.steer+=this.sr*H}this.thr+=cl(this.thrC-this.thr,-16*H,7*H);this.brk+=cl(this.brkC-this.brk,-10*H,10*H);
    const vf=this.vx*sy+this.vz*cy,vl=this.vx*cy-this.vz*sy,r=this.r;this.vf=vf;this.vl=vl;
    const de=this.steer+this.bend,dL=de*(1+.35*de),dR=de*(1-.35*de),mu0=muRoad(wet)*this.grip*(1+this.km*cl((58-vf)/30,0,1)),FS=M*G*CGZ/WB/2,RS=M*G*A/WB/2,fzs=this.fz,tn=this.tx,tm=this.tz,sinr=sy*tm-cy*tn,cosr=sy*tn+cy*tm;
    // wings: dirty air takes load, more of it at the front; a broken wing takes the rest
    const q=.5*RHO*CLA*this.kl*vf*vf,dF=q*AF*(1-.55*this.wash*this.kw)*(1-DLF*this.drs)*this.wing,dR_=q*(1-AF)*(1-.25*this.wash*this.kw)*(1-DLB*this.drs)*this.wingR;
    // gearbox: the ignition is cut for an instant, the clutch only gets the car off the line
    {const g=this.gear,road=Math.max(0,vf)/RR*RPM;
      if(this.shift>0){this.shift-=H;if(this.shift<=0){this.gear=this.next;this.lock=true;this.we=Math.max(IDLE/RPM,this.wa*GEARS[this.gear])}}
      else if(this.lock||g>0){if(g<NG&&this.thr>.25&&road*GEARS[g]>UP){this.next=g+1;this.shift=SHIFT;this.lock=false}
        else if(g>0&&road*GEARS[g-1]<(this.brk>.12?DOWN:DOWN-900)&&(this.brk>.12||road*GEARS[g]<4300)){this.next=g-1;this.shift=SHIFT*1.3;this.lock=false}}}
    const RT=GEARS[this.gear],wa=this.wa*RT,rpm=this.we*RPM,mot=5+rpm*.0042;let te=this.thr*torque(rpm)*this.power*this.mk*(1+BOOST*this.boost)-(1-this.thr)*mot;if(rpm<IDLE+200)te=Math.max(te,(IDLE+200-rpm)*.12);
    let axT=0,Iw=IRW;const off=this.shift>0||this.brk>.3&&vf<4||this.pedal>0;if(this.shift>0)te=-mot;
    if(this.lock){Iw+=IENG*RT*RT*.5;axT=te*RT*.92;if(this.gear===0&&wa*RPM<2300||off)this.lock=false}
    else{const cap=off?0:cl((rpm-IDLE-400)/1500,0,1)*CS.clutch,tc=cap*cl((this.we-wa)/25,-1,1);this.we+=(te-tc)/IENG*H;if(this.we<IDLE/RPM)this.we=IDLE/RPM;axT=tc*RT*.92;if(!off&&wa*RPM>2600&&Math.abs(this.we-wa)<12)this.lock=true}
    // the motor on the rear axle: pushes with what the battery may give, or turns braking (and, at the end of a straight, engine power) into charge
    if(EL){const e=this.el,v=Math.max(9,vf);let P=0;if(this.brk>.03&&vf>14){const F=this.brk*RB*2/RR*vf;P=-Math.min(HARV,F*1.35,e.back<LAPMAX+e.bonus?1e9:0)}else if(e.use>0&&this.thr>.02&&vf>8&&e.soc>2e4)P=e.use*this.thr*allowed(vf,e.over);else if(e.use<0&&this.thr>.3&&vf>25&&e.back<LAPMAX)P=CLIP*e.use;
      if(P>=0&&this.brk<=.03&&vf>14&&this.thr<.9&&e.back<LAPMAX&&e.soc<CAP){const w=Math.min(PART,(1-this.thr)*300e3)*EFF*H;e.soc+=w;e.back+=w}   // in a corner the engine has power to spare: it charges
      if(this.brk<=.03||vf<=14)axT+=P/v*RR*(P>0?EFF:1);const w=(P>0?-P:-P*EFF)*H;if(e.soc+w>CAP)e.soc=CAP;else{e.soc=Math.max(0,e.soc+w);if(w>0)e.back+=w}e.p=P}
    let Fx=0,Fz=0,Mz=0,Fv=0,Mp=0,Mr=0;const wr=this.wr,dw=wr[0]-wr[1],lim=45+.32*Math.abs(axT),tl=cl(dw*60,-lim,lim)*.5; // differential: both sides get the same, plus what its plates hold back
    for(let w=0;w<4;w++){const fr=w<2,left=(w&1)===0,xl=(fr?TF:TR)*(left?.5:-.5),zf=fr?A:-CGZ,st=fr?FS:RS,K_=fr?KF:KB,C_=fr?CF:CB;
      const wx=this.x+cy*xl+sy*zf,wz=this.z-sy*xl+cy*zf,al=xl*-sinr+zf*cosr,la=xl*cosr+zf*sinr,d=this.d+la-.5*this.k*al*al,sw=this.s+al;
      surf(sw,mod(this.fi+Math.round(al/DS)),d,wx,wz,this.y0+this.slope*al,wet);
      const c=st/K_+S.h-this.sink[w]-(this.hv+this.ph*xl+this.th*zf),cd=-(this.hd+this.pd*xl+this.td*zf);
      let fz=c>0?c*K_+cl(cd,-.9,.9)*C_:0;fz=fz<0?0:fz>18000?18000:fz;fzs[w]=fz;this.lift[w]=c<0?-c:0;this.gh[w]=S.h;this.kerb[w]=S.kerb;this.grass[w]=S.grass;
      Fv+=fz;Mr+=fz*xl;Mp+=fz*zf;
      const pf=vf-r*xl,pl=vl+r*zf,dl=fr?(left?dL:dR):0,sd=fr?Math.sin(dl):0,cd2=fr?Math.cos(dl):1,vlo=pf*cd2+pl*sd,vla=-pf*sd+pl*cd2;
      const den=Math.max(Math.abs(vlo),3.5),rad=fr?RF:RR,om=fr?this.wf[w]:wr[w-2];
      let t=cl(-vla/(den*AP),-9,9);this.sy[w]+=(t-this.sy[w])*Math.min(1,(sp+4)*H/.30);
      const a=this.sy[w],k=cl((om*rad-vlo)/(den*KP),-12,12),s=Math.sqrt(a*a+k*k)+1e-6;
      // the more load, the less grip per newton; the wide rear tyres stand more
      const mu=mu0*this.tg[w]*this.tp[w]*(fr?this.gf:this.gr*CS.rg)*S.mu*cl(1.03-CS.load*(fz/st-1),.62,1.12),f=mu*fz*Math.sin(PC*Math.atan(PB*s))/s;
      const fl=f*k,ft=f*a,rr=-((S.grass?S.rr*.9:.013)+this.trr[w])*fz*cl(vlo*2,-1,1);this.sl[w]=s;this.te[w]+=f*(a*a*AP+k*k*KP)*den*H*(S.grass?.3:1);
      const stiff=f*rad*rad/(den*KP)*H,I=fr?IFW:Iw,b=this.brk*(fr?FB:RB)*H/(I+stiff);let o=om+((fr?0:axT*.5+(left?-tl:tl))-fl*rad)*H/(I+stiff);o=Math.abs(o)<=b?0:o-Math.sign(o)*b;if(fr)this.wf[w]=o;else wr[w-2]=o;this.ang[w]+=o*H;
      const flo=fl+rr,ff=flo*cd2-ft*sd,fs=flo*sd+ft*cd2;Fz+=ff;Fx+=fs;Mz+=fs*zf-ff*xl}
    this.wa=(wr[0]+wr[1])/2;if(this.lock)this.we=Math.max(IDLE/RPM,this.wa*RT);
    const drag=.5*RHO*CDA*this.kd*this.air*(1-DRS*this.drs)*(1-this.draft)*vf*Math.abs(vf);Fz-=drag;Fz-=M*G*(this.slope*cosr+this.bk*sinr);Fx-=M*G*(this.bk*cosr-this.slope*sinr);
    if(this.push&&fzs[0]+fzs[1]+fzs[2]+fzs[3]>M*G*.4){const y=cl(this.pushYaw,-1,1)*Math.min(1,Math.abs(vf)/3+(this.pushV>0&&!(this.grass[2]+this.grass[3])?.35:0));Fz+=cl((this.pushV-vf)*2500,-2500,3000);Mz+=cl((y-r)*20000,-20000,20000);Fx-=vl*1500} // clutch and reverse gear: it turns only as it rolls, a little more on asphalt where the rear wheels can spin
    const af=(Fz+(1-this.mk)*drag)/M,as=Fx/M;this.ax+=(af-this.ax)*.12;this.ay+=(as-this.ay)*.12;
    this.vx+=(af*sy+as*cy)*H;this.vz+=(af*cy-as*sy)*H;this.r+=(Mz-350*r)/IZ*H;if(sp<.6)this.r*=.97;
    {const gs=M*G*this.slope,gb=M*G*this.bk;this.hd+=((Fv-dF-dR_)/M-G-cl(vf*vf*(this.vc-this.k*this.bk),-7,16))*H;this.pd+=(Mr+CGH*(Fx+gb*cosr-gs*sinr))/IX*H;this.td+=(Mp-dF*A+dR_*CGZ+CGH*(Fz+gs*cosr+gb*sinr))/IY*H}
    {const g=this.gh,lo=Math.min(g[0],g[1],g[2],g[3]),hi=Math.max(g[0],g[1],g[2],g[3]);this.hv=cl(this.hv+this.hd*H,Math.min(lo,0)-.12,Math.max(hi,0)+.35)}   // measured from the ground under the wheels: beside the road it can lie a metre lower
    this.ph=cl(this.ph+this.pd*H,-.3,.3);this.th=cl(this.th+this.td*H,-.25,.25);
    this.x+=this.vx*H;this.z+=this.vz*H;this.yaw+=this.r*H;
    this.locate();const over=Math.abs(this.d)-WALLD[this.d>0?0:1][this.fi];if(over>0){const n=this.d>0?-1:1,nx=this.tz*n,nz=-this.tx*n,vn=this.vx*nx+this.vz*nz;this.x+=nx*over;this.z+=nz*over;if(vn<0){this.vx-=nx*vn*1.2;this.vz-=nz*vn*1.2;this.vx*=.8;this.vz*=.8;this.r*=.6;this.wall=Math.max(this.wall,-vn)}}
  }
}
export const Body=CAR?Car:Kart;
// ---- kart against kart: oriented boxes ------------------------------------------------------------------------------
export const BL=CAR?CS.len/2:1.84/2,BW=CAR?CS.wid/2:1.36/2,BC=CAR?CS.mid-CGZ:.52-CGZ;                                            // half length, half width, box centre ahead of the centre of mass
const REACH=2*Math.hypot(BL,BW)+.2;
// returns the closing speed of the hit (0 = no touch); HIT holds the point and the direction from a to b
export const HIT={x:0,z:0,nx:0,nz:0};
export function collide(a,b){
  const sa=Math.sin(a.yaw),ca=Math.cos(a.yaw),sb=Math.sin(b.yaw),cb=Math.cos(b.yaw);
  const ax=a.x+sa*BC,az=a.z+ca*BC,bx=b.x+sb*BC,bz=b.z+cb*BC,dx=bx-ax,dz=bz-az;if(dx*dx+dz*dz>REACH*REACH)return 0;
  const cs=sa*sb+ca*cb,sn=Math.abs(sb*ca-cb*sa),ac=Math.abs(cs),e1=BL+BL*ac+BW*sn,e2=BW+BW*ac+BL*sn;
  const pa=dx*sa+dz*ca,qa=dx*ca-dz*sa,pb=dx*sb+dz*cb,qb=dx*cb-dz*sb;
  const o=[e1-Math.abs(pa),e2-Math.abs(qa),e1-Math.abs(pb),e2-Math.abs(qb)];let m=0;for(let i=0;i<4;i++){if(o[i]<=0)return 0;if(o[i]<o[m]-(i>1?.002:0))m=i}
  const ax4=[[sa,ca,pa],[ca,-sa,qa],[sb,cb,pb],[cb,-sb,qb]][m],g=ax4[2]>=0?1:-1,nx=ax4[0]*g,nz=ax4[1]*g,pen=o[m];
  // contact point: middle of the corners that are inside the other box
  let px=0,pz=0,n=0;const cor=(cx,cz,s,c,ox,oz,os,oc)=>{for(let i=0;i<4;i++){const l=i&1?BL:-BL,w=i&2?BW:-BW,x=cx+s*l+c*w,z=cz+c*l-s*w,u=x-ox,v=z-oz;if(Math.abs(u*os+v*oc)<BL+.02&&Math.abs(u*oc-v*os)<BW+.02){px+=x;pz+=z;n++}}};
  cor(ax,az,sa,ca,bx,bz,sb,cb);cor(bx,bz,sb,cb,ax,az,sa,ca);if(n){px/=n;pz/=n}else{px=(ax+bx)/2;pz=(az+bz)/2}
  const rax=px-a.x,raz=pz-a.z,rbx=px-b.x,rbz=pz-b.z;
  // yaw turns z towards x, so a point's velocity is v + r*(rz,-rx)
  const vx=b.vx+b.r*rbz-a.vx-a.r*raz,vz=b.vz-b.r*rbx-a.vz+a.r*rax,vn=vx*nx+vz*nz;
  const ta=raz*nx-rax*nz,tb=rbz*nx-rbx*nz;
  if(vn<0){const j=-(1+.18)*vn/(2/M+ta*ta/IZ+tb*tb/IZ);
    const tx=-nz,tz=nx,vt=vx*tx+vz*tz,ua=raz*tx-rax*tz,ub=rbz*tx-rbx*tz,jt=cl(-vt/(2/M+ua*ua/IZ+ub*ub/IZ),-.22*j,.22*j);
    const ix=nx*j+tx*jt,iz=nz*j+tz*jt;a.vx-=ix/M;a.vz-=iz/M;b.vx+=ix/M;b.vz+=iz/M;a.r-=(raz*ix-rax*iz)/IZ;b.r+=(rbz*ix-rbx*iz)/IZ}
  HIT.x=px;HIT.z=pz;HIT.nx=nx;HIT.nz=nz;const c=pen*.5;a.x-=nx*c;a.z-=nz*c;b.x+=nx*c;b.z+=nz*c;                                // separate fully: boxes never stay overlapped
  return Math.max(.001,-vn)}
// the speed up to which the battery helps in the race on this circuit, in balance with what a lap gives back
export const charge=(V)=>{const b=balance(V,LINES[1].K,DS,M,v=>.5*RHO*CDA*v*v*v);CUT=b.cut;return b};
