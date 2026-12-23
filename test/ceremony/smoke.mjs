import fs from 'fs';import * as THREE from 'three/webgpu';
const ctx=new Proxy({},{get:(t,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});globalThis.document={createElement:()=>({getContext:()=>ctx,width:0,height:0})};
globalThis.fetch=async u=>({ok:true,arrayBuffer:async()=>{const b=fs.readFileSync('../../site/'+u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}});
const C=await import('../../site/js/ceremony.js');
const g=()=>{const q=new THREE.SphereGeometry(.2,6,5);q.setAttribute('color',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*4).fill(1),4));return q};
const people=new THREE.Group();for(const k of['cheer','cross','flag','hips','photo','stand'])for(const l of[0,1]){const m=new THREE.Mesh(g());m.name=k+l;people.add(m)}
const inst=()=>new THREE.InstancedMesh(g(),new THREE.MeshStandardNodeMaterial(),4),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,16/9);
export const mk=async()=>{const c=new C.Ceremony({scene,world:{h:(x,z)=>-.015*x},A:{people:{scene:people}},karts:{S:[{helmet:inst(),head:inst()}]},sun:new THREE.DirectionalLight()});await c.build();return c};
export const karts=Array.from({length:14},(_,i)=>({id:i,drv:{first:'A',last:'Name'+i,art:i,num:i,age:12+i%4,uid:'u'+i,stats:{aggression:50+i*5,composure:40+i*5}},x:0,y:0,z:0,wheels:[]}));
export const data=()=>({race:{karts,order:karts,events:[]},track:{name:'Test'},podium:[0,1,5].map((i,n)=>({id:i,driver:karts[i].drv,time:600,gap:n})),champions:Array.from({length:20},(_,i)=>({league:'League '+i,driver:{first:'C',last:'Champ'+i,art:i+3,age:9+i%12,uid:'c'+i,stats:{}},points:200,team:'T'}))});
export{cam,C};
if(process.argv[1].endsWith('smoke.mjs')){const c=await mk();for(const kind of process.argv.slice(2)){const n={};c.start(kind,data());let bad=null,w=0,low=0,clamp={};for(let i=0;i<30*90&&c.active;i++){c.update(1/30,cam);const d=c.crew.data;if(!bad)for(let q=0;q<d.length;q++)if(!Number.isFinite(d[q])){bad=[c.t,Math.floor(q/4/78),Math.floor(q/4%78/3)];break}
  for(const a of c.cast)if(a.on)for(const q of[0,1]){const m=a.mode[q]||a.mode.both;if(!m)continue;const A=a.arm[q];if(A.b===1&&A.want){const e=A.want.distanceTo(A.wr);if(e>.02)clamp[a.i+':'+q+':'+c.t.toFixed(0)]=e.toFixed(3)}}w=Math.max(w,c.tris)}console.log(kind,'end',c.t.toFixed(1),'NaN',bad,'tris',w,'cast',c.used,'hands off target',JSON.stringify(clamp));console.log(c.events.map(e=>e.t.toFixed(1)+e.type).join(' '))}}
