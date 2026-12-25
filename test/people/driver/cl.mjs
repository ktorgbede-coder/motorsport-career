// the right hand and the gear lever over a real gearbox race: node shift.mjs [track] [seconds] [karts] [sequence file]
import {register} from 'node:module';import fs from 'node:fs';
const [,,TR='ostervelde',SEC='80',N='34',OUT]=process.argv;globalThis.VKR_TRACK=TR;globalThis.self=globalThis;globalThis.window??=globalThis;
register('data:text/javascript,'+encodeURIComponent(`const L='file:///home/user/game/site/lib/three.';export async function resolve(s,c,n){if(s==='three/webgpu'||s==='three')return{url:L+'webgpu.js',shortCircuit:true};if(s==='three/tsl')return{url:L+'tsl.js',shortCircuit:true};return n(s,c)}`));
const {Race,makeField}=await import('/home/user/game/rc17/js/race.js'),{GEARS}=await import('/home/user/game/rc17/js/physics.js'),D=await import('/home/user/game/test/people/driver/driver.js');
for(const wet of[0,1])for(const n of[18,34])for(const T1 of[14,30]){const r=new Race(5,wet,{entries:makeField(n)});for(let i=0;i<T1*60;i++)r.step(1/60);const k=r.order[3];const a=[r.state,r.t.toFixed(1),(k.v||0).toFixed(1),k.b.dist.toFixed(0)];r.retire(k,'steering');let i=0;while(!r.recs.length&&i++<6000)r.step(1/60);console.log('wet',wet,'n',n,'T1',T1,...a,'out',k.out,'steps',i,'rec',r.recs[0]?.rec?.phase,'parked',k.park,'halt',k.halt,'v',k.v.toFixed(2),r.state)}
process.exit(0)
