// the right hand and the gear lever over a real gearbox race: node shift.mjs [track] [seconds] [karts] [sequence file]
import {register} from 'node:module';import fs from 'node:fs';
const [,,TR='ostervelde',SEC='80',N='34',OUT]=process.argv;globalThis.VKR_TRACK=TR;globalThis.self=globalThis;globalThis.window??=globalThis;
register('data:text/javascript,'+encodeURIComponent(`const L='file:///home/user/game/site/lib/three.';export async function resolve(s,c,n){if(s==='three/webgpu'||s==='three')return{url:L+'webgpu.js',shortCircuit:true};if(s==='three/tsl')return{url:L+'tsl.js',shortCircuit:true};return n(s,c)}`));
const {Race,makeField}=await import('/home/user/game/rc17/js/race.js'),{GEARS}=await import('/home/user/game/rc17/js/physics.js'),D=await import('/home/user/game/test/people/driver/driver.js');
const r=new Race(162,1,{entries:makeField(34)});const adv=t=>{let n=0;while(n++<t*60)r.step(1/60)};adv(.5);adv(14);
const s=k=>[k.id,'v',k.v.toFixed(1),'dist',k.b.dist.toFixed(0),'d',k.b.d.toFixed(1),'out',k.out,'xyz',k.x.toFixed(1),k.y.toFixed(1),k.z.toFixed(1)].join(' ');console.log(r.state,r.t.toFixed(1),'order[6]',s(r.order[6]));adv(1.2);console.log('order[2]',s(r.order[2]));
const k=r.order[3];console.log('before',s(k),'fin',k.fin,'live',r.live);const l=r.live;r.live=false;r.retire(k,'steering');r.live=l;for(let i=0;i<=6000&&!r.recs.length;i++){r.step(1/60);if(i%600===0)console.log(i,r.state,s(k),'halt',k.halt)}console.log(r.recs.length);process.exit(0)
