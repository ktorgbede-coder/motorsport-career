// What lies beside the asphalt: corner list, kerbs, asphalt run-off and gravel. Worked out from the centre line alone, no rendering code.
// Used by world.js to build it and meant for physics.js, so that what a kart feels is what the viewer sees.
// Tables are indexed [side][node], side 0 = driver's left, 1 = right.
import {track as T,HALF,ground} from './track.js';
import {current} from './tracks.js';import {CK as CLASS} from './carclass.js';import {atWall} from './venues/volcano_land.js';import {walls,blocks,limits} from './venues/harbour_land.js'; // volcano, harbour
import {faces,havens,canalD} from './venues/sakurano_land.js'; // sakurano: city streets
// cars leave the road at twice the speed: wider run-off, longer gravel, barriers further away. RUN: road edge to barrier, OUT0: where the graded strip meets the land
const CARS=current.cls==='car';export const RUN=CARS?17:8.7,OUT0=CARS?HALF+RUN+7:15;
const N=T.N,m=T.m,n=x=>Math.round(x/T.ds),ss=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// corners: a first node, b last node, side of the inside (1 left, -1 right), r tightest radius, run = metres of straight before it
export const CORNERS=[];
{let c=null;for(let i=0;i<N;i++){const k=T.K[i];if(Math.abs(k)>(CARS?.004:.012)){if(!c||c.s!==Math.sign(k))CORNERS.push(c={s:Math.sign(k),a:i,b:i,k:0});c.b=i;c.k=Math.max(c.k,Math.abs(k))}else c=null}
 CORNERS.forEach((c,i)=>{const p=CORNERS[(i+CORNERS.length-1)%CORNERS.length],q=CORNERS[(i+1)%CORNERS.length];c.r=1/c.k;c.run=((c.a-p.b+N)%N)*T.ds;c.next=((q.a-c.b+N)%N)*T.ds;c.nextS=q.s});
 let no=0,bk=0;for(const c of CORNERS){c.bank=!!T.info.banking&&Math.abs(T.BANK[m((c.a+c.b)>>1)])>.2;c.no=c.bank?(bk++?0:++no):c.r<(CARS?200:60)?++no:0}}   // kinks taken flat out carry no number
// kerbs: [first node, nodes, side, kind] kind 'apex' (full height) or 'exit' (flat, 40 %)
export const KERBS=[],EXITH=.4;
for(const c of CORNERS){if(!c.no||c.bank)continue;KERBS.push([c.a+n(1),c.b-c.a+n(CARS?6:c.r>30?3:1.5),c.s,'apex']);
  if(c.r<(CARS?150:30)&&(c.nextS!==c.s?c.next>(CARS?50:24):c.next>(CARS?60:30)))KERBS.push([c.b+n(1),n(CARS?46:24),-c.s,'exit'])}
export const KERB=[new Float32Array(N),new Float32Array(N)];   // height factor 0..1, profile height .055 m times this
for(const[i0,l,s,k]of KERBS)for(let q=0;q<=l;q++){const b=s>0?0:1,i=m(i0+q),f=Math.min(1,q/5,(l-q)/5)*(k==='exit'?EXITH:1)*(T.info.kerbH||1)/* dunes: taller kerbs */;KERB[b][i]=Math.max(KERB[b][i],f)}
// ---- where the lap passes over itself (track.cross): the lower road runs in a cutting between two walls, the upper one on embankments and a skew deck between them.
// u, v: along and to the left of the lower road; p, e: the same for the upper one. LIMIT[side][node]: how far a kart gets before the wall, the parapet or the tyres that lead to them
export const LIMIT=[new Float32Array(N).fill(99),new Float32Array(N).fill(99)];
export const CROSS=T.cross&&(()=>{const c=T.cross,S=c.ux*c.lz-c.uz*c.lx,C=c.uz*c.lz+c.ux*c.lx,RD=28,A={u:0,v:0,p:0,e:0},along=(i,x,z)=>(T.X[i]-c.x)*x+(T.Z[i]-c.z)*z,l0=along(c.lower,c.lx,c.lz),u0=along(c.upper,c.ux,c.uz);
  const o={...c,S,C,EDGE:6.05,END:c.cut+.5,   // inner face of the parapet, end of the deck on the walls
    loc(x,z,r=A){const a=x-c.x,b=z-c.z;r.u=a*c.lx+b*c.lz;r.v=a*c.lz-b*c.lx;r.p=a*c.ux+b*c.uz;r.e=a*c.uz-b*c.ux;return r},
    low:(u,v)=>[c.x+u*c.lx+v*c.lz,c.z+u*c.lz-v*c.lx],up:(p,e)=>[c.x+p*c.ux+e*c.uz,c.z+p*c.uz-e*c.ux],pv:(v,e)=>(v-e*C)/S,   // pv: how far along the upper road a line across it at e meets v
    yl:u=>T.at(c.lower*T.ds+u-l0,T.Y),yu:p=>T.at(c.upper*T.ds+p-u0,T.Y),
    deck:(x,z,g=0)=>{const q=o.loc(x,z);return Math.abs(q.v)<o.END+g&&Math.abs(q.e)<o.EDGE+.3+g},
    // the land drops into the cutting only where there is no embankment
    fix:(x,z)=>{const q=o.loc(x,z),v=Math.abs(q.v),e=Math.abs(q.e);if(v<=c.cut||v>c.cut+6)return 0;return c.down*Math.exp(-((q.u/RD)**2))*(1-ss(v,c.cut,c.cut+6))*((e<9?0:1)-ss(e,10,20))}};
  return o})();
if(CROSS){const c=CROSS,HL=c.HALFWALL=[0,1].map(b=>[-1,1].map(g=>{const q=b?-1:1;let u=0;for(;u<34;u+=.5){const v=(c.cut+.05)*q,[x,z]=c.low(u*g,v);if(Math.abs(c.loc(x,z).e)>18&&u>8)break}return u*g})); // walls of the lower road: [side][start, end]
  const PH=c.PARAPET=[0,1].map(b=>{const e=(c.EDGE+.1)*(b?-1:1),a=c.pv(-c.END,e),z=c.pv(c.END,e);return[Math.min(a,z)-.4,Math.max(a,z)+.4]});
  const run=(b,at,a,z,near)=>{for(let q=-90;q<=90;q++){const i=m(at+q),w=q*T.ds,g=w<a?a-w:w>z?w-z:0;if(g<22)LIMIT[b][i]=Math.min(LIMIT[b][i],near+(HALF+RUN-near)*g/22)}};
  for(const b of[0,1]){run(b,c.lower,HL[b][0],HL[b][1],c.cut-.85);run(b,c.upper,PH[b][0],PH[b][1],c.EDGE-.85)}}
// room on each side before another part of the lap is nearer
const raw=(i,s)=>{let d=Math.min(HALF+RUN+.3,LIMIT[s>0?0:1][i]+.2);if(T.LEVEL?.[i])return d;for(let e=HALF+2;e<HALF+RUN+.3;e+=.25)if(T.dist(T.X[i]+T.TZ[i]*(e+1.6)*s,T.Z[i]-T.TX[i]*(e+1.6)*s)<e+1.2){d=Math.min(d,e);break}return d};
const ROOM=[1,-1].map(s=>{const r=new Float32Array(N),q=new Float32Array(N),W=9;for(let i=0;i<N;i++)r[i]=raw(i,s);for(let i=0;i<N;i++){let v=99;for(let k=-W;k<=W;k++)v=Math.min(v,r[m(i+k)]);q[i]=v}   // least room nearby, then averaged: a smooth edge that never crosses the limit
  return r.map((_,i)=>{let v=0;for(let k=-W;k<=W;k++)v+=q[m(i+k)];return v/(2*W+1)})}),room=(i,s)=>ROOM[s>0?0:1][i];
export const TARMAC=[new Float32Array(N),new Float32Array(N)];   // asphalt run-off reaches this far from the centre line, 0 = none
export const GRAVEL=[new Float32Array(N),new Float32Array(N)];   // gravel starts this far from the centre line, 0 = none
export const GRAVEL1=[new Float32Array(N),new Float32Array(N)];  // and ends here
export const BIG=CORNERS.filter(c=>CARS?c.run>140&&c.r<62:c.run>30&&c.r<14);            // the heavy braking zones
for(const c of CORNERS){if(!c.no||c.bank||c.r>(CARS?200:30))continue;const s=-c.s,b=s>0?0:1,big=BIG.includes(c);
  if(big){const i0=c.a-n(CARS?45:14),i1=c.a+Math.min(c.b-c.a,n(CARS?70:26));for(let i=i0;i<=i1;i++){const j=m(i),f=ss(i,i0,c.a-n(1))*ss(i,i1+1,i1-n(9));if(f>.02)TARMAC[b][j]=Math.max(TARMAC[b][j],Math.min(HALF+.8+(CARS?6.5:4.6)*f,room(j,s)-.4))}}
  const g0=c.a-n(CARS?big?25:8:big?6:0),g1=c.b+n(CARS?Math.min(28,c.next*.5):c.next<12?c.next*.5:9);for(let i=g0;i<=g1;i++){const j=m(i),f=ss(i,g0,g0+n(8))*ss(i,g1,g1-n(8)),e=room(j,s),a=Math.max(HALF+2.9+1.4*(1-f),TARMAC[b][j]?TARMAC[b][j]+.35:0),z=Math.min(HALF+4.4+(CARS?RUN-5.2:4)*f,e);if(z-a>.7){GRAVEL[b][j]=a;GRAVEL1[b][j]=z}}}
// a painted strip behind the exit kerbs
for(const[i0,l,s,k]of KERBS)if(k==='exit')for(let q=0;q<=l;q++){const b=s>0?0:1,i=m(i0+q),f=Math.min(1,q/8,(l-q)/8);if(f>.05)TARMAC[b][i]=Math.max(TARMAC[b][i],HALF+.8+1.25*f)}
// arena: no gravel, wide clean asphalt outside every corner
if(current.theme==='arena')for(const c of CORNERS){if(!c.no)continue;const s=-c.s,b=s>0?0:1,i0=c.a-n(c.r<20?24:16),i1=c.b+n(c.next<24?c.next*.5:26);for(let i=i0;i<=i1;i++){const j=m(i),f=ss(i,i0,i0+n(18))*ss(i,i1,i1-n(18));GRAVEL[b][j]=GRAVEL1[b][j]=0;if(f>.02)TARMAC[b][j]=Math.max(TARMAC[b][j],Math.min(HALF+.7+6.9*f,room(j,s)-.4))}}
for(const b of[0,1])for(let i=0;i<N;i++)if(GRAVEL[b][i]&&GRAVEL[b][i]<TARMAC[b][i]+.5)GRAVEL[b][i]=TARMAC[b][i]+.5;
// harbour: a street circuit. Asphalt up to the concrete walls, no gravel; FACE[side][node] is where the wall stands (node 5 stays open: world.js wants the strip to begin somewhere)
export const FACE=current.theme==='harbour'?walls(T,HALF,CORNERS,BIG):null,BLOCKS=FACE&&blocks(T,FACE);
if(FACE)for(const b of[0,1])for(let i=0;i<N;i++){GRAVEL[b][i]=GRAVEL1[b][i]=0;TARMAC[b][i]=i===5?0:Math.min(FACE[b][i]-1.5,HALF+8.6)}
// sakurano: city streets for cars. STREET[side][node] is the face of the barrier, HAVEN how far it is to the next place where a car can be left; asphalt up to the barrier, no gravel
export const STREET=current.theme==='sakurano'?faces(T,HALF,CORNERS,BIG,HALF+RUN+.95):null,HAVEN=STREET&&havens(T,HALF,STREET);
if(STREET)for(const b of[0,1])for(let i=0;i<N;i++){GRAVEL[b][i]=GRAVEL1[b][i]=0;TARMAC[b][i]=i===5?0:STREET[b][i]-.2}
// a long banked curve (castel): the barrier stands on the upper edge of the concrete. RIM[side][node] is its face there and the usual place elsewhere
export const RIM=T.deck?[0,1].map(()=>new Float32Array(N).fill(HALF+RUN+.95)):T.info.banking?[0,1].map(b=>{const g=b?-1:1,B=HALF+RUN+.95,r=new Float32Array(N).fill(B);for(let i=0;i<N;i++){let v=0;for(let k=-n(34);k<=n(34);k+=3)v=Math.max(v,T.BANK[m(i+k)]*g);r[i]=B+(HALF+1.55-B)*ss(v,.004,.16)}const q=r.slice();for(let i=0;i<N;i++){let v=0;for(let k=-30;k<=30;k++)v+=q[m(i+k)];r[i]=v/61}return r}):null;
// a viaduct (vernier): the barriers close in on both roads, to the parapets above and to the piers below
export const DECKW=HALF+2.1;if(T.deck){const c=T.deck,B=HALF+RUN+.95;for(const[at,f,half]of[[c.upper,DECKW,c.half+4],[c.lower,HALF+9.6,34]])for(let q=-n(half+90);q<=n(half+90);q++){const w=f+(B-f)*ss(Math.abs(q*T.ds),half,half+88),i=m(at+q);for(const b of[0,1])RIM[b][i]=Math.min(RIM[b][i],w)}}
if(RIM)for(const b of[0,1])for(let i=0;i<N;i++)if(RIM[b][i]<HALF+RUN+.9){const f=RIM[b][i];if(f<HALF+9){GRAVEL[b][i]=GRAVEL1[b][i]=0;TARMAC[b][i]=Math.max(HALF+.6,f-.1)}else if(GRAVEL1[b][i]>f-1.5){GRAVEL1[b][i]=f-1.5;if(GRAVEL1[b][i]<GRAVEL[b][i]+1)GRAVEL[b][i]=GRAVEL1[b][i]=0}}
// ---- ground height: the lie of the land, graded level across the paddock and drawn up to the road beside the track. world.js builds from this.
const step3=(x,a,b)=>ss(x,a,b),pad=CARS?(x,z)=>step3(x,-480,-400)*(1-step3(x,290,350))*step3(z,-250,-205)*(1-step3(z,-72,-66)):(x,z)=>step3(x,-112,-90)*(1-step3(x,92,112))*step3(z,-140,-119)*(1-step3(z,-70,-65));
export const land=(x,z)=>{const p=pad(x,z);const y=p?ground(x,z)*(1-p)+ground(x,-66)*p:ground(x,z);return CROSS?y+CROSS.fix(x,z):y};
// height of the surface at x, z. At the crossing that is the lower road inside the cutting and the upper one outside it; what lies on the bridge itself has to use the deck, T.Y
export const height=(x,z)=>{if(CROSS){const q=CROSS.loc(x,z);if(q.u*q.u+q.v*q.v<2025){const v=Math.abs(q.v),e=Math.abs(q.e);if(v<16||e<16){let y=land(x,z);if(v<=CROSS.cut){const f=step3(v,HALF+1,OUT0);return(CROSS.yl(q.u)-.02)*(1-f)+y*f}
    const a=(1-step3(v,HALF+1,OUT0))*ss(e,10,20),b=1-step3(e,HALF+1,15);y+=(CROSS.yl(q.u)-.02-y)*a;return y+(CROSS.yu(q.p)-.02-y)*b}}}
  const d=T.dist(x,z),y=land(x,z);if(d>OUT0+1)return y;const i=T.nearest(x,z),f=step3(d,HALF+1,OUT0);return(T.yAt(i,(x-T.X[i])*T.TZ[i]-(z-T.Z[i])*T.TX[i])-.02)*(1-f)+y*f};
// ---- pit lane. out: queue behind the grandstand -> between stand and race control -> beside the main straight -> joins the track.
// in: leaves the main straight just after the last corner -> between race control and stand -> servicing park.
// Points every ~.75 m: x, z, y (ground), h (heading, as T.pos), l (distance along the lane). Asphalt all the way, w wide, clear of everything.
function lane(P,w){ // P: corners [x,z,radius]; [x,z,'s'] = S-bend from the previous point to this one, both ends parallel to the main straight
  const raw=[[P[0][0],P[0][1]]];for(let i=1;i<P.length;i++){const[bx,bz,r]=P[i],[ax,az]=P[i-1];if(r==='s'){for(let q=1;q<=60;q++){const t=q/60;raw.push([ax+(bx-ax)*t,az+(bz-az)*(1-Math.cos(Math.PI*t))/2])}continue}
    if(!r){raw.push([bx,bz]);continue}const[cx,cz]=P[i+1];let ux=ax-bx,uz=az-bz,vx=cx-bx,vz=cz-bz;const a=Math.hypot(ux,uz),b=Math.hypot(vx,vz);ux/=a;uz/=a;vx/=b;vz/=b;const th=Math.acos(ux*vx+uz*vz),t=r/Math.tan(th/2),k=r/Math.sin(th/2)/Math.hypot(ux+vx,uz+vz),ox=bx+(ux+vx)*k,oz=bz+(uz+vz)*k,a0=Math.atan2(bz+uz*t-oz,bx+ux*t-ox);let da=Math.atan2(bz+vz*t-oz,bx+vx*t-ox)-a0;da-=Math.round(da/(2*Math.PI))*2*Math.PI;for(let q=0;q<=30;q++)raw.push([ox+r*Math.cos(a0+da*q/30),oz+r*Math.sin(a0+da*q/30)])}
  const l=[0];for(let i=1;i<raw.length;i++)l.push(l[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));const L=l.at(-1),n=Math.round(L/.75),o=[];
  for(let i=0,j=0;i<=n;i++){const s=L*i/n;while(j<l.length-2&&l[j+1]<s)j++;const t=(s-l[j])/((l[j+1]-l[j])||1),x=raw[j][0]+(raw[j+1][0]-raw[j][0])*t,z=raw[j][1]+(raw[j+1][1]-raw[j][1])*t;o.push({x,z,y:0,h:0,l:s})}
  o.forEach((p,i)=>{const a=o[Math.max(0,i-1)],b=o[Math.min(n,i+1)];p.h=Math.atan2(b.x-a.x,b.z-a.z);p.y=T.dist(p.x,p.z)<HALF+.2?T.Y[T.nearest(p.x,p.z)]:height(p.x,p.z)});return[o,L]}
// cars: one pit lane along the straight behind the pit wall. In at the far end, garages on the left, out at the other end
const[OUT,OUTL]=CARS?lane([[-110,-74.5],[185,-74.5],[285,-65.1,'s']]):lane([[26,-89.9],[-23.4,-89.9,6],[-23.4,-70.9,6],[14,-70.9],[36,-65.1,'s']]),[INN,INL]=CARS?lane([[-430,-65.1],[-330,-74.5,'s'],[175,-74.5]]):lane([[-64,-65.1],[-45,-70.9,'s'],[-28.6,-70.9,6],[-28.6,-86.9,6],[-76,-86.9]]);
const alongX=(A,x)=>{let b=null;for(const p of A)if(p.z>(CARS?-90:-72)&&(!b||Math.abs(p.x-x)<Math.abs(b.x-x)))b=p;return b.l},endS=p=>T.nearest(p.x,p.z)*T.ds;
// Grand Prix: ten teams of 18.48 m, a bay for each car and the engineers between them (gpgarage.js); door and ceiling in metres
const GPC=CARS&&CLASS==='gp';export const GPT={on:GPC,x0:-104,w:18.48,bay:5.94,door:3.9,ceil:5.1};export const FLOOR2=GPC?5.75:3.95; // height of the floor above the garages
const bayX=i=>GPC?GPT.x0+GPT.w*((i>>1)+.5)+(i%2?1:-1)*GPT.bay:-104+6.6*(i+.5),GARZ=-90.8;   // the garages of the cars and where the rear axle stands inside
const[THRU,THRUL]=CARS?lane([[-430,-65.1],[-330,-74.5,'s'],[185,-74.5],[285,-65.1,'s']]):[null,0]; // straight through, for stops during a race
export const PIT={w:CARS?8:3.2,thru:THRU,thruL:THRUL,bays:GPC?20:28,box:i=>({l:alongX(THRU,bayX(i)-1.4),lat:4.7}),hold:CARS?{l:alongX(THRU,116-1.4),lat:4.7}:null,
  // cars in qualifying: out of the own garage, nose first, round into the fast lane (distances as along `out`); back: stop in front of the garage, pushed in backwards by the mechanics
  bayX,garOut:i=>{const[A,l]=lane([[bayX(i),GARZ],[bayX(i),-74.5,6.5],[185,-74.5],[285,-65.1,'s']]);return{A,l0:OUTL-l,join:alongX(OUT,bayX(i)+6.5)}},garIn:i=>{const x=bayX(i)+3.45,z=-79.5,[A,l]=lane([[bayX(i),GARZ],[bayX(i),z-1.394,5],[x,z]]);return{A,l,stop:INL-(175-x),lat:-74.5-z,slope:-Math.tan(22*Math.PI/180),x,z,yaw:68*Math.PI/180}},atIn:x=>alongX(INN,x),out:OUT,outL:OUTL,in:INN,inL:INL,
  light:alongX(OUT,CARS?150:1),                                             // stop line at the pit-exit light
  stand:alongX(OUT,CARS?175:14),                                            // the pit wall ends here, the lane starts to swing to the track
  join:{s:endS(OUT.at(-1)),d:3.1+HALF-4.5},                                 // end of `out`, on the track
  leave:{s:endS(INN[0]),d:3.1+HALF-4.5},                                    // start of `in`, on the track
  blend:{s0:endS(OUT.at(-1))-8,s1:endS(OUT.at(-1))+(CARS?35:16),d:1.7+HALF-4.5},      // painted line: joining karts stay left of d until s1
  files:n=>CARS||n>20?2:1,                                               // above 20 karts the queue stands in two staggered files
  slots:(i,n=18)=>PIT.light-(CARS?4:2)-(CARS?0:n>20?i*1.2:i*2.3),                  // rear axle of kart i along `out`, i=0 leaves first
  lat:(i,n=18)=>CARS?(i%2?-1.7:1.7):n>20?(i%2?-.8:.8):0,                               // and its offset across the lane (+ = left)
  park:(i,n=18)=>PIT.inL-(CARS?5+(i>>1)*5.8:1.5+(i>>1)*2.3),parkLat:i=>CARS?i%2?-1.5:1.5:i%2?-.8:.8,     // where they stop again along `in`, first back at the far end, two by two
  at:(A,l,o)=>{const L=A.at(-1).l,f=Math.max(0,Math.min(A.length-1.001,l/L*(A.length-1))),i=f|0,t=f-i,a=A[i],b=A[i+1];o.x=a.x+(b.x-a.x)*t;o.z=a.z+(b.z-a.z)*t;o.y=a.y+(b.y-a.y)*t;let d=b.h-a.h;d-=2*Math.PI*Math.round(d/(2*Math.PI));o.h=a.h+d*t;return o}, // pose at distance l
  dist:(x,z)=>{if(CARS?x<-440||x>295||z>-60||z<-90:x<-80||x>40||z>-62||z<-95)return 99;let b=1e9;for(const A of[OUT,INN])for(const p of A){const d=(p.x-x)**2+(p.z-z)**2;if(d<b)b=d}return Math.sqrt(b)}}; // to the nearest lane centre; set-up use, not per frame
// how far from the centre line a kart's centre can go before it meets something solid, [side][node]. For karts on the circuit, not for those in the pit lane.
export const WALLD=[new Float32Array(N).fill(HALF+RUN),new Float32Array(N).fill(HALF+RUN)];
for(let i=0;i<N;i++){if(Math.abs(T.Z[i]-T.z0)>.3)continue;const x=T.X[i],lim=(a,b,d)=>{if(x>a-3&&x<b+3)WALLD[0][i]=Math.min(WALLD[0][i],d+(HALF+RUN-d)*Math.max(0,Math.max(a-x,x-b)/3))};
  const o=HALF-4.5;if(CARS)lim(-300,205,9.1);else{lim(-82,-57,9.0+o);lim(-43,12,5.7+o);lim(16,55,10.4+o)}}   // crowd barrier, pit wall, boards before the crowd barrier
for(const b of[0,1])for(let i=0;i<N;i++)WALLD[b][i]=Math.min(WALLD[b][i],LIMIT[b][i]);   // the walls of the crossing and the tyres in front of them
if(current.theme==='volcano')for(const b of[0,1]){const g=b?-1:1,r=new Float32Array(N).fill(99);for(let i=0;i<N;i++)for(let d=HALF+3;d<HALF+8.8;d+=.1)if(atWall(T.X[i]+T.TZ[i]*d*g,T.Z[i]-T.TX[i]*d*g)){r[i]=d-.1;break}for(let i=0;i<N;i++)for(let k=-24;k<=24;k++)WALLD[b][i]=Math.min(WALLD[b][i],r[m(i+k)]+Math.max(0,Math.abs(k)*T.ds-3)*.35)} // volcano: karts stop at the terrace walls
if(FACE)limits(T,HALF,BLOCKS,WALLD); // harbour: karts stop at the concrete
if(STREET)for(const b of[0,1])for(let i=0;i<N;i++)WALLD[b][i]=Math.min(WALLD[b][i],STREET[b][i]-.95);
if(RIM)for(const b of[0,1])for(let i=0;i<N;i++)WALLD[b][i]=Math.min(WALLD[b][i],RIM[b][i]-.95);
// circuits for cars: footbridges over the track, metres along the lap; their stairs come down on the service road over the ten metres after that (pitroad.js builds them, scooter.js rides round them)
export const BRIDGES=CARS&&!STREET?T.info.footbridges?T.info.footbridges:RIM?[3180,3515]:[842,3140]:[];
// ---- marshal posts: [x, z, node, side(1 left, -1 right)], on the outside of the bends behind the run-off, 60 m or more apart. race.js sends the recovery crews from here.
export const POSTS=[];{let last=-99;for(let i=20;i<N;i+=6){if(i-last<(CARS?140:63)/T.ds)continue;const s=T.K[i]>.02?-1:T.K[i]<-.02?1:(i%12?1:-1);for(const q of[s,-s]){const b=q>0?0:1;if(RIM&&RIM[b][i]<HALF+RUN)continue;const d=STREET?STREET[b][i]+1.7:HALF+RUN-.1,x=T.X[i]+T.TZ[i]*d*q,z=T.Z[i]-T.TX[i]*d*q;
  if(STREET?T.dist(x,z)<d-.4||STREET[b][i]>HALF+4.5||[-26,-13,13,26].some(k=>Math.abs(STREET[b][m(i+k)]-STREET[b][i])>.7)||canalD(x,z)<24:T.dist(x,z)<HALF+RUN-1.7||Math.max(TARMAC[b][i],GRAVEL1[b][i])>d-.8||z<T.z0+2&&x>(CARS?-440:-100)&&x<(CARS?300:100)||T.LEVEL[i]||POSTS.some(p=>Math.hypot(p[0]-x,p[1]-z)<30))continue;last=i;POSTS.push([x,z,i,q]);break}}}
