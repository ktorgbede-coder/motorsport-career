// node reset.mjs <dir> : starting over from any point gives the same state as a first career, without a crash
const D=`/home/user/game/${process.argv[2]}/js/`;const {Career}=await import(D+'career.js');const mk=()=>{const m={};return{m,getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=String(v)}}};let bad=0;const ok=(x,t)=>{console.log(x?'ok  ':'FAIL',t);if(!x)bad++};
const s=mk(),c=new Career({store:s,seed:4});c.ag.sign?.(c.ag.scouts()[0].uid);for(let i=0;i<14;i++){c.flush?.();c.playRound();if(c.over)c.rollover()}
console.log('at season',c.S.season,'round',c.S.round);try{c.reset(77);ok(true,'reset does not crash');c.setWet(1);ok(true,'weather after it')}catch(e){ok(false,e.message)}
const f=new Career({store:mk(),seed:77});const ks=x=>Object.keys(x.S).sort().join();ok(ks(c)===ks(f),'same fields as a first career '+(ks(c)===ks(f)?'':ks(f)+' / '+ks(c)));ok(c.S.season===1&&c.S.round===0,'season 1 round 1');ok(!c.ag.drivers?.().length,'no drivers of the old agency');
const g=new Career({store:s,seed:1});ok(g.S.seed===77,'saved');ok(c.on()===g.on(),'same league after loading');console.log(bad?'BAD':'all good')
