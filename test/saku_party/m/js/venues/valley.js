// Valdoro: a wide green valley with mixed woods, farmland and a village. The model for the other venues; the interface is described in CONTRACT.md.
import {vec2,vec3,texture,floor,sin,mix,smoothstep,dot} from 'three/tsl';
export default {id:'valley',
  // u: turns the sky so that its sun stands where the light comes from (0..1), el: height of the sun in degrees, I and c: its strength and colour, exp: exposure, env: light from the sky,
  // haze and hd: colour and density of the haze, wet: 0..1, warm: grade over the whole picture, fx: light on dust and spray, lamp: how brightly electric lamps glow, wind: sway of flags and leaves
  weather:{
    day:{sky:'day_sky.png',u:.595,el:46,I:7.6,c:0xfff1dc,exp:.64,env:.9,haze:[.46,.54,.68],hd:.0006,wet:0,warm:[1.01,1,.985],fx:[1.35,1.3,1.22],lamp:0,wind:1},
    gold:{sky:'gold_sky.png',u:.613,el:11,I:9,c:0xffbe82,exp:.78,env:.62,haze:[.98,.82,.65],hd:.0008,wet:0,warm:[1.04,1,.93],fx:[1.25,.98,.72],lamp:.55,wind:.6},
    rain:{sky:'rain_sky.png',u:.582,el:42,I:.45,c:0xdfe8f2,exp:.84,env:.86,haze:[.64,.69,.76],hd:.0022,wet:1,warm:[.965,1,1.03],fx:[.8,.84,.9],lamp:.8,wind:1.5}},
  odds:{day:.55,gold:.2,rain:.25},
  // [name in A, file in a/, is it a colour picture, does it repeat]
  textures:[['gr_c','gr_c.jpg',1,1],['gr_n','gr_n.jpg',0,1],['gr2_c','gr2_c.jpg',1,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1]],
  // tree kinds. Full set (stands in the open and in the distance): <k>.glb/.json, <k>_bark.jpg, <k>_cl.webp, <k>_imp.webp, <k>_impn.jpg. far: only the last two, `height` metres tall.
  // size: scale that makes a normal tree, hue and leaf: colour of distant and near foliage, crown: [radius, radius, from, to, trunk radius] for the cameras' line of sight
  species:{
    jac:{size:.62,hue:[.62,1.0,.95],leaf:[.52,.76,.60],crown:[11.6,10.2,1.6,19.8,.42]},
    isl:{size:2.6,hue:[.42,.68,.58],leaf:[.52,.76,.60],crown:[2.6,2.6,.62,5.1,.09]},
    sml:{size:2.7,hue:[.48,.58,.42],leaf:[.62,.70,.50],crown:[2.2,2.2,1.3,4.8,.09]},
    fir:{size:.92,hue:[.27,.35,.42],far:true,height:19.28,crown:[4.2,4.2,1.5,20,.3]}},
  // sites.js asks for 'isl' and 'sml' trees in the open: which kinds of this venue they are. null: none
  near:{isl:'isl',sml:'sml'},
  clear:[[46,94,-141,-110]],   // [x0, x1, z0, z1] no far trees here: the clubhouse
  look:{kerb:[[.43,.020,.016],[.60,.59,.56]],barrier:[[.42,.02,.018],[.58,.57,.54],[.03,.09,.33],[.58,.57,.54]],seats:[[.045,.12,.33],[.40,.03,.03]],roof:[.50,.52,.53],fascia:['#0c1730'],wall:0xe1e0da,
    tents:[0xa81222,0xe8e8e6,0x17407c,0xe8e8e6,0x2a2f36,0xd06a10,0xe8e8e6],
    crowd:[[.44,.03,.04],[.03,.06,.22],[.56,.55,.52],[.05,.05,.055],[.26,.27,.29],[.50,.34,.06],[.06,.18,.10],[.28,.09,.20],[.08,.26,.40],[.60,.58,.50],[.12,.13,.15]]},
  ground:{
    road:[.079,.0785,.0775],                        // asphalt
    skyline:.135,                                   // how high the surroundings stand in what a flat road mirrors (sine of the angle)
    mow:.13,rough:[1.22,1.06,.86],                  // strength of the mown stripes; tint of the unmown ground further than 12-20 m from the track
    floor:[.024,.032,.012],earth:[.128,.098,.062],  // under the woods; worn verge beside the asphalt
    gravel:[[1.32,1.32,1.32],[1.05,.92,.74]],       // two tints of the gravel traps
    blades:1,blade:[.17,.145,.075],                 // height of the grass blades near the camera (0: none), and the dry ones among them
    // colour of the ground up to 200 m away. p: world x and z in metres
    near({A,nz},p){const a=texture(A.gr_c,p.div(1.9)).rgb,b=texture(A.gr2_c,vec2(p.y,p.x.negate()).div(3.7)).rgb,n=nz(p,71),n2=nz(p,8.3);
    const g=mix(a.mul(vec3(1.36,1.13,1.5)),b.mul(vec3(.70,.72,.85)),n.x.mul(.28).add(n2.y.mul(.16)).add(.42).clamp(0,1)),l=dot(g,vec3(.3,.6,.1));
    const dry=smoothstep(.1,1.7,n.y.add(n2.x.mul(.45))).mul(.55);return mix(g,vec3(l.mul(1.55),l.mul(1.26),l.mul(.62)),dry).mul(n2.z.mul(.07).add(n.z.mul(.05)).add(1))},
    // farmland beyond; n2: noise with a scale of 11 m
    far({A,nz},p,n2){const cell=floor(vec2(p.x.mul(.94).add(p.y.mul(.34)).div(165),p.y.mul(.94).sub(p.x.mul(.34)).div(118))),fr=texture(A.nz,cell.mul(vec2(23,41)).add(200.5).div(512)).level(0).rgb;
    const scrub=texture(A.gr2_c,p.div(11)).rgb.dot(vec3(2.4)).mul(.5).add(.5).mul(nz(p,4.3).x.mul(.16).add(nz(p,29).z.mul(.12)).add(1));
    return mix(mix(vec3(.075,.105,.032),vec3(.24,.20,.095),smoothstep(.52,.56,fr.x)),vec3(.115,.125,.045),smoothstep(.55,.58,fr.y)).mul(n2.x.mul(.06).add(n2.z.mul(.05)).add(1)).mul(sin(p.x.mul(.34).sub(p.y.mul(.94)).mul(fr.z.mul(1.2).add(.5))).mul(.04).add(1)).mul(scrub);}},
  // density of the woods, 0..1, at x, z. ell: 100 is about the edge of the circuit
  woods({ell,ss,T,HALF,site}){
    const fn=(x,z)=>Math.sin(x*.021+3)*Math.cos(z*.027+1)+.6*Math.sin(x*.008-z*.011+.7);
    const keep=site.keep;return(x,z)=>{const e=ell(x,z),n=fn(x,z);if(e<116||keep.some(k=>x>k[0]&&x<k[2]&&z>k[1]&&z<k[3]))return 0;const cd=T.dist(x,z),off=ss(cd,HALF+18,HALF+25);if(!off)return 0;const ax=ss(Math.abs(x)/1.35/e,.62,.80),belt=ss(e,118,130)*(1-ss(e,160,190))*Math.max(ax,ss(n,-1.5,-1.0)),wood=ss(e,160,190)*Math.max(ax,ss(n,.05,.25)) /* the straights look along x: wooded hills there */,hill=ss(e,430,620)*ss(n,-.35,-.05);return Math.max(belt,wood,hill)*off};},
  // where the distant trees go. put(kind, x, z, size, 0, stretch)
  scatter({R,T,HALF,EXTENT,ell,pad,forest,put}){const WX=EXTENT.woods,cand=[],grid=(r0,r1,st,sc)=>{for(let x=-r1*WX*1.35;x<=r1*WX*1.35;x+=st)for(let z=-r1*WX;z<=r1*WX;z+=st){const a=x+(R()-.5)*st*1.1,b=z+(R()-.5)*st*1.1,e=ell(a,b),r=R();if(e<r0||e>=r1)continue;const f=forest(a,b);if(r>f*.93){ // hedgerows on the field edges
       if(e<205||R()>.75)continue;if(R()<.05){cand.push([e,a,b,sc*.62]);continue}const u=(a*.94+b*.34)/165,v=(b*.94-a*.34)/118,du=Math.abs(u-Math.round(u))*165,dv=Math.abs(v-Math.round(v))*118;if(Math.min(du,dv)>st*.42)continue}
       cand.push([e,a,b,sc])}};
   grid(118,190,5.4,1);grid(190,430,8,1.05);grid(430,1150,15.5,1.45);cand.sort((a,b)=>a[0]-b[0]);
   const road=(x,z)=>x>80&&z<-90&&z>-122&&x<260;for(const[e,x,z,sc]of cand){if(road(x,z))continue;const g=Math.sin(x*.013+z*.019)+R()*.9-.45,k=g>.38?'fir':R()<.42?'jac':R()<.55?'isl':'sml';put(k,x,z,(.72+R()*.5)*sc*(k==='isl'||k==='sml'?1.12:1),0,k==='jac'?1.25+R()*.25:1+R()*.22)}
  // undergrowth: crowns sunk into the ground close the gap under the forest edge
   for(const[e0,e1,st,pr]of[[113,127,3.1,.85],[127,152,5,.7]])for(let x=-e1*WX*1.35;x<=e1*WX*1.35;x+=st)for(let z=-e1*WX;z<=e1*WX;z+=st){const a=x+(R()-.5)*st,b=z+(R()-.5)*st,e=ell(a,b);if(e<e0||e>=e1||T.dist(a,b)<HALF+19||pad(a,b)>.05||road(a,b)||R()>pr*forest(a*1.06,b*1.06))continue;const s=.26+R()*.26;put(R()<.6?'isl':'sml',a,b,s,0,.8+R()*.4).dy=s*(4.2+R()*1.2)}},
  // everything beyond the fence that belongs to this place
  landmarks(H){const{THREE,R,P3,gy,h,ground,group,flush,box,strut,cyl,paintG,solid}=H;
    const g=group(),house=(...a)=>H.house(g,...a);
   const WL=[0xe6dfd0,0xd9cdb4,0xf0ede4,0xcdbb9b,0xddd6c8],RF=[[.27,.095,.05],[.22,.085,.05],[.13,.07,.05],[.30,.12,.07]];
   for(const[cx,cz,n,sp]of[[-300,250,20,75],[345,-190,22,85],[330,300,12,60],[-390,-150,14,70]])for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*sp;house(cx+Math.cos(a)*r*1.4,cz+Math.sin(a)*r,8+R()*6,7+R()*2,5.6+R()*1.6,Math.round(R()*3)*.5+cx,WL[i%5],RF[i%4])}
   {const x=345,z=-196,y=gy(x,z);box(g,6,24,6,x,y+11,z,0xd9cdb4,.85);const c=new THREE.ConeGeometry(4.6,11,4);c.rotateY(Math.PI/4);c.translate(x,y+28.5,z);g.B.push(paintG(c.toNonIndexed(),[.12,.075,.055],.7));for(let k=0;k<4;k++)box(g,k%2?6.1:1.4,2.4,k%2?1.4:6.1,x,y+19.5,z,0x1a2127);house(x+13,z,18,11,9,0,0xd9cdb4,RF[1])}
   const shed=(x,z,w,d,c)=>{house(x,z,w,d,5.2,.35,c,[.20,.21,.22])};shed(-215,-105,30,16,0x9fb0a6);shed(-228,-70,18,11,0xc7c2b4);shed(205,92,34,15,0xb8bcc0);
   // clubhouse behind the paddock
   {const x=70,z=-126,y=h(x,z)-.3;house(x,z,30,9,5.8,0,0xe3ddcf,RF[0]);box(g,30,.2,3,x,y+3.2,z+6,0xe3ddcf);for(let k=0;k<7;k++)strut(g,P3(x-14+k*4.7,y,z+7.3),P3(x-14+k*4.7,y+3.2,z+7.3),.07);solid(x-16,x+16,z-6,z+8,9)}
   let pp=null;for(let i=0;i<9;i++){const x=-880+i*215,z=430+i*22,y=ground(x,z),HH=34;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])strut(g,P3(x+a*3,y-1,z+b*3),P3(x+a*.5,y+HH,z+b*.5),.16,4);for(let k=0;k<7;k++){const f=k/7,e=3-2.5*f,e2=3-2.5*(k+1)/7,y1=y+HH*f,y2=y+HH*(k+1)/7;strut(g,P3(x-e,y1,z-e),P3(x+e2,y2,z-e2),.09,3);strut(g,P3(x+e,y1,z-e),P3(x-e2,y2,z-e2),.09,3)}const at=[];for(const q of[.72,.88])for(const s of[-1,1]){strut(g,P3(x,y+HH*q,z),P3(x,y+HH*q,z+s*7),.14,4);at.push(P3(x,y+HH*q-1,z+s*7))}if(pp)at.forEach((b,k)=>{let p=pp[k];for(let j=1;j<=8;j++){const t=j/8,c=pp[k].clone().lerp(b,t);c.y-=28*t*(1-t);g.S.push(paintG(cyl(.05,p,c,3),0x2a2c2e,.6));p=c}});pp=at}
   flush(g,false)}};
