// node laps.mjs <track> <cls> <seed> <laps> <dir>: lap times by place, lap by lap (seconds over the leader's lap)
const[,,tr,cls,seed,laps,dir]=process.argv;globalThis.VKR_TRACK=tr;globalThis.VKR_CAR=true;globalThis.VKR_CLASS=cls;const D='/home/user/game/'+dir+'/js/',{Race,makeField}=await import(D+'race.js');
const N=cls==='cha'?22:cls==='gp'?20:28,F=makeField(N,+seed).map((d,i)=>({...d,stats:Object.fromEntries(Object.entries(d.stats).map(([k,v])=>[k,process.env.GP?86+(v-74)*.5:v])),team:{name:'T'+(i>>1)}})),r=new Race(+seed,0,{entries:F,n:N,laps:60});r.end=60;
const last=new Map(),prev=new Map(),T={};while(r.t<4000&&r.state!=='done'){r.step(1/30);let stop=false;for(const k of r.karts){const l=k.lap;if(last.has(k)&&l>last.get(k)){(T[l]??=[]).push({id:k.i,dt:r.t-(prev.get(k)??0),t:r.t,c:k.ty?.type||k.ty?.name||''});prev.set(k,r.t);if(l>+laps)stop=true}last.set(k,l)}if(stop)break}
for(const l in T){const a=T[l];console.log(l,a.map(x=>(x.dt).toFixed(1)).join(' '))}
