// Red Mesa: the lie of the land. The road runs from the pits (height 0) through a dry river and up to the edge of a mesa. Pure functions, no rendering code.
import {current} from '../tracks.js';
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const ON=current.theme==='mesa',C=ON?current.points:[],HS=ON?current.heights:[];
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
export function mesa(x,z){
  let a=0,b=0;const i=Math.floor(x/B),j=Math.floor(z/B);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const l=G.get((i+u)*4096+j+v);if(l)for(const p of l){const w=Math.exp(-((p[0]-x)**2+(p[1]-z)**2)/S1);a+=w*p[2];b+=w}}
  let c=0,e=1e-30,m=1e12;for(const p of WIDE){const d=(p[0]-x)**2+(p[1]-z)**2,w=Math.exp(-d/S2);if(d<m)m=d;c+=w*p[2];e+=w}
  const D=Math.sqrt(m),far=c/e*(1-ss(D,300,900)),o=ss(b,.004,.5);return b>1e-9?a/b*o+far*(1-o):far}

// ---- features away from the road, for the ground and for what stands on it
export const S=ss;
const line=P=>{const E=[];let s=0;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],u=c-a,v=d-b,l=Math.hypot(u,v);E.push([a,b,u,v,l*l,s,l]);s+=l}return(x,z)=>{let m=1e18,at=0,sg=1;for(const[a,b,u,v,q,s0,l]of E){const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/q)),dx=x-a-u*t,dz=z-b-v*t,d=dx*dx+dz*dz;if(d<m){m=d;at=s0+l*t;sg=u*dz-v*dx>0?1:-1}}return[Math.sqrt(m),at,sg]}};
const curve=(P,k)=>{for(let r=0;r<k;r++){const o=[P[0]];for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1];o.push([a*.75+c*.25,b*.75+d*.25],[a*.25+c*.75,b*.25+d*.75])}o.push(P.at(-1));P=o}return P};
// the dry wash that the road dips through, down to the clay pan inside the lap
export const WASH=curve([[700,-1500],[470,-1180],[330,-960],[150,-840],[60,-690],[-40,-560],[-92,-424],[-150,-330],[-270,-300],[-360,-330]],3),PAN=[-420,-345,62,38];
export const washAt=line(WASH);const WX=washAt(-92,-424)[1];   // WX: where the road crosses it
// the canyon beyond the top corner: course of the river, half the distance between the rims
export const RIVER=curve([[-120,-2600],[-420,-1900],[-560,-1420],[-850,-1110],[-1215,-1060],[-1450,-860],[-1530,-600],[-1760,-330],[-2150,-120],[-2500,300],[-3300,700]],3),CW=128;
export const riverAt=line(RIVER);
export const rimW=(s,g)=>CW+20*Math.sin(s*.0083+g*1.7)+11*Math.sin(s*.021+g*2.9)+5*Math.sin(s*.057+g);
// Red Mesa itself stands inside the lap: centre, half axes at the foot of the cliff, height
export const RED=[-632,-548,128,74,78];
const hs=(i,j)=>{let h=Math.imul(i,374761393)^Math.imul(j,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// smooth random heights, -1 to 1
export const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10);return 2*((hs(i,j)*(1-a)+hs(i+1,j)*a)*(1-b)+(hs(i,j+1)*(1-a)+hs(i+1,j+1)*a)*b)-1};
const nn=(x,z)=>{const p=x+70*vn(x/170+3,z/170),q=z+70*vn(x/170,z/170+7);return vn(p/260,q/330)+.45*vn(p/95+5,q/120)+.18*vn(p/34,q/37+2)};
export const FLOOR=-74;
// levelled places: county road, car park behind the stand, camps [x,z,half length,half depth,turn]
export const cRoad=x=>158+16*Math.sin(x*.0031+.6)+9*Math.sin(x*.0011),PARK=[20,95,150,34],CAMPS=[[318,-352,64,36,-.409],[-935,-158,46,29,-.2]];
const level=(x,z)=>{let k=ss(Math.abs(z-cRoad(x)),12,46);const a=Math.max(Math.abs(x-PARK[0])-PARK[2]-8,Math.abs(z-PARK[1])-PARK[3]-6);k*=ss(a,0,38);const b=Math.max(Math.abs(x-250)-34,Math.abs(z-116)-22);k*=ss(b,0,30);for(const c of CAMPS)k*=ss(Math.hypot((x-c[0])/(c[2]+8),(z-c[1])/(c[3]+8)),1,1.7);return k};
// the land away from the road: benches of bare rock with low steps, the wash, the canyon, plains that rise to the far cliffs
export function outside(x,z,y,d){const k=ss(d,40,120);if(!k)return y;const r=Math.hypot(x+250,z+420);
  let b=4.6*nn(x,z)+2.4;const st=3.1,q=b/st,f=q-Math.floor(q);b=b*.45+.55*st*(Math.floor(q)+ss(f,.80,1));
  const w=washAt(x,z);b*=ss(w[0],16,90)*level(x,z);let v=y+k*(b+ss(r,900,2600)*34+ss(r,2400,4200)*60);
  const wk=ss(d,36.4,46);v-=wk*(3.1*(1-ss(w[0]+2*Math.sin(w[1]*.05),11,22)));
  // the wash is the lowest line of the land: it comes down from the north, passes below the road and ends in the pan
  {const t=-16.4+ss(WX-w[1],40,1100)*17-ss(w[1]-WX,20,260)*1.2;v+=(Math.min(v,t)-v)*ss(d,36.4,48)*(1-ss(w[0]+4*Math.sin(w[1]*.021),13,64))}
  const p=Math.hypot((x-PAN[0])/PAN[2],(z-PAN[1])/PAN[3]);v+=(Math.min(v,-17.4)-v)*k*(1-ss(p,.8,1.7));
  if(x<200&&z<900){const c=riverAt(x,z);if(c[0]<CW+240){const g=c[2],e=c[0]-rimW(c[1],g);if(g<0)v+=(Math.max(v,17)-v)*(1-ss(e,20,230));else v+=(62-v)*(1-ss(e,60,230));if(e<4)v=FLOOR-24}}return v}
