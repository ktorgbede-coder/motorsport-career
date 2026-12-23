// Karrvik Skogsbana: a narrow circuit cut into a Swedish pine and spruce forest. Bare trunks close behind the fence, birches, granite with moss, heather, red cabins with white trim, a dark lake.
import {Fn,vec2,vec3,vec4,float,texture,attribute,varying,mix,smoothstep,dot,normalize,cross,length,floor,fract,sin,abs,max,uv,time,uniform,positionWorld,positionGeometry,cameraPosition,cameraViewMatrix,transformNormalToView,normalLocal,normalWorld,normalMap} from 'three/tsl';
// ---------------------------------------------------------------- the lie of the place (plain numbers, shared by ground, trees and buildings)
const LAKE={x:-6,z:254,rx:128,rz:84,y:-1.7},ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const bay=(x,z)=>{const u=(x-LAKE.x)/LAKE.rx,v=(z-LAKE.z)/LAKE.rz,a=Math.atan2(v,u);return Math.hypot(u,v)/(1+.10*Math.sin(a*3+1)+.07*Math.sin(a*5+.4)+.03*Math.sin(a*11))}; // 1 on the shore line
// cabins: [x, z, width, depth, wall height, turn, porch]
const CABINS=[[-44,-133,13,6.4,3.0,0,1],[-4,-131.5,9,5.6,2.7,0,1],[36,-133,15,6.8,3.1,0,1],[74,-135,10,6,2.8,.08,1],[139,-18,9.5,6,2.8,-1.75,1],[143,70,8.4,5.4,2.6,-1.35,1],[-150,30,9.6,6,2.8,1.5,1],[-147,-52,8.4,5.6,2.7,1.45,1],[-62,138,9.4,5.8,2.8,Math.PI-.12,1],[38,146,8.2,5.4,2.6,Math.PI+.2,1],[70,166,7.4,5,2.5,-.3,0],[-118,186,8,5.2,2.6,-.7,0]];
const PILES=[[132,30,1.45],[-143,72,1.9],[112,128,.65],[-24,137,.2]];
let den=null; // density of the wood at a point, filled in by woods()
const K=2,MX=300,MZ=290; // picture of the forest floor: 2 m a cell, x -300..300, z -290..290
export default {id:'forest',
  weather:{
    day:{sky:'forest_day.hdr',u:.6,el:29,I:7.6,c:0xfff0dc,exp:.66,env:.86,haze:[.47,.58,.68],hd:.0007,wet:0,warm:[.985,1,1.012],fx:[1.2,1.24,1.25],lamp:.12,wind:.8},
    gold:{sky:'forest_gold.hdr',u:.6,el:12,I:9.4,c:0xffb670,exp:.72,env:.58,haze:[.98,.80,.58],hd:.0010,wet:0,warm:[1.045,1,.92],fx:[1.25,.96,.66],lamp:.75,wind:.4},
    rain:{sky:'rain.hdr',u:.582,el:42,I:.32,c:0xdfe8f2,exp:.80,env:.80,haze:[.50,.56,.60],hd:.0036,wet:1,warm:[.96,1,1.025],fx:[.72,.77,.82],lamp:.9,wind:.9}},
  odds:{day:.42,gold:.23,rain:.35},
  textures:[['gr_c','gr_c.jpg',1,1],['gr_n','gr_n.jpg',0,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1],['lit_c','forest_lit_c.jpg',1,1],['mos_c','forest_mos_c.jpg',1,1],['und','forest_und.webp',1,0]],
  // the pictures are twice as high as wide, so every far tree is planted with a stretch of 2; `half` below undoes that for the cameras and shadows, which know the real height
  species:{
    forest_pin:{size:1,hue:[.43,.70,.72],leaf:[1.0,1.7,1.5],crown:[3.6,3.6,6,20,.24]},
    forest_spr:{size:1,hue:[.34,.46,.48],far:true,height:9.7,crown:[3,3,2.7,9.3,.24]},
    forest_bir:{size:1,hue:[.80,.88,.80],leaf:[.95,1.05,.85],crown:[2.4,2.4,4,15.2,.12],keep:true}},
  near:{isl:'forest_pin',sml:'forest_bir'},
  clear:[...CABINS.map(([x,z,w,d])=>[x-w*.5-3.4,x+w*.5+3.4,z-d*.5-4.6,z+d*.5+4.6]),[78,300,-123,-89],[136,152,22,38],[-149,-137,64,80],[106,118,122,134],[-31,-17,132,142]],
  brands:[['SKOGSTAD','#14432d','#fff'],['FJÄRD OIL','#0b3c7d','#fff'],['BRISKO','#f2b90f','#15202b'],['TALLVIND','#f1eee2','#14432d'],['LUMIKA','#8c1d18','#fff'],['NORRHED','#15202b','#f2b90f'],['GRANITA','#dfe2e0','#8c1d18'],['ISLYKTA','#1b4965','#cfeaf5']],
  look:{kerb:[[.030,.085,.29],[.60,.59,.56]],barrier:[[.03,.085,.29],[.58,.57,.54],[.56,.36,.03],[.58,.57,.54]],seats:[[.03,.085,.29],[.56,.36,.03]],roof:[.20,.23,.22],fascia:['#14322a'],wall:0x7d2318,
    tents:[0x14432d,0xe6e2d3,0x1b4965,0xe6e2d3,0x23282a,0xd9a013,0x7d2318],
    crowd:[[.05,.14,.09],[.03,.06,.20],[.50,.49,.45],[.045,.05,.05],[.24,.26,.26],[.52,.36,.04],[.33,.05,.035],[.10,.17,.13],[.09,.22,.32],[.42,.18,.04],[.16,.15,.12]]},
  ground:{road:[.072,.073,.0745],skyline:.24,mow:.07,rough:[1.02,1.0,.94],floor:[.030,.034,.013],earth:[.082,.064,.042],gravel:[[1.02,1.05,1.08],[.88,.88,.88]],blades:1.1,blade:[.20,.165,.085],
    // 16 pictures are the most a material may use, and the ground takes all of them: no further texture here
    near(H,p){const{A,nz}=H;
      if(!H.fl){const w=MX*2/K,h=MZ*2/K,d=new Uint8Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=-MX+(i+.5)*K,z=-MZ+(j+.5)*K,t=H.T.dist(x,z);d.set([255*den(x,z),255*ss(t,8.5,21),255*(1-ss(Math.abs(bay(x,z)-1.0),.02,.13)),255],(j*w+i)*4)}
        const t=H.fl=new H.THREE.DataTexture(d,w,h);t.minFilter=t.magFilter=H.THREE.LinearFilter;t.needsUpdate=true}
      const a=texture(A.gr_c,p.div(1.9)).rgb,b=texture(A.gr_c,vec2(p.y,p.x.negate()).div(3.3)).rgb,n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),m=texture(H.fl,p.add(vec2(MX,MZ)).div(vec2(MX*2,MZ*2))).rgb;
      // mown verge: short cool grass with moss in it and bleached straw
      const g=mix(a.mul(vec3(1.12,1.02,1.45)),b.mul(vec3(.88,.84,1.05)),n.x.mul(.28).add(n2.y.mul(.16)).add(.45).clamp(0,1)),l=dot(g,vec3(.3,.6,.1));
      // the finer picture fades to its mean colour with distance, so that the drone sees no repeating pattern
      const fa=smoothstep(28,110,length(cameraPosition.xz.sub(p)).add(cameraPosition.y.mul(1.5))),mo=mix(texture(A.mos_c,p.div(2.3)).rgb.mul(.62).add(texture(A.mos_c,vec2(p.y,p.x).div(5.9)).rgb.mul(.38)),vec3(.072,.090,.0095),fa),li=mix(texture(A.lit_c,p.div(2.9)).rgb.mul(.6).add(texture(A.lit_c,vec2(p.y.negate(),p.x).div(6.7)).rgb.mul(.4)),vec3(.108,.062,.027),fa);
      const turf=mix(mix(g,vec3(l.mul(1.5),l.mul(1.24),l.mul(.66)),smoothstep(.0,1.5,n.y.add(n2.x.mul(.5))).mul(.6)),mo.mul(.9),smoothstep(.2,1.3,n2.z.add(n.x.mul(.7))).mul(.55));
      // between the grass and the trees: moss, lingonberry, brown bracken
      const wild=mix(mix(mo,l.mul(vec3(1.5,1.16,.60)),smoothstep(-.3,.9,n2.x.mul(.7).add(n5.y.mul(.6)).add(n.z.mul(.5))).mul(.7)),li.mul(.9),smoothstep(.3,1.2,n2.y.mul(.6).add(n5.z.mul(.6)).add(n3.x.mul(.3))).mul(.6));
      const floor_=mix(li.mul(vec3(.80,.78,.76)),mo.mul(vec3(.66,.74,.62)),smoothstep(-.35,.45,n2.x.add(nz(p,31).y.mul(.8)).add(n3.z.mul(.25))));
      let c=mix(turf,wild,smoothstep(.45,.85,m.g.add(n2.z.mul(.16)).add(n3.y.mul(.07))));
      c=mix(c,floor_.mul(mix(1,.62,m.r)),smoothstep(.30,.62,m.r.add(n2.y.mul(.13)).add(n3.x.mul(.07))));
      return mix(c,vec3(.16,.145,.115).mul(n3.z.mul(.2).add(1)),smoothstep(.35,.8,m.b.add(n3.x.mul(.15))).mul(.7)).mul(n2.z.mul(.07).add(n.z.mul(.06)).add(1))},
    far({A,nz},p,n2){const c=texture(A.gr_c,p.div(13)).rgb.dot(vec3(2.4)).mul(.3).add(.7),w=nz(p,170),t=nz(p,37);
      return mix(vec3(.030,.044,.020),mix(vec3(.10,.095,.040),vec3(.066,.082,.028),t.y.mul(.5).add(.5).clamp(0,1)),smoothstep(.55,.95,w.x.add(t.x.mul(.25)))).mul(c).mul(n2.x.mul(.08).add(1))}},
  far(x,z,y){const e=bay(x,z);if(e>1.75)return y;const lo=LAKE.y-2.6*(1-ss(e,.72,1))-.25,t=ss(e,1.0,z>LAKE.z?1.55:1.42);return lo+(Math.max(y,LAKE.y+.6)-lo)*Math.pow(t,.8)},
  woods(H){const{T,ell,site,EXTENT,W}=H,X=T.X,Z=T.Z,N=T.N;
    const inside=(x,z)=>{let c=false;for(let i=0,j=N-3;i<N;j=i,i+=3)if((Z[i]>z)!==(Z[j]>z)&&x<(X[j]-X[i])*(z-Z[i])/(Z[j]-Z[i]||1e-9)+X[i])c=!c;return c};
    const cab=[...CABINS.map(c=>[c[0],c[1],7.5]),...PILES.map(p=>[p[0],p[1],5])],keep=site.keep||[];
    den=(x,z)=>{const d=T.dist(x,z);if(d<21)return 0;if(x>-101&&x<107&&z<-52&&z>-126)return 0;if(x>78&&z<-90&&z>-122&&x<300)return 0;
      if(inside(x,z))return 0;let k=ss(d,21,25.5);if(z<-120)k=ss(-z,127,130);
      for(const b of keep)if(x>b[0]&&x<b[2]&&z>b[1]&&z<b[3])k*=ss(d,27,32);
      const e=bay(x,z);k*=ss(e,1.04,1.13);if(z>112&&z<LAKE.z&&Math.abs(x+16)<34)k*=1-.80*(1-ss(Math.abs(x+16),17,34));   // open strip down to the water
      for(const c of cab)k*=ss(Math.hypot(x-c[0],z-c[1]),c[2]*.75,c[2]*1.35);
      const n=Math.sin(x*.031+3)*Math.cos(z*.037+1)+.6*Math.sin(x*.011-z*.014+.7);if(d>34)k*=1-.75*ss(n,.95,1.35);return k};
    H.inside=inside;return(x,z)=>ss(ell(x,z)*EXTENT.woods,195,225)*den(x,z)},                      // near the circuit the ground picture above does it, with a softer edge
  scatter({R,T,put}){const E=(x,z)=>Math.hypot(x/1.25,z),c=[],grid=(r0,r1,st,sc)=>{for(let x=-r1*1.25;x<=r1*1.25;x+=st)for(let z=-r1;z<=r1;z+=st){const a=x+(R()-.5)*st*1.05,b=z+(R()-.5)*st*1.05,e=E(a,b),r=R();if(e<r0||e>=r1||r>den(a,b)*.96)continue;c.push([e,a,b,sc])}};
    grid(0,168,4.7,1);grid(168,300,6.6,1.04);grid(300,560,11,1.2);grid(560,1150,19,1.75);c.sort((a,b)=>a[0]-b[0]);
    for(const[e,x,z,sc]of c){const d=T.dist(x,z),lake=bay(x,z),n=Math.sin(x*.027+z*.041)+.5*Math.sin(x*.061-z*.033),q=R();
      const birch=(lake<1.34?.55:d<30?.20:.07)+(n>1.05?.35:0),kind=q<birch?'forest_bir':q<birch+(1-birch)*(n>-.1?.62:.30)?'forest_pin':'forest_spr';
      const s=sc*(kind==='forest_pin'?.80+R()*.34:kind==='forest_spr'?.66+R()*.62:.72+R()*.42);put(kind,x,z,s,0,2*(.94+R()*.16)).dy=.22;
      if(e<300&&R()<(d<40?.55:.30))put('forest_spr',x+(R()-.5)*5,z+(R()-.5)*5,.16+R()*R()*.30,0,1.7+R()*.3).dy=1.3+R()*1.2}},   // young spruces, their bare foot in the ground
  landmarks(H){const{THREE,A,U,R,T,W,P3,gy,nz,geo,matte,std,add,group,flush,box,strut,cyl,paintG,solid,shadeOf,mergeGeometries}=H,V3=THREE.Vector3;
    // real heights again for shadows and cameras; only some of the trees throw the long painted shadow, or a low sun would black out the whole circuit
    {const all=H.placed.slice();for(const p of all)if(!p.near&&p.k!=='forest_spr')p.sy/=2;W.trees=all;let n=0;H.placed.length=0;for(const p of all)if(p.near||T.dist(p.x,p.z)<24||(n++%5===0))H.placed.push(p)}
    const g=group(),free=(x,z,r=0)=>T.dist(x,z)>22.4+r&&!H.inside(x,z)&&!(x>-98&&x<104&&z>-124&&z<-50)&&!(x>78&&z<-88&&z>-124),clearOf=(x,z,r)=>CABINS.every(c=>Math.abs(x-c[0])>c[2]*.5+r+2||Math.abs(z-c[1])>c[3]*.5+r+3.4)&&PILES.every(c=>Math.hypot(x-c[0],z-c[1])>4+r);
    // ---------------- granite: boulders and flat outcrops, moss on top, lichen on the sides
    {const shapes=[0,1,2,3].map(()=>{const cut=[];for(let i=0;i<9;i++){const n=new V3(R()-.5,(R()-.35)*.8,R()-.5).normalize();cut.push([n,.62+R()*.30])}const a=R()*9,b=R()*9;return n=>{let r=1.08;for(const[c,h]of cut){const q=n.dot(c);if(q>.05){const v=h/q;if(v<r+.12)r=Math.min(r,(v+r-Math.sqrt((v-r)**2+.010))/2)}}return r+.035*Math.sin(n.x*7+a)*Math.sin(n.y*8+b)*Math.sin(n.z*7+a)+.014*Math.sin(n.x*19+b)*Math.sin(n.y*21)*Math.sin(n.z*17+a)}});
      const base=[3,5].map(d=>{const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,o=[];for(let i=0;i<p.count;i++)o.push(new V3().fromBufferAttribute(p,i).normalize());return o}),P=[],N=[],D=[],a=new V3(),b=new V3(),c=new V3(),u=new V3(),v=new V3(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),e=new THREE.Euler();
      const rock=(x,z,sx,sy,sz,sink)=>{const f=shapes[Math.floor(R()*4)],dirs=base[sx>1.7?1:0];e.set((R()-.5)*.35,R()*6.28,(R()-.5)*.35);Q.setFromEuler(e);const y=gy(x,z)+sy*(1-sink)-.05,S=P3(sx,sy,sz);
        const at=(n,o)=>o.copy(n).multiplyScalar(f(n)).multiply(S).applyQuaternion(Q);for(const n of dirs){u.set(-n.z,.001,n.x).normalize();v.crossVectors(n,u);at(n,a);at(b.copy(n).addScaledVector(u,.03).normalize(),b);at(c.copy(n).addScaledVector(v,.03).normalize(),c);b.sub(a);c.sub(a);const m=b.cross(c).normalize();if(m.dot(a)<0)m.negate();P.push(a.x+x,a.y+y,a.z+z);N.push(m.x,m.y,m.z)}D.push([x,z,Math.max(sx,sz)])};
      const ok=(x,z,r)=>free(x,z,r)&&clearOf(x,z,r)&&bay(x,z)>1.03&&D.every(q=>Math.hypot(q[0]-x,q[1]-z)>(q[2]+r)*.55);
      for(let i=0;i<4000&&D.length<74;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,big=D.length<13,d=22.6+R()*R()*26+(big?3:0),x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s,r=big?2.2+R()*2.6:.35+R()*R()*1.5;if(!ok(x,z,r))continue;if(big)rock(x,z,r,r*(.30+R()*.28),r*(.6+R()*.4),.45);else rock(x,z,r,r*(.6+R()*.3),r*(.7+R()*.4),.4)}
      for(let i=0;i<300&&D.length<106;i++){const t=R()*6.28,x=LAKE.x+Math.cos(t)*LAKE.rx*1.05,z=LAKE.z+Math.sin(t)*LAKE.rz*1.05,q=bay(x,z);if(q<.93||q>1.09)continue;const r=.6+R()*R()*3;rock(x,z,r,r*.42,r*.75,.35)}
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));H.rocks=D;
      const m=matte({},U.wet.mul(.5).add(.12),U.wet.mul(.7).add(.3)),w=positionWorld,s1=vec2(w.x.add(w.y.mul(.7)),w.z.add(w.y.mul(.6))),f=nz(s1,.45),n=nz(s1,1.7),n4=nz(s1,6.1),up=normalWorld.y;
      const crack=smoothstep(.16,.02,abs(n.y.add(f.x.mul(.22)))).mul(smoothstep(-.2,.6,n4.x)),stone=mix(vec3(.225,.215,.205),vec3(.30,.255,.225),n4.y.mul(.5).add(.5).clamp(0,1)).mul(f.z.mul(.16).add(n.x.mul(.13)).add(1)).mul(crack.mul(.55).oneMinus());
      const lic=smoothstep(.55,.85,n.z.add(f.y.mul(.4))),ora=smoothstep(1.0,1.2,n.x.add(f.z.mul(.3))),moss=smoothstep(.38,.72,up.add(n.y.mul(.22)).add(f.x.mul(.12)).add(n4.z.mul(.12)));
      let col=mix(stone,vec3(.36,.38,.30),lic.mul(.65));col=mix(col,vec3(.42,.27,.06),ora.mul(.4));col=mix(col.mul(mix(1,.55,U.wet)),texture(A.mos_c,w.xz.div(1.5)).rgb.mul(vec3(.85,.92,.75)),moss.mul(.92));
      m.colorNode=col.mul(smoothstep(-.7,.5,up).mul(.55).add(.45)).mul(shadeOf(w.xz));m.roughnessNode=mix(float(.88),mix(.34,.8,moss),U.wet);add(q,m,false,true)}
    // ---------------- undergrowth: ferns, heather, bilberry, saplings and tufts as crossed cut-outs
    {const a=[],b=[],spot=(x,z,r)=>free(x,z,0)&&clearOf(x,z,r)&&bay(x,z)>1.02&&H.rocks.every(q=>q[2]<1.2||Math.hypot(q[0]-x,q[1]-z)>q[2]*.75);
      const one=(x,z,cell,s)=>{a.push(x,gy(x,z)-.05*s,z,s);b.push(R()*3.14,cell,R(),.55+.45*(1-(den(x,z))))};
      for(let i=0;i<30000&&a.length<2300*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=22.5+R()*R()*30,x=T.X[j]+T.TZ[j]*d*s+(R()-.5)*3,z=T.Z[j]-T.TX[j]*d*s+(R()-.5)*3;if(!spot(x,z,.6))continue;const n=Math.sin(x*.19+1)*Math.cos(z*.23)+.5*Math.sin(x*.41-z*.37),e=den(x,z);
        let cell,sz;if(e<.7&&n>.15){cell=2+(R()<.4);sz=.55+R()*.5}else if(n<-.55){cell=R()<.6?0:1;sz=.8+R()*.75}else if(R()<.07){cell=6;sz=1+R()*2.2}else if(R()<.16){cell=7;sz=.6+R()*.5}else{cell=4+(R()<.5);sz=.55+R()*.55}one(x,z,cell,sz)}
      for(let i=0;i<420;i++){const t=Math.PI*(1.15+R()*.8),q=1.015+R()*.05,x=LAKE.x+Math.cos(t)*LAKE.rx*q,z=LAKE.z+Math.sin(t)*LAKE.rz*q;if(bay(x,z)>.985&&bay(x,z)<1.12)one(x,z,7,1.1+R()*.9)}  // reeds
      const q=new THREE.InstancedBufferGeometry(),pos=[],u=[],id=[];for(let k=0;k<2;k++){const o=k*4;for(const[e,f]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){pos.push(k?0:e,f,k?e:0);u.push(e+.5,f)}id.push(o,o+1,o+2,o+1,o+3,o+2)}
      q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setIndex(id);q.instanceCount=a.length/4;q.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(a),4));q.setAttribute('ib',new THREE.InstancedBufferAttribute(new Float32Array(b),4));q.boundingSphere=new THREE.Sphere(new V3(),900);
      const m=matte({alphaTest:.42,side:THREE.DoubleSide},U.wet.mul(.10).add(.02),float(.05)),ia=attribute('ia','vec4'),ib=attribute('ib','vec4'),g0=positionGeometry,cs=ib.x.cos(),sn=ib.x.sin(),cell=varying(ib.y),k=floor(cell.add(.5)),t=varying(ib.z),lum=varying(ib.w),sway=sin(time.mul(1.7).add(ia.x).add(ia.z.mul(.7))).mul(.014).mul(U.wind).mul(g0.y);
      m.positionNode=ia.xyz.add(vec3(g0.x.mul(cs).add(g0.z.mul(sn)),g0.y,g0.z.mul(cs).sub(g0.x.mul(sn))).mul(ia.w)).add(vec3(sway,0,sway));
      const row=floor(k.div(4)),tx=texture(A.und,vec2(uv().x.clamp(.01,.99).add(k.sub(row.mul(4))).div(4),uv().y.clamp(.01,.985).add(float(1).sub(row)).div(2)));
      m.colorNode=vec4(tx.rgb.mul(mix(vec3(.62,.66,.62),vec3(1.0,.92,.74),t)).mul(mix(.45,1.05,uv().y)).mul(lum).mul(mix(1,.75,U.wet)).mul(shadeOf(positionWorld.xz)),tx.a.mul(smoothstep(20,120,length(cameraPosition.sub(positionWorld))).mul(.8).add(1)));m.roughnessNode=mix(float(.9),.6,U.wet);m.normalNode=cameraViewMatrix.transformDirection(normalize(vec3(0,1,0).add(U.sun.mul(.5))));
      const o=add(q,m,false,true);o.frustumCulled=false}
    // ---------------- timber: boards with joints, falu red and tarred, for cabins, decks and the jetty
    const wood=[],LT=[],board=(w,h,d,x,y,z,c,ro=.8)=>{const q=new THREE.BoxGeometry(w,h,d),p=q.attributes.position,n=q.attributes.normal,t=q.attributes.uv;for(let i=0;i<p.count;i++){const up=Math.abs(n.getY(i))>.5;t.setXY(i,up?(d>w?p.getX(i):p.getX(i)):Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),up?p.getZ(i):p.getY(i))}q.translate(x,y,z);const o=q.toNonIndexed(),cc=new Float32Array(o.attributes.position.count*4);for(let i=0;i<cc.length;i+=4)cc.set([c[0],c[1],c[2],ro],i);o.setAttribute('vc',new THREE.BufferAttribute(cc,4));return o};
    const RED=[.235,.040,.024],WHITE=[.62,.61,.57],TAR=[.055,.047,.042],GREY=[.24,.215,.185],STONE=[.17,.165,.16];
    const cabin=([x,z,w,d,h,ry,porch])=>{const y=gy(x,z),L=[],M=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z),B=(...a)=>L.push(board(...a)),rh=d*.40,b=.55;
      B(w+.1,1.6,d+.1,0,b-.8,0,STONE,-1);B(w,h,d,0,b+h/2,0,RED);
      // gables and roof
      {const p=[],uvs=[];for(const s of[1,-1]){const X=s*w/2,v=[[X,b+h,s*d/2],[X,b+h,-s*d/2],[X,b+h+rh,0]];for(const e of v){p.push(...e);uvs.push(e[2],e[1])}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));q.computeVertexNormals();const cc=[];for(let i=0;i<6;i++)cc.push(...RED,.8);q.setAttribute('vc',new THREE.Float32BufferAttribute(cc,4));L.push(q)}
      const sl=Math.hypot(d/2+.55,rh*(d/2+.55)/(d/2)),an=Math.atan2(rh,d/2);for(const s of[1,-1]){const q=board(w+1.1,.10,sl,0,0,s*sl/2,[.075,.066,.062],-1);q.rotateX(s*an);q.translate(0,b+h+rh+.06,0);L.push(q);for(const e of[-1,1]){const r=board(.07,.24,sl+.02,e*(w/2+.56),-.07,s*sl/2,WHITE,-1);r.rotateX(s*an);r.translate(0,b+h+rh+.06,0);L.push(r)}}
      B(.75,1.5,.75,-w*.18,b+h+rh*.95,-.35,[.21,.10,.075],-1);B(.9,.12,.9,-w*.18,b+h+rh*.95+.8,-.35,STONE,-1);
      for(const e of[-1,1])for(const f of[-1,1]){B(.17,h,.17,e*(w/2-.03),b+h/2,f*(d/2-.03),WHITE,-1)}
      const win=(cx,cy,f,ww=1.05,hh=1.2)=>{const Z=f*(d/2+.03);B(ww+.26,hh+.26,.07,cx,cy,Z,WHITE,-1);const q=new THREE.PlaneGeometry(ww,hh);if(f<0)q.rotateY(Math.PI);q.translate(cx,cy,Z+f*.045);LT.push(q.applyMatrix4(M));B(.05,hh,.03,cx,cy,Z+f*.05,WHITE,-1);B(ww,.05,.03,cx,cy+hh*.12,Z+f*.05,WHITE,-1)};
      const nw=Math.max(2,Math.round(w/2.9)),door=Math.floor(nw/2);for(let k=0;k<nw;k++){const cx=-w/2+w*(k+.5)/nw;if(k===door){B(1.2,2.2,.06,cx,b+1.1,d/2+.03,WHITE,-1);B(.96,2.02,.05,cx,b+1.02,d/2+.06,[.05,.10,.075],-1)}else win(cx,b+1.55,1);win(cx,b+1.55,-1)}
      for(const e of[-1,1]){const Z=e*(w/2+.03);for(const[a,ww,hh]of[[WHITE,.95,1.15],[[.03,.035,.04],.72,.92]]){B(a===WHITE?.07:.09,hh,ww,Z,b+h*.98,0,a,-1)}}
      if(porch){const D=2.7,Y=b-.06;B(w+.6,.10,D,0,Y,d/2+D/2,GREY);for(let k=0;k<=4;k++){const px=-w/2-.2+(w+.4)*k/4;B(.11,1.55,.11,px,Y-.75,d/2+D-.12,GREY,-1);if(k!==2){B(.09,1.0,.09,px,Y+.5,d/2+D-.12,WHITE,-1)}}for(const e of[-1,1]){const X=e*(w/4+.4),l=w/2-.9;for(const q of[.98,.55])B(l+.35,.07,.06,X,Y+q,d/2+D-.12,WHITE,-1);B(.06,.07,D-.2,e*(w/2+.2),Y+.98,d/2+D/2,WHITE,-1);B(.06,.07,D-.2,e*(w/2+.2),Y+.55,d/2+D/2,WHITE,-1)}for(let k=0;k<3;k++)B(1.6,.10,.32,0,Y-.17-k*.17,d/2+D+.16+k*.3,GREY,-1)}
      for(const q of L)wood.push(q.applyMatrix4(M));solid(x-w/2,x+w/2,z-d/2,z+d/2,h+rh)};
    CABINS.forEach(cabin);
    // jetty, bathing hut and a rowing boat
    {const jx=14,jz=LAKE.z-LAKE.rz*1.02;const wl=LAKE.y;for(let k=0;k<9;k++){wood.push(board(2.2,.10,2.5,jx,wl+.55,jz+k*2.52,GREY));for(const e of[-1,1])wood.push(board(.16,2.6,.16,jx+e*1.0,wl-.5,jz+k*2.52,TAR,-1))}wood.push(board(8,.10,4,jx,wl+.55,jz+24.2,GREY));
      const b=new THREE.SphereGeometry(1,12,8,0,6.283,1.35,1.8);b.scale(.75,.62,2.1);b.translate(jx-3.2,wl+.35,jz+14);g.B.push(paintG(b,[.50,.49,.45],.6))}
    // log piles by the forest road
    for(const[x,z,ry]of PILES){const y=gy(x,z),l=[],r=.17;for(let row=0;row<6;row++)for(let i=0;i<9-row;i++){const q=.15+R()*.05,cx=(i-(8-row)/2)*.355,cy=.2+row*.30,L=4.6+R()*.4,c=.8+R()*.4,o=(R()-.5)*.25,a=new THREE.CylinderGeometry(q,q,L,8,1,true);a.rotateX(Math.PI/2);a.translate(cx,cy,o);l.push(paintG(a,[.15*c,.085*c,.050*c],.9));for(const e of[-1,1]){const f=new THREE.CircleGeometry(q,8);if(e<0)f.rotateY(Math.PI);f.translate(cx,cy,o+e*L/2);l.push(paintG(f,[.50*c,.35*c,.18*c],.85))}}for(const q of l){q.rotateY(ry);q.translate(x,y,z);g.B.push(q)}solid(x-3,x+3,z-3,z+3,2)}
    // split-rail fence with slanting poles along the edge of the wood
    {let n=0;for(const[s0,s1,d]of[[.255,.30,23.2],[.60,.635,23],[.80,.845,23.4],[.03,.06,24]])for(const sd of[1,-1]){let p=null;for(let s=s0*T.L;s<s1*T.L;s+=1.55){const o=T.pos(s,d*sd,{});if(!free(o.x,o.z,-.2)||!clearOf(o.x,o.z,0)||(p&&Math.hypot(p.x-o.x,p.z-o.z)>3.2)){p=null;continue}const q={x:o.x,z:o.z,y:gy(o.x,o.z)};if(n++>150)break;const c=0x6b6256;g.B.push(paintG(cyl(.032,P3(q.x-.09,q.y-.2,q.z),P3(q.x-.05,q.y+1.35,q.z),4),c,.9),paintG(cyl(.032,P3(q.x+.09,q.y-.2,q.z),P3(q.x+.05,q.y+1.3,q.z),4),c,.9));if(p)for(let k=0;k<3;k++){const a=.05+k*.36;g.B.push(paintG(cyl(.040,P3(p.x,p.y+a,p.z),P3(q.x,q.y+a+.52,q.z),4,.03),0x7a7062,.9))}p=q}}}
    // stumps and windfalls
    for(let i=0,n=0;i<900&&n<26;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=23+R()*14,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(!free(x,z,1)||!clearOf(x,z,3)||H.rocks.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+.5))continue;const y=gy(x,z);n++;if(n%3){const r=.16+R()*.14;g.B.push(paintG(cyl(r*1.35,P3(x,y-.1,z),P3(x,y+.55,z),9,r),[.10,.068,.045],.9));const f=new THREE.CircleGeometry(r*.98,9);f.rotateX(-Math.PI/2);f.translate(x,y+.555,z);g.B.push(paintG(f,[.34,.25,.15],.9));continue}
      const a=R()*6.28,L=5+R()*6,x1=x+Math.cos(a)*L,z1=z+Math.sin(a)*L;if(!free(x1,z1,0)||!clearOf(x1,z1,1))continue;g.B.push(paintG(cyl(.17,P3(x,y+.14,z),P3(x1,gy(x1,z1)+.12,z1),7,.08),[.13,.088,.06],.9))}
    // look-out tower on the hill and a mast far away
    {const x=214,z=150,y=gy(x,z),h=25;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])g.B.push(paintG(cyl(.17,P3(x+a*3,y-1,z+b*3),P3(x+a*1.5,y+h,z+b*1.5),6),TAR,.9));for(let k=0;k<6;k++){const q=3-1.5*k/6,q2=3-1.5*(k+1)/6,y0=y+h*k/6,y1=y+h*(k+1)/6;for(const s of[-1,1]){g.B.push(paintG(cyl(.09,P3(x-q,y0,z+s*q),P3(x+q2,y1,z+s*q2),4),TAR,.9),paintG(cyl(.09,P3(x+s*q,y0,z-q),P3(x+s*q2,y1,z+q2),4),TAR,.9))}}
      wood.push(board(4.6,.2,4.6,x,y+h,z,GREY),board(3.2,2.4,3.2,x,y+h+1.3,z,RED),board(3.5,.2,3.5,x,y+h+2.6,z,TAR,-1),board(4.6,.08,.08,x,y+h+1.1,z+2.3,WHITE,-1),board(4.6,.08,.08,x,y+h+1.1,z-2.3,WHITE,-1),board(.08,.08,4.6,x+2.3,y+h+1.1,z,WHITE,-1),board(.08,.08,4.6,x-2.3,y+h+1.1,z,WHITE,-1))}
    {const x=-470,z=-360,y=gy(x,z);for(let k=0;k<9;k++)g.S.push(paintG(cyl(1.1,P3(x,y+k*12,z),P3(x,y+k*12+12,z),5,1.0),k%2?0xe8e6e0:0xb0201a,.6))}
    {const q=mergeGeometries(wood),m=std({}),v=attribute('vc','vec4'),t=uv(),pl=fract(t.x.div(.17)),id=floor(t.x.div(.17)),j=smoothstep(.0,.09,pl).mul(smoothstep(1,.91,pl)),k=smoothstep(-.5,.5,v.w),w=positionWorld,n=nz(vec2(w.x.add(w.z),w.y.mul(.35)),1.3),r=fract(sin(id.mul(12.9898)).mul(43758.5));
      const bat=smoothstep(.28,.36,abs(pl.sub(.5))).oneMinus();
      m.colorNode=v.rgb.mul(mix(1,mix(.32,1,j).mul(r.mul(.22).add(.86)).mul(bat.mul(.14).add(.93)),k)).mul(n.x.mul(.09).add(n.y.mul(.06)).add(1)).mul(mix(1,.62,U.wet)).mul(shadeOf(w.xz));m.roughnessNode=mix(.84,.45,U.wet);add(q,m,false,true)}
    {const m=std({roughness:.10});m.colorNode=vec3(.018,.022,.026);m.emissiveNode=vec3(1,.62,.26).mul(U.lamp).mul(1.5);add(mergeGeometries(LT),m,false,false)}
    flush(g,false);
    // ---------------- the lake: still and dark, the far wood stands on its head in it
    {const pos=[LAKE.x,LAKE.y,LAKE.z],idx=[],n=72;for(let r=1;r<=6;r++)for(let i=0;i<n;i++){const a=i/n*6.2832,f=r/6*1.32;pos.push(LAKE.x+Math.cos(a)*LAKE.rx*f,LAKE.y,LAKE.z+Math.sin(a)*LAKE.rz*f)}for(let i=0;i<n;i++){idx.push(0,1+(i+1)%n,1+i);for(let r=0;r<5;r++){const a=1+r*n+i,b=1+r*n+(i+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}}
      const p=positionWorld.xz,v=cameraPosition.sub(positionWorld),e=v.y.div(length(v)),an=v.x.atan(v.z),br=nz(p,38).x,rip=nz(p.add(vec2(time.mul(.35),time.mul(.2))),3.1).xy.add(nz(p.mul(vec2(1.6,.5)).sub(vec2(time.mul(.3),0)),1.3).xy.mul(.6)),calm=smoothstep(-.5,.7,br).mul(.75).add(.25);
      const nn=normalize(vec3(rip.x.mul(calm).mul(.035),1,rip.y.mul(calm).mul(.035)));
      // the mirrored wood: dark up to the height of the tree tops on the far shore, broken by the ripples
      const tn=texture(A.nz,vec2(an.mul(3.1),.31)).level(0).rgb.sub(.5),el=e.add(rip.y.mul(calm).mul(.05)),top=float(.17).add(tn.x.mul(.10)).add(tn.z.mul(.05)),tree=smoothstep(top.add(.035),top.sub(.035),el),fr=float(.04).add(float(.96).mul(e.clamp(0,1).oneMinus().pow(5)));
      const m=matte({},tree.mul(.93).oneMinus(),float(.5));m.colorNode=vec3(.008,.011,.009).add(vec3(.012,.018,.010).mul(tree).mul(fr));m.roughnessNode=mix(float(.06),.16,calm.mul(U.wet.mul(.6).add(.4)));m.normalNode=cameraViewMatrix.transformDirection(nn);H.water=add(geo(pos,idx,{uv:[pos.filter((_,i)=>i%3!==1),2]}),m,false,false)}
    // ---------------- light standing in the air between the trunks, and mist when it rains
    const quad=(list,w)=>{const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));q.setIndex([0,1,2,1,3,2]);q.instanceCount=list.length/4;q.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array(list),4));q.boundingSphere=new THREE.Sphere(new V3(),900);return q};
    H.amt=uniform(0);H.fog=uniform(0);
    {const l=[];for(let i=0;i<5000&&l.length<130*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=22+R()*26,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(!free(x,z,0)||den(x,z)<.25)continue;l.push(x,gy(x,z)-.3,z,.35+R())}
      const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}),ia=attribute('ia','vec4'),q=positionGeometry,L=U.sun,to=cameraPosition.sub(ia.xyz),sd=normalize(cross(L,to)),len=float(13).add(ia.w.mul(9));
      m.positionNode=ia.xyz.add(L.mul(q.y.mul(len))).add(sd.mul(q.x.mul(ia.w.mul(1.5).add(.5))));const P=varying(m.positionNode),vd=P.sub(cameraPosition),dl=length(vd),f=dot(vd.div(dl),L).max(0),t=uv();
      m.colorNode=vec3(1,.80,.52).mul(H.amt).mul(f.pow(3).mul(.9).add(.05)).mul(smoothstep(0,.5,t.x).mul(smoothstep(1,.5,t.x)).pow(1.5)).mul(smoothstep(0,.12,t.y)).mul(smoothstep(1,.35,t.y)).mul(smoothstep(8,26,dl)).mul(smoothstep(260,120,dl));m.opacityNode=float(1);
      const o=H.shafts=add(quad(l),m,false,false);o.frustumCulled=false;o.renderOrder=2}
    {const l=[];for(let i=0;i<5000&&l.length<110*4;i++){const j=Math.floor(R()*T.N),s=R()<.5?1:-1,d=27+R()*34,x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(!free(x,z,4)||z<-126&&z>-134)continue;l.push(x,gy(x,z)-.8,z,.6+R())}
      for(let i=0;i<14;i++)l.push(LAKE.x+(R()-.5)*170,LAKE.y-.6,LAKE.z+(R()-.5)*110,1.1+R()*.6);
      const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}),ia=attribute('ia','vec4'),q=positionGeometry,to=cameraPosition.xz.sub(ia.xz),dr=normalize(to);
      m.positionNode=ia.xyz.add(vec3(dr.y,0,dr.x.negate()).mul(q.x.mul(ia.w.mul(17).add(9)).add(sin(time.mul(.05).add(ia.x)).mul(2)))).add(vec3(0,q.y.mul(ia.w.mul(4.5).add(2.6)),0));
      const t=uv(),s=varying(ia.x.mul(.137).add(ia.z.mul(.071))),n=texture(A.nz,vec2(t.x.mul(.23).add(s).add(time.mul(.004)),t.y.mul(.10).add(s.mul(.7)))).rgb,d=length(varying(vec3(ia.xyz)).sub(cameraPosition));
      m.colorNode=U.hazeCol.mul(1.06);m.opacityNode=smoothstep(0,.32,t.x).mul(smoothstep(1,.68,t.x)).mul(smoothstep(0,.28,t.y)).mul(smoothstep(1,.35,t.y)).mul(smoothstep(.25,.72,n.x.mul(.65).add(n.y.mul(.35)))).mul(H.fog).mul(smoothstep(14,34,d));
      const o=H.mist=add(quad(l),m,false,false);o.frustumCulled=false;o.renderOrder=3}},
  setWeather(H,w){if(!H.amt)return;H.amt.value=w==='gold'?.62:w==='day'?.13:0;H.fog.value=w==='rain'?.62:w==='gold'?.16:0;H.shafts.visible=H.amt.value>0;H.mist.visible=H.fog.value>0}};
