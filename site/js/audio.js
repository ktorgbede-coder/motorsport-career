// Race sound. Everything is synthesised: no audio files.
//
//  1. Banks: a small physical model of a 125 cc two-stroke (cylinder blowdown -> expansion chamber waveguide ->
//     silencer) is rendered offline, in a worker: loops at 13 speeds above 7000 rpm, on and off the throttle, plus intake;
//     and single firings for everything below, where a two-stroke is a string of separate, uneven pops.
//  2. Core: one DSP class mixes up to 40 karts (nearest 10 in full, the rest as a light pack bed), tyres, contacts, crowd, weather. It runs in an AudioWorklet; the same class
//     runs in a ScriptProcessor on the main thread if worklets are blocked.
//  3. Sound: the main-thread side. Reads race + director every frame and posts one small Float32Array.
//
// This file loads itself as the worklet and worker module, so it must not import anything.

const KF=20,KN=40,HEAD=24; // floats per kart, max karts, header floats in a frame message

function makeDSP(kz){ // kz: the gearbox kart, more compression, a longer and fatter tuned pipe, straight-cut gears
const TAU=Math.PI*2,C=343,FS=48000;
const cl=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sm=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
const mkr=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

// ------------------------------------------------------------------ bank rendering
const CARS=/^car/.test(kz),ENG=kz==='car-reg'?1:kz==='car-pro'?2:kz==='car-cha'?3:kz==='car-gp'?4:0;if(CARS)kz=false;   // ENG: which single-seater, 0 turbo four, 1 turbo three, 2 V6, 3 turbo V6, 4 the hybrid V6 of the Grand Prix cars
const RPM0=CARS?ENG===4?620:ENG>1?445:355:3000,STEP=CARS?.12:.066,NB=26,I0=13,REVS=CARS?96:192; // banks I0..NB-1 cover 7100 rpm and up
const sprOf=i=>Math.round(60*FS/(RPM0*Math.exp(STEP*i)));

// pipe radius (m) along the tuned pipe: header, diffuser, belly, baffle cone, stinger
const pipeR=x=>kz?x<.27?.0205+.013*x:x<.58?mix(.024,.064,Math.pow((x-.27)/.31,1.15)):x<.69?.064:x<.90?mix(.064,.0128,(x-.69)/.21):.0128:x<.25?.0185+.012*x:x<.55?mix(.0215,.054,Math.pow((x-.25)/.30,1.15)):x<.66?.054:x<.86?mix(.054,.0118,(x-.66)/.20):.0118;
const CP=540; // speed of sound in hot exhaust gas

// One loop of exhaust sound. load 1 = open throttle, 0 = closed. Yields now and then so it can also run in slices.
// With opt, the crank turns at opt.crank rpm, waits, and opt.pr(rev) gives the cylinder pressure: isolated firings.
function* exhaust(spr,load,revs,seed,opt){
  const os=2,fs=FS*os,S=spr*os,R=mkr(seed),rpm=60*FS/spr,cell=CP/fs,M=4;
  const nS=Math.round((kz?1.18:1.12)/(cell*M)),area=new Float64Array(nS);for(let i=0;i<nS;i++)area[i]=pipeR((i+.5)*cell*M)**2;
  const refl=new Float64Array(nS);for(let i=1;i<nS;i++)refl[i]=(area[i-1]-area[i])/(area[i-1]+area[i]);
  const fw=new Float64Array(nS*M),bw=new Float64Array(nS*M),S0=Math.PI*area[0],belly=Math.floor(.6/(cell*M));
  const dt=1/fs,Vc=125e-6*(kz?.54:.62),EO=kz?82:86,EC=kz?278:274,hdr=new Float64Array(256);
  const total=(revs+1+10)*S,skip=10*S,out=new Float32Array(Math.ceil((revs+1)*S/os));
  const lg=.42*cl(rpm/8500,.2,1);let br=0,sil=0,lo=0,fo=0,Pc=.2,charge=load?.8:.4,purity=.4,plug=0,suck=0,np=0,ns=0,lpr=0,le=0,uo1=0,nz=0,nz2=0,pbel=0;
  // pipe shell ringing: three lightly damped modes give the tinny edge
  const md=[[1430,.985,.5],[2980,.982,.42],[4700,.975,.3]].map(([f,r,g])=>({a:2*r*Math.cos(TAU*f/fs),b:-r*r,g,y1:0,y2:0}));
  const m0=md[0],m1=md[1],m2=md[2];
  // decimation low-pass, two biquads at 15.5 kHz
  const w=TAU*15500/fs,q=Math.sin(w)/2,lb=[],a0=(Q)=>1+q/Q;for(const Q of[.54,1.31]){const a=a0(Q);lb.push([(1-Math.cos(w))/2/a,(1-Math.cos(w))/a,(1-Math.cos(w))/2/a,-2*Math.cos(w)/a,(1-q/Q)/a,0,0])}
  // silencer packing and case radiation fill the mid lows and calm the 1-1.6 kHz honk
  for(const[f,Q,dB]of[[400,.55,8.5],[1180,.85,-6.5]]){const w=TAU*f/fs,A=10**(dB/40),al=Math.sin(w)/2/Q,a=1+al/A;lb.push([(1+al*A)/a,-2*Math.cos(w)/a,(1-al*A)/a,-2*Math.cos(w)/a,(1-al/A)/a,0,0])}
  let th=0,o=0,hp=0,hx=0,fire=1,jit=1;
  const idle=cl((6500-rpm)/2500,0,1),dth=opt?opt.crank*6/fs:360/S,rf=opt?-.44:-.58;
  for(let n=0;n<total;n++){
    const ph=n%S;th=ph*dth;if(th>359.9)th=359.9;
    if(ph===0&&(n/S&3)===0&&n)yield;
    // --- cylinder event: decide what this revolution burns just before the port opens
    const pth=th-dth;
    if(pth<EO&&th>=EO){
      if(load){jit=1+(R()-.5)*.24;fire=1;if(rpm<7500&&R()<.10*(7500-rpm)/4500)fire=.35;Pc=((kz?3.25:2.55)+1.15*charge)*charge*jit*fire+.25}
      else{ // closed throttle: fresh charge is diluted, so it only lights every second to fifth turn ("four-stroking")
        purity+=mix(.23,.44,idle)*(.7+R()*.6);
        if(purity>.68+R()*.22){Pc=1.05+1.0*purity+R()*.35;purity=R()*.12}else Pc=.16+R()*.07}
      if(opt)Pc=opt.pr(n/S|0,R);
      plug=suck=np=ns=0}
    const bi=n%M,b0=bw[bi],pin=b0*.985;
    lpr+=(pin-lpr)*.72;let f;
    if(th>EO&&th<EC){
      const x=(th-EO)/(EC-EO),ar=Math.pow(Math.sin(Math.PI*x),.75),kk=.80*ar,D=Pc-2*lpr,AD=D<0?-D:D;
      let sx=(-kk+Math.sqrt(kk*kk+4*AD))*.5;if(D<0)sx=-sx;const u=kk*sx;f=lpr+u;
      const V=Vc*(.55+.45*Math.sin(Math.PI*x)+.35);
      Pc-=u*S0*CP*(1+Math.max(-.6,Pc))/V*dt;
      if(th>116&&th<244)Pc+=((load?.32:.12)-Pc)*dt*900;          // transfer ports refill from the crankcase
      if(th>130&&th<205){suck+=2*lpr;ns++}if(th>EC-26){plug+=2*lpr;np++}
    }else{f=lpr;if(pth<EC&&th>=EC)charge=cl(.80+.42*(np?plug/np:0)-.30*(ns?suck/ns:0),.45,1.22)}
    // --- header with amplitude-dependent speed: crests catch up with troughs and steepen into the rasp
    hdr[n&255]=f;{const D=34,x=hdr[(n-D)&255],d=D-cl(x,-.5,1.35)*13,i=Math.floor(d),t=d-i;f=hdr[(n-i)&255]*(1-t)+hdr[(n-i-1)&255]*t}
    // --- waveguide of short cylinders. Slots hold values written M samples ago.
    let inF=f;
    for(let j=0,c=bi;j<nS-1;j++,c+=M){
      const a=fw[c],b=bw[c+M],d=refl[j+1]*(a-b);
      fw[c]=inF;bw[c]=(b+d)*.9985;inF=(a+d)*.9985;if(j===belly)pbel=a+b}
    {const c=(nS-1)*M+bi,a=fw[c];fw[c]=inF;le+=(a-le)*.6;const back=rf*le;bw[c]=back;
      const uo=a-back,du=uo-uo1;uo1=uo;
      nz+=((R()-.5)-nz)*.62;nz2+=(nz-nz2)*.10;const fl=Math.abs(uo),turb=(nz-nz2)*fl*Math.sqrt(fl)*.34;
      const ex=(pbel-hx);hx=pbel;
      let y=ex*.5+m0.a*m0.y1+m0.b*m0.y2;m0.y2=m0.y1;m0.y1=y;let sh=y*m0.g;
      y=ex*.5+m1.a*m1.y1+m1.b*m1.y2;m1.y2=m1.y1;m1.y1=y;sh+=y*m1.g;
      y=ex*.5+m2.a*m2.y1+m2.b*m2.y2;m2.y2=m2.y1;m2.y1=y;sh+=y*m2.g;
      lo+=(uo-lo)*.024;sil+=(du*1.5+uo*.13+lo*lg+turb*1.5+sh*.24+(f-fo)*.4-sil)*.46;fo=f;let v=sil*.72+du*.16;br+=(v-br)*.112;v+=.95*(v-br);
      v=v/(1+.35*Math.abs(v));                                   // microphone / air overload
      hp+=(v-hp)*.0035;v-=hp;
      for(const z of lb){const yy=z[0]*v+z[5];z[5]=z[1]*v-z[3]*yy+z[6];z[6]=z[2]*v-z[4]*yy;v=yy}
      if(n>=skip&&(n&1)===0)out[o++]=v}
  }
  return out;
}
// A turbocharged four-cylinder, four-stroke: two firings a turn, the order 1-3-4-2 over two turns. Uneven manifold branches give the growl, the turbine takes the
// edge off, a short pipe with one reflection and an almost empty silencer gives it back. Closed throttle: soft pulses, now and then a pop of unburnt fuel.
function* four(spr,load,revs,seed){
  const os=2,fs=FS*os,S=spr*os,R=mkr(seed),rpm=60*FS/spr,total=(revs+1+8)*S,skip=8*S,out=new Float32Array(Math.ceil((revs+1)*S/os)),hf=cl((rpm-1500)/5500,0,1);
  const br=[0,1.05,.42,1.6].map(m=>Math.round(m*.34/CP*fs*1.0)),amp=[1,.86,1.10,.93],man=new Float64Array(4096),D1=Math.round(2*1.45/CP*fs),D2=Math.round(2*.52/CP*fs),ln=new Float64Array(8192);
  const pk=(f,Q,dB)=>{const w=TAU*f/fs,A=10**(dB/40),al=Math.sin(w)/2/Q,a=1+al/A;return[(1+al*A)/a,-2*Math.cos(w)/a,(1-al*A)/a,-2*Math.cos(w)/a,(1-al/A)/a,0,0]},lp=(f,Q)=>{const w=TAU*f/fs,q=Math.sin(w)/2/Q,a=1+q,c=Math.cos(w);return[(1-c)/2/a,(1-c)/a,(1-c)/2/a,-2*c/a,(1-q)/a,0,0]};
  const eq=[pk(118,.9,2),pk(330,1.1,4),pk(760,.9,5.5),pk(1650,1.1,5),pk(3100,1,load?4:-2),lp(load?9500:5200,.7),lp(15000,.6)];
  const ev=[];let p=0,o=0,l1=0,l2=0,tb=0,nz=0,n2=0,hp=0,y1=0,pop=0,pf=0;const L0=fs*.0011*(1.5-.55*hf),rise=fs*.00016*(1.6-.6*hf);
  for(let n=0;n<total;n++){
    if(n%(S>>1)===0){const c=[0,2,3,1][(n/(S>>1))&3];let a=load?(.92+(R()-.5)*.20)*amp[c]:(.20+R()*.07)*amp[c];if(!load&&rpm>3000&&R()<.022){a=.9+R()*.9;pop=1}ev.push([n+br[c]+(R()-.5)*S*.006,a]);if(ev.length>8)ev.shift()}
    if((n&65535)===65535)yield;
    p=0;for(const e of ev){const t=n-e[0];if(t>0&&t<L0*9)p+=e[1]*((1-Math.exp(-t/rise))*Math.exp(-t/L0)-.18*Math.exp(-Math.pow((t-L0*3.4)/(L0*1.3),2)))}
    tb+=(p-tb)*(load?.30:.12);                                                       // the turbine smears the pulses
    nz+=((R()-.5)-nz)*.5;n2+=(nz-n2)*.05;const x=tb+(nz-n2)*(.10+tb*.9)*(load?.55:.35);
    const b=ln[(n-D1)&8191],b2=ln[(n-D2)&8191];l1+=(b-l1)*.30;l2+=(b2-l2)*.35;const v=x-.46*l1-.20*l2;ln[n&8191]=v;
    let y=(v-y1)*9+v*.16;y1=v;y=y/(1+.55*Math.abs(y));hp+=(y-hp)*.0016;y-=hp;
    for(const z of eq){const q=z[0]*y+z[5];z[5]=z[1]*y-z[3]*q+z[6];z[6]=z[2]*y-z[4]*q;y=q}
    if(n>=skip&&(n&1)===0)out[o++]=y}
  return out}
// The two bigger engines. 1: a turbocharged three-cylinder, a firing every 240 degrees, so three in two turns: a hollow, uneven beat below the note of the four, hardly any edge on top.
// 2: a 95 degree V6 without turbo, 8000 rpm. Each bank of three has its own pipe; the banks answer each other after 95 and 145 degrees, which makes the snarl. No turbine in the way: crisp pulses, open top end.
// 3: the turbocharged V6 of the GP Challenger. Both banks blow into one turbine: the six pulses melt into a deeper, denser howl, the edge of the open V6 is gone and the exhaust gate chatters when the driver lifts.
function* multi(spr,load,revs,seed,V6){
  const GX=V6===3,TV=V6===2||GX;
  const os=2,fs=FS*os,S=spr*os,R=mkr(seed),rpm=60*FS/spr,total=(revs+2+8)*S,skip=8*S,out=new Float32Array(Math.ceil((revs+1)*S/os)),top=GX?12200:TV?8700:V6?8300:7000,hf=cl((rpm-1500)/(top-1500),0,1);
  const EV=V6?(GX?[0,90,240,330,480,570]:[0,95,240,335,480,575]).map((a,i)=>[a/360*S,i&1,[1,.95,.93,1.04,1.05,.97][i],[0,.25,.5,.18,.4,.62][i]]):[0,240,480].map((a,i)=>[a/360*S,0,[1,.88,1.08][i],[0,.75,.35][i]]);
  const PI=GX?[[.86,.31],[.89,.33]]:TV?[[1.34,.47],[1.39,.49]]:V6?[[1.05,.40],[1.13,.43]]:[[1.62,.55]],D=PI.map(q=>q.map(m=>Math.round(2*m/CP*fs))),LN=PI.map(()=>new Float64Array(8192)),l1=[0,0],l2=[0,0],tb=[0,0],y0=[0,0];
  const pk=(f,Q,dB)=>{const w=TAU*f/fs,A=10**(dB/40),al=Math.sin(w)/2/Q,a=1+al/A;return[(1+al*A)/a,-2*Math.cos(w)/a,(1-al*A)/a,-2*Math.cos(w)/a,(1-al/A)/a,0,0]},lp=(f,Q)=>{const w=TAU*f/fs,q=Math.sin(w)/2/Q,a=1+q,c=Math.cos(w);return[(1-c)/2/a,(1-c)/a,(1-c)/2/a,-2*c/a,(1-q)/a,0,0]};
  const eq=GX?[pk(170,.9,3.5),pk(560,1,5),pk(1180,1.1,6),pk(2350,1,6),pk(4300,1,load?5.5:-1),lp(load?12800:6000,.7),lp(16500,.6)]:TV?[pk(120,.9,4.5),pk(330,1,5.5),pk(760,1,5.5),pk(1650,1,5),pk(3100,1,load?4.5:-1.5),lp(load?10200:5400,.7),lp(15500,.6)]:V6?[pk(150,.9,2),pk(420,1,4.5),pk(980,1,5),pk(2100,1,6.5),pk(3900,1,load?6:-1),lp(load?12500:6200,.7),lp(16500,.6)]:[pk(95,.9,4),pk(260,1.1,5.5),pk(620,.9,5),pk(1400,1.1,3.5),pk(2800,1,load?2:-3),lp(load?7800:4300,.7),lp(14000,.6)];
  const ev=[];let o=0,nz=0,n2=0,hp=0,nx=0,tu=0;const T0=2*S,L0=fs*(V6?.00078:.00125)*(1.5-.55*hf),rise=fs*(V6?.00010:.00019)*(1.6-.6*hf);
  for(let n=0;n<total;n++){
    for(;;){const e=EV[nx],at=tu*T0+e[0];if(at>n)break;let a=load?(.93+(R()-.5)*(V6?.13:.18))*e[2]:(.19+R()*.07)*e[2];if(!load&&rpm>3200&&R()<(TV?.055:V6?.03:.018))a=.8+R()*.9;ev.push([at+e[3]*.34/CP*fs+(R()-.5)*S*.005,a,e[1]]);if(ev.length>10)ev.shift();if(++nx===EV.length){nx=0;tu++}}
    if((n&65535)===65535)yield;
    const p=[0,0];for(const e of ev){const t=n-e[0];if(t>0&&t<L0*9)p[e[2]]+=e[1]*((1-Math.exp(-t/rise))*Math.exp(-t/L0)-.20*Math.exp(-Math.pow((t-L0*3.4)/(L0*1.3),2)))}
    nz+=((R()-.5)-nz)*.5;n2+=(nz-n2)*.05;let y=0;
    for(let k=0;k<LN.length;k++){tb[k]+=(p[k]-tb[k])*(GX?load?.60:.20:TV?load?.44:.17:V6?load?.72:.25:load?.24:.10);const x=tb[k]+(nz-n2)*(.08+tb[k]*(V6?.7:.95))*(load?.55:.35),ln=LN[k],b=ln[(n-D[k][0])&8191],b2=ln[(n-D[k][1])&8191];l1[k]+=(b-l1[k])*(V6?.42:.28);l2[k]+=(b2-l2[k])*.4;const v=x-(V6?.52:.44)*l1[k]-.22*l2[k];ln[n&8191]=v;y+=((v-y0[k])*(V6?11:8)+v*(V6?.12:.20))*(k?.82:1);y0[k]=v}
    y=y/(1+.5*Math.abs(y));hp+=(y-hp)*.0016;y-=hp;
    for(const z of eq){const q=z[0]*y+z[5];z[5]=z[1]*y-z[3]*q+z[6];z[6]=z[2]*y-z[4]*q;y=q}
    if(n>=skip&&(n&1)===0&&o<out.length)out[o++]=y}
  return out}
function* three(a,b,c,d){return yield* multi(a,b,c,d,false)}
function* six(a,b,c,d){return yield* multi(a,b,c,d,true)}
function* sixT(a,b,c,d){return yield* multi(a,b,c,d,2)}
// 4: the hybrid V6 of the Grand Prix cars: 1.6 litres, one large turbine, one short tail pipe, up to 12 200 rpm: a hard, dense scream with a clear edge; over it the turbine and the electric motor, which turns about five times as fast as the crank
function* hyb(a,b,c,d){return yield* multi(a,b,c,d,3)}
// what is heard at the car: induction rush, the whistle of the turbo, valve gear and the whine of straight-cut gears
function* bay(spr,revs,seed){
  const R=mkr(seed),rpm=60*FS/spr,n=(revs+1+4)*spr,skip=4*spr,out=new Float32Array((revs+1)*spr),h=cl((rpm-1600)/5000,0,1);let a=0,b=0,c=0,d=0,w=0,j=1;
  for(let i=0;i<n;i++){const ph=(i%spr)/spr;if(i%spr===0){j=1+(R()-.5)*.1;if((i/spr&15)===0)yield}
    const fl=Math.pow(Math.abs(Math.sin(TAU*(ENG===0?ph:(ENG===1?.75:1.5)*((i/spr)%2)))),ENG>1?1.2:1.6)*j*[1,.95,1.5,1.25,1.3][ENG];a+=((R()-.5)-a)*.42;b+=(a-b)*.10;c+=(fl-c)*.12;d+=(c-d)*.004;w+=((R()-.5)-w)*.02;
    const tu=TAU*(i%(spr*revs))/spr,out_=(c-d)*.75+(a-b)*(.35+fl*.9)*(.5+h)+(ENG===4?(Math.sin(tu*41)*.046+Math.sin(tu*42)*.026)*h*(1+w*4)+(Math.sin(tu*29)*.040+Math.sin(tu*58+.4)*.014)*(.35+h):(Math.sin(tu*87)*.030+Math.sin(tu*88)*.018)*h*[1,1.35,0,1.75][ENG]*(1+w*4))+Math.sin(tu*19)*.05*(.4+h)+Math.sin(tu*38+.6)*.016+(Math.abs(ph*4%1-.1)<1.2/spr*4?(R()-.5)*1.4:0);if(i>=skip)out[i-skip]=out_}
  return out}
// Intake roar through the airbox plus chain, piston and clutch clatter: what the driver hears most.
function* intake(spr,revs,seed){
  const R=mkr(seed),rpm=60*FS/spr,n=(revs+1+6)*spr,skip=6*spr,out=new Float32Array((revs+1)*spr);
  const res=(f,Q)=>{const w=TAU*f/FS,r=Math.exp(-w/2/Q);return{a:2*r*Math.cos(w),b:-r*r,g:(1-r)*2*Math.sin(w),y1:0,y2:0}},st=(m,x)=>{const y=x*m.g+m.a*m.y1+m.b*m.y2;m.y2=m.y1;m.y1=y;return y};
  const box=res(430,2.6),b2=res(1020,3.5),b3=res(1850,3),k1=res(2300,9),k2=res(3650,11),k3=res(5600,12);let nz=0,j=1,q=1,cj=1,last=0;
  for(let i=0;i<n;i++){const ph=(i%spr)/spr;if(i%spr===0){j=1+(R()-.5)*.12;q=.6+R()*.7;cj=.7+R()*.6;if((i/spr&15)===0)yield}
    const x=(ph-.56)/.52,x2=x<0?x+1/.52:x,fl=x2>0&&x2<1?Math.pow(Math.sin(Math.PI*x2),1.4)*(1-.45*x2)*j:0;
    nz+=((R()-.5)-nz)*.55;const dfl=(fl-last)*28*(spr/220);last=fl;
    const src=fl*.9+dfl*.5+nz*fl*2.2;
    const hit=(Math.abs(ph-.03)<1.5/spr?q*9:0)+(Math.abs(ph-.53)<1.5/spr?-q*6:0)+(R()-.5)*.25;
    const ch=Math.sin(TAU*10*ph)*.05*cj+Math.sin(TAU*20*ph+1)*.025;
    const y=st(box,src)*2.6+st(b2,src)*1.0+st(b3,src)*.6+(st(k1,hit)*.5+st(k2,hit)*.42+st(k3,hit)*.3)*mix(.7,1.25,rpm/15000)+ch+(kz?(Math.sin(TAU*18*ph)*.075+Math.sin(TAU*36*ph+.7)*.03)*mix(.5,1.2,rpm/15000):0);
    if(i>=skip)out[i-skip]=y}
  return out;
}
// Single firings, unit energy. kind 0: a full charge, 1: a lean pop, 2: the puff of a turn that did not light.
const GN=1300,GV=[14,12,6];
function* firings(kind){
  const lead=180,spr=GN+lead,n=GV[kind],x=yield* exhaust(spr,kind?0:1,n,7000+kind*50,{crank:[5600,4800,4600][kind],pr:(k,R)=>kind===0?2.3+R()*1.5:kind===1?1.0+R()*1.0:.22+R()*.2}),o=[];
  let E=0;for(let g=0;g<n;g++){const d=new Float32Array(GN+4);let hp=0;for(let i=0;i<GN;i++){const v=x[g*spr+lead+i];hp+=(v-hp)*.013;d[i+1]=(v-hp)*Math.min(1,i/24)*sm((GN-i)/(GN*.45))*Math.exp(-Math.max(0,i-190)/430)}let pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));for(let i=0;i<d.length;i++){d[i]=Math.tanh(1.7*d[i]/pk)*pk;E+=d[i]*d[i]}o.push(d)}
  E=1/Math.sqrt(E/n);for(const d of o)for(let i=0;i<d.length;i++)d[i]*=E;return o}
const seam=(x,len,fade)=>{ // x is one fade longer than the loop: blend its tail into the head
  const o=new Float32Array(len+4);for(let i=0;i<len;i++){let v=x[i];if(i<fade){const t=sm(i/fade);v=v*Math.sqrt(t)+x[len+i]*Math.sqrt(1-t)}o[i+1]=v}return o};
const guard=(o,len)=>{o[0]=o[len];o[len+1]=o[1];o[len+2]=o[2];o[len+3]=o[3];return o};
const rmsOf=(o,len)=>{let s=0;for(let i=1;i<=len;i++)s+=o[i]*o[i];return Math.sqrt(s/len)};
// rotate a loop so its average cycle lines up with the previous bank: neighbours can then be blended without phasing
function align(o,spr,len,ref){
  const H=512,av=new Float64Array(H);for(let r=0;r<len/spr;r++)for(let i=0;i<H;i++)av[i]+=o[1+r*spr+Math.floor(i*spr/H)];
  let e=0;for(const v of av)e+=v*v;e=Math.sqrt(e)||1;for(let i=0;i<H;i++)av[i]/=e;
  let sh=0;if(ref){let best=-9;for(let s=0;s<H;s++){let c=0;for(let i=0;i<H;i+=2)c+=ref[i]*av[(i+s)%H];if(c>best){best=c;sh=s}}}
  const a2=new Float64Array(H);for(let i=0;i<H;i++)a2[i]=av[(i+sh)%H];
  const k=Math.round(sh*spr/H);if(k){const t=o.slice(1,len+1);for(let i=0;i<len;i++)o[i+1]=t[(i+k)%len]}
  return a2}
// a stand full of people: murmur (0) or a cheer (1). 24 kHz.
function* crowd(kind,sec,voices,seed){
  const fs=24000,N=Math.floor(sec*fs),F=Math.floor(.6*fs),R=mkr(seed),x=new Float32Array(N+F);
  const V=[[730,1090],[570,840],[440,1020],[300,870],[530,1840],[660,1720]],Vc=[[700,1150],[760,1300],[480,900],[600,1700]];
  for(let v=0;v<voices;v++){
    const kid=R()<.35,f0=kind?(kid?300+R()*160:140+R()*150):(kid?230+R()*70:95+R()*110),g=.25+R()*R()*1.1,rate=kind?2.8+R()*2.4:2.6+R()*2.2;
    let p=R(),env=0,te=0,t=0,vw=V[0],y1=0,y2=0,z1=0,z2=0,c1=0,c2=0,c3=0,c4=0,g1=0,g2=0,fw=1,nz=0,brk=0,lp=0;
    for(let i=0;i<N+F;i++){if((i&16383)===16383)yield;
      if(t--<=0){t=fs/rate*(.5+R());vw=(kind?Vc:V)[Math.floor(R()*(kind?4:6))];if(!kind&&R()<.12)brk=1-brk;te=brk&&!kind?0:R()<(kind?.72:.25)?.02:.4+R()*.6;fw=1+(R()-.5)*(kind?.7:.22);
        const k=kid?1.2:1,ra=Math.exp(-Math.PI*110/fs),rb=Math.exp(-Math.PI*150/fs);c1=2*ra*Math.cos(TAU*vw[0]*k/fs);c2=-ra*ra;c3=2*rb*Math.cos(TAU*vw[1]*k/fs);c4=-rb*rb;g1=1-ra;g2=1-rb}
      env+=(te-env)*(kind?.0016:.0035);p+=f0*fw*(1+.012*Math.sin(i*.0016+v))/fs;if(p>1)p-=1;
      lp+=((p<.35?p/.35:p<.5?1-(p-.35)/.15:0)-.25-lp)*.6;nz=(R()-.5)*(kind?1.3:.25);
      const s=(lp+nz)*env*g;let a=s*g1+c1*y1+c2*y2;y2=y1;y1=a;let b=s*g2+c3*z1+c4*z2;z2=z1;z1=b;x[i]+=a*2+b*1.6}
}
  if(kind){ // applause carries it; the voices are only short calls in the background
    for(let i=0;i<N+F;i++)x[i]*=.07;
    // every pair of hands is somebody: an own pitch, beat and place. Few stand close and can be told apart, the others are softer and duller.
    // (A dense spray of short clicks, as it was before, is exactly what falling water sounds like.)
    const hands=(beat,near,f1,f2,tail)=>{const hz=beat,a0=near;for(let t=R()/hz;t*fs<N+F-1400;t+=(1+(R()-.5)*.13)/hz){const i0=Math.floor(t*fs),g=a0*(.72+.5*R()),q=1+(R()-.5)*.10,tw=Math.floor((.0012+.0022*R())*fs),T2=Math.floor((.007+.006*R())*fs);
        for(const[fc,d,lv]of[[f1*q,tail,1],[f2*q,tail*.5,1.5],[f1*.5,tail,.16]]){const r=Math.exp(-1/(d*fs)),c=2*r*Math.cos(TAU*fc/fs),G=Math.sqrt(1-r)*2.4*lv*g;let a=0,b=0;const M=Math.min(1300,T2+Math.floor(d*fs*7));
          for(let i=0;i<M;i++){const e=(i<10?(R()-.5)*2.2:0)+(i>=tw&&i<tw+14?(R()-.5)*1.5:0)+(i<T2?(R()-.5)*.55*(1-i/T2)*(1-i/T2):0),y=e*G+c*a-r*r*b;b=a;a=y;x[i0+i]+=y}}}};
    for(let k=0;k<14;k++){hands(3.1+R()*1.5,.42+R()*.5,850+R()*950,2200+R()*1700,.0013+R()*.0010);yield}
    for(let k=0;k<22;k++){hands(3.0+R()*1.7,.14+R()*.20,720+R()*640,1700+R()*1000,.0018+R()*.0014);yield}}
  const o=guard(seam(x,N,F),N),r=rmsOf(o,N);for(let i=0;i<o.length;i++)o[i]*=.2/r;return{d:o,len:N,fs}
}
// All banks. emit(kind,index,payload) receives them; the crowd comes last because the engines matter first.
function* build(emit){
  const lvl=(rpm,on)=>CARS?on?mix(.42,.95,sm((rpm-1600)/4800)):mix(.16,.34,sm((rpm-1600)/4800)):on?mix(.40,1,sm((rpm-3000)/9500)):mix(.20,.42,sm((rpm-3000)/10000));
  let refOn=null,refOff=null,refIn=null;
  for(let i=0;i<3;i++)emit('g',i,yield* firings(i));
  for(let i=I0;i<NB;i++){const spr=sprOf(i),rpm=60*FS/spr,rv=rpm<(CARS?ENG===4?4400:3300:7600)?REVS/2:REVS,ex=CARS?[four,three,six,sixT,hyb][ENG]:exhaust,b={spr,on:null,off:null,inn:null,revs:rv};
    const len=spr*rv;const fin=(x,L,rev,ref,target)=>{const o=seam(x,L,spr),a=align(o,spr,L,ref);guard(o,L);const g=target/(rmsOf(o,L)||1);for(let k=0;k<o.length;k++)o[k]*=g;return[o,a]};
    [b.on,refOn]=fin(yield* ex(spr,1,rv,1000+i),len,rv,refOn,.25*lvl(rpm,1));
    [b.off,refOff]=fin(yield* ex(spr,0,rv,2000+i),len,rv,null,.25*lvl(rpm,0));
    [b.inn,refIn]=fin(yield* (CARS?bay:intake)(spr,64,3000+i),spr*64,64,refIn,CARS?.13*mix(.5,1,sm((rpm-1600)/5000)):.16*mix(.45,1,sm((rpm-3000)/10000)));
    emit('b',i,b);yield}
  emit('m',0,yield* crowd(0,7,34,11));emit('m',1,yield* crowd(0,6.1,34,12));emit('c',0,yield* crowd(1,5,16,21));emit('c',1,yield* crowd(1,4.3,16,22));
}

// ------------------------------------------------------------------ real-time core
const TAB=new Float32Array(2050);for(let i=0;i<2050;i++)TAB[i]=Math.sin(TAU*i/2048);
const RL=4096,RM=RL-1; // per-kart delay line, 85 ms at 48 kHz
const DET=4,FULL=10;   // karts with every detail; karts with a voice of their own. The rest run in the pack bed.

class Voice{constructor(i){this.i=i;this.ring=new Float32Array(RL);this.gb=[null,null,null,null,null];this.gp=new Float64Array(5);this.gq=new Float32Array(5);this.ga=new Float32Array(5);this.reset(i)}
  reset(i){const r=mkr(97+i*31);
    // engine identity: pipe length, balance and wander differ from kart to kart
    this.tune=1+(r()-.5)*(CARS?.05:.11);this.onG=.92+r()*.16;this.offG=.8+r()*.45;this.inG=.8+r()*.4;this.br=.8+r()*.45;
    this.rof=(r()-.5)*.11;this.gt1=.90+r()*.2;this.ph=Math.floor(r()*REVS)+r();this.wo=0;this.wt=0;this.live=0;
    this.x=this.y=this.z=0;this.vx=this.vy=this.vz=0;this.tx=this.ty=this.tz=0;this.tvx=this.tvy=this.tvz=0;this.yaw=0;
    this.rpm=3500;this.vr=0;this.tr=3500;this.load=0;this.tl=0;this.v=0;
    this.sF=0;this.sR=0;this.lock=0;this.kerb=0;this.grass=0;this.tF=this.tR=this.tK=this.tG=this.tLk=0;
    this.det=0;this.want=0;this.loud=0;this.r=50;this.dop=1;this.own=0;
    this.g0=this.g1=this.g2=this.g3=this.g4=this.g5=0;this.pi=-1;
    this.dl=0;this.dr=0;this.gl=0;this.gr=0;this.dg=0;this.gg=0;this.dw=600;this.gwl=0;this.gwr=0;this.gs=0;
    this.y1=this.y2=this.ear1=this.ear2=this.wl=this.gy=0;this.aE=.5;this.w=0;
    this.no=Math.floor(r()*60000);this.nl=this.nl2=0;this.b1=this.b2=this.c1=this.c2=this.d1=this.d2=0;
    this.sq=0;this.sqf=1100;this.sqn=0;this.kp=0;this.k1=this.k2=0;this.gt=0;this.ge=0;
    this.gb.fill(null);this.gn=0;this.pur=r()*.6;this.r1=this.r2=this.tkb=this.kq=this.tk=this.tk2=this.gR=0;this.rub=this.tRub=this.rubV=0;this.ru=0;this.rua=1;this.f1=this.f2=this.f3=this.f4=0;this.sqk=0;this.gRoll=this.gScr=this.gSq=this.gK=this.gG=this.gW=this.gHi=0;
    this.was=this.on=this.snap=this.rgh=this.wlp=this.wn=this.nr=this.f5=this.p1=this.p2=0;this.rj=1;this.th=0;this.thp=0;this.cr=0;this.full=0;this.fw=0;this.bl=this.br_=0;this.ah=0;this.late=0;this.sn=0;this.cn=0;this.ct=0;this.ca=0;this.cs=0;this.cd=1;this.drag=this.tDrag=this.gDr=0;this.dra=1;this.dead=0;this.eg=1;
    this.fr1=this.fr2=0;this.ring.fill(0)}
  copy(o){for(const k in o)if(k!=='ring'&&k!=='gb'&&k!=='gp'&&k!=='gq'&&k!=='ga')this[k]=o[k];this.ring.set(o.ring);for(let i=0;i<5;i++)this.gb[i]=o.gb[i];this.gp.set(o.gp);this.gq.set(o.gq);this.ga.set(o.ga)}
}
class Scene{constructor(){this.bL=new Float32Array(1024);this.bR=new Float32Array(1024);this.bp=0;this.v=[];for(let i=0;i<KN_;i++)this.v.push(new Voice(i));
    this.c={x:0,y:3,z:0,vx:0,vy:0,vz:0,tx:0,ty:3,tz:0,tvx:0,tvy:0,tvz:0,fx:0,fy:0,fz:1,ux:0,uy:1,uz:0,h:3};this.mode=0;this.foc=-1;this.muf=0;this.l1=this.l2=this.r1=this.r2=0}
  copy(o){for(let i=0;i<KN_;i++)this.v[i].copy(o.v[i]);Object.assign(this.c,o.c);this.bL.set(o.bL);this.bR.set(o.bR);this.bp=o.bp;this.p1=o.p1;this.p2=o.p2;this.mode=o.mode;this.foc=o.foc;this.muf=o.muf;this.l1=o.l1;this.l2=o.l2;this.r1=o.r1;this.r2=o.r2}}
let KN_=40;

class Core{
  constructor(sr){this.sr=sr;this.dt=1/sr;this.bank=[];this.nb=I0;this.blk=0;this.gr=[];this.gs=[]; // gs: the same firings cut to 12 ms for karts without detail
    this.mur=[];this.chr=[];this.A=new Scene();this.B=new Scene();this.old=null;this.xf=0;this.xn=Math.round(.045*sr);this.n=0;
    this.q=[];this.t=0;this.age=9;this.on=1;this.act=0;this.stand=[0,0,0,1,0];this.hasStand=0;this.wet=0;this.vmode=0;this.excite=0;
    const R=mkr(5),nz=this.nz=new Float32Array(65536);for(let i=0;i<65536;i++)nz[i]=R()*2-1;this.R=R;
    this.o1=new Float32Array(128);this.o2=new Float32Array(128);this.o3=new Float32Array(128);this.o4=new Float32Array(128);
    this.xb=new Float32Array(512);this.xg=new Float32Array(512);
    this.ch=0;this.chT=0;this.cp=[0,0,0,0];this.crG=0;this.crL=0;this.crR=0;this.chG=0;
    this.wn=0;this.w1=this.w2=this.w3=this.w4=0;this.wg=0;this.wf=.02;this.rn=0;this.r1=this.r2=this.r3=this.r4=0;this.rg=0;this.bed=0;this.gust=0;this.gustT=0;
    this.dr=[];for(let i=0;i<10;i++)this.dr.push({e:0,p:0,f:0,l:0,r:0});
    this.bz=0;this.bt=9;this.live=1;this.idle=0;this.slp=1;this.bn=[];this.bird=null;this.quiet=0;this.eng=0;
    this.cer=0;this.cerT=0;this.mute=0;this.fx=[];this.x1=this.x2=this.x3=this.x4=this.x5=0;
    this.nf=0;this.nact=0;this.bad=0}
  bankIn(i,b){this.bank[i]=b;while(this.bank[this.nb])this.nb++}
  msg(m){
    if(m.k==='f'){if(m.t)this.q.push(m);else this.frame(m.f)}
    else if(m.k==='e'){if(m.t)this.q.push(m);else this.event(m)}
    else if(m.k==='b')this.bankIn(m.i,m.d);else if(m.k==='g'){this.gr[m.i]=m.d;this.gs[m.i]=m.d.map(d=>{const o=new Float32Array(604);for(let i=0;i<600;i++)o[i]=d[i]*sm((600-i)/260);return o})}else if(m.k==='m')this.mur[m.i]=m.d;else if(m.k==='c')this.chr[m.i]=m.d;
    else if(m.k==='on')this.on=m.v;else if(m.k==='live')this.live=m.v}
  // header: 0 n,1 cut,2 mode,3 focus,4-6 cam,7-9 camvel,10-12 fwd,13-15 up,16 height,17 wet,18 stand?,19-22 stand x,z,w,y,23 crowd excitement
  frame(f){
    if(f[1]&&this.old&&this.xf>0){this.pend=f;return}              // a second cut inside a cross-fade waits for it to end
    if(this.pend&&!f[1]){f[1]=1;this.pend=null}
    this.age=0;this.nk=f[0];let S=this.A;
    if(f[1]){this.old=this.A;this.A=this.B;this.B=this.old;this.A.copy(this.old);S=this.A;this.xf=this.act?this.xn:0;if(!this.xf)this.old=null}
    const c=S.c,cut=f[1];S.mode=f[2];S.foc=f[3];c.tx=f[4];c.ty=f[5];c.tz=f[6];c.tvx=f[7];c.tvy=f[8];c.tvz=f[9];
    this.idle=0;c.nfx=f[10];c.nfy=f[11];c.nfz=f[12];c.nux=f[13];c.nuy=f[14];c.nuz=f[15];c.h=f[16];this.wet=f[17];this.hasStand=f[18];this.stand[0]=f[19];this.stand[1]=f[20];this.stand[2]=f[21];this.stand[3]=f[22];this.excite=f[23];
    if(cut){c.x=c.tx;c.y=c.ty;c.z=c.tz;c.vx=c.tvx;c.vy=c.tvy;c.vz=c.tvz;c.fx=c.nfx;c.fy=c.nfy;c.fz=c.nfz;c.ux=c.nux;c.uy=c.nuy;c.uz=c.nuz}
    for(let i=0;i<KN_;i++){const v=S.v[i],o=HD+i*KF_;if(i>=f[0]){v.on=0;continue}v.on=1;
      v.tx=f[o];v.ty=f[o+1];v.tz=f[o+2];v.tvx=f[o+3];v.tvy=f[o+4];v.tvz=f[o+5];v.yaw=f[o+6];v.tr=f[o+7];v.tl=f[o+8];v.v=f[o+9];
      v.tF=f[o+10];v.tR=f[o+11];v.tLk=f[o+12];v.tK=f[o+13];v.tG=f[o+14];v.tRub=f[o+16];v.rubV=f[o+17];v.tDrag=f[o+18];v.dead=f[o+19];
      if(cut||!v.live){v.x=v.tx;v.y=v.ty;v.z=v.tz;v.vx=v.tvx;v.vy=v.tvy;v.vz=v.tvz;v.snap=1;if(!v.live||f[o+15]){v.eg=v.dead?0:1;v.rpm=v.tr;v.vr=0;v.load=v.tl}v.live=1}}
    if(cut)this.rank(S,true)}
  event(m){const S=this.A,v=S.v[m.id];
    if(m.e==='cer')this.stage(m);else if(m.e==='hit'&&v){const h=Math.max(0,m.a-.12);if(h>v.th){v.th=h;v.thp=0}v.cr=Math.max(v.cr,.10+m.a*.6);if(m.s)v.sqk=.13}
    else if(m.e==='crack'&&v){v.sn=Math.max(v.sn,m.a);v.cr=Math.max(v.cr,m.a*.8);if(m.a*.20>v.th){v.th=m.a*.20;v.thp=0}v.cn=3+(m.l>1?7:3);v.ca=m.a*.75;v.cs=.012;v.cd=.78;v.ct=.006}
    else if(m.e==='chain'&&v){if(v.cn<=0){v.cn=8+(this.R()*5|0);v.ca=.20;v.cs=.030;v.cd=.97;v.ct=0}}
    else if(m.e==='land'&&v){if(m.a*.6>v.th){v.th=m.a*.6;v.thp=0}v.cr=Math.max(v.cr,m.a*.5)}
    else if(m.e==='cheer'){this.ch=Math.max(this.ch,m.a);this.chT=m.d||1.6}}
  rank(S,snap){ // the nearest karts get a voice of their own, the nearest of those every detail; a kart in keeps a small advantage
    const a=this.rk||(this.rk=[]);a.length=0;for(const v of S.v)if(v.on){const x=v.x-S.c.x,y=v.y-S.c.y,z=v.z-S.c.z,d=Math.sqrt(x*x+y*y+z*z);v.loud=d*(v.det>.5?.92:1)*(v.full?.86:1)*(v.i===S.foc?.3:1)*(v.dead&&v.eg<.01?9:1);a.push(v)}
    a.sort((p,q)=>p.loud-q.loud);for(let i=0;i<a.length;i++){const v=a[i];v.want=i<DET?1:0;v.full=i<FULL?1:0;if(snap){v.det=v.want;v.fw=v.full}}}
  process(L,R,SL,SR,n){
    const now=this.t;while(this.q.length&&this.q[0].t<=now+1e-9){const m=this.q.shift();if(m.k==='f')this.frame(m.f);else this.event(m)}
    this.t+=n*this.dt;L.fill(0);R.fill(0);SL.fill(0);SR.fill(0);
    this.age+=n*this.dt;const act=this.age<.5&&this.on&&!this.mute&&this.nb>=NB&&this.gr[2]?1:0;const a0=this.act;this.act+=(act-this.act)*Math.min(1,n*this.dt*(act?9:this.mute?3:14));if(this.act<1e-4)this.act=0;
    if(this.pend&&!this.old){const f=this.pend;this.pend=null;this.frame(f)}
    if((this.nf++&15)===0)this.rank(this.A,false);
    if(this.act>0||a0>0){
      if(this.old&&this.xf>0){
        const ol=this.o1,or=this.o2,sl=this.o3,sr=this.o4;ol.fill(0);or.fill(0);sl.fill(0);sr.fill(0);this.scene(this.old,ol,or,sl,sr,n,false);this.scene(this.A,L,R,SL,SR,n,true);
        for(let i=0;i<n;i++){const k=sm((this.xf-i)/this.xn),a=Math.pow(k,.75),b=Math.pow(1-k,.75);L[i]=L[i]*b+ol[i]*a;R[i]=R[i]*b+or[i]*a;SL[i]=SL[i]*b+sl[i]*a;SR[i]=SR[i]*b+sr[i]*a}
        this.xf-=n;if(this.xf<=0){this.xf=0;this.old=null}
      }else this.scene(this.A,L,R,SL,SR,n,true);
      if(this.act<.999||a0<.999)for(let i=0;i<n;i++){const g=a0+(this.act-a0)*i/n;L[i]*=g;R[i]*=g;SL[i]*=g;SR[i]*=g}}
    let e=0;for(let i=0;i<n;i+=4)e+=L[i]*L[i]+R[i]*R[i];this.eng+=(Math.sqrt(e*2/n)-this.eng)*.01;
    this.ambience(L,R,SL,SR,n);
    // last line of defence: never let a bad number out
    let s=0;for(let i=0;i<n;i++)s+=L[i]+R[i]+SL[i]+SR[i];if(!(s-s===0)){this.bad++;L.fill(0);R.fill(0);SL.fill(0);SR.fill(0);this.A=new Scene();this.B=new Scene();this.old=null;this.w1=this.w2=this.w3=this.w4=this.r1=this.r2=this.r3=this.r4=this.eng=0}
    else if(s>8||s<-8||n>0&&(L[n-1]>6||L[n-1]<-6))for(let i=0;i<n;i++){L[i]=cl(L[i],-6,6);R[i]=cl(R[i],-6,6);SL[i]=cl(SL[i],-6,6);SR[i]=cl(SR[i],-6,6)}
  }
  scene(S,L,R,SL,SR,n,main){
    const h=n*this.dt,c=S.c,ex=this.age<.3?1:0,W=20;
    // camera follower (critically damped, with velocity feed-forward: frame jitter never reaches the pitch)
    c.tx+=c.tvx*h*ex;c.ty+=c.tvy*h*ex;c.tz+=c.tvz*h*ex;
    const kv=2*W*h,kp=W*W*h;c.vx+=(c.tx-c.x)*kp+(c.tvx-c.vx)*kv;c.vy+=(c.ty-c.y)*kp+(c.tvy-c.vy)*kv;c.vz+=(c.tz-c.z)*kp+(c.tvz-c.vz)*kv;c.x+=c.vx*h;c.y+=c.vy*h;c.z+=c.vz*h;
    const ka=Math.min(1,h*18);c.fx+=((c.nfx||0)-c.fx)*ka;c.fy+=((c.nfy||0)-c.fy)*ka;c.fz+=((c.nfz||0)-c.fz)*ka;c.ux+=((c.nux||0)-c.ux)*ka;c.uy+=((c.nuy??1)-c.uy)*ka;c.uz+=((c.nuz||0)-c.uz)*ka;
    let rx=c.fy*c.uz-c.fz*c.uy,ry=c.fz*c.ux-c.fx*c.uz,rz=c.fx*c.uy-c.fy*c.ux;const rl=Math.hypot(rx,ry,rz)||1;rx/=rl;ry/=rl;rz/=rl;
    const helmet=S.mode===3?1:0,board=S.mode===2?1:0;
    const xb=this.xb;
    // muffling of the outside world inside a helmet is applied to a separate bus
    const muf=helmet;const bus=muf?(this.mb||(this.mb=[new Float32Array(128),new Float32Array(128)])):null;if(bus){bus[0].fill(0);bus[1].fill(0)}
    const BL=S.bL,BR=S.bR,bp=S.bp,main_=this.nf;
    for(let i=0;i<KN_;i++){const v=S.v[i];if(!v.on)continue;
      const own=(helmet||board)&&i===S.foc;
      if(v.ah>0||(!own&&!v.full&&v.fw<=0)){ // bed karts are drawn four blocks at a time, a quarter of them in each block
        if(v.ah<=0){v.ah=n!==128?1:v.was?4:1+(i+main_)%4;v.was=1;this.far(S,v,rx,ry,rz,BL,BR,n*v.ah,h*v.ah,ex,kv,kp)}v.ah--;continue}
      if(v.was){v.was=0;if(v.snap)v.late=1}
      const oL=bus&&!own?bus[0]:L,oR=bus&&!own?bus[1]:R;this.voice(S,v,own,rx,ry,rz,oL,oR,SL,SR,n,h,ex,xb,kv,kp)}
    { // the pack bed shares one air filter and one reverb send
      const a=1-Math.exp(-TAU*6200*this.dt),oL=bus?bus[0]:L,oR=bus?bus[1]:R;let p1=S.p1||0,p2=S.p2||0;for(let i=0;i<n;i++){const j=(bp+i)&1023;p1+=(BL[j]-p1)*a;p2+=(BR[j]-p2)*a;BL[j]=BR[j]=0;oL[i]+=p1;oR[i]+=p2;SL[i]+=p1*.22;SR[i]+=p2*.22}S.p1=p1;S.p2=p2;S.bp=(bp+n)&1023}
    if(bus){const a=1-Math.exp(-TAU*1500*this.dt);let l1=S.l1,l2=S.l2,r1=S.r1,r2=S.r2;for(let i=0;i<n;i++){const x=bus[0][i],y=bus[1][i];l1+=(x-l1)*a;l2+=(l1-l2)*a;r1+=(y-r1)*a;r2+=(r1-r2)*a;L[i]+=l2*.85+x*.10;R[i]+=r2*.85+y*.10}S.l1=l1;S.l2=l2;S.r1=r1;S.r2=r2}
  }
  // Pack bed: own revs, own pitch, own place in the stereo picture, but one or two table reads and no space modelling.
  // Shares every engine state with voice(), so a kart can pass from one to the other without a step in its waveform.
  far(S,v,rx,ry,rz,BL,BR,n,h,ex,kv,kp){
    const c=S.c,dt=this.dt,snap=v.snap,bp=S.bp;v.snap=0;v.det=0;kv=40*h;kp=400*h;
    v.tx+=v.tvx*h*ex;v.ty+=v.tvy*h*ex;v.tz+=v.tvz*h*ex;
    v.vx+=(v.tx-v.x)*kp+(v.tvx-v.vx)*kv;v.vy+=(v.ty-v.y)*kp+(v.tvy-v.vy)*kv;v.vz+=(v.tz-v.z)*kp+(v.tvz-v.vz)*kv;v.x+=v.vx*h;v.y+=v.vy*h;v.z+=v.vz*h;
    this.revs(v,h);
    const dx=v.x-c.x,dy=v.y+.32-c.y,dz=v.z-c.z,r=Math.max(.35,Math.sqrt(dx*dx+dy*dy+dz*dz)),ix=dx/r,iy=dy/r,iz=dz/r;v.r=r;
    const vs=cl(v.vx*ix+v.vy*iy+v.vz*iz,-45,45),vl=cl(c.vx*ix+c.vy*iy+c.vz*iz,-45,45),dop=(C+vl)/(C+vs),dop0=snap?dop:v.dop;v.dop=dop;
    const tv=S.mode===0||S.mode===4,g=this.dist(S,v,r,tv),back=Math.sin(v.yaw)*ix+Math.cos(v.yaw)*iz,fx=1+.34*back,ra=tv?Math.min(r,(1.2+r*.5/(1+r/95))*1.8):r;
    const aE=1-Math.exp(-TAU*cl((4200+4200*(back+1)*v.br)/(1+ra/170)+1500*(back+1),900,16000)*dt),aE0=snap?aE:v.aE;v.aE=aE;
    const side=cl(ix*rx+iy*ry+iz*rz,-1,1),a=(side*.80+1)*Math.PI/4,gl=Math.cos(a)*g*1.3,gr=Math.sin(a)*g*1.3;if(snap){v.bl=gl;v.br_=gr}
    v.gl=v.gr=v.gg=v.gwl=v.gwr=v.gs=0;
    const rpm=this.wander(v,h),hi=CARS?1:sm((v.rpm-7900)/1700),wB=Math.sin(hi*Math.PI/2),wG=Math.cos(hi*Math.PI/2),X=cl(Math.log(rpm*v.tune/RPM0)/STEP,I0,this.nb-1.001),bi=Math.floor(X);
    const ld=sm(v.load),fB=fx*wB*v.eg,near1=X-bi>(v.nr?.42:.58)?1:0;v.nr=near1;                                       // nearest bank only
    let gOn=Math.sin(ld*Math.PI/2)*v.onG*fB,gOf=Math.cos(ld*Math.PI/2)*v.offG*fB;if(ld<.04)gOn=0;if(ld>.96)gOf=0;
    const o0=near1?0:gOn,o1=near1?gOn:0,f0=near1?0:gOf,f1=near1?gOf:0;this.shift(v,bi,o0,o1,f0,f1,0,0,snap);
    let ph=v.ph,inc=rpm/60*dop0*dt;const q=1/n,dinc=rpm/60*(dop-dop0)*dt*q,quiet=gl+gr+v.bl+v.br_<3e-3||(v.dead&&v.eg<=0);
    if(quiet){ph+=inc*n;if(ph>=REVS)ph-=REVS;v.ph=ph;v.g0=o0;v.g1=o1;v.g2=f0;v.g3=f1;v.g4=v.g5=0;v.bl=gl;v.br_=gr;return}
    const low=wG*v.eg>.002&&this.low(v,false,rpm,ld,wG*fx*v.eg,0,inc,dop,n),xg=this.xg,b0=this.bank[bi],b1=this.bank[bi+1],s0=b0.spr,s1=b1.spr,v0=b0.revs,v1=b1.revs;
    let ae=aE0,y1=v.y1,y2=v.y2,GL=v.bl,GR=v.br_;const dae=(aE-aE0)*q,dGL=(gl-GL)*q,dGR=(gr-GR)*q,xb=this.xb;
    if(low)for(let k=0;k<n;k++)xb[k]=xg[k];else for(let k=0;k<n;k++)xb[k]=0;
    const lay=(T,s,rv,g0,g1)=>{if(g0+g1<1e-4)return;let p=(ph>=rv?ph-rv:ph)*s,st=inc*s,G=g0;const dst=dinc*s,L=rv*s,dG=(g1-g0)*q;for(let k=0;k<n;k++){p+=st;st+=dst;if(p>=L)p-=L;const i=p|0,t=p-i,a=T[i+1];xb[k]+=(a+(T[i+2]-a)*t)*G;G+=dG}};
    lay(b0.on,s0,v0,v.g0,o0);lay(b1.on,s1,v1,v.g1,o1);lay(b0.off,s0,v0,v.g2,f0);lay(b1.off,s1,v1,v.g3,f1);
    for(let k=0;k<n;k++){y1+=(xb[k]-y1)*ae;y2+=(y1-y2)*(ae+(1-ae)*.55);ae+=dae;const j=(bp+k)&1023;BL[j]+=y2*GL;BR[j]+=y2*GR;GL+=dGL;GR+=dGR}
    ph+=inc*n+dinc*n*(n-1)/2;if(ph>=REVS)ph-=REVS;v.ph=ph;v.y1=y1;v.y2=y2;v.g0=o0;v.g1=o1;v.g2=f0;v.g3=f1;v.g4=v.g5=0;v.bl=gl;v.br_=gr;
    v.th=v.cr=0;v.sn=0;v.cn=0;v.drag=v.gDr=0}                                     // knocks out there are lost in the noise
  revs(v,h){ // engine speed follower, critically damped at 40 rad/s. A retired engine runs down and stops.
    if(v.dead){v.tr=1500;v.tl=0;v.vr+=((1500-v.rpm)*9-v.vr*6)*h;v.eg=v.rpm>3600?v.eg:Math.max(0,v.eg-h*.8)}else{v.vr+=((v.tr-v.rpm)*1600-v.vr*80)*h;v.eg=Math.min(1,v.eg+h*2)}
    v.rpm=cl(v.rpm+v.vr*h,CARS?1000:1500,16500);v.load+=(v.tl-v.load)*Math.min(1,h*(v.tl>v.load?45:28))}
  wander(v,h){ // no two clutches or carburettors agree at low revs, so a grid of karts never locks into one note
    v.wt-=h;if(v.wt<=0){v.wt=.05+this.R()*.12;v.wn=(this.R()-.5)*(CARS?.004:.007+.085*(1-sm((v.rpm-3200)/6000)))}v.wo+=((v.wn||0)-v.wo)*Math.min(1,h*14);
    return CARS?v.rpm*(1+v.wo):v.rpm*(1+v.wo)*(1+v.rof*sm((v.rpm-2500)/3000)*(1-sm((v.rpm-8600)/1400)))}
  dist(S,v,r,tv){ // broadcast microphones sit closer than the long lens; far karts that are not the subject sink into the circuit
    const re=tv?1.2+r*.5/(1+r/95):r+1.6,f=v.i===S.foc;let g=3.4/(re+2.0);if(!tv&&re>40)g*=Math.sqrt(40/re);if(f)g*=tv?1.45:1.15;else if(tv&&r>45)g/=Math.sqrt(1+((r-45)/95)**2);return g}
  shift(v,bi,o0,o1,f0,f1,i0,i1,snap){ // the shared bank keeps its gain when the pair moves up or down
    if(v.pi===bi)return;if(bi===v.pi+1){v.g0=v.g1;v.g2=v.g3;v.g4=v.g5;v.g1=v.g3=v.g5=0}else if(bi===v.pi-1){v.g1=v.g0;v.g3=v.g2;v.g5=v.g4;v.g0=v.g2=v.g4=0}else if(v.pi<0||snap){v.g0=o0;v.g1=o1;v.g2=f0;v.g3=f1;v.g4=i0;v.g5=i1}v.pi=bi}
  voice(S,v,own,rx,ry,rz,L,R,SL,SR,n,h,ex,xb,kv,kp){
    const c=S.c,sr=this.sr,dt=this.dt,nz=this.nz,snap=v.snap;v.snap=0;
    v.tx+=v.tvx*h*ex;v.ty+=v.tvy*h*ex;v.tz+=v.tvz*h*ex;
    v.vx+=(v.tx-v.x)*kp+(v.tvx-v.vx)*kv;v.vy+=(v.ty-v.y)*kp+(v.tvy-v.vy)*kv;v.vz+=(v.tz-v.z)*kp+(v.tvz-v.vz)*kv;v.x+=v.vx*h;v.y+=v.vy*h;v.z+=v.vz*h;
    this.revs(v,h);v.fw+=cl((own?1:v.full)-v.fw,-h*8,h*8);
    v.det+=cl(v.want-v.det,-h*9,h*9);const det=v.det>.002;
    // --- geometry. The engine sits to the driver's right, just ahead of the rear axle.
    const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),ox=-.42,oz=.05;
    const dx=v.x+cy*ox+sy*oz-c.x,dy=v.y+.32-c.y,dz=v.z-sy*ox+cy*oz-c.z,r=Math.max(.35,Math.hypot(dx,dy,dz)),ix=dx/r,iy=dy/r,iz=dz/r;v.r=r;
    // exact moving-source, moving-listener doppler from the smoothed velocities
    let vs=v.vx*ix+v.vy*iy+v.vz*iz,vl=c.vx*ix+c.vy*iy+c.vz*iz;vs=cl(vs,-45,45);vl=cl(vl,-45,45);if(own)vs=vl=0;
    const dop=(C+vl)/(C+vs),dop0=snap?dop:v.dop;v.dop=dop;
    // --- level
    const tv=S.mode===0||S.mode===4,ra=tv?Math.min(r,(1.2+r*.5/(1+r/95))*1.8):r;let g=own?.46:this.dist(S,v,r,tv);const gFull=g;g*=v.fw;
    const back=-(sy*-ix+cy*-iz);                                        // 1 = listener directly behind
    const fx=own?.55:1+.34*back,intk=own?(S.mode===3?1.25:1.35):.34*(1-.55*back);
    const airF=own?(S.mode===3?1500:5200):cl((4200+4200*(back+1)*v.br)*1/(1+ra/170)+1500*(back+1),900,16000),aE=1-Math.exp(-TAU*airF*dt);
    if(snap)v.aE=aE;const aE0=v.aE;v.aE=aE;
    // --- stereo: level, time and head-shadow differences
    const near=Math.min(1,r/3),side=cl(ix*rx+iy*ry+iz*rz,-1,1)*mix(.45,1,near),front=ix*c.fx+iy*c.fy+iz*c.fz;
    const pan=side*.80,a=(pan+1)*Math.PI/4;let gl=Math.cos(a)*g*1.3,gr=Math.sin(a)*g*1.3;const bed=v.fw<1||v.bl+v.br_>1e-6,bl=gFull*(1-v.fw)*Math.cos(a)*1.3,br=gFull*(1-v.fw)*Math.sin(a)*1.3;if(snap){v.bl=bl;v.br_=br}
    const itd=det?side*.00062*sr*v.det:0,dl=1+(itd>0?itd:0),dr=1+(itd<0?-itd:0);
    const shL=1-Math.exp(-TAU*cl(15000*(1-.72*Math.max(0,side))*(front<0?1+.38*front:1),1500,20000)*dt),shR=1-Math.exp(-TAU*cl(15000*(1-.72*Math.max(0,-side))*(front<0?1+.38*front:1),1500,20000)*dt);
    // ground reflection (image source below the asphalt) and slap off the grandstand
    let gg=0,dg=v.dg||2,gwl=0,gwr=0,dw=v.dw;
    if(det&&!own){const hl=Math.max(.15,c.h),hs=.32,rh2=Math.max(.01,r*r-(hl-hs)**2);dg=(Math.sqrt(rh2+(hl+hs)**2)-r)/C*sr+1;gg=.52*v.det;
      const T=this.stand;if(this.hasStand){const zw=T[1]-1.5,za=v.z-zw,zc=c.z-zw;if(za>0&&zc>0){const zi=2*zw-v.z,rw=Math.hypot(v.x-c.x,dy,zi-c.z),xs=v.x+(c.x-v.x)*za/(za+zc),edge=sm((T[2]/2+3-Math.abs(xs-T[0]))/6),d=(rw-r)/C*sr;
        if(d<RL-300){dw=d+1;const w=.42*edge*v.det*Math.min(1,r/rw*1.15),ws=cl(((v.x-c.x)*rx+(zi-c.z)*rz)/rw,-1,1)*.7,b=(ws+1)*Math.PI/4;gwl=Math.cos(b)*w*g;gwr=Math.sin(b)*w*g}}}}
    if(snap){v.gl=gl;v.gr=gr;if(v.late)v.gl=v.gr=v.late=0;v.dl=dl;v.dr=dr;v.dg=dg;v.dw=dw;v.gg=gg;v.gwl=gwl;v.gwr=gwr;v.gs=0}
    if(Math.abs(dw-v.dw)>40)gwl=gwr=0,dw=Math.abs(v.gwl)+Math.abs(v.gwr)<1e-4?dw:v.dw; // far jump: fade first, then move
    const gs=own?.03:.16*Math.sqrt(g)*(tv?1:.8)*Math.min(1,.35+r/40)*.55;
    const loudest=Math.max(gl,gr,v.gl,v.gr);
    // --- engine banks
    const nb=this.nb;let on0=0,on1=0,of0=0,of1=0,in0=0,in1=0,b0=null,b1=null;
    const rpm=this.wander(v,h),hi=CARS?1:sm((v.rpm-7900)/1700),wB=Math.sin(hi*Math.PI/2),wG=Math.cos(hi*Math.PI/2),X=cl(Math.log(rpm*v.tune/RPM0)/STEP,I0,nb-1.001),bi=Math.floor(X),fr=sm((X-bi-.2)/.6);
    b0=this.bank[bi];b1=this.bank[bi+1];
    const ld=sm(v.load),gOn=Math.sin(ld*Math.PI/2)*v.onG,gOf=Math.cos(ld*Math.PI/2)*v.offG,gIn=(.25+.75*ld)*intk*v.inG*(det?1:0)*(own?1:v.det);
    const t0=Math.cos(fr*Math.PI/2),t1=Math.sin(fr*Math.PI/2),coh=1/Math.max(.7071,(t0+t1)*.5+.35); // partly coherent blend
    const fB=fx*wB*v.eg;on0=gOn*t0*coh*fB;on1=gOn*t1*coh*fB;of0=gOf*t0*fB;of1=gOf*t1*fB;in0=gIn*t0*wB*v.eg;in1=gIn*t1*wB*v.eg;
    this.shift(v,bi,on0,on1,of0,of1,in0,in1,snap);
    const q=1/n;let G0=v.g0,G1=v.g1,G2=v.g2,G3=v.g3,G4=v.g4,G5=v.g5;const D0=(on0-G0)*q,D1=(on1-G1)*q,D2=(of0-G2)*q,D3=(of1-G3)*q,D4=(in0-G4)*q,D5=(in1-G5)*q;
    let ph=v.ph,inc=rpm/60*dop0*dt;const dinc=rpm/60*(dop-dop0)*dt*q;
    const s0=b0.spr,s1=b1.spr,A0=b0.on,A1=b1.on,B0=b0.off,B1=b1.off,C0=b0.inn,C1=b1.inn,doOn=on0+on1+G0+G1>1e-3,doOf=of0+of1+G2+G3>1e-3,doIn=in0+in1+G4+G5>1e-4,v0=b0.revs,v1=b1.revs,u0=on0+G0+of0+G2+in0+G4>1e-4,u1=on1+G1+of1+G3+in1+G5>1e-4;
    const low=wG*v.eg>.002&&this.low(v,own,rpm,ld,wG*fx*v.eg,wG*v.eg*intk*v.inG*(own?1:v.det),inc,dop,n);
    const xg=this.xg,bk=doOn||doOf||doIn;let y1=v.y1,y2=v.y2,ae=aE0;const dae=(aE-aE0)*q;const aA=1-Math.exp(-TAU*cl(17000/(1+ra/140),1800,18000)*dt);let hy=v.wl;
    if(!bk){ph+=inc*n+dinc*n*(n-1)/2;if(ph>=REVS)ph-=REVS;for(let k=0;k<n;k++){const x=low?xg[k]:0;y1+=(x-y1)*ae;y2+=(y1-y2)*(ae+(1-ae)*.55);ae+=dae;xb[k]=y2}}
    else for(let k=0;k<n;k++){
      ph+=inc;inc+=dinc;if(ph>=REVS)ph-=REVS;
      let x=low?xg[k]:0,z=0;                                          // 4-point Hermite reads; a bank with no gain is not touched
      if(u0){let p=(ph>=v0?ph-v0:ph)*s0,i=p|0,t=p-i;const a0=t*(-.5+t*(1-.5*t)),a1=1+t*t*(-2.5+1.5*t),a2=t*(.5+t*(2-1.5*t)),a3=t*t*(-.5+.5*t);
        if(doOn)x+=(A0[i]*a0+A0[i+1]*a1+A0[i+2]*a2+A0[i+3]*a3)*G0;if(doOf)x+=(B0[i]*a0+B0[i+1]*a1+B0[i+2]*a2+B0[i+3]*a3)*G2;
        if(doIn){i=(ph%64)*s0|0;z+=(C0[i]*a0+C0[i+1]*a1+C0[i+2]*a2+C0[i+3]*a3)*G4}}
      if(u1){let p=(ph>=v1?ph-v1:ph)*s1,i=p|0,t=p-i;const a0=t*(-.5+t*(1-.5*t)),a1=1+t*t*(-2.5+1.5*t),a2=t*(.5+t*(2-1.5*t)),a3=t*t*(-.5+.5*t);
        if(doOn)x+=(A1[i]*a0+A1[i+1]*a1+A1[i+2]*a2+A1[i+3]*a3)*G1;if(doOf)x+=(B1[i]*a0+B1[i+1]*a1+B1[i+2]*a2+B1[i+3]*a3)*G3;
        if(doIn){i=(ph%64)*s1|0;z+=(C1[i]*a0+C1[i+1]*a1+C1[i+2]*a2+C1[i+3]*a3)*G5}}
      y1+=(x-y1)*ae;y2+=(y1-y2)*(ae+(1-ae)*.55);ae+=dae;const y=y2+z;
      G0+=D0;G1+=D1;G2+=D2;G3+=D3;G4+=D4;G5+=D5;xb[k]=y}
    v.ph=ph;v.y1=y1;v.y2=y2;v.g0=on0;v.g1=on1;v.g2=of0;v.g3=of1;v.g4=in0;v.g5=in1;
    if(own){ // through the seat and frame: a boxy resonance added to the engine
      const w0=TAU*(S.mode===3?210:290)*dt,rr=Math.exp(-w0/2/1.1),ca=2*rr*Math.cos(w0),cb=-rr*rr,gg0=(1-rr)*2*Math.sin(w0)*(S.mode===3?3:1.6);let f1=v.fr1,f2=v.fr2;for(let k=0;k<n;k++){const y=xb[k]*gg0+ca*f1+cb*f2;f2=f1;f1=y;xb[k]=xb[k]*(S.mode===3?.62:.85)+y}v.fr1=f1;v.fr2=f2}
    if(low)for(let k=0;k<n;k++)xb[k]+=this.xi[k];
    if(bed){let A=v.bl,B=v.br_;const dA=(bl-A)*q,dB=(br-B)*q,X=S.bL,Y=S.bR,b0_=S.bp;for(let k=0;k<n;k++){const j=(b0_+k)&1023;X[j]+=xb[k]*A;Y[j]+=xb[k]*B;A+=dA;B+=dB}v.bl=bl;v.br_=br}
    if(det||v.th>.001||v.cr>.001||v.rub>.001||v.sn>.001||v.cn>0)this.body(S,v,own,xb,n,h);
    // --- into the delay line, out through the ears
    const ring=v.ring;let w=v.w,e1=v.ear1,e2=v.ear2,gy=v.gy,wL=v.wlp||0;
    let GL=v.gl,GR=v.gr,DL=v.dl,DR=v.dr,GG=v.gg,DG=v.dg,DW=v.dw,WL=v.gwl,WR=v.gwr,GS=v.gs;const dGL=(gl-GL)*q,dGR=(gr-GR)*q,dDL=(dl-DL)*q,dDR=(dr-DR)*q,dGG=(gg-GG)*q,dDG=(dg-DG)*q,dDW=(dw-DW)*q,dWL=(gwl-WL)*q,dWR=(gwr-WR)*q,dGS=(gs-GS)*q;
    const wall=WL+WR+gwl+gwr>1e-5,grd=GG+gg>1e-5;
    for(let k=0;k<n;k++){
      hy+=(xb[k]-hy)*aA;const x=hy;ring[w]=x;
      let l,rr;
      if(det){let d=DL,i=d|0,t=d-i,a=ring[(w-i)&RM],b=ring[(w-i-1)&RM];l=a+(b-a)*t;d=DR;i=d|0;t=d-i;a=ring[(w-i)&RM];b=ring[(w-i-1)&RM];rr=a+(b-a)*t;
        if(grd){d=DG;i=d|0;t=d-i;a=ring[(w-i)&RM];b=ring[(w-i-1)&RM];gy+=(a+(b-a)*t-gy)*.42;l+=gy*GG;rr+=gy*GG;GG+=dGG;DG+=dDG}
        DL+=dDL;DR+=dDR}
      else l=rr=ring[(w-1)&RM];
      e1+=(l-e1)*shL;e2+=(rr-e2)*shR;let ol=e1*GL,or=e2*GR;
      if(wall){let d=DW,i=d|0,t=d-i,a=ring[(w-i)&RM],b=ring[(w-i-1)&RM];wL+=(a+(b-a)*t-wL)*.33;ol+=wL*WL;or+=wL*WR;WL+=dWL;WR+=dWR;DW+=dDW}
      L[k]+=ol;R[k]+=or;const s=x*GS;SL[k]+=s*(1-.5*side);SR[k]+=s*(1+.5*side);GS+=dGS;GL+=dGL;GR+=dGR;w=(w+1)&RM}
    v.w=w;v.wl=hy;v.ear1=e1;v.ear2=e2;v.gy=gy;v.wlp=wL;v.gl=gl;v.gr=gr;v.dl=dl;v.dr=dr;v.dg=dg;v.gg=gg;v.dw=dw;v.gwl=gwl;v.gwr=gwr;v.gs=gs;
  }
  // Below the pipe: every revolution decides for itself whether it lights, how hard and when. xg = exhaust, xi = intake and rattle.
  low(v,own,rpm,ld,g,gi,inc,dop,n){
    const xg=this.xg,xi=this.xi||(this.xi=new Float32Array(512)),R=this.R,sr=this.sr,nz=this.nz,rps=rpm/60;for(let k=0;k<n;k++)xg[k]=xi[k]=0;
    const p0=v.ph%1,p1=p0+inc*n;let hit=-1;
    for(let tn=1;tn<=p1;tn++){hit=Math.min(n-1,((tn-p0)/inc)|0);
      const s=sm((rpm-3000)/6500),lv=.25*mix(mix(.27,.46,s),mix(.52,1.12,s),ld)*Math.sqrt(48000/rps);let kind,a;
      if(ld>.42){const miss=.17*(1-sm((rpm-4500)/4200));if(R()<miss){kind=2;a=.55}else{kind=0;a=.78+R()*.42}}
      else{v.pur+=(.30+.55*ld+.10*s)*(.55+.9*R());if(v.pur>.74+R()*.34){kind=R()<.30+ld?0:1;a=1.05+R()*.75;v.pur=R()*.18}else{kind=2;a=.38+R()*.25}}
      const S=(gi>.004?this.gr:this.gs)[kind],i=v.gn=(v.gn+1)%5;v.gb[i]=S[(R()*S.length)|0];v.gq[i]=v.gt1*dop*(1+(R()-.5)*mix(.05,.02,s))*48000/sr;
      v.gp[i]=-(hit+R()*mix(mix(.13,.06,s),mix(.05,.014,s),ld)/rps*sr)*v.gq[i];v.ga[i]=a*lv*g*mix(v.offG,v.onG,ld);
      v.kq=(.35+.65*R())*(R()<.8?1:0);if(R()<.5)v.tkb=R()*.8}
    for(let i=0;i<5;i++){const B=v.gb[i];if(!B)continue;const q=v.gq[i],a=v.ga[i];const p0=v.gp[i];let k0=p0<0?Math.ceil(-p0/q):0,k1=Math.ceil((B.length-4-p0)/q);v.gp[i]=p0+q*n;if(k0>=n)continue;if(k1<=n)v.gb[i]=null;else k1=n;
      let p=p0+k0*q;for(let k=k0;k<k1;k++){const j=p|0,x=B[j+1];xg[k]+=(x+(B[j+2]-x)*(p-j))*a;p+=q}}
    if(gi>.004){ // reed and carburettor: a rasp of air once a turn; chain slack and dry clutch: dull ticks, never a ring
      let ph=p0,r1=v.r1,r2=v.r2,tk=v.tk,no=v.no,l3=v.tk2;const gr=gi*(.035+.30*ld)*(.6+.4*sm(rpm/8000)),gt=gi*(own?.26:.42)*(1-.6*sm((rpm-4000)/4500)),kd=Math.exp(-1/(.0017*sr)),kk=hit>=0?hit:-1;
      for(let k=0;k<n;k++){ph+=inc;if(ph>=1)ph-=1;const N=nz[no=(no+1)&65535];r1+=(N-r1)*.24;r2+=(r1-r2)*.055;let y=0;if(ph>.46){const u=(ph-.46)*1.852,e=u*(1-u)*4;y=(r1-r2)*e*e*gr*1.7}
        if(k===kk)tk=v.kq||0;if(v.tkb>0&&ph>.55&&ph<.55+inc*1.5){tk=Math.max(tk,v.tkb);v.tkb=0}
        if(tk>.002){l3+=(N-l3)*.38;y+=(l3-r2)*tk*gt;tk*=kd}xi[k]=y}
      v.r1=r1;v.r2=r2;v.tk=tk;v.tk2=l3;v.no=no}
    return true}
  // tyres, kerbs, grass, impacts of one kart, added to its mono signal
  body(S,v,own,xb,n,h){
    const sr=this.sr,dt=this.dt,nz=this.nz,R=this.R,wet=this.wet,sp=v.v,D=own?1:v.det,hh=S.mode===3&&own?.55:1,q=1/n;
    const kk=Math.min(1,h*26);v.sF+=(v.tF-v.sF)*kk;v.sR+=(v.tR-v.sR)*kk;v.kerb+=(v.tK-v.kerb)*Math.min(1,h*60);v.grass+=(v.tG-v.grass)*Math.min(1,h*30);v.lock+=(v.tLk-v.lock)*kk;v.rub+=(v.tRub-v.rub)*Math.min(1,h*(v.tRub>v.rub?70:22));if(v.sqk>0)v.sqk-=h;v.drag+=(v.tDrag-v.drag)*Math.min(1,h*9);
    if(v.cn>0&&(v.ct-=h)<=0){v.cn--;const e=v.ca*(.45+.55*R());v.sn=Math.max(v.sn,e*.7);v.cr=Math.max(v.cr,e*.55);v.ca*=v.cd;v.ct=v.cs*(.6+.9*R());if(v.cd<.9)v.cs*=1.22} // loose plastic settling; a chain jumping teeth
    const sl=Math.max(v.sF,v.sR),mv=sm(sp/6),V=sp/30,dry=1-wet;
    const gRoll=.05*V*V*D*hh,gScr=(.46*sm((sl-.10)/.6)*(1-.45*wet))*mv*D*hh,gSq=(.055*sm((sl-.55)/.45)*sm((sp-7)/8)+.085*v.lock+(v.sqk>0?.08:0))*(1-.88*wet)*mv*D*hh,gK=.42*v.kerb*mv*(.5+.5*V)*D,gG=.70*v.grass*mv*(.4+.6*V)*D,gW=.17*wet*V*Math.sqrt(V)*(1+sl)*D*hh,gDr=.50*v.drag*Math.sqrt(Math.min(1.2,V))*sm(sp/3)*(1-.35*wet)*D*hh,aDr=1-Math.exp(-TAU*(420+760*cl(V,0,1))*dt),sD=Math.exp(-1/(.0013*sr));
    const f0=mix(300,640,cl(V,0,1))*(1+.25*v.sR),wS=2*Math.sin(Math.PI*f0*dt),dS=.55,wR=2*Math.sin(Math.PI*980*dt);
    v.sqn+=((R()-.5)*160-v.sqn)*.12;const sqf=(v.lock>.4?690:860+260*sl+7*sp)*(1+.03*Math.sin(v.i*7))+v.sqn;
    const kf=Math.max(4,sp/.34)*dt;                                     // serrated kerb: one bump every 34 cm
    let a=v.gRoll,b=v.gScr,c=v.gSq,d=v.gK,e=v.gG,f=v.gW;const da=(gRoll-a)*q,db=(gScr-b)*q,dc=(gSq-c)*q,dd=(gK-d)*q,de=(gG-e)*q,df=(gW-f)*q;
    let no=v.no,b1=v.b1,b2=v.b2,c1=v.c1,c2=v.c2,nl=v.nl,nl2=v.nl2,sq=v.sq,kp=v.kp,k1=v.k1,k2=v.k2,F=v.sqf,dF=(sqf-F)*q,rgh=v.rgh||0,ge=v.ge,d1=v.d1,th=v.th,tp=v.thp,cr=v.cr,f1=v.f1,f2=v.f2,f3=v.f3,f4=v.f4,f5=v.f5||0,ru=v.ru,rj=v.rj||1,ra=v.rua,sn=v.sn,G=v.gDr,dra=v.dra,p1=v.p1||0,p2=v.p2||0;const dGr=(gDr-G)*q;
    const wk=TAU*88*dt,rk=Math.exp(-1/(.009*sr)),ck=2*rk*Math.cos(wk),ek=-rk*rk,tD=Math.exp(-1/(.036*sr)),cD=Math.exp(-1/(.0085*sr)),ru0=dt*(28+16*Math.min(5,v.rubV)),rb=v.rub,gD=Math.exp(-1/(.004*sr)),gp=v.grass*(6+sp*5)*dt;
    for(let k=0;k<n;k++){
      const N=nz[no=(no+1)&65535],N2=nz[(no*7+13)&65535];nl+=(N-nl)*.16;nl2+=(nl-nl2)*.012;rgh+=(N2-rgh)*.006;
      let y=(nl-nl2)*a*1.6;
      if(b+c>1e-5){ // scrub: rubber grabbing and letting go; squeal: the same at a pitch
        const st=1+rgh*9;b1+=wS*b2;const hs=N*st-b1-dS*b2;b2+=wS*hs;y+=b2*b*.95;
        F+=dF;sq+=F*(1+rgh*1.1)*dt;if(sq>=1)sq-=1;const P=sq*2048,i=P|0,i2=(i*2)&2047,i3=(i*3)&2047;const tone=TAB[i]+.5*TAB[i2]+.28*TAB[i3];y+=tone*c*Math.max(0,.55+rgh*7)+(nl-nl2)*c*1.2}
      if(d>1e-5){kp+=kf;let im=0;if(kp>=1){kp-=1;im=.55+.45*N2;cr=Math.max(cr,im*d*.42)}const o=im+ck*k1+ek*k2;k2=k1;k1=o;y+=o*d*.013+nl*d*1.5*(kp<.35?1:.2)}
      if(e>1e-5){if(nz[(no*3+5)&65535]*.5+.5<gp)ge=1;ge*=gD;d1+=(N-d1)*.05;y+=d1*e*1.5+(N-nl)*ge*e*.55}
      if(f>1e-5)y+=(N-nl)*f*.85+nl*f*.7;
      if(th>1e-3||cr>1e-3||rb>1e-3){ // plastic bodywork: a dead thud, a hollow knock, then the panels dragging on each other
        f5+=(N-f5)*.27;f1+=(f5-f1)*.27;f2+=(f1-f2)*.040;f3+=(N2-f3)*.10;f4+=(f3-f4)*.030;               // f1-f2: 0.3-3 kHz friction, f3-f4: 0.25-0.8 kHz hollow
        if(th>1e-3){tp+=(96+95*th)*dt;y+=TAB[((tp-Math.floor(tp))*2048)|0]*th*1.0*Math.min(1,tp*9)+f4*th*10;th*=tD}
        if(cr>1e-3){y+=(f3-f4)*cr*2.1+(f1-f2)*cr*.4;cr*=cD}
        if(rb>1e-3){ru+=ru0*rj;if(ru>=1){ru-=1;rj=.55+R()*1.1;ra=.25+R()*.95}const u=1-ru,e=.22+ra*u*u*1.35;y+=((f1-f2)*1.45+(f3-f4)*2.5)*e*rb}}
      if(sn>1e-3){y+=(N*.30+nl*2.6-nl2*3)*sn*1.15;sn*=sD}                                       // the snap itself: a very short dry burst
      if(G>1e-5||gDr>1e-5){p1+=(N-p1)*aDr;p2+=(p1-p2)*.035;dra+=(Math.abs(N2)*2-dra)*.011;y+=(p1-p2)*G*dra*dra;G+=dGr}  // nose on the asphalt: soft, uneven, follows speed
      a+=da;b+=db;c+=dc;d+=dd;e+=de;f+=df;xb[k]+=y}
    v.no=no;v.b1=b1;v.b2=b2;v.nl=nl;v.nl2=nl2;v.sq=sq;v.kp=kp;v.k1=k1;v.k2=k2;v.sqf=sqf;v.rgh=rgh;v.ge=ge;v.d1=d1;v.th=th<1e-4?0:th;v.thp=tp;v.cr=cr<1e-4?0:cr;v.f1=f1;v.f2=f2;v.f3=f3;v.f4=f4;v.f5=f5;v.sn=sn<1e-3?0:sn;v.gDr=gDr;v.dra=dra;v.p1=p1;v.p2=p2;v.ru=ru;v.rj=rj;v.rua=ra;v.gRoll=gRoll;v.gScr=gScr;v.gSq=gSq;v.gK=gK;v.gG=gG;v.gW=gW;
  }
  // ---- podium: crowd up, engines off, and a few one-shots on the stage
  stage(m){const c=m.c,p=m.p|0,F=this.fx,clap=(a,d)=>{if(a>=this.ch||this.chT<=0)this.ch=a;this.chT=Math.max(this.chT,d)},add=(k,at,o)=>F.length<40&&F.push({k,n:-Math.round(at*this.sr),e:1,p:0,l:.7,r:.7,...o});
    if(c==='start'){this.mute=1;this.cerT=1;F.length=0}
    else if(c==='clear'){this.mute=this.cerT=0;F.length=0;this.ch=0}
    else if(c==='end'){this.cerT=0;this.ch=0;this.chT=0}
    else if(!this.cerT)return;
    else if(c==='applause')clap(.38+.52*m.a,1.6+1.2*m.a);
    else if(c==='step')clap(p===1?.55:.32,.8);
    else if(c==='handover')clap(p===1?.36:.27,.9);
    else if(c==='trophy'){clap(p===1?.85:.45,p===1?2.2:1.2);
      if(p===1){[[0,392],[.12,523.25],[.24,659.26],[.40,783.99],[.40,523.25],[.40,261.63]].forEach(([t,f],i)=>add('note',t,{f,a:i>3?.055:.075,l:i&1?.62:.78,r:i&1?.78:.62}));add('drum',0,{a:.10});add('drum',.40,{a:.17})}} // wooden mallets and a soft drum
    else if(c==='confetti'){add('bang',0,{a:.42,l:.95,r:.30});add('bang',.13,{a:.42,l:.30,r:.95});add('rustle',.18,{a:.05,d:4})}
    else if(c==='spray'){add('pop',0,{a:.30,l:.62,r:.78});add('pop',.31,{a:.24,l:.85,r:.5});add('pop',.52,{a:.26,l:.5,r:.85});add('fizz',.04,{a:.075,d:4})}}
  shots(L,R,SL,SR,n,on){
    const F=this.fx,nz=this.nz,sr=this.sr,dt=this.dt,G=on*Math.min(1,this.cer*1.15);let w=0;
    for(const x of F){let {n:k,p,e}=x;const f=x.f,a=x.a*G,y0=x.y||0;let y1=y0,y2=x.z||0,g=x.g??1;const o=(k*7+w*9001)>>>0,N=i=>nz[(o+i*5+(w<<9))&65535];let done=false;
      const d1=Math.exp(-dt/(x.k==='note'?.34:x.k==='drum'?.13:x.k==='bang'?.075:.022)),d2=Math.exp(-dt/.045),t0=.006*sr,D=(x.d||0)*sr;
      for(let i=0;i<n;i++,k++){if(k<0)continue;let y;
        if(x.k==='note'){p+=f*dt;if(p>=1)p-=1;e*=d1;g*=d2;const q=p*2048|0;y=(TAB[q]+TAB[(q*4)&2047]*.30*g+TAB[(q*2)&2047]*.12*e)*e*Math.min(1,k/60)}
        else if(x.k==='drum'){e*=d1;p+=(58+34*e)*dt;y=TAB[((p-(p|0))*2048)|0]*e*Math.min(1,k/90)}
        else if(x.k==='bang'){e*=d1;p+=(52+40*e)*dt;y1+=(N(i)-y1)*.11;y=(y1*2.6+TAB[((p-(p|0))*2048)|0]*.55)*e*Math.min(1,k/40)}
        else if(x.k==='pop'){e*=d1;p+=(190+260*e)*dt;y1+=(N(i)-y1)*.22;y=(TAB[((p-(p|0))*2048)|0]*.7+y1*1.5)*e*Math.min(1,k/24)}
        else{ // paper rustle / fizz: broadband noise with a flickering level
          if(k>=D){done=true;break}const b=N(i);y1+=(b-y1)*(x.k==='fizz'?.34:.26);if((k&511)===0)x.q=.35+this.R()*(x.k==='fizz'?.75:1.3);y2+=((x.q||.5)-y2)*.004;const u=k/D;y=(b-y1)*y2*Math.min(1,k/(.05*sr))*(x.k==='fizz'?(1-u)**.7:(1-u)*(1-u))*1.6}
        y*=a;L[i]+=y*x.l;R[i]+=y*x.r;const s=y*.35;SL[i]+=s;SR[i]+=s}
      x.n=k;x.p=p;x.e=e;x.y=y1;x.z=y2;x.g=g;if(done||(k>0&&e<1e-4))x.off=1;w++}
    for(let i=F.length-1;i>=0;i--)if(F[i].off||(this.cer<.002&&!this.cerT))F.splice(i,1)}
  ambience(L,R,SL,SR,n){
    const h=n*this.dt,dt=this.dt,S=this.A,c=S.c,nz=this.nz,Rn=this.R,on=this.on?Math.min(1,this.fade=(this.fade||0)+h*1.2):Math.max(0,this.fade=Math.max(0,(this.fade||0)-h*6)),q=1/n;if(this.fade>1)this.fade=1;
    this.idle=(this.idle||0)+h;this.cer=this.cerT?Math.min(1,this.cer+h*.9):Math.max(0,this.cer-h/1.4);if(this.fx.length)this.shots(L,R,SL,SR,n,on);
    if(!on&&!this.wg&&!this.crG)return;
    this.slp+=((this.idle>.6&&!this.cerT?0:1)-this.slp)*Math.min(1,h*2.2);   // behind a menu or while paused the whole place falls silent
    const slp=this.slp,mode=S.mode,ins=mode===3,cam=mode===2||ins,spd=Math.hypot(c.vx,c.vy,c.vz),V=Math.min(1.3,spd/30);
    // --- wind: soft outdoors, a buffeting roar at speed
    this.gustT-=h;if(this.gustT<=0){this.gustT=.12+Rn()*(cam?.25:1.2);this.gustA=.55+Rn()*.8}this.gust+=((this.gustA||1)-this.gust)*Math.min(1,h*(cam?9:1.4));
    const wind=on*slp*(.017+(ins?.115:cam?.085:mode===1?.05:.012)*V*V)*this.gust,wa=1-Math.exp(-TAU*(ins?330+500*V:cam?500+900*V:380)*dt),g0=this.wg,dg=(wind-g0)*q;
    // --- rain
    const rain=on*slp*this.wet*(ins?.020:.034),rg0=this.rg,drg=(rain-rg0)*q;
    let w1=this.w1,w2=this.w2,w3=this.w3,w4=this.w4,r1=this.r1,r2=this.r2,wn=this.wn;
    const muf=ins?.35:1;
    for(let i=0;i<n;i++){wn=(wn+1)&65535;const a=nz[wn],b=nz[(wn*5+9111)&65535],g=g0+dg*i,rr=rg0+drg*i;w1+=(a-w1)*wa;w2+=(w1-w2)*wa;w3+=(b-w3)*wa;w4+=(w3-w4)*wa;let l=w2*g*4.2,r=w4*g*4.2;
      if(rr>1e-5){r1+=(a-r1)*.22;r2+=(b-r2)*.22;l+=((a-r1)*.6+r1*.5)*rr;r+=((b-r2)*.6+r2*.5)*rr}
      L[i]+=l;R[i]+=r}
    this.w1=w1;this.w2=w2;this.w3=w3;this.w4=w4;this.r1=r1;this.r2=r2;this.wn=wn;this.wg=wind;this.rg=rain;
    // drops landing close by: on the camera cover, or ticking on the helmet
    if(this.wet>.05&&on&&slp>.5){const rate=(cam?70:26)*this.wet*h;for(const d of this.dr){if(d.e<.002&&Rn()<rate/10){d.e=(.3+Rn()*.7)*(cam?.05:.035);d.f=(ins?900:1700)+Rn()*(ins?1300:3200);const p=Rn();d.l=Math.sqrt(1-p);d.r=Math.sqrt(p);d.p=0}
        if(d.e>=.002){const k=Math.exp(-1/((ins?.006:.003)*this.sr));let e=d.e,p=d.p;for(let i=0;i<n;i++){p+=d.f*dt;const y=TAB[((p-Math.floor(p))*2048)|0]*e;L[i]+=y*d.l;R[i]+=y*d.r;e*=k}d.e=e;d.p=p}}}
    // --- crowd: two wide patches of the stand, two murmur loops, two cheer loops
    if(this.mur[1]||this.chr[0]){
      this.chT-=h;const ct=this.chT>0?this.ch:0;this.chL=(this.chL||0)+(ct-(this.chL||0))*Math.min(1,h*(ct>(this.chL||0)?4.5:.75));if(this.chT<=0)this.ch=0;
      let pl=.7,pr=.7,near=.12;
      if(this.hasStand){const dx=this.stand[0]-c.x,dy=this.stand[3]+3-c.y,dz=this.stand[1]-3-c.z,rx=c.fy*c.uz-c.fz*c.uy,rz=c.fx*c.uy-c.fy*c.ux,d=Math.hypot(dx,dy,dz)||1,rl=Math.hypot(rx,c.fz*c.ux-c.fx*c.uz,rz)||1,sd=(dx*rx+dz*rz)/d/rl;near=16/(16+Math.max(0,d-10));const w=.75*Math.min(1,d/40),a=(sd*w+1)*Math.PI/4;pl=Math.cos(a);pr=Math.sin(a)}
      near=Math.max(near,.10,.8*this.cer);const cz=this.cer,gm=on*slp*muf*.12*near*(1+1.2*this.excite*(1-cz))*(1+cz*(.9+2.6*(this.chL||0))),gc=on*muf*1.15*this.chL*Math.pow(near,.8);
      if(this.old&&this.xf>=this.xn-n)this.cs=1;
      const kk=Math.min(1,h*30);const tl=pl,tr=pr;this.cl=(this.cl??tl)+(tl-(this.cl??tl))*kk;this.cr=(this.cr??tr)+(tr-(this.cr??tr))*kk;const g0m=this.crG,g0c=this.chG,g1m=g0m+(gm-g0m)*kk,g1c=g0c+(gc-g0c)*kk;this.crG=g1m;this.chG=g1c;
      const lay=(B,i,ga,gb,l,r)=>{if(!B||ga+gb<1e-5)return;const D=B.d,st=B.fs/this.sr,N=B.len;let p=this.cp[i];for(let k=0;k<n;k++){const j=p|0,t=p-j,y=(D[j+1]+(D[j+2]-D[j+1])*t)*(ga+(gb-ga)*k*q);L[k]+=y*l;R[k]+=y*r;SL[k]+=y*l*.35;SR[k]+=y*r*.35;p+=st;if(p>=N)p-=N}this.cp[i]=p};
      const cL=this.cl,cR=this.cr;lay(this.mur[0],0,g0m,g1m,cL*1.15,cR*.55);lay(this.mur[1],1,g0m,g1m,cL*.55,cR*1.15);lay(this.chr[0],2,g0c,g1c,cL*1.15,cR*.6);lay(this.chr[1],3,g0c,g1c,cL*.6,cR*1.15)}
    // --- birds: now and then, only while a session runs and the circuit is quiet and dry. Never behind a menu, after the flag or while paused
    this.quiet+=((this.eng<.010&&!cam&&this.wet<.3&&on&&this.live&&this.idle<.6?1:0)-this.quiet)*Math.min(1,h*.9);this.bt-=h;
    if(this.bt<=0){if(this.quiet>.4){const p=Rn(),f=2600+Rn()*2600,k=2+Math.floor(Rn()*6),ty=Math.floor(Rn()*3);this.bird={k,f,ty,t:0,l:Math.sqrt(1-p),r:Math.sqrt(p),a:.006+Rn()*.010,d:ty===0?.09:ty===1?.16:.05,g:.05+Rn()*.09,p:0};this.bt=14+Rn()*32}else this.bt=4+Rn()*6}
    const B=this.bird;if(B){for(let i=0;i<n;i++){const per=B.d+B.g,m=Math.floor(B.t/per);if(m>=B.k){this.bird=null;break}const u=(B.t-m*per)/B.d;B.t+=dt;if(u<1){const f=B.f*(B.ty===0?1+.35*(1-u):B.ty===1?1+.16*Math.sin(u*TAU*2.5):1+.2*Math.sin(Math.PI*u)+(m&1)*.18);B.p+=f*dt;if(B.p>1)B.p-=1;const e=Math.sin(Math.PI*u),y=TAB[(B.p*2048)|0]*e*e*B.a*this.quiet*muf;L[i]+=y*B.l;R[i]+=y*B.r;SL[i]+=y*.8;SR[i]+=y*.8}}}
  }
}
const KF_=20,HD=24;
return{Core,build,NB,exhaust,sprOf,mkr};
}

// ------------------------------------------------------------------ hosts: worklet, worker, script processor
function workletMain(make){
  class P extends AudioWorkletProcessor{
    constructor(o){super();this.c=new (make((o&&o.processorOptions||{}).mode).Core)(sampleRate);this.k=0;this.port.onmessage=e=>{const m=e.data;if(m.k==='stat'){const A=this.c.A;this.port.postMessage({k:'stat',bad:this.c.bad,nb:this.c.nb,act:this.c.act,v:A.v.map(v=>[v.r,v.dop,v.det,v.rpm])})}else if(m.k==='end')this.dead=1;else this.c.msg(m)};this.port.postMessage({k:'up'})}
    process(_,o){const n=o[0][0].length;this.c.process(o[0][0],o[0][1],o[1][0],o[1][1],n);return!this.dead}}
  registerProcessor('kart-sound',P);
}
function workerMain(D){self.onmessage=()=>{const t0=performance.now();postMessage({k:'hi'});const it=D.build((k,i,d)=>postMessage({k,i,d},Array.isArray(d)?d.map(q=>q.buffer):d.on?[d.on.buffer,d.off.buffer,d.inn.buffer]:[d.d.buffer]));while(!it.next().done);postMessage({k:'done',ms:performance.now()-t0})}}

if(typeof AudioWorkletProcessor==='function'&&typeof registerProcessor==='function')workletMain(makeDSP);
else if(typeof WorkerGlobalScope==='function'&&self instanceof WorkerGlobalScope&&/^kart-sound-bank/.test(self.name))workerMain(makeDSP((/car(-\w+)?$/.exec(self.name)||[])[0]||/kz$/.test(self.name)));

// Banks are rendered once per page, starting as soon as the first Sound is created (or prepare() is called).
let BANK=null;const kzPage=()=>globalThis.VKR_CAR?globalThis.VKR_CLASS&&globalThis.VKR_CLASS!=='nat'?'car-'+globalThis.VKR_CLASS:'car':!!globalThis.VKR_KZ;   // set by main.js: this file imports nothing
function banks(){
  if(BANK)return BANK;const B=BANK={list:[],subs:new Set(),done:false,ms:0,via:'',mainMs:0};
  const got=m=>{if(m.k==='done'){B.done=true;B.ms=m.ms;return}B.list.push(m);B.subs.forEach(f=>f(m))};
  const slices=()=>{ // no worker allowed: render in 5 ms slices on the main thread
    if(B.via==='slices')return;B.via='slices';B.list.length=0;const D=makeDSP(kzPage()),t0=performance.now(),it=D.build((k,i,d)=>got({k,i,d}));
    const go=()=>{const t=performance.now();let r;do r=it.next();while(!r.done&&performance.now()-t<5);B.mainMs=Math.max(B.mainMs,performance.now()-t);if(r.done)got({k:'done',ms:performance.now()-t0});else setTimeout(go,7)};go()};
  const tryW=(make,next,name)=>{let w,ok=false;const fail=()=>{if(ok)return;ok=true;try{w&&w.terminate()}catch{}next()};
    try{w=make()}catch{return next()}
    const to=setTimeout(fail,6000);w.onerror=e=>{e.preventDefault&&e.preventDefault();clearTimeout(to);fail()};
    w.onmessage=e=>{if(e.data.k==='hi'){if(ok)return w.terminate();ok=true;clearTimeout(to);B.via=name;return}got(e.data);if(e.data.k==='done')w.terminate()};w.postMessage(0)};
  const viaBlob=()=>{const u=URL.createObjectURL(new Blob([`(${workerMain})((${makeDSP})(${JSON.stringify(kzPage())}))`],{type:'text/javascript'}));const w=new Worker(u,{name:'kart-sound-bank'});setTimeout(()=>URL.revokeObjectURL(u),20000);return w};
  const viaUrl=()=>new Worker(import.meta.url,{type:'module',name:'kart-sound-bank'+(/^car/.test(kzPage())?'-'+kzPage():kzPage()?'-kz':'')});
  if(Sound.force.worker==='slices')slices();else if(Sound.force.worker==='url')tryW(viaUrl,slices,'module worker');else tryW(viaBlob,()=>tryW(viaUrl,slices,'module worker'),'blob worker');
  return B;
}

const NONE={},chainOf=c=>c&&typeof c==='object'?chainOf(c.slip??c.slipping??0):typeof c==='string'?/slip/i.test(c)?1:0:c===true?1:num(c);
const BUS=.55,START='Lights out! And away we go!',WINS=['varga','brandt','mensah','ferrante','lindqvist','diallo','marchand','takeda','whitlock','reyes','keller','nair','odowd','novak'];
const norm=t=>String(t).normalize('NFD').replace(/[^a-zA-Z ]/g,'').toLowerCase().trim();
let CLIPS=null; // compressed bytes, fetched once
const clips=()=>CLIPS||(CLIPS=Promise.all(['start','win'].map(n=>fetch(new URL(`../a/voice_${n}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null))));
let VOICE;const pickVoice=S=>{if(VOICE)return VOICE;const L=(S.getVoices()||[]).filter(v=>/^en/i.test(v.lang)),score=v=>(/premium|enhanced|siri|natural/i.test(v.name)?40:0)+(/daniel|arthur|oliver|serena|google uk english male/i.test(v.name)?30:0)+(/en.gb/i.test(v.lang)?8:0)+(v.localService?4:0)-(/eloquence|compact|albert|bad news|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|good news|fred|junior|ralph/i.test(v.name)?60:0);return VOICE=L.sort((a,b)=>score(b)-score(a))[0]||null};
const cl=(x,a,b)=>x<a?a:x>b?b:x,num=(x,d=0)=>Number.isFinite(x)?x:d;
const MODE={tv:0,chase:1,onboard:2,helmet:3,heli:4};

export class Sound{
  static force={worker:'',host:''};                 // tests can force a fallback
  constructor(){this.on=true;this.vol=1;this.ctx=null;this.ready=null;this.post=null;this.host='';this.race=null;this.ei=0;this.pp=null;this.cam=null;this.ms=0;this.testTime=null;this.wh=[];this.line=null;this.bk=banks();clips();try{const S=globalThis.speechSynthesis;S?.getVoices();S?.addEventListener?.('voiceschanged',()=>{VOICE=undefined},{once:true})}catch{}}
  // Call from a click. Resolves when the audio path is up (engines fade in once the banks are rendered).
  start(ctx){
    if(this.ready){this.ctx.resume?.().catch(()=>{});return this.ready}
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!ctx&&!AC)return this.ready=Promise.resolve(false);
    const c=this.ctx=ctx||new AC({latencyHint:'interactive'});
    if(!ctx){c.resume?.().catch(()=>{});this._vis=()=>{if(document.visibilityState==='hidden')c.suspend().catch(()=>{});else if(this.on)c.resume().catch(()=>{})};document.addEventListener('visibilitychange',this._vis);addEventListener('pointerdown',this._vis)}
    return this.ready=this._graph(c).then(()=>true).catch(e=>{console.warn('sound off:',e);return false})}
  async _graph(c){
    const N=(this.nodes=[]),k=(n,p={})=>{for(const q in p)n[q].value!==undefined?n[q].value=p[q]:n[q]=p[q];N.push(n);return n};
    let dry,send;const host=Sound.force.host;
    if(host!=='script'&&c.audioWorklet&&typeof AudioWorkletNode==='function'){
      const urls=[()=>import.meta.url,()=>URL.createObjectURL(new Blob([`(${workletMain})(${makeDSP})`],{type:'text/javascript'}))];if(host==='blob')urls.shift();
      for(const u of urls){try{await c.audioWorklet.addModule(u());const w=new AudioWorkletNode(c,'kart-sound',{numberOfInputs:0,numberOfOutputs:2,outputChannelCount:[2,2],processorOptions:{mode:kzPage()}});
          w.port.onmessage=e=>{if(e.data.k==='stat')this.onstat?.(e.data)};w.onprocessorerror=e=>console.warn('sound processor stopped',e.message||'');N.push(w);this.node=w;this.post=(m,t)=>w.port.postMessage(m,t||[]);this.host='worklet';
          dry=[w,0];send=[w,1];break}catch(e){this.werr=String(e)}}}
    if(!dry){ // same DSP on the main thread
      const D=makeDSP(kzPage()),core=this.core=new D.Core(c.sampleRate),B=2048,p=c.createScriptProcessor(B,0,4),t=[0,1,2,3].map(()=>new Float32Array(128));
      p.onaudioprocess=e=>{const o=[0,1,2,3].map(i=>e.outputBuffer.getChannelData(i));for(let i=0;i<B;i+=128){core.process(t[0],t[1],t[2],t[3],128);for(let j=0;j<4;j++)o[j].set(t[j],i)}};
      const sp=k(c.createChannelSplitter(4)),m1=k(c.createChannelMerger(2)),m2=k(c.createChannelMerger(2));p.connect(sp);sp.connect(m1,0,0);sp.connect(m1,1,1);sp.connect(m2,2,0);sp.connect(m2,3,1);N.push(p);this.node=p;this.post=m=>core.msg(m);this.host='script';dry=[m1,0];send=[m2,0]}
    // outdoor space: sparse early slaps from barriers and trees, then a thin dark tail
    const sr=c.sampleRate,L=Math.floor(1.0*sr),ir=c.createBuffer(2,L,sr);let s=9;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=Math.floor(.03*sr);i<L;i++){const t=i/sr,a=.62*Math.exp(-t*30);lp+=((R()*2-1)-lp)*(.10+a);d[i]=lp*(Math.exp(-t*5.2)*.55)*(1-Math.exp(-(t-.03)*26))}
      for(let e=0;e<16;e++){const t=.022+R()*R()*.36,i0=Math.floor(t*sr),g=(R()<.5?-1:1)*.9*Math.exp(-t*6.5),w=3+Math.floor(t*50);for(let j=0;j<w*2;j++)if(i0+j<L)d[i0+j]+=g/w*Math.sin(Math.PI*(j+.5)/(w*2))}
      let E=0;for(let i=0;i<L;i++)E+=d[i]*d[i];E=1/Math.sqrt(E);for(let i=0;i<L;i++)d[i]*=E*Math.min(1,(L-i)/2000)}
    const cv=c.createConvolver();cv.normalize=false;cv.buffer=ir;N.push(cv);
    const bus=this.bus=k(c.createGain(),{gain:BUS}),low=k(c.createBiquadFilter(),{type:'highpass',frequency:34,Q:.7}),air=k(c.createBiquadFilter(),{type:'peaking',frequency:2900,Q:.6,gain:3.5});
    const glue=k(c.createDynamicsCompressor(),{threshold:-21,knee:14,ratio:2.6,attack:.012,release:.22}),lim=k(c.createDynamicsCompressor(),{threshold:-5,knee:3,ratio:20,attack:.001,release:.09});
    const trim=k(c.createGain(),{gain:Sound.LEVEL}),clip=c.createWaveShaper(),cu=new Float32Array(4097);for(let i=0;i<4097;i++){const x=(i-2048)/2048*2,a=Math.abs(x);cu[i]=Math.sign(x)*(a<.75?a:.75+.21*Math.tanh((a-.75)/.21))}clip.curve=cu;const pre=k(c.createGain(),{gain:.5});N.push(clip);
    const out=this.out=k(c.createGain(),{gain:this.on?this.vol*this.vol:0});
    dry[0].connect(bus,dry[1]);send[0].connect(cv,send[1]);cv.connect(bus);bus.connect(low);low.connect(air);air.connect(glue);glue.connect(lim);lim.connect(trim);trim.connect(pre);this.vbus=trim;clips().then(async b=>{const d=await Promise.all(b.map(x=>x?c.decodeAudioData(x.slice(0)).catch(()=>null):null));this.clips={start:d[0],win:d[1]};this.clipsReady=true});pre.connect(clip);clip.connect(out);out.connect(c.destination);
    // banks: hand over what exists, then the rest as it arrives. They are copied, so a second Sound can reuse them.
    for(const m of this.bk.list)this.post(m);this.bk.subs.add(this._sub=m=>this.post(m));this.post({k:'on',v:this.on?1:0})}
  // the bell of the small screens: something has happened to a driver of the viewer in another race
  chime(){const c=this.ctx;if(!c||!this.on||!this.out)return;const t=c.currentTime+.02;[[988,0,.16],[1319,.13,.13],[2637,.13,.03]].forEach(([f,d,a])=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(a,t+d+.008);g.gain.exponentialRampToValueAtTime(.0004,t+d+.9);o.connect(g);g.connect(this.out);o.start(t+d);o.stop(t+d+1)})}
  setOn(b){this.on=!!b;if(!b)this.hush();const c=this.ctx;if(!c)return;this.post?.({k:'on',v:this.on?1:0});if(b)c.resume?.().catch(()=>{});if(this.out){const g=this.out.gain;g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(b?this.vol*this.vol:0,c.currentTime,.04)}
    clearTimeout(this._st);if(!b&&c.suspend&&!c.startRendering)this._st=setTimeout(()=>{if(!this.on)c.suspend().catch(()=>{})},600)}
  // v 0..1 as the slider stands; squared, because loudness is heard that way (half the slider sounds about half as loud)
  setVolume(v){this.vol=cl(num(v,1),0,1);const c=this.ctx;if(c&&this.out&&this.on){const g=this.out.gain;g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(this.vol*this.vol,c.currentTime,.03)}}
  dispose(){this.hush();this.bk.subs.delete(this._sub);this.post?.({k:'end'});this.nodes?.forEach(n=>{try{n.disconnect()}catch{}});document.removeEventListener('visibilitychange',this._vis);removeEventListener('pointerdown',this._vis);if(this.ctx?.close&&!this.ctx.startRendering)this.ctx.close().catch(()=>{})}
  _ev(e,o){this.post({k:'e',e,t:this.testTime||0,...o})}
  update(dt,q){
    if(!this.post||!q||!q.race)return;const T0=performance.now(),{race,director:dir,camPos:c,camFwd:f,camUp:u,W}=q,K=race.karts||[],n=Math.min(KN,K.length);dt=num(dt);
    if(!(dt>0)){if(this.line&&(this.still=(this.still||0)+1)>2)this.hush();return} // paused: the core fades the karts out by itself
    this.still=0;
    let cut=!!(dir&&dir.cut)||!this.cam;
    if(race!==this.race){if(this.race)this.hush();if(this.cerOn){this.cerOn=false;this._ev('cer',{c:'clear'})}this.race=race;this.rubs=this.ch0=this.cht=this.dead=null;this.ei=Math.max(0,num(race.t)>1?(race.events||[]).length:0);this.pp=null;this.wh=[];this.st=race.state;this.ord=null;cut=true;this.gone=race.state&&race.state!=='grid'}
    const F=new Float32Array(HEAD+n*KF),fo=dir&&dir.focus,foc=fo?K.indexOf(fo):-1;
    const mode=MODE[dir&&dir.mode]??0;if(mode!==this.mode&&this.mode!==undefined)cut=true;this.mode=mode;
    // camera, with velocity from its own motion
    let vx=0,vy=0,vz=0;if(this.cam&&!cut){vx=(c.x-this.cam[0])/dt;vy=(c.y-this.cam[1])/dt;vz=(c.z-this.cam[2])/dt;const s=Math.hypot(vx,vy,vz);if(s>75){vx=vy=vz=0;cut=true}}
    if(cut&&foc>=0&&mode>=1&&mode<=3){const k=K[foc],v=num(k.v),a=num(k.yaw)+num(k.slip);vx=Math.sin(a)*v;vz=Math.cos(a)*v} // riding along: start at the kart's speed
    this.cam=[c.x,c.y,c.z];const gh=W&&W.h?num(W.h(c.x,c.z),c.y-2):foc>=0?num(K[foc].y):c.y-2;
    F.set([n,cut?1:0,mode,foc,c.x,c.y,c.z,vx,vy,vz,f?f.x:0,f?f.y:0,f?f.z:1,u?u.x:0,u?u.y:1,u?u.z:0,cl(c.y-gh,.2,60),cl(num(q.wet),0,1)]);
    const st=W&&W.stand;if(st)F.set([1,num(st[0]),num(st[1]),num(st[2],40),num(st[4])],18);
    const pp=this.pp||(this.pp=new Float32Array(KN*3)),fresh=this.fresh!==race;this.fresh=race;let exc=0;
    for(let i=0;i<n;i++){const k=K[i],o=HEAD+i*KF,x=num(k.x),y=num(k.y),z=num(k.z),v=Math.abs(num(k.v)),wh=k.wheels,thr=cl(num(k.throttle,num(k.ax)>0?1:0),0,1);
      let rpm=num(k.rpm,3500+v*340),th=thr;
      if(race.state==='grid'&&v<.5&&rpm<5200&&!globalThis.VKR_CAR){ // nervous feet: short, separate stabs of throttle, quicker as the lights fill, never together
        const c0=num(race.clock)+i*3.71,P=(c0-i*3.71>4?.62:1.15)+(i*7%11)*.075,m=Math.floor(c0/P),u=c0-m*P,z=Math.sin(m*12.9898+i*78.233)*43758.5453,q=z-Math.floor(z),up=.10+.07*q;
        rpm=3050+(i*5%14)*62;th=0;if(q>.3){const pk=2600+5200*q;if(u<up){rpm+=pk*u/up;th=1}else rpm+=pk*Math.exp(-(u-up)/.17)}}
      let kx=0,ky=0,kz=0,jump=fresh;if(!fresh){kx=(x-pp[i*3])/dt;ky=(y-pp[i*3+1])/dt;kz=(z-pp[i*3+2])/dt;if(kx*kx+ky*ky+kz*kz>75*75){jump=true;kx=Math.sin(num(k.yaw))*v;kz=Math.cos(num(k.yaw))*v;ky=0}if(ky>6||ky<-6)ky=0}
      pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;
      let sF=0,sR=0,kb=0,gr=0,ls=0;const pw=this.wh[i]||(this.wh[i]=[0,0,0,0]);
      if(wh)for(let j=0;j<4;j++){const w=wh[j];if(!w)continue;const ld=cl(num(w.load,1),0,2),up=num(w.lift),s=up>.012?0:cl(num(w.slide),0,1)*Math.min(1.25,.35+.65*ld);if(j<2)sF=Math.max(sF,s);else sR=Math.max(sR,s);if(w.kerb&&up<.03)kb+=.5;if(w.grass)gr+=.34;ls+=ld;
        if(up>.012)pw[j]=Math.max(pw[j],up);else{if(pw[j]>.035)this._ev('land',{id:i,a:cl(pw[j]*3,.08,.5)});pw[j]=0}}
      else if(Math.abs(num(k.slip))>.05)sF=sR=cl((Math.abs(k.slip)-.05)*3,0,1);
      if(k.incident==='spin')sR=Math.max(sR,.8*cl(v/8,0,1));
      const L=this.lk?.[k.id]||0;if(L>0)this.lk[k.id]=L-dt;
      F[o]=x;F[o+1]=y;F[o+2]=z;F[o+3]=kx;F[o+4]=ky;F[o+5]=kz;F[o+6]=num(k.yaw);F[o+7]=cl(rpm,globalThis.VKR_CAR?1000:1500,16500);F[o+8]=th;F[o+9]=v;
      F[o+10]=sF;F[o+11]=sR;F[o+12]=L>0&&num(k.brake)>.02?1:0;F[o+13]=Math.min(1,kb);F[o+14]=Math.min(1,gr);F[o+15]=jump?1:0;if(jump&&this.rubs)this.rubs=this.rubs.filter(q=>q.i!==i&&q.j!==i);
      const D=k.dmg||NONE,out=!!(k.retired||k.dnf||this.dead?.[i]);F[o+18]=D.noseOff===1?1:0;F[o+19]=out?1:0;
      {const c=chainOf(D.chain),b=this.ch0||(this.ch0=[]);b[i]??=c;if(!out&&Math.abs(c-b[i])>.25&&thr>.2&&v>1){const t=this.cht||(this.cht=[]);if(!(t[i]>0)){this._ev('chain',{id:i});t[i]=.7+((this.ei*7+i*13+(race.clock*10|0))%17)*.11}else t[i]-=dt}}
     
      if(st){const d=Math.hypot(x-num(st[0]),z-num(st[1]));if(d<60)exc+=(1-d/60)*.4}}
    this._rub(dt,K,F,n);
    F[23]=Math.min(1.5,exc);{const l=race.state==='flag'||race.state==='done'?0:1;if(l!==this.lv)this.post({k:'live',v:this.lv=l})}
    this.post({k:'f',f:F,t:this.testTime||0},this.host==='worklet'?[F.buffer]:undefined);
    this._events(race,K);this.ms+=(performance.now()-T0-this.ms)*.05}
  // bodywork keeps dragging for as long as two karts lean on each other, half a second at most
  _rub(dt,K,F,n){const L=this.rubs;if(!L)return;for(let q=L.length-1;q>=0;q--){const u=L[q],i=u.i,j=u.j,A=HEAD+i*KF,B=HEAD+j*KF;u.t+=dt;if(i>=n||j>=n||u.t>.5){L.splice(q,1);continue}
      const dx=F[B]-F[A],dz=F[B+2]-F[A+2],s=Math.sin(F[A+6]),c=Math.cos(F[A+6]),near=Math.abs(dx*s+dz*c)<2.05&&Math.abs(dx*c-dz*s)<1.55,rv=Math.hypot(F[B+3]-F[A+3],F[B+5]-F[A+5]);
      if(!near&&u.t>.10){L.splice(q,1);continue}
      const g=u.a*cl(.45+rv*.25,0,1.15)*(1-cl((u.t-.3)/.2,0,1));if(g>F[A+16]){F[A+16]=g;F[A+17]=rv}if(g*.6>F[B+16]){F[B+16]=g*.6;F[B+17]=rv}}}
  _events(race,K){
    if(this.st==='grid'&&race.state==='race'&&!this.gone){this.gone=true;if(race.announce!==false)this.say(START,.12);this._ev('cheer',{a:.22,d:1.4})}
    if((race.state==='flag'||race.state==='done')&&this.st==='race'){this._ev('cheer',{a:.42,d:4});const w=K.find(k=>k.pos===1);if(race.announce!==false&&w&&w.drv&&w.drv.last)this.say(w.drv.last+' takes the win!',1.1)}
    this.st=race.state;
    const E=race.events;if(!E)return;if(this.ei>E.length)this.ei=0;let b=0,c=0;
    for(;this.ei<E.length;this.ei++){const e=E[this.ei],i=K.findIndex(k=>k.id===e.id),p=i>=0?K[i].pos:9;
      if(e.type==='contact'){if(b++<4){const j=K.findIndex(k=>k.id===e.other),f=num(e.force,1.6),a=cl((f-.6)*.27,.05,.85),sq=a>.3&&this.ei%9===4;
          if(i>=0)this._ev('hit',{id:i,a,s:sq});if(j>=0)this._ev('hit',{id:j,a:a*.4});if(i>=0&&j>=0)(this.rubs||(this.rubs=[])).push({i,j,t:0,a:.42+.5*a});if(a>.5)this._ev('cheer',{a:.12,d:.5})}}
      else if(e.type==='damage'){if(i>=0&&c++<4){const f=num(e.force,2),l=num(e.level,1);this._ev('crack',{id:i,l,a:cl((l>1?.62:.36)+(f-2)*.05,.28,.95)});if(l>1)this._ev('cheer',{a:.14,d:.6})}}
      else if(e.type==='retire'){if(i>=0)(this.dead||(this.dead={}))[i]=1}
      else if(e.type==='overtake')this._ev('cheer',{a:p===1?.40:p<=3?.26:.12,d:p<=3?1.4:.8});
      else if(e.type==='lockup'){(this.lk||(this.lk={}))[e.id]=Math.min(.45,num(e.dur,.4))}
      else if(e.type==='spin'||e.type==='off')this._ev('cheer',{a:.2,d:.9});
      else if(e.type==='finish'&&p<=3)this._ev('cheer',{a:.42,d:2.5})}}

  // ---- podium ceremony: e = {t, type, ...}, see js/ceremony.js. Engines stay off after it until a new race starts.
  ceremony(e){if(!this.post||!e)return;const c=e.type;if(c==='start')this.cerOn=true;this._ev('cer',{c,p:num(e.place),a:cl(num(e.level,.6),0,1)})}

  // ---- commentator. say(text, delay s) plays a recorded line if there is one, otherwise the browser's own voice.
  // A new line replaces the old one; mute, pause and restart cancel it. Engines dip while it speaks.
  say(text,delay=0){
    this.hush();if(!this.ctx||!this.on||!text)return false;const c=this.ctx,now=(this.testTime||c.currentTime)+delay,k=norm(text);
    const w=/^(\S+) takes the win$/.exec(k),i=w?WINS.indexOf(w[1]):-1,buf=k===norm(START)?this.clips?.start:i>=0?this.clips?.win:null;
    if(buf){const off=i>=0?i*1.9:0,len=i>=0?1.9:buf.duration,s=c.createBufferSource(),g=c.createGain();s.buffer=buf;g.gain.value=.62;s.connect(g);g.connect(this.vbus);s.start(now,off,len);this._duck(now,len);this.line={s,g};s.onended=()=>{g.disconnect();if(this.line?.s===s)this.line=null};return true}
    if(this.ctx.startRendering)return false;
    if(!this.robot)return false; // no recording: say nothing rather than switch to the browser's own voice
    const S=globalThis.speechSynthesis;if(!S||typeof SpeechSynthesisUtterance!=='function')return false;
    this.line={tm:setTimeout(()=>{try{const u=new SpeechSynthesisUtterance(text),v=pickVoice(S);if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=1.2;u.pitch=1.12;u.volume=cl(Sound.LEVEL*1.2*this.vol,0,1);
        this._duck(c.currentTime,4);u.onend=u.onerror=()=>{if(this.line?.u===u){this.line=null;this._duck(c.currentTime,0)}};this.line={u};S.speak(u)}catch{this.line=null}},delay*1000)};return true}
  hush(){const l=this.line;if(!l)return;this.line=null;const t=this.testTime||this.ctx.currentTime;if(l.s){l.g.gain.setTargetAtTime(0,t,.015);try{l.s.stop(t+.1)}catch{}}if(l.tm)clearTimeout(l.tm);if(l.u)try{globalThis.speechSynthesis.cancel()}catch{}this._duck(t,0)}
  _duck(t,len){const g=this.bus?.gain;if(!g)return;g.cancelScheduledValues(t);if(len)g.setTargetAtTime(BUS*.52,t,.05);g.setTargetAtTime(BUS,t+len,.25)}
}
Sound.LEVEL=.72;
// optional: call early (no click needed) so the banks are ready before the first sound is wanted
export const prepare=()=>{clips();return banks()};
export{makeDSP};
