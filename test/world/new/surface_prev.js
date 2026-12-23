// What lies beside the asphalt: corner list, kerbs, asphalt run-off and gravel. Worked out from the centre line alone, no rendering code.
// Used by world.js to build it and meant for physics.js, so that what a kart feels is what the viewer sees.
// Tables are indexed [side][node], side 0 = driver's left, 1 = right.
import {track as T,HALF} from './track.js';
const N=T.N,m=T.m,n=x=>Math.round(x/T.ds),ss=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// corners: a first node, b last node, side of the inside (1 left, -1 right), r tightest radius, run = metres of straight before it
export const CORNERS=[];
{let c=null;for(let i=0;i<N;i++){const k=T.K[i];if(Math.abs(k)>.012){if(!c||c.s!==Math.sign(k))CORNERS.push(c={s:Math.sign(k),a:i,b:i,k:0});c.b=i;c.k=Math.max(c.k,Math.abs(k))}else c=null}
 CORNERS.forEach((c,i)=>{const p=CORNERS[(i+CORNERS.length-1)%CORNERS.length],q=CORNERS[(i+1)%CORNERS.length];c.r=1/c.k;c.run=((c.a-p.b+N)%N)*T.ds;c.next=((q.a-c.b+N)%N)*T.ds;c.nextS=q.s});
 let no=0;for(const c of CORNERS)c.no=c.r<60?++no:0}   // kinks taken flat out carry no number
// kerbs: [first node, nodes, side, kind] kind 'apex' (full height) or 'exit' (flat, 40 %)
export const KERBS=[],EXITH=.4;
for(const c of CORNERS){if(!c.no)continue;KERBS.push([c.a+n(1),c.b-c.a+n(c.r>30?3:1.5),c.s,'apex']);
  if(c.r<30&&(c.nextS!==c.s?c.next>24:c.next>30))KERBS.push([c.b+n(1),n(24),-c.s,'exit'])}
export const KERB=[new Float32Array(N),new Float32Array(N)];   // height factor 0..1, profile height .055 m times this
for(const[i0,l,s,k]of KERBS)for(let q=0;q<=l;q++){const b=s>0?0:1,i=m(i0+q),f=Math.min(1,q/5,(l-q)/5)*(k==='exit'?EXITH:1);KERB[b][i]=Math.max(KERB[b][i],f)}
// room on each side before another part of the lap is nearer
const raw=(i,s)=>{let d=HALF+9;for(let e=HALF+2;e<HALF+9;e+=.25)if(T.dist(T.X[i]+T.TZ[i]*(e+1.6)*s,T.Z[i]-T.TX[i]*(e+1.6)*s)<e+1.2){d=e;break}return d};
const ROOM=[1,-1].map(s=>{const r=new Float32Array(N),q=new Float32Array(N),W=9;for(let i=0;i<N;i++)r[i]=raw(i,s);for(let i=0;i<N;i++){let v=99;for(let k=-W;k<=W;k++)v=Math.min(v,r[m(i+k)]);q[i]=v}   // least room nearby, then averaged: a smooth edge that never crosses the limit
  return r.map((_,i)=>{let v=0;for(let k=-W;k<=W;k++)v+=q[m(i+k)];return v/(2*W+1)})}),room=(i,s)=>ROOM[s>0?0:1][i];
export const TARMAC=[new Float32Array(N),new Float32Array(N)];   // asphalt run-off reaches this far from the centre line, 0 = none
export const GRAVEL=[new Float32Array(N),new Float32Array(N)];   // gravel starts this far from the centre line, 0 = none
export const GRAVEL1=[new Float32Array(N),new Float32Array(N)];  // and ends here
export const BIG=CORNERS.filter(c=>c.run>30&&c.r<14);            // the heavy braking zones
for(const c of CORNERS){if(!c.no||c.r>30)continue;const s=-c.s,b=s>0?0:1,big=BIG.includes(c);
  if(big){const i0=c.a-n(14),i1=c.a+Math.min(c.b-c.a,n(26));for(let i=i0;i<=i1;i++){const j=m(i),f=ss(i,i0,c.a-n(1))*ss(i,i1+1,i1-n(9));if(f>.02)TARMAC[b][j]=Math.max(TARMAC[b][j],Math.min(HALF+.8+4.6*f,room(j,s)-.4))}}
  const g0=c.a-n(big?6:0),g1=c.b+n(c.next<12?c.next*.5:9);for(let i=g0;i<=g1;i++){const j=m(i),f=ss(i,g0,g0+n(8))*ss(i,g1,g1-n(8)),e=room(j,s),a=Math.max(HALF+2.9+1.4*(1-f),TARMAC[b][j]?TARMAC[b][j]+.35:0),z=Math.min(HALF+4.4+4*f,e);if(z-a>.7){GRAVEL[b][j]=a;GRAVEL1[b][j]=z}}}
// a painted strip behind the exit kerbs
for(const[i0,l,s,k]of KERBS)if(k==='exit')for(let q=0;q<=l;q++){const b=s>0?0:1,i=m(i0+q),f=Math.min(1,q/8,(l-q)/8);if(f>.05)TARMAC[b][i]=Math.max(TARMAC[b][i],HALF+.8+1.25*f)}
for(const b of[0,1])for(let i=0;i<N;i++)if(GRAVEL[b][i]&&GRAVEL[b][i]<TARMAC[b][i]+.5)GRAVEL[b][i]=TARMAC[b][i]+.5;
