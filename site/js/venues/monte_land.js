// Montefiore: the lie of the land. The road runs along the rim (height 0), 46 m down into a marble quarry and back up. Pure functions, no rendering code.
import {current} from '../tracks.js';import {hill} from './castel_land.js';
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const ON=['monte','dun','ceniza','coolara','valmont'].includes(current.theme),C=ON?current.points:[],HS=ON?current.heights:[];
// the lap as points about 9 m apart: straights and arcs
const RD=(()=>{const n=C.length,o=[];for(let i=0;i<n;i++){const[bx,bz,r]=C[i],[ax,az]=C[(i+n-1)%n],[cx,cz]=C[(i+1)%n];let ux=ax-bx,uz=az-bz,vx=cx-bx,vz=cz-bz;const lu=Math.hypot(ux,uz),lv=Math.hypot(vx,vz);ux/=lu;uz/=lu;vx/=lv;vz/=lv;
  const th=Math.acos(ux*vx+uz*vz),t=r/Math.tan(th/2),k=r/Math.sin(th/2)/Math.hypot(ux+vx,uz+vz),ox=bx+(ux+vx)*k,oz=bz+(uz+vz)*k,a0=Math.atan2(bz+uz*t-oz,bx+ux*t-ox);let da=Math.atan2(bz+vz*t-oz,bx+vx*t-ox)-a0;da-=Math.round(da/6.283185307)*6.283185307;
  const m=Math.max(2,Math.ceil(Math.abs(da)*r/9));for(let q=0;q<=m;q++)o.push([ox+r*Math.cos(a0+da*q/m),oz+r*Math.sin(a0+da*q/m),0,0])}
  const p=[];for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/9));for(let q=0;q<m;q++)p.push([a[0]+(b[0]-a[0])*q/m,a[1]+(b[1]-a[1])*q/m,0,0])}
  let s=0;for(let i=0;i<p.length;i++){p[i][3]=s;const b=p[(i+1)%p.length];s+=Math.hypot(b[0]-p[i][0],b[1]-p[i][1])}p.L=s;return p})();
// heights along the lap: a smooth curve that never overshoots its keys
if(ON){const L=RD.L,K=HS.map(([x,z,h])=>{let w=1e12,q=null;for(const p of RD){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<w){w=d;q=p}}return[q[3],h]}).sort((a,b)=>a[0]-b[0]),n=K.length,at=i=>{const j=((i%n)+n)%n;return[K[j][0]+Math.floor(i/n)*L,K[j][1]]};
  const sl=i=>(at(i+1)[1]-at(i)[1])/(at(i+1)[0]-at(i)[0]),M=i=>{const a=sl(i-1),b=sl(i);if(a*b<=0)return 0;const u=at(i)[0]-at(i-1)[0],v=at(i+1)[0]-at(i)[0];return 3*(u+v)/((2*v+u)/a+(v+2*u)/b)};
  for(const p of RD){let s=p[3],i=0;if(s<K[0][0])s+=L;while(i<n-1&&K[i+1][0]<=s)i++;const a=at(i),b=at(i+1),h=b[0]-a[0],t=(s-a[0])/h,t2=t*t,t3=t2*t;p[2]=(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*M(i)+(-2*t3+3*t2)*b[1]+(t3-t2)*h*M(i+1)}}
export const ROADH=RD;
const B=80,G=new Map(),S1=2*20*20,WIDE=RD.filter((_,i)=>i%7===0),S2=2*170*170;for(const p of RD){const k=Math.floor(p[0]/B)*4096+Math.floor(p[1]/B);G.has(k)?G.get(k).push(p):G.set(k,[p])}
export function cave(x,z){
  let a=0,b=0;const i=Math.floor(x/B),j=Math.floor(z/B);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const l=G.get((i+u)*4096+j+v);if(l)for(const p of l){const w=Math.exp(-((p[0]-x)**2+(p[1]-z)**2)/S1);a+=w*p[2];b+=w}}
  let c=0,e=1e-30,m=1e12;for(const p of WIDE){const d=(p[0]-x)**2+(p[1]-z)**2,w=Math.exp(-d/S2);if(d<m)m=d;c+=w*p[2];e+=w}
  const D=Math.sqrt(m),far=c/e*(1-ss(D,300,900)),o=ss(b,.004,.5);return b>1e-9?a/b*o+far*(1-o):far}

// ---- away from the road: how far the mountain stands above the road outside and inside the lap, and where marble was cut [x, z, outside, inside, quarry outside, quarry inside]
export const S=ss;
const OFF=[[-640,-62,0,0,0,0],[-300,-62,0,0,0,0],[420,-62,0,0,0,0],[640,20,6,1,0,0],[670,110,16,5,.4,.2],[655,250,44,22,1,1],[655,400,66,36,1,1],[640,560,88,38,1,1],[460,710,110,26,1,1],[260,740,118,0,1,1],[40,770,114,0,1,1],[-330,690,96,0,1,1],[-300,470,54,0,1,1],[-20,415,15,0,1,1],[270,450,12,14,1,1],[330,325,9,26,1,1],[170,235,2,4,.8,.1],[-260,250,12,0,.8,0],[-420,150,6,0,0,0],[-560,190,4,0,0,0],[-690,70,2,0,0,0]];
const G0=-1048,G1=-376,GS=8,GW=264,GH=212;let F=null;
const near=(x,z)=>{let w=1e12,q=null;for(const p of RD){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<w){w=d;q=p}}return q};
function table(){const K=OFF.map(([x,z,...v])=>[near(x,z)[3],v]).sort((a,b)=>a[0]-b[0]),L=RD.L,n=K.length,at=s=>{let i=n-1;for(let j=0;j<n;j++)if(K[j][0]<=s)i=j;if(s<K[0][0])i=n-1;const a=K[i],b=K[(i+1)%n];let u=s-a[0],l=b[0]-a[0];if(u<0)u+=L;if(l<=0)l+=L;const t=ss(u/l,0,1);return a[1].map((v,k)=>v+(b[1][k]-v)*t)};
  const P=RD.filter((_,i)=>i%3===0).map(p=>[p[0],p[1],p[2],at(p[3])]),N=GW*GH;F={off:new Float32Array(N),q:new Float32Array(N),ry:new Float32Array(N),d:new Float32Array(N),in:new Uint8Array(N)};
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=G0+i*GS,z=G1+j*GS,o=j*GW+i;let c=false;for(let a=0,b=P.length-1;a<P.length;b=a++)if((P[a][1]>z)!==(P[b][1]>z)&&x<(P[b][0]-P[a][0])*(z-P[a][1])/(P[b][1]-P[a][1]||1e-9)+P[a][0])c=!c;
    let w=0,f=0,q=0,m=1e12,y=0,g=0;const k=c?1:0;for(const p of P){const d=(p[0]-x)**2+(p[1]-z)**2,e=1/(d+30);const e2=e*Math.sqrt(e);w+=e2;f+=e2*p[3][k];q+=e2*p[3][k+2];const h=e*e;g+=h;y+=h*p[2];if(d<m)m=d}
    F.off[o]=f/w;F.q[o]=q/w;F.ry[o]=y/g;F.d[o]=Math.sqrt(m);F.in[o]=k}
  return F}
const R4={};
// {off: metres the mountain stands above the road, q: 0..1 cut marble, ry: height of the road beside, d: metres to it}
export function field(x,z,r=R4){F||table();const u=Math.max(0,Math.min(GW-1.001,(x-G0)/GS)),v=Math.max(0,Math.min(GH-1.001,(z-G1)/GS)),i=u|0,j=v|0,a=u-i,b=v-j,o=j*GW+i,g=A=>(A[o]*(1-a)+A[o+1]*a)*(1-b)+(A[o+GW]*(1-a)+A[o+GW+1]*a)*b;r.off=g(F.off);r.q=g(F.q);r.ry=g(F.ry);r.d=g(F.d);r.in=F.in[(j+(b>.5?1:0))*GW+i+(a>.5?1:0)];return r}
const hs=(i,j)=>{let h=Math.imul(i,374761393)^Math.imul(j,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// smooth random heights, -1 to 1
export const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return 2*((hs(i,j)*(1-a)+hs(i+1,j)*a)*(1-b)+(hs(i,j+1)*(1-a)+hs(i+1,j+1)*a)*b)-1};
const gul=(x,z)=>.6-1.4*Math.abs(vn(x/83+.3*vn(z/60,x/70),z/190))-.6*Math.abs(vn(x/37+5,z/61));
// the mountain as it would stand without the terraces of the quarry
export function outside(x,z,y){const f=field(x,z),q=ss(f.q,.35,.65),k=ss(f.d,36,112)*(1-q)+ss(f.d,31.5,34)*q,far=ss(f.d,45,140);
  let v=y+f.off*k*(1+.0011*Math.max(0,f.d-60));v+=far*(1-.85*q*(1-ss(f.off,3,15)))*(3.0*vn(x/90,z/80)+1.3*vn(x/33+7,z/31))+far*ss(f.off,30,90)*(11*gul(x,z)+4*vn(x/47,z/39+3));
  return v+hill(x,z,v)}
