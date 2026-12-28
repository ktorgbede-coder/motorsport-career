// node gpgaps.mjs <track> <seed> <dir> <laps> [every]: gaps between neighbours through a race, and the times at the flag
const[,,tr,seed=1,dir='car10',LP=66,ev=8,cls='gp']=process.argv;globalThis.VKR_TRACK=tr;globalThis.VKR_CAR=true;globalThis.VKR_CLASS=cls;const D='/home/user/game/'+dir+'/js/',{Race,makeField}=await import(D+'race.js');
const r=new Race(+seed,0,{entries:makeField(20,+seed),n:20,laps:+LP,format:{kind:'final',laps:+LP,limit:7200,stops:1}});let l=0;const G=()=>r.order.map(k=>k.out?'x':((k.prog??0)).toFixed?.(0)).length;
while(r.state!=='done'&&r.t<8200){r.step(1/30);const a=r.order[0];if(a.lap>l){l=a.lap;if(l%ev===0)console.log(l,r.t|0,r.order.map(k=>k.out?'x':k.id+':'+(+k.gapAhead||0).toFixed(1)+(k.stage&&k.stage!=='race'?k.stage:'')).join(' '))}}
const f=r.order.filter(k=>k.fin).map(k=>k.fin);console.log(r.order.map(k=>k.out?'x':k.id+' '+((k.ft||k.fin)-(r.order[0].ft||r.order[0].fin)).toFixed(2)).join(' | '));process.exit(0)
