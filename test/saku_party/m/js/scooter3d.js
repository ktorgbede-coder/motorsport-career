// The marshals' scooter in 3D (a plain 125, nobody's make), and how two people sit on it. js/scooter.js decides where it is; marshals.js gives the people their bodies.
// Axes of the scooter: x left, y up, z ahead, origin on the ground half way between the wheels. One mesh material; `vm` says what a surface is:
//   0..0.99 plain, that much metal | 2 tyre | 3 headlamp | 4 tail lamp | 5 indicator | 6 painted panel (livery and lettering come from the place on the machine) | 7 seat cover
import * as THREE from 'three/webgpu';
import {attribute,positionGeometry,normalGeometry,texture,vec2,vec3,float,mix,smoothstep,step,abs,atan,fract,fwidth,sin,uniform,max,min,normalView} from 'three/tsl';
import {canvas,U} from './world.js';import {SK,hq,hold} from './ceremony.js';import {WB,BOARD,MOUNT} from './scooter.js';
const V=THREE.Vector3,Qt=THREE.Quaternion,M4=THREE.Matrix4,PI=Math.PI,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,v3=(x=0,y=0,z=0)=>new V(x,y,z),Y=v3(0,1,0),X=v3(1,0,0);
const Eu=new THREE.Euler(),qe=(x,y,z)=>new Qt().setFromEuler(Eu.set(x,y,z,'YXZ'));
export const RW=.240,AX=[.67,-.67];                     // radius of the wheels, axles
const H0=v3(0,.24,.635),HD=v3(0,Math.cos(.455),-Math.sin(.455)); // steering head: a point on its axis, and the axis
const ON=[.95,.20,.012],WH=[.80,.80,.77],BK=[.018,.018,.020],GR=[.055,.057,.062],AL=[.55,.56,.58],ST=[.42,.43,.45];
const lin=(K,z)=>{const n=K.length;if(z>=K[0][0])return K[0];for(let i=0;i<n-1;i++)if(z>=K[i+1][0]){const t=(K[i][0]-z)/(K[i][0]-K[i+1][0]);return K[i].map((v,e)=>lerp(v,K[i+1][e],t))}return K[n-1]};

class Kit{constructor(q){this.q=q;this.L=[]}
  push(g,c,ro=.5,vm=0,f){g=g.index?g.toNonIndexed():g;if(f)g.applyMatrix4(f);const n=g.attributes.position.count,a=new Float32Array(n*4),b=new Float32Array(n).fill(vm);for(let i=0;i<n;i++)a.set([c[0],c[1],c[2],ro],i*4);this.L.push([g.attributes.position.array,g.attributes.normal.array,a,b]);return this}
  seg(n){return Math.max(5,Math.round(n*this.q))}
  // skin over rings of points, rounded ends
  loft(R,c,ro,vm,caps=true){const m=R[0].length,n=R.length,P=[],I=[];for(const r of R)for(const p of r)P.push(...p);for(let j=0;j<n-1;j++)for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
    if(caps)for(const[j,s]of[[0,1],[n-1,0]]){const k=P.length/3;let x=0,y=0,z=0;for(const p of R[j]){x+=p[0]/m;y+=p[1]/m;z+=p[2]/m}P.push(x,y,z);for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m;s?I.push(b,a,k):I.push(a,b,k)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);{ // outside out
      const p=(i)=>v3(P[i*3],P[i*3+1],P[i*3+2]);let v=0;for(let i=0;i<I.length;i+=3)v+=p(I[i]).dot(p(I[i+1]).cross(p(I[i+2])));if(v<0)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I)}g.computeVertexNormals();return this.push(g,c,ro,vm)}
  // body along z from keys [z, half width, y low, y high, squareness]
  along(K,c,ro,vm,n=30,N=22){const m=this.seg(n),J=this.seg(N),R=[],z0=K[0][0],z1=K.at(-1)[0],C=K.length;for(let j=0;j<=J;j++){const u=(1-Math.cos(PI*j/J))/2,z=lerp(z0,z1,u),q=[0,1,2,3,4].map(e=>{let i=0;while(i<C-2&&K[i+1][0]>z)i++;const a=K[Math.max(0,i-1)],b=K[i],d=K[i+1],f=K[Math.min(C-1,i+2)],h=b[0]-d[0],t=(b[0]-z)/h,m0=(d[e]-a[e])/((a[0]-d[0])||1)*h,m1=(f[e]-b[e])/((b[0]-f[0])||1)*h;return(1+2*t)*(1-t)**2*b[e]+t*(1-t)**2*m0+t*t*(3-2*t)*d[e]+t*t*(t-1)*m1}),r=[];
      for(let i=0;i<m;i++){const a=i/m*2*PI,k=2/(q[4]||2.6),C_=Math.cos(a),S_=Math.sin(a);r.push([Math.sign(C_)*Math.abs(C_)**k*q[1],lerp(q[2],q[3],.5+.5*Math.sign(S_)*Math.abs(S_)**k),z])}R.push(r)}return this.loft(R,c,ro,vm)}
  tube(P,r,c,ro=.4,vm=.6,n=10,k=6){const cv=new THREE.CatmullRomCurve3(P.map(p=>v3(...p)));return this.push(new THREE.TubeGeometry(cv,Math.max(2,Math.round((P.length-1)*k*this.q)),r,this.seg(n)),c,ro,vm)}
  rod(a,b,r,c,ro=.4,vm=.6,n=12,r2=r){const A=v3(...a),B=v3(...b),g=new THREE.CylinderGeometry(r2,r,A.distanceTo(B),this.seg(n));g.applyQuaternion(new Qt().setFromUnitVectors(Y,B.clone().sub(A).normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return this.push(g,c,ro,vm)}
  ball(x,y,z,a,b,d,c,ro,vm,rx=0,ry=0,rz=0,n=20){const g=new THREE.SphereGeometry(1,this.seg(n),this.seg(n*.7));return this.push(g,c,ro,vm,new M4().compose(v3(x,y,z),qe(rx,ry,rz),v3(a,b,d)))}
  box(w,h,d,x,y,z,c,ro,vm,rx=0,ry=0,rz=0,e=.004){const s=new THREE.Shape(),a=w/2-e,b=h/2-e;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*e),bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:this.q>.6?2:1});g.translate(0,0,-d/2+e);return this.push(g,c,ro,vm,new M4().compose(v3(x,y,z),qe(rx,ry,rz),v3(1,1,1)))}
  // profile [radius, x] turned round the axle
  disc(P,c,ro,vm,n=48,x=0){const g=new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(p[0],p[1])),this.seg(n));g.rotateZ(-PI/2);g.translate(x,0,0);return this.push(g,c,ro,vm)}
  // flat shape in the plane of y and z, d thick, its middle at x
  plate(P,d,x,c,ro,vm,e=.004,holes=[]){const s=P instanceof THREE.Shape?P:new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1])));s.holes.push(...holes);const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*e),bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:this.q>.6?2:1,curveSegments:this.seg(16)});g.rotateY(-PI/2);g.translate(x+d/2-e,0,0);return this.push(g,c,ro,vm)} // shape x -> z, y -> y
  done(){let n=0;for(const l of this.L)n+=l[3].length;const o=new THREE.BufferGeometry();[['position',3],['normal',3],['vc',4],['vm',1]].forEach(([k,s],e)=>{const r=new Float32Array(n*s);let q=0;for(const l of this.L){r.set(l[e],q);q+=l[e].length}o.setAttribute(k,new THREE.BufferAttribute(r,s))});this.L=[];return o}}

// ---------------------------------------------------------------- the parts
function wheel(q,rear){const k=new Kit(q),W=rear?.060:.054,R=RW,ri=.158;
  {const P=[];const n=q>.6?16:8;for(let i=0;i<=n;i++){const a=lerp(-2.25,2.25,i/n);P.push([ri+.012+(R-ri-.012)*(.36+.64*Math.max(0,Math.cos(a*.69))**.9)*(i===0||i===n?.55:1),Math.sin(cl(a,-1.57,1.57))*W*(Math.abs(a)>1.57?lerp(1,.72,(Math.abs(a)-1.57)/.68):1)])}k.disc(P,[.020,.020,.021],.86,2,72)}
  const w=W*.74;k.disc([[ri-.022,-w+.012],[ri-.006,-w],[ri+.016,-w-.002],[ri+.018,-w+.010],[ri-.004,-w+.016],[ri-.014,0],[ri-.004,w-.016],[ri+.018,w-.010],[ri+.016,w+.002],[ri-.006,w],[ri-.022,w-.012],[ri-.026,0],[ri-.022,-w+.012]],GR,.38,.45,56);
  // five pairs of spokes
  for(let i=0;i<5;i++)for(const e of[-1,1]){const a=i/5*2*PI,b=a+e*.20,p=(r,t,x)=>[x,Math.cos(t)*r,Math.sin(t)*r],m=q>.6?6:2,R_=[];for(let j=0;j<=m;j++){const u=j/m,r=lerp(.030,ri-.018,u),t=lerp(a+e*.42,b,Math.sqrt(u)),h=lerp(.013,.009,u),d=lerp(.030,.022,u);R_.push([[-d,-h],[-d*.4,-h*1.15],[d*.4,-h*1.15],[d,-h],[d,h],[d*.4,h*1.15],[-d*.4,h*1.15],[-d,h]].map(([x,y])=>{const c=p(r,t,x);return[x,c[1]-Math.sin(t)*y,c[2]+Math.cos(t)*y]}))}k.loft(R_,GR,.36,.45,false)}
  k.disc([[.001,-w-.004],[.030,-w-.004],[.036,-w+.01],[.036,w-.01],[.030,w+.004],[.001,w+.004]],GR,.4,.45,24);k.disc([[.001,-W-.022],[.010,-W-.022],[.011,-W-.012],[.011,W+.012],[.010,W+.022],[.001,W+.022]],ST,.3,.9,12);
  if(!rear){const s=-.070,sh=new THREE.Shape(),h=[];sh.absarc(0,0,.108,0,2*PI);{const c=new THREE.Path();c.absarc(0,0,.066,0,2*PI);h.push(c)}if(q>.6)for(let i=0;i<24;i++){const a=i/24*2*PI,r=i%2?.079:.095,c=new THREE.Path();c.absarc(Math.cos(a)*r,Math.sin(a)*r,.0042,0,2*PI);h.push(c)}k.plate(sh,.004,s,[.50,.50,.51],.22,.95,.0006,h);for(let i=0;i<5;i++){const a=i/5*2*PI+.3;k.rod([s,Math.cos(a)*.030,Math.sin(a)*.030],[s,Math.cos(a)*.070,Math.sin(a)*.070],.006,BK,.5,.3,6)}k.rod([s-.003,0,0],[-w,0,0],.032,AL,.4,.8,16)}
  // valve
  k.rod([w-.012,ri-.024,0],[w+.004,ri-.050,.0],.0035,BK,.6,0,6);return k.done()}
function body(q){const k=new Kit(q),m=k.seg(34);
  // front shield: rings lie flat, the front is round, the back nearly even
  {const K=[[.985,.055,.335,.265,2.2],[.965,.095,.372,.262,2.4],[.90,.148,.440,.275,2.6],[.82,.190,.505,.290,2.6],[.72,.215,.545,.300,2.6],[.60,.222,.548,.305,2.5],[.52,.214,.520,.308,2.5],[.44,.200,.405,.302,2.8],[.31,.170,.385,.285,3],[.255,.130,.360,.270,3]],R=[],J=k.seg(24);for(let j=0;j<=J;j++){const y=lerp(K[0][0],K.at(-1)[0],j/J),e=lin(K,y),r=[];for(let i=0;i<m;i++){const a=i/m*2*PI,c=Math.cos(a),s=Math.sin(a),n=2/(s>0?e[4]*.86:5),z0=e[3]+(e[2]-e[3])*.22;r.push([Math.sign(c)*Math.abs(c)**n*e[1],y,z0+(s>0?e[2]-z0:z0-e[3])*Math.sign(s)*Math.abs(s)**n])}R.push(r)}k.loft(R,WH,.24,6)}
  // inner side of the shield: dark plastic with a glove box and a hook
  k.along([[.300,.085,.44,.88,3],[.285,.150,.40,.915,3.4],[.262,.165,.385,.92,3.6],[.245,.135,.42,.88,3.4]],GR,.62,0,28,6);k.box(.22,.15,.012,0,.765,.243,[.045,.046,.050],.55,0,0,0,0,.005);k.rod([0,.705,.238],[0,.705,.215],.012,ST,.3,.9,12);k.tube([[0,.60,.245],[0,.585,.215],[0,.605,.195],[0,.625,.200]],.006,AL,.35,.9,8);
  // floor with its rubber mats, and the sill under it
  k.along([[.355,.120,.262,.350,3],[.31,.180,.255,.345,4],[.20,.202,.250,.335,5],[.05,.204,.250,.335,5],[-.05,.190,.255,.345,4],[-.12,.150,.27,.36,3]],GR,.66,0,30,12);if(q>.6)for(const s of[1,-1])for(let i=0;i<4;i++)k.box(.016,.010,.27,s*(.055+i*.036),.338,.115,[.022,.022,.023],.9,0,0,0,0,.004);
  k.along([[.30,.150,.225,.268,3],[.18,.196,.215,.268,4],[-.04,.196,.215,.268,4],[-.20,.165,.23,.30,3]],ON,.26,6,26,8);
  // rear body
  k.along([[.015,.085,.315,.655,3],[-.03,.130,.310,.690,3.2],[-.12,.162,.345,.705,3.2],[-.28,.186,.435,.720,3],[-.46,.196,.505,.752,2.8],[-.64,.184,.565,.776,2.6],[-.80,.150,.625,.790,2.4],[-.91,.105,.668,.797,2.3],[-.975,.050,.700,.785,2.1]],WH,.24,6,40,30);
  // seat: rider low, passenger a step higher; piping along the edge
  k.along([[.035,.040,.690,.725,2.2],[.0,.085,.682,.762,2.6],[-.08,.118,.690,.776,2.8],[-.22,.156,.702,.777,3],[-.32,.164,.710,.784,3],[-.385,.155,.716,.822,3],[-.46,.156,.735,.846,3],[-.62,.150,.755,.853,3],[-.76,.126,.772,.852,2.8],[-.83,.080,.785,.838,2.4],[-.855,.035,.795,.820,2]],[.022,.022,.024],.62,7,34,34);
  for(const s of[1,-1])k.tube([[s*.080,.722,.0],[s*.117,.730,-.08],[s*.156,.738,-.22],[s*.163,.745,-.32],[s*.156,.765,-.42],[s*.152,.785,-.55],[s*.144,.795,-.68],[s*.112,.802,-.78]],.0028,ON,.5,0,6,3);
  // grab rail
  {const h=[[.128,.770,-.60],[.152,.812,-.68],[.150,.846,-.79],[.118,.858,-.90],[.05,.862,-.955],[0,.862,-.962]];k.tube([...h,...h.slice(0,-1).reverse().map(p=>[-p[0],p[1],p[2]])],.0125,GR,.45,.3,12,5);for(const s of[1,-1])k.rod([s*.10,.79,-.86],[s*.105,.855,-.905],.011,GR,.45,.3)}
  // lamps: a dark glass band across the nose, daylight strips above it, indicators, tail
  k.ball(0,.735,.512,.150,.050,.036,[.010,.011,.013],.07,3,-.22,0,0,30);for(const s of[1,-1]){k.ball(s*.158,.795,.425,.038,.013,.030,[.75,.30,.02],.12,5,-.3,s*.75,s*-.45,14);k.ball(s*.125,.742,-.905,.026,.013,.045,[.75,.28,.02],.12,5,0,s*-.45,0,14)}
  k.ball(0,.752,-.962,.082,.020,.028,[.42,.010,.008],.10,4,0,0,0,24);
  // tail guard with an empty plate
  k.plate([[-.86,.655],[-.955,.665],[-1.040,.495],[-1.010,.480],[-.93,.585],[-.85,.600]],.105,0,BK,.6,0,.006);k.box(.205,.150,.006,0,.555,-1.030,BK,.5,0,.45,0,0,.002);k.box(.190,.135,.004,0,.5545,-1.0345,[.74,.74,.72],.35,0,.45,0,0,.0015);k.ball(0,.640,-1.000,.024,.012,.012,[.7,.7,.7],.2,0);
  // inside of the wheel arch and the frame that shows underneath
  k.along([[-.30,.085,.40,.56,3],[-.50,.100,.485,.60,3],[-.80,.095,.52,.66,3]],BK,.85,0,16,6);k.tube([[.10,.24,.30],[.10,.20,.16],[.10,.19,-.10],[.10,.26,-.30],[.10,.42,-.45]],.016,BK,.5,.3,10);k.tube([[-.10,.24,.30],[-.10,.20,.16],[-.10,.19,-.10],[-.10,.26,-.30],[-.10,.42,-.45]],.016,BK,.5,.3,10);
  // stands, folded away
  k.tube([[.105,.175,-.20],[.125,.120,-.36],[.150,.110,-.46]],.010,BK,.5,.4);k.tube([[-.105,.175,-.20],[-.12,.120,-.36],[-.145,.110,-.46]],.010,BK,.5,.4);k.rod([.14,.112,-.44],[-.14,.112,-.44],.009,BK,.5,.4);k.tube([[.165,.225,.02],[.185,.180,-.12],[.180,.168,-.22]],.009,ST,.4,.8);
  // the passenger's foot rests
  for(const s of[1,-1]){k.rod([s*.13,.345,-.235],[s*.185,.358,-.245],.014,AL,.4,.8);k.box(.088,.022,.040,s*.225,.360,-.245,[.024,.024,.025],.88,0,0,0,0,.006);k.rod([s*.18,.352,-.245],[s*.262,.352,-.245],.009,AL,.35,.9,8)}
  return k.done()}
// engine and swing arm: hangs on the rear axle
function engine(q){const k=new Kit(q),A=[-.245,.285],B=[-.67,.24],cap=(r0,r1)=>{const s=new THREE.Shape(),d=Math.hypot(A[0]-B[0],A[1]-B[1]),t=Math.atan2(A[1]-B[1],A[0]-B[0]),f=Math.acos((r0-r1)/d);s.absarc(A[0],A[1],r0,t-f,t+f);s.absarc(B[0],B[1],r1,t+f,t-f+2*PI);return s};
  k.plate(cap(.098,.088),.060,.118,AL,.46,.75,.010);k.plate(cap(.080,.070),.030,.158,GR,.5,.3,.008);k.rod([.168,A[1],A[0]],[.182,A[1],A[0]],.046,AL,.4,.8,24);k.rod([.168,B[1],B[0]],[.180,B[1],B[0]],.036,AL,.4,.8,24);if(q>.6){for(let i=0;i<7;i++){const t=.2+i*.1;k.box(.004,.078,.010,.174,lerp(A[1],B[1],t),lerp(A[0],B[0],t),AL,.45,.7,.35,0,0,.0015)}for(let i=0;i<9;i++){const a=i/9*2*PI;k.rod([.150,A[1]+Math.cos(a)*.088,A[0]+Math.sin(a)*.088],[.156,A[1]+Math.cos(a)*.088,A[0]+Math.sin(a)*.088],.006,ST,.3,.9,6)}}
  // crank case, cylinder with ribs, cooling fan
  k.along([[-.12,.070,.225,.350,3],[-.20,.092,.200,.385,3],[-.33,.088,.195,.390,3],[-.42,.055,.23,.35,3]],AL,.52,.7,20,6);if(q>.6)for(let i=0;i<7;i++)k.box(.135,.100,.004,0,.318,-.105+i*.012,AL,.5,.7,0,0,0,.0012);k.box(.105,.085,.04,0,.318,-.005-.075,GR,.5,.5,0,0,0,.01);
  k.rod([-.085,.285,-.245],[-.138,.285,-.245],.088,BK,.6,0,28,.078);for(let i=0;i<8;i++){const a=i/8*2*PI;k.box(.004,.050,.010,-.140,.285+Math.cos(a)*.040,-.245+Math.sin(a)*.040,GR,.55,0,-a,0,0,.001)}
  // swing arm on the right, hub, drum
  k.plate([[-.36,.30],[-.38,.23],[-.62,.205],[-.705,.205],[-.710,.275],[-.62,.285]],.022,-.088,AL,.45,.75,.005);k.rod([-.075,.24,-.67],[-.108,.24,-.67],.018,ST,.3,.9,8);
  // exhaust: pipe, black can, bright shield, tip
  k.tube([[-.04,.265,-.10],[-.06,.170,-.13],[-.115,.150,-.24],[-.155,.195,-.38],[-.172,.255,-.47]],.0165,[.30,.27,.24],.4,.85,12);
  {const n=k.seg(26),R=[],D=[[0,.018,.018],[.012,.034,.040],[.06,.045,.058],[.40,.048,.066],[.445,.042,.056],[.462,.020,.026]];for(const[l,a,b]of D){const r=[],c=[-.176-.012*l,.262+l*.20,-.455-l];for(let i=0;i<n;i++){const t=i/n*2*PI;r.push([c[0]+Math.cos(t)*a,c[1]+Math.sin(t)*b*.98,c[2]+Math.sin(t)*b*.2])}R.push(r)}k.loft(R,[.030,.030,.032],.48,.35);
    const S=[];for(let j=0;j<=6;j++){const l=lerp(.075,.36,j/6),c=[-.176-.012*l,.262+l*.20,-.455-l],r=[];for(let i=0;i<=10;i++){const t=lerp(2.25,4.0,i/10);r.push([c[0]+Math.cos(t)*.0545,c[1]+Math.sin(t)*.070,c[2]])}for(let i=10;i>=0;i--){const t=lerp(2.25,4.0,i/10);r.push([c[0]+Math.cos(t)*.051,c[1]+Math.sin(t)*.066,c[2]])}S.push(r)}k.loft(S,AL,.28,.9)}
  k.rod([-.181,.353,-.905],[-.183,.366,-.955],.014,ST,.3,.9,12);k.tube([[-.10,.26,-.62],[-.15,.27,-.60],[-.165,.275,-.57]],.010,BK,.5,.3);
  // rear mudguard
  k.along([[-.80,.055,.36,.40,3],[-.88,.066,.29,.37,3],[-.945,.060,.20,.30,3]],BK,.75,0,14,5);k.rod([.10,.25,-.70],[.06,.30,-.86],.008,BK,.5,.3,8);k.rod([-.10,.25,-.70],[-.06,.30,-.86],.008,BK,.5,.3,8);
  return k.done()}
// rear dampers: built 1 long along y, stretched between their two ends
function damper(q){const k=new Kit(q);k.rod([0,0,0],[0,.42,0],.011,ST,.2,.95,10);k.rod([0,.40,0],[0,1,0],.017,BK,.4,.4,12);const P=[],n=q>.6?84:36;for(let i=0;i<=n;i++){const a=i/n*7*2*PI;P.push(v3(Math.cos(a)*.026,.14+.72*i/n,Math.sin(a)*.026))}k.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),n,.0085,q>.6?7:4),[.62,.10,.012],.35,.3);k.rod([0,.10,0],[0,.13,0],.030,BK,.5,.3,14);k.rod([0,.86,0],[0,.90,0],.030,BK,.5,.3,14);return k.done()}
// what turns with the bars above the springs: bars, cowl, instruments, mirrors
function bars(q){const k=new Kit(q);
  k.along([[.345,.030,.985,1.015,2.2],[.325,.085,.960,1.035,2.4],[.285,.128,.950,1.050,2.6],[.235,.120,.952,1.046,2.8],[.205,.075,.965,1.032,2.6]],ON,.24,6,30,12);k.box(.150,.012,.072,0,1.047,.250,[.012,.013,.015],.08,0,.42,0,0,.005);k.box(.165,.010,.084,0,1.0435,.250,BK,.6,0,.42,0,0,.004);
  {const R=[],n=q>.6?8:4;for(let j=0;j<=n;j++){const u=j/n,y=lerp(1.035,1.135,u),z=lerp(.318,.262,u*u*.8+u*.2),w=.105*Math.sqrt(1-u*u*.62),r=[];for(let i=0;i<=8;i++){const a=lerp(-1,1,i/8);r.push([a*w,y-Math.abs(a)**3*.012,z-a*a*.040])}for(let i=8;i>=0;i--){const a=lerp(-1,1,i/8);r.push([a*w,y-Math.abs(a)**3*.012,z-a*a*.040-.003])}R.push(r)}k.loft(R,[.015,.017,.020],.06,0)}
  k.rod([0,.90,.31],[0,.98,.27],.026,BK,.5,.3,16);for(const s of[1,-1]){
    k.tube([[0,.992,.262],[s*.10,.998,.262],[s*.18,1.010,.246],[s*.235,1.012,.226],[s*.345,1.006,.186]],.0112,ST,.3,.85,12);
    const g=(x,o=0)=>[s*x,1.012-(x-.235)*.0545+o,.226-(x-.235)*.364];k.rod(g(.245),g(.352),.0160,[.020,.020,.021],.88,0,16);if(q>.6)for(let i=0;i<9;i++)k.rod(g(.256+i*.0105),g(.2595+i*.0105),.0176,[.020,.020,.021],.9,0,14);k.rod(g(.352),g(.372),.0172,AL,.3,.85,14);k.rod(g(.240),g(.246),.024,BK,.6,0,16);
    k.box(.040,.034,.040,...[s*.215,1.012,.236],BK,.55,0,0,s*-.35,0,.007);if(q>.6){k.ball(s*.217,1.018,.214,.006,.005,.004,ON,.4,0,0,0,0,8);k.ball(s*.208,1.004,.215,.007,.004,.004,WH,.4,0,0,0,0,8)}
    k.box(.036,.026,.050,s*.190,1.040,.258,BK,.5,0,0,s*-.3,0,.006);k.tube([[s*.205,1.012,.262],[s*.235,1.010,.274],[s*.300,1.003,.252],[s*.362,.996,.224]],.0062,AL,.35,.85,8);
    k.tube([[s*.195,1.045,.255],[s*.225,1.085,.268],[s*.265,1.150,.272],[s*.292,1.180,.266]],.0052,BK,.45,.3,8);k.ball(s*.318,1.198,.262,.070,.044,.020,[.022,.022,.024],.38,0,0,s*.18,s*.10,22);k.ball(s*.3165,1.198,.2525,.0615,.0365,.0125,[.80,.82,.84],.025,.99,0,s*.18,s*.10,20);
    k.tube([[s*.19,1.03,.268],[s*.12,1.00,.34],[s*.06,.93,.345],[s*.05,.88,.33]],.0042,BK,.7,0,6)}
  return k.done()}
// what turns with the front wheel below the springs: fork legs, bridge, mudguard, brake
function fork(q){const k=new Kit(q),at=(x,l)=>[x,.24+HD.y*l,.67+HD.z*l+.0];for(const s of[1,-1]){k.rod(at(s*.081,-.01),at(s*.081,.215),.0195,GR,.45,.4,14);k.rod(at(s*.081,.20),at(s*.081,.40),.0145,ST,.18,.95,12);k.rod([s*.081,.24,.67],[s*.058,.24,.67],.013,ST,.3,.9,10)}
  k.box(.200,.034,.060,0,.585,.492,GR,.5,.4,-.455,0,0,.010);k.rod([0,.58,.49],[0,.68,.44],.022,GR,.45,.4,14);
  {const R=[],n=q>.6?22:9;for(let j=0;j<=n;j++){const u=j/n,a=lerp(-1.02,1.35,u),w=.083*Math.sqrt(Math.max(.05,1-(2*u-1)**6*.75)),r=[],m=9,e=(t,o)=>{const x=lerp(-1,1,t),R_=.262+.020*(1-x*x)+o-(Math.abs(x)>.86?.018*(Math.abs(x)-.86)/.14:0);return[x*w,.24+Math.cos(a)*R_,.67-Math.sin(a)*R_]};for(let i=0;i<=m;i++)r.push(e(i/m,0));for(let i=m;i>=0;i--)r.push(e(i/m,-.005));R.push(r)}k.loft(R,ON,.24,6)}
  k.plate([[.60,.300],[.575,.335],[.592,.372],[.640,.372],[.655,.330],[.640,.300]],.046,-.082,[.55,.42,.05],.35,.6,.006);k.tube([[-.085,.36,.61],[-.105,.44,.58],[-.075,.54,.53],[-.03,.64,.46]],.0045,BK,.6,0,6);return k.done()}

function material(){const m=new THREE.MeshStandardNodeMaterial(),vc=attribute('vc','vec4'),k=attribute('vm','float'),p=positionGeometry,n=normalGeometry,is=a=>step(a-.5,k).mul(step(k,a+.5)),lamp=uniform(0);
  const t=canvas(1024,160,(c,w,h)=>{c.clearRect(0,0,1024,160);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 italic 150px "Saira Semi Condensed","Arial Narrow",Impact,sans-serif';c.fillText('RECOVERY',512,88,980)});t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;
  const aa=(e)=>{const w=fwidth(e).max(.0004);return e.div(w).add(.5).clamp(0,1)},line=(e,w)=>smoothstep(w+.0011,w,abs(e).sub(0)),org=vec3(...ON),wht=vec3(...WH);
  // livery: orange from the nose over the flank, white below the seat, a dark line between
  const back=step(p.z,.17).mul(step(p.y,.93)),fl=p.y.sub(p.z.mul(-.36).add(.462)),fr=p.z,ap=abs(p.x).sub(p.y.sub(.60).abs().mul(.10).add(.098)),
    rear=mix(wht,org,aa(fl.negate())),seamR=line(fl,.0035),front=mix(wht,org,aa(ap)),seamF=line(ap,.0030),low=step(p.y,.272).mul(back);
  let paint=mix(mix(front,vec3(.02),seamF.mul(step(p.y,.90))),mix(rear,vec3(.02),seamR),back);paint=mix(paint,org,max(low,step(.93,p.y)));paint=mix(paint,mix(org,wht,aa(abs(p.x).sub(.020).negate())),step(.50,p.z).mul(step(p.y,.535)));
  // joints between the panels
  const j=max(line(p.z.add(.36).add(p.y.sub(.6).mul(.35)),.0012).mul(back).mul(step(.29,p.y)),line(p.y.sub(.606),.0012).mul(back.oneMinus()).mul(step(.17,p.z)).mul(step(p.y,.9)));paint=paint.mul(j.mul(.85).oneMinus());
  const u=vec2(p.x.sign().negate().mul(p.z.add(.555)).div(.37).add(.5),p.y.sub(.668).sub(p.z.add(.555).mul(-.36)).div(.064).add(.5)),inn=step(0,u.x).mul(step(u.x,1)).mul(step(0,u.y)).mul(step(u.y,1)).mul(step(.45,abs(n.x))),tx=texture(t,u.clamp(.002,.998)).a.mul(inn).mul(back);paint=mix(paint,vec3(.022,.024,.03),tx);
  // tread: slanted grooves running out to the shoulders, a zigzag in the middle; brand-free sidewall with a fine ring
  const a=atan(p.y,p.z).mul(9.549/2),r=p.yz.length(),sh=smoothstep(RW-.030,RW-.022,r),gx=abs(p.x),g1=smoothstep(.10,.13,abs(fract(a.mul(3).add(p.x.sign().mul(.25)).add(gx.mul(26))).sub(.5))).oneMinus().mul(smoothstep(.010,.014,gx)),g2=smoothstep(.0016,.0024,abs(gx.sub(.0105).add(abs(fract(a.mul(3)).sub(.5)).sub(.25).mul(.010)))).oneMinus(),gv=max(g1,g2).mul(sh),ring=line(r.sub(.196),.0008).add(line(r.sub(.176),.0008)).mul(.6),tyre=vc.rgb.mul(gv.mul(-.86).add(1.35)).mul(ring.mul(.8).add(1)).add(vec3(.010,.009,.007).mul(sh).mul(gv.oneMinus()));
  // seat: fine grain, stitched lines across
  const gr=fract(sin(p.xz.mul(900).floor().dot(vec2(12.9,78.2))).mul(43758.5)),st=line(p.z.add(.385),.0014).add(line(abs(p.x).sub(.105),.0010)).mul(step(.70,p.y)).clamp(0,1),seat=vc.rgb.mul(gr.mul(.22).add(.9)).mul(st.mul(-.6).add(1));
  // headlamp: two bright units and a thin light above, behind dark glass
  const hx=abs(p.x),un=smoothstep(.036,.030,abs(hx.sub(.066))).mul(smoothstep(.017,.012,abs(p.y.sub(.732)))),strip=smoothstep(.128,.120,hx).mul(smoothstep(.0045,.0025,abs(p.y.sub(.765).add(hx.mul(hx).mul(.6))))),red=smoothstep(.0085,.006,abs(p.y.sub(.752)));
  let c=vc.rgb;c=mix(c,paint,is(6));c=mix(c,tyre,is(2));c=mix(c,seat,is(7));c=mix(c,vec3(.55),un.mul(is(3)));m.colorNode=c.mul(mix(1,.86,U.wet.mul(is(6).oneMinus())));
  const dirt=smoothstep(.30,.05,p.y).mul(.10);m.roughnessNode=mix(vc.a,float(.92),gv.mul(is(2))).add(dirt.mul(is(6))).sub(U.wet.mul(.12)).clamp(.03,1);m.metalnessNode=k.mul(step(k,.995));
  m.emissiveNode=vec3(1,.97,.90).mul(un.mul(5).add(strip.mul(7))).mul(is(3)).add(vec3(.9,.02,.012).mul(red.mul(.9).add(lamp.mul(2.4))).mul(is(4)));m.lampNode=lamp;return m}

let KIT=null;const kit=()=>KIT??={near:parts(1),far:parts(.34),m:material()};
function parts(q){return{body:body(q),engine:engine(q),damper:damper(q),bars:bars(q),fork:fork(q),wf:wheel(q,false),wr:wheel(q,true)}}
export const triangles=()=>['near','far'].map(l=>{const K=kit()[l];return Object.keys(K).reduce((n,k)=>n+K[k].attributes.position.count/3*(k==='damper'?2:1),0)});

// one scooter on the scene. set(ride state, dt) puts it where the race says, with springs, lean and steering of its own
export class Scooter{
  constructor(root,h){this.h=h;const K=kit(),g=this.g=new THREE.Group();g.matrixAutoUpdate=false;g.visible=false;g.name='scooter';root.add(g);this.P={};for(const n of['body','engine','bars','fork','wf','wr','d0','d1']){const o=new THREE.Mesh(K.near[n[0]==='d'?'damper':n],K.m);o.matrixAutoUpdate=false;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o);this.P[n]=o}this.lod='near';
    this.R=new M4();this.B=new M4();this.S=new M4();this.q=new Qt();this.free()}
  free(){this.g.visible=false;this.ride=null;this.path=null;this.l=0;this.v=0;this.a=0;this.lean=0;this.steer=0;this.ang=[0,0];this.dip=0;this.dv=0;this.nose=0;this.nv=0;this.down=1;this.load=0;this.tip=0;this.new=1;this.t=0}
  // R: the machine as it stands on its wheels; B: the part above the springs; S: that part turned with the bars
  set(o,v,dt,down,load,push=0){this.t+=dt;const h=Math.max(dt,1e-3),first=this.new;if(first){this.new=0;this.v=v;this.lean=Math.atan(v*v*(o.k||0)/9.81);this.load=load}
    const acc=cl((v-this.v)/h,-6,6);if(dt>0){this.a+=(acc-this.a)*(1-Math.exp(-dt*7));this.v=v}const e=1-Math.exp(-dt*6);
    this.lean+=(cl(Math.atan(v*v*(o.k||0)/9.81),-.5,.5)*ss(.3,2,v)+push-this.lean)*(first?1:e);const jit=v>.2&&v<3?Math.sin(this.t*5.3)*.035*(1-v/3):0;this.steer+=(cl(Math.atan(WB*(o.k||0))*1.05,-.72,.72)+jit-this.steer)*(first?1:1-Math.exp(-dt*9));
    this.load+=(load-this.load)*(1-Math.exp(-dt*12));this.down=down;
    // springs: heave under the people and over the bumps, the nose goes down under the brakes
    const n=Math.max(1,Math.ceil(dt/.008)),bump=Math.min(1,v/7)*(Math.sin(this.l_*2.9)+Math.sin(this.l_*7.1+1)*.6)*.0035;for(let i=0;i<n&&dt>0;i++){const s=dt/n;this.dv+=((-.010-.022*this.load+bump-this.dip)*210-this.dv*13)*s;this.dip+=this.dv*s;this.nv+=((-this.a*.0125-.012*this.load-this.nose)*170-this.nv*11)*s;this.nose+=this.nv*s} // nose > 0: down
    const s=Math.sin(o.yaw),c=Math.cos(o.yaw),yf=this.h(o.x+s*AX[0],o.z+c*AX[0])+.004,yr=this.h(o.x+s*AX[1],o.z+c*AX[1])+.004,pit=Math.atan2(yf-yr,WB);this.x=o.x;this.z=o.z;this.yaw=o.yaw;this.y=(yf+yr)/2;
    this.q.setFromEuler(Eu.set(-pit,o.yaw,-this.lean,'YXZ'));this.R.compose(v3(o.x,this.y,o.z),this.q,v3(1,1,1));
    const L=this.L=new M4().makeRotationX(this.nose).setPosition(0,this.dip,0),D=new M4().makeTranslation(H0.x,H0.y,H0.z).multiply(new M4().makeRotationAxis(HD,this.steer)).multiply(new M4().makeTranslation(-H0.x,-H0.y,-H0.z));
    this.B.multiplyMatrices(this.R,L);this.S.multiplyMatrices(this.B,D);const P=this.P,roll=v*dt/RW;for(const i of[0,1])this.ang[i]=(this.ang[i]+roll)%(2*PI);
    this.g.matrix.copy(this.R);this.g.matrixWorldNeedsUpdate=true;P.body.matrix.copy(L);P.bars.matrix.multiplyMatrices(L,D);P.fork.matrix.copy(D);P.wf.matrix.copy(D).multiply(new M4().makeTranslation(0,RW,AX[0])).multiply(new M4().makeRotationX(this.ang[0]));P.engine.matrix.makeRotationX(0);P.wr.matrix.makeTranslation(0,RW,AX[1]).multiply(new M4().makeRotationX(this.ang[1]));
    for(const[k,w]of[[P.d0,1],[P.d1,-1]]){const a=v3(w*.128,.262,-.665),b=v3(w*.128,.560,-.560).applyMatrix4(L),d=b.clone().sub(a),l=d.length();k.matrix.compose(a,new Qt().setFromUnitVectors(Y,d.normalize()),v3(1,l,1))}
    kit().m.lampNode.value=this.a<-.4?1:0}
  view(on,d){this.g.visible=on;const l=d>16?'far':d<14?'near':this.lod;if(l!==this.lod){this.lod=l;const K=kit()[l];for(const n in this.P)this.P[n].geometry=K[n[0]==='d'?'damper':n]}}
  warm(on){this.g.visible=on}
  // ---------------------------------------------------------------- people. All points in the axes of the machine, turned into those of the body
  in(a){const y=new Qt().setFromAxisAngle(Y,-a.yaw),q=y.clone().multiply(this.q),qb=q.clone().multiply(new Qt().setFromAxisAngle(X,this.nose));return{q,qb,B:(x,y,z)=>a.toLocal(v3(x,y,z).applyMatrix4(this.B)),R:(x,y,z)=>a.toLocal(v3(x,y,z).applyMatrix4(this.R)),S:(x,y,z)=>a.toLocal(v3(x,y,z).applyMatrix4(this.S)),
    G:(x,z)=>{const p=v3(x,0,z).applyMatrix4(this.R);p.y=this.h(p.x,p.z)+.085*a.scale;return a.toLocal(p)}}}
  // before the crew works out the bodies: the actor stands where the machine stands
  carry(m){const a=m.a;m.x=this.x;m.z=this.z;m.yaw=m.dir=a.yaw=a.goal=this.yaw;m.v=0;m.over=null;a.ext={x:this.x,z:this.z,yaw:this.yaw,dir:this.yaw,v:0,rem:0};a.v=0;a.f.forEach(f=>{f.p.set(this.x,0,this.z);f.y=this.y;f.sw=0;f.th=0;f.yaw=this.yaw})}
  rider(m){const a=m.a;if(a.sc===this)return;a.sc=this;a.crouch=a.bow=a.lean=0;a.busy=true;a.free=(b,h)=>{const I=this.in(b),d=this.dn=lerp(this.dn??this.down,this.down,1-Math.exp(-h*5)),br=cl(-this.a*.02,-.05,.07),bob=this.dip*.4,pq=(x,z=0)=>I.qb.clone().multiply(qe(x,0,z)),an=[],fQ=[];
      for(const i of[0,1]){const s=i?-1:1,e=cl(d*1.25-(i?.25:0),0,1),u=e*e*(3-2*e),p=I.B(s*.132,.424,.205),g=I.G(s*.335,.015),arc=Math.sin(PI*u);an[i]=p.lerp(g,u);an[i].x+=s*.07*arc;an[i].y+=.035*arc;fQ[i]=I.qb.clone().slerp(I.q.clone().multiply(qe(0,s*.25,s*.0)),u).multiply(qe(.0,s*.12*(1-u),0))}
      return{w:1,pel:I.B(0,.872+bob,-.115),qp:pq(.02-br*.3,this.lean*.25),qb:pq(.10-br*.5,this.lean*.45),qc:pq(.17-br,this.lean*.6),an,fQ,ry:[lerp(.32,.55,d),-lerp(.32,.55,d)],pu:.5*(1-d)}};
    a.mode={both:{t0:a.t,f:(b,s)=>{const I=this.in(b),j=SK[s>0?0:1],q0=I.qb.clone().multiply(new Qt().setFromAxisAngle(HD,this.steer)),q=hq(j,v3(s*-.30,-.42,.86).applyQuaternion(q0),v3(s*-.10,-.88,-.42).applyQuaternion(q0));return{q,p:hold(j,q,I.S(s*.298,1.020,.206)),curl:.92,thumb:.75,el:.42,lock:1,abs:1}}}}}
  // the passenger: k 0..1.. seconds since his leg began to rise (he stands beside the seat, on side s); from ~2.6 s he sits
  pillion(m,s){const a=m.a;if(a.sc!==this){a.sc=this;a.crouch=a.bow=a.lean=0;a.busy=true;a.k0=a.t;this.pt=0}const near=s>0?1:0;
    a.free=(b,h)=>{const t=this.pt,I=this.in(b),P=PEL_(t),r=ROT(t),an=[],fQ=[],ry=[],sit=ss(1.9,2.5,t),q0=I.q.clone().slerp(I.qb,sit),bob=this.dip*.5*sit;
      for(const i of[0,1]){const e=i?-1:1,f=(i===near?INN:OUT)(t),g=I.G(f[0]*s,f[2]),p=I.B(f[0]*s,f[1],f[2]),w=ss(.16,.09,f[1]);if(w>0)p.lerp(g.add(v3(0,(f[1]-.085),0)),w);an[i]=p;fQ[i]=q0.clone().multiply(qe(f[3],e*lerp(.10,.16,sit),0));ry[i]=e*lerp(.2,.62,sit)}
      const br=cl(-this.a*.03,-.07,.10)*sit,pq=(x,z=0)=>q0.clone().multiply(qe(x,0,z));return{w:ss(0,.3,t),pel:I.B(P[0]*s,P[1]+bob,P[2]),qp:pq(r[0]*.5-br*.3,r[1]*s*.7+this.lean*.25*sit),qb:pq(r[0]*.8-br*.6,r[1]*s*.9+this.lean*.45*sit),qc:pq(r[0]-br,r[1]*s*.6+this.lean*.6*sit),an,fQ,ry,pu:lerp(0,.35,sit)}};
    a.mode={both:{t0:a.t,f:(b,h)=>{const t=this.pt,I=this.in(b),j=SK[h>0?0:1],inner=h*s<0,q0=I.qb,F=(f,p)=>hq(j,v3(...f).applyQuaternion(q0),v3(...p).applyQuaternion(q0));
      if(t<2.15&&inner){const q=F([-s*.35,.05,1],[0,-1,-.1]);return{q,p:hold(j,q,I.B(s*.165,1.345,-.095)),curl:.30,thumb:.25,el:.35,lock:t>.35?1:0,abs:1,fq:3}}
      if(t<2.15)return{p:I.B(s*lerp(.72,.40,ss(.9,2,t)),lerp(.95,1.02,ss(.8,1.8,t)),lerp(-.50,-.42,t/2)),curl:.35,el:.35,abs:1,fq:2.4};
      const q=F([h*-.35,-.12,.93],[-h*.93,-.05,-.36]);return{q,p:hold(j,q,I.B(h*.178,1.075,-.115)),curl:.32,thumb:.35,el:.45,lock:t>2.6?1:0,abs:1,fq:2.6}}}}}
}
// getting on, seconds then values. x counts away from the machine on the side he stands
const curve=K=>{const n=K.length,m=K[0].length-1,D=K.map(()=>new Float64Array(m));for(let e=0;e<m;e++){const d=[];for(let i=0;i<n-1;i++)d.push((K[i+1][e+1]-K[i][e+1])/(K[i+1][0]-K[i][0]));for(let i=1;i<n-1;i++)D[i][e]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i])}
  return t=>{if(t<=K[0][0])return K[0].slice(1);if(t>=K[n-1][0])return K[n-1].slice(1);let i=0;while(t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,a=(1+2*u)*(1-u)**2,b=u*(1-u)**2*h,c=u*u*(3-2*u),d=u*u*(u-1)*h;return Array.from({length:m},(_,e)=>a*K[i][e+1]+b*D[i][e]+c*K[i+1][e+1]+d*D[i+1][e])}};
const PEL_=curve([[0,.45,.930,-.56],[.45,.47,.915,-.56],[.95,.41,.950,-.57],[1.35,.26,1.000,-.575],[1.65,.12,.995,-.555],[2.0,.02,.942,-.52],[2.25,0,.925,-.505],[2.6,0,.940,-.500]]),
  ROT=curve([[0,.03,0],[.45,.16,.05],[.95,.42,-.16],[1.35,.44,-.10],[1.75,.26,.06],[2.2,.12,.02],[2.8,.10,0]]),   // lean ahead, lean towards the machine
  INN=curve([[0,.345,.085,-.57,0],[.30,.345,.085,-.57,.05],[.55,.40,.26,-.80,.75],[.85,.40,.74,-1.06,1.0],[1.10,.20,1.06,-1.08,.75],[1.35,-.10,1.05,-.92,.45],[1.60,-.30,.78,-.66,.25],[1.85,-.28,.50,-.34,.15],[2.10,-.225,.462,-.235,0],[3,-.225,.462,-.235,0]]),
  OUT=curve([[0,.545,.085,-.55,0],[1.25,.545,.085,-.55,0],[1.60,.530,.135,-.545,.55],[1.95,.500,.150,-.53,.65],[2.15,.42,.27,-.44,.4],[2.45,.27,.50,-.27,.05],[2.65,.225,.462,-.235,0],[3,.225,.462,-.235,0]]);
// the marshal's helmet: white with an orange band, same shape as the drivers'
let HM=null;export const helmet=()=>HM??=(()=>{const m=new THREE.MeshStandardNodeMaterial(),p=positionGeometry,w=fwidth(p.x).max(.0004),b=abs(p.x).sub(.034).negate().div(w).add(.5).clamp(0,1).mul(step(0,p.y.add(p.z.mul(.2)))),e=abs(abs(p.x).sub(.039)).sub(.0022).negate().div(w).add(.5).clamp(0,1).mul(step(0,p.y.add(p.z.mul(.2))));m.colorNode=mix(mix(vec3(.80,.80,.78),vec3(...ON),b),vec3(.02),e);m.roughnessNode=float(.22);return m})();
export {at} from './scooter.js';
export const STAND=[.45,-.56];   // where he stands before his leg goes up
