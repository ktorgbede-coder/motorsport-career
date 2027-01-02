// The four single-seaters of the ladder. A page load knows one of them, like the circuit: ?class=, the storage key vkr.class, or globalThis.VKR_CLASS (tests); National when nothing is said.
// Facts and sources: cars2/SPEC.md. All sizes in metres, kg, Nm. gears: total ratio engine to axle. Axes: the origin of a car is the road under its rear axle.
// fb, rb: Nm of each front wheel and each rear wheel at full pedal. drs: share of the drag and of the rear wing's load that goes when the flap opens. boost: share of extra torque while the overtaking button is held
const NAT={key:'nat',name:'National car',model:'natcar',wb:2.75,m:600,cgz:1.2,cgh:.29,tf:1.51,tr:1.465,rf:.266,rr:.283,iz:690,ix:95,iy:620,ieng:.085,ifw:.62,irw:.78,cda:.70,cla:1.62,af:.42,kf:88000,kb:92000,cf:4300,cb:4700,
  gears:[2.5,1.88,1.5,1.25,1.04,.87].map(g=>g*3.46),up:6750,down:6300,idle:1700,clutch:300,shift:.045,rev:7100,launch:3800,fb:1120,rb:760,brk:{dec:22.5,bk:13.6,max:.80},mu:1.72,wetmu:.30,rg:1.045,load:.075,ap:.165,kp:.105,vmax:78,
  tq:[[0,0],[1000,70],[2000,125],[2800,180],[3500,215],[5000,222],[5800,216],[6300,201],[6700,184],[7000,150],[7150,0],[30000,0]],
  len:4.75,wid:1.74,mid:1.45,drs:0,boost:0,ty:{low:74,high:102,cs:1500,cc:4700,h1:120,ks:.8,wear:.0092,fade:.045,knee:.65,cliff:.16,cold:.0016,hot:.0018,bow:.0000085}};
// Regional: 1.6 litre turbo three, 272 hp, 290 with the button; more wing, wider tyres on 15 inch rims, 75 kg more
const REG={key:'reg',name:'Regional car',model:'regcar',wb:2.90,m:675,cgz:1.25,cgh:.285,tf:1.575,tr:1.53,rf:.290,rr:.305,iz:880,ix:116,iy:800,ieng:.10,ifw:.88,irw:1.12,cda:.74,cla:1.85,af:.395,kf:118000,kb:122000,cf:5400,cb:5900,
  gears:[8.9,6.55,5.2,4.28,3.6,3.06],up:6800,down:6450,idle:1800,clutch:420,shift:.040,rev:7150,launch:3600,fb:1620,rb:1130,brk:{dec:26,bk:14.2,max:.82},mu:1.72,wetmu:.30,rg:1.07,load:.075,ap:.16,kp:.10,vmax:84,
  tq:[[0,0],[1000,95],[2000,215],[2700,315],[3300,356],[4200,360],[5200,352],[6000,323],[6500,293],[6900,255],[7200,0],[30000,0]],
  len:4.93,wid:1.85,mid:1.48,drs:0,boost:.09,ty:{cool:1.22,low:78,high:104,cs:1750,cc:5600,h1:135,ks:.78,wear:.0070,fade:.052,knee:.62,cliff:.18,cold:.0017,hot:.0020,bow:.0000085}};
// GP Prospect: 3.4 litre V6 without turbo, 380 hp at 8000, 420 Nm; tunnels under the floor, a flap that opens on the straights, 16 inch rims, tyres made to fall off
const PRO={key:'pro',name:'GP Prospect car',model:'procar',wb:2.92,m:690,cgz:1.27,cgh:.280,tf:1.60,tr:1.54,rf:.320,rr:.320,iz:930,ix:122,iy:850,ieng:.115,ifw:1.10,irw:1.35,cda:.79,cla:2.15,af:.39,kf:150000,kb:155000,cf:6600,cb:7100,
  gears:[10.1,7.5,5.95,4.9,4.15,3.55],up:8250,down:8000,idle:2200,clutch:560,shift:.035,rev:8550,launch:4600,fb:2080,rb:1420,brk:{dec:29,bk:15,max:.84},mu:1.70,wetmu:.30,rg:1.08,load:.075,ap:.155,kp:.10,vmax:92,
  tq:[[0,0],[1500,170],[3000,315],[4500,392],[5500,416],[6200,420],[7000,398],[7600,366],[8000,338],[8400,292],[8650,0],[30000,0]],
  len:4.965,wid:1.885,mid:1.49,drs:.16,boost:0,ty:{cool:1.5,low:84,high:108,cs:1900,cc:5200,h1:140,ks:.76,wear:.0044,fade:.075,knee:.55,cliff:.22,cold:.0019,hot:.0026,bow:.000009}};
// GP Challenger: 3.4 litre turbo V6, 620 hp at 8750, 570 Nm; carbon brakes, 18 inch rims, long car, two dry compounds in every feature race and a stop to change them
const CHA={key:'cha',name:'GP Challenger car',model:'chacar',wb:3.135,m:790,cgz:1.40,cgh:.285,tf:1.596,tr:1.532,rf:.3455,rr:.3455,iz:1190,ix:142,iy:1090,ieng:.135,ifw:1.55,irw:2.05,cda:1.02,cla:3.12,af:.40,kf:195000,kb:205000,cf:8300,cb:9000,
  gears:[10.0,7.65,6.15,5.05,4.2,3.5],burn:.55,room:.10,passBrake:.6,close:1.3,slips:.6,fuelBrake:35,brkCap:26,trail:.95,up:8650,down:8400,idle:2500,clutch:860,shift:.030,rev:9000,launch:5200,fb:3010,rb:2055,brk:{dec:34,bk:16.4,max:.86},mu:1.67,wetmu:.30,rg:1.09,load:.075,ap:.15,kp:.098,vmax:97,
  tq:[[0,0],[1500,190],[3000,405],[4000,515],[5000,556],[6000,570],[7000,554],[8000,523],[8750,506],[9000,430],[9150,0],[30000,0]],
  len:5.28,wid:1.90,mid:1.6,drs:.15,boost:0,ty:{cool:1.75,low:88,high:114,cs:2350,cc:5700,h1:150,ks:.74,wear:.0056,fade:.085,knee:.50,cliff:.26,cold:.0018,hot:.0027,bow:.0000085}};
// Grand Prix: 1.6 litre turbo V6 with 400 kW and an electric motor with up to 350 kW (js/energy.js), 768 kg, 3.40 m wheelbase, flat floor, wings that both open on the straights in every lap. af: aerodynamic balance. dl, dlf: share of the load at the back and at the front that goes when the wings open. gk: grip that the planned speeds may count on against the other classes
const GPX={key:'gp',name:'Grand Prix car',model:'gpcar',wb:3.40,m:768,cgz:1.56,cgh:.265,tf:1.61,tr:1.53,rf:.350,rr:.3515,iz:1080,ix:128,iy:1010,ieng:.055,ifw:1.45,irw:2.15,cda:1.06,cla:4.75,af:.430,kf:265000,kb:235000,cf:9800,cb:9300,
  gears:[16.2,12.7,10.25,8.55,7.3,6.3,5.42,4.62],burn:.235,room:.08,passBrake:.5,close:1.15,slips:.5,fuelBrake:38,brkCap:38,trail:.93,flat:1,up:11800,down:11500,idle:4000,clutch:760,shift:.018,rev:12300,launch:7600,fb:3700,rb:2550,brk:{dec:47,bk:17,max:.88},mu:1.93,gk:1.13,wetmu:.30,rg:1.10,load:.070,ap:.14,kp:.095,vmax:99,
  tq:[[0,0],[2000,150],[4000,262],[6000,340],[8000,380],[9500,396],[10500,366],[11300,340],[12000,316],[12500,150],[12700,0],[30000,0]],el:{},
  len:5.27,wid:1.90,mid:1.62,drs:.36,dl:.52,dlf:.52,boost:0,ty:{cool:1.9,low:86,high:112,cs:2500,cc:7600,h1:150,heat:70,ks:.54,wear:.0068,fade:.080,knee:.50,cliff:.26,cold:.0018,hot:.0026,bow:.0000085}};
// The first lap. late: chance of a slow reaction, spin: of too much wheelspin, bog: of revs that fall away, stall: of an engine that dies on the grid (all per car, for a driver with average starts). sd: spread of the launches,
// plan: how far drivers spread over the road on the way to the first corner, err: how much more often a braking zone goes wrong on cold tyres, gap: distance they keep in the pack. Measured with test/cars2/starts.mjs
NAT.open={loop:.0016,late:.13,spin:.20,bog:.11,stall:.007,sd:.10,plan:1,err:4.6,gap:.55};REG.open={loop:.0012,late:.11,spin:.17,bog:.10,stall:.006,sd:.09,plan:1,err:4,gap:.65};PRO.open={loop:.0008,late:.09,spin:.14,bog:.08,stall:.006,sd:.075,plan:.95,err:3.8,gap:.85};CHA.open={loop:.0004,late:.08,spin:.11,bog:.07,stall:.006,sd:.056,plan:.75,err:1.9,gap:1.1};GPX.open={loop:.0002,late:.06,spin:.10,bog:.07,stall:.003,sd:.052,plan:.6,err:1.4,gap:1.15};
NAT.slips=1.15;REG.slips=1.05;PRO.slips=.95;PRO.passBrake=.6;PRO.close=1.6;NAT.fol=[.24,.31,.42];REG.fol=[.25,.32,.44];PRO.fol=[.26,.35,.48];CHA.fol=[.28,.38,.60];GPX.fol=[.28,.40,.62];CHA.air=.8;GPX.air=.55;NAT.far=1;REG.far=1.5;PRO.far=2;CHA.far=5;GPX.far=14;PRO.yld=.015;CHA.yld=.03;GPX.yld=.04;PRO.mrg=.5;CHA.mrg=1;GPX.mrg=1.3;
GPX.tow=.54;GPX.ty.fade=.34;GPX.gap=.0008;GPX.sure=.8;GPX.calm=40;GPX.late=5.5;GPX.juice=4e6*.16;GPX.doubt=1.5; // the Grand Prix class: shorter slipstream, tyres that lose pace with every lap, and how much faster a better driver in a better car is (speed per point, `raw` in carday.js)
GPX.lane=2;for(const c of[NAT,REG,PRO,CHA])Object.assign(c,{lane:1,lb:1})   // the same way of attacking in the classes below
NAT.dz=0;REG.dz=.10;PRO.dz=.12;CHA.dz=.23;GPX.dz=.47; // the cockpit of the longer classes lies this much further forward
export const CARS={nat:NAT,reg:REG,pro:PRO,cha:CHA,gp:GPX};
const ask=()=>{if(globalThis.VKR_CLASS)return globalThis.VKR_CLASS;let k=null;try{if(/^#show-(qasrmarin|castelnuovo)$/.test(location.hash))return'cha';const w=/^#(?:show|meter)-\w+-(nat|reg|pro|cha|gp)$/.exec(location.hash);if(w)return w[1];k=new URLSearchParams(location.search).get('class')||localStorage.getItem('vkr.class')}catch{}return k};
export const CK=CARS[ask()]?ask():'nat',CS=CARS[CK];
// a series is meant by a number (the National ones, 0 to 2) or by class and number: 'reg0', 'reg1', 'pro0', 'cha0'
export const kg=g=>typeof g==='number'?['nat',g]:g.startsWith('gp')?['gp',+g.slice(2)]:[g.slice(0,3),+g.slice(3)];export const isCar=k=>/^(nat\d|reg\d|pro\d|cha\d|gp\d|sd-|fk-|t[rpg]-)/.test(k||''),classOf=k=>/^(reg|pro|cha|gp)\d/.exec(k||'')?.[1]||{'tr-':'reg','tp-':'pro','tg-':'gp'}[(k||'').slice(0,3)]||'nat',nameOf=g=>typeof g==='number'?'nat'+g:g;
export const SIGN={nat:'NATIONAL',reg:'REGIONAL',pro:'GP PROSPECT',cha:'GP CHALLENGER',gp:'GRAND PRIX'}[CK];   // on the boards of the circuit

// ================================================================ battery and electric motor of the Grand Prix cars (was energy.js)
// The electric half of a Grand Prix car. Rules of 2026: up to 350 kW on the rear axle, less above 290 km/h and nothing above 345; a driver within a second of the car ahead at the
// line keeps the full power up to 337 km/h on the next lap and may use half a megajoule more. The battery holds 4 MJ between full and empty; a lap may give back 7 MJ, under braking,
// from the engine while the throttle is only partly open, and, when that is not enough, at the end of a straight with the throttle still down. Pure numbers, no drawing. physics.js moves the energy, `manage` decides for the driver.
export const EL=CS.el||null,CAP=4e6,LAPMAX=7e6,EXTRA=.5e6,HARV=350e3,CLIP=250e3,PART=170e3,EFF=.95;
const cl=(x,a,b)=>x<a?a:x>b?b:x;
// watts the rules allow at a speed (m/s); over: overtake mode
export const allowed=(v,over)=>{const k=v*3.6;return 1e3*cl(over?7100-20*k:k<340?1800-5*k:6900-20*k,0,350)};
// how far up the speed range the battery pays on this circuit in the race: the speed at which a lap spends what it gets back. Found on the planned lap: V m/s per node, ds m, m kg, brakes: share of the energy of braking that reaches the rear axle's motor
export function balance(V,K,ds,m,need){let got=0;const N=V.length;for(let i=0;i<N;i++){const a=V[i],b=V[(i+1)%N],t=ds/Math.max(8,a);if(b<a-.02){const P=.5*m*(a*a-b*b)/t-need(a);got+=Math.min(HARV,Math.max(0,P)*.62)*EFF*t}else if(Math.abs(K[i])*a*a>19)got+=PART*.75*EFF*t}
  got=Math.min(got,LAPMAX);let lo=40,hi=96;const cost=c=>{let e=0;for(let i=0;i<N;i++){const a=V[i],b=V[(i+1)%N];if(b>a+.004&&a>14)e+=allowed(a)*cl((c-a)/3,0,1)/EFF*ds/a}return e};for(let q=0;q<24;q++){const c=(lo+hi)/2;if(cost(c)>got)hi=c;else lo=c}return{cut:lo,got,all:cost(200)}}
export const fresh=()=>({soc:CAP*.9,back:0,lap:-1,over:0,bonus:0,use:0,p:0});
export function plans(ADT){return{
  // use: 0..1 share of the allowed power that goes to the wheels, below 0 the motor charges against the engine
  manage(k,A,ag,B,bg,th,br,v,lapPos){const b=k.b,e=b.el;if(!e)return;const lap=Math.floor(Math.max(0,b.dist)/this.LL);
    if(lap!==e.lap){e.lap=lap;e.back=0;e.over=!this.live&&!k.fin&&k.lap>=1&&A&&!A.out&&this.wet<.5&&ag/Math.max(20,v)<1?1:0;e.bonus=e.over?EXTRA:0}
    const quick=this.qs&&k.stage==='fly',slow=k.fin||k.stage==='out'||k.stage==='in'||k.stage==='cool'||this.lap0,full=e.soc/CAP,push=!this.live&&(k.ph>0||k.run&&full>.4||B&&bg<v*.3&&B.b.vf>v-1);
    let cut=this.W.cut;if(quick)cut=60+44*Math.max(0,full-.9*(1-lapPos)*.75+.12);else cut+=(full-.52)*(full<.52?46:26)+(push?9:0)+(e.over&&push?14:A&&ag<v*1.1&&full>.5?14:0)+(k.att?4:-4)*(k.lap>=1?1:0);   // an attack is paid with energy saved in the laps before
    let u=slow?0:cl((cut-v)/3,0,1);if(v<12||br>.02||full<.03)u=0;
    if(!slow&&!quick&&u===0&&th>.98&&v>55&&full<(push?.10:.30)&&e.back<LAPMAX)u=-1;if(slow&&th>.5&&v>30&&full<.98)u=-.6;                         // charge on the straight
    e.use+=(u-e.use)*Math.min(1,ADT/.12)}
}}
