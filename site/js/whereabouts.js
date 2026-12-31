// Who is where during a meeting: the only source for every paddock (karts, KZ2, KZ, circuits for cars). Plain logic; only `Look` at the end draws anything.
// Rule: nobody is in two places. Whoever is in the field of the race on screen is out on the circuit until the session is over and the karts are in. A driver who has retired waits behind the barrier, walks
// home at 1.4 m/s (far from the pits a marshal takes him there on a scooter) and then stands at the place of his own team; the body is the same one all the way (marshals.js), so there is never a double. His kart and those of the field are missing on the trolleys until the session is over.
//   new Whereabouts({place}) : place(uid, kart) -> {x,z,yaw,from:[x,z]} where somebody stands at his team's place, or null
//   update(race,dt,{podium})   every frame; V goes up whenever a paddock has to be dressed again
//   state(uid)   'track' | 'barrier' | 'walk' | 'returned' | 'podium' | 'free'          free(uid)  may a paddock show this driver by name?
//   kart(uid,num) true = this kart may stand on its trolley        mark(list)  adds `out` (driver not to be shown) and `gone` (trolley empty) to the drivers of career.paddock()
//   guests(career,n)  drivers of the other leagues that race at the same circuit this weekend
export const PACE=1.4,WAIT=[14,11];              // m/s; seconds behind the barrier: at least, and up to so many more
const HOME=60,ROUND=1.3;                         // s after the last finisher until everybody counts as home at the latest; how much longer the way is than a straight line
export class Whereabouts{
  constructor(o={}){this.o=o;this.V=0;this.reset(null)}
  reset(race){this.race=race;this.hold=false;/* js/afterrace.js shows how everybody gets home: nobody is put there by magic meanwhile */this.field=new Map();this.nums=new Set();this.back=new Map();this.over=0;this.home=!race;this.stowed=!race;this.top=new Set();this.t=race?.t||0;if(race)for(const k of race.karts){const u=k.drv?.uid??'#'+k.id;this.field.set(u,k);if(k.drv?.num!=null)this.nums.add(+k.drv.num)}this.V++}
  // the session is over: whoever is behind the barrier or on the way counts as back, the trolleys get their karts
  finish(){if(this.home)return;this.home=true;for(const b of this.back.values())if(b.state!=='returned'||this.o.named?.())b.state='free';this.V++}
  // the karts are gone from the lane: they may stand on their trolleys
  stow(){if(!this.stowed){this.stowed=true;this.V++}}
  update(race,dt=0,{podium=null}={}){if(!race)return;if(race!==this.race)this.reset(race);const R=race,step=Math.max(R.t-this.t,R.state==='done'?dt:0,0);this.t=R.t;
    for(const k of R.recs||[]){const r=k.rec,u=k.drv?.uid??'#'+k.id;if(r?.phase!=='safe')continue;let b=this.back.get(u);if(!b){b={uid:u,k,rec:r,state:'barrier',t:0,wait:WAIT[0]+(k.id*7)%WAIT[1],at:[r.driver.x,r.driver.z]};this.back.set(u,b);r.back=b}
      if(this.home||b.state==='free')continue;b.t+=step;
      if(r.ride&&!r.ride.over){if(r.ride.st!=='wait'||!(r.ride.t>120)){b.wait=b.t;b.at=[r.driver.x,r.driver.z]}continue}   // the scooter comes for him (scooter.js): from the gate of the paddock he goes on foot
      if(b.state==='barrier'&&b.t>b.wait){b.state='walk';b.t0=b.t;b.to=this.o.place?.(u,k)||null;b.far=b.to?ROUND*Math.hypot(b.to.x-b.at[0],b.to.z-b.at[1])+12:1e9;b.eta=b.far/PACE}
      else if(b.state==='walk'&&b.t-b.t0>=b.eta&&R.state!=='done'){b.state='returned';b.t1=b.t}}
    if(R.state==='done'&&!this.home&&!this.hold){this.over+=dt;if(R.karts.every(k=>k.out||k.stage==='parked'||(k.v||0)<.25)&&this.over>3||this.over>HOME)this.finish()}
    const top=this.home&&podium?podium:[],key=top.join();if(key!==[...this.top].join()){this.top=new Set(top);this.V++}}
  state(uid){if(this.top.has(uid))return'podium';if(!this.field.has(uid))return'free';if(this.home)return this.back.get(uid)?.state==='returned'?'returned':'free';return this.back.get(uid)?.state||'track'}
  // 'returned' drivers stand there as well, but marshals.js draws them: a paddock must not put a second one next to them
  free(uid){return this.state(uid)==='free'}
  kart(uid,num){return this.stowed||!this.field.has(uid)&&!(uid==null&&num!=null&&this.nums.has(+num))}
  // Spare karts: whoever drives the spare has left his own damaged kart at his team's place (`hurt`), and the trolley of the spare is empty (`away`) until the karts are back
  mark(list){return(list||[]).map(s=>{const on=u=>!this.stowed&&this.field.has(u),sp=d=>d.kst==='spare';return{...s,drivers:s.drivers.map(d=>{const hurt=sp(d)&&on(d.uid);return{...d,out:!this.free(d.uid),hurt,gone:!hurt&&(!this.kart(d.uid,d.num)||!this.stowed&&this.nums.has(+d.num)),back:this.back.has(d.uid)}}),spares:(s.spares||[]).map(q=>({...q,away:s.drivers.some(d=>sp(d)&&on(d.uid)&&q.of.includes(d.uid))}))}})}
  guests(c,n=16){if(!c?.L||!c.trackAt||c.over)return[];const out=[],r=c.S.round,cur=new Set([...this.field.keys()].map(u=>c.E[u]?.league)),here=this.o.track||c.trackAt(c.L[this.key]?this.key:c.on(),r),rank={'kz':0,'kz2':1};let order=0;const G=[];for(const key in c.L){if(cur.has(key)||key===this.key||c.trackAt(key,r)!==here)continue;const L=c.L[key];G.push([/^kz/.test(L.rung)?rank[L.rung]??2:3+order++,L])}G.sort((a,b)=>a[0]-b[0]);
    for(let i=0;out.length<n;i++){let any=0;for(const[,L]of G){const e=L.entries[i];if(!e)continue;any=1;if(this.free(e.uid)&&!this.field.has(e.uid)&&out.length<n)out.push(e.uid)}if(!any)break}return out}
}

// Looking around during a visit to the paddock: drag turns the head, wheel, pinch or + and - come closer, and signs name the places and people in sight; a click goes there.
//   sights() -> [{id,v view,n name,s what it is,x,y,z,side,a colour,u driver}] ; side 1 = behind the garages of a circuit for cars, -1 = in the pit lane, 0 = everywhere
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},FAR={who:26,place:120},lim=(x,a,b)=>x<a?a:x>b?b:x;
export class Look{
  constructor({cam,dir,hud,sights}){Object.assign(this,{cam,dir,hud,sights});this.S=[];this.age=9;this.B=new Map();this.pt=new Map();const R=hud.root;this.box=mk('div','look');this.box.setAttribute('role','group');this.box.setAttribute('aria-label','Places and people in sight');this.hint=mk('p','look-h','Drag to look around, scroll to come closer. Click a name to go there, or pick from Places.');this.box.append(this.hint);R.prepend(this.box);
    const mine=e=>this.on&&!hud.menu?.on&&!hud.paddock?.on&&!e.target?.closest?.('button,input,select,a,.panel');
    addEventListener('pointerdown',e=>{if(!mine(e)||e.button)return;this.pt.set(e.pointerId,[e.clientX,e.clientY]);this.grab(true)});
    addEventListener('pointermove',e=>{const p=this.pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(this.pt.size>1){const q=[...this.pt].find(x=>x[0]!==e.pointerId)[1],a=Math.hypot(p[0]-q[0],p[1]-q[1]),b=Math.hypot(e.clientX-q[0],e.clientY-q[1]);this.zoom(a/Math.max(8,b))}else this.turn(dx,dy);p[0]=e.clientX;p[1]=e.clientY});
    for(const k of['pointerup','pointercancel','blur'])addEventListener(k,e=>{if(k==='blur')this.pt.clear();else this.pt.delete(e.pointerId);if(!this.pt.size)this.grab(false)});
    addEventListener('wheel',e=>{if(!this.on||hud.menu?.on||hud.paddock?.on||e.target?.closest?.('.panel'))return;e.preventDefault();this.zoom(Math.exp(lim(e.deltaY*(e.deltaMode?18:1),-120,120)*.0022))},{passive:false});
    addEventListener('keydown',e=>{if(!this.on||hud.menu?.on||hud.paddock?.on||e.ctrlKey||e.metaKey||e.altKey)return;const a={ArrowLeft:[90,0],ArrowRight:[-90,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(a)this.turn(...a);else if(e.key==='+'||e.key==='=')this.zoom(.82);else if(e.key==='-')this.zoom(1.22);else return;e.preventDefault();e.stopImmediatePropagation()},true)}
  get on(){return!!this.dir?.guest}
  grab(b){this.hud.root.classList.toggle('grab',b)}
  touch(){this.dir.grasp();const g=this.dir.guest;if(!this.used){this.used=true;this.hint.classList.add('off')}return g}
  turn(dx,dy){const g=this.touch(),k=(g.fov||42)*g.Z*Math.PI/180/innerHeight,B=this.dir.gB[1];g.Y+=dx*k;g.P=lim(g.P+dy*k,-1.0-B,1.0-B)}
  zoom(f){const g=this.touch(),v=g.fov||42;g.Z=lim(g.Z*f,9/v,72/v)}
  sign(s){const k=s.k_=(s.id||'')+(s.v||'')+(s.u??'');let b=this.B.get(k);if(!b){b=mk('button',s.u!=null?'who':'');b.type='button';const i=mk('i');b.append(i,mk('b','',s.n),mk('span','',s.s));b.addEventListener('click',()=>{const q=b.s;if(q.u!=null)this.hud.person(q);else this.hud.visit(q.id,q.n,q.v)});b.style.visibility='hidden';this.box.append(b);this.B.set(k,b)}b.s=s;b.style.setProperty('--a',s.a||'#ffd21a');return b}
  update(dt){const on=this.on&&!this.hud.menu?.on;if(on!==this.was){this.was=on;this.box.classList.toggle('on',on);this.age=9;this.pt.clear();this.grab(false)}if(!on)return;
    if((this.age+=dt)>1.5||this.g!==this.dir.guest){this.age=0;this.g=this.dir.guest;try{this.S=this.sights()}catch(e){console.warn(e);this.S=[]}const keep=new Set(this.S.map(s=>this.sign(s)));for(const[k,b]of this.B)if(!keep.has(b)){b.remove();this.B.delete(k)}}
    const c=this.cam,W=innerWidth,H=innerHeight,m=c.matrixWorldInverse.elements,P=c.projectionMatrix.elements,me=c.position,side=me.z<-93?1:-1,L=[],here=this.hud.visI,hv=this.hud.visW;
    for(const s of this.S){const b=this.B.get(s.k_),z=-(m[2]*s.x+m[6]*s.y+m[10]*s.z+m[14]),d=Math.hypot(s.x-me.x,s.z-me.z);let ok=z>1.2&&d<(s.u!=null?FAR.who:FAR.place)&&(!s.side||s.side===side)&&!(s.id===here&&s.u==null&&(s.v?s.v===hv||!hv:hv!=='truck'));if(ok){const x=(m[0]*s.x+m[4]*s.y+m[8]*s.z+m[12])*P[0]/z,y=(m[1]*s.x+m[5]*s.y+m[9]*s.z+m[13])*P[5]/z;ok=Math.abs(x)<.98&&y<1.05&&y>-.7;if(ok)L.push([d,b,(x+1)/2*W,lim((1-y)/2*H,58,H)])}if(!ok&&b.style.visibility!=='hidden')b.style.visibility='hidden'}
    // the nearest first; a sign that would cover another one stays away
    L.sort((a,b)=>a[0]-b[0]);const T=[];for(const[d,b,x,y]of L){const w=b.w||(b.w=b.offsetWidth),h=b.h||(b.h=b.offsetHeight),q=[x-w/2-5,y-h-4,x+w/2+5,y+4],ok=T.length<16&&q[0]>0&&q[2]<W&&!T.some(t=>q[0]<t[2]&&q[2]>t[0]&&q[1]<t[3]&&q[3]>t[1]);if(ok){T.push(q);b.style.transform=`translate(${(x-w/2).toFixed(1)}px,${(y-h).toFixed(1)}px)`;b.style.opacity=lim(1.25-d/140,.45,1).toFixed(2)}const v=ok?'visible':'hidden';if(b.style.visibility!==v)b.style.visibility=v}}
}
