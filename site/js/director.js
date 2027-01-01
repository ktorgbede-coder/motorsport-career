// Television direction for a kart race nobody is driving: real camera positions around the lap, simulated camera
// operators, and a story engine that decides what is worth showing. No rendering code here; runs in node.
import {CS} from './carclass.js';import {Vector3} from 'three/webgpu';
import {CORR0} from './race.js';
import {track as T,HALF} from './track.js';
import {LINES,CAR,WALLD} from './physics.js';
import {PIT,CORNERS,CROSS,RUN,STREET,RIM} from './surface.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,mod=(a,n)=>((a%n)+n)%n,lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>{a=mod(a+Math.PI,2*Math.PI);return a-Math.PI},sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},DEG=Math.PI/180,L=T.L,num=(x,d=0)=>Number.isFinite(x)?x:d;
const GX=Math.max(200,Math.ceil(Math.max(...T.X.map(Math.abs))/2)*2+44),GZ=Math.max(150,Math.ceil(Math.max(...T.Z)/2)*2+44); // half size of the survey grid
const LE=LINES?.[1]?.E||T.E,LK=LINES?.[1]?.K||T.RK; // the line the karts really take
// places on the car for the cameras it carries: left, up, forward of its centre of mass
// positions in the car's axes, measured from the road under the REAR AXLE (seat.eye of the model is 0, .785, 1.40)
const DZ=CS.dz;
export const EYE={hoop:[0,DZ?1.14:1.10,.98+DZ],nose:[.34,.72,2.55+DZ],eye:[0,.785,1.40+DZ]};
export const MIN_SHOT=2.5; // seconds: nothing but an incident, the start or the viewer cuts faster
const WHEEL=.16; // line of sight is tested to wheel height: a crest that hides everything but helmets is no view
const FAR=CAR?2.6:1,NEAR=CAR?2:1; // cars are longer, twice as fast and kept further away: how much longer the lenses reach, and how much wider two cars that fight may be apart
const SM=3,NS=Math.floor(L/SM),SD=L/NS,ix=s=>Math.floor(mod(s,L)/SD)%NS; // coverage is tabulated every ~3 m of lap
// ---------------------------------------------------------------- camera plan
// win = stretch of lap the camera is there for; at = where along the lap it stands; d = metres from the centre line (+ left);
// h = lens height; view = metres of scene from top to bottom of frame when following one kart. Exact spots are searched at load
// so that every position is clear of trees, walls and buildings whatever the scenery looks like.
// Valdoro is planned by hand; planFor() below draws up the same kind of plan for any other circuit from its corners.
const VALDORO=[ // 1,379 m lap, corner numbers as on the boards at the track
 {name:'Start gantry',type:'gantry',win:[1296,1372],at:[-1,-1],d:[2.4,2.4,-2.4],h:5.95,view:5.4,shake:.5},
 {name:'Finish line',type:'fence',win:[1322,1402],at:[20,34],d:[-13,-15,-11,-9],h:1.9,view:5,shake:.8,pan:2.6},
 {name:'Main straight',type:'long',win:[-60,74],at:[80,96],d:[-7.4,-8.6,-10],h:2.5,view:4.8,shake:1,far:165},
 {name:'Grandstand',type:'stand',win:[30,125],at:[40,62],d:[13.6,12.4],h:4.6,view:6,shake:.6},
 {name:'Turn 1 head-on',type:'long',win:[0,110],at:[100,114],d:[16.2,17,12],h:3.2,view:4.7,shake:1,far:150},
 {name:'Turn 1 kerb',type:'kerb',win:[88,138],at:[128,146],d:[-5.9,-6.4,-7.2],h:.42,view:3.4,shake:1.1},
 {name:'Turn 2 tower',type:'tower',win:[118,215],at:[162,194],d:[-15,-17,-12,15],h:6,view:6,shake:.5},
 {name:'Turn 3 long lens',type:'long',win:[128,186],at:[184,204],d:[-9,-12,-15.6],h:1.9,view:4.6,shake:1},
 {name:'Turn 3 exit',type:'fence',win:[176,248],at:[228,252],d:[-8,-10,8,10],h:1.6,view:4.4,shake:1},
 {name:'Turn 5 long lens',type:'long',win:[196,272],at:[276,298],d:[9,12,15.6],h:2.4,view:4.6,shake:1},
 {name:'Turn 5 tower',type:'tower',win:[238,334],at:[284,312],d:[-12,-15,16,18],h:6.4,view:6,shake:.5},
 {name:'Turn 5 kerb',type:'kerb',win:[262,306],at:[304,318],d:[-5.9,-6.5,-7.2],h:.45,view:3.4,shake:1.1},
 {name:'Turn 6 head-on',type:'long',win:[286,350],at:[342,358],d:[16.2,17,12,10],h:2.8,view:4.7,shake:1,far:130},
 {name:'Turn 7 crane',type:'crane',win:[326,402],at:[358,386],d:[-9,-12,-15,-18],h:7,view:6.5,shake:.35},
 {name:'Turn 8 head-on',type:'long',win:[372,424],at:[424,438],d:[-9,-12,-15.6],h:2,view:4.6,shake:1},
 {name:'Turn 9 tower',type:'tower',win:[400,480],at:[424,452],d:[12,14,-16],h:6,view:6,shake:.5},
 {name:'Turn 9 kerb',type:'kerb',win:[430,464],at:[462,474],d:[5.9,6.5,7.2],h:.42,view:3.4,shake:1.1},
 {name:'Turn 10 long lens',type:'long',win:[440,504],at:[500,516],d:[9,12,15.6],h:2,view:4.6,shake:1},
 {name:'Turn 10 tower',type:'tower',win:[474,566],at:[504,540],d:[-12,-15,16],h:6.2,view:6,shake:.5},
 {name:'South straight',type:'fence',win:[508,592],at:[560,592],d:[-8,-10,8,10],h:1.7,view:4.4,shake:1},
 {name:'Turn 11 head-on',type:'long',win:[535,652],at:[652,670],d:[16.2,17,12],h:3,view:4.7,shake:1,far:150},
 {name:'Turn 11 crane',type:'crane',win:[625,706],at:[654,692],d:[-10,-13,-16],h:7,view:6.5,shake:.35},
 {name:'Turn 11 kerb',type:'kerb',win:[640,690],at:[686,700],d:[-5.9,-6.5,-7.2],h:.42,view:3.4,shake:1.1},
 {name:'Club straight',type:'fence',win:[684,764],at:[730,766],d:[8,10,-8,-10],h:1.6,view:4.4,shake:1},
 {name:'Turn 12 head-on',type:'long',win:[686,776],at:[774,790],d:[-16.2,-17,-12],h:2.8,view:4.7,shake:1,far:130},
 {name:'Turn 12 tower',type:'tower',win:[744,836],at:[782,812],d:[13,16,-16],h:6,view:6,shake:.5},
 {name:'Turn 14 long lens',type:'long',win:[786,846],at:[848,868],d:[-9,-12,9,12],h:2,view:4.6,shake:1},
 {name:'Turn 14 kerb',type:'kerb',win:[800,848],at:[848,858],d:[5.9,6.5,7.2],h:.42,view:3.4,shake:1.1},
 {name:'Turn 15 kerb',type:'kerb',win:[838,882],at:[882,892],d:[-5.9,-6.5,-7.2],h:.42,view:3.4,shake:1.1},
 {name:'Turn 16 kerb',type:'kerb',win:[866,912],at:[911,921],d:[5.9,6.5,7.2],h:.42,view:3.4,shake:1.1},
 {name:'Esses head-on',type:'long',win:[836,938],at:[934,956],d:[9,12,15.6],h:2.6,view:4.8,shake:1,far:130},
 {name:'Esses crane',type:'crane',win:[820,925],at:[868,900],d:[-12,-15,12,15],h:7,view:6.5,shake:.35},
 {name:'Turn 18 tower',type:'tower',win:[912,1012],at:[952,984],d:[-12,-15,16],h:6.4,view:6,shake:.5},
 {name:'Turn 19 exit',type:'fence',win:[972,1052],at:[1022,1056],d:[-8,-10,8,10],h:1.6,view:4.4,shake:1},
 {name:'Turn 20 head-on',type:'long',win:[1010,1112],at:[1110,1124],d:[-16.2,-17,-12,-10],h:2.8,view:4.7,shake:1,far:140},
 {name:'Turn 20 crane',type:'crane',win:[1084,1166],at:[1118,1146],d:[9,12,15],h:7,view:6.5,shake:.35},
 {name:'Turn 21 kerb',type:'kerb',win:[1108,1150],at:[1148,1160],d:[5.9,6.5,7.2],h:.42,view:3.4,shake:1.1},
 {name:'Turn 22 long lens',type:'long',win:[1136,1206],at:[1206,1240],d:[-8,-11,8,11],h:2,view:4.6,shake:1},
 {name:'Turn 23 head-on',type:'long',win:[1176,1262],at:[1252,1270],d:[16.2,17,12],h:3,view:4.7,shake:1,far:140},
 {name:'Turn 23 tower',type:'tower',win:[1228,1322],at:[1270,1302],d:[-12,-15,16],h:6,view:6,shake:.5},
 {name:'Turn 23 kerb',type:'kerb',win:[1258,1308],at:[1306,1318],d:[-5.9,-6.5,-7.2],h:.42,view:3.4,shake:1.1},
];
// qualifying: the pit lane has its own positions, found by where a kart is and not by lap distance
const{x:LX,z:LZ}=PIT.at(PIT.out,PIT.light,{});
const OR=CAR?8.4:5.2,HR=CAR?44:20,HH=CAR?46:25;const NOQ=new Float32Array(NS),PITCAM={exit:CAR?{name:'Pit exit',x:LX+26,z:LZ+3,h:1.5,view:5.6,shake:1}:{name:'Pit exit',x:LX+14.6,z:LZ-2.1,h:.62,view:3.3,shake:1},entry:CAR?{name:'Pit entry',x:-250,z:LZ+2.6,h:2.5,view:7,shake:.8}:{name:'Pit entry',x:-41,z:-68.05,h:2.3,view:4.6,shake:.8}};
const stage=k=>k.stage||(k.fin?'done':num(k.lap)<2?'out':'fly');
const X0=CAR?-430:-84,X1=CAR?LX+40:34,XQ=CAR?LX-110:-26.5;const indoors=(k,on)=>CAR&&num(k.z)<(on?-77:-81.5)&&k.x>X0&&k.x<X1; // inside its garage: behind it is the back wall and above it the roof, so chase and helicopter have no view
const inLane=k=>num(k.z,99)<-64&&k.x>X0&&k.x<X1&&T.dist(k.x,k.z)>HALF+.9; // in the pit lane or the paddock behind it
// the first four belong to the main straight, which is the same everywhere
function planFor(){const P=[{...VALDORO[0],win:[L-83,L-7]},{...VALDORO[1],win:[L-57,L+23]},{...VALDORO[2]},{...VALDORO[3]}],C=CORNERS.filter(c=>c.no),R=Math.round,ds=T.ds,W2=HALF-4.5,add=(name,type,win,at,d,h,view,o)=>P.push({name,type,win:win.map(R),at:at.map(R),d:d.map(v=>v+Math.sign(v)*W2),h,view,shake:type==='tower'?.5:type==='crane'?.35:type==='kerb'?1.1:1,...o});
  C.forEach((c,k)=>{const a=c.a*ds,b=c.b*ds,n='Turn '+c.no,run=Math.min(c.run,95),o=-c.s,len=b-a;
    if(run>21)add(n+(run>30?' head-on':' long lens'),'long',[a-run*.95,a+Math.min(len,18)],[a+6,b+16],[o*16.2,o*17,o*12,o*9,-o*9,-o*12],run>30?2.8:2,run>30?4.7:4.6,{far:run>55?150:130});
    else if(k%3===2)add(n+' long lens','long',[a-46,b-4],[b+3,b+24],[9,-9,12,-12,15.6,-15.6],2,4.6);
    if(k%4===0||c.run>60)add(n+' crane','crane',[a-24,b+30],[a-2,b+12],[-12,12,-15,15,-10,10,-18,18],7,6.5);else add(n+' tower','tower',[a-34,b+40],[a-6,b+16],[o*12,o*15,-o*12,-o*15,16,-16],6,6);
    if(c.r<17&&(c.run>40||k%2===0))add(n+' kerb','kerb',[a-26,b-2],[b-3,b+9],[c.s*5.9,c.s*6.5,c.s*7.2],.42,3.4);
    if(c.next>30&&k<C.length-1)add(n+' exit','fence',[b-4,b+Math.min(c.next,70)],[b+Math.min(c.next,70)*.6,b+Math.min(c.next,84)],[8,-8,10,-10],1.6,4.4)});
  if(CROSS){const l=CROSS.lower*ds,u=CROSS.upper*ds,h={far:120,hero:1};add('Flyover','long',[l-42,l+22],[l+24,l+46],[9.5,-9.5,11.5,-11.5,8,-8],2.6,9.5,h);add('Flyover, from below','fence',[l-20,l+30],[l+16,l+30],[8.6,-8.6,10,-10],1.5,6.2,h);add('Flyover, over the top','tower',[u-46,u+34],[u-34,u+38],[13,-13,16,-16,19,-19,23,-23],8,8.5,h);add('Flyover, deck','long',[u-14,u+40],[u+38,u+62],[9,-9,12,-12,15.6,-15.6],3,5)}
  return P}
// the deck of a flyover hides what is behind it: does the line a-b pass through the slab or its parapets and fences?
const DQ={},deckHit=CROSS?(ax,ay,az,bx,by,bz)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,q=CROSS.loc(ax,az,DQ),v0=q.v,e0=q.e,p0=q.p,w=CROSS.loc(bx,bz,DQ),dv=w.v-v0,de=w.e-e0,Y=CROSS.yu(0),F=CROSS.EDGE+.32,V=CROSS.END+.4;
  for(const y of[Y-.46,Y-.02]){const t=(y-ay)/(dy||1e-9);if(t>0&&t<1&&Math.abs(v0+dv*t)<V&&Math.abs(e0+de*t)<F)return true}
  for(const e of[-F+.15,F-.15]){const t=(e-e0)/(de||1e-9);if(t>0&&t<1&&Math.abs(v0+dv*t)<V){const y=ay+dy*t;if(y>Y-.5&&y<Y+(t*Math.hypot(dx,dz)<1.4?.5:1.1))return true}}return false}:()=>false;
// a viaduct (vernier): slab, parapets and what fills the arches, in metres along and across the upper road
const VD=T.deck,vdY=p=>T.at(VD.upper*T.ds+p,T.Y),inVia=(x,y,z,g=0)=>{const a=x-VD.x,b=z-VD.z,p=a*VD.ux+b*VD.uz;if(Math.abs(p)>VD.half+8)return false;const e=Math.abs(a*VD.uz-b*VD.ux);if(e>8.9+g)return false;const Y=vdY(p);return e<7.9-g?y<Y-.05+g&&y>Y-2.1-g:y<Y+1.15+g&&y>Y-2.3-g};
const nearDeck=VD?(x,y,z,g)=>inVia(x,y,z,g):CROSS?(x,y,z,g)=>{const q=CROSS.loc(x,z,DQ),Y=CROSS.yu(0);return Math.abs(q.v)<CROSS.END+g&&Math.abs(q.e)<CROSS.EDGE+.4+g&&y>Y-.5-g&&y<Y+2.6+g}:()=>false;
// for cars: everything stands behind the barrier at the edge of the run-off, on platforms, with longer lenses. Only the small cameras at the kerbs are close
function planCars(){const O=HALF+RUN,R=Math.round,ds=T.ds,P=[],add=(name,type,win,at,d,h,view,o)=>P.push({name,type,win:win.map(R),at:at.map(R),d,h,view,shake:type==='tower'?.5:type==='crane'?.35:type==='kerb'?1.1:1,...o}),out=s=>[s*(O+2),s*(O+4),s*(O+7),s*(O+11)],near=s=>[s*(HALF+3.2),s*(HALF+4.4)];
  add('Start gantry','gantry',[L-150,L-14],[-1,-1],[2.4,-2.4],6.3,9,{shake:.5,far:210});add('Finish line','fence',[L-150,L+50],[24,60],[...near(-1),...near(1),...out(1)],2.6,8.4,{pan:2.6,shake:.8,far:210});add('Main straight','long',[-140,230],[250,310],[...near(-1),...near(1),...out(1)],3.4,8,{far:460});add('Grandstand','stand',[-40,190],[30,120],out(1),7,10,{shake:.6,far:230});
  const C=CORNERS.filter(c=>c.no);C.forEach((c,k)=>{const a=c.a*ds,b=c.b*ds,n='Turn '+c.no,run=Math.min(c.run,300),o=-c.s,len=b-a;
    if(run>60)add(n+' head-on','long',[a-run*.95,a+Math.min(len,50)],[a+10,b+45],[...out(o),...near(o),...out(-o)],4,8,{far:run>160?430:330});else add(n+' long lens','long',[a-120,b-6],[b+8,b+70],[...out(1),...out(-1)],3.4,7.8,{far:300});
    if(k%3===0||c.run>200)add(n+' crane','crane',[a-70,b+80],[a-6,b+30],[...out(o),...out(-o)],10,11,{far:260});else add(n+' tower','tower',[a-90,b+100],[a-15,b+40],[...out(o),...out(-o)],7.5,10,{far:260});
    if(k%2===0||c.run>120)add(n+' kerb','kerb',[a-50,b-3],[b-4,b+14],[c.s*(HALF+2.3),c.s*(HALF+3),c.s*(HALF+3.8)],.5,5.2,{far:200});
    if(c.next>80&&k<C.length-1)add(n+' exit','fence',[b-10,b+Math.min(c.next,190)],[b+Math.min(c.next,190)*.6,b+Math.min(c.next,220)],[...near(1),...near(-1),...out(1),...out(-1)],2.8,7.6,{far:260});
    if(c.next>330)for(let q=b+230;q<b+c.next-90;q+=260)add('Straight at '+R(q)+' m','long',[q-190,q+60],[q+70,q+110],[...out(1),...out(-1)],4.4,8.4,{far:380})});
  return P}
// sakurano: between concrete walls every position moves in to just behind the barrier, those at the kerbs stay in front of it
const inStreet=(s,d)=>{const a=Math.abs(d);if(RIM&&a>HALF+1){const F=RIM[d>0?0:1][T.m(Math.round(s/T.ds))];return F>HALF+RUN||a>HALF+RUN?d:Math.sign(d)*(F+1.3)}if(!STREET||a<HALF+1)return d;const F=STREET[d>0?0:1][T.m(Math.round(s/T.ds))],O=HALF+RUN;return Math.sign(d)*(a>O-10?F+Math.max(1,1.2+(a-O)*.5):a>HALF+3.9?F+1.6:a===HALF+3.2?F+1:Math.min(a,F-1.3))};
const PLAN=CAR?planCars():T.info&&T.info.id!=='valdoro'?planFor():VALDORO;
const TREE={jac:[11.6,10.2,1.6,19.8,.42],isl:[2.6,2.6,.62,5.1,.09],sml:[2.2,2.2,1.3,4.8,.09],fir:[4.2,4.2,1.5,20,.3]}; // crown radii, bottom, top, trunk radius per unit scale
const TELE=CAR?1.7:6;   // the longest lens in degrees. The cameras at car races have box lenses of 100 times and more: a car 400 m away still fills the picture, and the field stacks up behind it
const MOVERS=['drone','lead','heli','chase','hoop','nose','helmet'],LABEL={drone:'Drone',lead:'Drone, looking back',heli:'Helicopter',chase:'Chase camera',hoop:'Onboard',nose:'Onboard, rear facing',helmet:'Helmet camera',grid:'Grid walk',lights:'Start lights',turn1:'First corner',pack:'Helicopter',files:'Rolling start',orbit:'Parc fermé',queue:'Pit lane',head:'Pit lane, head-on',pad:'Paddock',visit:'Paddock',bay:'Garage',slide:'Pit lane',work:'Garage',aside:'Recovery',after:'Paddock'};
// slow shots through the paddock (js/paddock.js): from, to, what the lens looks at from there and at the end, field of view
const PADS=[{p:[-31,1.75,-100.2],q:[-22,1.70,-101.2],a:[-14,1.7,-109],b:[-5,1.6,-109.5],f:42},{p:[84.6,1.8,-88.4],q:[74,1.65,-88.1],a:[60,1.5,-88.0],b:[48,1.4,-88.4],f:36},{p:[-46,6.4,-98.6],q:[-41,3.4,-101.6],a:[-66,1.2,-100],b:[-66,1.5,-104],f:46},{p:[13,2.0,-99.2],q:[24,1.7,-100.6],a:[22,1.8,-109],b:[35,1.7,-109.5],f:42}];
// centre line with corners softened, for flying cameras
const PX=new Float64Array(T.N),PZ=new Float64Array(T.N),PY=new Float64Array(T.N);{const w=16;for(let i=0;i<T.N;i++){let x=0,z=0,y=0,q=0;for(let k=-w;k<=w;k++){const j=T.m(i+k),a=1+Math.cos(k/w*Math.PI);x+=T.X[j]*a;z+=T.Z[j]*a;y+=T.Y[j]*a;q+=a}PX[i]=x/q;PZ[i]=z/q;PY[i]=y/q}}
const path=(s,o)=>{o.x=T.at(s,PX);o.y=T.at(s,PY);o.z=T.at(s,PZ);return o};
// speed a kart can carry round the lap: cornering grip g, then braking and pulling away
const limit=g=>{const N=T.N,V=new Float64Array(N),a=CAR?15:11,ds=T.ds;for(let i=0;i<N;i++)V[i]=Math.min(CAR?67:33,Math.sqrt(g*9.81/Math.max(1e-4,Math.abs(LK[i]))));for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[T.m(i+1)]**2+2*a*ds));for(let r=0;r<2;r++)for(let i=0;i<N;i++){const v=V[i];V[T.m(i+1)]=Math.min(V[T.m(i+1)],Math.sqrt(v*v+2*Math.max(.3,CAR?9*(1-v/72):6.5*(1-v/34))*ds))}return V};
export class Director{
  constructor(camera,W){this.cam=camera;this.W=W||{};this.mode='tv';this.focus=null;this.rival=null;this.followId=null;this.focusDist=20;this.cut=true;this.subject=new Vector3();this.shotName='';this.hideHelmet=false;
    this.shot=null;this.age=0;this.now=0;this.rate=1;this.clock=null;this.ev=0;this.V=limit(CAR?1.95:1.72);this.hold=0;this.story='';this.last={};this.seen={};this.hist=[];this.laps={};this.left=0;this.split=-99;this.nose=false;this.alert=null;this.force=true;this.wrapN=-1;this.lost=0;this.seed=1;
    this.o={x:0,y:0,z:0};this.p={x:0,y:0,z:0};this.q={x:0,y:0,z:0};this.pa={};this.pb={};
    this.op={a:0,b:0,ra:0,rb:0,fa:0,fb:0,ta:0,tb:0,lf:Math.log(20),rf:0,w2:0,lead:0,first:true};this.up=new Vector3(0,1,0);this.tgt=new Vector3();
    this.survey()}
  rnd(){this.seed=(this.seed*16807)%2147483647;return this.seed/2147483647}
  // ------------------------------------------------------------ what stands where
  survey(){const W=this.W,h=W.h||((x,z)=>{const i=T.nearest(x,z);return T.Y[i]});this.h=(x,z)=>num(h(x,z));
    const OX=this.ox=GX,OZ=this.oz=GZ,gx=this.gx=2*GX,gz=this.gz=2*GZ,G=this.top=new Float32Array(gx*gz).fill(-99),E=this.gnd=new Float32Array(gx*gz);
    // terrain every metre near the track (grass blades included), coarser beyond
    for(let j=0;j<gz;j+=2)for(let i=0;i<gx;i+=2){const d=T.dist(i-OX,j-OZ);if(d<34){for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const x=i+a-OX,z=j+b-OZ;E[(j+b)*gx+i+a]=this.h(x,z)+(T.dist(x,z)>HALF+1.3?.11:.03)}}else{const y=this.h(i-OX,j-OZ)+.15;E[j*gx+i]=E[j*gx+i+1]=E[(j+1)*gx+i]=E[(j+1)*gx+i+1]=y}}
    const raise=(x,z,t)=>{const i=Math.round(x+this.ox),j=Math.round(z+this.oz);if(i>=0&&j>=0&&i<gx&&j<gz)G[j*gx+i]=Math.max(G[j*gx+i],this.h(x,z)+t)};
    const solid=this.solid=new Uint8Array(gx*gz),mark=(x,z)=>{const i=Math.round(x+this.ox),j=Math.round(z+this.oz);if(i>=0&&j>=0&&i<gx&&j<gz)solid[j*gx+i]=1};
    const box=(x0,x1,z0,z1,t)=>{for(let x=x0;x<=x1;x+=.7)for(let z=z0;z<=z1;z+=.7){raise(x,z,t);mark(x,z)}};
    for(const p of W.tyres||[]){raise(p[0],p[1],.75);mark(p[0],p[1])}
    for(const p of W.marshals||[]){raise(p[0],p[1],1.8);mark(p[0],p[1])}
    const F=W.fence||[];for(let i=0;i<F.length;i++){const a=F[i],b=F[(i+1)%F.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>8)continue;for(let k=0;k<=l;k+=.6){const x=a[0]+(b[0]-a[0])*k/l,z=a[1]+(b[1]-a[1])*k/l;raise(x,z,2.45);mark(x,z)}}
    if(CROSS)for(let v=-CROSS.END;v<=CROSS.END;v+=.5)for(let e=-CROSS.EDGE-.6;e<=CROSS.EDGE+.6;e+=.5)mark(...CROSS.up(CROSS.pv(v,e),e));
    if(VD)for(let p=-VD.half-8;p<=VD.half+8;p+=.6)for(let e=-9.4;e<=9.4;e+=.6)mark(VD.x+VD.ux*p+VD.uz*e,VD.z+VD.uz*p-VD.ux*e);
    if(W.stand){const[x,z,w,r]=W.stand;box(x-w/2-1,x+w/2+1,z-r*.85-1,z+2.2,9)}
    for(const p of W.low||[]){raise(p[0],p[1],p[2]);mark(p[0],p[1])}
    for(const b of W.solids||[])box(b.x0,b.x1,b.z0,b.z1,b.h); // optional: anything else the track side adds
    this.gans=(W.spans||[{s:1.2,w:7.5,y0:4.05,y1:5.8}]).map(q=>{const g=T.pos(q.s,0,{}),o={x:g.x,z:g.z,tx:Math.sin(g.h),tz:Math.cos(g.h),w:q.w,wl:q.wl||q.w,y0:g.y+q.y0,y1:g.y+q.y1};for(const s of[-1,1])for(const e of[-.8,0,.8]){const b=s*((s>0?o.wl:q.w)-.5),x=g.x+o.tz*b+o.tx*e,z=g.z-o.tx*b+o.tz*e;mark(x,z);if(q.leg)raise(x,z,q.leg)}return o}); // the gantry and the arches over the track
    this.crowns=[];for(const t of W.trees||[]){const e=(W.species&&W.species[t.k]&&W.species[t.k].crown)||TREE[t.k]||[3,3,1,5.5,.1],s=num(t.s,1);const d=T.dist(t.x,t.z);if(d>(CAR?120:75))continue;const y=this.h(t.x,t.z)-num(t.dy),v=s*num(t.sy,1);this.crowns.push([t.x,y+(e[2]+e[3])/2*v,t.z,(e[0]+e[1])/2*s*.93,(e[3]-e[2])/2*v,e[4]*s+.1,y])}
    if(CAR){const B=this.bk={s:20,nx:Math.ceil(gx/20)+2,q:[],m:new Int32Array(this.crowns.length),n:0};this.crowns.forEach((c,i)=>{const e=c[3]+1;for(let a=Math.floor((c[0]-e+OX)/20);a<=Math.floor((c[0]+e+OX)/20);a++)for(let b=Math.floor((c[2]-e+OZ)/20);b<=Math.floor((c[2]+e+OZ)/20);b++){const j=b*B.nx+a;if(j>=0)(B.q[j]||(B.q[j]=[])).push(i)}})}
    this.cams=PLAN.map((c,n)=>this.place({...c,n,kind:'fixed'})).filter(c=>c.score>(PLAN===VALDORO?0:c.n<4?.2:.42));
    for(const c of W.shots||[]){const q=this.place({...c,n:this.cams.length,kind:'fixed'});if(q.score>.12)this.cams.push(q)} // cameras a venue adds (volcano: looking up the switchbacks)
    if(PLAN!==VALDORO)this.fill();
    this.pit={};for(const n in PITCAM){const c=PITCAM[n];this.pit[n]={...c,y:this.h(c.x,c.z)+c.h,type:'kerb',kind:'fixed',pit:n,q:NOQ}}
    this.q3={};for(const m of['drone','lead']){const Q=this.q3[m]=new Float32Array(NS);for(let i=0;i<NS;i++){const s=i*SD,c=this.fly(m,s,{x:0,y:0,z:0}),p=T.pos(s,T.at(s,LE),{});Q[i]=this.inTree(c.x,c.y,c.z,.6)||nearDeck(c.x,c.y,c.z,1)||!this.los(c.x,c.y,c.z,p.x,p.y+.6,p.z)?0:1}}}
  fly(m,s,o){if(m==='drone'){path(s-(CAR?21:13.5),o);o.y+=CAR?9.5:7.6}else{path(s+(CAR?19:12.5),o);o.y+=CAR?4:3.1}return o}
  inTree(x,y,z,g=0){for(const c of this.along(x,z,x+.1,z)){const dx=x-c[0],dz=z-c[2],r=dx*dx+dz*dz;if(y<c[1]&&r<(c[5]+g)**2)return true;if(r/(c[3]+g)**2+(y-c[1])**2/(c[4]+g)**2<1)return true}return false}
  // the crowns a line can touch, from the buckets it runs through
  *along(ax,az,bx,bz){const B=this.bk;if(!B){yield*this.crowns;return}const D=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(D/6)),id=++B.n;let was=-1;for(let k=0;k<=n;k++){const j=Math.floor((az+(bz-az)*k/n+this.oz)/20)*B.nx+Math.floor((ax+(bx-ax)*k/n+this.ox)/20);if(j===was)continue;was=j;const L_=B.q[j];if(L_)for(const i of L_)if(B.m[i]!==id){B.m[i]=id;yield this.crowns[i]}}}
  // clear line of sight from the lens to a point
  los(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,D=Math.hypot(dx,dy,dz);if(!(D>.1))return true;if(VD&&Math.min(Math.hypot(ax-VD.x,az-VD.z),Math.hypot(bx-VD.x,bz-VD.z))<D+90){const n=Math.ceil(D/.8);for(let k=1;k<n;k++){const t=k/n;if(inVia(ax+dx*t,ay+dy*t,az+dz*t))return false}}if(deckHit(ax,ay,az,bx,by,bz))return false;
    for(const c of this.along(ax,az,bx,bz)){const ex=ax-c[0],ez=az-c[2],lx=dx*dx+dz*dz,t0=cl(-(ex*dx+ez*dz)/(lx||1),0,1),r2=(ex+dx*t0)**2+(ez+dz*t0)**2;if(r2>c[3]*c[3])continue;
      if(r2<c[5]*c[5]&&ay+dy*t0<c[1]&&ay+dy*t0>c[6])return false;
      const R=1/(c[3]*c[3]),H=1/(c[4]*c[4]),ey=ay-c[1],A=lx*R+dy*dy*H,B=(ex*dx+ez*dz)*R+ey*dy*H,C=(ex*ex+ez*ez)*R+ey*ey*H-1,q=B*B-A*C;if(q>0){const s=Math.sqrt(q),u=(-B-s)/A,v=(-B+s)/A;if(v>0&&u<1)return false}}
    for(const g of this.gans){const q=dx*g.tx+dz*g.tz;if(Math.abs(q)<1e-6)continue;const u=((g.x-ax)*g.tx+(g.z-az)*g.tz)/q;if(u>0&&u<1){const y=ay+dy*u,e=(ax+dx*u-g.x)*g.tz-(az+dz*u-g.z)*g.tx;if(y>g.y0&&y<g.y1&&e>-g.w&&e<g.wl)return false}}
    const n=Math.ceil(D/.75),gx=this.gx,G=this.top,E=this.gnd;for(let k=1;k<n;k++){const t=k/n,near=t*D,far=(1-t)*D;if(near<.5||far<.6)continue;const x=ax+dx*t+this.ox,z=az+dz*t+this.oz,y=ay+dy*t;if(x<1||z<1||x>=gx-2||z>=this.gz-2)continue;
      const i=x|0,j=z|0,u=x-i,v=z-j,q=j*gx+i;if(y<(E[q]*(1-u)+E[q+1]*u)*(1-v)+(E[q+gx]*(1-u)+E[q+gx+1]*u)*v)return false;if(near>1.3&&far>2&&y<G[Math.round(z)*gx+Math.round(x)]+.04)return false}
    return true}
  legal(x,y,z,c){const d=T.dist(x,z);if(c.type==='gantry')return true;if(d<HALF+1.35)return false;if(y<this.h(x,z)+.2)return false;if(this.inTree(x,y,z,.7))return false;
    const i=Math.round(x+this.ox),j=Math.round(z+this.oz);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(this.solid[(j+b)*this.gx+i+a])return false;
    return true}
  // how good a view this position has of the racing line at every point of the lap
  grade(x,y,z,step,from,to,out,lim=1.75,far=108){let sum=0,n=0;for(let i=from;i<to;i+=step){const s=i*SD,e=T.at(s,LE),p=T.pos(s,e,this.pb),dx=x-p.x,dy=y-p.y-.5,dz=z-p.z,D=Math.hypot(dx,dy,dz);let q=0;
      if(D>4&&D<far){const fx=Math.sin(p.h),fz=Math.cos(p.h),front=(dx*fx+dz*fz)/D,v=T.at(s,this.V),pan=v*Math.sqrt(Math.max(0,1-front*front))/D;
        q=sm(lim,lim*.43,pan)*(1-.5*sm(45*FAR,75*FAR,D)-.5*sm(far-33,far,D))*sm(4,7,D)*(.66+.34*sm(-.8,.5,front));
        if(q>.02&&!this.los(x,y,z,p.x,p.y+WHEEL,p.z))q=0;if(q>.02&&step===1){const a=T.pos(s,cl(e+(e>0?-3.4:3.4),1.1-HALF,HALF-1.1),this.pb);if(!this.los(x,y,z,a.x,a.y+WHEEL,a.z))q*=.35}}
      if(out)out[mod(i,NS)]=q;sum+=q;n++}return n?sum/n:0}
  place(c){let best=0,bp=null;const a=Math.floor(c.win[0]/SD),b=Math.ceil(c.win[1]/SD),o={};
    for(let s=c.at[0];s<=c.at[1];s+=CAR?9:4)for(const d of c.d)for(const up of c.type==='gantry'?[0]:c.type==='kerb'?[0,.25,.6]:[0,1.2,2.4,3.6]){T.pos(s,inStreet(s,d),o);const y=(c.type==='gantry'?o.y:this.h(o.x,o.z))+c.h+up;if(!this.legal(o.x,y,o.z,c))continue;if(!CAR&&T.dist(o.x,o.z)>HALF+12&&c.h<4&&c.type!=='gantry'&&this.top[Math.round(o.z+this.oz)*this.gx+Math.round(o.x+this.ox)]>this.h(o.x,o.z)+1)continue;
      const q=this.grade(o.x,y,o.z,CAR?7:3,a,b,null,c.pan,c.far)-up*(c.type==='kerb'?.12:.018)-c.d.indexOf(d)*(CAR?.012:c.name.endsWith('head-on')&&Math.abs(d)<13?.09:.012);if(q>best){best=q;bp=[o.x,y,o.z,s,d]}}
    c.score=best;if(bp){[c.x,c.y,c.z,c.s,c.off]=bp;c.q=new Float32Array(NS);this.grade(c.x,c.y-(c.type==='crane'?1:0),c.z,1,0,NS,c.q,c.pan,c.far);for(let r=0;r<1;r++){const k=c.q.slice();for(let i=0;i<NS;i++)c.q[i]=Math.min(k[i],Math.max(k[mod(i-1,NS)],k[mod(i+1,NS)]))}}return c}
  // every metre of the lap needs a camera of its own: stretch the window of one that sees the gap, or put up another tower
  fill(){const skip=new Uint8Array(NS);for(let t=0;t<44;t++){let g=0,w=0;for(let i=0,run=0;i<NS*2;i++){const j=i%NS,s=(j+.5)*SD;run=skip[j]||this.cams.some(c=>c.q[j]>.25&&mod(s-c.win[0],L)<c.win[1]-c.win[0])?0:run+1;if(run>w&&run<=NS){w=run;g=i-(run-1)/2}}if(!w)return;
      const s=mod((g+.5)*SD,L),h=w*SD/2;let e=null,eg=1e9;if(w<9)for(const c of this.cams){let ok=true;for(let u=-h+SD/2;u<h;u+=SD)if(!(c.q[ix(s+u)]>.25))ok=false;if(!ok)continue;const l=c.win[1]-c.win[0],a=mod(s-c.win[0],L)-l,b=mod(c.win[0]-s,L),v=Math.min(Math.abs(a),b);if(v<eg&&v<40){eg=v;e=[c,Math.abs(a)<b]}}
      if(e){const c=e[0],l=c.win[1]-c.win[0];if(e[1])c.win=[c.win[0],c.win[0]+mod(s-c.win[0],L)+h+1];else c.win=[c.win[0]-mod(c.win[0]-s,L)-h-1,c.win[1]];if(c.win[1]-c.win[0]<=l)return;continue}
      const slope=RIM?T.BANK[T.m(Math.round(s/T.ds))]:0,tower=(H,b,f,d,h)=>this.place({name:'Tower at '+Math.round(s)+' m',type:'tower',win:[s-H,s+H],at:[s-b,s+f],d:Math.abs(slope)>.1?d.filter(v=>v*slope<0):d,h,far:CAR?260:undefined,view:CAR?10:6,shake:.5,n:this.cams.length,kind:'fixed'}),good=c=>c.score>.1&&c.q[ix(s)]>.25;
      const H=Math.min(60*FAR,Math.max(18*FAR,h+10)),B=HALF+RUN;let c=CAR?tower(H,50,80,[2,-2,5,-5,9,-9].map(v=>v+Math.sign(v)*B),7.5):tower(H,20,34,[12,-12,15,-15,18,-18,9,-9,22,-22].map(v=>v+Math.sign(v)*(HALF-4.5)),6);if(!good(c))c=CAR?tower(H,100,120,[3,-3,7,-7,-(HALF+3.4-B),HALF+3.4-B].map(v=>v+Math.sign(v)*B),10):tower(H,46,60,[26,-26,30,-30,36,-36,18,-18,22,-22],7.5);if(!good(c)){for(let u=-6;u<=6;u+=SD)skip[ix(s+u)]=1;continue}this.cams.push(c)}}
  // seconds a fixed camera keeps a usable picture of a kart from here on, and the mean quality of that stretch
  remain(q,k,max=12){let t=0,s=num(k.dist),v=Math.max(0,num(k.v)),sum=0;while(t<max){const i=ix(s),x=q[i];if(x<.2)break;v+=cl((T.at(s,this.V)*1.03-v),-14*.15,5*.15);if(k.incident)v=Math.min(v,num(k.v)+3);v=Math.max(v,.5);sum+=x*.15;t+=.15;s+=v*.15}return[t,t?sum/t:0]}
  // ------------------------------------------------------------ kart pose, tolerant of an incomplete simulation
  pose(k,o){if(k&&Number.isFinite(k.x)&&Number.isFinite(k.z)){o.x=k.x;o.z=k.z;o.y=Number.isFinite(k.y)?k.y:this.h(k.x,k.z);o.yaw=num(k.yaw);o.pitch=num(k.pitch);o.roll=num(k.roll)}else{T.pos(num(k&&k.dist),num(k&&k.d),o);o.yaw=o.h+Math.atan2(num(k&&k.dd),Math.max(4,num(k&&k.v)));o.roll=0}return o}
  // a look at one place in the paddock, spot = {p, t, fov} from world.paddock.spot(id); null goes back to the race. The race may run on, be paused or not have started
  visit(s){const ok=!!(s&&s.p&&s.t&&[...s.p,...s.t].every(Number.isFinite));if(!ok&&!this.guest)return false;this.guest=ok?s:null;this.gT=0;this.force=true;if(!ok)this.shot=null;return ok}
  stay(dt,race){const g=this.guest,o=this.o,first=this.gT===0;this.gT+=dt;if(first){g.yaw=g.Y=g.pitch=g.P=0;g.z=g.Z=1}const t=g.held??this.gT,dx=g.t[0]-g.p[0],dz=g.t[2]-g.p[2],D=Math.hypot(dx,dz)||1,ux=dx/D,uz=dz/D,a=Math.sin(t*.16)*.17*D,f=(1-Math.cos(Math.min(t,22)/22*Math.PI))*.09*D;this.cut=first;this.shotName=LABEL.visit;this.hideHelmet=false;this.sees=true;this.lost=0;this.ev=race&&race.events?race.events.length:0;if(race){this.clock=race.clock;this.race=race;if(!this.focus&&race.karts)this.focus=race.karts[0]}
    o.x=g.p[0]+ux*f-uz*a;o.z=g.p[2]+uz*f+ux*a;o.y=Math.max(g.p[1]+this.shake(t,.8)*.012,this.h(o.x,o.z)+1.2);this.up.set(0,1,0);const L_=Math.hypot(g.t[0]-o.x,g.t[2]-o.z);
    // the visitor has taken over: turn the head from here, closer or wider (Look in whereabouts.js sets Y, P and Z)
    if(g.held!=null){const e=1-Math.exp(-dt*13),B=this.gB;g.yaw+=(g.Y-g.yaw)*e;g.pitch+=(g.P-g.pitch)*e;g.z+=(g.Z-g.z)*e;const a_=B[0]+g.yaw,p_=B[1]+g.pitch,c=Math.cos(p_);this.put(o.x+Math.sin(a_)*c*9+this.shake(this.gT+9,.7)*.012,o.y+Math.sin(p_)*9+this.shake(this.gT+4,.8)*.009,o.z+Math.cos(a_)*c*9,(g.fov||42)*g.z,.1);this.subject.set(o.x+Math.sin(a_)*8,o.y-.6,o.z+Math.cos(a_)*8);this.focusDist=9/g.z;return}
    this.put(g.t[0]-uz*a*.35+this.shake(t+9,.7)*.018,g.t[1]+this.shake(t+4,.8)*.012,g.t[2]+ux*a*.35,g.fov||42,.1);this.subject.set(g.t[0],g.t[1]-.6,g.t[2]);this.focusDist=L_*.9}
  // the first touch: the slow drift of the visit stops where it is, and the look starts from the picture on screen
  grasp(){const g=this.guest;if(!g||g.held!=null)return;const c=this.cam,x=this.tgt.x-c.position.x,y=this.tgt.y-c.position.y,z=this.tgt.z-c.position.z;g.held=this.gT;this.gB=[Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))]}
  setMode(m){if(!['tv','chase','onboard','helmet','heli'].includes(m))return;if(m==='onboard'&&this.mode==='onboard')this.nose=!this.nose;else this.nose=false;this.mode=m;this.force=true}
  follow(id){this.followId=id==null?null:id;this.hold=0;this.alert=null;this.force=true}
  // ------------------------------------------------------------ story
  gapAhead(race,k){const i=race.order.indexOf(k);if(i<1)return 99;const a=race.order[i-1];if(a.fin&&!k.fin)return 99;return Math.max(0,num(a.dist)-num(k.dist))/Math.max(9,num(k.v))}
  events(race){const E=race.events;if(!E)return;if(this.ev>E.length)this.ev=0;for(;this.ev<E.length;this.ev++){const e=E[this.ev];if(!e)continue;const k=race.karts.find(k=>k.id===e.id);if(!k)continue;if(race.live)this.mark(e,k,race);const p=num(k.pos,9);
      const w=e.type==='spin'?1:e.type==='off'?.85:e.type==='contact'?.45+.4*num(e.force,.3):0;
      if(w&&num(race.t)>1.5&&race.state!=='done'){const g=w*(1.15-p*.028);if(g>.55&&(!this.alert||g>this.alert.g||this.now-this.alert.t>4)&&this.now-num(this.last.inc,-99)>7)this.alert={k,other:race.karts.find(o=>o.id===e.other)||null,g,t:this.now,type:e.type}}}}
  // ------------------------------------------------------------ qualifying
  mark(e,k,race){const x=this.laps[k.id]||(this.laps[k.id]={n:0,up:0,off:0,done:-99,good:false});
    if(e.type==='sector'){const c=e.best;x.n++;x.up=c==='purple'?Math.max(x.up,0)+1:c==='green'?Math.max(x.up,0)+.6:c?x.up-.5:x.up;if(k===this.focus)this.split=this.now}
    else if(e.type==='lap'){x.good=num(k.best,999)>=num(e.time)-1e-3;x.done=this.now;x.n=0;x.up=0;x.off=0;if(k===this.focus)this.split=this.now}
    else if(e.type==='off'||e.type==='spin'||e.type==='limits'||e.type==='lapDeleted')x.off=1}
  // how much a kart in qualifying is worth showing: a lap that is getting better counts more the closer it comes to the line
  worth(race,k){const st=stage(k),rest=Math.min(1,(this.now-num(this.seen[k.id],-60))/60);if(st==='out')return inLane(k)?0:k.wall?.phase==='cool'?.06+.06*rest:k.wall&&k.wall.next==='push'&&mod(num(k.dist),L)>L*.8?.5:.2+.14*rest+.1*mod(num(k.dist),L)/L;if(st!=='fly')return 0;
    const x=this.laps[k.id],u=mod(num(k.dist),L)/L,up=x?x.up:0;let w=.42+.16*rest+.1*(1-num(k.pos,9)/Math.max(1,race.karts.length))+up*(.16+.34*u)+(up>=0?.22*u*u:0);if(x&&x.off)w*=.45;if(num(k.v)<4)w*=.4;
    const tl=(1-u)*L/Math.max(10,num(k.v));if(this.focus!==k)w*=tl<1.9?.1:tl>2.5&&tl<5.6?.55:1; // too late to join, or too little time for a picture before the finish camera
    if(u<.05&&x&&this.now-x.done<4&&this.focus!==k)w*=.7;return w}
  qualiStory(race){const old=this.focus,K=race.karts,pick=(k,why,h)=>{this.focus=k;this.rival=null;this.story=why;this.hold=h;return old!==k};
    if(this.followId!=null){const k=K.find(k=>k.id===this.followId);if(k)return pick(k,'follow',0)}
    if(this.alert){const a=this.alert;if(this.now-a.t>2.5||inLane(a.k))this.alert=null;else if(this.now-a.t>.18&&this.mode==='tv'&&this.story!=='line'){this.alert=null;this.last.inc=this.now;return pick(a.k,'incident',4)}}
    let head=null,go=null,back=null,run=0,b=null,bw=0;
    for(const k of K){const st=stage(k),lane=(st==='pit'||st==='out')&&inLane(k);
      if(lane){if(k.x>LX+1||st==='out'){if(!go||k.x<go.x)go=k}else if(st==='pit'&&k.x>XQ&&k.z>-75&&(!head||k.x>head.x))head=k}
      if(st==='fly'||st==='out'&&!lane)run++;if(st==='in'&&num(k.v)>2&&(!back||num(k.pos,9)<num(back.pos,9)))back=k;
      const w=this.worth(race,k);if(w>bw){bw=w;b=k}}
    // karts leaving: the first few of the session one after the other, later only when nobody is on a lap and the lane has not been seen for a while
    const f=old&&K.includes(old)?old:null;
    if(f&&this.story==='leaving'&&stage(f)!=='in'&&(inLane(f)||mod(num(f.dist),L)<PIT.join.s+14))return false;
    // the wall sends a car out: shown from its garage, early in the session and again when the second runs begin
    if(race.qs&&race.state==='race'&&(this.story!=='flying'||this.hold<=0)&&this.now-num(this.last.go,-99)>(this.left<3?14:run>9?95:55)){const g=K.find(k=>k.wall.go&&k.rail==='out'&&!k.away);if(g){this.left++;this.last.go=this.now;return pick(g,'leaving',2)}}
    // a car is being pushed back and gets its new wheels: worth a look now and then, when nobody is about to finish a lap
    if(CAR&&race.qs&&race.state==='race'&&(this.story!=='flying'||this.hold<=0)&&this.now-num(this.last.svc,-99)>70&&!K.some(k=>stage(k)==='fly'&&(L-mod(num(k.dist),L))/Math.max(10,num(k.v))<14)){const g=K.find(k=>k.rail==='in'&&k.spot&&k.spot.l-k.l<30&&k.spot.l-k.l>9&&num(k.v)>3);if(g){this.last.svc=this.now;return pick(g,'service',26)}}
    if(f&&this.story==='service'&&this.hold>0&&(f.rail==='in'||f.rail==='push'))return false;
    if(go&&!race.qs&&(this.left<3||this.now-num(this.last.go,-99)>22&&!K.some(k=>stage(k)==='fly'))&&go.x<LX+9*NEAR&&(this.story!=='flying'||this.hold<=0)){this.left++;this.last.go=this.now;return pick(go,'leaving',2)}
    if(!run&&!go){if(head)return pick(head,'queue',0)&&this.story!=='queue';if(back)return f===back?false:f&&stage(f)==='in'&&num(f.v)>2&&this.hold>0?false:pick(back,'back',6);if(CAR&&race.state!=='done'){if(f&&this.story==='garage'&&this.hold>0)return false;const G=K.filter(k=>k!==f&&indoors(k)),sv=G.filter(k=>k.svc&&k.svc.change&&k.svc.t<9);if(sv.length)return pick(sv[0],'garage',Math.max(6,19-sv[0].svc.t));if(G.length)return pick(G[Math.floor(this.rnd()*G.length)],'garage',6)}return f?false:pick(race.order[0]||K[0],'wrap',0)}
    if(!b){if(f)return false;return pick(go||head||race.order[0],'on track',2)}
    if(f&&this.story==='line'){if(this.now-num(this.laps[f.id]&&this.laps[f.id].done,-99)<1.7)return false}
    const fs=f?stage(f):'',why=stage(b)==='fly'?'flying':'on track';if(!f||this.story==='queue'||this.story==='leaving'||fs!=='fly'&&fs!=='out')return pick(b,why,5);
    if(fs==='fly'&&!inLane(f)&&this.story!=='incident'){const tl=(L-mod(num(f.dist),L))/Math.max(10,num(f.v)),x=this.laps[f.id];if(tl<5&&!(x&&(x.off||x.up<0))||this.story==='line'&&tl<9){this.story='line';return false}} // nobody leaves a lap that is about to end
    if(b===f){this.story=this.story==='incident'&&this.hold>0?'incident':why;return false}
    if(this.shot&&this.shot.sector&&fs==='fly'){this.story='flying';return false}
    const near=(L-mod(num(b.dist),L))/Math.max(10,num(b.v)),x=this.laps[b.id],hot=stage(b)==='fly'&&near<14&&near>4&&x&&x.up>.5;
    if(bw>this.worth(race,f)+(this.story==='line'?-9:hot?.12:this.hold>0?.6:.1)&&!(this.story==='incident'&&this.hold>0))return pick(b,why,8+this.rnd()*5);return false}
  qualiShot(race){const cur=this.shot,k=this.focus,why=this.story,min=this.age>=MIN_SHOT,sp=(kind,o)=>({kind,name:LABEL[kind],type:kind,...o});
    if(why==='service'&&(k.rail==='in'||k.rail==='push'&&num(k.l)>3.2)){if(!cur||cur.kind!=='slide'||this.changed||this.force)return sp('slide');return null} // turns in, goes up on the jack and is pushed back
    if(k.svc&&k.svc.t>3.4&&k.svc.t<(k.svc.change?Math.max(...k.svc.corner)+6.5:11)&&k.stage==='parked'){if(!cur||cur.kind!=='work'||this.changed||this.force)return sp('work');return null} // close to the wheels
    if(CAR&&race.state!=='done'&&indoors(k,cur?.kind==='bay'||cur?.kind==='work')){if(!cur||cur.kind!=='bay'||this.changed||this.force)return sp('bay');return null} // still in the garage
    if(why==='wrap'||race.state==='done')return undefined;
    if(why==='queue'||why==='follow'&&stage(k)==='pit'&&k.x>XQ&&k.x<LX+1){const kd=cur&&cur.kind;if(kd==='queue')return this.age>6.5?sp('head'):null;if(kd==='head')return this.age>8?(race.pit&&race.pit.green||this.followId!=null?sp('queue'):this.pad()):null;if(kd==='pad')return this.age>6.4?sp('queue'):null;return sp('queue')}
    if(inLane(k)||why==='leaving'){const n=stage(k)==='in'||stage(k)==='done'||k.x<XQ&&stage(k)!=='out'?'entry':'exit',c=this.pit[n];
      if(cur&&cur.kind==='head'&&!this.force&&k.x<LX+6&&this.age<9)return null; // stay for the green light and the first metres
      if(n==='entry'&&(CAR?k.x>-190||k.x<-330:k.x<-86||k.z<-76||k.x>-30))return cur&&cur.kind==='chase'?null:sp('chase');
      if(cur===c){if(this.changed)this.op.whip=.9;return null}return min||!cur||this.force||cur.pit||cur.kind==='queue'||cur.kind==='head'?c:(this.changed?this.defer():0,null)}
    if(cur&&(cur.pit||cur.kind==='queue'||cur.kind==='head'||cur.kind==='pad'||cur.kind==='bay'||cur.kind==='slide'||cur.kind==='work'))return this.choose(race);
    if(!cur||this.force)return undefined;
    const st=stage(k);
    if(this.changed){if(st==='fly'&&why!=='incident'){const tl=(L-mod(num(k.dist),L))/Math.max(10,num(k.v)),c=this.cams.find(c=>c.name==='Finish line');if(c&&tl<5&&this.remain(c.q,k)[0]>1.2){this.story='line';if(cur===c){this.op.whip=.7;this.len=this.age+8;return null}return min?c:(this.defer(),null)}}return undefined}
    if(st==='fly'){const u=mod(num(k.dist),L),tl=(L-u)/Math.max(10,num(k.v));
      if(cur.sector){if(this.split>cur.t0||mod(num(k.dist)-cur.from,L)>L*.46||num(k.v)<5||k.incident||tl<2.7){}else return null}
      if((why==='line'||why==='flying')&&cur.name!=='Finish line'&&tl<3.4&&(min||tl<2.6&&this.age>1)){const c=this.cams.find(c=>c.name==='Finish line');if(c&&this.remain(c.q,k)[0]>1.2)return c}
      if(cur.name==='Finish line'&&(u>L-75*NEAR||u<26*NEAR))return null;
      // one whole sector from the kart, from the split to the next one
      if(this.now-this.split<1.6&&min&&why!=='incident'&&u<L*.75&&num(k.v)>8&&this.now-num(this.last.sector,-25)>48&&(this.now-num(this.last.sector,-25)>110||!race.karts.some(o=>o!==k&&stage(o)==='fly'&&mod(num(o.dist),L)>L*.6&&this.worth(race,o)>.6))){this.last.sector=this.now;return{t0:this.now+3,kind:'hoop',name:LABEL.hoop,type:'hoop',rigid:true,sector:true,from:num(k.dist)}}}
    return undefined}
  // returns {k,rival,why,w}: the most interesting thing on the circuit
  best(race){const O=race.order,laps=num(race.laps,8);let b=null;const put=(k,rival,why,w)=>{if(k&&(!b||w>b.w))b={k,rival,why,w}};
    const lead=O.find(k=>!k.fin),P1=O[0];
    if(race.state==='done')return{k:P1,rival:null,why:'wrap',w:9};
    if(P1&&!P1.fin&&num(P1.lap)>=laps){const left=L-mod(num(P1.dist),L);put(P1,O[1]&&this.gapAhead(race,O[1])<1.3?O[1]:null,'last lap',left<L*.42?6:2)}
    const C=race.sc;if(C&&lead&&P1&&!P1.fin){const p=C.phase,k=C.front&&!C.front.fin?C.front:P1; // behind the safety car: pick up, lights off, restart
      if(p==='out'&&C.dist-(C.lap0||C.dist)<900||p==='free'||p==='in'&&mod(PIT.leave.s-C.dist)<700)put(k,O[O.indexOf(k)+1]||null,'safety car',2.4);else if(p==='go'&&race.t-C.t1<11)put(k,O[O.indexOf(k)+1]||null,'restart',4)}
    if(P1&&P1.fin&&lead){ // flag: the finishers as they come
      if(this.focus&&this.focus.fin&&mod(num(this.focus.dist),L)<26&&!this.force&&num(this.focus.v)>5)put(this.focus,this.rival,'finish',7);
      const tl=(L-mod(num(lead.dist),L))/Math.max(10,num(lead.v));if(tl<7)put(lead,O[O.indexOf(lead)+1]||null,'finish',5);
      if(P1.gest>.05&&(this.story==='winner'||this.now-num(this.last.winner,-99)>10))put(P1,null,'winner',7.5);} // the winner celebrates: that is the picture
    for(let i=0;i<O.length;i++){const k=O[i];if(k.fin&&lead)continue;const g=this.gapAhead(race,k),a=O[i-1];const rest=Math.min(1,(this.now-num(this.seen[k.id],-60))/60),pw=1-.045*i;
      let w=.28*pw+.12*rest;if(i===0)w+=.12;put(k,null,i?'on track':'leader',w);
      if(a&&g<1.15&&!(C&&C.phase!=='go')){const near=1-g/1.15,close=cl((num(k.v)-num(a.v))*.12,-.1,.25),chain=O[i+1]&&this.gapAhead(race,O[i+1])<.5?.08:0;put(k,a,g<.32?'overtake':'battle',(.52+.5*near+close+chain)*pw+.14*rest)}}
    return b}
  storyStep(race){if(race.live&&race.state!=='done'&&(race.pit||race.state!=='grid')){return this.qualiStory(race)}const old=this.focus,K=race.karts;let n=null;
    const pick=(k,r,why,h)=>{this.focus=k;this.rival=r||null;this.story=why;this.hold=h};
    if(old&&!K.includes(old))this.focus=null; // race restarted
    if(this.followId!=null){const k=K.find(k=>k.id===this.followId);if(k){const O=race.order,i=O.indexOf(k),g=this.gapAhead(race,k),b=O[i+1]?this.gapAhead(race,O[i+1]):99;pick(k,g<1&&g<=b?O[i-1]:b<1?O[i+1]:null,'follow',0);return old!==k}}
    if(this.alert&&this.now-this.alert.t>.18&&this.mode==='tv'){const a=this.alert;this.alert=null;if(this.now-a.t<2.5&&!(this.story==='last lap'&&race.order[0]!==a.k)&&this.story!=='finish'){this.last.inc=this.now;pick(a.k,a.other,'incident',4.6);return old!==a.k}}
    if(race.lap0===2&&race.clock-race.formAt>4){const n=Math.floor((race.clock-race.formAt)/16),O=race.order,m=O.length,i=[0,3,m>>1,1,m-1,6,m>>2,2][n%8]%m;pick(O[i],null,'grid',0);return old!==this.focus}
    if(race.state==='grid'||!race.order.length){pick(race.order[0]||K[0],null,'grid',0);return old!==this.focus}
    n=this.best(race);if(!n)return false;
    if(race.state==='done'){const c=Math.floor(this.wrapT/5.2)%6;pick(race.order[Math.min([0,1,0,2,2,0][c],race.order.length-1)],null,c===4?'field':c===5?'paddock':'wrap',0);if(c!==this.wrapN){this.wrapN=c;return true}return false}
    if(!this.focus){pick(n.k,n.rival,n.why,6);return true}
    if(n.k===this.focus){this.rival=n.rival||(this.rival&&Math.abs(num(this.rival.dist)-num(old.dist))<18*NEAR?this.rival:null);this.story=this.hold>0&&this.story==='incident'?'incident':n.why;return false}
    // the two karts of a battle swapped places: same story
    if(this.rival&&n.k===this.rival&&n.rival===old&&this.hold>0){this.rival=old;this.focus=n.k;this.story=n.why;return 'pan'}
    const cur=this.scoreOf(race,this.focus),need=n.w>=5?0:this.hold>0?.5:.06;
    if(n.w>cur+need&&!(this.story==='incident'&&this.hold>0)){pick(n.k,n.rival,n.why,n.w>=5?3:9+this.rnd()*6);return true}
    if(this.rival&&Math.abs(num(this.rival.dist)-num(old.dist))>22*NEAR)this.rival=null;return false}
  scoreOf(race,k){const O=race.order,i=O.indexOf(k),g=this.gapAhead(race,k);if(k.fin&&O.some(o=>!o.fin))return 0;let w=.28*(1-.045*i)+(i?0:.12);if(g<1.15)w=(.52+.5*(1-g/1.15))*(1-.045*i);if(O[i+1]&&this.gapAhead(race,O[i+1])<.6)w=Math.max(w,.7*(1-.045*i));return w}
  // ------------------------------------------------------------ choosing the next shot
  pad(){const n=this.padN=num(this.padN)+1;return{kind:'pad',name:LABEL.pad,type:'pad',n:n%(this.W.pads||PADS).length}}
  axis(x,z,k){const p=this.pose(k,this.pa),dx=p.x-x,dz=p.z-z,D=Math.hypot(dx,dz)||1;return(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))/D} // + kart crosses frame one way, - the other, 0 head-on
  choose(race){const k=this.focus,need=(MIN_SHOT+.25)*Math.max(1,this.rate),cur=this.shot,S=[],v=num(k.v),battle=!!this.rival&&Math.abs(num(this.rival.dist)-num(k.dist))<14*NEAR,inc=this.story==='incident';
    const p=this.pose(k,this.p),px=p.x,pz=p.z,ca=cur?cur.axis:0;let bear=null;if(cur&&!cur.rigid){bear=Math.atan2(this.o.x-px,this.o.z-pz)}
    const add=(shot,w)=>S.push([w,shot]);const used=n=>this.now-num(this.last[n],-999);
    for(const c of this.cams){if(c===cur)continue;const[t,q]=this.remain(c.q,k);if(t<need)continue;
      if(!this.los(c.x,c.y,c.z,px,p.y+WHEEL,pz))continue;
      let w=q+.32*sm(need,need+3,t)+.40*sm(25,170,used(c.name));const ax=this.axis(c.x,c.z,k);if(Math.abs(ax)>.3&&Math.abs(ca)>.3&&ax*ca<0)w-=.75;
      if(bear!=null){const a=Math.abs(wrap(Math.atan2(c.x-px,c.z-pz)-bear));w-=.4*sm(.55,.15,a)}
      if(cur&&cur.type===c.type)w-=.16;if(c.type==='kerb'||c.type==='stand'||c.type==='gantry')w+=.42*sm(60,140,used(c.name));if(c.type==='fence')w+=.14;if(battle&&c.type==='long')w+=.12;if(inc&&(c.type==='tower'||c.type==='crane'))w+=.1;
      const own=mod(num(k.dist)-c.win[0],L)<c.win[1]-c.win[0];if(own)w+=.3;else w-=.3*sm(45*FAR,85*FAR,Math.hypot(c.x-px,c.z-pz));
      if(this.story==='last lap'||this.story==='finish'||this.story==='line'){const tl=(L-mod(num(k.dist),L))/Math.max(10,v);if(tl<7&&c.name==='Finish line')w+=3}
      if(c.hero)w+=.5*sm(35,100,used(c.name));add(c,w)}
    // a broadcast mixes fixed positions with pictures from the air and from the karts
    const sinceAir=this.now-num(this.last.air,-20),sinceKart=this.now-num(this.last.kart,-20),flying=(S.length?0:.2)+.55*sm(14,38,sinceAir),mounted=.75*sm(28,70,sinceKart)*(num(race.t)>18?1:0);
    const mv=(m,w,cd)=>{if(cur&&cur.kind===m)return;const u=used(m);add({kind:m,name:LABEL[m],type:m,rigid:m==='hoop'||m==='nose'||m==='helmet'},w-(u<cd?.9*(1-u/cd)+.25:0))};
    const okFly=m=>{const[t]=this.remain(this.q3[m],k);return t>=need};const r=this.rate>2.2?.5:0;
    if(okFly('drone'))mv('drone',.74+flying+r+(battle?.1:0),42);if(okFly('lead'))mv('lead',.72+flying+r+(battle?.12:0),55);
    mv('heli',.68+flying+r+(battle?.05:0)+(num(race.t)<25?.12:0),50);
    if(!inc){if(v>8){if(!race.live)mv('hoop',mounted+.66+(battle?.12:0),75);mv('nose',mounted+.62+(this.story!=='battle'?0:-.1),110);mv('helmet',mounted+.56,150);mv('chase',mounted+.64+r,70)}}
    if(!S.length)mv('heli',1,0);if(!S.length)add({kind:'drone',name:LABEL.drone,type:'drone'},0);
    for(const s of S)s[0]+=this.rnd()*.12;S.sort((a,b)=>b[0]-a[0]);return S[0][1]}
  // where a crane beyond the first corner sees the most of the way there
  corner1(race){const s1=race.t1s;let b=null,bw=2.9;for(const ds of[35,60,90,125])for(const side of[-race.t1side,race.t1side])for(const y of[9,13]){const q=T.pos(s1+ds,side*(HALF+11),this.q),x=q.x,z=q.z,g=this.h(x,z);if(Math.abs(g-q.y)>9)continue;const Y=Math.max(g,q.y)+y;let w=0;for(const t of[-200,-140,-90,-45,-10,15]){const e=T.pos(s1+t,0,this.pb);if(this.los(x,Y,z,e.x,e.y+.7,e.z))w+=1}
      const e=T.pos(s1-60,0,this.pb);if(Math.hypot(e.x-x,e.z-z)<45)w-=1;w-=ds*.002;if(w>bw){bw=w;b={x,y:Y,z}}}return b}
  begin(shot,race){const k=this.focus;if(this.shot&&this.shot.name){const c=this.shot;this.last[c.kind==='fixed'?c.name:c.kind]=this.now;if(['drone','lead','heli'].includes(c.kind))this.last.air=this.now;if(c.rigid||c.kind==='chase')this.last.kart=this.now}
    this.shot=shot;this.age=0;this.simAge=0;this.lost=0;this.cut=true;this.op.first=true;this.shotName=shot.name;this.len=shot.kind==='fixed'?6.5+this.rnd()*3:shot.rigid?4+this.rnd()*1.6:5.5+this.rnd()*2.5;if(shot.name==='Finish line')this.len=16;this.op.phase=this.rnd()*90;
    if(shot.kind==='heli')this.heliStart(k);if(shot.kind==='orbit'){this.orb=1.0*(this.rnd()<.5?-1:1);if(race.live){const p=this.pose(k,this.pa),ok=g=>{for(let i=0;i<3;i++){const a=p.yaw+g*(1-i*.25),x=p.x+Math.sin(a)*OR,z=p.z+Math.cos(a)*OR;if(this.solid[Math.round(z+this.oz)*this.gx+Math.round(x+this.ox)]||!this.los(x,Math.max(p.y,this.h(x,z))+1.25,z,p.x,p.y+.5,p.z))return false}return true};for(const g of[this.orb,-this.orb,this.orb*2.2,-this.orb*2.2])if(ok(g)){this.orb=g;break}}}this.fs=null;this.hist.push(shot.name);if(this.hist.length>40)this.hist.shift()}
  heliStart(k){const p=this.pose(k,this.pa);let best=-9,ba=0;for(let i=0;i<12;i++){const a=i/12*6.283;let w=0;for(let t=0;t<7;t+=1){const s=num(k.dist)+t*Math.max(6,num(k.v)),c=path(s,this.q),b=a+t*.05,e=T.pos(s,0,this.pb);if(this.los(c.x+Math.sin(b)*HR,c.y+HH,c.z+Math.cos(b)*HR,e.x,e.y+.6,e.z))w+=1}
      w+=.8*Math.cos(wrap(a-(p.yaw+Math.PI)))-(this.shot&&Math.abs(this.shot.axis||0)>.3&&Math.sign(Math.sin(wrap(a-p.yaw)))*this.shot.axis>0?.0:0);if(w>best){best=w;ba=a}}this.heli={a:ba,h:HH,s:num(k.dist)}}
  tv(race){if(race.live&&race.state!=='done'&&(race.pit||race.state!=='grid')){const n=this.qualiShot(race),g=this.shot&&(this.shot.kind==='grid'||this.shot.kind==='lights');if(n)return n;if(n===null&&!g)return n;if(g||race.state==='grid')return{kind:'queue',name:LABEL.queue,type:'queue'}} // nobody stands on the grid while times are set
    const st=race.state,cur=this.shot,special=(kind,o={})=>({kind,name:LABEL[kind],type:kind,...o});
    if(st==='grid'&&race.rolling){const d=num(race.karts[0].dist);if(d>14-CORR0){if(cur&&cur.kind==='files')return null;return special('files')}} // the field behind the pole kart, then a long lens down the straight as the two files come at us
    else if(cur&&cur.kind==='files'){if(num(race.t)<2.5||num(race.karts[0].dist)<26&&num(race.t)<4)return null;return this.choose(race)}
    else if(race.lap0===2){if(!cur||this.force||['grid','lights','pad'].includes(cur.kind)&&num(race.clock)-race.formAt>(cur.kind==='pad'?0:5))return this.choose(race);if(cur.kind==='grid')return null}
    else if(st==='grid'){const c=race.lap0===1?num(race.clock):race.lap0===3?0:num(race.clock)-num(race.l0);if(race.lap0===3&&cur&&!['grid','lights'].includes(cur.kind))return special('grid');if(cur&&cur.kind==='grid'&&this.age<.25&&this.held>0)return this.pad(); // the paddock first, then the walk along the grid
      if(cur&&this.held>.6&&c<1.4&&(cur.kind==='grid'||cur.kind==='pad')){if(this.age<(cur.kind==='pad'?4.3:5))return null;return cur.kind==='pad'?special('grid'):this.pad()}if(cur&&cur.kind==='pad'&&this.held<.6&&this.age<1.2)return null;if(!cur||!['grid','lights'].includes(cur.kind))return special(c<1.6?'grid':'lights');if(cur.kind==='grid'&&(num(race.lightsOn)>=1||c>2.8)&&this.age>=MIN_SHOT)return special('lights');return null}
    if(CAR&&race.t1s&&!race.live&&num(race.t)<70){ // the start of a car race: a crane beyond the first corner, then the pack from the air
      const O=race.order,s8=num((O[Math.min(O.length-1,7)]||O[0]).dist);
      if(cur&&cur.kind==='lights'){if(num(race.t)>1.5&&this.age>=MIN_SHOT||num(race.t)>2.6){this.t1c=this.corner1(race);return special(this.t1c&&race.t1s>150&&race.t1s<340?'turn1':'pack')}return null}
      const lead=num(O[0].dist),toT1=this.t1c&&race.t1s>=340;
      if(cur&&cur.kind==='turn1'){if(s8>race.t1s+22||this.age>16)return toT1?this.choose(race):special('pack');return null}
      if(cur&&cur.kind==='pack'&&!this.force){if(toT1&&lead>race.t1s-num(O[0].v)*3.2-60&&lead<race.t1s&&this.age>2)return special('turn1');if(this.age>(s8<race.t1s?14:7.5))return this.choose(race);return null}}
    if(cur&&cur.kind==='lights'){if(num(race.t)>1&&this.age>=MIN_SHOT||num(race.t)>2.5){const c=this.cams.find(c=>c.name==='Main straight');return c&&num(this.focus.dist)<45&&this.remain(c.q,this.focus)[0]>=MIN_SHOT?c:this.choose(race)}return null}
    if(cur&&cur.kind==='grid')return this.choose(race);
    if(st==='done')return cur&&(!this.changed&&['orbit','heli','pad'].includes(cur.kind)||this.age<MIN_SHOT&&!this.defer())?null:this.story==='paddock'?this.pad():this.story==='field'?special('heli'):special('orbit');
    if(this.story==='winner'&&this.mode==='tv'){if(cur&&cur.kind==='nose'&&!this.changed||!cur||this.force||this.age>1.1){this.last.winner=this.now;return cur&&cur.kind==='nose'&&!this.changed?null:special('nose',{rigid:true,high:CAR})}this.defer();return null}
    if(!cur||this.force)return this.choose(race);
    const k=this.focus,ch=this.changed,min=this.age>=MIN_SHOT;
    if(ch){ // new subject: pan to it if this camera already has it, otherwise cut
      const inc=this.story==='incident';if(cur.kind==='fixed'){const[t]=this.remain(cur.q,k),p=this.pose(k,this.p),a=Math.abs(wrap(Math.atan2(p.x-this.o.x,p.z-this.o.z)-this.op.a));if(t>2.2&&a<(inc?.7:.35)&&this.los(this.o.x,this.o.y,this.o.z,p.x,p.y+.2,p.z)){this.op.whip=.7;return null}}
      if(min||inc&&this.age>.9)return this.choose(race);this.defer();return null}
    const tl=(L-mod(num(k.dist),L))/Math.max(10,num(k.v));
    if((this.story==='last lap'||this.story==='finish')&&cur.name!=='Finish line'&&!k.fin&&num(k.lap)>=num(race.laps,8)-0&&tl<3.6&&(min||tl<2.6&&this.age>1&&this.story==='last lap')){const c=this.cams.find(c=>c.name==='Finish line');if(c&&this.remain(c.q,k)[0]>1.2)return c}
    if(!min)return null;
    if(cur.kind==='fixed'){const[t]=this.remain(cur.q,k,2);if(cur.name==='Finish line'&&(this.story==='finish'||this.story==='last lap')&&(mod(num(k.dist),L)>L-75*NEAR||mod(num(k.dist),L)<26*NEAR))return null;
      if(t<.4||this.lost>.45)return this.choose(race);
      if(this.age>this.len){const n=this.choose(race);if(n.kind!=='fixed'&&t>1.5&&this.rnd()<.6){this.len+=1.2;return null}return n}
      return null}
    if(cur.kind==='drone'||cur.kind==='lead'){const[t]=this.remain(this.q3[cur.kind],k,2);if(t<.4)return this.choose(race)}
    if(this.lost>.7||this.age>this.len||(cur.rigid||cur.kind==='chase')&&(num(k.v)<5||k.incident))return this.choose(race);return null}
  // ------------------------------------------------------------ per frame
  update(dt,race){dt=cl(num(dt),0,1);this.cut=false;if(this.guest)return this.stay(dt,race);if(!race||!race.karts||!race.karts.length)return;if(this.scene?.on&&race.state==='done'&&this.scene.race===race&&this.afterwards(dt,race))return;if(this.aside(dt,race))return;
    let sdt=dt;if(Number.isFinite(race.clock)){if(this.clock!=null&&race.clock>=this.clock)sdt=race.clock-this.clock;else if(this.clock!=null)this.reset();this.clock=race.clock}
    this.held=sdt>0&&sdt<dt*.3?num(this.held)+dt:0; // the graphics introduce the grid and let the clock creep
    if(race!==this.race){if(this.race)this.reset();this.race=race}
    if(race.state==='done'){sdt=Math.max(sdt,dt);this.wrapT=num(this.wrapT)+dt}else this.wrapT=0;
    if(dt>1e-4&&sdt>0)this.rate+=(cl(sdt/dt,.1,8)-this.rate)*Math.min(1,dt*3);
    if(race.state==='grid'&&sdt>0)sdt=Math.max(sdt,dt); // the graphics hold the clock back while the grid is introduced; the cameras keep moving
    if(sdt>0){this.now+=sdt;this.age+=dt;this.simAge+=sdt;this.hold-=sdt}
    const was=this.was||(this.was={}),al=this.alert;was.focus=this.focus;was.rival=this.rival;was.story=this.story;was.alert=al;this.events(race);if(this.alert)was.alert=this.alert;this.changed=this.storyStep(race);if(!this.focus)this.focus=race.karts[0];const k=this.focus;
    if(this.changed==='pan'){this.op.whip=.5;this.changed=false}
    let n=null;if(this.mode==='tv'){n=this.tv(race)}else{const want={chase:'chase',onboard:this.nose?'nose':'hoop',helmet:'helmet',heli:'heli'}[this.mode],bay=indoors(k,this.shot?.kind==='bay')&&(want==='chase'||want==='heli');if(bay){if(this.shot?.kind!=='bay'||this.changed||this.force)n={kind:'bay',name:LABEL.bay,type:'queue'}}else{if(this.changed&&!this.force&&this.shot&&this.shot.kind===want&&this.age<5){this.defer();this.changed=false}
      if(this.force||this.changed||!this.shot||this.shot.kind!==want||want==='heli'&&this.lost>1&&this.age>MIN_SHOT)n={kind:want,name:LABEL[want],type:want,rigid:want!=='chase'&&want!=='heli'}}}
    if(n)this.begin(n,race);this.force=false;this.seen[this.focus.id]=this.now;
    this.film(sdt,race,this.focus)}
  // a marshal runs out for a piece on the road: from behind the barrier, a little further on
  fetched(dt,race){const J=(race.jobs||[]).find(J=>J.work==='dash'&&J.wt<1.2&&!J.shown);if(!J)return false;const B=J.crew[1],d=J.d,o={},q={get x(){return B.x},get z(){return B.z},get over(){return J.work==='done'||J.work==='drop'||J.work==='ready'||J.work==='home'&&J.wt>2.2}};let b=null;
    for(const[f,l]of[[13,2.2],[17,2.6],[-13,2.2],[10,3.4],[22,2.4]]){const S=J.side>0?0:1,i=((Math.floor((d.s+f)/T.ds)%T.N)+T.N)%T.N;T.pos(d.s+f,J.side*(Math.max(WALLD[S][i],HALF+2)+l),o);const y=this.h(o.x,o.z)+2.1;if(T.dist(o.x,o.z)>HALF+3&&this.los(o.x,y,o.z,d.x,this.h(d.x,d.z)+.9,d.z)){b={x:o.x,y,z:o.z};break}}
    if(!b)return false;J.shown=true;this.away={...b,q,t:0,ph:this.now};this.last.aside=this.now;this.cut=true;return this.aside(dt,race)}
  // a marshal takes a stranded driver on to his scooter (scooter.js): shown for a few seconds if nothing else is going on, once for each ride, and dropped as soon as something happens
  aside(dt,race){const a=this.away;if(!a){if(this.mode!=='tv'||this.followId!=null||race.state!=='race'||race!==this.race||!this.shot||this.alert||this.age<(race.jobs?.some(J=>J.work==='dash'&&!J.shown)?1:MIN_SHOT)||/^(incident|last lap|finish)$/.test(this.story)&&this.hold>0||race.order[0]?.lap>=race.laps||this.now-num(this.last.inc,-99)<6||this.now-num(this.last.aside,-99)<45)return false;
      const k=(race.recs||[]).find(k=>k.rec.ride?.st==='board'&&k.rec.ride.t>.3&&k.rec.ride.t<2.4&&!k.rec.ride.shown);if(!k)return this.fetched(dt,race);const q=k.rec.ride,s=Math.sin(q.yaw),c=Math.cos(q.yaw),e=-(q.hand||1);let b=null; // from the side away from the track, a little ahead of them
      for(const[f,l]of[[7.5,3.6],[8.5,2.6],[5.5,4.2],[9.5,.8]]){const x=q.x+s*f+c*l*e,z=q.z+c*f-s*l*e,y=this.h(x,z)+1.65;if(T.dist(x,z)>HALF+20&&this.los(x,y,z,q.x,this.h(q.x,q.z)+1.1,q.z)){b={x,y,z};break}}if(!b)return false;q.shown=true;this.away={...b,q,t:0,ph:this.now};this.last.aside=this.now;this.cut=true;return this.aside(dt,race)}
    const q=a.q,first=!a.t;this.events(race);const sdt=race.clock>=this.clock?race.clock-this.clock:0;this.clock=race.clock;this.now+=sdt;a.t+=dt;if(this.alert||this.mode!=='tv'||this.followId!=null||race!==this.race||race.state!=='race'||q.over||q.st==='go'&&q.t>3.2||a.t>12){this.away=null;this.force=true;return false}
    const o=this.o,ty=this.h(q.x,q.z)+.95,e=first?1:1-Math.exp(-dt*3.5);a.x1=first?q.x:a.x1+(q.x-a.x1)*e;a.z1=first?q.z:a.z1+(q.z-a.z1)*e;o.x=a.x;o.y=a.y+this.shake(a.ph+a.t,.7)*.008;o.z=a.z;this.up.set(0,1,0);const D=Math.hypot(a.x1-o.x,a.z1-o.z);this.put(a.x1+this.shake(a.ph+a.t+9,.6)*.012,ty,a.z1,cl(2*Math.atan(1.45/D)/DEG,14,34),.1);
    this.cut=first;this.shotName=LABEL.aside;this.hideHelmet=false;this.sees=true;this.lost=0;this.subject.set(q.x,ty-.4,q.z);this.focusDist=D;return true}
  // after the session (js/afterrace.js): calm pictures of who climbs out, who comes for him, how the kart goes back and what is done to it. The first few tell the story, with a jump in time at the cut; then it runs on by itself
  afterwards(dt,race){const S=this.scene,A=S.A,o=this.o;let s=this.sc;if(s&&(s.S!==A.K||s.f!==this.followId))s=null;this.wrapT=num(this.wrapT)+dt;
    if(!s||s.t>=s.len){const n=s?s.n+1:0,q=this.sceneOf(A,n,s);if(q){s=this.sc={...q,S:A.K,f:this.followId,n,t:0,first:true,ph:this.now+n*7};if(q.jump!=null&&q.jump>A.t){A.t=q.jump;S.place()}}else if(!s)return false;else s.len=s.t+3}
    this.now+=dt;const p=s.at(A.t),e=s.first?1:1-Math.exp(-dt*2.6);s.x=s.first?p.x:s.x+(p.x-s.x)*e;s.z=s.first?p.z:s.z+(p.z-s.z)*e;s.y=s.first?p.y:s.y+(p.y-s.y)*e;const u=s.t/s.len,D0=Math.hypot(s.x-s.cx,s.z-s.cz)||1,l=(u-.5)*s.slide;o.x=s.cx+(s.z-s.cz)/D0*l;o.z=s.cz-(s.x-s.cx)/D0*l;o.y=this.h(o.x,o.z)+s.up+this.shake(s.ph+s.t,.6)*.010;this.up.set(0,1,0);
    const ty=this.h(s.x,s.z)+s.y;this.put(s.x+this.shake(s.ph+s.t+9,.5)*.014,ty,s.z,s.fov,.1);this.cut=s.first;s.first=false;s.t+=dt;this.shotName=LABEL.after;this.hideHelmet=false;this.sees=true;this.lost=0;this.subject.set(s.x,ty-.3,s.z);this.focusDist=Math.hypot(s.x-o.x,s.z-o.z);const k=race.karts.find(k=>k.id===s.id);if(k)this.focus=k;this.shot=null;this.force=true;return true}
  // which picture next. n: how many there have been
  sceneOf(A,n,last){const ah=A.car?1.5:.5,E=[...A.K.values()].filter(e=>this.followId==null||e.id===this.followId),t=A.t,own=this.followId!=null,story=!own&&n<5,h=(e,q)=>((e.id*37+q*11)%17)/17,seen=this.seenA&&this.seenA.S===A.K?this.seenA:(this.seenA={S:A.K,m:{}}),new_=e=>seen.m[e.id]||0,skip=new Set(),best=(L,f)=>{let b=null,bs=1e9;for(const e of L){if(skip.has(e.id))continue;const q=f(e)+new_(e)*6;if(q<bs){bs=q;b=e}}return b};
    const mk={out:()=>{const e=best(E.filter(e=>e.tc>t-.2&&(own||story||e.tc<t+3)),e=>e.i*.35+Math.max(0,e.tc-t)*.12+(A.car?0:e.mate?3:0));if(!e)return null;const m=A.driver(e.id);return{id:e.id,jump:e.tc-1.1,t:e.tc+4,len:8.6,at:t=>{const p=A.man(m,t),q=A.kart(e.id,t),w=cl((t-e.tc)/3,0,1);return{x:p.x*.75+q.x*.25,z:p.z*.75+q.z*.25,y:.62+.62*w}},yaw:e.P.yaw+(m.S[1].side||1)*.95,d:[4.6,5.4,3.9],up:1.42,fov:29,slide:.5}},
      met:()=>{const e=best(E.filter(e=>e.greet&&e.greet[0]>t+1&&(own||story||e.greet[0]<t+6)),e=>(e.a.team?.kind==='family'?0:4)+Math.max(0,e.greet[0]-t)*.05);if(!e)return null;const m=A.driver(e.id),c=A.crew(e.id)[0];return{id:e.id,who:m,jump:e.greet[0]-2.4,t:e.greet[0]+1.5,len:Math.min(8,e.greet[1]-e.greet[0]+4),at:t=>{const p=A.man(m,t),q=A.man(c,Math.max(t,e.greet[0]));return{x:(p.x+q.x)/2,z:(p.z+q.z)/2,y:1.22}},yaw:e.P.yaw+(m.S[1].side||1)*1.5,d:[4.4,5.2,3.8],up:1.55,fov:27,slide:.5}},
      push:()=>{const e=best(E.filter(e=>e.go>t-1.5&&(own||story||e.go<t+8)||!story&&e.T.T1<t&&e.T.T2>t+9),e=>(e.job.kind==='repair'?0:5)+Math.max(0,e.go-t)*.04);if(!e)return null;const t0=Math.max(t,e.go-1),f=A.kart(e.id,t0+7);return{id:e.id,jump:e.go-1,t:t0+6,len:9.5,at:t=>{const q=A.kart(e.id,t);return{x:q.x+Math.sin(q.yaw)*ah,z:q.z+Math.cos(q.yaw)*ah,y:.72}},yaw:f.yaw+(A.car?Math.PI:0)+.5*(h(e,1)>.5?1:-1),d:[6.5,7.5,5.5],up:1.5,fov:32,slide:.8}},
      stand:()=>{if(A.car)return null;const e=best(E.filter(e=>e.T.T5>t+1&&(own||story||e.T.T5<t+8)),e=>(e.job.kind==='repair'?0:5)+Math.max(0,e.T.T5-t)*.03);if(!e)return null;return{id:e.id,jump:e.T.T5-1,t:e.T.T6+1.5,len:e.T.T8-e.T.T5+3.2,at:t=>{const q=A.kart(e.id,t);return{x:q.x+Math.sin(q.yaw)*.9,z:q.z+Math.cos(q.yaw)*.9,y:.8}},yaw:e.a.slot.yaw+.75*(h(e,2)>.5?1:-1),d:[5.6,6.5,4.8],up:1.55,fov:33,slide:.5}},
      work:()=>{const e=best(E.filter(e=>e.home<t-1.5||story&&e.home>0),e=>(e.job.kind==='repair'?0:4)+Math.max(0,e.home-t)*.12+h(e,n)*3);if(!e)return null;return{id:e.id,jump:e.home<t-1.5?null:e.home+2.5,t:Math.max(t,e.home+3),len:8.5,at:t=>{const q=A.kart(e.id,t);return{x:q.x+Math.sin(q.yaw)*(A.car?2.4:1.5),z:q.z+Math.cos(q.yaw)*(A.car?2.4:1.5),y:.95}},yaw:e.a.slot.yaw+(A.car?.35:.8)*(h(e,3)>.5?1:-1),d:[4.4,5.2,3.7],up:1.5,fov:32,slide:.6}}};
    const order=own?[['out','met','push','stand','work']]:story?[[['out','met','push','stand','work'][n]]]:[[['work','push','stand','met','out'][n%5]]],L=[...order[0],...(story?['push','stand','work','out']:['work','push','stand','out'])];
    for(const w of L){const q=mk[w]();if(!q)continue;if(!story&&!own)q.jump=null;if(own&&q.jump!=null&&q.jump>t+14)q.jump=null;let c=this.vantage(A,q);if(!own&&(w==='met'||w==='push'))for(let i=0;i<6&&(!c||c.cost>1.5);i++){skip.add(q.id);const v=mk[w]();if(!v)break;if(!story)v.jump=null;skip.add(v.id);const u=this.vantage(A,v);if(u&&(!c||u.cost<c.cost)){Object.assign(q,v);c=u}}skip.clear();if(!c)continue;seen.m[q.id]=(seen.m[q.id]||0)+1;return{...q,...c,kind:w}}return null}
  // a place for the camera: free ground, nothing and nobody in between
  vantage(A,q){const p=q.at(q.t),G=A.G,E=A.env,t0=Math.max(A.t,q.jump??A.t),M=Array.from({length:Math.ceil(q.len)+1},(_,i)=>t0+i).flatMap(t=>A.men.map(m=>A.man(m,t)).filter(m=>Math.hypot(m.x-p.x,m.z-p.z)<9)).concat((E?.stood||[]).filter(([x,z])=>Math.hypot(x-p.x,z-p.z)<9).map(([x,z])=>({x,z}))),W=q.who&&A.man(q.who,q.t),way=Array.from({length:Math.ceil(q.len)+1},(_,i)=>q.at(t0+i)),keep=A.car?5.2:2.9,K=[...A.K.keys()].map(id=>[id,A.kart(id,q.t)]);let b=null,bs=1e9;
    for(const d0 of q.d)for(let i=0,d=d0*(A.car?1.3:1);i<24;i++){const a=q.yaw+i*Math.PI/12,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(G&&G.at(x,z)<.45||way.some(w=>Math.hypot(w.x-x,w.z-z)<keep))continue;let c=Math.abs(wrap(a-q.yaw))*1.6+Math.abs(d-q.d[0])*.5,bad=false;for(let f=.12;f<.78;f+=.07){const X=x+(p.x-x)*f,Z=z+(p.z-z)*f;if(G&&G.at(X,Z)<.12){c+=5;break}}
      for(const m of M){const dx=m.x-x,dz=m.z-z,f=(dx*Math.sin(a)+dz*Math.cos(a))*-1,l=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));if(f<.9&&f>-.6&&l<.8){bad=true;break}if(f>0&&f<d-1.2&&l<.6)c+=f<d*.6?3:.5}if(bad)continue;if(W){const ex=W.x-x,ez=W.z-z,D=Math.hypot(ex,ez)||1;for(const m of M){const f=((m.x-x)*ex+(m.z-z)*ez)/D,l=Math.abs((m.x-x)*ez-(m.z-z)*ex)/D;if(f>.3&&f<D-.25&&l<.42)c+=.6}}for(const[id,k]of K)if(id!==q.id&&Math.hypot(k.x+(A.car?Math.sin(k.yaw)*1.4:0)-x,k.z+(A.car?Math.cos(k.yaw)*1.4:0)-z)<(A.car?2.7:1.6)){bad=true;break}if(bad)continue;if(c<bs){bs=c;b={cx:x,cz:z,cost:c}}}return b}
  // the cut has to wait: stay with the present subject and look at the story again on the next frame
  defer(){const w=this.was;if(this.story==='incident'&&w.alert){this.alert=w.alert;this.last.inc=-99}if(w.focus){this.focus=w.focus;this.rival=w.rival;this.story=w.story;this.hold=0;this.wrapN=-1}return false}
  reset(){this.away=null;this.sc=null;this.shot=null;this.clock=null;this.force=true;this.focus=null;this.rival=null;this.ev=0;this.alert=null;this.hold=0;this.last={};this.seen={};this.now=0;this.wrapN=-1;this.wrapT=0;this.prev=null;this.laps={};this.left=0;this.split=-99}
  shake(t,f){return Math.sin(t*2.1*f+1)*.5+Math.sin(t*4.7*f+4)*.3+Math.sin(t*9.7*f+2)*.2+Math.sin(t*17.3*f)*.08}
  film(dt,race,k){const c=this.shot,cam=this.cam,p=this.pose(k,this.p),op=this.op,o=this.o,v=num(k.v),fx=Math.sin(p.yaw),fz=Math.cos(p.yaw);
    if(!Number.isFinite(p.x+p.y+p.z+p.yaw))return;
    this.hideHelmet=c.kind==='helmet';this.subject.set(p.x,p.y+.55,p.z);
    if(c.rigid)this.mounted(dt,c,k,p,v);else if(c.kind==='chase')this.chase(dt,k,p,v);else this.operate(dt,race,c,k,p,v,fx,fz);
    const D=Math.hypot(o.x-p.x,o.y-p.y-.5,o.z-p.z),fd=c.kind==='pad'?Math.hypot(o.x-this.tgt.x,o.y-this.tgt.y,o.z-this.tgt.z):c.kind==='helmet'||c.kind==='hoop'?14:D;this.focusDist=this.cut?fd:this.focusDist+(fd-this.focusDist)*(1-Math.exp(-dt*7));
    // is the picture still doing its job
    const f=cam.fov*DEG/2,asp=cl(num(cam.aspect,1.78),.4,5);if(!c.rigid&&c.kind!=='grid'&&c.kind!=='lights'&&c.kind!=='files'&&c.kind!=='queue'&&c.kind!=='head'&&c.kind!=='pad'&&c.kind!=='turn1'&&c.kind!=='pack'){const tx=this.tgt.x-o.x,ty=this.tgt.y-o.y,tz=this.tgt.z-o.z,l=Math.hypot(tx,ty,tz)||1,hx=Math.hypot(tx,tz)||1,dx=p.x-o.x,dy=p.y+.5-o.y,dz=p.z-o.z,dep=(dx*tx+dy*ty+dz*tz)/l,rx=(dx*-tz+dz*tx)/hx,uy=(dy*hx*hx-ty*(dx*tx+dz*tz))/(hx*l);
      this.nx=rx/dep/(Math.tan(f)*asp);this.ny=uy/dep/Math.tan(f);this.sees=this.los(o.x,o.y,o.z,p.x,p.y+.25,p.z);const bad=dep<.5||Math.abs(this.nx)>.92||Math.abs(this.ny)>.92||!this.sees;this.lost=bad?this.lost+dt:Math.max(0,this.lost-dt*2)}else{this.nx=this.ny=0;this.sees=true;this.lost=0}
    c.axis=c.rigid?0:this.axis(o.x,o.z,k)}
  put(tx,ty,tz,fov,near){const o=this.o,c=this.cam;if(!Number.isFinite(o.x+o.y+o.z+tx+ty+tz+fov))return;this.tgt.set(tx,ty,tz);c.position.set(o.x,o.y,o.z);c.up.copy(this.up);c.lookAt(tx,ty,tz);c.up.set(0,1,0);if(Math.abs(c.fov-fov)>1e-4||c.near!==near||c.far!==(c.userData.far||2600)){c.fov=fov;c.near=near;c.far=c.userData.far||2600;c.updateProjectionMatrix()}}
  // cameras bolted to the kart
  mounted(dt,c,k,p,v){const t=num(this.race.clock)+this.op.phase,a=p.yaw,kd=c.kind;let r=num(p.roll),pt=num(p.pitch);const M=this.mt||(this.mt={});if(this.cut||M.k!==k){M.k=k;M.r=r;M.p=pt;M.a=a;M.g=0}
    const e=1-Math.exp(-dt*(kd==='helmet'?9:45));M.r+=(r-M.r)*e;M.p+=(pt-M.p)*e;M.a+=wrap(a-M.a)*(1-Math.exp(-dt*(kd==='helmet'?26:45)));
    // kart axes: forward f, left l, up u (pitch + = nose up, roll + = left side up)
    const axes=(a,pt,r)=>{const ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(pt),sp=Math.sin(pt),l0=[ca,0,-sa],u0=[-sa*sp,cp,-ca*sp],cr=Math.cos(r),sr=Math.sin(r);return[l0.map((x,i)=>x*cr+u0[i]*sr),u0.map((x,i)=>x*cr-l0[i]*sr),[sa*cp,sp,ca*cp]]},ca=Math.cos(M.a),sa=Math.sin(M.a),V=axes(M.a,M.p,M.r),B=axes(a,pt,r),u=V[1];
    // the place is bolted on and follows the vehicle exactly (a late height let the camera sink into it uphill and float off downhill); only the direction of the look is a touch softer than the jolts
    const at=(x,y,z,w)=>{const[l,u,f]=w?B:V;return[p.x*w+l[0]*x+u[0]*y+f[0]*z,p.y*w+l[1]*x+u[1]*y+f[1]*z,p.z*w+l[2]*x+u[2]*y+f[2]*z]};const vb=(.0010+.0016*sm(4,28,v))*(kd==='helmet'?.7:1),j1=this.shake(t,3.1)*vb,j2=this.shake(t+7,3.7)*vb,o=this.o;let e0,dir,fov;
    if(kd==='hoop'){e0=CAR?at(...EYE.hoop,1):at(0,1.16,-.62,1);dir=CAR?at(0,-.13,1,0):at(0,-.235,1,0);fov=CAR?56:58}
    else if(kd==='nose'){e0=c.high?at(EYE.nose[0]*1.1,EYE.nose[1]+.42,EYE.nose[2],1):CAR?at(...EYE.nose,1):at(.33,.50,1.62,1);dir=c.high?at(-.14,-.20,-1,0):CAR?at(-.10,.03,-1,0):at(-.25,.07,-1,0);fov=CAR?46:54}
    else{ // the driver looks through the corner, and the head is held a little upright against the lean
      const s=num(k.dist),s2=Number.isFinite(k.s)?k.s:s,q=T.pos(s2+cl(v*.62,5,CAR?40:17),T.at(s2+cl(v*.62,5,CAR?40:17),LE)*.8,this.pb),want=cl(wrap(Math.atan2(q.x-p.x,q.z-p.z)-M.a),-.62,.62);M.g+=(want-M.g)*(1-Math.exp(-dt*4.5));e0=CAR?at(EYE.eye[0]+num(k.leanX)*.035,EYE.eye[1],EYE.eye[2],1):at(num(k.leanX)*.05,.785,.23,1);dir=at(Math.sin(M.g),-.115,Math.cos(M.g),0);fov=62}
    o.x=e0[0];o.y=e0[1]+j1*.6;o.z=e0[2];const hl=kd==='helmet'?.55:.25;this.up.set(u[0]*(1-hl),u[1]*(1-hl)+hl,u[2]*(1-hl));this.put(o.x+dir[0]+j2*ca,o.y+dir[1]+j1,o.z+dir[2]-j2*sa,fov,.04)}
  chase(dt,k,p,v){const o=this.o,C=this.ch||(this.ch={}),t=num(this.race.clock);if(this.cut||C.k!==k){C.k=k;C.a=p.yaw;C.y=p.y;C.d=CAR?7.4:3.9}
    const slow=sm(6,2,v);C.a+=wrap(p.yaw-C.a)*(1-Math.exp(-dt*(4.6-3.4*slow)));C.y+=(p.y-C.y)*(1-Math.exp(-dt*9));C.d+=((CAR?7:3.7)+.022*v-C.d)*(1-Math.exp(-dt*2.5));const s=Math.sin(C.a),q=Math.cos(C.a),j=.006*sm(3,28,v);
    o.x=p.x-s*C.d;o.z=p.z-q*C.d;o.y=Math.max(C.y+(CAR?2.15:1.42),this.h(o.x,o.z)+.6)+this.shake(t,1.7)*j;this.up.set(0,1,0);this.put(p.x+s*(CAR?6:3)+this.shake(t+5,1.2)*j*2,C.y+(CAR?.7:.62),p.z+q*(CAR?6:3),(CAR?46:44)+4*sm(10,CAR?65:32,v),.08)}
  // cameras with an operator
  operate(dt,race,c,k,p,v,fx,fz){const o=this.o,op=this.op,cam=this.cam,asp=cl(num(cam.aspect,1.78),.4,5),t0=num(race.clock);const time=this.now+op.phase;
    let view=(c.view||5)*.9,shake=c.shake??.5,tx=p.x,ty=p.y+.5,tz=p.z,r=this.rival,fixedFov=0,stiff=c.type==='tower'||c.type==='crane'?5.2:6.6,wide=45;const A=this.simAge;
    if(c.kind==='fixed'){o.x=c.x;o.y=c.y;o.z=c.z;if(c.type==='crane')o.y+=1.1*Math.cos(Math.min(1,A/7)*Math.PI)}
    else if(c.kind==='grid'){const q=T.pos(CAR?6-A*5:1.5-A*2.6,CAR?-HALF+.2:-HALF-1,this.q);o.x=q.x;o.z=q.z;o.y=q.y+1.05+.05*A;const g=T.pos(CAR?-9-A*6:-7.5-A*3,.4,this.pb);tx=g.x;ty=g.y+.45;tz=g.z;fixedFov=33;shake=.7;r=null}
    else if(c.kind==='lights'){const q=T.pos(CAR?-46:-29,-HALF-1.3,this.q);o.x=q.x;o.z=q.z;o.y=q.y+1.55;const go=race.state!=='grid'?sm(0,1.4,num(race.t)):0,g=T.pos(1.2+go*12,-.6,this.pb);tx=g.x;ty=g.y+2.55-go*1.7;tz=g.z;fixedFov=17.5;shake=.8;r=null}
    else if(c.kind==='files'){const q=T.pos(47,-HALF-2.4,this.q);o.x=q.x;o.z=q.z;o.y=Math.max(q.y,this.h(q.x,q.z))+2.3;const s=num(k.dist),g=T.pos(Math.min(s-3.5,20),.1,this.pb);tx=g.x;ty=g.y+.5;tz=g.z;fixedFov=cl(2*Math.atan(2.7/Math.max(8,Math.hypot(tx-o.x,tz-o.z)))/DEG,2.4,34);shake=.45;stiff=8;r=null}
    else if(c.kind==='queue'){const x=CAR?LX-14-A*3:-1.5-A*1.7,z=LZ+(CAR?3.2:2.35);o.x=x;o.z=z;o.y=this.h(x,z)+1.95;tx=x-(CAR?9:4.6);tz=LZ;ty=this.h(tx,tz)+.55;fixedFov=36;shake=.6;r=null} // along the pit wall, down the file
    else if(c.kind==='bay'){if(this.simAge<=dt||c.x==null)c.x=p.x;const x=c.x-3.7+.5*sm(0,12,A),z=-71.9;o.x=x;o.z=z;o.y=this.h(x,z)+1.5;ty=p.y+.75;fixedFov=25;shake=.7;r=null} // from the lane into the garage of the car, on the side it does not turn to
    else if(c.kind==='work'){const e=k.bay%2?1:-1,x=PIT.bayX(k.bay)-e*(.75-.5*sm(0,10,A)),z=-79.1-.5*sm(0,10,A);o.x=x;o.z=z;o.y=this.h(x,z)+1.95;tx=PIT.bayX(k.bay)+e*.15;tz=-88.6;ty=p.y+.45;fixedFov=36;shake=.8;r=null} // in the door, close to the car
    else if(c.kind==='slide'){const bx=PIT.bayX(k.bay),x=bx+11.5-.8*sm(0,14,A),z=-71.7;o.x=x;o.z=z;o.y=this.h(x,z)+1.85;const u=k.rail==='push'?1:sm(16,3,Math.hypot(p.x-bx-3.4,p.z+79.5));tx=p.x+(bx+3.2-p.x)*.35*u;tz=p.z;ty=p.y+.7;fixedFov=36;shake=.7;r=null} // from the lane: the place in front of the garage
    else if(c.kind==='head'){const x=LX+(CAR?19:9.5)-A*.12,z=LZ+.95;o.x=x;o.z=z;o.y=this.h(x,z)+1.45;tx=LX-3;tz=LZ-.35;ty=this.h(tx,tz)+1.05;fixedFov=25;shake=.8;r=null}
    else if(c.kind==='pad'){const g=(this.W.pads||PADS)[c.n||0],u=sm(-1.5,8.5,A),m=(i)=>g.p[i]+(g.q[i]-g.p[i])*u,n=i=>g.a[i]+(g.b[i]-g.a[i])*u;o.x=m(0);o.z=m(2);o.y=this.h(o.x,o.z)+m(1);tx=n(0);tz=n(2);ty=this.h(tx,tz)+n(1);fixedFov=g.f;shake=.45;stiff=9;r=null;this.subject.set(tx,ty,tz)}
    else if(c.kind==='turn1'){const C=this.t1c,O=race.order,n=Math.min(O.length,9),g=this.pb;tx=ty=tz=0;let m=0;for(let i=0;i<n;i++){const u=this.pose(O[i],this.pa),w=1-i*.07;tx+=u.x*w;ty+=u.y*w;tz+=u.z*w;m+=w}tx/=m;ty=ty/m+.6;tz/=m;o.x=C.x;o.y=C.y+.5*sm(0,9,A);o.z=C.z;fixedFov=cl(2*Math.atan(15/Math.max(12,Math.hypot(tx-C.x,tz-C.z)))/DEG,3.2,46);shake=.35;stiff=4;r=null}
    else if(c.kind==='pack'){const O=race.order,m=(num((O[2]||O[0]).dist)+num((O[Math.min(O.length-1,9)]||O[0]).dist))/2;if(this.cut||this.ps==null)this.ps=m;this.ps+=(m-this.ps)*(1-Math.exp(-dt*3));const q=path(this.ps-52,this.q),up=11+8*sm(0,7,A);o.x=q.x;o.z=q.z;o.y=q.y+up;const g=path(this.ps+12,this.pb);tx=g.x;ty=g.y+.5;tz=g.z;fixedFov=36;shake=.3;stiff=5;r=null}
    else if(c.kind==='heli'){const H=this.heli;H.a+=.045*dt;const tg=num(k.dist);H.s=this.cut?tg:H.s+(tg-H.s)*(1-Math.exp(-dt*(CAR?3:1.6)));if(Math.abs(tg-H.s)>60*NEAR)H.s=tg;const q=path(H.s,this.q);H.h+=((this.lost>.05?HH*1.5:HH)-H.h)*(1-Math.exp(-dt*.8));o.x=q.x+Math.sin(H.a)*HR;o.z=q.z+Math.cos(H.a)*HR;o.y=q.y+H.h;view=CAR?21:11;shake=.35;stiff=3.6}
    else if(c.kind==='drone'||c.kind==='lead'){let s=num(k.dist);if(this.cut||this.fs==null)this.fs=s;this.fs+=(s+v*.12-this.fs)*(1-Math.exp(-dt*5));if(Math.abs(s-this.fs)>20)this.fs=s;this.fly(c.kind,this.fs,o);view=(c.kind==='drone'?7.2:5)*(CAR?1.45:1);shake=.35;stiff=5}
    else if(c.kind==='orbit'){this.orb+=(this.orb>0?-.11:.11)*dt;const a=p.yaw+this.orb;o.x=p.x+Math.sin(a)*OR;o.z=p.z+Math.cos(a)*OR;o.y=Math.max(p.y,this.h(o.x,o.z))+(CAR?1.5:1.25);view=CAR?3.9:2.9;shake=.45;r=null}
    const fya=Math.atan2(tx-o.x,tz-o.z),fpi=Math.atan2(ty-o.y,Math.hypot(tx-o.x,tz-o.z)||.01);
    // framing: hold one kart at a constant size, widen for a rival who belongs in the picture
    const D=Math.max(1.5,Math.hypot(tx-o.x,ty-o.y,tz-o.z));let need=2*Math.atan(view/2/D),w2=0,qx=0,qy=0,qz=0;
    if(r&&r!==k){const q=this.pose(r,this.pa),ax=q.x-o.x,ay=q.y+.5-o.y,az=q.z-o.z,h2=Math.hypot(ax,az)||.01,h1=Math.hypot(tx-o.x,tz-o.z)||.01,d2=Math.hypot(h2,ay),pad=(CAR?2.7:1.5)*(1/D+1/d2);
      const across=Math.abs(wrap(Math.atan2(ax,az)-Math.atan2(tx-o.x,tz-o.z)))*h1/D+pad*1.5,down=Math.abs(Math.atan2(ay,h2)-Math.atan2(ty-o.y,h1))+pad*.9,both=Math.max(2*Math.atan(Math.tan(Math.min(1.4,across)*.56)/asp),down*1.15);
      if(d2>2.5&&both<Math.min(need*1.9,.75)&&Math.hypot(q.x-p.x,q.z-p.z)<24*NEAR){w2=.5;need=Math.max(need,both)}qx=q.x;qy=q.y+.5;qz=q.z}
    if(fixedFov)need=fixedFov*DEG;need=cl(need,TELE*DEG,wide*DEG);if(c.kind==='heli')need=Math.max(need,14*DEG);
    const step=Math.min(1,1-Math.exp(-dt*2.2));op.w2=op.first?w2:op.w2+(w2-op.w2)*step;if(r&&op.w2>.001){tx+=(qx-tx)*op.w2;ty+=(qy-ty)*op.w2;tz+=(qz-tz)*op.w2}else if(!r)op.w2=0;
    const dx=tx-o.x,dy=ty-o.y,dz=tz-o.z,H=Math.hypot(dx,dz)||.01;let ya=Math.atan2(dx,dz),pi=Math.atan2(dy,H);
    // lead room: look ahead of the kart, in the direction it crosses the frame
    const fov0=op.first?need:Math.exp(op.lf)*DEG,ax=(fx*dz-fz*dx)/H,lead=fixedFov||c.kind==='orbit'?0:cl(ax*1.25,-1,1)*sm(3,12,v)*.24*Math.atan(Math.tan(fov0/2)*asp)*(1-op.w2*.8);op.lead=op.first?lead:op.lead+(lead-op.lead)*(1-Math.exp(-dt*3));ya+=op.lead;pi+=fixedFov?0:fov0*.03;
    if(!fixedFov){const lim=fov0*.29;ya=fya+cl(wrap(ya-fya),-lim*asp/Math.cos(fpi),lim*asp/Math.cos(fpi));pi=fpi+cl(pi-fpi,-lim,lim*.6)} // whatever else is going on, the subject stays in the picture
    if(op.first){const vx=c.kind==='fixed'?v:0;op.a=ya+(this.rnd()-.5)*fov0*.07;op.b=pi+(this.rnd()-.5)*fov0*.04;op.ta=ya;op.tb=pi;op.ra=op.fa=vx*ax/H;op.rb=op.fb=0;op.lf=Math.log(need/DEG*1.06);op.rf=0;op.whip=0;op.first=false}
    else if(dt>0){ // the operator: reacts late, chases with a damped spring, reads the speed of the target and so slightly overshoots
      const dA=wrap(ya-op.ta),dB=pi-op.tb,n=cl(Math.ceil(dt*120),1,240),h=dt/n,jump=Math.abs(dA)/dt>7;
      const ga=jump?op.fa:dA/dt,gb=jump?op.fb:dB/dt,whip=op.whip>0,W=whip?9.5:stiff*(D<14?1+(14-D)*.07:1),z=whip?.62:.74,lag=1-Math.exp(-h*(jump?3:11)),wf=2.4,lf=Math.log(need/DEG);
      for(let i=1;i<=n;i++){const a1=op.ta+dA*i/n,b1=op.tb+dB*i/n;op.fa+=(ga-op.fa)*lag;op.fb+=(gb-op.fb)*lag;
        op.ra+=(W*W*wrap(a1-op.a)+2*z*W*(op.fa-op.ra))*h;op.rb+=(W*W*(b1-op.b)+2*z*W*(op.fb-op.rb))*h;const mx=whip?4.5:3.2;op.ra=cl(op.ra,-mx,mx);op.rb=cl(op.rb,-2,2);op.a+=op.ra*h;op.b+=op.rb*h;
        op.rf+=(wf*wf*(lf-op.lf)-2*.85*wf*op.rf)*h;op.lf+=op.rf*h}
      op.a=wrap(op.a);op.ta=wrap(ya);op.tb=pi;if(op.whip>0)op.whip-=dt}
    let fov=cl(Math.exp(op.lf),TELE,wide);const near=c.type==='kerb'?sm(12,3,D)*.9:0,am=fov*DEG*(.0042*shake+.010*near*sm(4,20,v)),sa=this.shake(time,.9)*am,sb=this.shake(time+31,1.05)*am*.8;
    const a=op.a+sa,b=cl(op.b+sb,-1.45,1.45),cb=Math.cos(b);this.up.set(0,1,0);this.put(o.x+Math.sin(a)*cb*20,o.y+Math.sin(b)*20,o.z+Math.cos(a)*cb*20,fov,D>12?.25:.1)}
}
