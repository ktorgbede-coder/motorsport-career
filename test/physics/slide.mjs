// one kart alone: lap time, how much it slides, and where. node slide.mjs wet
for(const k of ['KT','EL','LK','BR'])if(process.env[k])globalThis[k]=+process.env[k];const {Race}=await import('../../site/js/race.js');
const wet=+(process.argv[2]||0);let n=0,sl=0,big=0,dip=0;const L=[],at={};
for(let s=1;s<=3;s++){const r=new Race(s,wet,1),k=r.karts[0];while(r.t<360){r.step(1/60);if(r.t>75){n++;const a=Math.abs(k.slip);if(a>.12)sl++;if(a>.2){big++;const q=Math.round(k.s/10)*10;at[q]=(at[q]||0)+1}if(k.vt<k.v-1.2&&k.brake<.05)dip++}}
 L.push(...r.events.filter(e=>e.type==='lap'&&e.lap>1).map(e=>e.time))}
console.log('lap',(L.reduce((a,b)=>a+b)/L.length).toFixed(2),'min',Math.min(...L).toFixed(2),'max',Math.max(...L).toFixed(2),'slide>.12 %',(100*sl/n).toFixed(1),'>.2 %',(100*big/n).toFixed(2),'dip %',(100*dip/n).toFixed(1),process.env.V?JSON.stringify(at):'')
