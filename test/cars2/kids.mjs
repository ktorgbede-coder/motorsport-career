// node kids.mjs <track> <league key> <age> <seed,seed> <dir>: kart races, passes inside and outside, mistakes per driver
const[,,tr,lg,age,S,dir]=process.argv;globalThis.VKR_TRACK=tr;const D='/home/user/game/'+dir+'/js/',{Race,makeField}=await import(D+'race.js');
const H={},C={},m={mis:0,out:0,n:0};for(const seed of S.split(',')){const F=makeField(34,+seed).map(f=>({...f,age:+age})),r=new Race(+seed,0,{entries:F,n:34,laps:10,league:lg,kind:'final',format:{kind:'final',laps:10}});while(r.state!=='done'&&r.t<1500)r.step(1/60);
for(const m of r.moves){const k=m.z<0?'bank':m.out?'outside':'inside',h=H[k]??={n:0,pass:0,abort:0,fail:0,lost:0,hit:0};h.n++;h[m.how]=(h[m.how]||0)+1;if(m.hit>1.2)h.hit++}
for(const e of r.events)C[e.type]=(C[e.type]||0)+1;m.n+=34;m.mis+=r.karts.reduce((a,k)=>a+k.race.mistakes,0);m.out+=r.karts.filter(k=>k.out).length}
console.log(dir,tr,lg,age,JSON.stringify(H),'passes',C.overtake,'contacts',C.contact,'spins',C.spin||0,'offs',C.off||0,'lock',C.lockup||0,'mist/driver',(m.mis/m.n).toFixed(2),'out',m.out,'/',m.n);
