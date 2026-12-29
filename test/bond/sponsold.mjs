// a save from the live game where sponsors agreed and the promise was broken all the same
import {Career as Old} from '../../rc74/js/career.js';import * as B0 from '../../rc74/js/bond.js';import {Career} from '../../car15/js/career.js';import * as BO from '../../car15/js/bond.js';
for(const pick of[0,1,2]){const mem={d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v},removeItem(k){delete this.d[k]}};
const c=new Old({store:mem,seed:31}),A=c.ag;c.playRound();for(const x of A.scouts()){if(A.ids.length<2)A.sign(x.uid)}for(const u of A.ids)B0.promise(A,u,'sponsor');
for(let r=0;r<4;r++){for(const u of A.ids)A.S.m[u].tr=60;for(const [j,u] of A.ids.entries())A.plan(u,3+j*2,'sponsor');let g=0;while(!A.toWeekend(false)&&g++<40){const q=A.S.scene;if(q)A.answer(q.kind==='sponsor'?pick:q.def)}c.playRound()}c.save();
console.log('pick',pick,'OLD',A.ids.map(u=>[A.S.m[u].deal,A.S.m[u].tr,B0.list(A.S.m[u]).map(p=>p.name+':'+p.st).join()].join(' ')));
const n=new Career({store:mem,seed:31}),N=n.ag;console.log('   NEW',N.ids.map(u=>[N.S.m[u].tr,N.view(u).backers.join('; '),BO.list(N.S.m[u]).map(p=>p.name+':'+p.st).join()].join(' | ')));n.playRound();console.log('   ',N.S.log.slice(-2).map(x=>x[3]))}
