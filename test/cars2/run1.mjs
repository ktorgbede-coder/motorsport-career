// straight-line and corner figures from the real step simulation
globalThis.VKR_TRACK='auerwald';globalThis.VKR_CLASS=process.argv[2];const{track:T}=await import('/home/user/game/car8/js/track.js');const P=await import('/home/user/game/car8/js/physics.js');
const K=T.K,n=T.N;let best=0,bs=0;for(let i=0;i<n;i++){let q=i,l=0;while(Math.abs(K[q%n])<.0012&&l<n){q++;l++}if(l>best){best=l;bs=i}}
const b=new P.Body();b.place(bs*T.ds+5,0);b.mk=1;let t=0,o={},x0=b.dist;b.drs=+process.argv[3]||0;while(b.dist-x0<best*T.ds-60&&t<40){b.thrC=Math.min(1,.55+b.vf/20);b.brkC=0;const s=Math.max(...b.sl.slice(2));if(s>1.1)b.thrC*=.75;b.steerC=-b.d*.004-(b.yaw-Math.atan2(b.tx,b.tz))*.4;b.step(0);t+=P.H;for(const k of[100,200])if(b.vf*3.6>=k&&!o[k])o[k]=t.toFixed(2)}
console.log(process.argv[2],'straight',(best*T.ds).toFixed(0),'m, 0-100',o[100],'0-200',o[200],'end',(b.vf*3.6).toFixed(0),'gear',b.gear+1,'rpm',(b.we*9.549).toFixed(0));
// brake
const v0=b.vf;let tb=0,mx=0;while(b.vf>28&&tb<6){b.thrC=0;b.brkC=P.BRK.max;const s=Math.max(...b.sl);if(s>1.3)b.brkC=.6;b.steerC=-b.d*.004-(b.yaw-Math.atan2(b.tx,b.tz))*.4;b.step(0);tb+=P.H;mx=Math.min(mx,b.ax)}console.log(process.argv[2],'brake from',(v0*3.6).toFixed(0),'to 100 km/h mean g',((v0-b.vf)/tb/9.81).toFixed(2),'peak',(-mx/9.81).toFixed(2));
