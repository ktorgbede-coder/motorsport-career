globalThis.VKR_TRACK='auerwald';globalThis.VKR_CLASS=process.argv[2]||'pro';globalThis.VKR_CAR=true;
const {Career}=await import('/home/user/game/car8/js/career.js');const {Race}=await import('/home/user/game/car8/js/race.js');
const K=process.argv[2]||'pro';
for(const seed of [5,8]){const c=new Career({store:null,seed});const n={};for(let s=0;s<2;s++){for(let r=0;r<10;r++){for(const g of c.carsOpen()){const k=typeof g==='number'?'nat':g.slice(0,3);(n[k]||(n[k]=[])).push(s+1+'.'+(r+1)+c.carTrack(g).slice(0,3))}
 const g=c.carsOpen(K).find(g=>c.carTrack(g)==='auerwald');if(g&&!globalThis.done){globalThis.done=1;const key=(typeof g==='number'?'nat'+g:g)+'-R',S=c.carSession(key);console.log(key,S.name,S.laps,S.entries.length,S.leagueName,S.wet,S.tags.slice(0,3));const R=new Race(3,S.wet,S);let i=0;while(R.state!=='done'&&i++<60*60*30)R.step(1/60);console.log('race',R.state,i/60|0,'s','fin',R.order.filter(k=>k.fin).length,'best',Math.min(...R.karts.map(k=>k.best||999)));console.log('done',c.carDone(R,key));const res=c.carResult(g).res;console.log(res.slice(0,3).map(x=>x.n+' '+x.gap));globalThis.chk=[g,res[0].uid]}
 c.playRound();if(globalThis.chk){const[g,u]=globalThis.chk;console.log('pos of winner',c.wc.S.d[u].p.at(-1));globalThis.chk=null}}
 try{c.rollover()}catch(e){console.log('roll',e.message)}}console.log(seed,JSON.stringify(n))}
