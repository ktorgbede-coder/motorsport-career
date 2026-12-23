// field size changes between sessions, missing and broken fields, odd damage values: nothing may throw or go bad
import {Sound,makeDSP} from '../../site/js/audio.js';import {track as T} from '../../site/js/track.js';Sound.force.worker='slices';
const D=makeDSP(),c=new D.Core(48000);for(const _ of D.build((k,i,d)=>c.msg({k,i,d})));const s=new Sound(),said=[],ev={};s.ctx={currentTime:0,startRendering:1};s.say=t=>said.push(t);s.post=m=>{if(m.e)ev[m.e]=(ev[m.e]||0)+1;c.msg(m)};const o=[0,1,2,3].map(()=>new Float32Array(128));let bad=0,mx=0;
for(const n of [36,18,30,1,0,40,45,24]){const K=[...Array(n)].map((_,i)=>({id:i,pos:i+1,dist:-i*4,rpm:i%7?9000:NaN,dmg:i%3?{noseOff:i%2,chain:[0,true,'slipping',{slip:1},.8,null][i%6]}:undefined,throttle:.8}));const r={karts:K,events:[],state:'grid',clock:1,t:0};
 for(let f=0;f<150;f++){r.clock+=1/60;if(f===20)r.state='race';if(f>40&&f%5===0&&n)r.events.push({type:['damage','retire','contact','damage'][f%4],id:f%3?f%n:99,other:(f+1)%n,part:'nose',level:f%5?1:undefined,force:f%2?3:undefined},{type:'nonsense'});if(f===140)r.state='flag';
  for(const k of K){k.dist+=.4;const p=T.pos(k.dist,1,{});k.x=p.x;k.y=p.y;k.z=k.id===5?NaN:p.z;k.yaw=p.h;k.v=24;if(f>60)k.dmg={noseOff:1,chain:1}}
  s.update(1/60,{race:r,director:{mode:['tv','helmet','onboard','chase'][f/40|0],focus:K[2],cut:f%40===0},camPos:{x:0,y:2,z:-50},camFwd:{x:0,y:0,z:-1},camUp:{x:0,y:1,z:0},W:{}});for(let b=0;b<6;b++){c.process(...o,128);for(const x of o[0]){if(x!==x)bad++;mx=Math.max(mx,Math.abs(x))}}}}
console.log({bad,guard:c.bad,mx,ev,said});process.exit()
