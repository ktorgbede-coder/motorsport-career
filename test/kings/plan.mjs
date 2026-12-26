process.env.VKR_TRACK='kingsmere';globalThis.VKR_TRACK='kingsmere';
const {track:T,HALF,ground}=await import('/home/user/game/car8k/js/track.js');const S=await import('/home/user/game/car8k/js/surface.js');
let lo=1e9,hi=-1e9;for(let i=0;i<T.N;i++){lo=Math.min(lo,T.Y[i]);hi=Math.max(hi,T.Y[i])}
console.log('L',T.L,'N',T.N,'HALF',HALF,'z0',T.z0,'Y',lo,hi);for(let i=0;i<T.N;i+=200)console.log(i,(i*T.ds).toFixed(0),T.X[i].toFixed(0),T.Z[i].toFixed(0),T.Y[i].toFixed(1));
console.log('X',Math.min(...T.X),Math.max(...T.X),'Z',Math.min(...T.Z),Math.max(...T.Z));
for(const c of S.CORNERS)if(c.no)console.log(c.no,'s',c.s,'r',c.r.toFixed(0),'at',T.X[c.a].toFixed(0),T.Z[c.a].toFixed(0),'->',T.X[c.b].toFixed(0),T.Z[c.b].toFixed(0),S.BIG.includes(c)?'BIG':'');
console.log('BR',S.BRIDGES.map(s=>{const o=T.pos(s,0,{});return[o.x|0,o.z|0]}));
import('fs').then(f=>f.writeFileSync('w/line.json',JSON.stringify([...T.X].map((x,i)=>[+x.toFixed(1),+T.Z[i].toFixed(1)]).filter((_,i)=>i%6==0))));
