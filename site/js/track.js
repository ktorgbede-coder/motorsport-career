// Circuit geometry: centre line, elevation, racing line and speed profile. No rendering code here.
// Corner points come from tracks.js: straights joined by constant-radius arcs, the way real circuits are drawn. Clockwise.
import {current} from './tracks.js';
const CP=current.points,WAVES=current.waves,RELIEF=current.relief;
const START=-10;   // the line is on the main straight at this x
export const WIDTH=9, HALF=WIDTH/2;
export const ground=(x,z)=>{ // gentle undulation at the circuit, hills beyond it
  const b=WAVES*(1.5*Math.sin(x*.021+1)*Math.cos(z*.026)+.7*Math.sin(x*.047+z*.031));
  let w=0;for(const[a,c,h,s]of RELIEF)w+=h*Math.exp(-((x-a)**2+(z-c)**2)/s);
  const r=Math.hypot(x/1.35,z), t=Math.max(0,Math.min(1,(r-135)/260)), k=t*t*(3-2*t);
  const f=Math.max(0,Math.min(1,(r-560)/1100)),g=f*f*(3-2*f);
  return b+w+k*(16+13*Math.sin(x*.0065+z*.004)+8*Math.cos(z*.011-x*.007))+g*(95+62*Math.sin(x*.0031-z*.0019+1.3)+34*Math.cos(z*.0047+x*.0023));
};
function build(){
  const n=CP.length,line=[],raw=[];
  for(let i=0;i<n;i++){const[bx,bz,r]=CP[i],[ax,az]=CP[(i+n-1)%n],[cx,cz]=CP[(i+1)%n];let ux=ax-bx,uz=az-bz,vx=cx-bx,vz=cz-bz;const lu=Math.hypot(ux,uz),lv=Math.hypot(vx,vz);ux/=lu;uz/=lu;vx/=lv;vz/=lv;
    const th=Math.acos(ux*vx+uz*vz),t=r/Math.tan(th/2),k=r/Math.sin(th/2)/Math.hypot(ux+vx,uz+vz),ox=bx+(ux+vx)*k,oz=bz+(uz+vz)*k,a0=Math.atan2(bz+uz*t-oz,bx+ux*t-ox);let da=Math.atan2(bz+vz*t-oz,bx+vx*t-ox)-a0;da-=Math.round(da/6.283185307)*6.283185307;
    for(let q=0;q<=40;q++)line.push([ox+r*Math.cos(a0+da*q/40),oz+r*Math.sin(a0+da*q/40)])}
  line.push([START,CP[0][1]]);line.unshift(line.pop());
  // even spacing, then a short running average so the steering builds up and unwinds as it does on a real corner
  {const l=[0];for(let i=0;i<line.length;i++){const a=line[i],b=line[(i+1)%line.length];l.push(l[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
   const M=Math.round(l[line.length]/.5),P=[];for(let i=0,j=0;i<M;i++){const s=i*l[line.length]/M;while(l[j+1]<s)j++;const t=(s-l[j])/(l[j+1]-l[j]||1),a=line[j],b=line[(j+1)%line.length];P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
   let A=P;for(let r=0;r<2;r++)A=A.map((_,i)=>{let x=0,z=0;for(let k=-6;k<=6;k++){const p=A[(i+k+M)%M];x+=p[0];z+=p[1]}return[x/13,z/13]});raw.push(...A)}
  let len=[0];for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length];len.push(len[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const L=len[raw.length],N=Math.round(L/.75),ds=L/N,X=new Float64Array(N),Z=new Float64Array(N);
  for(let i=0,j=0;i<N;i++){const s=i*ds;while(len[j+1]<s)j++;const t=(s-len[j])/(len[j+1]-len[j]),a=raw[j],b=raw[(j+1)%raw.length];X[i]=a[0]+(b[0]-a[0])*t;Z[i]=a[1]+(b[1]-a[1])*t}
  const m=i=>(i%N+N)%N,Y=new Float64Array(N),TX=new Float64Array(N),TZ=new Float64Array(N),K=new Float64Array(N);
  for(let i=0;i<N;i++){Y[i]=ground(X[i],Z[i]);const dx=X[m(i+1)]-X[m(i-1)],dz=Z[m(i+1)]-Z[m(i-1)],l=Math.hypot(dx,dz);TX[i]=dx/l;TZ[i]=dz/l}
  for(let i=0;i<N;i++){const a=m(i-4),b=m(i+4);K[i]=(TX[b]*TZ[a]-TZ[b]*TX[a])/(8*ds)}
  // left normal (x,z)=(TZ,-TX): positive lateral offset is the driver's left
  const NX=i=>TZ[i],NZ=i=>-TX[i];
  // racing line: relax lateral offsets so the path bends as little as possible
  const E=new Float64Array(N),lim=HALF-1.0,st=6;
  for(const g of [24,12,6,3]){for(let it=0;it<(g>6?500:350);it++)for(let i=0;i<N;i++){
    const a=m(i-g),b=m(i+g),ax=X[a]+NX(a)*E[a],az=Z[a]+NZ(a)*E[a],bx=X[b]+NX(b)*E[b],bz=Z[b]+NZ(b)*E[b];
    const e=((ax+bx)/2-X[i])*NX(i)+((az+bz)/2-Z[i])*NZ(i);E[i]+=(Math.max(-lim,Math.min(lim,e))-E[i])*.6}}
  for(let r=0;r<6;r++){const c=E.slice();for(let i=0;i<N;i++)E[i]=(c[m(i-2)]+c[m(i-1)]+c[i]+c[m(i+1)]+c[m(i+2)])/5}
  const RK=new Float64Array(N);
  for(let i=0;i<N;i++){const q=k=>{k=m(k);return[X[k]+NX(k)*E[k],Z[k]+NZ(k)*E[k]]},a=q(i-5),b=q(i),c=q(i+5),A=Math.hypot(b[0]-a[0],b[1]-a[1]),B=Math.hypot(c[0]-b[0],c[1]-b[1]),C=Math.hypot(c[0]-a[0],c[1]-a[1]);
    RK[i]=2*((c[0]-a[0])*(b[1]-a[1])-(b[0]-a[0])*(c[1]-a[1]))/(A*B*C)}
  const T={N,L,ds,X,Y,Z,TX,TZ,K,E,RK,m};
  T.speed=(grip,vmax=33)=>{const V=new Float64Array(N);for(let i=0;i<N;i++)V[i]=Math.min(vmax,Math.sqrt(grip*9.81/Math.max(1e-4,Math.abs(RK[i]))));
    for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[m(i+1)]**2+2*grip*6.4*ds));return V};
  T.at=(s,arr)=>{const f=((s%L+L)%L)/ds,i=Math.floor(f)%N,t=f-Math.floor(f);return arr[i]+(arr[(i+1)%N]-arr[i])*t};
  // world position and heading for a distance and lateral offset
  T.pos=(s,d,o)=>{const f=((s%L+L)%L)/ds,i=Math.floor(f)%N,j=(i+1)%N,t=f-Math.floor(f),q=1-t,tx=TX[i]*q+TX[j]*t,tz=TZ[i]*q+TZ[j]*t;
    o.x=X[i]*q+X[j]*t+tz*d;o.z=Z[i]*q+Z[j]*t-tx*d;o.y=Y[i]*q+Y[j]*t;o.h=Math.atan2(tx,tz);o.pitch=Math.atan2(Y[j]-Y[i],ds);return o};
  // distance from any point to the centre line, on a coarse grid
  const G=2,W=360,H=260,x0=-W/2*G/1,z0=-H/2*G/1,near=new Float32Array(W*H),idx=new Int16Array(W*H);
  for(let a=0;a<H;a++)for(let b=0;b<W;b++){const x=x0+b*G,z=z0+a*G;let best=1e9,bi=0;for(let i=0;i<N;i+=3){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<best){best=d;bi=i}}near[a*W+b]=Math.sqrt(best);idx[a*W+b]=bi}
  T.dist=(x,z)=>{const u=(x-x0)/G,v=(z-z0)/G;if(u<0||v<0||u>=W-1||v>=H-1)return 200;const i=u|0,j=v|0,p=u-i,q=v-j,g=(a,b)=>near[b*W+a];return (g(i,j)*(1-p)+g(i+1,j)*p)*(1-q)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*q};
  T.nearest=(x,z)=>{const i=Math.max(0,Math.min(W-1,Math.round((x-x0)/G))),j=Math.max(0,Math.min(H-1,Math.round((z-z0)/G)));let c=idx[j*W+i],bd=1e9,bi=c;for(let k=-8;k<=8;k++){const q=m(c+k),d=(X[q]-x)**2+(Z[q]-z)**2;if(d<bd){bd=d;bi=q}}return bi};
  return T}
export const track=build();track.info=current;
