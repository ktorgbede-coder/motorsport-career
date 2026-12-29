// Lac Vernier: the lie of the land. The lap climbs 52 m from the lake shore (height 2) to the village and passes over itself on a viaduct on the way down. Pure functions, no rendering code.
import {current} from '../tracks.js';
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};export const S=ss;
const ON=current.theme==='vernier',C=ON?current.points:[],HS=ON?current.heights:[],VD=ON?current.viaduct:null;
// where two straights cross: the first one passes below. u along the lower road, v to its left; p along the upper one, e to its left
export const X0=VD&&(()=>{const n=C.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const[a,b]=C[i],[c,d]=C[(i+1)%n],[e,f]=C[j],[g,h]=C[(j+1)%n],D=(c-a)*(h-f)-(d-b)*(g-e);if(!D)continue;const t=((e-a)*(h-f)-(f-b)*(g-e))/D,u=((e-a)*(d-b)-(f-b)*(c-a))/D;
  if(t>0&&t<1&&u>0&&u<1){const l=Math.hypot(c-a,d-b),k=Math.hypot(g-e,h-f);return{x:a+(c-a)*t,z:b+(d-b)*t,lx:(c-a)/l,lz:(d-b)/l,ux:(g-e)/k,uz:(h-f)/k,half:VD.half,low:[i,j]}}}})();
// the lap as points about 9 m apart: straights and arcs. [x, z, height, metres from the start of the list, on the viaduct]
const RD=(()=>{const n=C.length,o=[];for(let i=0;i<n;i++){const[bx,bz,r]=C[i],[ax,az]=C[(i+n-1)%n],[cx,cz]=C[(i+1)%n];let ux=ax-bx,uz=az-bz,vx=cx-bx,vz=cz-bz;const lu=Math.hypot(ux,uz),lv=Math.hypot(vx,vz);ux/=lu;uz/=lu;vx/=lv;vz/=lv;
  const th=Math.acos(ux*vx+uz*vz),t=r/Math.tan(th/2),k=r/Math.sin(th/2)/Math.hypot(ux+vx,uz+vz),ox=bx+(ux+vx)*k,oz=bz+(uz+vz)*k,a0=Math.atan2(bz+uz*t-oz,bx+ux*t-ox);let da=Math.atan2(bz+vz*t-oz,bx+vx*t-ox)-a0;da-=Math.round(da/6.283185307)*6.283185307;
  const m=Math.max(2,Math.ceil(Math.abs(da)*r/9));for(let q=0;q<=m;q++)o.push([ox+r*Math.cos(a0+da*q/m),oz+r*Math.sin(a0+da*q/m)])}
  const p=[];for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/9));for(let q=0;q<m;q++)p.push([a[0]+(b[0]-a[0])*q/m,a[1]+(b[1]-a[1])*q/m,0,0,0])}
  let s=0;for(let i=0;i<p.length;i++){p[i][3]=s;const b=p[(i+1)%p.length];s+=Math.hypot(b[0]-p[i][0],b[1]-p[i][1])}p.L=s;return p})();
// heights along the lap: a smooth curve that never overshoots its keys
let curveAt=()=>0;
if(ON){const L=RD.L,K=HS.map(([x,z,h])=>{let w=1e12,q=null;for(const p of RD){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<w){w=d;q=p}}return[q[3],h]}).sort((a,b)=>a[0]-b[0]),n=K.length,at=i=>{const j=((i%n)+n)%n;return[K[j][0]+Math.floor(i/n)*L,K[j][1]]};
  const sl=i=>(at(i+1)[1]-at(i)[1])/(at(i+1)[0]-at(i)[0]),M=i=>{const a=sl(i-1),b=sl(i);if(a*b<=0)return 0;const u=at(i)[0]-at(i-1)[0],v=at(i+1)[0]-at(i)[0];return 3*(u+v)/((2*v+u)/a+(v+2*u)/b)};
  curveAt=s=>{let i=0;if(s<K[0][0])s+=L;while(i<n-1&&K[i+1][0]<=s)i++;const a=at(i),b=at(i+1),h=b[0]-a[0],t=(s-a[0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*M(i)+(-2*t3+3*t2)*b[1]+(t3-t2)*h*M(i+1)};
  for(const p of RD){p[2]=curveAt(p[3]);if(X0){const dx=p[0]-X0.x,dz=p[1]-X0.z;if(Math.abs(dx*X0.uz-dz*X0.ux)<1&&Math.abs(dx*X0.ux+dz*X0.uz)<X0.half+4)p[4]=1}}}
export const ROADH=RD;
// height of the two roads as straight lines in the neighbourhood of the crossing
const line=(ux,uz)=>{let q=null,w=1e12;for(let i=0;i<RD.length;i++){const p=RD[i],b=RD[(i+1)%RD.length],l=Math.hypot(b[0]-p[0],b[1]-p[1]);if(((b[0]-p[0])*ux+(b[1]-p[1])*uz)/l<.999)continue;const d=Math.hypot(p[0]-X0.x,p[1]-X0.z);if(d<w){w=d;q=p}}const s0=q[3]-((q[0]-X0.x)*ux+(q[1]-X0.z)*uz);return s=>curveAt((s0+s+RD.L)%RD.L)};
export const lowY=X0?line(X0.lx,X0.lz):()=>0,upY=X0?line(X0.ux,X0.uz):()=>0;
export const loc=(x,z,r={})=>{const a=x-X0.x,b=z-X0.z;r.u=a*X0.lx+b*X0.lz;r.v=a*X0.lz-b*X0.lx;r.p=a*X0.ux+b*X0.uz;r.e=a*X0.uz-b*X0.ux;return r};
const B=80,G=new Map(),S1=2*20*20,FOOT=RD.filter(p=>!p[4]),WIDE=FOOT.filter((_,i)=>i%7===0),S2=2*170*170;for(const p of FOOT){const k=Math.floor(p[0]/B)*4096+Math.floor(p[1]/B);G.has(k)?G.get(k).push(p):G.set(k,[p])}
const Q={};
export function slope(x,z){
  let a=0,b=0;const i=Math.floor(x/B),j=Math.floor(z/B);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const l=G.get((i+u)*4096+j+v);if(l)for(const p of l){const w=Math.exp(-((p[0]-x)**2+(p[1]-z)**2)/S1);a+=w*p[2];b+=w}}
  let c=0,e=1e-30,m=1e12;for(const p of WIDE){const d=(p[0]-x)**2+(p[1]-z)**2,w=Math.exp(-d/S2);if(d<m)m=d;c+=w*p[2];e+=w}
  const far=c/e,o=ss(b,.004,.5);let y=b>1e-9?a/b*o+far*(1-o):far;
  // the lower road runs in a hollow of its own below the viaduct
  if(X0){loc(x,z,Q);const v=Math.abs(Q.v),u=Math.abs(Q.u);if(u<210&&v<90){const t=lowY(Q.u)+.36*Math.max(0,v-14);if(t<y)y+=(t-y)*(1-ss(u,95,210))}}
  return y+(BED-y)*ss(shoreZ(x)-z,Math.abs(x+90)<384?-9.6:-8,Math.abs(x+90)<384?-1:3)}
// the lake: level of the water, its bed, and the line of the shore (quay wall before the pits, a natural bank further out)
export const SEA=-.35,BED=-9;export function shoreZ(x){return -196-ss(Math.abs(x+90),390,560)*(9+13*Math.sin(x*.0125+1)+5*Math.sin(x*.041))}
// lanes: the lake road behind the promenade, and the one through the village above the top corner
export const VLANES=[[[-760,250],[-700,330],[-600,430],[-520,560],[-505,700],[-520,840],[-470,960],[-360,1048],[-240,1078],[-110,1092],[20,1096],[140,1088],[250,1058],[345,1010],[440,930],[520,800],[600,640],[700,520],[770,470]],[[20,1096],[10,1140],[60,1190],[170,1205],[290,1170],[345,1010]],[[140,1088],[150,1140],[170,1205]]];
export const vlaneD=(x,z)=>{let m=1e9;for(const l of VLANES)for(let i=1;i<l.length;i++){const[a,b]=l[i-1],[c,d]=l[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-u*t,z-b-v*t))}return m};
