// an old save (no list of seasons) carried on in the new code. node old.mjs <old dir> <new dir> <seed> <seasons before>
const[a,b,seed,N]=process.argv.slice(2);const box=new Map(),store={getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,v),removeItem:k=>box.delete(k)};
const A=await import(`../../${a}/js/career.js`);const c=new A.Career({store,seed:+seed});for(let s=0;s<+N;s++){while(!c.over)c.playRound();c.rollover()}for(let i=0;i<4;i++)c.playRound();c.save();
(await import('fs')).writeFileSync('/tmp/w/oldsave.json',box.get('vkr.career2'));
const B=await import(`../../${b}/js/career.js`),d=new B.Career({store});console.log('season kept',c.S.season,d.S.season,d.S.round);
let bad=0,n=0;const chk=()=>{for(const id of[...Object.keys(d.E),...Object.keys(d.wc.S.d)]){const r=d.resume(id);n++;for(let i=1;i<r.rows.length;i++)if(r.rows[i].season!==r.rows[i-1].season-1&&bad++<5)console.log(id,JSON.stringify(r.rows.map(x=>[x.season,x.series,x.team,x.pos])))}};chk();
const L=c.L['valdoro-cadet']?.entries||Object.values(c.E);const id=L[4].uid;console.log(d.resume(id));while(!d.over)d.playRound();d.rollover();chk();console.log('checked',n,'bad',bad,d.resume(id)?.line);
