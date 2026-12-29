// money over many seasons: agency account, contracts, family funds. node purse.mjs <car dir> <seed> <seasons> [say]
const[dir,seed=1,N=5,say]=process.argv.slice(2);const{Career}=await import(`../../${dir}/js/career.js`);
const c=new Career({store:null,seed:+seed*91+7}),A=c.ag,bad=[],T=[];let k=+seed*7+3,lean=0,rounds=0,sets=0,changes=0,ups=0,downs=0;const rnd=()=>{k=(k*16807)%2147483647;return k/2147483647};
for(let s=0;s<+N;s++){let start=A.S?.money??9000;while(!c.over){if(c.round>0||s)for(const x of A.scouts()){if(A.ids.length>=3)break;if(!A.negotiate(x.uid))continue;let g=0;while(A.asking&&g++<9){const q=A.asking,V=q.options.map(o=>o.v);A.reply(V.indexOf(Math.max(...V)))}}
 A.fill();for(const u of A.ids)for(const j of[4,8])if(A.free[j]&&A.may(u,A.free[j].i,'sponsor').ok&&rnd()<.5)A.plan(u,A.free[j].i,'sponsor');
 let g=0;while(!A.toWeekend(false)&&g++<80){const q=A.S.scene;if(!q)continue;A.answer(Math.floor(rnd()*q.options.length))}
 for(const u of A.ids){const x=A.letters?.(u);if(x?.V?.some(v=>!v.gone))A.accept(u,x.V.findIndex(v=>!v.gone))}
 for(const u of A.ids){rounds++;const e=c.E[u];if(e&&c.lean(e,c.S.round))lean++;const p=A.purse?.(u);if(p){sets+=p.sets;if(p.fund<0||!Number.isFinite(p.fund))bad.push('fund '+p.fund);if(p.ct&&!(p.ct.v>0&&p.ct.left>0))bad.push(JSON.stringify(p.ct))}}
 c.playRound();const S=A.S;if(!Number.isFinite(S?.money??0)||S?.money<0)bad.push('money '+S.money);for(const x of S?.log||[])if(/undefined|NaN|null/.test(x[3]))bad.push(x[3])}
 T.push(`s${s+1}: ${start} -> ${A.S.money} `+A.ids.map(u=>{const p=A.purse?.(u),e=A.e(u);return`${e.driver.last}(${e.cars?c.wc.S.d[u].k:c.L[e.league].rung} ${e.program!=null?'p':e.status}${p?`, contract ${p.ct?.v??'-'}, fund ${p.fund}, inc ${p.inc.p}+${p.inc.c}`:''})`}).join(' '));c.rollover()}
console.log(dir,seed,T.join('\n  '));console.log('  used tyres',lean,'of',rounds,'extra sets',sets,'bad',[...new Set(bad)].slice(0,5));if(say)for(const x of A.S.log.filter(x=>/contract|family|Signed|renews|class|clause|sponsor|fund/i.test(x[3])).slice(-50))console.log('   ',x[0],x[2],x[3])
