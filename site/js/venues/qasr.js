// Qasr Marin: 4.73 km in the desert, raced after sunset under floodlights. Two hairpins behind long straights, then 26 m up and once round an old mud-brick fort. Built by carworld.js.
// qasr_land.js: heights; qasr_fort.js: the fort and the date palms. The one light that throws shadows is the floodlight here: a map of light (LM) shapes it over the circuit, so cars, people and ground all follow it.
import * as THREE from 'three/webgpu';
import {Fn,vec2,vec3,vec4,float,texture,attribute,positionWorld,positionGeometry,cameraPosition,cameraWorldMatrix,normalWorldGeometry,normalWorld,smoothstep,mix,normalize,length,dot,max,min,exp,varying,time,floor,fract,sin,cos,abs,step,fwidth} from 'three/tsl';import {uniform} from '../shared.js';
import {FORT,FORTR,hillAt,wadi} from './qasr_land.js';import {slab,palace,guests} from './qasr_paddock.js';import {flocks,wetGlow,mirror,lampSort} from './sakurano_kit.js';
import {positionPrevious,deltaTime,uv,cameraViewMatrix,normalMap} from 'three/tsl';
import {flock,copied} from './sakurano_kit.js';
import {PALMS} from './qasr_paddock.js';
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
