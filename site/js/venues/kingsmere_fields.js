// The country round Kingsmere, drawn up on a plan: fields split again and again into smaller ones, hedges on their borders, copses, and two pictures of it all for the shader of the land. No rendering code.
import {FENCE,LANES,VILLAGE,FARMS,inside,edgeD,laneD} from './kingsmere_land.js';
import {rng} from '../race.js';
export const HALFW=5200;                                          // the plan covers +-HALFW metres
// crops: share, colour from the air (linear), tramlines 0..1, how coarse it is close by, chance
export const CROPS={
  wheat:{c:[.345,.245,.100],t:1,g:.75},barley:{c:[.375,.290,.140],t:1,g:.7},stubble:{c:[.335,.270,.150],t:.45,g:1},pasture:{c:[.098,.114,.042],t:0,g:.45},hay:{c:[.165,.175,.066],t:.25,g:.5},
  rape:{c:[.46,.38,.030],t:.8,g:.6},beet:{c:[.050,.095,.026],t:.6,g:.9},plough:{c:[.128,.094,.064],t:.3,g:1},copse:{c:[.030,.042,.016],t:0,g:.5}};
const pick=(r,d)=>{const q=r();return q<.24?'wheat':q<.37?'barley':q<.53?'stubble':q<.77?'pasture':q<.84?'hay':q<.885?'rape':q<.935?'beet':q<.96?'plough':'copse'};
const area=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return Math.abs(a)/2},mid=P=>P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]);
export function country(){
  const r=rng(1943),fields=[],hedges=[],K=HALFW;
  const cut=(P,x,z,nx,nz)=>{const A=[],B=[],X=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[0]-x)*nx+(a[1]-z)*nz,db=(b[0]-x)*nx+(b[1]-z)*nz;(da>=0?A:B).push(a);if(da>=0!==db>=0){const t=da/(da-db),c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];A.push(c);B.push(c);X.push(c)}}return[A,B,X]};
  const go=(P,dep)=>{const m=mid(P),d=Math.hypot(m[0],m[1]-330),want=d<1700?62000:d<2800?95000:170000,a=area(P);if(a<want*(.6+r()*1.2)||dep>13){fields.push({P,m,d});return}
    let L=0,k=0;for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length],l=Math.hypot(q[0]-P[i][0],q[1]-P[i][1]);if(l>L){L=l;k=i}}const p=P[k],q=P[(k+1)%P.length],t=.36+r()*.28,x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t,an=Math.atan2(q[1]-p[1],q[0]-p[0])+(r()-.5)*(dep<4?.55:.26),[A,B,X]=cut(P,x,z,Math.cos(an),Math.sin(an));
    if(X.length!==2||A.length<3||B.length<3){fields.push({P,m,d});return}
    // the border is no ruler line: it bows a little
    const l=Math.hypot(X[1][0]-X[0][0],X[1][1]-X[0][1]);hedges.push({a:X[0],b:X[1],l,dep});go(A,dep+1);go(B,dep+1)};
  go([[-K,-K],[K,-K],[K,K],[-K,K]],0);
  for(const f of fields){f.k=pick(r,f.d);if(f.k==='copse'&&area(f.P)>90000)f.k='pasture';if(Math.hypot(f.m[0]-VILLAGE[0],f.m[1]-VILLAGE[1])<330)f.k='pasture';let L=0,an=0;f.P.forEach((p,i)=>{const q=f.P[(i+1)%f.P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>L){L=l;an=Math.atan2(q[1]-p[1],q[0]-p[0])}});f.an=((an%Math.PI)+Math.PI)%Math.PI;const b=.86+r()*.28;f.c=CROPS[f.k].c.map(v=>v*b)}
  return{fields,hedges}}
export const PLAN=country();
const sr=v=>{v=Math.max(0,Math.min(1,v));return Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055))};
// two pictures: colour (sRGB) and how it is worked (angle / pi, tramlines, coarseness)
export function maps(S=2048){const px=(x)=>(x+HALFW)/(2*HALFW)*S,mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c.getContext('2d',{willReadFrequently:false})},A=mk(),B=mk();
  const poly=(c,P)=>{c.beginPath();P.forEach(p=>c.lineTo(px(p[0]),px(p[1])));c.closePath();c.fill();c.lineWidth=1;c.strokeStyle=c.fillStyle;c.stroke()};
  for(const f of PLAN.fields){A.fillStyle=`rgb(${f.c.map(sr)})`;poly(A,f.P);const q=CROPS[f.k];B.fillStyle=`rgb(${Math.round(f.an/Math.PI*254)},${Math.round(q.t*255)},${Math.round(q.g*255)})`;poly(B,f.P)}
  // rough grass along the hedges, darker foot
  for(const h of PLAN.hedges){A.beginPath();A.moveTo(px(h.a[0]),px(h.a[1]));A.lineTo(px(h.b[0]),px(h.b[1]));A.strokeStyle=`rgb(${[.075,.092,.030].map(sr)})`;A.lineWidth=1.7;A.stroke()}
  return[A.canvas,B.canvas]}
export const isOut=(x,z)=>!inside(FENCE,x,z);
export {FENCE,inside,edgeD,laneD};
