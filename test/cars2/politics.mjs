// many seasons without pictures: who is number one, orders, warnings, sackings. node politics.mjs <car dir> [seed] [seasons]
globalThis.VKR_CAR=1;const dir=process.argv[2]||'car59',seed=+(process.argv[3]||7),N=+(process.argv[4]||6);
const{Career}=await import(`/home/user/game/${dir}/js/career.js`);const P=await import(`/home/user/game/${dir}/js/grandprix.js`);
const c=new Career({store:null,seed}),T={},S=new Set;let sack=0;
for(let s=0;s<N;s++){while(!c.over)c.playRound();const W=c.wc.S,n=W.pol?.n||[];const C={};for(const x of n)if(x[0]===W.s){const k=x[2].replace(/\d.*/,'')+' '+x[3];C[k]=(C[k]||0)+1;T[k]=(T[k]||0)+1}
  const b=Object.values(W.pol.b).map(x=>x[0]).sort((a,b)=>a-b),one=Object.entries(W.pol.t).filter(x=>x[1][0]).map(x=>x[0]);console.log(`season ${W.s}: trust ${b[0]} ${b[b.length>>2]} ${b[b.length>>1]} ${b[b.length*3>>2]} ${b.at(-1)}, number ones ${one.length} (gp ${one.filter(x=>/^gp/.test(x)).length}), list ${n.length}, pol ${JSON.stringify(W.pol).length} bytes`);console.log('  ',JSON.stringify(C));c.rollover();for(const x of c.wc.S.pol.n)if(x[3]==='out'&&!S.has(x.join()))S.add(x.join())}
console.log('sacked',[...S].map(x=>x.split(',').slice(0,6).join(' ')).join('; '));for(const q of P.polNews(c.wc,24))console.log(q.season,q.round,q.code,'|',q.text);
const g=c.wc.field('gp')[0][0];console.log(P.inside(c.wc,g));
