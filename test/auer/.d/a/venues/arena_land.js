// The bowl of Vaubrun: plain numbers, shared by track.js (so that ground, cameras and karts agree) and by the venue arena.js. No imports, no rendering code.
// Outside the lap the grass rises in one long bank, from behind the fence up to about six metres. Road, run-off and infield stay as they are.
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
let G=null;const C=4,W=130,H=90,X0=-W*C/2,Z0=-120;   // which cells lie outside the lap
export const outside=(x,z,T)=>{if(!G){G=new Uint8Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=X0+i*C,b=Z0+j*C;let c=false;for(let k=0,q=T.N-3;k<T.N;q=k,k+=3)if((T.Z[k]>b)!==(T.Z[q]>b)&&a<(T.X[q]-T.X[k])*(b-T.Z[k])/(T.Z[q]-T.Z[k]||1e-9)+T.X[k])c=!c;G[j*W+i]=c?0:1}}
  const i=Math.round((x-X0)/C),j=Math.round((z-Z0)/C);return i<0||j<0||i>=W||j>=H?1:G[j*W+i]};
export const FOOT=21,CROWN=47,HIGH=6.2;
export function bowl(x,z,T){const d=T.dist(x,z);if(d<=FOOT||z<-78||!outside(x,z,T))return 0;
  return HIGH*ss(FOOT,CROWN,d)*ss(-78,-36,z)*(.93+.07*Math.sin(x*.031+z*.022))}
