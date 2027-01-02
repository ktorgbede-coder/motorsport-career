// The sky pictures. a/<name>_sky.png is an ordinary 8-bit RGBA PNG in Radiance's shared-exponent form: red, green, blue, and the exponent in alpha
// (value = c / 255 * 2^(alpha - 128)), made by build/hdr2png.py without loss from the .hdr. PNG instead of .hdr because a page shared by link only
// opens for others when every file has a common format; it is also half the size.
// Read here and not through a canvas: a canvas multiplies colour by alpha, and some browsers add noise to what is read back from one.
import * as THREE from 'three/webgpu';
async function png(buf){
  const d=new DataView(buf),idat=[];let o=8,w=0,h=0;
  if(d.getUint32(0)!==0x89504e47)throw new Error('sky: not a PNG');
  while(o<buf.byteLength){const n=d.getUint32(o),t=d.getUint32(o+4);
    if(t===0x49484452){w=d.getUint32(o+8);h=d.getUint32(o+12);if(d.getUint16(o+16)!==0x0806||d.getUint8(o+20))throw new Error('sky: wrong PNG kind')}
    else if(t===0x49444154)idat.push(new Uint8Array(buf,o+8,n));else if(t===0x49454e44)break;
    o+=n+12}
  const r=new Uint8Array(await new Response(new Blob(idat).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),W=w*4,p=new Uint8Array(W*h);
  if(r.length!==(W+1)*h)throw new Error('sky: cut short');
  for(let y=0;y<h;y++){const f=r[y*(W+1)],s=y*(W+1)+1,q=y*W,u=q-W;
    for(let x=0;x<W;x++){const a=x>3?p[q+x-4]:0,b=y?p[u+x]:0;let v=r[s+x];
      if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=(a+b)>>1;
      else if(f===4){const c=x>3&&y?p[u+x-4]:0,e=a+b-c,A=Math.abs(e-a),B=Math.abs(e-b),C=Math.abs(e-c);v+=A<=B&&A<=C?a:B<=C?b:c}
      p[q+x]=v}}
  return{w,h,p}}
export async function loadSky(url,roll=0){   // roll: turns the picture round the upright axis, in parts of a full circle
  const res=await fetch(url);if(!res.ok)throw new Error(url+' '+res.status);
  const{w,h,p}=await png(await res.arrayBuffer()),H=new Uint16Array(w*h*4),half=THREE.DataUtils.toHalfFloat,one=half(1);
  const R=Math.round(roll*w);for(let i=0;i<p.length;i+=4){const k=2**(p[i+3]-128)/255,y=Math.floor(i/4/w),o=(y*w+(i/4-y*w+R)%w)*4;for(let c=0;c<3;c++)H[o+c]=half(Math.min(p[i+c]*k,65504));H[o+3]=one}
  const t=new THREE.DataTexture(H,w,h,THREE.RGBAFormat,THREE.HalfFloatType);
  t.colorSpace=THREE.LinearSRGBColorSpace;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.flipY=true;t.needsUpdate=true;
  t.mapping=THREE.EquirectangularReflectionMapping;return t}

// ================================================================ chop()
// Cuts big fixed meshes into squares of ground, so that the camera and the sun leave out the squares they do not see.
// The squares share the vertices of the mesh they come from and own only their list of triangles; the first square stays in the mesh, the others are its children.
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

// ================================================================ join()
// The opposite of chop.js: long things beside the road (barriers, kerbs, pavements, fences) are built in short pieces. Pieces that lie next to each other become one mesh,
// because a draw costs the processor the same for 200 triangles as for 20,000. Only fixed meshes with one material, by name.
export function join(scene,names,{most=24000,reach=280}={}){const G=new Map();let was=0,now=0;
  scene.traverse(o=>{const g=o.geometry;if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!g||g.isInstancedBufferGeometry||!o.visible||!o.frustumCulled||Array.isArray(o.material)||o.userData.chop||o.userData.lively||o.children.length||!g.attributes.position||g.groups.length||Object.keys(g.morphAttributes).length||Object.hasOwn(o,'onBeforeRender')||Object.hasOwn(o,'onAfterRender'))return;
    if(g.drawRange.start||g.drawRange.count!==Infinity)return;let n=o.name;for(let q=o.parent;q;q=q.parent){if(q.isLOD||!q.visible)return;n||=q.name}if(!names.has(n))return;const A=g.attributes;for(const k in A)if(A[k].isInterleavedBufferAttribute||A[k].isInstancedBufferAttribute||A[k].usage!==THREE.StaticDrawUsage)return;
    const m=o.matrixWorld.elements,k=[n,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder,o.layers.mask,o.parent.uuid,o.customDepthMaterial?.uuid,...Object.keys(A).sort().map(k=>k+A[k].itemSize+A[k].array.constructor.name+A[k].normalized),!!g.index,...m.map(x=>Math.round(x*1e4))].join();let l=G.get(k);if(!l)G.set(k,l=[]);if(!g.boundingSphere)g.computeBoundingSphere();l.push(o)});
  for(const L of G.values()){if(L.length<2)continue;was+=L.length;const T=o=>(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;
    // greedy: take a piece and its nearest neighbours until there is enough in it
    while(L.length){const a=L.shift(),S=[a];let n=T(a);const c=a.geometry.boundingSphere.center;for(;;){let b=-1,d=reach;L.forEach((o,i)=>{const s=o.geometry.boundingSphere,e=s.center.distanceTo(c)+s.radius;if(e<d&&n+T(o)<=most){d=e;b=i}});if(b<0)break;n+=T(L[b]);S.push(L.splice(b,1)[0])}
      now++;if(S.length<2)continue;const g=new THREE.BufferGeometry(),A=a.geometry.attributes,N=S.reduce((s,o)=>s+o.geometry.attributes.position.count,0);
      for(const k in A){const t=A[k],B=new t.array.constructor(N*t.itemSize);let e=0;for(const o of S){const x=o.geometry.attributes[k];B.set(x.array.subarray(0,x.count*x.itemSize),e);e+=x.count*x.itemSize}g.setAttribute(k,new t.constructor(B,t.itemSize,t.normalized))}
      if(a.geometry.index){const I=new(N>65535?Uint32Array:Uint16Array)(S.reduce((s,o)=>s+o.geometry.index.count,0));let e=0,v=0;for(const o of S){const x=o.geometry.index;for(let i=0;i<x.count;i++)I[e+i]=x.array[i]+v;e+=x.count;v+=o.geometry.attributes.position.count}g.setIndex(new THREE.BufferAttribute(I,1))}
      g.boundingSphere=a.geometry.boundingSphere.clone();for(const o of S.slice(1))g.boundingSphere.union(o.geometry.boundingSphere);a.geometry.dispose();a.geometry=g;for(const o of S.slice(1)){o.geometry.dispose();o.removeFromParent()}}}
  return[was,now]}
