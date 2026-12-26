// Who is where during a meeting: the only source for every paddock (karts, KZ2, KZ, circuits for cars). Plain logic, no DOM, no graphics.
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
