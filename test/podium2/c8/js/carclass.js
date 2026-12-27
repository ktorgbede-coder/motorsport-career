// The three single-seaters of the ladder. A page load knows one of them, like the circuit: ?class=, the storage key vkr.class, or globalThis.VKR_CLASS (tests); National when nothing is said.
// Facts and sources: cars2/SPEC.md. All sizes in metres, kg, Nm. gears: total ratio engine to axle. Axes: the origin of a car is the road under its rear axle.
// fb, rb: Nm of each front wheel and each rear wheel at full pedal. drs: share of the drag and of the rear wing's load that goes when the flap opens. boost: share of extra torque while the overtaking button is held
const NAT={key:'nat',name:'National car',model:'natcar',wb:2.75,m:600,cgz:1.2,cgh:.29,tf:1.51,tr:1.465,rf:.266,rr:.283,iz:690,ix:95,iy:620,ieng:.085,ifw:.62,irw:.78,cda:.70,cla:1.62,af:.42,kf:88000,kb:92000,cf:4300,cb:4700,
  gears:[2.5,1.88,1.5,1.25,1.04,.87].map(g=>g*3.46),up:6750,down:6300,idle:1700,clutch:300,shift:.045,rev:7100,launch:3800,fb:1120,rb:760,brk:{dec:22.5,bk:13.6,max:.80},mu:1.72,wetmu:.30,rg:1.045,load:.075,ap:.165,kp:.105,vmax:78,
  tq:[[0,0],[1000,70],[2000,125],[2800,180],[3500,215],[5000,222],[5800,216],[6300,201],[6700,184],[7000,150],[7150,0],[30000,0]],
  len:4.75,wid:1.74,mid:1.45,drs:0,boost:0,ty:{low:74,high:102,cs:1500,cc:5200,h1:120,ks:.8,wear:.0092,fade:.045,knee:.65,cliff:.16,cold:.0016,hot:.0018,bow:.0000085}};
// Regional: 1.6 litre turbo three, 272 hp, 290 with the button; more wing, wider tyres on 15 inch rims, 75 kg more
const REG={key:'reg',name:'Regional car',model:'regcar',wb:2.90,m:675,cgz:1.25,cgh:.285,tf:1.575,tr:1.53,rf:.290,rr:.305,iz:880,ix:116,iy:800,ieng:.10,ifw:.88,irw:1.12,cda:.74,cla:1.85,af:.395,kf:118000,kb:122000,cf:5400,cb:5900,
  gears:[8.9,6.55,5.2,4.28,3.6,3.06],up:6800,down:6450,idle:1800,clutch:420,shift:.040,rev:7150,launch:3600,fb:1620,rb:1130,brk:{dec:26,bk:14.2,max:.82},mu:1.72,wetmu:.30,rg:1.07,load:.075,ap:.16,kp:.10,vmax:84,
  tq:[[0,0],[1000,95],[2000,215],[2700,315],[3300,356],[4200,360],[5200,352],[6000,323],[6500,293],[6900,255],[7200,0],[30000,0]],
  len:4.93,wid:1.85,mid:1.48,drs:0,boost:.09,ty:{cool:1.22,low:78,high:104,cs:1750,cc:6300,h1:135,ks:.78,wear:.0070,fade:.052,knee:.62,cliff:.18,cold:.0017,hot:.0020,bow:.0000085}};
// GP Prospect: 3.4 litre V6 without turbo, 380 hp at 8000, 420 Nm; tunnels under the floor, a flap that opens on the straights, 16 inch rims, tyres made to fall off
const PRO={key:'pro',name:'GP Prospect car',model:'procar',wb:2.92,m:690,cgz:1.27,cgh:.280,tf:1.60,tr:1.54,rf:.320,rr:.320,iz:930,ix:122,iy:850,ieng:.115,ifw:1.10,irw:1.35,cda:.79,cla:2.15,af:.39,kf:150000,kb:155000,cf:6600,cb:7100,
  gears:[10.1,7.5,5.95,4.9,4.15,3.55],up:8250,down:8000,idle:2200,clutch:560,shift:.035,rev:8550,launch:4600,fb:2080,rb:1420,brk:{dec:29,bk:15,max:.84},mu:1.70,wetmu:.30,rg:1.08,load:.075,ap:.155,kp:.10,vmax:92,
  tq:[[0,0],[1500,170],[3000,315],[4500,392],[5500,416],[6200,420],[7000,398],[7600,366],[8000,338],[8400,292],[8650,0],[30000,0]],
  len:4.965,wid:1.885,mid:1.49,drs:.16,boost:0,ty:{cool:1.5,low:84,high:108,cs:1900,cc:6900,h1:140,ks:.76,wear:.0044,fade:.075,knee:.55,cliff:.22,cold:.0019,hot:.0026,bow:.000009}};
NAT.dz=0;REG.dz=.10;PRO.dz=.12; // the cockpit of the longer classes lies this much further forward
export const CARS={nat:NAT,reg:REG,pro:PRO};
const ask=()=>{if(globalThis.VKR_CLASS)return globalThis.VKR_CLASS;let k=null;try{k=new URLSearchParams(location.search).get('class')||localStorage.getItem('vkr.class')}catch{}return k};
export const CK=CARS[ask()]?ask():'nat',CS=CARS[CK];
// a series is meant by a number (the National ones, 0 to 2) or by class and number: 'reg0', 'reg1', 'pro0'
export const kg=g=>typeof g==='number'?['nat',g]:[g.slice(0,3),+g.slice(3)];export const isCar=k=>/^(nat\d|reg\d|pro\d|sd-|fk-|t[rp]-)/.test(k||''),classOf=k=>/^(reg|pro)\d/.exec(k||'')?.[1]||{'tr-':'reg','tp-':'pro'}[(k||'').slice(0,3)]||'nat',nameOf=g=>typeof g==='number'?'nat'+g:g;
export const SIGN={nat:'NATIONAL',reg:'REGIONAL',pro:'GP PROSPECT'}[CK];   // on the boards of the circuit
