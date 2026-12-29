// Kingsmere Aerodrome: the plan of the old airfield, plain data and numbers without rendering. track.js takes the lie of the land from here, kingsmere.js draws it.
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// runways: [x, z of one end, x, z of the other, half width, numbers at both ends]. The straights of the circuit lie on them, the concrete runs on past the corners
export const RUNWAYS=[[-835,-59,800,-59,22.5,'09','27'],[838,116.3,-845,400.4,22.5,'28','10'],[-318,363.3,640,654.1,17,'',''],[585,990.6,-842,178.7,22.5,'32','14']];
// perimeter track (closed), its half width; round pans on short stalks outside it: [x, z, radius]
export const PERI=[[-430,-268],[60,-282],[440,-262],[700,-150],[838,20],[840,190],[742,430],[668,640],[640,830],[560,985],[420,1035],[230,985],[-60,840],[-330,700],[-620,600],[-850,425],[-900,200],[-850,-40],[-700,-205]],PERIW=7.6;
export const PANS=[[905,-70,20],[932,120,20],[842,350,21],[762,700,20],[706,1000,20],[60,985,20],[-190,850,21],[-480,735,20],[-800,570,20],[-992,310,20],[-1000,80,21],[-880,-190,20]];
export const HOLD=[60,578];                                        // dispersal inside the southern bend, with the blister hangar
// hard standings of the technical site, all turned like the second runway: centre, half length, half depth, turn
export const AX=Math.atan2(284.1,1683);                          // turn of the site: its long side runs along the second runway
export const APRONS=[[-218,168,176,26,AX],[232,92,58,20,AX],[356,112,46,9,AX],[60,578,24,24,0]];
// tarmac lanes: way in from the village, round the technical site
export const LANES=[{w:3.0,p:[[236,-160],[262,-200],[300,-268],[318,-330],[372,-430],[520,-520],[760,-560],[1010,-470],[1190,-372],[1340,-330],[1600,-300]]},{w:2.7,p:[[-300,-268],[-322,-340],[-420,-470],[-700,-640],[-1200,-760]]},{w:2.6,p:[[-60,156],[30,122],[120,104],[180,96]]},{w:2.6,p:[[290,84],[318,106],[400,98],[440,82]]},{w:2.4,p:[[236,112],[250,150],[262,200]]},{w:2.4,p:[[60,554],[52,520],[40,478]]},{w:3,p:[[640,830],[760,900],[900,1100],[980,1500]]}];
export const FENCE=[[-470,-330],[80,-345],[480,-330],[770,-205],[975,-60],[1000,150],[912,470],[830,720],[790,1010],[640,1080],[430,1105],[190,1060],[-90,935],[-360,800],[-640,712],[-900,560],[-1062,330],[-1066,40],[-945,-250],[-720,-300]];   // edge of the airfield
export const TOWER=[236,60],VILLAGE=[1370,-350],FARMS=[[-1330,300,.4],[330,1420,2.6],[-560,-720,1.1]];
export const LOTS=[[-446,-254,-222,-118],[262,418,-212,-112]];    // meadows where the public parks: x0, x1, z0, z1
export const CAMP=[470,628,470,650];
// grass banks for the spectators: from, to in metres along the lap, side (1 left), height
export const BANKS=[[608,716,1,3.4],[930,1060,1,2.8],[1640,1716,-1,3.4],[2430,2560,1,3.6],[3440,3560,1,3.0]];
// a level plateau; the swell of the country begins at its edge (far() in kingsmere.js)
export const aerodrome=(x,z,W)=>W*(1.5*Math.sin(x*.021+1)*Math.cos(z*.026)+.7*Math.sin(x*.047+z*.031))+1.2*Math.sin(x*.0031+1.1)*Math.cos(z*.0036-.4);
export const banks=(x,z,T)=>{const d=T.dist(x,z);if(d<37||d>66)return 0;const i=T.nearest(x,z),s=i*T.ds,sd=(x-T.X[i])*T.TZ[i]-(z-T.Z[i])*T.TX[i]>0?1:-1;let y=0;for(const[a,b,g,h]of BANKS)if(g===sd&&s>a-20&&s<b+20)y=Math.max(y,h*ss(s,a-18,a+4)*(1-ss(s,b-4,b+18)));return y*ss(d,37.5,47)*(1-ss(d,51,64))};
const seg=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return Math.hypot(x-a[0]-u*t,z-a[1]-v*t)};
// rounded: corners of the perimeter track cut twice
const cut=p=>{let q=p;for(let r=0;r<2;r++){const o=[];q.forEach((a,i)=>{const b=q[(i+1)%q.length];o.push([a[0]*.78+b[0]*.22,a[1]*.78+b[1]*.22],[a[0]*.22+b[0]*.78,a[1]*.22+b[1]*.78])});q=o}return q};
export const RING=cut(PERI);
const stalk=PANS.map(p=>{let m=[1e9];RING.forEach(q=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<m[0])m=[d,q]});return[p,m[1]]});
export const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
export const edgeD=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++)m=Math.min(m,seg(x,z,P[i],P[(i+1)%P.length]));return inside(P,x,z)?m:-m};
// metres inside (+) the concrete of perimeter track, pans and aprons; inside the lanes; on a runway
export const hardD=(x,z)=>{let m=-99;for(let i=0;i<RING.length;i++)m=Math.max(m,PERIW-seg(x,z,RING[i],RING[(i+1)%RING.length]));for(const[p,q]of stalk)m=Math.max(m,p[2]-Math.hypot(x-p[0],z-p[1]),6-seg(x,z,p,q));for(const[a,b,l,w,r]of APRONS){const c=Math.cos(r),s=Math.sin(r),u=(x-a)*c-(z-b)*s,v=(x-a)*s+(z-b)*c;m=Math.max(m,Math.min(l-Math.abs(u),w-Math.abs(v)))}return Math.max(m,HOLD[0]?22-Math.hypot(x-HOLD[0],z-HOLD[1]):-99)};
export const laneD=(x,z)=>{let m=-99;for(const{w,p}of LANES)for(let i=1;i<p.length;i++)m=Math.max(m,w-seg(x,z,p[i-1],p[i]));return m};
export const RW=RUNWAYS.map(([a,b,c,d,w,n0,n1])=>{const l=Math.hypot(c-a,d-b);return{x:(a+c)/2,z:(b+d)/2,tx:(c-a)/l,tz:(d-b)/l,l:l/2,w,n0,n1}});
export const runwayD=(x,z)=>{let m=-99;for(const r of RW){const u=(x-r.x)*r.tx+(z-r.z)*r.tz,v=(x-r.x)*r.tz-(z-r.z)*r.tx;m=Math.max(m,Math.min(r.w-Math.abs(v),r.l-Math.abs(u)))}return m};

// Serra Alta: the lie of the land. The pits stand on a terrace above the valley, the lap climbs 74 m to a ridge and drops back. Pure function, no rendering code.
// a ramp from 0 to 1 whose ends are rounded: w = share of the length used for each rounding
const ramp=(t,w)=>{t=Math.max(0,Math.min(1,t));const k=1/(1-w);return t<w?k*t*t/(2*w):t>1-w?1-k*(1-t)*(1-t)/(2*w):k*(t-w/2)};
export const TOP=74;
// x to the east, z up the mountain. The west side is steeper lower down, so that the way back is a real plunge
export function sierra(x,z){
  const e=ss(x,-200,260),y0=-34,up=TOP*(e*ramp((z-y0)/(860-y0),.20)+(1-e)*ramp((z+10)/(840+10),.24));
  // shoulders and dips the road runs over: the crests that hide the bends on the ridge
  const g=(a,b,h,s)=>h*Math.exp(-((x-a)**2+(z-b)**2)/s);
  return up+g(200,868,3.2,2600)+g(-20,948,3.0,3200)+g(96,905,-2.2,1800)+g(395,470,2.4,9000)-g(-250,560,2.0,5000)+.5*Math.sin(x*.021+1)*Math.cos(z*.018)*ss(z,40,200)}

