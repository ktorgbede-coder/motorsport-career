// Sakurano Street Circuit: a lap through a quarter of Tokyo in the week of the cherry blossom, down one bank of a walled canal and back up the other. No verge, no gravel: concrete barriers
// a few metres from the road, city asphalt with its old markings, trees that lean over the water, lanterns, and streets of narrow houses behind. Interface: carworld.js.
// The plan is sakurano_land.js, canal and trees are sakurano_canal.js, houses and streets sakurano_city.js, common tools sakurano_kit.js.
import * as THREE from 'three/webgpu';
import {Fn,vec2,vec3,vec4,float,texture,attribute,positionWorld,positionLocal,cameraPosition,smoothstep,mix,length,max,min,uv,floor,fract,sin,abs,step,fwidth,normalMap,dot,normalWorld} from 'three/tsl';import {uniform} from '../shared.js';
import {HALF as HALF_} from '../track.js';
import {STREET,POSTS,CORNERS,BIG,HAVEN} from '../surface.js';
import {canalD,CH,NEAR} from './sakurano_land.js';
import {pool,poolAt,bakePools,flock,flocks,copied,mirror,lampSort,wetGlow,petals,PETAL,KEY,POOL,NIGHT,DUSK,BOX,hash,sunT,SKYT,FARH,thin,evenOut} from './sakurano_kit.js';
import {canal} from './sakurano_canal.js';
import {partyTextures,partyModels} from './sakurano_party.js';
const ss=THREE.MathUtils.smoothstep,envs={};let CITY=null,PARTY=null;
const cellRnd=(A,c)=>fract(texture(A.nz,c.mul(vec2(3,7)).add(.5).div(512)).level(0).rgb.mul(vec3(37.3,53.1,71.7)));
const HEM=uniform(4),LAMPK=uniform(4),SUNL=uniform(1);
export default {id:'sakurano',
  // three evenings: the last gold of the day, the blue hour, rain. By day u, el are the place of the low sun; later they are only the direction of the light that throws the shadows
  weather:{
    day:{sky:'saku_dusk_sky.png',u:.035,el:13,I:4.6,c:0xffb57e,exp:1.2,env:1.12,haze:[.33,.27,.30],hd:.00055,wet:0,warm:[1.02,1,.98],fx:[1.05,.92,.82],lamp:.62,wind:.6,hem:3.0,key:0,sun:1,farh:1650},
    gold:{sky:'saku_blue_sky.png',u:.57,el:52,I:1,c:0xffffff,exp:1.04,env:1.0,haze:[.050,.060,.115],hd:.0006,wet:0,warm:[1.0,1,1.03],fx:[.88,.86,.95],lamp:1,wind:.4,hem:3.1,key:4.6,sun:0,farh:1650},
    rain:{sky:'saku_rain_sky.png',u:.57,el:52,I:1,c:0xffffff,exp:1.16,env:1.1,haze:[.070,.070,.095],hd:.0012,wet:1,warm:[1,1,1.02],fx:[.80,.82,.90],lamp:1,wind:1.0,hem:3.0,key:4.2,sun:0,farh:850}},
  odds:{day:.4,gold:.4,rain:.2},
  textures:[...partyTextures,['gr_n','saku_pav_n.jpg',0,1],['grv_c','grv_c.jpg',1,1],['grv_n','saku_conc_n.jpg',0,1],['conc_c','saku_conc_c.jpg',1,1],['pav_c','saku_pav_c.jpg',1,1],['wall_c','saku_wall_c.jpg',1,1],['wall_n','saku_wall_n.jpg',0,1],['stain','saku_stain.jpg',1,1],['mark','saku_mark.png',0,0],['crk_c','harbour_crk_c.jpg',0,1],['shop','saku_shop.webp',1,0],['sign','saku_sign.webp',1,0],['lamp','saku_lamp.webp',1,1],['blos','saku_blossom.webp',1,0],['bark_c','evening_mom_bark.jpg',1,1]],
  models:[...partyModels,['stree','saku_tree.glb']],
  species:{saku_tree:{size:1,far:true,own:true,height:8,wide:.6,crown:[5.6,5.6,2.6,7.4,.30]}},
  shadeLow:.34,shadowDeep:34,
  brands:[['SAKURANO GP','#f3d3dc','#7a1236'],['ARKOS TYRES','#111316','#ffd100'],['HANAMI TEA','#23502f','#f6efd6'],['VELTRO','#c8102e','#ffffff'],['TSUBAME DENKI','#0c2f6b','#ffffff'],['PULSAR','#ff6a13','#111111'],['KUMO MOBILE','#f1f1ee','#1c5fa8'],['SOLVANE','#1d1d6b','#6fe0ff']],
  look:{kerb:[[.50,.035,.075],[.60,.59,.57]],barrier:[[.46,.05,.11],[.58,.57,.55],[.46,.05,.11],[.030,.030,.034]],seats:[[.50,.12,.20],[.55,.54,.53]],roof:[.17,.18,.20],fascia:['#3a1024'],wall:0xc9c6c1,trim:[[.36,.10,.16],[.24,.06,.11]],tents:[0xf0e6e4,0xc23a5e,0x22262c,0xf0e6e4,0x7a1236,0xf0e6e4,0x2c4a7a],blue:[.40,.13,.20],green:[.30,.30,.29],
    crowd:[[.05,.055,.07],[.42,.40,.38],[.10,.11,.13],[.40,.17,.22],[.20,.21,.24],[.03,.05,.12],[.30,.26,.20],[.55,.53,.52],[.08,.10,.09],[.26,.05,.08]]},
  ground:{road:[.040,.041,.044],skyline:.42,earth:[.060,.056,.052],gravel:[[.4,.4,.4],[.4,.4,.4]],blades:0,blade:[.1,.1,.1],
    verge({nz,asphalt},p){const n=nz(p,3.1);return asphalt(p,19).mul(n.x.mul(.1).add(1.25))},
    // the blocks away from the streets: old asphalt and paving in patches
    land({A,nz,asphalt},p,d){const n=nz(p,37),n2=nz(p,9.1),pv=texture(A.pav_c,p.div(1.8)).rgb.mul(4.6).mul(vec3(.125,.120,.112)),k=smoothstep(-.1,.1,n.x.add(n2.y.mul(.15)));return mix(asphalt(p,21).mul(1.35),pv,k).mul(n2.z.mul(.12).add(.95))}},
  far(x,z){return canalD(x,z)<CH+10?-9:-.07},
  sink:(x,z)=>canalD(x,z)<CH+9?-9:0,
  woods(H){H.keep=[];return()=>0},
  // stands on closed squares at the ends of the straights, close behind the barrier
  stands(H){const{T,HALF,m}=H,o=[];for(const no of[1,3,6,8,14]){const c=CORNERS.find(c=>c.no===no);if(!c)continue;const s=-c.s,b=s>0?0:1;let best=null;for(let i=c.a-40;i<c.b+40;i+=4){const j=m(i),d=STREET[b][j]+8.2,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s,q=T.nearest(x,z),ry=Math.atan2(T.X[q]-x,T.Z[q]-z);let ok=1;for(const a of[-19,-9,0,9,19])for(const e of[1.2,-5,-12]){const X=x+Math.cos(ry)*a+Math.sin(ry)*e,Z=z-Math.sin(ry)*a+Math.cos(ry)*e,n=T.nearest(X,Z),bb=(X-T.X[n])*T.TZ[n]-(Z-T.Z[n])*T.TX[n]>0?0:1;if(T.dist(X,Z)<STREET[bb][n]+6||canalD(X,Z)<CH+2)ok=0}if(!ok)continue;const e=Math.abs(i-(c.a+c.b)/2);if(!best||e<best[0])best=[e,x,z,ry]}
      if(best&&!o.some(q=>Math.hypot(q[0]-best[1],q[1]-best[2])<70))o.push(best.slice(1))}return o},
  // ---- the road was a city street until last week: patches over trenches, sealed cracks, covers with cherry blossoms, the ghosts of lanes, crossings and words
  tar(H,p,k,rub,col0,bare){const{A,nz,HALF}=H,s=k.y,d=k.x,n=nz(p,1.25),n2=nz(p,6.1),n23=nz(p,27),aa=fwidth(k.y).max(fwidth(k.x)).add(.006),box=(x,a,b)=>smoothstep(float(a).sub(aa),float(a).add(aa),x).mul(smoothstep(float(b).add(aa),float(b).sub(aa),x));
    const C=floor(s.div(23.1)),f=s.sub(C.mul(23.1)),r=cellRnd(A,vec2(C,3)),q=cellRnd(A,vec2(C,9)),a0=r.x.mul(9),a1=a0.add(r.y.mul(9).add(2.4)),b0=r.z.sub(.5).mul(6).sub(1.1),b1=b0.add(q.x.mul(1.9).add(1.2)),on=step(.34,q.y),in_=box(f,a0,a1).mul(box(d,b0,b1)).mul(on),in2=box(f,a0.sub(.06),a1.add(.06)).mul(box(d,b0.sub(.06),b1.add(.06))).mul(on);
    const ck=texture(A.crk_c,vec2(s,d).div(4.7)).rgb,ck2=texture(A.crk_c,vec2(d,s).div(1.9)).rgb,old=smoothstep(-.1,.8,n23.x),crack=smoothstep(.45,.88,ck.r).mul(old),snake=smoothstep(.040,.014,abs(n23.y.sub(.16).add(n2.y.mul(.10)))).mul(smoothstep(.10,.35,n23.z));
    let c=col0.mul(ck2.g.mul(.8).add(.6)).mul(n23.x.mul(.16).add(1));c=mix(c,vec3(.0075),crack.mul(.7));c=mix(c,vec3(.010),snake.mul(.8));c=mix(c,vec3(.014),in2.mul(.8));c=mix(c,col0.mul(mix(float(.66),1.34,step(.55,q.z))),in_);
    // worn paint: a dashed line, now and then a crossing, a stop line, words
    const wear=smoothstep(-.55,.75,n.x.add(n2.y.mul(.8)).add(n.z.mul(.5))).mul(rub.mul(.72).oneMinus()),W=vec3(.42,.42,.40),far=smoothstep(.9,.05,aa);
    const yl=box(abs(d),0,.075).mul(step(fract(s.div(10)),.5)),zs=s.sub(floor(s.div(311)).mul(311)),zeb=box(zs,190,194).mul(box(fract(d.div(.95)).mul(.95),.24,.70)).add(box(zs,186.2,186.65).mul(step(0,d))).clamp(0,1);
    const M=floor(s.div(77.7)),mr=cellRnd(A,vec2(M,21)),ms=s.sub(M.mul(77.7)).sub(14),lane=mix(-2.75,2.75,step(.5,mr.y)),mu=d.sub(lane).div(2.1).negate().add(.5),kind=floor(mr.x.mul(6.99)),mk=(cell,s0,len)=>{const v=ms.sub(s0).div(len),u=mu,in1=step(.01,u).mul(step(u,.99)).mul(step(.01,v)).mul(step(v,.99)),cx=cell.sub(floor(cell.div(4)).mul(4)),cy=floor(cell.div(4));return texture(A.mark,vec2(u.clamp(.01,.99).add(cx).div(4),v.clamp(.01,.99).add(float(3).sub(cy)).div(4))).r.mul(in1)};
    const is=(a)=>step(abs(kind.sub(a)),.5),w=mk(float(2),0,3.6).add(mk(float(1),4.3,3.6)).add(mk(float(0),8.6,3.6)).mul(is(0)).add(mk(float(4),0,4).add(mk(float(3),4.7,4)).mul(is(1))).add(mk(float(5),0,5).mul(is(2))).add(mk(float(6),0,4.6).mul(is(3))).add(mk(float(7),0,5).mul(is(4))).add(mk(float(8),0,5).mul(is(5)));
    c=mix(c,W,yl.max(zeb).max(w.clamp(0,1)).mul(wear).mul(.62));
    // covers: round ones on the lanes, gullies at the edge
    const V=floor(s.div(37.3)),vr=cellRnd(A,vec2(V,51)),mv=vec2(d.sub(vr.y.sub(.5).mul(6)),s.sub(V.mul(37.3)).sub(vr.x.mul(28).add(4))),ml=length(mv),lid=smoothstep(float(.33).add(aa),float(.33).sub(aa),ml),rel=texture(A.mark,mv.div(.70).add(.5).clamp(.02,.98).add(vec2(2,1)).div(4)).r,ring=smoothstep(.05,.02,abs(ml.sub(.36)));
    c=mix(c,vec3(.075,.071,.066).mul(rel.mul(1.3).add(.25)),lid);c=mix(c,vec3(.012),ring.mul(.8));
    const Gs=fract(s.div(24.3)).mul(24.3),gd=abs(d).sub(HALF-.50),gin=box(Gs,3,3.5).mul(box(gd,-.19,.19)),gt=texture(A.mark,vec2(gd.div(.40).add(.5),Gs.sub(3).div(.5)).clamp(.02,.98).add(vec2(3,1)).div(4)).r;c=mix(c,vec3(.085,.083,.080).mul(gt.mul(1.5)),gin);
    return bare?c:this.strew(H,p,abs(d),c,rub)},
  // petals: thick where the map says so, swept from the racing line to the edges and into the corner of every barrier
  strew(H,p,d,c,rub){const m=poolAt(p).a,e=d.sub(HALF_),n=H.nz(p,2.7),edge=smoothstep(1.6,.0,abs(e.add(.1)).add(n.x.mul(.5))),q=m.mul(edge.mul(.85).add(rub?.05:.20)).mul(rub?rub.oneMinus():1).clamp(0,.9);return mix(c,PETAL.mul(mix(1,.55,H.U.wet)),petals(H,p,q))},
  wetGlow,
  roomK:.55,   // the garages' own lamps beside a street at night
  barrier(H){street(H)},
  scatter(H){canal(H,'trees')},
  landmarks(H){lights(H);canal(H,'build');if(CITY)CITY.city(H);if(PARTY){const r=PARTY.party(H);if(r?.then)r.then(v=>H.party=v);else H.party=r}evenOut(H.T,.40);bakePools();sunT.needsUpdate=true},
  update(H,dt,race,camera){flocks(camera);thin(H,camera);lampSort(camera,H.U.wet.value,H.U.lamp.value);H.canal?.update(dt,camera);H.city?.update?.(dt,camera,race);H.party?.update?.(dt,camera,this.now)},
  setWeather(H,w){const c=this.weather[w];this.now=w;KEY.value.set(c.c).multiplyScalar(c.I);HEM.value=c.hem;LAMPK.value=c.key;SUNL.value=c.sun;NIGHT.value=w==='day'?0:1;if(H.scene.background?.isTexture)SKYT.value=H.scene.background;FARH.value=c.farh;H.canal?.setWeather?.(w);H.city?.setWeather?.(w)}
};
// houses and streets are optional while they are being built
try{CITY=await import('./sakurano_city.js')}catch(e){console.warn('no city yet',e.message)}
// the festival in the paddock has a file of its own; without it the paddock is an ordinary one
try{PARTY=await import('./sakurano_party.js')}catch(e){if(!/fetch|load|import/i.test(e.message))console.warn('party',e.message)}
// ================================================================ light: the low sun above the roofs, or street lamps from above; and the light of all lamps from every side, both shaped by the map of pools
function lights(H){const{scene,U}=H,sun=scene.children.find(o=>o.isDirectionalLight);
  const lampAt=p=>poolAt(p.xz).rgb.mul(smoothstep(24,7,p.y)).mul(U.lamp);
  sun.colorNode=Fn(()=>{const p=positionWorld,sh=texture(sunT,p.xz.sub(vec2(BOX[0],BOX[1])).div(vec2(BOX[2],BOX[3]))).level(0).r.mul(40);return KEY.mul(SUNL).mul(smoothstep(sh.sub(1.4),sh.add(1.4),p.y.add(.01).add(step(sh,.5).mul(9)))).add(lampAt(p).mul(LAMPK))})();
  const hem=new THREE.HemisphereLight(0xffffff,0x000000,1);hem.colorNode=Fn(()=>lampAt(positionWorld).mul(HEM))();scene.add(hem);H.hem=hem}
// ================================================================ barriers and what belongs to them: concrete blocks of 4 m, fence against debris, street lamps, gates for the marshals
function street(H){const{T,HALF,A,U,W,R,PIECE,m,nz,std,geo,canvas,add,paintG,cyl,bx,metal,P3,lod,mergeGeometries,TW,shadeOf}=H,N=T.N,ds=T.ds,G0=H.GAR0;
  const at=(i,d,s)=>[T.X[i]+T.TZ[i]*d*s,T.Z[i]-T.TX[i]*d*s],bAt=H.railAt,ok=(j,b)=>{const[x]=at(j,bAt(j,b),b?-1:1);return!(!b&&Math.abs(T.Z[j]-T.z0)<.6&&x>G0-8&&x<G0+28*6.6+26)};
  // canal side of a node: there the view over the water stays free
  const wet=[0,1].map(b=>Uint8Array.from({length:N},(_,i)=>{const s=b?-1:1;for(let e=3;e<24;e+=3)if(canalD(...at(i,STREET[b][i]+e,s))<CH+2)return 1;return 0}));H.wetSide=wet;
  const conc=std({});{const v=attribute('vc','vec4'),q=attribute('bu','vec2'),p=positionWorld,c=texture(A.conc_c,q.div(2.3)).rgb.mul(4.6),st=texture(A.stain,q.div(vec2(5.1,2.7))).rgb.mul(4.4),n=nz(q,1.9),n2=nz(vec2(q.x,q.y.mul(.25)),.7),foot=smoothstep(.30,.0,q.y),rubb=smoothstep(.5,1.0,n.x.add(sin(q.y.mul(37)).mul(.25))).mul(smoothstep(.12,.3,q.y)).mul(smoothstep(.75,.45,q.y)).mul(.6),chip=smoothstep(.45,.9,n2.z.add(n.x.mul(.7)));
    const base=vec3(.30,.295,.285).mul(c).mul(st.mul(.45).add(.55)),pt=v.rgb.mul(c.mul(.4).add(.6));let o=mix(base,pt,v.w.mul(chip.mul(.8).oneMinus()));o=mix(o.mul(foot.mul(.45).oneMinus()),vec3(.02),rubb);
    conc.colorNode=o.mul(mix(1,.6,U.wet)).mul(shadeOf(p.xz).mul(.6).add(.4));conc.roughnessNode=mix(.86,.34,U.wet);conc.normalNode=normalMap(texture(A.grv_n,q.div(2.3)),vec2(.6))}
  const wire=canvas(256,256,(c,w)=>{c.fillStyle='#8d9195';c.fillRect(0,0,w,w);c.globalCompositeOperation='destination-in';c.lineWidth=9;const p=new Path2D();for(let i=0;i<=4;i++){p.moveTo(i*64,0);p.lineTo(i*64,256);p.moveTo(0,i*64);p.lineTo(256,i*64)}c.stroke(p)});wire.wrapS=wire.wrapT=THREE.RepeatWrapping;wire.anisotropy=16;
  const mesh=std({roughness:.5,metalness:.5,side:THREE.DoubleSide,transparent:true,depthWrite:false});{const u=uv(),cab=smoothstep(.014,.007,abs(fract(u.y.div(.70)).sub(.5).mul(.70)));mesh.colorNode=vec3(.24,.25,.26);mesh.opacityNode=texture(wire,u.mul(vec2(4,4))).a.mul(.50).max(cab.mul(.95)).mul(smoothstep(4,12,length(cameraPosition.sub(positionWorld))))}
  // face towards the road first, seen across: a stepped foot, a leaning face, a flat top
  const PRO=[[0,0],[0,.10],[.10,.24],[.16,.98],[.19,1.04],[.41,1.04],[.44,.98],[.50,.24],[.60,.10],[.60,0]],FAR=[[0,0],[.16,1.04],[.44,1.04],[.60,0]],LAMP=[],PINK=[.50,.12,.20],WH=[.55,.54,.52];let no=0;
  for(const P of PIECE)for(const s of[1,-1]){const b=s>0?0:1,near=[],far=[],post=[],F=[[],[],[]],pts=[];
    // walk along the line of the barrier and set a block every 4 m, shorter ones in tight bends
    let j=P.a,prev=null,run=[];const flushRun=()=>{run=[]};
    const step_=i=>Math.abs(T.K[m(i)])>.02?2.05:4.05;let i=P.a;
    while(i<P.e){const a=at(m(i),bAt(m(i),b),s);let k=i+1;const L=step_(i);while(k<P.e){const q=at(m(k),bAt(m(k),b),s);if(Math.hypot(q[0]-a[0],q[1]-a[1])>=L)break;k++}
      const e=at(m(k),bAt(m(k),b),s),D=Math.hypot(e[0]-a[0],e[1]-a[1]);if(D<.8){i=k;continue}if(!ok(m(i),b)||!ok(m(k),b)){i=k;prev=null;continue}
      const ux=(e[0]-a[0])/D,uz=(e[1]-a[1])/D,nx=T.TZ[m(i)]*s,nz_=-T.TX[m(i)]*s,sg=ux*uz*0+(uz*nx-ux*nz_>0?1:-1),ox=uz*sg,oz=-ux*sg,Y=H.h(a[0],a[1]);   // o: away from the road
      const wide=STREET[b][m(i)]>HALF+NEAR+3.6,blk=Math.floor(i/40),paint=wide?1:(blk*7+b*3)%5===0?1:0,col=no%2?PINK:WH,mk=(prof,cap)=>{const v=[],u=[],t=(...q)=>{for(const[l,[o,y]]of q){v.push(a[0]+ux*l+ox*o,Y+y,a[1]+uz*l+oz*o);u.push(i*ds*0+no*4.05+l,y+o*.5)}};const A0=.012,B0=D-.012,f=sg>0;for(let q=0;q<prof.length-1;q++){const x=prof[q],y=prof[q+1];f?t([A0,x],[A0,y],[B0,x],[B0,x],[A0,y],[B0,y]):t([A0,x],[B0,x],[A0,y],[B0,x],[B0,y],[A0,y])}
        if(cap)for(const[l,g]of[[A0,f],[B0,!f]])for(let q=1;q<prof.length-1;q++)g?t([l,prof[0]],[l,prof[q+1]],[l,prof[q]]):t([l,prof[0]],[l,prof[q]],[l,prof[q+1]]);
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('bu',new THREE.Float32BufferAttribute(u,2));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();const c=new Float32Array(v.length/3*4);for(let q=0;q<v.length/3;q++)c.set([...col,paint],q*4);g.setAttribute('vc',new THREE.BufferAttribute(c,4));return g};
      near.push(mk(PRO,1));far.push(mk(FAR,0));pts.push(a);W.fence.push([a[0]+ox*.3,a[1]+oz*.3]);no++;
      // boards on the leaning face: one name over five blocks, then bare concrete
      if(!wide&&blk%4!==3&&D>3.4){const fx=-ox,fz=-oz,q=[a[0]+ox*.128+ux*.05,Y,a[1]+oz*.128+uz*.05],r=[e[0]+ox*.128-ux*.05,Y,e[1]+oz*.128-uz*.05];H.board((Math.floor(blk/2)*3+b*5)%8,blk%3===1,q,r,.27,.96,fx,fz,.02)}
      const mainB=b&&Math.abs(T.Z[m(i)]-T.z0)<.6,tall=!wet[b][m(i)]||wide;
      if(tall){for(const[l,on]of[[0,1]]){const X=a[0]+ox*.30,Z=a[1]+oz*.30;post.push(paintG(bx(.10,2.3,.10,X,Y+2.15,Z,Math.atan2(ox,oz)),0x4a4e52,.45),paintG(cyl(.038,P3(X,Y+3.28,Z),P3(X-ox*.62,Y+4.05,Z-oz*.62),5),0x4a4e52,.45),paintG(bx(.24,.03,.22,X,Y+1.055,Z,Math.atan2(ox,oz)),0x4a4e52,.5))}
        const B=F[0].length/3,sL=no*4.05;for(const[q,l]of[[a,0],[e,D]])for(const[o,y]of[[.30,1.06],[.30,3.28],[-.32,4.05]]){F[0].push(q[0]+ox*o,Y+y,q[1]+oz*o);F[1].push(sL+l,y>4?4.3:y)}for(let q=0;q<2;q++)F[2].push(B+q,B+3+q,B+q+1,B+q+1,B+3+q,B+4+q);W.low.push([a[0],a[1],4]);
      }else W.low.push([a[0],a[1],1.1]);
      i=k}
    if(!near.length)continue;const gn=new THREE.Group(),mm=(L,mt,c)=>{const o=new THREE.Mesh(mergeGeometries(L),mt);o.castShadow=c;o.receiveShadow=true;return o};gn.add(mm(near,conc,true));if(post.length)gn.add(mm(post,metal,true));const gf=new THREE.Group();gf.add(mm(far,conc,false));if(post.length)gf.add(gn.children[1].clone());lod(pts.filter((_,q)=>q%7===0||q===pts.length-1),[[gn,0],[gf,70]],'barrier');
    if(F[2].length){const o=add(geo(F[0],F[2],{uv:[F[1],2]}),mesh,false,false);o.renderOrder=1;o.name='debris fence'}}
}
