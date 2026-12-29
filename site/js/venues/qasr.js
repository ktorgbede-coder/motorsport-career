// Qasr Marin: 4.73 km in the desert, raced after sunset under floodlights. Two hairpins behind long straights, then 26 m up and once round an old mud-brick fort. Built by carworld.js.
// qasr_land.js: heights; qasr_fort.js: the fort and the date palms. The one light that throws shadows is the floodlight here: a map of light (LM) shapes it over the circuit, so cars, people and ground all follow it.
import * as THREE from 'three/webgpu';
import {Fn,vec2,vec3,vec4,float,texture,attribute,positionWorld,positionGeometry,cameraPosition,cameraWorldMatrix,normalWorldGeometry,normalWorld,smoothstep,mix,normalize,length,dot,max,min,exp,varying,time,floor,fract,sin,cos,abs,step,fwidth} from 'three/tsl';import {uniform} from '../shared.js';
import {FORT,FORTR,hillAt,wadi} from './qasr_land.js';import {flocks,wetGlow,mirror,lampSort} from './sakurano_kit.js';
import {positionPrevious,deltaTime,uv,cameraViewMatrix,normalMap} from 'three/tsl';
import {flock,copied} from './sakurano_kit.js';
import {atan,reflect,select} from 'three/tsl';
// ---- from here: qasr_paddock.js, with names of its own
const {PALMS,guests,palace,slab}=(()=>{
// Qasr Marin: the paddock as a palace garden. Pale stone with inlaid stars underfoot, an arcade of pointed arches along the pits, seven villas with curved fronts, a glowing lattice dome over a majlis,
// a reflecting pool with fountains in front of it, tree-like gold canopies over the way between the trucks, a gate, date palms in planters, parked sports cars. After Lusail (villas, canopies like branches), Yas Marina (lattice screens).
// Everything stands behind z=-101; the places of the teams (chapaddock.js) stay as they are. guests() is called by chapaddock.js with its people.


const PI=Math.PI,CX=52,CZ=-193,DR=21,POOL=[30,74,-165,-146],VIL=[-103,-81,-59,-37,-15,7,97],PZ=-172;   // middle of the dome, its radius, the pool, the villas, edge of the terrace
const PALMS=[];for(const x of[24.5,79.5])for(let z=-164;z<=-143;z+=5.2)PALMS.push([x,z,1.0]);for(const x of[-92,-70,-48,-26,-4,18,86,108])PALMS.push([x,PZ-1.6,1.12]);for(const x of[31,73])PALMS.push([x,PZ-3.2,1.2]);
for(let x=-118;x<=112;x+=11)if(Math.abs(x-CX)>24)PALMS.push([x+((x*7)%3),-209+((x*5)%4),1.15]);
// ---- the floor of the whole paddock: honed limestone in large slabs, a dark green band with inlaid brass stars along the arcade and up to the dome
function slab(H,p){const{nz}=H,n=nz(p,3.1),n2=nz(p,.9),n3=nz(p,14),D=length(cameraPosition.sub(positionWorld)),aw=D.mul(.0022).add(.004),line=(v,w)=>smoothstep(aw.add(w),float(w),abs(v)).mul(smoothstep(90,25,D)),cell=1.2,q=p.div(cell),f=fract(q).sub(.5),id=floor(q),t=fract(sin(id.x.mul(127.1).add(id.y.mul(311.7))).mul(437.5)),
    vein=smoothstep(.10,.0,abs(n.x.add(n2.y.mul(.35)).add(n3.x.mul(.5)))).mul(.10),edge=abs(f).sub(.5).abs(),joint=max(line(edge.x.mul(cell),.004),line(edge.y.mul(cell),.004)),
    dg=vec2(p.x.add(p.y),p.x.sub(p.y)).mul(.7071).div(3.394),dd=abs(fract(dg).sub(.5)).sub(.5).abs().mul(3.394),dl=line(min(dd.x,dd.y),.045).mul(.8),stone=mix(vec3(.250,.203,.145),vec3(.105,.068,.040),dl).mul(t.mul(.20).add(.90)).mul(n3.y.mul(.06).add(1)).mul(vein.oneMinus()).mul(joint.mul(.55).oneMinus()).mul(smoothstep(.5,1.5,n3.z.add(n.z.mul(.4))).mul(.18).oneMinus()),
    // the inlay: eight-pointed stars, two squares turned against each other, outlined in brass
    star=(c)=>{const a=abs(c),s1=max(a.x,a.y),r=vec2(c.x.add(c.y),c.x.sub(c.y)).mul(.7071),b=abs(r),s2=max(b.x,b.y);return min(s1,s2)},
    band=(u,v,w)=>{const P=4.4,c=vec2(fract(u.div(P)).sub(.5).mul(P),v),s=star(c),on=smoothstep(aw,float(0),abs(v).sub(w)),out=smoothstep(aw,float(0),s.sub(w*.72)),inn=smoothstep(aw,float(0),s.sub(w*.40)),br=max(max(line(s.sub(w*.72),.03),line(s.sub(w*.40),.025)),line(abs(v).sub(w-.10),.035));return[on,out,inn,br]};
  const apply=(col,[on,o,i,br],lim)=>{const g=vec3(.022,.060,.052).mul(vein.mul(5).add(1)),w=vec3(.44,.41,.35),k=on.mul(lim);let c=mix(col,g,k);c=mix(c,w,o.mul(k));c=mix(c,g,i.mul(k));return[mix(c,vec3(.52,.33,.11),br.mul(k)),br.mul(k),k]};
  const X=step(-104,p.x).mul(step(p.x,81)),Z2=step(p.y,-133).mul(step(-172,p.y));let[c,b1,k1]=apply(stone,band(p.x,p.y.add(107.6),1.35),X);let[c2,b2,k2]=apply(c,band(p.y,p.x.sub(CX-19.8+(-3.5)),0.95),step(p.y,-139));let[c3,b3,k3]=apply(c2,band(p.y,p.x.sub(CX+19.8+3.5),0.95),step(p.y,-139));void Z2;
  const br=max(b1,max(b2,b3)),dk=max(k1,max(k2,k3));return{col:c3,rough:mix(mix(n.y.mul(.08).add(.24),.15,dk),.26,br).add(joint.mul(.2)),brass:br}}

// a tile of the lattice: r = gold strap, g = height for the shading
const lattice=H=>{const S=512,t=H.canvas(S,S,c=>{c.fillStyle='#000';c.fillRect(0,0,S,S);const star=(x,y,r)=>{c.beginPath();for(let k=0;k<=16;k++){const a=k*PI/8,q=k%2?r*.765:r;c[k?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
    for(const[w,col]of[[30,'#7a7a7a'],[20,'#c8c8c8'],[9,'#fff']]){c.lineWidth=w;c.strokeStyle=col;c.lineJoin='miter';const m=S/2;for(const[x,y]of[[m,m],[0,0],[S,0],[0,S],[S,S]]){star(x,y,S*.235);c.stroke();star(x,y,S*.10);c.stroke();for(let k=0;k<8;k++){const a=k*PI/4+PI/8;c.beginPath();c.moveTo(x+Math.cos(a)*S*.18,y+Math.sin(a)*S*.18);c.lineTo(x+Math.cos(a)*S*.40,y+Math.sin(a)*S*.40);c.stroke()}}
      for(const[x,y]of[[m,0],[m,S],[0,m],[S,m]]){c.beginPath();c.rect(x-S*.085,y-S*.085,S*.17,S*.17);c.stroke();}}});t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t};
// what is seen behind the panes of the villas: warm rooms with curtains, lamps, sofas, people
const rooms=H=>{const W=2048,Q=512,t=H.canvas(W,Q,c=>{const r=H.rng(77);for(let k=0;k<8;k++){const x=k*256,g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#fff0cf');g.addColorStop(.10,'#e9b873');g.addColorStop(.6,'#a9713a');g.addColorStop(1,'#4a2c16');c.save();c.beginPath();c.rect(x,0,256,Q);c.clip();c.fillStyle=g;c.fillRect(x,0,256,Q);
      c.fillStyle='rgba(60,32,14,.55)';for(let q=0;q<3;q++)c.fillRect(x+20+q*82+r()*8,120,52,170);c.fillStyle='rgba(255,226,160,.8)';for(let q=0;q<3;q++)c.fillRect(x+27+q*82,128,38,154);
      if(k%2===0){c.strokeStyle='#5a3a18';c.lineWidth=2;c.beginPath();c.moveTo(x+128,0);c.lineTo(x+128,60);c.stroke();for(let q=0;q<60;q++){const a=r()*6.28,l=r()*44;c.fillStyle=`rgba(255,${235+r()*20|0},${190+r()*50|0},.95)`;c.fillRect(x+128+Math.cos(a)*l,78+Math.sin(a)*l*.42,3,7)}}else for(let q=0;q<4;q++){c.fillStyle='#fff6da';c.beginPath();c.arc(x+34+q*62,58+(q%2)*18,11,0,7);c.fill()}
      c.fillStyle='#d8cdb8';for(const e of[10,168]){c.fillRect(x+e,400,78,46);c.fillRect(x+e-4,372,86,34)}c.fillStyle='#2a6a62';c.fillRect(x+20,382,20,18);c.fillStyle='#b9822f';c.fillRect(x+190,382,20,18);c.fillStyle='#20140c';c.fillRect(x+104,420,48,8);c.fillRect(x+126,428,4,26);
      for(let q=0;q<2+r()*2;q++){const u=x+30+r()*196,s=.9+r()*.25,y=300-s*20;c.fillStyle=r()<.5?'#efe8da':'#1b1714';c.beginPath();c.arc(u,y,11*s,0,7);c.fill();c.fillRect(u-17*s,y+13*s,34*s,150*s)}
      const h=c.createLinearGradient(x,0,x+44,0);h.addColorStop(0,'rgba(120,74,36,.95)');h.addColorStop(1,'rgba(190,130,70,.0)');c.fillStyle=h;c.fillRect(x,0,44,Q);const h2=c.createLinearGradient(x+256,0,x+212,0);h2.addColorStop(0,'rgba(120,74,36,.95)');h2.addColorStop(1,'rgba(190,130,70,.0)');c.fillStyle=h2;c.fillRect(x+212,0,44,Q);c.restore()}});t.anisotropy=8;return t};

function palace(H){const{U,A,R,h,nz,std,add,solid,W,T,P3,mergeGeometries,canvas,FONT,V}=H,L={stone:[],gold:[],lat:[],pane:[],cloth:[],sign:[],lamp:[]};
  let Y=0;for(let x=-115;x<=110;x+=5)for(let z=-212;z<=-166;z+=5)Y=Math.max(Y,h(x,z));const Y0=h(CX,-155)+.035,YT=Math.max(Y,Y0)+.42;   // level of the garden, level of the terrace
  // every piece keeps position, normal, uv and k: x how strongly it is lit from below or above, y free
  const keep=(g,l,glow,uvf,k2=0)=>{if(g.index)g=g.toNonIndexed();const p=g.attributes.position,n=p.count,a=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*2]=typeof glow==='function'?glow(p.getX(i),p.getY(i),p.getZ(i)):glow||0;a[i*2+1]=k2}g.setAttribute('k',new THREE.BufferAttribute(a,2));if(uvf){const u=g.attributes.uv;for(let i=0;i<n;i++){const[s,t]=uvf(p.getX(i),p.getY(i),p.getZ(i),u.getX(i),u.getY(i));u.setXY(i,s,t)}}for(const q of Object.keys(g.attributes))if(!['position','normal','uv','k'].includes(q))g.deleteAttribute(q);L[l].push(g);return g};
  const box=(l,w,hh,d,x,y,z,ry=0,glow=0,uvf,k2)=>{const g=new THREE.BoxGeometry(w,hh,d);if(ry)g.rotateY(ry);g.translate(x,y,z);return keep(g,l,glow,uvf,k2)};
  const cyl=(l,r0,r1,y0,y1,x,z,seg=16,glow=0,open=false)=>{const g=new THREE.CylinderGeometry(r1,r0,y1-y0,seg,1,open);g.translate(x,(y0+y1)/2,z);return keep(g,l,glow)};
  const tube=(l,pts,r,seg=6,n=24,closed=false)=>keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),n,r,seg,closed),l,0);
  const lathe=(l,P,x,y,z,seg=24,glow=0)=>{const g=new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(...q)),seg);g.translate(x,y,z);return keep(g,l,glow)};
  // pointed arch: points of its line from the left foot over the tip to the right foot
  const arch=(w,ys,yt,n=9)=>{const o=[];for(let i=0;i<=n*2;i++){const t=i/n-1,s=1-Math.abs(t);o.push([Math.sign(t)*w*Math.pow(Math.cos(s*PI/2),.86),ys+(yt-ys)*(.80*Math.sin(s*PI/2)+.20*s*s*s)])}o[0]=[-w,ys];o[n]=[0,yt];o[n*2]=[w,ys];return o};
  const archWall=(l,x0,x1,y0,y1,A_,d,zf,glow,mx=(x0+x1)/2)=>{const s=new THREE.Shape();s.moveTo(x0,y0);for(const[a,b]of A_)s.lineTo(mx+a,b);s.lineTo(x1,y0);s.lineTo(x1,y1);s.lineTo(x0,y1);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:1});g.translate(0,0,zf-d);return keep(g,l,glow)};
  const trim=(l,A_,mx,z,r=.045)=>tube(l,A_.map(([a,b])=>P3(mx+a,b,z)),r,5,A_.length*2);
  const LG=(s=2.2)=>(x,y,z)=>[(x+z)/s,y/s];
  const lantern=(x,y,z,s=1)=>{lathe('gold',[[0,.62],[.05,.55],[.04,.48],[.20,.36],[.22,.33],[.22,.30]].map(p=>[p[0]*s,p[1]*s]),x,y,z,8);lathe('gold',[[.22,-.30],[.16,-.38],[0,-.44]].map(p=>[p[0]*s,p[1]*s]),x,y,z,8);{const g=new THREE.CylinderGeometry(.20*s,.17*s,.60*s,8,1,true);g.translate(x,y,z);keep(g,'lamp',1,(a,b,c,u,v)=>[u*3,v*1])}};

  // ================================================================ arcade along the back of the pits
  {const b=4.4,n=42,x0=-104,z=-103.05,ya=(H.YS??4)+.18,ys=2.55;for(let i=0;i<n;i++){const m=x0+(i+.5)*b,y=h(m,z),A_=arch(1.72,y+ys,y+ya-.42-0),gl=(x,yy)=>Math.max(0,1-Math.abs(yy-(y+ys+.3))/2.2)*.8;archWall('stone',m-b/2,m+b/2,y+ys,y+ya+.42,A_,.42,z+.21,gl);trim('gold',A_,m,z-.225);
     lantern(m,y+ya-1.25,z+.9,.8);tube('gold',[P3(m,y+ya-.75,z+.9),P3(m,y+ya+.2,z+.9)],.012,4,2)}
   for(let i=0;i<=n;i++){const x=x0+i*b,y=h(x,z),g=(a,q)=>Math.exp(-(q-y)*.55);box('stone',.98,.30,.80,x,y+.13,z,0,.6);cyl('stone',.27,.24,y+.28,y+ys-.26,x,z,14,g);lathe('gold',[[.25,-.30],[.27,-.26],[.26,-.20],[.33,-.06],[.44,0],[.44,.05]],x,y+ys-.05,z,14);lathe('gold',[[.36,0],[.36,.07],[.29,.12],[.28,.16]],x,y+.28,z,14)}
   const xm=x0+n*b/2,Lx=n*b,y=h(xm,z),yt=y+ya+.42;box('stone',Lx+1,.16,2.0,xm,yt+.08,z+.75,0,.25);box('gold',Lx+1.1,.07,.05,xm,yt+.10,z-.27);box('gold',Lx+.9,.05,.05,xm,yt-.16,z-.235);
   // the upper floor behind lattice screens, by turns a wide screen and an open stretch with a balustrade
   const yr=(H.YR??8)-.05;for(let i=0;i<n;i+=3){const m=x0+(i+1.5)*b,w=2*b-.3;box('lat',w,yr-yt-.2,.14,m-b/2,(yr+yt)/2+.05,z+.55,0,(a,q)=>1,LG(1.55));for(const e of[-1,1])box('stone',.26,yr-yt,.34,m-b/2+e*w/2,(yr+yt)/2,z+.55,0,.2);box('gold',w,.10,.22,m-b/2,yr-.05,z+.52);box('gold',w,.10,.22,m-b/2,yt+.2,z+.52);box('lat',b+.1,.85,.07,m+b,yt+.62,z-.05,0,.25,LG(.85));box('gold',b+.1,.06,.12,m+b,yt+1.08,z-.05)}}

  // ================================================================ the terrace: a plinth of stone with steps all along
  {const x0=-118,x1=112,z1=-212,w=x1-x0,m=(x0+x1)/2,g=new THREE.BoxGeometry(w,.9,PZ-z1);g.translate(m,YT-.45,(PZ+z1)/2);keep(g,'stone',0,null,1);for(let k=0;k<2;k++)box('stone',w,.5,.42,m,Y0+(k+1)*(YT-Y0)/3-.25,PZ+.21+(1-k)*.42,0,.12,null,1);box('gold',w,.035,.02,m,YT-.02,PZ+.005);box('stone',w+4,.6,8.4,m,Y0-.285,PZ+4.2,0,0,null,1);W.clear?.push([x0-4,x1+4,z1-4,PZ+6])}

  // ================================================================ villas with curved fronts
  const BR=V.brands,sgn=canvas(1024,1024,c=>{BR.forEach(([n,a,b],i)=>{const y=i*128;c.fillStyle=a;c.fillRect(0,y,1024,128);c.fillStyle=b;c.font=`900 76px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(n,512,y+68,900)})});sgn.anisotropy=8;
  VIL.forEach((vx,vi)=>{const w=19,zf=-179.5,Rr=20,a1=Math.asin(w/2/Rr),zc=zf-Rr*Math.cos(a1)-0,K=12,F=4.15,pt=(a,r)=>[vx+Math.sin(a)*r,zc+Math.cos(a)*r],back=-193;
    // a slab that follows the front: outline polygon from arc and back wall
    const deck=(l,o,y0,y1,g=0)=>{const s=new THREE.Shape(),n=18,aa=Math.asin((w/2+o*.6)/(Rr+o));for(let i=0;i<=n;i++){const a=-aa+2*aa*i/n,[x,z]=pt(a,Rr+o);s[i?'lineTo':'moveTo'](x,-z)}s.lineTo(vx+w/2+o*.6,-(back-o*.3));s.lineTo(vx-w/2-o*.6,-(back-o*.3));s.closePath();const q=new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false});q.rotateX(-PI/2);q.translate(0,y0,0);keep(q,l,g)};
    const seg=(l,a,b,r,y0,y1,glow,uvf,k2)=>{const[p,q]=[pt(a,r),pt(b,r)],g=new THREE.PlaneGeometry(1,1),P=g.attributes.position;P.setXYZ(0,p[0],y1,p[1]);P.setXYZ(1,q[0],y1,q[1]);P.setXYZ(2,p[0],y0,p[1]);P.setXYZ(3,q[0],y0,q[1]);g.computeVertexNormals();keep(g,l,glow,uvf,k2)};
    const up=y=>(x,q,z)=>z>back+2?.9*Math.exp(-Math.abs(q-y)*2):0;
    deck('stone',.9,YT,YT+.12);deck('stone',2.1,YT+F-.1,YT+F+.28,(x,y,z)=>y<YT+F?.95:.12);deck('gold',2.13,YT+F+.02,YT+F+.09);deck('stone',2.6,YT+2*F+.05,YT+2*F+.42,(x,y,z)=>y<YT+2*F+.2?1:.1);deck('gold',2.63,YT+2*F+.18,YT+2*F+.26);
    // walls to the sides and back
    for(const e of[-1,1]){const z0=pt(a1,Rr)[1];box('stone',.4,2*F,z0-back,vx+e*(w/2-.2),YT+F,(z0+back)/2,0,(x,y)=>.35*Math.exp(-(y-YT)*.4));box('lat',.06,F*1.3,3.2,vx+e*(w/2+.03),YT+F,(z0+back)/2,0,.9,(x,y,z)=>[z/1.6,y/1.6])}box('stone',w,2*F,.4,vx,YT+F,back+.2);
    for(let i=0;i<K;i++){const a=-a1+2*a1*i/K,b=-a1+2*a1*(i+1)/K,q=(i*3+vi*5)%8,uvp=(o)=>(x,y,z,u,v)=>[(q+ (i%2?u:u))/8,v];
      seg('pane',a,b,Rr-.25,YT+.12,YT+F-.1,1,uvp());if((i+1)%4<2&&i>0&&i<K-1||i===0||i===K-1)seg('lat',a,b,Rr+.35,YT+F+.28,YT+2*F+.05,1,(x,y,z,u,v)=>[(i+u)*1.02,y/1.55]);else seg('pane',a,b,Rr-.25,YT+F+.28,YT+2*F+.05,1,(x,y,z,u,v)=>[((q+3)%8+u)/8,v])}
    for(let i=0;i<=K;i++){const a=-a1+2*a1*i/K,[x,z]=pt(a,Rr-.1);box('gold',.10,2*F,.34,x,YT+F,z,a);if(i%3===0){const[u,v]=pt(a,Rr+1.7);cyl('stone',.16,.13,YT+.1,YT+F-.1,u,v,12,(p,y)=>Math.exp(-(y-YT)*.5)*.8);lathe('gold',[[.14,-.16],[.24,0],[.24,.05]],u,YT+F-.14,v,12)}}
    // balustrade of lattice before the upper floor
    for(let i=0;i<K;i++){const a=-a1+2*a1*i/K,b=-a1+2*a1*(i+1)/K;seg('lat',a,b,Rr+1.95,YT+F+.28,YT+F+1.12,.25,(x,y,z,u,v)=>[(i+u)*2,v]);const[p,q]=[pt(a,Rr+1.95),pt(b,Rr+1.95)];tube('gold',[P3(p[0],YT+F+1.14,p[1]),P3(q[0],YT+F+1.14,q[1])],.035,5,1)}
    // name in lights on the edge of the roof, carpet to the door
    {const g=new THREE.PlaneGeometry(6.4,.8),[x,z]=pt(0,Rr+2.75);g.translate(x,YT+2*F+.88,z);keep(g,'sign',1,(a,b,c,u,v)=>[u,1-(vi%BR.length+1-v)/8]);box('gold',6.6,.92,.08,x,YT+2*F+.88,z-.06)}
    box('cloth',2.4,.02,PZ-zf-.2,vx,YT+.015,(PZ+zf)/2+.1,0,0,null,2);solid(vx-w/2,vx+w/2,back,zf+1,2*F+1)});

  // ================================================================ the dome: a wide shell of gold lattice on slim columns, a round basin and seats beneath it
  {const N=16,yr=YT+6.6,rise=6.4,Rs=(DR*DR+rise*rise)/(2*rise),yc=yr+rise-Rs,am=Math.asin(DR/Rs),sh=(l,r,flip,glow,k2)=>{const P=[];for(let i=0;i<=20;i++){const a=am*i/20;P.push(new THREE.Vector2(Math.sin(a)*r,yc+Math.cos(a)*r))}const g=new THREE.LatheGeometry(flip?P:P.reverse(),72);g.translate(CX,0,CZ);keep(g,l,glow,(x,y,z)=>[(x-CX)/2.9,(z-CZ)/2.9],k2)};
   sh('lat',Rs,false,.85,3);sh('lat',Rs-.45,true,1,4);{const g=new THREE.TorusGeometry(DR,.26,10,96);g.rotateX(PI/2);g.translate(CX,yr-.02,CZ);keep(g,'gold',0)}for(const[r,q]of[[7,.10],[14,.10]]){const a=Math.asin(r/Rs),g=new THREE.TorusGeometry(r,q,6,72);g.rotateX(PI/2);g.translate(CX,yc+Math.cos(a)*Rs+.03,CZ);keep(g,'gold',0)}
   for(let i=0;i<N;i++){const a=(i+.5)/N*2*PI,c=Math.cos(a),s=Math.sin(a),r=DR-2.2,x=CX+c*r,z=CZ+s*r;cyl('stone',.22,.17,YT,YT+3.9,x,z,14,(p,y)=>Math.exp(-(y-YT)*.4));lathe('gold',[[.40,0],[.40,.10],[.26,.22],[.24,.3]],x,YT,z,14);
     // each column opens into four branches
     for(const[da,dr]of[[-.17,1.9],[.17,1.9],[-.12,-2.6],[.12,-2.6]]){const r2=r+dr,b=a+da,y2=yc+Math.sqrt(Rs*Rs-r2*r2)-.3;tube('gold',[P3(x,YT+3.8,z),P3(x+(CX+Math.cos(b)*r2-x)*.35,YT+3.8+(y2-YT-3.8)*.55,z+(CZ+Math.sin(b)*r2-z)*.35),P3(CX+Math.cos(b)*r2,y2,CZ+Math.sin(b)*r2)],.075,6,8)}solid(x-.3,x+.3,z-.3,z+.3,4)}
   {const g=new THREE.CylinderGeometry(DR-.6,DR-.4,.14,72);g.translate(CX,YT+.07,CZ);keep(g,'stone',0,null,3)}
   lathe('stone',[[3.4,0],[3.4,.5],[3.05,.54],[3.0,.30]],CX,YT+.14,CZ,48,.5);{const g=new THREE.CircleGeometry(3.06,40);g.rotateX(-PI/2);g.translate(CX,YT+.52,CZ);const m=std({roughness:.05}),e=length(positionWorld.xz.sub(vec2(CX,CZ))),n=nz(positionWorld.xz.add(vec2(time.mul(.2),time.mul(.11))),.7);m.colorNode=vec3(.004,.025,.028);m.emissiveNode=vec3(.02,.20,.20).mul(exp(e.sub(3).mul(1.3))).mul(n.x.mul(.3).add(1)).mul(U.lamp);add(g,m,false).name='basin'}lathe('stone',[[.30,.2],[.22,.8],[.5,1.1],[1.25,1.35],[1.3,1.42],[.2,1.3]],CX,YT+.1,CZ,32,.7);
   // seats in a ring of eight groups, rugs, low tables with brass trays, lanterns over them
   for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI,c=Math.cos(a),s=Math.sin(a),ry=-a+PI/2,at=(u,r)=>[CX+c*r-s*u,CZ+s*r+c*u],P=(l,w,hh,d,u,y,r,k)=>{const[x,z]=at(u,r);box(l,w,hh,d,x,YT+.14+y,z,ry,0,l==='cloth'&&k===3?(p,q,e,U_,V_)=>[U_,V_]:null,k)};
     P('cloth',5.4,.025,4.2,0,.013,10.6,3);P('cloth',4.4,.42,.95,0,.21,12.6,5);P('cloth',4.4,.50,.26,0,.58,13.0,5);for(const e of[-1,1])P('cloth',.95,.42,2.2,e*2.0,.21,11.1,5);for(let k=0;k<6;k++)P('cloth',.44,.36,.15,-1.7+k*.68,.60,12.72,k%2?1:2);const[x,z]=at(0,10.6);cyl('gold',.55,.55,YT+.50,YT+.54,x,z,24);cyl('gold',.12,.3,YT+.14,YT+.5,x,z,12);
     for(const[u,r,yy]of[[0,10.6,3.7],[-1.5,8.6,4.4],[1.5,8.6,4.1]]){const[p,q]=at(u,r);lantern(p,YT+yy,q,1.15);tube('gold',[P3(p,YT+yy+.7,q),P3(p,yc+Math.sqrt(Rs*Rs-r*r)-.4,q)],.014,4,1)}}}

  // ================================================================ garden before the dome: pool, planters, lamps, gate
  const[px0,px1,pz0,pz1]=POOL,pm=(px0+px1)/2,pc=(pz0+pz1)/2,YW=Y0+.36;
  {for(const[w,d,x,z]of[[px1-px0+1.6,.8,pm,pz1+.4],[px1-px0+1.6,.8,pm,pz0-.4],[.8,pz1-pz0,px0-.4,pc],[.8,pz1-pz0,px1+.4,pc]]){box('stone',w,.56,d,x,Y0+.24,z,0,.05);box('gold',w+.02,.03,d+.02,x,Y0+.44,z)}
   const g=new THREE.PlaneGeometry(px1-px0,pz1-pz0);g.rotateX(-PI/2);g.translate(pm,YW,pc);
   // water: dark tiles under it, lamps along the rim, the dome mirrored in it by following the ray to its place
   const m=std({roughness:.06}),p=positionWorld.xz,n1=nz(p.add(vec2(time.mul(.22),time.mul(.13))),1.7),n2=nz(p.sub(vec2(time.mul(.16),time.mul(-.2))),.62),N=normalize(vec3(n1.x.mul(.020).add(n2.x.mul(.012)),1,n1.y.mul(.020).add(n2.y.mul(.012)))),v=normalize(positionWorld.sub(cameraPosition)),r=reflect(v,N);
   m.normalNode=cameraViewMatrix.transformDirection(N);const ed=min(min(p.x.sub(px0),float(px1).sub(p.x)),min(p.y.sub(pz0),float(pz1).sub(p.y))),til=p.div(.6),td=abs(fract(til).sub(.5)).sub(.5).abs(),tl=smoothstep(.05,.02,min(td.x,td.y)).mul(smoothstep(60,20,length(positionWorld.sub(cameraPosition))));m.colorNode=vec3(.004,.022,.026);
   const caus=smoothstep(.10,.0,abs(n1.x.add(n2.y.mul(.6)))).mul(.7).add(.65);let e=mix(vec3(.003,.030,.040),vec3(.03,.26,.27),exp(ed.mul(-.75))).mul(tl.mul(.35).oneMinus()).mul(caus).mul(.62);
   const F=float(1).sub(max(dot(v.negate(),N),0)).pow(3.2).mul(.90).add(.08),hit=Fn(()=>{const o=positionWorld,c=vec3(CX,yc(),CZ),Q=o.sub(c),b=dot(Q,r),cc=dot(Q,Q).sub(RS()*RS()),D=b.mul(b).sub(cc),sq=D.max(0).sqrt(),t1=b.negate().sub(sq),near=step(YR(),o.y.add(r.y.mul(t1))).mul(step(0,t1)),t=mix(b.negate().add(sq),t1,near),q=o.add(r.mul(t)),dome=step(0,D).mul(step(0,t)).mul(step(YR(),q.y)),lt=texture(LT,q.xz.sub(vec2(CX,CZ)).div(2.9)).level(1).r;
       const dc=mix(vec3(1.0,.56,.24).mul(1.5),vec3(.40,.24,.08),smoothstep(.25,.6,lt)).mul(near.mul(.25).add(.75));
       // the light under the dome and the villas beside it: bands on an upright plane
       const t2=float(-178).sub(o.z).div(r.z.min(-.001)),w=o.add(r.mul(t2)),y=w.y.sub(YT),in1=step(abs(w.x.sub(CX)),17.2).mul(smoothstep(0,.2,y)).mul(smoothstep(6.7,6.3,y)),warm=vec3(1,.55,.23).mul(.24).mul(smoothstep(6.6,2,y).mul(.6).add(.4)).mul(smoothstep(.10,.22,abs(fract(w.x.sub(CX).div(6.1)).sub(.5))).mul(.75).add(.25)),
         vi=step(abs(abs(w.x.sub(CX)).sub(45)),9.4).mul(smoothstep(0,.1,y)).mul(smoothstep(8.4,8.3,y)).mul(smoothstep(.10,.25,abs(y.sub(4.2)))),vc=vec3(1,.60,.27).mul(.95);
       return mix(mix(warm.mul(in1),vc,vi),dc,dome).mul(step(r.z,0))})();
   m.emissiveNode=e.mul(F.oneMinus()).add(hit.mul(F)).mul(U.lamp);const o=add(g,m,false);o.name='pool';solid(px0-.8,px1+.8,pz0-.8,pz1+.8,.5)}
  // fountains: two rows of arching jets, a tall one in the middle
  {const G=[],J=(a,b,H1,r)=>{const P=[];for(let i=0;i<=14;i++){const t=i/14;P.push(P3(a.x+(b.x-a.x)*t,a.y+4*H1*t*(1-t),a.z+(b.z-a.z)*t))}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),22,r,5),u=g.attributes.uv;G.push(g);void u};
   for(let x=px0+3;x<px1-2;x+=3.15)for(const e of[-1,1]){const z=e>0?pz1-.7:pz0+.7;J(P3(x,YW,z),P3(x,YW,z-e*5.4),2.5,.026)}for(let k=0;k<14;k++){const a=k/14*2*PI;J(P3(pm+Math.cos(a)*.5,YW,pc+Math.sin(a)*.5),P3(pm+Math.cos(a)*2.4,YW,pc+Math.sin(a)*2.4),k%2?4.2:3.2,.030)}for(let k=0;k<10;k++){const a=k/10*2*PI;J(P3(CX+Math.cos(a)*.3,YT+1.5,CZ+Math.sin(a)*.3),P3(CX+Math.cos(a)*1.9,YT+.5,CZ+Math.sin(a)*1.9),1.0,.014)}
   const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),q=uv(),s=smoothstep(q.x.mul(1.5).sub(1.0),q.x.mul(1.5).sub(.2),nz(vec2(q.x.mul(26).sub(time.mul(9)),q.y.mul(3).add(positionWorld.x.mul(3))),1).x.add(nz(vec2(q.x.mul(61).sub(time.mul(21)),q.y.mul(5)),1).y.mul(.6)));m.colorNode=mix(vec3(1,.82,.55),vec3(.75,.93,1),smoothstep(.0,.5,q.x)).mul(s.mul(.9).add(.08)).mul(q.x.mul(-.35).add(1)).mul(U.lamp.mul(.36).add(.05));const o=add(mergeGeometries(G),m,false,false);o.name='fountains';o.renderOrder=3}
  // planters, each with a palm (palms() puts them there), lamps between them
  for(const[x,z]of PALMS){if(z<-200)continue;const y=z<PZ?YT:Y0;for(const[w,d,a,b]of[[1.9,.22,0,.84],[1.9,.22,0,-.84],[.22,1.9,.84,0],[.22,1.9,-.84,0]])box('stone',w,.62,d,x+a,y+.31,z+b,0,(p,q)=>.55*Math.exp(-(q-y)*1.5));box('gold',1.93,.04,1.93,x,y+.40,z);box('cloth',1.5,.1,1.5,x,y+.54,z,0,0,null,6);solid(x-1,x+1,z-1,z+1,.7)}
  const post=(x,z,y=Y0)=>{box('stone',.5,.34,.5,x,y+.17,z);cyl('gold',.05,.04,y+.3,y+2.75,x,z,8);lathe('gold',[[.04,0],[.14,.08],[.04,.16]],x,y+1.4,z,10);lantern(x,y+3.15,z,1.1);solid(x-.3,x+.3,z-.3,z+.3,3)};
  for(const x of[27,77])for(let z=-161.4;z<=-145;z+=5.2)post(x,z);for(const x of[-92,-48,-4,...[-70,-26]])post(x+3.2,PZ-1.6,YT);
  // the gate: a frame of stone and lattice with a pointed arch, the name above it
  {const x=CX,z=-138.6,A_=arch(5.0,Y0+3.6,Y0+8.0,12),w=8.4,hh=10.4;archWall('stone',x-w,x+w,Y0+3.6,Y0+hh,A_,1.5,z+.75,(a,b)=>Math.max(0,1-Math.abs(b-Y0-4)/4.5)*.75);for(const e of[-1,1]){box('stone',w-5,3.7,1.5,x+e*(w+5)/2,Y0+1.8,z,0,(a,b)=>Math.exp(-(b-Y0)*.5));box('lat',2.3,6.6,.06,x+e*(w+5)/2,Y0+3.9,z+.79,0,1,LG(1.15));box('lat',2.3,6.6,.06,x+e*(w+5)/2,Y0+3.9,z-.79,0,1,LG(1.15));solid(x+e*(w+5)/2-1.7,x+e*(w+5)/2+1.7,z-.8,z+.8,hh)}
   for(const e of[-1,1]){trim('gold',A_,x,z+e*.77,.09);box('gold',2*w+.3,.14,.12,x,Y0+hh-.05,z+e*.78);const g=new THREE.PlaneGeometry(7.4,.92);if(e<0)g.rotateY(PI);g.translate(x,Y0+9.35,z+e*.80);keep(g,'sign',1,(a,b,c,u,v)=>[u,1-(1-v)/8])}lantern(x,Y0+5.9,z,2.2);tube('gold',[P3(x,Y0+7.2,z),P3(x,Y0+8,z)],.02,4,1)}
  // canopies like trees over the way between the trucks: a gold stem, twelve branches, a disc of lattice
  for(const x of[-94,-72,-50,-28,-6]){const z=-141.6,y=h(x,z);if(R()<0)continue;cyl('gold',.20,.13,y,y+4.2,x,z,12);lathe('stone',[[.0,.5],[.9,.5],[1.0,.42],[1.0,0]],x,y,z,20,.3);const r=5.2;for(let k=0;k<12;k++){const a=k/12*2*PI,c=Math.cos(a),s=Math.sin(a);tube('gold',[P3(x,y+3.6,z),P3(x+c*r*.32,y+5.1,z+s*r*.32),P3(x+c*r*.96,y+5.95,z+s*r*.96)],.05,5,8)}const g=new THREE.CylinderGeometry(r,r,.07,48);g.translate(x,y+6.05,z);keep(g,'lat',.8,(a,b,c)=>[(a-x)/2.3,(c-z)/2.3],3);const q=new THREE.TorusGeometry(r,.08,6,64);q.rotateX(PI/2);q.translate(x,y+6.05,z);keep(q,'gold',0);solid(x-1,x+1,z-1,z+1,5)}

  // ================================================================ materials
  const LT=lattice(H),RT=rooms(H),k=attribute('k','vec2'),w=positionWorld,D=length(cameraPosition.sub(w)),WARM=vec3(1,.60,.27);
  function yc(){return YT+6.6+6.4-(DR*DR+6.4*6.4)/12.8}function RS(){return(DR*DR+6.4*6.4)/12.8}function YR(){return YT+6.6}
  {const m=std({roughness:.5}),up=abs(normalWorldGeometry.y),f=mix(vec2(w.x.add(w.z),w.y),w.xz,step(.7,up)),n=nz(f,2.3),n2=nz(f,.7),n3=nz(f,9),s=mix(vec2(1.6,.55),vec2(1.2,1.2),step(.7,up)),e=abs(fract(f.div(s)).sub(.5)).sub(.5).abs().mul(s),jt=smoothstep(D.mul(.002).add(.010),.003,min(e.x,e.y)).mul(smoothstep(60,20,D)),vein=smoothstep(.09,0,abs(n.x.add(n2.y.mul(.4)).add(n3.x.mul(.5)))).mul(.14),fl=step(.5,k.y),c=mix(vec3(.56,.505,.405),vec3(.31,.262,.190),fl).mul(vein.oneMinus()).mul(n3.y.mul(.05).add(1)).mul(jt.mul(.35).oneMinus());m.colorNode=c.mul(mix(1,.8,U.wet));m.roughnessNode=mix(n2.z.mul(.06).add(.42).sub(fl.mul(.18)),.16,U.wet);m.emissiveNode=c.mul(WARM).mul(k.x).mul(2.6).mul(U.lamp);const o=add(mergeGeometries(L.stone),m,true);o.name='palace stone';o.userData.far=1}
  const GOLD=vec3(.86,.56,.23);{const m=std({metalness:.92}),n=nz(vec2(w.x.add(w.z),w.y),.8);m.colorNode=GOLD;m.roughnessNode=n.x.mul(.05).add(.30);m.emissiveNode=GOLD.mul(vec3(1,.62,.3)).mul(.10).mul(U.lamp);const o=add(mergeGeometries(L.gold),m,true);o.name='palace gold';o.userData.far=1}
  {const m=std({side:THREE.DoubleSide}),q=uv(),t=texture(LT,q).r,on=smoothstep(.22,.42,t),dx=texture(LT,q.add(vec2(.012,0))).r.sub(t),dy=texture(LT,q.add(vec2(0,.012))).r.sub(t),b=dx.add(dy).mul(.9).clamp(-.6,.6),n=nz(vec2(w.x.add(w.z.mul(.7)),w.y),2.6),out=step(2.5,k.y).mul(step(k.y,3.5)),inn=step(3.5,k.y);
   m.colorNode=mix(vec3(.02,.014,.008),GOLD.mul(b.add(.92)),on);m.metalnessNode=on.mul(.85);m.roughnessNode=mix(.9,.34,on);
   const gl=WARM.mul(n.x.mul(.18).add(1)).mul(mix(2.1,1.15,inn));m.emissiveNode=mix(gl.mul(on.oneMinus()),GOLD.mul(WARM).mul(b.add(.8)).mul(.26),on).mul(k.x).mul(U.lamp);void out;const o=add(mergeGeometries(L.lat),m,true);o.name='palace lattice';o.userData.far=1}
  {const m=std({roughness:.08}),q=uv(),v=normalize(w.sub(cameraPosition)),par=vec2(v.x.mul(-.018),v.y.mul(.10)).mul(-1);m.colorNode=vec3(.02,.02,.022);const c=texture(RT,vec2(q.x.add(par.x),q.y.add(par.y).clamp(.01,.99))).rgb;m.emissiveNode=c.mul(c.mul(.4).add(.8)).mul(1.05).mul(U.lamp);const o=add(mergeGeometries(L.pane),m,false);o.name='palace panes';o.userData.far=1}
  {const m=std({roughness:.95}),q=uv(),n=nz(w.xz.add(w.y),.35),c=k.y,is=(a)=>step(a-.5,c).mul(step(c,a+.5)),r=abs(q.sub(.5)).mul(2),ed=max(r.x,r.y),dia=abs(fract(q.x.mul(6)).sub(.5)).add(abs(fract(q.y.mul(4)).sub(.5))),rug=mix(mix(vec3(.20,.018,.016),vec3(.42,.30,.13),smoothstep(.04,.0,abs(dia.sub(.34)))),mix(vec3(.02,.05,.10),vec3(.45,.35,.18),step(.5,fract(q.x.add(q.y).mul(24)))),step(.86,ed));
   m.colorNode=vec3(0).add(vec3(.012,.14,.15).mul(is(1))).add(vec3(.24,.014,.016).mul(is(2))).add(rug.mul(is(3))).add(vec3(.58,.53,.44).mul(is(5))).add(vec3(.10,.075,.05).mul(is(6))).mul(n.x.mul(.10).add(1));const o=add(mergeGeometries(L.cloth),m,true);o.name='palace cloth'}
  {const m=std({roughness:.3});m.colorNode=vec3(.02);m.emissiveNode=texture(sgn,uv()).rgb.mul(U.lamp.mul(.7).add(.35)).mul(1.05);const o=add(mergeGeometries(L.sign),m,false);o.name='palace names'}
  {const m=std({roughness:.4,side:THREE.DoubleSide}),t=texture(LT,uv()).r;m.colorNode=vec3(.05);m.emissiveNode=mix(vec3(1,.66,.32).mul(7),GOLD.mul(.4),smoothstep(.25,.45,t)).mul(U.lamp);const o=add(mergeGeometries(L.lamp),m,false,false);o.name='lanterns'}
  cars(H,Y0);
  // light of the many lamps that throws no shadow: under the roofs of the teams, in the arcade, beneath the dome, a little everywhere in the garden
  {const p=positionWorld,L_=new THREE.AmbientLight(0xffffff,1),bx=(x0,x1,z0,z1,s)=>smoothstep(x0-s,x0,p.x).mul(smoothstep(x1+s,x1,p.x)).mul(smoothstep(z0-s,z0,p.z)).mul(smoothstep(z1+s,z1,p.z)),low=smoothstep(9,4,p.y.sub(Y0));
   L_.colorNode=vec3(1,.96,.90).mul(bx(-95,95,-132,-116,1.2).mul(1.5)).add(vec3(1,.70,.42).mul(bx(-105,82,-102.9,-100,.8).mul(1.3).add(smoothstep(DR+3,DR-6,length(p.xz.sub(vec2(CX,CZ)))).mul(1.7)).add(bx(-120,113,-211,-104,3).mul(.32)))).mul(low).mul(U.lamp);H.scene.add(L_)}}

// ================================================================ sports cars of the guests: low bodies drawn station by station
function cars(H,Y){const{std,add,mergeGeometries,U,solid,nz}=H,B=[],G=[],Dk=[],Li=[],lerp=(a,b,t)=>a+(b-a)*t,
    // z, half width, sill, shoulder height, roof height, half width of the roof (nose at +z)
    ST=[[-2.28,.80,.34,.74,.78,.60],[-2.22,.92,.24,.80,.86,.66],[-1.95,.99,.16,.84,.93,.62],[-1.45,1.01,.13,.86,1.00,.56],[-.95,.97,.13,.80,1.10,.52],[-.45,.94,.13,.74,1.165,.52],[0,.93,.13,.72,1.16,.52],[.42,.935,.13,.72,1.06,.54],[.85,.96,.13,.73,.86,.60],[1.2,.985,.13,.735,.765,.66],[1.55,.99,.14,.70,.71,.66],[1.95,.95,.17,.58,.60,.62],[2.22,.84,.20,.45,.47,.50],[2.34,.62,.24,.36,.38,.36]];
  const at=z=>{let i=0;while(i<ST.length-2&&ST[i+1][0]<z)i++;const a=ST[i],b=ST[i+1],p=ST[Math.max(0,i-1)],q=ST[Math.min(ST.length-1,i+2)],t=Math.min(1,Math.max(0,(z-a[0])/(b[0]-a[0]))),t2=t*t,t3=t2*t;return a.map((_,k)=>k?.5*(2*a[k]+(b[k]-p[k])*t+(2*p[k]-5*a[k]+4*b[k]-q[k])*t2+(3*a[k]-p[k]-3*b[k]+q[k])*t3):z)};
  const sec=z=>{const[,w,s,sh,r,rw]=at(z),o=[];const P=[[w*.90,s],[w*.985,s+.10],[w,lerp(s,sh,.50)],[w*.985,lerp(s,sh,.80)],[w*.93,sh-.01],[w*.86,sh+.012]],up=r-sh;P.push([lerp(w*.86,rw,.12),sh+up*.10+.012],[lerp(w*.86,rw,.55),sh+up*.55+.006],[lerp(w*.86,rw,.9),sh+up*.90],[rw*.78,r-.012],[rw*.4,r],[0,r+.004]);for(const[x,y]of P)o.push([x,y]);return o};
  const car=(x,z,ry,c)=>{const N=48,M=[],body=[],gl=[],Z=i=>-2.28+4.62*i/N;for(let i=0;i<=N;i++)M.push(sec(Z(i)));const quad=(l,a,b,c_,d,za,zb,s)=>{const f=[[a,za],[b,za],[c_,zb],[a,za],[c_,zb],[d,zb]];if(s<0)f.reverse();for(const[q,zz]of f)l.push(q[0]*s,q[1],zz)};
    for(let i=0;i<N;i++){const z0=Z(i),z1=Z(i+1),m=(z0+z1)/2;for(let j=0;j<11;j++)for(const s of[1,-1]){const glass=m>-.95&&m<.98&&(j>=6&&j<=7)||m>.36&&m<1.02&&j>=6||m>-1.75&&m<-.62&&j>=8;quad(glass?gl:body,M[i][j],M[i][j+1],M[i+1][j+1],M[i+1][j],z0,z1,s)}}
    const mk=(p,l,col)=>{let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g=smooth(g);place(g,l,col)},place=(g,l,col)=>{if(g.index)g=g.toNonIndexed();for(const q of Object.keys(g.attributes))if(!['position','normal'].includes(q))g.deleteAttribute(q);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(col,i*3);g.setAttribute('c',new THREE.BufferAttribute(a,3));g.rotateY(ry);g.translate(x,Y,z);l.push(g)};
    // normals over neighbouring faces: average by position
    const smooth=g=>{g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,Q=new Map(),key=i=>`${Math.round(p.getX(i)*500)},${Math.round(p.getY(i)*500)},${Math.round(p.getZ(i)*500)}`;for(let i=0;i<p.count;i++){const k=key(i),a=Q.get(k)||[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);Q.set(k,a)}for(let i=0;i<p.count;i++){const a=Q.get(key(i)),l=Math.hypot(...a)||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}return g};
    mk(body,B,c);mk(gl,G,[.01,.011,.013]);
    const bx=(l,w,h,d,a,b,e,col,rx=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);g.translate(a,b,e);place(g,l,col)},BK=[.015,.015,.017];
    for(const s of[-1,1])for(const[zz,r]of[[-1.42,.355],[1.38,.335]]){const wd=at(zz)[1];const cy=(R0,w,xo,col,l=Dk)=>{const g=new THREE.CylinderGeometry(R0,R0,w,28);g.rotateZ(PI/2);g.translate(s*xo,r+.0,zz);place(g,l,col)};cy(r+.045,.02,wd-.002,BK);cy(r,.05,wd+.0,[.022,.022,.024]);for(let k=0;k<10;k++){const g=new THREE.BoxGeometry(.012,r*.70,.035);g.translate(0,r*.36,0);g.rotateX(k*PI/5);g.translate(s*(wd+.03),r,zz);place(g,Dk,[.42,.43,.45])}{const g=new THREE.TorusGeometry(r*.73,.013,6,28);g.rotateY(PI/2);g.translate(s*(wd+.028),r,zz);place(g,Dk,[.42,.43,.45])}}
    for(const s of[-1,1]){bx(Li,.30,.03,.04,s*.60,.515,2.10,[7,7.2,7.6]);bx(Dk,.42,.13,.05,s*.42,.28,2.26,BK);bx(Dk,.05,.20,.62,s*.99,.52,-.72,BK);bx(Dk,.16,.09,.10,s*1.0,.86,.55,c)}bx(Li,1.5,.025,.03,0,.735,-2.275,[5,.12,.06]);bx(Dk,1.4,.22,.05,0,.38,-2.26,BK);bx(Dk,1.7,.03,.30,0,1.02,-2.10,BK,.08);for(const s of[-1,1])bx(Dk,.03,.16,.12,s*.5,.94,-2.08,BK);bx(Dk,1.72,.03,4.0,0,.13,0,BK);solid(x-1.6,x+1.6,z-1.6,z+1.6,1.2)};
  const C=[[.55,.33,.03],[.46,.45,.42],[.010,.012,.016],[.012,.10,.105],[.36,.012,.012],[.50,.49,.46],[.02,.035,.12],[.35,.16,.02]];for(let i=0;i<4;i++){const z=-162-(-1)*i*5.2;car(18.6,z,PI/2-.42,C[i]);car(85.4,z,-PI/2+.42,C[i+4])}
  const one=(L_,o,n)=>{const m=std(o);m.colorNode=attribute('c','vec3');add(mergeGeometries(L_),m,true).name=n;return m};one(B,{metalness:.35,roughness:.16},'guest cars').emissiveNode=attribute('c','vec3').mul(.06).mul(U.lamp);one(G,{roughness:.05},'guest car glass');one(Dk,{roughness:.5,metalness:.2},'guest car parts');const m=std({});m.colorNode=vec3(.02);m.emissiveNode=attribute('c','vec3').mul(U.lamp.mul(.8).add(.2));add(mergeGeometries(Li),m,false,false).name='guest car lamps'}

// people of the palace garden: guests in white robes and in suits, waiters; two of them under the canopies. K, S: the stones of the paddock
function guests(H,K,S){const{man,at}=K,{group,paintG,P3}=H,W_=[.70,.69,.66],BK=[.02,.02,.022],R=H.R;void at;
  const robe=(k,x,z,r,o={})=>man(k,x,z,r,{top:W_,leg:W_,near:'g',...o}),suit=(k,x,z,r,i)=>man(k,x,z,r,{top:[[.03,.035,.05],[.10,.09,.08],[.50,.44,.34],[.02,.10,.10]][i%4],leg:[[.03,.035,.05],[.10,.09,.08],[.50,.44,.34],BK][i%4],near:'g'});void group;void paintG;void P3;void S;
  for(const[x,z,r]of[[34,-141.5,.3],[42,-143.2,2.9],[66,-141.6,-.4],[22,-149,1.4],[82.4,-154.5,-1.5],[57,-134.6,.2]]){robe('stand',x,z,r);robe('pocket',x+1.1,z+.5,r+1.5+PI/2);if(R()<.7)suit(['cross','stand','pocket','photo'][Math.floor(R()*4)],x+.3,z+1.5,r+PI,Math.floor(R()*4))}
  for(const[x,z,r]of[[-94,-139.4,.2],[-70,-139,2.6],[-49,-138.8,-.4],[-7,-139,.8]]){suit('stand',x,z,r,Math.floor(R()*4));suit('drink',x+1.0,z+.4,r-1.6,Math.floor(R()*4));if(R()<.5)robe('stand',x+.4,z+1.4,r+PI)}
  // under the dome and before the villas
  let Y=0;for(let x=-115;x<=110;x+=5)for(let z=-212;z<=-166;z+=5)Y=Math.max(Y,H.h(x,z));const y=Math.max(Y,H.h(CX,-155)+.035)+.42;for(const[x,z,r,d]of[[46.5,-187.4,.6,1],[59,-189,-1.2,1],[44,-197,1.9,1],[-15,-175,.3,0],[-59.8,-175.4,-.5,0],[8.4,-175,2.8,0],[-101.6,-175.2,.2,0]]){const o={y:y+(d?.14:0)};robe('stand',x,z,r,o);robe(R()<.5?'pocket':'drink',x+1.15,z+.4,r-1.7,o);if(R()<.6)man('stand',x+.4,z+1.5,r+PI,{top:[.03,.035,.05],leg:[.03,.035,.05],near:'g',...o})}}
return{PALMS,guests,palace,slab}})();
// ---- end of qasr_paddock.js

// ---- from here: qasr_fort.js, with names of its own
const {fort,palms}=(()=>{
// The old fort of Qasr Marin on its rock, and the date palms: walls of mud brick under plaster that has come off in places, a great round tower, a keep, a gate towards the pits. Lamps in the ground light the walls from below.



const PI=Math.PI;
function fort(H){const{U,A,R,h,nz,std,add,solid,W,T}=H,Y=h(...FORT),P=[],N=[],UV=[],C=[],GL=[];
  // quad a b c d (counter-clockwise seen from outside); gl per corner: metres along the wall, metres above its foot (-1: no lamp)
  const quad=(a,b,c,d,col,g,sc=4.2)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1,w=Math.hypot(...e),k=[a,b,c,a,c,d],G=g||[[0,-1],[0,-1],[0,-1],[0,-1]],gi=[0,1,2,0,2,3],flat=Math.abs(n[1]/l)>.7;
    k.forEach((q,i)=>{P.push(...q);N.push(n[0]/l,n[1]/l,n[2]/l);const s=G[gi[i]],u=flat?q[0]:g?s[0]:(q[0]*(e[0]/w)+q[2]*(e[2]/w)),v=flat?q[2]:q[1];UV.push(u/sc,v/sc);C.push(...col);GL.push(s[0],s[1])})};
  const SH=()=>.90+.2*R(),MUD=[1,1,1],TOP=[.92,.90,.86],DK=[.045,.036,.028],WOOD=[.20,.115,.06];
  const box=(F,x0,x1,y0,y1,z0,z1,c)=>{quad(F(x0,y0,z1),F(x1,y0,z1),F(x1,y1,z1),F(x0,y1,z1),c);quad(F(x1,y0,z0),F(x0,y0,z0),F(x0,y1,z0),F(x1,y1,z0),c);quad(F(x1,y0,z1),F(x1,y0,z0),F(x1,y1,z0),F(x1,y1,z1),c);quad(F(x0,y0,z0),F(x0,y0,z1),F(x0,y1,z1),F(x0,y1,z0),c);quad(F(x0,y1,z1),F(x1,y1,z1),F(x1,y1,z0),F(x0,y1,z0),c)};
  // merlon: broad foot, narrower head, a stepped point
  const merlon=(F,y,c,t=.42)=>{box(F,-.52,.52,y,y+.62,-t,0,c);box(F,-.34,.34,y+.62,y+1.02,-t,0,c);box(F,-.15,.15,y+1.02,y+1.28,-t,0,c)};
  // a wall from a to b (outside is on the right hand walking from a to b seen from above with +x right and +z down), its foot on the ground
  const wall=(a,b,H1,o={})=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,ox=o.out*uz,oz=-o.out*ux,n=Math.max(1,Math.round(L/4)),th=o.th??1.5,bt=(o.bat??.055)*H1,F=(s,y,d)=>[a[0]+ux*s+ox*d,y,a[1]+uz*s+oz*d],y1=o.y1??Y+H1,foot=s=>o.y0??Math.min(h(...F(s,0,.5).filter((_,i)=>i!==1)),Y)-.9;
    const Q=(p,q,r,s,c,g)=>o.out>0?quad(q,p,s,r,c,g&&[g[1],g[0],g[3],g[2]]):quad(p,q,r,s,c,g);
    for(let i=0;i<n;i++){const s=L*i/n,t=L*(i+1)/n,f0=foot(s),f1=foot(t),c=MUD.map(v=>v*SH()),lo=o.dark?-1:0;Q(F(s,f0,bt),F(t,f1,bt),F(t,y1,0),F(s,y1,0),c,[[s,lo||.0],[t,lo||0],[t,lo||y1-f1-.9],[s,lo||y1-f0-.9]]);if(!o.flat){Q(F(t,y1-1.0,-th),F(s,y1-1.0,-th),F(s,y1,-th),F(t,y1,-th),c);Q(F(s,y1,0),F(t,y1,0),F(t,y1,-th),F(s,y1,-th),TOP)}}
    if(o.mer!==false){const k=Math.max(1,Math.round(L/1.75));for(let i=0;i<k;i++){const s=(i+.5)*L/k,c=MUD.map(v=>v*SH()),G=(x,y,d)=>F(s+x*(o.out>0?-1:1),y,d);merlon(G,y1,c)}}
    // loopholes
    if(o.holes!==false)for(let s=3;s<L-2;s+=4.6){const y=y1-1.9;Q(F(s-.09,y,.03+bt*.2),F(s+.09,y,.03+bt*.2),F(s+.09,y+.8,.03+bt*.1),F(s-.09,y+.8,.03+bt*.1),DK)}
    if(!o.dark)for(let s=4.5;s<L;s+=9)LAMPS.push([...F(s,0,2.2)]);
    solid(Math.min(a[0],b[0])-1,Math.max(a[0],b[0])+1,Math.min(a[1],b[1])-1,Math.max(a[1],b[1])+1,H1)};
  const LAMPS=[];
  const tower=(x,z,r0,r1,H1,o={})=>{const K=o.K||32,y0=o.y0??Math.min(Y,...[0,1,2,3,4,5,6,7].map(k=>h(x+r0*Math.cos(k*PI/4),z+r0*Math.sin(k*PI/4))))-.9,y1=Y+H1,rows=[[r0,y0],[r0+(r1-r0)*.5,y0+(y1-y0)*.5],[r1,y1-1.7],[r1+.16,y1-1.62],[r1+.16,y1-1.38],[r1,y1-1.30],[r1,y1]],pt=(a,r,y)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r],per=2*PI*r0/9,m=Math.max(3,Math.round(per))*9;
    for(let i=0;i<K;i++){const a=i/K*2*PI,b=(i+1)/K*2*PI,c=MUD.map(v=>v*(.96+.08*R()));for(let k=1;k<rows.length;k++){const[p,q]=rows[k-1],[r,s]=rows[k],ua=i/K*m,ub=(i+1)/K*m,g=o.dark?null:[[ub,q-y0-.9],[ua,q-y0-.9],[ua,s-y0-.9],[ub,s-y0-.9]];quad(pt(b,p,q),pt(a,p,q),pt(a,r,s),pt(b,r,s),c,g)}
      quad(pt(a,r1,y1),pt(a,r1-.9,y1),pt(b,r1-.9,y1),pt(b,r1,y1),TOP);quad(pt(a,r1-.9,y1),pt(a,r1-.9,y1-1.2),pt(b,r1-.9,y1-1.2),pt(b,r1-.9,y1),c);quad(pt(a,r1-.9,y1-1.2),pt(a,0,y1-1.2),pt(b,0,y1-1.2),pt(b,r1-.9,y1-1.2),TOP)}
    const n=Math.round(2*PI*r1/1.75);for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI,c=Math.cos(a),s=Math.sin(a),co=MUD.map(v=>v*SH());merlon((u,y,d)=>[x+c*(r1+d)+s*u,y,z+s*(r1+d)-c*u],y1,co)}
    for(let k=0;k<(o.holes||8);k++){const a=(k+.3)/(o.holes||8)*2*PI,c=Math.cos(a),s=Math.sin(a),e=(u,y,d)=>[x+c*d+s*u,y,z+s*d-c*u];for(const[yy,w,hh]of o.win||[[.62,.10,.85]]){const y=y0+(y1-y0)*yy,r=r0+(r1-r0)*yy+.04;quad(e(-w,y,r),e(w,y,r),e(w,y+hh,r-.02),e(-w,y+hh,r-.02),DK)}}
    if(!o.dark)for(let k=0;k<m/9;k++){const a=(k+.5)/(m/9)*2*PI;LAMPS.push([x+Math.cos(a)*(r0+2),0,z+Math.sin(a)*(r0+2)])}solid(x-r0,x+r0,z-r0,z+r0,H1)};
  const[cx,cz]=FORT,X=v=>cx+v,Z=v=>cz+v;
  // ---- outer walls: a rough rectangle, the north side (towards the pits) broken by the gate
  const A0=[X(-45),Z(-31)],A1=[X(-5),Z(-35)],A2=[X(7),Z(-35)],A3=[X(45),Z(-29)],A4=[X(43),Z(32)],A5=[X(-43),Z(34)],WH=8.5;
  wall(A0,A1,WH,{out:1});wall(A2,A3,WH,{out:1});wall(A3,A4,WH,{out:1});wall(A4,A5,WH,{out:1});wall(A5,A0,WH,{out:1});
  tower(...A0,6.6,5.7,13);tower(...A3,6.2,5.4,12);tower(...A4,6.8,5.9,14);tower(...A5,6.2,5.3,12.5);
  // gate house with a pointed arch
  {const x0=X(-6),x1=X(8),z0=Z(-37.5),z1=Z(-28);wall([x0,z0],[x1,z0],11.5,{out:1,bat:.03});wall([x1,z0],[x1,z1],11.5,{out:1,bat:.03,dark:1});wall([x0,z1],[x0,z0],11.5,{out:1,bat:.03,dark:1});wall([x1,z1],[x0,z1],11.5,{out:1,bat:.03,dark:1});
    const m=(x0+x1)/2,zf=z0-.42,yb=h(m,z0-2)-.1,K=12,w=2.0,ys=yb+3.0,arc=i=>{const t=i/K,s=t<.5?t*2:(1-t)*2;return[(t<.5?-1:1)*w*(1-s*s*.96),ys+Math.sin(s*PI/2)*2.2]};
    quad([m+w,yb,zf],[m-w,yb,zf],[m-w,ys,zf],[m+w,ys,zf],WOOD);for(let i=0;i<K;i++){const[a,b]=arc(i),[c,d]=arc(i+1);quad([m+a,ys,zf],[m+a,b,zf],[m+c,d,zf],[m+c,ys,zf],WOOD);quad([m+a*1.22,ys+(b-ys)*1.16,zf-.05],[m+c*1.22,ys+(d-ys)*1.16,zf-.05],[m+c,d,zf-.05],[m+a,b,zf-.05],[1.25,1.2,1.1])}
    for(const e of[-1,1]){quad([m+e*w*(e>0?1.22:1),yb,zf-.05],[m+e*w*(e>0?1:1.22),yb,zf-.05],[m+e*w*(e>0?1:1.22),ys,zf-.05],[m+e*w*(e>0?1.22:1),ys,zf-.05],[1.25,1.2,1.1])}for(let k=-4;k<=4;k++)quad([m+k*.44+.03,yb,zf-.02],[m+k*.44-.03,yb,zf-.02],[m+k*.44-.03,ys,zf-.02],[m+k*.44+.03,ys,zf-.02],DK)}
  // the great tower with a flag, the keep in two steps, a small house along the wall
  tower(X(-17),Z(5),15.5,13.6,21,{K:56,holes:14,win:[[.30,.10,.9],[.60,.32,1.0],[.80,.10,.8]]});
  const block=(x0,x1,z0,z1,H1,o={})=>{const c=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];for(let i=0;i<4;i++)wall(c[i],c[(i+1)%4],H1,{out:1,bat:.02,...o});quad([x0,Y+H1-1,z1],[x1,Y+H1-1,z1],[x1,Y+H1-1,z0],[x0,Y+H1-1,z0],TOP);
    // windows: shutters below, small openings with a rounded head above
    for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,ox=uz,oz=-ux,F=(s,y,d)=>[a[0]+ux*s+ox*d,y,a[1]+uz*s+oz*d];for(let s=2.6;s<L-1.5;s+=3.7)for(let y=Y+3.4;y<Y+H1-2.6;y+=4){const lit=R()<.3,col=lit?[9,4.6,1.5]:DK,w=.5;quad(F(s+w,y,.20),F(s-w,y,.20),F(s-w,y+1.35,.16),F(s+w,y+1.35,.16),col);quad(F(s+w+.16,y-.16,.24),F(s-w-.16,y-.16,.24),F(s-w-.16,y,.24),F(s+w+.16,y,.24),[1.2,1.15,1.05]);for(let q=0;q<6;q++){const a0=q/6*PI,a1=(q+1)/6*PI;quad(F(s+Math.cos(a0)*w,y+1.35+Math.sin(a0)*.42,.16),F(s+Math.cos(a1)*w,y+1.35+Math.sin(a1)*.42,.16),F(s,y+1.35,.16),F(s,y+1.35,.16),col)}}}};
  block(X(7),X(33),Z(-13),Z(15),13.5);block(X(14),X(28),Z(-7),Z(9),19.5,{y0:Y+12.4,dark:1});block(X(-36),X(-8),Z(23),Z(31),6.5,{holes:false,dark:1});
  const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',P,3],['normal',N,3],['uv',UV,2],['c',C,3],['gl',GL,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
  const m=std({side:THREE.DoubleSide}),q=uv(),w=positionWorld,c=attribute('c','vec3'),gl=attribute('gl','vec2'),f=vec2(w.x.add(w.z),w.y),n1=nz(f,1.9),n2=nz(f,7.3),n3=nz(f,23);
  const t=mix(texture(A.q_mud,q).rgb,texture(A.q_mud,vec2(q.y.negate(),q.x).mul(.37)).rgb,.42),drip=nz(vec2(w.x.add(w.z).mul(1.6),w.y.mul(.16)),2.6).x,col=t.mul(vec3(1.02,.93,.78)).mul(c.min(1.6)).mul(n2.x.mul(.10).add(n3.y.mul(.10)).add(1)).mul(smoothstep(.1,1.2,drip).mul(.22).oneMinus()),lit=step(2,c.x);
  m.colorNode=mix(col.mul(mix(1,.66,U.wet)),vec3(.05),lit);m.roughnessNode=mix(.95,.6,U.wet);m.normalNode=normalMap(texture(A.q_mud_n,q),vec2(.9));
  // light from the ground: a fan above every lamp, nine metres apart
  const dx=abs(fract(gl.x.div(9)).sub(.5)).mul(9),y=gl.y.max(0),on=step(-.5,gl.y),fan=exp(dx.mul(dx).div(y.mul(.42).add(1.05).pow(2)).negate()).mul(exp(y.mul(-.115))).mul(smoothstep(-.2,.5,y)).mul(1.35).add(exp(y.mul(-.16)).mul(.22)).mul(on);
  m.emissiveNode=mix(col.mul(vec3(1,.60,.27)).mul(fan).mul(4.6).mul(n1.x.mul(.12).add(1)),c.mul(.55),lit).mul(U.lamp);
  const o=add(g,m,true);o.name='fort';
  // the lamps themselves, a flag on the great tower
  {const B=[];for(const[x,,z]of LAMPS){const b=new THREE.CylinderGeometry(.16,.18,.22,10);b.translate(x,h(x,z)+.08,z);B.push(b)}const mt=std({roughness:.5});mt.colorNode=vec3(.05);mt.emissiveNode=smoothstep(.95,.99,normalWorldGeometry.y).mul(vec3(1,.62,.28)).mul(16).mul(U.lamp);add(H.mergeGeometries(B),mt,false,false).name='ground lamps'}
  {const G=H.group(),x=X(-17),z=Z(5),y0=Y+19.8;H.strut(G,H.P3(x,y0,z),H.P3(x,y0+11,z),.07,8,0xd8d8d4);H.flush(G,true,'flag pole');const fl=new THREE.PlaneGeometry(4.6,2.8,24,6);fl.translate(2.35,0,0);const mt=std({side:THREE.DoubleSide,roughness:.8}),e=uv(),ws=tt=>vec3(positionGeometry.x,positionGeometry.y.add(e.x.mul(e.x).mul(-.35)),sin(e.x.mul(9).sub(tt.mul(5.2))).mul(e.x).mul(.26).mul(U.wind)).add(vec3(x,y0+9.4,z));mt.positionNode=Fn(()=>{positionPrevious.assign(ws(time.sub(deltaTime)));return ws(time)})();mt.moves=true;mt.colorNode=mix(mix(vec3(.60,.57,.50),vec3(.012,.15,.16),step(.34,e.y)),vec3(.52,.05,.04),step(e.x,.27)).mul(sin(e.x.mul(9).sub(time.mul(5.2))).mul(.10).add(1));mt.emissiveNode=mt.colorNode.mul(.35).mul(U.lamp);const f=add(fl,mt,false);f.frustumCulled=false;f.name='flag'}}

// ================================================================ date palms: a rough trunk, a crown of long feathers, dead ones hanging below it
function palms(H){const{R,h,T,U,matte,std,canvas,shadeOf,nz,paintG}=H,rn=(a,b)=>a+(b-a)*R();
  // one feather: leaflets on both sides of a rib
  const fr=canvas(256,1024,(c,w,hh)=>{c.clearRect(0,0,w,hh);const r=H.rng(5);for(let i=0;i<150;i++)for(const s of[-1,1]){const t=i/150,y=hh-14-t*(hh-40),l=(w*.47)*Math.pow(Math.sin(Math.min(1,.16+t*.95)*Math.PI*.98),.55)*(.82+.25*r())*(1-t*.35),dy=-l*(.55+.5*t),v=.75+.5*r();c.strokeStyle=`rgb(${88*v|0},${104*v|0},${52*v|0})`;c.lineWidth=3.4*(1-t*.5);c.beginPath();c.moveTo(w/2,y);c.quadraticCurveTo(w/2+s*l*.6,y+dy*.45,w/2+s*l,y+dy);c.stroke()}c.strokeStyle='#8d8450';c.lineWidth=7;c.beginPath();c.moveTo(w/2,hh);c.lineTo(w/2,20);c.stroke()});fr.anisotropy=8;
  const mk=(nf,seg,dead,tr)=>{const p=[],n=[],u=[],q=[],id=[];const r=H.rng(31);const feather=(az,el,len,droop,wd,k)=>{const o0=p.length/3,ca=Math.cos(az),sa=Math.sin(az);let x=.12,y=7.6,e=el;for(let i=0;i<=seg;i++){const t=i/seg,w=wd*(.35+.65*Math.sin(Math.min(1,t*1.1+.12)*Math.PI*.9)),fold=.30;for(const s of[-1,0,1]){const lx=x,ly=y+(s?w*fold:0),lz=s*w;p.push(lx*ca-lz*sa,ly,lx*sa+lz*ca);n.push(0,1,0);u.push(.5+s*.5,t);q.push(k,t)}if(i<seg){const a=o0+i*3;id.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5)}x+=Math.cos(e)*len/seg;y+=Math.sin(e)*len/seg;e-=droop/seg}};
    for(let i=0;i<nf;i++){const f=i/nf;feather(i*2.399,1.32-1.35*Math.pow(f,1.1)+(r()-.5)*.12,3.1+r()*.7,1.15+.5*f+r()*.25,.42,.15+r()*.5)}for(let i=0;i<dead;i++)feather(i*2.2+.3,-.55-r()*.5,2.5+r()*.5,.75,.34,1);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('q',new THREE.Float32BufferAttribute(q,2));g.setIndex(id);
    const N=tr?26:6,S=tr?12:6,L=[];for(let i=0;i<=N;i++){const y=7.7*i/N,rad=.23+.10*Math.exp(-y*1.6)-.03*i/N+(i>N*.86?.09:0);L.push(new THREE.Vector2(rad+(tr&&i%2?.035:0),y))}const t=new THREE.LatheGeometry(L,S);return[g,t]};
  const lm=matte({alphaTest:.34,side:THREE.DoubleSide},float(.06),float(.10)),q=attribute('q','vec2'),tx=texture(fr,uv()),ib=attribute('ib','vec4');copied(lm);const nn=lm.normalNode;void nn;lm.normalNode=cameraViewMatrix.transformDirection(normalize(vec3(0,1,0).add(normalize(positionWorld.sub(attribute('ia','vec4').xyz.add(vec3(0,5.5,0)))).mul(.9))));
  lm.colorNode=vec3(1).mul(tx.rgb).mul(mix(vec3(.62,.72,.52),vec3(1.25,.86,.50),smoothstep(.6,.95,q.x))).mul(q.x.mul(.35).add(.75)).mul(ib.z.mul(.3).add(.85)).mul(shadeOf(positionWorld.xz));lm.opacityNode=tx.a;lm.roughnessNode=float(.62);
  const tm=std({roughness:.95}),yy=positionGeometry.y,ring=smoothstep(.2,.8,abs(fract(yy.mul(3.4)).sub(.5)).mul(2));copied(tm);tm.colorNode=vec3(.150,.108,.070).mul(ring.mul(.55).add(.55)).mul(nz(positionGeometry.xz.mul(6).add(yy),1).x.mul(.2).add(1)).mul(ib.z.mul(.3).add(.85));
  const[a0,t0]=mk(34,7,9,1),[a1,t1]=mk(24,4,5,0),[a2,t2]=mk(13,3,2,0),I=[],put=(x,z,s=1)=>{if(T.dist(x,z)<30||x>-222&&x<222&&z>-168&&z<-55)return;I.push({k:0,x,y:h(x,z)-.15,z,s,r:R()*6.28,a:R(),b:R()})};
  // behind the paddock, along the way in, in the lee of the fort, a small grove in the dip in the infield
  for(const[x,z,s]of PALMS)I.push({k:0,x,y:h(x,z)+(z<-172?.75:.45),z,s:s*.95,r:R()*6.28,a:R(),b:R()});
  for(let x=-290;x<330;x+=13.5){if(x>-126&&x<120)continue;put(x+rn(-1,1),-180+rn(-1,1),rn(.92,1.22));if(R()<.55)put(x+rn(-5,5),-206+rn(-9,9),rn(.8,1.25))}
  for(let i=0;i<46;i++){const a=rn(0,6.28),r=Math.sqrt(R())*62;put(-300+Math.cos(a)*r*1.3,345+Math.sin(a)*r*.8,rn(.75,1.3))}
  const[cx,cz]=FORT;for(const[a,b,s]of[[-30,-22,1.15],[-24,-24,1.0],[-36,-14,.95],[-2,-20,1.1],[4,-24,.9],[38,-20,1.1],[37,20,1.2],[30,24,1.05],[2,24,1.1],[-12,-46,1],[-18,-49,1.15],[16,-47,1.05],[23,-45,.9]])put(cx+a,cz+b,s);
  for(let i=0;i<70;i++){const s=rn(560,T.L-760),o={};T.pos(s,0,o);const e=R()<.5?1:-1,d=rn(38,58);if(Math.sin(s*.013+e)<.25)continue;put(o.x+Math.cos(o.h)*d*e,o.z-Math.sin(o.h)*d*e,rn(.7,1.15))}
  flock(H,'palm',[{R:4.2,h:6,levels:[{d:0,parts:[{g:a0,m:lm,cast:true},{g:t0,m:tm,cast:true}]},{d:42,parts:[{g:a1,m:lm},{g:t1,m:tm}]},{d:130,parts:[{g:a2,m:lm},{g:t2,m:tm}]}]}],I)}
return{fort,palms}})();
// ---- end of qasr_fort.js
const ss=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const FX=[-880,-350,2000,1300],RES=4,HM=27;   // light map: x0, z0, width, depth in metres; metres per texel; height of the masts
const KEY=uniform(new THREE.Color(1,1,1)),GLOW=uniform(new THREE.Color(1,.5,.2)),AIR=uniform(.5);
const out=(x,z)=>Math.max(-790-x,x-1010,-285-z,z-850,0);
const LAMPS=[[1,.975,.92],[.93,.975,1.05],[1,.965,.90],[.97,.98,.99]],lampOf=m=>LAMPS[Math.floor(Math.abs(Math.sin(m[0]*12.9+m[1]*78.2)*437.5)%1*4)];
export default {id:'qasr',view:9000,hillsOut:4300,models:[],
  // u, el: only the direction of the floodlights; the sun has set behind the first corner
  weather:{
    day:{sky:'qasr_dusk_sky.png',u:.37,el:54,I:7.6,c:0xfff1dc,exp:.84,env:.80,haze:[.155,.120,.135],hd:.00016,wet:0,warm:[1.02,1,.99],fx:[.95,.92,.86],lamp:.9,wind:.6,air:.7},
    gold:{sky:'qasr_night_sky.png',u:.37,el:54,I:8.4,c:0xfff7ea,exp:.86,env:2.1,haze:[.036,.031,.032],hd:.00022,wet:0,warm:[1.0,1,1.01],fx:[.92,.91,.90],lamp:1,wind:.5,air:1},
    rain:{sky:'evening_rain_sky.png',u:.37,el:54,I:5.4,c:0xf6f3f0,exp:.94,env:1.5,haze:[.060,.056,.058],hd:.0010,wet:1,warm:[1,1,1.01],fx:[.8,.82,.86],lamp:1,wind:1.3,air:1.8}},
  odds:{day:.35,gold:.61,rain:.04},
  textures:[['gr_c','qasr_gr_c.jpg',1,1],['gr_n','qasr_gr_n.jpg',0,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1],['qs_c','qasr_gs_c.jpg',1,1],['qr_c','dunes_tram_c.jpg',1,1],['q_mud','qasr_mud_c.jpg',1,1],['q_mud_n','qasr_mud_n.jpg',0,1],['rk_c','qasr_rk_c.jpg',1,1],['conc_c','dunes_conc_c.jpg',1,1],['turf','forest_gr_c.jpg',1,1]],
  species:{},shadeLow:.30,shadowDeep:60,
  brands:[['QASR MARIN','#0c3b40','#f0dfbe'],['MARIN AIR','#f3efe6','#0b5a63'],['KESTREL','#f4f4f0','#0b3c7d'],['ARKOS TYRES','#111316','#ffd100'],['PULSAR','#ff6a13','#111'],['SAFFRON BANK','#c47a12','#fff6e2'],['HALDEN','#e9e9e9','#c8102e'],['TERRAVIVA','#e9e3d2','#1e6b3a']],
  look:{kerb:[[.012,.145,.155],[.62,.60,.55]],barrier:[[.012,.13,.14],[.60,.58,.54],[.035,.034,.034],[.035,.034,.034]],seats:[[.02,.20,.22],[.55,.50,.42]],roof:[.62,.59,.53],fascia:['#0c3b40'],wall:0xe6dcc6,trim:[[.015,.13,.14],[.28,.20,.10]],words:{screen:'QASR MARIN',dark:'#0c3b40',tyres:'ARKOS TYRES'},tents:[0xf0e6d0,0x0c5a63,0xf0e6d0,0xc47a12,0xf0e6d0,0x0c3b40],blue:[.016,.17,.19],green:[.20,.14,.06],
    crowd:[[.58,.57,.53],[.55,.54,.50],[.40,.05,.035],[.03,.06,.20],[.045,.05,.05],[.52,.36,.04],[.02,.22,.24],[.55,.54,.50],[.30,.24,.16],[.10,.10,.11]]},
  ground:{road:[.060,.059,.058],skyline:.02,earth:[.30,.225,.145],gravel:[[1.50,1.28,1.0],[1.22,1.02,.78]],blades:0,blade:[.30,.24,.13],
    // beside the road: a carpet of artificial grass that keeps the sand down, then raked sand
    verge(H,p,d){const s=sand(H,p),{A,nz}=H,n=nz(p,2.3),n2=nz(p,17),HA=H.T.info.width/2,t=texture(A.turf,p.div(1.15)).rgb,l=dot(t,vec3(.3,.6,.1)),turf=vec3(.022,.078,.044).mul(l.mul(5.5).add(.45)).mul(n2.x.mul(.06).add(1)),
      seam=smoothstep(.05,.02,abs(fract(d.div(3.6)).sub(.5)).sub(.5).abs().mul(3.6)).mul(.25),on=smoothstep(HA+8.2,HA+7.9,d).mul(step(d,HA+8.4));
      return mix(s,mix(turf.mul(seam.oneMinus()),s,smoothstep(-.6,1.5,n2.y.mul(.55).add(n.x.mul(.55)).add(nz(p,.7).x.mul(.35)).add(smoothstep(HA+5.4,HA+8.2,d).mul(1.0))).mul(.72)),on)},
    tuft(H,p){return sand(H,p)},
    land(H,p,d,wood){const{A,nz}=H,s=sand(H,p),w=positionWorld,st=normalWorldGeometry.y.oneMinus(),n=nz(p,8.3),n5=nz(p,31),D=length(cameraPosition.sub(w));
      // rock where it is steep: the foot of the fort and the slopes of the hill
      const k=smoothstep(.030,.085,st.add(n.x.mul(.012)).add(n5.x.mul(.012))),hr=smoothstep(225,150,length(p.sub(vec2(...FORT)).mul(vec2(.8,1)))),strata=sin(w.y.mul(2.6).add(n5.x.mul(2.2)).add(n.y.mul(.8))).mul(.10).add(1);
      const rk=mix(texture(A.rk_c,vec2(p.x.add(p.y.mul(.6)).div(6.3),w.y.add(p.y.mul(.35)).div(5.1))).rgb,texture(A.rk_c,vec2(p.x.sub(p.y).div(15.7),w.y.div(13).add(p.x.div(31)))).rgb,.45).mul(strata);const rg=dot(rk,vec3(.3,.6,.1));
      let c=mix(s,mix(vec3(1.12,.98,.80).mul(rg),rk,.30),k.mul(hr));
      // the road through the desert that brings the trucks, two lanes of sandy asphalt
      const r=roadD(p),aw=fwidth(p.y).max(.05),on=smoothstep(4.2,3.8,r.add(n.x.mul(.25)));c=mix(c,mix(vec3(.085,.080,.074),s.mul(.8),smoothstep(.2,1.1,n.x.add(n5.y.mul(.6)))).mul(1),on.mul(.92));
      return mix(c,vec3(.31,.235,.155),smoothstep(700,1900,D).mul(.7))}},
  // sand blown over the edge of the road
  tar(H,p,k,rub,col){const n=H.nz(p,6.1),n3=H.nz(p,27),e=abs(k.x).div(H.T.info.width/2),a=smoothstep(.86,1.06,e.add(n.x.mul(.10)).add(n3.x.mul(.09)).sub(rub.mul(.2)));return mix(col,texture(H.A.qs_c,p.div(1.7)).rgb.mul(.75),a.mul(.55).add(smoothstep(.5,1.4,n3.y.add(n.z.mul(.5))).mul(.05)).mul(rub.oneMinus()))},
  wetGlow,
  far(x,z,y){const e=out(x,z);if(e<=0)return y;const k=ss(e,0,70),big=(a,b)=>1-Math.abs(Math.sin(a)*Math.cos(b)),D=9*Math.pow(big(x*.0052+z*.0021,z*.0031-x*.0008),2)+16*Math.pow(big(x*.0017-z*.0009+.6,z*.0021+.3),2)*ss(e,300,1300),
    // bare mountains inland, open plain towards the sea (+x)
    g=ss(e,1300,3600),r=big(x*.00125+.4,z*.0011+.9),r2=big(x*.0031+1.3,z*.0027-x*.0009),inl=1-.92*ss(x+z*.25,300,2000);return y*(1-k)+k*(2.5+D+g*inl*(120+300*r*r*r+95*r2*r2+30*Math.sin(x*.0091-z*.0057)))},
  woods(H){H.keep=H.keep||[];const{T}=H,X=T.X,Z=T.Z,N=T.N;H.inside=(x,z)=>{let c=false;for(let i=0,j=N-3;i<N;j=i,i+=3)if((Z[i]>z)!==(Z[j]>z)&&x<(X[j]-X[i])*(z-Z[i])/(Z[j]-Z[i]||1e-9)+X[i])c=!c;return c};return()=>0},
  scatter(H){},
  landmarks(H){lights(H);fort(H);palms(H);palace(H)},
  slab,guests,palace:true,
  update(H,dt,race,camera){flocks(camera);lampSort(camera,H.U.wet.value,H.U.lamp.value)},
  setWeather(H,w){const c=this.weather[w];KEY.value.set(c.c).multiplyScalar(c.I);GLOW.value.setRGB(1,.56,.22).multiplyScalar(3.4);AIR.value=c.air}};
const RD=[[330,-262],[120,-236],[-260,-240],[-520,-330],[-1100,-420],[-2600,-900]];
const roadD=p=>{let m=float(1e4);for(let i=1;i<RD.length;i++){const[a,b]=RD[i-1],[c,d]=RD[i],u=c-a,v=d-b,r=p.sub(vec2(a,b)),t=r.x.mul(u).add(r.y.mul(v)).div(u*u+v*v).clamp(0,1);m=min(m,length(r.sub(vec2(u,v).mul(t))))}return m};
// gravelly plain, finer sand with ripples of the wind where it has drifted
function sand({A,nz},p){const n=nz(p,9.1),n2=nz(p,43),n3=nz(p,2.7),D=length(cameraPosition.sub(positionWorld)),f=smoothstep(30,140,D),a=texture(A.gr_c,p.div(2.3)).rgb,b=texture(A.qs_c,vec2(p.y,p.x.negate()).div(3.1)).rgb,c=texture(A.qr_c,p.div(4.3)).rgb,big=texture(A.qr_c,vec2(p.x.mul(.8).sub(p.y.mul(.6)),p.x.mul(.6).add(p.y.mul(.8))).div(71)).rgb;
  const l=dot(c,vec3(.33)).div(.365),fine=smoothstep(-.35,.75,n2.x.add(n.y.mul(.5)));let q=mix(b.mul(vec3(1.0,.93,.82)),a,smoothstep(-.4,.5,n.x.add(n3.x.mul(.4))));q=mix(q,a.mul(vec3(1.12,1.05,.93)).mul(l.mul(.75).add(.25)),fine);
  q=mix(vec3(dot(q,vec3(.33))),q,.66).mul(vec3(1.06,1.0,.90));return mix(q,vec3(.36,.290,.205),f.mul(.65)).mul(dot(big,vec3(.33)).div(.365).mul(.45).add(.55)).mul(n2.y.mul(.07).add(n.z.mul(.05)).add(1))}
// ================================================================ floodlights
function lights(H){const{A,R,P3,T,HALF,W,U,h,gy,BAR,group,flush,box,strut,cyl,paintG,solid,add,std,mergeGeometries,nz,scene}=H,g=group(),N=T.N,M=[],LAMP=[],HA=[],halo=(x,y,z,s,c,a)=>HA.push([x,y,z,s,...c,...(a||[0,0,0])]);
  const pad=(x,z)=>x>-318&&x<232&&z<-58,busy=(x,z)=>pad(x,z)||(H.stands||[]).some(s=>Math.hypot(s[0]-x,s[1]-z)<34)||T.dist(x,z)<BAR+3.2;
  // one mast about every 46 m, on the outside of the bends and by turns on the straights
  let flip=1;for(let s=10;s<T.L-20;s+=46){const i=T.m(Math.round(s/T.ds)),k=T.K[i];flip=-flip;const pr=Math.abs(k)>.003?-Math.sign(k):flip;let done=false;for(const e of[pr,-pr]){for(const o of[0,9,-9,18]){const j=T.m(i+Math.round(o/T.ds)),d=BAR+5.2,x=T.X[j]+T.TZ[j]*d*e,z=T.Z[j]-T.TX[j]*d*e;if(busy(x,z)||M.some(m=>Math.hypot(m[0]-x,m[1]-z)<26))continue;const ax=T.X[j]-x,az=T.Z[j]-z,l=Math.hypot(ax,az);M.push([x,z,ax/l,az/l]);done=true;break}if(done)break}}
  // three rows of lamps on the roof of the pits do the paddock side
  W.masts=M;
  for(const m of M){const[x,z,ax,az]=m,y=h(x,z),top=y+HM,ry=Math.atan2(ax,az),sx=az,sz=-ax,c=lampOf(m);g.S.push(paintG(cyl(.33,P3(x,y-.5,z),P3(x,top-1,z),12,.17),0x8d9296,.42));box(g,1.5,.8,1.5,x,y+.25,z,[.36,.33,.29],.9,ry);box(g,.46,1.3,.32,x+ax*.4,y+1.9,z+az*.4,0x9a9d9f,.5,ry);
    for(let r=0;r<3;r++){const Y=top-2.0+r*1.15;strut(g,P3(x-sx*3.4+ax*.22,Y,z-sz*3.4+az*.22),P3(x+sx*3.4+ax*.22,Y,z+sz*3.4+az*.22),.055,6);
      for(let q=0;q<6;q++){const u=(q-2.5)*1.18,put=(o,l)=>{o.rotateX(.70);o.rotateY(ry+(q-2.5)*.12);o.translate(x+sx*u+ax*.46,Y+.12,z+sz*u+az*.46);l.push(o)};const b=new THREE.BoxGeometry(.90,.74,.22);put(b,[]);g.B.push(paintG(b,0x1c1e21,.5));const f=new THREE.PlaneGeometry(.80,.64);f.translate(0,0,.115);put(f,LAMP)}
      halo(x+ax*1.0+sx*(R()-.5)*2.6,Y,z+az*1.0+sz*(R()-.5)*2.6,4.6+R()*3.6,c.map(v=>v*(.52+R()*.42)),[ax*.84,-.54,az*.84])}
    for(const e of[-3.3,3.3])strut(g,P3(x+sx*e,top-2.3,z+sz*e),P3(x+sx*e,top+.8,z+sz*e),.055,6);solid(x-1,x+1,z-1,z+1,HM);mirror(x+ax*.8,top,z+az*.8,2300,c)}
  // light masts of the paddock: taller, lamps all round
  for(const[x,z]of[[-214,-172],[-124,-172],[-60,-216],[18,-216],[118,-172],[214,-172]]){const y=h(x,z),top=y+30;g.S.push(paintG(cyl(.36,P3(x,y-.5,z),P3(x,top,z),12,.2),0x8d9296,.42));for(let q=0;q<10;q++){const a=q/10*Math.PI*2,o=new THREE.BoxGeometry(.8,.66,.2),f=new THREE.PlaneGeometry(.7,.56);f.translate(0,0,.105);for(const e of[o,f]){e.rotateX(.85);e.translate(0,0,1.0);e.rotateY(a);e.translate(x,top-.4,z)}g.B.push(paintG(o,0x1c1e21,.5));LAMP.push(f);if(q%2)halo(x+Math.sin(a)*1.4,top-.6,z+Math.cos(a)*1.4,3.6,[.62,.60,.56],[Math.sin(a)*.7,-.7,Math.cos(a)*.7])}}
  for(const o of flush(g,false,'light masts'))o.userData.far=1;
  {const m=std({roughness:.4});m.colorNode=vec3(.6);m.emissiveNode=vec3(1,.975,.92).mul(U.lamp).mul(34);add(mergeGeometries(LAMP),m,false,false).name='lamps'}
  // lights of a town on the coast and along the highway, small and far
  for(let i=0;i<260;i++){const a=-.42+R()*.62+(R()-.5)*.25,r=2300+R()*2300,x=Math.cos(a)*r,z=-Math.sin(a)*r*.9+200;halo(x,gy(x,z)+3+R()*R()*26,z,5+R()*7,(R()<.72?[1,.66,.32]:R()<.5?[.9,.95,1]:[1,.85,.6]).map(v=>v*(.22+R()*.5)))}
  for(let i=0;i<46;i++){const t=i/46,x=-420-t*2300,z=-300-t*560;halo(x,gy(x,z)+9,z,4.5,[1,.68,.34].map(v=>v*.5))}
  // ---- the map: light of the masts on road and run-off, the paddock, warm light round the fort; darkness soon beyond
  const w=FX[2]/RES,d=FX[3]/RES,D=new Uint16Array(w*d*4),half=THREE.DataUtils.toHalfFloat,one=half(1);
  const near=[...Array(420)].map((_,i)=>{const q=Math.floor(i*N/420);return[T.X[q],T.Z[q]]}),far=(x,z)=>{const e=T.dist(x,z);if(e<150)return e;let b=1e9;for(const q of near)b=Math.min(b,(q[0]-x)**2+(q[1]-z)**2);return Math.sqrt(b)};
  for(let j=0;j<d;j++)for(let i=0;i<w;i++){const x=FX[0]+(i+.5)*RES,z=FX[1]+(j+.5)*RES,s=far(x,z);let e=0;if(s<120)for(const m of M){const u=x-m[0]-m[2]*24,v=z-m[1]-m[3]*24,r=u*u+v*v;if(r<9000)e+=Math.exp(-r/620)}e=Math.min(1.25,e);
    const lit=1-ss(s,22,62);let k=(.70+.34*e)*lit+.17*(1-ss(s,30,130))+.030;
    const pd=ss(x,-300,-250)*(1-ss(x,232,290))*ss(z,-238,-212)*(1-ss(z,-74,-60));k=Math.max(k,.74*pd);
    const fr=Math.hypot(x-FORT[0],z-FORT[1]);k=Math.max(k,.20*(1-ss(fr,60,120)));const pw=ss(x,-122,-112)*(1-ss(x,106,118))*Math.max(.40*ss(z,-214,-206)*(1-ss(z,-176,-164)),.16*(1-ss(z,-105,-101))*ss(z,-170,-150)*.6,.30*(1-ss(Math.abs(x-52),20,34))*(1-ss(Math.abs(z+155),14,24)));const q=Math.max(.30*(1-ss(fr,40,105)),pw);
    const ed=ss(Math.min(i,w-1-i,j,d-1-j),0,10);k=.028+(k-.028)*ed;D.set([half(k),half(k*.985),half(k*.95+.004),half(q*ed)],(j*w+i)*4)}
  const LM=new THREE.DataTexture(D,w,d,THREE.RGBAFormat,THREE.HalfFloatType);LM.minFilter=LM.magFilter=THREE.LinearFilter;LM.needsUpdate=true;W.lightMap=LM;
  const sun=scene.children?.find(o=>o.isDirectionalLight);if(sun)sun.colorNode=Fn(()=>{const p=positionWorld,t=texture(LM,p.xz.sub(vec2(FX[0],FX[1])).div(vec2(FX[2],FX[3]))).level(0);return KEY.mul(t.rgb).add(GLOW.mul(t.a))})();
  // ---- glow of the lamps, always turned to the camera
  {const n=HA.length,P=new Float32Array(n*12),K=new Float32Array(n*12),Q=new Float32Array(n*16),B=new Float32Array(n*12),I=[],CR=[[-1,-1],[1,-1],[-1,1],[1,1]];HA.forEach((a,i)=>{for(let k=0;k<4;k++){const v=i*4+k;P.set(a.slice(0,3),v*3);Q.set([...CR[k],a[3],Math.hypot(a[7],a[8],a[9])>0?1:0],v*4);K.set(a.slice(4,7),v*3);B.set(a.slice(7,10),v*3)}I.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2)});
    const q=new THREE.BufferGeometry();for(const[k,a,s]of[['position',P,3],['hc',K,3],['hq',Q,4],['ha',B,3]])q.setAttribute(k,new THREE.BufferAttribute(a,s));q.setIndex(I);q.boundingSphere=new THREE.Sphere(new THREE.Vector3(),6000);
    const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),k=attribute('hq','vec4'),c=positionGeometry,to=cameraPosition.sub(c),l=length(to),s=max(k.z,l.mul(.0038)),r=cameraWorldMatrix.element(0).xyz,u=cameraWorldMatrix.element(1).xyz;
    m.positionNode=c.add(to.div(l).mul(k.z.mul(.12).min(1.2))).add(r.mul(k.x.mul(s).mul(.5))).add(u.mul(k.y.mul(s).mul(.5)));
    const face=mix(1,smoothstep(-.15,.75,dot(attribute('ha','vec3'),to.div(l))).mul(.92).add(.08),k.w),gain=varying(attribute('hc','vec3').mul(face).mul(k.z.div(s).pow(1.2)).mul(exp(l.mul(U.haze).negate()))),e=varying(k.xy),f=dot(e,e),core=exp(f.mul(-60)).mul(3.5).add(exp(f.mul(-9)).mul(.30)).add(exp(f.mul(-3.2)).mul(.08));
    m.colorNode=gain.mul(core).mul(smoothstep(1,.55,f)).mul(U.lamp).mul(AIR.mul(.35).add(.75));const o=add(q,m,false,false);o.renderOrder=4;o.name='lamp glow'}
  // ---- lit dust under the masts
  {const G=M.map(m=>{const q=new THREE.CylinderGeometry(2.2,15,1,24,1,true),p=q.attributes.position,b=[],y=h(m[0],m[1])+HM-.6,X=m[0]+m[2]*.9,Z=m[1]+m[3]*.9,x1=m[0]+m[2]*25,z1=m[1]+m[3]*25,y1=h(x1,z1)-1;for(let i=0;i<p.count;i++){const t=.5-p.getY(i);b.push(t);p.setXYZ(i,p.getX(i)+X+(x1-X)*t,y+(y1-y)*t,p.getZ(i)+Z+(z1-Z)*t)}q.computeVertexNormals();q.deleteAttribute('uv');q.setAttribute('t',new THREE.Float32BufferAttribute(b,1));return q});
    const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}),t=attribute('t','float'),v=cameraPosition.sub(positionWorld),f=abs(dot(normalize(normalWorld),normalize(v))),dust=nz(vec2(positionWorld.x.add(positionWorld.z).add(time.mul(.5)),positionWorld.y.add(time.mul(.2))),19).x.mul(.25).add(1);
    m.colorNode=vec3(1,.94,.83).mul(f.pow(2.2)).mul(t.oneMinus().pow(2.2)).mul(smoothstep(0,.03,t)).mul(smoothstep(5,20,length(v))).mul(exp(length(v).mul(-.004))).mul(dust).mul(AIR).mul(U.lamp).mul(.040);const o=add(mergeGeometries(G),m,false,false);o.renderOrder=3;o.name='lit dust'}}
