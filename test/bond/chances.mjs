const {Career}=await import('/home/user/game/car25/js/career.js');const seed=+process.argv[2];const B={};
const o={};const c=new Career({store:{getItem:k=>o[k]??null,setItem(k,v){o[k]=v}},seed});const nP=c.programs.length;const full=()=>{const f=Array(nP).fill(0);for(const u in c.S.prog)if(c.E[u]&&c.E[u].driver.age<18)f[c.S.prog[u][0]]++;return f};
const BKp=await import('/home/user/game/car25/js/scoutbook.js');const rank=()=>Object.values(c.E).filter(e=>!c.S.prog[e.uid]&&e.driver.age>=12&&e.driver.age<=17&&c.L[e.league].rung!=='cadet').map(e=>[e.uid,c.scouted(e)+BKp.push(c,e.uid)]).sort((a,b)=>b[1]-a[1]);
for(let y=0;y<4;y++){const P=[];while(!c.over){const r=c.S.round;c.playRound();if([1,3,5,7].includes(r)){const f=full();rank().slice(0,120).forEach(([u,s],i)=>{const F=c.freeFor(c.E[u],f).map(x=>x[2]);for(let p=0;p<nP;p++)P.push([u,p,(i<3?'01-3':i<6?'04-6':i<12?'07-12':i<25?'13-25':i<50?'26-50':'51-120')+'|'+r+'|'+(F.indexOf(p)<0?'none':Math.min(3,F.indexOf(p)))])})}}
 // the letters of the winter, for everybody as if ours
 const f=full(),W={};c.wanted(false).slice(0,6).forEach(([e,s])=>{const sc=s-4.3,n=sc>1.7?3:sc>.7?2:1;W[e.uid]=c.freeFor(e,f).slice(0,n).map(x=>x[2])});
 for(const[u,p,b]of P){const w=B[b]??=[0,0];w[0]++;if(W[u]?.includes(p))w[1]++}c.rollover()}
console.log(JSON.stringify(B));
