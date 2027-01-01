// The terraces of Monte Sarra: plain numbers, shared by track.js (so that ground, cameras and karts agree) and by the venue volcano.js. No imports, no rendering code.
// Between two legs of the switchbacks the hillside is cut into steps: level below, a retaining wall, level above. The road itself stays where it was.
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
// line of the wall [x, z]..., z of the leg below and above at x = 100 with their slope, dig: how far the foot lies under the leg below, top: how far the crown stands over the leg above
export const STEPS=[
  {l:[[34,-45],[90,-44.6],[152,-44.4]],lo:[-62,0],up:[-24,-.02],dig:.9,top:.35},
  {l:[[44,-7.2],[100,-6.8],[166,-6.4]],lo:[-24,-.02],up:[10,.025],dig:.9,top:.3},
  {l:[[24,24.9],[92,24.9],[99,23.7],[118,23.7],[126,24.7],[158,25.3]],lo:[10,.025],up:[42,0],dig:.9,top:.3},
  {l:[[28,58.1],[90,58.5],[166,60]],lo:[42,0],up:[76,.045],dig:.9,top:.3},
  {l:[[52,93.4],[110,94],[162,95.5]],lo:[76,.045],up:[76,.045],dig:.7,top:0,rise:.46,next:[118,-.09]},
  {l:[[60,102.2],[104,100.6],[150,97.6]],lo:[76,.045],up:[118,-.09],dig:-.0,top:.3,from:.46},
  {l:[[44,161],[60,155],[80,152],[95,148.4],[120,143.4],[164,138.5]],lo:[118,-.09],up:[118,-.09],dig:.3,top:2.9,out:true}];
export const lineZ=(l,x)=>{if(x<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(x<=l[i][0]){const t=(x-l[i-1][0])/(l[i][0]-l[i-1][0]);return l[i-1][1]+(l[i][1]-l[i-1][1])*t}return l[l.length-1][1]};
const at=(q,x)=>q[0]+(x-100)*q[1],ends=(s,x)=>ss(s.l[0][0]-7,s.l[0][0]+13,x)*(1-ss(s.l[s.l.length-1][0]-13,s.l[s.l.length-1][0]+7,x));
// what is added to the land; d: distance to the centre line, land: height of the untouched hillside
export function terrace(x,z,d,land){if(d<7||x<14||x>186||z<-62||z>215)return 0;const y=land(x,z),near=ss(7,12.5,d);
  for(let i=0;i<STEPS.length;i++){const s=STEPS[i],e=ends(s,x);if(e<=0)continue;const zl=at(s.lo,x),zu=at(s.up,x),w=lineZ(s.l,x);
    if(s.out){const v=z-w;if(v<-9)continue;const f=ss(-9,-2,v),g=ss(-1,1,v)*(1-ss(16,52,v))*s.top-(1-ss(-1,1,v))*s.dig*f;return e*g}
    if(s.next){const b=STEPS[i+1],w2=lineZ(b.l,x),zt=at(b.up,x);if(z<=zl||z>=zt)continue;const A=land(x,zl)-s.dig,B=land(x,zt)+b.top,m=A+(B-A)*s.rise,v=z-w,u=z-w2;const h=A+(m-A)*ss(-1,1,v)+(B-m)*ss(-1,1,u);return e*near*(h-y)}
    if(s.from!=null)continue;if(z<=zl||z>=zu)continue;const A=land(x,zl)-s.dig,B=land(x,zu)+s.top;return e*near*(A+(B-A)*ss(-1,1,z-w)-y)}
  return 0}
export const STAIRS=[118,66,60,96,132,76,146]; // x where the stairs of each wall reach the crown
// would a kart centred here touch a wall, its stairs or the fence on its crown? half: how far the outline of a kart reaches
export const atWall=(x,z,half=1.15)=>STEPS.some((s,i)=>{const l=s.l;if(x<l[0][0]-3||x>l[l.length-1][0]+3)return false;const v=z-lineZ(l,x),e=i%2?-1:1,a=(STAIRS[i]-x)*e;return v>-(a>-1.2&&a<10?2.4:1.72)-half&&v<.95+half});
// The bowl of Vaubrun: plain numbers, shared by track.js (so that ground, cameras and karts agree) and by the venue arena.js. No imports, no rendering code.
// Outside the lap the grass rises in one long bank, from behind the fence up to about six metres. Road, run-off and infield stay as they are.
export const{outside,FOOT,CROWN,HIGH,bowl}=(()=>{const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
let G=null;const C=4,W=130,H=90,X0=-W*C/2,Z0=-120;   // which cells lie outside the lap
const outside=(x,z,T)=>{if(!G){G=new Uint8Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=X0+i*C,b=Z0+j*C;let c=false;for(let k=0,q=T.N-3;k<T.N;q=k,k+=3)if((T.Z[k]>b)!==(T.Z[q]>b)&&a<(T.X[q]-T.X[k])*(b-T.Z[k])/(T.Z[q]-T.Z[k]||1e-9)+T.X[k])c=!c;G[j*W+i]=c?0:1}}
  const i=Math.round((x-X0)/C),j=Math.round((z-Z0)/C);return i<0||j<0||i>=W||j>=H?1:G[j*W+i]};
const FOOT=21,CROWN=47,HIGH=6.2;
function bowl(x,z,T){const d=T.dist(x,z);if(d<=FOOT||z<-78||!outside(x,z,T))return 0;
  return HIGH*ss(FOOT,CROWN,d)*ss(-78,-36,z)*(.93+.07*Math.sin(x*.031+z*.022))}
return{outside,FOOT,CROWN,HIGH,bowl}})();
