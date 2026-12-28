// A karter in the first car: how much is still missing after n laps, and the measuring points the engineer compares. No imports from race.js, both race.js and seatday.js use this.
import {track as T} from './track.js';
import {LINES} from './physics.js';import {CS} from './carclass.js';
// f: the driver (seatday.js fresh), k: brake, wings or power, told: 0 to 1, how long ago the engineer explained it
export const lacks=(f,k,n,told=0)=>(f.rest+(f[k]-f.rest)*Math.exp(-n/f.tau))*(1-f.ear*told);
// what it costs: metres of braking, speed in fast corners, speed in all corners, brake pressure, throttle after the corner
export const NC=[22,.075,.022,.20,.62];
const FULL=CS.key==='gp'?.6:.93;   // so much power that the rear tyres only take all of it later
const N=T.N,L=T.L,DS=T.ds;
// where the engineer looks: the biggest stop, the fastest corner, the slowest corner. Node of the slowest point
function spot(R,task){const V=R.V,Z=R.W.Z,K=LINES[1].K;if(task==='brake')return Z.slice().sort((a,b)=>(V[b.i]-V[b.j])-(V[a.i]-V[a.j]))[0].j;if(task==='power')return Z.slice().sort((a,b)=>V[a.j]-V[b.j])[0].j;
  let b=-1;for(let i=0;i<N;i++){if(Math.abs(K[i])<.004||V[i]>62)continue;let low=true;for(let q=-30;q<=30&&low;q++)if(V[(i+q+N)%N]<V[i]-1e-4)low=false;if(low&&(b<0||V[i]>V[b]))b=i}return b<0?Z[0].j:b}
export function meter(R,k,b,me,v,th,br){const task=R.seat?.task;if(!task||me<0||k.fin)return;const j=R.spot_??=spot(R,task),lap=Math.floor(me/L),d=((b.s-j*DS+L*1.5)%L)-L/2;
  if(k.tl!==lap){k.tl=lap;k.t0=null}
  if(task==='brake'){if(d>-190&&d<0&&k.t0==null&&br>.3){k.t0=1;k.tel[lap]=-d}}
  else if(task==='wings'){if(Math.abs(d)<45)k.tel[lap]=Math.min(k.tel[lap]??999,v*3.6)}
  else if(d>0&&d<190&&k.t0==null&&th>FULL){k.t0=1;k.tel[lap]=d}}
