// money forced below zero: assistants leave, then the place is sold. node below.mjs <car dir> <seed>
const[dir,seed=1]=process.argv.slice(2);const{Career}=await import(`../../${dir}/js/career.js`);const c=new Career({store:null,seed:+seed*77+5}),A=c.ag,HO=A.house;c.playRound();
for(const x of A.scouts())A.sign(x.uid);A.S.money=200000;HO.grow(A);HO.grow(A);HO.grow(A);for(const i of[1,4,7,10])HO.hire(A,i);for(const x of A.scouts())A.sign(x.uid);
for(let q=0;q<8;q++){const S=A.S;if(q<6)S.money=Math.min(S.money,-3000);console.log(`r${c.round+1}: €${S.money} size ${HO.size(A)} staff ${HO.staff(A).length} drivers ${A.ids.length}/${A.max} trust ${A.ids.map(u=>Math.round(S.m[u].tr))} low ${S.hs.low}`);c.playRound()}
console.log('end €'+A.S.money,'size',HO.size(A),'staff',HO.staff(A).length);console.log(HO.sheet(A).h.map(x=>x.join(' ')).join('\n'))
