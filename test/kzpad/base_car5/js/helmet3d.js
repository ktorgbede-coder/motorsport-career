// The drivers' helmets in 3D: model (a/helmet.glb, made by build/helmet.py), the two materials and the paint sheets.
// Paint: every driver has a cell of 576 x 384 in one sheet (42 MB on the graphics chip with its smaller copies); the five nearest helmets also get a picture of their own, 1536 x 1024 (8 MB each, 41 MB).
// Glass, seals, padding and metal are one mesh with one material: `pr.z` says which is which.
import * as THREE from 'three/webgpu';
import {attribute,texture,textureLoad,ivec2,int,uv,vec2,vec3,float,mix,smoothstep,step,varying,normalView,positionView,positionViewDirection,normalWorld,dFdx,dFdy,fwidth,floor,fract,dot,cross,max,min,abs,normalize,length,sin,pow,Fn} from 'three/tsl';
import {canvas} from './world.js';import {MAP,paint,paintSteps,lookOf} from './helmets.js';
export const HERO=5;const GC=6,CW=576,CH=384;
// ---------------------------------------------------------------- model
function geo(o,hard){const a=o.geometry.attributes,k=o.scale.x,g=new THREE.BufferGeometry(),B=(n,q,s,f=v=>v)=>{const r=new Float32Array(q.count*s);for(let i=0;i<q.count;i++)for(let e=0;e<s;e++)r[i*s+e]=f(q.getComponent(i,e));g.setAttribute(n,new THREE.BufferAttribute(r,s))};
  B('position',a.position,3,v=>v*k);B('normal',a.normal,3);if(hard){B('um',a._um,2);B('pc',a.color,4,v=>v*v);B('pr',a._pr,3)}else{B('uv',a.uv,2);B('sh',a._sh,1)}g.setIndex(new THREE.BufferAttribute(new Uint32Array(o.geometry.index.array),1));return g}
function join(L){let n=0,m=0;for(const g of L){n+=g.attributes.position.count;m+=g.index.count}const o=new THREE.BufferGeometry();for(const k in L[0].attributes){const s=L[0].attributes[k].itemSize,r=new Float32Array(n*s);let q=0;for(const g of L){r.set(g.attributes[k].array,q);q+=g.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(r,s))}const I=new Uint32Array(m);let q=0,v=0;for(const g of L){for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+v;v+=g.attributes.position.count}o.setIndex(new THREE.BufferAttribute(I,1));return o}
// shape: 'jr' (junior karts), 'kz' (car helmet without the posts for the neck restraint), 'car'. far: 0 near, 1 light version
export function shapeGeo(gltf,shape,far=0){const f=n=>gltf.scene.getObjectByName(n),s=shape==='jr'?'jr':'car',H=[geo(f(`${s}_hard${far}`),1)];if(shape==='car'&&!far)H.push(geo(f('car_hans0'),1));return{paint:geo(f(`${s}_paint${far}`)),hard:H.length>1?join(H):H[0]}}

// ---------------------------------------------------------------- paint sheets and what differs from driver to driver
export class Paints{
  constructor(n=36,hero=HERO){this.n=n;this.h=hero;this.gc=n>1?GC:1;this.sheet=canvas(CW*this.gc,CH*this.gc,()=>{});this.sheet.flipY=false;this.sheet.anisotropy=8;this.c=this.sheet.image.getContext('2d');
    this.heroes=Array.from({length:hero},()=>{const t=canvas(MAP.w,MAP.h,()=>{});t.flipY=false;t.anisotropy=8;t.kid=-1;t.key=null;return t});
    // rows: coating of the visor in the middle and at a slant (rgb, how much of a mirror / how clear), metal of pivots and posts (rgb, flake size), dust, chips, own picture
    this.data=new Float32Array(n*4*4);this.tex=new THREE.DataTexture(this.data,n,4,THREE.RGBAFormat,THREE.FloatType);for(let i=0;i<n;i++)this.data[(3*n+i)*4+2]=-1;this.tex.needsUpdate=true;this.drv=[];this.todo=[];this.keys=[]}
  row(i,r,v){this.data.set(v,(r*this.n+i)*4);this.tex.needsUpdate=true}
  // the small cell; `send` hands the sheet to the graphics chip
  cell(i,d){this.drv[i]=d;this.keys[i]=(this.keys[i]||0)+1;const x=(i%this.gc)*CW,y=Math.floor(i/this.gc)*CH,s=Paints.pad??=(()=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;return c.getContext('2d')})();paint(s,CW,CH,d);this.c.clearRect(x,y,CW,CH);this.c.drawImage(s.canvas,x,y);
    const l=lookOf(d),q=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};this.row(i,0,[...q(l.coat[0]),l.mirror]);this.row(i,1,[...q(l.coat[1]),l.clear]);this.row(i,2,[...q(l.metal),l.flake]);const o=(3*this.n+i)*4;this.data[o+2]=-1;for(const t of this.heroes)if(t.kid===i)t.key=null}
  send(){this.sheet.needsUpdate=true}
  // pictures of their own for these drivers (ids, the most important first). One short step of painting per call; until a picture is there the sheet is used
  want(ids,now=false){ids=ids.filter(i=>i>=0&&i<this.n&&this.drv[i]).slice(0,this.h);const o=i=>(3*this.n+i)*4+2,J=this.job,set=(i,v)=>{this.data[o(i)]=v;this.tex.needsUpdate=true};
    if(J){if(J.key!==this.keys[J.i])this.job=null,J.t.kid=-1;else if(J.done){set(J.i,J.q);this.job=null}else{if(J.gen.next().done){J.t.needsUpdate=true;J.done=true}return}}
    for(const i of ids){if(this.heroes.some(t=>t.kid===i&&t.key===this.keys[i]))continue;const s=this.heroes.findIndex(t=>t.kid===i),q=s>=0?s:this.heroes.findIndex(t=>t.kid<0||!ids.includes(t.kid));if(q<0)continue;const t=this.heroes[q],c=t.image.getContext('2d');if(t.kid>=0)set(t.kid,-1);set(i,-1);t.kid=i;t.key=this.keys[i];if(now){paint(c,MAP.w,MAP.h,this.drv[i]);t.needsUpdate=true;set(i,q)}else{this.job={i,q,t,key:t.key,gen:paintSteps(c,MAP.w,MAP.h,this.drv[i],undefined,'hero')};return}}}
  // use during a race: dust and stone chips, 0 to 1
  use(i,dust,chips){const o=(3*this.n+i)*4,a=Math.round(dust*24)/24,b=Math.round(chips*24)/24;if(Math.abs(this.data[o]-a)>.03||Math.abs(this.data[o+1]-b)>.03){this.data[o]=a;this.data[o+1]=b;this.tex.needsUpdate=true}}
}

// ---------------------------------------------------------------- materials. `kid` = number of the driver (+.25: nobody inside, the helmet is carried), an instanced attribute, or a plain number for a helmet on its own
export function materials(P,far=0,kid=null){
  const id=kid==null?attribute('kid','float'):float(kid),vid=varying(id),fid=vid.add(.5).floor(),worn=step(vid.sub(fid),.12),par=r=>textureLoad(P.tex,ivec2(int(fid.add(.5)),int(r))),wx=vec2(MAP.w/MAP.px,MAP.h/MAP.px);
  const hash=q=>fract(sin(dot(q,vec2(127.1,311.7))).mul(43758.5453)),hash3=q=>fract(sin(vec3(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3)),dot(q,vec2(419.2,371.9)))).mul(43758.5453));
  const pm=new(far?THREE.MeshStandardNodeMaterial:THREE.MeshPhysicalNodeMaterial)();{
    const u=uv(),wear=par(3).toVar();let c=texture(P.sheet,vec2(fid.mod(P.gc).add(u.x.clamp(.001,.999)),fid.div(P.gc).floor().add(u.y.clamp(.001,.999))).div(P.gc));if(!far)P.heroes.forEach((t,i)=>{c=mix(c,texture(t,u),step(abs(wear.z.sub(i)),.5))});c=c.toVar();
    // the finish travels in the alpha channel: dull, clear coat, flake, chrome
    const f=c.a.sub(.752).mul(4.03).clamp(0,1),coat=smoothstep(.02,.30,f),fl=smoothstep(.38,.60,f),cr=smoothstep(.72,.96,f),sh=attribute('sh','float');
    const q=u.mul(wx),n=normalWorld,front=smoothstep(.1,.9,n.z.abs().mul(.0).add(max(dot(normalWorld,normalWorld),0)).mul(.5)),gr=texture(P.nz,q.mul(2.3)).rgb;
    const dust=wear.x.mul(smoothstep(.30,.75,gr.y)).mul(.55).add(wear.x.mul(.10)).clamp(0,1);let col=c.rgb,rough=mix(mix(float(.56),far?.20:.34,coat),far?.30:.36,fl),metal=mix(fl.mul(.62),1,cr);rough=mix(rough,.09,cr);
    if(!far){const fade=x=>smoothstep(.9,.25,fwidth(x.x).max(fwidth(x.y)));
      // flake: tiny mirrors, each tilted its own way; they melt into an even shimmer with distance
      const gq=q.mul(1900),cell=floor(gq),h=hash3(cell),k=fl.mul(cr.oneMinus()).mul(fade(gq));pm.normalNode=normalView.add(h.sub(.5).mul(k).mul(.55)).normalize();pm.clearcoatNormalNode=normalView;col=mix(col,col.mul(h.x.mul(.9).add(.62)),k);
      // stone chips: small spots through to the primer
      const cq=q.mul(210),cc=floor(cq),ch=hash3(cc.add(fid.mul(7))),d=length(fract(cq).sub(.5).sub(ch.xy.sub(.5).mul(.6))),chip=smoothstep(.20,.12,d.div(ch.z.mul(.8).add(.35))).mul(step(hash(cc.add(31)),wear.y.mul(.085).sub(.0008))).mul(fade(cq.mul(.6)));
      col=mix(col,mix(vec3(.50,.50,.49),vec3(.05,.05,.052),step(.6,ch.x)),chip);rough=mix(rough,.8,chip);metal=metal.mul(chip.oneMinus());pm.clearcoatNode=coat.mul(chip.max(dust).oneMinus()).mul(mix(1,.35,cr));pm.clearcoatRoughnessNode=mix(float(.030),.16,dust)}
    pm.colorNode=mix(col.mul(mix(.90,1,cr)),vec3(.115,.10,.08),dust).mul(sh);pm.roughnessNode=mix(rough,.85,dust);pm.metalnessNode=metal.mul(dust.oneMinus());pm.aoNode=sh}
  const hm=new THREE.MeshStandardNodeMaterial();{
    const pc=attribute('pc','vec4'),pr=attribute('pr','vec3'),um=attribute('um','vec2'),is=k=>step(abs(pr.z.sub(k)),.5),glass=is(1),met=is(2),cloth=is(3),A=par(0),B=par(1),M=par(2),wear=par(3).x;
    const nv=dot(normalView,positionViewDirection).clamp(0,1),slant=pow(nv.oneMinus(),1.4),coat=mix(A.rgb,B.rgb,smoothstep(.05,.75,slant));let inside=vec3(.004,.004,.005);
    if(!far){ // what lies behind the glass, worked out from the direction of view: the seal, the balaclava and the eyes
      inside=Fn(()=>{const N=normalView,p1=dFdx(positionView),p2=dFdy(positionView),s1=dFdx(um),s2=dFdy(um),r1=cross(p2,N),r2=cross(N,p1),T=r1.mul(s1.x).add(r2.mul(s2.x)),Bt=r1.mul(s1.y).add(r2.mul(s2.y)),dm=max(dot(T,T),dot(Bt,Bt)),k=float(1).div(dm.max(1e-12).sqrt()),V=positionViewDirection,z=dot(V,N).max(.28);
        const off=vec2(dot(V,T).mul(k),dot(V,Bt).mul(k)).div(z),q=um.sub(off.mul(.040)).toVar(),w=um.sub(off.mul(.010)).toVar(),px=max(fwidth(q.x),fwidth(q.y)).max(.0004),el=(c,r)=>length(q.sub(vec2(...c)).div(vec2(...r))),e=(d,r)=>smoothstep(float(1).add(px.div(r)),float(1).sub(px.div(r)),d);
        const Y=.010,x=abs(q.x),m=vec2(x,q.y),oval=length(vec2(x.div(.062).pow(2.6),abs(q.y.sub(Y)).div(.0205).pow(2.6)))
        const skin=mix(vec3(.30,.165,.11),vec3(.17,.09,.06),smoothstep(.010,.0,x)).mul(smoothstep(Y-.022,Y+.004,q.y).mul(.5).add(.5)),c=vec3(.017,.017,.019).toVar();c.assign(mix(c,skin,smoothstep(1.12,.9,oval).mul(worn)));
        const E=(cx,cy,rx,ry)=>e(length(m.sub(vec2(cx,cy)).div(vec2(rx,ry))),ry).mul(worn);c.assign(mix(c,vec3(.035,.022,.015),E(.033,Y+.0135,.0155,.0026).mul(.85)));c.assign(mix(c,vec3(.10,.05,.035),E(.0325,Y+.001,.0165,.0078)));c.assign(mix(c,vec3(.25,.235,.22),E(.0325,Y-.0006,.0118,.0040)));c.assign(mix(c,vec3(.030,.020,.014),E(.0325,Y+.0004,.0050,.0048)));
        // edge of the eye port in front of all that
        const port=length(vec2(abs(w.x).div(.172).pow(4),abs(w.y.sub(.007)).div(.0355).pow(4)));return mix(c,vec3(.0035),smoothstep(.75,1.0,port))})()}
    const clear=B.w,vis=mix(inside.mul(clear),coat,A.w);const plain=mix(pc.rgb,M.rgb,met);
    hm.colorNode=mix(plain,vis,glass).mul(mix(.45,1,pr.y)).mul(mix(1,.8,cloth.mul(step(.5,fract(um.x.mul(40)))).mul(0)));hm.metalnessNode=mix(pc.w,A.w.mul(.92),glass);
    hm.roughnessNode=mix(mix(pr.x,.26,met),mix(float(.035),.22,wear.mul(.5)),glass);hm.aoNode=pr.y}
  return{pm,hm}}
// one helmet on its own (menu, a car's driver, tests): group with paint and hard parts
export function single(gltf,nz,driver,shape='car'){const P=new Paints(1,1);P.nz=nz;P.cell(0,driver);P.send();P.want([0],true);const m=materials(P,0,0),g=shapeGeo(gltf,shape,0),G=new THREE.Group(),a=new THREE.Mesh(g.paint,m.pm),b=new THREE.Mesh(g.hard,m.hm);for(const q of[a,b]){q.castShadow=q.receiveShadow=true;G.add(q)}G.paints=P;G.repaint=d=>{P.cell(0,d);P.send();P.want([0],true)};return G}
