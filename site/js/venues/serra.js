// Autodromo Serra Alta: 3.7 km on the flank of a mountain. Pastures and spruce woods, the rock wall of the Geisler group (real heights, build/serra_hills.py) across the valley beyond the end of the main straight.
// Heights: js/venues/serra_land.js is the ground of the circuit; from its edge on the land turns into the measured one (a/serra_dem.bin), further out stands the mesh a/serra_hills.bin. Built by carworld.js.
import {bin} from '../pack.js';import {current} from '../tracks.js';import {VLANES} from './vernier_land.js';
import {vec2,vec3,vec4,float,texture,attribute,varying,mix,smoothstep,normalize,cross,length,floor,fract,sin,abs,uv,time,positionWorld,positionLocal,positionGeometry,cameraPosition,cameraViewMatrix,normalWorld,normalWorldGeometry,normalMap,dot,pow,max,min,fwidth,transformNormalToView,normalGeometry,step} from 'three/tsl';import {uniform} from '../shared.js';
import {serraVillage,KEEP,LANES,laneD} from './serra_town.js';
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
let den=null;
// Lac Vernier uses the same ground and mountains with heights of its own, both in one file
export const LAKE=current.theme==='vernier';const[DEM,HILLS]=await(LAKE?bin('a/vernier_geo.bin').then(b=>{const n=new DataView(b).getUint32(0,true);return[b.slice(4,4+n),b.slice(4+n)]}):Promise.all([bin('a/serra_dem.bin'),bin('a/serra_hills.bin')]));
const dv=new DataView(DEM),DX=dv.getFloat32(0,true),DZ=dv.getFloat32(4,true),DS=dv.getFloat32(8,true),DN=dv.getFloat32(12,true),DH=new Uint16Array(DEM,16);
export const dem=(x,z)=>{const u=Math.max(0,Math.min(DN-1.001,(x-DX)/DS)),v=Math.max(0,Math.min(DN-1.001,(z-DZ)/DS)),i=u|0,j=v|0,a=u-i,b=v-j,g=(p,q)=>DH[q*DN+p]/16-1500;return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b};
export const out=LAKE?(x,z)=>Math.max(-745-x,x-735,-300-z,z-1075,0):(x,z)=>Math.max(-660-x,x-630,-300-z,z-1050,0);const WAYS=LAKE?VLANES:LANES;
export const hills=()=>{const n=new Uint32Array(HILLS,0,1)[0];return new Float32Array(HILLS,72,n*3)};
export default {id:'serra',view:16000,hillsOut:690,models:[['fscan','forest_scan.glb']],
  weather:{
    day:{sky:'serra_day_sky.png',u:.861,el:34.6,I:7.6,c:0xfff0dc,exp:.66,env:1.0,haze:[.50,.62,.82],hd:.000085,wet:0,warm:[1.01,1,.985],fx:[1.3,1.27,1.22],lamp:.05,wind:.9},
    gold:{sky:'serra_gold_sky.png',u:.942,el:11,I:9.5,c:0xffb074,exp:.80,env:.9,haze:[.86,.70,.62],hd:.00012,wet:0,warm:[1.03,1,.94],fx:[1.25,.96,.66],lamp:.6,wind:.5},
    rain:{sky:'serra_rain_sky.png',u:.6,el:36,I:.32,c:0xdfe8f2,exp:.80,env:.84,haze:[.60,.64,.68],hd:.00075,wet:1,warm:[.97,1,1.02],fx:[.72,.77,.82],lamp:.85,wind:1.2}},
  odds:{day:.5,gold:.2,rain:.3},
  textures:[['gr_c','forest_gr_c.jpg',1,1],['gr_n','gr_n.jpg',0,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1],['lit_c','forest_lit_c.jpg',1,1],['mos_c','forest_mos_c.jpg',1,1],['und','forest_und.webp',1,0],['scan_c','forest_scan_c.jpg',1,0],['scan_n','forest_scan_n.jpg',0,0],['conc_c','dunes_conc_c.jpg',1,1],
    ['rk_c','serra_rk_c.jpg',1,1],['rk_n','serra_rk_n.jpg',0,1],['me_c','serra_me_c.jpg',1,1],['ga_c','serra_gr_c.jpg',1,1],['plk_c','forest_plk_c.jpg',1,1],['plk_n','forest_plk_n.jpg',0,1],['rof_c','forest_rof_c.jpg',1,1],['rof_n','forest_rof_n.jpg',0,1]],
  // height: of the picture; tall: bare trunk, crown high up; wide: crown against height; foot: how dark it is at the ground
  species:{
    auer_bed:{size:1,lum:0.115,hue:[.57,.72,.60],far:true,height:10,wide:.50,foot:.60,crown:[5.6,5.6,2,19.6,.32]},
    serra_spr:{size:1,lum:0.175,hue:[.80,.90,.82],far:true,height:12,wide:.40,foot:.8,crown:[5,5,.4,23.5,.16]},
    serra_lar:{size:1,lum:0.17,hue:[.80,.92,.70],far:true,height:11,wide:.40,foot:.6,crown:[4.6,4.6,2.6,21.5,.14]},
    forest_bir:{size:1,lum:0.14,fine:.6,hue:[.60,.70,.54],far:true,height:7.8,wide:.30,foot:.7,crown:[2.4,2.4,2,7.6,.12]}},
  shadeLow:.30,shadowDeep:43,
  brands:[['MONTEFERRO','#8e1b2f','#f3efe0'],['ALPENTAL','#0f5a3c','#fff'],['KESTREL','#f4f4f0','#0b3c7d'],['ARKOS TYRES','#111316','#ffd100'],['PULSAR','#ff6a13','#111'],['VALGRANDE','#0b3c7d','#fff'],['HALDEN','#e9e9e9','#c8102e'],['TERRAVIVA','#e9e3d2','#1e6b3a']],
  look:{kerb:[[.44,.022,.018],[.62,.61,.58]],barrier:[[.44,.022,.02],[.60,.59,.56],[.035,.034,.034],[.035,.034,.034]],seats:[[.03,.085,.29],[.55,.54,.51]],roof:[.30,.32,.33],fascia:['#8e1b2f'],wall:0xd9d8d0,tents:[0x8e1b2f,0xe6e2d3,0x0f5a3c,0xe6e2d3,0x23282a,0x0b3c7d,0xd9a013],blue:[.030,.085,.30],green:[.045,.20,.09],
    crowd:[[.05,.14,.09],[.03,.06,.20],[.50,.49,.45],[.045,.05,.05],[.24,.26,.26],[.52,.36,.04],[.40,.05,.035],[.10,.17,.13],[.09,.22,.32],[.42,.18,.04],[.55,.54,.50]]},
  ground:{road:[.070,.070,.071],skyline:.16,earth:[.135,.115,.085],gravel:[[1.22,1.18,1.10],[1.02,.98,.92]],blades:1.1,blade:[.20,.21,.075],
    verge({A,nz},p,d){const n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),fa=smoothstep(16,85,length(cameraPosition.xz.sub(p)).add(cameraPosition.y.sub(positionWorld.y).max(0).mul(1.5)));
      const g=mix(texture(A.gr_c,p.div(2.1)).rgb.mul(.58).add(texture(A.gr_c,vec2(p.y.negate(),p.x).div(5.3)).rgb.mul(.42)).mul(vec3(.33,.46,.30)),vec3(.105,.118,.036),fa),l=dot(g,vec3(.3,.6,.1));
      const dry=smoothstep(.35,1.25,n5.x.mul(.7).add(n2.y.mul(.55)).add(n3.y.mul(.25))),st=normalWorldGeometry.y.oneMinus();
      const c=mix(mix(g.mul(vec3(.90,.98,.80)),g.mul(vec3(.70,.92,.62)),smoothstep(-.6,.9,n.x.mul(.6).add(n5.y.mul(.55)))),vec3(l.mul(1.55),l.mul(1.34),l.mul(.72)),dry.mul(.55)).mul(n3.z.mul(.10).add(n2.z.mul(.06)).add(1));
      const rk=texture(A.rk_c,vec2(p.x.add(p.y).div(3.1),positionWorld.y.div(3.1))).rgb.mul(.72);return mix(c,rk,smoothstep(.15,.24,st.add(n3.x.mul(.03)).add(n2.x.mul(.03))))},
    land({A,nz},p,d,wood){const n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),D=length(cameraPosition.xz.sub(p)).add(cameraPosition.y.sub(positionWorld.y).max(0).mul(1.5)),fa=smoothstep(20,95,D),fb=smoothstep(60,340,D),st=normalWorldGeometry.y.oneMinus();
      const two=(t,s1,s2,k,mean)=>mix(texture(t,p.div(s1)).rgb.mul(.58).add(texture(t,vec2(p.y.negate(),p.x).div(s2)).rgb.mul(.42)).mul(k),vec3(...mean),fa);
      const g=two(A.gr_c,2.1,5.3,vec3(.33,.46,.30),[.105,.118,.036]),li=two(A.lit_c,2.9,6.7,vec3(.44,.42,.40),[.085,.058,.032]),l=dot(g,vec3(.3,.6,.1)).mul(texture(A.ga_c,p.div(47)).g.mul(5).add(.52));
      // mown pastures: strips of another green, paths of the cattle along the slope, flowers in the high grass
      const field=floor(p.x.mul(.0066).add(n.x.mul(.18))).mul(.37).add(floor(p.y.mul(.0084).add(n.y.mul(.16))).mul(.61)),ft=fract(field),lawn=mix(vec3(l.mul(.80),l.mul(1.14),l.mul(.34)),vec3(l.mul(1.32),l.mul(1.30),l.mul(.50)),ft.mul(.7).add(n5.x.mul(.25)).clamp(0,1));
      const past=mix(lawn,mix(vec3(dot(texture(A.me_c,p.div(19)).rgb,vec3(.35,.55,.10))).mul(vec3(1.05,1.12,.46)),texture(A.me_c,p.div(19)).rgb.mul(vec3(.80,.95,.60)),.35),smoothstep(.15,1.0,n.z.mul(.7).add(n5.z.mul(.6))).mul(.8)),fl=smoothstep(.62,.9,nz(p,.55).x.mul(.6).add(nz(p,.31).y.mul(.5))).mul(smoothstep(0,.9,n5.y)).mul(fa.oneMinus());
      const open=mix(past,mix(vec3(.62,.50,.05),vec3(.55,.55,.56),step(.0,n2.z)),fl.mul(.55)),w2=smoothstep(.25,.62,wood.add(n2.z.mul(.17)).add(n3.y.mul(.10)));
      const soil=mix(open,li.mul(mix(1,.70,wood)),w2),far=mix(vec3(.020,.034,.016).mul(nz(p,17).x.mul(.35).add(n5.z.mul(.2)).add(1)),open,smoothstep(.34,.10,wood));
      // the road to the village and its lanes, with a trodden edge
      let ld=float(1e4);for(const q of WAYS)for(let i=1;i<q.length;i++){const[a,b]=q[i-1],[c1,d1]=q[i],u=c1-a,v=d1-b,r=p.sub(vec2(a,b)),t=r.x.mul(u).add(r.y.mul(v)).div(u*u+v*v).clamp(0,1);ld=min(ld,length(r.sub(vec2(u,v).mul(t))))}
      const la=fwidth(ld).max(.03),lane=float(2.35).add(n3.x.mul(.10)).sub(ld).div(la).add(.5).clamp(0,1),rim=smoothstep(3.6,2.3,ld.add(n3.y.mul(.35)));
      const c=mix(mix(mix(soil,far,fb),texture(A.grv_c,p.div(1.7)).rgb.mul(vec3(.62,.56,.46)),rim.mul(.8)),vec3(.115,.113,.110).mul(n2.x.mul(.10).add(n3.z.mul(.07)).add(1)),lane);
      // where it is steep the pale rock comes out, with rubble below
      const u=p.x.mul(.71).add(p.y.mul(.71)),v=p.x.mul(.71).sub(p.y.mul(.71)),k=abs(normalWorldGeometry.x.mul(.71).add(normalWorldGeometry.z.mul(.71))),tr=s=>mix(texture(A.rk_c,vec2(u,positionWorld.y).div(s)).rgb,texture(A.rk_c,vec2(v,positionWorld.y).div(s)).rgb,smoothstep(.45,.65,k.div(max(.05,length(normalWorldGeometry.xz)))));
      const lr=t=>dot(t,vec3(.333)),rk=mix(tr(5.2).mul(lr(tr(31))).mul(2.2),vec3(.44,.42,.385).mul(lr(tr(83)).mul(1.4).add(.45)).mul(lr(tr(290)).mul(1.5).add(.42)).mul(smoothstep(.1,.95,nz(vec2(u.add(v),positionWorld.y.mul(.12)),41).x).mul(.35).oneMinus()),smoothstep(45,170,D)),sc=mix(texture(A.grv_c,p.div(1.7)).rgb.mul(vec3(.92,.90,.86)),vec3(.36,.345,.315).mul(nz(p,131).z.mul(.16).add(nz(p,37).y.mul(.10)).add(1)),fb),nb=nz(p,197),nc=nz(vec2(u.add(v),positionWorld.y.mul(.55)),53),e=st.add(n2.x.mul(.035).add(n3.x.mul(.02)).add(n5.x.mul(.03)).mul(fb.oneMinus())).add(nb.x.mul(.045).add(nc.x.mul(.040)).add(n.y.mul(.022)).mul(fb));
      return LAKE?mix(mix(c,sc,smoothstep(.40,.50,e).mul(.7)),rk,smoothstep(.50,.62,e)):mix(mix(c,sc,smoothstep(.23,.31,e).mul(.85)),rk,smoothstep(.31,.40,e))}},
  far(x,z,y){const e=out(x,z);if(e<=0)return y;const k=ss(e,0,560),t=dem(x,z),g=4*k*(1-k)*Math.min(1,Math.abs(t-y)/110),rg=(a,b)=>1-Math.abs(Math.sin(a)*Math.cos(b));return y+(t-y)*k+g*(17*(rg(x*.0143+z*.0052+1.3,z*.0131-x*.0047)-.6)+8*(rg(x*.031-z*.012,z*.029+x*.013+2)-.6))},
  woods(H){const{T,HALF}=H,X=T.X,Z=T.Z,N=T.N;
    const inside=(x,z)=>{let c=false;for(let i=0,j=N-3;i<N;j=i,i+=3)if((Z[i]>z)!==(Z[j]>z)&&x<(X[j]-X[i])*(z-Z[i])/(Z[j]-Z[i]||1e-9)+X[i])c=!c;return c};H.inside=inside;H.keep=KEEP.slice();
    // open pastures with the woods in belts and islands; the slope above the ridge and the gorges are wooded
    den=(x,z)=>{const d=T.dist(x,z);if(d<33)return 0;if(x>-250&&x<250&&z>-215&&z<-50)return 0;if(x>-160&&x<140&&z>-60&&z<40)return 0;const e=out(x,z);let k=ss(d,33,37)*(x>220&&z<190?ss(laneD(x,z),6,12):1);
      for(const q of H.keep)k*=ss(Math.hypot(x-q[0],z-q[1])*(1+.20*Math.sin(Math.atan2(z-q[1],x-q[0])*3+q[0])),q[2]*.75,q[2]*1.25);
      const n=Math.sin(x*.0102+2.1)*Math.cos(z*.0091+.6)+.62*Math.sin(x*.0051-z*.0067+1.9)+.28*Math.sin(x*.031+z*.017),q=Math.sin(x*.053+z*.021+1)*Math.sin(z*.061-x*.014);
      const sl=e>0?Math.min(1,Math.hypot(dem(x+30,z)-dem(x-30,z),dem(x,z+30)-dem(x,z-30))/60):0;
      return Math.max(0,k*ss(n+.55*ss(sl,.25,.6)+(z>880?.35:0),.12,.42)*(1-.8*ss(q,.62,.92))*(1-ss(sl,1.25,1.8)))};
    return den},
  scatter(H){const{R,T,put,box0:[x0,x1,z0,z1]}=H,big=(x,z)=>.55+.45*Math.sin(x*.017-z*.021+2);
    const plant=(a,b,d,st)=>{const n=Math.sin(a*.0105+b*.0135)+.55*Math.sin(a*.027-b*.019+1),q=R(),edge=den(a,b)<.75;let k,s;   // tall spruce, some pine, birch and young trees at the edges
      if(q<.80){k='serra_spr';s=(.62+R()*.50)*(edge?.80:1)*(.88+.22*big(a,b))}else if(q<.93){k='serra_lar';s=.70+R()*.40}else if(edge){k=R()<.5?'forest_bir':'auer_bed';s=(k==='auer_bed'?.45:.9)+R()*.4}else{k='serra_spr';s=.45+R()*.4}
      const p=put(k,a,b,s,2*(.95+R()*.12));p.t=Math.max(0,Math.min(1,.5+.22*n+(R()-.5)*.9));
      if(R()<(edge?.5:.12)){const y=put('serra_spr',a+(R()-.5)*5,b+(R()-.5)*5,(.10+R()*R()*.22),1.7+R()*.4);y.t=.3+R()*.7}};
    const grid=(st,f)=>{for(let x=x0-170;x<x1+170;x+=st)for(let z=z0-170;z<z1+170;z+=st){const a=x+(R()-.5)*st*.95,b=z+(R()-.5)*st*.95,d=T.dist(a,b);if(!f(d,a,b)||R()>den(a,b)*.97)continue;plant(a,b,d,st)}};
    grid(6.4,d=>d<62);grid(9,d=>d>=62&&d<120);grid(15,d=>d>=120);
    // single trees on the pastures, woods on the slopes further out
    for(let r=0;r<700;r++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0),d=T.dist(x,z);if(d<36||x>-250&&x<250&&z>-215&&z<40)continue;const g=R();put(g<.5?'serra_spr':g<.88?'serra_lar':'forest_bir',x,z,g<.88?.22+R()*.75:.5+R()*.9,2)}
    for(let r=0;r<9000;r++){const t=R()*6.283,e=Math.pow(R(),.8)*620,x=(x0+x1)/2+Math.cos(t)*(760+e*1.15),z=(z0+z1)/2+Math.sin(t)*(760+e*1.15);if(R()>den(x,z)+.01)continue;put(R()<.82?'serra_spr':'serra_lar',x,z,.7+R()*.5,2)}},
  landmarks(H){const{THREE,A,U,R,T,h,nz,geo,matte,add,shadeOf,placed}=H,V3=THREE.Vector3,free=(x,z)=>T.dist(x,z)>31.6&&!(x>-250&&x<250&&z>-215&&z<-55);
    mountains(H);serraVillage(H,{den,dem,out});
    // undergrowth: fern, bilberry, grass tufts, saplings as crossed cut-outs
    {const a=[],b=[],one=(x,z,cell,s,l=1)=>{a.push(x,h(x,z)-.05*s,z,s);b.push(R()*3.14,cell,R(),l*(.62+.38*(1-den(x,z))))};
      for(let i=0;i<60000&&a.length<9500*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=31.8+R()*R()*26,x=T.X[j]+T.TZ[j]*d*s+(R()-.5)*3,z=T.Z[j]-T.TX[j]*d*s+(R()-.5)*3;if(!free(x,z))continue;const n=Math.sin(x*.19+1)*Math.cos(z*.23)+.5*Math.sin(x*.41-z*.37),q=R();let cell,sz;if(q<.05){cell=6;sz=1.2+R()*2.4}else if(q<.13){cell=5;sz=.8+R()*.7}else if(den(x,z)>.4&&n>.2){cell=R()<.6?0:1;sz=.7+R()*.7}else if(q<.75){cell=3;sz=.45+R()*.55}else{cell=4;sz=.45+R()*.5}one(x,z,cell,sz)}
      const q=new THREE.InstancedBufferGeometry(),pos=[],u=[],id=[];for(let k=0;k<2;k++){const o=k*4;for(const[e,f]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){pos.push(k?0:e,f,k?e:0);u.push(e+.5,f)}id.push(o,o+1,o+2,o+1,o+3,o+2)}
      q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setIndex(id);q.instanceCount=a.length/4;q.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(a),4));q.setAttribute('ib',new THREE.InstancedBufferAttribute(new Float32Array(b),4));q.boundingSphere=new THREE.Sphere(new V3(),2000);
      const m=matte({alphaTest:.42,side:THREE.DoubleSide},U.wet.mul(.10).add(.02),float(.05)),ia=attribute('ia','vec4'),ib=attribute('ib','vec4'),g0=positionGeometry,cs=ib.x.cos(),sn=ib.x.sin(),cell=varying(ib.y),k=floor(cell.add(.5)),t=varying(ib.z),lum=varying(ib.w),sway=sin(time.mul(1.7).add(ia.x).add(ia.z.mul(.7))).mul(.014).mul(U.wind).mul(g0.y);
      m.positionNode=ia.xyz.add(vec3(g0.x.mul(cs).add(g0.z.mul(sn)),g0.y,g0.z.mul(cs).sub(g0.x.mul(sn))).mul(ia.w)).add(vec3(sway,0,sway));
      const row=floor(k.div(4)),tx=texture(A.und,vec2(uv().x.clamp(.01,.99).add(k.sub(row.mul(4))).div(4),uv().y.clamp(.01,.985).add(float(1).sub(row)).div(2)));
      m.colorNode=vec4(tx.rgb.mul(mix(vec3(.62,.70,.58),vec3(1.0,.96,.76),t)).mul(mix(.55,1.05,uv().y)).mul(lum).mul(mix(1,.75,U.wet)).mul(shadeOf(positionWorld.xz)),tx.a.mul(smoothstep(20,120,length(cameraPosition.sub(positionWorld))).mul(.8).add(1)));m.roughnessNode=mix(float(.9),.6,U.wet);m.normalNode=cameraViewMatrix.transformDirection(normalize(vec3(0,1,0).add(U.sun.mul(.5))));
      const o=add(q,m,false,true);o.frustumCulled=false;o.name='undergrowth'}
    // moss rocks, stumps and fallen trunks (scans)
    {const src={},P=[],N=[],V=[],v=new V3(),w=new V3(),Q=new THREE.Quaternion(),e=new THREE.Euler();A.fscan.scene.updateMatrixWorld(true);A.fscan.scene.traverse(o=>{if(!o.isMesh)return;const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);q.computeBoundingBox();const b=q.boundingBox,s=b.getSize(new V3()),c=b.getCenter(new V3());q.translate(-c.x,-b.min.y,-c.z);const k=(o.name||o.parent.name).replace(/_\d+$/,'');(src[k]??=[]).push({p:q.attributes.position,n:q.attributes.normal,u:q.attributes.uv,s,r:Math.max(s.x,s.z)/2})});
      const lay=(k,x,z,size,sink,tilt=.12)=>{const L=src[k]||Object.values(src)[0],m=L[Math.floor(R()*L.length)],f=size/m.r,g0=h(x,z);if(P.length/9+m.p.count/3>70000)return;e.set((R()-.5)*tilt,R()*6.28,(R()-.5)*tilt,'XZY');Q.setFromEuler(e);for(let i=0;i<m.p.count;i++){v.fromBufferAttribute(m.p,i);v.y-=m.s.y*sink;v.multiplyScalar(f).applyQuaternion(Q);w.fromBufferAttribute(m.n,i).applyQuaternion(Q);P.push(v.x+x,v.y+g0,v.z+z);N.push(w.x,w.y,w.z);V.push(m.u.getX(i),m.u.getY(i))}};
      const spot=(d0,d1)=>{for(let i=0;i<40;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=d0+R()*(d1-d0),x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(free(x,z))return[x,z]}return null};
      for(let i=0;i<46;i++){const q=spot(33,60);if(!q)continue;const big=R()*R();lay(R()<.45?'boulder_01':'rock_moss_set_01',...q,.5+big*2.6,.28,.7);for(let e=0;e<2+big*3;e++)lay('rock_moss_set_02',q[0]+(R()-.5)*(3+big*6),q[1]+(R()-.5)*(3+big*6),.18+R()*.45,.3,.8)}for(let i=0;i<14;i++){const q=spot(34,50);if(q&&den(...q)>.3)lay(R()<.5?'tree_stump_01':'tree_stump_02',...q,.42+R()*.25,.06,.1)}
      if(P.length){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));const m=matte({},U.wet.mul(.5).add(.10),U.wet.mul(.7).add(.3)),w0=positionWorld,n=nz(w0.xz,1.7),moss=smoothstep(.55,.95,normalWorld.y.add(n.y.mul(.25)).add(n.x.mul(.15)));
      const sc=texture(A.scan_c,uv()).rgb,sl=dot(sc,vec3(.333)),wood=smoothstep(.10,.30,sc.r.sub(sc.b).div(sl.add(.01)));m.colorNode=mix(mix(vec3(sl).mul(vec3(2.1,2.03,1.90)),sc,wood.mul(.6)),texture(A.mos_c,w0.xz.div(1.4)).rgb.mul(vec3(.22,.42,.30)),moss.mul(.30)).mul(mix(1,.55,U.wet)).mul(shadeOf(w0.xz));m.normalNode=normalMap(texture(A.scan_n,uv()),vec2(.9));m.roughnessNode=mix(float(.9),mix(.42,.8,moss),U.wet);add(q,m,false,true).name='scans'}}
    // light standing in the air between the trunks, mist when it rains
    const quad=list=>{const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));q.setIndex([0,1,2,1,3,2]);q.instanceCount=list.length/4;q.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(list),4));q.boundingSphere=new THREE.Sphere(new V3(),2000);return q};
    H.amt=uniform(0);H.fog=uniform(0);
    {const l=[];for(let i=0;i<9000&&l.length<260*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=33+R()*22,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(!free(x,z)||den(x,z)<.4)continue;l.push(x,h(x,z)-.3,z,.45+R())}
      const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}),ia=attribute('ia','vec4'),q=positionGeometry,L=U.sun,to=cameraPosition.sub(ia.xyz),sd=normalize(cross(L,to)),len=float(18).add(ia.w.mul(12));m.positionNode=ia.xyz.add(L.mul(q.y.mul(len))).add(sd.mul(q.x.mul(ia.w.mul(2).add(.6))));const P=varying(m.positionNode),vd=P.sub(cameraPosition),dl=length(vd),f=dot(vd.div(dl),L).max(0),t=uv();
      m.colorNode=vec3(1,.84,.60).mul(H.amt).mul(f.pow(3).mul(.9).add(.06)).mul(smoothstep(0,.5,t.x).mul(smoothstep(1,.5,t.x)).pow(1.5)).mul(smoothstep(0,.12,t.y)).mul(smoothstep(1,.35,t.y)).mul(smoothstep(8,26,dl)).mul(smoothstep(300,140,dl));m.opacityNode=float(1);const o=H.shafts=add(quad(l),m,false,false);o.frustumCulled=false;o.renderOrder=2;o.name='light shafts'}
    {const l=[];for(let i=0;i<9000&&l.length<240*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=36+R()*40,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(!free(x,z))continue;l.push(x,h(x,z)-.8,z,.7+R())}
      const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}),ia=attribute('ia','vec4'),q=positionGeometry,dr=normalize(cameraPosition.xz.sub(ia.xz));m.positionNode=ia.xyz.add(vec3(dr.y,0,dr.x.negate()).mul(q.x.mul(ia.w.mul(20).add(12)).add(sin(time.mul(.05).add(ia.x)).mul(2)))).add(vec3(0,q.y.mul(ia.w.mul(6).add(3.5)),0));
      const t=uv(),s=varying(ia.x.mul(.137).add(ia.z.mul(.071))),n=texture(A.nz,vec2(t.x.mul(.23).add(s).add(time.mul(.004)),t.y.mul(.10).add(s.mul(.7)))).rgb,d=length(varying(vec3(ia.xyz)).sub(cameraPosition));m.colorNode=U.hazeCol.mul(1.06);m.opacityNode=smoothstep(0,.32,t.x).mul(smoothstep(1,.68,t.x)).mul(smoothstep(0,.28,t.y)).mul(smoothstep(1,.35,t.y)).mul(smoothstep(.25,.72,n.x.mul(.65).add(n.y.mul(.35)))).mul(H.fog).mul(smoothstep(14,34,d));const o=H.mist=add(quad(l),m,false,false);o.frustumCulled=false;o.renderOrder=3;o.name='mist'}},
  update(H,dt){H.lift?.(dt||0)},
  setWeather(H,w){H.sunK&&(H.sunK.value.y=w==='gold'?1:0);if(!H.amt)return;H.amt.value=w==='gold'?.12:0;H.fog.value=w==='rain'?.45:0;H.shafts.visible=H.amt.value>0;H.mist.visible=H.fog.value>0}};

// the measured mountains: rock by steepness, scree below it, woods and pastures, old snow in the gullies. Sun and shadow of the valley are baked per point (two suns), the live sun lights the rest
export function mountains(H){const{THREE,A,U,nz,matte,scene}=H,h=new Uint32Array(HILLS,0,18),nv=h[0],nf=h[1];let o=72;const P=new Float32Array(HILLS,o,nv*3);o+=nv*12;const N=new Int8Array(HILLS,o,nv*4);o+=nv*4;const C=new Uint8Array(HILLS,o,nv*4);o+=nv*4;const F=new Uint32Array(HILLS,o,nf*3);
  const at={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(N,4,true),lit:new THREE.BufferAttribute(C,4,true)};
  H.sunK=uniform(new THREE.Vector2(1,0));const m=matte({},float(.02),float(.02)),w=positionWorld,p=w.xz,b=attribute('lit','vec4'),nw=normalWorldGeometry,st=nw.y.oneMinus(),n1=nz(p,31),n2=nz(p,140),n3=nz(p,610),D=length(cameraPosition.sub(w));
  const u=p.x.mul(.71).add(p.y.mul(.71)),v=p.x.mul(.71).sub(p.y.mul(.71)),k=smoothstep(.45,.65,abs(nw.x.mul(.71).add(nw.z.mul(.71))).div(max(.05,length(nw.xz)))),tr=(t,s,q=s)=>mix(texture(t,vec2(u.div(s),w.y.div(q))),texture(t,vec2(v.div(s),w.y.div(q))),k);
  // the wall: grey and ochre patches, dark streaks where water runs, thin beds one above the other
  const a=tr(A.rk_c,64,150).rgb,c=tr(A.rk_c,310,420).rgb,la=dot(a,vec3(.333)),lc=dot(c,vec3(.333)),bed=sin(w.y.mul(.21).add(n2.x.mul(2.4))).mul(.5).add(.5).mul(sin(w.y.mul(.083).add(n3.y.mul(2))).mul(.5).add(.5)),streak=smoothstep(.15,.95,nz(vec2(mix(u,v,k),w.y.mul(.10)),46).x.add(n2.y.mul(.35)));
  let rock=mix(vec3(.47,.445,.41),vec3(.50,.40,.29),smoothstep(.1,1.0,n2.z.mul(.7).add(n1.y.mul(.35))).mul(.55)).mul(la.mul(1.5).add(.42)).mul(lc.mul(1.15).add(.56)).mul(bed.mul(.22).add(.84)).mul(streak.mul(.34).oneMinus());
  const scree=vec3(.40,.385,.36).mul(texture(A.rk_c,p.div(90)).g.mul(.9).add(.62)),e=st.add(n1.x.mul(.035)).add(n2.x.mul(.03));
  const grass=mix(vec3(.105,.125,.040),vec3(.150,.140,.055),n2.y.mul(.5).add(.5).clamp(0,1)).mul(texture(A.ga_c,p.div(210)).g.mul(4).add(.62)),tree=nz(p,23).x.mul(.6).add(nz(p,57).y.mul(.5));
  const wood=smoothstep(.10,.55,n2.x.mul(.55).add(n3.x.mul(.65)).add(smoothstep(.06,.25,st).mul(.9)).sub(.15)).mul(smoothstep(LAKE?1050:330,LAKE?750:190,w.y.add(n2.z.mul(LAKE?120:60)))).mul(smoothstep(LAKE?.56:.44,LAKE?.44:.34,st)),fir=vec3(.017,.030,.015).mul(tree.mul(.55).add(1).max(.35));
  let col=mix(grass,fir,smoothstep(.35,.60,wood.add(tree.mul(.12))));col=mix(col,scree,smoothstep(LAKE?.30:.21,LAKE?.42:.30,e).mul(smoothstep(LAKE?700:60,LAKE?1250:300,w.y.add(n2.x.mul(80)))));col=mix(col,rock,LAKE?smoothstep(.40,.54,e.add(smoothstep(500,1700,w.y).mul(.09))):smoothstep(.31,.41,e));
  const snow=(LAKE?smoothstep(1.25,.85,b.z.add(n1.x.mul(.10)).add(st.mul(.5))):smoothstep(.62,.40,b.z.add(n1.x.mul(.10)).add(st.mul(.5)))).mul(smoothstep(LAKE?1180:560,LAKE?1620:820,w.y.add(n2.y.mul(90)))).mul(smoothstep(LAKE?.72:.52,LAKE?.52:.38,st));col=mix(col,vec3(.80,.83,.88),snow);
  m.colorNode=col.mul(b.z.mul(.75).add(.32)).mul(mix(1,.70,U.wet));m.roughnessNode=float(.95);
  const rn=tr(A.rk_n,64,150).xyz.mul(2).sub(1),ts=tr(A.rk_n,310,420).xyz.mul(2).sub(1),kr=smoothstep(.30,.42,e).mul(1.1),sd=normalize(vec3(nw.z,0,nw.x.negate()));m.normalNode=transformNormalToView(normalize(nw.add(sd.mul(rn.x.mul(.8).add(ts.x).mul(kr))).add(vec3(0,1,0).mul(rn.y.mul(.6).add(ts.y).mul(kr).mul(.7)))));
  if(LAKE)m.positionNode=positionLocal.sub(vec3(0,positionLocal.y.max(0).mul(smoothstep(2200,5200,length(positionLocal.xz)).mul(U.wet).mul(.93)),0));   // low cloud in the rain
  m.receivedShadowNode=null;H.hillLit=mix(b.x,b.y,H.sunK.y);m.aoNode=b.z;m.hillSun=H.hillLit;
  m.colorNode=m.colorNode.mul(mix(float(1),mix(.40,1,H.hillLit),mix(1,0,U.wet)));
  let i=0;for(let q=0;q<16;q++){const n=h[2+q];if(!n)continue;const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);const I=F.subarray(i*3,(i+n)*3);i+=n;g.setIndex(new THREE.BufferAttribute(I,1));const B=new THREE.Box3(),t=new THREE.Vector3();for(let j=0;j<I.length;j+=3)B.expandByPoint(t.fromBufferAttribute(at.position,I[j]));g.boundingBox=B;g.boundingSphere=B.getBoundingSphere(new THREE.Sphere());const o=new THREE.Mesh(g,m);o.name='mountains';o.receiveShadow=false;scene.add(o)}}
