// node plan.mjs : prints corners, barrier, posts, bays; writes a plan as svg (rsvg/PIL not needed: png through python)
globalThis.VKR_TRACK='sakurano';globalThis.VKR_CAR=true;const D='/home/user/game/car9a/js/';const {track:T,HALF}=await import(D+'track.js'),S=await import(D+'surface.js'),C=await import(D+'venues/sakurano_land.js');import fs from 'fs';
console.log('L',T.L.toFixed(0),'N',T.N);for(const c of S.CORNERS)console.log('T'+c.no,'s',c.s,'at',(c.a*T.ds)|0,'-',(c.b*T.ds)|0,'r',c.r.toFixed(0),'run',c.run|0,S.BIG.includes(c)?'BIG':'','x',T.X[c.a]|0,'z',T.Z[c.a]|0);
console.log('posts',S.POSTS.length,S.POSTS.map(p=>[(p[2]*T.ds)|0,p[3]].join('/')).join(' '));
for(const b of[0,1]){let m=0;for(let i=0;i<T.N;i++)m=Math.max(m,S.HAVEN[b][i]);let r=[];let on=0;for(let i=0;i<T.N;i++){const w=S.STREET[b][i]>HALF+6.1;if(w&&!on)r.push((i*T.ds)|0);on=w}console.log('side',b,'max haven',m,'min face',Math.min(...S.STREET[b]).toFixed(2),'wide at',r.join())}
// canal: nearest barrier
let w=[];for(const b of[0,1]){const g=b?-1:1;let mn=99,at=0;for(let i=0;i<T.N;i++){const d=S.STREET[b][i],x=T.X[i]+T.TZ[i]*d*g,z=T.Z[i]-T.TX[i]*d*g,c=C.canalD(x,z)-C.CH;if(c<9&&c>-90)w.push([(i*T.ds)|0,b,c.toFixed(1)]);}}console.log('barrier to canal edge < 9 m:',w.filter((_,i)=>i%12===0).join(' | '));
const P=[];for(const b of[0,1]){const g=b?-1:1;P.push(Array.from({length:T.N>>1},(_,k)=>{const i=k*2,d=S.STREET[b][i];return[T.X[i]+T.TZ[i]*d*g,T.Z[i]-T.TX[i]*d*g]}))}
fs.writeFileSync('/tmp/plan.json',JSON.stringify({c:Array.from({length:T.N>>1},(_,k)=>[T.X[k*2],T.Z[k*2]]),P,canal:C.LINE.map(p=>[p[0],p[1],p[3],p[4]]),posts:S.POSTS}));
