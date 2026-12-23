console.time('load');const P=await import('../../site/js/physics.js');const {track:T}=await import('../../site/js/track.js');console.timeEnd('load');
const {LINES,profile}=P;const pr=LINES.map(l=>profile(l,1.85,6.5));console.log(pr.map(p=>p.time.toFixed(2)));console.log('T.E',profile({E:T.E,K:T.RK},1.85,6.5).time);
for(let i=0;i<T.N;i+=16)console.log((i*T.ds).toFixed(0),T.K[i].toFixed(3),LINES.map((l,j)=>l.E[i].toFixed(2)+' '+l.K[i].toFixed(3)+' '+pr[j].V[i].toFixed(1)).join(' | '),T.E[i].toFixed(1));
// min distance to other parts
let m=99;for(let i=0;i<T.N;i+=4)for(let j=i+60;j<T.N-60+i&&j<T.N;j+=4)m=Math.min(m,Math.hypot(T.X[i]-T.X[j],T.Z[i]-T.Z[j]));console.log('min sep',m);
