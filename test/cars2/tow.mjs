// cars that catch another one on a straight: how many pull out, how many lift behind it. node tow.mjs <dir> <class> <track> <seed> <laps> [set k=v on globalThis]
const[,,dir,cls,tr,seed,laps='6',...G]=process.argv;globalThis.VKR_TRACK=tr;globalThis.VKR_CAR=true;globalThis.VKR_CLASS=cls;globalThis.TOWLOG=true;for(const g of G){const[a,b]=g.split('=');globalThis[a]=+b}const D='/home/user/game/'+dir+'/js/',{Race,makeField}=await import(D+'race.js');
const N=cls==='cha'?22:cls==='gp'?20:28,F=makeField(N,+seed).map((d,i)=>({...d,team:{name:'T'+(i>>1)}})),r=new Race(+seed,0,{entries:F,n:N,laps:+laps,format:{kind:'final',laps:+laps}});
const S=new Map(),C={catch:0,out:0,lift:0,brake:0,stay:0},why={};let n0=0,pass=0,p=null;const ev={};let best=999;const lp=new Map();
while(r.t<+laps*150+300&&r.state!=='done'){r.step(1/30);for(;n0<r.events.length;n0++){const e=r.events[n0].type;ev[e]=(ev[e]||0)+1}
 if(r.t>20)for(const k of r.karts){if(k.fin||k.out||!k.AD)continue;const o=k.AD,g=k.agD,rv=k.v-o.v,q=S.get(k);
  if(!q){if(g<8&&g>0&&rv>1.2&&k.znD>k.v*1.3&&!o.out&&!o.spin&&!k.ph&&k.v>25&&o.v>.8*k.v)S.set(k,{o,t:r.t,zn:k.znD,rv,lift:0,v:k.v,h:k.hunt,np:k.npD,cool:k.cool>0,zD:k.zDone===k.zone,def:o.def>0,d:o.b.d});continue}
  if(k.ph&&k.tgt===q.o){C.catch++;C.out++;S.delete(k);continue}
  if(k.znD<k.v*.9||k.znD>q.zn+20||r.t-q.t>6||o!==q.o){if(q.lift>.2||r.t-q.t>.3){C.catch++;const w=q.lift>.15?(q.hard?'brake':'lift'):'stay';C[w]++;if(w!=='stay'){const y=q.cool?'cool':q.np?'pair':q.zD?'done':!q.h?'nohunt':'notok';why[y]=(why[y]||0)+1}}S.delete(k);continue}
  if(k.znD>k.v*.9&&(k.throttle<.6||k.brake>.05)){q.lift+=1/30;if(k.brake>.05)q.hard=1}}
 const o=r.order.map(k=>k.i);if(p&&r.t>40)for(let i=1;i<o.length;i++)if(p[i-1]===o[i]&&p[i]===o[i-1])pass++;p=o;for(const k of r.karts){const q=lp.get(k);if(q&&k.lap>q[0]){if(k.lap>1)best=Math.min(best,r.t-q[1]);lp.set(k,[k.lap,r.t])}else if(!q)lp.set(k,[k.lap,r.t])}}
console.log(cls,tr,seed,G.join(' '),'caught',C.catch,'pulled out',C.out,'braked',C.brake,'lifted',C.lift,'stayed',C.stay,'why',JSON.stringify(why),'| out',r.karts.filter(k=>k.out).length,'swaps/lap',(pass/laps).toFixed(1),'best',best.toFixed(1),JSON.stringify(ev));
