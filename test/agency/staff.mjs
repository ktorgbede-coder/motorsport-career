// managers run the plan: node staff.mjs <car dir> <seed> <seasons> <bal|push|protect|seat|fit> [OUT=save.json]. A big agency; the player only plans the round for everybody and answers what is asked
const[dir,seed=1,N=2,how='bal']=process.argv.slice(2);const{Career}=await import(`../../${dir}/js/career.js`);
const c=new Career({store:null,seed:+seed*91+7}),A=c.ag,HO=A.house,bad=new Set();c.playRound();const sign=()=>{for(const x of A.scouts())if(A.ids.length<A.max)A.sign(x.uid)};
sign();A.S.money=900000;HO.grow(A);HO.grow(A);HO.grow(A);for(const i of[1,3,5,4])HO.hire(A,i);if(process.env.STAFF!=='0')for(const i of[12,14,15])HO.hire(A,i);
const K={};let sc=0,dec=0,rd=0,ms=0,left=0,en=[],days={},gain=0,gn=0,tests=0;
for(let s=0;s<+N;s++){while(!c.over&&rd<(+process.env.ROUNDS||999)){sign();sign();const k0=A.ids.length;for(const u of A.ids)if(A.S.m[u].dir==null)HO.setDir(A,u,how==='fit'?(['push','protect','seat'].sort((x,y)=>HO.fitsDir(A,u,y)-HO.fitsDir(A,u,x))[0]):how);
  const t=performance.now();A.fill();ms+=performance.now()-t;const D=HO.decisions(A);dec+=D.length;rd++;for(const x of D)if(/undefined|NaN|null/.test(x.h+x.s))bad.add(x.h+x.s);for(const x of D)if(x.go==='meet')HO.meet(A,x.uid);
  for(const u of A.ids)for(const i in A.S.m[u].plan)days[A.S.m[u].plan[i]]=(days[A.S.m[u].plan[i]]||0)+1;
  let g=0;while(!A.toWeekend(false)&&g++<200){const q=A.S.scene;if(!q)continue;sc++;K[q.kind+(HO.mgr(A,q.uid)==null?"":"*")]=(K[q.kind+(HO.mgr(A,q.uid)==null?"":"*")]||0)+1;A.answer(q.def)}
  for(const u of A.ids)en.push(A.S.m[u].en);for(const u of A.ids){const x=A.letters(u);if(x?.V?.some(v=>!v.gone))A.accept(u,x.V.findIndex(v=>!v.gone))}
  c.playRound();const R=HO.report(A);if(!R||R.L.some(x=>!Number.isFinite(x.t[0])||!x.n))bad.add('report '+JSON.stringify(R?.L[0]));for(const x of A.S.log)if(/undefined|NaN|null/.test(x[3]))bad.add(x[3]);for(const u of A.ids)A.view(u)}
 for(const u of A.ids){gain+=Object.values(A.S.m[u].g).reduce((a,b)=>a+b,0);gn++;tests+=A.S.m[u].tests}left=A.S.log.filter(x=>/^Left/.test(x[3])).length;if(s<N-1||process.env.ROLL)c.rollover()}
const T=A.ids.map(u=>A.S.m[u].tr).sort((a,b)=>a-b),q=p=>Math.round(T[Math.floor(p*(T.length-1))]),sum=Object.values(days).reduce((a,b)=>a+b,0);
console.log(how,'seed',seed,'drivers',A.ids.length,'€',A.S.money,'own meetings a round',(sc/rd).toFixed(1),'decisions',(dec/rd).toFixed(1),'trust 10/50/90',q(.1),q(.5),q(.9),'energy',Math.round(en.reduce((a,b)=>a+b)/en.length),'gain',(gain/gn).toFixed(1),'tests',(tests/gn).toFixed(1),'left',left,"kinds",JSON.stringify(K),"fill ms",(ms/rd).toFixed(0));
console.log(Object.entries(days).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/sum*100).toFixed(0)+'%').join(', '),'bad',[...bad].slice(0,5));
if(process.env.OUT)(await import('fs')).writeFileSync(process.env.OUT,JSON.stringify(c.S));if(process.env.LOG)for(const x of A.S.log.slice(-40))console.log(x[2],'|',x[3]);
