// The country round Castelnuovo: parcels of vines, olives, stubble and meadow with their borders. The pattern repeats every PX by PZ metres, so one picture covers land without end.
// Pure functions; castel.js reads the same parcels as pictures in the ground shader and plants the rows on them.
import {LANES,laneD,KEEP} from './castel_town.js';import {HILL,HILLR} from './castel_land.js';
export const MS=2.5,MW=1024,MH=820,PX=MS*MW,PZ=MS*MH,X0=-1080,Z0=-725,ROW=2.6,GX=20,GZ=16;
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},hs=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7+5.3)*43758.5453;return s-Math.floor(s)},md=(a,n)=>((a%n)+n)%n;
export const SEED=[];for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const q=hs(i,j,3),base=hs(i>>1,j>>1,9)*Math.PI;SEED.push({i:j*GX+i,x:(i+.12+.76*hs(i,j,1))*PX/GX,z:(j+.12+.76*hs(i,j,2))*PZ/GZ,k:q<.52?0:q<.67?1:q<.80?2:q<.91?3:4,th:Math.round(md(base+(hs(i,j,4)<.3?Math.PI/2:0)+(hs(i,j,5)-.5)*.35,Math.PI)/Math.PI*250),t:hs(i,j,6)})}
// {s: the parcel, e: metres to its border}
export function parcel(x,z){const u=md(x-X0,PX),v=md(z-Z0,PZ),a=Math.floor(u/PX*GX),b=Math.floor(v/PZ*GZ);let d1=1e12,d2=1e12,s1=null,s2=null,p1,p2;const wx=u+7*Math.sin(v*2*Math.PI*9/PZ),wz=v+7*Math.sin(u*2*Math.PI*11/PX);
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const s=SEED[md(b+j,GZ)*GX+md(a+i,GX)],sx=s.x+Math.floor((a+i)/GX)*PX,sz=s.z+Math.floor((b+j)/GZ)*PZ,d=(sx-wx)**2+(sz-wz)**2;if(d<d1){d2=d1;s2=s1;p2=p1;d1=d;s1=s;p1=[sx,sz]}else if(d<d2){d2=d;s2=s;p2=[sx,sz]}}
  return{s:s1,e:(d2-d1)/(2*Math.hypot(p1[0]-p2[0],p1[1]-p2[1]))}}
let T=null,DN=[];export const setTrack=t=>{T=t;DN=[...Array(180)].map((_,i)=>[T.X[Math.floor(i*T.N/180)],T.Z[Math.floor(i*T.N/180)]])};
// T.dist ends at 200 m; this one goes on
export const dT=(x,z)=>{const d=T.dist(x,z);if(d<150)return d;let m=1e12;for(const q of DN)m=Math.min(m,(q[0]-x)**2+(q[1]-z)**2);return Math.sqrt(m)};
// 1 where a farmer works the land, 0 at the circuit, on the town hill, on roads
export function worked(x,z){if(x>-1000&&x<1300&&z>-500&&z<1200){const d=T.dist(x,z);if(d<41)return 0;if(x>-300&&x<300&&z>-330&&z<-40)return 0;const r=Math.hypot(x-HILL[0],z-HILL[1]);if(r<HILLR+9)return 0;
    if(d<66){const i=T.nearest(x,z),b=T.BANK[i],s=(x-T.X[i])*T.TZ[i]-(z-T.Z[i])*T.TX[i];if(Math.abs(b)>.12&&s*b>0)return 0}}
  if(laneD(x,z)<5.2)return 0;for(const k of KEEP)if(Math.hypot(x-k[0],z-k[1])<k[2])return 0;return 1}
export function maps(THREE){const A=new Uint8Array(MW*MH*4),B=new Uint8Array(MW*MH*4);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const x=X0+(i+.5)*MS,z=Z0+(j+.5)*MS,p=parcel(x,z),o=(j*MW+i)*4;A[o]=p.s.k*40+20;A[o+1]=p.s.th;A[o+2]=p.s.t*255;A[o+3]=255;B[o]=Math.min(255,p.e*8);B[o+1]=worked(x,z)*255;B[o+2]=Math.min(255,dT(x,z)/2);B[o+3]=255}
  const f=(d,n)=>{const t=new THREE.DataTexture(d,MW,MH,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=n?THREE.NearestFilter:THREE.LinearFilter;t.needsUpdate=true;return t};return[f(A,1),f(B,0)]}
