// How a National car driver thinks, 60 times a second. Same stats, same state and same rules as the kart driver in race.js, but written for cars:
// 4.75 m long, wings that lose load in the air of the car ahead, slipstream on long straights, braking from 230 km/h, no room to lean on each other.
// race.js calls carBrain() once and puts these methods on Race when the circuit belongs to cars. Sizes in metres, speeds in m/s.
import {track as T,HALF} from './track.js';
import {KERB,STREET,HAVEN} from './surface.js';
import {CS} from './carclass.js';import {live as wearOn,PAIR,STINT} from './tyres.js';import {lacks,meter,NC} from './newcar.js';import {helps} from './carpush.js';import {plans} from './carclass.js';
import {WALLD,LINES,muRoad,AERO,RR,H,G,CGZ,WB,AP,BRK,foot} from './physics.js';
const RAINY=9;      // metres earlier on the brakes in the rain, GP Challenger only: heavy and fast, it ran wide in the braking zones of Sakurano and lost most laps
const COLD=120,DIG=.40;   // COLD: metres earlier on the brakes per share of grip that cold tyres lack. DIG: throttle to crawl out of gravel: less than this only just matches its drag
const G_=[CS.tow??.58,.5,0]; // tow behind a car, load lost in its air, courage: measured with test/cars/passes.mjs, about 48 passes a race
const CLZ=CS.close??3.6,CLS=CS.close?CS.close*2:5,PB=CS.passBrake??1,FB=CS.fuelBrake??0;   // metres later on the brakes in a pass; metres earlier per share of fuel weight
// is a corner made for going round the outside? 0 to 2: fast ones, where the wide line carries the speed, and those that turn the other way right after, where the outside becomes the inside
const outer=(Z,V)=>{if(Z.out==null){const j=Z.j??Z.i,fast=cl((V[j]-24)/22,0,1);let sw=0;for(let x=30;x<190;x+=6){const c=at(K1,j*DS+x)*Z.s;if(c<-.006){sw=1-x/320;break}}Z.out=fast+sw}return Z.out};
const OUTS=CS.outs??1,OP=CS.open;
const FOL=CS.fol,FAR=CS.far??0,YLD=CS.yld??0,MRG=CS.mrg??0,EASE=.05;   // FOL: seconds behind the car ahead in a slow corner, in a fast one, and while not attacking. EASE: share of the speed given away to open the gap again
export const LEN=CS.len,WID=CS.wid,SEP=2.45,EDGE=HALF-1.02;
const cl=(x,a,b)=>x<a?a:x>b?b:x,N=T.N,L=T.L,DS=T.ds,wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI)),near=x=>x-L*Math.round(x/L);
const at=(a,s)=>{const f=((s%L+L)%L)/DS,i=Math.floor(f)%N,t=f-Math.floor(f);return a[i]+(a[(i+1)%N]-a[i])*t},mod=i=>(i%N+N)%N;
const BK=T.info.banking?T.BANK:null,onB=i=>BK!==null&&Math.abs(BK[i])>.3;   // a long banked curve: driven like a straight, side by side
const E0=LINES[0].E,E1=LINES[1].E,E2=LINES[2].E,K1=LINES[1].K,rn2=R=>(R()+R()+R()-1.5)*1.33;
const rng2=s=>{let x=s>>>0||1;return()=>{x=x+0x6D2B79F5>>>0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export function carBrain({ADT,PIT}){return{...(CS.drs||CS.boost?helps(ADT):{}),...(CS.el?{...plans(ADT),LL:L}:{}),
  // out of the race: off the line, on to the grass at the nearer side, as far from the road as it rolls
  pullOff(k,h,sp){const b=k.b;k.incT=.3;k.inc='off';if(STREET&&!k.side0&&Math.abs(b.d)<HALF)k.side0=HAVEN[1][b.fi]<=HAVEN[0][b.fi]?-1:1;{const u=Math.abs(T.BANK[b.fi]);if(u>.2||u>.05&&!k.side0&&Math.abs(b.d)<2.5)k.side0=T.BANK[b.fi]>0?-1:1}if(!k.side0)k.side0=Math.abs(b.d)>.8?Math.sign(b.d):T.K[mod(b.fi+30)]>=0?-1:1;const sd=k.side0,a=b.d*sd,wl=WALLD[sd>0?0:1],hv=STREET?HAVEN[sd>0?0:1][b.fi]:0,far=hv>18&&hv<999?Math.min(wl[b.fi]-1.3,HALF+.6):Math.min(Math.min(wl[b.fi],wl[mod(b.fi+Math.round(20/DS))])-1.6,HALF+9);   // hv: between walls he rolls on, close to the wall, to the next bay (sakurano)
    if(sp<1.5&&(a>HALF+3||sp<.6||k.halt>2)){if((k.halt+=ADT)>.4){k.park=1;b.brkC=1;b.thrC=0;b.steerC=0;b.push=0;b.vx=b.vz=b.r=0;b.wa=b.wf[0]=b.wf[1]=b.wr[0]=b.wr[1]=0;k.incT=k.spin=0;k.solid=Math.abs(b.d)<HALF+1.6;this.recover(k)}}else if(sp<1.5)k.halt+=ADT;else k.halt=0;
    const o=T.pos(b.dist+9+sp*.45,sd*Math.min(far,Math.max(a+1+sp*.10,0)),k.tp),cr=sp>3?Math.atan2(b.vx,b.vz):b.yaw,dl=Math.hypot(o.x-b.x,o.z-b.z),eta=wrap(Math.atan2(o.x-b.x,o.z-b.z)-cr),kd=2*Math.sin(cl(eta,-1.2,1.2))/Math.max(6,dl);
    b.steerC=cl(kd*WB+(kd*sp-b.r)*.10,-.32,.32);b.thrC=k.out==='chain'||k.out==='crash'?0:sp<9&&a<HALF+4?.35:0;const want=a>HALF+4?0:Math.max(9,Math.sqrt(9/Math.max(.002,Math.abs(kd))));b.brkC=b.vf<-.2?.7:sp>want+1?cl((sp-want)*.05,0,.4):0;if(b.vf<-.2)b.thrC=0;b.push=0;
    if(a>HALF+1.6&&sp>1){let w=99;for(let j=Math.round(12/DS);j<=Math.round((14+sp*2)/DS);j+=2)w=Math.min(w,wl[mod(b.fi+j)]);if(w-1.4<HALF+1.6){b.brkC=.55;b.thrC=0}}      // the verge ends ahead: stop here, not back on the road
    if(hv>5&&hv<999&&k.halt<=2){const w=Math.sqrt(2*2.4*Math.max(0,hv-4))+1.5;b.brkC=sp>w?cl((sp-w)*.12,0,.6):0;if(sp<Math.min(w,11)&&k.out!=='chain'&&k.out!=='crash')b.thrC=.4}},

  think(k){
    const b=k.b,q=k.q,v=b.vf,sp=Math.hypot(b.vx,b.vz),R=this.r,wet=this.wet,W=this.W,K=this.karts,{TG,TF,TW}=this;
    if(this.lap0){this.formDrive(k);return}
    if(this.state==='grid'&&k.jump&&this.clock>this.out-k.jump){b.brkC=0;b.thrC=.6;b.steerC=0;if(!k.jumped&&b.vf>.5){k.jumped=1;this.ev('jump',k.id,null,{kind:'jump'})}return}
    if(this.state==='grid'){k.blip+=ADT;b.steerC=0;b.brkC=1;const up=this.lightsOn>=3;b.thrC=up?cl((4300+260*Math.sin(k.blip*3+k.i)-b.we*9.549)/1400,0,.6):Math.max(0,Math.sin(k.blip*1.9+k.i)-.6)*.5;return}
    {const c=b.fi;if(k.tc!==c){const g=(c-k.tc+N)%N;if(g<14)for(let i=1;i<=g;i++){const j=(k.tc+i)%N;k.tr[j]=v;k.tt[j]=this.t}k.tc=c}}      // where and when: what the car behind sees
    if(this.t<k.react&&!k.jumped){b.brkC=1;b.thrC=k.go==='stall'&&this.t>.3?0:cl((4500-b.we*9.549)/1400,0,.6);if(k.go==='stall'&&!k.dead&&this.t>.3){k.dead=1;this.stalls=1;this.ev('stall',k.id)}return}if(k.dead===1){k.dead=2;k.still=0}
    const h=wrap(b.yaw-Math.atan2(b.tx,b.tz)),off=Math.abs(b.d)-HALF,beta=sp>3?Math.atan2(b.vl,b.vf):0;
    b.push=0;k.cool-=ADT;k.errT-=ADT;
    const home=k.fin||k.stage==='in',qw=this.qs?k.wall:null;if(home&&!k.out&&this.turnIn(k))return;                   // home: on the way back to the pits. qw: qualifying against the clock (js/pitwall.js)
    const pg=this.toPits(k)?this.toLane(b.dist-CGZ):1e9;if(pg>L-9&&pg<=L&&this.pitIn(k))return;
    if(k.out&&!k.spin){k.dv=b.d-at(E1,b.dist);k.dvv=k.dva=0;this.pullOff(k,h,sp);return}
    // ---- a spin: both feet on the pedals until it stops, look for a gap, turn it round on the throttle, go again
    if(!k.spin&&sp>4&&Math.abs(h)>1.2&&this.t<k.spinT+3)k.spin=.5;
    if(!k.spin&&((Math.abs(beta)>.95&&sp>7)||Math.abs(h)>1.6)){k.spinT=this.t;k.spin=.01;k.errT=0;this.endMove(k,'lost');this.ev('spin',k.id);k.stat.spin=(k.stat.spin||0)+1;this.slip(k,-12);k.wait=1.2+R()*1.2}
    if(k.spin&&k.out&&sp<1.4){k.spin=0;b.push=0;this.pullOff(k,h,sp);return}   // out of the race: it stays where it stopped, the marshals come
    if(k.spin){k.spin+=ADT;k.incT=1.2;k.inc='spin';b.brkC=1;b.thrC=0;b.steerC=0;
      if(sp<1.4||k.spin>9){k.wait-=ADT;
        if(k.wait<0&&(this.clearBehind(k,Math.abs(h)>.6?90:45)||k.spin>14)){
          if(Math.abs(h)>.5){b.brkC=0;b.thrC=.3;b.push=1;b.pushV=this.free(k)*2.6;b.pushYaw=-Math.sign(h)*.9;if((k.dig+=ADT)>26)this.retire(k,'stuck');b.steerC=-Math.sign(h)*.3}
          else{k.spin=0;k.still=0;k.dig=0}}}
      k.dv=b.d-at(E1,b.dist);k.dvv=k.dva=0;return}
    if(sp<1.1&&this.t>9)k.still+=ADT;else if(sp>4)k.still=0;else if(k.still<3)k.still=Math.max(0,k.still-ADT);

    // ---- where am I going and what is coming
    const me=b.dist,ix=b.fi,racing=!this.live&&!k.fin,Lp=Math.max(7.5,4+v*.30*(off>0?1.2:1)),sa=me+Lp;
    const e1=at(E1,sa),e0=at(E0,sa),e2=at(E2,sa),dHere=b.d-at(E1,me),zn=W.zn[ix],zi=W.zi[ix],Z=W.Z[zi],kA=at(K1,me+Lp+v*.35);
    const nb=W.nb[ix],bank=onB(ix)&&zn>v*1.3,turn=bank?0:Math.abs(kA)>.0045?Math.sign(kA):zn<v*1.1?Z.s:0;
    // a car in the inside or outside lane keeps its place in that lane as the ideal line swings across the road
    let nP=0;for(let i=0;i<k.sd.length;i++)if(k.sd[i])nP++;
    {const side=k.dv>0?1:0,g=(side?e2:e0)-e1,g0=side?k.lg1:k.lg0;if(Math.abs(g0)>.8)k.lu=cl(k.dv/g0,0,1);else k.lu+=((nP?1:0)-k.lu)*ADT*1.2;if(Math.abs(g-g0)<.6&&!(qw&&k.asd))k.dv+=k.lu*(g-g0);k.lg0=e0-e1;k.lg1=e2-e1}
    // ---- how close do I want to follow. Real cars do not sit on a gearbox for a whole lap: in fast corners the air of the car ahead takes the load off the wings, so they hang back,
    // close up on the straight, try for a lap or two, then drop back and let the tyres cool. Gaps after the official lap charts (test/cars2/feel.mjs)
    if((k.atT=(k.atT??0)-ADT)<0){const lapT=this.RT/Math.max(1,this.end),go=!k.att||this.t<40;k.att=go?1:0;k.fm=.7+.75*R();k.atT=lapT*(go?1.5+2.2*R()+.5*q.ag+.3*q.ovt:.5+1.0*R()-.3*q.ag+.4*q.care)}
    if(!k.fm)k.fm=1;const push=k.att||this.t<30||k.lap>=this.end-2;{const c=Math.abs(kA)>.004||Math.abs(at(K1,me))>.004,x=cl((v-24)/26,0,1),w=!push?FOL[2]*k.fm*(c?1:.8):c?FOL[0]+(FOL[1]-FOL[0])*x:k.ph?.13:zn<v*1.9||!(k.hunt&&k.zone===zi)?FOL[0]+.03:.14;k.fd=this.live?.27:(k.fd??w)+cl(w-(k.fd??w),-.30*ADT,.07*ADT)}
    // ---- who is around
    let A=null,ag=1e9,B=null,bg=1e9,lo=-99,hi=99,cap=199,capT=199,capA=0,urgent=0,wild=false,tow=0,wash=0,nPair=0,ease=0,fl=null,flg=1e9;
    const O=this.road,nk=O.length,tk=++k.look,mu0=1-.30*wet,BR=11.5*mu0,lame=k.dmg.limp>.3&&!this.live,slowly=home||this.live&&k.stage==='out'||lame,room0=SEP+.12*wet,ahead=20+v*3.2,gv=k.give??-1,back=slowly?qw?-300:-160:gv>=0?-110:-(LEN+8);
    for(let dir=1;dir>-2;dir-=2)for(let e=1;e<nk;e++){const o=O[(k.ri+dir*e+nk)%nk],oi=o.i,c=o.b,ds=near(c.dist-me);if(dir>0?ds>ahead||ds<-LEN:ds<back||ds>LEN)break;if(k.seen[oi]===tk)continue;k.seen[oi]=tk;if(o.rail)continue;
      const dq=b.d-c.d,aq=Math.abs(dq),rv=v-c.vf,lost=Math.abs(c.d)>HALF+1.8,od=c.d-at(E1,c.dist),gp=ds-LEN;
      if(gv>=0&&o.id===gv&&ds<2){flg=-ds;fl=o}if(slowly&&ds<2&&-ds<flg&&!o.fin&&!o.out&&(!this.live||o.stage==='fly'||qw&&(home||qw.phase==='cool')&&o.stage==='out'&&o.wall.phase!=='cool'&&c.vf>v+2)&&c.vf>12){flg=-ds;fl=o}if(ds<-(LEN+8))continue;
      // ---- something to drive round: a car that is out, spinning or crawling. Everybody goes past on the same side
      const odd=o.dead===1&&ds>0||o.out!==null||o.spin>0||c.push>0||c.vf<.45*this.V[c.fi]&&rv>8&&this.t>10;
      if(odd){if(lost&&!(o.rec&&o.rec.work==='push'&&Math.abs(c.d)<HALF+3)||ds<-LEN)continue;wild=true;const hx=c.yaw-Math.atan2(c.tx,c.tz),w=Math.max(o.park?3.2:3.6,2.4*Math.abs(Math.sin(hx))+.87*Math.abs(Math.cos(hx))+1.85),fi=c.fi,lat=o.park?0:c.vx*T.TZ[fi]-c.vz*T.TX[fi],cd=cl(c.d+lat*cl(gp/Math.max(6,rv),0,1.2),-HALF-2,HALF+2);
        let s=o.pass||(cd>0?-1:1);if(aq>1.9&&gp<v*.7)s=Math.sign(dq);else if(k.wk===oi&&this.t-k.wkT<2&&Math.abs(cd+k.wkS*w)<HALF+.4)s=k.wkS;k.wk=oi;k.wkS=s;k.wkT=this.t;   // one way past, not left and then right in front of the others
        const t=cl(cd+s*w,-HALF+.5,HALF-.5);const eW=gp<v*2.2?at(E1,c.dist):e1;if(s>0)lo=Math.max(lo,t-Math.min(e1,eW));else hi=Math.min(hi,t-Math.max(e1,eW));urgent=1;   // eW: where the ideal line runs at the wreck, so the way past is there before the corner swings towards it
        
        const clear=s*dq;if(gp>-LEN){cap=Math.min(cap,Math.max(15-3*wet,Math.sqrt((s*dq>w-.1?32:23)**2+2*BR*.55*Math.max(0,gp-8))));if(clear<w-1.15)cap=Math.min(cap,Math.max(clear>w-1.5?9:3,Math.sqrt(Math.max(0,c.vf)**2+2*BR*.75*Math.max(0,gp-2.5))))}continue}
      if(lost){k.sd[oi]=0;continue}
      // ---- the air behind a car: less drag on a straight, less load on the wings in a corner
      if(gp>-.5&&ds<75&&aq<2){const x=(1-ds/80)*(1-aq*aq/4.6);tow=Math.max(tow,G_[0]*x);wash=Math.max(wash,G_[1]*(CS.air||1)*x*(1-ds/90))}
      if(ds>0){if(ds<ag&&!(ds<LEN&&aq>1.35)&&(aq<4||gp>3)){ag=ds;A=o}}else if(-ds<bg){bg=-ds;B=o}
      // ---- a push lap, and a car on a slow lap ahead: it goes to one side, I plan my way past it early and leave the ideal line only as far as I must
      const quick=qw&&k.stage==='fly',slowO=quick&&o.stage!=='fly'&&ds>0||o.give===k.id&&ds>0&&o.asd||!qw&&!lame&&o.dmg.limp>.3&&!o.out&&ds>0;let pass=false;
      const rq=slowO?Math.max(rv,Math.min(9,.7*(.93*this.V[ix]-c.vf)),1):1;if(slowO&&rq>1.5&&gp<rq*3+8){const t0=cl(gp/rq,Lp/v,3),t1=t0+cl(2*LEN/rq,.2,.9);let a=99,z=-99;for(let w=0;w<4;w++){const x=at(E1,me+v*(t0+(t1-t0)*w/3));a=Math.min(a,x);z=Math.max(z,x)}
        const cd=o.asd?c.d+cl(o.asd*(HALF-.4)-c.d,-1,1)*Math.min(Math.abs(o.asd*(HALF-.4)-c.d),Math.max(0,gp/rq-.6)*2.2):c.d+c.vl*.5,sv=gp<8&&aq>1.9?Math.sign(dq):o.asd?-o.asd:cd>0?-1:1,t=cd+sv*(SEP+.65);if(Math.abs(t)<EDGE+.3){if(sv>0)lo=Math.max(lo,t-(gp<v*.35?Math.min(a,e1):a));else hi=Math.min(hi,t-(gp<v*.35?Math.max(z,e1):z));urgent=Math.max(urgent,gp<rq*1.5?1:.6);const sep=sv*dq,tm=gp/rq,sh=sv>0?t-a-k.dv:z+k.dv-t;pass=sep>2.2&&sv*(b.vl-c.vl)>-1.2||gp>rq*1.1+3||o.asd&&Math.abs(c.d-cd)<.9&&sh<2.6*Math.max(0,tm-.2)+.25}}
      // ---- side by side: decided once, kept until one of the two is clearly clear
      const latv=b.vl-c.vl+(h-wrap(c.yaw-Math.atan2(c.tx,c.tz)))*v;
      if(k.sd[oi]){if(Math.abs(ds)>LEN+1.4)k.sd[oi]=0}else if(aq>1.35&&Math.abs(ds)<LEN+(ds<0?.7+.35*cl(q.aw,-1,1):.35))k.sd[oi]=dq>0?1:-1;
      if(!k.sd[oi]&&o.tgt===k&&o.ph>0&&ds<0&&gp>-2*LEN-2.4-q.aw&&aq>1.1)k.sd[oi]=dq>0?1:-1;                       // sees the attack coming and leaves the room
      let s=k.sd[oi];if(k.tgt===o&&k.ph>0&&ds>0)s=aq>1.2&&ds<LEN+.5?k.side=Math.sign(dq):k.side;
      if(s){nPair++;const inner=turn!==0&&s===turn,oDev=.6*o.dv+.4*od,re=k.rel&&k.rel[oi],room=room0+(turn?.25:0)+(re?.10*re.r-.14*re.h:0)+(o.fin||o.stage==='in'||slowly?.8:0);let need=oDev+s*room;
        if(ds>.5&&!k.ph)ease=Math.max(ease,((turn&&!inner?.020:.006)+(turn||zn<v*1.2?YLD:0))*cl(ds/LEN,.2,1)); // who is not alongside at the corner gives it up
        if(!inner)for(const w of[.5,1,1.5]){const l=s*EDGE*-1-at(E1,sa+v*w),od2=s>0?Math.max(oDev,l):Math.min(oDev,l),n2=od2+s*room;need=s>0?Math.max(need,n2):Math.min(need,n2)}   // the road closes in at the apex: be there in time
        else{const inn=(s>0?e2:e0)-e1;need=s>0?Math.min(need,Math.max(inn,oDev+2.15)):Math.max(need,Math.min(inn,oDev-2.15))}
        if(s>0)lo=Math.max(lo,need);else hi=Math.min(hi,need);const sep=s*dq,pred=sep+s*latv*.4;
        if(Math.abs(ds)<LEN+.3&&Math.min(sep,pred)<2.1+MRG*.3){urgent=Math.max(urgent,.6);if(ds>LEN*.35&&Math.min(sep,pred)<1.95+MRG*.3)cap=Math.min(cap,Math.max(9,c.vf-.6-2.5*cl(1.95-Math.min(sep,pred),0,1.2)))}
        if(racing&&Math.abs(c.d)>HALF+.45&&c.d*s<0&&aq<2.6&&Math.abs(ds)<LEN*.8&&v>12&&o.errT<=0&&!(k.pushed>this.t)&&this.t>(k.pushT||0)){k.pushT=this.t+8;o.pushed=this.t+1.5;this.ev('push',k.id,o.id,{x:c.x,z:c.z})}}
      // ---- nose to tail: never faster than what can still be braked away, and the speed the car ahead had at this very spot
      if(ds>LEN*.55){const own=s||k.tgt===o&&k.ph>0,pq=Math.abs(dq+latv*(k.ext&&k.ph&&k.tgt===o?cl(gp/Math.max(1,rv),.4,1.2):.4)),yieldTo=ds>LEN*.6&&(turn!==0||zn<v*1.2)&&s!==(turn||Z.s)&&!(k.tgt===o&&(k.ph>1||CS.lane&&k.ph===1&&zn>v*.8)),blk=yieldTo?aq<6:own?Math.min(aq,CS.lane&&aq>(CS.lane>1?2:1.94)?9:pq)<1.88:Math.min(aq,pq)<2.25||Math.abs(k.dv-o.dv)<1.7||ds>30&&rv>4;
        const same=(quick&&o.stage==='fly'&&ds>v*.85||racing&&!qw&&!o.fin&&!o.stop&&ds>v*1.25)&&c.vf>.72*this.V[c.fi];                 // both at full speed: he brakes where I will brake, no reason to lift. Without this a race strung out at four seconds a car, because everybody lifted on the straight while the one ahead stood in the hairpin
        const out_=k.ph===1&&k.tgt===o&&zn>v*.9&&gp>.2&&latv*k.side>.5&&(1.95-k.side*dq)/(latv*k.side)<(gp-.4)/Math.max(.2,rv);
        if(blk&&!same&&!pass&&!out_){const set=k.ph===1&&k.tgt===o&&!(k.mvr.swing&&aq<1.9&&Math.min(zn,nb)<v*1.2)||k.run===o,g=gp-(set?CS.lg&&k.ph===1?.7:1.7:1.5+MRG+.022*v*(this.t<40?1.35*OP.gap:1)+(CS.room||0)*Math.max(0,v-42)*(zn<v*1.4||Math.abs(kA)>.004?1:0))-(yieldTo&&aq>2?2.5:0)-(this.live&&!slowly?6:0)-(home?8:0)-.6*wet;
          const tb=o.tt[ix]>0&&!o.spin&&!o.out&&!o.dmg?.limp?this.t-o.tt[ix]:0,far=tb<9?cl((tb-.42)/.45,0,1)*FAR:0; // who is half a second or more behind may brake where the car ahead braked: the metres shrink, the seconds stay
          const cv=c.vf+cl(c.ax,-20,0)*.30+(set?0:cl((o.vt??c.vf)-c.vf,-6,0)*.35);cap=Math.min(cap,g>0?cv+Math.sqrt(2*(quick?7:zn<v*1.6||Math.abs(kA)>.004?(set?CLS:CLZ)+far:set?5:3.6)*mu0*g):cv-(own&&set?.4:.8)-cl(-g,0,2)*1.7);
          const ta=o.tt[ix];if(ta>0&&this.t-ta<2.2&&!set){const cell=mod(ix+Math.round(v*.13/DS)),gs=this.t-ta,des=Math.max(k.fd+.10*wet+(home?.4:0)+(this.live?.5:0)+k.ran*.5,(LEN+(k.ph?1.8:3.2))/Math.max(6,v)),r=o.tt[cell]>ta?cell:c.fi,vf=o.tr[r]+Math.max(gs-des,gs<.22?-.3:-EASE)*v*(1.0+.3*Math.min(0,q.aw));
            if(vf<capT){capT=Math.max(vf,c.vf-7);const r2=mod(r+4);capA=o.tt[r2]>ta?(o.tr[r2]-o.tr[r])/(4*DS)*v:0}}}}}
    if(nk>1)for(let i=0;i<nk;i++)if(k.sd[i]&&k.seen[i]!==tk)k.sd[i]=0;
    let yel=0,hg=999,nh=0;for(const z of this.haz){let g=z-b.s;if(g<0)g+=L;if(g<260){nh++;hg=Math.min(hg,g)}if(g>10&&g<220)yel=Math.max(yel,g<130?1:(220-g)/90)}
    if(bank){tow*=1.25;if(k.ph===1&&k.mz===-2&&nPair+(ag<LEN*3?1:0))tow=Math.max(tow,.42)}b.draft+=(tow-b.draft)*(bank&&tow<b.draft?.012:.05);  // round the banking the field runs in one long hole in the air, and the swing out of it carries a car alongside
    b.wash+=(wash-b.wash)*.05;
    if(fl&&flg<(qw?45+v*.5:30)+Math.max(0,fl.b.vf-v)*(qw?6:4.5)){if(qw&&flg>18&&(k.asT=(k.asT||0)-ADT)<0){k.asT=.4;const s=this.offLine(k,fl,k.asd);if(this.meetT>(k.asd?4.6:2.6))k.asd=s;else if(!k.asd)k.asd=Math.abs(b.d)>.8?Math.sign(b.d):s}else if(!k.asd)k.asd=Math.abs(b.d)>(qw?.8:1.6)?Math.sign(b.d):at(E1,me+v*1.2)>0?-1:1}else k.asd=0;
    // told by the team to let the other car through: stays on the line in the corners, lifts and moves over where the road is straight
    if(gv>=0&&fl){if(zn>v*1.1&&Math.abs(kA)<.004)cap=Math.min(cap,Math.max(18,fl.b.vf-(flg<16?5:2.5)));else if(flg>10)k.asd=0}
    const aside=k.asd||0,pressed=B&&bg<LEN+v*.35?1:0,m5=(k.momentum-50)/50;

    // ---- racecraft. One decision per braking zone; the tow does the work, the brakes finish it
    k.run=null;if(globalThis.TOWLOG){k.znD=zn;k.agD=A?ag-LEN:99;k.AD=A;k.npD=nPair;k.offD=off}
    // a run out of the tow ends at the next brakes, also where they are no place to pass: who is not alongside by then falls in behind
    if(k.ph===1&&k.mvr.swing&&nb<v*.3&&ag>LEN*.75&&A===k.tgt&&zn>v)this.endMove(k,'abort');
    // the side I picked is closing: the one ahead has drifted across, or I am stuck behind his wheel. With road left I go for the other one, foot down
    if(k.ph===1&&k.mvr.swing&&A===k.tgt&&zn>v*1.5&&nb>v*.9&&ag>LEN*.9&&(CS.lane!==1||ag-LEN>1.5+Math.max(0,v-A.b.vf)*1.2)&&this.t-k.mvr.t>.5&&(k.mvr.sw||0)<(CS.lane?1:2)&&nPair<2&&(this.t-(k.mvr.swT||0))>1.3){
      const s=-k.side,w=A.b.d+s*SEP,sep=k.side*(b.d-A.b.d),shut=Math.abs(A.b.d+k.side*SEP)>EDGE+.35||sep<1.5&&k.side*(A.b.vl+(wrap(A.b.yaw-Math.atan2(A.b.tx,A.b.tz)))*A.b.vf)>.45||sep<1.35&&this.t-k.mvr.t>1.5;
      if(shut&&Math.abs(w)<EDGE+.2&&!O.some(o=>{if(o===k||o===A||o.rail)return false;const x=near(o.b.dist-me);return x>-LEN-2-Math.max(0,o.b.vf-v)*1.2&&x<ag+LEN+3&&Math.abs(o.b.d-w)<2.3})){k.side=s;k.ext=s!==Z.s;k.mvr.out=k.ext;k.mvr.sw=(k.mvr.sw||0)+1;k.mvr.swT=this.t}}
    // no room left on the side I picked, because the one ahead has gone there himself: the other side, once, while there is still a gap between us
    if(k.ph===1&&CS.lane===1&&!k.mvr.swing&&k.mz!==-2&&A===k.tgt&&!k.mvr.sw&&zn>v*1.5&&ag-LEN>2+Math.max(0,v-A.b.vf)*1.3&&Math.abs(A.b.d+k.side*SEP)>EDGE+.35&&Math.abs(A.b.d-k.side*SEP)<EDGE&&nPair<2){k.side=-k.side;k.ext=k.mz===-2?false:k.side!==Z.s;k.mvr.out=k.ext;k.mvr.sw=1;k.mvr.swT=this.t}
    if(k.ph)this.move(k,zn,zi,v,off);
    else if(A&&racing&&!A.fin&&!A.out&&!lame&&k.stay!==A.id&&gv<0&&!(A.dmg.limp>.3)&&this.t>9&&(zi!==k.zDone||nb>v*1.5)&&k.cool<=0&&off<-.3&&!wild&&k.errT<=0&&nPair<2&&!(this.scHold(k)||this.yellowAt(b.s,zn))){
      const ago=k.lostTo===A?this.t-k.lostAt:1e9,back=ago<14,wait=this.settled(k,A),g=ag-LEN;   // wait: Grand Prix drivers sort themselves out first before they try again
      if(k.zone!==zi){k.zone=zi;k.zRoll=(R()+R()-1)*cl(1.3-.6*q.ovt-.3*q.exp,.2,3);k.zN=R();k.zO=R()<cl(.20+OUTS*(.28*outer(Z,this.V)+.08*q.ag+.09*q.ovt+.05*m5+.12*wet)+(A.def>0?.35+.2*q.ovt:0),.01,.75);k.hunt=R()<cl((push?.92:.22)+.15*q.ag+.10*q.ovt+.10*m5+(back&&!CS.calm?.25:0)+(k.rel&&k.rel[A.i]?.25*k.rel[A.i].h:0)-.22*Z.hard+(k.last>0&&A.last>0&&k.lap>2?cl((A.last-k.last-.1)*.9,0,.5):0),.05,.95)}
      const kx=Math.max(Math.abs(kA),Math.abs(at(K1,me)),zn>v*1.4?Math.abs(at(K1,me+v*.9)):0),calm=kx<.006,rv=v-A.b.vf,TT=zn/Math.max(15,.5*(v+W.V[Z.i]));
      if(k.hunt&&calm&&zn>40&&g<v*.55)k.run=A;
      if(zi!==k.zDone&&k.zNo!==zi&&!wait&&calm&&zn>22&&zn<v*(CS.late??7)&&(!CS.juice||b.el.soc>CS.juice)&&(k.hunt||g<1.5)&&g<v*.45){
        const pred=g-cl(rv,-2,6)*TT*.75-.5*(1.1*tow)*TT*TT*.7-1.0-.5*q.ovt-.5*q.late,ok=pred-G_[2]+(CS.doubt??0)+k.zRoll*(CS.doubt?.8:1.6)+Z.hard*2<-LEN*.35+(zn<v*2.2?LEN*.45:0)+1.0*q.ag+.4*q.ovt+.8*m5+(back?1.4:0);
        if(ok){const covered=A.def>0&&zn<v*2.6||Z.s*A.b.d>2.6&&zn<v*2,s=covered?(k.zN<.35+.3*q.ovt||k.zO?-Z.s:0):k.zO&&rv>1.5&&g-rv*TT*.8<-LEN*.2&&Math.abs(A.b.d-Z.s*SEP)<EDGE+.2?-Z.s:Z.s;
          if(s){const want=A.b.d+s*SEP;let free=Math.abs(want)<EDGE+.2;for(let e=-4;e<=4&&free;e++){const o=O[(k.ri+e+nk*4)%nk];if(o===k||o===A||o.rail)continue;if(k.sd[o.i]===-s){free=false;break}const x=near(o.b.dist-me);if(x>-LEN-2-Math.max(0,o.b.vf-v)*1.2&&x<ag+LEN+3&&(Math.abs(o.b.d-want)<2.2||x<LEN+1&&(o.b.d-b.d)*(want-b.d)>0&&Math.abs(o.b.d-b.d)<Math.abs(want-b.d)+2.2))free=false}
            if(free&&(g<1.6+Math.max(0,rv)*(s===-Z.s?2.1:1.1)||zn<v*1.6&&g<LEN)){k.ph=1;k.tgt=A;k.side=s;k.pT=0;k.hit=0;k.mz=zi;k.ext=s!==Z.s;k.race.attempts++;k.mvr={t:this.t,id:k.id,tgt:A.id,out:k.ext,pull:zn,ds:ag,pred,roll:k.zRoll,rv0:rv,z:zi,sbs:0}}}
          else k.zNo=zi}}
      // the tow carries me up to the gearbox with road left before the brakes: out to one side, inside first, else round the outside, never the brake pedal behind him
      if(!k.ph&&calm&&rv>.7&&g<2.6+rv*2.3&&g>.4+rv*.35&&v>32&&this.t>20&&zn>v*1.7&&nb>v*1.1&&nPair<1&&(!back||zn>v*3)&&(CS.sure==null||!wait&&(!CS.juice||b.el.soc>CS.juice)&&nb<v*CS.late&&g>.3+rv&&g-rv*nb/v*.65<CS.sure+.5*q.ag+.4*q.ovt)){
        let s=0;for(const c of this.sides(k,A,Z,v)){const want=A.b.d+c*SEP;if(Math.abs(want)>EDGE+.2)continue;let ok=true;for(let e=-4;e<=4&&ok;e++){const o=O[(k.ri+e+nk*4)%nk];if(o===k||o===A||o.rail)continue;const x=near(o.b.dist-me);if(x>-LEN-2-Math.max(0,o.b.vf-v)*1.2&&x<ag+LEN+3&&(Math.abs(o.b.d-want)<2.2||x<LEN+1&&(o.b.d-b.d)*(want-b.d)>0&&Math.abs(o.b.d-b.d)<Math.abs(want-b.d)+2.2))ok=false}if(ok){s=c;break}}
        if(s){k.ph=1;k.tgt=A;k.side=s;k.pT=0;k.hit=0;k.mz=zi;k.ext=s!==Z.s;k.race.attempts++;k.mvr={t:this.t,id:k.id,tgt:A.id,out:k.ext,pull:zn,ds:ag,pred:0,roll:0,rv0:rv,z:zi,sbs:0,swing:true}}}
      if(zn<14)k.zDone=zi}
    if(zn>120&&k.ph===0){if(zi!==k.zDone)k.zDone=-1;if(zi!==k.zNo)k.zNo=-1}
    // round the banking there is room for a second lane: out of the tow and up the slope, or down below when the one ahead runs high
    if(bank&&A&&!k.ph&&!this.settled(k,A)&&racing&&!A.fin&&!A.out&&!A.spin&&k.cool<=0&&off<-.3&&!wild&&k.errT<=0&&nPair<1&&ag-LEN<v*.24&&v-A.b.vf>-.4+.8*wet&&zn>v*2.2&&!(this.scHold(k)||this.yellowAt(b.s,Math.min(zn,200)))){
      const up=BK[ix]>0?1:-1;let sd=0;for(const s of[A.b.d*up>1.2?-up:up,A.b.d*up>1.2?up:-up]){const w=A.b.d+s*(SEP+.35);if(Math.abs(w)>EDGE+.2||CS.lb&&Math.abs(w+at(E1,A.b.dist+v*2.5)-at(E1,A.b.dist))>EDGE+.3)continue;let ok=true;for(let e=-5;e<=5&&ok;e++){const o=O[(k.ri+e+nk*5)%nk];if(o===k||o===A||o.rail)continue;const x=near(o.b.dist-me);if(x>-LEN-3-Math.max(0,o.b.vf-v)*1.5&&x<ag+LEN+4&&(Math.abs(o.b.d-w)<2.5||x<LEN+1&&(o.b.d-b.d)*(w-b.d)>0&&Math.abs(o.b.d-b.d)<Math.abs(w-b.d)+2.2))ok=false}if(ok){sd=s;break}}
      if(sd&&this.R2()<(k.hunt?.12:.05)){k.ph=1;k.tgt=A;k.side=sd;k.pT=0;k.hit=0;k.mz=-2;k.ext=false;k.race.attempts++;k.mvr={t:this.t,id:k.id,tgt:A.id,out:false,pull:zn,ds:ag,pred:0,roll:0,rv0:v-A.b.vf,z:zi,sbs:0}}}
    if(k.def>0){k.def-=ADT;if(nPair)k.def=0}
    else if(B&&racing&&!k.ph&&this.t>14&&k.defZ!==zi&&zn<v*3.2&&zn>v*1.5){k.defZ=zi;if(bg<LEN+v*.22&&B.b.vf>v+.3&&R()<cl(.40+.40*q.def+.10*q.ag+(k.rel&&k.rel[B.i]?.35*k.rel[B.i].h-.15*k.rel[B.i].r:0),.02,.95)){k.def=zn/v+1.2;k.defT=0;k.defB=B}}
    k.atk=k.ph?1:0;

    // ---- the line: the ideal one plus an offset that moves like a car does, never in a jump
    if((k.nT-=ADT)<0){const tired=this.t/this.RT*q.tire*260;k.nT=2+R()*4;k.nG=rn2(R)*q.nz*(1+tired);k.latG=rn2(R)*q.nl*1.3*(1+tired)}
    const flat=Math.abs(kA)<.002&&Math.abs(at(K1,me))<.002&&zn>v;      // on a straight a car runs like on a rail: no new place on the road until the next corner
    k.noise+=(k.nG-k.noise)*ADT*.7;if(!flat)k.lat+=(k.latG-k.lat)*ADT*.8;let want=k.bias+k.lat;
    if(k.ph&&k.tgt)want=(.6*k.tgt.dv+.4*(k.tgt.b.d-at(E1,k.tgt.b.dist)))+k.side*(SEP+.15);
    if(k.ph===1&&CS.lane&&k.tgt&&zn>v*.7){const o=k.tgt.b,m=CS.lane>1?o.d+.6*(o.vl+wrap(o.yaw-Math.atan2(o.tx,o.tz))*o.vf)+k.side*(SEP+.5)-e1:o.d-at(E1,o.dist)+k.side*(SEP+.35);want=k.side>0?Math.max(want,m):Math.min(want,m)}   // his own lane beside the other car, not beside the line that car is going to take
    if(aside)want=aside*(HALF-(qw?.4:1))-e1;
    {const g=((PIT.leave.s-me)%L+L)%L;if(home&&g<160&&me-k.finD>400)want=PIT.leave.d-e1;if(pg<330)want=PIT.leave.d-e1;if(k.joinD&&me-k.joinD<110)want=Math.max(want,PIT.join.d-e1);const j=me-(qw?k.joinB:0)-PIT.join.s;if(k.stage==='out'&&(qw||k.lap===1)&&j<PIT.blend.s1-PIT.join.s+20)want=Math.max(want,PIT.join.d-e1)}
    if(k.def>0){k.defT+=ADT;want=Z.s*2.7-e1}
    if(k.t1&&!k.ph&&!k.def){const d=this.firstBend(k,me,v,ix,e1,nk);if(d!==null)want=d-e1}
    if(!k.t1&&A&&!k.ph&&ag<45&&v>30&&nb>25&&Math.abs(kA)<.003&&!nPair&&!k.def)want+=cl(A.dv+at(E1,A.b.dist)-at(E1,A.b.dist),-1.5,1.5)*(.6+.3*q.aw);        // stays in the tow
    const wide=k.wide;if(wide){const n1=(wide[1]-ix+N)%N;if(n1>N/2||nPair)k.wide=null;else want=wide[2]*(HALF+1.2)-e1}else if(k.wq!==zi&&(racing||qw&&k.stage==='fly')&&W.past[ix]<30&&!nPair){k.wq=zi;const w=this.wideFor(ix);if(w&&this.R2()<k.wideP*(qw?.16:1))k.wide=w}
    const edge=k.wide?HALF+1.25:qw&&k.stage==='fly'&&!aside&&!nPair&&nb<v*1.3&&v>25?EDGE-.1+Math.max(0,Math.abs(e1)-EDGE+.1):urgent||qw&&aside?HALF-.3:EDGE;
    if(this.edge.length&&!this.edge.includes(k)&&this.leftEdge(k)){const m=PIT.join.d-SEP-.7;hi=Math.min(hi,m-Math.max(e1,at(E1,me+v*.8),at(E1,me+v*1.6)));if(b.d>m-.6)urgent=Math.max(urgent,.6)}
    if(lo>hi){const m=(lo+hi)/2;lo=hi=m;cap=Math.min(cap,Math.max(12,v-2))}
    if(this.sc&&!k.ph&&!nPair)want+=this.scWeave(k,me,v);
    if(this.debris.length)want=this.dodge(me,v,want);want=cl(want,lo,hi);want=cl(want,-edge-e1,edge-e1);const er=k.errT>0?k.err:0;if(er===2){const w=k.lap<=1&&k.t1n>.6?3.4:1.5;want=cl(dHere-Math.sign(at(K1,me)||1)*.8,-HALF-w-e1,HALF+w-e1)}
    if(qw&&aside&&k.aE!==undefined)k.dv-=e1-k.aE;if(qw)k.aE=aside?e1:undefined;                                                    // out of the way: a place on the road, not an offset to a line that swings across it
    {const w0=urgent>=1?2.6:urgent>0?2.3:qw&&aside?1.7:k.ph===1&&(k.ext||k.mvr.swing||CS.lw)?2.7:k.ph?1.9:nPair?1.8:k.def>0?1.5:1.15,am=(urgent>=1?9:urgent>0||qw&&aside?6:k.ph===1&&(k.ext||k.mvr.swing||CS.lw)?7:4)*cl(v/25,.25,1);let a=cl(w0*w0*(want-k.dv)-2*w0*k.dvv,-am,am);const jm=(urgent>=1?40:18)*ADT;
      k.dva+=cl(a-k.dva,-jm,jm);k.dvv+=k.dva*ADT;k.dvv=cl(k.dvv,-.12*v-.3,.12*v+.3);k.dv+=k.dvv*ADT;const e=(qw&&aside?b.d-e1:dHere)-k.dv;if(Math.abs(e)>1.6){k.dv+=(Math.abs(e)-1.6)*Math.sign(e)*.08;k.dvv*=.95}}

    // ---- concentration: now and then it goes wrong in a braking zone
    const zone=nb<4&&v>28;if(zone&&!k.brz&&racing&&k.errT<=0&&this.t>3){const first=k.lap<=1?OP.err*(1+5*cl(.97-(k.tyre||1),0,.12))*(1+.12*Math.min(4,nPair+(ag<LEN+9?1:0)+pressed)):1;
      const last=k.lap>=this.end-1?.5:0,press=(pressed||k.pos===1||last?1:0)*(.8*q.comp)+last*q.comp*.4,c=q.err*(1+.5*wet)*(.48+press)*(1-.25*m5)*(k.ph?1.15+.25*q.ag:1)*(1+(this.t/this.RT)*q.tire*45)*(CS.slips||1)*first,u=R();
      if(u<.0060*c){k.err=1;k.errT=1.6+R()*.5;this.slip(k,-5)}else if(u<.0095*c){k.err=2;k.errT=1.8;this.slip(k,-7)}else if(u<.0104*c&&ag>LEN+22&&!nPair||k.lap<=1&&u<.0095*c+OP.loop){k.err=3;k.errT=1.6;this.slip(k,-3)}}k.brz=zone;

    // qualifying: a push lap on cold tyres goes wrong more often
    if(qw&&zone&&!k.qz&&k.stage==='fly'&&k.errT<=0){const c=q.err*(1+.5*wet)*(.45+2.2*cl((.957-k.tyre)/.025,0,1)),u=this.rq();if(u<.0028*c){k.err=u<.0015*c?1:u<.0026*c?2:3;k.errT=1.7;this.slip(k,-5);if(this.rs()<.5)this.say(k,'lock','driver')}}if(qw)k.qz=zone;

    // ---- speed from the profile, blended between the three lines at the car's own offset
    const prog=qw?0:this.t/this.RT,Y=k.ty,road=qw?this.qRoad():0;b.grip=TG*(1+road);k.tyre=Math.min(Y.f,Y.r);if((k.tyT=(k.tyT||0)+1)>=6){k.tyT=0;if(b.fuel>0)b.fuel=Math.max(0,b.fuel-Math.max(0,v)*6*ADT*CS.burn/1000);wearOn(k,6*ADT,Math.max(0,v),home?1e12:qw?8*L:PAIR?STINT*L:this.end*L*(this.live&&!this.seat?.long?2:1),wet)}
    // the driver feels what the tyres give and drives to it; careful drivers look after them while nobody is near, hot heads only when it is late
    const spare=this.live||home?0:cl((Y.worn-(.06+.36*prog))*6+(Y.S[2]+Y.S[3]>216?.35:0),0,1)*(k.ph||k.def>0||k.lap>=this.end-1?.15:pressed?.55:1);k.save=(k.save||0)+(spare*q.care-(k.save||0))*ADT*.5;
    let f=(q.f+TF+k.noise)*Math.sqrt(k.tyre*(1+road))*(1-.35*(1-k.tyre)*(1-q.care))-.014*k.save-(prog>.5?q.tire*(prog-.5)*2:0)-q.warm*.4*Math.exp(-(this.t-(k.joinT||0))/(q.warmT*1.6))+.0032*m5+(Math.abs(at(K1,me))>.006?q.mid:0);
    const heavy=b.fuel/CS.m;if(heavy>0){const a=AERO*v*v;f-=heavy*(.06+.5*a/(G+a))}                                   // the wings carry a heavier car: less left per kilo in the fast corners
    const nc=k.nc;let nB=0,nT=0;if(nc){const n=nc.n0+Math.max(0,me/L),tk=this.seat?.task,told=tk&&this.seat.run==='A'?me<3*L?0:cl(.35+.25*(me/L-3),0,.9):nc.told||0;if((nc.c=(nc.c||0)+1)%30===1){nc.b=lacks(nc,'brake',n,tk==='brake'?told:0);nc.w=lacks(nc,'wings',n,tk==='wings'?told:0);nc.p=lacks(nc,'power',n,tk==='power'?told:0)}nB=nc.b;nT=nc.p;f-=Math.abs(kA)>.0035?NC[1]*nc.w*cl((v-26)/18,0,1)+NC[2]*(nc.b+nc.w)*.5:0}
    if(this.live&&k.stage==='fly')f+=k.lapF+(qw?qw.one:0);f-=ease+k.slow;if(k.ph)f+=.003+.004*q.ovt+(k.ext?.03+.01*q.ovt:0);if(k.def>0)f-=.005;if(CS.close)f-=.015*wet;if(er===1)f+=.012;if(er===2)f+=.04;
    const late=q.late*2-NC[0]*nB-heavy*FB+(k.ph?(7.5+3.5*q.ovt+1.5*q.ag)*PB*(k.mvr?.swing?.45:1):B&&B.tgt===k&&B.ph&&!k.def?.5+2.5*q.def:0)+(er===1?6:er===2?4:0)+(k.t1?k.t1.late:0)-(this.live&&CS.key==="cha"?cl(.985-k.tyre,0,.16)*COLD*cl((v-48)/22,0,1):0)-(CS.key==='cha'?wet*RAINY*cl((v-22)/25,0,1):0),look=v*.10,P=this.P,dd=cl(b.d,1-HALF,HALF-1),h1=at(E1,me),h0=at(E0,me),h2=at(E2,me);
    const vAt=s=>{const p1=at(P[1].V,s);if(dd>h1){const t=cl((dd-h1)/Math.max(1,h2-h1),0,1);return p1+(at(P[2].V,s)-p1)*t}const t=cl((h1-dd)/Math.max(1,h1-h0),0,1);return p1+(at(P[0].V,s)-p1)*t};
    const airy=1-.5*b.wash*.45*AERO*v*v/(G+AERO*v*v);                                                                    // what the lost load costs in this corner
    const vNow=vAt(me+look-late);let vt=Math.min(vNow,vAt(me+look*.4)*1.035)*f*(b.km||b.kl!==1?1+b.km*.45*cl((58-v)/30,0,1)+(b.kl-1)*.42*cl((v-30)/30,0,1):1)*(Math.abs(kA)>.004?airy:1),ff=cl((vAt(me+look-late+4)-vNow)/4*v,-19*mu0,0);
    if(k.dmg.limp)vt=Math.min(vt*(1-.24*k.dmg.limp),64-20*k.dmg.limp);
    const free=vt;if(home){const g=((PIT.leave.s-me)%L+L)%L,late=me-k.finD>400;vt=Math.min(vt*(aside?qw?.74:.7:qw?.93:.78),Math.max(qw&&!this.qs.flag?52:30,56-(this.t-(qw?qw.inT:k.ft))*2.5));if(late&&g<260)vt=Math.min(vt,Math.sqrt(15.5*15.5+2*3.2*g));ff=Math.max(ff,qw?-9:-4);
      if(late&&g<400){let sg=1e9,sv=0;const z=this.inn[this.inn.length-1];if(z&&z.l<90){sg=g+z.l;sv=z.rv}for(const o of K)if(o!==k&&(o.fin||o.stage==='in')&&!o.rail&&!o.park&&!o.out&&o.b.dist-o.finD>400){const go=((PIT.leave.s-o.b.dist)%L+L)%L,x=g-go;if((x>0||x===0&&o.i<k.i)&&x<sg&&go<400){sg=x;sv=o.b.vf}}
        cap=Math.min(cap,Math.sqrt(Math.max(0,sv)**2+2*3.5*Math.max(0,sg-9)))}}
    if(pg<330){vt=Math.min(vt,Math.sqrt(15.2**2+2*8.5*Math.max(0,pg-6)));ff=Math.max(ff,-10)}
    if(qw){if(k.stage==='out'){vt=this.qPace(k,vt,vNow,v,aside);if(aside&&(Math.abs(kA)>.005||off>-.45))vt*=.92;ff*=.85}}
    else if(this.live&&k.stage==='out'){vt*=.78+.12*k.i/nk;ff*=.8;if(A&&ag<v*k.qg)vt*=me%L>L*.35||me>L*.35?.78:.92;if(me>L*.94)vt=Math.max(vt,Math.min(vNow*.97,v+3));if(aside)vt*=.8}
    if(off>-.2){const easy=k.wide&&b.grass[2]+b.grass[3]===0;vt=Math.min(vt,off>1&&!easy?Math.max(18-3*wet,v*.8):vt*(easy?.985:.96));if(off>1&&!easy)ff=0}
    let held=false;if(capT<vt){vt=capT;ff=cl(capA,-19*mu0,0);held=true}if(globalThis.TOWLOG){k.capD=cap;k.capTD=capT;k.ffD=ff;k.frD=free;k.vtD=vt;k.kxD=Math.max(Math.abs(kA),Math.abs(at(K1,me)),zn>v*1.4?Math.abs(at(K1,me+v*.9)):0)}if(cap<vt){vt=cap;held=true;if(v-cap>4)ff=Math.min(ff,-8*mu0)}
    if(qw&&held&&k.stage==='fly'&&v<free-1&&vt<v+1.5&&A){const s=ADT*cl(1-v/free,0,1);qw.lost+=s;qw.by=A.id;this.qHeld(k,A,s)}                                    // seconds lost behind somebody
    if(yel&&v>14){const y=Math.max(18,Math.min(vNow*(1-.30*yel),34+20*(1-yel)));if(y<vt){vt=y;ff=Math.max(ff,-7)}}
    if(nh>1){const y=Math.sqrt(15*15+2*6*Math.max(0,hg-20));if(y<vt)vt=y}
    if(this.sc&&!this.live){const y=this.scPace(k,vt,vNow,v,me);if(y<vt){if(v-y>3)ff=Math.min(0,Math.max(ff,-6));else ff=0;vt=y}}

    // ---- steering: aim at a point ahead on the chosen path, ask the front tyres for the slip angle that corner needs
    if(er!==2&&off<.3)k.dv=cl(k.dv,-edge-.1-e1,edge+.1-e1);
    const inLane=me<0&&!this.live&&!k.fin&&(!k.t1||this.t<k.react+2.2||k.gap0>0);if(inLane){let w=k.lane0;if(k.cut&&this.t>k.react+.9)w-=Math.sign(k.lane0)*k.cut*1.7;if(A&&A.b.vf<v-2.5&&ag<LEN+14)w=cl(A.b.d+(k.lane0>0?1:-1)*2.6*(Math.abs(A.b.d)>4?-1:1),-EDGE,EDGE);let dead=0;if(this.stalls)for(const o of this.karts)if(o.dead===1&&o!==k){const g=o.b.dist-me;if(g<-LEN||g>75)continue;const x=Math.abs(o.b.d-b.d);if(Math.abs(o.b.d-k.lane0)<2.4){dead=1;w=o.b.d-Math.sign(o.b.d||1)*2.75;if(x<2.15&&g>0)vt=Math.min(vt,Math.sqrt(2*7*Math.max(0,g-LEN-1)))}else if(g<45&&g>-LEN)w+=Math.sign(k.lane0)*1.1}
      if(lo>-90||hi<90)w=cl(w,lo+e1,hi+e1);k.dv+=cl(cl(w,-EDGE,EDGE)-e1-k.dv,-(dead?7:4)*ADT,(dead?7:4)*ADT);k.gap0=dead;k.dvv=k.dva=0;k.laneX=Math.max(k.laneX,this.t<3?Math.abs(b.d-k.lane0):0)}
    let td=e1+k.dv;{const m=Lp*(this.t<6&&!(inLane&&k.gap0)?.10:.22)+.2,c=b.d+e1-at(E1,me);td=cl(td,Math.min(c,b.d)-m,Math.max(c,b.d)+m)}
    if(qw&&k.stage==='out')td=cl(td+this.qWarm(k,v,me,!aside&&!nPair&&off<-.6&&!(A&&ag<v*.55)&&!yel&&!urgent),-EDGE,EDGE);
    if(off>1&&v<(CS.close?40:14)&&!this.clearBehind(k,110)&&off<9){td=Math.sign(b.d)*Math.min(Math.abs(b.d),WALLD[b.d>0?0:1][ix]-1.2);td=Math.sign(b.d)*Math.max(HALF+2.2,Math.abs(td));vt=Math.min(vt,Math.max(7,v*.93))}       // waits beside the road for a gap
    else if(off>1.5)td=Math.sign(b.d)*Math.max(HALF-1.5,Math.abs(b.d)-Lp*.28);
    if(qw&&!k.wide&&!aside&&!nPair&&er!==2&&v>25&&vt<v+2&&nb<v*1.6&&Math.abs(b.d)>HALF-.95&&off<1&&td*b.d>0&&Math.max(at(K1,me)*Math.sign(b.d),kA*Math.sign(b.d))<.0025)td-=Math.sign(td)*Math.max(0,Math.abs(td)-(HALF-1.35))*cl((Math.abs(b.d)-HALF+.95)*5,0,1);   // braking with the rear wheels on the verge hardly slows the car: a little further in. Only on the outside: at an apex it would upset the steering
    if(home&&Math.abs(b.d)<HALF)td=cl(td,-EDGE+.9,EDGE-.9);                                       // nobody needs the kerbs on the way home
    const o=T.pos(sa,td,k.tp),tx=o.x-b.x,tz=o.z-b.z,cr=sp>4?Math.atan2(b.vx,b.vz):b.yaw,eta=wrap(Math.atan2(tx,tz)-cr),kd=2*Math.sin(cl(eta,-1.4,1.4))/Math.max(3,Math.hypot(tx,tz));
    const mu=muRoad(wet)*.92*(b.grass[0]+b.grass[1]>1?.5:1)*b.grip*k.tyre,bk=BK?b.bk:0,load=G+AERO*v*v*(1-.4*b.wash)/(1+heavy)+v*v*(b.vc-kd*bk);
    vt=Math.min(vt,Math.sqrt((mu*.99*(G+AERO*v*v)+Math.max(0,-bk*kd/Math.max(1e-4,Math.abs(kd)))*G*(1+mu*mu))/Math.max(.002,Math.abs(kd))));
    const need=cl((kd*v*v+G*bk)/(mu*load),-.985,.985),as=Math.tan(Math.asin(need)/1.4)/2.0765*AP;
    const bf=sp>3?Math.atan2(b.vl+b.r*(WB-CGZ),Math.max(1,b.vf)):0,sd=beta*kd<0&&v>7&&er!==3?cl(1-(Math.abs(beta)-.09-.015*k.sty.rear)*8*q.catch,-.6,1):1,sld=k.sld+=(sd-k.sld)*Math.min(1,ADT/(sd<k.sld?.09:.13));
    let st=bf*cl((sp-3)/4,0,1)+cl(as,-AP*1.1,AP*1.1)*sld+(sp<8?kd*WB*cl((8-sp)/5,0,1):0)+(kd*v-b.r)*(v>5?.05:.02);if(er===3&&k.errT>.9)st+=.06*Math.sign(kd);
    {const w=cl((Math.abs(need)-.45)*2.2,0,1)*cl((v-8)/8,0,1);k.hv+=(-k.hn*260-k.hv*9)*ADT+rn2(R)*w*q.busy*62*Math.sqrt(ADT*60)*.26;k.hn+=k.hv*ADT;st+=cl(k.hn,-.012,.012)}
    b.steerC=cl(st,-.36,.36);
    // ---- pedals: brake for what is coming, correct for the rest
    const e=vt-v,corner=Math.abs(need),bmax=cl((BRK.max-.24*wet)*q.bk*(1-NC[3]*nB)*(.25+.75*k.tyre)*(CS.flat?Math.min(1,(1+AERO*v*v/G)*BRK.bk*1.05/BRK.dec/BRK.max):.70+.30*cl((v-12)/40,0,1)*1.0)*Math.sqrt(1.03-Math.min(1,corner*corner)),0,1);
    let br=cl((-ff-1.6)/BRK.dec*(e<1.6?1:0)+(-e-(held?.05:.25))*(held?.30:.24),0,bmax),th=br>.015?0:cl(.45+e*.5,0,1);if(br<.03)br=0;
    if(v>12)br*=[1,.88,.45][b.grass[2]+b.grass[3]];if(corner>.45&&e>.3&&W.past[ix]<60)th*=1-q.thr*cl((corner-.45)*1.8,0,1);
    if(this.t<k.react+2.6&&v<14)th=Math.min(th,k.launch*(1-.35*wet));if(this.t<k.react+4&&v<26&&k.goF)th*=k.goF;
    const wild_=k.go==='spin'&&this.t<k.react+k.goT&&v<24&&br<.03;if(k.go==='bog'&&this.t<k.react+k.goT)th=Math.min(th,.30);
    if(CS.key!=='nat'&&br<.03&&v<62)th=Math.min(th,Math.max(.10,foot(b,mu*(b.grass[2]+b.grass[3]?.5:1),Math.min(.96,corner*1.02))*(.90+.05*q.catch)));
    const rs=(Math.max(b.wr[0],b.wr[1])*RR-v)/Math.max(4,v);if(wild_)th=Math.max(th,rs>1.6?.45:.95);else if(rs>.08&&v<60)th*=cl(1-(rs-.08)*6,.12,1);                      // feel for wheelspin
    if(Math.abs(beta)>.07&&v>8){th*=cl(1.4-Math.abs(beta)*5.5,0,1);br*=cl(1-(Math.abs(beta)-.07)*8,0,1)}
    const rl=(Math.min(b.wr[0],b.wr[1],b.wf[0]*RR/RR,b.wf[1])*(CS.key==='nat'?.272:CS.rf)-v)/Math.max(4,v);if(br>0&&rl<-.13&&er!==1&&er!==3)br*=.55;
    if(er===1&&br>.05)br=corner<.4?1:CS.close?.5-.3*wet:.5;if(er===3&&corner>.35&&k.errT>.6){th=1;br=0}                                     // full throttle with lock on: round it goes
    if(er===1&&k.errT<.6)k.err=0;
    if(b.grass[2]+b.grass[3]&&v<12)th=b.grass[2]+b.grass[3]>1&&v<9&&br<.03&&!k.spin&&off>-.2&&Math.abs(beta)<.35?Math.max(DIG,Math.min(th,.45)):Math.min(th,.45);
    const y=k.still>3.4?this.squeeze(k,h):0;if(k.still>3.4){br=0;th=.4;if(!y&&b.vf>1.8&&Math.abs(h)<1.2)k.still=0;else{const g=this.free(k);b.push=1;b.pushV=g*2.6;b.pushYaw=cl(eta,-.7,.7);if(g<0)th=0;if(y){b.pushV=y===2?0:Math.abs(y)===1&&k.sqG<1.2?-1.2:.5;b.pushYaw=cl(-h,-.5,.5);th=0;k.dig=Math.min(k.dig,20)}if((k.dig+=ADT)>26)this.retire(k,'stuck')}}else if(sp>4)k.dig=0;else if(k.dig>0)k.dig+=ADT;
    if(qw&&k.stage==='out'&&qw.brk&&!br&&corner<.4){br=qw.brk;th=cl(.62+e*.12,.3,.95)}
    if(k.ph===1&&held&&e>-1&&zn>20){br=0;th=Math.max(th,.45)}
    if(nT&&!home&&W.past[ix]<110&&zn>25&&v>9)th=Math.min(th,cl(1-NC[4]*nT*cl(1-W.past[ix]/(45+60*nT),0,1),.25,1));
    b.thrC=th;b.brkC=br;if(CS.drs)this.flap(k,A,ag,br,corner,yel);if(CS.boost)this.button(k,A,ag,B,bg,th,yel);if(CS.el)this.manage(k,A,ag,B,bg,th,br,v,((me%L)+L)%L/L);if(k.tel)meter(this,k,b,me,v,th,br);
    const lk=br>.3&&v>12&&Math.min(b.wf[0],b.wf[1])*CS.rf<v*.55;if(lk){if(k.lockT<=0){this.ev('lockup',k.id);k.stat.lock=(k.stat.lock||0)+1}k.lockT=1.5}else k.lockT-=ADT;
    const gw=b.grass[0]+b.grass[1]+b.grass[2]+b.grass[3];
    if(gw===4&&off>1){if(k.offT<=0){this.ev('off',k.id);k.stat.off=(k.stat.off||0)+1;this.slip(k,-6)}k.offT=2;k.incT=.6;k.inc='off'}else{k.offT-=ADT;if(gw>=2&&k.incT<.1){if(k.wideT<=0)k.stat.wide=(k.stat.wide||0)+1;k.wideT=1.5;k.incT=.5;k.inc='wide'}else k.wideT-=ADT}
    if(off>.95&&!k.spin&&!(k.pushed>this.t)&&k.errT<=0){if(!k.lim){k.lim=1;k.race.limits++;k.wideP*=.6;k.lapMiss=1;if(this.live&&k.stage==='fly')k.lapDel=1;this.ev('limits',k.id,null,{count:k.race.limits})}}else if(off<0)k.lim=0;
    k.vt=vt;k.dbg=[cap,capT,f,off,want,k.dv,need,e]},

  // the start: who gets away how, and what everybody has in mind for the first corner. A generator of its own, so that the rest of the race stays as it was drawn
  getaways(){const r=rng2(this.seed*2741+61),W=this.W,Z=W.Z[W.zi[mod(Math.round(12/DS))]],j=Z.j??Z.i,wet=this.wet;for(const k of this.karts){const q=k.q,s=(k.drv.stats.starts-78)/20,lack=cl(1-.75*s,.3,2)*(1+.5*wet),u=r(),a=OP.stall*lack,b=a+OP.spin*lack,c=b+OP.bog*lack,d=c+OP.late*lack;
      k.go=u<a?'stall':u<b?'spin':u<c?'bog':null;k.goT=k.go==='spin'?.7+1.1*r():.45+.6*r();if(k.go==='stall')k.react=9+9*r();else if(u>=c&&u<d)k.react+=.16+.34*r()*r();k.goF=cl(1-OP.sd*(1.15-.5*s)+OP.sd*(r()+r()+r()-1.5)*1.7,.6,1);
      // the plan: dive to the inside, hang on round the outside, hold back for a better way out, or stay on the line. The style decides, and a good deal of luck
      const y=k.sty,w=[.9+.7*q.ag+.5*q.late+.35*q.ovt,.55+.35*q.ovt+.45*(y?.line||0)+.3*outer(Z,this.V),.5+.45*q.aw-.4*q.ag-.35*(y?.line||0),.7+.3*q.exp].map(x=>Math.max(.08,x));let v=r()*(w[0]+w[1]+w[2]+w[3]),i=0;while(i<3&&(v-=w[i])>0)i++;
      const kind=['in','out','back','line'][i];k.t1={kind,s:Z.s,end:j*DS+14,j,d:k.lane0,n:.4+.5*r(),r,late:(kind==='in'?3.5+3*r():kind==='out'?1.5:kind==='back'?-7-5*r():0)*OP.plan,near:r()};k.t1n=r()}this.t1s=j*DS;this.t1side=Z.s},
  // on the way to the first corner: a free lane counts more than the ideal line. Returns the place on the road, or null when the corner is over
  firstBend(k,me,v,ix,e1,nk){const t=k.t1,b=k.b;if(me>t.end||this.t>50||this.sc||k.lap>1){k.t1=null;return null}if(me<0&&this.t<k.react+2.2)return null;
    if((t.n-=ADT)<0){t.n=.30+.30*t.r();const left=Math.max(0,t.j*DS-me),near_=cl(1.25-left/(v*3.2+30),.12,1),m=Math.max(3,Math.floor(2*EDGE/2.35)+1),O=this.road,goal=t.kind==='in'?t.s*(EDGE-.7):t.kind==='out'?-t.s*(EDGE-.2):null;let bd=t.d,bc=1e9;
      for(let i=0;i<m;i++){const d=-EDGE+.1+(2*EDGE-.2)*i/(m-1);let c=Math.abs(d-b.d)*(.10+.10*near_)-(Math.abs(d-t.d)<1?.22:0)+Math.abs(d-(goal??e1))*.30*near_*OP.plan;
        for(let e=-7;e<=7;e++){if(!e)continue;const o=O[(k.ri+e+nk*7)%nk];if(o===k||o.rail)continue;const ds=near(o.b.dist-me),x=Math.abs(o.b.d-d);if(x>2.1||ds>48||ds<-LEN-3)continue;c+=ds>LEN?(o.dead===1||o.out?3:.25+1.15*(1-ds/48))*(v-o.b.vf>-1.5?1:.4)*(1-x/5):2.6*(1-x/4)}
        if(c<bc){bc=c;bd=d}}t.d=bd}
    return t.d},

  // an attack: 1 pulling out and drawing alongside, 2 committed on the brakes, 3 settling it on the way out
  // which side first: the inside of the next bend, unless he sits there, drifts that way or there is plainly more road on the other side
  sides(k,A,Z,v){const s=Z.s,b=k.b,c=A.b,go=at(E1,c.dist+v*1.6)-at(E1,c.dist),f=q=>(q===s?.9:0)+.55*(EDGE-Math.abs(c.d+go*.6+q*SEP))*(Math.abs(c.d+go*.6+q*SEP)>EDGE?2:.35)-(CS.lane?1:.5)*q*go+.45*q*(b.d-c.d)-(A.def>0&&q===s?3:0);return f(s)>=f(-s)?[s,-s]:[-s,s]},
  // the car in front came past a moment ago: Grand Prix drivers do not turn straight round, and the more often these two have swapped, the longer it takes
  settled(k,A){if(!CS.calm||k.lostTo!==A)return false;const n=k.duel?.get(A.id)||1;return this.t-k.lostAt<CS.calm*Math.min(30,n*n)},
  move(k,zn,zi,v,off){const o=k.tgt,g=near(o.b.dist-k.b.dist);k.pT+=ADT;if(Math.abs(g)<LEN)k.mvr.sbs+=ADT;
    if(k.fin||o.fin||off>.6||k.errT>1||o.spin||o.out){this.endMove(k,g<-LEN*.8?'pass':'lost');return}
    if(g<-LEN-.8){this.endMove(k,'pass');return}
    if(k.mz===-2){if(g>LEN+v*.3||k.pT>7&&g>LEN+1||k.pT>22)this.endMove(k,'abort');return}                               // a lane of its own round the banking: alongside for as long as it lasts, then the brakes decide
    if(k.ph===1){if(zi!==k.mz||zn<6){if(g-1.2*(k.b.vf-o.b.vf)<(k.mvr.swing?LEN*.7:LEN+.9)+.4*k.q.ag+.6*k.q.ovt+(k.ext&&!k.mvr.swing?2.8:0)){k.ph=2;k.mt=k.pT;k.mvr.along=g}else this.endMove(k,'abort')}else if(k.pT>(k.mvr.swing&&g<LEN+2?16:9)||g>LEN+v*.5)this.endMove(k,'abort')}
    else if(k.ph===2&&g>LEN*(k.ext?1.4:.62)&&Math.abs(at(K1,k.b.dist+v*.45))>.009&&v<this.V[k.b.fi]+9)this.endMove(k,'abort');                // not far enough alongside at the turn-in: tucks back in
    else if(g>LEN+1.2&&k.pT-k.mt>1)this.endMove(k,'fail');
    else if(k.ph===2&&this.W.past[k.b.fi]<30&&zi!==k.mz)k.ph=3;
    else if(k.pT>16)this.endMove(k,g<0?'pass':'fail')},
  // a slow car in qualifying: which side is off the line where the fast one will come by
  offLine(k,o,was){let a=k.b.dist,b=a-((a-o.b.dist)%L+L)%L,m=0,n=0,i=0;const r=cl(k.b.vf/Math.max(12,this.V[k.b.fi]),.45,.85);for(;i<36&&b<a+8;i++){a+=this.V[mod(Math.floor(a/DS))]*r*.22;b+=this.V[mod(Math.floor(b/DS))]*.97*.22}
    this.meetT=i*.22;for(let x=-24;x<=32;x+=8){m+=at(E1,b+x);n++}m/=n;return was&&m*was<1.2?was:Math.abs(m)>.5?m>0?-1:1:was||(k.b.d>0?1:-1)},
  // getting away again under his own power: first gear, and reverse for a while when the nose is against something
  // standing right behind a wreck: sideways along it to where the road is open, one car at a time. 0 nothing in the way, 1 or -1 on the way to a gap, 2 waits: somebody in front has to go first
  squeeze(k,h){const b=k.b,R=[];let near_=null,ng=1e9;for(const o of this.karts){if(o===k||o.rail||o.fin&&!o.out)continue;const g=near(o.b.dist-b.dist);if(g<-LEN-.5||g>LEN*2+6)continue;R.push([g,o]);if(g>LEN*.4&&g<LEN+3.5&&Math.abs(o.b.d-b.d)<2.15&&g<ng){ng=g;near_=o}}
    if(!near_)return 0;k.sqG=ng-LEN;if(!near_.out&&!near_.spin&&near_.still>3&&near_.dig<24)return 2;const open=d=>R.every(([g,o])=>g<LEN*.4&&g>-LEN*.4&&Math.abs(o.b.d-d)>2.05||g<=-LEN*.4||g>=LEN*.4&&Math.abs(o.b.d-d)>2.2);
    let best=null,bc=1e9;for(let d=-HALF-1;d<=HALF+1;d+=.5){if(!open(d))continue;const lo=Math.min(d,b.d),hi=Math.max(d,b.d);if(R.some(([g,o])=>Math.abs(g)<LEN+.2&&o.b.d>lo-1.9&&o.b.d<hi+1.9&&Math.abs(o.b.d-b.d)>1.2))continue;const c=Math.abs(d-b.d)+(Math.abs(d)>HALF-.8?1.5:0);if(c<bc){bc=c;best=d}}
    if(best===null)return 2;const s=Math.sign(best-b.d);if(Math.abs(best-b.d)<.1)return 0;const w=s*1.3*ADT;b.x+=b.tz*w;b.z-=b.tx*w;return s},
  free(k){if(!(k.dig>0)){k.dig=.001;k.fw=1;k.fwT=0}k.fwT+=ADT;if(k.fwT>1.1&&Math.abs(k.b.vf)<.35||k.fwT>(k.fw>0?6:2.4)){k.fw=-k.fw;k.fwT=0}return k.fw},
  clearBehind(k,r){const me=k.b.dist;for(const o of this.karts){if(o===k||o.rail||o.park)continue;const g=near(me-o.b.dist);if(g>-4&&g<r&&o.b.vf>3&&g<8+o.b.vf*2.6)return false}return true}
}}
