// the kart teams; the programs are in chances.mjs
const {Career}=await import('/home/user/game/car25/js/career.js');const seed=+process.argv[2];const B={};
const o={};const c=new Career({store:{getItem:k=>o[k]??null,setItem(k,v){o[k]=v}},seed});const ur=()=>Math.random();
const tiers=(q)=>{const top=q<.12?3:q<.32?2:1,out=[];for(let t=top;t>=1&&out.length<(q<.2?2:1);t--)out.push(t);return out};
const st=e=>{const G=e.grades.filter(Number.isFinite);return G.length?[(c.ag.rank(e)-1)/(c.ag.size(e)-1),G.reduce((a,b)=>a+b,0)/G.length,G.length]:null};
const bk=q=>q<.06?'00':q<.12?'06':q<.2?'12':q<.32?'20':q<.4?'32':q<.5?'40':q<.62?'50':'62';
for(let y=0;y<2;y++){const P=[],L={},W={};while(!c.over){const r=c.S.round;c.playRound();for(const u in c.E){const e=c.E[u],x=st(e);if(!x)continue;const[q,g,n]=x;if([1,4,7].includes(r))P.push([u,r,bk(q)+(g>=5.8?'':'L')]);if(n>=2&&(q<.06&&g>=6.2||q<.4&&g>=5.8&&ur()<.55))(L[u]??=[]).push([r,tiers(q)])}}
 for(const u in c.E){const x=st(c.E[u]);if(x&&x[2]>=3&&x[0]<.5&&x[1]>=5.6)W[u]=tiers(x[0])}
 for(const[u,r,b]of P)for(const t of[1,2,3]){const w=B[b+'|'+r+'|'+t]??=[0,0,0];w[0]++;const wi=W[u]?.includes(t);if(wi)w[1]++;if(wi||(L[u]||[]).some(([q,T])=>q>r&&T.includes(t)))w[2]++}c.rollover()}
console.log(JSON.stringify(B));
