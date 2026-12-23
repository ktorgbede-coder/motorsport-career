// Race simulation: fourteen drivers racing each other through the physics in physics.js. Runs without any graphics.
// Each driver only has a steering wheel and two pedals; nothing here moves a kart directly.
import {track as T,HALF} from '../../../snap/js/track.js';
import {Body,collide,LINES,profile,muRoad,HZ,H,M,G,CGZ,CGH,WB,TR,AP} from './physics.js';
export function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// pace, racecraft, consistency and bravery out of 100. All drivers are fictional.
export const DRIVERS=[
 ['Mateo','Varga','VAR',7,14,88,82,79,86],['Isla','Brandt','BRA',22,13,86,90,84,70],['Kofi','Mensah','MEN',11,14,90,74,68,92],['Luca','Ferrante','FER',46,15,84,85,88,64],
 ['Noah','Lindqvist','LIN',3,13,83,78,82,72],['Amara','Diallo','DIA',18,14,87,80,75,83],['Théo','Marchand','MAR',29,15,80,86,85,60],['Ryo','Takeda','TAK',55,14,85,76,90,58],
 ['Oscar','Whitlock','WHI',8,13,79,72,74,88],['Sofia','Reyes','REY',33,14,82,83,80,76],['Jonas','Keller','KEL',64,15,78,75,86,55],['Arjun','Nair','NAI',21,13,81,70,72,80],
 ['Finn','O’Dowd','ODO',99,14,76,81,70,90],['Emil','Novak','NOV',5,13,77,68,78,66]].map(d=>({first:d[0],last:d[1],code:d[2],num:d[3],age:d[4],pace:d[5],craft:d[6],cons:d[7],brave:d[8]}));
export const LAPS=8;

const cl=(x,a,b)=>x<a?a:x>b?b:x,N=T.N,L=T.L,DS=T.ds,wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI)),near=x=>x-L*Math.round(x/L);
const at=(a,s)=>{const f=((s%L+L)%L)/DS,i=Math.floor(f)%N,t=f-Math.floor(f);return a[i]+(a[(i+1)%N]-a[i])*t};
const FS=M*G*CGZ/WB/2,RS=M*G*(WB-CGZ)/WB/2,STEP=4,ADT=STEP*H,LIM=.60,LEN=1.86,GAPQ=10;   // drivers think at 60 Hz
const E0=LINES[0].E,E1=LINES[1].E,E2=LINES[2].E;
export class Race{
  constructor(seed=1,wet=0,count=14){this.r=rng(seed*7919+13);this.wet=wet=cl(+wet||0,0,1);this.seed=seed;this.t=0;this.clock=0;this.tick=0;this.acc=0;this.state='grid';this.lightsOn=0;this.done=0;this.events=[];this.out=6+this.r()*.5;
    // what a perfect driver could do on the left lane, the ideal line and the right lane
    const g=1.80*muRoad(wet)/muRoad(0)*(1-.02*wet),bk=6.6*muRoad(wet)/muRoad(0);this.P=LINES.map(l=>profile(l,g,bk));this.V=this.P[1].V;
    // for every point: distance to the next braking point and which side is the inside there
    this.nb=new Float32Array(N);this.ins=new Int8Array(N);{const V=this.V;let d=0,s=1;for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--){const n=(i+1)%N;d+=DS;if(V[n]<V[i]-.13){if(d>14||!s){let j=n,c=0;while(V[(j+1)%N]<V[j]&&c++<90)j=(j+1)%N;s=LINES[1].K[j]>0?1:-1}d=0}this.nb[i]=d;this.ins[i]=s}}
    const R=this.r,q=DRIVERS.map((d,i)=>({i,k:d.pace+R()*15})).sort((a,b)=>b.k-a.k).slice(0,count);
    this.karts=q.map((o,p)=>{const a=DRIVERS[o.i],b=new Body();b.place(-6-p*4.2,p%2?-1.9:1.9);b.power=1+(R()-.5)*.016;
      const k={id:o.i,drv:a,dist:0,s:0,d:0,lap:0,pos:p+1,gap:0,gapAhead:0,last:0,best:0,fin:0,ft:0,x:0,y:0,z:0,yaw:0,pitch:0,roll:0,v:0,slip:0,steer:0,throttle:0,brake:1,rpm:3500,ax:0,ay:0,leanX:0,
        wheels:[0,1,2,3].map(()=>({load:1,slide:0,lift:0,ang:0,kerb:0,grass:0})),incident:null,
        b,react:.14+R()*.22+(100-a.cons)*.0022+(R()<.06?.35:0),launch:.72+R()*.28,form:(R()-.5)*.008,fade:(R()-.5)*.018,noise:0,noiseT:0,bias:(R()-.5)*.30,w:0,wT:0,lo:-3.7,hi:3.7,
        side:0,atk:0,cool:0,def:0,defZ:false,brz:false,err:0,errT:0,spin:0,spinT:-99,still:0,push:0,wait:0,incT:0,lockT:0,wideT:0,offT:0,hitT:0,cap:99,blip:R()*9,lapStart:0,ld:[1,1,1,1],times:new Float32Array(Math.ceil((LAPS+1)*L/GAPQ)+4).fill(-1),tq:0,stat:{}};
      return k});
    this.order=this.karts.slice();const n=this.karts.length;this.ahead=new Int8Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<n;j++)this.ahead[i*n+j]=i<j?1:0; // indexed by grid slot
    this.karts.forEach((k,i)=>k.i=i);this.pairT=new Float32Array(n*n).fill(-9);this.touch=0;
    for(const k of this.karts)this.publish(k,0)}
  ev(type,id,other,x){const e={t:this.t,type,id};if(other!=null)e.other=other;if(x)Object.assign(e,x);this.events.push(e)}
  step(dt){if(!(dt>0))return;this.acc+=Math.min(dt,2);while(this.acc>=H){this.acc-=H;this.sub()}
    this.clock=this.tick*H+this.acc;for(const k of this.karts)this.publish(k,this.acc)}
  sub(){
    const K=this.karts,n=K.length,tk=this.tick++;this.clock=this.tick*H;
    if(this.state==='grid'){this.lightsOn=cl(Math.floor(this.clock),0,5);if(this.clock>=this.out){this.lightsOn=0;this.state='race';this.t=0;this.ev('start',this.order[0].id)}}else this.t+=H;
    for(let i=0;i<n;i++)if((tk+i)%STEP===0)this.think(K[i]);
    for(let i=0;i<n;i++)K[i].b.step(this.wet);
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=K[i].b,b=K[j].b,dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>5.8)continue;const c=collide(a,b);if(c>0){this.touch++;if(c>.9)this.contact(K[i],K[j],c)}}
    if(tk%STEP===0)this.score()}
  contact(a,b,c){const n=this.karts.length,p=a.i*n+b.i;const last=this.pairT[p];this.pairT[p]=this.t;if(this.t-last<1.2)return;
    a.hitT=b.hitT=.9;const f=near(a.b.dist-b.b.dist)<0?a:b;this.ev('contact',f.id,f===a?b.id:a.id,{force:c,x:(a.b.x+b.b.x)/2,z:(a.b.z+b.b.z)/2})}

  // ------------------------------------------------------------------------------------------------- one driver, 60 times a second
  think(k){
    const b=k.b,D=k.drv,v=b.vf,sp=Math.hypot(b.vx,b.vz),R=this.r,wet=this.wet;
    if(this.state==='grid'){k.blip+=ADT;b.steerC=0;b.brkC=1;const up=this.lightsOn>=3;b.thrC=up?cl(.10+.10*Math.sin(k.blip*7)+.05*Math.sin(k.blip*17),0,.22):Math.max(0,Math.sin(k.blip*2.2+k.i)-.8)*.6;return}
    if(this.t<k.react){b.brkC=1;b.thrC=.15;return}
    const h=wrap(b.yaw-Math.atan2(b.tx,b.tz)),off=Math.abs(b.d)-HALF,beta=sp>2.5?Math.atan2(b.vl,b.vf):0;
    b.push=0;k.cool-=ADT;k.errT-=ADT;
    // ---- a spin: feet on the brake until it stops, look for a gap, get turned round, go again
    if(!k.spin&&sp>3&&Math.abs(h)>1.3&&this.t<k.spinT+3)k.spin=.5;                                             // same accident, not a new one
    if(!k.spin&&((Math.abs(beta)>1.05&&sp>6)||Math.abs(h)>1.75)){k.spinT=this.t;k.spin=.01;k.errT=0;k.atk=0;this.ev('spin',k.id);k.stat.spin=(k.stat.spin||0)+1;k.wait=.7+R()*1.1}
    if(k.spin){k.spin+=ADT;k.incT=1.2;k.inc='spin';b.brkC=1;b.thrC=0;b.steerC=cl(beta,-.4,.4)*(sp>4?1:0);
      if(sp<1.4||k.spin>7){k.wait-=ADT;b.steerC=cl(-h*.5,-.5,.5);
        if(k.wait<0&&(this.clearBehind(k,Math.abs(h)>.7?26:15)||k.spin>7)){
          if(Math.abs(h)>.55){b.brkC=0;b.push=1;b.pushV=k.spin>14?1:k.spin>9?-.8:.15;b.pushYaw=-Math.sign(h)*1.5}
          else k.spin=0}}
      return}
    // ---- stopped without wanting to: a push from a marshal
    if(k.still>3.4)k.still+=ADT;else if(sp<1.1&&this.t>8)k.still+=ADT;else k.still=0;if(k.still>4&&(sp>4||(sp>2&&b.vf>2&&Math.abs(h)<.7)))k.still=0;
    // ---- who is around
    const me=b.dist;let A=null,ag=1e9,B=null,bg=1e9,draft=0,shy=0,lift=0,lo=-(HALF-LIM),hi=HALF-LIM,left=false,right=false,cap=99,crowd=0;
    const lim=HALF-LIM-.90;
    for(const o of this.karts){if(o===k)continue;const c=o.b,ds=near(c.dist-me);if(ds>48||ds<-14)continue;const q=b.d-c.d,aq=Math.abs(q),rv=v-c.vf;
      if(ds>1.4&&ds<24&&aq<1.3)draft=Math.max(draft,.36*(1-ds/26)*(1-aq/1.6));
      const lost=Math.abs(c.d)>HALF+1.4,wild=o.spin>0||c.push>0,wd=wild?2.35:1.5;
      if(ds>0&&!lost){
        const slow=(wild||(rv>3&&c.vf<.62*this.V[c.fi]))&&ds<8+rv*rv*.11+v*.5;
        if(slow){const room=c.d>0?-1:1;const sd=aq>.9?Math.sign(q):room;if(sd>0)lo=Math.max(lo,Math.min(c.d+(wild?2.5:1.75),HALF-.5));else hi=Math.min(hi,Math.max(c.d-(wild?2.5:1.75),-HALF+.5));if(wild)cap=Math.min(cap,Math.max(9,v-1.5+Math.max(0,ds-12)*.6));if(aq<wd+.05)cap=Math.min(cap,Math.max(aq>1.5?5:1,Math.sqrt(Math.max(1,c.vf*Math.abs(c.vf)+2*4.8*(1-.33*wet)*Math.max(0,ds-LEN-.8)))))}
        if(ds<ag&&ds>1.2&&aq<3.2){ag=ds;A=o}}
      if(ds<0&&-ds<bg&&aq<3){bg=-ds;B=o}
      const lat=b.vl-c.vl+(h-wrap(c.yaw-Math.atan2(c.tx,c.tz)))*v,qp=q+lat*.3;
      // side by side: share the road about the middle of the two karts, never closer than a hand's width
      const an=ds-rv*.22,ov=Math.min(Math.abs(ds),Math.abs(an));
      if(!lost&&ov<2.45&&(aq>.95||Math.abs(ds)<1.5)){crowd++;const cl1=1.78-Math.abs(q*qp<0?0:Math.min(aq,Math.abs(qp)));if(ds>.25&&cl1>.12)lift=Math.max(lift,cl1);if(cl1>0&&Math.abs(ds)<2.3)shy+=(q>=0?1:-1)*Math.min(cl1,.9);const m=cl((b.d+c.d)/2,-lim,lim),hw=.90+.03*wet;if(q>0||(q===0&&k.i<o.i)){lo=Math.max(lo,m+hw);right=true}else{hi=Math.min(hi,m-hw);left=true}}
      // follow: match speed before touching the bumper ahead
      if(ds>1.3&&!lost){const pq=Math.abs(q+lat*.25);
        if(Math.min(aq,pq)<1.56&&ds<30){const g=ds-LEN*(1+.12*Math.abs(Math.sin(c.yaw-b.yaw))),de=(k.atk>0?.65:.80)+v*(k.atk>0?.030:.036)*(1+.5*wet)*(this.t<24?1.3:1);cap=Math.min(cap,Math.max(c.vf-1.6,aq>1.55?5:1.2,c.vf+(g-de)*(g<de?3.2:2.2)),Math.sqrt(Math.max(4,c.vf*Math.abs(c.vf)+2*(c.vf<.8*this.V[c.fi]?5.4:8.5)*(1-.33*wet)*Math.max(0,g+.5*Math.max(0,c.vf-5)))))}}}
    b.draft+=(draft-b.draft)*.08;const gapB=ag-LEN,ix=Math.floor(((me%L+L)%L)/DS)%N,nb=this.nb[ix],inside=this.ins[ix],racing=!k.fin;
    // ---- racecraft: which lane
    if(k.atk>0){k.atk-=ADT;const o=k.tgt,g=near(o.b.dist-me);if(g<-2.6||g>11||k.fin||off>0){k.atk=0;k.cool=.5}else if(g>2&&k.atk<=0)k.cool=1+R()}
    else if(A&&racing&&this.t>3.5&&k.cool<=0&&gapB<7.5&&off<0&&!A.fin){const keen=.35+D.craft*.012+(D.brave-55)*.006,quick=v-A.b.vf>-.25||gapB<2.6;
      if(quick&&R()<ADT*keen*(gapB<4?2.4:1)*(nb<42?1.9:.8)){let sd=nb<48&&nb>3?inside:(A.b.d>.25?-1:A.b.d<-.25?1:inside);if(nb>12&&R()<.25)sd=A.b.d>0?-1:1;
        // the switchback: if they shut the inside, go the other way and get the power down first
        if(sd*A.b.d>1.9&&nb<48&&R()<D.craft*.011)sd=-sd;
        let free=true;for(const o of this.karts){if(o===k||o===A)continue;const g=near(o.b.dist-me);if(g>-2.4&&g<ag+1.5&&(sd>0?o.b.d>.2:o.b.d<-.2))free=false}
        if(free){k.atk=1.8+R()*2.2;k.side=sd;k.tgt=A}else k.cool=.4}}
    if(nb<4)k.defZ=false;
    if(k.def>0)k.def-=ADT;else if(B&&racing&&bg<6.5&&bg>2.2&&nb<46&&nb>16&&!k.defZ&&k.atk<=0&&this.t>8){k.defZ=true;if(R()<D.craft*.0062)k.def=nb/v+.35}
    k.wT=k.atk>0?k.side*(Math.abs(b.d-k.tgt.b.d)<1.6&&ag>2?1:.85):k.def>0?inside*.72:k.bias*.5;
    k.w+=cl(k.wT-k.w,-ADT*1.5,ADT*1.5);
    if(k.atk>0){const o=k.tgt.b,g=near(o.dist-me);if(g>.5&&g<6.5){if(k.side>0)lo=Math.max(lo,Math.min(o.d+1.62,HALF-LIM));else hi=Math.min(hi,Math.max(o.d-1.62,-HALF+LIM))}}
    if(lo>hi)lo=hi=cl((lo+hi)/2,-(HALF-LIM),HALF-LIM);
    k.lo+=cl(lo-k.lo,-ADT*30,ADT*(lo>b.d?3.4:9));k.hi+=cl(hi-k.hi,-ADT*(hi<b.d?3.4:9),ADT*30);if(k.lo<-3.75)k.lo=-3.75;if(k.hi>3.75)k.hi=3.75;
    // ---- concentration drifts, and now and then it goes wrong in a braking zone
    if((k.noiseT-=ADT)<0){k.noiseT=1.5+R()*3;k.noiseG=(R()-.5)*(.006+(100-D.cons)*.00042)}k.noise+=((k.noiseG||0)-k.noise)*ADT*.8;
    const zone=nb<3&&v>17;if(zone&&!k.brz&&racing&&k.errT<=0&&this.t>7){const c=(1.32-D.cons/100)*(1+.4*wet)*(k.atk>0||(B&&bg<5)?1.7:1),u=R();
      if(u<.017*c){k.err=1;k.errT=1.5+R()*.4}else if(u<.0235*c){k.err=2;k.errT=1.9}else if(u<.0285*c){k.err=3;k.errT=1.6}}k.brz=zone;
    const er=k.errT>0?k.err:0;
    // ---- speed from the profile, blended between the three lines at the kart's own offset
    let f=.950+(D.pace-76)*.0007+k.form+k.noise+k.fade*(this.t/330-.5)-.018*Math.max(0,1-this.t/28);
    if(k.pos>1&&racing)f+=.011*cl(1.5-k.gapAhead*.75,0,1);                                                       // someone to chase: a reference and a target
    if(k.atk>0)f+=.006+D.brave*.00011;if(k.def>0)f-=.004;if(er===1)f+=.012;if(er===2)f+=.075;
    const late=(D.brave-70)*.022+(k.atk>0?1.1:0)+(er===1?2.6:er===2?2.4:0);
    const look=v*.085,dd=cl(b.d,-3.7,3.7),e0=at(E0,me),e1=at(E1,me),e2=at(E2,me);
    const vAt=s=>{const p1=at(this.P[1].V,s);if(dd>e1){const t=cl((dd-e1)/Math.max(.6,e2-e1),0,1);return p1+(at(this.P[2].V,s)-p1)*t}const t=cl((e1-dd)/Math.max(.6,e1-e0),0,1);return p1+(at(this.P[0].V,s)-p1)*t};
    let vt=Math.min(vAt(me+look-late),vAt(me+look*.4)*1.035)*f;
    if(k.fin)vt=Math.min(vt*.8,16.5-Math.min(3,(this.t-k.ft)*.2));
    if(off>-.1)vt=Math.min(vt,off>.8?13-2*wet:vt*.95);
    if(lift>0)vt=Math.min(vt,Math.max(5,v+.3-2.6*lift));                                                          // the door is closing: the one behind backs out
    const held=cap<vt;vt=Math.min(vt,cap);
    // ---- steering: aim at a point ahead on the chosen path, ask the front tyres for the slip angle that corner needs
    const Lp=Math.max(4.4,2.0+v*.235*(off>0?1.25:1)),sa=me+Lp;
    let td=k.w>0?at(E1,sa)+(at(E2,sa)-at(E1,sa))*k.w:at(E1,sa)+(at(E0,sa)-at(E1,sa))*-k.w;td=cl(td+k.noise*22,k.lo,k.hi);{const m=Lp*(this.t<6?.13:.30);td=cl(td,b.d-m,b.d+m)}
    if(er===2)td=cl(b.d-Math.sign(at(LINES[1].K,me+4)||1)*.4,-HALF-1.2,HALF+1.2);
    if(off>.7&&v<9&&!this.clearBehind(k,30)&&k.still<4&&off<2.6){td=Math.sign(b.d)*(HALF+1.6);vt=Math.min(vt,4)}
    const o=T.pos(sa,td,k.tp||(k.tp={})),cy=Math.cos(b.yaw),sy=Math.sin(b.yaw),tx=o.x-b.x,tz=o.z-b.z,cr=sp>3?Math.atan2(b.vx,b.vz):b.yaw,eta=wrap(Math.atan2(tx,tz)-cr),dist2=Math.hypot(tx,tz);
    const kd=2*Math.sin(cl(eta,-1.4,1.4))/Math.max(1.5,dist2);
    const mu=muRoad(wet)*(b.grass[0]+b.grass[1]>1?.5:1)*b.grip;
    vt=Math.min(vt,Math.sqrt(mu*.97*G/Math.max(.004,Math.abs(kd))));
    const need=cl(kd*v*v/(mu*G),-.985,.985),as=Math.tan(Math.asin(need)/1.4)/2.0765*AP;
    const bf=sp>2.5?Math.atan2(b.vl+b.r*(WB-CGZ),Math.max(1,b.vf)):0;
    // a slide: unload the front tyres, then steer into it
    const sld=beta*kd<0&&v>5&&er!==3?cl(1-(Math.abs(beta)-.11)*7,-.7,1):1;
    let st=bf*cl((sp-2.5)/3,0,1)+cl(as,-AP*1.12,AP*1.12)*sld+kd*WB*(sp<6?1:.35)*(1)+(kd*v-b.r)*(v>4?.085:.02);
    if(er===3&&k.errT>.9)st+=.1*Math.sign(kd);
    if(shy)st+=cl(shy,-1,1)*Math.min(.05,8/Math.max(100,v*v));
    st=cl(st,-.55,.55);b.steerC=st;
    // ---- pedals
    const e=vt-v,corner=Math.abs(need);let th=cl(.42+e*.75,0,1),br=e<(held?-.12:-.35)?cl(held?(-e-.12)*.62:(-e-.35)*.42,0,(.62-.23*wet)*Math.sqrt(1.04-Math.min(1,corner*corner))):0;
    if(b.grass[2]+b.grass[3]&&v>8)br*=.35;
    if(br>0)th=0;
    if(this.t<k.react+2.2&&v<9)th=Math.min(th,k.launch*(1-.35*wet));
    const rs=(b.wa*.139-v)/Math.max(3,v);if(rs>.09&&v<26)th*=cl(1-(rs-.09)*7,.15,1);                    // feel for wheelspin
    if(Math.abs(beta)>.10&&v>6){th*=cl(1.5-Math.abs(beta)*3,0,1);br*=cl(1-(Math.abs(beta)-.10)*9,0,1)}
    if(br>0&&rs<-.14&&er!==1&&er!==3)br*=.55;                                                                // and for a locking axle
    if(er===1&&br>.05)br=1;                                                                                     // too much pedal: the rears lock and it runs deep
    if(er===3&&corner>.35&&k.errT>.5){br=1;th=0}                                                              // brake with lock on: round it goes
    if(er&&k.errT<.6&&er===1)k.err=0;
    const soft=b.grass[2]+b.grass[3];if(soft&&v<8){th=Math.min(th,.5);if(rs>.22)th*=.25}
    if(soft===2&&off>.4&&sp<2.4&&k.still<=3.4){b.push=.8;b.pushV=2.6;b.pushYaw=cl(eta*1.2,-1.2,1.2)}
    if(k.still>3.4){b.push=1;b.pushV=k.still%9>7?-1.2:2.6;b.pushYaw=cl(eta*1.6,-1.4,1.4);br=0;th=.6}
    b.thrC=th;b.brkC=br;
    // ---- what the commentators would call it
    const lockd=br>.3&&v>9&&b.wa*.139<v*.62;if(lockd){if(k.lockT<=0){this.ev('lockup',k.id);k.stat.lock=(k.stat.lock||0)+1}k.lockT=1.5}else k.lockT-=ADT;
    const gw=b.grass[0]+b.grass[1]+b.grass[2]+b.grass[3];
    if(gw===4&&off>.55){if(k.offT<=0){this.ev('off',k.id);k.stat.off=(k.stat.off||0)+1}k.offT=2;k.incT=.6;k.inc='off'}else{k.offT-=ADT;if(gw>=2&&k.incT<.1){if(k.wideT<=0)k.stat.wide=(k.stat.wide||0)+1;k.wideT=1.5;k.incT=.5;k.inc='wide'}else k.wideT-=ADT}
    k.vt=vt;k.crowd=crowd}
  clearBehind(k,r){const me=k.b.dist;for(const o of this.karts){if(o===k)continue;const g=near(me-o.b.dist);if(g>-2&&g<r&&o.b.vf>3&&g<4+o.b.vf*1.6)return false}return true}

  // ------------------------------------------------------------------------------------------------- laps, positions, flags
  score(){if(this.state==='grid')return;const K=this.karts,n=K.length,dt=STEP*H;
    for(const k of K){const di=k.b.dist-CGZ;k.incT-=dt;k.hitT-=dt;
      while(k.tq*GAPQ<=di&&k.tq<k.times.length)k.times[k.tq++]=this.t;
      const lp=Math.max(0,Math.floor(di/L)+1);
      if(lp>k.lap){if(k.lap>0&&!k.fin){k.last=this.t-k.lapStart;const pb=!k.best||k.last<k.best;if(pb)k.best=k.last;this.ev('lap',k.id,null,{lap:k.lap,time:k.last});
          if(pb&&k.lap>1&&(!this.fast||k.last<this.fast)){this.fast=k.last;this.ev('fastest',k.id,null,{time:k.last,lap:k.lap})}}
        k.lapStart=this.t;k.lap=lp;
        if((lp>LAPS||(this.state==='flag'&&lp>1))&&!k.fin&&(lp>LAPS||this.done)){k.fin=++this.done;k.ft=this.t;k.laps=lp-1;if(k.fin===1){this.state='flag';this.ev('flag',k.id)}this.ev('finish',k.id,null,{pos:k.fin})}}}
    // a pass counts once it is clear by a metre and a half, so side-by-side karts do not flicker
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=K[i],b=K[j],p=i*n+j,g=a.b.dist-b.b.dist,was=this.ahead[p];if(was?g<-1.5:g>1.5){this.ahead[p]=was?0:1;if(!a.fin&&!b.fin){const w=was?b:a,l=was?a:b;const e=l.spin||l.offT>0||l.incT>0;this.ev('overtake',w.id,l.id,e?{mistake:true}:null)}}}
    this.order.sort((a,b)=>(a.fin||99)-(b.fin||99)||(a.fin?0:b.b.dist-a.b.dist));
    const ld=this.order[0];this.order.forEach((k,i)=>{k.pos=i+1;const g=(o)=>{if(o===k)return 0;if(k.fin&&o.fin&&(k.laps||0)>=LAPS)return k.ft-o.ft;const q=k.tq-1;return q>=0&&o.times[q]>=0?Math.max(0,this.t-o.times[q]-(k.b.dist-CGZ-q*GAPQ)/Math.max(8,k.b.vf)):Math.max(0,o.b.dist-k.b.dist)/Math.max(9,k.b.vf)};
      k.gap=g(ld);k.gapAhead=i?g(this.order[i-1]):0});
    if(this.state==='flag'&&(this.done===n||this.t>ld.ft+80))this.state='done'}

  // physics state -> the fields everybody else reads; `e` is the part of a physics tick not yet simulated, so motion stays smooth
  publish(k,e){const b=k.b,yaw=b.yaw+b.r*e,s=Math.sin(yaw),c=Math.cos(yaw),x=b.x+b.vx*e,z=b.z+b.vz*e;k.x=x-s*CGZ;k.z=z-c*CGZ;k.yaw=yaw;
    const cr=s*b.tx+c*b.tz,sr=c*b.tx-s*b.tz,adv=(b.vx*b.tx+b.vz*b.tz)*e;
    k.dist=b.dist-CGZ*cr+adv;k.s=(k.dist%L+L)%L;k.d=b.d-CGZ*(s*b.tz-c*b.tx);
    k.pitch=Math.atan(b.slope*cr)+b.th;k.roll=Math.atan(b.slope*sr)+b.ph-.5*b.tw;
    k.y=b.y0+b.slope*(adv-CGZ*cr)+b.hv-CGZ*b.th;
    k.v=Math.hypot(b.vx,b.vz)*(b.vf<-.3?-1:1);k.slip=k.v>1.5?Math.atan2(b.vl,Math.abs(b.vf)):0;k.steer=b.steer;k.throttle=b.thr;k.brake=b.brk;k.rpm=Math.max(3300,b.we*60/(2*Math.PI));
    k.ax=b.ax;k.ay=b.ay;k.leanX=cl(-b.ay/21,-1,1);
    for(let w=0;w<4;w++){const q=k.wheels[w],u=b.fz[w]/(w<2?FS:RS);k.ld[w]+=(u-k.ld[w])*.45;q.load=k.ld[w];const moving=Math.min(1,k.v/2);q.slide=cl((b.sl[w]-.75)/1.5,0,1)*(b.fz[w]>15?1:0)*Math.abs(moving);q.lift=b.lift[w];q.ang=b.ang[w]+(w<2?b.wf[w]:b.wa)*e;q.kerb=b.kerb[w];q.grass=b.grass[w]}
    k.incident=k.spin?'spin':k.hitT>0?'contact':k.incT>0?k.inc:null}
}
