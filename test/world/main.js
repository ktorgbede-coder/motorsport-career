import * as THREE from 'three/webgpu';
import {fog,float,exp,positionView} from 'three/tsl';
import {GLTFLoader} from '../../site/lib/loaders/GLTFLoader.js';
import {HDRLoader} from '../../site/lib/loaders/HDRLoader.js';
const Q=new URLSearchParams(location.search),a='../../site/a/';
const w=+Q.get('w')||960,hh=+Q.get('h')||540;
const {buildWorld,U}=await import('../../site/js/world.js'),{track:T}=await import('../../site/js/track.js');
const r=new THREE.WebGPURenderer({antialias:!Q.has('noaa'),forceWebGL:Q.has('gl')});r.setSize(w,hh);document.body.append(r.domElement);await r.init();
r.toneMapping=THREE.AgXToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const TL=new THREE.TextureLoader(),G=new GLTFLoader(),H=new HDRLoader(),A={};
const files={asp_c:'jpg',asp_n:'jpg',asp_r:'jpg',gr_c:'jpg',gr_n:'jpg',gr2_c:'jpg'};for(const k of['jac','isl','sml'])Object.assign(files,{[k+'_bark']:'jpg',[k+'_cl']:'webp',[k+'_imp']:'webp',[k+'_impn']:'jpg'});
const man=await(await fetch(a+'manifest.json')).json();
await Promise.all([...man.map(async e=>{const t=A[e.name]=await TL.loadAsync(a+e.file);if(e.srgb)t.colorSpace=THREE.SRGBColorSpace;if(e.repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}),...Object.entries(files).map(async([k,e])=>{const t=A[k]=await TL.loadAsync(a+k+'.'+e);if(!/_(n|r|impn)$/.test(k))t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(/^(asp|gr)|bark$/.test(k)||/^t_/.test(k))t.wrapS=t.wrapT=THREE.RepeatWrapping}),
 ...['jac','isl','sml','people'].map(async k=>{A[k]=await G.loadAsync(a+k+'.glb')}),...['jac','isl','sml'].map(async k=>{A[k+'_j']=await(await fetch(a+k+'.json')).json()})]);
const sky={};for(const k of(Q.get('sky')||'day,gold,rain').split(',')){const t=await H.loadAsync(a+k+'.hdr');t.mapping=THREE.EquirectangularReflectionMapping;sky[k]=t}
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,w/hh,.1,4000);
const sun=new THREE.DirectionalLight(0xffffff,4);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const sc=sun.shadow.camera;sc.left=sc.bottom=-34;sc.right=sc.top=34;sc.near=1;sc.far=400;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
const t0=performance.now(),W=buildWorld(A,scene);const build=performance.now()-t0;
const kart=await G.loadAsync(a+'kart1.glb').catch(()=>null);
const WX={day:{u:.595,el:46,I:8,c:0xfff1dc,exp:.54,env:.9,haze:[.42,.49,.62],hd:.0005,wet:0},gold:{u:.613,el:11,I:12,c:0xffbe82,exp:.62,env:.6,haze:[1.0,.86,.70],hd:.0007,wet:0},rain:{u:.582,el:42,I:.45,c:0xdfe8f2,exp:.62,env:.86,haze:[.64,.69,.76],hd:.0022,wet:1}};let cur=''; // proposed light levels for js/main.js
window.mode=m=>{if(m===cur)return;cur=m;const c=WX[m],az=(c.u-.5)*2*Math.PI,el=c.el*Math.PI/180,d=new THREE.Vector3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));sun.userData.d=d;sun.intensity=c.I;sun.color.set(c.c);U.sun.value.copy(d);U.wet.value=c.wet;U.haze.value=c.hd;U.hazeCol.value.setRGB(...c.haze);const t=performance.now();W.shade(d);window.shadeMs=Math.round(performance.now()-t);W.setWeather?.(m);scene.background=scene.environment=sky[m];scene.environmentIntensity=c.env;r.toneMappingExposure=c.exp};
scene.fogNode=fog(U.hazeCol,float(1).sub(exp(positionView.length().mul(U.haze).negate())).mul(.92));
if(kart&&Q.has('karts')){const parts={};const cs={tyreF:.03,tyreR:.03,suit:0xb01020,body:0x1040a0,helmet:0xffd000,visor:0x050505,seat:0x111111,boot:0x111111,glove:0x111111};const wh=[[ .46,.127,1.045,'F'],[-.46,.127,1.045,'F'],[.52,.14,0,'R'],[-.52,.14,0,'R']];
 window.karts=(L)=>{for(const [s,d] of L){const g=new THREE.Group();kart.scene.traverse(o=>{if(!o.isMesh)return;const c=cs[o.name],m=new THREE.MeshStandardNodeMaterial({color:c>1?c:c?new THREE.Color(c,c,c):0x888888,roughness:.6});const add=(x,y,z)=>{const q=new THREE.Mesh(o.geometry,m);q.position.set(x,y,z);q.castShadow=true;g.add(q)};
  if(/F$/.test(o.name)||/R$/.test(o.name)){wh.filter(q=>o.name.endsWith(q[3])).forEach(q=>add(q[0],q[1],q[2]))}else if(/helmet|visor|hblack/.test(o.name))add(0,.8,.12);else add(0,0,0)});const p=T.pos(s,d,{});g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;scene.add(g)}}}
const P=(s,d,y)=>{const o=T.pos(s,d,{});return new THREE.Vector3(o.x,W.h(o.x,o.z)+y,o.z)};
const views=window.views={
 helmet:{p:P(44,-1,.78),t:P(66,-1.6,.55),fov:68},
 start:{p:P(-22,-6.2,1.5),t:P(2,1,1),fov:44},
 straight:{p:P(-14,-7,1.7),t:new THREE.Vector3(70,1.5,-62),fov:9},
 straight2:{p:P(130,6.6,1.9),t:P(8,0,1.5),fov:9},
 finish:{p:P(-48,6,2.4),t:P(4,0,2),fov:14},
 tele:{p:P(150,-9.5,1.5),t:P(75,0,.6),fov:14},
 kerb:{p:P(222,-5.45,.14),t:P(196,-3.4,.2),fov:42},
 stand:{p:P(20,5.5,1.7),t:new THREE.Vector3(-6,3.2,-76),fov:52},
 grid:{p:P(-34,3.3,1.4),t:P(4,0,1.6),fov:38},
 hairpin:{p:P(262,10,2.6),t:P(238,0,.3),fov:46},
 drone:{p:new THREE.Vector3(40,75,-150),t:new THREE.Vector3(6,0,0),fov:46},
 drone2:{p:new THREE.Vector3(-150,34,95),t:new THREE.Vector3(-20,0,-10),fov:42},
 driver:{p:P(330,0,.8),t:P(352,0,.75),fov:62},
 driver2:{p:P(30,1,.8),t:P(60,.5,.75),fov:62},
 tele2:{p:P(560,-10,1.6),t:P(500,0,.5),fov:18},
 grass:{p:P(420,7.6,.35),t:P(432,3,.2),fov:40},
 tyres:{p:P(232,-3,1.2),t:P(246,-13,.5),fov:40},
 paddock:{p:new THREE.Vector3(-20,5,-72),t:new THREE.Vector3(40,1,-98),fov:50}};
const fwd=new THREE.Vector3();
window.shot=async(v,o={})=>{const q=typeof v==='string'?views[v]:{p:new THREE.Vector3(...v.p),t:new THREE.Vector3(...v.t),fov:v.fov};if(v.s!=null){q.p=P(...v.s);q.t=P(...v.l)}cam.position.copy(q.p);if(!v.raw)cam.position.y=Math.max(cam.position.y,W.h(q.p.x,q.p.z)+.08);cam.fov=q.fov;cam.updateProjectionMatrix();cam.lookAt(q.t);
 const foc=q.p.distanceTo(q.t)>70&&q.fov>30?q.t.clone().lerp(q.p,.3):q.t;const k=foc.clone();k.x=Math.round(k.x);k.z=Math.round(k.z);sun.target.position.copy(k);sun.position.copy(k).addScaledVector(sun.userData.d,180);U.focus.value.copy(k);
 cam.getWorldDirection(fwd);W.grass([[cam.position.x+fwd.x*7,cam.position.z+fwd.z*7,q.fov<25?6:13],[q.t.x,q.t.z,9]],900);W.update?.(cam,q.t);
 r.info.autoReset=false;r.info.reset();const t=performance.now();r.render(scene,cam);r.render(scene,cam);await r.backend.device?.queue.onSubmittedWorkDone();return{ms:Math.round(performance.now()-t),calls:r.info.render.drawCalls/2,tris:Math.round(r.info.render.triangles/2),build:Math.round(build),shade:window.shadeMs,mem:r.info.memory}};
Object.assign(window,{scene,cam,r,W,U,T,THREE,sky,sun,A});window.mode('day');if(window.karts)window.karts([[82,.6],[88,-1.2],[95,1.4],[214,2],[236,-2],[-6+2,1.9],[-10.2+2,-1.9],[-14.4+2,1.9],[-18.6+2,-1.9],[-22.8+2,1.9],[352,1],[508,1],[515,-1.5]]);
document.title='ready';window.ready=true;
