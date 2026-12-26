// The National car: loader, materials and moving parts. No game code in here.
//
//   const kit = await loadNatCar({GLTFLoader, base:'natcar/a/', nz})          nz = the game's noise picture (a/nz.png, repeat wrapping)
//   const cars = new NatCars(kit, scene, {max:24, near:2, sheet:4096})         one field of cars. Draw calls: 2 for all middle cars, 2 for all far cars, 2 for each near car, 2 for the shadows
//   cars.livery(i, {col:['#c9162b','#f3f2ee','#14161b'], num:7, last:'Moreau', team:'Kestrel Racing', sponsor:['NORDEN','PULSAR'], pat:0, badge:null, flake:.6})   same fields as `gear` of a kart driver (specOf(driver) makes it)
//   cars.set(i, {x,y,z,yaw,pitch,roll, steer, wheels:[{ang,travel} x4], heat:[front,rear], rain, screen, wet, dirt, belts, lod, hide:false, damage:{nose,fwing,fwL,fwR,rwing}})
//        axes as for the karts: x = driver's left, y up, z forward; the point x,y,z is on the road under the rear axle. steer = angle of the front wheels in radians, + = left. wheels: front left, front right, rear left, rear right;
//        ang = roll angle, travel = metres the wheel has moved up against the car. heat 0..1 brake glow. rain 0..1 rear light. wet 0|1 rain tyres; damp 0..1 water on the car.
//        dirt 0..1: up to .08 clean, let it grow over the laps; stone chips are `wear` in the livery (default .02).
//        damage: 0 in place, 1 gone, or a Matrix4 (in the car's axes) for a part that hangs or flies. nose takes the front wing with it, fwing takes its flaps.
//   cars.update(camera)                                                       picks the level of detail and sends the tables; call once a frame after set()
//   cars.point(i,'eye'|'cam_onboard'|part, vector)                             world position of the eye point, onboard camera or a part's turning point
//   kit.seat                                                                   hip, recline, wheel centre and axis, grip points, ankles, eye: what a seated driver needs (see driver.js)
import * as THREE from 'three/webgpu';
import {attribute,texture,textureLoad,float,vec2,vec3,vec4,int,ivec2,mix,step,smoothstep,positionGeometry,normalGeometry,positionLocal,normalLocal,positionPrevious,normalMap,normalView,varying,sqrt,dot,max,min,abs,Fn,floor,fract,sin,cos,normalize,transformNormalToView,fwidth,uniform,mx_noise_float,positionView,cameraViewMatrix,normalWorld,length} from 'three/tsl';
import {paintLivery} from './natlivery.js';export {specOf} from './natlivery.js';
const V=THREE.Vector3,M4=THREE.Matrix4,Q4=THREE.Quaternion;
export const BONES=['chassis','nose','fwing','fwL','fwR','rwing','steer','belts','F_whL','F_whR','R_whL','R_whR',...['F','R'].flatMap(e=>['up','ua','la','pr','tr'].flatMap(p=>[e+'_'+p+'L',e+'_'+p+'R'])),'R_dsL','R_dsR'];
const BI=Object.fromEntries(BONES.map((b,i)=>[b,i])),NB=BONES.length,TW=NB*3+2;
const boneOf=g=>g.startsWith('belts')?'belts':g;
function decode(gl){const paint=[],hard=[],joints={};gl.scene.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes,u=o.userData,n=a.position.count,s=o.scale.x,t=o.position,[r,g,b,me,ro,co,ly]=u.mat,k=u.uv||1;if(u.joint)joints[u.group]=u.joint;
    const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*4),A=new Float32Array(n*4),B=new Float32Array(n*4),bone=BI[boneOf(u.group)];
    for(let i=0;i<n;i++){P[i*3]=a.position.getX(i)*s+t.x;P[i*3+1]=a.position.getY(i)*s+t.y;P[i*3+2]=a.position.getZ(i)*s+t.z;N[i*3]=a.normal.getX(i);N[i*3+1]=a.normal.getY(i);N[i*3+2]=a.normal.getZ(i);const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l;const ao=a.color.getW(i);
      U.set([a.uv.getX(i)*k,a.uv.getY(i)*k,bone,ao],i*4);A.set([r*2*a.color.getX(i),g*2*a.color.getY(i),b*2*a.color.getZ(i),me],i*4);B.set([ro,ao,co,ly],i*4)}
    const e={P,N,U,A,B,I:new Uint32Array(o.geometry.index.array),n};(ly===-3?paint:hard).push(e);
    if(/_whL$/.test(u.group)){hard.push({...e,U:U.map((v,i)=>i%4===2?bone+1:v)})}});                      // the right wheels are the left ones turned round (see set)
  const join=(L,keys)=>{let n=0,m=0;for(const e of L){n+=e.n;m+=e.I.length}const g=new THREE.BufferGeometry(),I=new Uint32Array(m);for(const[k,name,w]of keys){const d=new Float32Array(n*w);let o=0;for(const e of L){d.set(e[k],o);o+=e[k].length}g.setAttribute(name,new THREE.BufferAttribute(d,w))}let v=0,q=0;for(const e of L){for(let i=0;i<e.I.length;i++)I[q++]=e.I[i]+v;v+=e.n}{const a=g.attributes.ub.array,u=new Float32Array(n*2);for(let i=0;i<n;i++){u[i*2]=a[i*4];u[i*2+1]=a[i*4+1]}g.setAttribute('uv',new THREE.BufferAttribute(u,2))} /* normalMap takes its directions from uv */g.setIndex(new THREE.BufferAttribute(I,1));return g};
  const base=[['P','position',3],['N','normal',3],['U','ub',4]];return{paint:join(paint,base),hard:join(hard,[...base,['A','pc',4],['B','pr',4]]),joints}}
async function pic(url){const b=await(await fetch(url)).blob();return createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})}
function tiles(im,cols,rows,flip){const w=im.width/cols,h=im.height/rows,n=cols*rows,c=document.createElement('canvas');c.width=w;c.height=h*n;const x=c.getContext('2d',{willReadFrequently:true});for(let i=0;i<n;i++)x.drawImage(im,(i%cols)*w,Math.floor(i/cols)*h,w,h,0,i*h,w,h);
  const t=new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0,0,w,h*n).data.buffer),w,h,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export async function loadNatCar({GLTFLoader,base='a/',nz,lods=[0,1,2]}){const L=new GLTFLoader(),gl=await Promise.all(lods.map(i=>L.loadAsync(base+`natcar${i}.glb`))),[d,s,t]=await Promise.all(['detail','sheet','tread'].map(n=>pic(base+n+'.webp')));
  const ex=gl[0].scene.userData,sheet=new THREE.Texture(s);sheet.flipY=false;sheet.colorSpace=THREE.SRGBColorSpace;sheet.anisotropy=8;sheet.wrapS=THREE.RepeatWrapping;sheet.needsUpdate=true;
  const lod=gl.map(decode);return{lod,joints:lod[0].joints,seat:ex.seat,charts:ex.charts,scale:ex.chartScale,detail:tiles(d,1,ex.layers.length),sheet,tread:tiles(t,2,1),nz,layers:ex.layers}}

const hash=p=>fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)))).mul(43758.5453));
// water beads: two sizes of drops in a grid that is shaken about; returns slope x,y and cover
const beads=(p,size,fill)=>{const q=p.div(size),c=floor(q),f=fract(q).sub(.5),h=hash(c),h2=hash(c.add(19.7)),r=h2.x.mul(.26).add(.10),o=f.sub(h.sub(.5).mul(.5)),l=length(o),on=step(h2.y,fill),in_=smoothstep(r,r.mul(.82),l).mul(on);return vec3(o.div(r).mul(in_),in_)};
// a car that has no paint yet: plain primer grey
const PLAIN={col:['#b9bcc0','#34383e','#8d9298'],num:'',last:'',team:'',sponsor:[],pat:0,flake:0,wear:0};
export class NatCars{
  constructor(kit,scene,{max=24,near=2,sheet=4096,cell=704,shadow=true}={}){Object.assign(this,{kit,scene,max,near});const n=max;this.data=new Float32Array(TW*n*2*4);this.tab=new THREE.DataTexture(this.data,TW,n*2,THREE.RGBAFormat,THREE.FloatType);this.tab.needsUpdate=true;this.cars=Array.from({length:n},(_,i)=>({i,on:false,s:null,slot:-1,lod:2,spec:null}));
    const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t};
    this.GC=Math.ceil(Math.sqrt(max));this.cell=cell=Math.min(cell,Math.floor(8192/this.GC));this.many=max>near?cv(cell*this.GC,cell*this.GC):null;if(this.many){const g=this.many.image.getContext('2d');g.fillStyle=PLAIN.col[0];g.fillRect(0,0,g.canvas.width,g.canvas.height)}this.slots=Array.from({length:near},()=>({car:-1,tex:cv(sheet,sheet)}));this.sheetSize=sheet;
    const hard=this.hardMaterial(),mesh=(g,m,c)=>{const q=new THREE.InstancedBufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);q.instanceCount=0;const a=new THREE.InstancedBufferAttribute(new Float32Array(c),1);a.setUsage(THREE.DynamicDrawUsage);q.setAttribute('cid',a);const o=new THREE.Mesh(q,m);o.frustumCulled=false;o.receiveShadow=true;o.cid=a;scene.add(o);return o};
    const L=kit.lod;this.hot=this.slots.map(s=>{s.meshes=[mesh(L[0].paint,this.paintMaterial(s.tex,false,true),1),mesh(L[0].hard,hard,1)];return s});
    this.sets=this.many?[1,2].map(l=>{const pm=this.pm??=this.paintMaterial(this.many,true,false);return[mesh(L[l].paint,pm,n),mesh(L[l].hard,hard,n)]}):[];
    if(shadow){this.cast=[L[1].paint,L[1].hard,...L[2]?[L[2].paint,L[2].hard]:[]].map(g=>{const m=mesh(g,this.castMat??=this.shadowMaterial(),n);m.castShadow=true;m.receiveShadow=false;m.layers.set(1);return m})}   // only the sun sees these (its shadow camera needs layer 1)
    this.pos=new M4();this.tmp=Array.from({length:NB},()=>new M4())}
  // every point reads the matrix of its part from the table
  place(){const cid=attribute('cid','float'),ub=attribute('ub','vec4'),at=(r,q)=>textureLoad(this.tab,ivec2(int(ub.z.mul(3).add(q+.5)),int(r.add(.5))));
    return Fn(()=>{const p=vec4(positionGeometry,1),m=[0,1,2].map(q=>at(cid,q).toVar()),l=[0,1,2].map(q=>at(cid.add(this.max),q).toVar()),n=normalGeometry;positionPrevious.assign(vec3(dot(l[0],p),dot(l[1],p),dot(l[2],p)));normalLocal.assign(vec3(dot(m[0].xyz,n),dot(m[1].xyz,n),dot(m[2].xyz,n)));return vec3(dot(m[0],p),dot(m[1],p),dot(m[2],p))})()}
  par(k){return varying(textureLoad(this.tab,ivec2(int(NB*3+k),int(attribute('cid','float').add(.5)))))}
  shadowMaterial(){const m=new THREE.MeshBasicNodeMaterial();m.positionNode=this.place();m.side=THREE.DoubleSide;return m}
  paintMaterial(tex,many,fine){const K=this.kit,m=new THREE.MeshPhysicalNodeMaterial(),ub=attribute('ub','vec4'),uv=ub.xy,ao=ub.w,A=this.par(0),B=this.par(1);m.positionNode=this.place();
    const cid=varying(attribute('cid','float')).add(.5).floor(),G=this.GC,at=many?vec2(cid.mod(G).add(uv.x.clamp(.002,.998)),cid.div(G).floor().add(uv.y.clamp(.002,.998))).div(G):uv,art=texture(tex,at).toVar(),gloss=art.a.sub(.752).mul(4.03).clamp(0,1),mt=uv.mul(2048/K.scale);
    const pg=positionGeometry,wide=texture(K.nz,vec2(pg.x.add(pg.y.mul(.37)),pg.z.add(pg.y.mul(.71))).mul(.8)).rgb,grit=texture(K.nz,mt.mul(3.1)).rgb,dust=smoothstep(.52,.95,wide.y.add(smoothstep(.34,.06,pg.y).mul(.42))).mul(B.y.sub(.08).max(0)).mul(.66),flake=A.x.mul(gloss);
    const near=smoothstep(.0006,.0002,fwidth(pg.x).max(fwidth(pg.y)).max(fwidth(pg.z))),fc=hash(floor(pg.xz.mul(1900)).add(floor(pg.y.mul(1900)).mul(vec2(37,17)))),fl=fine?fc.sub(.5).mul(flake).mul(near).mul(.5):vec2(0);
    let col=mix(art.rgb.mul(.92),vec3(.085,.078,.068),dust);const sparkle=fine?mix(float(1),fc.x.mul(.9).add(.62),flake.mul(near).mul(smoothstep(.75,.2,art.g))):float(1);m.colorNode=col.mul(sparkle).mul(mix(.74,1,ao));
    m.metalnessNode=flake.mul(.34).mul(dust.oneMinus());m.roughnessNode=mix(mix(float(.55),float(.42),gloss),.8,dust);m.aoNode=ao;
    const damp=A.w,peel=fine?texture(K.detail,mt.mul(2.4)).depth(int(0)).rg.sub(.5):vec2(0);m.clearcoatNode=mix(gloss.mul(.92).add(.08),.15,dust);let ccr=mix(float(.18),float(.095),gloss).add(grit.x.sub(.45).max(0).mul(.10)).add(dust.mul(.3));
    if(fine){const d1=beads(mt,.0085,.75),d2=beads(mt.add(.0031),.0036,.6),w=d1.xy.add(d2.xy.mul(d1.z.oneMinus())).mul(damp),nm=k=>normalMap(vec3(k.mul(.5).add(.5),float(1)));m.clearcoatNormalNode=normalMap(vec3(peel.mul(.10).add(w.mul(vec2(.62,-.62))).add(.5),float(1)));m.normalNode=normalMap(vec3(fl.add(.5),float(1)));ccr=mix(ccr,float(.06),damp)}
    m.clearcoatRoughnessNode=ccr;return m}
  hardMaterial(){const K=this.kit,m=new THREE.MeshPhysicalNodeMaterial(),ub=attribute('ub','vec4'),pc=attribute('pc','vec4'),pr=attribute('pr','vec4'),A=this.par(0),B=this.par(1),pg=positionGeometry;m.side=THREE.DoubleSide;m.positionNode=this.place();   // thin sheets (floor, seat, disc bells) show both faces
    const ly=varying(pr.w).add(100.5).floor().sub(100),is=k=>step(abs(ly.sub(k)),.5),IX=n=>K.layers.indexOf(n),ao=pr.y,uv=ub.xy,sticker=is(-1).max(is(22)),tread=is(-2),glow=step(19.5,ly),tyre=tread.max(is(-1).mul(step(uv.y,.196)));
    const wetT=step(.5,B.x),suv=vec2(uv.x,uv.y.add(step(uv.y,.1954).mul(step(-1.5,ly)).mul(step(ly,-.5)).mul(wetT).mul(400/2048))),st=texture(K.sheet,suv).toVar();
    const d=texture(K.detail,uv).depth(int(ly.clamp(0,K.layers.length-1))).toVar(),tr=texture(K.tread,uv).depth(int(wetT)).toVar(),plain=sticker.max(tread).max(glow),dn=mix(mix(d.rg,tr.rg,tread),vec2(.5),sticker.max(glow)),v=mix(mix(d.b,tr.b,tread).mul(2),1,sticker.max(glow));
    const nxy=dn.mul(2).sub(1),pw=mix(mix(float(1),float(.35),is(0)),float(.45),is(IX('carbon'))).mul(mix(float(1),1.1,tread));m.normalNode=normalMap(vec3(dn,sqrt(max(float(.05),float(1).sub(dot(nxy,nxy)))).mul(.5).add(.5)),vec2(pw,pw));
    const nz=s=>texture(K.nz,vec2(pg.x.add(pg.y.mul(.37)),pg.z.add(pg.y.mul(.71))).mul(s)).rgb,g=nz(1.7).x.sub(.5),carbon=is(IX('carbon')),bare=pc.w;
    const dust=smoothstep(.55,.95,nz(.9).z.add(smoothstep(.24,.03,pg.y).mul(.30))).mul(B.y.sub(.08).max(0)).mul(.46).mul(plain.oneMinus());
    let c=pc.rgb.mul(mix(vec3(1),st.rgb,sticker)).mul(mix(float(1),v,mix(mix(float(.45),.22,bare),1,carbon.max(is(IX('core'))).max(tread.mul(wetT)))));
    c=c.mul(mix(.62,1,ao)).mul(g.mul(.25).add(1));
    const wear=smoothstep(.02,.10,uv.y).mul(smoothstep(.98,.90,uv.y)).mul(tread).mul(wetT.oneMinus()),blotch=texture(K.nz,vec2(uv.x.div(6),uv.y.mul(.6))).rgb;c=mix(c,vec3(.052,.049,.046).mul(blotch.y.mul(.9).add(.55)),wear.mul(.75));                        // the slick is rubbed grey where it touches the road
    c=c.add(tyre.mul(sticker).mul(vec3(.010,.0092,.0082)).mul(blotch.x));m.colorNode=mix(c,vec3(.095,.086,.074),dust);
    m.metalnessNode=bare.mul(dust.oneMinus());const damp=A.w;m.roughnessNode=mix(mix(pr.x.add(v.sub(1).mul(mix(.18,.08,bare)).mul(tread.oneMinus())).add(g.mul(.12)).sub(wear.mul(.10)),.85,dust),pr.x.mul(.45),damp.mul(.8)).clamp(.07,1);m.aoNode=ao;
    m.clearcoatNode=max(pr.z.mul(dust.oneMinus()),damp.mul(tyre.mul(.7).add(.3)).mul(mix(float(1),smoothstep(.22,.46,tr.b),tread.mul(wetT))));m.clearcoatRoughnessNode=mix(float(.08).add(g.abs().mul(.08)),.03,damp);m.clearcoatNormalNode=normalView;
    // glows: brake discs from dark red to orange, rain light made of small lamps, dash display
    const front=step(pg.x.abs(),1),heat=B.zw,h=varying(mix(heat.x,heat.y,step(BI.R_whL-.5,ub.z).mul(step(ub.z,BI.R_whR+.5)))),rr=length(pg.yz),band=smoothstep(.085,.112,rr).mul(smoothstep(.141,.128,rr)),hh=h.mul(band.mul(.72).add(.28)),fire=vec3(hh.pow(2.2).mul(7),hh.pow(4).mul(2.6),hh.pow(7).mul(.5));
    const lamp=smoothstep(.46,.12,length(fract(uv.mul(1)).sub(.5))),led=vec3(1,.012,.008).mul(lamp.mul(A.z).mul(26).add(A.z.mul(1.6)));m.emissiveNode=fire.mul(is(21)).add(led.mul(is(20))).add(st.rgb.mul(is(22)).mul(1.15).mul(A.y));return m}

  livery(i,spec){const c=this.cars[i];if(!c)return;spec=spec?.col?.length>=3?spec:{...PLAIN,...spec,col:PLAIN.col};c.spec=spec;if(this.many){const p=this.pad??=(()=>{const c=document.createElement('canvas');c.width=c.height=this.cell;return c.getContext('2d')})();paintLivery(p,this.cell,this.kit,spec);const g=this.many.image.getContext('2d'),x=(i%this.GC)*this.cell,y=Math.floor(i/this.GC)*this.cell;g.clearRect(x,y,this.cell,this.cell);g.drawImage(p.canvas,x,y);this.many.needsUpdate=true}
    if(c.slot>=0)this.dress(c.slot,i)}
  dress(s,i){const S=this.slots[s],sp=this.cars[i].spec||PLAIN;S.car=i;this.cars[i].slot=s;if(S.shown!==sp){S.shown=sp;paintLivery(S.tex.image.getContext('2d'),this.sheetSize,this.kit,S.shown);S.tex.needsUpdate=true}}
  set(i,s){const c=this.cars[i];c.on=true;c.s=s;const J=this.kit.joints,T=this.tmp,W=this.pos,E=new THREE.Euler(-(s.pitch||0),s.yaw||0,s.roll||0,'YXZ'),q=new Q4().setFromEuler(E),v=new V(),one=new V(1,1,1),I=new M4();W.compose(new V(s.x||0,s.y||0,s.z||0),q,one);c.W=W.clone();
    for(const m of T)m.identity();const gone=new M4().makeScale(0,0,0),dm=s.damage||{},off=k=>dm[k]?(dm[k]===1?gone:dm[k]):null;const N=off('nose'),F=off('fwing');for(const k of['nose','fwing','fwL','fwR','rwing']){let m=off(k);if((k==='fwL'||k==='fwR')&&!m)m=F;if(k!=='rwing'&&k!=='nose'&&!m)m=N;if(m)T[BI[k]].copy(m)}
    if(s.belts===false)T[BI.belts].copy(gone);
    const about=(o,p,qq)=>o.makeRotationFromQuaternion(qq).setPosition(v.copy(p).applyQuaternion(qq).negate().add(p)),st=s.steer||0,A=a=>new V(...a);
    if(J.steer)about(T[BI.steer],A(J.steer.c),new Q4().setFromAxisAngle(A(J.steer.axis),-Math.max(-2.2,Math.min(2.2,st*(s.ratio||11)))));
    ['F','R'].forEach((e,r)=>['L','R'].forEach((d,k)=>{const w=s.wheels?.[r*2+k]||{},dy=w.travel||0,U=J[e+'_up'+d],uo=A(U.uo),lo=A(U.lo),C=A(U.c);
      // wishbones swing about the line through their two inner joints until their outer joint has moved by dy
      const swing=n=>{const j=J[n],a=A(j.inner[0]),b=A(j.inner[1]),o=A(j.outer),ax=b.clone().sub(a).normalize(),r_=o.clone().sub(a);r_.addScaledVector(ax,-r_.dot(ax));const t=new V().crossVectors(ax,r_).y,g=dy/(t||1),qq=new Q4().setFromAxisAngle(ax,Math.abs(g)<.6?g:0);about(T[BI[n]],a,qq);return o.sub(a).applyQuaternion(qq).add(a)};
      const u2=swing(e+'_ua'+d),l2=swing(e+'_la'+d),k0=uo.clone().sub(lo).normalize(),k1=u2.clone().sub(l2).normalize(),tilt=new Q4().setFromUnitVectors(k0,k1),sq=new Q4().setFromAxisAngle(k1,e==='F'?st*(1+(k?-1:1)*st*.12):0),qq=sq.multiply(tilt),up=T[BI[e+'_up'+d]];
      up.makeRotationFromQuaternion(qq).setPosition(v.copy(lo).applyQuaternion(qq).negate().add(l2));
      const rod=(n,to)=>{const j=J[n],a=A(j.a),b=A(j.b),a2=a.clone().applyMatrix4(to),d0=a.clone().sub(b).normalize(),d1=a2.clone().sub(b),L=a.distanceTo(b),x=d1.length();d1.divideScalar(x);const m=T[BI[n]],qr=new Q4().setFromUnitVectors(d0,d1);about(m,b,qr);m.premultiply(I.identity().makeTranslation(d1.x*(x-L),d1.y*(x-L),d1.z*(x-L)))};
      rod(e+'_pr'+d,T[BI[e+'_la'+d]]);rod(e+'_tr'+d,up);const wm=T[BI[e+'_wh'+d]],cc=C.clone().applyMatrix4(up),qw=qq.clone();if(d==='R')qw.multiply(new Q4().setFromAxisAngle(new V(0,1,0),Math.PI));qw.multiply(new Q4().setFromAxisAngle(new V(1,0,0),d==='R'?-(w.ang||0):w.ang||0));wm.compose(cc,qw,one);
      // wheel points are stored about the left wheel's own centre
      if(e==='R'){const n='R_ds'+d,j=J[n],a=A(j.a),b=A(j.b),a2=a.clone().applyMatrix4(up),qr=new Q4().setFromUnitVectors(a.clone().sub(b).normalize(),a2.clone().sub(b).normalize());about(T[BI[n]],b,qr);T[BI[n]].multiply(I.makeRotationFromQuaternion(new Q4().setFromAxisAngle(a.clone().sub(b).normalize(),(d==='R'?-1:1)*(w.ang||0))).setPosition(v.copy(b).applyAxisAngle(a.clone().sub(b).normalize(),(d==='R'?-1:1)*(w.ang||0)).negate().add(b)))}}));
    const D=this.data,o=i*TW*4,p=(i+this.max)*TW*4;if(c.fresh)D.copyWithin(p,o,o+TW*4);for(let b=0;b<NB;b++){const m=T[b].premultiply(W).elements,z=o+b*12;for(let r=0;r<3;r++){D[z+r*4]=m[r];D[z+r*4+1]=m[4+r];D[z+r*4+2]=m[8+r];D[z+r*4+3]=m[12+r]}}
    const z=o+NB*12;D.set([c.spec?.flake??.5,s.screen??1,s.rain||0,s.damp||0,s.wet||0,s.dirt??.35,s.heat?.[0]||0,s.heat?.[1]||0],z);if(!c.fresh){D.copyWithin(p,o,o+TW*4);c.fresh=true}this.tab.needsUpdate=true}
  remove(i){this.cars[i].on=false;this.cars[i].fresh=false}
  update(camera){const tan=Math.tan(camera.fov*Math.PI/360),L=this.cars.filter(c=>c.on&&!c.s.hide);for(const c of L){const e=c.W.elements;c.d=Math.hypot(e[12]-camera.position.x,e[13]+.4-camera.position.y,e[14]-camera.position.z)*tan;const f=c.s.lod;c.lod=f??(c.d<(c.lod<1?6.2:5.2)?0:c.d<(c.lod<2?17:14)?1:2)}       // d = distance x half the picture's width in metres at 1 m
    const want=L.filter(c=>c.lod===0).sort((a,b)=>a.d-b.d);want.slice(this.near).forEach(c=>c.lod=1);const keep=want.slice(0,this.near);for(const S of this.slots)if(S.car>=0&&!keep.some(c=>c.i===S.car)){this.cars[S.car].slot=-1;S.car=-1}for(const c of keep)if(c.slot<0){let s=this.slots.findIndex(S=>S.car<0&&S.shown===(c.spec||PLAIN));if(s<0)s=this.slots.findIndex(S=>S.car<0);this.dress(s,c.i)}
    const fill=(ms,l)=>ms.forEach(m=>{l.forEach((c,k)=>m.cid.array[k]=c.i);m.geometry.instanceCount=l.length;m.visible=l.length>0;m.cid.needsUpdate=true});for(const S of this.slots)fill(S.meshes,S.car>=0?[this.cars[S.car]]:[]);this.sets.forEach((ms,k)=>fill(ms,L.filter(c=>c.lod===k+1)));if(this.cast){if(this.cast.length<4)fill(this.cast,L);else{const q=[...L].sort((a,b)=>a.d-b.d),n=q.findIndex((c,i)=>i>=6||c.d>14),e=n<0?q.length:n;fill(this.cast.slice(0,2),q.slice(0,e));fill(this.cast.slice(2),q.slice(e))}}} // shadows of cars far off come from the simple body
  point(i,k,out=new V()){const s=this.kit.seat,p=s[k]||this.kit.joints[k]?.c;return out.set(...p).applyMatrix4(this.cars[i].W)}
}
