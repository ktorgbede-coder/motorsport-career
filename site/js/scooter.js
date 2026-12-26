// The marshal on the scooter: fetches a driver who has climbed out too far from the pits to walk back. Circuits for cars only. Plain logic, no drawing (that is js/scooter3d.js).
// race.js makes a Ride for every such driver (k.rec.ride) and ticks it on the race's own clock; one scooter on each side of the track, the others wait their turn.
//   st: wait (for the driver to be safe, for the scooter) call come board go done | off (nobody comes: he walks as before)
//   path {x,z,h,k,l[],v[]}, l metres along it, v speed; at(l,o) gives {x,z,yaw,k}; t seconds in st; hand 1/-1: the driver gets on from the left / right of the scooter
import {track as T,HALF} from './track.js';import {RUN,POSTS,BRIDGES,STREET} from './surface.js';
const L=T.L,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI)),near=g=>g-L*Math.round(g/L);
export const FAR=350,ROAD=28.6,EDGE=HALF+RUN+2.95,GATE=235; // m: from here on he is fetched; middle of the service road; nearest a scooter may come to the centre line (barrier, fence and half its width); the paddock begins at |x| = GATE
export const BOARD=6.4,WB=1.34,MOUNT=1.5;                     // s to get on; wheelbase; s until his leg goes over
const FROM=420,V1=11.5,V2=9.5;                               // m it comes from at most; m/s alone and with a passenger
// sakurano: the barrier stands close to the road, so the way behind it moves in with it. IN[side][node]: by how much, smoothed, never through the barrier
const IN=STREET&&STREET.map(F=>{const N=T.N,B=HALF+RUN+.95,a=new Float32Array(N),r=new Float32Array(N);for(let i=0;i<N;i++){let v=0;for(let k=-14;k<=14;k++)v=Math.max(v,F[T.m(i+k)]);a[i]=v-B}for(let i=0;i<N;i++){let v=0;for(let k=-14;k<=14;k++)v+=a[T.m(i+k)];r[i]=v/29}return r}),inn=(s,g)=>IN?IN[g>0?0:1][T.m(Math.round(s/T.ds))]:0;
const dist=(x,z)=>{const d=T.dist(x,z);if(!IN)return d;const i=T.nearest(x,z),b=(x-T.X[i])*T.TZ[i]-(z-T.Z[i])*T.TX[i]>0?0:1;return d-STREET[b][i]+HALF+RUN+.95};   // to the centre line, as if the barrier stood where it does elsewhere
const o={},pos=(s,d)=>{T.pos(s,d+Math.sign(d)*inn(s,d),o);return[o.x,o.z]},home=s=>{T.pos(s,0,o);return Math.abs(o.z-T.z0)<.6&&Math.abs(o.x)<GATE};
// cabins of the marshals and the stairs of the footbridges stand on the inner half of the road
const stairs=(x,z)=>{if(!BRIDGES.length)return false;const i=T.nearest(x,z),e=BRIDGES.find(s=>{const q=near(i*T.ds-s);return q>-2&&q<9.5});return e!=null&&T.dist(x,z)<30};
const cabin=(x,z)=>POSTS.some(([a,b,i,s])=>{if(Math.abs(x-a)+Math.abs(z-b)>16)return false;const u=(x-T.X[i])*T.TX[i]+(z-T.Z[i])*T.TZ[i],d=((x-T.X[i])*T.TZ[i]-(z-T.Z[i])*T.TX[i])*s-inn(i*T.ds,s);return Math.abs(u)<4.1&&d<30.2});
export const free=(x,z)=>dist(x,z)>EDGE&&!cabin(x,z)&&!stairs(x,z);
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.7);for(let i=0;i<=n;i++)if(!free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
const even=(P,ds)=>{const l=[0];for(let i=1;i<P.length;i++)l.push(l[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const n=Math.max(1,Math.round(l.at(-1)/ds)),r=[];for(let i=0,j=0;i<=n;i++){const s=l.at(-1)*i/n;while(j<l.length-2&&l[j+1]<s)j++;const t=(s-l[j])/((l[j+1]-l[j])||1);r.push([P[j][0]+(P[j+1][0]-P[j][0])*t,P[j][1]+(P[j+1][1]-P[j][1])*t])}return r};
const soft=(P,w)=>P.map((p,i)=>{const e=Math.min(w,i,P.length-1-i);let x=0,z=0;for(let k=-e;k<=e;k++){x+=P[i+k][0];z+=P[i+k][1]}return[x/(2*e+1),z/(2*e+1)]});
/* along the service road from s0 in direction g until the paddock. It keeps 28.6 m from the nearest road, moves outwards round cabins and stranded cars (cars: their places along the lap),
   and squeezes up to the barrier where two legs are close. null if it is closed on the way: it never crosses the track */
export function road(side,s0,g,cars=[]){const P=[],obs=[...POSTS.filter(p=>p[3]===side).map(p=>p[2]*T.ds),...BRIDGES.map(s=>s+3.7),...cars],np=obs.length-cars.length;
  for(let q=0;q<L;q+=1.5){const s=s0+g*q;let w=0;obs.forEach((p,i)=>{const e=Math.abs(near(s-p));if(e<16)w=Math.max(w,(1-ss(6,16,e))*(i<np?2.3:STREET?2.2:3.8))});
    const want=ROAD+w;for(const d of w>.1?[want]:[want,27.7,26.9]){const p=pos(s,side*d);if(T.dist(p[0],p[1])<d+inn(s,side)-.6)continue;const a=P.at(-1);if(a){const e=Math.hypot(p[0]-a[0],p[1]-a[1]);if(e>2.6&&(e>90||!clear(a,p)))return null}P.push(p);break}
    if(home(s)&&P.length)return finish(P)}return null}
const finish=P=>{if(P.length<6)return P;const r=soft(soft(even(P,1),4),4);return r.every(p=>free(p[0],p[1]))?r:null};
// a line to ride: heading, bend and the speed that suits it, standing still at the end
function line(P,vmax,v1=0,ay=2.6){P=soft(even(P,.3),2);const n=P.length,h=[],k=[],l=[],v=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-2)],b=P[Math.min(n-1,i+2)];h.push(Math.atan2(b[0]-a[0],b[1]-a[1]));l.push(i?l[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]):0)}
  for(let i=0;i<n;i++){const a=Math.max(0,i-3),b=Math.min(n-1,i+3);k.push(wrap(h[b]-h[a])/(l[b]-l[a]))}for(let i=0;i<n;i++)v.push(Math.min(vmax,Math.sqrt(ay/Math.max(1e-4,Math.abs(k[i])))));
  v[n-1]=v1;for(let i=n-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*2.1*(l[i+1]-l[i])));return{P,h,k,l,v,len:l[n-1]}}
export const at=(A,l,r={})=>{l=cl(l,0,A.len);let i=Math.min(A.l.length-2,Math.floor(l/A.len*(A.l.length-1)));while(i&&A.l[i]>l)i--;while(i<A.l.length-2&&A.l[i+1]<l)i++;const t=(l-A.l[i])/(A.l[i+1]-A.l[i]),a=A.P[i],b=A.P[i+1];r.x=a[0]+(b[0]-a[0])*t;r.z=a[1]+(b[1]-a[1])*t;r.yaw=A.h[i]+wrap(A.h[i+1]-A.h[i])*t;r.k=A.k[i]+(A.k[i+1]-A.k[i])*t;r.v=A.v[i]+(A.v[i+1]-A.v[i])*t;return r};

/* E: where the car goes over the barrier (Recovery.plan), side of the road. Finds the way to the pits (g: along the lap or against it) and a place next to the car to turn round and take the driver on */
export function planRide(E,side,cars){let best=null;for(const g of[1,-1]){const r=road(side,E.s+g*6,g,cars.filter(s=>Math.abs(near(s-E.s))>1));if(r&&(!best||r.length<best.n))best={g,n:r.length,side}}
  if(!best||best.n<FAR)return null;const{g}=best;
  for(let a=6.5;a<60;a+=2.5){const s=E.s+g*a,p=(q,d)=>pos(s-g*q,side*d),turn=[];for(let i=0;i<=14;i++){const w=Math.PI*i/14;turn.push(p(1.5+1.55*Math.sin(w),29.35+1.55*Math.cos(w)))} // comes up on the outside, swings round towards the barrier, stops facing home
    const stop=p(0,27.8),wait=p(.55,26.95);if(![...turn,stop,wait].every(q=>free(...q)))continue;
    const from=p(a-3.2,27.7),e=p(a-4.4,30.9),f=p(3.9,30.9);let way=[wait];if(!clear(from,wait)){way=[e,f,wait];if(!clear(from,e)||!clear(e,f)||!clear(f,wait))continue} // round a cabin
    const r=road(side,s+g*14,g,cars.filter(s=>Math.abs(near(s-E.s))>1));if(!r)continue;
    const inn=[...r.slice(-0).reverse(),p(-9,29.6),p(-5,30.7),p(-2,30.9),...turn,p(.7,27.8),stop],out=[stop,p(-1.5,27.8),p(-4,27.95),p(-8,28.4),...r];if(![...inn,...out].every(q=>free(...q)))continue;
    return{g,side,s,n:r.length,inn,out,stop,wait,way}}
  return null}

export class Ride{
  constructor(R,rec,cars){this.R=R;this.rec=rec;this.st='wait';this.t=0;this.l=0;this.v=0;this.x=this.z=this.yaw=0;this.cars=cars;this.park=R.scooters??={};this.p=planRide(rec.exit,rec.side,cars());if(!this.p)this.st='off'}
  get g(){return this.p?.g||1}
  get on(){return this.st==='come'||this.st==='board'||this.st==='go'}
  get over(){return this.st==='done'||this.st==='off'}
  to(s){this.st=s;this.t=0}
  sit(l){at(this.path,l,this)}
  roll(dt,vm){const A=this.path,a=at(A,this.l+this.v*dt,{}),b=at(A,this.l+.25,{});let v=Math.min(this.v+1.9*dt,a.v,vm);if(this.l<A.len-.05)v=Math.max(v,Math.min(b.v,.35),.12);this.v=v;this.l=Math.min(A.len,this.l+v*dt);const w=this.v;this.sit(this.l);this.v=w;return this.l>=A.len-.01}
  // another car has stopped beside the way since he set off: go round it
  again(key){const c=this.cars(),r=this.rec;if(c.length===this.nc)return;const first=this.nc===undefined;this.nc=c.length;if(first)return;const p=planRide(r.exit,r.side,c);if(!p||p.s!==this.p.s)return;const A=line(p[key],key==='inn'?V1:V2);let b=0,bd=1e9;A.P.forEach((q,i)=>{const d=Math.hypot(q[0]-this.x,q[1]-this.z);if(d<bd){bd=d;b=i}});if(bd<.6){this.path=A;this.l=A.l[b]}}
  end(s){if(this.park[this.rec.side]===this)this.park[this.rec.side]=null;this.v=0;this.to(s)}
  tick(dt){if(this.over)return;const R=this.R,r=this.rec,D=r.driver;this.t+=dt;
    if(this.st==='wait'){if(R.state==='done')return this.end('off');if(r.phase!=='safe'){this.t=0;return}if(this.t>300)return this.end('off');if(this.t>2.5&&!this.park[r.side]&&!(this.park['t'+r.side]>R.t)){const p=planRide(r.exit,r.side,this.cars());if(!p)return this.end('off');this.p=p;this.park[r.side]=this;this.to('call');R.ev('scooter',r.k.id)}return}
    if(this.st!=='board'&&this.st!=='go'&&this.t>1){ // he goes to meet it, away from his car, and looks out for it
      const W=this.p.way,[x,z]=W[0],dx=x-D.x,dz=z-D.z,d=Math.hypot(dx,dz);if(W.length>1&&d<.5){W.shift();return}D.v+=cl((d>.04?Math.min(1.35,d*2+.1):0)-D.v,-3*dt,1.6*dt);if(d>.04){const q=Math.min(1,D.v*dt/d);D.x+=dx*q;D.z+=dz*q}else D.v=0;D.act=D.v>.1?'walk':'stand';
      const w=d>.3?Math.atan2(dx,dz):Math.atan2(this.p.stop[0]-x+3*(this.p.inn[0][0]-x)/99,this.p.stop[1]-z+3*(this.p.inn[0][1]-z)/99);D.yaw+=wrap(w-D.yaw)*Math.min(1,dt*4)}
    if(this.st==='call'){if(this.t<3)return;this.path=line(this.p.inn,V1);this.l=Math.max(0,this.path.len-FROM);this.v=this.l?at(this.path,this.l,{}).v:0;this.sit(this.l);this.to('come')}
    else if(this.st==='come'){this.again('inn');if(this.roll(dt,V1)){this.v=0;const c=Math.cos(this.yaw),s=Math.sin(this.yaw);this.hand=(this.p.wait[0]-this.x)*c-(this.p.wait[1]-this.z)*s>0?1:-1;this.to('board')}}
    else if(this.st==='board'){D.v=0;D.act='board';if(this.t>=BOARD){const p=planRide(r.exit,r.side,this.cars());if(p&&p.s===this.p.s)this.p=p;this.path=line(this.p.out,V2);this.l=0;this.nc=undefined;this.to('go')}}
    else if(this.st==='go'){this.again('out');const e=this.roll(dt,V2);D.x=this.x;D.z=this.z;D.yaw=this.yaw;D.v=this.v;D.act='ride';if(e){this.park['t'+r.side]=R.t+25;this.end('done')}}}
}
