// Kingsmere Aerodrome Circuit: 4.6 km on the runways and the perimeter of a wartime bomber station. Wide and open, old concrete under a huge sky, wheat and hedgerows to the horizon. Built by carworld.js.
// kingsmere_land.js: the plan of the station; kingsmere_fields.js: the country round it; kingsmere_ground.js: concrete, grass and crops as nodes; kingsmere_site.js: hangars, tower, huts, village, people.
import {vec2,vec3,vec4,float,texture,attribute,varying,mix,smoothstep,normalize,length,floor,fract,sin,abs,uv,time,positionWorld,positionGeometry,cameraPosition,cameraViewMatrix,normalWorldGeometry,atan,asin,step} from 'three/tsl';import {uniform} from '../shared.js';
import {FENCE,LANES,LOTS,CAMP,TOWER,VILLAGE,FARMS,HOLD,APRONS,inside,edgeD,laneD,hardD,runwayD} from './kingsmere_land.js';
import {PLAN} from './kingsmere_fields.js';
import {kingsmereSite} from './kingsmere_site.js';
import {cos,dot,max,min,fwidth,clamp} from 'three/tsl';
import {RW,AX} from './kingsmere_land.js';
import {maps,HALFW} from './kingsmere_fields.js';
import {track as T} from '../track.js';
// ---- from here: kingsmere_ground.js, with names of its own
const {distances,groundKit}=(()=>{
// The ground of Kingsmere as nodes: three runways of cracked slabs with weeds in the joints, perimeter track, pans and aprons, long grass moving in the wind, and the fields of the country round it.




// a picture of distances: metres inside the old concrete (R, 1/8 m), inside a lane (G), inside the fence (B, 1 m), trodden ground (A)
const MX0=-1180,MZ0=-820,MS=2.5,MW=1136,MH=832;
function distances(THREE){const d=new Uint8Array(MW*MH*4),q=(v,s)=>Math.max(0,Math.min(255,Math.round(128+v*s))),B=8,trod=(x,z)=>{let k=0;for(const[a,b,c,e]of LOTS)k=Math.max(k,Math.min(1,Math.max(0,Math.min(x-a,b-x,z-c,e-z)/12+.3)));k=Math.max(k,.7*Math.min(1,Math.max(0,Math.min(x-CAMP[0],CAMP[1]-x,z-CAMP[2],CAMP[3]-z)/12+.2)));return k};
  for(let b=0;b<MH;b+=B)for(let a=0;a<MW;a+=B){const cx=MX0+(a+B/2)*MS,cz=MZ0+(b+B/2)*MS,h0=hardD(cx,cz),l0=laneD(cx,cz),e0=edgeD(FENCE,cx,cz),fh=Math.abs(h0)>32,fl=Math.abs(l0)>32,fe=Math.abs(e0)>145;for(let j=b;j<Math.min(MH,b+B);j++)for(let i=a;i<a+B;i++){const x=MX0+(i+.5)*MS,z=MZ0+(j+.5)*MS,o=(j*MW+i)*4;d[o]=q(fh?h0:hardD(x,z),8);d[o+1]=q(fl?l0:laneD(x,z),8);d[o+2]=q(fe?e0:edgeD(FENCE,x,z),1);d[o+3]=q(trod(x,z)-.5,254)}}
  const t=new THREE.DataTexture(d,MW,MH,THREE.RGBAFormat,THREE.UnsignedByteType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
const DIG=['09','27','28','10','32','14'];
function groundKit(H){const{THREE,A,U,canvas,FONT}=H;
  const [c1,c2]=maps(),tx=(c,srgb)=>{const t=new THREE.CanvasTexture(c);t.flipY=false;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t},FC=tx(c1,true),FA=tx(c2,false);FA.generateMipmaps=false;FA.minFilter=THREE.LinearFilter;
  const D=distances(THREE);const num=canvas(1024,256,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';DIG.forEach((s,i)=>{c.save();c.translate((i+.5)*w/6,h/2+8);c.scale(.62,1.25);c.font=`700 205px ${FONT}`;c.fillText(s,0,0);c.restore()})},false);
  // the same noise at the same place is read once: one node for each pair of place and size
  const memo=new WeakMap(),once=(p,k,f)=>{let m=memo.get(p);if(!m)memo.set(p,m=new Map());let v=m.get(k);if(!v)m.set(k,v=f().toVar());return v},nz=(p,s)=>once(p,s,()=>H.nz(p,s));
  const cloud=H.cloud,line=(d,w,px)=>w.sub(d).div(px).add(.5).clamp(0,1).mul(min(float(1),w.mul(2).div(px)));
  const dist=p=>texture(D,p.sub(vec2(MX0,MZ0)).div(vec2(MW*MS,MH*MS))).level(0);
  const inMap=p=>{const q=p.sub(vec2(MX0,MZ0)).div(vec2(MW*MS,MH*MS));return step(abs(q.x.sub(.5)),.497).mul(step(abs(q.y.sub(.5)),.497))};
  // two scales of the scanned turf, turned against each other
  const turf=(p,fa)=>once(p,'turf',()=>mix(texture(A.gr_c,p.div(2.1)).rgb.mul(.58).add(texture(A.gr_c,vec2(p.y.negate(),p.x).div(5.3)).rgb.mul(.42)).mul(vec3(.33,.46,.30)),vec3(.105,.118,.036),fa));
  // short mown grass (mown=1) to long pale grass that the wind combs
  const grass=(p,mown,Dc)=>{const fa=smoothstep(16,90,Dc),n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),n9=nz(p,233),g=turf(p,fa),l=dot(g,vec3(.3,.6,.1));
    const dry=smoothstep(-.1,1.15,n5.x.mul(.7).add(n2.y.mul(.55)).add(n3.y.mul(.25)).add(n.z.mul(.5)).add(n9.x.mul(.55)).sub(.12));
    const cut=mix(g.mul(vec3(.94,.96,.84)),vec3(l.mul(1.60),l.mul(1.38),l.mul(.72)),dry.mul(.62));
    // long: ripe heads on top, bent in waves
    const wt=time.mul(.55),wv=nz(p.add(vec2(wt.mul(6.5),wt.mul(2.6))),37).x.mul(.6).add(nz(p.add(vec2(wt.mul(9),wt.mul(3.6))),13).y.mul(.4)).mul(U.wind),st=nz(vec2(p.x.mul(.5).add(p.y.mul(.2)),p.y.mul(.9).sub(p.x.mul(.36))),3.1);
    const long=mix(vec3(l.mul(1.02),l.mul(1.20),l.mul(.42)),vec3(l.mul(2.05),l.mul(1.74),l.mul(.94)),dry.mul(.75).add(n3.x.mul(.10)).clamp(0,1)).mul(wv.mul(.17).add(st.x.mul(.09)).add(1));
    return mix(long,cut,mown).mul(n3.z.mul(.10).add(n2.z.mul(.06)).add(1))};
  // slabs: s size, q place in the grid of the slabs (metres). Returns colour and how rough
  const slabs=(p,q,s,px,edge)=>{const c=q.div(s),id=floor(c),f=fract(c),r=texture(A.nz,id.mul(vec2(5.31,3.17)).add(.5).div(512)).level(0).rgb,near=smoothstep(.9,.16,px),r2=texture(A.nz,id.mul(vec2(2.77,7.13)).add(9.5).div(512)).level(0).rgb;
    const n1=nz(p,1.7),n2=nz(p,8.3),n3=nz(p,.61),n5=nz(p,23.7),n7=nz(p,71),jx=min(f.x,f.x.oneMinus()).mul(s.x),jy=min(f.y,f.y.oneMinus()).mul(s.y),wob=n1.x.mul(.018).add(n3.y.mul(.010)),jd=min(jx,jy).add(wob);
    const a=texture(A.kcon,p.div(4.3)),b=texture(A.kcon,vec2(p.y.negate(),p.x).div(13.7)),ck=texture(A.kcon,q.mul(vec2(step(.5,fract(r2.x.mul(9))).mul(2).sub(1),1)).div(5.6).add(r2.xy.mul(7)));
    const grit=a.r.mul(1.15).add(b.r.mul(.65)).add(a.b.mul(.20)),tone=r.x.sub(.5).mul(.62).mul(near.mul(.5).add(.5)).add(1);
    let col=mix(vec3(.265,.252,.222),vec3(.300,.278,.235),r.y.mul(.8).add(n5.x.mul(.2)).clamp(0,1)).mul(grit).mul(tone).mul(n5.y.mul(.10).add(n7.x.mul(.07)).add(1));
    // stains, lichen, run-off dark along the joints
    col=mix(col,vec3(.105,.102,.090),smoothstep(.15,1.15,n2.x.mul(.75).add(n5.z.mul(.6)).add(n1.y.mul(.18))).mul(.42));col=mix(col,col.mul(vec3(.80,.86,.66)),smoothstep(.2,1.0,n2.z.add(n1.z.mul(.4))).mul(.5));
    col=col.mul(smoothstep(.42,.0,jd).mul(n2.y.mul(.10).add(.24)).oneMinus());
    // cracks: only some slabs, a few of them broken right through
    const cr=smoothstep(.22,.55,ck.g).mul(smoothstep(.62,.74,r.z.add(n5.x.mul(.10)))).mul(near);col=mix(col,vec3(.050,.045,.036),cr.mul(.85));
    // joints: tar where it holds, weeds and grass where it does not
    const tar=line(jd,float(.020),px.max(.012)),weed=smoothstep(-.15,.55,n2.x.mul(.6).add(n5.x.mul(.7)).add(n1.z.mul(.35)).add(smoothstep(9,0,edge).mul(.7))),ww=weed.mul(n1.x.mul(.045).add(n3.x.mul(.03)).add(.085)).max(.001),wd=line(jd,ww,px.max(.02));
    const green=texture(A.gr_c,p.div(1.3)).rgb.mul(vec3(.42,.50,.30));
    // asphalt: whole slabs replaced, and long strips
    const pat=smoothstep(.930,.936,fract(r2.y.mul(17.3).add(r2.z.mul(3.1)))),as=H.asphalt(p,17).mul(1.35).mul(r2.x.mul(.4).add(.8));col=mix(col,as,pat.mul(smoothstep(.02,.05,jd.add(.02))).mul(.94));
    col=mix(col,vec3(.040,.038,.034),tar.mul(.80));col=mix(col,green,wd.mul(.92));col=mix(col,green.mul(1.05),cr.mul(smoothstep(.2,.9,n1.x.add(n2.y))).mul(.7));
    return{col,joint:wd.max(cr.mul(.6)),pat}};
  // everything hard at p: k how much (0..1), col, l lane
  const hard=(p,withMap=true)=>{const px=max(fwidth(p.x),fwidth(p.y)).max(.004),n1=nz(p,1.7),n2=nz(p,8.3),n3=nz(p,.61),n5=nz(p,23.7);
    let best=float(-99),q=vec2(0),hl=float(700),idx=float(0),wdt=float(20);RW.forEach((r,i)=>{const e=p.sub(vec2(r.x,r.z)),u=e.x.mul(r.tx).add(e.y.mul(r.tz)),v=e.x.mul(r.tz).sub(e.y.mul(r.tx)),d=min(float(r.w).sub(abs(v)),float(r.l).sub(abs(u))),k=step(best,d);q=mix(q,vec2(u,v),k);hl=mix(hl,float(r.l),k);idx=mix(idx,float(i),k);wdt=mix(wdt,float(r.w),k);best=max(best,d)});
    const m=withMap?dist(p):vec4(0),im=withMap?inMap(p):float(0),hd=m.r.mul(255).sub(128).div(8),ld=m.g.mul(255).sub(128).div(8),run=step(hd.mul(im).add(im.sub(1).mul(99)),best);
    const c0=Math.cos(AX),s0=Math.sin(AX),w=mix(vec2(p.x.mul(c0).sub(p.y.mul(s0)),p.x.mul(s0).add(p.y.mul(c0))),q,run),size=mix(vec2(4.6,4.6),vec2(6.1,4.5),run),e=mix(hd,best,run);
    const S=slabs(p,w.add(size.mul(.5).mul(run)),size,px,e);let col=S.col;
    // grass creeping in from the edges, tongue by tongue
    const eat=n2.x.mul(.55).add(n1.x.mul(.40)).add(n5.y.mul(.8)).add(n3.x.mul(.12)).add(.55),cov=e.sub(eat).div(px.max(.10)).add(.5).clamp(0,1);
    // paint
    const u=q.x,v=q.y,au=abs(u),av=abs(v),far=hl.sub(au),wide=step(20,wdt),worn=smoothstep(-1.1,.35,n1.x.add(n3.z.mul(.6)).add(n2.y.mul(.6))).mul(.62).add(.10);
    const box=(a,w)=>float(w).sub(abs(a)).div(px).add(.5).clamp(0,1);
    const dash=box(v,.24).mul(box(fract(u.div(50)).sub(.5).mul(50),14)).mul(step(75,far)),edgeL=box(av.sub(wdt.sub(1.25)),.22).mul(step(6,far)).mul(.75),bars=box(fract(av.div(3.6)).sub(.5).mul(3.6),.85).mul(box(far.sub(24),14)).mul(step(av,wdt.sub(3))).mul(step(.9,av));
    const e2=step(0,u),ni=idx.sub(step(2.5,idx)).mul(2).add(e2),nu=v.mul(e2.mul(2).sub(1)).div(13).add(.5),nv=far.sub(46).div(17),dg=texture(num,vec2(nu.clamp(0,1).add(ni).div(6),nv.clamp(0,1))).r.mul(step(abs(nu.sub(.5)),.5)).mul(step(abs(nv.sub(.5)),.5)).mul(wide);
    const cx=far.sub(118),xa=cx.add(v).mul(.707),xb=cx.sub(v).mul(.707),cross=max(box(xa,.9).mul(box(xb,9)),box(xb,.9).mul(box(xa,9)));
    const pt=max(max(dash,edgeL),max(bars,max(dg,cross))).mul(run).mul(worn).mul(S.joint.oneMinus()).mul(S.pat.mul(.8).oneMinus());col=mix(col,vec3(.56,.55,.51).mul(n1.z.mul(.10).add(.92)),pt);
    // rubber of a thousand landings
    const rub=smoothstep(.1,1.2,nz(vec2(v.mul(1.2),u.mul(.02)),5.1).x.add(nz(vec2(v,u.mul(.05)),1.9).y.mul(.5))).mul(smoothstep(12,3,av)).mul(smoothstep(60,150,far)).mul(smoothstep(520,260,far)).mul(run);col=mix(col,vec3(.040,.039,.037),rub.mul(.5));
    // lanes of tarmac
    const la=ld.add(n1.x.mul(.10)).add(n3.y.mul(.05)).div(px.max(.05)).add(.5).clamp(0,1).mul(im),mid=smoothstep(.9,.2,abs(ld.sub(2.75))).mul(.35),lc=H.asphalt(p,23).mul(1.45).mul(n2.x.mul(.12).add(1)).mul(mid.mul(n1.x.mul(.3).add(.5)).add(1));
    const rim=smoothstep(-1.6,-.1,ld.add(n1.y.mul(.5)).add(n2.x.mul(.35))).mul(im);
    return{k:max(cov,la),cov,col:mix(col,lc,la),rim:rim.mul(max(cov,la).oneMinus()),rimH:smoothstep(-2.4,.0,e.sub(eat)).mul(cov.oneMinus()),trod:m.a.mul(im),in:m.b.mul(255).sub(128).add(im.sub(1).mul(300)),pat:S.pat}};
  const verge=(p,d)=>{const Dc=length(cameraPosition.xz.sub(p)).add(cameraPosition.y.mul(1.5)),h=hard(p),n2=nz(p,8.3);const mown=smoothstep(22.5,19.5,d.add(n2.x.mul(.6))).max(smoothstep(25.6,26.5,d).mul(smoothstep(31.8,31,d)));
    let c=grass(p,mown,Dc);c=mix(c,c.mul(vec3(.72,.70,.62)),h.rimH.mul(.55));const k=h.k.mul(smoothstep(10.6,11.4,d.add(n2.y.mul(.30)).add(nz(p,1.7).x.mul(.22))));H.hc={k,pat:h.pat};return mix(c,h.col,k)};
  const tuft=p=>grass(p,float(.8),float(20));
  const land=(p,d,wood)=>{const Dc=length(cameraPosition.sub(positionWorld)),h=hard(p),n=nz(p,71),n2=nz(p,8.3),n3=nz(p,2.1),n5=nz(p,23.7),fa=smoothstep(16,90,Dc),px=max(fwidth(p.x),fwidth(p.y)).max(.004);
    const site=smoothstep(60,8,length(p.sub(vec2(...TOWER)))),mown=smoothstep(.55,.25,h.trod).oneMinus().max(site).max(smoothstep(31.8,31,d));
    const hay=smoothstep(.12,.20,nz(p,410).y.add(n.x.mul(.12))),ha=p.x.mul(.17).add(p.y.mul(.985)),hs=step(.5,fract(ha.div(11))).sub(.5).mul(smoothstep(5,1.5,px));let air=grass(p,mown.max(hay.mul(.85)),Dc);air=mix(air,air.mul(vec3(1.10,1.04,.92)).mul(hs.mul(.16).add(1)),hay);air=mix(air,vec3(.155,.130,.075).mul(n3.x.mul(.15).add(1)),h.trod.mul(smoothstep(.1,.9,n2.x.mul(.6).add(n5.x.mul(.4)).add(.35))).mul(.55));
    // fields
    const fq=p.add(HALFW).div(2*HALFW),bow=vec2(nz(p,190).x,nz(p,163).y).mul(1.6/(2*HALFW)),fc=texture(FC,fq.add(bow)).rgb,fw=texture(FA,fq.add(bow)),an=fw.r.mul(255/254*Math.PI),cr=p.x.mul(sin(an)).sub(p.y.mul(cos(an))),l=dot(turf(p,fa),vec3(.3,.6,.1)).div(.105);
    const wt=time.mul(.5),wv=nz(p.add(vec2(wt.mul(7),wt.mul(3))),41).x.mul(.6).add(nz(p.add(vec2(wt.mul(10),wt.mul(4))),15).y.mul(.4)).mul(U.wind);
    const pw=px.max(.10),tr=abs(abs(fract(cr.div(24)).sub(.5).mul(24)).sub(.9)),tram=line(tr,float(.24),pw).mul(fw.g),drill=sin(cr.mul(6.2832/.75)).mul(smoothstep(.30,.10,px)).mul(fw.b).mul(smoothstep(.1,.35,fw.g)).mul(.16),strip=step(.5,fract(cr.div(12))).sub(.5).mul(smoothstep(6,2,px)).mul(fw.b).mul(.07);
    let fl=fc.mul(mix(float(1),l,fw.b.mul(.5).add(.35))).mul(n2.z.mul(.08).add(n5.x.mul(.10)).add(n.y.mul(.10)).add(drill).add(strip).add(wv.mul(fw.g).mul(.09)).add(1));fl=mix(fl,fl.mul(vec3(.52,.55,.50)),tram.mul(.85));
    const outk=smoothstep(1.5,-1.5,h.in.add(n2.x.mul(1.5))),floorC=vec3(.040,.036,.020).mul(n3.x.mul(.25).add(n2.x.mul(.2)).add(1));
    let c=mix(air,mix(fl,floorC,smoothstep(.35,.7,wood)),outk);c=mix(c,vec3(.115,.105,.060),h.rim.mul(.6));c=mix(c,c.mul(vec3(.72,.70,.62)),h.rimH.mul(.55));
    H.hc={k:h.k,pat:h.pat};c=mix(c,h.col,h.k);
    // shadows of the clouds travel over the land
    return c.mul(cloud(p))};
  return{verge,tuft,land}}
return{distances,groundKit}})();
// ---- end of kingsmere_ground.js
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
