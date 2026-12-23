import {PIT as P,WALLD,height} from '../../site/js/surface.js';import {track as T} from '../../site/js/track.js';
console.log(P.outL,P.inL,'light',P.light,'join',P.join,'leave',P.leave,'stand',P.stand,'last36',P.slots(35,36),'18',P.slots(17,18),'park',P.park(35,36));
for(const A of[P.out,P.in]){let r=99,g=0;for(let i=1;i<A.length;i++){let d=A[i].h-A[i-1].h;d-=2*Math.PI*Math.round(d/6.2832);r=Math.min(r,.75/Math.abs(d||1e-9));g=Math.max(g,Math.abs(A[i].y-A[i-1].y)/.75)}console.log('minR',r.toFixed(1),'slope',g.toFixed(3),A.length,JSON.stringify(A[0]),JSON.stringify(A.at(-1)))}
