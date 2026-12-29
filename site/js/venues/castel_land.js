// Autodromo di Castelnuovo: the lie of the land. The hill town of Montefiore stands on a hill of the same make (MO). Wine hills in long soft waves, the old town and its castle on a steep hill inside the banked curve. Pure functions, no rendering code.
import {current} from '../tracks.js';export const MO=current.theme==='monte';
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export const HILL=MO?[-566,428]:[668,262],HILLR=150,HILLH=44;          // centre of the town hill, its foot, height of its level top
// The hill is not round: HS is how far it reaches in each direction, hillT the distance from the centre measured in that shape (the lanes of the town and its walls are lines of equal hillT)
export const HS=a=>MO?1+.10*Math.cos(2*(a+.15))+.05*Math.sin(3*a-1.4)+.02*Math.sin(5*a+.4):1+.115*Math.cos(2*(a+1.0))+.045*Math.sin(3*a+1)+.022*Math.sin(5*a+2.2);
export const hillT=(x,z)=>{const u=x-HILL[0],v=z-HILL[1];return Math.hypot(u,v)/HS(Math.atan2(v,u))};
// the ground under the town, above the level of the plain at its centre; the lanes and terraces themselves are built by castel_town.js and stand 1 to 2 m above this
const PR=[[0,42],[38,42],[46,38],[51,32],[65,25],[79,17.2],[88,16.2],[96,13.6],[104,11],[116,7.6],[128,4.5],[140,1.6],[150,0],[160,0]];
export const profile=r=>{if(r>=150)return 0;let i=1;while(PR[i][0]<r)i++;const[a,b]=PR[i-1],[c,d]=PR[i],m=k=>k<1||k>PR.length-2?0:(PR[k+1][1]-PR[k-1][1])/(PR[k+1][0]-PR[k-1][0]),t=(r-a)/(c-a),e=t*t,f=e*t,w=c-a;if(r>45&&r<90)return b+(d-b)*t;return(2*f-3*e+1)*b+(f-2*e+t)*w*m(i-1)+(3*e-2*f)*d+(f-e)*w*m(i)};
export const wob=a=>2.3*Math.sin(a-2.3)+.9*Math.sin(3*a+.5);      // lanes climb and fall a little on their way round
export const wobK=r=>ss(r,47,75);      // the top is level
export function hill(x,z,b=BC){const r=hillT(x,z);if(r>=HILLR)return 0;const a=Math.atan2(z-HILL[1],x-HILL[0]);return profile(r)+(BC-b+wob(a)*wobK(r))*ss(HILLR-r,0,62)}
const plain=(x,z)=>{
  const up=20*ss(z,20,690)*(1-.45*ss(-x,150,640))+4*ss(x,430,860)*ss(z,-90,120);
  const g=(a,b,h,s)=>h*Math.exp(-((x-a)**2+(z-b)**2)/s),f=1-ss(-z,-30,60)*0;
  const w=ss(z,-40,60)*(1.9*Math.sin(x*.0082+z*.0041+.8)*Math.cos(z*.0101-.5)+1.0*Math.sin(x*.019-z*.013));
  return up+w*f+g(-250,560,5,26000)+g(-60,560,-3,9000)+g(300,640,3.2,15000)};
export const BC=MO?3:plain(...HILL);
export function vigne(x,z){const b=plain(x,z);return b+hill(x,z,b)}
// the bank of earth that carries the outer edge of the concrete curve: level behind the wall, then a grass slope
export const BERM=[34,60];
export const berm=(x,z,T,W)=>{const d=T.dist(x,z);if(d>BERM[1]+1||d<W/2)return 0;const i=T.nearest(x,z),b=T.BANK[i];if(!b)return 0;const s=(x-T.X[i])*T.TZ[i]-(z-T.Z[i])*T.TX[i];if(s*b<0)return 0;return W*Math.abs(b)*(1-ss(d,BERM[0],BERM[1]))};
