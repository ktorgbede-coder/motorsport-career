// Autodromo di Castelnuovo: 4.26 km in the wine hills, wrapped round an old town on its rock. The long curve below the walls is banked at 24 degrees and still has its old concrete. Built by carworld.js.
// castel_land.js: heights; castel_fields.js: parcels of vines, olives, stubble; castel_town.js: town, castle, farms, roads.
import {vec2,vec3,vec4,float,texture,attribute,varying,mix,smoothstep,normalize,length,floor,fract,sin,cos,abs,uv,time,positionWorld,positionGeometry,cameraPosition,cameraViewMatrix,normalWorldGeometry,atan,asin,step,min,max,fwidth,dot} from 'three/tsl';import {uniform} from '../shared.js';
import {castelSite} from './castel_site.js';import {castelTown,castelTrees,KEEP,LANES,laneD} from './castel_town.js';import {HILL,HILLR,hillT} from './castel_land.js';
import {parcel,worked,maps,setTrack,dT,SEED,ROW,PX,PZ,X0,Z0,GX,GZ} from './castel_fields.js';
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const out=(x,z)=>Math.max(-760-x,x-1150,-330-z,z-1010,0);
let den=null,FM=null;
export default {id:'castel',view:9000,hillsOut:4300,models:[],
  weather:{
    day:{sky:'castel_day_sky.png',u:.06,el:29.1,I:8.6,c:0xffe9cb,exp:.66,env:1.06,haze:[.56,.67,.82],hd:.00009,wet:0,warm:[1.02,1,.97],fx:[1.3,1.24,1.12],lamp:.04,wind:.7},
    gold:{sky:'castel_gold_sky.png',u:.93,el:11.4,I:10,c:0xffb87c,exp:.80,env:.92,haze:[.90,.72,.56],hd:.00020,wet:0,warm:[1.04,1,.92],fx:[1.25,.96,.66],lamp:.7,wind:.4},
    rain:{sky:'serra_rain_sky.png',u:.6,el:36,I:.32,c:0xdfe8f2,exp:.80,env:.84,haze:[.43,.46,.49],hd:.00062,wet:1,warm:[.98,1,1.01],fx:[.72,.77,.82],lamp:.85,wind:1.2}},
  odds:{day:.55,gold:.21,rain:.24},
  textures:[['gr_c','forest_gr_c.jpg',1,1],['gr_n','gr_n.jpg',0,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1],['und','forest_und.webp',1,0],['conc_c','dunes_conc_c.jpg',1,1],['kcon','kings_con.jpg',0,1],['me_c','serra_me_c.jpg',1,1],['dry_c','coast_dry_c.jpg',1,1],
    ['vin_c','castel_vine.webp',1,1],['vin_n','castel_vine_n.jpg',0,1],['wall_c','coast_wall_c.jpg',1,1],['ct_rub','castel_rub_c.jpg',1,1],['ct_rub_n','castel_rub_n.jpg',0,1],['ct_ash','castel_ash_c.jpg',1,1],['ct_ash_n','castel_ash_n.jpg',0,1],['ct_pla','castel_pla_c.jpg',1,1],['ct_roof','coast_roof_c.jpg',1,1],['ct_roof_n','castel_roof_n.jpg',0,1],['ct_pave','castel_pave_c.jpg',1,1],['sky_day','castel_sky_day.jpg',0,1],['sky_gold','castel_sky_gold.jpg',0,1]],
  // height: of the picture; tall: bare trunk, crown high up; wide: crown against height; foot: how dark it is at the ground
  species:{
    castel_cyp:{size:1,lum:0.105,hue:[.80,.90,.70],far:true,height:3.5,wide:.7,foot:.75,crown:[1.2,1.2,.6,13.5,.35]},
    castel_oli:{size:1,lum:0.17,hue:[1.04,1.10,.88],far:true,height:6.4,wide:.86,foot:.65,crown:[2.7,2.7,1.7,5.8,.25]},
    kings_oak:{size:1,lum:0.095,hue:[.74,.82,.62],far:true,height:16.5,wide:.86,foot:.60,crown:[7,7,3.5,16,.4]},
    coast_pin:{size:1,lum:0.13,hue:[.74,.86,.62],far:true,height:18,wide:.8,tall:1,foot:.8,crown:[7,7,8.5,14,.35]},
    kings_hdg:{size:1,lum:0.11,hue:[.84,.86,.62],far:true,height:6.8,wide:1.4,foot:.55,crown:[3,1.6,0,2.6,.3]}},
  shadeLow:.30,shadowDeep:60,
  brands:[['CASTELNUOVO','#8e1b2f','#f3efe0'],['CANTINE ROVERO','#4a0f22','#e9d9a8'],['KESTREL','#f4f4f0','#0b3c7d'],['ARKOS TYRES','#111316','#ffd100'],['PULSAR','#ff6a13','#111'],['TERRAVIVA','#e9e3d2','#1e6b3a'],['HALDEN','#e9e9e9','#c8102e'],['MONTEFERRO','#8e1b2f','#f3efe0']],
  look:{kerb:[[.44,.022,.018],[.62,.61,.58]],barrier:[[.44,.022,.02],[.60,.59,.56],[.035,.034,.034],[.035,.034,.034]],seats:[[.33,.03,.05],[.55,.54,.51]],roof:[.33,.31,.28],fascia:['#8e1b2f'],wall:0xe0d6bd,trim:[[.24,.018,.035],[.17,.014,.026]],words:{screen:'CASTELNUOVO',dark:'#4a0f22',tyres:'ARKOS TYRES'},tents:[0x8e1b2f,0xe9e3d2,0x1e6b3a,0xe9e3d2,0x4a0f22,0xd9a013],blue:[.030,.085,.30],green:[.045,.20,.09],
    crowd:[[.50,.49,.45],[.40,.05,.035],[.03,.06,.20],[.045,.05,.05],[.52,.36,.04],[.42,.18,.04],[.55,.54,.50],[.09,.22,.32],[.10,.17,.13],[.30,.24,.16]]},
  ground:{road:[.066,.065,.064],skyline:.05,earth:[.19,.145,.095],gravel:[[1.28,1.18,1.0],[1.08,.98,.82]],blades:.9,blade:[.30,.26,.115],
    // dry grass of late summer, greener where it is watered
    verge({A,nz},p,d){const n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),fa=smoothstep(16,85,length(cameraPosition.xz.sub(p)).add(cameraPosition.y.sub(positionWorld.y).max(0).mul(1.5)));
      const g=mix(texture(A.gr_c,p.div(2.1)).rgb.mul(.58).add(texture(A.gr_c,vec2(p.y.negate(),p.x).div(5.3)).rgb.mul(.42)).mul(vec3(.36,.46,.28)),vec3(.112,.118,.034),fa),l=dot(g,vec3(.3,.6,.1));
      const dry=smoothstep(-.35,.95,n5.x.mul(.7).add(n2.y.mul(.55)).add(n3.y.mul(.25)).add(n.z.mul(.4)));
      const c=mix(g.mul(vec3(.95,.96,.76)),vec3(l.mul(2.05),l.mul(1.62),l.mul(.80)),dry.mul(.80)).mul(n3.z.mul(.10).add(n2.z.mul(.06)).add(1));
      return mix(c,vec3(.20,.155,.10).mul(n3.x.mul(.16).add(1)),smoothstep(.75,1.25,n2.x.mul(.7).add(n5.z.mul(.6)).add(n3.y.mul(.3))).mul(.55))},
    land(H,p,d,wood){const{A,nz,U}=H,n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),D=length(cameraPosition.sub(positionWorld)),fa=smoothstep(20,95,D),px=max(fwidth(p.x),fwidth(p.y)).max(.004),st=normalWorldGeometry.y.oneMinus();
      const g=mix(texture(A.gr_c,p.div(2.1)).rgb.mul(.58).add(texture(A.gr_c,vec2(p.y.negate(),p.x).div(5.3)).rgb.mul(.42)).mul(vec3(.36,.46,.28)),vec3(.112,.118,.034),fa),l=dot(g,vec3(.3,.6,.1));
      const dry=smoothstep(-.35,.95,n5.x.mul(.7).add(n2.y.mul(.55)).add(n.z.mul(.5))),grass=mix(g.mul(vec3(.95,.98,.74)),vec3(l.mul(2.0),l.mul(1.62),l.mul(.80)),dry.mul(.75)).mul(n3.z.mul(.10).add(1));
      const soil=mix(texture(A.dry_c,p.div(3.7)).rgb.mul(vec3(.72,.56,.42)),vec3(.215,.155,.098),fa.mul(.8)).mul(n2.x.mul(.10).add(n5.y.mul(.10)).add(1));
      // parcels
      const q=p.sub(vec2(X0,Z0)).div(vec2(PX,PZ)),a=texture(FM[0],q).level(0),b=texture(FM[1],q).level(0),inm=step(abs(q.x.sub(.5)),.499).mul(step(abs(q.y.sub(.5)),.499)),wk=mix(float(1),b.g,inm),k=floor(a.r.mul(255).div(40)),th=a.g.mul(255/250*Math.PI),t=a.b;
      const e=b.r.mul(255/8),cr=p.x.mul(sin(th)).sub(p.y.mul(cos(th))),f=abs(fract(cr.div(ROW).add(.5)).sub(.5)).mul(ROW);   // metres from the nearest row of vines
      const blur=smoothstep(.45,1.5,px),far=mix(float(1),smoothstep(415,430,b.b.mul(510)),inm);
      // between the rows: every second lane in grass, the others hoed
      const alt=step(.5,fract(floor(cr.div(ROW)).mul(.5))),under=smoothstep(.55,.25,f),floorC=mix(mix(soil,grass.mul(.92),alt.mul(.85).mul(t.mul(.5).add(.5))),soil.mul(.72),under.mul(.8));
      // far away the rows are drawn, with their shade beside them
      const leaf=mix(vec3(.062,.088,.022),mix(vec3(.150,.120,.026),vec3(.150,.058,.024),smoothstep(.35,.8,t)),step(.5,k)).mul(n2.y.mul(.14).add(n5.x.mul(.10)).add(n3.x.mul(.12)).add(1)).mul(t.mul(.35).add(.85));
      const row=mix(smoothstep(.62,.42,f),float(.42),blur),sh=mix(smoothstep(1.35,.9,f),float(.60),blur).mul(.42),vine=mix(floorC,mix(floorC.mul(sh.oneMinus()),leaf,row),far.max(smoothstep(500,800,D)));
      const olive=mix(soil,grass,smoothstep(-.3,.6,n2.x.add(n3.y.mul(.4))).mul(.7)),wv=nz(vec2(p.x.add(time.mul(3)),p.y),37).x;
      const stub=vec3(.36,.275,.135).mul(sin(cr.mul(6.2832/.9)).mul(smoothstep(.35,.1,px)).mul(.08).add(n2.x.mul(.07)).add(n5.x.mul(.06)).add(t.mul(.25)).add(.88)),mead=mix(texture(A.me_c,p.div(19)).rgb.mul(vec3(.95,.98,.58)),grass,.35).mul(wv.mul(.06).add(1));
      let c=mix(vine,olive,step(1.5,k));c=mix(c,stub,step(2.5,k));c=mix(c,mead,step(3.5,k));
      // headlands: grass and a cart track along the borders
      const hd=smoothstep(4.6,3.6,e.add(n3.x.mul(.3))),cart=smoothstep(.55,.25,abs(abs(e.sub(1.9)).sub(.75)).add(n3.y.mul(.15)));c=mix(c,mix(grass,vec3(.30,.245,.17),cart.mul(.75).mul(step(.35,t))),hd);
      c=mix(grass,c,wk);
      c=mix(c,vec3(.030,.036,.016).mul(n3.x.mul(.25).add(n2.x.mul(.2)).add(1)),smoothstep(.35,.7,wood).mul(mix(.75,1,smoothstep(300,900,D))));
      // white gravel roads with two worn tracks
      let ld=float(1e4);for(const q of LANES)for(let i=1;i<q.length;i++){const[a,b]=q[i-1],[c1,d1]=q[i],u=c1-a,v=d1-b,r=p.sub(vec2(a,b)),t=r.x.mul(u).add(r.y.mul(v)).div(u*u+v*v).clamp(0,1);ld=min(ld,length(r.sub(vec2(u,v).mul(t))))}
      const lane=float(2.5).add(n3.x.mul(.22)).add(n2.y.mul(.18)).sub(ld).div(px.max(.12)).add(.5).clamp(0,1),rc=mix(texture(A.grv_c,p.div(1.5)).rgb.mul(vec3(1.02,.92,.76)),vec3(.44,.385,.295),fa).mul(smoothstep(.5,.15,abs(abs(ld).sub(.85))).mul(.16).add(.92));
      c=mix(c,vec3(.24,.195,.12),smoothstep(4,2.6,ld.add(n3.y.mul(.4))).mul(.6));c=mix(c,rc,lane);
      // the rock of the town hill shows where it is steep
      const w=positionWorld,rk=mix(texture(A.wall_c,vec2(p.x.add(p.y).div(5.1),w.y.div(4.2))).rgb,texture(A.wall_c,vec2(p.x.sub(p.y).div(9.7),w.y.div(8.3))).rgb,.45).mul(vec3(.95,.86,.70));
      return mix(c,rk,smoothstep(.17,.27,st.add(n3.x.mul(.025)).add(n2.x.mul(.03))).mul(smoothstep(HILLR+15,HILLR-10,length(p.sub(vec2(...HILL))))))}},
  // old concrete on the banking: slabs with tar joints, cracks, patches, black lines of rubber, the rest of the old paint
  tar(H,p,k,rub,col){const c=concrete(H,p,k.y,k.x,col);return mix(col,mix(c.col,vec3(.040,.038,.035),rub.mul(.80).clamp(0,.9)),c.on)},
  // no water stands on the slope
  level(H,k){const b=(H.T.info.bankAt||[0,0]).map(i=>i*H.T.ds);return max(step(k.y,b[0]-20),step(b[1]+20,k.y))},
  // the strip outside the white line, up to the rail
  strew(H,p,d,c){const b=attribute('vb','vec4').x,a=attribute('va','vec4').y,q=concrete(H,p,b,d,H.asphalt(p,23));return mix(c,q.col.mul(.82),q.on.mul(step(d,a)))},
  far(x,z,y){const e=out(x,z);if(e<=0)return y;const k=ss(e,0,700),g=ss(e,350,2600),r=(a,b)=>1-Math.abs(Math.sin(a)*Math.cos(b));
    return y+k*(16+15*Math.sin(x*.0034+z*.0016+.6)*Math.cos(z*.0031-x*.0009)+7*Math.sin(x*.0079-z*.0062+1.3))+g*(46+150*Math.pow(r(x*.00105+.4,z*.0009+.9),1.8)*(z>0?1.25:.85)+20*Math.sin(x*.0041+z*.0023))},
  woods(H){const{T}=H,X=T.X,Z=T.Z,N=T.N;setTrack(T);FM=maps(H.THREE);
    H.inside=(x,z)=>{let c=false;for(let i=0,j=N-3;i<N;j=i,i+=3)if((Z[i]>z)!==(Z[j]>z)&&x<(X[j]-X[i])*(z-Z[i])/(Z[j]-Z[i]||1e-9)+X[i])c=!c;return c};H.keep=KEEP;
    // small oak woods in the folds of the land, larger ones on the ridges
    den=(x,z)=>{const n=Math.sin(x*.0061+2.1)*Math.cos(z*.0072+.6)+.55*Math.sin(x*.0123-z*.0097+1.9)+.22*Math.sin(x*.031+z*.027),e=out(x,z);if(n<.5)return 0;if(!worked(x,z)||e<=0&&T.dist(x,z)<75)return 0;return ss(n+.28*ss(e,300,2600),.86,1.0)};
    return den},
  scatter(H){castelTrees(H);const{R,T,put,box0:[x0,x1,z0,z1]}=H,rn=(a,b)=>a+(b-a)*R();
    const tree=(k,x,z,s,w)=>{const p=put(k,x,z,s,w??rn(.92,1.08));p.t=R();return p},cyp=(x,z,s=1)=>tree('castel_cyp',x,z,s*rn(.70,1.05),4*rn(.92,1.30)),cx=(x0+x1)/2,cz=(z0+z1)/2;
    // woods
    const wood=(st,f)=>{for(let x=cx-3600;x<cx+3600;x+=st)for(let z=cz-3300;z<cz+3300;z+=st){const a=x+(R()-.5)*st,b=z+(R()-.5)*st,d=Math.hypot(a-cx,b-cz);if(!f(d))continue;const v=den(a,b);if(R()>v)continue;const q=R();if(q<.80)tree('kings_oak',a,b,rn(.55,.95));else if(q<.9)cyp(a,b,.9);else tree('coast_pin',a,b,rn(.7,1));if(v<.8&&R()<.6)tree('kings_hdg',a+rn(-5,5),b+rn(-5,5),rn(.6,1.1),rn(.45,.6))}};
    wood(10.5,d=>d<1100);wood(19,d=>d>=1100&&d<3300);
    // olives in their squares
    for(const s of SEED)if(s.k===2)for(const[ox,oz]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]){const sx=X0+s.x+ox*PX,sz=Z0+s.z+oz*PZ,far=Math.hypot(sx-cx,sz-cz);if(far>2300)continue;const st=far<950?7.2:13,th=s.th/250*Math.PI,c=Math.cos(th),n=Math.sin(th);for(let a=-115;a<115;a+=st)for(let b=-115;b<115;b+=st){const x=sx+a*c+b*n+rn(-.5,.5),z=sz+a*n-b*c+rn(-.5,.5),p=parcel(x,z);if(p.s!==s||p.e<6||!worked(x,z)||R()<.05||den(x,z)>.3)continue;tree('castel_oli',x,z,rn(.62,1.0)*(st>8?1.35:1),rn(.9,1.12))}}
    // cypresses beside the white roads, in pairs and rows; hedges and oaks on some borders
    for(const L of LANES)for(let i=1;i<L.length;i++){const[a,b]=L[i-1],[c,d]=L[i],l=Math.hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l;for(let t=0;t<l;t+=7.5)for(const s of[-1,1]){const x=a+u*t-v*4.6*s,z=b+v*t+u*4.6*s;if(Math.sin((a+t*u)*.011+b*.01+s)<-.25||T.dist(x,z)<36||laneD(x,z)<3.6||KEEP.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]*.8))continue;cyp(x,z,.95)}}
    for(let i=0;i<52000;i++){const r=Math.sqrt(R())*2600,a=R()*6.283,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,p=parcel(x,z);if(p.e>3.2||p.s.i%3===0||!worked(x,z)||x>-340&&x<330&&z>-60&&z<12)continue;const q=(p.s.i*7)%10;if(q<4){if(R()<.6)tree('kings_hdg',x,z,rn(.4,.9),rn(.45,.6))}else if(q<6){if(R()<.35)cyp(x,z)}else if(R()<.10)tree(R()<.7?'kings_oak':'coast_pin',x,z,rn(.5,.85))}
    // umbrella pines behind the paddock and along the way in, cypresses in groups at the circuit
    for(let i=0;i<46;i++){const x=-330+i*15+rn(-3,3),z=-232+rn(-9,9)-Math.abs(x)*.03;if(T.dist(x,z)>45&&laneD(x,z)>5)tree('coast_pin',x,z,rn(.75,1.08))}
    for(let i=0;i<900;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=rn(37,44),x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(T.dist(x,z)<36.5||Math.sin(j*.021+s*2)<.45||x>-340&&x<330&&z<12||Math.abs(T.BANK[j])>.1)continue;const q=R();if(q<.35)cyp(x,z,.9);else if(q<.55)tree('castel_oli',x,z,rn(.6,.9));else if(q<.8)tree('kings_hdg',x,z,rn(.35,.7),rn(.45,.6));else if(q<.87)tree('coast_pin',x,z,rn(.7,1))}
    for(let i=0;i<260;i++){const s=rn(860,1600),d=rn(63,82),q=T.pos(s,0,{}),x=q.x+Math.cos(q.h)*d,z=q.z-Math.sin(q.h)*d;if(T.dist(x,z)<61||laneD(x,z)<5||Math.sin(s*.02+1)<-.35)continue;const k=R();tree(k<.45?'coast_pin':k<.75?'castel_cyp':'kings_oak',x,z,rn(.7,1.05),k>=.45&&k<.75?4*rn(.95,1.3):undefined)}},
  landmarks(H){const{THREE,A,U,R,T,h,nz,geo,matte,add,shadeOf,scene}=H,V3=THREE.Vector3;
    {for(const k of['sky_day','sky_gold']){const t=A[k];t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}
      const d=normalize(normalWorldGeometry),u=atan(d.z,d.x).div(6.2831853).add(.5),el=asin(d.y.clamp(-1,1)),e=H.skyT=texture(A.sky_day,vec2(u,el.div(Math.PI).add(.5))).level(0),b=H.skyB=texture(A.sky_day,vec2(u,el.mul(180/Math.PI).add(3).div(63).clamp(.002,.998))).level(0),q=b.rgb.mul(b.rgb),x=q.div(q.oneMinus().max(.004));H.skyK=uniform(1);
      H.skyNode=vec4(mix(e.rgb,x,smoothstep(58,50,el.mul(180/Math.PI)).mul(H.skyK)),1)}
    castelTown(H,{den,worked});castelSite(H);vines(H);
    // dry grass, thistles and seed heads behind the fence
    {const a=[],b=[],one=(x,z,cell,s,l=1)=>{a.push(x,h(x,z)-.04*s,z,s);b.push(R()*3.14,cell,R(),l)};
      for(let i=0;i<60000&&a.length<11000*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=31.8+R()*R()*30,x=T.X[j]+T.TZ[j]*d*s+(R()-.5)*3,z=T.Z[j]-T.TX[j]*d*s+(R()-.5)*3,e=T.dist(x,z);if(e<31.8||x>-250&&x<250&&z>-215&&z<-55||laneD(x,z)<3)continue;if(e>41&&worked(x,z)&&parcel(x,z).e>4)continue;const n=Math.sin(x*.11+1)*Math.cos(z*.13)+.5*Math.sin(x*.31-z*.27),q=R();if(n<-.5&&q<.6)continue;one(x,z,q<.90?3:q<.96?4:5,.40+R()*.5+(n>.4?.15:0))}
      const q=new THREE.InstancedBufferGeometry(),pos=[],u=[],id=[];for(let k=0;k<2;k++){const o=k*4;for(const[e,f]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){pos.push(k?0:e,f,k?e:0);u.push(e+.5,f)}id.push(o,o+1,o+2,o+1,o+3,o+2)}
      q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setIndex(id);q.instanceCount=a.length/4;q.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(a),4));q.setAttribute('ib',new THREE.InstancedBufferAttribute(new Float32Array(b),4));q.boundingSphere=new THREE.Sphere(new V3(),2000);
      const m=matte({alphaTest:.36,side:THREE.DoubleSide},U.wet.mul(.10).add(.02),float(.05)),ia=attribute('ia','vec4'),ib=attribute('ib','vec4'),g0=positionGeometry,cs=ib.x.cos(),sn=ib.x.sin(),cell=varying(ib.y),k=floor(cell.add(.5)),t=varying(ib.z),lum=varying(ib.w),sway=sin(time.mul(1.9).add(ia.x).add(ia.z.mul(.7))).mul(.03).mul(U.wind).mul(g0.y).mul(g0.y).mul(ia.w);
      m.positionNode=ia.xyz.add(vec3(g0.x.mul(cs).add(g0.z.mul(sn)),g0.y,g0.z.mul(cs).sub(g0.x.mul(sn))).mul(ia.w)).add(vec3(sway,0,sway));
      const row=floor(k.div(4)),tx=texture(A.und,vec2(uv().x.clamp(.01,.99).add(k.sub(row.mul(4))).div(4),uv().y.clamp(.01,.985).add(float(1).sub(row)).div(2))),lm=dot(tx.rgb,vec3(.3,.6,.1));
      m.colorNode=vec4(mix(tx.rgb.mul(vec3(.80,.84,.42)),vec3(lm).mul(vec3(1.75,1.42,.76)),t.mul(.6).add(.3)).mul(mix(.62,1.12,uv().y)).mul(lum).mul(mix(1,.70,U.wet)).mul(shadeOf(positionWorld.xz)),tx.a.mul(smoothstep(20,120,length(cameraPosition.sub(positionWorld))).mul(.8).add(1)));m.roughnessNode=mix(float(.9),.6,U.wet);m.normalNode=cameraViewMatrix.transformDirection(normalize(vec3(0,1,0).add(U.sun.mul(.5))));
      const o=add(q,m,false,true);o.frustumCulled=false;o.name='undergrowth'}},
  update(H,dt){},
  setWeather(H,w){if(!H.skyNode)return;const bg=H.scene.background;H.skyT.value=bg;H.skyB.value=H.A[w==='gold'?'sky_gold':'sky_day'];H.skyK.value=w==='rain'?0:1;H.scene.backgroundNode=H.skyNode}};

// slabs of old concrete, s metres along the lap, v metres to the left
function concrete(H,p,s,v,patch){const{A,nz,T}=H,BK=(T.info.bankAt||[834,1618]).map(i=>i*T.ds),on=smoothstep(BK[0]-46.0,BK[0]-45.6,s).mul(smoothstep(BK[1]+75.6,BK[1]+75.2,s)),px=max(fwidth(v),fwidth(s)).max(.004),W=7;
    const n1=nz(p,1.7),n2=nz(p,8.3),n3=nz(p,.61),n5=nz(p,23.7),q=vec2(s.div(6.4),v.add(W).div(4.667)),id=floor(q),f=fract(q),r=texture(A.nz,id.mul(vec2(5.31,3.17)).add(.5).div(512)).level(0).rgb,r2=texture(A.nz,id.mul(vec2(2.77,7.13)).add(9.5).div(512)).level(0).rgb;
    const jd=min(min(f.x,f.x.oneMinus()).mul(6.4),min(f.y,f.y.oneMinus()).mul(4.667)).add(n1.x.mul(.014)),tw=vec2(s,v),a=texture(A.kcon,tw.div(4.1)),b=texture(A.kcon,vec2(v.negate(),s).div(13.1)),ck=texture(A.kcon,tw.div(3.4).add(r2.xy.mul(7))),big=nz(tw,37);
    let c=mix(vec3(.250,.232,.196),vec3(.315,.286,.236),r.y.mul(.8).add(n5.x.mul(.25)).clamp(0,1)).mul(a.r.mul(1.1).add(b.r.mul(.7)).add(a.b.mul(.2))).mul(r.x.sub(.5).mul(.44).add(1)).mul(big.x.mul(.10).add(1));
    c=mix(c,vec3(.10,.096,.082),smoothstep(.1,1.1,nz(vec2(s.mul(1.5),v.mul(.28)),4.7).x.mul(.8).add(n5.z.mul(.5))).mul(.42));   // rain has run down the slope for sixty years
    c=mix(c,vec3(.052,.046,.036),smoothstep(.22,.55,ck.g).mul(smoothstep(.55,.70,r.z.add(n5.x.mul(.1)))).mul(smoothstep(.12,.03,px)).mul(.72));
    const pat=smoothstep(.915,.922,fract(r2.y.mul(17.3).add(r2.z.mul(3.1))));c=mix(c,patch.mul(1.75),pat.mul(smoothstep(.05,.09,jd)).mul(.92));
    const tar=float(.028).add(n1.y.mul(.012)).sub(jd).div(px.max(.012)).add(.5).clamp(0,1).mul(min(float(1),float(.056).div(px)));c=mix(c,vec3(.036,.034,.031),tar.mul(.85));c=mix(c,c.mul(.72),smoothstep(.42,.0,jd).mul(.35));
    // faded band of the old days, red and white, below the rail; broad dark lines where everybody drives
    const up=float(W).sub(.55).sub(abs(v)),old=smoothstep(.34,.30,abs(up.sub(.35))).mul(smoothstep(-.7,.6,n1.x.add(n2.z.mul(.7)))).mul(.55);c=mix(c,mix(vec3(.50,.48,.43),vec3(.33,.055,.040),step(.5,fract(s.div(5)))),old);
    return{col:c,on}}

// rows of vines as they stand on their wires: two leaning sheets of leaves and a crest for every row, along the same lines as in the ground shader
function vines(H){const{THREE,A,U,R,T,matte,add,shadeOf,nz}=H,S=4.8,CH=new Map(),V=ROW,cx=210,cz=300;let n=0;
  const seg=(x,z,c,s,l,k,t,uo,v,far)=>{const x2=x+c*l,z2=z+s*l,y=H.gy(x,z)-.03,y2=H.gy(x2,z2)-.03,key=Math.floor(x/(far?420:230))+','+Math.floor(z/(far?420:230))+(far?'f':'');let g=CH.get(key);if(!g)CH.set(key,g={p:[],n:[],u:[],q:[],i:[]});
    const hh=2.28+.10*Math.sin(x*.21+z*.17),sh=(e,b,tt)=>{const o=g.p.length/3,nx=-s*e,nz_=c*e;g.p.push(x+nx*b,y,z+nz_*b,x2+nx*b,y2,z2+nz_*b,x+nx*tt,y+hh,z+nz_*tt,x2+nx*tt,y2+hh,z2+nz_*tt);for(let j=0;j<4;j++){g.n.push(nx,.35,nz_);g.q.push(k,t)}const u1=uo+l/S;g.u.push(uo,v+.004,u1,v+.004,uo,v+.496,u1,v+.496);e>0?g.i.push(o,o+1,o+2,o+1,o+3,o+2):g.i.push(o,o+2,o+1,o+1,o+2,o+3)};
    sh(1,.17,.09);sh(-1,.17,.09);n++;
    // the crest closes the row when seen from above
    {const o=g.p.length/3;const w=.27;for(const[a,b,yy,e]of[[x,z,y,1],[x2,z2,y2,1],[x,z,y,-1],[x2,z2,y2,-1]]){g.p.push(a-s*w*e,yy+hh*.80,b+c*w*e);g.n.push(-s*.2*e,1,c*.2*e);g.q.push(k,t)}const u1=uo+l/S;g.u.push(uo,v+.24,u1,v+.24,uo,v+.40,u1,v+.40);g.i.push(o,o+1,o+2,o+1,o+3,o+2)}};
  for(const s of SEED){if(s.k>1)continue;for(let ox=-1;ox<=1;ox++)for(let oz=-1;oz<=1;oz++){const sx=X0+s.x+ox*PX,sz=Z0+s.z+oz*PZ,d0=dT(sx,sz);if(d0>560)continue;const th=s.th/250*Math.PI,c=Math.cos(th),n_=Math.sin(th),cr0=sx*n_-sz*c,al0=sx*c+sz*n_;
    for(let q=Math.ceil((cr0-115)/V);q*V<cr0+115;q++){const cr=q*V,uo=R(),v=q%2?0:.5;let run=null;const st=S;for(let a=al0-115;a<al0+115;a+=st){const x=a*c+cr*n_,z=a*n_-cr*c,m=x+c*st/2,mz=z+n_*st/2,p=parcel(m,mz),ok=p.s===s&&p.e>5.4&&worked(m,mz)&&worked(x,z)&&worked(x+c*st,z+n_*st)&&!(den(m,mz)>.3),d=ok?dT(m,mz):999,far=d>170;
        if(ok&&d<470&&R()>.012){if(far){if(run&&run.l<14){run.l+=st}else{if(run)seg(run.x,run.z,c,n_,run.l,s.k,s.t,uo,v,1);run={x,z,l:st}}}else{if(run){seg(run.x,run.z,c,n_,run.l,s.k,s.t,uo,v,1);run=null}seg(x,z,c,n_,st,s.k,s.t,uo+R()*.0+Math.round((a-al0)/st)*1,v,0)}}else if(run){seg(run.x,run.z,c,n_,run.l,s.k,s.t,uo,v,1);run=null}}
      if(run)seg(run.x,run.z,c,n_,run.l,s.k,s.t,uo,v,1)}}}
  const m=matte({alphaTest:.42,side:THREE.DoubleSide},U.wet.mul(.25).add(.05),float(.06)),q=attribute('q','vec2'),nn=attribute('normal','vec3'),t=texture(A.vin_c,uv()),w=positionWorld,p=w.xz,D=length(cameraPosition.sub(w)),n2=nz(p,8.3),n5=nz(p,23.7),n3=nz(p,1.9),vv=fract(uv().y.mul(2));
  const l=dot(t.rgb,vec3(.3,.6,.1)),turn=smoothstep(-.4,1.0,n2.x.mul(.6).add(n5.y.mul(.6)).add(n3.z.mul(.35)).add(q.x.mul(1.5)).sub(.7)),leafy=smoothstep(.33,.38,vv),aut=mix(vec3(l.mul(1.9),l.mul(1.38),l.mul(.34)),vec3(l.mul(1.9),l.mul(.62),l.mul(.26)),smoothstep(.35,.8,q.y));
  m.colorNode=vec4(mix(t.rgb.mul(vec3(.70,.80,.56)),aut,turn.mul(.85).mul(leafy)).mul(n2.y.mul(.10).add(n3.x.mul(.08)).add(q.y.mul(.25)).add(.92)).mul(mix(.55,1.12,smoothstep(0,.95,vv))).mul(mix(1,.68,U.wet)).mul(shadeOf(p)),t.a.mul(smoothstep(25,160,D).mul(.9).add(1)));
  const mp=texture(A.vin_n,uv()).rgb.mul(2).sub(1),wn=normalize(nn),tn=normalize(vec3(wn.z,0,wn.x.negate()).add(vec3(.0001,0,0)));m.normalNode=cameraViewMatrix.transformDirection(normalize(wn.mul(mp.z.mul(.8).add(.35)).add(tn.mul(mp.x.negate().mul(.9))).add(vec3(0,1,0).mul(mp.y.mul(.8).add(.25)))));m.roughnessNode=mix(float(.72),.42,U.wet);
  for(const[k,g]of CH){const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));o.setAttribute('q',new THREE.Float32BufferAttribute(g.q,2));o.setIndex(g.i);o.computeBoundingSphere();add(o,m,!k.endsWith('f'),true).name='vines'}
  console.log('vines',n,'pieces',CH.size,'groups')}
