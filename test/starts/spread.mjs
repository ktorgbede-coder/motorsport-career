const [,,dir,...S]=process.argv;const {Race,makeField}=await import(`/home/user/game/${dir}/js/race.js`);
const acc={};for(const s of S){const r=new Race(+s,0,{entries:makeField(34)});let done={};while(r.state!=='done'){r.step(1/60);for(const l of[1,2,3,5,6]){if(done[l])continue;const O=r.order;if(r.karts.every(k=>k.out||k.lap>l||k.fin)){done[l]=1;const g=O.filter(k=>!k.out).map(k=>k.gap);(acc[l]??=[]).push([g[4],g[9],g[16],g[24],g[g.length-1]])}}}}
for(const l of [1,3,6])console.log(dir,'lap',l,[0,1,2,3,4].map(i=>acc[l].map(x=>x[i]).sort((a,b)=>a-b)[acc[l].length>>1].toFixed(1)).join(' '));
