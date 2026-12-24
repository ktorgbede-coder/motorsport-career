// The KZ kart: reads kz0/kz1.glb into the groups that kart.js draws, and the one material all its hard parts share.
// Every node says in userData what it is: group (which part of the kart it moves with), mat [r,g,b,metal,rough,frame colour 0|1,surface layer (-1 = sticker sheet)], uv (size of one step of its whole-number coordinates), org (its turning point).
import * as THREE from 'three/webgpu';
import {attribute,texture,float,vec2,vec3,mix,step,smoothstep,positionGeometry,normalMap,varying,uv,sqrt,dot,max,int,abs} from 'three/tsl';
const FAR=['axle','upL','upR','lever']; // in the far version these stay with the chassis
function read(o){const g=o.geometry,a=g.attributes,u=o.userData,n=a.position.count,[r,gr,b,m,rg,fl,ly]=u.mat,s=o.scale.x,t=o.position,O=u.org,P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*4),R=new Float32Array(n*4),T=new Float32Array(n*2),k=u.uv||1;
  const c=a.color,w=c.itemSize>3;for(let i=0;i<n;i++){P[i*3]=a.position.getX(i)*s+t.x-O[0];P[i*3+1]=a.position.getY(i)*s+t.y-O[1];P[i*3+2]=a.position.getZ(i)*s+t.z-O[2];N[i*3]=a.normal.getX(i);N[i*3+1]=a.normal.getY(i);N[i*3+2]=a.normal.getZ(i);C.set([r*c.getX(i),gr*c.getY(i),b*c.getZ(i),m],i*4);R.set([rg,w?c.getW(i):1,fl,ly],i*4);T[i*2]=a.uv.getX(i)*k;T[i*2+1]=a.uv.getY(i)*k}
  const I=new Uint32Array(g.index.array);if(o.name.startsWith('tyre')){for(let i=0;i<I.length;i+=3){const q=I[i];I[i]=I[i+1];I[i+1]=q}for(let i=0;i<N.length;i++)N[i]=-N[i]}
  return{P,N,C,R,T,I,O,n}}
// bodywork in plain numbers, in the kart's own axes
function floats(o){const a=o.geometry.attributes,n=a.position.count,s=o.scale.x,t=o.position.toArray(),q=new THREE.BufferGeometry();for(const[k,c]of[['position',3],['normal',3],['uv',2],['color',4]]){const r=new Float32Array(n*c);for(let i=0;i<n;i++)for(let j=0;j<c;j++)r[i*c+j]=k==='position'?a[k].getComponent(i,j)*s+t[j]:a[k].getComponent(i,j);q.setAttribute(k,new THREE.BufferAttribute(r,c))}q.setIndex(o.geometry.index);return q}
function join(L,home){let n=0,m=0;for(const e of L){n+=e.n;m+=e.I.length}const o=new THREE.BufferGeometry(),A={P:3,N:3,C:4,R:4,T:2},B={};for(const k in A)B[k]=new Float32Array(n*A[k]);const I=new Uint32Array(m);let v=0,q=0;
  for(const e of L){if(home)for(let i=0;i<e.n;i++)for(let c=0;c<3;c++)e.P[i*3+c]+=e.O[c]-home[c];for(const k in A)B[k].set(e[k],v*A[k]);for(let i=0;i<e.I.length;i++)I[q++]=e.I[i]+v;v+=e.n}
  for(const[k,a]of[['P','position'],['N','normal'],['C','pc'],['R','pr'],['T','uv']])o.setAttribute(a,new THREE.BufferAttribute(B[k],A[k]));o.setIndex(new THREE.BufferAttribute(I,1));return o}
const A0=g=>{let m=0;g.scene.traverse(o=>{if(o.material?.map)m=1});return m}; // only the near version carries the pictures
// kz = glb of the kart, driver = kart0/kart1.glb: the driver's own parts come from there
export function gather(kz,driver){const G={},L={};driver.scene.traverse(o=>{if(o.isMesh&&['suit','glove','boot','helmet','hblack','visor'].includes(o.name))G[o.name]=o});const far=!A0(kz);
  kz.scene.traverse(o=>{if(!o.isMesh)return;const g=o.userData.group;if(g==='body'){G.body={geometry:floats(o)};return}(L[g==='clutch'?'wheel':g]??=[]).push(o)});
  if(far)for(const k of FAR){L.hard.push(...(L[k]||[]));delete L[k]}
  G.groups={};for(const k in L)G.groups[k]=join(L[k].map(read),{hard:[0,0,0],wheel:[0,0,0]}[k]);return G}
// surface pictures: ten tiles one below the other in the glb become the layers of one array texture
function layers(t){const im=t.image,w=im.width,n=Math.round(im.height/w),c=document.createElement('canvas');c.width=w;c.height=w*n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const a=new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0,0,w,w*n).data.buffer),w,w,n);
  a.wrapS=a.wrapT=THREE.RepeatWrapping;a.minFilter=THREE.LinearMipmapLinearFilter;a.magFilter=THREE.LinearFilter;a.generateMipmaps=true;a.anisotropy=8;a.needsUpdate=true;return a}
let kept=null;
export function kzMaterial(A){if(kept)return kept;const src=(o=>{let m;o.traverse(q=>{if(q.material?.map)m=q.material});return m})(A.kz0.scene),arr=layers(src.normalMap),sheet=src.map;sheet.anisotropy=8;
  const m=kept=new THREE.MeshStandardNodeMaterial(),pc=attribute('pc','vec4'),pr=attribute('pr','vec4'),kc=attribute('kc','vec3'),pg=positionGeometry,ly=varying(pr.w).add(.5).floor(),is=k=>step(abs(ly.sub(k)),.5);
  const d=texture(arr,uv()).depth(int(max(ly,0))).toVar(),nz=s=>texture(A.nz,vec2(pg.x.add(pg.y.mul(.37)),pg.z.add(pg.y.mul(.71))).mul(s)).rgb,g=nz(1.7).x.sub(.5),g2=nz(5.3).y.sub(.5),st=step(ly,-.5),v=d.b.mul(2),core=is(6),carbon=is(3),rubber=is(4),frame=pr.z;
  const nxy=d.rg.mul(2).sub(1),bend=mix(float(1),float(0),st).mul(mix(1,.45,frame));m.normalNode=normalMap(vec3(d.rg,sqrt(max(float(.05),float(1).sub(dot(nxy,nxy)))).mul(.5).add(.5)),vec2(bend,bend));
  const ao=pr.y.pow(.8),bare=pc.w.mul(frame.oneMinus()),base=mix(pc.rgb,kc,frame),dust=smoothstep(.62,.95,nz(.9).z.add(smoothstep(.20,.02,pg.y).mul(.34))).mul(mix(.24,.09,max(is(7),bare))).mul(st.oneMinus()).mul(rubber.oneMinus());
  let c=base.mul(mix(vec3(1),texture(sheet,uv()).rgb,st)).mul(mix(float(1),mix(mix(float(1),v,mix(.45,.22,bare)),v,max(core,carbon)),st.oneMinus()));
  c=c.mul(mix(.74,1,ao)).mul(g.mul(mix(.38,.16,bare)).add(.98));m.colorNode=mix(c,vec3(.085,.074,.060),dust);
  m.metalnessNode=pc.w.mul(dust.mul(.9).oneMinus());m.roughnessNode=mix(pr.x.add(v.sub(1).mul(mix(.22,.10,bare))).add(g.mul(mix(.20,.09,bare))).add(g2.mul(mix(.10,.015,bare))),.85,dust).clamp(.05,1);m.aoNode=mix(.18,1,ao);return m}
