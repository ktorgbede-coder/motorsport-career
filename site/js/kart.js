// Draws up to 36 karts and their drivers. Hard parts are instanced; bodywork, suit and helmet carry each driver's own colours.
import * as THREE from 'three/webgpu';
import {textureLoad,ivec2,int,attribute,texture,uniform,vec2,vec3,vec4,float,mix,smoothstep,step,positionLocal,positionWorld,positionGeometry,normalLocal,normalGeometry,positionPrevious,Fn,varying,normalWorld,mx_noise_float,mx_fractal_noise_float,abs,sin,cos,dot,max,min,fract,floor,transformNormalToView,normalize,uv,cross,dFdx,dFdy,positionView,normalView,bumpMap,varyingProperty,fwidth} from 'three/tsl';
import {canvas,U} from './world.js';import {CK} from './carclass.js';import {GEARS} from './physics.js';import * as LV from './livery.js';export {kartColours} from './livery.js';const {kartColours}=LV;import {Rig,CarRig,Strips,seat,BONES,SW,SA} from './driver.js';import {NatCars,specOf} from './natcar.js';
import {positionViewDirection,length,pow} from 'three/tsl';
import {MAP,paint,paintSteps,lookOf} from './helmets.js';
import {normalMap,sqrt} from 'three/tsl';
import {Body,WALLD} from './physics.js';
import {CS} from './carclass.js';
// ---- from here: wreck.js, with names of its own
const {Wrecks,KartWrecks}=(()=>{
// Broken cars: what hangs off them, what flies away, sparks, shreds of rubber. Only looks; what the damage costs is in race.js (hurtCar, fix).
// A part that comes off is the car's own part: its bone gets a place in the world instead of one on the car (NatCars.set takes a Matrix4 per part), so nothing new is drawn.


const V=THREE.Vector3,M4=THREE.Matrix4,Q4=THREE.Quaternion,cl=(x,a,b)=>x<a?a:x>b?b:x,R=Math.random,UP=new V(0,1,0),MAX=14;
const RIM={nat:.18,reg:.18,pro:.18,cha:.25,gp:.25}[CK]||.18;
class Wrecks{
  constructor(nat,kit){this.nat=nat;this.kit=kit;this.by=new Map();this.pieces=[];this.fx=null;this.probe=new Body();
    // middle and half size of every part, from the simple body
    const B=this.box={},add=(g,bones)=>{const p=g.attributes.position.array,u=g.attributes.ub.array;for(let i=0;i<p.length/3;i++){const n=bones[Math.round(u[i*4+2])],b=B[n]||(B[n]=[[9,9,9],[-9,-9,-9]]);for(let a=0;a<3;a++){const x=p[i*3+a];if(x<b[0][a])b[0][a]=x;if(x>b[1][a])b[1][a]=x}}},L=kit.lod[1]||kit.lod[0];add(L.paint,nat.bones);add(L.hard,nat.bones)}
  reset(){this.by.clear();this.pieces.length=0}
  span(names){const lo=[9,9,9],hi=[-9,-9,-9];for(const n of names){const b=this.box[n];if(b)for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],b[0][a]);hi[a]=Math.max(hi[a],b[1][a])}}return{c:new V((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2),h:new V((hi[0]-lo[0])/2,(hi[1]-lo[1])/2,(hi[2]-lo[2])/2)}}
  // names: the parts that leave together. W: where the car is
  throwOff(s,k,key,names,W,out,o={}){const{c,h}=o.c?o:this.span(names),p=c.clone().applyMatrix4(o.at?W.clone().multiply(o.at):W),q=new Q4().setFromRotationMatrix(W);if(o.at)q.multiply(new Q4().setFromRotationMatrix(o.at));if(o.at&&o.wheel)p.setFromMatrixPosition(W.clone().multiply(o.at));
    const sy=Math.sin(k.yaw),cy=Math.cos(k.yaw),v=k.v,x=out*(1+R()*2.5),z={key,k:k.id,names,c,h,p,q,wheel:!!o.wheel,r:o.r||0,v:new V(sy*v*(.72+R()*.2)+cy*x,o.up??1.2+R()*2.2+Math.min(3,v*.03),cy*v*(.72+R()*.2)-sy*x),w:new V(R()-.5,R()-.5,R()-.5).multiplyScalar(o.wheel?2:14),y:k.y,still:false,age:0,d:k.b?.dist??0,spin:o.wheel?v/(o.r||.3):0};
    if(o.wheel)z.w.set(0,0,0);if(!o.wheel)z.w.x-=6*Math.sign(v);s.off.set(key,z);this.pieces.push(z);if(this.pieces.length>MAX){const a=this.pieces.find(q=>q.still)||this.pieces[0];this.drop(a)}return z}
  drop(a){const i=this.pieces.indexOf(a);if(i>=0)this.pieces.splice(i,1);const s=this.by.get(a.k);if(s?.off.get(a.key)===a)s.off.set(a.key,null)}   // null: off the car and no longer on the road either
  ground(z){const b=this.probe;b.x=z.p.x;b.z=z.p.z;b.dist=z.d;b.locate();z.d=b.dist;let y=b.y0;if(Math.abs(b.d)>6&&this.land){const l=this.land(z.p.x,z.p.z);if(Math.abs(l-y)<3)y=l}z.y=y;
    const w=WALLD[b.d>0?0:1][b.fi]+((this.wid||CS.wid)/2)-.25,over=Math.abs(b.d)-w;if(over>0){const n=b.d>0?-1:1,nx=b.tz*n,nz=-b.tx*n,vn=z.v.x*nx+z.v.z*nz;z.p.x+=nx*over;z.p.z+=nz*over;if(vn<0){z.v.x-=nx*vn*1.4;z.v.z-=nz*vn*1.4;z.v.multiplyScalar(.6)}}}
  // where a piece ends up is the race's business (race.debris): there it slides, tumbling on the way; a marshal carries it from there (js/marshals.js)
  move(z,dt){const d=z.deb??=this.race?.karts?.[0]?this.race.debris?.find(d=>d.kart===z.k&&d.key===z.key&&!d.seen):null;if(!d)return this.fall(z,dt);if(d.st==='held'||d.st==='home'||!(dt>0)){z.age+=d.st==='home'?dt:0;return}
    if(z.n!==d.n||!d.seen){d.seen=1;if(z.n!==undefined&&z.n!==d.n){z.v.y=.8+R()*1.3;z.w.set(R()-.5,R()-.5,R()-.5).multiplyScalar(z.wheel?0:9);z.down=1}z.n=d.n;z.a0=[z.p.x,z.p.z];z.tt=0;z.still=false}
    z.tt+=dt;const u=cl(z.tt/d.T,0,1),e=1-(1-u)**3,g=3*(1-u)**2/d.T,X=z.a0[0]+(d.x-z.a0[0])*e,Z=z.a0[1]+(d.z-z.a0[1])*e;if(!z.still){z.v.x=(d.x-z.a0[0])*g;z.v.z=(d.z-z.a0[1])*g}this.fall(z,dt);z.age=0;if(!z.still||u<1){z.p.x=X;z.p.z=Z;if(u<1)z.still=false}}
  // off the road for good? A piece that waits for the marshals stays
  tidy(z,far){const d=z.deb;if(d?d.st==='gone'?far>60||z.age>6||d.st!=='home'&&!this.by.get(z.k):d.st==='home'&&(z.age>40||z.age>8&&far>60):z.still&&(z.age>90||z.age>25&&far>120))this.drop(z);else if(d?.st==='gone')z.age+=.02}
  fall(z,dt){z.age+=dt;if(z.still)return;this.ground(z);const e=this.e_??=new M4(),q=z.q;z.v.y-=9.81*dt;z.p.addScaledVector(z.v,dt);
    if(z.wheel){ // a wheel rolls a long way, wobbles, and falls on its side
      const sp=Math.hypot(z.v.x,z.v.z),ax=new V(1,0,0).applyQuaternion(q),lie=Math.abs(ax.y),foot=z.r*Math.sqrt(Math.max(0,1-lie*lie))+.14*lie,fall=sp<2.2||z.age>14||z.down;
      if(z.p.y<z.y+foot){z.p.y=z.y+foot;if(z.v.y<0)z.v.y=z.v.y<-.8?-z.v.y*.5:0;const f=Math.exp(-dt*(fall?2.4:Math.abs(z.p.y-z.y)>1?0:.22+.05*z.age));z.v.x*=f;z.v.z*=f}
      z.spin+=(sp/z.r-z.spin)*Math.min(1,dt*3);q.premultiply(new Q4().setFromAxisAngle(ax,z.spin*dt*(z.sg||1)));
      const d=new V(z.v.z,0,-z.v.x);if(!fall&&sp>1){d.normalize();if(d.dot(ax)<0)d.negate();z.sg=new V().crossVectors(ax,UP).dot(z.v)>0?-1:1;q.premultiply(new Q4().slerp(new Q4().setFromUnitVectors(ax,d),Math.min(1,dt*4)))}
      else{const t=new V(0,ax.y<0?-1:1,0);q.premultiply(new Q4().slerp(new Q4().setFromUnitVectors(ax,t),Math.min(1,dt*2.6)));if(sp<.06&&lie>.995){z.still=true}}q.normalize();return}
    const w=z.w.length();if(w>.01)q.premultiply(new Q4().setFromAxisAngle(new V().copy(z.w).divideScalar(w),w*dt)).normalize();const m=e.makeRotationFromQuaternion(q).elements,low=Math.abs(m[1])*z.h.x+Math.abs(m[5])*z.h.y+Math.abs(m[9])*z.h.z;
    z.v.multiplyScalar(Math.exp(-dt*.35));                                                                                                             // light and wide: the air slows it
    if(z.p.y<z.y+low){z.p.y=z.y+low;const sp=Math.hypot(z.v.x,z.v.z);if(sp>7&&this.fx&&R()<dt*40)this.fx.sparks(z.p.x,z.y+.02,z.p.z,z.v.x*.8,z.v.z*.8,2);z.v.y=z.v.y<-.7?-z.v.y*.34:0;const f=Math.exp(-dt*(z.v.y?3:2.1));z.v.x*=f;z.v.z*=f;z.w.multiplyScalar(Math.exp(-dt*(z.v.y?3:9)));
      if(!z.v.y){const a=new V(0,1,0).applyQuaternion(q),t=new V(0,a.y<0?-1:1,0);q.premultiply(new Q4().slerp(new Q4().setFromUnitVectors(a,t),Math.min(1,dt*7))).normalize();if(sp<.05&&Math.abs(a.y)>.999)z.still=true}}}
  world(z,Wi){const T=new M4().makeTranslation(-z.c.x,-z.c.y,-z.c.z);return Wi.clone().multiply(new M4().compose(z.p,z.q,new V(1,1,1))).multiply(T)}
  turn(p,...r){return new M4().makeTranslation(p.x,p.y,p.z).multiply(new M4().makeRotationFromEuler(new THREE.Euler(...r,'YXZ'))).multiply(new M4().makeTranslation(-p.x,-p.y,-p.z))}
  // what the picture of this car needs: {damage, wheels:[{off,bust,toe,cam,drop}], flat:[4], scuff:[4], loose:[places]} or null for a car in one piece
  car(k,race,dt,pose){this.race=race;const D=k.dmg;if(!D?.susp||race.parked&&!D.noseOff)return null;let s=this.by.get(k.id);const hit=D.noseOff||D.rw||D.cone||D.left>.02||D.right>.02||D.nose>.02||D.rear>.02||D.susp.some(x=>x>.01)||D.lost.some(x=>x)||D.punc.some(x=>x);
    if(!hit){if(s){for(const z of[...s.off.values()])if(z)this.drop(z);this.by.delete(k.id)}return null}if(!s)this.by.set(k.id,s={off:new Map(),t:0,hang:0,fresh:true,age:{}});s.t+=dt;
    const old=s.fresh&&(!dt||race.t-(k.hitAt??race.t)>3);s.fresh=false;
    const W=new M4().compose(new V(pose.x,pose.y,pose.z),new Q4().setFromEuler(new THREE.Euler(-(pose.pitch||0),pose.yaw,pose.roll||0,'YXZ')),new V(1,1,1)),Wi=W.clone().invert(),dm={},wheels=[{},{},{},{}],flat=[9,9,9,9],loose=[],v=Math.abs(k.v),sd=D.side||1,sh=f=>Math.sin(s.t*f+k.id)*Math.min(1,v/40),sy=Math.sin(k.yaw),cy=Math.cos(k.yaw);
    const fly=(key,names,out,o)=>{if(!s.off.has(key)){if(old&&!k.deb?.get(key)||k.y<-50)s.off.set(key,null);else this.throwOff(s,k,key,names,W,out,o)}const z=s.off.get(key);const m=z?this.world(z,Wi):1;if(z)loose.push(z.p);for(const n of names)dm[n]=m},back=key=>{const z=s.off.get(key);if(z)this.drop(z);s.off.delete(key)},scrape=(x,z,n)=>{if(this.fx&&v>9&&dt>0&&R()<dt*n&&!k.b?.grass?.[0])this.fx.sparks(k.x+cy*x+sy*z,k.y+.02,k.z-sy*x+cy*z,sy*k.v*.82,cy*k.v*.82,2+(R()*4|0))};
    const at=this.eye,dist2=q=>at?Math.hypot(q.x-at.x,q.z-at.z):0,fl=sd>0?'fwL':'fwR',fo=sd>0?'fwR':'fwL',fd='fd'+fl[2],fm='fm'+fl[2],ob='fd'+fo[2],om='fm'+fo[2],FB=this.box.fwing,tip=FB?FB[1][0]:.8,fz=FB?(FB[0][2]+FB[1][2])/2:CS.wb+.9;
    // front wing: one side breaks (the flaps go at once or hang for a while, the main plane droops and scrapes), then all of it goes
    if(D.noseOff===1){s.hang+=v>18?dt:0;const long=(k.id*7+(race.seed|0))%3?4+((k.id*13)%7):0,a=-sd*(.075+.02*sh(31));dm.fwing=this.turn(new V(-sd*.1,.16,fz),.03*sh(23),0,a);dm[fo]=dm.fwing;if(race.debris&&race.litOn?!k.deb?.has('flap'):s.hang<long){const m=this.turn(new V(sd*.2,.16,fz),.16+.10*sh(27),-sd*(.20+.05*sh(19)),-sd*(.16+.05*sh(33)));dm[fl]=dm.fwing.clone().multiply(m)}else fly('flap',[fl],sd);scrape(sd*tip*.94,fz,34)}
    else if(D.noseOff===2){if(!s.off.has('flap')||!s.off.get('flap')){if(s.off.has('flap')&&s.off.get('flap')===null){dm[fl]=1;fly('wing',['fwing',fo],sd)}else fly('wing',['fwing',fl,fo],sd)}else{fly('flap',[fl],sd);fly('wing',['fwing',fo],sd)}}
    else{back('flap');back('wing');s.hang=0}
    if(D.cone)fly('cone',['nose'],-sd*.6);else back('cone');
    if(D.rw===1)dm.rwing=this.turn(new V(0,.34,-.5),.10+.03*sh(21),0,(k.id%2?-1:1)*(.17+.03*sh(26)));else if(D.rw===2)fly('rear',['rwing'],k.id%2?1:-1,{up:2.5+R()*2});else back('rear');
    // wheels: bent, hanging from their cables, or gone
    for(let w=0;w<4;w++){const r=w<2?CS.rf||.3:CS.rr||.3,L=w%2?-1:1,g=this.hub(w);
      if(D.lost[w]){const o=wheels[w];o.bust=1+((k.id+w)%3);if(!s.at?.[w]){(s.at??=[])[w]=this.dangle(w,g,r,L,k)}
        if(D.lost[w]===2){const key='w'+w;if(!s.off.has(key)){if(old&&!k.deb?.get(key))s.off.set(key,null);else this.throwOff(s,k,key,[],W,L,{wheel:1,r,c:new V(),h:new V(.15,r,r),at:new M4().makeTranslation(g.x,g.y,g.z),up:1.5+R()*2})}const z=s.off.get(key);o.off=z?Wi.clone().multiply(new M4().compose(z.p,z.q,new V(1,1,1))):new M4().makeScale(0,0,0);if(z)loose.push(z.p)}
        else{const j=v>1?.02*Math.sin(s.t*29+w):0;o.off=s.at[w].clone();o.off.elements[13]+=Math.abs(j)}
        scrape(L*(w<2?CS.tf:CS.tr)/2,g.z,60)}
      else{back('w'+w);if(s.at)s.at[w]=null;const u=D.susp[w];if(u>.01){wheels[w].toe=(w<2?-L:L)*u*.20;wheels[w].cam=L*u*.17}}
      const p=D.punc[w];if(p>.02&&!D.lost[w]){const sq=Math.min((r-RIM)*.74,.012+.072*cl((p-.05)/.95,0,1)*(r/.3)),x=D.shred[w];wheels[w].drop=Math.max(0,sq-.040*p*p-.008)+(x>.55?r-RIM-.002-sq-.02:0);flat[w]=x>.55?-(RIM+.002):r-sq;if(p>.9&&v>10&&dt>0&&this.fx&&dist2(k)<160){const lx=L*(w<2?CS.tf:CS.tr)/2,X=k.x+cy*lx+sy*g.z,Z=k.z-sy*lx+cy*g.z;if(R()<dt*(x>.2?26:12))this.fx.born(X,k.y+.06,Z,sy*k.v*.5+(R()-.5),.5+R(),cy*k.v*.5+(R()-.5),.22,1.5,.9,[.42,.42,.43],.20,2.6,0);if(x>.06&&x<.9&&R()<dt*9)this.toss?.(X,k.y+.2,Z,sy*k.v*.55+(R()-.5)*5,1.5+R()*3.5,cy*k.v*.55+(R()-.5)*5);if(x>.55)scrape(lx,g.z,70)}}}
    return{damage:dm,wheels,flat,scuff:[D.left,D.right,Math.max(D.nose*.8,D.cone),D.rear].map(x=>cl(x*1.15,0,1)),loose}}
  hub(w){const J=this.kit.joints[['F_upL','F_upR','R_upL','R_upR'][w]],c=J?.c||[0,.3,0];return new V(...c)}
  // a broken wheel leans against the car on its two cables
  dangle(w,g,r,L,k){const h=(k.id*.37+w*.21)%1,front=w<2,lean=L*(.55+.35*h),q=new Q4().setFromEuler(new THREE.Euler(h*5,(front?-L:L)*(.25+.5*h),-lean,'YXZ'));q.setFromEuler(new THREE.Euler(0,(front?-L:L)*(.25+.5*h),-lean,'YXZ')).multiply(new Q4().setFromAxisAngle(new V(1,0,0),h*6));const y=r*Math.cos(lean)+.13*Math.abs(Math.sin(lean));return new M4().compose(new V(g.x+L*(.05+.12*h),y,g.z-(front?.10+.22*h:.06*h)),q,new V(1,1,1))}
  // the skid plate under the floor of the faster cars strikes the bumps at full speed: always at the same places of a track
  strike(race,dt,eye){if(!this.fx||!(dt>0)||CK==='nat'||CK==='reg'||race.wet>.25)return;for(const k of race.karts){if(k.v<66||k.out||!k.b||Math.hypot(k.x-eye.x,k.z-eye.z)>220)continue;const c=Math.floor(k.b.s/14),h=Math.abs(Math.sin(c*91.7)*4375.5)%1;if(h>(CK==='pro'?.05:CK==='cha'?.10:.15)||R()>dt*50)continue;const sy=Math.sin(k.yaw),cy=Math.cos(k.yaw),z=.2+R()*.6,x=(R()-.5)*.5;this.fx.sparks(k.x+cy*x+sy*z,k.y+.02,k.z-sy*x+cy*z,sy*k.v*.7,cy*k.v*.7,3+(R()*6|0))}}
  update(dt,eye,race){this.eye=eye;if(race)this.strike(race,dt,eye);for(const z of[...this.pieces]){this.move(z,dt);this.tidy(z,eye?Math.hypot(z.p.x-eye.x,z.p.z-eye.z):0)}}
}
// The same for karts. box: middle and half size of the panels that can come off: nose, pod0 (left), pod1, tail. Wheels are w0 to w3
const HUB=w=>new V((w%2?-1:1)*(w<2?.525:.61),w<2?.127:.139,w<2?1.045:0),KR=w=>w<2?.127:.139,NO=[0,1,2,3].map(()=>({toe:0,cam:0,wob:0}));
class KartWrecks{
  constructor(box){this.box=box;this.by=new Map();this.pieces=[];this.fx=null;this.probe=new Body();this.wid=1.4}
  reset(){this.by.clear();this.pieces.length=0}
  // W: where the kart stands. Returns {wheels:[{toe,cam,wob,x,y,z,off,at}], roll, pitch, drop} or null for a straight kart
  see(k,race,dt,W){this.race=race;const D=k.dmg;if(!D?.susp)return null;let s=this.by.get(k.id);const hit=D.noseOff>1||D.tail>1||D.pod[0]>1||D.pod[1]>1||D.axle>.03||D.susp.some(x=>x>.02)||D.lost.some(x=>x);
    if(!hit){if(s){for(const z of[...s.off.values()])if(z)this.drop(z);this.by.delete(k.id)}return null}if(!s)this.by.set(k.id,s={off:new Map(),sag:[0,0,0,0],fresh:true});
    const old=race.parked||s.fresh&&(!dt||race.t-(k.hitAt??race.t)>3);s.fresh=false;const v=Math.abs(k.v),sy=Math.sin(k.yaw),cy=Math.cos(k.yaw),side=D.side||1;
    const gone=(key,on,out,o)=>{if(on){if(!s.off.has(key)){if(old&&!k.deb?.get(key)||k.y<-50)s.off.set(key,null);else this.throwOff(s,k,key,[],W,out,o)}}else if(s.off.has(key)){const z=s.off.get(key);if(z)this.drop(z);s.off.delete(key)}},B=this.box;
    gone('nose',D.noseOff>1,side,{...B.nose,up:2.0});gone('pod0',D.pod[0]>1,1,{...B.pod0,up:1.4});gone('pod1',D.pod[1]>1,-1,{...B.pod1,up:1.4});gone('tail',D.tail>1,side,{...B.tail,up:1.3});
    let roll=0,pitch=0,drop=0;const wheels=NO.map((o,w)=>{const L=w%2?-1:1,u=D.susp[w],r=KR(w),f=w<2,g=HUB(w),lost=D.lost[w];
      gone('w'+w,lost===2,L,{wheel:1,r,c:new V(),h:new V(.1,r,r),at:new M4().makeTranslation(g.x,g.y,g.z),up:1+R()*1.5});
      s.sag[w]+=((lost?1:0)-s.sag[w])*(old&&lost?1:Math.min(1,dt*9));const q=s.sag[w];
      if(q>.01){roll-=L*q*(f?.035:.05);pitch+=f?q*.025:0;drop+=q*(f?.010:.030);if(lost&&this.fx&&v>6&&dt>0&&R()<dt*55&&!k.b?.grass?.[w]){const x=g.x,z=g.z;this.fx.sparks(k.x+cy*x+sy*z,k.y+.02,k.z-sy*x+cy*z,sy*k.v*.8,cy*k.v*.8,2+(R()*4|0))}}
      if(lost===2)return{off:true,toe:0,cam:0,wob:0};
      if(lost){const h=(k.id*.37+w*.21)%1,cam=L*(f?.30+.25*h:.34+.16*h);return{toe:L*(f?.55+.45*h:.10+.25*h),cam,wob:0,stop:1,x:L*(f?.03:.06),z:f?-.05:-.02,y:(f?.054:.061)*q+r*Math.cos(cam)+.07*Math.abs(Math.sin(cam))}}
      return f?{toe:-L*u*.24,cam:L*u*.11,wob:0}:{toe:0,cam:0,wob:D.axle*.085+u*.05}});
    return{wheels,roll:cl(roll,-.055,.055),pitch:Math.min(.03,pitch),drop:Math.min(.034,drop)}}
  // places of the panels lying about: key -> [[driver, matrix], ...]
  panels(key){const L=[];for(const z of this.pieces)if(z.key===key)L.push([z.k,new M4().compose(z.p,z.q,new V(1,1,1)).multiply(new M4().makeTranslation(-z.c.x,-z.c.y,-z.c.z))]);return L}
  wheel(id,w){const z=this.by.get(id)?.off.get('w'+w);return z?new M4().compose(z.p,z.q,new V(1,1,1)):null}
  update(dt,eye){for(const z of[...this.pieces]){if(dt>0)this.move(z,dt);this.tidy(z,eye?Math.hypot(z.p.x-eye.x,z.p.z-eye.z):0)}}
}
for(const m of['drop','ground','move','fall','tidy','throwOff'])KartWrecks.prototype[m]=Wrecks.prototype[m];
return{Wrecks,KartWrecks}})();
// ---- end of wreck.js
// ---- from here: kz.js, with names of its own
const {gather,kzMaterial}=(()=>{
// The KZ kart: reads kz0/kz1.glb into the groups that kart.js draws, and the one material all its hard parts share.
// Every node says in userData what it is: group (which part of the kart it moves with), mat [r,g,b,metal,rough,frame colour 0|1,surface layer (-1 = sticker sheet)], uv (size of one step of its whole-number coordinates), org (its turning point).


const FAR=['axle','upL','upR','lever']; // in the far version these stay with the chassis
function read(o){const g=o.geometry,a=g.attributes,u=o.userData,n=a.position.count,[r,gr,b,m,rg,fl,ly]=u.mat,s=o.scale.x,t=o.position,O=u.org,P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*4),R=new Float32Array(n*4),T=new Float32Array(n*2),k=u.uv||1;
  const c=a.color,w=c.itemSize>3;for(let i=0;i<n;i++){P[i*3]=a.position.getX(i)*s+t.x-O[0];P[i*3+1]=a.position.getY(i)*s+t.y-O[1];P[i*3+2]=a.position.getZ(i)*s+t.z-O[2];N[i*3]=a.normal.getX(i);N[i*3+1]=a.normal.getY(i);N[i*3+2]=a.normal.getZ(i);C.set([r*c.getX(i),gr*c.getY(i),b*c.getZ(i),m],i*4);R.set([rg,w?c.getW(i):1,fl,ly],i*4);T[i*2]=a.uv.getX(i)*k;T[i*2+1]=a.uv.getY(i)*k}
  const I=new Uint32Array(g.index.array);if(o.name.startsWith('tyre')){for(let i=0;i<I.length;i+=3){const q=I[i];I[i]=I[i+1];I[i+1]=q}for(let i=0;i<N.length;i++)N[i]=-N[i]}
  return{P,N,C,R,T,I,O,n}}
// bodywork in plain numbers, in the kart's own axes
function floats(o){const a=o.geometry.attributes,n=a.position.count,s=o.scale.x,t=o.position.toArray(),q=new THREE.BufferGeometry();for(const[k,c]of[['position',3],['normal',3],['uv',2],['color',4]]){const r=new Float32Array(n*c);for(let i=0;i<n;i++)for(let j=0;j<c;j++)r[i*c+j]=k==='position'?a[k].getComponent(i,j)*s+t[j]:a[k].getComponent(i,j);q.setAttribute(k,new THREE.BufferAttribute(r,c))}q.setIndex(o.geometry.index);return q}
function join(L,home){let n=0,m=0;for(const e of L){n+=e.n;m+=e.I.length}const o=new THREE.BufferGeometry(),A={P:3,N:3,C:4,R:4,T:2},B={};for(const k in A)B[k]=new Float32Array(n*A[k]);const I=new Uint32Array(m);let v=0,q=0;
  for(const e of L){if(home)for(let i=0;i<e.n;i++)for(let c=0;c<3;c++)e.P[i*3+c]+=e.O[c]-home[c];for(const k in A)B[k].set(e[k],v*A[k]);for(let i=0;i<e.I.length;i++)I[q++]=e.I[i]+v;v+=e.n}
  for(const[k,a]of[['P','position'],['N','normal'],['C','pc'],['R','pr'],['T','uv']])o.setAttribute(a,new THREE.BufferAttribute(B[k],A[k]));o.setIndex(new THREE.BufferAttribute(I,1));return o}
const A0=g=>{let m=0;g.scene.traverse(o=>{if(o.material?.map)m=1});return m}; // only the near version carries the pictures
// kz = glb of the kart, driver = kart0/kart1.glb: the driver's own parts come from there
function gather(kz,driver){const G={},L={};driver.scene.traverse(o=>{if(o.isMesh&&['suit','glove','boot','helmet','hblack','visor'].includes(o.name))G[o.name]=o});const far=!A0(kz);
  kz.scene.traverse(o=>{if(!o.isMesh)return;const g=o.userData.group;if(g==='body'){G.body={geometry:floats(o)};return}(L[g==='clutch'?'wheel':g]??=[]).push(o)});
  if(far)for(const k of FAR){L.hard.push(...(L[k]||[]));delete L[k]}
  G.groups={};for(const k in L)G.groups[k]=join(L[k].map(read),{hard:[0,0,0],wheel:[0,0,0]}[k]);return G}
// surface pictures: ten tiles one below the other in the glb become the layers of one array texture
function layers(t){const im=t.image,w=im.width,n=Math.round(im.height/w),c=document.createElement('canvas');c.width=w;c.height=w*n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const a=new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0,0,w,w*n).data.buffer),w,w,n);
  a.wrapS=a.wrapT=THREE.RepeatWrapping;a.minFilter=THREE.LinearMipmapLinearFilter;a.magFilter=THREE.LinearFilter;a.generateMipmaps=true;a.anisotropy=8;a.needsUpdate=true;return a}
let kept=null;
function kzMaterial(A){if(kept)return kept;const src=(o=>{let m;o.traverse(q=>{if(q.material?.map)m=q.material});return m})(A.kz0.scene),arr=layers(src.normalMap),sheet=src.map;sheet.anisotropy=8;
  const m=kept=new THREE.MeshStandardNodeMaterial(),pc=attribute('pc','vec4'),pr=attribute('pr','vec4'),kc=attribute('kc','vec3'),pg=positionGeometry,ly=varying(pr.w).add(.5).floor(),is=k=>step(abs(ly.sub(k)),.5);
  const d=texture(arr,uv()).depth(int(max(ly,0))).toVar(),nz=s=>texture(A.nz,vec2(pg.x.add(pg.y.mul(.37)),pg.z.add(pg.y.mul(.71))).mul(s)).rgb,g=nz(1.7).x.sub(.5),g2=nz(5.3).y.sub(.5),st=step(ly,-.5),v=d.b.mul(2),core=is(6),carbon=is(3),rubber=is(4),frame=pr.z;
  const nxy=d.rg.mul(2).sub(1),bend=mix(float(1),float(0),st).mul(mix(1,.45,frame));m.normalNode=normalMap(vec3(d.rg,sqrt(max(float(.05),float(1).sub(dot(nxy,nxy)))).mul(.5).add(.5)),vec2(bend,bend));
  const ao=pr.y.pow(.8),bare=pc.w.mul(frame.oneMinus()),base=mix(pc.rgb,kc,frame),dust=smoothstep(.62,.95,nz(.9).z.add(smoothstep(.20,.02,pg.y).mul(.34))).mul(mix(.24,.09,max(is(7),bare))).mul(st.oneMinus()).mul(rubber.oneMinus());
  let c=base.mul(mix(vec3(1),texture(sheet,uv()).rgb,st)).mul(mix(float(1),mix(mix(float(1),v,mix(.45,.22,bare)),v,max(core,carbon)),st.oneMinus()));
  c=c.mul(mix(.74,1,ao)).mul(g.mul(mix(.38,.16,bare)).add(.98));m.colorNode=mix(c,vec3(.085,.074,.060),dust);
  m.metalnessNode=pc.w.mul(dust.mul(.9).oneMinus());m.roughnessNode=mix(pr.x.add(v.sub(1).mul(mix(.22,.10,bare))).add(g.mul(mix(.20,.09,bare))).add(g2.mul(mix(.10,.015,bare))),.85,dust).clamp(.05,1);m.aoNode=mix(.18,1,ao);return m}
return{gather,kzMaterial}})();
// ---- end of kz.js
// ---- from here: helmet3d.js, with names of its own
const {HERO,Paints,materials,shapeGeo,single}=(()=>{
// The drivers' helmets in 3D: model (a/helmet.glb, made by build/helmet.py), the two materials and the paint sheets.
// Paint: every driver has a cell of 576 x 384 in one sheet (42 MB on the graphics chip with its smaller copies); the five nearest helmets also get a picture of their own, 1536 x 1024 (8 MB each, 41 MB).
// Glass, seals, padding and metal are one mesh with one material: `pr.z` says which is which.



const HERO=5;const GC=6,CW=576,CH=384;
// ---------------------------------------------------------------- model
function geo(o,hard){const a=o.geometry.attributes,k=o.scale.x,g=new THREE.BufferGeometry(),B=(n,q,s,f=v=>v)=>{const r=new Float32Array(q.count*s);for(let i=0;i<q.count;i++)for(let e=0;e<s;e++)r[i*s+e]=f(q.getComponent(i,e));g.setAttribute(n,new THREE.BufferAttribute(r,s))};
  B('position',a.position,3,v=>v*k);B('normal',a.normal,3);if(hard){B('um',a._um,2);B('pc',a.color,4,v=>v*v);B('pr',a._pr,3)}else{B('uv',a.uv,2);B('sh',a._sh,1)}g.setIndex(new THREE.BufferAttribute(new Uint32Array(o.geometry.index.array),1));return g}
function join(L){let n=0,m=0;for(const g of L){n+=g.attributes.position.count;m+=g.index.count}const o=new THREE.BufferGeometry();for(const k in L[0].attributes){const s=L[0].attributes[k].itemSize,r=new Float32Array(n*s);let q=0;for(const g of L){r.set(g.attributes[k].array,q);q+=g.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(r,s))}const I=new Uint32Array(m);let q=0,v=0;for(const g of L){for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+v;v+=g.attributes.position.count}o.setIndex(new THREE.BufferAttribute(I,1));return o}
// shape: 'jr' (junior karts), 'kz' (car helmet without the posts for the neck restraint), 'car'. far: 0 near, 1 light version
function shapeGeo(gltf,shape,far=0){const f=n=>gltf.scene.getObjectByName(n),s=shape==='jr'?'jr':'car',H=[geo(f(`${s}_hard${far}`),1)];if(shape==='car'&&!far)H.push(geo(f('car_hans0'),1));return{paint:geo(f(`${s}_paint${far}`)),hard:H.length>1?join(H):H[0]}}

// ---------------------------------------------------------------- paint sheets and what differs from driver to driver
class Paints{
  constructor(n=36,hero=HERO){this.n=n;this.h=hero;this.gc=n>1?GC:1;this.sheet=canvas(CW*this.gc,CH*this.gc,()=>{});this.sheet.flipY=false;this.sheet.anisotropy=8;this.c=this.sheet.image.getContext('2d');
    this.heroes=Array.from({length:hero},()=>{const t=canvas(MAP.w,MAP.h,()=>{});t.flipY=false;t.anisotropy=8;t.kid=-1;t.key=null;return t});
    // rows: coating of the visor in the middle and at a slant (rgb, how much of a mirror / how clear), metal of pivots and posts (rgb, flake size), dust, chips, own picture
    this.data=new Float32Array(n*4*4);this.tex=new THREE.DataTexture(this.data,n,4,THREE.RGBAFormat,THREE.FloatType);for(let i=0;i<n;i++)this.data[(3*n+i)*4+2]=-1;this.tex.needsUpdate=true;this.drv=[];this.todo=[];this.keys=[]}
  row(i,r,v){this.data.set(v,(r*this.n+i)*4);this.tex.needsUpdate=true}
  // the small cell; `send` hands the sheet to the graphics chip
  cell(i,d){this.drv[i]=d;this.keys[i]=(this.keys[i]||0)+1;const x=(i%this.gc)*CW,y=Math.floor(i/this.gc)*CH,s=Paints.pad??=(()=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;return c.getContext('2d')})();paint(s,CW,CH,d);this.c.clearRect(x,y,CW,CH);this.c.drawImage(s.canvas,x,y);
    const l=lookOf(d),q=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};this.row(i,0,[...q(l.coat[0]),l.mirror]);this.row(i,1,[...q(l.coat[1]),l.clear]);this.row(i,2,[...q(l.metal),l.flake]);const o=(3*this.n+i)*4;this.data[o+2]=-1;for(const t of this.heroes)if(t.kid===i)t.key=null}
  send(){this.sheet.needsUpdate=true}
  // pictures of their own for these drivers (ids, the most important first). One short step of painting per call; until a picture is there the sheet is used
  want(ids,now=false){ids=ids.filter(i=>i>=0&&i<this.n&&this.drv[i]).slice(0,this.h);const o=i=>(3*this.n+i)*4+2,J=this.job,set=(i,v)=>{this.data[o(i)]=v;this.tex.needsUpdate=true};
    if(J){if(J.key!==this.keys[J.i])this.job=null,J.t.kid=-1;else if(J.done){set(J.i,J.q);this.job=null}else{if(J.gen.next().done){J.t.needsUpdate=true;J.done=true}return}}
    for(const i of ids){if(this.heroes.some(t=>t.kid===i&&t.key===this.keys[i]))continue;const s=this.heroes.findIndex(t=>t.kid===i),q=s>=0?s:this.heroes.findIndex(t=>t.kid<0||!ids.includes(t.kid));if(q<0)continue;const t=this.heroes[q],c=t.image.getContext('2d');if(t.kid>=0)set(t.kid,-1);set(i,-1);t.kid=i;t.key=this.keys[i];if(now){paint(c,MAP.w,MAP.h,this.drv[i]);t.needsUpdate=true;set(i,q)}else{this.job={i,q,t,key:t.key,gen:paintSteps(c,MAP.w,MAP.h,this.drv[i],undefined,'hero')};return}}}
  // use during a race: dust and stone chips, 0 to 1
  use(i,dust,chips){const o=(3*this.n+i)*4,a=Math.round(dust*24)/24,b=Math.round(chips*24)/24;if(Math.abs(this.data[o]-a)>.03||Math.abs(this.data[o+1]-b)>.03){this.data[o]=a;this.data[o+1]=b;this.tex.needsUpdate=true}}
}

// ---------------------------------------------------------------- materials. `kid` = number of the driver (+.25: nobody inside, the helmet is carried), an instanced attribute, or a plain number for a helmet on its own
function materials(P,far=0,kid=null){
  const id=kid==null?attribute('kid','float'):float(kid),vid=varying(id),fid=vid.add(.5).floor(),worn=step(vid.sub(fid),.12),par=r=>textureLoad(P.tex,ivec2(int(fid.add(.5)),int(r))),wx=vec2(MAP.w/MAP.px,MAP.h/MAP.px);
  const hash=q=>fract(sin(dot(q,vec2(127.1,311.7))).mul(43758.5453)),hash3=q=>fract(sin(vec3(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3)),dot(q,vec2(419.2,371.9)))).mul(43758.5453));
  const pm=new(far?THREE.MeshStandardNodeMaterial:THREE.MeshPhysicalNodeMaterial)();{
    const u=uv(),wear=par(3).toVar();let c=texture(P.sheet,vec2(fid.mod(P.gc).add(u.x.clamp(.001,.999)),fid.div(P.gc).floor().add(u.y.clamp(.001,.999))).div(P.gc));if(!far)P.heroes.forEach((t,i)=>{c=mix(c,texture(t,u),step(abs(wear.z.sub(i)),.5))});c=c.toVar();
    // the finish travels in the alpha channel: dull, clear coat, flake, chrome
    const f=c.a.sub(.752).mul(4.03).clamp(0,1),coat=smoothstep(.02,.30,f),fl=smoothstep(.38,.60,f),cr=smoothstep(.72,.96,f),sh=attribute('sh','float');
    const q=u.mul(wx),n=normalWorld,front=smoothstep(.1,.9,n.z.abs().mul(.0).add(max(dot(normalWorld,normalWorld),0)).mul(.5)),gr=texture(P.nz,q.mul(2.3)).rgb;
    const dust=wear.x.mul(smoothstep(.30,.75,gr.y)).mul(.55).add(wear.x.mul(.10)).clamp(0,1);let col=c.rgb,rough=mix(mix(float(.56),far?.20:.34,coat),far?.30:.36,fl),metal=mix(fl.mul(.62),1,cr);rough=mix(rough,.09,cr);
    if(!far){const fade=x=>smoothstep(.9,.25,fwidth(x.x).max(fwidth(x.y)));
      // flake: tiny mirrors, each tilted its own way; they melt into an even shimmer with distance
      const gq=q.mul(1900),cell=floor(gq),h=hash3(cell),k=fl.mul(cr.oneMinus()).mul(fade(gq));pm.normalNode=normalView.add(h.sub(.5).mul(k).mul(.55)).normalize();pm.clearcoatNormalNode=normalView;col=mix(col,col.mul(h.x.mul(.9).add(.62)),k);
      // stone chips: small spots through to the primer
      const cq=q.mul(210),cc=floor(cq),ch=hash3(cc.add(fid.mul(7))),d=length(fract(cq).sub(.5).sub(ch.xy.sub(.5).mul(.6))),chip=smoothstep(.20,.12,d.div(ch.z.mul(.8).add(.35))).mul(step(hash(cc.add(31)),wear.y.mul(.085).sub(.0008))).mul(fade(cq.mul(.6)));
      col=mix(col,mix(vec3(.50,.50,.49),vec3(.05,.05,.052),step(.6,ch.x)),chip);rough=mix(rough,.8,chip);metal=metal.mul(chip.oneMinus());pm.clearcoatNode=coat.mul(chip.max(dust).oneMinus()).mul(mix(1,.35,cr));pm.clearcoatRoughnessNode=mix(float(.030),.16,dust)}
    pm.colorNode=mix(col.mul(mix(.90,1,cr)),vec3(.115,.10,.08),dust).mul(sh);pm.roughnessNode=mix(rough,.85,dust);pm.metalnessNode=metal.mul(dust.oneMinus());pm.aoNode=sh}
  const hm=new THREE.MeshStandardNodeMaterial();{
    const pc=attribute('pc','vec4'),pr=attribute('pr','vec3'),um=attribute('um','vec2'),is=k=>step(abs(pr.z.sub(k)),.5),glass=is(1),met=is(2),cloth=is(3),A=par(0),B=par(1),M=par(2),wear=par(3).x;
    const nv=dot(normalView,positionViewDirection).clamp(0,1),slant=pow(nv.oneMinus(),1.4),coat=mix(A.rgb,B.rgb,smoothstep(.05,.75,slant));let inside=vec3(.004,.004,.005);
    if(!far){ // what lies behind the glass, worked out from the direction of view: the seal, the balaclava and the eyes
      inside=Fn(()=>{const N=normalView,p1=dFdx(positionView),p2=dFdy(positionView),s1=dFdx(um),s2=dFdy(um),r1=cross(p2,N),r2=cross(N,p1),T=r1.mul(s1.x).add(r2.mul(s2.x)),Bt=r1.mul(s1.y).add(r2.mul(s2.y)),dm=max(dot(T,T),dot(Bt,Bt)),k=float(1).div(dm.max(1e-12).sqrt()),V=positionViewDirection,z=dot(V,N).max(.28);
        const off=vec2(dot(V,T).mul(k),dot(V,Bt).mul(k)).div(z),q=um.sub(off.mul(.040)).toVar(),w=um.sub(off.mul(.010)).toVar(),px=max(fwidth(q.x),fwidth(q.y)).max(.0004),el=(c,r)=>length(q.sub(vec2(...c)).div(vec2(...r))),e=(d,r)=>smoothstep(float(1).add(px.div(r)),float(1).sub(px.div(r)),d);
        const Y=.010,x=abs(q.x),m=vec2(x,q.y),oval=length(vec2(x.div(.062).pow(2.6),abs(q.y.sub(Y)).div(.0205).pow(2.6)))
        const skin=mix(vec3(.30,.165,.11),vec3(.17,.09,.06),smoothstep(.010,.0,x)).mul(smoothstep(Y-.022,Y+.004,q.y).mul(.5).add(.5)),c=vec3(.017,.017,.019).toVar();c.assign(mix(c,skin,smoothstep(1.12,.9,oval).mul(worn)));
        const E=(cx,cy,rx,ry)=>e(length(m.sub(vec2(cx,cy)).div(vec2(rx,ry))),ry).mul(worn);c.assign(mix(c,vec3(.035,.022,.015),E(.033,Y+.0135,.0155,.0026).mul(.85)));c.assign(mix(c,vec3(.10,.05,.035),E(.0325,Y+.001,.0165,.0078)));c.assign(mix(c,vec3(.25,.235,.22),E(.0325,Y-.0006,.0118,.0040)));c.assign(mix(c,vec3(.030,.020,.014),E(.0325,Y+.0004,.0050,.0048)));
        // edge of the eye port in front of all that
        const port=length(vec2(abs(w.x).div(.172).pow(4),abs(w.y.sub(.007)).div(.0355).pow(4)));return mix(c,vec3(.0035),smoothstep(.75,1.0,port))})()}
    const clear=B.w,vis=mix(inside.mul(clear),coat,A.w);const plain=mix(pc.rgb,M.rgb,met);
    hm.colorNode=mix(plain,vis,glass).mul(mix(.45,1,pr.y)).mul(mix(1,.8,cloth.mul(step(.5,fract(um.x.mul(40)))).mul(0)));hm.metalnessNode=mix(pc.w,A.w.mul(.92),glass);
    hm.roughnessNode=mix(mix(pr.x,.26,met),mix(float(.035),.22,wear.mul(.5)),glass);hm.aoNode=pr.y}
  return{pm,hm}}
// one helmet on its own (menu, a car's driver, tests): group with paint and hard parts
function single(gltf,nz,driver,shape='car'){const P=new Paints(1,1);P.nz=nz;P.cell(0,driver);P.send();P.want([0],true);const m=materials(P,0,0),g=shapeGeo(gltf,shape,0),G=new THREE.Group(),a=new THREE.Mesh(g.paint,m.pm),b=new THREE.Mesh(g.hard,m.hm);for(const q of[a,b]){q.castShadow=q.receiveShadow=true;G.add(q)}G.paints=P;G.repaint=d=>{P.cell(0,d);P.send();P.want([0],true)};return G}
return{HERO,Paints,materials,shapeGeo,single}})();
// ---- end of helmet3d.js
const V=THREE.Vector3,NK=36,GC=6; // most karts on track, cells per side of the artwork sheets
// colour, metalness, roughness, clear flag for team-coloured frame
const P={frame:[.02,.02,.022,.1,.32,1],steel:[.56,.57,.58,1,.28],alloy:[.62,.62,.64,1,.36],tray:[.5,.5,.52,1,.42],red:[.45,.012,.014,.5,.32],seat:[.030,.031,.034,.25,.30],wheelgrip:[.012,.012,.013,0,.88],wheelhub:[.02,.02,.022,.9,.36],dash:[.014,.014,.015,0,.45],screen:[.02,.035,.03,0,.08],engine:[.34,.34,.35,.95,.48],black:[.013,.013,.014,0,.5],exhaust:[.23,.19,.16,1,.42],radiator:[.2,.2,.21,.9,.55],hose:[.012,.02,.09,0,.4],tank:[.55,.54,.47,0,.38],
 tyreF:[.016,.016,.0165,0,.86],tyreR:[.016,.016,.0165,0,.86],rimF:[.42,.29,.085,1,.30],rimR:[.42,.29,.085,1,.30],nuts_tyreF:[.6,.6,.6,1,.3],nuts_tyreR:[.6,.6,.6,1,.3],holes_tyreF:[.008,.008,.008,0,.8],holes_tyreR:[.008,.008,.008,0,.8],hblack:[.012,.012,.013,0,.32],visor:[.012,.014,.02,.85,.035]};
function bake(g,name){const n=g.attributes.position.count,o=new THREE.BufferGeometry(),p=P[name];const cp=(a,s)=>{const r=new Float32Array(n*s);for(let i=0;i<n;i++)for(let k=0;k<s;k++)r[i*s+k]=a.getComponent(i,k);return r};
  o.setAttribute('position',new THREE.BufferAttribute(cp(g.attributes.position,3),3));o.setAttribute('normal',new THREE.BufferAttribute(cp(g.attributes.normal,3),3));const c=g.attributes.color?cp(g.attributes.color,4):new Float32Array(n*4).fill(1);
  const a=new Float32Array(n*4),b=new Float32Array(n*3);for(let i=0;i<n;i++){a.set([p[0],p[1],p[2],p[3]],i*4);b.set([p[4],c[i*4+3],p[5]||0],i*3)}o.setAttribute('pc',new THREE.BufferAttribute(a,4));o.setAttribute('pr',new THREE.BufferAttribute(b,3));const I=new Uint32Array(g.index.array);if(name.startsWith('tyre')){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}const N=o.attributes.normal.array;for(let i=0;i<N.length;i++)N[i]=-N[i]}o.setIndex(new THREE.BufferAttribute(I,1));return o}
function join(L){let n=0,m=0;for(const g of L){n+=g.attributes.position.count;m+=g.index.count}const o=new THREE.BufferGeometry();for(const k in L[0].attributes){const s=L[0].attributes[k].itemSize,r=new Float32Array(n*s);let q=0;for(const g of L){r.set(g.attributes[k].array,q);q+=g.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(r,s))}const I=new Uint32Array(m);let q=0,v=0;for(const g of L){for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+v;v+=g.attributes.position.count}o.setIndex(new THREE.BufferAttribute(I,1));return o}
const noflip=t=>{t.flipY=false;return t};
const hex=s=>new THREE.Color(s);
// one big sheet per kind of artwork, so that every kart shares the same material: 6 x 6 cells, one per kart
// a cell is painted on a spare canvas and copied in; the graphics chip gets the sheet when `send` is called
function sheet(w,h){const t=canvas(w*GC,h*GC,()=>{});t.flipY=false;t.anisotropy=8;const c=t.image.getContext('2d');t.cell=(i,W,H,draw)=>{const p=pad(W,H),x=(i%GC)*w,y=Math.floor(i/GC)*h;p.save();p.clearRect(0,0,W,H);draw(p);p.restore();c.clearRect(x,y,w,h);c.imageSmoothingQuality='high';c.drawImage(p.canvas,0,0,W,H,x,y,w,h)};t.at=(i,draw)=>draw(c,(i%GC)*w,Math.floor(i/GC)*h,w,h);t.send=()=>{t.needsUpdate=true};return t}
const pads={},pad=(W,H)=>pads[W+'x'+H]??=(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d')})();
// for cars: how far a wheel moves with its load, brake discs that glow after hard stops
const cl1=x=>Math.max(-.022,Math.min(.022,-x*.012))*-1,NONE={},CODE={S:1,M:2,H:3,W:4},tyresOf=(s,k,i)=>{const J=s.tyres.get(i);if(J?.codes)return J.codes;if(CK!=='cha'&&CK!=='gp')return undefined;const c=CODE[k.ty?.key]||2;return[c,c,c,c]},h01=i=>(i*7)%2,HOT=new Map(),HEAT=(k,dt)=>{let h=HOT.get(k.id);if(!h)HOT.set(k.id,h=[0,0]);const p=(k.brake||0)*Math.max(0,(k.v||0)-12)/45;for(const q of[0,1])h[q]+=((q?.7:1)*Math.min(1,p*1.5)-h[q])*Math.min(1,(dt||0)*(p>.05?1.1:.45));return h};
export function buildKarts(A,scene,drivers,model='kart',{small}={}){const KZ=model==='kz',CAR=model==='car',NOPE=CAR?new Set(['hard','wheel','F','R','body']):new Set(),MORE=KZ?['axle','upL','upR','lever']:[];
  const lod=KZ?[gather(A.kz0,A.kart0),gather(A.kz1,A.kart1)]:[A.kart0,A.kart1].map(gl=>{const G={};gl.scene.updateMatrixWorld(true);gl.scene.traverse(o=>{if(o.isMesh)G[o.name]=o});return G});
  const wn=['wheelgrip','wheelhub','dash','screen'],hd=['hblack','visor'],skip=new Set(['body','suit','glove','boot','helmet',...wn,...hd]);
  const speck=(q,s)=>texture(A.nz,q.mul(s)).rgb,pg=positionGeometry,flat=vec2(pg.x.add(pg.y.mul(.37)),pg.z.add(pg.y.mul(.71)));
  const hardMat=new THREE.MeshStandardNodeMaterial(),pc=attribute('pc','vec4'),pr=attribute('pr','vec3'),fcol=attribute('kc','vec3');
  const grime=speck(flat,1.7).x.sub(.5);hardMat.colorNode=mix(pc.rgb,fcol,pr.z).mul(mix(.35,1,pr.y)).mul(grime.mul(.45).add(.95));hardMat.metalnessNode=pc.w;hardMat.roughnessNode=pr.x.add(grime.mul(.24)).clamp(.03,1);hardMat.aoNode=pr.y;const hardKZ=KZ?kzMaterial(A):hardMat;
  // bodywork UVs: turn round the panels that would otherwise read backwards
  for(const G of lod){for(const n of['body']){const u=G[n].geometry.attributes.uv,p=G[n].geometry.attributes.position;for(let i=0;i<u.count;i++){let x=u.getX(i);const y=u.getY(i);if(n==='helmet')x=1-x;else if(y<.5)x=1-x;else if(y>.75)x=x<.355?.35-x:1.35-x;u.setX(i,x)}u.needsUpdate=true}}
  const pick=(geo,names)=>{const o=new THREE.BufferGeometry();for(const n of names){const a=geo.attributes[n],r=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let k=0;k<a.itemSize;k++)r[i*a.itemSize+k]=a.getComponent(i,k);o.setAttribute(n,new THREE.BufferAttribute(r,a.itemSize))}o.setIndex(new THREE.BufferAttribute(new Uint32Array(geo.index.array),1));return o};
  const id=attribute('kid','float'),cell=(t,u)=>{const c=u.clamp(.002,.998),f=varying(id).add(.5).floor();return texture(t,vec2(f.mod(GC).add(c.x),f.div(GC).floor().add(c.y)).div(GC))};
  const liv=CAR?sheet(8,8):small?sheet(416,416):sheet(704,704),hel=new Paints(NK,small?2:undefined),logo=sheet(small?256:384,small?256:384);
  // the panels that can come off, cut from the simple body, with their middle and half size
  const PAN={nose:(x,y)=>y<.5&&(!KZ||y>.25),pod0:(x,y)=>y>=.5&&y<.75&&x<.5,pod1:(x,y)=>y>=.5&&y<.75&&x>=.5,tail:(x,y)=>y>=.75&&x>=.355},PBOX={},panelGeo=n=>{const g=pick(lod[1].body.geometry,['position','normal','uv','color']),u=g.attributes.uv,P=g.attributes.position,I=[],lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<g.index.count;i+=3){const t=[0,1,2].map(k=>g.index.array[i+k]);if(!t.every(j=>PAN[n](u.getX(j),u.getY(j))))continue;I.push(...t);for(const j of t)for(let a=0;a<3;a++){const v=P.array[j*3+a];lo[a]=Math.min(lo[a],v);hi[a]=Math.max(hi[a],v)}}g.setIndex(I);PBOX[n]={c:new V(...lo.map((l,a)=>(l+hi[a])/2)),h:new V(...lo.map((l,a)=>(hi[a]-l)/2))};return g},PGEO=CAR?null:Object.fromEntries(Object.keys(PAN).map(n=>[n,panelGeo(n)])),PZ=CAR?[0,1]:[PBOX.pod0.c.z-PBOX.pod0.h.z*.8,PBOX.pod0.c.z+PBOX.pod0.h.z],PX=CAR?1:PBOX.tail.h.x;
  // damage: dm = nose, left pod, right pod, rear (0 to 1), dn = nose state (0 fixed, 1 dropped, 2 gone) and which way it hangs
  const hdat=new Float32Array(NK*16),htex=new THREE.DataTexture(hdat,4,NK,THREE.RGBAFormat,THREE.FloatType);htex.needsUpdate=true;const hl=c=>textureLoad(htex,ivec2(int(c),int(id.add(.5)))),dm=hl(0),dn=hl(1),reg=()=>{const u=uv(),n=KZ?step(u.y,.5).mul(step(.25,u.y)):step(u.y,.5),p=step(.5,u.y).mul(step(u.y,.75)),r=step(.75,u.y).mul(step(.355,u.x));return{n,l:p.mul(step(u.x,.5)),r:p.mul(step(.5,u.x)),b:r}};
  const harm=()=>{const g=reg();return g.n.mul(dm.x).add(g.l.mul(dm.y)).add(g.r.mul(dm.z)).add(g.b.mul(dm.w))};
  const ax0=hl(2),ax1=hl(3),bend=lone=>Fn(()=>{const g=reg(),p=positionGeometry,h=harm(),wob=sin(p.x.mul(17).add(id.mul(3))).mul(sin(p.z.mul(21).add(p.y.mul(9)))),whole=g.l.mul(step(.5,dn.z.mod(4))).add(g.r.mul(step(3.5,dn.z))),crush=h.mul(h).mul(whole.mul(.72).oneMinus()),o=vec3(0).toVar();
    // panels buckle inwards, the more the harder they were hit
    o.addAssign(vec3(g.r.sub(g.l).mul(crush).mul(.075).add(wob.mul(crush).mul(.022)),g.b.add(g.n).mul(crush).mul(wob).mul(.02).sub(g.l.add(g.r).mul(crush).mul(.035).mul(smoothstep(.3,.8,p.z))),g.b.mul(crush).mul(.05).mul(abs(p.x).add(.3)).sub(g.n.mul(crush).mul(.05).mul(p.x.mul(dn.y).mul(1.6).add(.6)))));
    // a dropped nose hangs lower on one side and is pushed back under the front bumper
    const drop=lone?float(0):g.n.mul(step(.5,dn.x));const hang=drop.mul(p.x.mul(dn.y).mul(.16).add(.055));o.addAssign(vec3(drop.mul(dn.y).mul(.03),hang.negate().max(p.y.sub(.012).negate()),drop.mul(-.085).sub(drop.mul(p.y.sub(.05)).mul(.35))));
    // a side pod on its last bracket swings out at the front and drags; the rear bumper hangs down on one side
    const s0=dn.z.mod(4),s1=dn.z.div(4).floor(),h0=g.l.mul(step(.5,s0)),h1=g.r.mul(step(.5,s1)),tp=smoothstep(PZ[0],PZ[1],p.z),hp=h0.add(h1).mul(tp);o.addAssign(vec3(h0.sub(h1).mul(tp).mul(.15),hp.mul(-.05).max(p.y.sub(.014).negate()),hp.mul(-.03)));
    const ht=g.b.mul(step(.5,dn.w)).mul(p.x.mul(dn.y).div(PX).mul(.5).add(.5).clamp(0,1));o.addAssign(vec3(0,ht.mul(-.16).max(p.y.sub(.014).negate()),ht.mul(-.11)));
    if(!lone)o.assign(mix(o,vec3(0,.2,.9).sub(p),g.n.mul(step(1.5,dn.x)).add(g.l.mul(step(1.5,s0))).add(g.r.mul(step(1.5,s1))).add(g.b.mul(step(1.5,dn.w))).clamp(0,1)));
    const R=q=>ax0.xyz.mul(q.x).add(ax1.xyz.mul(q.y)).add(cross(ax0.xyz,ax1.xyz).mul(q.z)),d=R(o).mul(step(1e-9,positionLocal.dot(positionLocal))).toVar();positionPrevious.addAssign(d);return positionLocal.add(d)})();
  const mats=[0,1].map(far=>{const C=far?THREE.MeshStandardNodeMaterial:THREE.MeshPhysicalNodeMaterial;
    const bm=new C(),ao=attribute('color','vec4').w,dirt=smoothstep(.42,.80,speck(flat.add(id.mul(.173)),1.1).y.add(smoothstep(.16,.03,pg.y).mul(.2)));
    const hurt=varying(harm()),chip=speck(vec2(pg.x.mul(1.9).add(pg.z),pg.y.mul(2.6).add(pg.z.mul(.6))).add(id.mul(.31)),2.3),scr=speck(vec2(pg.x.add(pg.z).mul(.35),pg.y.mul(5)).add(id.mul(.57)),1.6).x,scar=smoothstep(.80,.62,scr.add(hurt.mul(.30)).oneMinus().add(.42)).mul(smoothstep(.02,.12,hurt)),crack=smoothstep(.045,.0,abs(chip.x.sub(.5))).mul(smoothstep(.42,.75,hurt.add(chip.y.sub(.5).mul(.6))));
    const art=cell(liv,uv()).toVar(),shiny=art.a.sub(.752).mul(4.03).clamp(0,1),paint=mix(mix(art.rgb.mul(.86),vec3(.055,.048,.038),dirt.mul(.34)),mix(vec3(.05,.05,.052),vec3(.60,.60,.58),step(.56,chip.z)),scar.mul(.62));
    bm.colorNode=mix(paint,vec3(.75,.75,.73),crack.mul(.85)).mul(mix(.45,1,ao));bm.roughnessNode=mix(mix(mix(float(.56),float(far?.24:.34),shiny),.7,dirt),.85,scar);
    bm.positionNode=bend(false);bm.positionNode.moves=true;if(!far){bm.clearcoatNode=mix(shiny.mul(.65).add(.10),.05,dirt.max(scar));bm.clearcoatRoughnessNode=float(.09)}bm.aoNode=ao;bm.side=THREE.DoubleSide;
    return{bm}});hel.nz=A.nz;const HMAT=[0,1].map(far=>materials(hel,far)),HSH=CAR?'car':KZ?'kz':'jr';
  // suit colours: a small table read by driver number. rows: three cloth colours and the lettering
  const pal=new Float32Array(NK*4*4);const PAL=(i,r,h,k=1)=>{const q=hex(h);pal.set([q.r*k,q.g*k,q.b*k,1],(r*NK+i)*4)};
  // give the karts to a new list of drivers: only the ones that changed are painted again
  // (over several frames, a few milliseconds each; when all are ready they change together)
  const who=[],todo=[];let ready=null;
  const paint=([i,d])=>{if(!CAR)liv.cell(i,1024,1024,c=>LV.livery(c,d));hel.cell(i,d);logo.at(i,(c,x,y,w,h)=>{LV.suitArt(c,x,y,w,d,0,1);if(!d.gear||d.gear.level===0)LV.print(c,x,y,w/2,w/4,d)})};
  const wear=list=>{for(const[i,d]of list){if(nat&&i<nat.max)nat.livery(i,specOf(d));const u=LV.suitOf(d);u.s.forEach((h,r)=>PAL(i,r,h,.8));PAL(i,3,u.ink,.8);tube[i].set(LV.frameOf(d,i));label(S[1],i,i);label(S[1].cast,i,i);if(K[i].slot>=0)label(S[0],K[i].slot,i)}pt.needsUpdate=true};
  const work=ms=>{if(!ready)return;const t=performance.now();if(todo.length){while(todo.length&&performance.now()-t<ms)paint(todo.shift());return}const s=ready.sheets.shift();if(s)s.send();if(!ready.sheets.length){wear(ready.list);ready=null}};
  const setDrivers=(list,now=false)=>{LV.patterns(list);const L=ready?ready.list:[];list.slice(0,NK).forEach((d,i)=>{d.art??=i;const n=LV.key(d);if(who[i]===n)return;who[i]=n;for(const Q of[todo,L]){const q=Q.findIndex(e=>e[0]===i);if(q>=0)Q.splice(q,1)}todo.push([i,d]);L.push([i,d])});if(L.length)ready={list:L,sheets:[hel,logo,liv]};if(now)while(ready)work(1e9)};
  const pt=new THREE.DataTexture(pal,NK,4,THREE.RGBAFormat,THREE.FloatType);pt.needsUpdate=true;const colr=r=>varying(texture(pt,vec2(attribute('ku','vec4').w.floor().add(.5).div(NK),(r+.5)/4)).level(0).rgb);
  const DN=KZ||CAR?'driver_kz':'driver_jr',DR={scene:A[DN].scene,folds:noflip(A[DN+'_n']),edges:noflip(A[DN+'_c'])},SK=DR.scene.userData.skel,ST=seat({...SK,knob:KZ?[-.206,.408,.506]:null,gears:KZ?GEARS:null}),rig=CAR?new CarRig(NK,ST,A.nat.seat,SK):new Rig(NK,ST),strips=CAR?new Strips(scene):null,nat=CAR?new NatCars(A.nat,scene,{max:32,near:3,sheet:2048,cell:640}):null,RW=BONES*3;
  const sm=new THREE.MeshStandardNodeMaterial();{const mk=attribute('mk','vec4'),si=attribute('si','vec4'),sw=attribute('sw','vec3'),kr=attribute('kr','vec3'),ku=attribute('ku','vec4'),BW=(a,b)=>['x','y','z'].reduce((q,c)=>q.add(step(a-.5,si[c]).mul(step(si[c],b+.5)).mul(sw[c])),float(0)),who2=varying(vec4(si.w,ku.w,BW(2,7).add(BW(13,14)),BW(8,11))),kl=who2.x,N0=normalGeometry,is=k=>step(abs(kl.sub(k)),.5);
    const f=who2.y.add(.5).floor(),[s1,s2,s3,lc]=[0,1,2,3].map(r=>textureLoad(pt,ivec2(int(f.add(.5)),int(r))).rgb),dk=vec3(.018,.018,.021),n0=texture(DR.folds,mk.xy).rgb.mul(2).sub(1).toVar();const tile=u=>vec2(f.mod(GC),f.div(GC).floor()).add(u).div(GC),lod=max(length(dFdx(pg)),length(dFdy(pg))).mul((small?256:384)*.82).max(.5).log2().max(0),logoAt=u=>{const c=u.clamp(.004,.996);return texture(logo,tile(vec2(c.x.mul(.5),c.y.oneMinus().mul(.25)))).level(lod).a};
    // where the colours meet: the picture holds the distance to each edge (half = on the edge, full = 6 mm inside), so edges stay sharp at any size
    const tu=mk.xy,ed=texture(DR.edges,tu).toVar(),cloth=step(kl,2.5),leather=step(.5,kl).mul(cloth),px=max(fwidth(ed.x).max(fwidth(ed.y)).max(fwidth(ed.z)),.05),e=x=>smoothstep(px.mul(-.6),px.mul(.6),x.sub(.5));
    const mm=ed.xyz.sub(.5).mul(12),fw=max(fwidth(mm.x).max(fwidth(mm.y)),.25),near1=smoothstep(1.6,.5,fw),line=(d,w)=>smoothstep(fw.add(w),float(w).mul(.5),abs(d)),run=fract(pg.x.add(pg.y).add(pg.z).mul(230)),st=d=>line(abs(d).sub(2.6),.45).mul(step(.38,run));
    let sc=mix(mix(mix(s1,s2,e(ed.x)),s3,e(ed.y)),dk,e(ed.z));
    const ch=SK.chest,bk=SK.back,cu=vec2(pg.x.div(.205).add(.5),dot(pg,vec3(ch[0],ch[1],ch[2])).add(ch[3])),bu=vec2(pg.x.div(-.25).add(.5),dot(pg,vec3(bk[0],bk[1],bk[2])).add(bk[3])),inn=u=>step(0,u.x).mul(step(u.x,1)).mul(step(0,u.y)).mul(step(u.y,1)),tz=pg.z.sub(SK.hip[2]-.05),lg=max(logoAt(cu).mul(inn(cu)).mul(step(.12,n0.z)).mul(step(pg.z,.30)),logoAt(bu).mul(inn(bu)).mul(step(n0.z,-.12)));
    // the printed suit: where the sheet is filled it takes the place of the three cloth colours
    {const bk2=step(n0.z,0),yy=mix(float(1.455-1.262).sub(cu.y.sub(.5).mul(.098)),float(1.455-1.315).sub(bu.y.sub(.5).mul(.118)),bk2).div(.5),u=LV.suitUV({q:vec3(abs(pg.x),pg.y,pg.z),x:pg.x,arm:step(.5,who2.z),leg:step(.5,who2.w),back:bk2,torso:vec2(pg.x,yy),J:ST.J[0]}),a=texture(logo,tile(u)).level(lod),on=step(.5,texture(logo,tile(vec2(.01,.99))).level(0).a);sc=mix(mix(sc,lc,lg.mul(is(0)).mul(on.oneMinus())),mix(a.rgb.mul(.8),dk,e(ed.z).mul(smoothstep(.80,.95,a.a))),on.mul(is(0)))}
    const sa=ed.w.mul(6),seam=max(line(mm.x,.55),max(line(mm.y,.55),line(sa,.55))),stit=max(st(mm.x),max(st(mm.y),st(sa)));sc=sc.mul(seam.mul(-.5).mul(near1).add(1)).mul(stit.mul(-.22).mul(near1).add(1));
    // gloves and boots: black, with pieces in the team's colour that is easiest to see on black
    const lum=c=>dot(c,vec3(.3,.6,.1)),strong=mix(s2,s1,step(lum(s2),lum(s1).mul(.6))),kit=mix(mix(mix(dk.mul(1.5),strong.mul(.9),e(ed.x)),s3,e(ed.y)),dk,e(ed.z)).mul(seam.mul(-.45).mul(near1).add(1)),cl=mix(mix(sc,kit,leather),dk.mul(1.15),is(3));
    const wv=fract(pg.x.add(pg.y.mul(.3)).mul(430)).sub(.5).abs().mul(fract(pg.z.add(pg.y).mul(430)).sub(.5).abs()).mul(near1).mul(leather.oneMinus());
    sm.colorNode=cl.mul(mix(.35,1,mk.w)).mul(speck(flat.add(f.mul(.21)),2.6).z.sub(.5).mul(.20).add(.99)).mul(wv.mul(.5).add(.95));
    // black cloth shows its folds through the sheen of the threads
    sm.roughnessNode=mix(mix(float(.82),.73,smoothstep(.10,.02,lum(sc))),.52,leather).add(speck(flat,5.1).y.sub(.5).mul(.12));sm.aoNode=mk.w;
    const FX=[0,1,2].map(q=>varyingProperty('vec3','fold'+q));{const n=n0;sm.normalNode=mix(normalView,transformNormalToView(vec3(dot(FX[0],n),dot(FX[1],n),dot(FX[2],n)).normalize()),cloth).normalize()}
    // the skeleton: three bones per point, read from a small table the rig fills every frame (this frame's rows, then last frame's)
    sm.positionNode=Fn(()=>{const row=ku.w.add(.5).floor(),P0=vec4(positionGeometry,1),o=vec3(0).toVar(),pv=vec3(0).toVar(),nn=vec3(0).toVar(),rr=[0,1,2].map(()=>vec3(0).toVar());
      const at=(r,b,q)=>textureLoad(rig.tex,ivec2(int(b.mul(3).add(q+.5)),int(r.add(.5))));
      for(const c of['x','y','z']){const b=si[c],w=sw[c],m=[0,1,2].map(q=>at(row,b,q).toVar()),l=[0,1,2].map(q=>at(row.add(NK),b,q).toVar());o.addAssign(vec3(dot(m[0],P0),dot(m[1],P0),dot(m[2],P0)).mul(w));rr.forEach((v,q)=>v.addAssign(m[q].xyz.mul(w)));nn.addAssign(vec3(dot(m[0].xyz,N0),dot(m[1].xyz,N0),dot(m[2].xyz,N0)).mul(w));pv.addAssign(vec3(dot(l[0],P0),dot(l[1],P0),dot(l[2],P0)).mul(w))}
      const up=ku.xyz,left=kr,turn=q=>left.mul(q.x).add(up.mul(q.y)).add(cross(left,up).mul(q.z));positionPrevious.addAssign(turn(pv.sub(P0.xyz)));normalLocal.assign(turn(nn));{const fd=cross(left,up);['x','y','z'].forEach((c,q)=>FX[q].assign(rr[0].mul(left[c]).add(rr[1].mul(up[c])).add(rr[2].mul(fd[c]))))}return positionLocal.add(turn(o.sub(P0.xyz)))})();sm.positionNode.moves=true}
  const suitGeo=j=>{const m=DR.scene.getObjectByName('driver'+j),a=m.geometry.attributes,k=m.scale.x,o=new THREE.BufferGeometry(),B=(n,q,s,t=1)=>{const r=new Float32Array(q.count*s);for(let i=0;i<q.count;i++)for(let e=0;e<s;e++)r[i*s+e]=q.getComponent(i,e)*t;o.setAttribute(n,new THREE.BufferAttribute(r,s))};
    B('position',a.position,3,k);B('normal',a.normal,3);B('mk',a._mk,4);B('si',a._si,4);B('sw',a._sw,3);if(CAR&&SK.car){const L=SK.car.lod[j],u=t=>{const q=atob(t),r=new Uint8Array(q.length);for(let i=0;i<r.length;i++)r[i]=q.charCodeAt(i);return r},id=new Uint16Array(u(L.at).buffer),b=u(L.b),w=u(L.w),si=o.attributes.si,sw=o.attributes.sw;id.forEach((v,i)=>{for(let e=0;e<3;e++){si.setComponent(v,e,b[i*3+e]);sw.setComponent(v,e,w[i*3+e]/255)}})} // the gloves of a car driver: every finger joint is a part of its own
    o.setIndex(new THREE.BufferAttribute(new Uint32Array(m.geometry.index.array),1));return o};
  // each kart keeps its own slot for the whole race, so the motion of every part is known from one frame to the next
  const share=g=>{const o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);return o};
  const make=(geo,mat,n,kind)=>{const g=share(geo),m=new THREE.InstancedMesh(g,mat,n);const at=(k,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);g.setAttribute(k,a);return a};
    if(kind==='hard')m.kc=at('kc',3);if(kind==='id'||kind==='body')m.kid=at('kid',1);if(kind==='suit'){m.kr=at('kr',3);m.ku=at('ku',4);m.kr.setUsage(THREE.DynamicDrawUsage);m.ku.setUsage(THREE.DynamicDrawUsage)}m.receiveShadow=true;m.castShadow=false;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m};
  // body and driver as their shadows need them: points snapped to a grid, what collapses is dropped
  const blunt=(g,q)=>{const p=g.attributes.position,id=new Map(),mp=new Int32Array(p.count),I=g.index.array,ix=[];for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)/q)+','+Math.round(p.getY(i)/q)+','+Math.round(p.getZ(i)/q);let j=id.get(k);if(j===undefined)id.set(k,j=i);mp[i]=j}for(let i=0;i<I.length;i+=3){const a=mp[I[i]],b=mp[I[i+1]],c=mp[I[i+2]];if(a!==b&&b!==c&&a!==c)ix.push(a,b,c)}const o=share(g);o.setIndex(ix);return o};
  const HI=small?2:5,S=lod.map((G,j)=>{const b=n=>bake(G[n].geometry,n),hard=Object.keys(G).filter(n=>!skip.has(n)&&!/tyre|rim/.test(n)),n=j?NK:HI,HG=shapeGeo(A.helmet,HSH,j),g={head:HG.hard,...(KZ?{}:{hard:join(hard.map(b)),wheel:join(wn.map(b)),F:join(['tyreF','rimF','nuts_tyreF','holes_tyreF'].map(b)),R:join(['tyreR','rimR','nuts_tyreR','holes_tyreR'].map(b))}),body:pick(G.body.geometry,['position','normal','uv','color']),helmet:HG.paint,suit:suitGeo(j)};
    if(KZ){Object.assign(g,G.groups);g.body=pick(G.body.geometry,['position','normal','uv','color'])}
    const set=(n,q)=>({hard:make(g.hard,hardKZ,n,'hard'),wheel:make(g.wheel,hardKZ,n,'hard'),head:make(g.head,HMAT[j].hm,n,'id'),F:make(g.F,hardKZ,n*2,'hard'),R:make(g.R,hardKZ,n*2,'hard'),...Object.fromEntries(MORE.filter(k=>g[k]).map(k=>[k,make(g[k],hardKZ,n,'hard')])),body:make(g.body,mats[j].bm,n,'body'),helmet:make(g.helmet,HMAT[j].pm,n,'id'),suit:make(g.suit,sm,n,'suit')});
    const o=set(n);o.n=n;if(j){for(const[k,q]of[['body',.030],['suit',.042],['hard',.030],['helmet',.032],['F',.026],['R',.026]])if(g[k]?.index)g[k]=blunt(g[k],q); /* a point of the shadow map is 22 mm wide */o.cast=set(n)}return o});
  // shadows are always cast by the light version, which only the sun sees (layer 1)
  for(const k in S[1].cast){const m=S[1].cast[k];m.layers.set(1);m.castShadow=true;m.receiveShadow=false}
  const tube=Array.from({length:NK},(_,i)=>hex(['#b8b9bb','#c8102e','#111318','#d8a400'][i%4]));
  const label=(s,q,i)=>{const f=tube[i];for(const k of['hard'])s[k].kc.setXYZ(q,f.r,f.g,f.b),s[k].kc.needsUpdate=true;for(const k of['body','helmet','head'])s[k].kid.setX(q,i),s[k].kid.needsUpdate=true;};
  for(let i=0;i<NK;i++){label(S[1],i,i);label(S[1].cast,i,i)}
  const K=Array.from({length:NK},()=>({slot:-1,empty:false,up:0})),slots=new Int8Array(HI).fill(-1);
  const M=new THREE.Matrix4(),N=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),Q3=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),p=new V(),one=new V(1,1,1),nil=new V(0,0,0),hp=new V(),fr=new THREE.Frustum(),PM=new THREE.Matrix4(),sph=new THREE.Sphere(new V(),1.4);
  const SWm=new THREE.Matrix4(),SWi=new THREE.Matrix4().makeTranslation(-SW.x,-SW.y,-SW.z),W4=[0,1,2,3].map(()=>new THREE.Matrix4()),HM=new THREE.Matrix4(),HB=new THREE.Matrix4();
  const parts=['hard','wheel','head','F','R',...MORE,'body','helmet','suit'],PIN=new V(.385,.127,1.045),UPM=[new THREE.Matrix4(),new THREE.Matrix4()],AXM=new THREE.Matrix4(),LVM=new THREE.Matrix4(),LEV=KZ?A.kz0.scene.getObjectByName('gearlever').userData.org:null;
  const blank=(s,q)=>{for(const k of parts)if(!s[k])continue;else if(k==='F'||k==='R'){s[k].setMatrixAt(q*2,Z);s[k].setMatrixAt(q*2+1,Z)}else s[k].setMatrixAt(q,Z)};
  const put=(s,q,i,hide)=>{const e=M.elements;s.hard.setMatrixAt(q,M);s.body.setMatrixAt(q,M);s.suit.setMatrixAt(q,hide==='all'?Z:M);s.wheel.setMatrixAt(q,SWm);if(s.axle){s.axle.setMatrixAt(q,AXM);s.upL.setMatrixAt(q,UPM[0]);s.upR.setMatrixAt(q,UPM[1]);s.lever.setMatrixAt(q,LVM)}s.head.setMatrixAt(q,hide?Z:HM);s.helmet.setMatrixAt(q,hide?Z:HM);for(let w=0;w<4;w++)(w<2?s.F:s.R).setMatrixAt(q*2+w%2,W4[w]);
    s.suit.kr.setXYZ(q,e[0],e[1],e[2]);const o=i*16;for(let c=0;c<3;c++){hdat[o+8+c]=e[c];hdat[o+12+c]=e[4+c]}htex.needsUpdate=true;s.suit.ku.setXYZW(q,e[4],e[5],e[6],i)};
  // what the race says about each kart's damage, turned into what is drawn. key changes whenever something does
  const hurt=Array.from({length:NK},()=>({nose:0,left:0,right:0,rear:0,off:0,side:1}));let lastRace=null,evN=0;
  const NL=6,SH=70,lm=mats[1].bm.clone();lm.colorNode=mats[1].bm.colorNode;lm.roughnessNode=mats[1].bm.roughnessNode;lm.aoNode=mats[1].bm.aoNode;lm.positionNode=null;lm.side=THREE.DoubleSide;const loose=CAR?{}:Object.fromEntries(Object.keys(PAN).map(n=>{const m=make(share(PGEO[n]),lm,NL,'body');m.castShadow=true;m.visible=false;for(let i=0;i<NL;i++)m.setMatrixAt(i,Z);return[n,m]}));
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,-.5,.6,.03,-.3,.1,-.02,.6,-.5,0,-.5,.1,-.02,.6,-.7,.04,.2],3));sg.computeVertexNormals();const sm2=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide,roughness:.45}),shard=new THREE.InstancedMesh(sg,sm2,SH);shard.frustumCulled=false;shard.castShadow=true;shard.receiveShadow=true;shard.setColorAt(0,new THREE.Color(1,1,1));scene.add(shard);
  const bits=[],free={n:0,s:0},toss=(mesh,slot,x,y,z,vx,vy,vz,sz,rest)=>{const b=bits.find(q=>q.mesh===mesh&&q.slot===slot)||(bits.push({mesh,slot}),bits.at(-1));Object.assign(b,{x,y,z,vx,vy,vz,sz,rest,y0:y-.25,q:new THREE.Quaternion().random(),ax:new V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),w:9+Math.random()*12,still:false})};
  for(let i=0;i<SH;i++)shard.setMatrixAt(i,Z);for(const s of[S[0],S[1],S[1].cast])for(let q=0;q<(s===S[0]?HI:NK);q++)blank(s,q);
  const smash=(k,part,level)=>{const c=kartColours(k.drv??k.id),sy=Math.sin(k.yaw),cy=Math.cos(k.yaw),lx=part==='left'?.55:part==='right'?-.55:0,lz=part==='nose'?1.4:part==='rear'?-.2:.5,x=k.x+cy*lx+sy*lz,z=k.z-sy*lx+cy*lz;
    for(let i=0,n=level>1?11:5;i<n;i++){const s=free.s++%SH,r=()=>Math.random()-.5;toss(shard,s,x+r()*.3,k.y+.15,z+r()*.3,sy*k.v*.65+r()*5,1.2+Math.random()*2.6,cy*k.v*.65+r()*5,.035+Math.random()*.085,.008);shard.setColorAt(s,hex(Math.random()<.6?c[0]:Math.random()<.5?c[1]:'#1a1b1e'))}shard.instanceColor.needsUpdate=true};
  const kw=CAR?null:new KartWrecks(PBOX),wreck=nat?new Wrecks(nat,A.nat):kw;if(nat)wreck.toss=(x,y,z,vx,vy,vz)=>{const s=free.s++%SH;toss(shard,s,x,y,z,vx,vy,vz,.05+Math.random()*.11,.006);shard.setColorAt(s,hex('#0c0c0d'));shard.instanceColor.needsUpdate=true};
  const readDamage=race=>{if(race!==lastRace){lastRace=race;wreck?.reset();evN=0;bits.length=0;for(let i=0;i<SH;i++)shard.setMatrixAt(i,Z);shard.instanceMatrix.needsUpdate=true;for(const h of hurt)Object.assign(h,{nose:0,left:0,right:0,rear:0,off:0,pod:0,tail:0});for(let i=0;i<NK;i++)hdat.fill(0,i*16,i*16+8);htex.needsUpdate=true}
    for(;evN<race.events.length;evN++){const e=race.events[evN];if(e.type==='damage'){const k=race.karts.find(k=>k.id===e.id);if(k)smash(k,e.part,e.level)}}
    for(const k of race.karts){const h=hurt[k.id],d=k.dmg;if(!d)continue;const q=v=>Math.round((v||0)*40)/40,n=q(d.nose),l=q(d.left),r=q(d.right),b=q(d.rear),o=d.noseOff||0,pp=(d.pod?.[0]||0)+4*(d.pod?.[1]||0),tl=d.tail||0;if(n!==h.nose||l!==h.left||r!==h.right||b!==h.rear||o!==h.off||pp!==h.pod||tl!==h.tail){
      Object.assign(h,{nose:n,left:l,right:r,rear:b,off:o,pod:pp,tail:tl,side:(k.id*7+(race.seed|0))%2?1:-1});if(!nat)d.side=h.side;hdat.set([n,l,r,b,o,h.side,pp,tl],k.id*16);htex.needsUpdate=true}}};
  const fly=dt=>{if(!bits.length||!(dt>0))return;let b=0;for(const o of bits){if(o.still)continue;o.vy-=9.81*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const g=o.y0+.02;Q2.setFromAxisAngle(o.ax,o.w*dt);o.q.premultiply(Q2);if(o.y<g+o.rest){o.y=g+o.rest;o.vy=Math.abs(o.vy)>.7?-o.vy*.32:0;const f=Math.exp(-dt*(o.vy?2:5));o.vx*=f;o.vz*=f;o.w*=Math.exp(-dt*7);if(!o.vy){Q2.setFromAxisAngle(E0,Math.atan2(2*(o.q.w*o.q.y+o.q.x*o.q.z),1-2*(o.q.y*o.q.y+o.q.x*o.q.x)));o.q.slerp(Q2,Math.min(1,dt*12))}if(Math.hypot(o.vx,o.vz)<.05&&!o.vy&&o.w<.05)o.still=true}
      N.compose(p.set(o.x,o.y,o.z),o.q,hp.setScalar(o.sz));o.mesh.setMatrixAt(o.slot,N);b=1}if(b)shard.instanceMatrix.needsUpdate=true};const E0=new V(0,1,0),EX=new V(1,0,0),sp0=new V();
  const lay=()=>{for(const n in loose){const m=loose[n],L=kw.panels(n);if(!L.length&&!m.visible)continue;m.visible=L.length>0;L.slice(0,NL).forEach(([id,W],i)=>{m.setMatrixAt(i,W);if(m.kid.getX(i)!==id){m.kid.setX(i,id);m.kid.needsUpdate=true}});m.count=Math.max(1,Math.min(NL,L.length));if(!L.length)m.setMatrixAt(0,Z);m.instanceMatrix.needsUpdate=true}};
  let shown=NK;
  // paint the first field in small steps, so that the browser can hand each picture on before the next one
  let natRace=null;
  const self={async first(mark=()=>{}){setDrivers(drivers);let i=0;while(ready){work(12);++i%10||mark('painted '+i);await new Promise(r=>setTimeout(r,4))}},K,S,paints:hel,rig,loose,shard,nat,wreck,setDrivers,work,update(dt,race,camera,opt={}){PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fr.setFromProjectionMatrix(PM,camera.coordinateSystem);const tan=Math.tan(camera.fov*Math.PI/360),far=opt.lod??8.5,max=Math.min(HI,opt.max??4);
    // the nearest few in view get the full model; they keep it until they are clearly further away, so nothing flickers between versions
    const seen=[];race.karts.forEach(k=>{const i=k.id,o=K[i];sph.center.set(k.x,k.y+.4,k.z);const d=Math.hypot(k.x-camera.position.x,k.y-camera.position.y,k.z-camera.position.z)*tan*(o.slot>=0?.78:1);o.want=false;if(fr.intersectsSphere(sph)&&d<far)seen.push([d,o,i]);hel.use(i,Math.min(1,(race.t||0)/1500)*.45+(o.mud=Math.min(.4,(o.mud||0)+(k.wheels?.[0]?.grass&&k.v>4?dt*.10:0))),Math.min(1,(race.t||0)/1800))});seen.sort((a,b)=>a[0]-b[0]);for(let i=0;i<Math.min(max,seen.length);i++)seen[i][1].want=true;
    for(const o of K)if(o.slot>=0&&!o.want){slots[o.slot]=-1;blank(S[0],o.slot);o.slot=-1}
    K.forEach((o,i)=>{if(o.want&&o.slot<0){const q=slots.indexOf(-1);if(q>=0){slots[q]=i;o.slot=q;label(S[0],q,i)}}});
    // cars of the session before that do not take part in this one: a test has six, the race before it had 28
    if(nat&&race!==natRace){natRace=race;const here=new Set(race.karts.map(k=>k.id));for(let i=0;i<28;i++)if(!here.has(i)&&nat.cars[i]?.on)nat.remove(i)}
    if(race.karts.length<shown)for(let i=race.karts.length;i<shown;i++){blank(S[1],i);blank(S[1].cast,i);if(K[i].slot>=0){slots[K[i].slot]=-1;blank(S[0],K[i].slot);K[i].slot=-1}}shown=race.karts.length;if(!opt.bare)hel.want([...new Set([...(hel.extra||[]),...seen.map(q=>q[2])])]);
    readDamage(race);fly(dt);if(wreck&&!opt.bare){wreck.update(dt,camera.position,race);if(kw)lay()}work(6);rig.update(dt,race);strips?.fly(dt);
    for(const k of race.karts){const i=k.id,o=K[i];E.set(-(k.pitch||0)-(o.tip||0),k.yaw||0,k.roll||0,'YXZ');Q.setFromEuler(E);M.compose(p.set(k.x,k.y+(o.up||0),k.z),Q,one);const X0=kw&&!opt.bare?kw.see(k,race,dt,M):null;if(X0&&X0.drop){E.set(-(k.pitch||0)-(o.tip||0)+X0.pitch,k.yaw||0,(k.roll||0)+X0.roll,'YXZ');M.compose(p.set(k.x,k.y+(o.up||0)-X0.drop,k.z),Q.setFromEuler(E),one)}
      const D=rig.D[i];HM.multiplyMatrices(M,D.head);strips?.take(k,D,M,HM);Q2.setFromAxisAngle(SA,D.wheel);SWm.compose(SW,Q2,one).multiply(SWi).premultiply(M);const st=(k.steer||0)*1.7;
      const w=k.wheels||[];for(let q=0;q<4;q++){const L=q%2===0?1:-1,x=X0?.wheels[q],ang=x?.stop?1:w[q]?.ang||0,fs=st+(x?.toe||0),cm=x?.cam||0;if(x?.off){const m=kw.wheel(i,q);if(m){W4[q].copy(m);if(KZ&&L<0)W4[q].multiply(N.makeRotationY(Math.PI))}else W4[q].copy(Z);if(KZ&&q<2){E.set(0,fs,0,'YXZ');UPM[q].compose(hp.set(L*PIN.x,PIN.y,PIN.z),Q2.setFromEuler(E),one).premultiply(M)}continue}if(q<2){E.set(0,fs,cm,'YXZ');Q2.setFromEuler(E);E.set(ang,0,0);Q2.multiply(Q3.setFromEuler(E));p.set(L*.525,.127,1.045)}else{if(x?.stop){E.set(0,x.toe,cm,'YXZ');Q2.setFromEuler(E);E.set(ang,0,0);Q2.multiply(Q3.setFromEuler(E))}else{E.set(ang,0,0);Q2.setFromEuler(E)}if(x?.wob){E.set(0,0,x.wob);Q2.multiply(Q3.setFromEuler(E))}p.set(L*.61,.139,0)}if(x?.stop){p.x+=x.x;p.z+=x.z;p.y=x.y}if(KZ){const a=L>0?ang:-ang;if(x?.stop)sp0.copy(p);E.set(0,q<2||x?.stop?fs:0,cm,'YXZ');Q2.setFromEuler(E);if(q<2){p.set(L*.14,0,0).applyQuaternion(Q2).add(hp.set(L*PIN.x,PIN.y,PIN.z));UPM[q].compose(hp,Q2,one).premultiply(M)}if(L<0)Q2.multiply(Q3.setFromAxisAngle(E0,Math.PI));Q2.multiply(Q3.setFromAxisAngle(EX,a));if(x?.wob){E.set(0,0,x.wob);Q2.multiply(Q3.setFromEuler(E))}if(x?.stop)p.copy(sp0)}W4[q].compose(p,Q2,one).premultiply(M)}
      if(KZ){AXM.compose(p.set(0,.139,0),Q2.setFromAxisAngle(EX,w[2]?.ang||0),one).premultiply(M);LVM.compose(p.fromArray(LEV),Q2.setFromAxisAngle(EX,D.lever||0),one).premultiply(M)}
      if(nat&&opt.hide===i)nat.display({gear:k.gear,v:Math.abs(k.v),rpm:k.rpm||1800,lap:k.lap,pos:k.pos,time:k.lap>0&&!k.fin?Math.max(0,race.t-k.lapStart):0,last:k.last});
      if(nat){const w=k.wheels||[],dm=k.dmg||{},u=k.wet??race.wet??0;if(!nat.cars[i].spec&&k.drv)nat.livery(i,specOf(k.drv));if(k.y<-50)nat.remove(i);else{const P={x:k.x,y:k.y+(o.up||0),z:k.z,yaw:k.yaw,pitch:(k.pitch||0)+(o.tip||0),roll:k.roll},X=opt.bare?null:wreck.car(k,race,dt,P);nat.set(i,{...P,steer:k.steer,belts:!o.empty&&!opt.bare,drs:k.drs||0,flat:X?.flat,scuff:X?.scuff,loose:X?.loose,wheels:[0,1,2,3].map(q=>({...X?.wheels[q],off:self.tyres?.get(i)?.own[q]||X?.wheels[q].off,ang:w[q]?.ang||0,travel:cl1((w[q]?.load??1)-1)})),heat:HEAT(k,dt),rain:u>.4?1:0,wet:u,damp:u,tyres:self.tyres?tyresOf(self,k,i):undefined,dirt:.12+.5*Math.min(1,(race.t||0)/900)+(w[0]?.grass||0)*.2,screen:1,damage:self.spare?.has(k.id)?(e=>({nose:e.nose,...(e.whole?{}:dm.noseOff===2?{fwing:1}:{[(dm.side||1)>0?'fwL':'fwR']:1})}))(self.spare.get(k.id)):X?X.damage:NONE})}}
      const gone=opt.bare||o.empty,hide=gone?'all':opt.hide===i;if(o.slot>=0){put(S[0],o.slot,i,hide);blank(S[1],i)}else put(S[1],i,i,hide);put(S[1].cast,i,i,gone?'all':false)}
    // only as many copies as reach the last kart in the picture (shadows: the last one whose shadow may fall into it); one always stays, so that no shader is built late
    // the shadow map covers 34 m to each side of the subject (from close by its middle lies a quarter of the way to the camera, see main.js): karts outside of it need not be drawn into it
    const S_=U.sun.value,F_=U.focus.value,hl=Math.hypot(S_.x,S_.z)||1,ax=S_.z/hl,az=-S_.x/hl,cp=camera.position,qf=!opt.bare&&Math.hypot(cp.x-F_.x,cp.z-F_.z)<30?.25:0,fx_=F_.x+(cp.x-F_.x)*qf,fy_=F_.y+(cp.y-F_.y)*qf,fz_=F_.z+(cp.z-F_.z)*qf,inSh=k=>{const x=k.x-fx_,y=k.y-fy_,z=k.z-fz_,a=x*ax+z*az,b=S_.y*az*x+(S_.z*ax-S_.x*az)*y-S_.y*ax*z;return Math.abs(a)<36.5&&Math.abs(b)<36.5};
    let nv=1,nc=1;for(const k of race.karts){sph.center.set(k.x,k.y+.4,k.z);sph.radius=12;if(k.id>=nc&&inSh(k)&&fr.intersectsSphere(sph))nc=k.id+1;sph.radius=3;if(k.id>=nv&&fr.intersectsSphere(sph))nv=k.id+1}sph.radius=1.4;let n0=0;slots.forEach((q,i)=>{if(q>=0)n0=i+1});for(const[s,n]of[[S[0],n0||1],[S[1],nv],[S[1].cast,nc]])for(const k of parts)if(s[k])s[k].count=k==='F'||k==='R'?n*2:n;
    if(nat){if(self.tyres){let g=28;for(const[i,J]of self.tyres){if(g>31)break;const k=race.karts.find(k=>k.id===i);if(!k||!J.set)continue;nat.set(g,{x:J.x,y:J.y,z:J.z,yaw:J.yaw,only:1,tyres:J.set,wheels:J.off.map(o=>({off:o})),damp:race.wet||0,dirt:.1});g++}for(;g<32;g++)nat.cars[g].on&&nat.remove(g)}nat.update(camera);for(const s of[S[0],S[1],S[1].cast])for(const k of NOPE)if(s[k])s[k].count=0}
    S[0].n=0;for(const q of slots)if(q>=0)S[0].n++;for(const s of[S[0],S[1],S[1].cast])for(const k of parts){if(!s[k])continue;s[k].visible=!NOPE.has(k)&&(s!==S[0]||S[0].n>0);s[k].instanceMatrix.needsUpdate=true;if(k==='suit')s[k].kr.needsUpdate=s[k].ku.needsUpdate=true}
    // for the smoothing filter a wheel moves with the kart and does not turn, or it looks for the rubber in the wrong place
    for(const s of[S[0],S[1]])for(const k of['F','R']){const o=s[k],P=o?.__previous;if(!P)continue;const A=P.array,B=o.instanceMatrix.array;for(let i=0;i<A.length;i+=16)for(let c=0;c<11;c++)A[i+c]=B[i+c];o.__touch(o.instanceMatrix.version)}},
    // used once while loading: everything on, so the graphics chip has every shader ready before the race
    warm(on){for(const k of parts)if(!NOPE.has(k))S[0][k].visible=on;for(const n in loose)loose[n].visible=on;nat?.warm?.(on)}};return self}
