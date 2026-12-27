// Qasr Marin: 4.73 km in the desert, raced after sunset under floodlights. Two hairpins behind long straights, then 26 m up and once round an old mud-brick fort. Built by carworld.js.
// qasr_land.js: heights; qasr_fort.js: the fort and the date palms. The one light that throws shadows is the floodlight here: a map of light (LM) shapes it over the circuit, so cars, people and ground all follow it.
import * as THREE from 'three/webgpu';
import {Fn,vec2,vec3,vec4,float,texture,attribute,positionWorld,positionGeometry,cameraPosition,cameraWorldMatrix,normalWorldGeometry,normalWorld,smoothstep,mix,normalize,length,dot,max,min,exp,varying,time,floor,fract,sin,cos,abs,step,fwidth} from 'three/tsl';import {uniform} from '../shared.js';
import {FORT,FORTR,hillAt,wadi} from './qasr_land.js';import {fort,palms} from './qasr_fort.js';import {slab,palace,guests} from './qasr_paddock.js';import {flocks,wetGlow,mirror,lampSort} from './sakurano_kit.js';
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const FX=[-880,-350,2000,1300],RES=4,HM=27;   // light map: x0, z0, width, depth in metres; metres per texel; height of the masts
const KEY=uniform(new THREE.Color(1,1,1)),GLOW=uniform(new THREE.Color(1,.5,.2)),AIR=uniform(.5);
const out=(x,z)=>Math.max(-790-x,x-1010,-285-z,z-850,0);
const LAMPS=[[1,.975,.92],[.93,.975,1.05],[1,.965,.90],[.97,.98,.99]],lampOf=m=>LAMPS[Math.floor(Math.abs(Math.sin(m[0]*12.9+m[1]*78.2)*437.5)%1*4)];
export default {id:'qasr',view:9000,hillsOut:4300,models:[],
  // u, el: only the direction of the floodlights; the sun has set behind the first corner
  weather:{
    day:{sky:'qasr_dusk_sky.png',u:.37,el:54,I:7.6,c:0xfff1dc,exp:.84,env:.80,haze:[.155,.120,.135],hd:.00016,wet:0,warm:[1.02,1,.99],fx:[.95,.92,.86],lamp:.9,wind:.6,air:.7},
    gold:{sky:'qasr_night_sky.png',u:.37,el:54,I:8.4,c:0xfff7ea,exp:.86,env:2.1,haze:[.036,.031,.032],hd:.00022,wet:0,warm:[1.0,1,1.01],fx:[.92,.91,.90],lamp:1,wind:.5,air:1},
    rain:{sky:'evening_rain_sky.png',u:.37,el:54,I:5.4,c:0xf6f3f0,exp:.94,env:1.5,haze:[.060,.056,.058],hd:.0010,wet:1,warm:[1,1,1.01],fx:[.8,.82,.86],lamp:1,wind:1.3,air:1.8}},
  odds:{day:.35,gold:.61,rain:.04},
  textures:[['gr_c','qasr_gr_c.jpg',1,1],['gr_n','qasr_gr_n.jpg',0,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1],['qs_c','qasr_gs_c.jpg',1,1],['qr_c','dunes_tram_c.jpg',1,1],['q_mud','qasr_mud_c.jpg',1,1],['q_mud_n','qasr_mud_n.jpg',0,1],['rk_c','qasr_rk_c.jpg',1,1],['conc_c','dunes_conc_c.jpg',1,1],['turf','forest_gr_c.jpg',1,1]],
  species:{},shadeLow:.30,shadowDeep:60,
  brands:[['QASR MARIN','#0c3b40','#f0dfbe'],['MARIN AIR','#f3efe6','#0b5a63'],['KESTREL','#f4f4f0','#0b3c7d'],['ARKOS TYRES','#111316','#ffd100'],['PULSAR','#ff6a13','#111'],['SAFFRON BANK','#c47a12','#fff6e2'],['HALDEN','#e9e9e9','#c8102e'],['TERRAVIVA','#e9e3d2','#1e6b3a']],
  look:{kerb:[[.012,.145,.155],[.62,.60,.55]],barrier:[[.012,.13,.14],[.60,.58,.54],[.035,.034,.034],[.035,.034,.034]],seats:[[.02,.20,.22],[.55,.50,.42]],roof:[.62,.59,.53],fascia:['#0c3b40'],wall:0xe6dcc6,trim:[[.015,.13,.14],[.28,.20,.10]],words:{screen:'QASR MARIN',dark:'#0c3b40',tyres:'ARKOS TYRES'},tents:[0xf0e6d0,0x0c5a63,0xf0e6d0,0xc47a12,0xf0e6d0,0x0c3b40],blue:[.016,.17,.19],green:[.20,.14,.06],
    crowd:[[.58,.57,.53],[.55,.54,.50],[.40,.05,.035],[.03,.06,.20],[.045,.05,.05],[.52,.36,.04],[.02,.22,.24],[.55,.54,.50],[.30,.24,.16],[.10,.10,.11]]},
  ground:{road:[.060,.059,.058],skyline:.02,earth:[.30,.225,.145],gravel:[[1.50,1.28,1.0],[1.22,1.02,.78]],blades:0,blade:[.30,.24,.13],
    // beside the road: a carpet of artificial grass that keeps the sand down, then raked sand
    verge(H,p,d){const s=sand(H,p),{A,nz}=H,n=nz(p,2.3),n2=nz(p,17),HA=H.T.info.width/2,t=texture(A.turf,p.div(1.15)).rgb,l=dot(t,vec3(.3,.6,.1)),turf=vec3(.022,.078,.044).mul(l.mul(5.5).add(.45)).mul(n2.x.mul(.06).add(1)),
      seam=smoothstep(.05,.02,abs(fract(d.div(3.6)).sub(.5)).sub(.5).abs().mul(3.6)).mul(.25),on=smoothstep(HA+8.2,HA+7.9,d).mul(step(d,HA+8.4));
      return mix(s,mix(turf.mul(seam.oneMinus()),s,smoothstep(-.6,1.5,n2.y.mul(.55).add(n.x.mul(.55)).add(nz(p,.7).x.mul(.35)).add(smoothstep(HA+5.4,HA+8.2,d).mul(1.0))).mul(.72)),on)},
    tuft(H,p){return sand(H,p)},
    land(H,p,d,wood){const{A,nz}=H,s=sand(H,p),w=positionWorld,st=normalWorldGeometry.y.oneMinus(),n=nz(p,8.3),n5=nz(p,31),D=length(cameraPosition.sub(w));
      // rock where it is steep: the foot of the fort and the slopes of the hill
      const k=smoothstep(.030,.085,st.add(n.x.mul(.012)).add(n5.x.mul(.012))),hr=smoothstep(225,150,length(p.sub(vec2(...FORT)).mul(vec2(.8,1)))),strata=sin(w.y.mul(2.6).add(n5.x.mul(2.2)).add(n.y.mul(.8))).mul(.10).add(1);
      const rk=mix(texture(A.rk_c,vec2(p.x.add(p.y.mul(.6)).div(6.3),w.y.add(p.y.mul(.35)).div(5.1))).rgb,texture(A.rk_c,vec2(p.x.sub(p.y).div(15.7),w.y.div(13).add(p.x.div(31)))).rgb,.45).mul(strata);const rg=dot(rk,vec3(.3,.6,.1));
      let c=mix(s,mix(vec3(1.12,.98,.80).mul(rg),rk,.30),k.mul(hr));
      // the road through the desert that brings the trucks, two lanes of sandy asphalt
      const r=roadD(p),aw=fwidth(p.y).max(.05),on=smoothstep(4.2,3.8,r.add(n.x.mul(.25)));c=mix(c,mix(vec3(.085,.080,.074),s.mul(.8),smoothstep(.2,1.1,n.x.add(n5.y.mul(.6)))).mul(1),on.mul(.92));
      return mix(c,vec3(.31,.235,.155),smoothstep(700,1900,D).mul(.7))}},
  // sand blown over the edge of the road
  tar(H,p,k,rub,col){const n=H.nz(p,6.1),n3=H.nz(p,27),e=abs(k.x).div(H.T.info.width/2),a=smoothstep(.86,1.06,e.add(n.x.mul(.10)).add(n3.x.mul(.09)).sub(rub.mul(.2)));return mix(col,texture(H.A.qs_c,p.div(1.7)).rgb.mul(.75),a.mul(.55).add(smoothstep(.5,1.4,n3.y.add(n.z.mul(.5))).mul(.05)).mul(rub.oneMinus()))},
  wetGlow,
  far(x,z,y){const e=out(x,z);if(e<=0)return y;const k=ss(e,0,70),big=(a,b)=>1-Math.abs(Math.sin(a)*Math.cos(b)),D=9*Math.pow(big(x*.0052+z*.0021,z*.0031-x*.0008),2)+16*Math.pow(big(x*.0017-z*.0009+.6,z*.0021+.3),2)*ss(e,300,1300),
    // bare mountains inland, open plain towards the sea (+x)
    g=ss(e,1300,3600),r=big(x*.00125+.4,z*.0011+.9),r2=big(x*.0031+1.3,z*.0027-x*.0009),inl=1-.92*ss(x+z*.25,300,2000);return y*(1-k)+k*(2.5+D+g*inl*(120+300*r*r*r+95*r2*r2+30*Math.sin(x*.0091-z*.0057)))},
  woods(H){H.keep=H.keep||[];const{T}=H,X=T.X,Z=T.Z,N=T.N;H.inside=(x,z)=>{let c=false;for(let i=0,j=N-3;i<N;j=i,i+=3)if((Z[i]>z)!==(Z[j]>z)&&x<(X[j]-X[i])*(z-Z[i])/(Z[j]-Z[i]||1e-9)+X[i])c=!c;return c};return()=>0},
  scatter(H){},
  landmarks(H){lights(H);fort(H);palms(H);palace(H)},
  slab,guests,palace:true,
  update(H,dt,race,camera){flocks(camera);lampSort(camera,H.U.wet.value,H.U.lamp.value)},
  setWeather(H,w){const c=this.weather[w];KEY.value.set(c.c).multiplyScalar(c.I);GLOW.value.setRGB(1,.56,.22).multiplyScalar(3.4);AIR.value=c.air}};
const RD=[[330,-262],[120,-236],[-260,-240],[-520,-330],[-1100,-420],[-2600,-900]];
const roadD=p=>{let m=float(1e4);for(let i=1;i<RD.length;i++){const[a,b]=RD[i-1],[c,d]=RD[i],u=c-a,v=d-b,r=p.sub(vec2(a,b)),t=r.x.mul(u).add(r.y.mul(v)).div(u*u+v*v).clamp(0,1);m=min(m,length(r.sub(vec2(u,v).mul(t))))}return m};
// gravelly plain, finer sand with ripples of the wind where it has drifted
function sand({A,nz},p){const n=nz(p,9.1),n2=nz(p,43),n3=nz(p,2.7),D=length(cameraPosition.sub(positionWorld)),f=smoothstep(30,140,D),a=texture(A.gr_c,p.div(2.3)).rgb,b=texture(A.qs_c,vec2(p.y,p.x.negate()).div(3.1)).rgb,c=texture(A.qr_c,p.div(4.3)).rgb,big=texture(A.qr_c,vec2(p.x.mul(.8).sub(p.y.mul(.6)),p.x.mul(.6).add(p.y.mul(.8))).div(71)).rgb;
  const l=dot(c,vec3(.33)).div(.365),fine=smoothstep(-.35,.75,n2.x.add(n.y.mul(.5)));let q=mix(b.mul(vec3(1.0,.93,.82)),a,smoothstep(-.4,.5,n.x.add(n3.x.mul(.4))));q=mix(q,a.mul(vec3(1.12,1.05,.93)).mul(l.mul(.75).add(.25)),fine);
  q=mix(vec3(dot(q,vec3(.33))),q,.66).mul(vec3(1.06,1.0,.90));return mix(q,vec3(.36,.290,.205),f.mul(.65)).mul(dot(big,vec3(.33)).div(.365).mul(.45).add(.55)).mul(n2.y.mul(.07).add(n.z.mul(.05)).add(1))}
// ================================================================ floodlights
function lights(H){const{A,R,P3,T,HALF,W,U,h,gy,BAR,group,flush,box,strut,cyl,paintG,solid,add,std,mergeGeometries,nz,scene}=H,g=group(),N=T.N,M=[],LAMP=[],HA=[],halo=(x,y,z,s,c,a)=>HA.push([x,y,z,s,...c,...(a||[0,0,0])]);
  const pad=(x,z)=>x>-318&&x<232&&z<-58,busy=(x,z)=>pad(x,z)||(H.stands||[]).some(s=>Math.hypot(s[0]-x,s[1]-z)<34)||T.dist(x,z)<BAR+3.2;
  // one mast about every 46 m, on the outside of the bends and by turns on the straights
  let flip=1;for(let s=10;s<T.L-20;s+=46){const i=T.m(Math.round(s/T.ds)),k=T.K[i];flip=-flip;const pr=Math.abs(k)>.003?-Math.sign(k):flip;let done=false;for(const e of[pr,-pr]){for(const o of[0,9,-9,18]){const j=T.m(i+Math.round(o/T.ds)),d=BAR+5.2,x=T.X[j]+T.TZ[j]*d*e,z=T.Z[j]-T.TX[j]*d*e;if(busy(x,z)||M.some(m=>Math.hypot(m[0]-x,m[1]-z)<26))continue;const ax=T.X[j]-x,az=T.Z[j]-z,l=Math.hypot(ax,az);M.push([x,z,ax/l,az/l]);done=true;break}if(done)break}}
  // three rows of lamps on the roof of the pits do the paddock side
  W.masts=M;
  for(const m of M){const[x,z,ax,az]=m,y=h(x,z),top=y+HM,ry=Math.atan2(ax,az),sx=az,sz=-ax,c=lampOf(m);g.S.push(paintG(cyl(.33,P3(x,y-.5,z),P3(x,top-1,z),12,.17),0x8d9296,.42));box(g,1.5,.8,1.5,x,y+.25,z,[.36,.33,.29],.9,ry);box(g,.46,1.3,.32,x+ax*.4,y+1.9,z+az*.4,0x9a9d9f,.5,ry);
    for(let r=0;r<3;r++){const Y=top-2.0+r*1.15;strut(g,P3(x-sx*3.4+ax*.22,Y,z-sz*3.4+az*.22),P3(x+sx*3.4+ax*.22,Y,z+sz*3.4+az*.22),.055,6);
      for(let q=0;q<6;q++){const u=(q-2.5)*1.18,put=(o,l)=>{o.rotateX(.70);o.rotateY(ry+(q-2.5)*.12);o.translate(x+sx*u+ax*.46,Y+.12,z+sz*u+az*.46);l.push(o)};const b=new THREE.BoxGeometry(.90,.74,.22);put(b,[]);g.B.push(paintG(b,0x1c1e21,.5));const f=new THREE.PlaneGeometry(.80,.64);f.translate(0,0,.115);put(f,LAMP)}
      halo(x+ax*1.0+sx*(R()-.5)*2.6,Y,z+az*1.0+sz*(R()-.5)*2.6,4.6+R()*3.6,c.map(v=>v*(.52+R()*.42)),[ax*.84,-.54,az*.84])}
    for(const e of[-3.3,3.3])strut(g,P3(x+sx*e,top-2.3,z+sz*e),P3(x+sx*e,top+.8,z+sz*e),.055,6);solid(x-1,x+1,z-1,z+1,HM);mirror(x+ax*.8,top,z+az*.8,2300,c)}
  // light masts of the paddock: taller, lamps all round
  for(const[x,z]of[[-214,-172],[-124,-172],[-60,-216],[18,-216],[118,-172],[214,-172]]){const y=h(x,z),top=y+30;g.S.push(paintG(cyl(.36,P3(x,y-.5,z),P3(x,top,z),12,.2),0x8d9296,.42));for(let q=0;q<10;q++){const a=q/10*Math.PI*2,o=new THREE.BoxGeometry(.8,.66,.2),f=new THREE.PlaneGeometry(.7,.56);f.translate(0,0,.105);for(const e of[o,f]){e.rotateX(.85);e.translate(0,0,1.0);e.rotateY(a);e.translate(x,top-.4,z)}g.B.push(paintG(o,0x1c1e21,.5));LAMP.push(f);if(q%2)halo(x+Math.sin(a)*1.4,top-.6,z+Math.cos(a)*1.4,3.6,[.62,.60,.56],[Math.sin(a)*.7,-.7,Math.cos(a)*.7])}}
  for(const o of flush(g,false,'light masts'))o.userData.far=1;
  {const m=std({roughness:.4});m.colorNode=vec3(.6);m.emissiveNode=vec3(1,.975,.92).mul(U.lamp).mul(34);add(mergeGeometries(LAMP),m,false,false).name='lamps'}
  // lights of a town on the coast and along the highway, small and far
  for(let i=0;i<260;i++){const a=-.42+R()*.62+(R()-.5)*.25,r=2300+R()*2300,x=Math.cos(a)*r,z=-Math.sin(a)*r*.9+200;halo(x,gy(x,z)+3+R()*R()*26,z,5+R()*7,(R()<.72?[1,.66,.32]:R()<.5?[.9,.95,1]:[1,.85,.6]).map(v=>v*(.22+R()*.5)))}
  for(let i=0;i<46;i++){const t=i/46,x=-420-t*2300,z=-300-t*560;halo(x,gy(x,z)+9,z,4.5,[1,.68,.34].map(v=>v*.5))}
  // ---- the map: light of the masts on road and run-off, the paddock, warm light round the fort; darkness soon beyond
  const w=FX[2]/RES,d=FX[3]/RES,D=new Uint16Array(w*d*4),half=THREE.DataUtils.toHalfFloat,one=half(1);
  const near=[...Array(420)].map((_,i)=>{const q=Math.floor(i*N/420);return[T.X[q],T.Z[q]]}),far=(x,z)=>{const e=T.dist(x,z);if(e<150)return e;let b=1e9;for(const q of near)b=Math.min(b,(q[0]-x)**2+(q[1]-z)**2);return Math.sqrt(b)};
  for(let j=0;j<d;j++)for(let i=0;i<w;i++){const x=FX[0]+(i+.5)*RES,z=FX[1]+(j+.5)*RES,s=far(x,z);let e=0;if(s<120)for(const m of M){const u=x-m[0]-m[2]*24,v=z-m[1]-m[3]*24,r=u*u+v*v;if(r<9000)e+=Math.exp(-r/620)}e=Math.min(1.25,e);
    const lit=1-ss(s,22,62);let k=(.70+.34*e)*lit+.17*(1-ss(s,30,130))+.030;
    const pd=ss(x,-300,-250)*(1-ss(x,232,290))*ss(z,-238,-212)*(1-ss(z,-74,-60));k=Math.max(k,.74*pd);
    const fr=Math.hypot(x-FORT[0],z-FORT[1]);k=Math.max(k,.20*(1-ss(fr,60,120)));const pw=ss(x,-122,-112)*(1-ss(x,106,118))*Math.max(.40*ss(z,-214,-206)*(1-ss(z,-176,-164)),.16*(1-ss(z,-105,-101))*ss(z,-170,-150)*.6,.30*(1-ss(Math.abs(x-52),20,34))*(1-ss(Math.abs(z+155),14,24)));const q=Math.max(.30*(1-ss(fr,40,105)),pw);
    const ed=ss(Math.min(i,w-1-i,j,d-1-j),0,10);k=.028+(k-.028)*ed;D.set([half(k),half(k*.985),half(k*.95+.004),half(q*ed)],(j*w+i)*4)}
  const LM=new THREE.DataTexture(D,w,d,THREE.RGBAFormat,THREE.HalfFloatType);LM.minFilter=LM.magFilter=THREE.LinearFilter;LM.needsUpdate=true;W.lightMap=LM;
  const sun=scene.children?.find(o=>o.isDirectionalLight);if(sun)sun.colorNode=Fn(()=>{const p=positionWorld,t=texture(LM,p.xz.sub(vec2(FX[0],FX[1])).div(vec2(FX[2],FX[3]))).level(0);return KEY.mul(t.rgb).add(GLOW.mul(t.a))})();
  // ---- glow of the lamps, always turned to the camera
  {const n=HA.length,P=new Float32Array(n*12),K=new Float32Array(n*12),Q=new Float32Array(n*16),B=new Float32Array(n*12),I=[],CR=[[-1,-1],[1,-1],[-1,1],[1,1]];HA.forEach((a,i)=>{for(let k=0;k<4;k++){const v=i*4+k;P.set(a.slice(0,3),v*3);Q.set([...CR[k],a[3],Math.hypot(a[7],a[8],a[9])>0?1:0],v*4);K.set(a.slice(4,7),v*3);B.set(a.slice(7,10),v*3)}I.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2)});
    const q=new THREE.BufferGeometry();for(const[k,a,s]of[['position',P,3],['hc',K,3],['hq',Q,4],['ha',B,3]])q.setAttribute(k,new THREE.BufferAttribute(a,s));q.setIndex(I);q.boundingSphere=new THREE.Sphere(new THREE.Vector3(),6000);
    const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),k=attribute('hq','vec4'),c=positionGeometry,to=cameraPosition.sub(c),l=length(to),s=max(k.z,l.mul(.0038)),r=cameraWorldMatrix.element(0).xyz,u=cameraWorldMatrix.element(1).xyz;
    m.positionNode=c.add(to.div(l).mul(k.z.mul(.12).min(1.2))).add(r.mul(k.x.mul(s).mul(.5))).add(u.mul(k.y.mul(s).mul(.5)));
    const face=mix(1,smoothstep(-.15,.75,dot(attribute('ha','vec3'),to.div(l))).mul(.92).add(.08),k.w),gain=varying(attribute('hc','vec3').mul(face).mul(k.z.div(s).pow(1.2)).mul(exp(l.mul(U.haze).negate()))),e=varying(k.xy),f=dot(e,e),core=exp(f.mul(-60)).mul(3.5).add(exp(f.mul(-9)).mul(.30)).add(exp(f.mul(-3.2)).mul(.08));
    m.colorNode=gain.mul(core).mul(smoothstep(1,.55,f)).mul(U.lamp).mul(AIR.mul(.35).add(.75));const o=add(q,m,false,false);o.renderOrder=4;o.name='lamp glow'}
  // ---- lit dust under the masts
  {const G=M.map(m=>{const q=new THREE.CylinderGeometry(2.2,15,1,24,1,true),p=q.attributes.position,b=[],y=h(m[0],m[1])+HM-.6,X=m[0]+m[2]*.9,Z=m[1]+m[3]*.9,x1=m[0]+m[2]*25,z1=m[1]+m[3]*25,y1=h(x1,z1)-1;for(let i=0;i<p.count;i++){const t=.5-p.getY(i);b.push(t);p.setXYZ(i,p.getX(i)+X+(x1-X)*t,y+(y1-y)*t,p.getZ(i)+Z+(z1-Z)*t)}q.computeVertexNormals();q.deleteAttribute('uv');q.setAttribute('t',new THREE.Float32BufferAttribute(b,1));return q});
    const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}),t=attribute('t','float'),v=cameraPosition.sub(positionWorld),f=abs(dot(normalize(normalWorld),normalize(v))),dust=nz(vec2(positionWorld.x.add(positionWorld.z).add(time.mul(.5)),positionWorld.y.add(time.mul(.2))),19).x.mul(.25).add(1);
    m.colorNode=vec3(1,.94,.83).mul(f.pow(2.2)).mul(t.oneMinus().pow(2.2)).mul(smoothstep(0,.03,t)).mul(smoothstep(5,20,length(v))).mul(exp(length(v).mul(-.004))).mul(dust).mul(AIR).mul(U.lamp).mul(.040);const o=add(mergeGeometries(G),m,false,false);o.renderOrder=3;o.name='lit dust'}}
