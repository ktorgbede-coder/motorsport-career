import * as THREE from 'three/webgpu';import {track as T} from '../site/js/track.js';import {Director} from '../site/js/director.js';import {world} from './coverage/world.mjs';import {MockQ} from './mockq.mjs';
const V=process.argv.includes('-v'),N=+process.argv[2]||2,n=+process.argv[3]||18;const W=await world();const sum={},st={};let bad=0,fr=0,nan=0,los=0,laps=0,lapsSeen=0,impr=0,imprSeen=0,queueLate=0,nl=[],sect=0;
for(let r=0;r<N;r++){const cam=new THREE.PerspectiveCamera(30,16/9,.1,2000),D=new Director(cam,W),R=new MockQ(r+3,n);R.V=D.V;let t=0,t0=0,shot=null,after=0,ev=0;const v=new THREE.Vector3(),miss={};
 while(after<12&&t<900){const d=1/60;R.step(d);D.update(d,R);t+=d;if(R.state==='done')after+=d;const c=D.shot,k=D.focus,p=D.pose(k,{});cam.updateMatrixWorld(true);
  if(D.cut){if(shot&&V)console.log('   ',(t-t0).toFixed(1)+'s');if(shot)nl.push(t-t0);if(V)console.log(t.toFixed(1).padStart(6),k.drv.code,k.stage,'P'+k.pos,'s',Math.round(k.dist%T.L),'x',k.x.toFixed(0),D.story,'|',c.name,c.sector?'SECTOR':'');shot=c;t0=t;if(c.sector)sect++}
  if((c.kind==='queue'||c.kind==='head')&&R.rel>=n)queueLate+=d;
  sum[c.name]=(sum[c.name]||0)+d;st[D.story]=(st[D.story]||0)+d;
  for(;ev<R.events.length;ev++){const e=R.events[ev];if(e.type==='lap'){laps++;const q=R.karts[e.id],good=e.time<=q.best;if(k===q)lapsSeen++;if(good){impr++;if(k===q&&c.name==='Finish line')imprSeen++}}}
  if(![cam.position.x,cam.quaternion.x,cam.fov].every(Number.isFinite)){nan++;continue}
  if(['grid','queue','head','lights'].includes(c.kind)||c.rigid)continue;fr++;v.set(p.x,p.y+.5,p.z).project(cam);const o=v.z<1&&Math.abs(v.x)<.95&&Math.abs(v.y)<.95,l=D.los(cam.position.x,cam.position.y,cam.position.z,p.x,p.y+.2,p.z);if(!o||!l){bad+=!o;los+=!l;const m=c.name+(o?' blocked':' out');miss[m]=(miss[m]||0)+d}}
 if(V)console.log('end',t.toFixed(0),R.events.length);console.log('miss',JSON.stringify(miss,(k,v)=>typeof v==='number'?+v.toFixed(1):v))}
nl.sort((a,b)=>a-b);console.log('out of frame',(100*bad/fr).toFixed(1)+'%','no sight',(100*los/fr).toFixed(1)+'%','nan',nan,'shots',nl.length,'len min/50/max',nl[0].toFixed(2),nl[nl.length>>1].toFixed(1),nl.at(-1).toFixed(1),'under 2.45:',nl.filter(x=>x<2.45).length);
console.log('laps',laps,'seen to the line',lapsSeen,'improving',impr,'seen at Finish line',imprSeen,'queue after last left',queueLate.toFixed(1),'s; sector onboards',sect);console.log(sum);console.log(st)
