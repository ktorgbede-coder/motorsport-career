// Karrvik Skogsbana: a narrow circuit cut into a Swedish pine and spruce forest. Bare trunks close behind the fence, birches, granite with moss, heather, red cabins with white trim, a dark lake.
import {Fn,vec2,vec3,vec4,float,texture,attribute,varying,mix,smoothstep,step,dot,normalize,cross,length,floor,fract,sin,abs,max,uv,time,positionWorld,positionGeometry,cameraPosition,cameraViewMatrix,transformNormalToView,normalLocal,normalWorld,normalMap} from 'three/tsl';import {uniform} from '../shared.js';
// ---------------------------------------------------------------- the lie of the place (plain numbers, shared by ground, trees and buildings)
const LAKE={x:-302,z:100,rx:92,rz:135,y:-3.2},ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const bay=(x,z)=>{const u=(x-LAKE.x)/LAKE.rx,v=(z-LAKE.z)/LAKE.rz,a=Math.atan2(v,u);return Math.hypot(u,v)/(1+.10*Math.sin(a*3+1)+.07*Math.sin(a*5+.4)+.03*Math.sin(a*11))}; // 1 on the shore line
// cabins: [x, z, width, depth, wall height, turn, porch]
const CABINS=[[-44,-133,13,6.4,3.0,0,1],[-4,-131.5,9,5.6,2.7,0,1],[36,-133,15,6.8,3.1,0,1],[74,-135,10,6,2.8,.08,1],[150,-20,9.5,6,2.8,-1.75,1],[154,66,8.4,5.4,2.6,-1.35,1],[-186,68,9.6,6,2.8,-1.5,1],[-190,138,8.4,5.6,2.7,-1.75,1],[10,252,9.4,5.8,2.8,Math.PI-.12,1],[86,246,8.2,5.4,2.6,Math.PI+.4,1],[-156,12,8,5.2,2.6,1.4,0],[26,62,7.8,5.2,2.6,-.5,1]];
const PILES=[[144,28,1.45],[-128,58,1.9],[142,132,.65],[36,80,.35]],BOX={x0:-52,x1:22,z0:-14,z1:27},CZ=100; // BOX: rescue post in the infield and its road; CZ: strip kept open so that the lake shows through the trees
let den=null; // density of the wood at a point, filled in by woods()
const PLK=0.0592; // mean brightness of the scanned boards
const K=1.5,MX=300,MZ=290; // picture of the forest floor: K metres a cell, x -300..300, z -290..290
const SKIP=[[-43.4,-1]]; // places of near trees that are not used
export default {id:'forest',models:[['fscan','forest_scan.glb']],
  weather:{
    day:{sky:'forest_day_sky.png',u:.603,el:39,I:6.8,c:0xfff1de,exp:.72,env:1.4,haze:[.42,.56,.74],hd:.00035,wet:0,warm:[1,1,1],fx:[1.2,1.24,1.25],lamp:.12,wind:.8},
    gold:{sky:'forest_gold_sky.png',u:.638,el:10,I:10.5,c:0xffb878,exp:.88,env:1.05,haze:[.76,.70,.66],hd:.0003,wet:0,warm:[1.03,1,.94],fx:[1.25,.96,.66],lamp:.75,wind:.4},
    rain:{sky:'forest_rain_sky.png',u:.619,el:38,I:.30,c:0xdfe8f2,exp:.80,env:.82,haze:[.52,.57,.61],hd:.0022,wet:1,warm:[.97,1,1.02],fx:[.72,.77,.82],lamp:.9,wind:.9}},
  odds:{day:.42,gold:.23,rain:.35},
  textures:[['gr_c','forest_gr_c.jpg',1,1],['gr_n','gr_n.jpg',0,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1],['lit_c','forest_lit_c.jpg',1,1],['mos_c','forest_mos_c.jpg',1,1],['und','forest_und.webp',1,0],['scan_c','forest_scan_c.jpg',1,0],['scan_n','forest_scan_n.jpg',0,0],['plk_c','forest_plk_c.jpg',1,1],['plk_n','forest_plk_n.jpg',0,1],['rof_c','forest_rof_c.jpg',1,1],['rof_n','forest_rof_n.jpg',0,1]],
  // the pictures are twice as high as wide, so every far tree is planted with a stretch of 2; `half` below undoes that for the cameras and shadows, which know the real height
  // crowns are given at half height, because every tree is planted with a stretch of about 2
  species:{
    forest_pin:{size:1,hue:[.59,.86,.92],far:true,height:10.2,crown:[3.6,3.6,3,10,.24]},
    forest_spr:{size:1,hue:[.46,.50,.59],far:true,height:9.7,crown:[3,3,2.5,9.6,.24]},
    forest_pi2:{size:1,hue:[.59,.86,.92],far:true,height:8.9,crown:[3.2,3.2,3,8.8,.22]},
    forest_sp2:{size:1,hue:[.46,.50,.59],far:true,height:7.2,crown:[2.8,2.8,.5,7.1,.24]},
    forest_bir:{size:1,hue:[.66,.67,.60],far:true,height:7.8,crown:[2.4,2.4,2,7.6,.12],keep:true}},
  near:null, // the photographed trees look better than built ones even at 12 m; scatter() plants them at the places of the near trees, landmarks() gives those a live shadow
  clear:[...CABINS.map(([x,z,w,d])=>[x-w*.5-3.4,x+w*.5+3.4,z-d*.5-4.6,z+d*.5+4.6]),[78,300,-123,-89],...PILES.map(([x,z])=>[x-7,x+7,z-7,z+7])],
  brands:[['SKOGSTAD','#14432d','#fff'],['FJÄRD OIL','#0b3c7d','#fff'],['BRISKO','#f2b90f','#15202b'],['TALLVIND','#f1eee2','#14432d'],['LUMIKA','#8c1d18','#fff'],['NORRHED','#15202b','#f2b90f'],['GRANITA','#dfe2e0','#8c1d18'],['ISLYKTA','#1b4965','#cfeaf5']],
  look:{kerb:[[.030,.085,.29],[.60,.59,.56]],barrier:[[.03,.085,.29],[.58,.57,.54],[.56,.36,.03],[.58,.57,.54]],seats:[[.03,.085,.29],[.56,.36,.03]],roof:[.20,.23,.22],fascia:['#14322a'],wall:0x7d2318,
    tents:[0x14432d,0xe6e2d3,0x1b4965,0xe6e2d3,0x23282a,0xd9a013,0x7d2318],
    crowd:[[.05,.14,.09],[.03,.06,.20],[.50,.49,.45],[.045,.05,.05],[.24,.26,.26],[.52,.36,.04],[.33,.05,.035],[.10,.17,.13],[.09,.22,.32],[.42,.18,.04],[.16,.15,.12]]},
  ground:{road:[.072,.073,.0745],skyline:.24,mow:.04,rough:[1.0,.98,.95],floor:[.040,.038,.020],earth:[.082,.064,.042],gravel:[[1.02,1.05,1.08],[.88,.88,.88]],blades:1.1,blade:[.20,.165,.085],
    // 16 pictures are the most a material may use, and the ground takes all of them: no further texture here
    near(H,p){const{A,nz}=H;
      if(!H.fl){const w=Math.round(MX*2/K),h=Math.round(MZ*2/K),d=new Uint8Array(w*h*4),D=H.HALF+4.5;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=-MX+(i+.5)*K,z=-MZ+(j+.5)*K,t=H.T.dist(x,z);let c=9;
            for(const q of CABINS){if(Math.abs(x-q[0])>14||Math.abs(z-q[1])>14)continue;const u=x-q[0],v=z-q[1],C=Math.cos(q[5]),S=Math.sin(q[5]);c=Math.min(c,Math.hypot(Math.max(0,Math.abs(u*C-v*S)-q[2]/2),Math.max(0,Math.abs(u*S+v*C)-q[3]/2)))}
            for(const q of PILES)c=Math.min(c,Math.max(0,Math.hypot(x-q[0],z-q[1])-1.4));
            d.set([255*den(x,z),255*ss(t,D,D+12.5),255*(1-ss(Math.abs(bay(x,z)-1.0),.02,.10)),255*(1-ss(c,.2,3.4))],(j*w+i)*4)}
        const t=H.fl=new H.THREE.DataTexture(d,w,h);t.minFilter=t.magFilter=H.THREE.LinearFilter;t.needsUpdate=true}
      const n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),m=texture(H.fl,p.add(vec2(MX,MZ)).div(vec2(MX*2,MZ*2)));
      // the fine pictures fade to their mean colour with distance, so that the drone sees no repeating pattern
      const fa=smoothstep(16,75,length(cameraPosition.xz.sub(p)).add(cameraPosition.y.mul(1.5))),two=(t,s1,s2,k,mean)=>mix(texture(t,p.div(s1)).rgb.mul(.58).add(texture(t,vec2(p.y.negate(),p.x).div(s2)).rgb.mul(.42)).mul(k),vec3(...mean),fa);
      const g=two(A.gr_c,2.1,5.3,vec3(.27,.40,.33),[.088,.096,.035]),mo=two(A.mos_c,2.3,5.9,vec3(.27,.44,.44),[.081,.079,.024]),li=two(A.lit_c,2.9,6.7,vec3(.36,.52,.72),[.087,.067,.038]),l=dot(g,vec3(.3,.6,.1));
      // mown verge: thin northern grass, greener where it is damp, bleached and worn where it is dry, moss under the trees
      const damp=smoothstep(-.6,.9,n.x.mul(.6).add(n5.y.mul(.55)).add(n2.x.mul(.25))),dry=smoothstep(.25,1.15,n5.x.mul(.7).add(n2.y.mul(.55)).add(n3.y.mul(.25)));
      const lawn=mix(mix(g.mul(vec3(1.08,.94,.95)),g.mul(vec3(.70,.92,.80)),damp),vec3(l.mul(1.62),l.mul(1.30),l.mul(.78)),dry.mul(.72)),turf=mix(lawn,mo,smoothstep(.1,1.2,n2.z.mul(.7).add(n.z.mul(.6)).add(n3.z.mul(.3))).mul(.6));
      // between the grass and the trees: moss, lingonberry, brown bracken; needles, roots and twigs below the pines
      const wild=mix(mix(mo,vec3(l.mul(1.55),l.mul(1.20),l.mul(.66)),smoothstep(-.2,1.0,n2.x.mul(.7).add(n5.y.mul(.6)).add(n.z.mul(.5))).mul(.6)),li,smoothstep(.0,1.0,n2.y.mul(.6).add(n5.z.mul(.6)).add(n3.x.mul(.3))).mul(.75));
      const floor_=mix(li.mul(vec3(.84,.84,.86)),mo.mul(vec3(.70,.86,.80)),smoothstep(-.25,.6,n2.x.mul(.8).add(n5.x.mul(.6)).add(n3.z.mul(.3))));
      let c=mix(turf,wild,smoothstep(.40,.90,m.g.add(n2.z.mul(.17)).add(n3.y.mul(.10))));
      c=mix(c,floor_.mul(mix(1,.66,m.r)),smoothstep(.22,.66,m.r.add(n2.y.mul(.14)).add(n3.x.mul(.09))));
      c=mix(c,vec3(.15,.135,.108).mul(n3.z.mul(.2).add(1)),smoothstep(.35,.8,m.b.add(n3.x.mul(.15))).mul(.7));
      return mix(c,li.mul(.8),smoothstep(.0,.55,m.a.add(n3.x.mul(.12))).mul(.7)).mul(m.a.mul(m.a).mul(.52).oneMinus()).mul(n2.z.mul(.08).add(n5.z.mul(.09)).add(1))},
    far({A,nz},p,n2){const c=texture(A.gr_c,p.div(13)).rgb.dot(vec3(.67)).mul(.3).add(.7),w=nz(p,170),t=nz(p,37);
      return mix(vec3(.030,.044,.020),mix(vec3(.10,.095,.040),vec3(.066,.082,.028),t.y.mul(.5).add(.5).clamp(0,1)),smoothstep(.55,.95,w.x.add(t.x.mul(.25)))).mul(c).mul(n2.x.mul(.08).add(1))}},
  far(x,z,y){const e=bay(x,z);if(e>1.6||x>-186)return y;const w=ss(-x,186,207),lo=LAKE.y-2.6*(1-ss(e,.72,1))-.25,t=ss(e,1.0,1.42);return y+(lo+(Math.max(y,LAKE.y+.6)-lo)*Math.pow(t,.8)-y)*w},
  woods(H){const{T,ell,site,EXTENT,W}=H,X=T.X,Z=T.Z,N=T.N;
    const inside=(x,z)=>{let c=false;for(let i=0,j=N-3;i<N;j=i,i+=3)if((Z[i]>z)!==(Z[j]>z)&&x<(X[j]-X[i])*(z-Z[i])/(Z[j]-Z[i]||1e-9)+X[i])c=!c;return c};
    const cab=[...CABINS.map(c=>[c[0],c[1],7.5]),...PILES.map(p=>[p[0],p[1],5])],keep=site.keep||[],D=H.HALF+17.5;
    // the wood stands inside the lap as well: a driver has trunks on both sides nearly everywhere
    den=(x,z)=>{const d=T.dist(x,z);if(d<D)return 0;if(x>-101&&x<107&&z<-46&&z>-126)return 0;if(x>78&&z<-90&&z>-122&&x<300)return 0;
      if(x>BOX.x0&&x<BOX.x1&&z>BOX.z0&&z<BOX.z1)return 0;const ins=inside(x,z);let k=ss(d,D,D+4.5);if(z<-120)k=ss(-z,127,130);
      for(const b of keep)if(x>b[0]&&x<b[2]&&z>b[1]&&z<b[3])k*=ss(d,D+6,D+11);
      const e=bay(x,z);k*=ss(e,1.03,1.10);if(x<-66&&x>-225)k*=1-.93*(1-ss(Math.abs(z-CZ),12,30));   // open strip down to the water
      for(const c of cab)k*=ss(Math.hypot(x-c[0],z-c[1]),c[2]*.75,c[2]*1.35);
      const n=Math.sin(x*.031+3)*Math.cos(z*.037+1)+.6*Math.sin(x*.011-z*.014+.7),q=Math.sin(x*.083+z*.031+1)*Math.sin(z*.097-x*.022);if(d>D+13)k*=1-.75*ss(n,.95,1.35);k*=1-.7*ss(q,.45,.85);return ins?k*.8:k};
    H.inside=inside;return(x,z)=>ss(ell(x,z)*EXTENT.woods,195,225)*den(x,z)},                      // near the circuit the ground picture above does it, with a softer edge
  scatter(H){const{R,T,HALF,put}=H;const E=(x,z)=>Math.hypot(x/1.25,z),c=[],grid=(r0,r1,st,sc)=>{for(let x=-r1*1.25;x<=r1*1.25;x+=st)for(let z=-r1;z<=r1;z+=st){const a=x+(R()-.5)*st*1.05,b=z+(R()-.5)*st*1.05,e=E(a,b),r=R();if(e<r0||e>=r1||r>den(a,b)*.96)continue;c.push([e,a,b,sc])}};
    grid(0,205,5,1);grid(205,320,7,1.04);grid(320,560,11,1.2);grid(560,1150,19,1.75);c.sort((a,b)=>a[0]-b[0]);const D=HALF+18;
    H.edge=[];for(const[x,z,k,q]of H.site.trees)if(T.dist(x,z)>HALF+7&&!SKIP.some(b=>Math.hypot(b[0]-x,b[1]-z)<1)){const pine=k==='isl',p=put(pine?(R()<.5?'forest_pin':'forest_pi2'):(R()<.5?'forest_spr':'forest_sp2'),x,z,(.78+R()*.26)*Math.min(1,.7+.3*(q||1)),0,2*(.95+R()*.12));p.dy=.15;H.edge.push(p)}
    // stands: pine on the dry rises, spruce in the damp hollows, birch at the water and in old clearings; the tint `t` goes by stand as well as by tree
    for(const[e,x,z,sc]of c){const d=T.dist(x,z),lake=bay(x,z),n=Math.sin(x*.027+z*.041)+.5*Math.sin(x*.061-z*.033),old=.5+.5*Math.sin(x*.019-z*.023+2),q=R();
      const birch=(lake<1.2?.40:d<D+8?.09:.03)+(n>1.12?.28:0)+(x<-66&&Math.abs(z-CZ)<34&&x>-215?.22:0),pine=q<birch+(1-birch)*(n>.55?.86:n>-.35?.55:.18),two=R()<(pine?.5:.36),kind=q<birch?'forest_bir':pine?(two?'forest_pin':'forest_pi2'):(two?'forest_spr':'forest_sp2');
      const s=sc*(kind==='forest_bir'?.68+R()*.42:(.62+R()*R()*.52)+old*.20+(two?0:.10)),p=put(kind,x,z,s,0,2*(.93+R()*.17));p.dy=.22;p.t=Math.max(0,Math.min(1,.5+.17*n+(R()-.5)*.85));
      // young spruces below them, denser where light comes in at the edge
      if(e<320&&R()<(d<D+16?.62:.24))put('forest_sp2',x+(R()-.5)*5,z+(R()-.5)*5,.10+R()*R()*.36,0,1.8+R()*.5).t=.35+R()*.65}},
  landmarks(H){const{THREE,A,U,R,T,HALF,W,P3,gy,nz,geo,matte,std,add,group,flush,box,strut,cyl,paintG,solid,shadeOf,mergeGeometries}=H,V3=THREE.Vector3;
    // real heights again for shadows and cameras; only some of the trees throw the long painted shadow, or a low sun would black out the whole circuit
    {const all=H.placed.slice();for(const p of all)W.trees=all;let n=0;H.placed.length=0;for(const p of all)if(p.near||T.dist(p.x,p.z)<HALF+20||(n++%5===0))H.placed.push(p)}
    // live shadows of the trees beside the road: tufts of needles, limbs and a trunk that only the sun sees
    {const P=[],a=new V3(),b=new V3(),q=(x,y,z,s)=>{a.set(R()-.5,R()-.5,R()-.5).normalize();b.set(R()-.5,R()-.5,R()-.5).cross(a).normalize();const c=[[-1,-.6],[1,-.6],[.2,1]].map(([e,f])=>[x+(a.x*e+b.x*f)*s,y+(a.y*e+b.y*f)*s,z+(a.z*e+b.z*f)*s]);P.push(...c.flat())};
      for(const t of H.edge){const h=W.species[t.k].height*t.s*t.sy,pine=/pi/.test(t.k),y0=gy(t.x,t.z)-.2;for(let i=0;i<3;i++){const u=i*2.09,v=u+2.09,d=.17*t.s;P.push(t.x+Math.cos(u)*d,y0,t.z+Math.sin(u)*d,t.x+Math.cos(v)*d,y0,t.z+Math.sin(v)*d,t.x,y0+h*.96,t.z)}
        for(let i=0;i<(pine?30:44);i++){const f=pine?.36+.62*R():.30+.68*R(),y=y0+h*f,r=(pine?.19*Math.min(1,(1.03-f)*3.2):.17*Math.min(1,(1.02-f)*1.7))*h*Math.sqrt(R()),w=R()*6.283;for(let k=0;k<9;k++)q(t.x+Math.cos(w)*r+(R()-.5)*1.5,y+(R()-.5)*.55,t.z+Math.sin(w)*r+(R()-.5)*1.5,.16+R()*.22)}}
      const m=new THREE.MeshBasicNodeMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide});const o=add(geo(P,P.map((_,i)=>i).filter(i=>i<P.length/3),{}),m,true,false);o.renderOrder=-1}
    const g=group(),E0=HALF+18.4,free=(x,z,r=0)=>T.dist(x,z)>E0+r&&!(x>BOX.x0-r&&x<BOX.x1+r&&z>BOX.z0-r&&z<BOX.z1+r)&&!(x>-98&&x<104&&z>-124&&z<-50)&&!(x>78&&z<-88&&z>-124),clearOf=(x,z,r)=>CABINS.every(c=>Math.abs(x-c[0])>c[2]*.5+r+2||Math.abs(z-c[1])>c[3]*.5+r+3.4)&&PILES.every(c=>Math.hypot(x-c[0],z-c[1])>4+r);
    // ---------------- scanned granite, stumps and windfalls (Poly Haven), all in one mesh
    {const src={},P=[],N=[],V=[],D=[],v=new V3(),w=new V3(),Q=new THREE.Quaternion(),e=new THREE.Euler();A.fscan.scene.updateMatrixWorld(true);A.fscan.scene.traverse(o=>{if(!o.isMesh)return;const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);q.computeBoundingBox();const b=q.boundingBox,s=b.getSize(new V3()),c=b.getCenter(new V3());q.translate(-c.x,-b.min.y,-c.z);const k=(o.name||o.parent.name).replace(/_\d+$/,'');(src[k]??=[]).push({p:q.attributes.position,n:q.attributes.normal,u:q.attributes.uv,s,r:Math.max(s.x,s.z)/2})});
      const lay=(k,x,z,size,sink,tilt=.12,sq=1,ry=R()*6.28)=>{const L=src[k]||Object.values(src)[0],m=L[Math.floor(R()*L.length)],f=size/m.r,g0=gy(x,z),sx=(gy(x+1,z)-gy(x-1,z))/2,sz=(gy(x,z+1)-gy(x,z-1))/2;e.set(Math.atan(sz)*.8+(R()-.5)*tilt,ry,-Math.atan(sx)*.8+(R()-.5)*tilt,'XZY');Q.setFromEuler(e);
        for(let i=0;i<m.p.count;i++){v.fromBufferAttribute(m.p,i);v.y=(v.y-m.s.y*sink)*sq;v.multiplyScalar(f).applyQuaternion(Q);w.fromBufferAttribute(m.n,i).applyQuaternion(Q);P.push(v.x+x,v.y+g0,v.z+z);N.push(w.x,w.y,w.z);V.push(m.u.getX(i),m.u.getY(i))}D.push([x,z,size])};
      const ok=(x,z,r)=>free(x,z,r)&&clearOf(x,z,r)&&bay(x,z)>1.03&&D.every(q=>Math.hypot(q[0]-x,q[1]-z)>(q[2]+r)*.55),spot=(d,r)=>{for(let i=0;i<60;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(ok(x,z,r))return[x,z]}return null};
      for(let i=0;i<20;i++){const r=1.5+R()*1.7,q=spot(E0+r+.4+R()*R()*18,r);if(q){lay(R()<.45?'boulder_01':'rock_moss_set_01',...q,r,.30,.3);for(let k=0;k<2;k++){const a=R()*6.28,x=q[0]+Math.cos(a)*r*1.25,z=q[1]+Math.sin(a)*r*1.25;if(free(x,z,.4))lay('rock_moss_set_02',x,z,.35+R()*.5,.28,.6)}}}
      for(let i=0;i<34;i++){const r=.4+R()*.7,q=spot(E0+r+R()*R()*20,r);if(q)lay('rock_moss_set_02',...q,r,.3,.5)}
      for(let i=0;i<14;i++){const q=spot(E0+1+R()*12,.6);if(q)lay(R()<.5?'tree_stump_01':'tree_stump_02',...q,.42+R()*.2,.06,.1)}
      for(let i=0;i<16;i++){const q=spot(E0+3.4+R()*12,3);if(q)lay(R()<.5?'dead_tree_trunk':'dead_tree_trunk_02',...q,1.9+R()*1.2,.12,.08)}
      for(let i=0;i<400&&D.length<140;i++){const t=(R()-.5)*2.4,x=LAKE.x+Math.cos(t)*LAKE.rx*1.02,z=LAKE.z+Math.sin(t)*LAKE.rz*1.02,q=bay(x,z);if(q<.95||q>1.08||(Math.abs(z-CZ)<4))continue;lay('rock_moss_set_02',x,z,.5+R()*R()*1.6,.35,.4)}
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));H.rocks=D;H.scanTris=P.length/9;
      const m=matte({},U.wet.mul(.5).add(.10),U.wet.mul(.7).add(.3)),w0=positionWorld,n=nz(w0.xz,1.7),moss=smoothstep(.55,.95,normalWorld.y.add(n.y.mul(.25)).add(n.x.mul(.15)));
      m.colorNode=mix(texture(A.scan_c,uv()).rgb.mul(vec3(.92,.95,.92)),texture(A.mos_c,w0.xz.div(1.4)).rgb.mul(vec3(.22,.42,.40)),moss.mul(.45)).mul(mix(1,.55,U.wet)).mul(shadeOf(w0.xz));m.normalNode=normalMap(texture(A.scan_n,uv()),vec2(.9));m.roughnessNode=mix(float(.9),mix(.42,.8,moss),U.wet);add(q,m,false,true)}
    // ---------------- undergrowth: ferns, heather, bilberry, saplings and tufts as crossed cut-outs
    {const a=[],b=[],spot=(x,z,r)=>free(x,z,0)&&clearOf(x,z,r)&&bay(x,z)>1.02&&H.rocks.every(q=>q[2]<1.2||Math.hypot(q[0]-x,q[1]-z)>q[2]*.8);
      const one=(x,z,cell,s,l=1)=>{a.push(x,gy(x,z)-.05*s,z,s);b.push(R()*3.14,cell,R(),l*(.55+.45*(1-den(x,z))))};
      for(let i=0;i<40000&&a.length<3300*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=E0+.2+R()*R()*26,x=T.X[j]+T.TZ[j]*d*s+(R()-.5)*3,z=T.Z[j]-T.TX[j]*d*s+(R()-.5)*3;if(!spot(x,z,.6))continue;const n=Math.sin(x*.19+1)*Math.cos(z*.23)+.5*Math.sin(x*.41-z*.37),e=den(x,z),q=R();
        let cell,sz;if(q<.05){cell=6;sz=1+R()*2.0}else if(q<.08){cell=7;sz=.9+R()*1.4}else if(e>.5&&q<.24){cell=5;sz=.8+R()*.7}else if(n>.62&&e<.75){cell=2;sz=.32+R()*.28}else if(n<-.35){cell=R()<.6?0:1;sz=.7+R()*.6}else if(e<.45&&q<.62){cell=3;sz=.55+R()*.5}else{cell=4;sz=.42+R()*.45}one(x,z,cell,sz)}
      for(let i=0;i<620;i++){const x=-212+R()*140,z=CZ+(R()+R()-1)*36,n=Math.sin(x*.13+2)*Math.cos(z*.17+x*.03);if(!spot(x,z,1)||n<-.35)continue;one(x,z,n>.45&&R()<.5?4:R()<.12?7:3,.7+R()*.9,.42)}  // sedge and dwarf pines on the open bog
      for(let i=0;i<420;i++){const t=(R()-.5)*2.6,q=.985+R()*.05,x=LAKE.x+Math.cos(t)*LAKE.rx*q,z=LAKE.z+Math.sin(t)*LAKE.rz*q;if(bay(x,z)>.97&&bay(x,z)<1.06&&Math.abs(z-CZ)>3)one(x,z,3,1.0+R()*.8)}  // reeds
      const q=new THREE.InstancedBufferGeometry(),pos=[],u=[],id=[];for(let k=0;k<2;k++){const o=k*4;for(const[e,f]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){pos.push(k?0:e,f,k?e:0);u.push(e+.5,f)}id.push(o,o+1,o+2,o+1,o+3,o+2)}
      q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setIndex(id);q.instanceCount=a.length/4;q.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(a),4));q.setAttribute('ib',new THREE.InstancedBufferAttribute(new Float32Array(b),4));q.boundingSphere=new THREE.Sphere(new V3(),900);
      const m=matte({alphaTest:.42,side:THREE.DoubleSide},U.wet.mul(.10).add(.02),float(.05)),ia=attribute('ia','vec4'),ib=attribute('ib','vec4'),g0=positionGeometry,cs=ib.x.cos(),sn=ib.x.sin(),cell=varying(ib.y),k=floor(cell.add(.5)),t=varying(ib.z),lum=varying(ib.w),sway=sin(time.mul(1.7).add(ia.x).add(ia.z.mul(.7))).mul(.014).mul(U.wind).mul(g0.y);
      m.positionNode=ia.xyz.add(vec3(g0.x.mul(cs).add(g0.z.mul(sn)),g0.y,g0.z.mul(cs).sub(g0.x.mul(sn))).mul(ia.w)).add(vec3(sway,0,sway));
      const row=floor(k.div(4)),tx=texture(A.und,vec2(uv().x.clamp(.01,.99).add(k.sub(row.mul(4))).div(4),uv().y.clamp(.01,.985).add(float(1).sub(row)).div(2)));
      m.colorNode=vec4(tx.rgb.mul(mix(vec3(.62,.66,.62),vec3(1.0,.93,.80),t)).mul(mix(.55,1.05,uv().y)).mul(lum).mul(mix(1,.75,U.wet)).mul(shadeOf(positionWorld.xz)),tx.a.mul(smoothstep(20,120,length(cameraPosition.sub(positionWorld))).mul(.8).add(1)));m.roughnessNode=mix(float(.9),.6,U.wet);m.normalNode=cameraViewMatrix.transformDirection(normalize(vec3(0,1,0).add(U.sun.mul(.5))));
      const o=add(q,m,false,true);o.frustumCulled=false}
    // ---------------- timber: boards with joints, falu red and tarred, for cabins, decks and the jetty
    const wood=[],LT=[],board=(w,h,d,x,y,z,c,ro=.8)=>{const q=new THREE.BoxGeometry(w,h,d),p=q.attributes.position,n=q.attributes.normal,t=q.attributes.uv;for(let i=0;i<p.count;i++){const up=Math.abs(n.getY(i))>.5;t.setXY(i,up||Math.abs(n.getX(i))<.5?p.getX(i)+x:p.getZ(i)+z,up?p.getZ(i)+z:p.getY(i)+y)}q.translate(x,y,z);const o=q.toNonIndexed(),cc=new Float32Array(o.attributes.position.count*4);for(let i=0;i<cc.length;i+=4)cc.set([c[0],c[1],c[2],ro],i);o.setAttribute('vc',new THREE.BufferAttribute(cc,4));return o};
    const RED=[.235,.040,.024],WHITE=[.62,.61,.57],TAR=[.055,.047,.042],GREY=[.24,.215,.185],STONE=[.17,.165,.16];
    const cabin=([x,z,w,d,h,ry,porch])=>{const y=gy(x,z),L=[],M=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z),B=(...a)=>L.push(board(...a)),rh=d*.40,b=.55;
      B(w+.1,1.6,d+.1,0,b-.8,0,STONE,-1);B(w,h,d,0,b+h/2,0,RED);
      // gables and roof
      {const p=[],uvs=[];for(const s of[1,-1]){const X=s*w/2,v=[[X,b+h,s*d/2],[X,b+h,-s*d/2],[X,b+h+rh,0]];for(const e of v){p.push(...e);uvs.push(e[2],e[1])}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));q.computeVertexNormals();const cc=[];for(let i=0;i<6;i++)cc.push(...RED,.8);q.setAttribute('vc',new THREE.Float32BufferAttribute(cc,4));L.push(q)}
      const sl=Math.hypot(d/2+.55,rh*(d/2+.55)/(d/2)),an=Math.atan2(rh,d/2);for(const s of[1,-1]){const q=board(w+1.1,.13,sl,0,0,s*sl/2,[1,1,1],3);q.rotateX(s*an);q.translate(0,b+h+rh+.06,0);L.push(q);for(const e of[-1,1]){const r=board(.07,.24,sl+.02,e*(w/2+.56),-.07,s*sl/2,WHITE,-1);r.rotateX(s*an);r.translate(0,b+h+rh+.06,0);L.push(r)}}
      B(.75,1.5,.75,-w*.18,b+h+rh*.95,-.35,[.21,.10,.075],-1);B(.9,.12,.9,-w*.18,b+h+rh*.95+.8,-.35,STONE,-1);
      for(const e of[-1,1])for(const f of[-1,1]){B(.17,h,.17,e*(w/2-.03),b+h/2,f*(d/2-.03),WHITE,-1)}
      const win=(cx,cy,f,ww=1.05,hh=1.2)=>{const Z=f*(d/2+.03);for(const e of[-1,1]){B(.13,hh+.26,.12,cx+e*(ww/2+.065),cy,Z+f*.02,WHITE,-1);B(ww+.02,.13,.12,cx,cy+e*(hh/2+.065),Z+f*.02,WHITE,-1)}B(ww+.4,.05,.18,cx,cy-hh/2-.15,Z+f*.05,WHITE,-1);const q=new THREE.PlaneGeometry(ww,hh);if(f<0)q.rotateY(Math.PI);q.translate(cx,cy,Z-f*.022);LT.push(q.applyMatrix4(M));B(.05,hh,.03,cx,cy,Z+f*.0,WHITE,-1);B(ww,.05,.03,cx,cy+hh*.12,Z+f*.0,WHITE,-1)};
      const nw=Math.max(2,Math.round(w/2.9)),door=Math.floor(nw/2);for(let k=0;k<nw;k++){const cx=-w/2+w*(k+.5)/nw;if(k===door){B(1.2,2.2,.06,cx,b+1.1,d/2+.03,WHITE,-1);B(.96,2.02,.05,cx,b+1.02,d/2+.06,[.05,.10,.075],-1)}else win(cx,b+1.55,1);win(cx,b+1.55,-1)}
      for(const e of[-1,1]){const Z=e*(w/2+.03);for(const[a,ww,hh]of[[WHITE,.95,1.15],[[.03,.035,.04],.72,.92]]){B(a===WHITE?.07:.09,hh,ww,Z,b+h*.98,0,a,-1)}}
      for(const f of[-1,1])B(w+1.0,.09,.11,0,b+h-.15,f*(d/2+.56),[.10,.10,.10],-1);   // gutters
      if(porch){const D=2.7,Y=b-.06;for(const e of[-1,1]){B(.12,2.35,.12,e*1.15,Y+1.17,d/2+1.75,WHITE,-1)}{const q=board(3.0,.09,2.3,0,0,1.15,[1,1,1],3);q.rotateX(.24);q.translate(0,b+h-.02,d/2-.1);L.push(q)}B(2.9,.16,.06,0,Y+2.33,d/2+1.82,WHITE,-1);B(w+.6,.10,D,0,Y,d/2+D/2,GREY);for(let k=0;k<=4;k++){const px=-w/2-.2+(w+.4)*k/4;B(.11,1.55,.11,px,Y-.75,d/2+D-.12,GREY,-1);if(k!==2){B(.09,1.0,.09,px,Y+.5,d/2+D-.12,WHITE,-1)}}for(const e of[-1,1]){const X=e*(w/4+.4),l=w/2-.9;for(const q of[.98,.55])B(l+.35,.07,.06,X,Y+q,d/2+D-.12,WHITE,-1);B(.06,.07,D-.2,e*(w/2+.2),Y+.98,d/2+D/2,WHITE,-1);B(.06,.07,D-.2,e*(w/2+.2),Y+.55,d/2+D/2,WHITE,-1)}for(let k=0;k<3;k++)B(1.6,.10,.32,0,Y-.17-k*.17,d/2+D+.16+k*.3,GREY,-1)}
      for(const q of L)wood.push(q.applyMatrix4(M));solid(x-w/2,x+w/2,z-d/2,z+d/2,h+rh)};
    CABINS.forEach(cabin);
    // jetty, bathing hut and a rowing boat
    {const jx=LAKE.x+LAKE.rx*1.05,jz=CZ,wl=LAKE.y;for(let k=0;k<9;k++){wood.push(board(2.5,.10,2.2,jx-k*2.52,wl+.55,jz,GREY));for(const e of[-1,1])wood.push(board(.16,2.6,.16,jx-k*2.52,wl-.5,jz+e*1.0,TAR,-1))}wood.push(board(4,.10,8,jx-24.2,wl+.55,jz,GREY));
      const b=new THREE.SphereGeometry(1,12,8,0,6.283,1.35,1.8);b.scale(.75,.62,2.1);b.rotateY(1.4);b.translate(jx-14,wl+.35,jz-3.2);g.B.push(paintG(b,[.50,.49,.45],.6))}
    // log piles by the forest road
    for(const[x,z,ry]of PILES){const y=gy(x,z),l=[],r=.17;for(let row=0;row<6;row++)for(let i=0;i<9-row;i++){const q=.15+R()*.05,cx=(i-(8-row)/2)*.355,cy=.2+row*.30,L=4.6+R()*.4,c=.8+R()*.4,o=(R()-.5)*.25,a=new THREE.CylinderGeometry(q,q,L,8,1,true);a.rotateX(Math.PI/2);a.translate(cx,cy,o);l.push(paintG(a,[.15*c,.085*c,.050*c],.9));for(const e of[-1,1]){const f=new THREE.CircleGeometry(q,8);if(e<0)f.rotateY(Math.PI);f.translate(cx,cy,o+e*L/2);l.push(paintG(f,[.50*c,.35*c,.18*c],.85))}}for(const q of l){q.rotateY(ry);q.translate(x,y,z);g.B.push(q)}solid(x-3,x+3,z-3,z+3,2)}
    // split-rail fence with slanting poles along the edge of the wood
    {let n=0;for(const[s0,s1,d]of[[.255,.30,E0+.9],[.52,.56,E0+.7],[.66,.70,E0+1],[.80,.845,E0+1.1],[.03,.06,E0+1.6]])for(const sd of[1,-1]){let p=null;for(let s=s0*T.L;s<s1*T.L;s+=1.55){const o=T.pos(s,d*sd,{});if(!free(o.x,o.z,-.2)||!clearOf(o.x,o.z,0)||(p&&Math.hypot(p.x-o.x,p.z-o.z)>3.2)){p=null;continue}const q={x:o.x,z:o.z,y:gy(o.x,o.z)};if(n++>150)break;const c=0x6b6256;g.B.push(paintG(cyl(.032,P3(q.x-.09,q.y-.2,q.z),P3(q.x-.05,q.y+1.35,q.z),4),c,.9),paintG(cyl(.032,P3(q.x+.09,q.y-.2,q.z),P3(q.x+.05,q.y+1.3,q.z),4),c,.9));if(p)for(let k=0;k<3;k++){const a=.05+k*.36;g.B.push(paintG(cyl(.040,P3(p.x,p.y+a,p.z),P3(q.x,q.y+a+.52,q.z),4,.03),0x7a7062,.9))}p=q}}}
    // look-out tower on the hill and a mast far away
    {const x=-34,z=266,y=gy(x,z),h=25;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])g.B.push(paintG(cyl(.17,P3(x+a*3,y-1,z+b*3),P3(x+a*1.5,y+h,z+b*1.5),6),TAR,.9));for(let k=0;k<6;k++){const q=3-1.5*k/6,q2=3-1.5*(k+1)/6,y0=y+h*k/6,y1=y+h*(k+1)/6;for(const s of[-1,1]){g.B.push(paintG(cyl(.09,P3(x-q,y0,z+s*q),P3(x+q2,y1,z+s*q2),4),TAR,.9),paintG(cyl(.09,P3(x+s*q,y0,z-q),P3(x+s*q2,y1,z+q2),4),TAR,.9))}}
      wood.push(board(4.6,.2,4.6,x,y+h,z,GREY),board(3.2,2.4,3.2,x,y+h+1.3,z,RED),board(3.5,.2,3.5,x,y+h+2.6,z,TAR,-1),board(4.6,.08,.08,x,y+h+1.1,z+2.3,WHITE,-1),board(4.6,.08,.08,x,y+h+1.1,z-2.3,WHITE,-1),board(.08,.08,4.6,x+2.3,y+h+1.1,z,WHITE,-1),board(.08,.08,4.6,x-2.3,y+h+1.1,z,WHITE,-1))}
    {const x=-470,z=-360,y=gy(x,z);for(let k=0;k<9;k++)g.S.push(paintG(cyl(1.1,P3(x,y+k*12,z),P3(x,y+k*12+12,z),5,1.0),k%2?0xe8e6e0:0xb0201a,.6))}
    // vc.w: below 0 plain painted timber, .8 boarded wall, above 2 tiled roof
    {const q=mergeGeometries(wood),m=std({}),v=attribute('vc','vec4'),t=uv(),w=positionWorld,n=nz(vec2(w.x.add(w.z),w.y.mul(.35)),1.3),n2=nz(vec2(w.x.sub(w.z),w.y),5.3),wall=step(0,v.w).mul(step(v.w,2)),roof=step(2,v.w);
      const pc=texture(A.plk_c,t.div(1.05)).rgb,rc=texture(A.rof_c,vec2(t.x,t.y.negate()).div(3.4)).rgb,grain=dot(pc,vec3(.33)).div(PLK),splash=smoothstep(1.25,.45,t.y.add(n.y.mul(.18))).mul(wall).mul(step(abs(normalWorld.y),.5)),wear=smoothstep(.5,1.3,n.x.add(n2.y.mul(.6))).mul(wall);
      let c=v.rgb.mul(mix(1,grain.clamp(.12,1.9),wall)).mul(n.x.mul(.10).add(n2.y.mul(.08)).add(1));c=mix(c,vec3(dot(c,vec3(.6,.3,.3))).mul(vec3(1.25,1.0,.9)),wear.mul(.35));c=mix(c,vec3(.060,.054,.036),splash.mul(.62));c=mix(c,rc.mul(mix(vec3(.95,.62,.50),vec3(.55,.60,.42),smoothstep(-.2,1.1,n2.x))),roof);
      m.colorNode=c.mul(mix(1,.62,U.wet)).mul(shadeOf(w.xz));m.roughnessNode=mix(.86,mix(.45,.32,roof),U.wet);m.normalNode=normalMap(mix(mix(vec4(.5,.5,1,1),texture(A.plk_n,t.div(1.05)),wall),texture(A.rof_n,vec2(t.x,t.y.negate()).div(3.4)),roof),vec2(1,roof.mul(-2).add(1)));add(q,m,false,true)}
    {const m=std({roughness:.10});m.colorNode=vec3(.018,.022,.026);m.emissiveNode=vec3(1,.62,.26).mul(U.lamp).mul(1.5);add(mergeGeometries(LT),m,false,false)}
    flush(g,false);
    // ---------------- the lake: still and dark, the far wood stands on its head in it
    {const pos=[LAKE.x,LAKE.y,LAKE.z],idx=[],n=72;for(let r=1;r<=6;r++)for(let i=0;i<n;i++){const a=i/n*6.2832,f=r/6*1.32;pos.push(LAKE.x+Math.cos(a)*LAKE.rx*f,LAKE.y,LAKE.z+Math.sin(a)*LAKE.rz*f)}for(let i=0;i<n;i++){idx.push(0,1+(i+1)%n,1+i);for(let r=0;r<5;r++){const a=1+r*n+i,b=1+r*n+(i+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}}
      const p=positionWorld.xz,v=cameraPosition.sub(positionWorld),e=v.y.div(length(v)),an=v.x.atan(v.z),br=nz(p,38).x,rip=nz(p.add(vec2(time.mul(.35),time.mul(.2))),3.1).xy.add(nz(p.mul(vec2(1.6,.5)).sub(vec2(time.mul(.3),0)),1.3).xy.mul(.6)),calm=smoothstep(-.5,.7,br).mul(.75).add(.25);
      const nn=normalize(vec3(rip.x.mul(calm).mul(.035),1,rip.y.mul(calm).mul(.035)));
      // the mirrored wood: dark up to the height of the tree tops on the far shore, broken by the ripples
      const tn=texture(A.nz,vec2(an.mul(3.1),.31)).level(0).rgb.sub(.5),el=e.add(rip.y.mul(calm).mul(.05)),top=float(.24).add(tn.x.mul(.10)).add(tn.z.mul(.05)),tree=smoothstep(top.add(.035),top.sub(.035),el),fr=float(.04).add(float(.96).mul(e.clamp(0,1).oneMinus().pow(5)));
      const m=matte({},tree.mul(.93).oneMinus().mul(calm.mul(.25).add(.42)),float(.5));m.colorNode=vec3(.009,.015,.018).add(vec3(.012,.018,.010).mul(tree).mul(fr));m.roughnessNode=mix(float(.06),.16,calm.mul(U.wet.mul(.6).add(.4)));m.normalNode=cameraViewMatrix.transformDirection(nn);H.water=add(geo(pos,idx,{uv:[pos.filter((_,i)=>i%3!==1),2]}),m,false,false)}
    // ---------------- light standing in the air between the trunks, and mist when it rains
    const quad=(list,w)=>{const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));q.setIndex([0,1,2,1,3,2]);q.instanceCount=list.length/4;q.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(list),4));q.boundingSphere=new THREE.Sphere(new V3(),900);return q};
    H.amt=uniform(0);H.fog=uniform(0);
    {const l=[];for(let i=0;i<5000&&l.length<130*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=E0+R()*26,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(!free(x,z,0)||den(x,z)<.25)continue;l.push(x,gy(x,z)-.3,z,.35+R())}
      const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}),ia=attribute('ia','vec4'),q=positionGeometry,L=U.sun,to=cameraPosition.sub(ia.xyz),sd=normalize(cross(L,to)),len=float(13).add(ia.w.mul(9));
      m.positionNode=ia.xyz.add(L.mul(q.y.mul(len))).add(sd.mul(q.x.mul(ia.w.mul(1.5).add(.5))));const P=varying(m.positionNode),vd=P.sub(cameraPosition),dl=length(vd),f=dot(vd.div(dl),L).max(0),t=uv();
      m.colorNode=vec3(1,.80,.52).mul(H.amt).mul(f.pow(3).mul(.9).add(.05)).mul(smoothstep(0,.5,t.x).mul(smoothstep(1,.5,t.x)).pow(1.5)).mul(smoothstep(0,.12,t.y)).mul(smoothstep(1,.35,t.y)).mul(smoothstep(8,26,dl)).mul(smoothstep(260,120,dl));m.opacityNode=float(1);
      const o=H.shafts=add(quad(l),m,false,false);o.frustumCulled=false;o.renderOrder=2}
    {const l=[];for(let i=0;i<5000&&l.length<110*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=E0+5+R()*34,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(!free(x,z,4)||z<-126&&z>-134)continue;l.push(x,gy(x,z)-.8,z,.6+R())}
      for(let i=0;i<14;i++)l.push(LAKE.x+(R()-.5)*120,LAKE.y-.6,LAKE.z+(R()-.5)*190,1.1+R()*.6);
      const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}),ia=attribute('ia','vec4'),q=positionGeometry,to=cameraPosition.xz.sub(ia.xz),dr=normalize(to);
      m.positionNode=ia.xyz.add(vec3(dr.y,0,dr.x.negate()).mul(q.x.mul(ia.w.mul(17).add(9)).add(sin(time.mul(.05).add(ia.x)).mul(2)))).add(vec3(0,q.y.mul(ia.w.mul(4.5).add(2.6)),0));
      const t=uv(),s=varying(ia.x.mul(.137).add(ia.z.mul(.071))),n=texture(A.nz,vec2(t.x.mul(.23).add(s).add(time.mul(.004)),t.y.mul(.10).add(s.mul(.7)))).rgb,d=length(varying(vec3(ia.xyz)).sub(cameraPosition));
      m.colorNode=U.hazeCol.mul(1.06);m.opacityNode=smoothstep(0,.32,t.x).mul(smoothstep(1,.68,t.x)).mul(smoothstep(0,.28,t.y)).mul(smoothstep(1,.35,t.y)).mul(smoothstep(.25,.72,n.x.mul(.65).add(n.y.mul(.35)))).mul(H.fog).mul(smoothstep(14,34,d));
      const o=H.mist=add(quad(l),m,false,false);o.frustumCulled=false;o.renderOrder=3}},
  setWeather(H,w){if(!H.amt)return;H.amt.value=w==='gold'?.34:w==='day'?.07:0;H.fog.value=w==='rain'?.42:w==='gold'?.04:0;H.shafts.visible=H.amt.value>0;H.mist.visible=H.fog.value>0}};
