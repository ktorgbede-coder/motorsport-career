globalThis.VKR_TRACK='sakurano';globalThis.VKR_CAR=true;const D='/home/user/game/car9a/js/';const {track:T,HALF}=await import(D+'track.js'),S=await import(D+'scooter.js'),{STREET,POSTS}=await import(D+'surface.js');
// where along side -1 is the service line not free
for(const side of[-1,1]){let r=[];for(let s=0;s<T.L;s+=1.5){const o={},b=side>0?0:1,j=T.m(Math.round(s/T.ds)),d=STREET[b][j]+5.15;T.pos(s,side*d,o);if(!S.free(o.x,o.z))r.push(s|0)}console.log(side,r.join(' '))}
console.log(POSTS.map(p=>(p[2]*T.ds|0)+'/'+p[3]).join(' '))
