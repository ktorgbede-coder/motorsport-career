// Akamori: floodlit racing after sunset. A town on the slope behind Turn 1, a wooded ridge, maples, a shrine on the hill. Interface: CONTRACT.md.
// The one shadow-casting light of the game is the floodlight here; a baked map of light pools (LM) shapes it over the circuit, so everything that receives light follows it, karts included.
import * as THREE from 'three/webgpu';
import {Fn,If,Loop,vec2,vec3,vec4,float,texture,attribute,uniform,uniformArray,positionWorld,positionGeometry,cameraPosition,cameraWorldMatrix,normalWorld,smoothstep,mix,normalize,length,dot,max,exp,uv,varying,time,floor,fract,sin,abs,step,normalMap} from 'three/tsl';
import valley from './valley.js';
import {EXTENT} from '../sites.js';
const ss=THREE.MathUtils.smoothstep,FX=[-260,-200,520,400]; // area of the light map: x0, z0, width, depth in metres
const KEY=uniform(new THREE.Color(1,1,1)),GLOW=uniform(new THREE.Color(1,.5,.2)),AIR=uniform(.5);
const NL=32,LP=Array.from({length:NL},()=>new THREE.Vector4(0,20,0,0)),LC=Array.from({length:NL},()=>new THREE.Vector3(1,1,1)),ulp=uniformArray(LP,'vec4'),ulc=uniformArray(LC,'vec3'); // lamps mirrored by wet ground
const HILL=[44,250],DZ=34,envs={};let sheets=null;
// colour of the lamps: most are neutral, some cooler, some older and warmer
const LAMPS=[[1,.965,.89],[.90,.965,1.07],[1,.965,.89],[1.08,.92,.70],[.96,.97,.97]],lampOf=m=>LAMPS[Math.floor(Math.abs(Math.sin(m[0]*12.9+m[1]*78.2)*437.5)%1*LAMPS.length)];
// where maple leaves lie on the grass: filled once the trees stand
const LW=520,LH=400,litD=new Uint8Array(LW*LH*4),litT=new THREE.DataTexture(litD,LW,LH);litT.minFilter=litT.magFilter=THREE.LinearFilter;
// faint shadows of the karts, one for each of the masts that light them from the sides
const NK=36,NSH=3,SHD={g:null,a:null,b:null,masts:[]};
const board={c:null,t:null,age:9,back:null,font:''},INK=['#ffd100','#d8dde2','#d08a4a','#6fe0ff','#6fe0ff','#6fe0ff','#6fe0ff'];
export default {id:'evening',
  // u: only the direction of the floodlight; the sun has set (its afterglow is painted into the sky, towards +x)
  weather:{
    day:{sky:'evening_dusk.hdr',u:.595,el:38,I:5.9,c:0xfff0da,exp:.84,env:.95,haze:[.075,.085,.150],hd:.00055,wet:0,warm:[1.0,1,1.02],fx:[.95,.93,.9],lamp:.85,wind:.6,air:1.1},
    gold:{sky:'evening_night.hdr',u:.595,el:38,I:5.0,c:0xf6f3ff,exp:.90,env:1.05,haze:[.028,.040,.085],hd:.0006,wet:0,warm:[.985,1,1.04],fx:[.9,.92,.96],lamp:1,wind:.4,air:1.3},
    rain:{sky:'evening_rain.hdr',u:.595,el:38,I:4.8,c:0xf2f2ff,exp:.95,env:1.1,haze:[.060,.064,.085],hd:.0017,wet:1,warm:[.98,1,1.03],fx:[.8,.84,.9],lamp:1,wind:1.1,air:2.4}},
  odds:{day:.5,gold:.25,rain:.25},
  textures:valley.textures,
  // red maples (isl), yellow ginkgos (sml), dark cedars (fir) and other broadleaves (jac): the shapes of the valley, autumn colours
  species:{
    jac:{...valley.species.jac,hue:[.62,.60,.62],leaf:[.62,.52,.42]},
    jac:valley.species.jac&&{...valley.species.jac,hue:[.50,.74,.62],leaf:[.44,.60,.44]},
    evening_mom:{size:1.22,hue:[1.02,.90,.92],leaf:[1.05,.92,.92],crown:[4.8,4.8,1.9,4.9,.17],keep:true},
    evening_kae:{size:1.2,hue:[1.02,.94,.86],leaf:[1.05,.96,.86],crown:[4.6,4.6,1.7,4.6,.17],keep:true},
    fir:{...valley.species.fir,hue:[.22,.33,.34],size:.98}},
  near:{isl:'evening_mom',sml:'evening_kae'},
  clear:[[25,63,130,270],[118,246,-88,14]],   // shrine path, food stalls
  look:{glow:.34,wetSun:.05,roof:[.20,.22,.25],fascia:['#0a1024'],wall:0xd9dad8,tents:[0xb01424,0xf2efe6,0x1d3f8a,0xf2efe6,0xb01424,0xe08a18,0xf2efe6]},
  textures:[['gr_c','gr_c.jpg',1,1],['gr_n','evening_lawn_n.jpg',0,1],['gr2_c','gr2_c.jpg',1,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1],['lawn_c','evening_lawn_c.jpg',1,1],['leaf_c','evening_leaf_c.jpg',1,1],['tile_c','evening_tile_c.jpg',1,1],['tile_n','evening_tile_n.jpg',0,1],['stone_c','evening_stone_c.jpg',1,1],['stone_n','evening_stone_n.jpg',0,1],['conc_c','evening_conc_c.jpg',1,1],['conc_n','evening_conc_n.jpg',0,1],['wood_c','evening_wood_c.jpg',1,1]],
  ground:{near({A,nz},p){const n=nz(p,53),n2=nz(p,9.1),n3=nz(p,2.3),a=texture(A.lawn_c,p.div(2.7)).rgb,b=texture(A.gr_c,vec2(p.y,p.x.negate()).div(2.1)).rgb,far=nz(p,171);
      const g=mix(a.mul(vec3(.52,.62,.42)),b.mul(vec3(.80,.74,.90)),n.x.mul(.34).add(n2.y.mul(.22)).add(.5).clamp(0,1)).mul(n2.x.mul(.11).add(n3.z.mul(.07)).add(far.y.mul(.12)).add(1));
      const moss=smoothstep(.5,1.5,n2.z.add(n.y.mul(.7))).mul(.45),g2=mix(g,g.mul(vec3(.72,.92,.46)),moss);
      const m=texture(litT,p.sub(vec2(FX[0],FX[1])).div(vec2(FX[2],FX[3]))).level(0).r,lv=texture(A.leaf_c,p.div(1.55)).rgb;const k=smoothstep(.34,.62,m.add(n3.x.mul(.16)).add(n2.y.mul(.10)).add(lv.r.mul(.35)).sub(.12));
      return mix(g2,lv.mul(mix(vec3(1.05,.34,.22),vec3(1.05,.66,.26),n2.x.mul(.4).add(.4).clamp(0,1))),k.mul(.85))},rough:[1.02,.94,.82],floor:[.030,.022,.012],
    far({A,nz},p,n2){return valley.ground.far({A,nz},p,n2).mul(.75)}},
  // the land rises to the town in the east, the shrine hill in the south and a ridge all round
  far(x,z,y){const o=Math.max(Math.abs(x)-EXTENT.w/2-6,Math.abs(z)-EXTENT.h/2-6);if(o<=0)return y;const k=ss(o,0,60),r=Math.hypot(x,z),a=Math.atan2(z,x);
    const open=1-.72*(1-ss(Math.abs(a+.06),.30,.75));const town=40*ss(x,230,760)*(1-ss(Math.abs(z+20),260,620)),hill=19*(1-ss(Math.hypot(x-HILL[0],z-HILL[1]),13,56));
    const ridge=ss(r,430,1080)*(92+46*Math.sin(a*3+.8)+24*Math.sin(a*7+2)+12*Math.sin(a*17));return y+k*(town+ridge*open)+hill},
  woods(H){const w=valley.woods(H),T=H.T;return(x,z)=>{if(Math.hypot(x-HILL[0],z-HILL[1])<62&&!(Math.abs(x-HILL[0])<13&&z<HILL[1]+15))return T.dist(x,z)>45?.85:0;
    let f=w(x,z);const r=Math.hypot(x,z);if(r>560)f=Math.max(f,.9);if(x>125&&Math.abs(z+30)<230){const t=ss(x,215,270)*(1-ss(x,560,700));f*=1-.86*t;if(z>-90&&z<16&&x<250)f=0}return f}},
  scatter(H){const R=H.R,put=H.put;valley.scatter({...H,put(k,x,z,s,n,sy){const e=H.ell(x,z),c=Math.sin(x*.047+1)*Math.cos(z*.039)+.5*Math.sin(x*.11-z*.09),q=R(),low=s<.55&&e<152;
    if(low)k=q<.75?'jac':c>.3?'evening_mom':'evening_kae';else k=Math.hypot(x-HILL[0],z-HILL[1])<70?(q<.42?'evening_mom':q<.82?'fir':'evening_kae'):c>.62&&q<.7?'evening_mom':c<-.72&&q<.6?'evening_kae':q<.60?'fir':'jac';
    if(k[0]==='e')return put(k,x,z,.8+R()*.55,n,.95+R()*.25);
    return put(k,x,z,s*(k==='fir'?1.12:1),n,k==='fir'?sy*1.12:sy)}})},
  // ---- lamps mirrored by the wet asphalt: long, broken streaks towards the camera, from the real place of every lamp
  wetGlow(H,p,pud){return Fn(()=>{const o=vec3(0).toVar();If(H.U.wet.greaterThan(.02),()=>{
      const v=normalize(cameraPosition.sub(positionWorld)),n1=H.nz(p.add(vec2(time.mul(.02),0)),1.9),n=normalize(vec3(n1.x.mul(.022),1,n1.y.mul(.022)).mul(vec3(1,1,1))),k=pud.clamp(0,1),a=mix(.088,.032,k),a2=a.mul(a),nv=dot(n,v).max(.02);
      Loop(NL,({i})=>{const q=ulp.element(i),d=q.xyz.sub(positionWorld),r2=dot(d,d),l=d.div(r2.sqrt()),h=normalize(l.add(v)),nh=dot(n,h).clamp(0,1),nl=dot(n,l).max(0),vh=dot(v,h).clamp(0,1),b=nh.mul(nh).mul(a2.sub(1)).add(1);
        const D=a2.div(b.mul(b).mul(3.1416)),F=vh.oneMinus().pow(5).mul(.94).add(.03),G=float(.5).div(mix(nl.mul(nv).mul(2),nl.add(nv),a).add(.02));o.addAssign(ulc.element(i).mul(q.w.div(r2.add(60)).mul(D.mul(F).mul(G).mul(nl)).mul(.62).min(3.6)))})});
      return o.mul(H.U.lamp).mul(H.U.wet)})()},
  landmarks(H){const{A,R,P3,T,HALF,W,U,gy,h,site,scene,group,flush,box,strut,cyl,paintG,solid,add,std,canvas,mergeGeometries,nz}=H,FONT=H.FONT,g=group();
    const TX=(i)=>[T.X[i],T.Z[i]],{bx}=H;
    // scanned roof tiles, stone and planks: laid along each face, sc metres per picture
    const TILE=[],STONE=[],WOOD=[],tex=(L,g0,c,sc)=>{const o=paintG(g0,c,.8),p=o.attributes.position,n=o.attributes.normal,t=new Float32Array(p.count*2);for(let i=0;i<p.count;i+=3){let a=0,b=0,q=0;for(let k=0;k<3;k++){a+=n.getX(i+k);b+=n.getY(i+k);q+=n.getZ(i+k)}const l=Math.hypot(a,b,q)||1;a/=l;b/=l;q/=l;const w=Math.hypot(a,q);for(let k=0;k<3;k++){const x=p.getX(i+k),y=p.getY(i+k),z=p.getZ(i+k);if(w<.12)t.set([x/sc,z/sc],(i+k)*2);else{const dx=a/w,dz=q/w,u=z*dx-x*dz;t.set([u/sc,Math.abs(b)>.2?-(x*dx+z*dz)/Math.abs(b)/sc:y/sc],(i+k)*2)}}}o.setAttribute('uv',new THREE.BufferAttribute(t,2));L.push(o)};
    // ================================ light that shines by itself: [r,g,b] and strength, one draw for all of it
    const GL=[],glow=(q,c,k)=>{GL.push(paintG(q,c,k));return q},quad=(w,hh,x,y,z,ry,c,k)=>{const q=new THREE.PlaneGeometry(w,hh);q.rotateY(ry);q.translate(x,y,z);glow(q,c,k)};
    // halos and distant lamps: camera-facing, additive, one draw. [x,y,z,size, r,g,b, ax,ay,az] (a: direction it shines in, 0 = all round)
    const HA=[],halo=(x,y,z,s,c,a)=>HA.push([x,y,z,s,...c,...(a||[0,0,0])]);
    let nl=0;const mirror=(x,y,z,I,c)=>{if(nl<NL){LP[nl].set(x,y,z,I);LC[nl++].set(...c)}};
    // ================================ floodlight masts: chosen one by one so that every piece of track is reached
    const near2=(x,z,r)=>site.trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<r),re=site.rescue,cand=[];
    const inPad=(x,z)=>x>-97&&x<97&&z<-57;
    {const F=W.fence,c=F.length;for(let i=0;i<c;i+=2){const a=F[i],b=F[(i+3)%c],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let nx=(b[1]-a[1])/l,nz_=-(b[0]-a[0])/l;const t=T.nearest(...a);if(nx*(T.X[t]-a[0])+nz_*(T.Z[t]-a[1])>0){nx=-nx;nz_=-nz_}for(const e of[4.5,7]){const x=a[0]+nx*e,z=a[1]+nz_*e;if(T.dist(x,z)>=22&&!inPad(x,z)&&!near2(x,z,6)&&!site.keep.some(k=>x>k[0]-2&&x<k[2]+2&&z>k[1]-2&&z<k[3]+2))cand.push([x,z])}}
     for(let x=-120;x<=118;x+=3)for(let z=-46;z<=136;z+=3)if(T.dist(x,z)>HALF+11.5&&!W.inTar(x,z)&&!W.inGravel(x,z)&&!near2(x,z,6)&&!(re&&Math.hypot(x-re.x-3,z-re.z-4)<13)&&!W.tyres.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.5)&&!inPad(x,z)&&!H.placed.some(p=>p.near&&Math.hypot(p.x-x,p.z-z)<7)){if(!(Math.abs(x+14)<13&&z<-20))cand.push([x,z,1])}}
    const HM=23,aimOf=([x,z])=>{const i=T.nearest(x,z),ax=T.X[i]-x,az=T.Z[i]-z,l=Math.hypot(ax,az);return[ax/l,az/l]},power=(m,x,z)=>{const f=m[4]?0:19,d=Math.hypot(x-m[0]-m[2]*f,z-m[1]-m[3]*f),b=((x-m[0])*m[2]+(z-m[1])*m[3]);return(m[4]?.62:.80*ss(b,-9,5))*Math.pow(1+(d/21)**2,-2)*(m[5]||1)};
    const S=[];for(let i=0;i<T.N;i+=7)S.push(TX(i));const C=cand.map(c=>[c[0],c[1],...aimOf(c),c[2]||0]),E=S.map(()=>0),M=[];
    // floodlights on the roof of the stand and on two poles beside it do the main straight
    const ROOF=[[-15,-76.2,0,1,0,.52],[2,-76.2,0,1,0,.52],[19,-76.2,0,1,0,.52]];S.forEach((s,i)=>{for(const m of ROOF)E[i]+=power(m,...s)});
    for(let k=0;k<25;k++){let b=null;for(const c of C){if(M.some(m=>Math.hypot(m[0]-c[0],m[1]-c[1])<25))continue;let q=0;S.forEach((s,i)=>{const e=E[i];if(e<.66)q+=Math.min(.66-e,power(c,...s))});if(!b||q>b[0])b=[q,c]}if(!b||b[0]<.02)break;M.push(b[1]);S.forEach((s,i)=>E[i]+=power(b[1],...s))}
    W.masts=M;const LAMP=[];
    for(const m of M){const[x,z,ax,az]=m,y=gy(x,z),top=y+HM,ry=Math.atan2(ax,az),sx=az,sz=-ax;g.S.push(paintG(cyl(.27,P3(x,y-.5,z),P3(x,top-1,z),10,.15),0x8b9096,.45));box(g,1.1,.7,1.1,x,y+.1,z,[.30,.29,.28],.9,ry);box(g,.42,1.1,.28,x+ax*.3,y+1.7,z+az*.3,0x9a9d9f,.5,ry);
      for(let k=0;k<11;k++)strut(g,P3(x-ax*.42,y+2.5+k*1.75,z-az*.42),P3(x-ax*.42,y+4.3+k*1.75,z-az*.42),.02,4);
      const sides=m[4]?[1,-1]:[1];for(let r=0;r<3;r++){const Y=top-1.2+r*1.05;for(const s of sides)strut(g,P3(x-sx*2.5+ax*.2*s,Y,z-sz*2.5+az*.2*s),P3(x+sx*2.5+ax*.2*s,Y,z+sz*2.5+az*.2*s),.05,6);
        for(const s of sides)for(let q=0;q<5;q++){const u=(q-2)*1.05,put=(o,l)=>{o.rotateX(.62);o.rotateY(ry+(s<0?Math.PI:0)+(q-2)*.13*s);o.translate(x+sx*u+ax*.42*s,Y+.1,z+sz*u+az*.42*s);l.push(o)};const b=new THREE.BoxGeometry(.78,.66,.22);put(b,[]);g.B.push(paintG(b,0x1c1e21,.5));const f=new THREE.PlaneGeometry(.68,.56);f.translate(0,0,.115);put(f,LAMP)}}
      for(const e of[-2.45,2.45])strut(g,P3(x+sx*e,top-1.4,z+sz*e),P3(x+sx*e,top+1.2,z+sz*e),.05,6);
      for(const s of sides){const c=lampOf(m),k=.62+R()*.5;for(let r=0;r<3;r++)halo(x+ax*.9*s+sx*(R()-.5)*3,top-1.1+r*1.05,z+az*.9*s+sz*(R()-.5)*3,3.4+R()*3.4,c.map(v=>v*k*(.55+R()*.5)),[ax*.86*s,-.5,az*.86*s])}mirror(x+ax*.6,top,z+az*.6,m[4]?1500:1700,lampOf(m))}
    for(const[x,z]of ROOF){const Y=W.stand[4]+9.35;for(let q=0;q<6;q++){const u=x+(q-2.5)*1.0,b=new THREE.BoxGeometry(.78,.6,.22),f=new THREE.PlaneGeometry(.68,.5);f.translate(0,0,.115);for(const o of[b,f]){o.rotateX(.75);o.translate(u,Y,z-1)}g.B.push(paintG(b,0x1c1e21,.5));LAMP.push(f);strut(g,P3(u,Y-.7,z-1.1),P3(u,Y,z-1.1),.03,5)}halo(x-1.6,Y,z-.3,4.4,[.8,.78,.72],[0,-.5,.86]);halo(x+1.5,Y,z-.3,5.6,[.75,.73,.68],[0,-.5,.86]);mirror(x,Y,z,900,[1,.97,.90])}
    {const m=std({roughness:.4});m.colorNode=vec3(.6);m.emissiveNode=vec3(1,.96,.88).mul(U.lamp).mul(30);add(mergeGeometries(LAMP),m,false,false)}
    // ---- light map: r floodlight, g warm light of stalls, lanterns and shrine
    const warmAt=[],w8=(x,z,r,k)=>warmAt.push([x,z,r,k]);
    const bake=()=>{const w=FX[2]/2,d=FX[3]/2,D=new Uint16Array(w*d*4),half=THREE.DataUtils.toHalfFloat,one=half(1);const med=E.slice().sort((a,b)=>a-b)[E.length>>1];
      for(let j=0;j<d;j++)for(let i=0;i<w;i++){const x=FX[0]+i*2+1,z=FX[1]+j*2+1;let e=0,q=0,cr=0,cg=0,cb=0;for(const m of M){const w=power(m,x,z);if(w<.002)continue;const c=lampOf(m),k=w*w;e+=w;cr+=k*c[0];cg+=k*c[1];cb+=k*c[2]}for(const m of ROOF){const w=power(m,x,z);e+=w;cr+=w*w;cg+=w*w*.97;cb+=w*w*.9}{const k=Math.max(cr,cg,cb)||1;cr/=k;cg/=k;cb/=k}e=Math.pow(e/med,2.5);e=1.05*e/(1+Math.max(0,e-.7)*.50);
        const pd=ss(x,-104,-84)*(1-ss(x,92,112))*ss(z,-126,-112)*(1-ss(z,-74,-64));e=Math.max(e,.52*pd);const st=T.dist(x,z);if(st<30)e=Math.max(e,.15*(1-ss(st,5,14)));if(!cr)cr=cg=cb=1;
        for(const[a,b,r,k]of warmAt){const u=Math.hypot(x-a,z-b)/r;if(u<2.5)q+=k*Math.exp(-u*u*1.6)}const ed=ss(Math.min(i,w-1-i,j,d-1-j),0,14);D.set([half(e*ed*cr),half(e*ed*cg),half(e*ed*cb),half(q*ed)],(j*w+i)*4)}
      const t=new THREE.DataTexture(D,w,d,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};
    // ================================ cones of lit air under the masts
    {const G=M.flatMap(m=>(m[4]?[1,-1]:[1]).map(s=>{const q=new THREE.CylinderGeometry(1.8,12.5,1,28,1,true),p=q.attributes.position,b=[],y=gy(m[0],m[1])+HM,X=m[0]+m[2]*.8*s,Z=m[1]+m[3]*.8*s,x1=m[0]+m[2]*21*s,z1=m[1]+m[3]*21*s,y1=gy(x1,z1)-1;for(let i=0;i<p.count;i++){const t=.5-p.getY(i);b.push(t);p.setXYZ(i,p.getX(i)+X+(x1-X)*t,y+(y1-y)*t,p.getZ(i)+Z+(z1-Z)*t)}q.computeVertexNormals();q.deleteAttribute('uv');q.setAttribute('t',new THREE.Float32BufferAttribute(b,1));return q}));
     const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}),t=attribute('t','float'),v=cameraPosition.sub(positionWorld),f=abs(dot(normalize(normalWorld),normalize(v)));
     const dust=nz(vec2(positionWorld.x.add(positionWorld.z),positionWorld.y.add(time.mul(.25))),17).x.mul(.22).add(1);
     m.colorNode=vec3(.92,.95,1).mul(f.pow(2.2)).mul(t.oneMinus().pow(2.2)).mul(smoothstep(0,.03,t)).mul(smoothstep(4,16,length(v))).mul(dust).mul(AIR).mul(U.lamp).mul(.055);const o=add(mergeGeometries(G),m,false,false);o.renderOrder=3}
    // ================================ printed things that shine: vending machines, stall fronts, boards. One atlas, one draw
    const at=canvas(2048,2048,c=>{c.textAlign='center';c.textBaseline='middle';
      // boards, 1024 x 256
      [['AKAMORI NIGHT CIRCUIT','#7d0f1c','#fff',84],['SOLVANE','#17175e','#7fe6ff',190],['NORDEN OIL','#0b3c7d','#fff',170],['PULSAR','#ff6a13','#111',190],['VELTRO','#c8102e','#fff',200],['KESTREL','#f4f4f0','#0b3c7d',190]].forEach(([t,b,f,z],i)=>{const x=(i%2)*1024,y=(i>>1)*256;c.fillStyle=b;c.fillRect(x,y,1024,256);c.fillStyle=f;c.font=`italic 900 ${z}px ${FONT}`;c.fillText(t,x+512,y+134,940);c.fillRect(x+40,y+232,944,8)});
      // vending machines, 256 x 512
      for(let i=0;i<4;i++){const x=i*256,y=768,B=['#d8dde2','#b01424','#1b4fa0','#e9e4d2'][i];c.fillStyle=B;c.fillRect(x,y,256,512);c.fillStyle='#f6fbff';c.fillRect(x+16,y+16,224,290);const r=['#c8102e','#1f7a3a','#e8a316','#5b2d16','#1b4fa0','#f4f4f0','#7a3b8f'];for(let q=0;q<3;q++){for(let k=0;k<8;k++){const u=x+24+k*27,w=y+34+q*92;c.fillStyle=r[(k*3+q*5+i)%7];c.fillRect(u,w+12,20,50);c.fillRect(u+6,w,8,14);c.fillStyle='#fff';c.fillRect(u,w+30,20,9)}c.fillStyle='#8a949c';c.fillRect(x+16,y+100+q*92,224,6);for(let k=0;k<8;k++){c.fillStyle=(k+q)%5?'#2f7de0':'#e03a2f';c.fillRect(x+26+k*27,y+108+q*92,16,8)}}c.fillStyle='#22272c';c.fillRect(x+30,y+420,196,60);c.fillRect(x+180,y+330,46,64);c.fillStyle='#ffd76a';c.fillRect(x+190,y+340,26,10);c.fillStyle=i===0||i===3?'#c8102e':'#fff';c.font=`900 56px ${FONT}`;c.fillText(['COLD','HOT','AQUA','TEA'][i],x+96,y+364,140)}
      // stall fronts, 512 x 256: a lit shop with goods, a cloth above with a painted emblem
      for(let i=0;i<6;i++){const x=1024+(i%2)*512,y=768+(i>>1)*256,B=['#b01424','#f3ead2','#1d3f8a','#b01424','#e08a18','#f3ead2'][i],F=['#fff','#b01424','#fff','#ffe08a','#fff','#1d3f8a'][i];const q=c.createLinearGradient(0,y+90,0,y+256);q.addColorStop(0,'#ffe2a0');q.addColorStop(.6,'#f0a548');q.addColorStop(1,'#8a4a1a');c.fillStyle=q;c.fillRect(x,y,512,256);c.fillStyle='#6b3a18';c.fillRect(x,y+150,512,8);for(let k=0;k<14;k++){c.fillStyle=['#7d2a14','#c98a3a','#f0e2c0','#3d5a2a'][(k*5+i)%4];c.fillRect(x+12+k*36,y+118+(k%3)*6,24,32-(k%3)*6)}c.fillStyle='rgba(35,16,8,.85)';for(const[u,w]of[[150,1],[340,.92]]){c.beginPath();c.arc(x+u,y+128,20*w,0,7);c.fill();c.fillRect(x+u-30*w,y+146,60*w,110)}c.fillStyle='#5a2c12';c.fillRect(x,y+206,512,50);
        c.fillStyle=B;c.fillRect(x,y,512,92);c.fillStyle='rgba(0,0,0,.35)';for(let k=1;k<5;k++)c.fillRect(x+k*102,y+40,3,52);c.fillStyle=c.strokeStyle=F;c.lineWidth=9;const X=x+256,Y=y+46;for(const u of[-180,0,180]){c.save();c.translate(X+u,Y);c.beginPath();if(i%3===0){c.ellipse(-6,0,38,20,0,0,7);c.fill();c.beginPath();c.moveTo(26,0);c.lineTo(56,-20);c.lineTo(56,20);c.fill()}else if(i%3===1){c.arc(0,-6,32,0,Math.PI);c.fill();c.fillRect(-14,24,28,8);c.fillRect(-4,-34,4,28);c.fillRect(8,-32,4,28)}else{for(let k=0;k<3;k++){c.beginPath();c.arc((k-1)*28,0,13,0,7);c.fill()}c.fillRect(-58,-2,116,5)}c.restore()}}
      c.fillStyle='#c9ced2';c.fillRect(0,1792,64,64)});
    const PG=[],cell=(x,y,w,hh)=>[x/2048,1-(y+hh)/2048,w/2048,hh/2048],pic=(q,w,hh,x,y,z,ry,k=1)=>{const o=new THREE.PlaneGeometry(w,hh),t=o.attributes.uv;for(let i=0;i<4;i++)t.setXY(i,q[0]+t.getX(i)*q[2],q[1]+t.getY(i)*q[3]);o.setAttribute('k',new THREE.Float32BufferAttribute([k,k,k,k],1));o.rotateY(ry);o.translate(x,y,z);PG.push(o)};
    const VEND=i=>cell((i%4)*256,768,256,512),STALL=i=>cell(1024+(i%2)*512,768+((i%6)>>1)*256,512,256),BRD=i=>cell((i%2)*1024,(i>>1)*256,1024,256),dirs=ry=>[Math.cos(ry),-Math.sin(ry),Math.sin(ry),Math.cos(ry)]; // right x,z and front x,z
    const vend=(x,z,ry,i)=>{const y=h(x,z),[rx,rz,fx,fz]=dirs(ry);box(g,.98,1.86,.76,x,y+.95,z,[0xd8dde2,0xb01424,0x1b4fa0,0xe9e4d2][i%4],.35,ry);pic(VEND(i),.94,1.80,x+fx*.386,y+.96,z+fz*.386,ry,1.5);w8(x+fx*1.6,z+fz*1.6,2.6,.10)};
    for(let k=0;k<5;k++)vend(16.6+k*1.06,-94.0,0,k);for(let k=0;k<3;k++)vend(-28.6+k*1.06,-94.0,0,k+1);
    // windows of race control stay lit
    {const x=-36,z=-81,y=h(x,z);for(let k=0;k<4;k++)quad(1.56,1.12,x-2.58+k*1.72,y+4.6,z+2.235,0,k===2?[.55,.75,1]:[1,.80,.52],.75);for(const e of[-2.9,2.9])quad(2.2,1.02,x+e,y+1.6,z+2.545,0,[1,.78,.48],.65);for(const e of[-1,1])quad(3.5,1.12,x+e*3.645,y+4.6,z,e*Math.PI/2,[1,.80,.52],.6)}
    // ================================ paper lanterns, strings of them, stalls
    const lantern=(x,y,z,s,c)=>{const o=new THREE.SphereGeometry(.17*s,8,6);o.scale(1,1.28,1);o.translate(x,y,z);glow(o,c,1.35);for(const e of[-1,1])g.B.push(paintG(new THREE.CylinderGeometry(.075*s,.075*s,.04*s,8).translate(x,y+e*.215*s,z),0x17120e,.7));halo(x,y,z,1.5*s,[c[0]*.16,c[1]*.16,c[2]*.16])};
    const RED=[1,.16,.05],PAPER=[1,.66,.30],line=(a,b,n,sag,s=1)=>{let p=a;for(let k=1;k<=n+1;k++){const t=k/(n+1),q=a.clone().lerp(b,t);q.y-=4*sag*t*(1-t);g.S.push(paintG(cyl(.012,p,q,3),0x141516,.7));if(k<=n)lantern(q.x,q.y-.26*s,q.z,s,k%3?RED:PAPER);p=q}};
    const stalls=(x0,z0,ry,n)=>{const[rx,rz,fx,fz]=dirs(ry),W2=3.5;let pa=null;for(let i=0;i<n;i++){const u=(i-(n-1)/2)*W2,x=x0+rx*u,z=z0+rz*u,y=gy(x,z);box(g,3,.95,.5,x+fx*.9,y+.45,z+fz*.9,0x6b4426,.8,ry);pic(STALL(i),3.05,1.52,x+fx*.93,y+1.70,z+fz*.93,ry,1.25);for(const e of[-1.5,1.5])for(const f of[-1,1.02])strut(g,P3(x+rx*e+fx*f,y-.2,z+rz*e+fz*f),P3(x+rx*e+fx*f,y+2.75,z+rz*e+fz*f),.035,5,0x6d5a45);box(g,3.05,2.4,.05,x-fx*1,y+1.2,z-fz*1,0x4d2f1b,.85,ry);
        const c=[0xb01424,0xe9dfc6,0x1d3f8a][i%3],o=new THREE.BoxGeometry(3.3,.06,2.6);o.rotateX(.16);o.rotateY(ry);o.translate(x+fx*.1,y+2.78,z+fz*.1);g.B.push(paintG(o,c,.75));for(const e of[-1.35,1.35])lantern(x+rx*e+fx*1.32,y+2.15,z+rz*e+fz*1.32,1.25,(i+(e>0?1:0))%2?RED:PAPER)}
      const L=n*W2/2+.8,ns=Math.max(1,Math.round(n/3));for(let k=0;k<=ns;k++){const u=-L+2*L*k/ns,x=x0+rx*u+fx*3.4,z=z0+rz*u+fz*3.4,y=gy(x,z);strut(g,P3(x,y-.3,z),P3(x,y+4.3,z),.05,6,0x4d3a2a);const a=P3(x,y+4.2,z);if(pa){line(pa,a,8,.35,1.15)}pa=a}
      for(let k=0;k<n;k+=2){const u=(k-(n-1)/2)*W2;w8(x0+rx*u+fx*2.5,z0+rz*u+fz*2.5,7,.75)}for(let k=0;k<n*2.6;k++){const u=(R()-.5)*n*W2,q=1.7+R()*R()*3,x=x0+rx*u+fx*q,z=z0+rz*u+fz*q;W.seats.push([x,gy(x,z)-.05,z,ry+(R()<.75?Math.PI:0)+(R()-.5)*.6])}mirror(x0+fx*2,gy(x0,z0)+3,z0+fz*2,70,[1,.45,.16])};
    stalls(150,-48,-Math.PI/2,9);stalls(HILL[0]-9.5,150+DZ,Math.PI*.93,3);stalls(HILL[0]+9.5,150+DZ,-Math.PI*.93,3);
    for(let k=0;k<3;k++)vend(149.2,-29+k*1.06,-Math.PI/2,k);
    // ================================ shrine: gate at the foot, stone steps between lanterns, a hall under the trees
    {const X=HILL[0],VER=[.62,.055,.025],torii=(z,s)=>{const y=gy(X,z)-.2,w=2.5*s;for(const e of[-1,1]){const a=P3(X+e*w*1.05,y,z),b=P3(X+e*w*.93,y+5.1*s,z),o=cyl(.21*s,a,b,12,.18*s);g.B.push(paintG(o,VER,.5));glow(cyl(.213*s,a,a.clone().lerp(b,.93),12,.183*s),VER,.30);box(g,.62*s,.45*s,.62*s,X+e*w*1.05,y+.2*s,z,0x141414,.8)}
        for(const[yy,l,hh,d]of[[4.15,2.62,.30,.26],[5.18,3.0,.34,.38]]){box(g,l*2*s,hh*s,d*s,X,y+yy*s,z,VER,.5);quad(l*1.99*s,hh*.96*s,X,y+yy*s,z-d*.505*s,Math.PI,VER,.34)}
        for(const e of[-1,1]){const o=new THREE.BoxGeometry(1.75*s,.22*s,.52*s);o.rotateZ(e*.13);o.translate(X+e*2.55*s,y+5.52*s,z);g.B.push(paintG(o,0x16171a,.6))}box(g,3.6*s,.2*s,.5*s,X,y+5.44*s,z,0x16171a,.6);box(g,.62*s,.75*s,.16*s,X,y+4.68*s,z,0x20160e,.7);quad(.44*s,.56*s,X,y+4.68*s,z-.09*s,Math.PI,[1,.72,.28],.5);w8(X,z-1,7*s,.55)};
     torii(157+DZ,1.45);torii(178+DZ,.95);torii(186+DZ,.95);torii(194+DZ,.95);
     for(let z=160+DZ;z<201+DZ;z+=.72){const y=gy(X,z);tex(STONE,bx(4.4,.5,.80,X,y-.10,z),[.62,.62,.62],1.3)}
     for(let k=0;k<9;k++)for(const e of[-1,1]){const z=161+DZ+k*4.7,x=X+e*3.1,y=gy(x,z)-.1;g.B.push(paintG(cyl(.12,P3(x,y,z),P3(x,y+1.0,z),8),[.32,.31,.29],.9));box(g,.5,.14,.5,x,y+.07,z,[.32,.31,.29],.9);box(g,.46,.08,.46,x,y+1.02,z,[.32,.31,.29],.9);const o=new THREE.BoxGeometry(.32,.32,.32);o.translate(x,y+1.22,z);glow(o,PAPER,1.5);const c=new THREE.ConeGeometry(.46,.3,4);c.rotateY(Math.PI/4);c.translate(x,y+1.53,z);g.B.push(paintG(c,[.30,.29,.27],.9));halo(x,y+1.25,z,2.2,[.22,.13,.05]);if(k%2)w8(x,z,4.5,.40)}
     const z=211+DZ,y=gy(X,z)-.1;tex(STONE,bx(11,1,9,X,y+.4,z),[.62,.62,.62],1.3);tex(WOOD,bx(8.4,3.3,6,X,y+2.5,z),[.62,.40,.30],1.6);for(let k=0;k<6;k++)g.B.push(paintG(cyl(.16,P3(X-4.4+k*1.76,y+.9,z-3.7),P3(X-4.4+k*1.76,y+4.2,z-3.7),8),VER,.5));for(let k=0;k<5;k++)quad(1.36,2.1,X-3.36+k*1.68,y+2.25,z-3.03,Math.PI,[1,.62,.24],.95);for(const e of[-1,1])for(let k=0;k<3;k++)quad(1.4,1.6,X+e*4.23,y+2.5,z-1.9+k*1.9,e*Math.PI/2,[1,.62,.24],.7);
     // swept roof: five slats a side, steeper towards the ridge
     {const p=[],ix=[],prof=[[0,8.6],[1.2,7.3],[2.6,6.1],[4.2,5.15],[6.0,4.55]];for(const s of[-1,1])prof.forEach(([d,yy],k)=>{const l=6.6+k*.18,b=p.length/3;for(const e of[-1,-.62,0,.62,1])p.push(X+e*l,y+yy+(Math.abs(e)===1?.35:0),z+s*d);if(k)for(let q=0;q<4;q++){const a=b-5+q;s>0?ix.push(a,b+q,a+1,a+1,b+q,b+q+1):ix.push(a,a+1,b+q,a+1,b+q+1,b+q)}});const o=H.geo(p,ix);tex(TILE,o,[.60,.64,.68],1.9);box(g,13.6,.5,.6,X,y+8.75,z,0x1a1d1f,.6);for(const e of[-1,1])for(const f of[-1,1]){const b=new THREE.BoxGeometry(.12,2.2,.12);b.rotateZ(-f*.62);b.translate(X+e*6.1,y+9.5,z+f*.02);g.B.push(paintG(b,0x4a2417,.7))}}
     line(P3(X-5.2,y+4.0,z-4.6),P3(X+5.2,y+4.0,z-4.6),9,.12,1.5);w8(X,z-6,10,.7);halo(X,y+2.6,z-4.4,9,[.16,.085,.03]);mirror(X,gy(X,165+DZ)+3,165+DZ,60,[1,.5,.18])}
    // ================================ town on the slope: houses, a few blocks, street lamps
    {const RF=[[.055,.06,.07],[.045,.05,.055],[.07,.055,.05],[.05,.065,.08]],WL=[0xb9b2a2,0xa8a49c,0xc4bdae,0x8d8678],win=()=>R()<.72?[1,.56+R()*.16,.20+R()*.2]:[.62,.80,1];
     const home=(x,z,w,d,H0,ry,dens)=>{const y=gy(x,z)-.6,[rx,rz,fx,fz]=dirs(ry);box(g,w,H0+.6,d,x,y+(H0+.6)/2,z,WL[Math.floor(R()*4)],.85,ry);const flat=H0>9;if(flat)box(g,w+.3,.5,d+.3,x,y+H0+.75,z,0x6a6c70,.8,ry);else{const o=new THREE.CylinderGeometry(.42,1,1,4,1);o.rotateY(Math.PI/4);o.scale((w+1.4)*.7071,2.1,(d+1.4)*.7071);o.rotateY(ry);o.translate(x,y+H0+1.6,z);const c=RF[Math.floor(R()*4)];tex(TILE,o,c.map(v=>v*9.5),2.4);for(const e of[-1,1])box(g,w+.9,.16,.16,x+fx*e*(d/2+.6),y+H0+.62,z+fz*e*(d/2+.6),0x3a3f43,.6,ry);box(g,w*.55,.14,1.3,x+fx*(d/2+.55),y+2.95,z+fz*(d/2+.55),0x55524c,.8,ry);if(H0>7){box(g,w*.6,1.0,.08,x+fx*(d/2+1.15),y+3.5,z+fz*(d/2+1.15),0x8b8578,.8,ry)}}
       for(const[ox,oz,len,off,a]of[[fx,fz,w,d,0],[-fx,-fz,w,d,Math.PI],[rx,rz,d,w,Math.PI/2],[-rx,-rz,d,w,-Math.PI/2]]){const tx=oz,tz=-ox;if(ox>.6&&!flat)continue;for(let f=0;f<Math.floor(H0/2.8);f++)for(let u=-len/2+1.3;u<len/2-.8;u+=flat?2.6:2.9)if(R()<dens)quad(flat?1.7:1.5,1.25,x+ox*(off/2+.06)+tx*u,y+2.0+f*2.8,z+oz*(off/2+.06)+tz*u,ry+a,win(),.10+R()*R()*.75)}};
     for(let i=0;i<150;i++){const t=Math.pow(R(),.8),x=236+t*400,z=-30+(R()-.5)*(330+t*300),e=Math.sin(z*.03)*.4;if(z<-88&&z>-124&&x<270)continue;if(H.T.dist(x,z)<70)continue;home(x,z,8+R()*5,7+R()*3,5.4+(R()<.3?2.8:0),-Math.PI/2+e+Math.round(R())*Math.PI/2,.55)}
     for(const[x,z,w,d,H0]of[[262,-150,24,11,20],[300,96,30,12,26],[352,-62,20,12,34],[330,-210,34,12,17],[420,40,26,13,31],[455,-140,22,12,40]])home(x,z,w,d,H0,-Math.PI/2+.12*Math.sin(x),.5);
     // street lamps along the lanes of the slope, and lamps too far away to show the houses under them
     for(let k=0;k<9;k++){const x0=228+k*46;for(let q=0;q<26;q++){const z=-250+q*18+Math.sin(k*2+q*.5)*8,x=x0+Math.sin(z*.017+k)*14;if(R()<.25)continue;const y=gy(x,z);if(k<3)strut(g,P3(x,y-.3,z),P3(x,y+6,z),.07,4,0x6d7276);halo(x,y+6,z,3.4,R()<.7?[.95,.56,.22]:[.75,.85,.95])}}
     for(let i=0;i<620;i++){const t=R(),x=330+t*560,z=-30+(R()-.5)*(520+t*700),y=gy(x,z);if(Math.hypot(x,z)>1050)continue;const c=R();halo(x,y+3+R()*7,z,1.5+R()*1.4,c<.62?[.75,.44,.17]:c<.93?[.62,.68,.74]:c<.97?[.75,.12,.06]:[.15,.6,.4])}
     // mast with red lamps on the ridge, a string of lamps along the mountain road
     for(const[a,r]of[[-.42,1010],[2.35,930]]){const x=Math.cos(a)*r,z=Math.sin(a)*r,y=gy(x,z);for(const e of[-1,1])strut(g,P3(x+e*4,y-3,z),P3(x,y+58,z),.35,4);strut(g,P3(x,y-3,z+5),P3(x,y+62,z),.35,4);for(const q of[20,40,62])halo(x,y+q,z,5,[1.3,.06,.03])}
     for(let i=0;i<34;i++){const t=i/33,a=-2.6+t*1.5,r=560+230*t+30*Math.sin(t*16),x=Math.cos(a)*r,z=Math.sin(a)*r;halo(x,gy(x,z)+16,z,2.6,[.85,.5,.2])}}
    // ================================ big screen facing the stand, and lit boards beyond the fence
    {const x=-14,z=-35.5,y=h(x,z),w=11.2,hh=6.3,Y=y+2.3+hh/2;box(g,w+.7,hh+.7,.7,x,Y,z,0x121417,.5);for(const e of[-4.6,4.6]){for(const f of[-.9,.9])strut(g,P3(x+e,y-.3,z+f),P3(x+e,y+5.4,z+.2),.09,6);box(g,1.6,.6,2.6,x+e,y+.2,z,[.34,.33,.31],.9)}
     // page one: the order of the race that is really running (small canvas, redrawn every few seconds); page two: the lap, drawn from the real track
     const back=(c,w,hh,red)=>{const q=c.createLinearGradient(0,0,w,hh);q.addColorStop(0,'#0a1230');q.addColorStop(1,red?'#5a0f1e':'#122c66');c.fillStyle=q;c.fillRect(0,0,w,hh);c.fillStyle='#c8102e';c.fillRect(0,0,w,hh*.146);c.textBaseline='middle'};
     const live=canvas(512,288,(c,w,hh)=>{board.c=c;back(c,w,hh);c.fillStyle='#fff';c.textAlign='left';c.font=`italic 900 30px ${FONT}`;c.fillText('VELTRO JUNIOR CUP',18,22,350)});board.t=live;board.back=back;board.font=FONT;
     const lap=canvas(1024,576,(c,w,hh)=>{back(c,w,hh,1);c.fillStyle='#fff';c.font=`italic 900 60px ${FONT}`;c.textAlign='left';c.fillText('AKAMORI NIGHT CIRCUIT',36,44,700);c.textAlign='right';c.font=`800 44px ${FONT}`;c.fillText(Math.round(T.L)+' M',990,44);
       c.strokeStyle='#fff';c.lineWidth=15;c.lineJoin='round';c.beginPath();for(let i=0;i<T.N;i+=4)c.lineTo(512+T.X[i]*2.75,300+T.Z[i]*2.75);c.closePath();c.stroke();c.strokeStyle='#ffb400';c.lineWidth=7;c.stroke();c.fillStyle='#c8102e';c.fillRect(505,116,10,28)});
     const m=std({roughness:.35}),q=uv(),pg=step(.72,fract(time.div(26))),im=mix(texture(live,q).rgb,texture(lap,q).rgb,pg),px=fract(q.mul(vec2(280,158))).sub(.5),dist=length(cameraPosition.sub(positionWorld)),led=mix(smoothstep(.62,.25,length(px)).mul(1.5),1,smoothstep(9,22,dist));
     m.colorNode=vec3(.012);m.emissiveNode=im.mul(led).mul(U.lamp).mul(1.5);const o=add(new THREE.PlaneGeometry(w,hh),m,false,false);o.position.set(x,Y,z-.36);o.rotation.y=Math.PI;solid(x-6,x+6,z-1.1,z+1.1,9.2);mirror(x,Y,z-1,260,[.45,.6,1])}
    {let n=0;const F=W.fence;W.lit=[];for(let i=6;i<F.length&&n<6;i+=3){const a=F[i],t=T.nearest(...a),dx=T.X[t]-a[0],dz=T.Z[t]-a[1],l=Math.hypot(dx,dz),q=Math.max(5,23-l),x=a[0]-dx/l*q,z=a[1]-dz/l*q;if(T.dist(x,z)<22.3||inPad(x,z)||x>-100&&x<100&&z<-50||Math.abs(T.K[t])>.09||H.placed.some(p=>Math.hypot(p.x-x,p.z-z)<4.5)||W.lit.some(p=>Math.hypot(p[0]-x,p[1]-z)<46)||M.some(m=>Math.hypot(m[0]-x,m[1]-z)<8)||near2(x,z,7.5)||x>118&&z>-84&&z<-10||site.keep.some(k=>x>k[0]&&x<k[2]&&z>k[1]&&z<k[3]))continue;W.lit.push([x,z]);const y=gy(x,z),ry=Math.atan2(dx,dz),[rx,rz,fx,fz]=dirs(ry);box(g,10.3,2.8,.3,x,y+4.1,z,0x16181b,.6,ry);pic(BRD(n),10,2.5,x+fx*.17,y+4.1,z+fz*.17,ry,1.15);for(const e of[-3.6,3.6])strut(g,P3(x+rx*e-fx*.1,y-.4,z+rz*e-fz*.1),P3(x+rx*e-fx*.1,y+4,z+rz*e-fz*.1),.11,6);w8(x+fx*4,z+fz*4,5,0);n++}}
    // ================================ put it all together
    flush(g,false);for(const[L,k,n]of[[TILE,'tile',1],[STONE,'stone',1],[WOOD,'wood']])if(L.length){const m=std({}),v=attribute('vc','vec4');m.colorNode=texture(A[k+'_c'],uv()).rgb.mul(v.rgb).mul(mix(1,.6,U.wet));if(n)m.normalNode=normalMap(texture(A[k+'_n'],uv()),vec2(.9));m.roughnessNode=mix(.86,.38,U.wet);add(mergeGeometries(L),m,true)}
    // fallen leaves: a ring of them under every maple near the circuit, drifting downwind
    {const c=(x,z,r,k)=>{const x0=x-FX[0],z0=z-FX[1];for(let j=Math.max(0,Math.floor(z0-r));j<=Math.min(LH-1,z0+r);j++)for(let i=Math.max(0,Math.floor(x0-r));i<=Math.min(LW-1,x0+r);i++){const d=Math.hypot(i+.5-x0,j+.5-z0)/r;if(d<1){const q=(j*LW+i)*4;litD[q]=Math.min(255,litD[q]+k*(1-d*d)*(1-d*d)*255)}}};for(const p of H.placed)if(p.k[0]==='e'&&Math.abs(p.x)<262&&p.z<202){c(p.x,p.z,7.5*p.s,.62);c(p.x+4,p.z+2.5,8*p.s,.25)}for(let i=3;i<litD.length;i+=4)litD[i]=255;litT.needsUpdate=true}
    // the karts' extra shadows
    {const n=NK*NSH,q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));q.setIndex([0,2,1,1,2,3]);const a=SHD.a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),b=SHD.b=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);b.setUsage(THREE.DynamicDrawUsage);q.setAttribute('ka',a);q.setAttribute('kb',b);q.instanceCount=n;q.boundingSphere=new THREE.Sphere(new THREE.Vector3(),3000);
     // ka: x, y, z, heading; kb: shift of the shadow in the kart's own frame (left, forward), strength, slope
     const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:false}),A4=attribute('ka','vec4'),B4=attribute('kb','vec4'),R4=vec2(2.6,3.0),l=positionGeometry.xz.mul(R4),s=sin(A4.w),c=A4.w.cos();
     m.positionNode=vec3(A4.x.add(l.x.mul(c)).add(l.y.mul(s)),A4.y.add(l.y.mul(B4.w)).add(.022),A4.z.sub(l.x.mul(s)).add(l.y.mul(c)));
     const v=varying(l),k=varying(B4),box2=(o,w,e)=>{const d=abs(v.sub(o)).sub(w);return smoothstep(e,e.negate(),max(d.x,d.y))};let f=box2(k.xy.mul(.15),vec2(.62,.92),float(.22));f=max(f,box2(k.xy.mul(.55).add(vec2(0,-.15)),vec2(.40,.62),float(.30)).mul(.9));f=max(f,box2(k.xy.add(vec2(0,-.2)),vec2(.17,.17),float(.26)).mul(.75));
     m.colorNode=vec3(.004,.005,.008);m.opacityNode=f.mul(k.z);const o=add(q,m,false,false);o.frustumCulled=false;o.renderOrder=1;SHD.masts=M.concat(ROOF)}
    {const m=std({roughness:.6}),v=attribute('vc','vec4');m.colorNode=v.rgb.mul(.25);m.emissiveNode=v.rgb.mul(v.w).mul(U.lamp).mul(2.0);add(mergeGeometries(GL),m,false,false)}
    {const m=std({roughness:.4});const c=texture(at).rgb;m.colorNode=c.mul(.25);m.emissiveNode=c.mul(attribute('k','float')).mul(U.lamp);add(mergeGeometries(PG),m,false,false)}
    {const n=HA.length,P=new Float32Array(n*12),K=new Float32Array(n*12),Q=new Float32Array(n*16),I=[],CR=[[-1,-1],[1,-1],[-1,1],[1,1]];HA.forEach((a,i)=>{for(let k=0;k<4;k++){const v=i*4+k;P.set(a.slice(0,3),v*3);Q.set([CR[k][0],CR[k][1],a[3],Math.hypot(a[7],a[8],a[9])>0?1:0],v*4);K.set(a.slice(4,7),v*3)}I.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2)});const N=new Float32Array(n*12);HA.forEach((a,i)=>{for(let k=0;k<4;k++)N.set(a.slice(7,10),(i*4+k)*3)});
     const q=new THREE.BufferGeometry();for(const[k,a,s]of[['position',P,3],['hc',K,3],['hq',Q,4],['ha',N,3]])q.setAttribute(k,new THREE.BufferAttribute(a,s));q.setIndex(I);q.boundingSphere=new THREE.Sphere(new THREE.Vector3(),3000);
     const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),k=attribute('hq','vec4'),c=positionGeometry,to=cameraPosition.sub(c),d=length(to),s=max(k.z,d.mul(.0042)),r=cameraWorldMatrix.element(0).xyz,u=cameraWorldMatrix.element(1).xyz;
     m.positionNode=c.add(to.div(d).mul(k.z.mul(.12).min(1.2))).add(r.mul(k.x.mul(s).mul(.5))).add(u.mul(k.y.mul(s).mul(.5)));
     const face=mix(1,smoothstep(-.15,.75,dot(attribute('ha','vec3'),to.div(d))).mul(.94).add(.06),k.w),gain=varying(attribute('hc','vec3').mul(face).mul(k.z.div(s).pow(1.3)).mul(exp(d.mul(U.haze).negate()))),e=varying(k.xy),f=dot(e,e),core=exp(f.mul(-60)).mul(3.5).add(exp(f.mul(-9)).mul(.34)).add(exp(f.mul(-3.2)).mul(.10));
     m.colorNode=gain.mul(core).mul(smoothstep(1,.55,f)).mul(U.lamp).mul(AIR.mul(.35).add(.8));const o=add(q,m,false,false);o.renderOrder=4}
    sheets=bake();W.pools=S.map(s=>{const i=Math.floor((s[0]-FX[0])/2),j=Math.floor((s[1]-FX[1])/2);return THREE.DataUtils.fromHalfFloat(sheets.image.data[(j*FX[2]/2+i)*4])});W.lightMap=sheets;
    const sun=scene.children?.find(o=>o.isDirectionalLight);if(sun)sun.colorNode=Fn(()=>{const p=positionWorld,t=texture(sheets,p.xz.sub(vec2(FX[0],FX[1])).div(vec2(FX[2],FX[3]))).level(0);return KEY.mul(t.rgb).mul(smoothstep(27,15,p.y)).add(GLOW.mul(t.a))})()},
  // the big screen: top seven, with gaps in a race and best laps in qualifying
  update(H,dt,race){
    if(SHD.a&&race?.karts){const K=race.karts,a=SHD.a.array,b=SHD.b.array,S=SHD.masts;let n=0;for(let i=0;i<K.length&&i<NK;i++){const k=K[i],y=k.yaw||0,s=Math.sin(y),c=Math.cos(y);
        // the three strongest lamps around it, without sorting or allocating
        let i0=-1,i1=-1,i2=-1,w0=0,w1=0,w2=0;for(let q=0;q<S.length;q++){const m=S[q],dx=k.x-m[0],dz=k.z-m[1],r=dx*dx+dz*dz,w=(m[4]===1?.8:Math.max(0,dx*m[2]+dz*m[3])/Math.sqrt(r+1))/((r+500)*(r+500));if(w>w0){w2=w1;i2=i1;w1=w0;i1=i0;w0=w;i0=q}else if(w>w1){w2=w1;i2=i1;w1=w;i1=q}else if(w>w2){w2=w;i2=q}}
        for(let j=0;j<NSH;j++,n++){const q=j===0?i0:j===1?i1:i2,w=j===0?w0:j===1?w1:w2;a[n*4]=k.x;a[n*4+1]=k.y;a[n*4+2]=k.z;a[n*4+3]=y;if(q<0||!(k.y>-40)){b[n*4+2]=0;continue}const dx=k.x-S[q][0],dz=k.z-S[q][1],t=1.05/23;b[n*4]=(dx*c-dz*s)*t;b[n*4+1]=(dx*s+dz*c)*t;b[n*4+2]=.42*w/(w0+w1+w2+1e-12)+.04;b[n*4+3]=Math.tan(k.pitch||0)}}
      for(;n<NK*NSH;n++)b[n*4+2]=0;SHD.a.needsUpdate=SHD.b.needsUpdate=true}
    board.age+=dt;if(board.age<4||!board.c||!race?.order?.length)return;board.age=0;const c=board.c,O=race.order,F=board.font,q=!!race.live;board.back(c,512,288);c.fillStyle='#fff';c.textAlign='left';c.font=`italic 900 30px ${F}`;c.fillText(q?'QUALIFYING':'VELTRO JUNIOR CUP',18,22,350);
    for(let r=0;r<7&&r<O.length;r++){const k=O[r],y=61+r*32;c.fillStyle=r%2?'rgba(255,255,255,.05)':'rgba(255,255,255,.13)';c.fillRect(15,y-14,482,29);c.font=`800 23px ${F}`;c.textAlign='center';c.fillStyle=INK[r];c.fillText(r+1,35,y+1);c.fillStyle='#fff';c.textAlign='left';c.fillText((k.drv?.num??'')+'  '+(k.drv?.last??'').toUpperCase(),58,y+1,300);
      c.textAlign='right';const g=q?(k.best>0&&k.best<999?k.best.toFixed(3):''):race.t<1?'':r?'+'+Math.max(0,k.gap).toFixed(1):'LEADER';c.fillText(g,486,y+1)}board.t.needsUpdate=true},
  // the sky lights the scene; a few soft lamps are added to what karts and helmets mirror, so that the floodlights show on them from every side
  setWeather(H,w){const c=this.weather[w];KEY.value.set(c.c).multiplyScalar(c.I);GLOW.value.setRGB(1,.50,.19).multiplyScalar(4.2*c.lamp);AIR.value=c.air;const sky=H.scene.background,im=sky?.image;if(!im?.data)return;
    H.scene.environment=envs[w]??=(()=>{const W=im.width,HH=im.height,w=512,h=256,s=W/w,D=new Uint16Array(w*h*4),f=THREE.DataUtils.fromHalfFloat,t=THREE.DataUtils.toHalfFloat,one=t(1),half=im.data instanceof Uint16Array,L=[[20,26,1],[75,31,.8],[128,24,1],[182,30,.9],[238,25,1],[305,29,.9]].map(([a,e,k])=>{a*=Math.PI/180;e*=Math.PI/180;return[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e),k]});
      for(let y=0;y<h;y++){const e=(.5-(y+.5)/h)*Math.PI;for(let x=0;x<w;x++){const a=((x+.5)/w-.5)*2*Math.PI,d=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)];let b=0;for(const l of L){const q=d[0]*l[0]+d[1]*l[1]+d[2]*l[2];if(q>.98)b+=l[3]*26*ss(q,.9962,.9990)+l[3]*.5*ss(q,.98,.9985)}
          for(let k=0;k<3;k++){let v=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const r=im.data[((Math.floor((y+j*.5)*s))*W+Math.floor((x+i*.5)*s))*4+k];v+=half?f(r):r}D[(y*w+x)*4+k]=t(v/4+b*[1,.97,.9][k])}D[(y*w+x)*4+3]=one}}
      const o=new THREE.DataTexture(D,w,h,THREE.RGBAFormat,THREE.HalfFloatType);o.mapping=THREE.EquirectangularReflectionMapping;o.minFilter=o.magFilter=THREE.LinearFilter;o.flipY=sky.flipY;o.colorSpace=sky.colorSpace;o.needsUpdate=true;return o})()}
};
