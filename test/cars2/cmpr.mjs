// node cmpr.mjs <dir> <class> <track> <seed> <kind> [wet] [laps]: totals of one session, to compare two versions
const[,,dir,cls,tr,seed,kind,wet=0,laps=8]=process.argv;globalThis.VKR_TRACK=tr;globalThis.VKR_CAR=true;globalThis.VKR_CLASS=cls;const D='/home/user/game/'+dir+'/js/',{Race,makeField}=await import(D+'race.js');
const N=cls==='cha'?22:28,F=makeField(N,+seed).map((d,i)=>({...d,team:{name:'T'+(i>>1)}})),r=new Race(+seed,+wet,{entries:F,n:N,laps:+laps,format:{kind,laps:+laps}});let n=0;const c={},cap=kind==='final'?1500:800;
while(r.t<cap&&r.state!=='done'){r.step(1/30);for(;n<r.events.length;n++){const e=r.events[n];if(e.type==='contact'&&e.force<3)continue;c[e.type]=(c[e.type]||0)+1}}
const b=r.karts.map(k=>k.best).filter(x=>x>0&&x<999).sort((a,b)=>a-b);console.log([cls,tr,kind,'wet'+wet,'s'+seed,dir.padEnd(5)].join(' '),['off','spin','contact','overtake','retire','push'].map(t=>t+' '+(c[t]||0)).join('  '),'best',b[0]?.toFixed(2),'mid',b[b.length>>1]?.toFixed(2));
