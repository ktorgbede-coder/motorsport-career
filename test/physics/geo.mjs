import {track as T,HALF} from '../../site/js/track.js';
console.log(T.L,T.N,T.ds);const V=T.speed(1.78,33);let t=0;for(let i=0;i<T.N;i++)t+=T.ds/V[i];console.log('lap',t);
for(let i=0;i<T.N;i+=12)console.log((i*T.ds).toFixed(0).padStart(4),'K',T.K[i].toFixed(3),'RK',T.RK[i].toFixed(3),'E',T.E[i].toFixed(2),'V',V[i].toFixed(1),'Y',T.Y[i].toFixed(2));
