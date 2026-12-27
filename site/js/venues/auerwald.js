// Auerwaldring: 4 km through an old German forest. Tall beeches with bare grey trunks, oaks and spruces, fern and bilberry below them, wooded hills all round. Built by carworld.js (a circuit for cars).
import {vec2,vec3,vec4,float,texture,attribute,varying,mix,smoothstep,normalize,cross,length,floor,fract,sin,abs,uv,time,positionWorld,positionGeometry,cameraPosition,cameraViewMatrix,normalWorld,normalMap,dot} from 'three/tsl';import {uniform} from '../shared.js';
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
let den=null;
export default {id:'auerwald',models:[['fscan','forest_scan.glb']],
  weather:{
    day:{sky:'forest_day_sky.png',u:.603,el:47,I:7.4,c:0xfff1de,exp:.70,env:1.25,haze:[.44,.56,.70],hd:.00042,wet:0,warm:[1.01,1,.985],fx:[1.2,1.24,1.25],lamp:.10,wind:.8},
    gold:{sky:'forest_gold_sky.png',u:.638,el:19,I:10.5,c:0xffb878,exp:.84,env:.95,haze:[.80,.70,.60],hd:.0006,wet:0,warm:[1.03,1,.94],fx:[1.25,.96,.66],lamp:.6,wind:.4},
    rain:{sky:'forest_rain_sky.png',u:.619,el:38,I:.30,c:0xdfe8f2,exp:.80,env:.82,haze:[.52,.57,.61],hd:.0021,wet:1,warm:[.97,1,1.02],fx:[.72,.77,.82],lamp:.85,wind:.9}},
  odds:{day:.5,gold:.2,rain:.3},
  textures:[['gr_c','forest_gr_c.jpg',1,1],['gr_n','gr_n.jpg',0,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1],['lit_c','forest_lit_c.jpg',1,1],['mos_c','forest_mos_c.jpg',1,1],['und','forest_und.webp',1,0],['scan_c','forest_scan_c.jpg',1,0],['scan_n','forest_scan_n.jpg',0,0],['conc_c','dunes_conc_c.jpg',1,1]],
  // height: of the picture; tall: bare trunk, crown high up; wide: crown against height; foot: how dark it is at the ground
  species:{
    auer_bee:{size:1,lum:0.13,hue:[.60,.74,.62],far:true,height:13,tall:1,wide:.40,foot:.62,crown:[5.6,5.6,9.5,25,.32]},
    auer_bed:{size:1,lum:0.115,hue:[.57,.72,.60],far:true,height:10,wide:.50,foot:.60,crown:[5.6,5.6,2,19.6,.32]},
    auer_oak:{size:1,lum:0.088,hue:[.74,.84,.74],far:true,height:11,wide:.55,foot:.60,crown:[6.6,6.6,5,21,.5]},
    forest_spr:{size:1,lum:0.17,fine:.6,hue:[.54,.63,.64],far:true,height:9.7,wide:.28,foot:.5,crown:[3,3,2.5,9.6,.24]},
    forest_sp2:{size:1,lum:0.26,fine:.6,hue:[.33,.41,.38],far:true,height:7.2,wide:.36,foot:.5,crown:[2.8,2.8,.5,7.1,.24]},
    forest_pin:{size:1,lum:0.105,fine:.6,hue:[.62,.86,.84],far:true,height:10.2,tall:1,wide:.30,foot:.6,crown:[3.6,3.6,3,10,.24]},
    forest_bir:{size:1,lum:0.14,fine:.6,hue:[.60,.70,.54],far:true,height:7.8,wide:.30,foot:.7,crown:[2.4,2.4,2,7.6,.12]}},
  shadeLow:.30,shadowDeep:43,
  brands:[['WALDKRONE','#12402b','#f3efe0'],['RHENOL','#0b3c7d','#fff'],['KESTREL','#f4f4f0','#0b3c7d'],['ADLER REIFEN','#111316','#ffd100'],['PULSAR','#ff6a13','#111'],['TALBRUNN','#c8102e','#fff'],['HALDEN','#e9e9e9','#c8102e'],['EICHWERK','#15202b','#f2b90f']],
  look:{kerb:[[.44,.022,.018],[.62,.61,.58]],barrier:[[.44,.022,.02],[.60,.59,.56],[.035,.034,.034],[.035,.034,.034]],seats:[[.03,.085,.29],[.55,.54,.51]],roof:[.30,.32,.33],fascia:['#12402b'],wall:0xd9d8d0,tents:[0x12402b,0xe6e2d3,0x0b3c7d,0xe6e2d3,0x23282a,0xc8102e,0xd9a013],blue:[.030,.085,.30],green:[.045,.20,.09],
    crowd:[[.05,.14,.09],[.03,.06,.20],[.50,.49,.45],[.045,.05,.05],[.24,.26,.26],[.52,.36,.04],[.40,.05,.035],[.10,.17,.13],[.09,.22,.32],[.42,.18,.04],[.55,.54,.50]]},
  ground:{road:[.066,.067,.069],skyline:.30,earth:[.095,.075,.050],gravel:[[1.10,1.02,.90],[.92,.86,.78]],blades:1.15,blade:[.22,.185,.085],
    verge({A,nz},p,d){const n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),fa=smoothstep(16,85,length(cameraPosition.xz.sub(p)).add(cameraPosition.y.mul(1.5)));
      const g=mix(texture(A.gr_c,p.div(2.1)).rgb.mul(.58).add(texture(A.gr_c,vec2(p.y.negate(),p.x).div(5.3)).rgb.mul(.42)).mul(vec3(.27,.40,.33)),vec3(.088,.096,.035),fa),l=dot(g,vec3(.3,.6,.1));
      const damp=smoothstep(-.6,.9,n.x.mul(.6).add(n5.y.mul(.55)).add(n2.x.mul(.25))),dry=smoothstep(.35,1.25,n5.x.mul(.7).add(n2.y.mul(.55)).add(n3.y.mul(.25)));
      return mix(mix(g.mul(vec3(.92,.98,.80)),g.mul(vec3(.62,.90,.66)),damp),vec3(l.mul(1.55),l.mul(1.28),l.mul(.72)),dry.mul(.55)).mul(n3.z.mul(.10).add(n2.z.mul(.06)).add(1))},
    land({A,nz},p,d,wood){const n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),D=length(cameraPosition.xz.sub(p)).add(cameraPosition.y.mul(1.5)),fa=smoothstep(20,95,D);
      const two=(t,s1,s2,k,mean)=>mix(texture(t,p.div(s1)).rgb.mul(.58).add(texture(t,vec2(p.y.negate(),p.x).div(s2)).rgb.mul(.42)).mul(k),vec3(...mean),fa);
      const g=two(A.gr_c,2.1,5.3,vec3(.27,.40,.33),[.088,.096,.035]),mo=two(A.mos_c,2.3,5.9,vec3(.27,.44,.44),[.081,.079,.024]),li=two(A.lit_c,2.9,6.7,vec3(.50,.50,.52),[.105,.070,.036]),l=dot(g,vec3(.3,.6,.1));
      const lawn=mix(g.mul(vec3(.70,.92,.70)),vec3(l.mul(1.5),l.mul(1.25),l.mul(.70)),smoothstep(.0,1.2,n5.x.mul(.7).add(n2.y.mul(.55)).add(n3.y.mul(.25))).mul(.6));
      // last year's beech leaves, moss on the damp side, light patches where the crowns are open
      const fl=mix(li.mul(vec3(1.02,.90,.80)),mo.mul(vec3(.74,.90,.70)),smoothstep(.0,.9,n2.x.mul(.8).add(n5.x.mul(.6)).add(n3.z.mul(.3))).mul(.75)).mul(smoothstep(.1,1.1,n2.y.mul(.6).add(n5.y.mul(.7))).mul(.75).add(.62));
      const near=mix(lawn,fl.mul(mix(1,.72,wood)),smoothstep(.22,.62,wood.add(n2.z.mul(.17)).add(n3.y.mul(.10))));
      // from afar the woods are crowns, broken by meadows
      const w=nz(p,170),t=nz(p,37),far=mix(vec3(.034,.052,.018).mul(t.y.mul(.25).add(n5.z.mul(.25)).add(1)),mix(vec3(.11,.11,.040),vec3(.075,.095,.030),t.y.mul(.5).add(.5).clamp(0,1)),smoothstep(.30,.10,wood));
      return mix(near,far,smoothstep(130,170,d).max(smoothstep(140,260,cameraPosition.y).mul(0)))}},
  far(x,z,y){const e=Math.max(-790-x,x-1100,-300-z,z-600,0);if(e<=0)return y;const k=ss(e,0,900);return y+k*(70+46*Math.sin(x*.0021+z*.0013+1)+28*Math.sin(z*.0043-x*.0017))},
  woods(H){const{T,HALF}=H,X=T.X,Z=T.Z,N=T.N;
    const inside=(x,z)=>{let c=false;for(let i=0,j=N-3;i<N;j=i,i+=3)if((Z[i]>z)!==(Z[j]>z)&&x<(X[j]-X[i])*(z-Z[i])/(Z[j]-Z[i]||1e-9)+X[i])c=!c;return c};H.inside=inside;H.keep=[];
    // the wood begins behind the service road; clearings at the stands, around the pits and here and there in the forest
    den=(x,z)=>{const d=T.dist(x,z);if(d<32.5)return 0;if(x>-236&&x<240&&z>-178&&z<-50)return 0;if(x>-150&&x<135&&z>-60&&z<22)return 0;let k=ss(d,32.5,36);
      for(const q of H.keep)k*=ss(Math.hypot(x-q[0],z-q[1])*(1+.20*Math.sin(Math.atan2(z-q[1],x-q[0])*3+q[0])+.10*Math.sin(x*.21+1)*Math.sin(z*.17)),q[2]*.75,q[2]*1.25);
      const n=Math.sin(x*.0135+3)*Math.cos(z*.0165+1)+.6*Math.sin(x*.0062-z*.0079+.7),q=Math.sin(x*.053+z*.021+1)*Math.sin(z*.061-x*.014);if(d>48)k*=1-.95*ss(n,.82,1.05);k*=1-.8*ss(q,.62,.92);return k};
    return den},
  scatter(H){const{R,T,put,box0:[x0,x1,z0,z1]}=H,big=(x,z)=>.55+.45*Math.sin(x*.017-z*.021+2);
    const plant=(a,b,d,st)=>{const n=Math.sin(a*.0105+b*.0135)+.55*Math.sin(a*.027-b*.019+1),q=R(),edge=d<40;   // stands: beech on most of it, spruce in blocks, oaks and pines between
      const sp=n>.72?.80:n>.45?.35:.08,oak=n<-.7?.50:.10;let k,s;
      if(q<sp){k=R()<(d<55?.88:.6)?'forest_spr':'forest_sp2';s=1.05+R()*.65}else if(q<sp+(1-sp)*oak){k='auer_oak';s=.80+R()*.36}else if(q<sp+(1-sp)*(oak+.05)){k='forest_pin';s=1.05+R()*.45}else if(edge&&R()<.10){k='forest_bir';s=.95+R()*.5}else{k=edge&&R()<.42?'auer_bed':'auer_bee';s=(.72+R()*R()*.42)*(.88+.22*big(a,b))}
      const p=put(k,a,b,s,2*(.95+R()*.12));p.t=Math.max(0,Math.min(1,.5+.22*n+(R()-.5)*.9));
      if(R()<(edge?.55:.16)){const y=put(R()<.55?'auer_bed':'forest_sp2',a+(R()-.5)*5,b+(R()-.5)*5,.16+R()*R()*.36,1.7+R()*.4);y.t=.3+R()*.7}};
    const grid=(st,f)=>{for(let x=x0-170;x<x1+170;x+=st)for(let z=z0-170;z<z1+170;z+=st){const a=x+(R()-.5)*st*.95,b=z+(R()-.5)*st*.95,d=T.dist(a,b);if(!f(d,a,b)||R()>den(a,b)*.97)continue;plant(a,b,d,st)}};
    grid(6.4,d=>d<62);grid(9,d=>d>=62&&d<120);grid(15,d=>d>=120);
    // single trees in the clearings and along the hills
    for(let r=0;r<5200;r++){const t=R()*6.283,e=Math.pow(R(),.7)*1500,x=(x0+x1)/2+Math.cos(t)*(1090+e),z=(z0+z1)/2+Math.sin(t)*(600+e);if(R()>den(x,z)+.03)continue;const k=R()<.35?'forest_spr':R()<.75?'auer_bed':'auer_oak';put(k,x,z,(1.0+R()*.5)*(1+e/1500*.9),2)}},
  landmarks(H){const{THREE,A,U,R,T,h,nz,geo,matte,add,shadeOf,placed}=H,V3=THREE.Vector3,free=(x,z)=>T.dist(x,z)>31.6&&den(x,z)>.02&&!(x>-232&&x<236&&z>-176&&z<-55);
    // undergrowth: fern, bilberry, grass tufts, saplings as crossed cut-outs
    {const a=[],b=[],one=(x,z,cell,s,l=1)=>{a.push(x,h(x,z)-.05*s,z,s);b.push(R()*3.14,cell,R(),l*(.62+.38*(1-den(x,z))))};
      for(let i=0;i<60000&&a.length<9500*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=31.8+R()*R()*26,x=T.X[j]+T.TZ[j]*d*s+(R()-.5)*3,z=T.Z[j]-T.TX[j]*d*s+(R()-.5)*3;if(!free(x,z))continue;const n=Math.sin(x*.19+1)*Math.cos(z*.23)+.5*Math.sin(x*.41-z*.37),q=R();let cell,sz;if(q<.05){cell=6;sz=1.2+R()*2.4}else if(q<.13){cell=5;sz=.8+R()*.7}else if(n>.25){cell=R()<.6?0:1;sz=.8+R()*.8}else if(n<-.4&&q<.7){cell=3;sz=.6+R()*.6}else{cell=4;sz=.45+R()*.5}one(x,z,cell,sz)}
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
      for(let i=0;i<34;i++){const q=spot(34,46);if(q)lay('rock_moss_set_02',...q,.4+R()*.7,.3,.5)}for(let i=0;i<30;i++){const q=spot(33,46);if(q)lay(R()<.5?'tree_stump_01':'tree_stump_02',...q,.42+R()*.25,.06,.1)}for(let i=0;i<34;i++){const q=spot(35,50);if(q)lay(R()<.5?'dead_tree_trunk':'dead_tree_trunk_02',...q,2+R()*1.6,.12,.08)}
      if(P.length){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));const m=matte({},U.wet.mul(.5).add(.10),U.wet.mul(.7).add(.3)),w0=positionWorld,n=nz(w0.xz,1.7),moss=smoothstep(.55,.95,normalWorld.y.add(n.y.mul(.25)).add(n.x.mul(.15)));
      m.colorNode=mix(texture(A.scan_c,uv()).rgb.mul(vec3(.92,.95,.92)),texture(A.mos_c,w0.xz.div(1.4)).rgb.mul(vec3(.22,.42,.40)),moss.mul(.45)).mul(mix(1,.55,U.wet)).mul(shadeOf(w0.xz));m.normalNode=normalMap(texture(A.scan_n,uv()),vec2(.9));m.roughnessNode=mix(float(.9),mix(.42,.8,moss),U.wet);add(q,m,false,true).name='scans'}}
    // light standing in the air between the trunks, mist when it rains
    const quad=list=>{const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));q.setIndex([0,1,2,1,3,2]);q.instanceCount=list.length/4;q.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(list),4));q.boundingSphere=new THREE.Sphere(new V3(),2000);return q};
    H.amt=uniform(0);H.fog=uniform(0);
    {const l=[];for(let i=0;i<9000&&l.length<260*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=33+R()*22,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(!free(x,z)||den(x,z)<.4)continue;l.push(x,h(x,z)-.3,z,.45+R())}
      const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}),ia=attribute('ia','vec4'),q=positionGeometry,L=U.sun,to=cameraPosition.sub(ia.xyz),sd=normalize(cross(L,to)),len=float(18).add(ia.w.mul(12));m.positionNode=ia.xyz.add(L.mul(q.y.mul(len))).add(sd.mul(q.x.mul(ia.w.mul(2).add(.6))));const P=varying(m.positionNode),vd=P.sub(cameraPosition),dl=length(vd),f=dot(vd.div(dl),L).max(0),t=uv();
      m.colorNode=vec3(1,.84,.60).mul(H.amt).mul(f.pow(3).mul(.9).add(.06)).mul(smoothstep(0,.5,t.x).mul(smoothstep(1,.5,t.x)).pow(1.5)).mul(smoothstep(0,.12,t.y)).mul(smoothstep(1,.35,t.y)).mul(smoothstep(8,26,dl)).mul(smoothstep(300,140,dl));m.opacityNode=float(1);const o=H.shafts=add(quad(l),m,false,false);o.frustumCulled=false;o.renderOrder=2;o.name='light shafts'}
    {const l=[];for(let i=0;i<9000&&l.length<240*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=36+R()*40,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(!free(x,z))continue;l.push(x,h(x,z)-.8,z,.7+R())}
      const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}),ia=attribute('ia','vec4'),q=positionGeometry,dr=normalize(cameraPosition.xz.sub(ia.xz));m.positionNode=ia.xyz.add(vec3(dr.y,0,dr.x.negate()).mul(q.x.mul(ia.w.mul(20).add(12)).add(sin(time.mul(.05).add(ia.x)).mul(2)))).add(vec3(0,q.y.mul(ia.w.mul(6).add(3.5)),0));
      const t=uv(),s=varying(ia.x.mul(.137).add(ia.z.mul(.071))),n=texture(A.nz,vec2(t.x.mul(.23).add(s).add(time.mul(.004)),t.y.mul(.10).add(s.mul(.7)))).rgb,d=length(varying(vec3(ia.xyz)).sub(cameraPosition));m.colorNode=U.hazeCol.mul(1.06);m.opacityNode=smoothstep(0,.32,t.x).mul(smoothstep(1,.68,t.x)).mul(smoothstep(0,.28,t.y)).mul(smoothstep(1,.35,t.y)).mul(smoothstep(.25,.72,n.x.mul(.65).add(n.y.mul(.35)))).mul(H.fog).mul(smoothstep(14,34,d));const o=H.mist=add(quad(l),m,false,false);o.frustumCulled=false;o.renderOrder=3;o.name='mist'}},
  setWeather(H,w){if(!H.amt)return;H.amt.value=w==='gold'?.30:w==='day'?.09:0;H.fog.value=w==='rain'?.42:w==='gold'?.05:0;H.shafts.visible=H.amt.value>0;H.mist.visible=H.fog.value>0}};
