// node offq.mjs <dir> <class> <track> <seed> [cmp]: who leaves the road in qualifying, on which lap, and how long until back
globalThis.COLD=process.env.COLD;const[,,dir,cls,tr,seed,cmp]=process.argv;globalThis.VKR_TRACK=tr;globalThis.VKR_CAR=true;globalThis.VKR_CLASS=cls;const D='/home/user/game/'+dir+'/js/',{Race,makeField}=await import(D+'race.js'),{track:T}=await import(D+'track.js');
const N=cls==='cha'?22:28,F=makeField(N,+seed).map((d,i)=>({...d,team:{name:'T'+(i>>1)}})),r=new Race(+seed,0,{entries:F,n:N,laps:3,cmp:cmp||undefined,format:{kind:'qualifying',laps:3}});
const S=new Map(),out={};let n0=0,tot=0;const list=[];
while(r.t<1500&&r.state!=='done'){r.step(1/30);for(;n0<r.events.length;n0++){const e=r.events[n0];if(/^(off|spin|retire)$/.test(e.type)){const k=r.karts.find(k=>k.id===e.id);out[e.type+' '+(k?.stage||'')]=(out[e.type+' '+(k?.stage||'')]||0)+1}}
 for(const k of r.karts){if(k.out||k.rail)continue;const b=k.b,w=b.grass[0]+b.grass[1]+b.grass[2]+b.grass[3];if(w>=3&&Math.abs(b.vf)<6){const s=S.get(k)||{t:0,at:r.t,s:((b.dist%T.L)+T.L)%T.L|0,st:k.stage,tc:k.ty.temp|0,pk:0};s.t+=1/30;S.set(k,s)}else if(S.has(k)&&!w){const s=S.get(k);S.delete(k);if(s.t>2)list.push(s)}}}
for(const[k,s]of S)list.push({...s,end:k.out||'still'});
console.log(dir,cls,tr,seed,JSON.stringify(out),'temp@fly ? slow off road:',list.length,list.map(s=>`${s.st} ${s.s}m ${s.t.toFixed(0)}s ${s.tc}C ${s.end||''}`).join(' | '),'best',r.karts.map(k=>k.best).filter(x=>x>0&&x<999).sort((a,b)=>a-b).filter((_,i)=>i%10===0).map(x=>x.toFixed(2)).join());
