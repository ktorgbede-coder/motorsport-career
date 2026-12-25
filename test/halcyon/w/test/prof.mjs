import {track as T,ground,HALF} from '../site/js/track.js';
for(const x of [20,40,60,80,100,120,140,160,175]){let o=x+': ';const seen=[];for(let i=0;i<T.N;i++){const j=(i+1)%T.N;if((T.X[i]-x)*(T.X[j]-x)<=0&&Math.abs(T.X[i]-x)<3)seen.push([T.Z[i],T.Y[i]])}seen.sort((a,b)=>a[0]-b[0]);console.log(o+seen.filter((s,i)=>!i||s[0]-seen[i-1][0]>2).map(s=>s.map(v=>v.toFixed(1)).join('/')).join('  '))}
for(let i=0;i<T.N;i+=Math.round(12/T.ds))process.stdout.write([i*T.ds|0,T.X[i]|0,T.Z[i]|0,T.Y[i].toFixed(1)].join(' ')+' | ');
