import * as THREE from 'three/webgpu';
import {GLTFLoader} from '../lib/loaders/GLTFLoader.js';import {HDRLoader} from '../lib/loaders/HDRLoader.js';
import {Fn,positionPrevious,fog,uniform,densityFogFactor,color,vec3,mix,positionWorld,cameraPosition,smoothstep,positionView,exp,float} from 'three/tsl';
import {TRACKS,current} from './tracks.js';import valley from './venues/valley.js';import {buildWorld,U} from './world.js';import {buildKarts} from './kart.js';import {buildFX} from './fx.js';import {buildPost} from './post.js';import {Race} from './race.js';import {Director} from './director.js';import {HUD} from './hud.js';import {Sound,prepare} from './audio.js';import {Ceremony} from './ceremony.js';
const Q=new URLSearchParams(location.search),app=document.getElementById('view');
const S={weather:Q.get('w')||'day',quality:Q.get('q')||'high',speed:1,run:false};
const renderer=new THREE.WebGPURenderer({antialias:false,powerPreference:'high-performance',forceWebGL:Q.has('gl')});app.append(renderer.domElement);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.toneMapping=THREE.AgXToneMapping;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,2600);camera.position.set(0,3,-50);
const sun=new THREE.DirectionalLight(0xffffff,4);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);const sc=sun.shadow.camera;sc.left=sc.bottom=-34;sc.right=sc.top=34;sc.near=1;sc.far=260;sc.layers.enable(1);sun.shadow.bias=-.00035;sun.shadow.normalBias=.022;sun.shadow.radius=2.2;scene.add(sun,sun.target);
let warming=false,hitch=false,began=false,fps=60,race,dir,hud,snd,world,karts,fx,cer=null,post,seed=Q.has('seed')?+Q.get('seed'):1+Math.floor(Math.random()*9999);const A={},sky={};
let V=valley; // the venue: sky, light, ground, trees and surroundings of the circuit that is loaded (js/venues, see CONTRACT.md)
const venue=async t=>{if(t==='valley')return valley;try{return(await import(`./venues/${t}.js`)).default}catch(e){console.warn('venue '+t+' is not usable, showing the valley instead:',e.message);return valley}};
const sunDir=new THREE.Vector3();
async function weather(w,first){S.weather=w;const c=V.weather[w];sky[c.sky]??=await new HDRLoader().loadAsync('a/'+c.sky).then(t=>{t.mapping=THREE.EquirectangularReflectionMapping;return t});scene.background=scene.environment=sky[c.sky];scene.environmentIntensity=c.env;scene.backgroundIntensity=1;
  const a=(c.u-.5)*2*Math.PI,e=c.el*Math.PI/180;sunDir.set(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));sun.color.set(c.c);sun.intensity=c.I;renderer.toneMappingExposure=c.exp;U.wet.value=c.wet;U.sun.value.copy(sunDir);U.hazeCol.value.setRGB(...c.haze);U.haze.value=c.hd;world?.shade?.(sunDir);world?.setWeather?.(w);if(fx)fx.light.value.setRGB(...c.fx);post?.u.warm.value.setRGB(...c.warm);if(!first)restart()}
// opt says who races and what kind of session it is; without it the last one is run again
// another circuit: all tables are worked out when the page loads, so remember where we go and load again; the career itself is saved
function travel(id){if(!TRACKS[id]||id===current.id)return false;S.run=false;try{localStorage.setItem('vkr.track',id)}catch{}hud.setLoading?.(.05,'Travelling to '+TRACKS[id].place);snd?.setOn?.(false);setTimeout(()=>{location.hash='track='+id;location.reload()},400);return true}
let session=null;const lineup=r=>{const a=[];for(const k of r.karts)a[k.id]=k.drv;return Array.from(a,(d,i)=>d||{num:0,last:'',art:i})};
// between sessions, a machine that has kept up easily gets one step better picture again
function better(){if(!auto||!step||good<20||tries>2)return;tries++;good=0;settle=5;step--;rs=STEPS[step][1];if(STEPS[step][0]!==S.quality){quality(STEPS[step][0]);hud.setQuality?.(S.quality)}else size();try{localStorage.setItem('vkr.step3',step)}catch{}}
function restart(opt){better();if(opt?.entries)session=opt;cer?.stop();race=new Race(seed=(seed*31+7)%99991,V.weather[S.weather].wet,session);window.__r=race;karts?.setDrivers(lineup(race));fx?.reset();dir?.reset?.()}
/* automatic tuning: resolution goes down before effects do, and the last good step is remembered in this browser */
const STEPS=[['high',1],['high',.86],['medium',.9],['medium',.78],['low',.9],['low',.78]];
let auto=!Q.has('q'),step=0,rs=1,slow=0,good=0,tries=0,settle=7;try{const m=+localStorage.getItem('vkr.step3');if(auto&&m>0&&m<STEPS.length)step=m-1}catch{}
if(auto){S.quality=STEPS[step][0];rs=STEPS[step][1]}
function tune(dt){if(!auto||document.visibilityState!=='visible')return;if(settle>0){settle-=dt;if(settle<=0)fps=45;return}
  good=fps>57?good+dt:0;slow=fps<50?slow+dt:Math.max(0,slow-dt*2);if(slow<3||step>=STEPS.length-1)return;
  slow=0;settle=4;step=Math.min(step+(fps<22?2:1),STEPS.length-1);rs=STEPS[step][1];if(STEPS[step][0]!==S.quality){quality(STEPS[step][0]);hud.setQuality?.(S.quality)}else size();try{localStorage.setItem('vkr.step3',step)}catch{}}
function size(){const w=innerWidth,h=innerHeight,cap={high:1.5,medium:1.25,low:1.1}[S.quality];const px=Math.max(Q.has("bench")?.3:.8,Math.min(devicePixelRatio,cap,Math.sqrt(1.75e6/(w*h)))*rs);renderer.setPixelRatio(Q.has('px')?+Q.get('px'):px);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
function quality(q,off){S.quality=q;size();const s={high:3072,medium:2048,low:1536}[q];if(sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map?.dispose();sun.shadow.map=null}post?.P.dispose();post=buildPost(renderer,scene,camera,q,off);post.u.warm.value.setRGB(...V.weather[S.weather].warm)}
async function load(){V=await venue(current.theme);
  await renderer.init();size();try{prepare()}catch{}const tl=new THREE.TextureLoader(),gl=new GLTFLoader(),L=[];const tex=(n,f,s,r)=>L.push(tl.loadAsync('a/'+f).then(t=>{if(s)t.colorSpace=THREE.SRGBColorSpace;if(r)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;A[n]=t}));
  for(const e of[['asp_c','asp_c.jpg',1,1],['asp_n','asp_n.jpg',0,1],['asp_r','asp_r.jpg',0,1],['asp2_c','asp2_c.jpg',1,1],['nz','nz.png',0,1],...V.textures])tex(...e);
  for(const k in V.species){const f=V.species[k];tex(k+'_imp',k+'_imp.webp',1,0);tex(k+'_impn',k+'_impn.jpg',0,0);if(f.far)continue;tex(k+'_bark',k+'_bark.jpg',1,1);tex(k+'_cl',k+'_cl.webp',1,0);L.push(fetch(`a/${k}.json`).then(r=>r.json()).then(j=>A[k+'_j']=j),gl.loadAsync(`a/${k}.glb`).then(g=>A[k]=g))}
  for(const[k,f]of V.models||[])L.push(gl.loadAsync('a/'+f).then(g=>A[k]=g));
  for(const k of['kart0','kart1','people'])L.push(gl.loadAsync(`a/${k}.glb`).then(g=>A[k]=g));L.push(weather(S.weather,true));L.push(document.fonts?.load('900 40px "Saira Semi Condensed"').catch(()=>{}));
  let n=0;L.forEach(p=>p.then(()=>hud.setLoading(.7*++n/L.length,'Loading the circuit')));await Promise.all(L);const tick=()=>new Promise(r=>setTimeout(r,20));
  hud.setLoading(.74,'Laying the track');await tick();world=buildWorld(A,scene,V);hud.setLoading(.82,'Preparing the karts');await tick();karts=buildKarts(A,scene,lineup(new Race(seed,0,session)));fx=buildFX(scene);cer=new Ceremony({scene,world,A,karts,sun,on:e=>{hud.ceremony?.(e);snd?.ceremony?.(e)}});await cer.build().catch(e=>{console.warn(e);cer=null});
  // things that sway or face the camera stay put in the world: tell the smoothing filter so, otherwise it thinks they jump about
  {const seen=new Set();scene.traverse(o=>{for(const m of[].concat(o.material||[])){const n=m.positionNode;if(!n||n.moves||seen.has(m))continue;seen.add(m);m.positionNode=Fn(()=>{const p=n.toVar();positionPrevious.assign(p);return p})()}})}
  const cd=positionView.length(),hz=float(1).sub(exp(cd.mul(U.haze).negate()));scene.fogNode=fog(U.hazeCol,hz.mul(.92));
  await weather(S.weather,true);restart();dir=new Director(camera,world);quality(S.quality);hud.setLoading(.9,'Warming up');await tick();dir.update(1/60,race);await warm();hud.setLoading(1,'Ready');hud.ready();hud.setQuality?.(S.quality);window.__ready=true;S.run=true}
// draw everything once from inside the loading screen, so no shader is built in the middle of the race
async function warm(){cer?.warm(true);const off=[];scene.traverse(o=>{if(o.isMesh&&o.frustumCulled){off.push(o);o.frustumCulled=false}});const f=renderer.info;for(let i=0;i<3;i++){warming=true;frame(1/60,true);await new Promise(r=>setTimeout(r,30))}for(const o of off)o.frustumCulled=true;cer?.warm(false);warming=false;await renderer.backend.device?.queue?.onSubmittedWorkDone?.();frame(1/60,true)}
const fwd=new THREE.Vector3(),up=new THREE.Vector3(),prev=new THREE.Vector3();

const cpu={};let ct=0;const lap=k=>{const n=performance.now();cpu[k]=+((cpu[k]||0)*.95+(n-ct)*.05).toFixed(2);ct=n};
function frame(dt,still){ct=performance.now();if(!still)race.step(dt*S.speed);if(!still&&race.hurry&&race.state==='flag'){const t=performance.now();while(race.state==='flag'&&performance.now()-t<10)race.step(1/60)}lap('race');const cs=!!cer?.on,D=cs?cer:dir,rv=cs&&cer.raceView||race;if(cs)cer.update(still?1e-4:dt,camera);else dir.update(dt,race);lap('dir');camera.updateMatrixWorld();camera.getWorldDirection(fwd);up.setFromMatrixColumn(camera.matrixWorld,1);
  const s=D.subject||camera.position;const tx=(sc.right-sc.left)/sun.shadow.mapSize.x,cam=camera.position,dd=Math.hypot(s.x-cam.x,s.z-cam.z);const c=prev.copy(s);if(dd<30&&!cs)c.lerp(cam,.25);sun.target.position.set(Math.round(c.x/tx/8)*tx*8,c.y,Math.round(c.z/tx/8)*tx*8);sun.position.copy(sun.target.position).addScaledVector(sunDir,130);U.focus.value.copy(s);
  world.grass([[cam.x+fwd.x*7,cam.z+fwd.z*7,15],[s.x,s.z,13]],S.quality==='low'?250:900);world.update?.(dt,race,camera);lap('world');
  world.lights?.forEach((l,i)=>l.material.emissiveIntensity=(race.lightsOn??0)>i?14:0);
  karts.update(still?0:dt*S.speed,rv,camera,{bare:cs,hide:!cs&&dir.hideHelmet&&dir.focus?dir.focus.id:null,lod:S.quality==='low'?4:8.5,max:S.quality==='high'?4:S.quality==='medium'?3:2});if(warming)karts.warm(true);fx.update(still?0:dt*S.speed,rv,cam,fwd,U.wet.value,warming);
  lap('karts');post.u.focus.value=D.focusDist||20;post.u.range.value=Math.max(cs?1.6:2.5,(D.focusDist||20)*(camera.fov<14?.42:camera.fov<25?.7:1.6));post.u.bokeh.value=camera.fov<25?.6:.3;
  post.render();lap('render');hud.update(dt,race,dir);lap('hud');snd?.update(dt*S.speed,{race,director:dir,camPos:cam,camFwd:fwd,camUp:up,wet:U.wet.value,W:world});lap('snd')}
hud=new HUD(document.getElementById('hud'),{mode:m=>dir.setMode(m),follow:i=>dir.follow(i),weather:w=>weather(w),quality:q=>{auto=false;rs=1;quality(q)},restart,travel,track:current,ceremony:(kind,data)=>!!cer&&(cer.start(kind,data),true),ceremonySkip:()=>cer?.skip(),speed:x=>S.speed=x,sound:b=>{if(b&&!snd){snd=new Sound();snd.start()}snd?.setOn(b)}});
addEventListener('resize',()=>{size()});let last=performance.now();
renderer.setAnimationLoop(t=>{if(!S.run)return;const raw=Math.max(.001,(t-last)/1000),dt=Math.min(.05,raw);last=t;if(raw<.2||hitch)fps+=(1/raw-fps)*Math.min(.3,raw*2.4);hitch=raw>=.2;tune(Math.min(raw,.6));if(hud.started&&!began){began=true;restart()}if(!Q.has('manual'))frame(dt)});
window.__g={cpu,frame,S,sun,scale:v=>{rs=v;size()},get rs(){return rs},auto:v=>{auto=v},get world(){return world},get karts(){return karts},get fx(){return fx},get snd(){return snd},tune:()=>({fps,step,rs,auto,px:renderer.getPixelRatio()}),renderer,scene,camera,get cer(){return cer},get dir(){return dir},get race(){return race},get hud(){return hud},weather,quality,THREE,get fps(){return fps},get step(){return step}};
addEventListener('keydown',e=>{if(e.shiftKey&&(e.key==='P'||e.key==='B'))import('./bench.js').then(m=>e.key==='B'?m.bench(window.__g):m.meter(window.__g))});
load().then(()=>{const h=location.hash;if(h==='#podium'||h==='#awards'){hud.begin?.(false);setTimeout(()=>{hud.paddock?.close();hud.filed=hud.listed=hud.closed=true;document.getElementById('hud').style.visibility='hidden';while(race.state!=='done'&&race.t<900)race.step(1/60);const P=race.order.slice(0,3).map(k=>({id:k.id,driver:k.drv,time:k.ft,gap:k.ft-race.order[0].ft,points:0}));cer?.start(h==='#podium'?'final':'season',{race,series:'Veltro Junior Cup',podium:P,champions:race.order.slice(0,8).map((k,i)=>({league:'League '+(i+1),driver:k.drv,points:100-i}))});import('./bench.js').then(m=>m.meter(window.__g))},2600)}
if(h.startsWith('#go='))travel(h.slice(4));
if(h==='#bench')import('./bench.js').then(m=>m.bench(window.__g));if(h.startsWith('#meter')){if(h==='#meter-rain')weather('rain');hud.begin(false);import('./bench.js').then(m=>m.meter(window.__g));for(const t of[300,2500])setTimeout(()=>hud.paddock?.close(),t)}}).catch(e=>{console.error(e);window.__err=String(e.stack||e);hud.setLoading(1,'Something went wrong: '+e.message)});
