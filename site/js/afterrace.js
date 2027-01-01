// After the session: the drivers climb out, take their helmets off and walk to their own place; mechanics (or the parents of an independent driver) fetch the karts, put them on their stands and get to work.
// Plain logic, no DOM and no graphics: runs in node. Nothing here touches the race: everybody gets a timetable, worked out once after the last finisher, and is then simply looked up for the time that has passed.
// So it is the same every time, always comes to an end, and may be left, skipped or moved forward at any moment.
//   const A=new AfterRace(env)   env: {car, solids:[{x0,x1,z0,z1}], stood:[[x,z]], places:[{x,z,f,cls,used}], park(i,n)->{x,z,yaw}, at(kart)->{slot:{x,z,yaw,y},f,stand:{x,z,yaw},team,who}, gate:{x,z,yaw}}
//   A.begin(race,{podium})       plan(ms) works on the timetable for so long and says true when it is ready; go() starts the clock at 0; update(dt)
//   A.kart(id) -> {x,z,yaw,up,pitch,st,sit}    A.men -> [{id,kind:'driver'|'crew',k,...}]    A.man(m) -> {x,z,yaw,v,act,q,on}
// Pushing: at the side (hand on the seat and the wheel) and behind; the nose is lifted to swing the kart out of the line and in front of the tent; it goes backwards on to its stand.
const PI=Math.PI,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>a-2*PI*Math.round(a/(2*PI));
const hash=(a,b=0)=>{let h=(Math.imul(a+17,2654435761)^Math.imul(b+101,1597334677))>>>0;h=Math.imul(h^h>>>15,2246822519)>>>0;h=Math.imul(h^h>>>13,3266489917)>>>0;return((h^h>>>16)>>>0)/4294967296};
export const T0=-70,TS=.5,NT=1400;                  // the timetable starts before the first picture (the helpers are on their way already) and is checked every half second
export const CLIMB=3,HELM=4.2,SWING=2.8,LIFT=1.3,CLIMB_CAR=5.2,SLIDE=3.2,REACH=2.1; // s; REACH: how far in front of the stand the kart is lifted
// ---------------------------------------------------------------- where one can walk: a grid of free space
export class Ground{
  constructor(x0,x1,z0,z1,c=.5){Object.assign(this,{x0,x1,z0,z1,c});this.w=Math.round((x1-x0)/c)+1;this.d=Math.round((z1-z0)/c)+1;this.D=new Float32Array(this.w*this.d).fill(3);this.g=new Float32Array(this.w*this.d);this.p=new Int32Array(this.w*this.d);this.s=new Int32Array(this.w*this.d);this.n=0;this.B=[]}
  box(x0,x1,z0,z1){this.B.push([x0,x1,z0,z1]);const{c}=this;for(let j=Math.max(0,Math.floor((z0-3-this.z0)/c));j<this.d&&this.z0+j*c<z1+3;j++)for(let i=Math.max(0,Math.floor((x0-3-this.x0)/c));i<this.w&&this.x0+i*c<x1+3;i++){const x=this.x0+i*c,z=this.z0+j*c,dx=Math.max(x0-x,0,x-x1),dz=Math.max(z0-z,0,z-z1),q=j*this.w+i,v=dx||dz?Math.hypot(dx,dz):-Math.min(x-x0,x1-x,z-z0,z1-z);if(v<this.D[q])this.D[q]=v}}
  dot(x,z,r){this.box(x-r*.8,x+r*.8,z-r*.8,z+r*.8)}
  // free space round a point, in metres (up to 3)
  at(x,z){const u=cl((x-this.x0)/this.c,0,this.w-1.001),v=cl((z-this.z0)/this.c,0,this.d-1.001),i=u|0,j=v|0,a=u-i,b=v-j,q=j*this.w+i,D=this.D;return(D[q]*(1-a)+D[q+1]*a)*(1-b)+(D[q+this.w]*(1-a)+D[q+this.w+1]*a)*b}
  see(a,b,r){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.3);for(let i=0;i<=n;i++){const t=n?i/n:0;if(this.at(lerp(a[0],b[0],t),lerp(a[1],b[1],t))<r)return false}return true}
  // shortest way that keeps r metres free, and likes to keep `want`
  way(a,b,r,want=r+.5){const W=this.w,N=W*this.d,I=p=>cl(Math.round((p[1]-this.z0)/this.c),0,this.d-1)*W+cl(Math.round((p[0]-this.x0)/this.c),0,W-1),free=p=>{let q=I(p);if(this.D[q]>=r)return q;let b=-1,bd=1e9;const i0=q%W,j0=q/W|0;for(let j=-7;j<8;j++)for(let i=-7;i<8;i++){const x=i0+i,z=j0+j;if(x<0||z<0||x>=W||z>=this.d)continue;const e=z*W+x,d=i*i+j*j;if(this.D[e]>=r&&d<bd){bd=d;b=e}}return b};
    const s=free(a),e=free(b);if(s<0||e<0)return null;const ex=e%W,ez=e/W|0,id=++this.n,G=this.g,P=this.p,S=this.s,H=[],F=[],h=q=>{const dx=Math.abs(q%W-ex),dz=Math.abs((q/W|0)-ez);return dx+dz-.586*Math.min(dx,dz)};
    const push=(q,f)=>{let i=H.length;H.push(q);F.push(f);while(i){const p=(i-1)>>1;if(F[p]<=f)break;H[i]=H[p];F[i]=F[p];i=p}H[i]=q;F[i]=f},pop=()=>{const t=H[0],q=H.pop(),f=F.pop(),n=H.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&F[c+1]<F[c])c++;if(F[c]>=f)break;H[i]=H[c];F[i]=F[c];i=c}H[i]=q;F[i]=f}return t};
    G[s]=0;P[s]=-1;S[s]=id;push(s,h(s));const done=this.t||(this.t=new Int32Array(N));let ok=false;while(H.length){const q=pop();if(done[q]===id)continue;done[q]=id;if(q===e){ok=true;break}const x=q%W,z=q/W|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j)continue;const X=x+i,Z=z+j;if(X<0||Z<0||X>=W||Z>=this.d)continue;const o=Z*W+X,d=this.D[o];if(d<r||done[o]===id)continue;const g=G[q]+(i&&j?1.414:1)*(1+Math.max(0,want-d)*1.6);if(S[o]!==id||g<G[o]-1e-6){S[o]=id;G[o]=g;P[o]=q;push(o,g+h(o))}}}
    if(!ok)return null;const L=[];for(let q=e;q>=0;q=P[q])L.push([this.x0+q%W*this.c,this.z0+(q/W|0)*this.c]);L.reverse();
    // pull it straight where nothing is in the way
    const O=[L[0]];let i=0;while(i<L.length-1){let j=Math.min(L.length-1,i+44);const m=r+(want-r)*.55;while(j>i+1&&!this.see(L[i],L[j],Math.min(m,...[L[i],L[j]].map(p=>this.at(...p)))-.02))j-=j-i>12?4:1;O.push(L[j]);i=j}return O}}
// ---------------------------------------------------------------- a line to walk along, by its length
export class Line{constructor(P,round=1){const Q=[P[0]];for(const p of P)if(Math.hypot(p[0]-Q.at(-1)[0],p[1]-Q.at(-1)[1])>.05)Q.push(p);if(Q.length<2)Q.push([Q[0][0]+.01,Q[0][1]]);
    // corners become curves, then points every 20 cm
    const o=[Q[0]];for(let i=1;i<Q.length-1;i++){const a=Q[i-1],b=Q[i],c=Q[i+1],la=Math.hypot(b[0]-a[0],b[1]-a[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(round,la*.48,lc*.48),p=[b[0]+(a[0]-b[0])*r/la,b[1]+(a[1]-b[1])*r/la],q=[b[0]+(c[0]-b[0])*r/lc,b[1]+(c[1]-b[1])*r/lc];for(let k=0;k<=8;k++){const t=k/8,u=1-t;o.push([p[0]*u*u+2*b[0]*u*t+q[0]*t*t,p[1]*u*u+2*b[1]*u*t+q[1]*t*t])}}o.push(Q.at(-1));
    const X=[],Z=[];let l=0,n=0;for(let i=1;i<o.length;i++){const a=o[i-1],b=o[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(n*.2<=l+d){const t=d?(n*.2-l)/d:0;X.push(lerp(a[0],b[0],t));Z.push(lerp(a[1],b[1],t));n++}l+=d}X.push(o.at(-1)[0]);Z.push(o.at(-1)[1]);this.X=X;this.Z=Z;this.len=l;this.last=(X.length-2)*.2}
  at(s,o={}){const n=this.X.length;s=cl(s,0,this.len);let i=Math.min(n-2,Math.floor(s/.2)),t=i===n-2?(s-this.last)/Math.max(1e-6,this.len-this.last):(s-i*.2)/.2;o.x=lerp(this.X[i],this.X[i+1],t);o.z=lerp(this.Z[i],this.Z[i+1],t);return o}
  yaw(s,e=.45){const a=this.at(s-e),b=this.at(s+e);return Math.atan2(b.x-a.x,b.z-a.z)}}
// how far along after q seconds, with a soft start and a soft stop; and how long that takes
const RAMP=1.1;export const span=(len,v)=>len<v*RAMP?2*Math.sqrt(len*RAMP/v)||0:len/v+RAMP;
const going=(q,len,v)=>{if(len<v*RAMP){const T=span(len,v);return len*ss(0,T,q)}const T=len/v+RAMP;if(q<=0)return 0;if(q>=T)return len;if(q<RAMP)return v*q*q/(2*RAMP);if(q>T-RAMP)return len-v*(T-q)**2/(2*RAMP);return v*(q-RAMP/2)};

// ================================================================ what is wrong with a kart, and what is done about it. Only words, no effect on the races
const D_=k=>{const d=k.dmg||{};return{nose:Math.max(d.nose||0,d.noseOff?1:0),left:d.left||0,right:d.right||0,rear:Math.max(d.rear||0,d.rw?1:0),steer:Math.abs(d.steer||0),axle:Math.max(Math.abs(d.axle||0),...(d.lost||[0]).map(x=>x?1:0)),chain:Math.abs(d.chain||0)}};
export function jobOf(k,{car=false,final=false,wet=0}={}){const d=D_(k),bad=Object.entries(d).filter(e=>e[1]>(e[0]==='nose'||e[0]==='left'||e[0]==='right'||e[0]==='rear'?.3:.12)).sort((a,b)=>b[1]*(b[0]==='steer'||b[0]==='axle'?2:1)-a[1]*(a[0]==='steer'||a[0]==='axle'?2:1)),h=hash(k.id,(k.drv?.uid|0)+7);
  const W=car?{nose:'Damaged front wing, a new nose goes on',left:'Left side pod damaged, being repaired',right:'Right side pod damaged, being repaired',rear:'Rear wing damaged, being replaced',steer:'Bent track rod, being replaced',axle:'Rear suspension damaged, being rebuilt',chain:'Gearbox being checked'}
    :{nose:'Damaged nose, being replaced',left:'Left side pod broken, being replaced',right:'Right side pod broken, being replaced',rear:'Rear bumper bent, being replaced',steer:'Bent track rod, being replaced',axle:'Bent axle, being replaced',chain:'Chain and sprocket being replaced'};
  if(bad.length)return{kind:'repair',part:bad[0][0],side:bad[0][0]==='left'?1:-1,text:W[bad[0][0]]};
  const nx=final?'the next meeting':'the next session',S=car?[['wing','More front wing for '+nx],['temps','Tyre temperatures and wear are written down'],['data','The data of the last laps are read out'],['press','Tyre pressures set for '+nx],['wing','Less rear wing for '+nx]]
    :[['press','Tyre pressures set for '+nx],['gear',h>.5?'Longer gearing for '+nx:'Shorter gearing for '+nx],['width','Rear track width adjusted for '+nx],['clean','Cleaned and checked, chain oiled'],['press',wet>.4?'Dry tyres go on for '+nx:'A fresh set of tyres for '+nx]],s=S[Math.floor(h*S.length)%S.length];return{kind:'setup',part:s[0],side:1,text:s[1]}}

export class AfterRace{
  constructor(env){this.env=env;this.on=false;this.race=null;this.t=0;this.men=[];this.K=new Map();this.G=null}
  // the free ground of this meeting: tents, buildings and everybody who stands about
  ground(line=true){const E=this.env,G=new Ground(...(E.bounds||[-104,104,-121,-70]));for(const b of E.solids||[])G.box(b.x0,b.x1,b.z0,b.z1);const S={big:[18,12],team:[13,10.2],family:[6.8,8.6]};
    for(const p of E.places||[]){if(p.used===false)continue;const[w,d]=p.size||S[p.cls],a=p.z,b=p.z-d*p.f;G.box(p.x-w/2,p.x+w/2,Math.min(a,b),Math.max(a,b))}for(const[x,z]of E.stood||[])G.dot(x,z,.3);if(E.line&&line)G.box(...E.line);return G}
  begin(race,{podium=true}={}){this.race=race;this.car=!!this.env.car;this.on=false;this.ready=false;this.t=0;this.K=new Map();this.men=[];this.tr=[];this.warn=[];this.podium=podium;this.it=this.env.car?this.cars(race):this.karts(race);return this}
  plan(ms=4){if(this.ready||!this.it)return!!this.ready;const now=()=>globalThis.performance?.now?.()??0,t=now();do{if(this.it.next().done){this.ready=true;this.it=null;let e=0;for(const m of this.men)e=Math.max(e,m.S.at(-1).t0);for(const k of this.K.values())e=Math.max(e,k.S.at(-1).t0);this.end=e+4;return true}}while(now()-t<ms);return false}
  go(){if(this.on)return;while(!this.plan(50));this.on=true;this.t=0}
  update(dt){if(this.on&&dt>0)this.t+=dt}
  finish(){if(!this.race)return;this.go();this.t=Math.max(this.t,this.end)}
  stop(){this.on=false;this.race=null;this.it=null;this.men=[];this.K.clear()}
  // ---- looking up the timetable
  seg(S,t){let i=S.length-1;while(i>0&&t<S[i].t0)i--;return S[i]}
  kartAt(e,t){const s=this.seg(e.S,t),q=t-s.t0,r={x:s.x,z:s.z,yaw:s.yaw,up:s.up||0,pitch:0,st:s.k,v:0,q,ang:s.ang||0};
    if(s.k==='push'){const l=going(q,s.L.len,s.v),p=s.L.at(l);r.x=p.x;r.z=p.z;r.v=(going(q+.05,s.L.len,s.v)-going(q-.05,s.L.len,s.v))/.1;const a=s.L.at(l+1.05);const d=Math.hypot(a.x-p.x,a.z-p.z);r.yaw=d>.9?Math.atan2(a.x-p.x,a.z-p.z):s.y1;const w=ss(0,.9,l);if(w<1)r.yaw=s.y0+wrap(r.yaw-s.y0)*w;const e_=ss(1.7,.6,s.L.len-l);if(e_>0)r.yaw+=wrap(s.y1-r.yaw)*e_;r.ang=(s.ang||0)+l;r.l=l}
    else if(s.k==='rev'){const l=going(q,s.L.len,s.v),p=s.L.at(l),a=s.L.at(l-.5),b=s.L.at(l+.5);r.x=p.x;r.z=p.z;r.v=-(going(q+.05,s.L.len,s.v)-going(q-.05,s.L.len,s.v))/.1;r.yaw=Math.atan2(a.x-b.x,a.z-b.z);r.ang=-l;r.l=l}
    else if(s.k==='swing'){const u=ss(0,SWING,q);if(s.dx||s.dz){r.x+=s.dx*u;r.z+=s.dz*u}r.yaw=s.yaw+s.turn*u;r.pitch=.085*Math.sin(PI*cl(q/SWING,0,1))**.5}
    else if(s.k==='back'){const l=going(q,s.len,s.v);r.x=s.x-Math.sin(s.yaw)*l;r.z=s.z-Math.cos(s.yaw)*l;r.v=-(going(q+.05,s.len,s.v)-going(q-.05,s.len,s.v))/.1;r.ang-=l;r.l=l}
    else if(s.k==='lift'){r.up=s.h*ss(.25,LIFT,q)}
    else if(s.k==='slide'){const u=ss(0,SLIDE,q)*s.len;r.x=s.x-Math.sin(s.yaw)*u;r.z=s.z-Math.cos(s.yaw)*u;r.l=u}
    return r}
  kart(id,t=this.t){const e=this.K.get(id);return e?this.kartAt(e,t):null}
  // offsets from a kart, by keys [q, x, z, facing] with q in seconds since the part began
  man(m,t=this.t){const s=this.seg(m.S,t),q=t-s.t0,r={x:s.x,z:s.z,yaw:s.yaw,v:0,act:s.act||'stand',q,k:s.kart||null,s};
    if(s.L){const l=going(q,s.L.len,s.v),p=s.L.at(l);r.x=p.x;r.z=p.z;r.v=(going(q+.05,s.L.len,s.v)-going(q-.05,s.L.len,s.v))/.1;r.yaw=s.L.yaw(l);const e=ss(.8,.15,s.L.len-l);if(s.y1!=null&&e>0)r.yaw+=wrap(s.y1-r.yaw)*e;r.act='walk'}
    else if(s.keys){const e=this.K.get(s.kart),k=this.kartAt(e,t),K=s.keys;let i=0;while(i<K.length-2&&q>=K[i+1][0])i++;const a=K[i],b=K[i+1]||a,u=b===a?0:cl((q-a[0])/(b[0]-a[0]||1),0,1),w=s.even?u:u*u*(3-2*u),x=lerp(a[1],b[1],w),z=lerp(a[2],b[2],w),c=Math.cos(k.yaw),n=Math.sin(k.yaw);r.x=k.x+c*x+n*z;r.z=k.z-n*x+c*z;r.yaw=k.yaw+a[3]+wrap(b[3]-a[3])*w;r.v=Math.abs(k.v);r.act=(u>=1?b[4]:u<=0?a[4]:a[4]===b[4]?a[4]:null)||s.act;r.kart=k}
    return r}
  driver(id){return this.men.find(m=>m.kind==='driver'&&m.k===id)}
  crew(id){return this.men.filter(m=>m.kind==='crew'&&m.k===id)}
  // ---- traffic: everybody is a circle that moves; a new one waits until its way is clear
  track(f,r,g){const X=new Float32Array(NT),Z=new Float32Array(NT);for(let i=0;i<NT;i++){const p=f(T0+i*TS);X[i]=p.x;Z[i]=p.z}const o={X,Z,r,g};return o}
  hits(X,Z,n,off,r,g,cap=1e9){let c=0;for(const o of this.tr){if(o.g===g)continue;const R=(r+o.r)**2;for(let i=0;i<n;i++){const j=cl(off+i,0,NT-1),dx=o.X[j]-X[i],dz=o.Z[j]-Z[i];if(dx*dx+dz*dz<R&&++c>=cap)return c}}return c}
  // the first start at or after t at which the way f(q), q from 0 to len seconds, is clear; or the one with the fewest meetings
  clear(f,len,r,g,t,wait=30,step=1){const n=Math.ceil(len/TS)+1+(step<0?wait/TS:0),X=new Float32Array(n),Z=new Float32Array(n);for(let i=0;i<n;i++){const p=f(i*TS);X[i]=p.x;Z[i]=p.z}let b=t,bc=1e9;for(let w=0;w<=wait;w+=Math.abs(step)){const q=step<0?t-w:t+w,c=this.hits(X,Z,step<0?n-Math.round((wait-w)/TS):n,Math.round((q-T0)/TS),r,g,bc);if(!c)return q;if(c<bc){bc=c;b=q}}this.warn.push([g,bc]);return b}
  // a line for somebody on foot and when he starts on it: a little to one side or the other, until nobody is met
  route(pts,far,pace,g,t,wait,step,also=0){let b=null;for(const o of[far,far+.45,far-.45,far+.85,far-.9]){const l=new Line(this.right(pts,o),.8),T=span(l.len,pace),n=this.warn.length,dep=this.clear(q=>l.at(going(q,l.len,pace)),T,also?.5:.38,g,step<0?t-T:t,wait,step),c=this.warn.length>n?this.warn.pop()[1]:0;if(!b||c<b.c)b={l,T,dep,c};if(!c)break}if(b.c)this.warn.push([g,b.c]);return b}
  path(a,b,r,want){const G=this.G;let p=G.way(a,b,r,want);for(let q=r-.1;!p&&q>.2;q-=.12)p=G.way(a,b,q,want);if(!p)this.warn.push(['no way',a,b]);return p?[a,...p.slice(1,-1),b]:[a,b]}

  // ================================================================ karts
  *karts(race){const E=this.env;const G1_=this.ground(),G2_=this.ground(false);this.G=G1_;yield;const live=race.karts.filter(k=>!k.out).sort((a,b)=>(a.slot??99)-(b.slot??99)||(a.fin||1e9)-(b.fin||1e9)||a.pos-b.pos||a.id-b.id),n=live.length,top=this.podium?race.order.filter(k=>!k.out).slice(0,3).map(k=>k.id):[],W=race.wet||0,final=/final/.test(race.session?.kind||race.format?.kind||'');
    const taken=new Set();live.forEach(k=>{let i=k.slot;if(i==null||taken.has(i)){i=0;while(taken.has(i)||live.some(o=>o!==k&&o.slot===i))i++}taken.add(i);const P=E.park(i,n),a=E.at(k)||{},e={k,id:k.id,i,P,a,file:i%2,rnd:hash(k.id,race.seed|0),job:jobOf(k,{final,wet:W})};this.K.set(k.id,e)});
    let spare=0;for(const e of this.K.values())if(!e.a.slot){const j=spare++;e.a={...e.a,slot:{x:-43+(j%12)*3.2,z:-99.2+(j/12|0)*4.6,yaw:0,y:0},f:1,ground:true}}
    // which file lies on the free side? that one goes first
    const all=[...this.K.values()],S=Math.sign(E.free??-1),side=e=>{const c=Math.cos(e.P.yaw),s=Math.sin(e.P.yaw);return c*0-s*S>0?1:-1}; // the free side in the axes of the kart: +1 left
    const zs=all.map(e=>e.P.z*S),mid=(Math.min(...zs)+Math.max(...zs))/2;for(const e of all){e.outer=e.P.z*S>mid||zs.length<2;e.mate=e.outer?null:all.find(o=>o!==e&&o.P.z*S>mid&&Math.abs(o.P.x-e.P.x)<1.2)}
    // a tent that opens on to the lane where the karts stand is only reached when they are gone: those karts are the last
    for(const e of all)e.lane=!!E.line&&e.a.edge!=null&&e.a.f<0&&e.a.edge>E.line[2]&&e.a.edge<E.line[3]+2&&e.a.slot.x>E.line[0]-3&&e.a.slot.x<E.line[1]+3;
    // the order in which they are fetched: at random, damaged ones a little earlier; whoever stands behind somebody waits for him
    const key=e=>e.rnd*(e.job.kind==='repair'?.6:1)+(top.includes(e.id)?.35:0)+(e.lane?9:0),ord=[];for(const e of all.filter(e=>e.outer).sort((a,b)=>key(a)-key(b)))ord.push(e);for(const e of all.filter(e=>!e.outer).sort((a,b)=>key(a)-key(b))){const i=e.mate?ord.indexOf(e.mate):-1;ord.splice(e.lane?ord.length:cl(i+2+Math.floor(e.rnd*7),i+1,ord.length),0,e)}
    // first of all they climb out, each in his own time
    for(const e of all){const k=e.k,P=e.P;e.tc=1.2+hash(k.id,5)*15+(e.i<2?0:1.5);if(e.i===0)e.tc=1.0;e.go=1e9;e.ds=side(e);e.S=[{t0:-1e9,k:'parked',x:P.x,z:P.z,yaw:P.yaw}];this.tr.push(e.tk=this.track(()=>({x:P.x+Math.sin(P.yaw)*.6,z:P.z+Math.cos(P.yaw)*.6}),.95,e.id))}yield;
    let gate=0;const fam=e=>e.a.team?.kind==='family'||e.a.family;
    for(let r=0;r<ord.length;r++){const e=ord[r],out=S;this.G=e.lane?G2_:G1_;if(!e.outer&&e.mate)e.tc=e.mate.go+6.5+hash(e.id,6)*2;const k=e.k,P=e.P,a=e.a,sl=a.slot,f=a.f||1,V=(k,x,z)=>{const c=Math.cos(k.yaw),s=Math.sin(k.yaw);return[k.x+c*x+s*z,k.z-s*x+c*z]},v=1.12+.22*hash(k.id,9),fx=Math.sin(P.yaw)*.14,fz=Math.cos(P.yaw)*.14,A0=[P.x+fx,P.z+fz],A1=[A0[0],P.z+S*(Math.abs((E.aisle??P.z+S*2.2)-P.z))];
      // ---- the driver: out, helmet off, a word with whoever has come for him, and home
      const s=side(e),D=e.tc+CLIMB+HELM,greet=(fam(e)||hash(k.id,21)<.35),at0=D+hash(k.id,23)*1.5,isTop=top.includes(k.id),m={id:'d'+k.id,kind:'driver',k:k.id,e,pace:1.25+.25*hash(k.id,51)};
      {const o=V(P,e.ds*.95,.55),tw=greet?at0+.4+2.8+hash(k.id,24)*1.6:D+hash(k.id,52)*3,G=E.gate,tgt=isTop&&G?{x:G.x+gate++*1.1,z:G.z,yaw:G.yaw}:a.stand||{x:V(sl,s*1.15,2.5)[0],z:V(sl,s*1.15,2.5)[1],yaw:sl.yaw},hz=(isTop&&G)||a.ground?null:[tgt.x,(a.edge??sl.z+f*3)+f*.7];
        e.greet=greet?[at0+.4,tw]:null;const S_=[{t0:-1e9,kart:k.id,act:'sit',keys:[[0,0,.3,0]],x:P.x,z:P.z,yaw:P.yaw},{t0:e.tc,kart:k.id,act:'climb',side:e.ds,keys:[[0,0,.3,0],[CLIMB,e.ds*.95,.55,0]]},{t0:e.tc+CLIMB,x:o[0],z:o[1],yaw:P.yaw,act:'helmet'},...(greet?[{t0:D,x:o[0],z:o[1],yaw:P.yaw+s*PI/4,act:'carry'},{t0:at0+.4,x:o[0],z:o[1],yaw:P.yaw+s*PI/2,act:'met'}]:[{t0:D,x:o[0],z:o[1],yaw:P.yaw+s*PI/4,act:'carry'}])];
        const pts=[o,[o[0],A1[1]],...this.path([o[0],A1[1]],hz||[tgt.x,tgt.z],.36,.95).slice(1),...(hz?[[tgt.x,tgt.z]]:[])],{l,T,dep}=this.route(pts,.2+.6*hash(k.id,34),m.pace,e.id,tw,25,.5);
        S_.push({t0:dep,L:l,v:m.pace,y1:tgt.yaw,act:'walk'},{t0:dep+T,x:tgt.x,z:tgt.z,yaw:tgt.yaw,act:isTop&&G?'gate':'rest'});m.S=S_;m.top=isTop;m.t0=-1e9;e.dep=dep;e.back=dep+T;this.men.push(m);this.tr.push(this.track(q=>this.man(m,q),.27,e.id))}yield;
      // the way of the kart: swing out, along the aisles, swing round in front of the tent, backwards on to the stand
      const dir=[Math.sin(sl.yaw),Math.cos(sl.yaw)],reach=sl.y?REACH:0,lz=a.edge??sl.z+3*f,qd=Math.max(reach+.3,(lz-sl.z)*f+(e.lane?Math.abs(lz-E.aisle):a.out??.75)),C=[sl.x+dir[0]*qd,sl.z+dir[1]*qd],yo=P.yaw+wrap((S>0?0:PI)-P.yaw);
      let best=null;for(const g of[1,-1]){const B0=[C[0]-g*2.6,C[1]];if(this.G.at(B0[0],B0[1])<.55)continue;const way=this.path(A1,B0,.95,1.5);let len=0;for(let i=1;i<way.length;i++)len+=Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]);
        // coming from the wrong side costs a turn on the spot
        const q=way.at(-2)||A1,back=(B0[0]-q[0])*g<-.5?6:0;if(!best||len+back<best.c)best={c:len+back,g,way:[A0,...way,C]}}yield;
      if(!best)best={g:1,way:[A0,...this.path(A1,C,.7,1.4),C]};
      const L=new Line(best.way,2.0),y1=best.g>0?PI/2:-PI/2,T1=SWING,T2=T1+span(L.len,v),T3=T2+2.4,T4=T3+SWING,back=qd-reach,T5=T4+span(back,.75),T6=T5+(reach?1.5:0),T7=T6+(reach?LIFT:0),T8=T7+(reach?SLIDE:0),turn1=wrap(yo-P.yaw),turn2=wrap(sl.yaw-y1);
      const Q=[C[0]-dir[0]*back,C[1]-dir[1]*back],SG=t=>[{t0:-1e9,k:'parked',x:P.x,z:P.z,yaw:P.yaw},{t0:t,k:'swing',x:P.x,z:P.z,yaw:P.yaw,turn:turn1,dx:fx,dz:fz},{t0:t+T1,k:'push',L,v,y0:P.yaw+turn1,y1,x:A0[0],z:A0[1],yaw:yo},{t0:t+T2,k:'stop',x:C[0],z:C[1],yaw:y1,ang:L.len},{t0:t+T3,k:'swing',x:C[0],z:C[1],yaw:y1,turn:turn2,ang:L.len},{t0:t+T4,k:'back',x:C[0],z:C[1],yaw:sl.yaw,len:back,v:.75,ang:L.len},{t0:t+T5,k:'stop',x:Q[0],z:Q[1],yaw:sl.yaw,ang:L.len-back},...(reach?[{t0:t+T6,k:'lift',x:Q[0],z:Q[1],yaw:sl.yaw,h:sl.y,ang:L.len-back},{t0:t+T7,k:'slide',x:Q[0],z:Q[1],yaw:sl.yaw,len:reach,up:sl.y,ang:L.len-back}]:[]),{t0:t+T8,k:'home',x:sl.x,z:sl.z,yaw:sl.yaw,up:sl.y,ang:L.len-back}];
      // when: one after the other, and only when the way is free
      const tmp={S:SG(0)},unit=q=>{const p=this.kartAt(tmp,q);return{x:p.x+Math.sin(p.yaw)*.45,z:p.z+Math.cos(p.yaw)*.45}};let t=6+r*3.3+hash(k.id,3)*3;if(e.mate)t=Math.max(t,e.mate.go+7);t=Math.max(t,e.dep+2.6);
      e.go=t=this.clear(unit,T8,1.12,e.id,t,60);yield;e.S=SG(t);e.T={T1:t+T1,T2:t+T2,T3:t+T3,T4:t+T4,T5:t+T5,T6:t+T6,T7:t+T7,T8:t+T8};{const n=this.track(q=>{const p=this.kartAt(e,q);return{x:p.x+Math.sin(p.yaw)*.45,z:p.z+Math.cos(p.yaw)*.45}},1.08,e.id);const i=this.tr.indexOf(e.tk);this.tr[i]=n;e.tk=n}
      e.home=t+T8;
      // ---- the two who fetch it: from the front of their own tent
      const at=greet?Math.min(t-3,at0):Math.max(t-3.2-hash(k.id,22)*2,e.mate?e.mate.go+6:-1e9);
      let pair=.4;[0,1].forEach(j=>{const m={id:'c'+k.id+'_'+j,kind:'crew',k:k.id,j,e,team:a.team,fam:fam(e),pace:1.32+.22*hash(k.id,31)},w=j?-1:1,h0=a.wait?.[j]||V({x:sl.x,z:sl.z,yaw:sl.yaw},w*.5,2.05),h1=V({x:sl.x,z:sl.z,yaw:sl.yaw},w*.5,Math.max(2.4,qd+.4)),st=V(P,s*1.18,j?-.10:1.25),st1=[st[0],A1[1]+(j?.15:-.1)];
        const pts=[h0,...this.path(h1,st1,.38,.95),st],{l,T,dep}=this.route(pts,j?pair+.72:.25+.3*hash(k.id,33),m.pace,j?e.id+.5:e.id,at+(j?.7:0),25,-.5),ya=Math.atan2(P.x+Math.sin(P.yaw)*.55-st[0],P.z+Math.cos(P.yaw)*.55-st[1]);
        const face=ya-P.yaw,x=s,nose=[x*.80,1.30,-x*PI/2,'nose'],kk=k.id,S=[{t0:-1e9,x:h0[0],z:h0[1],yaw:sl.yaw,act:'wait'},{t0:dep,L:l,v:m.pace,y1:ya,act:'walk'},{t0:dep+T,kart:kk,act:greet&&!j?'greet':'wait',keys:[[0,x*1.18,j?-.10:1.25,face]]}];
        const y=Math.sign(L.at(Math.min(L.len,6)).x-A0[0])||1,G1=Math.max(dep+T+.2,t-1.7);
        if(!j)S.push({t0:G1,kart:kk,act:'go',keys:[[0,x*1.18,1.25,face,'go'],[1.3,...nose],[t+T1-G1-.9,x*.62,1.65,-x*PI/2-x*.5,'nose'],[t+T1-G1,x*.35,2.02,PI,'nose'],[t+T1-G1+.8,y*1.0,1.75,PI+y*.9,'go'],[t+T1-G1+2,y*.92,.10,-y*.6,'steer'],[t+T2-G1,y*.92,.10,-y*.6,'steer'],[t+T2-G1+1.5,y*.56,1.22,PI-y*.18,'front']]});
        else{ // the second one steps out of the way while the nose comes round, and falls in behind
          const tw=y,W0=[P.x-tw*1.45,A1[1]-out*.85],tb=t+T1+2.3,kb=this.kartAt(e,tb),c=Math.cos(kb.yaw),n=Math.sin(kb.yaw),dx=W0[0]-kb.x,dz=W0[1]-kb.z,wl=new Line([st,W0],.1);
          S.push({t0:Math.min(G1,t-1.5),L:wl,v:1.1,y1:Math.atan2(A0[0]-W0[0],P.z-W0[1]),act:'walk'},{t0:tb,kart:kk,act:'go',keys:[[0,dx*c-dz*n,dx*n+dz*c,0,'go'],[1.7,-y*.98,-.75,0,'go'],[2.9,-y*.36,-.43,y*.12,'push'],[t+T2-tb,-y*.36,-.43,y*.12,'push'],[t+T2-tb+.8,-y*1.02,-.55,0,'go'],[t+T2-tb+1.8,-y*1.02,1.2,.6*y,'go'],[t+T2-tb+2.4,-y*.56,1.22,PI+y*.18,'front']]})}
        const x_=j?-y:y,t5=t+T5;S.push({t0:t+T3,kart:kk,act:'front',keys:[[0,x_*.56,1.22,PI-x_*.18,'front'],[t5-t-T3,x_*.56,1.22,PI-x_*.18,'front'],...(reach?[[t5-t-T3+1.1,x_*.97,.50,-x_*PI/2,'lift'],[T7-T3,x_*.97,.50,-x_*PI/2,'lift'],[T8-T3,x_*.52,reach+.05,-x_*PI/2-x_*.9,'lift']]:[])]});
        // to work: in front, where there is room between the stands
        const J=e.job,busy=j===0,wx=x_*(j?.62:.42),wz=busy?2.08:1.98;S.push({t0:t+T8+.2,kart:kk,act:busy?'fix':'aid',keys:[[0,x_*.52,reach+.05,-x_*PI/2-x_*.9,'go'],[1.1,wx,wz,PI+x_*(busy?.12:.35),busy?'fix':'aid']]});
        // now and then they change places in their heads: one works, the other looks on
        m.S=S;m.t0=dep;this.men.push(m);this.tr.push(this.track(q=>this.man(m,q),.27,e.id))});yield;
}}
  // keep to the right of the way, as far as there is room
  right(P,far=.5){const G=this.G;{const o=[P[0]];for(let i=1;i<P.length;i++){const a=o.at(-1),b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/3.5));for(let k=1;k<=n;k++)o.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}P=o}return P.map((p,i)=>{if(i<2||i>P.length-3)return p;const a=P[i-1],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;for(const o of[far,far*.6,far*.3]){const q=[p[0]-dz/l*o,p[1]+dx/l*o];if(G.at(q[0],q[1])>.42)return q}return p})}
  // ================================================================ cars: out of the closed park below the podium, along the pit lane and backwards into the garage. env.bays as in js/pitdata.js
  *cars(race){const E=this.env,B=E.bays,V=(k,x,z)=>{const c=Math.cos(k.yaw),s=Math.sin(k.yaw);return[k.x+c*x+s*z,k.z-s*x+c*z]},CL=CLIMB_CAR,G=this.G={at:(x,z)=>z>-71.3||z<-91?0:z<-84?(B.some(b=>Math.abs(b.garage.x-x)<2.5)?1:0):x>83&&x<95&&z<-81.4?0:2},live=race.order.filter(k=>!k.out&&k.bay!=null),top=this.podium?live.slice(0,3).map(k=>k.id):[],final=true,all=[];
    // where they stand: the race has put some there already, the rest take the places that are left
    const spot=live.map((k,i)=>i<3?{x:[99.6,93.5,86.8][i],z:-79.2}:{x:168.6-6.35*((i-3)>>1),z:i%2?-72.9:-76.1}),free=new Set(spot.keys()),put=new Map();for(const k of live)if(k.stage==='parked'){const i=spot.findIndex((p,i)=>free.has(i)&&Math.hypot(p.x-k.x,p.z-k.z)<2.5);if(i>=0){free.delete(i);put.set(k.id,{x:k.x,z:k.z,yaw:PI/2,i})}}
    live.forEach((k,r)=>{let p=put.get(k.id);if(!p){const i=free.has(r)?r:[...free][0];free.delete(i);p={...spot[i],yaw:PI/2,i}}const b=B[k.bay],g=b.garage,e={k,id:k.id,i:r,P:p,a:{slot:{x:g.x,z:g.axle,yaw:0,y:0},edge:g.door,team:E.who?.[k.bay>>1]?{kind:'team',a:E.who[k.bay>>1][1],b:E.who[k.bay>>1][2]}:null},rnd:hash(k.id,race.seed|0),job:jobOf(k,{car:true,wet:race.wet||0,final}),row:p.z<-78?2:p.z<-74.5?1:0};this.K.set(k.id,e);all.push(e);e.tc=r===0?1:2.2+hash(k.id,5)*22;e.ds=e.row?1:-1;e.S=[{t0:-1e9,k:'parked',x:p.x,z:p.z,yaw:p.yaw}]});yield;
    // whoever stands nearest to the garages goes first; the three from the podium when the lane is clear again
    const ord=all.filter(e=>e.row<2).sort((a,b)=>Math.round((a.P.x-b.P.x)/3)||b.row-a.row),T3=all.filter(e=>e.row===2).sort((a,b)=>a.P.x-b.P.x);ord.splice(Math.min(ord.length,9),0,...T3);let last=-1e9,g=0;const v=1.55,XM=80;
    for(let r=0;r<ord.length;r++){const e=ord[r],k=e.k,P=e.P,sl=e.a.slot,D=e.tc+CL+HELM,bx=sl.x,s=e.ds,isTop=top.includes(k.id),south=P.z-2.1;
      // the driver
      const m={id:'d'+k.id,kind:'driver',k:k.id,e,pace:1.28+.25*hash(k.id,51),top:isTop,t0:-1e9},o=V(P,s*1.28,.95),home=isTop&&E.gate?{x:E.gate.x-g++*1.2,z:E.gate.z,yaw:E.gate.yaw}:{x:bx+1.9,z:-84.4,yaw:.4+.5*hash(k.id,8)},walk=(x0,z0,x1,z1,side)=>{const w=x0>84?[[x0,z0],...(side<0?[[x0-2,-71.4],[84,-71.4],[78,-76]]:e.row===2?[[x0-1.5,-80.95],[82,-80.95]]:x0>104?[[x0-1.2,-78.5],[105,-78.7],[101.5,-80.45],[82,-80.45]]:[[x0-1.5,-77.65],[85,-77.65],[80,-80.4]])]:[[x0,z0]];const zz=-80.15-.9*hash(k.id,61);if(Math.abs(w.at(-1)[0]-x1)>6)w.push([Math.min(w.at(-1)[0]-3,76),zz],[x1+Math.sign(w.at(-1)[0]-x1)*2.4,zz]);w.push([x1,z1]);return w};
      const l=new Line(walk(o[0],o[1],home.x,home.z,s),1),T=span(l.len,m.pace),dep=this.clear(q=>l.at(going(q,l.len,m.pace)),T,.3,e.id,D+hash(k.id,52)*3,25,.5);
      m.S=[{t0:-1e9,kart:k.id,act:'sit',keys:[[0,0,1.1,0]]},{t0:e.tc,kart:k.id,act:'climb',side:s,keys:[[0,0,1.1,0],[CL,s*1.28,.95,0]]},{t0:e.tc+CL,x:o[0],z:o[1],yaw:P.yaw,act:'helmet'},{t0:D,x:o[0],z:o[1],yaw:P.yaw+s*.6,act:'carry'},{t0:dep,L:l,v:m.pace,y1:home.yaw,act:'walk'},{t0:dep+T,x:home.x,z:home.z,yaw:home.yaw,act:isTop&&E.gate?'gate':'rest'}];if(home.z<-84&&!isTop)e.a.stand=home;else e.a.stand={x:bx+1.9,z:-84.4,yaw:.5};e.back=dep+T;this.men.push(m);this.tr.push(this.track(q=>this.man(m,q),.27,e.id));yield;
      // the car: straight back, over to the middle of the working lane, and in
      const W=[[P.x,P.z]];if(e.row<2){if(bx>71)W.push([bx,P.z]);else W.push([85.5,P.z],[76,-78.2],[bx,-78.2])}else W.push([bx,P.z]);W.push([sl.x,sl.z]);const L=new Line(W,4.9),dm=Math.max(0,P.x-XM),tm=dm/v+RAMP/2;let t=Math.max(D+3.5,dep+2.5,7+r*2,last+8.4-tm);last=t+tm;
      e.go=t;const T2=t+span(L.len,v);e.S=[{t0:-1e9,k:'parked',x:P.x,z:P.z,yaw:P.yaw},{t0:t,k:'rev',L,v,x:P.x,z:P.z,yaw:P.yaw},{t0:T2,k:'home',x:sl.x,z:sl.z,yaw:0,ang:-L.len}];e.T={T1:t,T2,T3:T2,T4:T2,T5:T2,T6:T2,T7:T2,T8:T2};e.home=T2;this.tr.push(this.track(q=>{const p=this.kartAt(e,q);return{x:p.x+Math.sin(p.yaw)*1.4,z:p.z+Math.cos(p.yaw)*1.4}},1.15,e.id));
      // three fetch it: two at the front wheels, one beside the cockpit who steers
      const at=Math.max(t-5-hash(k.id,22)*3,Math.min(t-2.6,r?ord[r-1].go+4.6:-1e9));for(let j=0;j<3;j++){const c={id:'c'+k.id+'_'+j,kind:'crew',k:k.id,j,e,team:e.a.team,pace:1.42+.16*hash(k.id,31)},w=j===1?-1:1,h0=[bx-1.6+j*1.5,-84.9],side=j===1?-1:1,off=j===2?[w*1.22,1.35]:[w*1.25,3.3],st=V(P,...off),yw=j===2?-w*PI/2:PI+w*.7;
        const ent=P.x-1.6,near=V(P,w*1.25,.2),z1=-82.7+j*.5,z2=-81.55+j*.36,z3=-78.5-j*.6,wy=[h0,[h0[0]+1.2,z1],...(ent>84?[[79,z1],[84,z2],...(ent>103.5?[[101.5,z2],[104.8,z3],[ent-.5,z3]]:e.row<2?[[84.6,-77.75+j*.15],[ent-.4,-77.75+j*.15]]:[[ent-.4,z2]])]:[]),[ent-.3,near[1]],near,st],ln=new Line(wy,.9),Tn=span(ln.len,c.pace),de=this.clear(q=>ln.at(going(q,ln.len,c.pace)),Tn,.27,e.id,at+j*.5-Tn,14,-.5),kk=k.id;
        const A_=de+Tn,g0=Math.max(A_+.2,t-1.8),F=j===2?[w*1.05,1.25,PI-w*.35,'cockpit']:[w*.86,3.62,PI+w*.12,'pushcar'],out=j===2?[w*1.35,.2,-w*PI/2+w*.2]:[w*1.02,3.35,PI+w*.5];
        c.S=[{t0:-1e9,x:h0[0],z:h0[1],yaw:0,act:'wait'},{t0:de,L:ln,v:c.pace,y1:P.yaw+yw,act:'walk'},{t0:A_,kart:kk,act:'wait',keys:[[0,...off,yw]]},{t0:g0,kart:kk,act:'go',keys:[[0,...off,yw,'go'],[1.3,...F],[T2-g0,...F],[T2-g0+1.6,...out,'work'],...[]]},{t0:T2+1.7,kart:kk,act:j===0?'fix':j===1?'aid':'data',keys:[[0,...out]]}];c.t0=de;this.men.push(c);this.tr.push(this.track(q=>this.man(c,q),.27,e.id))}yield}}
}
