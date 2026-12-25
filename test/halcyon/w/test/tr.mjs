// VKR_TRACK=id node check.mjs [out.json] : builds the real world for one circuit in node and lists what stands too close to the asphalt or in the pit lane, and what the cameras miss
import * as THREE from 'three/webgpu';import fs from 'node:fs';import {world} from './coverage/world.mjs';import {track as T,HALF} from '../site/js/track.js';import {CROSS,PIT,CORNERS,KERBS,TARMAC,GRAVEL,GRAVEL1} from '../site/js/surface.js';import {Director} from '../site/js/director.js';import {site,EXTENT} from '../site/js/sites.js';
const W=await world(),sc=globalThis.__sc,v=new THREE.Vector3(),M=new THREE.Matrix4(),hits={},lane={};let tri=0,mesh=0;sc.updateMatrixWorld(true);
const r=x=>Math.round(x*100)/100;let bad=0;
sc.traverse(o=>{if(!o.isMesh)return;mesh++;const g=o.geometry,p=g.attributes.position;if(!p)return;tri+=(g.index?g.index.count:p.count)/3*(o.isInstancedMesh?o.count:g.isInstancedBufferGeometry?g.instanceCount:1);if(g.isInstancedBufferGeometry||W.grassMeshes.includes(o))return;
 for(let q=0;q<(o.isInstancedMesh?o.count:1);q++){if(o.isInstancedMesh){o.getMatrixAt(q,M);M.premultiply(o.matrixWorld)}else M.copy(o.matrixWorld);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);if(Math.abs(v.x)>EXTENT.w/2||Math.abs(v.z)>EXTENT.h/2)continue;const n=(o.name||o.material.type)+' '+p.count,d=T.dist(v.x,v.z);
   if(CROSS&&(()=>{const q=CROSS.loc(v.x,v.z);if(q.u*q.u+q.v*q.v>1600)return false;const a=Math.abs(q.v)<HALF+1.35?v.y-CROSS.yl(q.u):0,b=Math.abs(q.e)<HALF+1.3?v.y-CROSS.yu(q.p):0;if(a>.14&&a<2.7||b>.14&&b<4){(hits[n]??=[0,[]])[0]++;if(hits[n][1].length<3)hits[n][1].push([v.x,v.y,v.z,q.u,q.v,q.p,q.e].map(r))}return true})())continue;
   if(d<HALF+1.4){const j=T.nearest(v.x,v.z),y=v.y-T.yAt(j,(v.x-T.X[j])*T.TZ[j]-(v.z-T.Z[j])*T.TX[j]);if(y>.12&&y<4){(hits[n]??=[0,[]])[0]++;if(hits[n][1].length<3)hits[n][1].push([v.x,y,v.z,d,j*T.ds].map(r))}}
   if(v.z<-60&&v.z>-95){const d=PIT.dist(v.x,v.z);if(d<1.35){const y=v.y-W.h(v.x,v.z);if(y>.12&&y<1.9){(lane[n]??=[0,[]])[0]++;if(lane[n][1].length<3)lane[n][1].push([v.x,y,v.z,d].map(r))}}}}}});
const trunks=W.trees.filter(t=>T.dist(t.x,t.z)<(t.near?HALF+4:HALF+12)).map(t=>[r(t.x),r(t.z),r(T.dist(t.x,t.z)),t.near]);
// solids and gravel, crossing of the big pieces with each other
const boxes=W.solids.map(b=>{let lo=99;for(let x=b.x0;x<=b.x1+.01;x+=Math.max(.3,(b.x1-b.x0)/12))for(let z=b.z0;z<=b.z1+.01;z+=Math.max(.3,(b.z1-b.z0)/12))lo=Math.min(lo,T.dist(x,z));return[lo,b]}).filter(a=>a[0]<HALF+4).map(a=>[r(a[0]),r(a[1].x0),r(a[1].z0)]);
const inBox=W.trees.filter(t=>t.near&&W.solids.some(b=>t.x>b.x0-2&&t.x<b.x1+2&&t.z>b.z0-2&&t.z<b.z1+2)).map(t=>[t.x,t.z]);
const D=new Director(new THREE.PerspectiveCamera(30,16/9,.1,2000),W),L=T.L,n=D.cams[0].q.length,own=[],any=[];for(let i=0;i<n;i++){const s=(i+.5)*L/n;let a=0,b=0;for(const c of D.cams)if(c.q[i]>.25){b++;if(((s-c.win[0])%L+L)%L<c.win[1]-c.win[0])a++}own.push(a);any.push(b)}
const rng=(a,k)=>{const o=[];for(let i=0;i<n;i++)if(a[i]<k){let j=i;while(j<n&&a[j]<k)j++;o.push((i*L/n|0)+'-'+(j*L/n|0));i=j}return o.join(' ')||'none'};
const weak=D.cams.filter(c=>c.score<.4).map(c=>c.name+' '+c.score.toFixed(2));bad=Object.keys(hits).length+Object.keys(lane).length+trunks.length+boxes.length+inBox.length;
console.log(`== ${T.info.id} ${L.toFixed(0)} m, ${CORNERS.filter(c=>c.no).length} corners, ${mesh} meshes, ${(tri/1e6).toFixed(2)} M triangles in the scene graph (all levels of detail), people ${W.people}, trees near ${W.trees.filter(t=>t.near).length} far ${W.trees.filter(t=>!t.near).length}`);
console.log(' too close to the asphalt',JSON.stringify(hits),'\n in the pit lane',JSON.stringify(lane),'\n trunks',JSON.stringify(trunks.slice(0,6)),'solids',JSON.stringify(boxes),'trees in buildings',JSON.stringify(inBox));
console.log(` cameras ${D.cams.length}, weak: ${weak.join(', ')||'none'}; lap with <1 own: ${rng(own,1)}; <2 usable: ${rng(any,2)}; drone blocked ${rng([...D.q3.drone],1)}; lead blocked ${rng([...D.q3.lead],1)}`);



const {cover}=await import('../site/js/venues/volcano.js');for(const[x,z]of[[60,-35],[40,-40],[90,-40],[-30,-20],[-100,20],[0,-40],[60,-10]]){const o={};console.log(x,z,T.dist(x,z).toFixed(1),W.inTar?.(x,z),W.inGravel?.(x,z),Object.values(cover(x,z,T.dist(x,z),o)).map(r))}
sc.traverse(o=>{if(o.name==='plants'){const a=o.geometry.attributes.ia;let c=0,s=0,m=99;for(let i=0;i<a.count;i++){if(a.array[i*4]>20&&a.array[i*4]<130&&a.array[i*4+2]<-14&&a.array[i*4+2]>-50){c++;m=Math.min(m,a.array[i*4+3])}}console.log('plants',a.count,c,m,"")}})
