// Port Halcyon: where the quay ends and where the concrete walls stand. No rendering code: track.js, surface.js and harbour.js all read it, so that what stops a kart is the wall one sees.
export const WATER=-2.7,edge=x=>x<4?164:170;                       // water level; the quay ends at this z
export const quay=(x,z)=>z>edge(x)?-6.5:0;                         // what track.js adds to the lie of the land
export const NEAR=4.4,BODY=1.3;                                   // clear width between road and wall on the straights; half a kart, set across, and a hand
// distance of the wall's face from the centre line, [side][node]: close on the straights, back behind the tyres on the outside of the bends, marshals' bays half-way down the long legs
export function walls(T,HALF,CORNERS,BIG){const N=T.N,m=T.m,n=x=>Math.round(x/T.ds),ss=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},F=[new Float32Array(N).fill(HALF+NEAR),new Float32Array(N).fill(HALF+NEAR)];
  for(const c of CORNERS){if(!c.no||c.r>30)continue;const b=c.s>0?1:0,big=BIG.includes(c),D=HALF+(big?11.3:10.5),a0=c.a-n(big?15:8),a1=c.b+n(6),R0=n(14),R1=n(20);for(let i=a0-R0;i<=a1+R1;i++){const f=i<a0?ss(i,a0-R0,a0):i>a1?1-ss(i,a1,a1+R1):1,j=m(i);F[b][j]=Math.max(F[b][j],HALF+NEAR+(D-HALF-NEAR)*f)}}
  for(const b of[0,1]){let a=-1;const z=[];for(let i=0;i<N;i++){const t=F[b][i]<HALF+NEAR+.05;if(t&&a<0)a=i;if((!t||i===N-1)&&a>=0){z.push([a,i]);a=-1}}
    for(const[p,q]of z){const l=(q-p)*T.ds,k=Math.floor(l/84);for(let e=1;e<=k;e++){const c=p+(q-p)*e/(k+1);for(let i=Math.round(c-n(15));i<=c+n(15);i++){const j=m(i),f=1-ss(Math.abs(i-c),n(7.5),n(14));F[b][j]=Math.max(F[b][j],HALF+NEAR+3*f)}}}}
  // never across another part of the lap
  for(const b of[0,1]){const g=b?-1:1,r=F[b].slice();for(let i=0;i<N;i++)for(let e=HALF+2;e<F[b][i];e+=.2)if(T.dist(T.X[i]+T.TZ[i]*(e+1)*g,T.Z[i]-T.TX[i]*(e+1)*g)<e+.4&&Math.abs(T.K[i])<.02){r[i]=e;break}for(let i=0;i<N;i++){let v=r[i];for(let k=-14;k<=14;k++)v=Math.min(v,r[m(i+k)]+Math.abs(k)*T.ds*.5);F[b][i]=v}}
  return F}
// the wall itself: blocks of about 4 m, [ax,az,bx,bz,node,side]. None across another part of the lap, none along the pits
export function blocks(T,F){const o=[];for(const b of[0,1]){const g=b?-1:1;let l=null,w=null;for(let i=0;i<T.N+6;i++){const j=T.m(i),e=F[b][j],x=T.X[j]+T.TZ[j]*e*g,z=T.Z[j]-T.TX[j]*e*g;if(T.dist(x,z)<e-.45||z<T.z0-3&&x>-92&&x<72){if(l)w=l;l=null;continue}if(!l){l=[x,z,j];/* close the corner */if(w){const D=Math.hypot(x-w[0],z-w[1]);if(D>.6&&D<9&&T.dist((x+w[0])/2,(z+w[1])/2)>6.6)o.push([w[0],w[1],x,z,T.nearest((x+w[0])/2,(z+w[1])/2),b]);w=null}continue}const D=Math.hypot(x-l[0],z-l[1]);if(D>=3.96){if(D<7)o.push([l[0],l[1],x,z,l[2],b]);l=[x,z,j]}}}return o}
// how far a kart's centre gets on each side before it meets one of them
export function limits(T,HALF,B,W){const N=T.N;for(const b of[0,1]){const g=b?-1:1,r=new Float32Array(N).fill(99);for(let i=0;i<N;i++){const px=T.X[i],pz=T.Z[i],dx=T.TZ[i]*g,dz=-T.TX[i]*g;for(const s of B){const ex=s[2]-s[0],ez=s[3]-s[1],ax=s[0]-px,az=s[1]-pz;if(ax*ax+az*az>400)continue;const D=dx*ez-dz*ex;if(Math.abs(D)<1e-6)continue;const t=(ax*ez-az*ex)/D,u=(ax*dz-az*dx)/D;if(t>HALF&&u>-.05&&u<1.05)r[i]=Math.min(r[i],t)}}
  for(let i=0;i<N;i++)for(let k=-16;k<=16;k++)W[b][i]=Math.min(W[b][i],Math.max(HALF+1,r[(i+k+N)%N]-BODY+Math.max(0,Math.abs(k)*T.ds-1.2)*.5))}}
