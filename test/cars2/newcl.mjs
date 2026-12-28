// node newcl.mjs <dir> <seed> <seasons>: car drivers in their first season of a class: share of the field beaten, early and late, by how they adapt; overall in round 1 and at the end
const[,,dir,seed,N]=process.argv;globalThis.location={search:'',hash:''};const D='/home/user/game/'+dir+'/js/',{Career}=await import(D+'career.js'),{adapts}=await import(D+'adapt.js'),{OVERALL}=await import(D+'race.js');const c=new Career({store:null,seed:+seed}),A={},S={};
const ov=(id,d)=>OVERALL(c.carRacer(id,d,{n:new Set(),c:new Set()}));
for(let s=0;s<+N;s++){const W=c.wc.S,o1={},o5={};let r=0;while(!c.over){if(r===0||r===5)for(const k of['nat','reg','pro','cha','gp'])for(const id in W.d)if(W.d[id].k===k)(r?o5:o1)[id]=ov(id,W.d[id]);c.playRound();r++}
 for(const k of['nat','reg','pro','cha','gp']){const G={};for(const id in W.d){const d=W.d[id];if(d.k===k)(G[d.g||0]||(G[d.g||0]=[])).push([id,d])}
  for(const g in G)for(const[id,d]of G[g]){const n=G[g].length,sc=a=>1-(a.reduce((x,y)=>x+y,0)/a.length-1)/(n-1);if(d.p.length<9)continue;const nw=d.nw&&d.nw[0]===W.s,t=nw?adapts(d.o||id,d.ad):'old',key=k+' '+t,q=A[key]||(A[key]=[0,0,0,0,0,0]);q[0]++;q[1]+=sc(d.p.slice(0,3));q[2]+=sc(d.p.slice(-3));q[3]+=o1[id]||0;q[4]+=ov(id,d);if(nw&&d.p.includes(1))q[5]++}}
 c.rollover()}
for(const k of Object.keys(A).sort()){const q=A[k];console.log(k.padEnd(8),'n',q[0],'beats early',(q[1]/q[0]*100|0)+'%','late',(q[2]/q[0]*100|0)+'%','overall',(q[3]/q[0]).toFixed(1),'->',(q[4]/q[0]).toFixed(1),'won a race',q[5])}
