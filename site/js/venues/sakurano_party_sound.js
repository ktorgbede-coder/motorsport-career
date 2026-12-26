// The music of the Sakurano party: a short original loop, made on the spot (118 beats a minute, eight bars): taiko and a soft kick, hand bell, claps, a round bass, plucked strings in a festival scale,
// and the chatter of the square. It is planned a quarter of a second ahead while the picture runs, so a paused, closed or left page falls silent by itself. All of it goes through the game's own chain
// (snd.vbus), so the volume slider and the mute button act on it.
const BPM=118,N=m=>440*2**((m-69)/12);
export class PartySound{
  constructor(snd){const c=this.c=snd.ctx;this.snd=snd;const g=(v,to)=>{const n=c.createGain();n.gain.value=v;n.connect(to);return n};this.out=g(0,snd.vbus);this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=2500;this.lp.Q.value=.3;this.lp.connect(this.out);this.pan=c.createStereoPanner();this.pan.connect(this.lp);this.mus=g(.8,this.pan);this.ppl=g(.9,this.pan);
    // one short echo between the stalls
    const d=c.createDelay(.5);d.delayTime.value=.19;const f=g(.22,d);d.connect(f);d.connect(g(.25,this.pan));this.mus.connect(d);const L=c.sampleRate,b=this.nz=c.createBuffer(1,L,L),x=b.getChannelData(0);let s=9;for(let i=0;i<L;i++){s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);x[i]=((s^s>>>14)>>>0)/2147483648-1}
    this.t0=c.currentTime+.1;this.i=0;this.live=new Set();this.vol=0;this.r=7}
  R(){this.r=(this.r*16807)%2147483647;return this.r/2147483647}
  beat(){return(this.c.currentTime-this.t0)*BPM/60}
  hold(o,t){this.live.add(o);o.onended=()=>this.live.delete(o);o.stop(t)}
  tone(t,f,len,a,type='triangle',cut=2400,f2=0,to=this.mus){const c=this.c,o=c.createOscillator(),l=c.createBiquadFilter(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len*.35);l.type='lowpass';l.frequency.setValueAtTime(cut,t);l.frequency.exponentialRampToValueAtTime(Math.max(180,cut*.25),t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.005);g.gain.exponentialRampToValueAtTime(.0003,t+len);o.connect(l);l.connect(g);g.connect(to);o.start(t);this.hold(o,t+len+.02)}
  hiss(t,len,a,f,q=1,type='bandpass',to=this.mus,at=.002){const c=this.c,o=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();o.buffer=this.nz;o.loop=true;l.type=type;l.frequency.value=f;l.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+at);g.gain.exponentialRampToValueAtTime(.0003,t+len);o.connect(l);l.connect(g);g.connect(to);o.start(t,this.R()*.9);this.hold(o,t+len+.02)}
  // step = one eighth; 64 of them make the loop
  step(i,t){const k=i%64,b=k%8,bar=k>>3,ROOT=[50,50,45,45,48,48,43,45][bar],e=60/BPM/2;
    if(b%2===0)this.tone(t,120,.26,.34,'sine',900,46);if(b===2||b===6){this.hiss(t,.11,.13,1500,.9);this.hiss(t+.012,.09,.08,2300,.8)}this.hiss(t,b%2?.05:.03,b%2?.035:.018,8200,.8,'highpass');
    // big drum: the figure of the players on the stage
    const D='R.rlR.rlR.RLRLRL'[i%16];if(D==='R'||D==='L'){this.tone(t,96,.62,.30,'sine',700,58);this.hiss(t,.05,.07,420,.8)}else if(D==='r'||D==='l')this.tone(t,150,.22,.10,'sine',900,96);
    if([0,3,4,7].includes(b))for(const[f,a]of[[2093,.020],[3322,.014],[5010,.008]])this.tone(t,f,b===0?.42:.16,a,'sine',9000);
    if([0,3,5,6].includes(b))this.tone(t,N(ROOT-12+(b===5?7:b===6?12:0)),.24,.20,'sawtooth',520);
    // the tune: own turns through the scale d e f a b-flat, answered an octave higher in the second half
    const S=[62,64,65,69,70,74,76,77],T=[4,-1,3,2,0,-1,2,3, 5,-1,4,3,2,-1,-1,0, 2,-1,3,-1,1,0,-1,1, 3,-1,2,1,3,-1,-1,-1, 4,-1,5,4,3,-1,2,3, 5,-1,6,5,3,-1,-1,4, 2,3,-1,2,0,-1,2,-1, 1,-1,3,-1,1,3,4,-1],n=T[k];if(n>=0){const up=i%128>63?12:0,m=S[n]+up;this.tone(t,N(m),.62,.105,'triangle',3600);this.tone(t+.004,N(m)*2.003,.22,.030,'sine',7000);if(up)this.tone(t+.006,N(m-12),.5,.05,'triangle',2400)}
    if(b===0)for(const m of[ROOT+12,ROOT+19,ROOT+24])this.tone(t,N(m),e*7.4,.026,'sawtooth',1100);
    if(k===62||k===63)this.hiss(t,.2,.05,5000,.5,'highpass');
    // voices: short vowels near and far, now and then a cheer with the hands
    for(let q=0;q<3;q++){const f=[430,620,820,1080,1450][Math.floor(this.R()*5)];this.hiss(t+this.R()*e,.14+this.R()*.22,.05+.05*this.R(),f*(.9+.3*this.R()),5,'bandpass',this.ppl,.05)}if(k===56){this.hiss(t,1.5,.20,1250,1.1,'bandpass',this.ppl,.5);this.hiss(t+.2,1.3,.12,2100,1.4,'bandpass',this.ppl,.5)}}
  // near = 0..1 how close the ear is; side -1..1; running = the picture moves
  update(near,side,running,wet){const c=this.c;if(c.state!=='running')return;const v=running?near*.62:0;this.out.gain.setTargetAtTime(v,c.currentTime,running?.25:.05);this.lp.frequency.setTargetAtTime(600+8200*near*near,c.currentTime,.3);this.pan.pan.setTargetAtTime(side*.6*(1-near*.6),c.currentTime,.2);this.vol=v;if(!running||near<.004||this.snd.on===false)return;const e=60/BPM/2;let n=this.t0+this.i*e;if(n<c.currentTime-.05){this.i=Math.ceil((c.currentTime+.05-this.t0)/e);n=this.t0+this.i*e}while(n<c.currentTime+.25){this.step(this.i,n);this.i++;n+=e}}
  dispose(){try{this.out.gain.cancelScheduledValues(this.c.currentTime);this.out.gain.value=0;for(const o of this.live)try{o.stop()}catch{}this.live.clear();this.out.disconnect()}catch{}}}
