// node mksave.mjs <dir> <seed> <season> <round> <out> [drivers]: a career played by the computer up to there, with your own drivers
globalThis.location={search:'',hash:''};const[,,dir,seed,sn,rd,out,nd=2]=process.argv;const{Career,KEY}=await import(`/home/user/game/${dir}/js/career.js`);const fs=await import('fs');const m={},c=new Career({seed:+seed,store:{getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v}}}),a=c.ag;
while(!(c.seasonNo===+sn&&c.round===+rd)){if(c.over)c.rollover();else{if(c.round>=1&&a.ids.length<+nd&&c.seasonNo>=+sn-1){const x=a.scouts()[0];if(x)a.sign(x.uid)}if(a.active){a.fill();a.toWeekend(true);if(a.S.scene)a.answer(0)}c.endWeekend?c.endWeekend():c.playRound()}}
c.save();fs.writeFileSync(out,m[KEY]);console.log(c.seasonNo,c.round,a.ids,m[KEY].length)
