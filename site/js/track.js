// Circuit geometry: centre line, elevation, racing line and speed profile. No rendering code here.
// Corner points come from tracks.js: straights joined by constant-radius arcs, the way real circuits are drawn. Clockwise.
import {current} from './tracks.js';import {lie} from './venues/dunes_land.js';import {terrace} from './venues/volcano_land.js';import {bowl} from './venues/volcano_land.js';import {quay} from './venues/harbour_land.js';import {sierra} from './venues/kingsmere_land.js';import {aerodrome,banks} from './venues/kingsmere_land.js';import {vigne,berm} from './venues/castel_land.js';import {wadi,dune} from './venues/qasr_land.js';import {mesa} from './venues/redmesa_land.js';import {cave} from './venues/monte_land.js';import {slope as lakeside,X0 as VIA,upY} from './venues/vernier_land.js'; // dunes, volcano, arena, harbour, serra, kingsmere
// the road can be wider or narrower than usual: the pit wall side of the main straight stays where it is
export const WIDTH=current.width||9, HALF=WIDTH/2;
const Z0=-62+HALF-4.5,CP=current.points.map(p=>p[1]===-62?[p[0],Z0,p[2]]:p),WAVES=current.waves,RELIEF=current.relief,FLAT=current.flat||135;
/* a lap that passes over itself: where two straights cross, the first one dips under and the second climbs over on a bridge. ground() is the land: cutting for the lower road, embankments for the upper one, nothing under the bridge */
const CR=current.cross&&(()=>{const n=CP.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const[a,b]=CP[i],[c,d]=CP[(i+1)%n],[e,f]=CP[j],[g,h]=CP[(j+1)%n],D=(c-a)*(h-f)-(d-b)*(g-e);if(!D)continue;const t=((e-a)*(h-f)-(f-b)*(g-e))/D,u=((e-a)*(d-b)-(f-b)*(c-a))/D;if(t>0&&t<1&&u>0&&u<1){const l=Math.hypot(c-a,d-b),k=Math.hypot(g-e,h-f);return{x:a+(c-a)*t,z:b+(d-b)*t,lx:(c-a)/l,lz:(d-b)/l,ux:(g-e)/k,uz:(h-f)/k,...{up:current.cross.up,down:current.cross.down}}}}})();
const RU=38,RD=28,CUT=6.6;   // lengths of the ramps, half width of the cutting between the bridge walls
const climb=p=>CR.up*Math.exp(-((p/RU)**2)),dip=p=>CR.down*Math.exp(-((p/RD)**2)),fade=(v,a,b)=>{const t=Math.max(0,Math.min(1,(b-v)/(b-a)));return t*t*(3-2*t)};
function crossing(x,z){const dx=x-CR.x,dz=z-CR.z,u=dx*CR.lx+dz*CR.lz,v=Math.abs(dx*CR.lz-dz*CR.lx),p=dx*CR.ux+dz*CR.uz,q=Math.abs(dx*CR.uz-dz*CR.ux);return -dip(u)*fade(v,CUT,CUT+6)*(q<9&&v>CUT?0:1)+(v>CUT?climb(p)*fade(q,7,16):0)}
const START=-10;   // the line is on the main straight at this x
const land0=current.theme==='sakurano'?()=>0:current.theme==='serra'?sierra:current.theme==='castel'?vigne:current.theme==='mesa'?mesa:current.theme==='monte'||current.theme==='dun'||current.theme==='ceniza'||current.theme==='coolara'||current.theme==='valmont'?cave:current.theme==='vernier'?lakeside:current.theme==='qasr'?wadi:current.theme==='kingsmere'?(x,z)=>aerodrome(x,z,WAVES):(x,z)=>{ // gentle undulation at the circuit, hills beyond it
  const b=WAVES*(1.5*Math.sin(x*.021+1)*Math.cos(z*.026)+.7*Math.sin(x*.047+z*.031));
  let w=0;for(const[a,c,h,s]of RELIEF)w+=h*Math.exp(-((x-a)**2+(z-c)**2)/s);
  const r=Math.hypot(x/1.35,z), t=Math.max(0,Math.min(1,(r-FLAT)/260)), k=t*t*(3-2*t);
  const f=Math.max(0,Math.min(1,(r-560)/1100)),g=f*f*(3-2*f);
  return b+w+k*(16+13*Math.sin(x*.0065+z*.004)+8*Math.cos(z*.011-x*.007))+g*(95+62*Math.sin(x*.0031-z*.0019+1.3)+34*Math.cos(z*.0047+x*.0023));
};
export const ground=current.theme==='dunes'?(x,z)=>land0(x,z)+lie(x,z,track.dist(x,z)):current.theme==='volcano'?(x,z)=>land0(x,z)+terrace(x,z,track.dist(x,z),land0):current.theme==='arena'?(x,z)=>land0(x,z)+bowl(x,z,track):current.theme==='harbour'?(x,z)=>land0(x,z)+quay(x,z):current.theme==='kingsmere'?(x,z)=>land0(x,z)+banks(x,z,track):current.theme==='castel'?(x,z)=>land0(x,z)+berm(x,z,track,WIDTH):current.theme==='qasr'?(x,z)=>land0(x,z)+dune(x,z,track.dist(x,z)):CR?(x,z)=>land0(x,z)+crossing(x,z):land0; // dunes: real dunes rise beside this circuit; volcano: terraces between the legs; arena: a grass bank round the lap; harbour: the quay ends at the water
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
  for(let i=0;i<N;i++){Y[i]=land0(X[i],Z[i]);const dx=X[m(i+1)]-X[m(i-1)],dz=Z[m(i+1)]-Z[m(i-1)],l=Math.hypot(dx,dz);TX[i]=dx/l;TZ[i]=dz/l}
  for(let i=0;i<N;i++){const a=m(i-4),b=m(i+4);K[i]=(TX[b]*TZ[a]-TZ[b]*TX[a])/(8*ds)}
  // the crossing: which nodes are on the bridge or in the underpass, by direction of travel
  const LEVEL=new Int8Array(N);let cross=null;if(CR){let bu=0,bl=0,du=1e9,dl=1e9;for(let i=0;i<N;i++){const dx=X[i]-CR.x,dz=Z[i]-CR.z,u=dx*CR.lx+dz*CR.lz,p=dx*CR.ux+dz*CR.uz,al=TX[i]*CR.lx+TZ[i]*CR.lz>.9&&Math.abs(dx*CR.lz-dz*CR.lx)<2,au=TX[i]*CR.ux+TZ[i]*CR.uz>.9&&Math.abs(dx*CR.uz-dz*CR.ux)<2;
     if(al){Y[i]-=dip(u);if(Math.abs(u)<16)LEVEL[i]=-1;if(Math.abs(u)<dl){dl=Math.abs(u);bl=i}}else if(au){Y[i]+=climb(p);if(Math.abs(p)<16)LEVEL[i]=1;if(Math.abs(p)<du){du=Math.abs(p);bu=i}}}
    cross={...CR,upper:bu,lower:bl,cut:CUT,clear:Y[bu]-Y[bl]}}
  // a viaduct (vernier): the second pass runs on its own height, level 1 where the ground lies below it
  let deck=null;if(VIA){for(let i=0;i<N;i++){const dx=X[i]-VIA.x,dz=Z[i]-VIA.z,p=dx*VIA.ux+dz*VIA.uz,a=Math.abs(p);if(Math.abs(dx*VIA.uz-dz*VIA.ux)>2||a>VIA.half+60||TX[i]*VIA.ux+TZ[i]*VIA.uz<.9)continue;Y[i]+=(upY(p)-Y[i])*fade(a,VIA.half+12,VIA.half+60);if(a<VIA.half)LEVEL[i]=1;if(!deck||a<deck.a)deck={...VIA,a,upper:i}}
    let w=1e9;for(let i=0;i<N;i++){const d=Math.hypot(X[i]-VIA.x,Z[i]-VIA.z);if(TX[i]*VIA.lx+TZ[i]*VIA.lz>.9&&d<w){w=d;deck.lower=i}}deck.clear=Y[deck.upper]-Y[deck.lower]}
  // banked corners: how much the road rises per metre towards the driver's left. The inside is always the low side
  const BANK=new Float64Array(N);for(const[c,b]of current.bank||[]){const[cx,cz]=CP[c];let w=1e9,q=0;for(let i=0;i<N;i++){const d=Math.hypot(X[i]-cx,Z[i]-cz);if(d<w){w=d;q=i}}let a=q,e=q;while(Math.abs(K[m(a-1)])>.012&&q-a<200)a--;while(Math.abs(K[m(e+1)])>.012&&e-q<200)e++;const R=26/ds;for(let i=Math.round(a-R);i<=e+R;i++){const f=i<a?1-(a-i)/R:i>e?1-(i-e)/R:1,h=-Math.sign(K[m(q)])*b*f*f*(3-2*f),j=m(i);if(Math.abs(h)>Math.abs(BANK[j]))BANK[j]=h}}
  // a long banked curve over several corner points: the inside edge stays on the land, the outside climbs, eased over the run-in
  if(current.banking){const b=current.banking,at=c=>{let w=1e9,q=0;for(let i=0;i<N;i++){const d=Math.hypot(X[i]-CP[c][0],Z[i]-CP[c][1]);if(d<w){w=d;q=i}}return q};let a=at(b.from),e=at(b.to);const sg=-Math.sign(K[a]);while(Math.abs(K[m(a-1)])>.003)a--;while(Math.abs(K[m(e+1)])>.003)e++;const R=b.ramp/ds,q=[];
    for(let i=Math.round(a-R*.7);i<=e+R*.7;i++){const f=Math.min(1,(i-a+R*.7)/R,(e+R*.7-i)/R),g=Math.max(0,f*f*f*(f*(f*6-15)+10));BANK[m(i)]=sg*b.rise*g;Y[m(i)]+=b.rise*g*HALF}cross??0;current.bankAt=[m(a),m(e)]}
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
  const T={N,L,ds,X,Y,Z,TX,TZ,K,E,RK,m,LEVEL,cross,deck,BANK,z0:Z0};
  // height of the road surface d metres left of the centre line at node i: use this, not Y, for anything away from the centre
  T.yAt=(i,d)=>Y[i]+BANK[i]*Math.max(-HALF-1,Math.min(HALF+1,d));
  T.speed=(grip,vmax=33)=>{const V=new Float64Array(N);for(let i=0;i<N;i++)V[i]=Math.min(vmax,Math.sqrt(grip*9.81/Math.max(1e-4,Math.abs(RK[i]))));
    for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[m(i+1)]**2+2*grip*6.4*ds));return V};
  T.at=(s,arr)=>{const f=((s%L+L)%L)/ds,i=Math.floor(f)%N,t=f-Math.floor(f);return arr[i]+(arr[(i+1)%N]-arr[i])*t};
  // world position and heading for a distance and lateral offset
  T.pos=(s,d,o)=>{const f=((s%L+L)%L)/ds,i=Math.floor(f)%N,j=(i+1)%N,t=f-Math.floor(f),q=1-t,tx=TX[i]*q+TX[j]*t,tz=TZ[i]*q+TZ[j]*t;
    o.x=X[i]*q+X[j]*t+tz*d;o.z=Z[i]*q+Z[j]*t-tx*d;o.y=T.yAt(i,d)*q+T.yAt(j,d)*t;o.h=Math.atan2(tx,tz);o.pitch=Math.atan2(Y[j]-Y[i],ds);return o};
  // distance from any point to the centre line, on a coarse grid
  const big=current.cls==='car',xs=[Math.min(...X),Math.max(...X)],zs=[Math.min(...Z),Math.max(...Z)],G=big?4:2,W=big?Math.ceil((xs[1]-xs[0]+440)/G):360,H=big?Math.ceil((zs[1]-zs[0]+440)/G):260,x0=big?xs[0]-220:-W/2*G/1,z0=big?zs[0]-220:-H/2*G/1,near=new Float32Array(W*H),idx=new Int16Array(W*H);
  for(let a=0;a<H;a++)for(let b=0;b<W;b++){const x=x0+b*G,z=z0+a*G;let best=1e9,bi=0;for(let i=0;i<N;i+=3){if(deck&&LEVEL[i])continue;const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<best){best=d;bi=i}}near[a*W+b]=Math.sqrt(best);idx[a*W+b]=bi}
  T.dist=(x,z)=>{const u=(x-x0)/G,v=(z-z0)/G;if(u<0||v<0||u>=W-1||v>=H-1)return 200;const i=u|0,j=v|0,p=u-i,q=v-j,g=(a,b)=>near[b*W+a];return (g(i,j)*(1-p)+g(i+1,j)*p)*(1-q)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*q};
  T.nearest=(x,z)=>{const i=Math.max(0,Math.min(W-1,Math.round((x-x0)/G))),j=Math.max(0,Math.min(H-1,Math.round((z-z0)/G)));let c=idx[j*W+i],bd=1e9,bi=c;for(let k=-8;k<=8;k++){const q=m(c+k),d=(X[q]-x)**2+(Z[q]-z)**2;if(d<bd){bd=d;bi=q}}return bi};
  return T}
export const track=build();track.info=current;
