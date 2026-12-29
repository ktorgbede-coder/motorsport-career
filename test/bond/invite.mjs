// invitations over several seasons: how many, how good, what the answers do. node invite.mjs <seed> <seasons> <yes|no|mute>
import {Career} from '../../car15/js/career.js';import * as BO from '../../car15/js/bond.js';
const mem={d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v},removeItem(k){delete this.d[k]}};let c=new Career({store:mem,seed:+process.argv[2]||31});const how=process.argv[4]||'yes';let A=c.ag,n=0,det=0;const tot={p:0,t:0,sets:0,multi:0};
for(let s=0;s<(+process.argv[3]||2);s++){for(;;){
  if(!c.over)for(const x of A.scouts().sort((p,q)=>(p.rank??99)-(q.rank??99)))if(A.ids.length<3)A.sign(x.uid);
  if(!A.active){if(c.over)break;c.playRound();continue}
  for(const u of A.ids){const x=A.letters(u);if(!x)continue;tot.sets++;if(x.L.length>1)tot.multi++;for(const o of x.L)tot[o.k]++;if(det++<4){console.log(`S${c.S.season} R${c.S.round} ${c.E[u].driver.first} ${c.E[u].driver.last} P${A.rank(c.E[u])} ${c.E[u].status} wants ${BO.wants(A,u)}`);for(const l of x.V)console.log(`   ${x.fav===l.i?'*':' '} ${l.name} (${l.kind}) ${l.who}: ${l.text}\n        ${l.facts.map(f=>f.join(' ')).join('; ')}\n        ${l.mood}`)}
    if(how==='mute')continue;const t=A.S.m[u].tr,r=how==='yes'?A.accept(u,x.fav):A.decline(u,x.fav);if(det<6)console.log('   ->',r.text,(A.S.m[u].tr-t).toFixed(1),'now',c.E[u].status,c.E[u].team.name,c.E[u].program)}
  if(c.over)break;for(const u of A.ids)A.S.m[u].tr=Math.max(A.S.m[u].tr,55);A.fill();let g=0;while(!A.toWeekend(false)&&g++<50){const q=A.S.scene;if(q)A.answer(q.def)}c.playRound()}
  c.save();const c2=new Career({store:mem,seed:1});if(JSON.stringify(c2.ag.ids.map(u=>[c2.E[u]?.team.name,c2.E[u]?.status]))!==JSON.stringify(A.ids.map(u=>[c.E[u]?.team.name,c.E[u]?.status])))console.log('RELOAD DIFFERS');c.rollover();console.log('-- season',c.S.season,A.ids.map(u=>`${c.E[u]?.driver.last} ${c.E[u]?.status} ${c.E[u]?.team.name} ${c.E[u]?.program??''}`).join(' | '),A.S.log.slice(-40).filter(x=>/family signed|no longer waiting/.test(x[3])).map(x=>x[3]).join('; '))}
console.log(JSON.stringify(tot));
