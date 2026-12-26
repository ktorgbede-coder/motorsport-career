// Sakurano Street Circuit: the plan of the streets, plain data and numbers without rendering. surface.js, scooter.js, carbrain.js, director.js and the venue read it, so that what stops a car is the barrier one sees.
export const NEAR=3.2,BAY=6.4,BODY=.95;                       // metres from road edge to the barrier: on the straights, in a bay for stopped cars; half a car
export const WATER=-4.9,BED=-6.2,CH=8;                        // level of the canal's water and bed, half its width between the walls
// middle of the canal: under the two bridges in the west, between the two legs of the lap, away to the east past the first corners
export const CANAL=[[-1500,30],[-1100,44],[-860,66],[-730,80],[-640,85],[-560,86.5],[-470,93.2],[-400,99],[-320,105.6],[-262,109.8],[-215,110.4],[-160,103],[-90,92.6],[-20,82.2],[40,73],[80,69.6],[130,72],[190,76.6],[250,81],[300,88],[350,105],[410,124],[480,137],[570,146],[760,160],[1100,190],[1500,230]];
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
// the same as a fine line: [x, z, along, tx, tz], a point every 4 m
export const LINE=(()=>{const P=CANAL,o=[];for(let i=1;i<P.length-2;i++)for(let k=0;k<40;k++){const t=k/40;o.push([cr(P[i-1][0],P[i][0],P[i+1][0],P[i+2][0],t),cr(P[i-1][1],P[i][1],P[i+1][1],P[i+2][1],t)])}
  const l=[0];for(let i=1;i<o.length;i++)l.push(l[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));const n=Math.round(l.at(-1)/4),r=[];for(let i=0,j=0;i<=n;i++){const s=l.at(-1)*i/n;while(j<l.length-2&&l[j+1]<s)j++;const t=(s-l[j])/((l[j+1]-l[j])||1);r.push([o[j][0]+(o[j+1][0]-o[j][0])*t,o[j][1]+(o[j+1][1]-o[j][1])*t,s])}
  r.forEach((p,i)=>{const a=r[Math.max(0,i-1)],b=r[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1]);p.push((b[0]-a[0])/d,(b[1]-a[1])/d)});return r})();
// metres from the middle of the canal (99 = far away)
export const canalD=(x,z)=>{let b=1e9,k=-1;for(let i=0;i<LINE.length;i+=4){const d=(LINE[i][0]-x)**2+(LINE[i][1]-z)**2;if(d<b){b=d;k=i}}if(b>90*90)return 99;b=1e9;for(let i=Math.max(0,k-5);i<Math.min(LINE.length-1,k+6);i++){const[a,c]=LINE[i],[e,f]=LINE[i+1],u=e-a,v=f-c,t=Math.max(0,Math.min(1,((x-a)*u+(z-c)*v)/(u*u+v*v)));b=Math.min(b,Math.hypot(x-a-u*t,z-c-v*t))}return Math.min(99,b)};
const ss=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
/* face of the barrier from the centre line, [side][node]: close beside the road, back behind tyre walls at the ends of the straights, a bay for stopped cars every 160 m or so, none on the banks of the canal. Along the pit lane it stays where every circuit for cars has it (pit) */
export function faces(T,HALF,CORNERS,BIG,pit){const N=T.N,m=T.m,n=x=>Math.round(x/T.ds),F=[0,1].map(()=>new Float32Array(N).fill(HALF+NEAR)),put=(b,a0,a1,R0,R1,D)=>{for(let i=a0-R0;i<=a1+R1;i++){const f=i<a0?ss(i,a0-R0,a0):i>a1?1-ss(i,a1,a1+R1):1,j=m(i);F[b][j]=Math.max(F[b][j],HALF+NEAR+(D-NEAR)*f)}};
  for(const c of CORNERS){if(!c.no||c.r>70)continue;const o=c.s>0?1:0,big=BIG.includes(c);put(o,c.a-n(big?30:12),c.b+n(big?16:10),n(26),n(30),big?14.5:9.5);put(1-o,c.a-n(6),c.b+n(6),n(16),n(16),5)}
  for(let i=0;i<N;i++)if(Math.abs(T.Z[i]-T.z0)<.6&&T.X[i]>-240&&T.X[i]<250)F[1][i]=Math.max(F[1][i],HALF+NEAR+1);   // opposite the pits
  for(const b of[0,1]){let a=-1;const z=[];for(let i=0;i<N;i++){const t=F[b][i]<HALF+NEAR+1.05&&!(b===0&&Math.abs(T.Z[i]-T.z0)<.6&&T.X[i]>-470&&T.X[i]<310);if(t&&a<0)a=i;if((!t||i===N-1)&&a>=0){z.push([a,i]);a=-1}}
    for(const[p,q]of z){const l=(q-p)*T.ds,k=Math.floor(l/150);for(let e=1;e<=k;e++){const c=p+(q-p)*e/(k+1),j=m(Math.round(c)),w=(b?-1:1)*24;if(canalD(T.X[j]+T.TZ[j]*w,T.Z[j]-T.TX[j]*w)<14)continue;for(let i=Math.round(c-n(22));i<=c+n(22);i++){const f=1-ss(Math.abs(i-c),n(9),n(21));F[b][m(i)]=Math.max(F[b][m(i)],HALF+NEAR+(BAY-NEAR)*f)}}}}
  for(let i=0;i<N;i++)if(Math.abs(T.Z[i]-T.z0)<.6){const x=T.X[i],f=ss(x,-478,-436)*(1-ss(x,288,330));F[0][i]+=(pit-F[0][i])*f}
  // never across another part of the lap, never in the canal beside the road
  for(const b of[0,1]){const g=b?-1:1,r=F[b].slice();for(let i=0;i<N;i++)for(let e=HALF+2;e<F[b][i];e+=.25)if(T.dist(T.X[i]+T.TZ[i]*(e+7)*g,T.Z[i]-T.TX[i]*(e+7)*g)<Math.min(e+5,HALF+NEAR+7)){r[i]=Math.max(HALF+NEAR,e);break}
    for(let i=0;i<N;i++){let v=r[i];for(let k=-34;k<=34;k++)v=Math.min(v,r[m(i+k)]+Math.abs(k)*T.ds*.62);F[b][i]=v}const q=F[b].slice();for(let i=0;i<N;i++){let v=0;for(let k=-4;k<=4;k++)v+=q[m(i+k)];F[b][i]=v/9}}
  return F}
// metres from here to the middle of the next place beside the road that is wide enough to leave a car, [side][node]
export function havens(T,HALF,F){return F.map(f=>{const N=T.N,w=Array.from(f,v=>v>HALF+BAY-.25),r=new Float32Array(N).fill(999),L=Math.round(9/T.ds);for(let i=0;i<N;i++)if(w[i]&&!w[T.m(i-1)]){let e=0;while(w[T.m(i+e)]&&e<2*L)e++;const c=i+(e>>1);for(let k=0;k<Math.round(170/T.ds);k++){const j=T.m(c-k);r[j]=Math.min(r[j],k*T.ds)}for(let k=1;k<4000&&w[T.m(c+k)];k++)r[T.m(c+k)]=0}return r})}
