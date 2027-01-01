// how often families run out of money, and that nothing breaks
const[seed=1,N=3]=process.argv.slice(2),{Career}=await import('../../'+(process.env.DIR||'car1')+'/js/career.js');
const c=new Career({store:null,seed:+seed*91+7}),A=c.ag,bad=new Set;let k=+seed*7+3;const rnd=()=>{k=(k*16807)%2147483647;return k/2147483647};
for(let s=0;s<+N;s++){let due=0,paid=0;const quit0=(A.S?.log||[]).filter(x=>/stops racing|no money for another/.test(x[3])).length;
 while(!c.over){if(c.round>0||s)for(const x of A.scouts()){if(A.ids.length>=A.max)break;if(!A.negotiate(x.uid))continue;let g=0;while(A.asking&&g++<9){const q=A.asking,V=q.options.map(o=>o.v);A.reply(V.indexOf(Math.max(...V)))}}
  for(const u of A.ids){const d=A.roundDue(u);if(d){due++;const D=A.house.decisions(A).find(x=>x.k==='money'&&x.uid===u);if(!D)bad.add('no decision');else if(due<2)console.log(D.h,'|',D.s);if(d.no)console.log('cannot',d.no,A.S.money);if(!d.no){const f0=c.family(u).gone.length;if(!A.payRound(u))bad.add('pay');else{paid++;if(A.roundDue(u))bad.add('still due')}const F=c.funding(u);if(!F.payers.some(p=>p.kind==='agency'))bad.add('no agency payer')}}
   if(c.round===2&&rnd()<.3&&A.stake(u)&&!A.stake(u).no){A.back(u);const F=c.E[u]&&c.funding(u);if(F){if(s===0)console.log(F.text,F.payers.map(p=>p.who+' '+p.amount).join(', '));if(Math.abs(F.payers.reduce((a,p)=>a+p.amount,0)-F.total)>50)bad.add('sum')}}}
  A.fill();let g=0;while(!A.toWeekend(false)&&g++<200){const q=A.S.scene;if(!q)continue;A.answer(Math.floor(rnd()*q.options.length))}
  c.playRound();for(const u of A.ids)A.view(u);if(!Number.isFinite(A.S?.money??0))bad.add('money')}
 let n=0,gone=0,stop=0,back=0,single=0,hist={};for(const u in c.E){const f=c.family(u);if(!f||c.background(u).key!=='ordinary')continue;n++;if(f.gone.length)gone++;if(f.stop!=null)stop++;else if(f.single)single++;if(f.log.some(x=>x.key==='back'))back++;hist[f.gone.length]=(hist[f.gone.length]||0)+1}
 const m=JSON.stringify(c.S.fam);console.log('season',s+1,'families',n,'missed a round',gone,'stopped early',stop,'single rounds',single,'came back',back,JSON.stringify(hist),'own: due',due,'paid',paid);c.rollover();
 console.log(' own quits',(A.S?.log||[]).filter(x=>/no money for another/.test(x[3])).length-quit0,'news quits',c.S.news.filter(x=>x[6]==='quit'&&x[4]===s+1).length)}
console.log('bad',[...bad]);
