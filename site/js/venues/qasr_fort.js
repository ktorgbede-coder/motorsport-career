// The old fort of Qasr Marin on its rock, and the date palms: walls of mud brick under plaster that has come off in places, a great round tower, a keep, a gate towards the pits. Lamps in the ground light the walls from below.
import * as THREE from 'three/webgpu';
import {Fn,positionPrevious,deltaTime,vec2,vec3,float,texture,attribute,mix,smoothstep,step,fract,floor,abs,exp,uv,time,sin,positionWorld,positionGeometry,normalWorldGeometry,cameraPosition,cameraViewMatrix,length,normalize,max,varying,normalMap} from 'three/tsl';
import {FORT} from './qasr_land.js';import {flock,copied} from './sakurano_kit.js';import {PALMS} from './qasr_paddock.js';
const PI=Math.PI;
export function fort(H){const{U,A,R,h,nz,std,add,solid,W,T}=H,Y=h(...FORT),P=[],N=[],UV=[],C=[],GL=[];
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
export function palms(H){const{R,h,T,U,matte,std,canvas,shadeOf,nz,paintG}=H,rn=(a,b)=>a+(b-a)*R();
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
