// The people closest to a paddock camera: the bodies and faces of the podium (Crew in js/ceremony.js) take the place of the baked figures of js/crowd.js.
// One crew of N, instanced. A figure is folded away only when its double is ready to be drawn, and comes back when the camera has gone.
import * as THREE from 'three/webgpu';
import {Crew,loadBody,SK,POSE,hangq} from '../ceremony.js';import {Man} from '../marshals.js';import {U} from '../world.js';
const N=6,NEAR=12.5,OFF=16.5,V=THREE.Vector3,v3=(x=0,y=0,z=0)=>new V(x,y,z),jj=s=>SK[s>0?0:1],cl=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI));
const CAPS=new Set(['cap','shade','team','capl','ears','bucket']),NAT=['FRA','GBR','DEU','ITA','ESP','BEL','NLD','POL','SEN','BRA','IND','JPN'],LAST=['Marlow','Okafor','Lindqvist','Tavares','Brandt','Novak','Ferro','Quinn'];
// arms: points in body space (x left, y up, z ahead), f where the fingers point, p which way the palm looks
const arm=(p,f,q,o={})=>(a,s,t)=>{const P=p(s,t,a);return{p:v3(...P),q:hangq(jj(s),f(s,t),q(s,t)),curl:.4,el:.3,fq:2,...o}};
const A={
  crossL:arm((s,t)=>[-s*.105,1.175+.004*Math.sin(t*1.7),.205],s=>[-s,.22,-.18],()=>[0,-.15,-1],{curl:.35,el:.42}),crossR:arm((s,t)=>[-s*.085,1.125+.004*Math.sin(t*1.7),.180],s=>[-s,.10,-.10],()=>[0,.1,-1],{curl:.5,el:.40}),
  pocket:arm(s=>[s*.188,.955,.085],s=>[-s*.22,-.95,.20],s=>[-s*.9,0,-.35],{curl:.55,el:.55}),
  cup:arm((s,t,a)=>{const u=Math.max(0,Math.sin(t*.42+a.seed)-.86)/.14,e=u*u*(3-2*u);return[s*(.15-.09*e),1.13+.30*e,.285-.07*e]},s=>[-s*.60,.20,.75],s=>[-s*.75,.1,-.45],{curl:.72,thumb:.55,el:.22}),
  point:arm((s,t)=>[s*.22,1.36+.012*Math.sin(t*2.1),.50],s=>[s*.10,.10,1],s=>[-s*.5,-.8,0],{curl:.22,thumb:.3,el:.3}),
  talk:arm((s,t,a)=>{const e=.5+.5*Math.sin(t*.55+a.seed*3);return[s*(.17+.05*Math.sin(t*2.1+a.seed)),1.02+.13*e+.03*Math.sin(t*3.7),.25+.05*e]},(s,t)=>[-s*.25,.25+.2*Math.sin(t*2.3),1],s=>[-s*.75,.65,0],{curl:.28,thumb:.25,el:.22,fq:1.8}),
  chin:arm(s=>[s*.045,1.385,.150],s=>[-s*.35,.92,.05],()=>[0,.1,-1],{curl:.70,thumb:.3,el:.25}),under:arm(s=>[-s*.115,1.130,.195],s=>[-s,.12,-.1],()=>[0,.35,-1],{curl:.4,el:.35}),
  photo:arm((s,t)=>[s*.062,1.455+.004*Math.sin(t*1.3),.345],s=>[-s*.28,.90,.30],s=>[-s,0,-.1],{curl:.55,thumb:.6,el:.35}),
  board:arm(()=>[.135,1.10,.225],()=>[-.75,.05,.65],()=>[-.1,1,-.2],{curl:.5,thumb:.7,el:.25}),write:arm((s,t)=>[-.035+.028*Math.sin(t*2.7),1.185,.265+.012*Math.sin(t*9)],()=>[.55,-.45,.7],()=>[.35,-.8,-.1],{curl:.72,thumb:.8,el:.35}),
  rail:arm(s=>[s*.235,1.015,.385],s=>[-s*.12,-.10,1],()=>[0,-1,.05],{curl:.75,thumb:.6,el:.35,fq:4})};
export async function cast({scene,W,h,walkers}){const cr=W.crowd;if(!cr?.folk)return null;const root=new THREE.Group();root.name='cast';scene.add(root);const B=await loadBody(),crew=new Crew(B,root,N);crew.load();
  const S={h:(x,z)=>h(x,z),walls:[]},men=Array.from({length:N},(_,i)=>{const m=new Man(S,crew.add({seed:i*31+7,cap:true,scale:1}));m.n=i;return m}),meshes=()=>[...crew.parts,...crew.heads.parts];
  // things in the hands
  const prop=(g,col,ro)=>{const m=new THREE.MeshStandardNodeMaterial({color:col,roughness:ro}),o=new THREE.InstancedMesh(g,m,N);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.frustumCulled=false;o.receiveShadow=true;o.visible=false;o.count=0;root.add(o);return o};
  const cupG=new THREE.LatheGeometry([[0,-.045],[.027,-.045],[.036,.048],[.038,.050],[.038,.056],[.030,.060],[0,.060]].map(p=>new THREE.Vector2(...p)),16),cups=prop(cupG,0xe9e2d4,.6),phones=prop(new THREE.BoxGeometry(.074,.152,.009),0x0d0e10,.18),clips=prop(new THREE.BoxGeometry(.225,.012,.315),0x6d4a2c,.6),papers=prop(new THREE.BoxGeometry(.205,.004,.285),0xeceae2,.7);
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),one=v3(1,1,1),fr=new THREE.Frustum(),PM=new THREE.Matrix4(),sph=new THREE.Sphere(v3(),1.1),eye=v3(),was=v3(0,-999,0);let live=0,tick=0,primed=false;
  const wp={};for(const w of walkers)for(const p of w.s.userData.folk||[])p.group=w;
  const where=(p,o=wp)=>{const w=p.group;if(!w){o.x=p.x;o.z=p.z;o.r=p.r;o.v=0;return o}const c=Math.cos(w.r||0),s=Math.sin(w.r||0);o.x=w.g.position.x+c*p.x+s*p.z;o.z=w.g.position.z-s*p.x+c*p.z;o.r=(w.r||0)+p.r;o.v=w.v;return o};
  const ok=p=>!p.dead&&!/^sit/.test(p.k)&&!p.marshal&&p.k!=='flag',C=c=>new THREE.Color(c[0],c[1],c[2]),id=p=>p.uid??=Math.round(p.ph*99991)+1;
  const looks=p=>{const n=id(p),kid=p.kid,o={seed:n,scale:p.s*(p.girl&&!kid?.985:1),age:kid?9+n%3:p.old?61+n%9:22+n%26,girl:p.girl,nation:NAT[n%NAT.length],cap:CAPS.has(p.hd)};
    if(p.suit)return{...o,drv:{uid:'guest'+n,first:p.girl?'Emma':'Luca',last:LAST[n%LAST.length],num:n%89+2,art:n%24,nation:o.nation,age:15+n%6,sex:p.girl?'f':'m'}};
    const dark=c=>c[0]+c[1]+c[2]<.25;return{...o,top:C(p.top),leg:C(p.leg),accent:p.crew!=null?C(p.cap):dark(p.top)?C([.30,.31,.32]):C(p.top.map(v=>v*.55)),capA:C(p.cap),capB:C(p.cap.map(v=>v*.6)),badge:p.crew!=null?'CREW':null,gloves:p.crew!=null&&p.hand?1:0}};
  const poses=(m,p)=>{const a=m.a,b=p.m<0?1:0,md={},set=(q,n)=>{md[q]={name:n,f:A[n]||POSE[n],t0:a.t}},k=p.k;m.prop=null;
    if(p.walk){if(k==='rail'){set(0,'rail');set(1,'rail')}else if(k==='drink'){set(b,'cup');m.prop=['cup',b]}}
    else if(k==='cross'||k==='clap'){set(b,'crossL');set(1-b,'crossR')}else if(k==='hips'){set(0,'hips');if(id(p)%2)set(1,'hips');else set(1,'talk')}else if(k==='pocket'){set(0,'pocket');set(1,id(p)%3?'pocket':'talk')}
    else if(k==='drink'){set(b,'cup');m.prop=['cup',b];if(id(p)%2)set(1-b,'pocket')}else if(k==='point'){set(b,'point');if(id(p)%2)set(1-b,'hips')}else if(k==='chin'){set(b,'chin');set(1-b,'under')}else if(k==='photo'){set(0,'photo');set(1,'photo');m.prop=['phone',b]}
    else if(k==='clip'){set(0,'board');set(1,'write');m.prop=['clip',0]}else if(k==='wave'||k==='cheer')set(b,'wave');else if(k==='rail'){set(0,'rail');set(1,'rail')}
    else{const n=id(p)%5;if(n===0){set(0,'behind');set(1,'behind')}else if(n<3)set(b,'talk');else if(n===3)set(b,'pocket')}
    a.mode=md};
  // whom somebody talks to: the others of the group
  const mates=p=>p.mates??=cr.folk.filter(q=>q!==p&&q.group===p.group&&Math.hypot(q.x-p.x,q.z-p.z)<2.1&&!q.dead);
  const enter=(m,p)=>{const a=m.a,o=where(p);a.ground=p.group?S.h:()=>p.y;m.put(o.x,o.z,o.r);a.scale=m.o.scale;a.hs=(p.kid?.90:1)/a.scale;poses(m,p);a.busy=p.k==='clip'||p.k==='photo';const f=mates(p);if(f.length&&!p.walk){m.turn=0;m.who=f[0];const g=wp;a.look=()=>{const q=where(m.who,g);return v3(q.x,a.root.y+1.52*(m.who.s||1),q.z)}}else a.look=null;a.fresh=1;cr.fold(p,true);m.in=true;for(let i=0;i<4;i++)a.update(.03);a.on=true};
  const leave=m=>{if(m.p)cr.fold(m.p,false);m.p=null;m.in=false;m.prop=null;m.free()};
  const pads=[[-31,-100.2],[-22,-101.2],[84.6,-88.4],[74,-88.1],[-41,-101.6],[13,-99.2],[24,-100.6]];
  const put=(o,f)=>{let c=0;for(const m of men)if(m.in&&m.shown&&f(m,M)){o.setMatrixAt(c++,M)}o.count=c;o.visible=c>0;if(c)o.instanceMatrix.needsUpdate=true};
  return{men,crew,root,get tris(){return live},
    update(dt,cam,warm){if(warm){for(const p of meshes()){p.m.visible=true;p.g.instanceCount=1}for(const o of[cups,phones,clips,papers]){o.visible=true;o.count=1;o.setMatrixAt(0,M.makeScale(0,0,0))}this.w=1;return}
      if(this.w){this.w=0;for(const p of meshes()){p.m.visible=false;p.g.instanceCount=0}for(const o of[cups,phones,clips,papers]){o.visible=false;o.count=0}}
      eye.copy(cam.position);const inside=Math.abs(eye.x)<112&&eye.z<-66&&eye.z>-126&&eye.y<h(eye.x,eye.z)+3.2,cut=eye.distanceTo(was)>3;was.copy(eye);
      if(!inside){if(men.some(m=>m.p)){men.forEach(leave);for(const p of meshes())p.m.visible=false;for(const o of[cups,phones,clips,papers])o.visible=false}
        // while nobody needs them, work out the faces of those who stand near the fixed cameras
        if(!primed&&(tick++&3)===0){if(crew.heads.ready){primed=true;const l=[],f=cr.folk.filter(ok);for(const[x,z]of pads){const n=f.filter(p=>!p.group).map(p=>[Math.hypot(p.x-x,p.z-z),p]).filter(e=>e[0]<NEAR).sort((a,b)=>a[0]-b[0]).slice(0,N);for(const e of n)if(!l.includes(e[1]))l.push(e[1])}crew.soon_=l.slice(0,36).map(p=>crew.geneOf(looks(p)))}else crew.heads_()}else if(primed&&crew.soon_?.length&&(tick++&15)===0)crew.heads_();return}
      const zoom=Math.tan(cam.fov*Math.PI/360),z_=Math.min(1.25,zoom/.42);PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(PM,cam.coordinateSystem);
      const see=(x,y,z)=>{sph.center.set(x,y+.9,z);return fr.intersectsSphere(sph)};
      if(cut||(tick++&7)===0){const L=[];for(const p of cr.folk){if(!p.group&&(Math.abs(p.x-eye.x)>18||Math.abs(p.z-eye.z)>18)||!ok(p))continue;const o=where(p),d=Math.hypot(o.x-eye.x,o.z-eye.z)*z_;if(d>OFF)continue;const y=p.group?h(o.x,o.z):p.y,v=see(o.x,y,o.z),mine=men.some(m=>m.p===p);if(d>NEAR&&!mine||!v&&!mine)continue;L.push([d+(v?0:9)-(mine?2.2:0),p])}
        L.sort((a,b)=>a[0]-b[0]);const want=L.slice(0,N).map(e=>e[1]);for(const m of men)if(m.p&&!want.includes(m.p))leave(m);
        for(const p of want)if(!men.some(m=>m.p===p)){const m=men.find(m=>!m.p);if(!m)break;m.p=p;m.used=p;m.o=looks(p);m.a.scale=m.o.scale;crew.dress(m.a,m.o);m.a.on=false}
        if(cut&&crew.heads.ready)for(let i=0;i<N&&crew.todo.length;i++)crew.heads_()}
      if(!men.some(m=>m.p)){if(!crew.heads.ready&&(tick&3)===0)crew.heads_();for(const p of meshes())p.m.visible=false;for(const o of[cups,phones,clips,papers])o.visible=false;live=0;return}
      for(const m of men){const p=m.p;if(!p)continue;if(p.dead){leave(m);continue}if(!m.in){if(crew.heads.ready&&crew.heads.g[m.a.i])enter(m,p);continue}
        const o=where(p);if(p.group){m.follow(o.x,o.z,o.r,o.v,dt,2.4,9,false);}else{const ty=p.r;m.follow(p.x,p.z,ty,0,dt,1,6,false);m.turn=(m.turn||0)-dt;const f=mates(p);if(f.length&&m.turn<0){m.turn=2+m.a.R()*5;m.who=f[Math.floor(m.a.R()*f.length)]}m.a.twist=Math.sin(m.a.t*.31+m.a.seed)*.10}
        m.shown=see(m.x,m.a.root?m.a.root.y:p.y,m.z)}
      for(const m of men)m.a.on=!!m.in;crew.update(Math.min(Math.max(dt,0),.1));live=crew.list(eye,zoom,2,a=>men[a.i].shown?0:1);
      const hand=(m,q)=>m.a.toWorld(m.a.arm[q].palm);
      put(cups,(m,M)=>{if(m.prop?.[0]!=='cup'||!m.a.arm[m.prop[1]].palm)return false;const w=hand(m,m.prop[1]),t=m.a.arm[m.prop[1]].p?.p.y||1.1;M.compose(w,Q.setFromEuler(E.set(-cl((t-1.2)*2.6,0,.75),m.a.yaw,0)),one);return true});
      put(phones,(m,M)=>{if(m.prop?.[0]!=='phone'||!m.a.arm[0].palm)return false;const w=hand(m,0).lerp(hand(m,1),.5);w.y+=.035;M.compose(w,Q.setFromEuler(E.set(-.12,m.a.yaw,Math.PI/2)),one);return true});
      const clip=up=>(m,M)=>{if(m.prop?.[0]!=='clip'||!m.a.arm[0].palm)return false;const w=hand(m,0),s=Math.sin(m.a.yaw),c=Math.cos(m.a.yaw);w.x+=-c*.09+s*.03;w.z+=s*.09+c*.03;w.y+=.018+up;M.compose(w,Q.setFromEuler(E.set(-.42,m.a.yaw,0)),one);return true};put(clips,clip(0));put(papers,clip(.009))}}}
