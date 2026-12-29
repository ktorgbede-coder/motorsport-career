// what happens to an agency that lives beyond its means. node broke.mjs <car dir> <seed>
const[dir,seed=1]=process.argv.slice(2);const{Career}=await import(`../../${dir}/js/career.js`);const c=new Career({store:null,seed:+seed*77+5}),A=c.ag,HO=A.house;c.playRound();
for(const x of A.scouts()){A.sign(x.uid)}A.S.money=26000;HO.grow(A);A.S.money+=30000;HO.grow(A);for(const i of[1,4,7,10])console.log(HO.HIRE[i].n,HO.canHire(A,i)||'can work',HO.hire(A,i));for(const x of A.scouts())A.sign(x.uid);A.S.money=2500;
const u=A.ids[0];console.log('give',HO.give(A,u,1),HO.nameOf(A,u),'back',HO.give(A,u,null),HO.nameOf(A,u),'load',HO.load(A,1).length,'mine',HO.mine(A).length);
for(let q=0;q<9;q++){const S=A.S;console.log(`round ${c.round+1}: €${S.money} size ${HO.size(A)} staff ${HO.staff(A).length} drivers ${A.ids.length}/${A.max} mine ${HO.mine(A).length} trust ${A.ids.map(u=>Math.round(S.m[u].tr))} low ${S.hs.low}`);HO.save(A,true);A.fill();c.playRound()}
console.log(HO.sheet(A).h.map(x=>x.join(' ')).join('\n'));const j=JSON.parse(JSON.stringify(c.S));console.log('save ok',JSON.stringify(j.ag.hs))
