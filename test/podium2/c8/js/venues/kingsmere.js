// Kingsmere Aerodrome Circuit: 4.6 km on the runways and the perimeter of a wartime bomber station. Wide and open, old concrete under a huge sky, wheat and hedgerows to the horizon. Built by carworld.js.
// kingsmere_land.js: the plan of the station; kingsmere_fields.js: the country round it; kingsmere_ground.js: concrete, grass and crops as nodes; kingsmere_site.js: hangars, tower, huts, village, people.
import {vec2,vec3,vec4,float,texture,attribute,varying,mix,smoothstep,normalize,length,floor,fract,sin,abs,uv,time,positionWorld,positionGeometry,cameraPosition,cameraViewMatrix,normalWorldGeometry,atan,asin,step} from 'three/tsl';import {uniform} from '../shared.js';
import {FENCE,LANES,LOTS,CAMP,TOWER,VILLAGE,FARMS,HOLD,APRONS,inside,edgeD,laneD,hardD,runwayD} from './kingsmere_land.js';
import {PLAN} from './kingsmere_fields.js';
import {groundKit} from './kingsmere_ground.js';import {kingsmereSite} from './kingsmere_site.js';
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
let den=null,KT=null;const kit=H=>KT??=((H.cloudK=uniform(1)),(H.cloud=p=>{const t=time.mul(.9),a=H.nz(p.add(vec2(t.mul(5),t.mul(2.1))),1450).x.mul(.7).add(H.nz(p.add(vec2(t.mul(5),t.mul(2.1))),610).y.mul(.4));return smoothstep(.05,.55,a).mul(H.cloudK).mul(.46).oneMinus()}),groundKit(H));
const copses=PLAN.fields.filter(f=>f.k==='copse');
export default {id:'kingsmere',view:8000,hillsOut:4300,models:[],
  weather:{
    day:{sky:'kings_day_sky.png',u:.59,el:47.8,I:7.6,c:0xfff2e0,exp:.66,env:1.08,haze:[.52,.64,.80],hd:.000115,wet:0,warm:[1.01,1,.985],fx:[1.3,1.25,1.15],lamp:.04,wind:1.15},
    gold:{sky:'kings_gold_sky.png',u:.62,el:12.9,I:10,c:0xffc290,exp:.80,env:.92,haze:[.86,.72,.60],hd:.00019,wet:0,warm:[1.03,1,.94],fx:[1.25,.96,.66],lamp:.6,wind:.6},
    rain:{sky:'serra_rain_sky.png',u:.6,el:36,I:.32,c:0xdfe8f2,exp:.80,env:.84,haze:[.60,.64,.68],hd:.00080,wet:1,warm:[.97,1,1.02],fx:[.72,.77,.82],lamp:.85,wind:1.5}},
  odds:{day:.5,gold:.2,rain:.3},
  textures:[['gr_c','forest_gr_c.jpg',1,1],['gr_n','gr_n.jpg',0,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1],['und','forest_und.webp',1,0],['conc_c','dunes_conc_c.jpg',1,1],['kcon','kings_con.jpg',0,1],
    ['brk_c','kings_brk_c.jpg',1,1],['brk_n','kings_brk_n.jpg',0,1],['cor_c','kings_cor_c.jpg',1,1],['cor_n','kings_cor_n.jpg',0,1],['sla_c','kings_sla_c.jpg',1,1],['sla_n','kings_sla_n.jpg',0,1],['plas_c','coast_plas_c.jpg',1,1],['til_c','dunes_roof_c.jpg',1,1],['plk_c','forest_plk_c.jpg',1,1],['sky_day','kings_sky_day.jpg',0,1],['sky_gold','kings_sky_gold.jpg',0,1]],
  // height: of the picture; tall: bare trunk, crown high up; wide: crown against height; foot: how dark it is at the ground
  species:{
    kings_oak:{size:1,lum:0.10,hue:[.72,.84,.66],far:true,height:16.5,wide:.86,foot:.60,crown:[7,7,3.5,16,.4]},
    kings_ash:{size:1,lum:0.12,hue:[.78,.88,.70],far:true,height:20.5,wide:.62,foot:.70,crown:[5.6,5.6,5.5,20,.25]},
    kings_hdg:{size:1,lum:0.10,hue:[.78,.86,.66],far:true,height:6.8,wide:1.4,foot:.55,crown:[3,1.6,0,2.6,.3]},
    arena_pop:{size:1,lum:0.14,hue:[.62,.72,.60],far:true,height:12.6,wide:.24,foot:.6,crown:[2.4,2.4,1.5,24,.3]},
    auer_bed:{size:1,lum:0.115,hue:[.60,.74,.60],far:true,height:10,wide:.50,foot:.60,crown:[5.6,5.6,2,19.6,.32]}},
  shadeLow:.30,shadowDeep:60,
  brands:[['KINGSMERE','#0d2a4a','#f3efe0'],['ALDERWICK','#0f4a36','#f3efe0'],['KESTREL','#f4f4f0','#0b3c7d'],['ARKOS TYRES','#111316','#ffd100'],['PULSAR','#ff6a13','#111'],['FENLAND OIL','#7a1420','#fff'],['HALDEN','#e9e9e9','#c8102e'],['MERIDIAN','#15202b','#7fd0e8']],
  look:{kerb:[[.44,.022,.018],[.62,.61,.58]],barrier:[[.030,.055,.20],[.60,.59,.56],[.035,.034,.034],[.035,.034,.034]],seats:[[.03,.085,.29],[.55,.54,.51]],roof:[.30,.32,.33],fascia:['#0d2a4a'],wall:0xd9d8d0,trim:[[.020,.055,.135],[.016,.042,.105]],words:{screen:'KINGSMERE',dark:'#0d2a4a',tyres:'ARKOS TYRES',food:['FISH & CHIPS','BACON ROLLS','TEA & COFFEE','CREAM TEAS'],menu:[['Small','£4.50'],['Large','£6.50'],['Mushy peas','£1.80'],['Water','£1.50'],['Coffee','£2.60'],['Mug of tea','£2.00']]},tents:[0x0d2a4a,0xe6e2d3,0x0f4a36,0xe6e2d3,0x23282a,0x7a1420,0xd9a013],blue:[.030,.085,.30],green:[.045,.20,.09],
    crowd:[[.05,.14,.09],[.03,.06,.20],[.50,.49,.45],[.045,.05,.05],[.24,.26,.26],[.52,.36,.04],[.40,.05,.035],[.10,.17,.13],[.09,.22,.32],[.42,.18,.04],[.55,.54,.50]]},
  ground:{road:[.064,.064,.066],skyline:.06,earth:[.125,.105,.075],gravel:[[1.18,1.10,.96],[1.00,.93,.80]],blades:1.25,blade:[.27,.235,.105],
    verge:(H,p,d)=>kit(H).verge(p,d),tuft:(H,p)=>kit(H).tuft(p),land:(H,p,d,wood)=>kit(H).land(p,d,wood),
    hard:H=>H.hc,bare:(x,z)=>Math.max(runwayD(x,z),hardD(x,z),laneD(x,z))>.4},
  far(x,z,y){const e=-edgeD(FENCE,x,z);if(e<=0)return y;const k=ss(e,10,900),g=ss(Math.hypot(x,z-330),2400,5000);return y+k*(9+9*Math.sin(x*.0021+z*.0011+2.6)*Math.cos(z*.0019-.4)+6*Math.sin(x*.0043-z*.0037+.9))+g*(34+17*Math.sin(x*.0011+1.2)+13*Math.cos(z*.0014-x*.0006))},
  woods(H){const{T}=H,X=T.X,Z=T.Z,N=T.N;KT=null;
    H.inside=(x,z)=>{let c=false;for(let i=0,j=N-3;i<N;j=i,i+=3)if((Z[i]>z)!==(Z[j]>z)&&x<(X[j]-X[i])*(z-Z[i])/(Z[j]-Z[i]||1e-9)+X[i])c=!c;return c};H.keep=[];
    den=(x,z)=>{if(edgeD(FENCE,x,z)>0||laneD(x,z)>-9)return 0;for(const f of copses)if(Math.abs(x-f.m[0])<420&&Math.abs(z-f.m[1])<420){const e=edgeD(f.P,x,z);if(e>0)return ss(e,0,7)}return 0};
    return den},
  scatter(H){const{R,T,put}=H,air=(x,z)=>edgeD(FENCE,x,z),clear=(x,z)=>laneD(x,z)>-5.5||Math.hypot(x-VILLAGE[0],z-VILLAGE[1])<150||FARMS.some(f=>Math.hypot(x-f[0],z-f[1])<62)||LOTS.some(l=>x>l[0]-6&&x<l[1]+6&&z>l[2]-6&&z<l[3]+6);
    const hedge=(x,z,s)=>{const p=put('kings_hdg',x,z,s,.5*(.92+R()*.30));p.dy=.25;p.t=R()},tree=(x,z,s=1)=>{const q=R(),k=q<.58?'kings_oak':q<.86?'kings_ash':'auer_bed',v=.62+R()*.5;const p=put(k,x,z,v*s*(k==='auer_bed'?1.1:1),k==='auer_bed'?2*(.9+R()*.15):.92+R()*.16);p.t=R();return p};
    const run=(ax,az,bx,bz,D0,cap)=>{const l=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l,ph=R()*9,tall=R()<.35,tr=R()<.8?.012+R()*.012:0;let gate=R()<.5?30+R()*(l-60):-99;
      for(let t=2;t<l-1;){const x=ax+ux*t,z=az+uz*t,d=Math.hypot(x-40,z-330),st=d<1500?3.3:d<2300?5.2:d<3200?9:15,big=st>8?1.45:st>5?1.18:1,j=(R()-.5)*.7;
        if(!(Math.abs(t-gate)<5&&d<2000)&&!clear(x,z)&&D0(x,z)&&d<(cap||4300)){const f=(tall?1.0:.62)+.20*Math.sin(t*.09+ph)+R()*.16;hedge(x-uz*j,z+ux*j,big*f);if(R()<tr*st*(d>2300?1.6:1))tree(x,z,d>3000?1.15:1)}t+=st*(.85+R()*.3)}};
    for(const h of PLAN.hedges){if(h.dep<1)continue;const far=Math.hypot((h.a[0]+h.b[0])/2-40,(h.a[1]+h.b[1])/2-330);if(far>4600)continue;if(far>1500&&R()<.16)continue;run(...h.a,...h.b,(x,z)=>air(x,z)<-7)}
    // the boundary of the airfield: hedge in long pieces, gaps with only a fence, oaks here and there
    FENCE.forEach((a,i)=>{const b=FENCE[(i+1)%FENCE.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(i%4===2)return;run(a[0],a[1],b[0],b[1],()=>Math.sin(a[0]*.01+a[1])>-2)});
    // lanes between hedges
    for(const{p,w}of LANES)for(let i=1;i<p.length;i++)for(const s of[-1,1]){const[a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*(w+3.6)*s,nz=(b[0]-a[0])/l*(w+3.6)*s;for(let t=0;t<l;t+=3.2){const x=a[0]+(b[0]-a[0])*t/l+nx,z=a[1]+(b[1]-a[1])*t/l+nz;if(air(x,z)>-9||laneD(x,z)>-2.6||Math.hypot(x-VILLAGE[0],z-VILLAGE[1])<150)continue;hedge(x,z,.60+R()*.2);if(R()<.045)tree(x+nx*.2,z+nz*.2)}}
    // copses, thick at the edge
    for(const f of copses){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of f.P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}const st=Math.hypot(f.m[0],f.m[1]-330)<2200?9.5:15;for(let x=a;x<b;x+=st)for(let z=c;z<d;z+=st){const u=x+(R()-.5)*st*.9,v=z+(R()-.5)*st*.9,e=edgeD(f.P,u,v);if(e<2||air(u,v)>-9||laneD(u,v)>-7||e>70&&R()<.5)continue;tree(u,v,.85+.25*Math.min(1,e/25));if(e<12)hedge(u+(R()-.5)*4,v+(R()-.5)*4,.7+R()*.4)}}
    // two spinneys and the avenue of poplars, single oaks in the pastures
    for(let i=0;i<34;i++){const t=i/33,x=-1105+t*20,z=-190+t*560;const p=put('arena_pop',x+(R()-.5)*1.5,z,.92+R()*.24,2*(.96+R()*.12));p.t=R()}for(let i=0;i<22;i++){const p=put('arena_pop',1010+i*9.5,620-i*3.1+(R()-.5),.85+R()*.25,2*(.96+R()*.12));p.t=R()}
    for(const f of PLAN.fields)if(f.k==='pasture'&&f.d<2600)for(let i=0;i<3;i++){const x=f.m[0]+(R()-.5)*190,z=f.m[1]+(R()-.5)*190;if(edgeD(f.P,x,z)>14&&air(x,z)<-25&&!clear(x,z))tree(x,z,1.05)}
    // the village: gardens behind the houses with hedges and trees, yews and limes by the church
    {const g=(a,b)=>{const c=Math.cos(.25+Math.PI/2),s=Math.sin(.25+Math.PI/2);return[VILLAGE[0]-26+a*c+b*s,VILLAGE[1]+40-a*s+b*c]};for(const[a,b,s,k]of[[-11,16,.5,1],[-12,2,.6,0],[12,19,.55,1],[-12,-13,.42,1],[13,-14,.5,0]]){const p=put(k?'auer_bed':'kings_oak',...g(a,b),s,k?1.7:.95);p.t=.2}
     for(let i=0;i<420;i++){const a=R()*6.283,d=20+Math.sqrt(R())*225,x=VILLAGE[0]+Math.cos(a)*d,z=VILLAGE[1]+Math.sin(a)*d,l=-laneD(x,z);if(l<20||l>62||Math.hypot(x-VILLAGE[0]+26,z-VILLAGE[1]-40)<31||air(x,z)>-20)continue;if(R()<.5)tree(x,z,.45+R()*.4);else hedge(x,z,.45+R()*.35)}
     const P=LANES[0].p;for(let i=6;i<P.length;i++)for(const s of[-1,1]){const[a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;for(let t=0;t<l;t+=1.35){if(Math.sin(t*.23+i)>.55)continue;const x=a[0]+u*t-v*4.6*s,z=a[1]+v*t+u*4.6*s;if(Math.hypot(x-VILLAGE[0],z-VILLAGE[1])<215&&laneD(x,z)<-1.2)hedge(x,z,.26+R()*.05)}}
     for(const f of FARMS)for(let i=0;i<16;i++){const a=R()*6.283,d=46+R()*26;const x=f[0]+Math.cos(a)*d,z=f[1]+Math.sin(a)*d;if(laneD(x,z)<-7)R()<.6?tree(x,z,.8):hedge(x,z,.8)}}
    // belts of trees far out close the view
    for(let i=0;i<2600;i++){const a=R()*6.283,d=2500+R()*2100,x=40+Math.cos(a)*d,z=330+Math.sin(a)*d,n=Math.sin(x*.0031+1)*Math.cos(z*.0037)+.5*Math.sin(x*.008-z*.006);if(n<.38)continue;tree(x,z,1.1+R()*.35)}
    // thorn and elder that nobody cleared, inside the station
    for(let i=0;i<900;i++){const x=-1040+R()*2010,z=-330+R()*1400,d=T.dist(x,z);if(d<46||air(x,z)<12||Math.max(hardD(x,z),runwayD(x,z))>-9||laneD(x,z)>-8||x>-470&&x<470&&z<240||T.dist(x,z)<70&&R()<.7)continue;if(Math.sin(x*.013+1)*Math.cos(z*.017)<.35)continue;const s=.35+R()*.4;hedge(x,z,s);if(R()<.4)hedge(x+3*s,z+2*s,s*.8)}},
  landmarks(H){const{THREE,A,U,R,T,h,nz,geo,matte,add,shadeOf,scene}=H,V3=THREE.Vector3;
    // the sky: light and mirrors from the small picture, what the eye sees near the horizon from a sharp band
    {for(const k of['sky_day','sky_gold']){const t=A[k];t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}
      const d=normalize(normalWorldGeometry),u=atan(d.z,d.x).div(6.2831853).add(.5),el=asin(d.y.clamp(-1,1)),e=H.skyT=texture(A.sky_day,vec2(u,el.div(Math.PI).add(.5))).level(0),b=H.skyB=texture(A.sky_day,vec2(u,el.mul(180/Math.PI).add(3).div(63).clamp(.002,.998))).level(0),q=b.rgb.mul(b.rgb),x=q.div(q.oneMinus().max(.004));H.skyK=uniform(1);H.skyE=uniform(new V3(1,1,1));
      H.skyNode=vec4(mix(e.rgb,x,smoothstep(58,50,el.mul(180/Math.PI)).mul(H.skyK)),1)}
    kingsmereSite(H);
    // long grass: tufts and seed heads as crossed cut-outs, thick beyond the service road, thin in the joints of the runways
    {const a=[],b=[],one=(x,z,cell,s,l=1)=>{a.push(x,h(x,z)-.04*s,z,s);b.push(R()*3.14,cell,R(),l)};
      for(let i=0;i<90000&&a.length<19000*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=22.6+R()*R()*44,x=T.X[j]+T.TZ[j]*d*s+(R()-.5)*3,z=T.Z[j]-T.TX[j]*d*s+(R()-.5)*3,e=T.dist(x,z);if(e<22.6||e>25.2&&e<32.4||x>-250&&x<250&&z>-215&&z<-55||LOTS.some(l=>x>l[0]&&x<l[1]&&z>l[2]&&z<l[3])||Math.max(runwayD(x,z),hardD(x,z),laneD(x,z))>-.6)continue;
        const n=Math.sin(x*.11+1)*Math.cos(z*.13)+.5*Math.sin(x*.31-z*.27),q=R();if(e<26){if(q<.35)one(x,z,3,.30+R()*.25)}else if(n<-.55&&q<.6)continue;else one(x,z,q<.93?3:5,(q<.93?.42:.6)+R()*.5+(n>.4?.18:0))}
      const q=new THREE.InstancedBufferGeometry(),pos=[],u=[],id=[];for(let k=0;k<2;k++){const o=k*4;for(const[e,f]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){pos.push(k?0:e,f,k?e:0);u.push(e+.5,f)}id.push(o,o+1,o+2,o+1,o+3,o+2)}
      q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setIndex(id);q.instanceCount=a.length/4;q.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(a),4));q.setAttribute('ib',new THREE.InstancedBufferAttribute(new Float32Array(b),4));q.boundingSphere=new THREE.Sphere(new V3(),2000);
      const m=matte({alphaTest:.36,side:THREE.DoubleSide},U.wet.mul(.10).add(.02),float(.05)),ia=attribute('ia','vec4'),ib=attribute('ib','vec4'),g0=positionGeometry,cs=ib.x.cos(),sn=ib.x.sin(),cell=varying(ib.y),k=floor(cell.add(.5)),t=varying(ib.z),lum=varying(ib.w),gust=sin(time.mul(.95).add(ia.x.mul(.11)).add(ia.z.mul(.05))).mul(.5).add(.55),sway=sin(time.mul(2.6).add(ia.x).add(ia.z.mul(.7))).mul(.03).add(gust.mul(.10)).mul(U.wind).mul(g0.y).mul(g0.y).mul(ia.w);
      m.positionNode=ia.xyz.add(vec3(g0.x.mul(cs).add(g0.z.mul(sn)),g0.y,g0.z.mul(cs).sub(g0.x.mul(sn))).mul(ia.w)).add(vec3(sway.negate(),0,sway.mul(-.4)));
      const row=floor(k.div(4)),tx=texture(A.und,vec2(uv().x.clamp(.01,.99).add(k.sub(row.mul(4))).div(4),uv().y.clamp(.01,.985).add(float(1).sub(row)).div(2)));
      m.colorNode=vec4(tx.rgb.mul(mix(vec3(.46,.70,.32),vec3(.74,.82,.40),t)).mul(mix(.62,1.12,uv().y)).mul(lum).mul(mix(1,.70,U.wet)).mul(shadeOf(positionWorld.xz)).mul(smoothstep(30,140,length(cameraPosition.sub(positionWorld))).mul(.35).oneMinus()),tx.a.mul(smoothstep(20,120,length(cameraPosition.sub(positionWorld))).mul(.8).add(1)));m.roughnessNode=mix(float(.9),.6,U.wet);m.normalNode=cameraViewMatrix.transformDirection(normalize(vec3(0,1,0).add(U.sun.mul(.5))));
      const o=add(q,m,false,true);o.frustumCulled=false;o.name='undergrowth'}},
  update(H,dt){},
  setWeather(H,w){if(!H.skyNode)return;const bg=H.scene.background;H.skyT.value=bg;H.skyB.value=H.A[w==='gold'?'sky_gold':'sky_day'];H.skyK.value=w==='rain'?0:1;H.scene.backgroundNode=H.skyNode;H.cloudK.value=w==='day'?1:0;if(H.gust)H.gust.value=w==='gold'?.55:1}};
