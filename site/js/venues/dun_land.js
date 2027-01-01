// Dunmarrow Head: the lie of the land. A green headland on Ireland's Atlantic coast, 118 m above the sea; the edge of the cliffs, the fields between dry stone walls, lanes and places. Pure functions, no rendering code.
// Heights beside the road come from cave() in monte_land.js (track.js).
import {current} from '../tracks.js';import {ROADH,S as ss,vn} from './monte_land.js';
export {ss,vn};
// Isla Ceniza (ceniza.js) uses the same tools for its coast: an island, listed once round with the sea on the right-hand side
const ISLE=current.theme==='ceniza';export const SEA=ISLE?-26:-118,ON=ISLE||current.theme==='dun',MID=ISLE?[400,100]:[-150,0],NEAR=ISLE?1650:1350;
const DUN=!ISLE&&ON,ROUND=[[1560,-560],[1300,-650],[1080,-570],[860,-480],[640,-450],[430,-415],[200,-440],[-40,-415],[-280,-440],[-520,-400],[-720,-440],[-960,-560],[-1300,-620],[-1700,-900],[-2300,-1050],[-3000,-800],[-3500,-200],[-3700,600],[-3400,1500],[-3600,2300],[-3000,3100],[-2200,3500],[-1300,3400],[-620,2900],[-420,2250],[-560,1700],[-420,1250],[-200,1000],[10,830],[250,760],[480,770],[700,700],[900,760],[1120,800],[1400,760],[1680,590],[1830,270],[1850,-80],[1760,-380],[1560,-560]];
// the edge of the land from the north-east to the south-west, sea to the north and west
const COAST=ISLE?ROUND:[[7000,-5200],[5600,-4500],[4700,-3700],[4100,-3800],[3500,-2900],[2950,-2850],[2600,-2150],[2150,-2200],[1880,-1560],[1480,-1540],[1300,-1080],[1010,-1090],[890,-740],[700,-690],[590,-470],[430,-430],[330,-468],[215,-520],[130,-462],[10,-440],[-80,-505],[-190,-545],[-300,-520],[-400,-575],[-520,-640],[-640,-690],[-760,-740],[-850,-700],[-880,-600],[-820,-500],[-790,-400],[-835,-280],[-822,-150],[-880,-30],[-960,40],[-930,150],[-840,230],[-760,360],[-745,500],[-830,600],[-1010,640],[-1200,650],[-1290,760],[-1230,930],[-1130,1090],[-1190,1290],[-1450,1400],[-1720,1440],[-1800,1650],[-1690,1950],[-1800,2250],[-2250,2420],[-2420,2700],[-2380,3100],[-2900,3350],[-3150,3700],[-3150,4200],[-3900,4600],[-4400,5400],[-5200,7000]];
const at=(i)=>COAST[Math.max(0,Math.min(COAST.length-1,i))];
// distance to the road from the coarse list
export const roadD=(x,z)=>{let m=1e12;for(let i=0;i<ROADH.length;i+=2){const p=ROADH[i],d=(p[0]-x)**2+(p[1]-z)**2;if(d<m)m=d}return Math.sqrt(m)};
// edge points: a smooth curve through the list, broken up by coves and buttresses. [x, z, outward x, outward z, metres along]
export const EDGE=ON?(()=>{const q=[];for(let i=0;i<COAST.length-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),l=Math.hypot(c[0]-b[0],c[1]-b[1]),n=Math.ceil(l/3);for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3);q.push([f(0),f(1)])}}
  const N=q.length,o=[];let s=0;for(let i=0;i<N;i++){const a=q[Math.max(0,i-6)],b=q[Math.min(N-1,i+6)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*-1,nz=(b[0]-a[0])/l*-1;if(i)s+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);const [x,z]=q[i],d=Math.hypot(x-MID[0],z-MID[1]+30)<NEAR-50?roadD(x,z):999,k=ss(d,62,130),w=26*vn(s/170,3.3)+11*vn(s/58,7.1)*(.4+.6*k)+4.2*vn(s/19,1.7)+1.5*vn(s/7.5,9.4),v=k<1?Math.max(w,(62-d)*1)*1:w,far=Math.hypot(x,z)>1700?1.8:1;o.push([x+nx*(k*v+(1-k)*Math.max(0,v*.35))*far,z+nz*(k*v+(1-k)*Math.max(0,v*.35))*far,nx,nz,s])}
  // outward directions of the broken line, a little smoothed; even steps, longer ones far away
  const e=[];let last=null;for(let i=0;i<N;i++){const p=o[i],D=Math.hypot(p[0]-MID[0],p[1]-MID[1]),st=D<NEAR?4:D<2600?11:24;if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<st)continue;last=p;e.push(p.slice())}
  for(let i=0;i<e.length;i++){const a=e[Math.max(0,i-2)],b=e[Math.min(e.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;e[i][2]=-(b[1]-a[1])/l;e[i][3]=(b[0]-a[0])/l}
  return e})():[];
// rocks that stand alone in the water: [x, z, radius, height above the sea]
export const STACKS=ISLE?[[1940,-330,15,15],[1985,-290,8,9],[1700,-640,20,19],[1000,-690,12,12],[-60,-560,16,15],[-20,-590,7,8],[-900,-690,22,20],[560,900,9,9],[1330,930,16,13]]:[[-585,-800,17,74],[-470,-745,10,38],[-945,-800,24,60],[40,-640,13,52],[-1045,-95,15,66],[-1010,330,12,34],[-960,470,21,83],[980,-1235,26,120],[760,-900,14,55]];
// two pictures of the distance to the edge: metres, positive on land
const mk=(x0,z0,st,w,h,cap)=>{const D=new Float32Array(w*h).fill(cap),B=cap,H=new Map(),P=EDGE;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,R=Math.ceil(cap/st),ci=Math.round((x-x0)/st),cj=Math.round((z-z0)/st);if(ci<-R||cj<-R||ci>w+R||cj>h+R)continue;for(let j=Math.max(0,cj-R);j<=Math.min(h-1,cj+R);j++)for(let q=Math.max(0,ci-R);q<=Math.min(w-1,ci+R);q++){const X=x0+q*st,Z=z0+j*st,dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz))),d=Math.hypot(X-a[0]-dx*t,Z-a[1]-dz*t),o=j*w+q;if(d<D[o])D[o]=d}}}
  const poly=ISLE?P.map(p=>[p[0],p[1]]):[...P.map(p=>[p[0],p[1]]),[-5200,12000],[12000,12000],[12000,-5200]];for(let j=0;j<h;j++){const z=z0+j*st,X=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[1]>z)!==(b[1]>z))X.push(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))}X.sort((a,b)=>a-b);let k=0;for(let i=0;i<w;i++){const x=x0+i*st;while(k<X.length&&X[k]<x)k++;if(!(k&1))D[j*w+i]*=-1}}
  return(x,z)=>{const u=Math.max(0,Math.min(w-1.001,(x-x0)/st)),v=Math.max(0,Math.min(h-1.001,(z-z0)/st)),i=u|0,j=v|0,a=u-i,b=v-j,o=j*w+i;return(D[o]*(1-a)+D[o+1]*a)*(1-b)+(D[o+w]*(1-a)+D[o+w+1]*a)*b}};
let N1=null,N2=null;export const coastD=(x,z)=>{N1??=ISLE?mk(-1300,-900,5,680,420,80):mk(-1500,-1300,5,560,520,80);N2??=mk(-6200,-6200,40,320,330,480);return(ISLE?x>-1290&&x<2080&&z>-890&&z<1180:x>-1490&&x<1280&&z>-1290&&z<1280)?(c=>Math.abs(c)<78?c:Math.abs(N2(x,z))>90?N2(x,z):c)(N1(x,z)):N2(x,z)};
// ---- places: village in the south-east, its church, a round tower with the ruin of an abbey on the hill in the south, the lighthouse on the north-west point, farms
export const VILLAGE=[690,210],LIGHT=[-775,-655],TOWER=[-330,640],FARMS=[[-60,560,.4],[330,640,1.2],[-900,900,.2],[760,-330,2.1],[1010,560,.9],[-540,900,2.6],[150,960,.1]];
export const LANES=DUN?[
  [[-250,-215],[-262,-262],[-330,-300],[-420,-300]].slice(0,0),
  // from the village west and south round the circuit
  [[1700,60],[1420,110],[1160,90],[930,140],[800,170],[690,210],[600,300],[560,400],[520,470],[360,560],[180,560],[20,500],[-140,470],[-330,520],[-500,560],[-640,640],[-660,800],[-760,1000],[-900,1200],[-980,1500]],
  [[690,210],[740,60],[720,-80],[640,-200],[640,-330],[760,-420],[960,-420],[1150,-560],[1500,-700],[2000,-900]],
  [[690,210],[780,300],[830,460],[960,600],[1200,760],[1300,1100]],
  [[180,560],[140,760],[170,960],[300,1250],[260,1700]],[[-140,470],[-250,590],[-330,640]],
  // the road out to the lighthouse passes between the lap and the cliffs
  [[-815,-330],[-770,-440],[-740,-520],[-775,-655]].slice(0,0)].filter(l=>l.length):[];
export const laneD=(x,z)=>{let m=1e9;for(const l of LANES)for(let i=1;i<l.length;i++){const[a,b]=l[i-1],[c,d]=l[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-u*t,z-b-v*t))}return m};
// how high the land lies: y is the smooth land beside the road, d metres to the road
const bump=(x,z,a,b,r,h)=>{const q=((x-a)**2+(z-b)**2)/(r*r);return q>9?0:h*Math.exp(-q)};
export function lie(x,z,y,d){const k=ss(d,44,170),f=ss(Math.max(-760-x,x-450,-440-z,z-370,0),60,700),c=coastD(x,z),R=Math.hypot(x+100,z);
  // small rolling fields, a hill with the tower, the green back of the land in the south and east, cliffs that rise to the north-east and south-west
  let v=y+k*(5.5*vn(x/170+3,z/150)+2.2*vn(x/61,z/57+4)+.6*vn(x/23,z/21))+k*(bump(x,z,-330,660,210,30)+bump(x,z,330,860,260,26)+bump(x,z,900,-260,300,24)-bump(x,z,700,230,260,8)+bump(x,z,-800,-640,170,9));
  v+=f*(34*vn(x/720+1.3,z/680)+16*vn(x/330,z/310+7)+6*vn(x/140+2,z/120));
  const ne=x*.62-z*.78,sw=-x*.55+z*.84,in_=x*.55+z*.83;v+=95*ss(ne,900,2600)*ss(c,-10,60)*.5+62*ss(ne,900,3200)+70*ss(sw,900,2400)+150*ss(in_,1000,3600)+120*ss(in_,2600,6000)*(.6+.4*vn(x/900,z/900));
  if(c<70&&d>50)v-=(1-ss(c,0,70))*3.2*(.6+.4*vn(x/40,z/40));     // the turf bends down to the edge
  if(c<0)v=Math.max(SEA-14,v+c*11);
  return v}
// ---- fields: rectangles cut again and again, small near the sea, larger inland. Every cut is a wall
export const FIELDS=DUN?(()=>{let q=20011;const r=()=>{q=q*16807%2147483647;return q/2147483647},fields=[],walls=[],K=2600;
  const area=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return Math.abs(a)/2},mid=P=>P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]);
  const cut=(P,x,z,nx,nz)=>{const A=[],B=[],X=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[0]-x)*nx+(a[1]-z)*nz,db=(b[0]-x)*nx+(b[1]-z)*nz;(da>=0?A:B).push(a);if(da>=0!==db>=0){const t=da/(da-db),c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];A.push(c);B.push(c);X.push(c)}}return[A,B,X]};
  const go=(P,dep)=>{const m=mid(P),d=Math.hypot(m[0]+80,m[1]-100),want=d<900?8200:d<1500?13000:24000,a=area(P);if(a<want*(.55+r()*1.2)||dep>16){fields.push({P,m,d,k:r(),t:r()});return}
    let L=0,k=0;for(let i=0;i<P.length;i++){const e=P[(i+1)%P.length],l=Math.hypot(e[0]-P[i][0],e[1]-P[i][1]);if(l>L){L=l;k=i}}const p=P[k],e=P[(k+1)%P.length],t=.36+r()*.28,x=p[0]+(e[0]-p[0])*t,z=p[1]+(e[1]-p[1])*t,an=Math.atan2(e[1]-p[1],e[0]-p[0])+(r()-.5)*(dep<5?.6:.20),[A,B,X]=cut(P,x,z,Math.cos(an),Math.sin(an));
    if(X.length!==2||A.length<3||B.length<3){fields.push({P,m,d,k:r(),t:r()});return}walls.push([...X[0],...X[1],dep]);go(A,dep+1);go(B,dep+1)};
  go([[-K,-K*.7],[K*.9,-K],[K,K*.9],[-K*.8,K]],0);return{fields,walls,K}})():null;
