// kinematic stand-in for a qualifying session out of the pit lane, with the fields the HUD reads
import {track as T} from '../site/js/track.js';import {LINES} from '../site/js/physics.js';import {PIT} from '../site/js/surface.js';
const L=T.L,E=LINES?.[1]?.E||T.E,mod=(a,n)=>((a%n)+n)%n;
export class MockQ{constructor(seed=1,n=18,laps=3){this.r=seed*7919+1;this.live=true;this.kind='qualifying';this.laps=laps;this.events=[];this.t=0;this.clock=0;this.state='grid';this.pit={left:270,green:false};this.n=n;
  this.karts=Array.from({length:n},(_,i)=>{const k={id:i,drv:{code:'K'+i},stage:'pit',l:PIT.slots(i,n),v:0,best:0,last:0,lap:0,pos:i+1,pace:.93+.06*this.R(),dist:0,d:9,fin:0,i};this.place(k,PIT.out,k.l,PIT.lat(i,n));return k});this.order=this.karts.slice();this.go=3+4}
 R(){this.r=(this.r*48271)%2147483647;return this.r/2147483647}
 ev(type,id,other,o){this.events.push({type,id,other,t:this.t,...o})}
 place(k,A,l,lat=0){const o=PIT.at(A,l,{});const h=o.yaw??o.h;k.x=o.x+Math.cos(h)*lat;k.z=o.z-Math.sin(h)*lat;k.y=o.y;k.yaw=h;const i=T.nearest(k.x,k.z);k.dist=mod(i*T.ds,L)+(k.lap>1?(k.lap-1)*L:0)}
 step(dt){this.clock+=dt;if(this.state==='done')return;this.t+=dt;if(this.clock>7){this.pit.green=true;this.state='race';this.pit.left-=dt}
  const V=this.V;let released=this.rel||0;if(this.pit.green&&this.pit.left>0&&released<this.n&&this.clock>this.go){this.karts[released].leave=true;this.rel=released+1;this.go=this.clock+2.4}
  const end=PIT.out[PIT.out.length-1].l;
  for(const k of this.karts){
   if(k.stage==='pit'||k.stage==='out'&&k.l<end){const tgt=k.leave?999:PIT.slots(k.i-(this.rel||0),this.n);k.v+=Math.max(-6*dt,Math.min(2.5*dt,(k.leave?7:tgt-k.l>.3?1.6:0)-k.v));k.l+=k.v*dt;if(k.l>=end){k.stage='out';k.lap=1;k.dist=PIT.join.s;k.d=3.1}else{this.place(k,PIT.out,k.l,k.leave?0:PIT.lat(k.i,this.n));if(k.x>14){k.stage='out';k.lap=1}continue}}
   if(k.stage==='done')continue;
   if(k.stage==='in'&&k.li!=null){const lim=PIT.park(k.id,this.n);k.v=Math.max(k.li>lim-3?1:6.5,k.v-5*dt);k.li+=k.v*dt;if(k.li>=lim){k.li=lim;k.v=0;k.stage='done'}this.place(k,PIT.in,k.li,PIT.parkLat?.(k.id)||0);continue}
   const s=mod(k.dist,L),f=k.stage==='fly'?k.pace+(k.form||0):k.stage==='out'?.8:.7,vt=T.at(s,V)*f;k.v+=Math.max(-14*dt,Math.min(5*dt,vt-k.v));const s1=mod(k.dist+k.v*dt,L);k.dist+=k.v*dt;
   if(k.stage==='in'&&s<PIT.leave.s&&s1>=PIT.leave.s){k.li=0;continue}
   k.d+=((k.stage==='in'&&s>1250?3.1:T.at(s1,E))-k.d)*Math.min(1,dt*1.5);const o=T.pos(s1,k.d,{});k.x=o.x;k.y=o.y;k.z=o.z;k.yaw=o.h;k.s=s1;
   const sec=Math.min(2,Math.floor(s1/(L/3)));if(k.stage==='fly'&&sec!==k.sec&&sec>0){const q=this.t-k.sT;k.sT=this.t;this.split(k,sec-1,q);k.sec=sec}
   if(s1<s){const was=k.stage;k.lap++;if(was==='fly'){this.split(k,2,this.t-k.sT);k.last=this.t-k.t0;if(!k.best||k.last<k.best)k.best=k.last;this.ev('lap',k.id,null,{lap:k.lap-1,time:k.last})}
     k.t0=k.sT=this.t;k.sec=0;k.form=(this.R()-.4)*.02;k.stage=was==='in'?'in':k.lap>this.laps+1||this.pit.left<0?'in':'fly'}}
  this.order.sort((a,b)=>(a.best||999)-(b.best||999)||a.id-b.id);this.order.forEach((k,i)=>k.pos=i+1);if(this.karts.every(k=>k.stage==='done'))this.state='done'}
 split(k,n,q){const b=this.sb||(this.sb=[99,99,99]),m=k.sb||(k.sb=[99,99,99]);const c=q<b[n]?'purple':q<m[n]?'green':'yellow';b[n]=Math.min(b[n],q);m[n]=Math.min(m[n],q);this.ev('sector',k.id,null,{n:n+1,time:q,best:c})}}
