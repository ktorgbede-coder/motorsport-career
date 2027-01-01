// The other races of the weekend, on small screens beside the race in 3D.
// A feed is a race worked out lap by lap (simulate in career.js) and shown as it goes: map, order, gaps, what just happened. A click swaps it with the big screen:
// the race in 3D is put down (Race.putDown) and goes on as a feed, the feed is taken up in 3D from the lap and the gaps it has reached (Race.takeUp).
import {simulate,CIRCUIT} from './career.js';import {TRACKS} from './tracks.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,r3=x=>Math.round(x*1000)/1000,sum=a=>a.reduce((x,y)=>x+y,0),hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
// seconds of a racing lap per class: nat reg pro cha gp
const LT={auerwald:[80,75.5,71,66,56],castelnuovo:[88.5,83,77.5,73,63],ceniza:[116,110,104.5,98.5,85.5],coolara:[115,108.5,103.5,98,86],dunmarrow:[102,95.5,88.5,83,73],kingsmere:[94,88,81.5,77,67.5],montefiore:[98.5,92.5,86.5,80.5,69.5],qasrmarin:[110,104,98,93,82],redmesa:[96,89.5,83.5,79,69],sakurano:[111,103.5,96.5,92,85.5],serraalta:[92.5,87.5,82.5,79,70],valmont:[124,117,111.5,106,93.5],vernier:[95,88,82,76.5,66]},CL=['nat','reg','pro','cha','gp'];
const clsOf=k=>/^(nat|reg|pro|cha|gp)\d*$/.exec(k)?.[1]||null,RANK={gp:0,cha:1,pro:2,reg:3,nat:4,'corrada-kz':5,'valdoro-kz2':6,veltro:7};
export const N_SCREENS=4,MARK={gp:'#e10600',cha:'#1f6bff',pro:'#e8e8e6',reg:'#19a974',nat:'#ff8a1f',veltro:'#d5102c','valdoro-kz2':'#8f5bd6','corrada-kz':'#f2c619'};

// ---- the shape of a circuit with a clock: where is a car after this share of its lap?
const shapes={};
export function shape(c,id){if(shapes[id])return shapes[id];const o=c.circuit(id),e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',o.d);const L=e.getTotalLength(),n=240,P=[];for(let i=0;i<n;i++){const p=e.getPointAtLength(i*L/n);P.push([p.x,p.y])}
  // the drawing begins at the first corner; the line is on the straight before it, at x = -10 (START in track.js)
  {const zl=P[0][1];let j=0,b=1e18;P.forEach(([x,z],i)=>{const d=(x+10)**2+(z-zl)**2;if(d<b){b=d;j=i}});P.push(...P.splice(0,j))}
  const T=TRACKS[id],v=[];for(let i=0;i<n;i++){const a=P[(i+n-3)%n],b=P[i],d=P[(i+3)%n],h=Math.atan2(d[1]-b[1],d[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0]),k=Math.abs(Math.atan2(Math.sin(h),Math.cos(h)))/(3*L/n);v.push(Math.min(1,Math.sqrt((T.cls==='car'?.0042:.009)/Math.max(1e-5,k))))}
  for(let q=0;q<2;q++)for(let i=2*n;i>0;i--)v[(i-1)%n]=Math.min(v[(i-1)%n],v[i%n]+(T.cls==='car'?.05:.09));for(let i=1;i<2*n;i++)v[i%n]=Math.min(v[i%n],v[(i-1)%n]+(T.cls==='car'?.02:.04));
  const A=[0];for(let i=0;i<n;i++)A.push(A[i]+1/Math.max(.12,v[i]));const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  return shapes[id]={P,n,box:[x0,z0,x1-x0,z1-z0],at(f){const t=((f%1)+1)%1*A[n];let a=0,b=n;while(b-a>1){const m=a+b>>1;A[m]<=t?a=m:b=m}const u=(t-A[a])/(A[b]-A[a]),p=P[a],q=P[(a+1)%n];return[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u]}}}

// ---- one race on a small screen
export class Feed{
  // R: what Race.putDown gave, when the race was on the big screen before
  constructor(c,key,sid,R=null,t=0){this.c=c;this.key=key;this.sid=sid;this.R=R;this.t=R?R.t:t;const cls=this.cls=clsOf(key);let F,S;this.over=0;
    if(cls){const s=c.carSession(key+'-'+sid);if(!s)throw Error('no session');S=s;F=(s.grid||s.entries.map((_,i)=>i)).map(i=>s.entries[i]);this.track=s.track;this.laps=s.laps;this.name=s.leagueName;this.what=s.name;this.lap=LT[s.track]?.[CL.indexOf(cls)]||85;this.wet=s.wet}
    else{const m=c.meeting(key);this.m=m;const s=m.S[sid];this.track=m.track;this.laps=s.laps;this.name=m.L.name;this.what=s.name;this.lap=m.lap;this.wet=m.wet;this.rows0=m.rows(sid);F=this.rows0.slice().sort((a,b)=>a.grid-b.grid).map(r=>c.racer(m.L.entries[r.id]))}
    const by=this.by=new Map(F.map((d,i)=>[d.uid,{uid:d.uid,d,grid:i+1,C:[0],out:null,outAt:0,n:{}}]));
    if(cls||R)this.run(F,R);else for(const r of this.rows0){const o=by.get(m_uid(this.m,r.id)),run=sum(r.laps),t0=r.out?o.grid*.2:Math.max(0,r.flag-run);o.C=[t0];for(const x of r.laps)o.C.push(o.C.at(-1)+x);if(r.out){o.out=r.dns?'dns':'stuck';o.outAt=r.dns?0:o.C.at(-1)+this.lap*(.15+.7*(hash(o.uid+sid)%100/100))}}
    this.D=[...by.values()];this.end=Math.min(...this.D.filter(o=>!o.out&&o.C.length>this.laps).map(o=>o.C[this.laps]));if(!Number.isFinite(this.end))this.end=this.laps*this.lap;this.log=[];this.seen=null;this.order()}
  run(F,R){const by=this.by,c=this.c,seed=hash(`${c.S.seed}/${c.seasonNo}/${c.round}/${this.key}/${this.sid}/screen${R?Math.round(R.t):''}`);let list=F,start,left=this.laps,base=0;this.seed=seed;
    if(R){const lead=R.order.find(o=>!o.out);base=lead?Math.floor(lead.prog):0;list=[];start=[];
      for(const o of R.order){const q=by.get(o.uid);if(!q)continue;q.grid=o.grid;q.C=o.C.slice();q.n=o.n||{};if(o.out){q.out=o.out;q.outAt=o.at??o.C.at(-1)+10;continue}const lapT=o.C.length>1?(o.C.at(-1)-o.C[0])/(o.C.length-1):this.lap,down=lead?Math.max(0,Math.floor(lead.prog-o.prog)):0,to=base-down;while(q.C.length-1<to)q.C.push(q.C.length-1===Math.floor(o.prog)?Math.max(R.t+.01,R.t+(1-(o.prog%1))*lapT):q.C.at(-1)+lapT);q.down=down;list.push(q.d);start.push(q.C[Math.max(0,to)])}
      left=Math.max(1,this.laps-base)}
    if(!list.length)return;const ch=CIRCUIT[this.track],rows=simulate(list.map((d,i)=>({id:i,stats:d.stats,momentum:d.momentum??50,sl:this.cls?.6:1})),{seed,laps:left,wet:this.wet,lap:this.lap,given:true,ch,track:this.track,start});this.srows=rows;
    for(const r of rows){const q=by.get(list[r.id].uid);if(!start){const run=sum(r.laps);q.C=[r.out?q.grid*.25:Math.max(0,r.flag-run)]}else q.C.length=Math.max(1,base-(q.down||0)+1);for(const x of r.laps)q.C.push(q.C.at(-1)+x);if(r.out){q.out='stuck';q.outAt=q.C.at(-1)+this.lap*(.15+.7*(hash(q.uid+seed)%100/100))}q.r=r}}
  // laps done with the part of the running one
  prog(o,t=this.t){const C=o.C;if(o.out&&t>=o.outAt)return-1;if(t<C[0])return-o.grid*.0004;let i=0;while(i<C.length-1&&C[i+1]<=t)i++;const z=C[i+1]??(o.out?C[i]+this.lap:null);return z==null?i:i+cl((t-C[i])/(z-C[i]),0,.999)}
  order(){const t=this.t,L=this.D,done=o=>!o.out&&o.C.at(-1)<=t&&t>=this.end;for(const o of L){o.p=this.prog(o);o.gone=!!o.out&&t>=o.outAt;o.fin=done(o)}
    L.sort((a,b)=>a.gone-b.gone||(a.gone?b.C.length-a.C.length||b.outAt-a.outAt:0)||(a.fin&&b.fin?b.C.length-a.C.length||a.C.at(-1)-b.C.at(-1):b.p-a.p)||a.grid-b.grid);const A=L[0];L.forEach((o,i)=>{o.pos=i+1;if(o.gone)o.gap=null;else if(!i)o.gap=0;else{const l=Math.max(0,Math.floor(o.p)),y=A.C[l],y1=A.C[l+1]??y;o.gap=o.fin&&A.fin?Math.max(0,o.C.at(-1)-A.C[o.C.length-1]):y==null||o.p<0?0:Math.max(0,t-y-(o.p-l)*(y1-y));o.lapsDown=Math.floor(A.p-o.p+.02)}});return L}
  get lapNo(){return cl(Math.floor(this.D[0].p)+1,1,this.laps)}get finished(){return this.t>=this.end}get closed(){return this.t>=this.end+Math.min(this.lap*1.1,95)}
  // time goes on; mine: the drivers of the viewer. Returns what happened, the big things first
  step(dt,mine){if(!(dt>0))return[];const was=this.seen,t0=this.t;this.t+=dt;const L=this.order(),E=[],nm=o=>o.d.last;
    const now={lead:L[0].uid,pos:new Map(L.map(o=>[o.uid,o.pos])),gone:new Set(L.filter(o=>o.gone).map(o=>o.uid)),lap:this.lapNo,fin:this.finished};
    if(was){const own=u=>mine.includes(u);for(const o of L)if(o.gone&&!was.gone.has(o.uid)&&o.out!=='dns')E.push({k:'out',me:own(o.uid),u:o.uid,t:`${nm(o)} is out`,w:own(o.uid)?9:4});
      if(now.fin&&!was.fin)E.push({k:'win',me:own(L[0].uid),u:L[0].uid,t:`${nm(L[0])} wins`,w:10});else if(now.lead!==was.lead)E.push({k:'lead',me:own(now.lead),u:now.lead,t:`${nm(L[0])} takes the lead`,w:own(now.lead)?8:5});
      for(const u of mine){const o=this.by.get(u);if(!o||o.gone)continue;const a=o.told??was.pos.get(u),b=o.pos;if(o.fin&&!o.home){o.home=1;E.push({k:'home',me:true,u,t:`${nm(o)} finishes P${b}`,w:9});continue}if(o.fin)continue;const d=a-b;if(now.lap!==was.lap&&this.t>20&&(Math.abs(d)>=3||d>0&&(b<=3&&a>3||b===1)||d<0&&a<=3&&b>3)){E.push({k:'me',me:true,u,t:`${nm(o)} ${d>0?'up':'down'} to P${b}`,w:6});o.told=b}else if(now.lap!==was.lap&&now.lap%4===0)o.told=b}
      if(now.lap===this.laps&&was.lap<this.laps&&this.laps>2)E.push({k:'last',me:false,t:'Last lap',w:3});
      if(now.lap!==was.lap&&!E.length){const A=L.slice(0,6).filter(o=>was.pos.get(o.uid)-o.pos>0)[0];if(A&&this.t>25)E.push({k:'up',me:false,t:`${nm(A)} up to P${A.pos}`,w:1})}}
    else for(const u of mine){const o=this.by.get(u);if(o)o.told=o.pos}
    this.seen=now;E.sort((a,b)=>b.w-a.w);for(const e of E)this.log.unshift({...e,at:this.t,lap:this.lapNo});this.log.length=Math.min(this.log.length,6);return E}
  // what the big screen needs to go on from here
  handOver(){this.order();return{t:this.t,order:this.D.map(o=>({uid:o.uid,grid:o.grid,prog:Math.max(0,o.gone?o.C.length-1:o.p),C:o.C.filter((x,i)=>!i||x<=this.t).map(r3),at:o.gone?o.outAt:undefined,out:o.gone?(this.cls?'engine':'stuck'):null,n:o.n}))}}
  // the result: rows like those of career.simulate, keyed by uid
  result(){this.t=1e9;const L=this.order();const pen=o=>o.r?.penalty||0,tot=o=>o.C.at(-1)+pen(o),run=L.filter(o=>!o.out).sort((a,b)=>b.C.length-a.C.length||tot(a)-tot(b)),out=L.filter(o=>o.out),w=run[0];
    return run.concat(out).map((o,i)=>{const r=o.r||{},la=o.C.slice(1).map((x,j)=>r3(x-o.C[j]));return{uid:o.uid,grid:o.grid,pos:i+1,prov:i+1,flag:o.out?0:r3(o.C.at(-1)),time:o.out?0:r3(tot(o)),gap:o.out?0:r3(tot(o)-tot(w)),laps:la,best:la.length?Math.min(...la):undefined,passes:(o.n.passes||0)+(r.passes||0),passesTried:(o.n.attempts||0)+(r.passesTried||0),lost:(o.n.passed||0)+(r.lost||0),held:(o.n.defended||0)+(r.held||0),contacts:(o.n.contacts||0)+(r.contacts||0),spins:r.spins||0,offs:r.offs||0,lockups:r.lockups||0,damage:r.damage||0,penalty:pen(o),pens:(r.pens||[]).filter(p=>p.other==null),out:!!o.out,wet:this.wet}})}
}
const m_uid=(m,i)=>m.L.entries[i].uid;

// ---- the wall of screens: which races are on, their clocks, and what becomes of them
export class Wall{
  constructor(hud){this.h=hud;this.F=[];this.on=false;this.pick=null;this.wait=new Map();this.said=0;let s=null;try{s=JSON.parse(localStorage.getItem('vkr.screens')||'null')}catch{}this.on=!!s?.on&&!!hud.multi;this.pick=Array.isArray(s?.pick)?s.pick:null;this.old=s}
  get c(){return this.h.career}
  id(){const c=this.c;return`${c.S.seed}/${c.seasonNo}/${c.round}`}
  // the series on the big screen
  main(){const h=this.h,k=h.show_;if(k)return clsOf(k.split('-')[0])?k.split('-')[0]:k;return h.hidden_?null:h.live_?.league||(h.ses&&h.ses.league)||null}
  // every series that races this weekend: {key,name,cls,track,mine,open}
  all(){const c=this.c;if(!c||c.over)return[];const mine=c.ag.ids,o=[];for(const k of['veltro','valdoro-kz2','corrada-kz']){const m=c.meeting(k),W=c.weekend(k);o.push({key:k,name:m.L.name,cls:null,track:m.track,mine:mine.filter(u=>c.E[u]?.league===k),open:!!W&&!W.final})}
    for(const g of c.carsOpen()){const key=typeof g==='number'?'nat'+g:g,cl_=clsOf(key),ids=c.wc.field(...(typeof g==='number'?['nat',g]:[cl_,+key.slice(cl_.length)])).map(x=>x[0]),e=c.carDay(g);o.push({key,name:c.carName?.(key)||key,cls:cl_,track:c.carTrack(g),mine:mine.filter(u=>ids.includes(u)),open:!e?.res})}
    return o.sort((a,b)=>(b.mine.length>0)-(a.mine.length>0)||/[1-9]$/.test(a.cls?a.key:'')-/[1-9]$/.test(b.cls?b.key:'')||(RANK[a.cls||a.key]??9)-(RANK[b.cls||b.key]??9))}
  chosen(){const M=this.main(),A=this.all().filter(x=>x.key!==M&&(x.open||this.F.some(f=>f.key===x.key)));if(this.pick){const P=A.filter(x=>this.pick.includes(x.key));if(P.length)return P.slice(0,N_SCREENS)}return A.slice(0,N_SCREENS)}
  // the next race of a series. Heats of the own drivers come first, then one heat, then the final
  next(key){const c=this.c,cls=clsOf(key);if(cls){const s=cls==='cha'&&c.carSession(key+'-S')?'S':c.carSession(key+'-R')?'R':null;return s}
    const W=c.weekend(key);if(!W||W.final)return null;const H=W.sessions.filter(s=>s.kind==='heat'),open=H.filter(s=>!s.done),me=open.find(s=>s.mine.length);if(me)return me.id;if(open.length&&open.length===H.length)return open[hash(this.id()+key)%open.length].id;for(const s of open)c.screenRan(key,s.id);return'F'}
  put(key,sid,R,t){try{const f=new Feed(this.c,key,sid,R,t);this.F.push(f);return f}catch(e){console.warn('screen',key,sid,e)}return null}
  // which screens there are now
  tidy(){const c=this.c;if(this.going>performance.now()||!c||c.over||!this.on||!this.h.started){return}if(this.week!==this.id()){this.F=[];this.wait.clear();this.week=this.id();const s=this.old;this.old=null;if(s?.week===this.week)for(const f of s.F||[])if(!this.F.some(x=>x.key===f.k)&&this.still(f.k,f.s))this.put(f.k,f.s,f.R,f.t)}
    const M=this.main(),want=this.chosen().map(x=>x.key);this.F=this.F.filter(f=>f.key!==M&&(want.includes(f.key)||f.R||f.closed));for(const k of want)if(!this.F.some(f=>f.key===k)&&!(this.wait.get(k)>0)){const s=this.next(k);if(s){const n=this.F.length;this.put(k,s,null,-6-n*4)}else this.wait.set(k,1e9)}}
  still(key,sid){const c=this.c;if(clsOf(key))return!!c.carSession(key+'-'+sid);const s=c.weekend(key)?.sessions.find(s=>s.id===sid);return!!s&&!s.done}
  step(dt){if(!this.on||!this.c||!(dt>0))return;const mine=this.c.ag.ids;for(const f of this.F){if(f.filed)continue;for(const e of f.step(dt,mine))this.ring(f,e);if(f.closed){f.filed=true;this.file(f)}}
    for(const f of this.F)if(f.filed){f.over+=dt;if(f.over>25)f.drop=true}if(this.F.some(f=>f.drop)){this.F=this.F.filter(f=>!f.drop);this.tidy();this.h.screensShow?.()}for(const[k,v]of this.wait)if(v<1e8)this.wait.set(k,v-dt);
    this.sv=(this.sv||0)+dt;if(this.sv>8){this.sv=0;this.save()}}
  file(f){const c=this.c;try{if(f.cls)c.screenCar(f.key,f.sid,f.result(),f.laps);else if(!f.R)c.screenRan(f.key,f.sid);else c.screenKart(f.key,f.sid,f.result())}catch(e){console.warn('screen result',e)}this.save()}
  ring(f,e){if(!e.me)return;f.bell=6;this.h.screenBell?.(f,e)}
  save(){if(this.going>performance.now())return;if(this.old&&!this.week)this.old={...this.old,on:this.on,pick:this.pick};try{if(this.old&&!this.week){localStorage.setItem('vkr.screens',JSON.stringify(this.old));return}localStorage.setItem('vkr.screens',JSON.stringify({on:this.on,pick:this.pick,week:this.week,F:this.F.filter(f=>!f.filed).map(f=>({k:f.key,s:f.sid,t:r3(f.t),R:f.R||undefined}))}))}catch{}}
  // the click: this race on the big screen, the one there on a small one
  swap(f){const h=this.h,c=this.c,r=h.race,M=this.main();if(f.filed)return false;const s=r?.session;
    if(M&&r&&!r.live&&(r.state==='race'||r.state==='flag')&&s&&h.countable?.()){const key=M,sid=clsOf(M)?(h.show_.split('-')[1]||'R'):s.id;const g=this.put(key,sid,JSON.parse(JSON.stringify(r.putDown())));if(g&&this.pick&&!this.pick.includes(key)&&this.pick.includes(f.key))this.pick=this.pick.map(k=>k===f.key?key:k)}
    this.F=this.F.filter(x=>x!==f);const R=f.t>1?f.handOver():null;try{if(R)localStorage.setItem('vkr.take',JSON.stringify({week:this.week,key:f.key,sid:f.sid,R}));else localStorage.removeItem('vkr.take')}catch{}this.save();
    this.going=performance.now()+9000;h.dir_=true;h.show_=null;h.live_=null;if(clsOf(f.key))h.showrace(f.key+'-'+f.sid,f.track);else{if(c.on()!==f.key)c.follow(f.key);c.choose(f.sid);h.next(true)}h.dir_=false;return true}
  // a session is about to start on the big screen: is it one that has been running?
  take(key,sid){let x=null;try{x=JSON.parse(localStorage.getItem('vkr.take')||'null')}catch{}if(!x||x.key!==key||x.sid!==sid||x.week!==this.id())return null;try{localStorage.removeItem('vkr.take')}catch{}this.took=true;this.going=0;return x.R}
}

// ---- the picture of one screen
export function draw(f,g,w,h,mine,dpr=1){const S=shape(f.c,f.track),[x0,z0,bw,bh]=S.box,k=Math.min((w-10)/bw,(h-10)/bh),ox=(w-bw*k)/2-x0*k,oz=(h-bh*k)/2-z0*k;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.lineJoin='round';
  if(f.path_?.k!==k){const p=new Path2D();S.P.forEach(([x,z],i)=>i?p.lineTo(x*k+ox,z*k+oz):p.moveTo(x*k+ox,z*k+oz));p.closePath();f.path_={k,p}}g.strokeStyle='#ffffff30';g.lineWidth=5;g.stroke(f.path_.p);g.strokeStyle='#c9d0d6';g.lineWidth=1.6;g.stroke(f.path_.p);
  const dot=(o,r,c,b)=>{const[x,z]=S.at(o.p);g.beginPath();g.arc(x*k+ox,z*k+oz,r,0,6.3);g.fillStyle=c;g.fill();if(b){g.strokeStyle=b;g.lineWidth=1.4;g.stroke()}};
  for(let i=f.D.length;i--;){const o=f.D[i];if(o.gone||mine.includes(o.uid)||!i)continue;dot(o,2.3,MARK[f.cls||f.key]||'#8b96a0')}if(!f.D[0].gone)dot(f.D[0],3.1,'#ffffff');for(const o of f.D)if(mine.includes(o.uid)&&!o.gone)dot(o,3.8,'#ffd21a','#111')}

// ---- the strip of screens over the picture, as part of the HUD (hud.js calls it with itself)
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},put=(e,t)=>{if(e._t!==t){e._t=t;e.textContent=t}},gap=g=>g==null?'':g>=60?Math.floor(g/60)+':'+(g%60).toFixed(0).padStart(2,'0'):g.toFixed(1);
export function strip(h){const W=h.wallS=new Wall(h),B=el('section','scr gfx');B.setAttribute('aria-label','Other races of the weekend');let T=[],list=null,at=0,dpr=Math.min(2,globalThis.devicePixelRatio||1);h.root.append(B);
  const tile=f=>{const b=el('button','scr-t panel'),hd=el('div','scr-h'),bar=el('i'),n=el('b','',f.name.replace(/ (World Championship|Championship|Series)$/,'')),lap=el('span'),cv=el('canvas'),ol=el('ol'),ev=el('p');bar.style.background=MARK[f.cls||f.key]||'#8b96a0';b.type='button';hd.append(bar,n,lap);const rows=[0,1,2,3].map(()=>{const l=el('li'),p=el('i'),c=el('b'),g=el('span');l.append(p,c,g);ol.append(l);return{l,p,c,g}});const mid=el('div','scr-m');mid.append(cv,ol);b.append(hd,mid,ev);b.title=`${f.name}, ${f.what.toLowerCase()} at ${h.career.circuit(f.track).name}. Click to put it on the big screen`;b.addEventListener('click',()=>{if(f.filed){h.note('move','Race over',f.name,'',3);return}b.classList.add('go');put(ev,'On its way to the big screen');setTimeout(()=>{W.swap(f);show()},30)});return{f,b,lap,cv,rows,ev,g:cv.getContext('2d')}};
  const show=()=>{W.tidy();const on=W.on&&h.started;h.root.classList.toggle('scr-on',on);h.bScr.setAttribute('aria-pressed',W.on);h.bScr.classList.toggle('lit',W.on);if(!on){B.replaceChildren();T=[];menu(false);return}T=W.F.map(f=>T.find(t=>t.f===f)||tile(f));const pick=el('button','scr-p panel','Choose');pick.type='button';pick.title='Choose which races are on the small screens';pick.addEventListener('click',()=>menu(!list));if(!T.length){const p=el('p','scr-0 panel','No other race is running this weekend');B.replaceChildren(p)}else B.replaceChildren(...T.map(t=>t.b));B.append(pick);at=0};
  const menu=o=>{list?.remove();list=null;if(!o)return;const A=W.all(),M=W.main(),cur=W.chosen().map(x=>x.key),c=h.career;list=el('section','scr-l panel');list.setAttribute('aria-label','Races of this weekend');const hd=el('header');hd.append(el('b','','Races of this weekend'),el('span','',`up to ${N_SCREENS} small screens`));list.append(hd);
    for(const x of A){const on=cur.includes(x.key),main=x.key===M,l=el('button',on||main?'on':''),i=el('i'),d=el('div');l.type='button';i.style.background=MARK[x.cls||x.key]||'#8b96a0';d.append(el('b','',x.name),el('span','',[c.circuit(x.track).name,x.mine.length?'with '+x.mine.map(u=>(c.E[u]?.driver.last||c.wc.S.d[u]?.l||'')).slice(0,2).join(' and ')+(x.mine.length>2?` and ${x.mine.length-2} more`:''):''].filter(Boolean).join(', ')));l.append(i,d,el('em','',main?'Big screen':!x.open&&!on?'Over':on?'On':'Show'));l.disabled=main||!x.open&&!on;l.setAttribute('aria-pressed',on);
      l.addEventListener('click',()=>{let P=cur.slice();if(on)P=P.filter(k=>k!==x.key);else{if(P.length>=N_SCREENS)P.pop();P.push(x.key)}W.pick=P.length?P:null;for(const f of W.F)if(!P.includes(f.key))W.file_=0;W.F=W.F.filter(f=>P.includes(f.key)||!P.length);W.save();show();menu(true)});list.append(l)}
    const ft=el('footer');const own=A.filter(x=>x.mine.length&&x.key!==M&&x.open);const b1=el('button','primary','Follow my drivers');b1.type='button';b1.disabled=!own.length;b1.addEventListener('click',()=>{W.pick=own.slice(0,N_SCREENS).map(x=>x.key);W.save();show();menu(false)});const b2=el('button','','Close');b2.type='button';b2.addEventListener('click',()=>menu(false));ft.append(b1,b2);list.append(ft);h.root.append(list)};
  const paint=()=>{const mine=h.career.ag.ids;for(const t of T){const f=t.f,L=f.D,c=t.cv,w=c.clientWidth,hh=c.clientHeight;if(w&&hh){if(c.width!==Math.round(w*dpr)||c.height!==Math.round(hh*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(hh*dpr)}draw(f,t.g,w,hh,mine,dpr)}
      put(t.lap,f.t<0?'Grid':f.finished?'Finished':`${f.lapNo}/${f.laps}`);const own=L.filter(o=>mine.includes(o.uid)),show=L.slice(0,4);own.slice(0,2).forEach((o,i)=>{if(!show.includes(o))show[3-i]=o});show.sort((a,b)=>a.pos-b.pos);t.rows.forEach((r,i)=>{const o=show[i];if(!o)return;put(r.p,String(o.pos));put(r.c,o.d.code||o.d.last.slice(0,3).toUpperCase());put(r.g,o.gone?'Out':o.pos===1?'':o.lapsDown>0?`+${o.lapsDown}L`:'+'+gap(o.gap));r.l.classList.toggle('me',mine.includes(o.uid))});
      const e=f.log[0];put(t.ev,f.t<0?`${f.what}, on the grid`:e&&(f.t-e.at<40||f.finished)?e.t:f.what);t.b.classList.toggle('bell',f.bell>0);t.b.classList.toggle('fin',f.finished)}};
  h.screensShow=show;h.screensOn=v=>{W.on=(v??!W.on)&&!!h.multi;W.save();show()};h.screenBell=(f,e)=>{const now=performance.now();if(now-(W.rang||0)<6000&&e.w<8)return;W.rang=now;h.note(e.w>7?'fast':'move',f.name.replace(/ (Series|Championship)$/,''),e.t,`lap ${Math.min(f.lapNo,f.laps)}`,4.2);h.chime?.()};
  h.screensKey=k=>{if(k==='Escape'&&list){menu(false);return true}const i='6789'.indexOf(k);if(i>=0&&T[i]&&W.on){T[i].b.click();return true}return false};
  let busy=0,mk;h.screensTick=(dt,race)=>{if(!h.career||!h.started)return;const m=W.main()+'/'+h.career.round;if(m!==mk){mk=m;show()}if(!W.on)return;const sd=h.menu?.on&&!h.menu.side||h.cerOn&&0?0:dt*(h.speed||0);if(sd>0)W.step(sd);for(const f of W.F)if(f.bell>0)f.bell-=dt;at-=dt;if(at<=0&&!h.menu?.on){at=.12;paint()}};addEventListener('pagehide',()=>W.on&&W.save());return W}
