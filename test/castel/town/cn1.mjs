globalThis.VKR_TRACK='castelnuovo';globalThis.VKR_CAR=true;globalThis.VKR_CLASS=process.argv[2]||'pro';
const T=(await import('/home/user/game/car8town/js/track.js')).track;const S=await import('/home/user/game/car8town/js/surface.js');
console.log(T.L,T.info.bankAt.map(i=>i*T.ds),Math.min(...T.Y),Math.max(...T.Y));
let g=0,gi=0;for(let i=0;i<T.N;i++){const s=(T.Y[T.m(i+8)]-T.Y[i])/(8*T.ds);if(Math.abs(s)>Math.abs(g)){g=s;gi=i}}console.log('max grade',g,gi*T.ds);
for(const c of S.CORNERS)console.log(c.no,c.s,Math.round(c.a*T.ds),Math.round(c.b*T.ds),'r',c.r.toFixed(0),'run',c.run.toFixed(0),'y',T.Y[c.a].toFixed(1),S.BIG.includes(c)?'BIG':'');
const P=await import('/home/user/game/car8town/js/physics.js');
const g_=1.47,pr=P.LINES.map(l=>P.profile(l,g_*(P.muRoad?.(0)?1:1),P.BRK.bk));console.log('laptimes',pr.map(p=>p.time.toFixed(1)));const V=pr[1].real;let o='';for(let s=0;s<T.L;s+=100)o+=s+':'+(V[Math.round(s/T.ds)]*3.6).toFixed(0)+' ';console.log(o);
