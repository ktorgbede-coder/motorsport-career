// The formation lap of the National class: from the grid at the green flag, once round in grid order behind the pole car, and back to the own place for the lights.
// There are no tyre blankets here, so this lap is all the heat a driver takes to the start: weaving on the straights, brakes dragged against the engine, a little wheelspin out
// of slow corners. Nothing about the heat is prescribed: js/tyres.js adds up what the contact patches do, so who works harder starts on warmer rubber.
// race.lap0: 1 waiting for the green flag, 2 under way, 3 back on the grid, 0 over (the lights, or a session without this lap).
import {track as T,HALF} from './track.js';
import {LINES,muRoad,RR,H,G,CGZ,WB,AP,AERO,foot} from './physics.js';
import {live as wearOn,LOW} from './tyres.js';import {CS} from './carclass.js';import {LEN} from './carbrain.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,N=T.N,L=T.L,DS=T.ds,wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const at=(a,s)=>{const f=((s%L+L)%L)/DS,i=Math.floor(f)%N,t=f-Math.floor(f);return a[i]+(a[(i+1)%N]-a[i])*t};
const E1=LINES[1].E,K1=LINES[1].K;
const GREEN=2.2,CALM=2.2;                          // seconds until the green flag, and the pause between the last car standing still and the first light
export function formUp({ADT,GRID}){return{
  // called at the end of the constructor: the same places, one lap earlier
  lineUp(){const R=this.R4=this.rng4;this.lap0=1;this.out=1e9;this.l0=0;for(const k of this.karts){const s=k.drv.stats,x=n=>(s[n]-78)/20;k.b.dist-=L;
    k.f0={go:0,home:0,ph:R()*6.28,w:2.45+.45*R(),work:cl(.68+.16*x('experience')+.16*x('adaptability')+.08*(k.sty?.hands||0)+.12*(R()-.5)-.35*this.wet,.25,1),drag:R()*5,gap:5+3*R(),spinT:0,burn:0,wait:.18+.22*R(),away:0}}},
  formTick(){const K=this.karts;this.lightsOn=0;if(this.lap0===1&&this.clock>=GREEN){this.lap0=2;this.formAt=this.clock;this.ev('formation',K[0].id)}
    if(this.lap0===2){if(K.every(k=>k.f0.home)){this.lap0=3;this.homeAt=this.clock}else if(this.clock-this.formAt>L/12)for(const k of K)if(!k.f0.home)this.toSlot(k)}   // whoever got lost is put on the grid by the marshals
    if(this.lap0===3&&this.clock-this.homeAt>CALM){this.lap0=0;this.l0=this.clock;this.out=this.clock+6+this.R4()*.9;for(const k of K){k.tc=k.b.fi;k.dv=k.b.d-at(E1,k.b.dist);k.dvv=k.dva=0;k.noise=k.lat=0;k.lane0=k.b.d;k.incT=0;k.inc=null}}},
  toSlot(k){const b=k.b;b.place(GRID(k.i),k.i%2?-3:3);b.vx=b.vz=b.r=b.vf=b.vl=0;b.wa=b.wf[0]=b.wf[1]=b.wr[0]=b.wr[1]=0;b.gear=0;b.lock=false;b.steer=b.steerC=0;b.sy.fill(0);k.f0.home=1;this.snap(k)},
  formDrive(k){const b=k.b,f=k.f0,v=b.vf,me=b.dist,K=this.karts,p=k.i?K[k.i-1]:null,slot=GRID(k.i)+CGZ-.42,left=slot-me,wet=this.wet;b.push=0;
    if((k.tyT=(k.tyT||0)+1)>=6){k.tyT=0;wearOn(k,6*ADT,Math.max(0,v),Math.max(12,this.end)*L,wet);k.tyre=Math.min(k.ty.f,k.ty.r)}
    if(f.home){b.steerC=0;b.brkC=1;b.thrC=this.lap0===3||this.lap0===2?0:b.thrC;return}
    if(!f.go){b.steerC=0;b.brkC=1;b.thrC=this.clock>GREEN-1.5?.12:0;if(this.lap0===2&&(p?p.f0.go&&p.b.dist-GRID(p.i)+L>1.2+f.wait*2&&(f.away+=ADT)>f.wait:true)){f.go=1;f.spinT=.7+.9*f.work}return}
    if(f.burn===0&&left<200)f.burn=this.burnouts!==false&&wet<.25?1:-1,f.again=f.work>.62?1:0,f.from=f.again?92:52;             // burn: seconds of burnout still to do, just before the own place
    const done=1+me/L,V=this.V,look=v*.35;                                                               // done: 0 at the start of the lap, 1 at the line
    // ---- how fast: a good half of race speed; the pole car keeps the field together and slows on the way to the grid
    const top=k===K[0]?(36-15*sm(.68,.80,done)):50,lag=p?cl((p.b.dist-me-LEN-60)/80,0,1):0,pace=(.62+.05*f.work+.13*lag)*(1-.12*wet),low=.86*Math.sqrt(k.tyre);let vt=Math.min(top,Math.max(pace,low*(at(V,me+look)<30?.86:.72))*Math.min(at(V,me+look),at(V,me+v*1.3+6)*1.12));
    if(p){const g=p.b.dist-me-LEN,des=f.gap+.38*v*(1-.4*sm(.7,.85,done));if(left>70||p.b.vf>8)vt=Math.min(vt,Math.max(0,p.b.vf+cl((g-des)*.42,-9,9)));else vt=Math.min(vt,Math.max(1.5,Math.sqrt(2*2*Math.max(0,g-1.5))+p.b.vf));if(g<2.5&&v>1&&left>70)vt=Math.min(vt,p.b.vf-1.5)}
    const fast=vt;vt=Math.min(vt,Math.sqrt(2*2.1*Math.max(0,left-.05)));if(f.burn>0)vt=Math.min(vt,Math.sqrt(5*5+2*2.5*Math.max(0,left-f.from)));
    if(left<.35&&v<1.2||left<=0){b.steerC=0;b.thrC=0;b.brkC=1;if(v<.12)f.home=1;return}
    // ---- weaving, on straights only and not on the way into the own place
    const kk=Math.max(Math.abs(at(K1,me)),Math.abs(at(K1,me+v*.8)),Math.abs(at(K1,me+v*1.7))),free=(1-sm(.0025,.006,kk))*sm(11,19,v)*sm(60,130,left)*sm(18,60,me+L);f.wv=(f.wv||0)+(free-(f.wv||0))*ADT*2.2;f.ph+=f.w*ADT;
    const T0=k.ty?k.ty.temp+k.ty.sh:0,amp=3.4*f.work*f.wv*(1-.62*wet)*(1-.65*wet*sm(LOW-24,LOW-10,T0)),line=at(E1,me+v*.5)*(1-f.wv)*sm(110,190,left),mine=k.lane0*(1-sm(70,150,left)),td0=(line+mine)*1+amp*Math.sin(f.ph);f.d=(f.d??b.d);f.d+=cl(td0-f.d,-11*ADT,11*ADT);
    const Lp=Math.max(6.5,3.5+v*.32),o=T.pos(me+Lp,cl(f.d,1-HALF,HALF-1),k.tp),cr=v>4?Math.atan2(b.vx,b.vz):b.yaw,eta=wrap(Math.atan2(o.x-b.x,o.z-b.z)-cr),kd=2*Math.sin(cl(eta,-1.2,1.2))/Math.max(3,Math.hypot(o.x-b.x,o.z-b.z)),
      mu=muRoad(wet)*.92*b.grip*k.tyre,need=cl(kd*v*v/(mu*(G+AERO*v*v)),-.9,.9),beta=v>3?Math.atan2(b.vl,v):0;
    b.steerC=cl((v>3?Math.atan2(b.vl+b.r*(WB-CGZ),Math.max(1,v)):0)*cl((v-3)/4,0,1)+Math.tan(Math.asin(need)/1.4)/2.0765*AP+(v<8?kd*WB*cl((8-v)/5,0,1):0)+(kd*v-b.r)*(v>5?.05:.02),-.34,.34);
    // ---- pedals
    const e=vt-v;let th=cl(.22+e*.30,0,.85),br=e<-.8?cl((-e-.6)*.13,0,.7):0;if(br)th=0;
    if(f.spinT>0){f.spinT-=ADT;if(v<9&&vt>4)th=Math.max(th,.55+.4*f.work)}                                       // wheelspin off the line
    else if(v<21&&e>2&&Math.abs(need)<.45&&left>300)th=Math.max(th,.6+.35*f.work);
    if(CS.key!=='nat'&&v<45)th=Math.min(th,Math.max(.08,foot(b,mu,Math.min(.95,Math.abs(need)*1.05))*(f.spinT>0&&Math.abs(need)<.3?CS.key==='cha'?1:1.12:CS.key==='cha'?.78:.88)));
    f.drag-=ADT;if(f.drag<-(2.2+1.6*f.work))f.drag=3+R0(k)*2.5;if(f.drag<0&&f.wv>.3&&v>14&&!br&&left>200){br=(.20+.16*f.work)*(CS.fb>2200?2000/CS.fb:1)*sm(2.6,.9,Math.max(b.sl[0],b.sl[1]));th=cl(.62+e*.12,.3,.95);if(CS.key==='cha'||CS.key==='gp')th=Math.min(th,Math.max(.08,foot(b,mu,Math.min(.95,Math.abs(need)*1.05))*.9))}                                        // left foot on the brake against the engine
    // the burnout: brakes hold the car, the engine turns the rear wheels faster than the road. The skin gets hot at once, the core only follows slowly
    f.burning=f.burn>0&&left<f.from&&left>13&&v<11&&(v>3.2||f.kick>0)&&Math.abs(beta)<.35&&(!p||p.b.dist-me-LEN>3);
    if(f.burning){const rs=b.wa*RR-v;th=1;if((f.kick=(f.kick||0)+ADT)<.55){b.gear=0;b.shift=0;b.lock=false;b.pedal=1;b.we=Math.min(b.we,630);br=v>4.5?.2:.05}       // clutch in, revs up, and drop it
      else{b.pedal=0;f.burn-=ADT;br=cl(.10+(v-5)*.03,.08,.20);if(rs>17)th=.5}}else{b.pedal=0;if(left<13)f.burn=Math.min(f.burn,-1);else if(f.kick){f.kick=0;if(f.again&&left>38){f.again=0;f.burn=1;f.from=Math.min(52,left-8)}else f.burn=-1}}
    if(Math.abs(beta)>.08&&v>7&&!f.burning){th*=cl(1.5-Math.abs(beta)*(CS.key==='cha'?9:6),0,1);br*=.6}
    b.thrC=th;b.brkC=br;k.dv=b.d-at(E1,me);k.dvv=k.dva=0},
  // straight to the lights for whoever does not want to watch: main.js runs it off in slices
  skipForm(ms=12){const t=performance.now();while(this.lap0&&performance.now()-t<ms)for(let i=0;i<6;i++)this.step(1/60);return!!this.lap0}
}}
const R0=k=>{k.f0.r=((k.f0.r||k.i*7919+13)*16807)%2147483647;return k.f0.r/2147483647};
