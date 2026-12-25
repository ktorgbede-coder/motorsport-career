// a career saved by the previous release opens in the new one: same table, council added, season can end
const mk=()=>{const m={};return{getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v,removeItem:k=>delete m[k],m}};
const A=(await import('../../rc17/js/career.js')).Career,B=(await import('../../rc17/js/career.js')).Career;
const s=mk(),a=new A({store:s,seed:4});for(const x of a.ag.scouts().slice(0,2))a.ag.sign(x.uid);while(a.round<9)a.playRound();a.save?.();
const T=c=>JSON.stringify(c.table?c.table().map(r=>[r.uid,r.pts]).slice(0,40):c.S.res);
const b=new B({store:s});console.log('round',a.round,b.round,'same table',T(a)===T(b),'agency',b.ag.ids.length,'council',!!b.S.wc);
while(!b.over)b.playRound();b.rollover();while(!b.over)b.playRound();b.rollover();console.log('two seasons on',b.S.season??'',Object.keys(b.wc.S.d).length,'cars, saved KB',JSON.stringify(s.m).length/1024|0,/NaN|undefined/.test(JSON.stringify(b.S.wc)))
