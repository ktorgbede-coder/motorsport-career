// The safety car in 3D: our own GT coupe, petrol blue with signal orange, built by safecar/build (a/safecar_bin.json). js/safety.js drives it; without a race that needs it,
// it waits at the end of the pit lane. The table: six counts, the two wheel positions, then body, front wheel, rear wheel, each as places, directions, colour and shade, surface, triangles.
import * as THREE from 'three/webgpu';
import {attribute,uniform,float,select} from 'three/tsl';
import {SCPARK} from './safety.js';import {H} from './physics.js';import {table} from './pack.js';
const PI=Math.PI,AX=[[1.38,.347],[-1.42,.355]];
export async function buildSafetyCar(scene,karts){const B=await table('a/safecar.bin'),V=new DataView(B),N=[0,1,2,3,4,5].map(i=>V.getUint32(i*4,true)),FX=V.getFloat32(24,true),RX=V.getFloat32(28,true);let o=32;
  const geo=i=>{const n=N[i*2],m=N[i*2+1],g=new THREE.BufferGeometry(),p=new Int16Array(B,o,n*3),q=new Float32Array(n*3);for(let k=0;k<n*3;k++)q[k]=p[k]/1e4;o+=n*6+3&~3;const at=(T,name)=>{g.setAttribute(name,new THREE.BufferAttribute(new T(B,o,n*4),4,true));o+=n*4};g.setAttribute('position',new THREE.BufferAttribute(q,3));
    const nm=new Int8Array(B,o,n*4),r=new Float32Array(n*3);for(let k=0;k<n;k++)for(let j=0;j<3;j++)r[k*3+j]=nm[k*4+j]/127;g.setAttribute('normal',new THREE.BufferAttribute(r,3));o+=n*4;at(Uint8Array,'c');at(Uint8Array,'m');g.setIndex(new THREE.BufferAttribute(new Uint32Array(B,o,m),1));o+=m*4;g.computeBoundingSphere();return g};
  const root=new THREE.Group();root.rotation.order='YXZ';const F=uniform(new THREE.Vector4(0,0,1,0)),c=attribute('c','vec4'),m=attribute('m','vec4'),mt=new THREE.MeshPhysicalNodeMaterial({side:THREE.DoubleSide}),k=m.w.mul(255).round(),rgb=c.rgb.mul(c.rgb),on=select(k.lessThan(.5),float(0),select(k.lessThan(1.5),F.x,select(k.lessThan(2.5),F.y,select(k.lessThan(3.5),F.z,F.w))));
  // shade: how much of the sky a point sees (worked out beforehand). It takes light from the surroundings, and a little from everything
  mt.colorNode=rgb.mul(c.a.mul(.45).add(.55));mt.aoNode=c.a;mt.metalnessNode=m.x;mt.roughnessNode=m.y;mt.clearcoatNode=m.z.mul(c.a);mt.clearcoatRoughnessNode=float(.05);mt.emissiveNode=rgb.mul(on);
  const mesh=(g,n)=>{const o=new THREE.Mesh(g,mt);o.name='safety car '+n;o.castShadow=o.receiveShadow=true;return o};
  const body=mesh(geo(0),'body');root.add(body);const wheels=[geo(1),geo(2)].flatMap((g,a)=>{const g2=g.clone().rotateY(PI),[z,r]=AX[a];return[1,-1].map(s=>{const p=new THREE.Group(),m=mesh(s>0?g:g2,'wheel');p.add(m);p.position.set(s*(a?RX:FX),r,z);root.add(p);return{p,m,front:!a}})});
  scene.add(root);const PK=SCPARK();let st=0,T=0;
  return{root,update(dt,race){T+=dt;const S=race&&race.sc,f=S&&race.acc!=null?Math.min(1,race.acc/H):1,o=S&&S.x!=null?S:PK,has=S&&S.px!=null&&Math.hypot(S.x-S.px,S.z-S.pz)<3,q=(a,b)=>has?b+(a-b)*f:a;root.position.set(q(o.x,o.px),q(o.y,o.py)+.004,q(o.z,o.pz));
      root.rotation.set(-(o.pitch||0),o.h,Math.atan(o.bank||0));const v=S?S.v:0;st+=((S&&!S.lane?(S.steer||0)*2.8:0)-st)*Math.min(1,dt*4);for(const w of wheels){w.m.rotation.x=(S?.roll||0)%(2*PI);w.p.rotation.y=w.front?st:0}
      const lit=S&&S.lamp,b=T*2.6%1,n=x=>x<.13||x>.2&&x<.33;F.value.set(lit&&n(b)?9:.03,lit&&n((b+.5)%1)?9:.03,S||v>0?4.5:.10,lit?0:S&&S.phase!=='go'&&!lit?.0:0)}}}
