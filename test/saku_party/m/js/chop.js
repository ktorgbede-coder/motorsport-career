// Cuts big fixed meshes into squares of ground, so that the camera and the sun leave out the squares they do not see.
// The squares share the vertices of the mesh they come from and own only their list of triangles; the first square stays in the mesh, the others are its children.
import * as THREE from 'three/webgpu';
export function chop(scene,names,{size=34,min=18000,pad=1}={}){let cut=0,made=0;const L=[];
  scene.traverse(o=>{const g=o.geometry;if(!o.isMesh||o.isInstancedMesh||!g||g.isInstancedBufferGeometry||!o.frustumCulled||Array.isArray(o.material)||o.userData.chop||!g.attributes.position)return;let n=o.name;for(let q=o.parent;!n&&q;q=q.parent)n=q.name;if(names.has(n)&&(g.index?g.index.count:g.attributes.position.count)/3>=min)L.push(o)});
  for(const o of L){const g=o.geometry,P=g.attributes.position,I=g.index?.array,n=(I?I.length:P.count)/3|0,cells=new Map(),v=i=>I?I[i]:i;
    for(let t=0;t<n;t++){const a=v(t*3),b=v(t*3+1),c=v(t*3+2),k=Math.floor((P.getX(a)+P.getX(b)+P.getX(c))/3/size)*4096+Math.floor((P.getZ(a)+P.getZ(b)+P.getZ(c))/3/size);let l=cells.get(k);if(!l)cells.set(k,l=[]);l.push(a,b,c)}
    if(cells.size<2)continue;
    // squares with next to nothing in them join the nearest one: a draw costs more than a few hundred triangles
    const C=[...cells].map(([k,l])=>({x:Math.floor(k/4096+.5),z:k-Math.floor(k/4096+.5)*4096,l:[l]})),size0=c=>c.l.reduce((s,l)=>s+l.length/3,0);C.sort((a,b)=>size0(b)-size0(a));while(C.length>1&&size0(C[C.length-1])<3500){const c=C.pop();let q=C[0],d=1e9;for(const e of C){const f=Math.hypot(e.x-c.x,e.z-c.z);if(f<d){d=f;q=e}}q.l.push(...c.l)}
    if(C.length<2)continue;cut++;o.userData.chop=true;
    C.forEach((c,i)=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);const m=c.l.reduce((s,l)=>s+l.length,0),A=new (P.count>65535?Uint32Array:Uint16Array)(m);let e=0;const B=new THREE.Box3(),p=new THREE.Vector3();for(const l of c.l)for(const x of l){A[e++]=x;B.expandByPoint(p.fromBufferAttribute(P,x))}q.setIndex(new THREE.BufferAttribute(A,1));q.boundingBox=B;q.boundingSphere=B.getBoundingSphere(new THREE.Sphere());q.boundingSphere.radius+=pad;made++;
      if(!i){o.geometry=q;return}const h=new THREE.Mesh(q,o.material);h.name=o.name;h.castShadow=o.castShadow;h.receiveShadow=o.receiveShadow;h.renderOrder=o.renderOrder;h.layers.mask=o.layers.mask;h.userData.chop=true;h.matrixAutoUpdate=false;o.add(h)})}
  return[cut,made]}
