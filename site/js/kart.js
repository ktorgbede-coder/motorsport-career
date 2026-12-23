// Draws up to 36 karts and their drivers. Hard parts are instanced; bodywork, suit and helmet carry each driver's own colours.
import * as THREE from 'three/webgpu';
import {textureLoad,ivec2,int,attribute,texture,uniform,vec2,vec3,vec4,float,mix,smoothstep,step,positionLocal,positionWorld,positionGeometry,normalLocal,normalGeometry,positionPrevious,Fn,varying,normalWorld,mx_noise_float,mx_fractal_noise_float,abs,sin,cos,dot,max,min,fract,floor,transformNormalToView,normalize,uv,cross,dFdx,dFdy,positionView,normalView,bumpMap} from 'three/tsl';
import {canvas,U,BRANDS} from './world.js';import {Rig,skin,BONES,SW,SA} from './driver.js';
const V=THREE.Vector3,NK=36,GC=6; // most karts on track, cells per side of the artwork sheets
// colour, metalness, roughness, clear flag for team-coloured frame
const P={frame:[.02,.02,.022,.1,.32,1],steel:[.56,.57,.58,1,.28],alloy:[.62,.62,.64,1,.36],tray:[.5,.5,.52,1,.42],red:[.45,.012,.014,.5,.32],seat:[.030,.031,.034,.25,.30],wheelgrip:[.012,.012,.013,0,.88],wheelhub:[.02,.02,.022,.9,.36],dash:[.014,.014,.015,0,.45],screen:[.02,.035,.03,0,.08],engine:[.34,.34,.35,.95,.48],black:[.013,.013,.014,0,.5],exhaust:[.23,.19,.16,1,.42],radiator:[.2,.2,.21,.9,.55],hose:[.012,.02,.09,0,.4],tank:[.55,.54,.47,0,.38],
 tyreF:[.016,.016,.0165,0,.86],tyreR:[.016,.016,.0165,0,.86],rimF:[.42,.29,.085,1,.30],rimR:[.42,.29,.085,1,.30],nuts_tyreF:[.6,.6,.6,1,.3],nuts_tyreR:[.6,.6,.6,1,.3],holes_tyreF:[.008,.008,.008,0,.8],holes_tyreR:[.008,.008,.008,0,.8],hblack:[.012,.012,.013,0,.32],visor:[.012,.014,.02,.85,.035]};
function bake(g,name){const n=g.attributes.position.count,o=new THREE.BufferGeometry(),p=P[name];const cp=(a,s)=>{const r=new Float32Array(n*s);for(let i=0;i<n;i++)for(let k=0;k<s;k++)r[i*s+k]=a.getComponent(i,k);return r};
  o.setAttribute('position',new THREE.BufferAttribute(cp(g.attributes.position,3),3));o.setAttribute('normal',new THREE.BufferAttribute(cp(g.attributes.normal,3),3));const c=g.attributes.color?cp(g.attributes.color,4):new Float32Array(n*4).fill(1);
  const a=new Float32Array(n*4),b=new Float32Array(n*3);for(let i=0;i<n;i++){a.set([p[0],p[1],p[2],p[3]],i*4);b.set([p[4],c[i*4+3],p[5]||0],i*3)}o.setAttribute('pc',new THREE.BufferAttribute(a,4));o.setAttribute('pr',new THREE.BufferAttribute(b,3));const I=new Uint32Array(g.index.array);if(name.startsWith('tyre')){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}const N=o.attributes.normal.array;for(let i=0;i<N.length;i++)N[i]=-N[i]}o.setIndex(new THREE.BufferAttribute(I,1));return o}
function join(L){let n=0,m=0;for(const g of L){n+=g.attributes.position.count;m+=g.index.count}const o=new THREE.BufferGeometry();for(const k in L[0].attributes){const s=L[0].attributes[k].itemSize,r=new Float32Array(n*s);let q=0;for(const g of L){r.set(g.attributes[k].array,q);q+=g.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(r,s))}const I=new Uint32Array(m);let q=0,v=0;for(const g of L){for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+v;v+=g.attributes.position.count}o.setIndex(new THREE.BufferAttribute(I,1));return o}
const TEAMS=[['#c8102e','#ffffff','#11131a'],['#0b3c8f','#ff7a1a','#ffffff'],['#f2f2ee','#0e9b6b','#10131a'],['#ffc400','#15171c','#ffffff'],['#15171c','#19c3e6','#ffffff'],['#e8450e','#f4f4f0','#1a2350'],['#5a1fa8','#ffe14a','#ffffff']];
// colours come from a driver's `art` number (a driver object works too): seven makes, each with four ways of wearing its colours
export const kartColours=d=>{const id=typeof d==='object'?d?.art??d?.id??0:d,[a,b,c]=TEAMS[id%7];return[[a,b,c],[a,c,b],[b,a,c],[c,a,b]][Math.floor(id/7)%4]};
const noflip=t=>{t.flipY=false;return t};
const hex=s=>new THREE.Color(s);
function livery(id,num,last){const [a,b,c0]=kartColours(id),v=id%5;return canvas(1024,1024,(c,W,H)=>{const q=id*7919%97;
  const F='"Saira Semi Condensed","Arial Narrow",Impact,sans-serif';const txt=(t,x,y,s,col,wmax,sy=.7,it='italic ')=>{c.save();c.translate(x,y);c.scale(1,sy);c.font=`900 ${it}${s}px ${F}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,0,0,wmax);c.restore()};
  const poly=(col,p)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()};const lum=h=>{const k=hex(h);return k.r*.3+k.g*.6+k.b*.1},on=h=>lum(h)>.35?'#101216':'#ffffff';
  c.fillStyle=a;c.fillRect(0,0,W,H);
  // nose: canvas 0..512, front lip at the bottom
  const X=512;if(v===0){for(const s of[-1,1])poly(b,[[X+s*70,250],[X+s*250,512],[X+s*430,512],[X+s*190,250]]);for(const s of[-1,1])poly(c0,[[X+s*205,250],[X+s*445,512],[X+s*470,512],[X+s*222,250]])}
  else if(v===1){poly(b,[[0,360],[1024,300],[1024,512],[0,512]]);poly(c0,[[0,346],[1024,286],[1024,300],[0,360]])}
  else if(v===2){for(const s of[-1,1]){poly(b,[[X+s*512,250],[X+s*330,250],[X+s*150,512],[X+s*512,512]]);poly(c0,[[X+s*330,250],[X+s*306,250],[X+s*126,512],[X+s*150,512]])}}
  else if(v===3){poly(b,[[X-90,240],[X+90,240],[X+130,512],[X-130,512]]);poly(c0,[[X-104,240],[X-90,240],[X-130,512],[X-150,512]]);poly(c0,[[X+104,240],[X+90,240],[X+130,512],[X+150,512]])}
  else for(let i=0;i<9;i++){const x=i*128-60;poly(i%2?b:a,[[x,250],[x+90,250],[x-20,512],[x-110,512]])}
  const br=BRANDS[id%8][0].split(' ')[0],b2=BRANDS[(id+3)%8][0].split(' ')[0];txt(br,X,455,v===3?64:78,on(v===1||v===3?b:a),v===3?215:v===0?300:270);txt(b2,185,440,40,on(v===0||v===3?a:b),190);txt(b2,839,440,40,on(v===0||v===3?a:b),190);
  // side pods 512..768: left half = left pod, right half = right pod
  for(const s of[0,1]){const x0=s*512;c.save();c.beginPath();c.rect(x0,512,512,256);c.clip();const m=x=>s?x0+512-x:x0+x;poly(b,[[m(0),768],[m(0),640],[m(190),600],[m(512),690],[m(512),768]]);poly(c0,[[m(0),640],[m(0),624],[m(190),584],[m(512),674],[m(512),690],[m(190),600]]);
    if(v>2)poly(b,[[m(360),512],[m(430),512],[m(512),600],[m(512),660]]);txt(br,m(270),668,96,on(b)===on(a)?on(a):'#ffffff',330,.86);txt(String(num),m(75),596,100,on(a),120,.9);txt(b2,m(400),590,40,on(a),170);c.restore()}
  // number panel 768..1024, u 0..358
  c.fillStyle=a;c.fillRect(0,768,358,256);poly(b,[[0,1024],[0,960],[358,900],[358,1024]]);c.fillStyle='#fbfbf8';c.beginPath();c.roundRect(76,788,206,150,14);c.fill();txt(String(num),179,868,168,'#0c0d10',190,.86,'');txt(last.toUpperCase(),179,978,40,on(b),220,.8);
  // rear bumper
  c.fillStyle=c0;c.fillRect(358,768,666,256);poly(a,[[358,768],[560,768],[500,1024],[358,1024]]);poly(a,[[1024,768],[822,768],[882,1024],[1024,1024]]);txt(b2,691,880,84,on(c0),250,.95);c.fillStyle='#fbfbf8';c.fillRect(395,826,92,104);c.fillRect(895,826,92,104);txt(String(num),441,880,84,'#0c0d10',84,.9,'');txt(String(num),941,880,84,'#0c0d10',84,.9,'');
  // race wear: scuffs, stone chips, rubber
  let r=q*13+7;const rn=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<260;i++){const x=rn()*W,y=rn()*H;c.strokeStyle=`rgba(${rn()<.6?'20,20,20':'225,225,220'},${rn()*.28})`;c.lineWidth=.5+rn()*2;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rn()-.5)*70,y+(rn()-.5)*9);c.stroke()}for(let i=0;i<500;i++){c.fillStyle=`rgba(15,14,12,${rn()*.4})`;c.fillRect(rn()*W,440+rn()*72,1+rn()*2,1+rn()*2)}
 })}
export function helmetTex(id,last){const[a,b,c0]=kartColours(id),v=(id*3+1)%5,alt=['#ffffff','#101216','#e9e2cf','#0f1b4d'][id%4];return canvas(1024,512,(c,W,H)=>{const y=t=>(90-t)/180*H,x=p=>W/2+p/360*W;c.fillStyle=v%2?alt:a;c.fillRect(0,0,W,H);
  const band=(f,g,col)=>{c.fillStyle=col;c.beginPath();for(let p=-180;p<=180;p+=3)c.lineTo(x(p),y(f(p)));for(let p=180;p>=-180;p-=3)c.lineTo(x(p),y(g(p)));c.fill()};const w=p=>Math.abs(p)/180,R=Math.PI/180;
  if(v===0){band(p=>62-40*w(p),p=>42-62*w(p),b);band(p=>41-62*w(p),p=>36-62*w(p),c0);band(p=>-20-30*w(p),p=>-80,b)}
  if(v===1){for(let i=0;i<8;i++)band(p=>86,p=>30+25*Math.cos(p*R*4+i),i%2?a:b);band(p=>-26+10*Math.cos(p*R*2),p=>-32+10*Math.cos(p*R*2),b);band(p=>-34,p=>-90,a)}
  if(v===2){c.fillStyle=b;for(let p=-180;p<180;p+=60){c.beginPath();c.moveTo(x(p),y(90));c.lineTo(x(p+38),y(90));c.lineTo(x(p+58),y(-5));c.lineTo(x(p+44),y(-5));c.fill()}band(p=>-24,p=>-30,c0);band(p=>-34,p=>-90,c0)}
  if(v===3){band(p=>70+6*Math.sin(p*R*3),p=>44+12*Math.sin(p*R*3+1),a);band(p=>40+12*Math.sin(p*R*3+1),p=>32+12*Math.sin(p*R*3+1),b);band(p=>-8-16*Math.cos(p*R),p=>-60,a);band(p=>-4-16*Math.cos(p*R),p=>-8-16*Math.cos(p*R),b)}
  if(v===4){band(p=>90,p=>55-20*Math.cos(p*R),b);band(p=>53-20*Math.cos(p*R),p=>47-20*Math.cos(p*R),c0);band(p=>-30+12*Math.cos(p*R),p=>-90,b)}
  c.textAlign='center';c.textBaseline='middle';const t=(s,p,d,z,col)=>{c.save();c.translate(x(p),y(d));c.scale(.62,1);c.font=`900 italic ${z}px "Saira Semi Condensed","Arial Narrow",sans-serif`;c.fillStyle=col;c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.35)';c.strokeText(s,0,0);c.fillText(s,0,0);c.restore()};
  t(BRANDS[id%8][0].split(' ')[0],0,31,40,'#fff');for(const s of[-1,1]){t(last.toUpperCase(),s*118,-10,38,'#fff');t(BRANDS[(id+2)%8][0].split(' ')[0],s*52,-46,30,'#fff')}t(last.toUpperCase(),180,20,44,'#fff');t(last.toUpperCase(),-180,20,44,'#fff')})}
export const logoTex=(id,last)=>canvas(512,256,(c)=>{c.clearRect(0,0,512,256);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';const F='"Saira Semi Condensed","Arial Narrow",sans-serif';c.font=`900 italic 92px ${F}`;c.fillText(BRANDS[id%8][0].split(' ')[0],256,70,470);c.font=`800 84px ${F}`;c.fillText(last.toUpperCase(),256,192,470)});
// one big sheet per kind of artwork, so that every kart shares the same material: 6 x 6 cells, one per kart
function sheet(w,h){const t=canvas(w*GC,h*GC,()=>{});t.flipY=false;t.anisotropy=8;t.cell=(i,pic)=>{const c=t.image.getContext('2d'),x=(i%GC)*w,y=Math.floor(i/GC)*h;c.clearRect(x,y,w,h);c.imageSmoothingQuality='high';c.drawImage(pic.image,x,y,w,h);t.needsUpdate=true};return t}
export function buildKarts(A,scene,drivers){
  const lod=[A.kart0,A.kart1].map(gl=>{const G={};gl.scene.updateMatrixWorld(true);gl.scene.traverse(o=>{if(o.isMesh)G[o.name]=o});return G});
  const wn=['wheelgrip','wheelhub','dash','screen'],hd=['hblack','visor'],skip=new Set(['body','suit','glove','boot','helmet',...wn,...hd]);
  const speck=(q,s)=>texture(A.nz,q.mul(s)).rgb,pg=positionGeometry,flat=vec2(pg.x.add(pg.y.mul(.37)),pg.z.add(pg.y.mul(.71)));
  const hardMat=new THREE.MeshStandardNodeMaterial(),pc=attribute('pc','vec4'),pr=attribute('pr','vec3'),fcol=attribute('kc','vec3');
  const grime=speck(flat,1.7).x.sub(.5);hardMat.colorNode=mix(pc.rgb,fcol,pr.z).mul(mix(.35,1,pr.y)).mul(grime.mul(.45).add(.95));hardMat.metalnessNode=pc.w;hardMat.roughnessNode=pr.x.add(grime.mul(.24)).clamp(.03,1);hardMat.aoNode=pr.y;
  // bodywork UVs: turn round the panels that would otherwise read backwards
  for(const G of lod){for(const n of['body','helmet']){const u=G[n].geometry.attributes.uv,p=G[n].geometry.attributes.position;for(let i=0;i<u.count;i++){let x=u.getX(i);const y=u.getY(i);if(n==='helmet')x=1-x;else if(y<.5)x=1-x;else if(y>.75)x=x<.355?.35-x:1.35-x;u.setX(i,x)}u.needsUpdate=true}}
  const pick=(geo,names)=>{const o=new THREE.BufferGeometry();for(const n of names){const a=geo.attributes[n],r=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let k=0;k<a.itemSize;k++)r[i*a.itemSize+k]=a.getComponent(i,k);o.setAttribute(n,new THREE.BufferAttribute(r,a.itemSize))}o.setIndex(new THREE.BufferAttribute(new Uint32Array(geo.index.array),1));return o};
  const id=attribute('kid','float'),cell=(t,u)=>{const c=u.clamp(.002,.998),f=varying(id).add(.5).floor();return texture(t,vec2(f.mod(GC).add(c.x),f.div(GC).floor().add(c.y)).div(GC))};
  const liv=sheet(704,704),hel=sheet(640,320),logo=sheet(320,160);
  // damage: dm = nose, left pod, right pod, rear (0 to 1), dn = nose state (0 fixed, 1 dropped, 2 gone) and which way it hangs
  const hdat=new Float32Array(NK*16),htex=new THREE.DataTexture(hdat,4,NK,THREE.RGBAFormat,THREE.FloatType);htex.needsUpdate=true;const hl=c=>textureLoad(htex,ivec2(int(c),int(id.add(.5)))),dm=hl(0),dn=hl(1),reg=()=>{const u=uv(),n=step(u.y,.5),p=step(.5,u.y).mul(step(u.y,.75)),r=step(.75,u.y).mul(step(.355,u.x));return{n,l:p.mul(step(u.x,.5)),r:p.mul(step(.5,u.x)),b:r}};
  const harm=()=>{const g=reg();return g.n.mul(dm.x).add(g.l.mul(dm.y)).add(g.r.mul(dm.z)).add(g.b.mul(dm.w))};
  const ax0=hl(2),ax1=hl(3),bend=lone=>Fn(()=>{const g=reg(),p=positionGeometry,h=harm(),wob=sin(p.x.mul(17).add(id.mul(3))).mul(sin(p.z.mul(21).add(p.y.mul(9)))),crush=h.mul(h),o=vec3(0).toVar();
    // panels buckle inwards, the more the harder they were hit
    o.addAssign(vec3(g.r.sub(g.l).mul(crush).mul(.075).add(wob.mul(crush).mul(.022)),g.b.add(g.n).mul(crush).mul(wob).mul(.02).sub(g.l.add(g.r).mul(crush).mul(.035).mul(smoothstep(.3,.8,p.z))),g.b.mul(crush).mul(.05).mul(abs(p.x).add(.3)).sub(g.n.mul(crush).mul(.05).mul(p.x.mul(dn.y).mul(1.6).add(.6)))));
    // a dropped nose hangs lower on one side and is pushed back under the front bumper
    const drop=lone?float(0):g.n.mul(step(.5,dn.x));const hang=drop.mul(p.x.mul(dn.y).mul(.16).add(.055));o.addAssign(vec3(drop.mul(dn.y).mul(.03),hang.negate().max(p.y.sub(.012).negate()),drop.mul(-.085).sub(drop.mul(p.y.sub(.05)).mul(.35))));
    if(!lone)o.assign(mix(o,vec3(0,.2,.9).sub(p),g.n.mul(step(1.5,dn.x))));
    const R=q=>ax0.xyz.mul(q.x).add(ax1.xyz.mul(q.y)).add(cross(ax0.xyz,ax1.xyz).mul(q.z)),d=R(o).mul(step(1e-9,positionLocal.dot(positionLocal))).toVar();positionPrevious.addAssign(d);return positionLocal.add(d)})();
  const mats=[0,1].map(far=>{const C=far?THREE.MeshStandardNodeMaterial:THREE.MeshPhysicalNodeMaterial;
    const bm=new C(),ao=attribute('color','vec4').w,dirt=smoothstep(.42,.80,speck(flat.add(id.mul(.173)),1.1).y.add(smoothstep(.16,.03,pg.y).mul(.2)));
    const hurt=varying(harm()),chip=speck(vec2(pg.x.mul(1.9).add(pg.z),pg.y.mul(2.6).add(pg.z.mul(.6))).add(id.mul(.31)),2.3),scr=speck(vec2(pg.x.add(pg.z).mul(.35),pg.y.mul(5)).add(id.mul(.57)),1.6).x,scar=smoothstep(.80,.62,scr.add(hurt.mul(.30)).oneMinus().add(.42)).mul(smoothstep(.02,.12,hurt)),crack=smoothstep(.045,.0,abs(chip.x.sub(.5))).mul(smoothstep(.42,.75,hurt.add(chip.y.sub(.5).mul(.6))));
    const paint=mix(mix(cell(liv,uv()).rgb.mul(.86),vec3(.055,.048,.038),dirt.mul(.34)),mix(vec3(.05,.05,.052),vec3(.60,.60,.58),step(.56,chip.z)),scar.mul(.62));
    bm.colorNode=mix(paint,vec3(.75,.75,.73),crack.mul(.85)).mul(mix(.45,1,ao));bm.roughnessNode=mix(mix(float(far?.24:.34),.7,dirt),.85,scar);
    bm.positionNode=bend(false);bm.positionNode.moves=true;if(!far){bm.clearcoatNode=mix(float(.75),.05,dirt.max(scar));bm.clearcoatRoughnessNode=float(.09)}bm.aoNode=ao;bm.side=THREE.DoubleSide;
    const hm=new C();hm.colorNode=cell(hel,uv()).rgb.mul(.86);hm.roughnessNode=float(far?.16:.3);if(!far){hm.clearcoatNode=float(1);hm.clearcoatRoughnessNode=float(.035)}return{bm,hm}});
  // suit colours: a small table read by driver number. rows: three cloth colours and the lettering
  const pal=new Float32Array(NK*4*4);const PAL=(i,r,h,k=1)=>{const q=hex(h);pal.set([q.r*k,q.g*k,q.b*k,1],(r*NK+i)*4)};
  // give the karts to a new list of drivers: only the ones that changed are painted again
  const who=[];const setDrivers=list=>{list.slice(0,NK).forEach((d,i)=>{const n=d.art??=i,key=n+d.num+d.last;if(who[i]===key)return;who[i]=key;liv.cell(i,livery(n,d.num,d.last));hel.cell(i,helmetTex(n,d.last));logo.cell(i,logoTex(n,d.last));
    const[ca,cb,cc]=kartColours(n),z=n%3;PAL(i,0,z===0?'#f1f1ee':z===1?ca:cc,.8);PAL(i,1,z===0?ca:z===1?cc:ca,.8);PAL(i,2,cb,.8);PAL(i,3,z===0?'#14161c':'#ffffff',.8)});pt.needsUpdate=true};
  const pt=new THREE.DataTexture(pal,NK,4,THREE.RGBAFormat,THREE.FloatType);pt.needsUpdate=true;const colr=r=>varying(texture(pt,vec2(attribute('ku','vec4').w.floor().add(.5).div(NK),(r+.5)/4)).level(0).rgb);
  const rig=new Rig(NK),RW=BONES*3;
  const sm=new THREE.MeshStandardNodeMaterial();{const mk=attribute('mk','vec4'),si=attribute('si','vec4'),sw=attribute('sw','vec3'),kr=attribute('kr','vec3'),ku=attribute('ku','vec4'),kl=varying(si.w),N0=normalGeometry,e=x=>smoothstep(.46,.54,x);
    const s1=colr(0),s2=colr(1),s3=colr(2),lc=colr(3),dk=vec3(.018,.018,.021);const f=varying(ku.w).add(.5).floor(),logoAt=u=>{const c=u.clamp(.002,.998);return texture(logo,vec2(f.mod(GC).add(c.x),f.div(GC).floor().add(c.y.oneMinus())).div(GC)).a};
    let sc=mix(mix(mix(s1,s2,e(mk.x)),s3,e(mk.y)),dk,e(mk.z));const cu=vec2(pg.x.div(-.24).add(.5),pg.y.sub(.405).div(.075).mul(.5).add(.5)),bu=vec2(pg.x.div(.27).add(.5),pg.y.sub(.505).div(.085).mul(.5));
    const front=step(.12,N0.z).mul(step(abs(pg.x),.115)).mul(step(.408,pg.y)).mul(step(pg.y,.478)).mul(step(pg.z,.36)),back=step(N0.z,-.12).mul(step(abs(pg.x),.13)).mul(step(.507,pg.y)).mul(step(pg.y,.588));
    sc=mix(sc,lc,logoAt(vec2(cu.x.oneMinus(),cu.y)).mul(front));sc=mix(sc,lc,logoAt(vec2(bu.x.oneMinus(),bu.y)).mul(back));
    const glove=mix(dk,s2,e(mk.x).mul(.9)),boot=mix(mix(dk,s2,e(mk.y)),vec3(.05),e(mk.z));const cl=mix(mix(sc,mix(glove,s3,e(mk.y)),step(.5,kl)),boot,step(1.5,kl));
    sm.colorNode=cl.mul(mix(.35,1,mk.w)).mul(speck(flat.add(f.mul(.21)),2.6).z.sub(.5).mul(.34).add(.99));sm.roughnessNode=float(.8);sm.aoNode=mk.w;
    // the skeleton: three bones per point, read from a small table the rig fills every frame (this frame's rows, then last frame's)
    sm.positionNode=Fn(()=>{const row=ku.w.add(.5).floor(),P0=vec4(positionGeometry,1),o=vec3(0).toVar(),pv=vec3(0).toVar(),nn=vec3(0).toVar();
      const at=(r,b,q)=>textureLoad(rig.tex,ivec2(int(b.mul(3).add(q+.5)),int(r.add(.5))));
      for(const c of['x','y','z']){const b=si[c],w=sw[c],m=[0,1,2].map(q=>at(row,b,q).toVar()),l=[0,1,2].map(q=>at(row.add(NK),b,q).toVar());o.addAssign(vec3(dot(m[0],P0),dot(m[1],P0),dot(m[2],P0)).mul(w));nn.addAssign(vec3(dot(m[0].xyz,N0),dot(m[1].xyz,N0),dot(m[2].xyz,N0)).mul(w));pv.addAssign(vec3(dot(l[0],P0),dot(l[1],P0),dot(l[2],P0)).mul(w))}
      const up=ku.xyz,left=kr,turn=q=>left.mul(q.x).add(up.mul(q.y)).add(cross(left,up).mul(q.z));positionPrevious.addAssign(turn(pv.sub(P0.xyz)));normalLocal.assign(turn(nn));return positionLocal.add(turn(o.sub(P0.xyz)))})();sm.positionNode.moves=true}
  const suitGeo=G=>{const L=['suit','glove','boot'].map(n=>G[n].geometry);let n=0,m=0;for(const g of L){n+=g.attributes.position.count;m+=g.index.count}const p=new Float32Array(n*3),nn=new Float32Array(n*3),c=new Float32Array(n*4),kind=new Uint8Array(n),I=new Uint32Array(m);let v=0,q=0;L.forEach((g,j)=>{const a=g.attributes;for(let i=0;i<a.position.count;i++){const t=v+i;for(let e=0;e<3;e++){p[t*3+e]=a.position.getComponent(i,e);nn[t*3+e]=a.normal.getComponent(i,e)}for(let e=0;e<4;e++)c[t*4+e]=a.color.getComponent(i,e);kind[t]=j}for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+v;v+=a.position.count});
    const o=new THREE.BufferGeometry(),B=(k,a,s)=>o.setAttribute(k,new THREE.BufferAttribute(a,s));B('position',p,3);B('normal',nn,3);B('mk',c,4);o.userData.kind=kind;const w=skin(o);B('si',w.I,4);B('sw',w.W,3);o.setIndex(new THREE.BufferAttribute(I,1));return o};
  // each kart keeps its own slot for the whole race, so the motion of every part is known from one frame to the next
  const share=g=>{const o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);return o};
  const make=(geo,mat,n,kind)=>{const g=share(geo),m=new THREE.InstancedMesh(g,mat,n);const at=(k,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);g.setAttribute(k,a);return a};
    if(kind==='hard')m.kc=at('kc',3);if(kind==='id'||kind==='body')m.kid=at('kid',1);if(kind==='suit'){m.kr=at('kr',3);m.ku=at('ku',4);m.kr.setUsage(THREE.DynamicDrawUsage);m.ku.setUsage(THREE.DynamicDrawUsage)}m.receiveShadow=true;m.castShadow=false;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m};
  const HI=5,S=lod.map((G,j)=>{const b=n=>bake(G[n].geometry,n),hard=Object.keys(G).filter(n=>!skip.has(n)&&!/tyre|rim/.test(n)),n=j?NK:HI,g={hard:join(hard.map(b)),wheel:join(wn.map(b)),head:join(hd.map(b)),F:join(['tyreF','rimF','nuts_tyreF','holes_tyreF'].map(b)),R:join(['tyreR','rimR','nuts_tyreR','holes_tyreR'].map(b)),body:pick(G.body.geometry,['position','normal','uv','color']),helmet:pick(G.helmet.geometry,['position','normal','uv']),suit:suitGeo(G)};
    const set=(n,q)=>({hard:make(g.hard,hardMat,n,'hard'),wheel:make(g.wheel,hardMat,n,'hard'),head:make(g.head,hardMat,n,'hard'),F:make(g.F,hardMat,n*2,'hard'),R:make(g.R,hardMat,n*2,'hard'),body:make(g.body,mats[j].bm,n,'body'),helmet:make(g.helmet,mats[j].hm,n,'id'),suit:make(g.suit,sm,n,'suit')});
    const o=set(n);o.n=n;if(j)o.cast=set(n);return o});
  // shadows are always cast by the light version, which only the sun sees (layer 1)
  for(const k in S[1].cast){const m=S[1].cast[k];m.layers.set(1);m.castShadow=true;m.receiveShadow=false}
  const frames=['#b8b9bb','#c8102e','#111318','#d8a400'].map(hex);
  const label=(s,q,i)=>{const f=frames[i%4];for(const k of['hard'])s[k].kc.setXYZ(q,f.r,f.g,f.b),s[k].kc.needsUpdate=true;for(const k of['body','helmet'])s[k].kid.setX(q,i),s[k].kid.needsUpdate=true;};
  for(let i=0;i<NK;i++){label(S[1],i,i);label(S[1].cast,i,i)}
  const K=Array.from({length:NK},()=>({slot:-1,empty:false,up:0})),slots=new Int8Array(HI).fill(-1);
  const M=new THREE.Matrix4(),N=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),Q3=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),p=new V(),one=new V(1,1,1),nil=new V(0,0,0),hp=new V(),fr=new THREE.Frustum(),PM=new THREE.Matrix4(),sph=new THREE.Sphere(new V(),1.4);
  const SWm=new THREE.Matrix4(),SWi=new THREE.Matrix4().makeTranslation(-SW.x,-SW.y,-SW.z),W4=[0,1,2,3].map(()=>new THREE.Matrix4()),HM=new THREE.Matrix4(),HB=new THREE.Matrix4();
  const parts=['hard','wheel','head','F','R','body','helmet','suit'];
  const blank=(s,q)=>{for(const k of parts)if(k==='F'||k==='R'){s[k].setMatrixAt(q*2,Z);s[k].setMatrixAt(q*2+1,Z)}else s[k].setMatrixAt(q,Z)};
  const put=(s,q,i,hide)=>{const e=M.elements;s.hard.setMatrixAt(q,M);s.body.setMatrixAt(q,M);s.suit.setMatrixAt(q,hide==='all'?Z:M);s.wheel.setMatrixAt(q,SWm);s.head.setMatrixAt(q,hide?Z:HM);s.helmet.setMatrixAt(q,hide?Z:HM);for(let w=0;w<4;w++)(w<2?s.F:s.R).setMatrixAt(q*2+w%2,W4[w]);
    s.suit.kr.setXYZ(q,e[0],e[1],e[2]);const o=i*16;for(let c=0;c<3;c++){hdat[o+8+c]=e[c];hdat[o+12+c]=e[4+c]}htex.needsUpdate=true;s.suit.ku.setXYZW(q,e[4],e[5],e[6],i)};
  // what the race says about each kart's damage, turned into what is drawn. key changes whenever something does
  const hurt=Array.from({length:NK},()=>({nose:0,left:0,right:0,rear:0,off:0,side:1}));let lastRace=null,evN=0;
  const noseGeo=(()=>{const g=share(pick(lod[1].body.geometry,['position','normal','uv','color'])),u=g.attributes.uv,I=[];for(let i=0;i<g.index.count;i+=3)if([0,1,2].every(k=>u.getY(g.index.array[i+k])<.5))I.push(g.index.array[i],g.index.array[i+1],g.index.array[i+2]);g.setIndex(I);return g})();
  const NL=6,SH=70,lm=mats[1].bm.clone();lm.colorNode=mats[1].bm.colorNode;lm.roughnessNode=mats[1].bm.roughnessNode;lm.aoNode=mats[1].bm.aoNode;lm.positionNode=null;lm.side=THREE.DoubleSide;const loose=make(noseGeo,lm,NL,'body');loose.castShadow=true;
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,-.5,.6,.03,-.3,.1,-.02,.6,-.5,0,-.5,.1,-.02,.6,-.7,.04,.2],3));sg.computeVertexNormals();const sm2=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide,roughness:.45}),shard=new THREE.InstancedMesh(sg,sm2,SH);shard.frustumCulled=false;shard.castShadow=true;shard.receiveShadow=true;shard.setColorAt(0,new THREE.Color(1,1,1));scene.add(shard);
  const bits=[],free={n:0,s:0},toss=(mesh,slot,x,y,z,vx,vy,vz,sz,rest)=>{const b=bits.find(q=>q.mesh===mesh&&q.slot===slot)||(bits.push({mesh,slot}),bits.at(-1));Object.assign(b,{x,y,z,vx,vy,vz,sz,rest,y0:y-.25,q:new THREE.Quaternion().random(),ax:new V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),w:9+Math.random()*12,still:false})};
  for(let i=0;i<NL;i++)loose.setMatrixAt(i,Z);for(let i=0;i<SH;i++)shard.setMatrixAt(i,Z);for(const s of[S[0],S[1],S[1].cast])for(let q=0;q<(s===S[0]?HI:NK);q++)blank(s,q);
  const smash=(k,part,level)=>{const c=kartColours(k.drv??k.id),sy=Math.sin(k.yaw),cy=Math.cos(k.yaw),lx=part==='left'?.55:part==='right'?-.55:0,lz=part==='nose'?1.4:part==='rear'?-.2:.5,x=k.x+cy*lx+sy*lz,z=k.z-sy*lx+cy*lz;
    for(let i=0,n=level>1?11:5;i<n;i++){const s=free.s++%SH,r=()=>Math.random()-.5;toss(shard,s,x+r()*.3,k.y+.15,z+r()*.3,sy*k.v*.65+r()*5,1.2+Math.random()*2.6,cy*k.v*.65+r()*5,.035+Math.random()*.085,.008);shard.setColorAt(s,hex(Math.random()<.6?c[0]:Math.random()<.5?c[1]:'#1a1b1e'))}shard.instanceColor.needsUpdate=true};
  const readDamage=race=>{if(race!==lastRace){lastRace=race;evN=0;bits.length=0;for(let i=0;i<NL;i++)loose.setMatrixAt(i,Z);for(let i=0;i<SH;i++)shard.setMatrixAt(i,Z);loose.instanceMatrix.needsUpdate=shard.instanceMatrix.needsUpdate=true;for(const h of hurt)Object.assign(h,{nose:0,left:0,right:0,rear:0,off:0});for(let i=0;i<NK;i++)hdat.fill(0,i*16,i*16+6);htex.needsUpdate=true}
    for(;evN<race.events.length;evN++){const e=race.events[evN];if(e.type==='damage'){const k=race.karts.find(k=>k.id===e.id);if(k)smash(k,e.part,e.level)}}
    for(const k of race.karts){const h=hurt[k.id],d=k.dmg;if(!d)continue;const q=v=>Math.round((v||0)*40)/40,n=q(d.nose),l=q(d.left),r=q(d.right),b=q(d.rear),o=d.noseOff||0;if(n!==h.nose||l!==h.left||r!==h.right||b!==h.rear||o!==h.off){if(o===2&&h.off!==2&&!race.parked){const s=free.n++%NL,sy=Math.sin(k.yaw),cy=Math.cos(k.yaw);loose.kid.setX(s,k.id);loose.kid.needsUpdate=true;toss(loose,s,k.x+sy*1.4,k.y+.25,k.z+cy*1.4,sy*k.v*.75+cy*1.5,2.4,cy*k.v*.75-sy*1.5,1,.02)}
      Object.assign(h,{nose:n,left:l,right:r,rear:b,off:o,side:(k.id*7+(race.seed|0))%2?1:-1});hdat.set([n,l,r,b,o,h.side],k.id*16);htex.needsUpdate=true}}};
  const fly=dt=>{if(!bits.length||!(dt>0))return;let a=0,b=0;for(const o of bits){if(o.still)continue;o.vy-=9.81*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const g=o.y0+.02;Q2.setFromAxisAngle(o.ax,o.w*dt);o.q.premultiply(Q2);if(o.y<g+o.rest){o.y=g+o.rest;o.vy=Math.abs(o.vy)>.7?-o.vy*.32:0;const f=Math.exp(-dt*(o.vy?2:5));o.vx*=f;o.vz*=f;o.w*=Math.exp(-dt*7);if(!o.vy){Q2.setFromAxisAngle(E0,Math.atan2(2*(o.q.w*o.q.y+o.q.x*o.q.z),1-2*(o.q.y*o.q.y+o.q.x*o.q.x)));o.q.slerp(Q2,Math.min(1,dt*12))}if(Math.hypot(o.vx,o.vz)<.05&&!o.vy&&o.w<.05)o.still=true}
      const c=o.mesh===loose?p.set(0,-.10,-1.4).applyQuaternion(o.q).add(hp.set(o.x,o.y+.02,o.z)):p.set(o.x,o.y,o.z);N.compose(c,o.q,hp.setScalar(o.sz));o.mesh.setMatrixAt(o.slot,N);if(o.mesh===loose)a=1;else b=1}if(a)loose.instanceMatrix.needsUpdate=true;if(b)shard.instanceMatrix.needsUpdate=true};const E0=new V(0,1,0);
  setDrivers(drivers);let shown=NK;
  return{K,S,rig,loose,shard,setDrivers,update(dt,race,camera,opt={}){PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fr.setFromProjectionMatrix(PM,camera.coordinateSystem);const tan=Math.tan(camera.fov*Math.PI/360),far=opt.lod??8.5,max=Math.min(HI,opt.max??4);
    // the nearest few in view get the full model; they keep it until they are clearly further away, so nothing flickers between versions
    const seen=[];race.karts.forEach(k=>{const i=k.id,o=K[i];sph.center.set(k.x,k.y+.4,k.z);const d=Math.hypot(k.x-camera.position.x,k.y-camera.position.y,k.z-camera.position.z)*tan*(o.slot>=0?.78:1);o.want=false;if(fr.intersectsSphere(sph)&&d<far)seen.push([d,o])});seen.sort((a,b)=>a[0]-b[0]);for(let i=0;i<Math.min(max,seen.length);i++)seen[i][1].want=true;
    for(const o of K)if(o.slot>=0&&!o.want){slots[o.slot]=-1;blank(S[0],o.slot);o.slot=-1}
    K.forEach((o,i)=>{if(o.want&&o.slot<0){const q=slots.indexOf(-1);if(q>=0){slots[q]=i;o.slot=q;label(S[0],q,i)}}});
    if(race.karts.length<shown)for(let i=race.karts.length;i<shown;i++){blank(S[1],i);blank(S[1].cast,i);if(K[i].slot>=0){slots[K[i].slot]=-1;blank(S[0],K[i].slot);K[i].slot=-1}}shown=race.karts.length;
    readDamage(race);fly(dt);rig.update(dt,race);
    for(const k of race.karts){const i=k.id,o=K[i];E.set(-(k.pitch||0),k.yaw||0,k.roll||0,'YXZ');Q.setFromEuler(E);M.compose(p.set(k.x,k.y+(o.up||0),k.z),Q,one);
      const D=rig.D[i];HM.multiplyMatrices(M,D.head);Q2.setFromAxisAngle(SA,D.wheel);SWm.compose(SW,Q2,one).multiply(SWi).premultiply(M);const fs=(k.steer||0)*1.7;
      const w=k.wheels||[];for(let q=0;q<4;q++){const L=q%2===0?1:-1,ang=w[q]?.ang||0;if(q<2){E.set(0,fs,0,'YXZ');Q2.setFromEuler(E);E.set(ang,0,0);Q2.multiply(Q3.setFromEuler(E));p.set(L*.525,.127,1.045)}else{E.set(ang,0,0);Q2.setFromEuler(E);p.set(L*.61,.139,0)}W4[q].compose(p,Q2,one).premultiply(M)}
      const gone=opt.bare||o.empty,hide=gone?'all':opt.hide===i;if(o.slot>=0){put(S[0],o.slot,i,hide);blank(S[1],i)}else put(S[1],i,i,hide);put(S[1].cast,i,i,gone?'all':false)}
    S[0].n=0;for(const q of slots)if(q>=0)S[0].n++;for(const s of[S[0],S[1],S[1].cast])for(const k of parts){s[k].visible=s!==S[0]||S[0].n>0;s[k].instanceMatrix.needsUpdate=true;if(k==='suit')s[k].kr.needsUpdate=s[k].ku.needsUpdate=true}},
    // used once while loading: everything on, so the graphics chip has every shader ready before the race
    warm(on){for(const k of parts)S[0][k].visible=on}}}
