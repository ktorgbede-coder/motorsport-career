// Serra Alta: the lie of the land. The pits stand on a terrace above the valley, the lap climbs 74 m to a ridge and drops back. Pure function, no rendering code.
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// a ramp from 0 to 1 whose ends are rounded: w = share of the length used for each rounding
const ramp=(t,w)=>{t=Math.max(0,Math.min(1,t));const k=1/(1-w);return t<w?k*t*t/(2*w):t>1-w?1-k*(1-t)*(1-t)/(2*w):k*(t-w/2)};
export const TOP=74;
// x to the east, z up the mountain. The west side is steeper lower down, so that the way back is a real plunge
export function sierra(x,z){
  const e=ss(x,-200,260),y0=-34,up=TOP*(e*ramp((z-y0)/(860-y0),.20)+(1-e)*ramp((z+10)/(840+10),.24));
  // shoulders and dips the road runs over: the crests that hide the bends on the ridge
  const g=(a,b,h,s)=>h*Math.exp(-((x-a)**2+(z-b)**2)/s);
  return up+g(200,868,3.2,2600)+g(-20,948,3.0,3200)+g(96,905,-2.2,1800)+g(395,470,2.4,9000)-g(-250,560,2.0,5000)+.5*Math.sin(x*.021+1)*Math.cos(z*.018)*ss(z,40,200)}
