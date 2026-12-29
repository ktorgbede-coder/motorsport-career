// a save made with an older version goes on in the new one. node old.mjs <old dir> <new dir> <seed> <rounds before> <after>
const[a,b,seed=1,N=12,K=12]=process.argv.slice(2);const m={},store={getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=String(v)}};
const run=(c,n)=>{const A=c.ag;for(let i=0;i<n;i++){if(c.over){c.rollover();continue}for(const x of A.scouts())if(A.ids.length<(A.max||3))A.sign(x.uid);A.fill();let g=0;while(!A.toWeekend(false)&&g++<50){const q=A.S.scene;if(q)A.answer(q.def)}c.playRound()}};
const show=c=>`s${c.S.season} €${c.ag.S.money} ${c.ag.ids.map(u=>c.ag.e(u).driver.last+' '+Math.round(c.ag.S.m[u].tr))}`;
const o=new (await import(`../../${a}/js/career.js`)).Career({store,seed:+seed*31});run(o,+N);o.save();console.log('old ',show(o));
const n=new (await import(`../../${b}/js/career.js`)).Career({store});console.log('same',show(n)===show(o),'size',n.ag.house.size(n.ag),n.ag.max);run(n,+K);n.save();console.log('new ',show(n));
const r=new (await import(`../../${b}/js/career.js`)).Career({store});console.log('again',show(r)===show(n),(JSON.stringify(n.S).match(/.{60}(NaN|undefined).{30}/)||['clean'])[0])
