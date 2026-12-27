// Qasr Marin: the lie of the land. A gravel plain beside the pits, a rocky hill that the road climbs once round, an old mud-brick fort on its top, dunes beyond the fence. Pure functions, no rendering code.
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export const FORT=[358,604],FORTR=78,RISE=26,MOUND=9;      // centre of the fort, radius of its level court, climb of the road, height of the rock above the road
// the hill below the road: rises towards +z, falls away to both sides
export const hillAt=(x,z)=>{const s=Math.abs(x-360),t=ss(z,318,752);return RISE*t*(1-ss(s,190,430))};
const mound=(x,z)=>{const r=Math.hypot((x-FORT[0])*1.02,z-FORT[1]),w=1+.05*Math.sin(3*Math.atan2(z-FORT[1],x-FORT[0])+1);return 1-ss(r*w,FORTR-14,FORTR+22)};
export function wadi(x,z){const f=ss(z,-38,70),a=1.5*Math.sin(x*.0074+z*.0036+.5)*Math.cos(z*.0091-.8)+.8*Math.sin(x*.0171-z*.0123+1.2),up=2.4*ss(z,40,420)+3.2*ss(x,560,960)*ss(z,40,260)-2.2*Math.exp(-((x+300)**2+(z-430)**2)/30000);
  const h=hillAt(x,z),b=f*(a*(1-h/RISE*.7))+up+h,k=mound(x,z);if(!k)return b;const top=2.4+RISE*ss(FORT[1],318,752)+MOUND;return b+(top-b)*k}
// dunes: crescents with a long windward side and a steep lee, only well away from the road and the pits
const crest=(x,z,L,q)=>{const u=x*.83+z*.56+26*Math.sin((z*.83-x*.56)*.011+q)+9*Math.sin((z*.83-x*.56)*.031+q*2),t=((u/L)%1+1)%1;return t<.72?ss(t,0,.72):1-ss(t,.72,1)};
export function dune(x,z,d){const e=ss(d,40,150);if(!e)return 0;const pit=(1-ss(Math.abs(x),300,420))*(1-ss(z,-60,-20))*(1-ss(-z,260,420));const n=.5+.5*Math.sin(x*.0047+1.3)*Math.cos(z*.0058-.4),hl=1-hillAt(x,z)/RISE*.9;
  return e*(1-pit)*hl*(.8+7.5*n*crest(x,z,118,.7)+1.5*crest(x,z,47,2.1))}
