// A tyre stop of the GP Challenger class, for the eye: four people at the wheels, each with a gun, one at each jack and one who sends the car off.
// js/tyrestop.js says how long every corner takes (k.stop.corner, k.stop.slow); here the wheels come off, are laid down, and the new set that waited beside the box goes on.
// karts.tyres: Map(kart id -> {own:[Matrix4|null x4] wheels off their hub, codes:[4], set:[4], off:[Matrix4 x4], x,y,z,yaw}) is drawn by js/kart.js as loose wheels.
import * as THREE from 'three/webgpu';import {float,vec3,attribute,positionGeometry,smoothstep} from 'three/tsl';import {mergeGeometries} from '../lib/utils/BufferGeometryUtils.js';
import {CS,CK} from './carclass.js';
const N0=new THREE.Vector3(),V=THREE.Vector3,M4=THREE.Matrix4,Qt=THREE.Quaternion,Eu=THREE.Euler,PI=Math.PI,v3=(x=0,y=0,z=0)=>new V(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
export const FRONT={nat:3.91,reg:4.07,pro:4.095,cha:4.365,gp:4.42}[CK],BACK={nat:.84,reg:.86,pro:.87,cha:.912,gp:.98}[CK];   // nose and tail of the car from its rear axle
const CODE={S:1,M:2,H:3,W:4},ONE=v3(1,1,1);
export function tyreCrew({root,karts,S,at,grab,go,down,relax,both,set,POSE,SK,hangq,SD}){
  // wheel q: 0 front left, 1 front right, 2 rear left, 3 rear right; w: which side, z and x of its hub, radius, half width
  const Q=[0,1,2,3].map(q=>{const f=q<2,w=q%2?-1:1;return{f,w,z:f?CS.wb:0,x:w*(f?CS.tf:CS.tr)/2,R:f?CS.rf:CS.rr,hw:f?.145:.18}});
  const mat=(x,y,z,rz,ry=0)=>new M4().compose(v3(x,y,z),new Qt().setFromEuler(new Eu(0,ry,rz,'YZX')),ONE);
  const ready=(g,in_)=>mat(g.x+g.w*(.86+g.hw),g.R,g.z+(g.f?in_?1.55:-.80:in_?.80:.86),0),laid=(g,in_)=>({x:g.x+g.w*(1.02+g.hw),y:g.hw+.01,z:g.z+(g.f?in_?.74:.95:-1.0)});
  // ---- the times of one corner, from the moment the car stands: nut off, wheel off, new wheel on, nut tight. A nut that sticks costs its time at the end
  const plan=(T)=>{const b=T>5?T*.94:Math.min(T,3.3);return{gun1:.22*b,off:.42*b,pick:.52*b,on:.73*b,T}};
  const begin=(J,k)=>{const s=J.sv||k.stop,F=J.F,e=F.m.elements;J.P=(s.corner||[3,3,3,3]).map(plan);J.old=(CK==='cha'||CK==='gp')?CODE[s.from]||2:0;J.new=(CK==='cha'||CK==='gp')?CODE[s.to]||3:0;karts.tyres.set(k.id,{own:[null,null,null,null],codes:[J.old,J.old,J.old,J.old],set:[J.new,J.new,J.new,J.new],off:Q.map(g=>ready(g,J.sv)),x:e[12],y:e[13],z:e[14],yaw:F.yaw});
    if(!J.sv)J.c.forEach((m,i)=>{const p=at(F,2.6+(i%4)*.8,0,i<4?Q[i].z:i===4?6:i===5?-2:5);m.put(p.x,p.z,F.yaw-PI/2)})};
  const wheels=(J,k,dt=0)=>{const F=J.F,s=J.sv||k.stop,W=karts.tyres.get(k.id),ph=!J.sv&&J.out>0||!s?'out':s.phase,t=ph==='in'?-1:ph==='work'?s.t:99,look=()=>v3(k.x,k.y+.5,k.z);J.dt+=dt;if(!W)return;
    if(ph==='work'&&!J.fixed&&!J.sv){J.fixed=1;F.yaw=k.yaw;F.m.makeRotationY(k.yaw).setPosition(k.x,F.m.elements[13],k.z);W.x=k.x;W.z=k.z;W.yaw=k.yaw}   // to the centimetre where it stopped
    const last=Math.max(...J.P.map(p=>p.T)),up=J.sv?karts.K[k.id].up:ph==='work'?.075*ss(.18,.5,t)*(1-ss(last,last+.22,t)):0;karts.K[k.id].up=up;
    const hub=new Array(4);
    Q.forEach((g,q)=>{const P=J.P[q],l=laid(g,J.sv),r=ready(g,J.sv);let own=null,off=r;
      if(ph==='work'){
        if(t>=P.gun1&&t<P.on){const u=(t-P.gun1)/(P.off-P.gun1),pull=ss(0,.45,u),fl=ss(.35,1,u);hub[q]=pull;own=mat(lerp(g.x+g.w*.55*pull,l.x,fl),lerp(g.R,l.y,fl*fl)-up,lerp(g.z,l.z,ss(.3,1,u)),-g.w*PI/2*fl)}
        if(t>=P.pick&&t<P.on){const u=(t-P.pick)/(P.on-P.pick),a=v3().setFromMatrixPosition(r),c=ss(0,.62,u),e=ss(.55,1,u);off=mat(lerp(a.x,g.x+g.w*.5,c)-g.w*.5*e,a.y+up*c,lerp(a.z,g.z,c),0)}
        if(t>=P.on){W.codes[q]=J.new;W.set[q]=J.old;off=mat(l.x,l.y,l.z,-g.w*PI/2)}else{W.codes[q]=J.old;W.set[q]=J.new}}
      else if(t>50){W.codes[q]=J.new;W.set[q]=J.old;off=mat(l.x,l.y,l.z,-g.w*PI/2)}
      W.own[q]=own;W.off[q]=off});J.gT=t;return[ph,t]};
  const hands=(J,k,dt,snap)=>{const F=J.F,s=J.sv||k.stop,W=karts.tyres.get(k.id),ph=!J.sv&&J.out>0||!s?'out':s.phase,t=ph==='in'?-1:ph==='work'?s.t:99,look=()=>v3(k.x,k.y+.5,k.z),up=karts.K[k.id].up||0;if(!W)return;
    // ---- the four at the wheels
    for(let i=0;i<4;i++){const m=J.c[i],a=m.a,g=Q[i],P=J.P[i],w=g.w,yw=F.yaw-w*PI/2;m.gun=1;
      if(ph==='out'){const d=go(m,at(F,w>0?2.9+(i>1?.5:0):2.6,0,g.z+(g.f?.1:-.1)),yw,dt);relax(a,dt);both(a,null);a.look=J.out<2.5?look:null;m.gunAt=v3(g.x+w*1.05,.05,g.z);m.gunUp=0;continue}
      if(ph==='in'){const n=Math.hypot(k.x-F.m.elements[12],k.z-F.m.elements[14]);go(m,at(F,g.x+w*(w>0||n<2?1.02:1.75),0,g.z+(g.f?-.05:.05)),yw,dt,{rate:9});down(a,n<18?.45:0,n<18?.55:0,dt);if(n<18)hold2(a,F,g,w,.36+g.hw,0);else both(a,null);a.look=look;m.gunAt=null;continue}
      const go_=lerp(P.gun1,P.off,.55),x=g.x+w*.74,tz=t<go_&&t>P.gun1?(g.f?.10:-.10):t>=(J.sv?P.off:go_)&&t<P.on?(g.f?J.sv?1.22:-.28:J.sv?.42:.30)*(1-ss(P.pick,J.sv?lerp(P.pick,P.on,.75):P.on,t)):0,nx=!J.sv&&t>=go_&&t<P.on?1-ss(lerp(P.pick,P.on,.3),P.on,t):0,wc=nx?W.off[i].elements:null,tu=nx?cl(Math.atan2(w*(wc[14]-g.z-tz),w*(x+w*.34-wc[12])),-1.1,1.1)*Math.min(1,nx*1.6):0,d=go(m,at(F,x+w*(.12+.22*nx),0,g.z+tz),yw+tu,dt,{rate:14,max:4,back:true});
      down(a,1.0,.50,dt);const gun=t<P.gun1||t>=P.on&&t<P.T;
      if(t>=P.T&&J.sv){go(m,at(F,g.x+w*1.02,0,g.z+(g.f?-.5:.5)),yw+w*(g.f?-.5:.5),dt);relax(a,dt);both(a,null);a.look=()=>at(F,0,.6,1.4);m.gunAt=v3(g.x+w*1.0,.05,g.z+(g.f?-.1:.1));m.gunUp=0;continue}
      if(t>=P.T){down(a,.12,0,dt);both(a,'_up',(b,h)=>h>0?{p:v3(.30,1.62,.24),curl:.8,el:.3,q:hangq(SK[0],[0,1,.1],[0,0,1]),fq:3}:{p:v3(-.26,.95,.24),curl:.8,el:.3,q:hangq(SK[1],[0,-.3,1],[1,0,0]),fq:3});a.look=t<P.T+.5?()=>at(F,g.x,.3,g.z):look;m.gunAt=null;continue}
      if(gun){const wob=Math.sin(a.t*70)*.004,low=t<P.on?0:1-ss(0,.30,t-P.on);m.gunLow=low;hold2(a,F,g,w,.06+g.hw+wob+low*.20,up-low*(g.R-.16));m.gunAt=null}
      else{const W1=t<(J.sv?P.pick:go_)?W.own[i]:W.off[i],c=W1?v3().setFromMatrixPosition(W1):v3(g.x,g.R,g.z);wheel(a,F,g,w,at(F,c.x,c.y,c.z),W1?new Qt().setFromRotationMatrix(W1):null);m.gunAt=v3(g.x+w*.95,.05,g.z+(g.f?.15:-.12));m.gunUp=t<P.off?1-ss(0,.24,t-P.gun1):0}
      a.look=()=>at(F,g.x,.32,g.z)}};
  const step=(J,k,dt)=>{const q=wheels(J,k,dt);if(!q)return;hands(J,k,dt);const F=J.F,[ph,t]=q,look=()=>v3(k.x,k.y+.5,k.z),last=Math.max(...J.P.map(p=>p.T));
    // ---- the two at the jacks
    for(let i=4;i<6;i++){const m=J.c[i],a=m.a,e=i===4?1:-1,z0=e>0?FRONT+1.04:-BACK-1.02,yw=F.yaw+(e>0?PI:0);
      if(ph==='work'&&t<last+.22){const d=go(m,at(F,0,0,z0+e*.10),yw,dt,{rate:14,max:4.5,back:t>.3});const h_=.92-.40*ss(.15,.5,t)*(1-ss(last,last+.2,t)),th=(.92-h_)*.55,hy=.88*Math.cos(th)-.81*Math.sin(th),hz=.88*Math.sin(th)+.81*Math.cos(th);down(a,.30+(.92-h_)*.9,.06,dt);both(a,'_jack',grab(F,h=>at(F,h*e*-.19,hy,(e>0?FRONT-.10:-BACK+.12)+e*hz),[0,-.35,-.95*e],[0,-.9,-.2*e],{curl:.9,fit:b=>{const z=(e>0?FRONT-.10:-BACK+.12)+e*hz;return SD.tube(b.toLocal(at(F,-.27,hy,z)),b.toLocal(at(F,.27,hy,z)),.020/b.scale)}}));J['jack'+e]=h_;a.look=()=>at(F,.6*e,.4,z0-e*1.4)}
      else{const go1=ph==='in',p=go1?at(F,e>0?1.5:1.9,0,e>0?z0+.7:z0-.3):at(F,2.4,0,e>0?z0+.2:z0-.4);go(m,p,go1?yw:F.yaw-PI/2,dt,{rate:9,max:4});relax(a,dt);both(a,null);J['jack'+e]=0;a.look=J.out<2.5?look:null}}
    // ---- the controller: hand up, and away when all four hands are up and the lane is free
    {const m=J.c[6],a=m.a;m.gun=0;go(m,at(F,2.15,0,FRONT+.25),F.yaw+PI*.86,dt);relax(a,dt);a.look=look;if(ph==='in')both(a,'wave',POSE.wave);else if(ph==='work'){set(a,0,'halt',(b,h)=>({p:v3(h*.20,1.50,.44),curl:.05,el:.3,q:hangq(SK[h>0?0:1],[0,1,.1],[0,0,1]),fq:2.2}));set(a,1,null)}
      else if(J.out<1.4){set(a,1,null);set(a,0,'sweep',(b,h,q)=>{const e=ss(0,.5,q%1.1);return{p:v3(h*lerp(.22,.62,e),1.30,lerp(.45,.05,e)),curl:.08,el:.3,q:hangq(SK[h>0?0:1],[h*.8,.1,.5],[0,.2,-1]),fq:3.4}})}else both(a,null)}
    J.gT=t};
  // the gun: the right hand round its grip, the left one on the handle on top. out: how far its socket is from the middle of the wheel. Measures as in gunG below
  const hold2=(a,F,g,w,out,up)=>{const G=(x,y,z=0)=>at(F,g.x+w*(out+x),g.R+up+y,g.z+w*z),fit=b=>{const k=b.scale,L=(x,y,z)=>b.toLocal(G(x,y,z)),t=(p,q,r)=>SD.tube(L(...p),L(...q),r/k);return SD.any(t([.215,-.05,0],[.215,-.17,0],.022),t([-.02,0,0],[.29,0,0],.046),t([.16,.055,-.045],[.16,.055,.045],.018))};
    both(a,'_gun',grab(F,h=>h<0?G(.228,-.085,-.020):G(.17,.078,.004),h=>h<0?[-w,-.22,w*.10]:[-w*.95,-.20,-w*.25],h=>h<0?[0,0,w]:[0,-1,0],{curl:.9,el:.3,fit}))};
  // a wheel: a palm on each side of the tread. c: its middle, q: how it lies
  const wheel=(a,F,g,w,c,q)=>{const ax=v3(1,0,0);if(q)ax.applyQuaternion(q);ax.applyAxisAngle(v3(0,1,0),F.yaw);const n=v3(0,0,w).applyAxisAngle(v3(0,1,0),F.yaw),fit=b=>{const k=b.scale,o=b.toLocal(c),x=b.toLocal(c.clone().add(ax)).sub(o).normalize();return SD.drum(o,x,g.R/k,g.hw/k,.035)};
    both(a,'_whl',grab(F,h=>c.clone().addScaledVector(n,h*g.R*.97).add(v3(0,g.R*.20,0)),[-w*.95,-.22,0],h=>[0,-.12,-h*w],{curl:.55,el:.5,fit}))};
  // ---------------------------------------------------------------- things in their hands: guns with their hoses, jacks, helmets
  const col=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g.index?g.toNonIndexed():g},cyl=(r,l,x,y,z,ax='x',r2=r)=>{const g=new THREE.CylinderGeometry(r2,r,l,14);if(ax==='x')g.rotateZ(PI/2);if(ax==='z')g.rotateX(PI/2);g.translate(x,y,z);return g},box=(a,b,c,x,y,z)=>{const g=new THREE.BoxGeometry(a,b,c);g.translate(x,y,z);return g};
  const K=[.022,.022,.024],A=[.52,.53,.55],Rd=[.55,.03,.03],Y_=[.75,.42,.03];
  // the gun points along -x, its socket at the origin
  const gunG=mergeGeometries([col(cyl(.032,.10,.05,0,0),A),col(cyl(.050,.17,.17,0,0,'x',.044),Rd),col(cyl(.040,.05,.275,0,0),K),col(box(.035,.15,.05,.215,-.105,0),K),col(cyl(.014,.06,.215,-.20,0,'y'),A),col(box(.05,.03,.11,.16,.055,0),K)]);
  // the jack: the lifting arm at the origin, handle up and away along +z, two wheels
  const bar=(a,b,r)=>{const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r,r,d.length(),10);g.applyQuaternion(new Qt().setFromUnitVectors(v3(0,1,0),d.clone().normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());return g};
  const jackG=mergeGeometries([col(box(.62,.03,.09,0,.10,-.10),K),col(bar(v3(-.24,.09,-.08),v3(-.16,.09,.42),.020),Y_),col(bar(v3(.24,.09,-.08),v3(.16,.09,.42),.020),Y_),col(bar(v3(-.16,.09,.42),v3(-.13,.86,.80),.018),Y_),col(bar(v3(.16,.09,.42),v3(.13,.86,.80),.018),Y_),col(bar(v3(-.27,.88,.81),v3(.27,.88,.81),.020),K),col(cyl(.09,.05,-.24,.09,.40),K),col(cyl(.09,.05,.24,.09,.40),K),col(cyl(.045,.06,-.24,.09,.40),A),col(cyl(.045,.06,.24,.09,.40),A)]);
  const std=(ro,me)=>{const m=new THREE.MeshStandardMaterial({roughness:ro,metalness:me,vertexColors:true});return m};
  const inst=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.count=0;o.visible=false;root.add(o);return o};
  const guns=inst(gunG,std(.42,.35),20),jacks=inst(jackG,std(.45,.25),8);
  const src=karts.S[0].helmet.geometry,sp=src.attributes.position,sn=src.attributes.normal,bb=new THREE.Box3();for(let i=0;i<sp.count;i++)bb.expandByPoint(N0.fromBufferAttribute(sp,i));
  // inside the shell a dark ball: it closes the opening for the visor and the holes at the back
  const mid=bb.getCenter(v3()),sz=bb.getSize(v3()),ball=new THREE.SphereGeometry(.5,28,20);ball.scale(sz.x*.955,sz.y*.93,sz.z*.955);ball.translate(mid.x,mid.y+sz.y*.02,mid.z);const nv=sp.count,nb=ball.attributes.position.count,PA=new Float32Array((nv+nb)*3),NA=new Float32Array((nv+nb)*3),TA=new Float32Array(nv+nb).fill(1);for(let i=0;i<nv;i++){PA.set([sp.getX(i),sp.getY(i),sp.getZ(i)],i*3);NA.set([sn.getX(i),sn.getY(i),sn.getZ(i)],i*3)}PA.set(ball.attributes.position.array,nv*3);NA.set(ball.attributes.normal.array,nv*3);TA.fill(.012,nv);
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.BufferAttribute(PA,3));hg.setAttribute('normal',new THREE.BufferAttribute(NA,3));hg.setAttribute('tone',new THREE.BufferAttribute(TA,1));hg.setIndex([...(src.index?src.index.array:Array.from({length:nv},(_,i)=>i)),...Array.from(ball.index.array,i=>i+nv)]);
  const hm=new THREE.MeshStandardNodeMaterial({roughness:.24});const p=positionGeometry;hm.roughnessNode=float(.18);hm.colorNode=vec3(attribute('tone','float'));const hel=inst(hg,hm,28);hel.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(28*3).fill(1),3);
  const N=new M4(),q1=new Qt(),q2=new Qt(),Yx=v3(0,1,0),c3=new THREE.Color();
  return{begin,step,wheels,hands,Q,reset(){for(const o of[guns,jacks,hel]){o.count=0;o.visible=false}},
    props(jobs,men){let g=0,j=0,h=0;for(const J of jobs.values()){if(J.kind!=='tyres'&&J.kind!=='bay')continue;const F=J.F;
        if(J.kind==='tyres'||J.guns)for(let i=0;i<4;i++){const m=J.c[i],a=m.a,G=Q[i];if(g>=20)break;q1.setFromAxisAngle(Yx,F.yaw+(G.w<0?PI:0));let P;
          if(m.gunAt){const u=m.gunUp||0;P=at(F,m.gunAt.x,.07,m.gunAt.z);q1.multiply(q2.setFromAxisAngle(v3(1,0,0),PI/2*(1-u)));if(u>0)P.lerp(at(F,G.x+G.w*(.06+G.hw+.25*(1-u)),G.R+(karts.K[J.id].up||0),G.z),u)}
          else if(a.on&&a.mode[1]?.name==='_gun'||a.mode[0]?.name==='_gun'){const t=J.gT,far=t<0?.30:0,l=t>0&&m.gunLow||0;P=at(F,G.x+G.w*(.06+G.hw+far+l*.20),G.R+(karts.K[J.id].up||0)-l*(G.R-.16),G.z)}
          else if(a.on&&a.arm[0].palm){P=a.toWorld(a.arm[0].palm).sub(v3(.16,.075,0).applyQuaternion(q1))}else continue;
          guns.setMatrixAt(g++,N.compose(P,q1,ONE))}
        for(const e of[1,-1]){if(j>=8)break;const w=J['jack'+e],A=J['put'+e],z=e>0?FRONT-.10:-BACK+.12;q1.setFromAxisAngle(Yx,F.yaw+(e>0?0:PI));let P=at(F,0,0,z);if(A){P=A.p;q1.setFromAxisAngle(Yx,A.yaw).multiply(q2.setFromAxisAngle(v3(1,0,0),(.92-(w||.92))*.55))}else if(!w)P=at(F,1.9,0,e>0?FRONT+.9:-BACK-1.0);else q1.multiply(q2.setFromAxisAngle(v3(1,0,0),(.92-w)*.55));jacks.setMatrixAt(j++,N.compose(P,q1,ONE))}}
      for(const m of men){const a=m.a;if(!m.used||!m.helm||!a.on||!a.headLocal||h>=28)continue;q1.setFromAxisAngle(Yx,a.yaw).multiply(a.headQ);hel.setMatrixAt(h,N.compose(a.toWorld(a.headLocal),q1,v3(1,1,1).multiplyScalar(1)));hel.instanceColor.setXYZ(h,...c3.set(m.a.o?.top||'#ddd').toArray());h++}
      for(const[o,n]of[[guns,g],[jacks,j],[hel,h]]){o.count=n;o.visible=n>0;if(n)o.instanceMatrix.needsUpdate=true}if(h)hel.instanceColor.needsUpdate=true},
    warm(on){for(const o of[guns,jacks,hel]){o.visible=on;o.count=on?1:0}}}}
