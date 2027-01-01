// The karting ladder: leagues, drivers, points, session reports. Pure data and logic: no DOM, runs in node, same seed gives the same world.
// Everything the player is told about a driver after a session comes from what happened on track. Stats feed the quick simulation only.
import * as TM from './teams.js';import * as SP from './spares.js';
import * as RC from './race.js';
import {TRACKS,current} from './tracks.js';
import {tender,KZFIELD,WORLD,WORLDNAME} from './tender.js';
import {Agency} from './days.js';import * as BO from './bond.js';
import {GPTEAMS,placeOf,Authority,since,ownFrom,qasrFrom,gpFrom} from './authority.js';import {install as installCars} from './carday.js';import {install as installPaint} from './paintshop.js';import {install as installSeat} from './seatday.js';import {install as installFactory} from './factoryday.js';import {install as installSteps} from './stepday.js';import {install as installResume} from './resume.js';
import * as FAM from "./families.js";import {woman as WMN} from "./series.js";FAM.women(WMN);import * as AD from './adapt.js';import * as SCT from './scouting.js';import * as BK from './scoutbook.js';
import * as GPX from './grandprix.js';const {hunger,homeTeam}=GPX;
import {decide,classify,reasonText} from './stewards.js';
export {reasonText};
const {rng,STATS,DRIVERS,OVERALL}=RC,SKILLS=STATS.filter(t=>t.kind==='skill').map(t=>t.key);
import * as ST from './style.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,fin=Number.isFinite,sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>a.length?sum(a)/a.length:0,r1=x=>Math.round(x*10)/10,r3=x=>Math.round(x*1000)/1000;
const median=a=>{const b=a.filter(fin).sort((x,y)=>x-y),m=b.length>>1;return b.length?b.length%2?b[m]:(b[m-1]+b[m])/2:0};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);return(h^h>>>13)>>>0};
export const KEY='vkr.career2',ROUNDS=10,WINDOW=10,GROUP=18,FINAL=36,HEATLAPS=Math.max(3,(RC.LAPS||8)-2),FINALLAPS=RC.LAPS||8; // progress counts the last WINDOW rounds

// ---- ladder ---------------------------------------------------------------------------------------------------------
// ref: the league level that is worth exactly 1x progress on this rung. need: progress points for the next rung.
export const RUNGS=[
 {key:'cadet',name:'Cadet',next:'junior',need:520,ref:62,ages:[8,12],kg:[30,43],lap:54,text:'First step. Small engines, ages 8 to 12'},
 {key:'junior',name:'Junior',next:'kz2',need:560,ref:74,ages:[12,15],kg:[40,60],lap:47,text:'Direct drive karts, ages 12 to 15'},
 {key:'kz2',name:'KZ2',next:'kz',need:540,ref:78,ages:[15,24],kg:[56,80],lap:42,text:'Gearbox karts with six gears and front brakes, 175 kg with the driver. Homologated chassis and brakes'},
 {key:'kz',name:'KZ',next:null,need:0,ref:85,ages:[17,33],kg:[60,82],lap:41,text:'The top of karting: factory prototypes, 170 kg with the driver, free chassis and brakes'},
 {key:'cars',name:'Cars',locked:true,steps:['Single-seaters','Touring cars','Endurance prototypes']},
 {key:'bikes',name:'Bikes',locked:true,steps:['Minibikes','Supersport','Grand Prix bikes']}];
// race: championship points in the final. heats: championship points for the ranking after the heats.
const TAB={std:{race:[25,20,16,13,11,10,9,8,7,6,5,4,3,2,1],heats:[10,8,7,6,5,4,3,2,1]},flat:{race:[20,17,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1],heats:[8,6,5,4,3,2,1]},short:{race:[15,12,10,8,7,6,5,4,3,2,1],heats:[5,3,2,1]},big:{race:[50,42,36,32,29,26,24,22,20,18,16,14,12,10,8,6,4,2],heats:[20,16,14,12,10,8,6,4,3,2,1]}};
// ---- circuits: what each one asks of a driver. Length, corners, width, height, banking and straights are worked out from tracks.js by figures() below.
// lap: a normal junior lap in the dry, measured with race.js (measure again when a layout changes). rain: how often it is wet. pass: how easy passing is.
// w: stats that count extra there (simulated sessions only; on screen the track itself decides). suits: who does well
export const CIRCUIT={
 valdoro:{lap:66.3,rain:.18,pass:1,w:{racePace:.25,cornering:.25,braking:.25,traction:.25},suits:'All-round drivers with no weak point.'},
 karrvik:{lap:50.1,rain:.42,pass:.9,w:{cornering:.45,fitness:.3,weight:-.25,consistency:.15},suits:'Light, fit drivers with clean cornering. A heavy one loses time uphill.'},
 brisa:{lap:55.8,rain:.14,pass:1.2,w:{overtaking:.35,racePace:.35,defending:.15,awareness:.15},suits:'Racers with good pace who can hold a line side by side.'},
 sorrel:{lap:58.7,rain:.05,pass:1.15,w:{braking:.4,aggression:.35,traction:.25},suits:'Brave, late brakers who use the tow and get out of a hairpin fast.'},
 ostervelde:{lap:61.5,rain:.38,pass:.92,w:{cornering:.4,fitness:.35,composure:.25},suits:'Fit drivers with quick hands who trust the kerbs.'},
 montesarra:{lap:69.5,rain:.16,pass:1.05,w:{braking:.35,traction:.4,racePace:.25},suits:'Late brakers who get the power down out of a hairpin, uphill.'},
 vaubrun:{lap:60,rain:.24,pass:1.2,w:{racePace:.35,overtaking:.3,cornering:.3},suits:'Smooth, quick drivers who carry speed and use the width.'},
 halcyon:{lap:82,rain:.2,pass:.88,w:{awareness:.35,composure:.35,braking:.25},suits:'Precise drivers who leave a hand of space to the wall.'},
 akamori:{lap:45.2,rain:.22,pass:.95,w:{awareness:.4,consistency:.35,composure:.25},suits:'Calm drivers with an even rhythm and a good eye for the others.'},
 // National cars: watched only, results of the computer come from authority.js
 auerwald:{turns:14,climb:12,lap:77,rain:.2,pass:1,w:{racePace:.4,braking:.35,cornering:.25},suits:'Fast drivers who brake late into the chicanes and use the tow.'},
 serraalta:{turns:16,climb:78,lap:92,rain:.25,pass:.8,w:{cornering:.4,braking:.25,consistency:.2,racePace:.15},suits:'Drivers with a feel for blind corners and steady hands on the way down.'},
 castelnuovo:{turns:17,climb:25,lap:85.5,rain:.24,pass:1.5,w:{overtaking:.35,braking:.3,racePace:.2,defending:.15},suits:'Brave racers who run side by side round the banking and win the braking zone behind it.'},
 qasrmarin:{turns:16,climb:28,lap:87.1,rain:.04,pass:1.35,w:{tyreCare:.3,cornering:.3,racePace:.25,braking:.15},suits:'Drivers who look after their tyres on sandy asphalt and stay calm in the long climb round the fort.'},
 kingsmere:{turns:12,climb:4,lap:94.8,rain:.32,pass:1.3,w:{racePace:.35,overtaking:.3,defending:.15,cornering:.2},suits:'Racers who hold a wide line side by side and save the tyres in the long bends.'},
 vernier:{turns:12,climb:52,lap:96,rain:.22,pass:.85,w:{cornering:.30,braking:.25,consistency:.25,racePace:.20},suits:'Smooth drivers who carry speed up the hill, and careful ones: the road over the viaduct is narrow, with stone on both sides.'},
 dunmarrow:{turns:12,climb:36,lap:103,rain:.42,pass:1.15,w:{racePace:.30,composure:.25,overtaking:.25,cornering:.20},suits:'Drivers with a calm head when rain and wind come in from the Atlantic, and good passers: three long straights end in heavy braking.'},
 montefiore:{turns:15,climb:46,lap:100,rain:.18,pass:1.0,w:{braking:.30,traction:.25,composure:.25,cornering:.20},suits:'Late brakers who trust the car downhill between the marble walls, and drivers with gentle feet: the climb out of the quarry starts from a slow hairpin.'},
 redmesa:{turns:11,climb:44,lap:97,rain:.08,pass:.95,w:{braking:.30,cornering:.25,overtaking:.25,composure:.20},suits:'Brave drivers who keep the throttle open into the wash, and patient ones: the long climb to the canyon gives everybody a slipstream.'},
 sakurano:{turns:15,climb:0,lap:112,rain:.28,pass:1.1,w:{braking:.35,composure:.25,overtaking:.25,traction:.15},suits:'Drivers who brake late beside a wall, and stay calm when there is no room for a mistake.'}};
// four circuits before they were rebuilt: only for rounds that a saved season of version 5 had already driven there
const WAS={karrvik:{lap:59.4,rain:.42,pass:.8,w:{cornering:.55,consistency:.3,wet:.15}},brisa:{lap:52.3,rain:.14,pass:1.25,w:{aggression:.45,racePace:.3,starts:.25}},sorrel:{lap:59,rain:.05,pass:1.15,w:{braking:.6,overtaking:.4}},akamori:{lap:50.6,rain:.22,pass:.92,w:{traction:.4,awareness:.35,composure:.25}}};
const NAT3={PRT:'POR',CHE:'SUI',DEU:'GER',NLD:'NED',DNK:'DEN',ZAF:'RSA'},LAPS={cadet:1.15,junior:1,kz2:.89,kz:.87},HOME={ITA:'valdoro',SUI:'valdoro',FRA:'valdoro',GER:'valdoro',CZE:'valdoro',HUN:'valdoro',SWE:'karrvik',FIN:'karrvik',DEN:'karrvik',POL:'karrvik',NED:'karrvik',GBR:'karrvik',IRL:'karrvik',POR:'brisa',ESP:'brisa',BRA:'brisa',ARG:'brisa',MAR:'brisa',GHA:'brisa',SEN:'brisa',RSA:'brisa',USA:'sorrel',CAN:'sorrel',JPN:'akamori',KOR:'akamori',IND:'akamori',AUS:'akamori'};
// the gearbox circuit nearest to home
const KZHOME={valdoro:'montesarra',karrvik:'ostervelde',brisa:'vaubrun',sorrel:'halcyon',akamori:'halcyon'};
export const homeOf=(nation,kz)=>kz?nation==='FRA'||nation==='SUI'?'vaubrun':nation==='GER'?'ostervelde':KZHOME[homeOf(nation)]:HOME[nation]||'valdoro';
// corner points as track.js uses them: a road of another width keeps the pit wall side of the main straight
const cps=t=>t.points.map(p=>p[1]===-62?[p[0],-62+(t.width||9)/2-4.5,p[2]]:p);
// where the lap passes over itself: x, z, direction of the lower road (lx, lz) and of the upper one (ux, uz)
const crossing=P=>{const n=P.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const[a,b]=P[i],[c,d]=P[i+1],[e,f]=P[j],[g,h]=P[(j+1)%n],D=(c-a)*(h-f)-(d-b)*(g-e);if(!D)continue;const t=((e-a)*(h-f)-(f-b)*(g-e))/D,u=((e-a)*(d-b)-(f-b)*(c-a))/D;if(t>0&&t<1&&u>0&&u<1){const l=Math.hypot(c-a,d-b),k=Math.hypot(g-e,h-f);return{x:a+(c-a)*t,z:b+(d-b)*t,lx:(c-a)/l,lz:(d-b)/l,ux:(g-e)/k,uz:(h-f)/k}}}return null};
// two short lines beside the upper road that cut the lower one, o metres from its middle
export const gapLines=(c,o,l=8.5)=>[o,-o].map(k=>`M${(c.x-c.uz*k-c.ux*l).toFixed(1)} ${(c.z+c.ux*k-c.uz*l).toFixed(1)}L${(c.x-c.uz*k+c.ux*l).toFixed(1)} ${(c.z+c.ux*k+c.uz*l).toFixed(1)}`).join('');
// the lap of any circuit, laid out the way track.js builds the loaded one (test/coverage/career.mjs compares the two)
const FIG={};export function figures(id){if(FIG[id])return FIG[id];const t=TRACKS[id],P0=cps(t),n=P0.length,line=[[-10,P0[0][1]]],hyp=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  P0.forEach(([bx,bz,r],i)=>{const a=P0[(i+n-1)%n],c=P0[(i+1)%n],la=hyp(a,[bx,bz]),lc=hyp(c,[bx,bz]),ux=(a[0]-bx)/la,uz=(a[1]-bz)/la,vx=(c[0]-bx)/lc,vz=(c[1]-bz)/lc,th=Math.acos(ux*vx+uz*vz),q=r/Math.tan(th/2),k=r/Math.sin(th/2)/Math.hypot(ux+vx,uz+vz),ox=bx+(ux+vx)*k,oz=bz+(uz+vz)*k,a0=Math.atan2(bz+uz*q-oz,bx+ux*q-ox);let da=Math.atan2(bz+vz*q-oz,bx+vx*q-ox)-a0;da-=Math.round(da/6.283185307)*6.283185307;for(let s=0;s<=40;s++)line.push([ox+r*Math.cos(a0+da*s/40),oz+r*Math.sin(a0+da*s/40)])});
  const even=(A,step)=>{const l=[0],m=A.length;for(let i=0;i<m;i++)l.push(l[i]+hyp(A[i],A[(i+1)%m]));const M=Math.round(l[m]/step),o=[];for(let i=0,j=0;i<M;i++){const s=i*l[m]/M;while(l[j+1]<s)j++;const f=(s-l[j])/(l[j+1]-l[j]||1),a=A[j],b=A[(j+1)%m];o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}return{o,L:l[m]}};
  let A=even(line,.5).o;for(let r=0;r<2;r++){const M=A.length;A=A.map((_,i)=>{let x=0,z=0;for(let k=-6;k<=6;k++){const p=A[(i+k+M)%M];x+=p[0];z+=p[1]}return[x/13,z/13]})}
  const{o:Q,L}=even(A,.75),N=Q.length,ds=L/N,m=i=>(i%N+N)%N,D=Q.map((_,i)=>{const a=Q[m(i-1)],b=Q[m(i+1)],l=hyp(a,b);return[(b[0]-a[0])/l,(b[1]-a[1])/l]}),X=t.cross&&crossing(P0);
  let y0=1e9,y1=-1e9,corners=0,c=null,run=0,straight=0,first=null;
  Q.forEach(([x,z],i)=>{let y=t.waves*(1.5*Math.sin(x*.021+1)*Math.cos(z*.026)+.7*Math.sin(x*.047+z*.031));for(const[a,b,h,s]of t.relief)y+=h*Math.exp(-((x-a)**2+(z-b)**2)/s);const f=cl((Math.hypot(x/1.35,z)-(t.flat||135))/260,0,1);y+=f*f*(3-2*f)*(16+13*Math.sin(x*.0065+z*.004)+8*Math.cos(z*.011-x*.007));
    if(X){const dx=x-X.x,dz=z-X.z,on=(a,b)=>D[i][0]*a+D[i][1]*b>.9&&Math.abs(dx*b-dz*a)<2;if(on(X.lx,X.lz))y-=t.cross.down*Math.exp(-(((dx*X.lx+dz*X.lz)/28)**2));else if(on(X.ux,X.uz))y+=t.cross.up*Math.exp(-(((dx*X.ux+dz*X.uz)/38)**2))}
    y0=Math.min(y0,y);y1=Math.max(y1,y)});
  const K=i=>{const a=D[m(i-4)],b=D[m(i+4)];return(b[0]*a[1]-b[1]*a[0])/(8*ds)};
  for(let i=0;i<N;i++){const k=K(i);if(Math.abs(k)>.012){if(!c||c.s!==Math.sign(k)){if(c&&c.k>1/60)corners++;c={s:Math.sign(k),k:0}}c.k=Math.max(c.k,Math.abs(k))}else{if(c&&c.k>1/60)corners++;c=null}}if(c&&c.k>1/60)corners++;
  for(let i=0;i<2*N&&run<N;i++){run=Math.abs(K(m(i)))<.005?run+1:0;straight=Math.max(straight,run)}
  const q=CIRCUIT[id]||{};   // the circuits for cars have hills and long bends of their own (js/track.js, js/surface.js): counted there
  return FIG[id]={length:Math.round(L),corners:q.turns??corners,width:t.width||9,height:q.climb??Math.round(y1-y0),straight:Math.round(straight*ds),bank:Math.round(Math.atan(Math.max(0,...(t.bank||[]).map(b=>b[1])))*180/Math.PI),oval:t.banking?Math.round(Math.atan(t.banking.rise)*180/Math.PI):0}}
// says which layout a lap record was set on
export const stamp=id=>{const f=figures(id);return`${id} ${f.length} ${f.width}`};
// what makes the track race differently, in a few words
export const character=id=>{const f=figures(id);return[`${f.width} m wide`,f.height?`climbs ${f.height} m`:"flat",`longest straight ${f.straight} m`,...(f.bank?[`hairpins banked ${f.bank}°`]:[]),...(f.oval?[`long curve banked ${f.oval}°`]:[])]};
// outline for a small drawing: straights and arcs from the corner points. {d, box, gap: cuts the lower road at a crossing, w: width against the usual 9 m}
const drawn={};export function outline(id){if(drawn[id])return drawn[id];const P=cps(TRACKS[id]),w=(TRACKS[id].width||9)/9,n=P.length,f=x=>x.toFixed(1);let d='',x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;P.forEach(([x,z,q],i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],la=Math.hypot(a[0]-x,a[1]-z),lb=Math.hypot(b[0]-x,b[1]-z),u=[(a[0]-x)/la,(a[1]-z)/la],v=[(b[0]-x)/lb,(b[1]-z)/lb],th=Math.acos(cl(u[0]*v[0]+u[1]*v[1],-1,1)),t=Math.min(q/Math.tan(th/2),la,lb),p1=[x+u[0]*t,z+u[1]*t],p2=[x+v[0]*t,z+v[1]*t];
    for(const c of[p1,p2]){x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);z0=Math.min(z0,c[1]);z1=Math.max(z1,c[1])}d+=`${i?'L':'M'}${f(p1[0])} ${f(p1[1])}A${f(q)} ${f(q)} 0 0 ${u[0]*v[1]-u[1]*v[0]<0?1:0} ${f(p2[0])} ${f(p2[1])}`});const X=TRACKS[id].cross&&crossing(P);return drawn[id]={w,gap:X?gapLines(X,3.5*w+1.4):'',d:d+'Z',box:[x0-9,z0-9,x1-x0+18,z1-z0+18].map(v=>v.toFixed(0)).join(' ')}}
// where a series goes: the home circuit first and last. Small series visit four circuits, the others all five.
const TOUR={'Valdoro':'valdoro karrvik brisa sorrel akamori','Halvern':'karrvik valdoro brisa akamori sorrel','Corrada':'akamori valdoro sorrel brisa karrvik','Miravel Coast':'brisa valdoro karrvik akamori sorrel','Kestrel Isles':'karrvik brisa valdoro sorrel akamori','Sundra Bay':'brisa sorrel akamori valdoro karrvik','Tarnholm':'karrvik valdoro sorrel akamori brisa','Quenby Plains':'sorrel akamori brisa karrvik valdoro'};
// the gearbox leagues have four circuits of their own
const KZTOUR={'Valdoro':'montesarra vaubrun ostervelde halcyon','Halvern':'vaubrun ostervelde halcyon montesarra','Corrada':'ostervelde montesarra halcyon vaubrun','Miravel Coast':'halcyon vaubrun montesarra ostervelde','Sundra Bay':'halcyon ostervelde vaubrun montesarra','Tarnholm':'ostervelde halcyon montesarra vaubrun'};
// ten rounds, never the same circuit twice running
export function tour(T,seed){const R=rng(hash(seed)),mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},[h,...o]=T,p=mix(o);let q=mix(o);if(T.length>=5){if(q[0]===p.at(-1))q.push(q.shift());return[h,...p,...q,h]}const x=o[Math.floor(R()*o.length)];while(q[0]===x)q=mix(o);return[h,...p,h,x,...q,h]}
// level: how strong the field is, on the same scale as a driver's overall. Measured again from the real entry list each season.
export const LEAGUES=[
 ['valdoro-cadet','cadet','Valdoro Cadet Cup','Valdoro',68,'std'],['miravel-cadet','cadet','Miravel Cadet Series','Miravel Coast',65,'std'],['kestrel-cadet','cadet','Kestrel Isles Cadets','Kestrel Isles',62,'flat'],['sundra-cadet','cadet','Sundra Bay Cadet League','Sundra Bay',60,'short'],['tarnholm-cadet','cadet','Tarnholm Cadet Trophy','Tarnholm',57,'flat'],['quenby-cadet','cadet','Quenby Plains Cadets','Quenby Plains',54,'short'],
 ['halvern-junior','junior','Halvern Junior Masters','Halvern',82,'std'],['veltro','junior','Veltro Junior Cup','Valdoro',78,'std'],['miravel-junior','junior','Miravel Junior Series','Miravel Coast',75,'flat'],['sundra-junior','junior','Sundra Bay Juniors','Sundra Bay',72,'std'],['kestrel-junior','junior','Kestrel Isles Junior Cup','Kestrel Isles',69,'flat'],['quenby-junior','junior','Quenby Plains Juniors','Quenby Plains',66,'short'],
 ['corrada-kz2','kz2','Corrada KZ2 Championship','Corrada',84,'big'],['halvern-kz2','kz2','Halvern KZ2 Series','Halvern',81,'std'],['valdoro-kz2','kz2','Valdoro KZ2 Cup','Valdoro',78,'std'],['sundra-kz2','kz2','Sundra Bay KZ2 League','Sundra Bay',75,'flat'],['tarnholm-kz2','kz2','Tarnholm KZ2 Trophy','Tarnholm',72,'short'],
 ['corrada-kz','kz','Corrada KZ Grand Series','Corrada',89,'big'],['halvern-kz','kz','Halvern KZ Championship','Halvern',85,'big'],['miravel-kz','kz','Miravel KZ Open','Miravel Coast',81,'std']
].map(([key,rung,name,region,level,t])=>({key,kind:'kart',was:TOUR[region].split(' ').slice(0,t==='std'||t==='big'?5:4),tracks:/^kz/.test(rung)?KZTOUR[region].split(' '):TOUR[region].split(' ').slice(0,t==='std'||t==='big'?5:4),rung,name,region,level,size:/^(halvern-junior|corrada)/.test(key)?126:108,race:TAB[t].race,heats:TAB[t].heats}));
// the league with the fourteen hand-made drivers, where every career begins. WATCH: the leagues that can be followed on screen
export const WATCHED='veltro',WATCH=['veltro','valdoro-kz2','corrada-kz'];
const rungOf=k=>RUNGS.find(r=>r.key===k);
// how much a drive in a league of this level counts towards the next rung: doubles every 8 levels
export const progressValue=(level,rung,ref=rungOf(rung).ref)=>cl(Math.round(20*2**((level-ref)/8))/20,.35,2.5);
// one older every season. Over this age a driver has to leave the rung: up if the results allow it, otherwise out of the sport
// KZ2 has two groups with a table of their own: Under 18, and Masters from 35. From season S.ms on every KZ2 league keeps MASTERS places for them, some for drivers who end their time in KZ
export const GROUPS={u18:['Under 18',a=>a<18],ms:['Masters',a=>a>=35]},MASTERS=14,GPTS=[25,20,16,13,11,10,9,8,7,6,5,4,3,2,1];const veteran=a=>a>32;
const LAST={cadet:13,junior:16,kz2:32,kz:36},LETTER={jump:'j',lane2:'2',lane4:'4',fairing:'f',limits:'l',short:'s',contact:'c',push:'p',weave:'w',yellow:'y'},CODE=Object.fromEntries(Object.entries(LETTER).map(([a,b])=>[b,a]));

// ---- names. Common first names and family names by country; surnames known from motor racing are left out on purpose ----
const NAT={ITA:['Italy','Tommaso Giada Pietro Elia Marta Davide Samuele Chiara Edoardo Irene Nicolo Bianca','Bellandi Corsetti Morandini Pozzari Galvani Tessaro Lunardi Brescello Faccini Zanetello Orsatti Campori Mirandola Sartorello'],
GER:['Germany','Moritz Lena Jannik Emilia Till Frieda Konstantin Greta Bastian Hanna Lennart Mila','Kessenich Baumhauer Dietzel Lohbeck Reinhold Sommerfeld Brinkmann Volkert Hasselbach Trautmann Eichner Wiegand Pfaffner Kolbinger'],
FRA:['France','Baptiste Camille Antoine Manon Gabin Louane Maxence Elise Corentin Jade Titouan Margaux','Beaufils Carpentras Delmasure Lavigne Rochambeau Vasselin Montreuil Chastagnier Perrault Garrigue Lespinasse Tissandier Fourcade Bonnefoy'],
GBR:['United Kingdom','Alfie Freya Callum Poppy Rhys Imogen Harvey Niamh Ewan Tilly Archie Bethan','Ashcombe Pemberley Thackeray Holloway Wetherby Cartmell Brackley Oakhurst Fairclough Greenhalgh Tolworth Penhaligon Hathersage Dunmore'],
ESP:['Spain','Iker Lucia Hugo Nerea Alvaro Carla Unai Martina Gonzalo Aitana Pablo Leire','Beltranea Cifuentes Olmedo Villarejo Quintana Arribas Montalban Zubieta Escribano Peralta Gallardo Bustamante Carrascosa Iriarte'],
SWE:['Sweden','Elton Alva Viggo Saga Melker Tuva Hampus Ebba Sixten Signe Ludvig Moa','Bergstrand Ekholm Sandell Nyqvist Hallgren Wallander Forsell Lundborg Soderholm Akerblom Stenmark Dahlgren Norling Bystrom'],
FIN:['Finland','Eetu Aino Onni Helmi Veikko Siiri Lauri Venla Aapo Kerttu Oskari Iida','Haapala Koskela Rantanen Vuorinen Lehtola Niskala Harjula Pajunen Suominen Kettunen Ojala Tuomela Saarela Heikkinen'],
NED:['Netherlands','Daan Fenna Thijs Lotte Joep Sanne Ruben Maud Gijs Noor Teun Femke','Dijkhuizen Hoekman Brouwer Terpstra Kuipers Veldhuis Zonneveld Ruitenberg Schippers Molenaar Oosterhof Wagenaar Postma Bloemendaal'],
POL:['Poland','Kacper Zofia Szymon Maja Igor Hania Franek Oliwia Tymon Lena Mikolaj Alicja','Wisniarek Kaczmarski Zielonka Borowiec Majchrzak Sobczyk Gorniak Pawlicki Rutkowiak Czarnota Mazurek Jablonka Wrobel Stasiak'],
CZE:['Czechia','Vojtech Tereza Matyas Eliska Ondrej Klara Jachym Adela Stepan Barbora Dominik Natalie','Hrubes Kratochvil Vondrak Benda Zelenka Kadlec Urbanek Stastny Bilek Havranek Kolarik Mracek Sedivy Jelinek'],
HUN:['Hungary','Bence Lili Levente Boglarka Zalan Reka Botond Dora Marcell Fanni Gergo Zsofi','Szalontai Bodnar Kerekes Halasz Fekete Gulyas Pinter Somogyi Lakatos Juhasz Vajda Balogh Erdelyi Orban'],
DEN:['Denmark','Malthe Freja Villads Ida Storm Alberte Aksel Karla Anton Josefine Bertil Liva','Bisgaard Overgaard Damsgaard Kjeldsen Lauridsen Thorup Ravnborg Skovgaard Holmboe Westergaard Bundgaard Fuglsang Mosegaard Norregaard'],
POR:['Portugal','Tomas Matilde Duarte Leonor Afonso Beatriz Goncalo Ines Rodrigo Carolina Salvador Mafalda','Figueiral Bragança Teixeira Vilarinho Carvalhal Saraiva Quintela Moutinho Pestana Valadares Coutada Azeredo Lacerda Meireles'],
BRA:['Brazil','Caio Larissa Thiago Yasmin Enzo Rafaela Murilo Isadora Heitor Livia Davi Marina','Cavalcanti Nogueira Tavares Guimaraes Siqueira Bittencourt Sampaio Vasconcelos Peixoto Arruda Mesquita Queiroz Falcao Drummond'],
ARG:['Argentina','Joaquin Milagros Facundo Abril Lautaro Catalina Benicio Pilar Ramiro Emma Ignacio Delfina','Ibarguren Ledesma Aranguren Villalobos Zabaleta Echeverri Maidana Basualdo Galarza Oliveros Urquiza Sarmiento Cisneros Lezama'],
USA:['United States','Carter Harper Wyatt Savannah Brody Peyton Landon Quinn Tucker Reagan Cole Sadie','Callahan Whitfield Ramsdell Hollister Beckwith Langford Prescott Thornbury Mayfield Sutterfield Kincaid Wexford Tillman Brantley'],
CAN:['Canada','Liam Maelle Declan Rosalie Owen Juliette Emmett Fiona Xavier Clara Nolan Brielle','Beausoleil Desrosiers McKinnon Tremblay Laframboise Sutherby Cadieux Drummore Kirkwall Pelletier Macallan Rousselle Thibodeau Langlois'],
JPN:['Japan','Haruto Yui Sota Hina Riku Aoi Kaito Mei Yuma Sakura Itsuki Rin','Morishita Fujisawa Okabe Hasegawa Kuroda Shibata Matsuda Nishikawa Ueno Tachibana Kitagawa Hoshino Minami Aizawa'],
KOR:['South Korea','Minjun Seoyeon Jiho Hayun Doyun Jiwoo Eunwoo Sua Joon Chaewon Siwoo Yuna','Baek Namgung Seong Hwang Kwon Moon Shin Yoo Cheon Jeon Noh Bae Gwak Heo'],
IND:['India','Vihaan Ananya Kabir Diya Reyansh Ishita Aarav Meera Rohan Tara Advait Kavya','Deshmukh Kulkarni Bhattacharya Menon Chaudhary Pillai Rathore Banerjee Subramanian Joshipura Shekhawat Gokhale Talwar Varadan'],
RSA:['South Africa','Sipho Anika Ruan Lerato Themba Mieke Pieter Naledi Kagiso Elsabe Bongani Karla','Mokoena Vermeulen Nkosana Oosthuizen Dlamini Labuschagne Khumalo Swanepoel Mahlangu Terblanche Zondo Engelbrecht Sithole Grobler'],
GHA:['Ghana','Kwabena Akosua Yaw Efua Kojo Abena Nana Adwoa Kwaku Esi Fiifi Ama','Owusu Asante Boateng Ankrah Agyeman Osei Darko Ofori Addo Quaye Amponsah Sarpong Appiah Tetteh'],
AUS:['Australia','Lachlan Matilda Angus Indigo Hamish Isla Darcy Zara Flynn Willow Jett Tahlia','Wollaston Merriweather Gillespie Harrington Bancroft Tolmie Fairweather Bickford Stanthorpe Yarrawell Kingsford Coburg Denholm Maitland'],
MAR:['Morocco','Yassine Salma Amine Nour Ilyas Rania Anas Lina Zakaria Hiba Ayoub Malak','Benjelloun Lahlou Cherkaoui Tazi Berrada Ouazzani Sefrioui Alaoui Bennani Idrissi Kettani Fassi Chraibi Skalli']};
export const NATIONS=Object.fromEntries([...Object.entries(NAT).map(([k,v])=>[k,v[0]]),['SEN','Senegal'],['SUI','Switzerland'],['IRL','Ireland']]);
const VELTRO_NAT=['HUN','GER','GHA','ITA','SWE','SEN','FRA','JPN','GBR','ESP','SUI','IND','IRL','CZE'];
const T1=['Ardent','Corvane','Lumière','Northgate','Petrel','Saltmarsh','Redfern','Tamarack','Oriole','Ironbridge','Solenne','Vantry','Bluewater','Kitehawk','Marlowe','Zephyrine','Foxglove','Granary','Copperline','Halcyon','Wayfarer','Stormcroft','Pinnace','Quillon'],T2=['Racing','Karting','Motorsport','Kart Team','Racing School','Competition'];
const PAINT=['#c8102e','#0b3c8f','#0e9b6b','#ffc400','#19a9c9','#e8450e','#6a2fb0','#e9e9e4','#d8478b','#7a8691'];

// ---- drivers --------------------------------------------------------------------------------------------------------
const bell=R=>(R()+R()+R()+R()-2)*1.72; // about normal, sd 1
function makeStats(R,level,rung){const own=level+bell(R)*3.6,s={},g=rungOf(rung);
  for(const t of STATS)s[t.key]=t.kind==='physical'?Math.round(g.kg[0]+(g.kg[1]-g.kg[0])*cl(.5+bell(R)*.2,0,1)):t.kind==='style'?Math.round(cl(66+bell(R)*13,30,96)):t.kind==='live'?50:cl(own+bell(R)*6,25,99);
  const d=own-OVERALL({stats:s});for(const t of STATS)if(t.kind==='skill')s[t.key]=Math.round(cl(s[t.key]+d,25,99));return s}
function makeDriver(uid,seed,lg,used,natural,ms){const R=rng(hash(seed+'/'+uid)),nk=Object.keys(NAT),g=rungOf(lg.rung);let nat=nk[Math.floor(R()*nk.length)],[,f,l]=NAT[nat],F=f.split(' '),L=l.split(' '),first,last,i=0;
  do{if(i&&i%40===0){nat=nk[Math.floor(R()*nk.length)];[,f,l]=NAT[nat];F=f.split(' ');L=l.split(' ')}first=F[Math.floor(R()*F.length)];last=L[Math.floor(R()*L.length)]}while(used.has(first+' '+last)&&i++<400);used.add(first+' '+last);
  const age=ms?35+Math.floor(R()*R()*13):g.ages[0]+Math.floor(R()*(g.ages[1]-g.ages[0]+1)),stats=makeStats(R,lg.level-(ms?4:0)-(natural?lg.key===WATCHED?4:0:3),lg.rung);
  if(used.nn)[first,last]=FAM.nameFor(used.nn,seed,uid,nat,age,[NAT[nat][1].split(' '),NAT[nat][2].split(' ')]); // the loop above still draws, so ages and abilities stay what they were
  return{uid,first,last,nation:nat,age,stats,num:2+Math.floor(R()*197),potential:Math.round(cl(OVERALL({stats})+(ms?0:4+R()*14),40,99))}} // potential: hidden, waits for trainers; only slows growth near it (rollover)
const code3=(last,used)=>{const s=last.normalize('NFD').replace(/[^A-Za-z]/g,'').toUpperCase();for(let i=2;i<s.length;i++){const c=s.slice(0,2)+s[i];if(!used.has(c)){used.add(c);return c}}for(let i=1;i<s.length;i++)for(let j=i+1;j<s.length;j++){const c=s[0]+s[i]+s[j];if(!used.has(c)){used.add(c);return c}}for(let i=0;;i++){const c=s.slice(0,2)+i;if(!used.has(c)){used.add(c);return c}}};

// ---- where a driver comes from and who pays for the racing ------------------------------------------------------------
// Background is fixed for life. Status changes with results. kit: how well the kart is prepared, seconds per lap in the end (KIT below).
export const HOMES={ordinary:{name:'Ordinary family',text:'The family pays for the racing out of its own pocket.'},funded:{name:'Well-funded family',text:'The family can pay for a place in a team and for every round.'},racing:{name:'Racing family',text:''}};
export const STATUS={i:{key:'independent',name:'Independent',kit:0,text:'Races from the family van with one mechanic.'},t:{key:'team',name:'Kart team',kit:.6,text:'A kart team looks after the engine and the set-up.'},f:{key:'factory',name:'Factory',kit:1,text:'Drives for a kart maker and gets new parts first.'}};
// junior programs of car racing teams, all invented, and how many karting places each one has
export const PROGRAMS=[['Aurelio Corse Academy','Aurelio',4],['Norvane Junior Team','Norvane',3],['Kronberg Driver Academy','Kronberg',3],['Meridian Young Drivers','Meridian',2],['Castellane Academy','Castellane',2],['Highmoor Junior Team','Highmoor',2],['Tessara Driver Academy','Tessara',1],['Akagane Young Drivers','Akagane',2],['Ostara Junior Team','Ostara',1]].map(([name,short,places])=>({name,short,places}));
const KIT=.0016,MAKERS=['Torvane','Brandolin','Kestra','Orvanni','Lumenar','Skarholt'],PROGAGE=18,NEED={i:1.05,t:1,f:.95,p:.85},FACTORY={cadet:0,junior:4,kz2:14,kz:36};
const REGULAR=['racing f','ordinary p','ordinary t','ordinary t','ordinary i','ordinary t','funded t','ordinary f','funded t','ordinary t','ordinary t','ordinary t','ordinary i','ordinary i'];
const KIN=['Parent','Parent','Parent','Grandparent','Older sibling','Cousin'],DID=['won the Halvern KZ Championship twice','won the Corrada KZ2 title','raced in KZ for eleven seasons','won three Valdoro KZ2 titles','drove touring cars after karting','reached Formula racing after a KZ title','won the Miravel KZ Open','ran a kart team for twenty years'];
// what happens to a career: [season, round, key, detail]. News lines and the driver's own history are both written from this
const EVENT={file:x=>BK.line(x),plea:x=>`Stays with the ${PROGRAMS[x].name}, because the scout asked for one more season`,prog:x=>`Signed by the ${PROGRAMS[x].name}`,drop:x=>`Dropped by the ${PROGRAMS[x].name}`,end:x=>`Too old for the ${PROGRAMS[x].name}`,team:x=>`Joined ${x}`,lost:x=>`Lost the seat at ${x}, races independently`,fact:x=>`Became a factory driver at ${x}`,unfact:x=>`Lost the factory seat at ${x}`,spon:x=>`${FAM.FIRMS[x][0]} became a sponsor`,spoff:x=>`Lost the sponsor ${FAM.FIRMS[x][0]} after poor results`,quit:()=>'Stopped racing, the family ran out of money and found no sponsor',up:x=>`Moved up to the ${LEAGUES[x].name}`,champ:x=>`Won the ${LEAGUES[x].name}`,second:x=>`Runner-up in the ${LEAGUES[x].name}`,third:x=>`Third in the ${LEAGUES[x].name}`};
const ORDER=['champ','prog','file','plea','drop','end','fact','unfact','team','lost','quit','spon','spoff','up'],HOME_LG=LEAGUES.find(l=>l.key===WATCHED).name;
export const NEWSKIND={file:'Scouting',plea:'Scouting',prog:'Junior programs',drop:'Junior programs',end:'Junior programs',team:'Teams',lost:'Teams',quit:'Families',spon:'Families',spoff:'Families',fact:'Teams',unfact:'Teams',up:'Promotions',champ:'Champions'};

// ---- quick simulation of a round nobody watches: same facts as race.report() ----------------------------------------
// field: [{id,stats,momentum}]
export function simulate(field,{seed=1,laps=12,wet=0,lap=45,given=false,track='valdoro',ch=CIRCUIT[track],start=null}={}){const R=rng(seed),n=field.length,mk=k=>mean(field.map(f=>f.stats[k]??75)),M={},x=(f,k)=>((f.stats[k]??75)-(M[k]??(M[k]=mk(k))))/20;const base=lap*(1+.17*wet),flair=f=>{let v=(f.home?.12:0)+((f.kit||0)*KIT+(f.sty||0))/.0035;for(const k in ch.w)v+=ch.w[k]*x(f,k);return .0035*v};
  const K=field.map(f=>{const c=flair(f)+.0085*x(f,'qualifying')+.0022*(x(f,'braking')+x(f,'cornering')+x(f,'traction'))/3*1+.007*wet*x(f,'wet')+.0012*((f.momentum??50)-50)/50+bell(R)*(.0028+.0015*wet);
    return{f,id:f.id,ag:0,aw:0,ad:0,fd:0,er:1,n0:0,outLap:0,qTime:r3(base*(1-c)),pace:base*(1.008-(.0068*x(f,'racePace')+.002*(x(f,'braking')+x(f,'cornering')+x(f,'traction'))+.007*wet*x(f,'wet')+.001*((f.momentum??50)-50)/50+bell(R)*.0016+flair(f))),nz:base*cl(.0028-.0021*x(f,'consistency'),.0006,.007),laps:[],passes:0,passesTried:0,lost:0,held:0,contacts:0,spins:0,offs:0,lockups:0,damage:0,penalty:0,out:false,t:0,pend:0,cross:[],pens:[],small:0,lim:0,lp:0}}),E=[],pen=(k,code,seconds,lap,other)=>{const p={seconds,code,lap};if(other!=null)p.other=other;k.pens.push(p);k.penalty+=seconds};
  if(!given)K.sort((a,b)=>a.qTime-b.qTime||a.id-b.id);K.forEach((k,i)=>{const f=k.f;k.grid=i+1;if(given)k.qTime=k.qGap=undefined;else k.qGap=r3(k.qTime-K[0].qTime);k.ad=base*Math.max(0,.004*(1-1.3*x(f,'adaptability')));k.fd=base*(.006*(1-1.1*x(f,'tyres'))+.0035*Math.max(0,1-1.5*x(f,'fitness')));k.er=(f.sl||1)*(1-.55*x(f,'experience'))*(1-.4*x(f,'composure'))*(1+.7*wet);k.ag=(f.stats.aggression-66)/25;k.aw=((f.stats.awareness??75)-75)/20;k.t=i*(n>24?.2:.32)-x(k.f,'starts')*.45+bell(R)*.3;k.t0=k.t=start?start[i]:Math.max(0,k.t);const cp=x(f,'composure');k.lp=cl(.19*(1-.9*x(f,'consistency')-.5*cp)+.07*k.ag,.02,.5);if(start){R();return}if(R()<cl(.022*(1-cp)+.012*k.ag,.003,.07))pen(k,'jump',10,1);else if(R()<.02)pen(k,'lane2',3,1)});
  let O=K.slice().sort((a,b)=>a.t-b.t);
  for(let l=0;l<laps;l++){const u=l/laps;for(const k of O){if(k.out)continue;let t=k.pend+k.pace+bell(R)*k.nz+(l||start?k.ad*Math.max(0,1-l/4):base*.03)+u*u*k.fd;const e=k.er;if(R()<.012*e){k.lockups++;t+=.35+R()*.5}if(R()<.005*e){k.offs++;t+=1.2+R()*2.5}if(R()<.0032*e){k.spins++;t+=5+R()*5}if(R()<.0009*e/(k.f.sl||1)){k.out=true;k.outLap=l}for(let q=2;q--;)if(R()<k.lp&&++k.lim>3&&(k.lim-3)%3===0)pen(k,'limits',5,l+1);k.pend=0;k.n0=k.t;k.t+=t}
    const run=O.filter(k=>!k.out);
    for(let i=1;i<run.length;i++){let j=i,moves=0;const k=run[i];while(j>0){const a=run[j-1],d=k.t-a.t;if(d>.22)break;
        if(k.n0<a.n0&&d>0)break;const ag=k.ag,skill=(k.f.stats.overtaking-a.f.stats.defending)/20,push=cl(-d,0,1.5),free=a.t-a.n0>base*1.03+2;
        if(moves<3&&(free||R()<cl((.5+.16*ag+.4*push)*ch.pass,.1,.95))){if(!free)k.passesTried++;let hot=false;const bump=R()<cl(.075+.05*ag-.05*k.aw,.01,.25);if(bump){k.contacts++;a.contacts++;const h={k:'hit',a:k.id,b:a.id,by:R()<.75?k.id:null};E.push(h);if(R()<.07){a.spins++;a.pend=5+R()*4;h.spun=a.id}else if(R()<.008){a.out=true;a.outLap=l;h.gone=a.id}if(h.spun!=null||h.gone!=null){if(h.by!=null)pen(k,'contact',10,l+1,a.id)}else hot=h.by!=null&&R()<.4;if(R()<.1){k.damage=r1(Math.min(1,k.damage+.2+R()*.3))}}
          if(free||R()<cl((.4+.3*skill+.35*push)*ch.pass,.06,.93)){run[j-1]=k;run[j]=a;j--;moves++;k.passes++;a.lost++;if(hot)pen(k,'contact',k.pens.length?10:5,l+1,a.id);else if(!free){const q=R();if(q<.004)pen(k,'push',5,l+1,a.id);else if(q<.009)pen(k,'short',5,l+1,a.id);else if(q<.011)pen(k,'yellow',10,l+1,a.id)}if(!free)E.push({k:'pass',a:k.id,b:a.id});if(k.t>a.t-.12)k.t=a.t-.12;a.t=Math.max(a.t,k.t+.25);continue}a.held++;if(hot&&++k.small%3===0)pen(k,'contact',5,l+1,a.id);if(R()<.003)pen(a,'weave',5,l+1,k.id)}
        k.t=a.t+.18+R()*.22;break}}
    for(const k of run){k.laps.push(r3(k.t-k.n0));k.cross.push(k.t)}O=run.length===n?run:run.concat(O.filter(k=>!run.includes(k)))}
  for(const k of O){if(!k.out&&k.contacts&&R()<.035*Math.min(4,k.contacts))pen(k,'fairing',5,laps);k.total=k.t+k.penalty}const run=O.filter(k=>!k.out),out=O.filter(k=>k.out).sort((a,b)=>b.outLap-a.outLap||a.grid-b.grid);
  run.sort((a,b)=>a.t-b.t).concat(out).forEach((k,i)=>k.prov=i+1);const done=run.sort((a,b)=>a.total-b.total||a.prov-b.prov);
  const rows=done.concat(out).map((k,i)=>({id:k.id,grid:k.grid,pos:i+1,prov:k.prov,flag:k.out?0:r3(k.t),time:k.out?0:r3(k.total),gap:k.out?0:r3(k.total-done[0].total),qTime:k.qTime,qGap:k.qGap,laps:k.laps,passes:k.passes,passesTried:k.passesTried,lost:k.lost,held:k.held,contacts:k.contacts,spins:k.spins,offs:k.offs,lockups:k.lockups,damage:k.damage,penalty:k.penalty,pens:k.pens,out:k.out,wet}));rows.pairs=pairUp(rows,E,K.map(k=>[k.id,k.cross]));return rows}

// ---- who raced whom: one line per pair of drivers that had something to do with each other in a race -------------------
// E: [{k:'pass'|'hit',a,b,by,spun,gone}], cross: [[id,[time over the line, per lap]]]
// -> {a,b,p:[passes a on b, b on a],c contacts,by who caused the worst one or null,spun,gone,near laps nose to tail,gap at the flag,pos}
function pairUp(rows,E,cross){const M=new Map(),g=(a,b)=>{const x=Math.min(a,b),y=Math.max(a,b),k=x*1000+y;let o=M.get(k);if(!o)M.set(k,o={a:x,b:y,p:[0,0],c:0,by:null,near:0});return o};
  for(const e of E){const o=g(e.a,e.b);if(e.k==='pass')o.p[e.a===o.a?0:1]++;else{o.c++;const big=e.spun!=null||e.gone!=null;if(big||o.spun==null&&o.gone==null)o.by=e.by??null;if(e.spun!=null)o.spun=e.spun;if(e.gone!=null)o.gone=e.gone}}
  const n=Math.max(0,...cross.map(c=>c[1].length));for(let l=1;l<n;l++){const C=cross.filter(c=>c[1][l]>0).sort((a,b)=>a[1][l]-b[1][l]);for(let i=1;i<C.length;i++)if(C[i][1][l]-C[i-1][1][l]<.6)g(C[i][0],C[i-1][0]).near++}
  const Z=rows.slice().sort((a,b)=>(a.prov??a.pos)-(b.prov??b.pos));for(let i=1;i<Z.length;i++){const f=Z[i],h=Z[i-1];if(f.out||h.out)continue;const d=(f.flag??f.time)-(h.flag??h.time);if(d>=0&&d<(i===1?.3:.12)){const o=g(f.id,h.id);o.gap=r3(d);o.pos=i===1&&h.pos!==1?2:i;o.won=h.id}}
  return[...M.values()].filter(o=>o.c||o.near>2||o.p[0]+o.p[1]>1||o.gap!=null)}
// the same from the events of a real race. A spin or a retirement is only tied to a contact that came right before it.
export function pairs(race,rows=facts(race)){const E=[],X={},ids=new Set(rows.map(r=>r.id));for(const e of race.events||[]){if(e.type==='lap'&&e.time>0)(X[e.id]||(X[e.id]=[])).push(e.t);else if(e.type==='overtake'&&e.other!=null&&!e.mistake)E.push({k:'pass',a:e.id,b:e.other});
    else if(e.type==='contact'&&e.other!=null&&!(e.force<=1.2)){const by=e.by??e.cause??e.fault??null;E.push({k:'hit',a:e.id,b:e.other,t:e.t,by:by===e.id||by===e.other?by:null})}
    else if(e.type==='spin'||e.type==='out'||e.type==='retire'){const h=E.findLast(h=>h.k==='hit'&&(h.a===e.id||h.b===e.id));if(h&&e.t-h.t<(e.type==='spin'?1.5:4))h[e.type==='spin'?'spun':'gone']=e.id}}
  return pairUp(rows,E.filter(e=>ids.has(e.a)&&ids.has(e.b)),Object.entries(X).map(([k,v])=>[+k,v]))}

// ---- the stewards' word on a real race: what race.js says if it has it, otherwise worked out here ----------------------
// {provisional:[id], result:[{id,pos,time,penalty}], decisions:[{id,seconds,code,reason,lap,other}], warnings}
export function verdict(race){if(race.live)return{provisional:race.order.map(k=>k.id),result:race.order.map((k,i)=>({id:k.id,pos:i+1,time:k.best||0,penalty:0})),decisions:[],warnings:[]};
  let w_=race.stewards;if(!w_||!Array.isArray(w_.decisions))try{w_=decide(race)}catch(e){w_={decisions:[],warnings:[]}}
  const prov=Array.isArray(race.provisional)?race.provisional.map(x=>x?.id??x):race.order.map(k=>k.id);let R=Array.isArray(race.result)&&race.result.length===race.karts.length&&race.result.every(x=>x&&x.id!=null&&fin(x.total??x.time))?race.result:null;if(!R)try{R=classify(race,w_.decisions)}catch{R=race.order.map(k=>({id:k.id,total:k.ft,penalty:0}))}
  return{provisional:prov,result:R.map((x,i)=>({id:x.id,pos:i+1,time:x.total??x.time,penalty:x.penalty||0})),decisions:w_.decisions,warnings:w_.warnings||[]}}

// ---- facts from the race on screen ----------------------------------------------------------------------------------
// uses race.report() when it exists and fills every gap from karts and events
export function facts(race,session=race.session){let rep=[];try{const r=race.report&&race.report();rep=Array.isArray(r)?r:r&&typeof r==='object'?Object.values(r):[]}catch{}
  const ev={};for(const e of race.events||[]){const o=ev[e.id]||(ev[e.id]={laps:[],spin:0,off:0,lockup:0});if(e.type==='lap'&&e.time>0)o.laps.push(r3(e.time));else if(e.type in o)o[e.type]++}
  // a timed session: laps that count, the lap of the best one, and whether a kart was in the way on every fast lap (seen by the screen graphics)
  const cut={};if(race.live)for(const e of race.events||[])if(e.type==='lapDeleted')(cut[e.id]||(cut[e.id]=new Set())).add(e.lap);
  const V=verdict(race),del={};for(const e of race.events||[])if(e.type==='lapDeleted')del[e.id]=(del[e.id]||0)+1;const Q={};(race.live?[]:race.quali||[]).forEach((q,i)=>Q[q.id]={grid:i+1,qTime:q.time,qGap:q.gap});const ko=Object.fromEntries(race.karts.map(k=>[k.id,k])),lead=V.result[0],wet=+race.wet||0;
  return V.result.map((vr,i)=>{const k=ko[vr.id],x=k.race||{},e=ev[k.id]||{laps:[],spin:0,off:0,lockup:0},q=Q[k.id]||{},p=rep.find(r=>r&&r.id===k.id)||{},b={id:k.id,grid:x.gridPos||q.grid||i+1,pos:i+1,prov:V.provisional.indexOf(k.id)+1||i+1,flag:k.fin?r3(k.ft):0,time:race.live?k.best:k.fin?r3(vr.time):0,gap:race.live?(k.best?r3(k.best-race.order[0].best):0):k.fin&&lead?r3(vr.time-lead.time):0,pens:V.decisions.filter(d=>d.id===k.id).map(d=>{const p={seconds:d.seconds,code:d.code,lap:d.lap};if(d.other!=null)p.other=d.other;return p}),del:del[k.id]||0,qTime:q.qTime??(race.live&&k.best||undefined),qGap:q.qGap??(race.live&&k.best?r3(k.best-race.order[0].best):undefined),laps:e.laps,best:k.best||undefined,passes:x.passes,passesTried:x.attempts,lost:x.passed,held:x.defended,contacts:x.contacts,spins:e.spin,offs:e.off,lockups:e.lockup,damage:0,penalty:vr.penalty,out:race.live?!k.best:!k.fin,wet};
    if(race.live){const T=(race.events||[]).filter(v=>v.type==='lap'&&v.id===k.id&&v.time>0&&(race.karts[0].stage==null||v.lap>1)),ok=T.filter(v=>!cut[k.id]?.has(v.lap)),m=ok.length?ok.reduce((a,v)=>v.time<a.time?v:a):null;b.laps=T.map(v=>r3(v.time));b.nl=T.length;b.bl=m?T.indexOf(m)+1:0;const h=ok.slice(0,-1).map(v=>v.time);if(b.bl===b.nl&&h.length)b.imp=r3(Math.min(...h)-m.time);if(race.crowd&&race.crowd[k.id])b.tr=1}
    for(const f in p){const v=p[f];if(v==null||typeof v==='number'&&!fin(v)||Array.isArray(v)&&!v.length)continue;if(!['pos','time','gap','penalty','prov','flag','pens'].includes(f))b[f]=v}if(p.held==null&&fin(p.defended))b.held=p.defended;return b}).sort((a,b)=>a.pos-b.pos)}

// ---- points ---------------------------------------------------------------------------------------------------------
// heat points: last place 1, one more for every place, three extra for the win
export const heatPoints=(n,pos,out)=>out?0:n+1-pos+(pos===1?3:0),racePoints=(lg,pos,out)=>out?0:lg.race[pos-1]||0;

// ---- session report -------------------------------------------------------------------------------------------------
const P=n=>'P'+n,ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),s2=x=>x<.0005?'less than a thousandth':(+x).toFixed(x<.1?3:2)+'\u00a0s',s1=x=>(+x).toFixed(x<1?2:1)+'\u00a0s',W=['no','one','two','three','four','five','six','seven','eight','nine','ten'],w=n=>W[n]||String(n),Cap=s=>s[0].toUpperCase()+s.slice(1),pl=(n,a,b=a+'s')=>w(n)+' '+(n===1?a:b),times=n=>n===1?'once':n===2?'twice':w(n)+' times',mt=t=>{const m=Math.floor(t/60);return m?m+':'+(t-m*60).toFixed(3).padStart(6,'0'):t.toFixed(3)};
// Each line: f = facts of one driver with the comparisons to the field. Only things that were measured may be said here.
const SAY={
 polewin:[f=>`Turned pole into the win, ${s2(f.margin)} clear`,f=>`Started first and finished first, ${s2(f.margin)} ahead`,f=>`Pole and the win, with ${s2(f.margin)} in hand at the end`],
 win:[f=>`Won from ${P(f.grid)} on the grid, ${s2(f.margin)} ahead at the end`,f=>`Came through from ${P(f.grid)} to win by ${s2(f.margin)}`,f=>`Took the win after starting ${ord(f.grid)}`],
 podium:[f=>`Finished ${ord(f.pos)}, ${s2(f.gap)} behind the winner`,f=>`Reached the podium in ${ord(f.pos)}, ${s2(f.gap)} from the win`,f=>`${P(f.pos)} at the end and only ${s2(f.gap)} short of first`],
 gained:[f=>`Gained ${pl(f.d,'place')}, from ${P(f.grid)} to ${P(f.pos)}`,f=>`Started ${ord(f.grid)}, finished ${ord(f.pos)}`,f=>`Moved forward from ${P(f.grid)} to ${P(f.pos)}`,f=>`Came home ${pl(f.d,'place')} higher than the grid slot`,f=>`Made up ${pl(f.d,'place')} by the end to take ${P(f.pos)}`],
 lostpl:[f=>`Lost ${pl(-f.d,'place')}, from ${P(f.grid)} to ${P(f.pos)}`,f=>`Started ${ord(f.grid)} but finished ${ord(f.pos)}`,f=>`Slipped back from ${P(f.grid)} to ${P(f.pos)}`,f=>`Finished ${pl(-f.d,'place')} below the grid slot`,f=>`Could not hold ${P(f.grid)} and ended up ${ord(f.pos)}`],
 held0:[f=>f.d?`${Cap(w(Math.abs(f.d)))} place ${f.d>0?'better':'lower'} than the grid slot, in ${P(f.pos)}`:`Finished where the grid put the kart, in ${P(f.pos)}`,f=>`Started ${P(f.grid)} and finished ${P(f.pos)}`,f=>`Ended the race in ${P(f.pos)}, close to the ${P(f.grid)} start`,f=>`${P(f.pos)} at the end from ${P(f.grid)} on the grid`,f=>`Little change over the race: ${P(f.grid)} at the start, ${P(f.pos)} at the end`],
 out:[f=>f.done?`Stopped after ${pl(f.done,'lap')} and did not finish`:`Did not finish the race`,f=>`Out of the race${f.done?` on lap ${f.done+1}`:''}, no race points`,f=>`Retired from the race having started ${P(f.grid)}`],
 passes:[f=>`Made ${pl(f.passes,'pass','passes')} on track`,f=>`Got past ${pl(f.passes,'kart')} during the race`,f=>`${Cap(pl(f.passes,'pass','passes'))} completed in the race`,f=>`Went by other karts ${times(f.passes)}`],
 ratio:[f=>`Finished ${w(f.passes)} of ${w(f.tried)} passing moves`,f=>`Tried ${w(f.tried)} passes and made ${w(f.passes)}`,f=>`${Cap(w(f.passes))} of ${w(f.tried)} attacks turned into a pass`,f=>`Attacked ${times(f.tried)}, and ${w(f.passes)} worked`],
 stuck:[f=>`Attacked ${times(f.tried)} but ${f.passes?`only ${w(f.passes)} worked`:'got past nobody'}`,f=>f.passes?`Needed ${w(f.tried)} tries for ${pl(f.passes,'pass','passes')}`:`Tried ${pl(f.tried,'pass','passes')} without finishing one`,f=>`Passing was the weak point: ${w(f.passes)} made from ${w(f.tried)} tries`,f=>f.passes?`Too many attacks came to nothing, ${w(f.tried-f.passes)} of ${w(f.tried)}`:`None of the ${w(f.tried)} attacks led to a pass`],
 waited:[f=>`Did not try a single pass`,f=>`Followed all race without making an attack`,f=>`Never made a move on the kart ahead`],
 passed:[f=>`Was passed ${times(f.lost)}`,f=>`Let ${pl(f.lost,'kart')} through during the race`,f=>`Gave up a place on track ${times(f.lost)}`,f=>`Other karts got by ${times(f.lost)}`],
 wall:[f=>`Held off ${pl(f.held,'attack')} and was never passed`,f=>`Under attack ${times(f.held)} and gave nothing away`,f=>`Stood up to pressure: ${pl(f.held,'attack')}, no place lost`,f=>`Nobody got past, though ${w(f.held)} tried`.replace('though one tried','though one kart tried')],
 defend:[f=>`Held off ${pl(f.held,'attack')}`,f=>`Stopped ${pl(f.held,'passing move')} from behind`,f=>`Kept the place ${times(f.held)} when attacked`],
 flap:[f=>`Set the fastest lap of the race, ${mt(f.best)}`,f=>`Had the quickest single lap of anyone, ${mt(f.best)}`,f=>`Fastest lap of the race with ${mt(f.best)}`],
 quick:[f=>f.avgRank===1?`Best race pace of the field`:`${Cap(ord(f.avgRank))} quickest on average lap, ${s2(f.avgGap)} off the best`,f=>f.avgRank===1?`Lapped quicker than anyone over the race`:`Race pace was ${ord(f.avgRank)} best of ${f.n}`,f=>f.avgRank===1?`Nobody had a better average lap`:`Only ${s2(f.avgGap)} a lap slower than the quickest kart`],
 slow:[f=>`Average lap was ${s2(f.avgGap)} slower than the quickest`,f=>`Gave away ${s2(f.avgGap)} a lap to the best race pace`,f=>`Race pace was only ${ord(f.avgRank)} of ${f.n}`,f=>`Lacked speed over the race, ${s2(f.avgGap)} a lap off`],
 mid:[f=>`Average lap ranked ${ord(f.avgRank)} of ${f.n}`,f=>`Race pace was ${s2(f.avgGap)} a lap off the quickest`,f=>`${Cap(ord(f.avgRank))} on average lap time`,f=>`Best lap was ${mt(f.best)}, ${ord(f.bestRank)} of the race`,f=>`Average lap ${mt(f.avg)} after the opening lap`],
 better:[f=>`Race pace (${ord(f.avgRank)}) was much better than the grid slot (${P(f.grid)})`,f=>`Much quicker than the starting place: ${ord(f.avgRank)} on race pace from ${P(f.grid)}`,f=>`Started ${P(f.grid)} but had the ${f.avgRank===1?'best':ord(f.avgRank)+' best'} race pace`],
 worse:[f=>`Started ${P(f.grid)} but was only ${ord(f.avgRank)} on race pace`,f=>`${P(f.grid)} on the grid, just ${ord(f.avgRank)} on average lap`,f=>`Race pace (${ord(f.avgRank)}) did not match the grid slot (${P(f.grid)})`],
 single:[f=>`${Cap(ord(f.bestRank))} best single lap, but ${ord(f.avgRank)} over the whole race`,f=>`Quick once (${mt(f.best)}, ${ord(f.bestRank)} best), not lap after lap`],
 steady:[f=>f.range?`After the first lap every lap was within ${s2(f.range)}`:`Among the steadiest lap times`,f=>f.spreadRank===1?`Most even lap times of the field`:`${Cap(ord(f.spreadRank))} most even lap times of the field`,f=>f.range?`Very even laps, ${s2(f.range)} between best and worst`:`Very even laps`],
 ragged:[f=>f.range?`${s1(f.range)} between best and worst lap`:`Lap times moved around a lot`,f=>f.range?`Uneven laps, up to ${s1(f.range)} apart`:`Uneven laps`,f=>`Lap times were among the least even of the race`],
 strong:[f=>`Last three laps were ${s2(-f.fade)} a lap quicker than the early ones`,f=>`Got faster towards the end, by ${s2(-f.fade)} a lap`,f=>`Finished stronger than the start, ${s2(-f.fade)} a lap better`],
 fade:[f=>`Lost ${s2(f.fade)} a lap over the last three laps`,f=>`Dropped away late, ${s2(f.fade)} a lap slower than early on`,f=>`The end of the race was ${s2(f.fade)} a lap slower than the start`],
 bumps:[f=>`In contact with other karts ${times(f.contacts)}`,f=>`${Cap(pl(f.contacts,'contact'))}, more than most of the field`,f=>`Too much contact: ${w(f.contacts)} in one race`],
 clean:[f=>`No contact with another kart`,f=>`Raced cleanly from start to finish`,f=>`Did not touch anybody`],
 cleanpass:[f=>`Made ${pl(f.passes,'pass','passes')} without touching anybody`,f=>`${Cap(pl(f.passes,'clean pass','clean passes'))}, no contact all race`],
 spin:[f=>`Spun ${times(f.spins)}`,f=>f.spins>1?`${Cap(w(f.spins))} spins cost time`:`A spin cost time`,f=>`Lost the kart ${times(f.spins)} and had to recover`],
 off:[f=>`Left the track ${times(f.offs)}`,f=>`Ran off the road ${times(f.offs)}`,f=>`${Cap(pl(f.offs,'trip'))} off the track`],
 lock:[f=>`Locked the brakes ${times(f.lockups)}`,f=>`${Cap(pl(f.lockups,'locked brake','locked brakes'))} under braking for corners`.replace(' under braking for corners',' during the race')],
 pen:[f=>`+${f.penalty}\u00a0s for ${f.why}, ${f.drop}`,f=>`Stewards added ${f.penalty}\u00a0s for ${f.why}, ${f.drop}`,f=>`Penalty of ${f.penalty}\u00a0s for ${f.why}, ${f.drop}`,f=>`${f.penalty}\u00a0s added after the flag for ${f.why}, ${f.drop}`],
 gift:[f=>`Moved up ${pl(f.prov-f.pos,'place')} when others were penalised`,f=>`Crossed the line ${ord(f.prov)}, ${ord(f.pos)} after penalties to others`,f=>`Penalties to others were worth ${pl(f.prov-f.pos,'place')}`],
 qlast:[f=>`Improved on the last lap${f.imp>0?` by ${s2(f.imp)}`:''} to go ${P(f.pos)}`,f=>`The best lap was the last one${f.imp>0?`, ${s2(f.imp)} quicker than before`:''}`],
 qtraf:[f=>`Found no clear track, another kart was ahead on every fast lap`,f=>`Never had a clear track on a fast lap`],
 qnone:[f=>f.del?`No time set: ${f.del>1?'the laps were':'the lap was'} deleted for track limits`:`Set no lap time`],
 qdel:[f=>`Had a lap time deleted for track limits`,f=>`Track limits cost a lap time in qualifying`],
 dns:[f=>SP.FAULT[f.dns]?`Could not start: ${SP.FAULT[f.dns]}`:`Could not start, the kart was not ready after ${SP.BROKEN[f.dns]}`],
 kback:[f=>`Started from the back${/spare|shared/.test(f.kt.kart)?' in the spare kart':''}, ${SP.FAULT[f.kt.back]}`],
 kspare:[f=>`Drove the spare kart after ${SP.BROKEN[f.kt.from]}`],
 kpatch:[f=>`Drove a repaired kart after ${SP.BROKEN[f.kt.from]}`],
 dmg:[f=>`Drove part of the race with a damaged kart`,f=>`Carried damage and finished ${P(f.pos)}`],
 rainup:[f=>`Gained ${pl(f.d,'place')} on a wet track`,f=>`Went from ${P(f.grid)} to ${P(f.pos)} in the wet`,f=>`Wet race, ${pl(f.d,'place')} gained`],
 raingood:[f=>`${Cap(ord(f.avgRank))} quickest on average in the wet`,f=>`Found speed on the wet track, ${ord(f.avgRank)} on race pace`],
 rainbad:[f=>`In the wet, ${s2(f.avgGap)} a lap off the quickest`,f=>`Struggled in the rain, ${ord(f.avgRank)} of ${f.n} on pace`],
 qpole:[f=>`Pole position with ${mt(f.qTime)}, ${s2(f.qNext)} clear of second`,f=>`Fastest in qualifying by ${s2(f.qNext)}`],
 qclose:[f=>`Qualified ${P(f.grid)}, only ${s2(f.qGap)} from pole`,f=>`${P(f.grid)} on the grid, ${s2(f.qGap)} short of pole`,f=>`Missed pole by ${s2(f.qGap)}, starting ${ord(f.grid)}`],
 qmid:[f=>`Qualified ${P(f.grid)}, ${s2(f.qGap)} from pole`,f=>`${P(f.grid)} in qualifying with ${mt(f.qTime)}`,f=>`Qualifying lap was ${s2(f.qGap)} off pole, good for ${P(f.grid)}`,f=>`Put the kart ${ord(f.grid)} on the grid, ${s2(f.qGap)} from the front`],
 qslow:[f=>`Qualified ${P(f.grid)}, a full ${s2(f.qGap)} from pole`,f=>`Qualifying was the problem: ${P(f.grid)}, ${s2(f.qGap)} away`,f=>`Started from ${P(f.grid)} after a lap ${s2(f.qGap)} off pole`]};
Object.assign(SAY,{ // a whole meeting: m has q (group place), qo (overall), h (heats), rank, cut, n and totals
 mwins:[m=>`Won ${m.wins===m.k?'every heat':pl(m.wins,'heat')}${m.wins===1?', '+m.bh.name.replace('Heat ',''):''}`,m=>`${Cap(pl(m.wins,'heat win'))} on the way to ${ord(m.rank)} in the ranking`],
 mbest:[m=>`Best heat was ${ord(m.bh.pos)} in ${m.bh.name.replace('Heat ','')}`,m=>`Highest heat finish ${ord(m.bh.pos)}, lowest ${ord(m.wh.pos)}`,m=>`Heat results from ${ord(m.bh.pos)} to ${ord(m.wh.pos)}`,m=>`${Cap(ord(m.bh.pos))} on the best day of the heats, ${m.bh.name.replace('Heat ','')}`.replace('on the best day of the heats','was the best heat result')],
 meven:[m=>`Very even heats, always between ${ord(m.bh.pos)} and ${ord(m.wh.pos)}`,m=>`Every heat ended between ${P(m.bh.pos)} and ${P(m.wh.pos)}`],
 muneven:[m=>`Heats went up and down, from ${ord(m.bh.pos)} to ${ord(m.wh.pos)}`,m=>`Good in one heat (${ord(m.bh.pos)}), poor in another (${ord(m.wh.pos)})`],
 mgain:[m=>`Gained ${w(m.gain)} places over the ${w(m.k)} heats`,m=>`Finished ${w(m.gain)} places better than the grid, all heats together`,m=>`Kept moving forward in the heats, plus ${w(m.gain)} places`],
 mloss:[m=>`Lost ${w(-m.gain)} places over the ${w(m.k)} heats`,m=>`Finished ${w(-m.gain)} places below the grid, all heats together`,m=>`Went backwards in the heats, minus ${w(-m.gain)} places`],
 mrank:[m=>`Ranked ${ord(m.rank)} of ${m.n} after the heats`,m=>`${Cap(ord(m.rank))} in the ranking, comfortably in the final`,m=>`${m.pts} heat points, ${ord(m.rank)} in the ranking`],
 mjust:[m=>`Only just reached the final, ranked ${ord(m.rank)}`,m=>`Took one of the last places in the final (${ord(m.rank)})`,m=>`In the final with ${pl(m.over,'point')} to spare`],
 mmiss:[m=>m.short?`Missed the final by ${pl(m.short,'point')}, ranked ${ord(m.rank)}`:`Level with the last finalist, but out on qualifying`,m=>`First group outside the final, ${ord(m.rank)} with ${FINAL} going through`.replace('First group','Just'),m=>`${Cap(ord(m.rank))} in the ranking, so close to the final`],
 mout:[m=>`Ranked ${ord(m.rank)} of ${m.n}, ${w(m.short)} points short of the final`,m=>`No final this time: ${ord(m.rank)} after the heats`,m=>`Finished the meeting ${ord(m.rank)}, ${w(m.short)} points from the cut`,m=>`${m.pts} heat points were not enough, ${ord(m.rank)} of ${m.n}`],
 mpass:[m=>`Made ${w(m.passes)} passes in the heats`,m=>`Got past ${w(m.passes)} karts over the heats`,m=>`${Cap(w(m.passes))} passes from ${w(m.tried)} tries in the heats`],
 mstuck:[m=>`Only ${w(m.passes)} of ${w(m.tried)} attacks worked in the heats`,m=>`Struggled to pass: ${w(m.tried)} tries, ${w(m.passes)} made`],
 mheld:[m=>`Held off ${w(m.held)} attacks in the heats`,m=>`Hard to pass, ${w(m.held)} attacks stopped`],
 mlost:[m=>`Was passed ${times(m.lost)} in the heats`,m=>`Gave up ${w(m.lost)} places on track in the heats`],
 mbump:[m=>`In ${w(m.contacts)} contacts over ${w(m.k)} heats`,m=>`Too many contacts, ${w(m.contacts)} in the heats`],
 mclean:[m=>`No contact in any of the ${w(m.k)} heats`,m=>`${Cap(w(m.k))} heats without touching anybody`],
 mspin:[m=>`Spun ${times(m.spins)} in the heats`,m=>`${Cap(pl(m.spins,'spin'))} spoiled the heats`],
 mpen:[m=>m.pens.length>1?`${Cap(w(m.pens.length))} time penalties in the heats, ${m.psec}\u00a0s in all`:`+${m.psec}\u00a0s in ${m.pens[0].name} for ${m.pens[0].why}`,m=>`${m.psec}\u00a0s of penalties in the heats${m.pens.length>1?', '+w(m.pens.length)+' decisions':', for '+m.pens[0].why}`],
 mdns:[m=>`Could not start ${m.dns===1?m.h.find(y=>y.f.dns).name:w(m.dns)+' heats'}, the kart was not ready`],
 mdnf:[m=>`Did not finish ${m.outs===1?'one heat':w(m.outs)+' heats'}`,m=>`${Cap(pl(m.outs,'retirement'))} in the heats cost points`],
 mup:[m=>`Got better heat by heat, ${ord(m.h[0].pos)} in the first and ${ord(m.h.at(-1).pos)} in the last`,m=>`Finished the heats stronger than they began, ${ord(m.h[0].pos)} then ${ord(m.h.at(-1).pos)}`],
 mdown:[m=>`Started the heats ${ord(m.h[0].pos)} and ended them ${ord(m.h.at(-1).pos)}`,m=>`Results dropped off: ${ord(m.h[0].pos)} in the first heat, ${ord(m.h.at(-1).pos)} in the last`],
 mq:[m=>`${Cap(ord(m.q))} of group ${m.group} in qualifying, ${m.qGap?s2(m.qGap)+' off the best':'the best lap'}`,m=>`Qualified ${ord(m.q)} in group ${m.group} with ${mt(m.qTime)}`,m=>`Qualifying: ${ord(m.q)} in group ${m.group}`],
 mqtop:[m=>`Fastest in group ${m.group} qualifying, ${mt(m.qTime)}`,m=>`Best lap of group ${m.group} in qualifying`]});
const GOOD='mwins meven mgain mrank mpass mheld mclean mup mqtop polewin win podium gained passes ratio wall defend flap qlast quick better steady strong clean cleanpass rainup raingood qpole qclose'.split(' '),BAD='muneven mpen mloss mmiss mout mstuck mlost mbump mspin mdnf mdown lostpl out stuck waited passed slow worse single ragged fade bumps spin off lock pen qdel qtraf qnone dmg rainbad qslow'.split(' ');
// take the wording used least so far, then make sure nobody else has the same set
const writer=seed=>{const used={};return(f,keys,seen)=>{const R=hash(`${seed}/${f.id}`);let p=keys.map((k,i)=>{const u=used[k]||(used[k]=SAY[k].map(()=>0));let b=0,bs=1e9;for(let j=0;j<u.length;j++){const v=u[j]*100+((R>>>i)+j*7)%u.length;if(v<bs){bs=v;b=j}}return b});
  const sig=p=>keys.map((k,i)=>k+p[i]).sort().join();let c=0;while(seen.has(sig(p))&&c++<200){let q=c;p=p.map((v,i)=>{const m=SAY[keys[i]].length,x=q%m;q=Math.floor(q/m);return x})}seen.add(sig(p));keys.forEach((k,i)=>used[k][p[i]]++);
  return keys.map((k,i)=>({key:k,kind:GOOD.includes(k)?'good':BAD.includes(k)?'bad':'plain',text:SAY[k][p[i]](f)}))}};
// an offence in a sentence: "contact with Varga on lap 3"
export const offence=(p,who=()=>'another kart')=>{const X=p.other!=null&&who(p.other)||'another kart',l=p.lap?' on lap '+p.lap:'';return{jump:'a jump start',lane2:'two wheels outside the start lane',lane4:'leaving the start lane',fairing:'a front fairing out of position',limits:'track limits',short:'gaining a place off the track'+l,contact:`contact with ${X}`+l,push:`forcing ${X} off the track`+l,weave:'weaving'+l,yellow:'passing under yellow'+l}[p.code]||reasonText(p.code).toLowerCase()+l};
const both_=a=>a.length<2?a[0]:a.length===2?a.join(' and '):a[0]+' and '+w(a.length-1)+' more',dropped=f=>f.prov<f.pos?`dropped from ${ord(f.prov)} to ${ord(f.pos)}`:f.prov>f.pos?`still up to ${ord(f.pos)}`:`${ord(f.pos)} all the same`;
const rank=(rows,g)=>{const o=rows.filter(f=>fin(g(f))).sort((a,b)=>g(a)-g(b));return f=>{const i=o.indexOf(f);return i<0?null:i+1}};
// session: {kind:'qualifying'|'heat'|'final'|'friendly', league, seed}. rows: facts. Returns the same drivers in finishing order:
// {id,points,grade,notes:[{kind:'good'|'bad'|'plain',key,text}],qnotes:[...]}
export function evaluate(session,rows){const lg=session.league,hs=ST.HARSH[lg?.rung]||1,n=rows.length,sigs=new Set(),qs=new Set();
  const F=rows.map(f=>{const L=(f.laps||[]).filter(t=>t>0),A=L.length>3?L.slice(1):L,av=A.length?mean(A):fin(f.avg)?f.avg:NaN,sd=A.length>2?Math.sqrt(mean(A.map(t=>(t-av)**2))):f.spread;
    const e=A.length>5?mean(A.slice(0,3)):NaN,z=A.length>5?mean(A.slice(-3)):NaN;return{...f,n,d:f.grid-f.pos,done:L.length,avg:av,spread:fin(sd)?sd:NaN,best:L.length?Math.min(...L):f.best||NaN,range:A.length>2?Math.max(...A)-Math.min(...A):0,fade:z-e,tried:Math.max(f.passesTried||0,f.passes||0)}});
  const G=(k)=>rank(F.filter(f=>!f.out),f=>f[k]),ga=G('avg'),gb=G('best'),gs=G('spread'),ba=Math.min(...F.filter(f=>!f.out&&fin(f.avg)).map(f=>f.avg)),mc=median(F.map(f=>f.contacts)),ms=median(F.map(f=>f.spread)),mf=median(F.map(f=>f.fade)),mg=median(F.filter(f=>!f.out).map(f=>f.avg-ba)),P2=F.find(f=>f.pos===2&&!f.out),Q2=F.find(f=>f.grid===2),qm=median(F.map(f=>f.qGap));
  for(const f of F){f.avgRank=ga(f);f.bestRank=gb(f);f.spreadRank=gs(f);f.avgGap=f.avg-ba;if(f.pens?.length){const wh=id=>session.who?.(id)??lg.entries?.[id]?.driver.last;f.penalty=sum(f.pens.map(p=>p.seconds));f.why=both_(f.pens.slice().sort((a,b)=>b.seconds-a.seconds).map(p=>offence(p,wh)));f.prov??=f.pos;f.drop=dropped(f)}else f.penalty=0;if(f.pos===1&&P2)f.margin=P2.gap;if(f.grid===1&&Q2)f.qNext=Q2.qGap}
  const say=writer(session.seed??1);
  // wording is the slow part: with session.lazy it is written the first time somebody reads a note of this race
  const jobs=[];let written=false;const later=(o,f,field,keys,seen)=>{jobs.push([o,f,field,keys,seen])},flush=()=>{if(written)return;written=true;for(const[o,f,field,keys,seen]of jobs)Object.defineProperty(o,field,{value:say(f,keys,seen),enumerable:true,configurable:true,writable:true})};
  const res=F.map(f=>{const out={id:f.id,grid:f.grid,pos:f.pos,prov:f.prov??f.pos,penalty:f.penalty,pens:f.pens||[],del:f.del||0,out:!!f.out,dns:f.dns||null,kart:f.kt||null,notes:[],qnotes:[]};
    if(f.qTime>0&&fin(f.qGap)&&!(session.kind==='qualifying'&&f.out))later(out,f,'qnotes',[f.grid===1&&f.qNext>=0?'qpole':f.qGap<=qm*.45&&f.grid<=Math.ceil(n/3)?'qclose':f.qGap>qm*1.5&&f.grid>n*.7?'qslow':'qmid'].concat(f.bl&&f.bl===f.nl&&f.nl>1?['qlast']:[],f.tr&&f.grid>1?['qtraf']:[],f.del?['qdel']:[]),qs);else if(session.kind==='qualifying')later(out,f,'qnotes',['qnone'],qs);
    if(session.kind==='qualifying')return Object.assign(out,{points:0,grade:null,progress:0});
    const pts=session.kind==='heat'?heatPoints(n,f.pos,f.out):session.kind==='friendly'?0:racePoints(lg,f.pos,f.out);
    // grade: against what this grid slot usually becomes. Front starters tend to slip a little, back starters gain a little.
    const exp=f.grid+((n+1)/2-f.grid)*.2+cl(+f.damage||0,0,1)*n*.12,pct=(f.pos-1)/Math.max(1,n-1),c=f.contacts;
    let g=6.1+2.3*Math.tanh((exp-f.pos)/(n*.2))+.7*(1-2*pct);
    if(f.avgRank)g+=.5*Math.tanh((f.grid-f.avgRank)/(n*.3))+.35*(1-2*(f.avgRank-1)/Math.max(1,n-1));if(f.spreadRank)g+=.3*(1-2*(f.spreadRank-1)/Math.max(1,n-1));
    g+=.12*Math.min(4,f.held||0)+(c===0&&f.passes>1?.3:0)+.06*Math.min(5,f.passes||0)-hs*(.45*Math.min(3,f.spins||0)+.2*Math.min(3,f.offs||0)+.08*Math.min(4,f.lockups||0)+(f.penalty?.5:0));if(f.dns)g=5;if(fin(c))g-=hs*.14*cl(c-mc,0,5);if(f.out&&!f.dns)g=Math.min(4+1.2*(1-hs),g-1.5*(.4+.6*hs));
    const grade=r1(cl(g,1,10)),progress=0;
    // candidate notes: [weight, family, key]
    const N=[],a=(w,fam,k)=>N.push([w,fam,k]),wet=f.wet>.3,k3=Math.max(3,Math.round(n*.2));
    if(f.kt&&!f.dns)a(f.kt.back?8.5:/spare|shared/.test(f.kt.kart)?6.8:4.2,'kart',f.kt.back?'kback':/spare|shared/.test(f.kt.kart)?'kspare':'kpatch');
    if(f.dns)a(10,'res','dns');else if(f.out)a(10,'res','out');else if(f.pos===1&&f.margin>=0)a(10,'res',f.grid===1?'polewin':'win');else if(f.d>=2)a(5+Math.min(4,f.d*.5),wet?'res':'res',wet?'rainup':'gained');else if(f.d<=-2)a(5+Math.min(4,-f.d*.5),'res','lostpl');else if(f.pos<=3&&f.gap>0)a(6,'res','podium');else a(2.2,'res','held0');
    if(f.tried>=3&&f.passes/f.tried<.4)a(6.4,'move','stuck');else if(f.passes>=2&&c===0)a(6.6,'move','cleanpass');else if(f.tried>f.passes&&f.passes>=1)a(4.4,'move','ratio');else if(f.passes>=2)a(4.6,'move','passes');else if(f.passes===1)a(2,'move','passes');else if(f.passesTried===0&&f.pos>1&&!f.out)a(f.pos>n/2?3.2:2.1,'move','waited');
    if(f.held>=1&&f.lost===0&&!f.out)a(4.2+f.held*.5,'def','wall');else if(f.lost>=3)a(4.5+f.lost*.25,'def','passed');else if(f.held>=2)a(3.6+f.held*.3,'def','defend');
    if(f.avgRank&&!f.out){const R=f.avgRank;if(f.grid-R>=n*.28)a(6,'pace','better');else if(R-f.grid>=n*.28)a(5.8,'pace','worse');if(wet)a(R<=k3?5.6:R>n-k3?5.4:1.5,'pace',R<=k3?'raingood':R>n-k3?'rainbad':'mid');else a(R<=k3?5.2-R*.1:f.avgGap>mg*1.35&&R>n*.6?5:1.8,'pace',R<=k3?'quick':f.avgGap>mg*1.35&&R>n*.6?'slow':'mid');
      if(f.bestRank===1)a(5.5,'lap','flap');else if(f.bestRank<=k3&&R-f.bestRank>=n*.3)a(4.8,'lap','single')}
    if(f.spreadRank&&!f.out){if(f.spreadRank<=k3&&f.range<1.5)a(4.3-f.spreadRank*.1,'even','steady');else if(f.spreadRank>n-k3&&f.spread>ms*1.3)a(4.1,'even','ragged')}
    if(fin(f.fade)&&!f.out){if(f.fade<-.08&&f.fade<mf-.1)a(4.6,'even','strong');else if(f.fade>.12&&f.fade>mf+.12)a(4.7,'even','fade')}
    if(f.spins)a(4+3*hs,'trouble','spin');if(f.offs)a(5.9,'trouble','off');if(f.lockups>1)a(3.9,'lock','lock');if(f.penalty)a(9.5,'pen','pen');else if(!f.out&&f.prov>f.pos)a(3.8,'pen','gift');if(f.damage>0&&!f.out)a(3.4,'dmg','dmg');if(c>=3&&c>=mc+2)a(5.7,'touch','bumps');else if(c===0&&!f.out)a(2.4,'touch','clean');
    N.sort((x,y)=>y[0]-x[0]);const fam=new Set(),keys=[];for(const[w,fm,k]of N){if(fam.has(fm)||keys.length>=4||keys.length>=3&&w<4||keys.length>=2&&w<2.4||k==='clean'&&keys.includes('cleanpass'))continue;fam.add(fm);keys.push(k)}
    if(keys.length<2&&f.grid&&!keys.includes('held0'))keys.push('held0');
    later(out,f,'notes',keys,sigs);return Object.assign(out,{points:pts,grade,progress})});
  if(session.lazy)for(const[o,,field]of jobs)Object.defineProperty(o,field,{get(){flush();return o[field]},enumerable:true,configurable:true});else flush();return res}

// ---- a meeting ------------------------------------------------------------------------------------------------------
// One round of one league: groups of 18 by draw, timed qualifying per group, every group meets every other group in a heat
// of 36 karts, heat points make a ranking, the best 36 run the final. Same seed, same meeting; watched sessions replace the simulated ones.
const NONE=new Map();
export class Meeting{
  // L: league with entries [{id: seat, driver}], mom(seat) momentum before this round
  constructor(L,r,seed,mom=()=>50,wet=null,track='valdoro',kit=()=>0,old=null,home=null,sty=()=>0,sp=null){this.track=track;this.sp=sp;this.km=new Map();this.sty=sty;this.kit=kit;this.old=!!old;const ch=this.ch=old||CIRCUIT[track];this.L=L;this.r=r;this.seed=seed;this.mom=mom;const n=L.entries.length,R=rng(seed),a=L.entries.map(e=>e.id);for(let i=n-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    const g=this.g=Math.round(n/GROUP),wr=R();if(home){const stay=a.filter(i=>home(i));if(stay.length){this.stay=stay.sort((x,y)=>x-y);for(const i of stay)a.splice(a.indexOf(i),1)}}const n2=a.length;this.wet=wet??(wr<ch.rain?r1(.4+wr/ch.rain*.6):0);this.groups=Array.from({length:g},(_,i)=>({name:'ABCDEFGH'[i],seats:a.slice(Math.round(i*n2/g),Math.round((i+1)*n2/g))}));this.lap=ch.lap*(L.rung==='kz'&&TRACKS[track].cls==='kz'?.885:LAPS[L.rung])*(L.pace||1);this.res={};
    this.sessions=this.groups.map(q=>({id:'q'+q.name,kind:'qualifying',name:'Qualifying '+q.name,laps:3,seats:q.seats}));
    // groups meet in turn, like a league table fixture list
    const c=[...Array(g+g%2).keys()],m=c.length,pl=Array(g+1).fill(0);for(let t=0;t<m-1;t++){for(let i=0;i<m/2;i++){let x=c[i],y=c[m-1-i];if(x>=g||y>=g)continue;if(pl[x]>pl[y]||pl[x]===pl[y]&&(t+i)%2)[x,y]=[y,x];pl[x]++;const lo=Math.min(x,y),hi=Math.max(x,y),N='ABCDEFGH';this.sessions.push({id:'h'+N[lo]+N[hi],kind:'heat',name:`Heat ${N[lo]}-${N[hi]}`,laps:HEATLAPS,pair:[x,y]})}c.splice(1,0,c.pop())}
    this.sessions.push({id:'F',kind:'final',name:'Final',laps:FINALLAPS});this.heats=this.sessions.filter(s=>s.kind==='heat');this.S=Object.fromEntries(this.sessions.map(s=>[s.id,s]));
    // qualifying is quick, so it is always there
    const F=L.entries.map(e=>e.driver.stats),mk=k=>mean(F.map(s=>s[k]??75)),mq=mk('qualifying'),mw=mk('wet'),mb=mean(F.map(s=>(s.braking+s.cornering+s.traction)/3)),me=mk('experience'),b=this.lap*(1+.17*this.wet),mf={};for(const k in ch.w)mf[k]=mk(k);this.q=[];
    for(const G of this.groups){const Q=G.seats.map(id=>{const s=F[id],c=Object.keys(ch.w).reduce((a,k)=>a+.0035*ch.w[k]*((s[k]??75)-mf[k])/20,this.home(id)?.0004:0)+KIT*kit(id)+sty(id)+(.0085*(s.qualifying-mq)+.0022*((s.braking+s.cornering+s.traction)/3-mb)+.007*this.wet*(s.wet-mw)+.0015*(s.experience-me))/20+.0012*(mom(id)-50)/50+bell(R)*(.0028+.0015*this.wet),del=R()<cl(.05-.05*(s.consistency-75)/20,.01,.14)?1:0,tr=R()<cl(.09-.04*(s.awareness-75)/20,.03,.16)?1:0,u=R(),bl=u<.22?1:u<.55?2:3;return{id,del,tr,bl:del&&bl===3?2:bl,nl:3,imp:r3(b*(.0004+R()*.003)),qTime:r3(b*(1-c+(del?.0015+R()*.004:0)+(tr?.002+R()*.002:0)))}}).sort((x,y)=>x.qTime-y.qTime||x.id-y.id);
      this.res['q'+G.name]=Q.map((q,i)=>this.q[q.id]={...q,group:G.name,grid:i+1,pos:i+1,qGap:r3(q.qTime-Q[0].qTime),gap:r3(q.qTime-Q[0].qTime),out:false,wet:this.wet})}
    this.overall()}
  home(id){return homeOf(this.L.entries[id].driver.nation,TRACKS[this.track].cls==='kz')===this.track}
  overall(){this.q.slice().sort((x,y)=>x.pos-y.pos||x.qTime-y.qTime||x.id-y.id).forEach((q,i)=>q.overall=i+1)}
  // the sessions a driver has behind him when session id begins: those already run, in the order they were run (sp.ran), or the order of the whole meeting (full)
  before(id){const ran=(this.full||Object.keys(this.sp.ran?.()||{})).filter(x=>x[0]==='h'),i=ran.indexOf(id);return id==='F'?ran.concat(this.heats.map(h=>h.id).filter(h=>!ran.includes(h))):i<0?ran:ran.slice(0,i)}
  // who sits in which kart in a session (spares.js): Map seat -> {kart,from,back,dns}
  karts(id){if(!this.sp||id[0]==='q')return NONE;const B=this.before(id),key=id+'|'+B.join();let m=this.km.get(key);if(m)return m;const at={};for(const h of B){const k=this.karts(h);for(const f of this.rows(h))at[f.id]={row:f,kart:k.get(f.id)?.kart||'own'}}
    m=SP.karts({seed:this.seed,sid:id,seats:this.field(id),last:i=>at[i]||null,spare:i=>this.sp.of(i),wet:this.wet});this.km.set(key,m);return m}
  // seats in starting order, without those whose kart is not ready; who changed kart at the last moment stands at the back
  grid(id){const g=this.field(id),K=this.sp&&id[0]!=='q'?this.karts(id):NONE;return K.size?g.filter(i=>!K.get(i)?.dns&&!K.get(i)?.back).concat(g.filter(i=>K.get(i)?.back)):g}
  // the drivers of a session in the order they have earned
  field(id){const s=this.S[id];if(s.kind==='qualifying')return this.res[id].map(q=>q.id);if(s.kind==='final')return this.ranking().slice(0,FINAL).map(x=>x.id);const[x,y]=s.pair.map(i=>this.res['q'+this.groups[i].name]),o=[];for(let i=0;i<Math.max(x.length,y.length);i++){if(x[i])o.push(x[i].id);if(y[i])o.push(y[i].id)}return o}
  // results of a session, simulated now if nobody has run it
  rows(id){const X=this.res[id];if(X)return X.karted||!this.sp||id[0]==='q'?X:this.karted(id,X);const g=this.grid(id),s=this.S[id];const Y=simulate(g.map(i=>({id:i,sl:ST.slipsOf(this.L.entries[i].driver.age,this.L.rung),stats:this.L.entries[i].driver.stats,momentum:this.mom(i),home:this.home(i),kit:this.kitIn(id,i),sty:this.sty(i)})),{seed:hash(this.seed+'/'+id),laps:s.laps,wet:this.wet,lap:this.lap,given:true,ch:this.ch,track:this.track});this.res[id]=Y;return this.sp?this.karted(id,Y):Y}
  kitIn(id,i){return this.kit(i)+(this.sp&&id[0]!=='q'?SP.LOSS[this.karts(id).get(i)?.kart]||0:0)}
  // the rows know about the karts too; who could not start comes last
  karted(id,X){X.karted=true;const K=this.karts(id);if(!K.size)return X;for(const f of X){const k=K.get(f.id);if(k&&!k.dns)f.kt=k}for(const i of this.field(id)){const k=K.get(i);if(k?.dns&&!X.some(f=>f.id===i)){const n=X.length+1;X.push({id:i,grid:n,pos:n,prov:n,flag:0,time:0,gap:0,laps:[],passes:0,passesTried:0,lost:0,held:0,contacts:0,spins:0,offs:0,lockups:0,damage:0,penalty:0,pens:[],out:true,dns:k.dns,kt:k,wet:this.wet})}}return X}
  put(id,rows){this.rk=this.rep=this.nt=null;this.km.clear();if(this.S[id].kind!=='qualifying'){this.res[id]=rows;return}
    const G=this.S[id].seats,fx=i=>{const f=rows.find(f=>f.id===i)||{},o={del:f.del||0};for(const k of['tr','bl','nl','imp','at'])if(f[k])o[k]=f[k];if(!(f.best>0))o.out=true;return o},t=i=>{const f=rows.find(f=>f.id===i);return f&&f.best>0?f.best:null},Q=G.map(i=>({id:i,t:t(i),old:this.q[i].qTime})),b=Q.some(q=>q.t)?Math.min(...Q.map(q=>q.t??1e9)):1,w_=Math.max(...Q.map(q=>q.t??0));for(const q of Q)q.t??=w_+1; // no time set: last
    const at=Object.fromEntries(rows.map((f,i)=>[f.id,f.pos??i]));Q.sort((x,y)=>x.t-y.t||at[x.id]-at[y.id]||x.old-y.old);this.res[id]=Q.map((q,i)=>this.q[q.id]={id:q.id,qTime:r3(q.t),group:id[1],grid:i+1,pos:i+1,qGap:r3(q.t-b),gap:r3(q.t-b),out:false,wet:this.wet,...fx(q.id)});this.overall()}
  // ranking after the heats that have been run; all of them for the final
  ranking(all=true){if(all&&this.rk)return this.rk;const by=this.L.entries.map(e=>({id:e.id,pts:0,heats:[],q:this.q[e.id]})),T=by.filter(x=>x.q);for(const s of this.heats){if(!all&&!this.res[s.id])continue;const X=this.rows(s.id);for(const f of X){const p=heatPoints(X.length,f.pos,f.out);by[f.id].pts+=p;by[f.id].heats.push({id:s.id,name:s.name,grid:f.grid,pos:f.pos,out:f.out,pts:p,f})}}
    T.sort((a,b)=>b.pts-a.pts||a.q.overall-b.q.overall);T.forEach((x,i)=>x.rank=i+1);if(all)this.rk=T;return T}
  // stewards' decisions, all sessions or one driver: {sid,name,id,seconds,code,lap,other,why,prov,pos}; deleted qualifying laps have 0 seconds
  pens(id=null,sid=null){const o=[],who=i=>this.L.entries[i]?.driver.last;for(const s of this.sessions){if(sid&&s.id!==sid||!this.res[s.id])continue;for(const f of this.res[s.id]){if(id!=null&&f.id!==id)continue;if(s.kind==='qualifying'){if(f.del)o.push({sid:s.id,name:s.name,id:f.id,seconds:0,code:'limits',lap:null,why:'track limits, lap time deleted',prov:f.pos,pos:f.pos})}else for(const p of f.pens||[])o.push({sid:s.id,name:s.name,id:f.id,...p,why:offence(p,who),prov:f.prov??f.pos,pos:f.pos})}}return o}
  // one line per seat: {id,pos,rank,through,points,grade,progress,q,heats,final}
  reports(){if(this.rep)return this.rep;const L=this.L,T=this.ranking(),n=T.length,Z=this.rows('F'),E=this.ev=evaluate({kind:'final',league:L,seed:this.seed,lazy:true},Z),fi={};E.forEach((e,i)=>fi[e.id]={...pickRep(e),f:Z[i],e});
    const M=T.map(x=>{const h=x.heats,k=h.length,s=f=>h.reduce((a,y)=>a+(y.f[f]||0),0),fin_=h.filter(y=>!y.out);return{...x,k,n,group:x.q.group,qo:x.q.overall,qTime:x.q.qTime,qGap:x.q.qGap,h,q:x.q.pos,wins:h.filter(y=>y.pos===1&&!y.out).length,bh:h.reduce((a,b)=>b.pos<a.pos?b:a),wh:h.reduce((a,b)=>b.pos>a.pos?b:a),gain:h.reduce((a,y)=>a+y.grid-y.pos,0),passes:s('passes'),tried:h.reduce((a,y)=>a+Math.max(y.f.passes||0,y.f.passesTried||0),0),lost:s('lost'),held:s('held'),contacts:s('contacts'),spins:s('spins'),offs:s('offs'),pens:this.pens(x.id).filter(p=>p.sid!=='F'&&p.seconds),outs:k-fin_.length,dns:h.filter(y=>y.f.dns).length}}),mc=median(M.map(m=>m.contacts/m.k)),cut=M[Math.min(FINAL,n)-1].pts,nx=M[Math.min(FINAL,n-1)].pts;this.mc=mc;
    this.rep=[];M.forEach(m=>{const nk=m.h[0].f?36:36,dz=mean(m.h.map(y=>Math.tanh((y.grid+((nk+1)/2-y.grid)*.2-y.pos)/(nk*.2)))),ap=mean(m.h.map(y=>(y.pos-1)/(nk-1)));m.over=m.pts-nx;m.short=cut-m.pts;m.even=m.wh.pos-m.bh.pos;m.psec=sum(m.pens.map(p=>p.seconds));
      let g=6.1+2.7*dz+1.1*(1-2*ap)-ST.HARSH[L.rung]*(.5*m.spins/m.k+.25*(m.outs-m.dns)+.16*cl(m.contacts/m.k-mc,0,4))+(m.contacts===0&&m.passes>1?.3:0)+.02*Math.min(20,m.held);g=cl(g,1,10);const f=fi[m.id];if(f)g=.45*g+.55*f.grade;const grade=r1(g),pos=f?f.pos:m.rank,pct=(pos-1)/(n-1);
      m.f=f;m.grade=grade;this.rep[m.id]={id:m.id,round:this.r+1,pens:this.pens(m.id),wet:this.wet>.3,pos,rank:m.rank,through:!!f,cut:m.short,points:(L.heats[m.rank-1]||0)+(f?racePoints(L,f.pos,f.out):0),grade,progress:Math.round((3+47*(1-pct)**3.2)*(.7+.06*grade)*L.value),qpos:m.q,qall:m.qo,group:m.group,qTime:m.qTime,qGap:m.qGap,hpts:m.pts,heats:m.h.map(({id,name,grid,pos,out,pts})=>({id,name,grid,pos,out,pts})),final:f?{grid:f.f.grid,pos:f.pos,out:f.out,gap:f.f.gap}:null}});(this.stay||[]).forEach((id,i)=>this.rep[id]={id,absent:true,round:this.r+1,pens:[],wet:this.wet>.3,pos:n+1+i,rank:n+1+i,through:false,cut:0,points:0,grade:null,progress:0,qpos:null,qall:null,group:null,qTime:null,qGap:null,hpts:0,heats:[],final:null});this.M=M;return this.rep}
  // notes for everybody, written once when the first is read
  notes(id){this.reports();if(!this.nt){this.nt=[];const say=writer(this.seed),seen=new Set();for(const m of this.M){const N=[],a=(w,f,k)=>N.push([w,f,k]),f=m.f,k=m.k;
        if(!f)a(9,'rank',m.short<=6?'mmiss':'mout');else if(m.rank>FINAL-5)a(6,'rank','mjust');else a(3,'rank','mrank');
        if(m.wins)a(7.5,'best','mwins');else a(m.bh.pos<=5?4.6:2.4,'best',m.even<=5?'meven':m.even>=20&&m.bh.pos<=12?'muneven':'mbest');
        if(m.gain>=2*k)a(5.6,'gain','mgain');else if(m.gain<=-2*k)a(5.6,'gain','mloss');if(m.dns)a(7.2,'dnf','mdns');else if(m.outs)a(6.3,'dnf','mdnf');if(m.pens.some(p=>p.seconds))a(6.6,'pen','mpen');if(m.spins)a(5.2+m.spins*.4,'spin','mspin');
        if(m.tried>=5&&m.passes/m.tried<.4)a(4.9,'pass','mstuck');else if(m.passes>=2.2*k)a(4.5,'pass','mpass');if(m.contacts===0)a(5,'touch','mclean');else if(m.contacts/k>=this.mc+1.2)a(5.3,'touch','mbump');
        if(m.held>=2*k&&m.held>m.lost)a(4.3,'def','mheld');else if(m.lost>=2.6*k)a(4.2,'def','mlost');const d=m.h[0].pos-m.h.at(-1).pos;if(!m.h[0].out&&!m.h.at(-1).out)if(d>=9)a(4.4,'trend','mup');else if(d<=-9)a(4.4,'trend','mdown');
        a(m.q===1?4.7:1.6,'q',m.q===1?'mqtop':'mq');N.sort((x,y)=>y[0]-x[0]);const max=f?2:4,keys=[],fam=new Set();for(const[w,fm,key]of N){if(fam.has(fm)||keys.length>=max||keys.length>=(f?1:2)&&w<4)continue;fam.add(fm);keys.push(key)}
        const own=say(m,keys,seen);this.nt[m.id]=f?f.e.notes.slice(0,4-own.length).concat(own):own}}return this.nt[id]||[]}
}
const pickRep=e=>({pos:e.pos,grade:e.grade,out:e.out});

// ---- relationships ---------------------------------------------------------------------------------------------------
// One entry per pair of drivers, whatever league they are in: {heat, resp, peak, met, last:[season,league], hist}. hist item: [season,round,league,code,who,n,by]
const TELL={gone:10,title:9,spun:8,reunion:7,win:6,swaps:5,hits:4,line:3.5,clean:3};
// what happened, as the end of a sentence. a,b: names, a is the one the line is about
const TOLD={gone:(a,b,n,by)=>by?`${by} hit ${a}, who did not finish`:`they touched and ${a} did not finish`,spun:(a,b,n,by)=>by?`${by} hit ${a}, who spun`:`they touched and ${a} spun`,title:(a,b,n)=>n?`${a} beat ${b} to the title by ${n} ${n===1?'point':'points'}`:`${a} beat ${b} to the title on equal points`,win:(a,b,n)=>`${a} beat ${b} to the win by ${n<.0005?'less than a thousandth':n.toFixed(3)+'\u00a0s'}`,
  swaps:(a,b,n)=>`they passed each other ${times(n)} in one race`,hits:(a,b,n)=>`they touched ${times(n)} in one race`,line:(a,b,n)=>`${a} beat ${b} to the flag by ${n<.0005?'less than a thousandth':n.toFixed(3)+'\u00a0s'}`,clean:(a,b,n)=>`they ran nose to tail for ${w(n)} laps without touching`,reunion:(a,b,n)=>`they met again after ${n===1?'a season':w(n)+' seasons'} apart`};
export const bond=(heat,resp,mates)=>mates&&heat>=35?'Tension between teammates':heat>=65&&resp<45?'Bitter rivals':heat>=35?resp>=45?'Rivals with respect':'Rivals':resp>=60&&heat<18?'Friends':resp>=30?'Respect':'Know each other';
const blank=()=>({heat:0,resp:0,peak:0,met:0,last:null,hist:[]}),leagueName=k=>LEAGUES.find(l=>l.key===k)?.name||k;
export const pairKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;

// paint number for kart.js: 0..13 for the regular fourteen, spread out so that seats next to each other look different
export const artOf=uid=>{const n=+uid.match(/-(\d+)(?:-s\d+)?$/)[1];return uid.startsWith(WATCHED+'-')&&n<DRIVERS.length?n:14+n*37%126};

// ---- the career ------------------------------------------------------------------------------------------------------
const quiet=()=>{try{return globalThis.localStorage||null}catch{return null}};
const letter=id=>id==='vaubrun'?'u':id==='auerwald'?'w':id==='serraalta'?'z':id==='kingsmere'?'g':id==='sakurano'?'j':id==='castelnuovo'?'n':id==='redmesa'?'r':id==='montefiore'?'f':id==='vernier'?'y':id[0];   // key of a circuit in the drivers' own records
const asks=id=>{const{lap,rain,pass,w}=CIRCUIT[id];return{lap,rain,pass,w}},onNow=()=>Object.fromEntries(Object.keys(CIRCUIT).map(id=>[id,[stamp(id),asks(id)]]));
// lay: for every circuit the layout its lap records were set on and what it asked of the drivers. When a layout changes its records go, the results stay,
// and the rounds already driven there this season keep the old figures (old: {circuit: [[rounds, figures]]}), so they are written again exactly as they were
const relay=s=>{const now=onNow(),n=s.round+(Object.keys(s.ran||{}).length?1:0);for(const id in now){const w=s.lay[id];if(!w)continue;if(w[0]!==now[id][0]){delete s.cr[id];for(const u in s.rec){const x=s.rec[u][letter(id)];if(x)x[1]=0}}if(n&&JSON.stringify(w[1])!==JSON.stringify(now[id][1]))(s.old[id]||(s.old[id]=[])).push([n,w[1]])}s.lay=now;return s};
const fresh=seed=>({v:6,nm:{},lay:onNow(),old:{},st:null,ch:[],prog:{},cv:{},news:[],raw:0,hon:[],rec:{},cr:{},pin:null,seed,season:1,round:0,from:0,log:{},moves:[],dev:{},carry:{},past:[],rel:{},ran:{},seen:{},pick:null,tt:[1,0],fam:{at:[1,0],k:{}},gear:[1,0],kz:1,ms:1,kw:{},sp:{at:[1,0],d:{},p:{},w:{}}});
// a save from before there were stewards (2), other circuits (3) or teams and junior programs (4: the rounds up to raw were driven without them): tables, histories and relationships stay, but the notes of the rounds already driven cannot be written again
const older=s=>{if(s?.v===5){const lay=onNow();for(const id in WAS)lay[id]=['',WAS[id]];lay.valdoro=[lay.valdoro[0],{...lay.valdoro[1],lap:66.2}];return{...s,v:6,lay,old:{}}}if(s?.v===4)return older({...s,v:5,st:null,ch:[],prog:{},cv:{},news:[],raw:s.round+(Object.keys(s.ran||{}).length?1:0)});if(s?.v===3)return older({...s,v:4,rec:{},cr:{},pin:Object.keys(s.ran||{}).length?'valdoro':null,from:s.round});if(s?.v!==2)return s;const M=[];for(const[f,i,t,j,u]of s.moves){const n=+u.match(/-s(\d+)$/)[1]-2;(M[n]||(M[n]=[])).push([LEAGUES.findIndex(l=>l.key===f),i,LEAGUES.findIndex(l=>l.key===t),j])}for(let i=0;i<s.season-1;i++)M[i]||=[];for(const k in s.log)for(const x of s.log[k])x[4]={};return older({...s,v:3,moves:M,dev:{},from:s.round})};
// KZ is the small top class: from season S.kz on it has 54 places, whatever LEAGUES says
const placesOf=(l,S,season=S.season)=>l.rung==='kz'&&S.kz&&season>=S.kz?KZFIELD:l.size;
export class Career{
  // store: anything with getItem/setItem; null keeps everything in memory
  constructor({seed=2601,store=quiet()}={}){this.store=store;this.ag=new Agency(this);this.wc=new Authority(this,(id,used)=>{if(used.nn===undefined)used.nn=this.S.nm?FAM.names([...used]):null;return makeDriver(id,this.S.seed,LEAGUES.at(-1),used,false)});this.S=this.read()||fresh(seed);this.S.hon||(this.S.hon=[]);this.S.tt||(this.S.tt=[this.S.season,this.S.round+(Object.keys(this.S.ran).length?1:0)]);this.S.fam||(this.S.fam={at:[this.S.season,this.S.round+(Object.keys(this.S.ran).length?1:0)],k:{}});this.S.sk||(this.S.sk=[this.S.season,this.S.round+(this.began?1:0)]);this.S.cx||(this.S.cx=[this.S.season,this.S.round+(this.began||Object.values(this.S.wc?.ev||{}).some(o=>o.r===this.S.round&&o.s===this.S.season)?1:0)]);since(this.S.cx);this.S.cy||(this.S.cy=[this.S.season,this.S.round+(this.began||Object.values(this.S.wc?.ev||{}).some(o=>o.r===this.S.round&&o.s===this.S.season)?1:0)]);ownFrom(this.S.cy);this.S.cq||(this.S.cq=[this.S.season,this.S.round+((this.S.wc?.S?.r??this.S.wc?.r??0)>this.S.round||Object.entries(this.S.wc?.ev||{}).some(([k,o])=>k==='cha0'&&o.r===this.S.round&&o.s===this.S.season)?1:0)]);qasrFrom(this.S.cq);this.S.gq||(this.S.gq=[this.S.season,this.S.round+((this.S.wc?.S?.r??this.S.wc?.r??0)>this.S.round?1:0)]);gpFrom(this.S.gq);this.S.kz||(this.S.kz=this.S.season+1);this.S.ms||(this.S.ms=this.S.season+1);this.S.kw||(this.S.kw={});this.S.sp||(this.S.sp={at:[this.S.season,this.S.round+(Object.keys(this.S.ran).length?1:0)],d:{...this.S.dev},p:{},w:{}});this.S.gear||(this.S.gear=[this.S.season,this.S.round+(Object.keys(this.S.ran).length?1:0)]);try{this.open();if(!this.S.nm){const was=JSON.stringify(this.S);try{this.rename()}catch(e){console.warn(e);this.S=JSON.parse(was);this.open()}}try{this.ladies()}catch(e){console.warn(e)}if(this.over&&this.S.from>=ROUNDS)this.rollover();this.ag.mend()}catch(e){this.S=fresh(seed);this.open()}}
  read(){try{const s=older(JSON.parse(this.store.getItem(KEY)));return s&&s.v===6&&s.lay&&s.old&&fin(s.from)&&fin(s.raw)&&s.prog&&s.cv&&Array.isArray(s.news)&&Array.isArray(s.ch)&&(s.st===null||LEAGUES.every(l=>s.st[l.key]?.length===placesOf(l,s)))&&s.dev&&s.rec&&s.cr&&s.moves?.length===s.season-1&&fin(s.seed)&&s.season>=1&&s.round>=0&&s.round<=ROUNDS&&['log','carry','rel','ran','seen'].every(k=>s[k]&&typeof s[k]==='object')&&Array.isArray(s.moves)&&Array.isArray(s.past)&&LEAGUES.every(l=>!s.round||s.log[l.key]?.length===s.round&&s.log[l.key].every(x=>x.length===5&&x[0].length===placesOf(l,s)))?relay(s):null}catch{return null}}
  save(){try{this.store.setItem(KEY,JSON.stringify(this.S));return true}catch{return false}}
  reset(seed=1+Math.floor(Math.random()*1e6)){this.todo=null;this.last=this.loose=null;this.S=fresh(seed);this.S.cx=[1,0];since(this.S.cx);this.S.cy=[1,0];ownFrom(this.S.cy);this.S.cq=[1,0];qasrFrom(this.S.cq);gpFrom(this.S.gq=[1,0]);this.open();this.save()}
  // ---- building the world: drivers from the seed, results from the log
  open(){this.nat_=null;const S=this.S,used=new Set(DRIVERS.map(d=>d.first+' '+d.last));used.nn=S.nm?FAM.names([...used],S.nm):null;this.D={};this.seat={};
    for(const lg of LEAGUES){this.seat[lg.key]=[];for(let i=0,n=placesOf(lg,S,1);i<n;i++){const uid=lg.key+'-'+i;if(lg.key===WATCHED&&i<DRIVERS.length){const d=DRIVERS[i];this.D[uid]={uid,first:d.first,last:d.last,nation:VELTRO_NAT[i],age:d.age,stats:d.stats,num:d.num,code:d.code,base:d}}else this.D[uid]=makeDriver(uid,S.seed,lg,used,true,S.ms===1&&lg.rung==='kz2'&&i>=n-MASTERS);this.seat[lg.key].push(uid)}}
    S.moves.forEach((M,n)=>{for(const[f,i,t,j,m]of M)this.shift(f,i,t,j,n+2,used,m)});
    this.season();this.meet();for(const lg of LEAGUES)(S.log[lg.key]||[]).forEach(x=>this.tally(this.L[lg.key],x));if(!S.st)this.found();this.dress();this.wc.names=null;this.wc.make();this.cache=new Map();this.V=(this.V||0)+1}
  // once, for a career from before the long name lists: everybody gets a new name except the hand-made field, the viewer's drivers and their family
  rename(){const S=this.S,W=S.wc?.d||{},D=this.D,keep={},was={},put=id=>{const d=W[id];if(d){keep[id]=[d.f,d.l];if(d.o&&D[d.o])keep[d.o]=[d.f,d.l]}else if(D[id])keep[id]=[D[id].first,D[id].last]};
    for(const id in S.ag?.m||{}){put(id);for(const p of FAM.kinOf(this,id))put(p.id)}
    for(const u in D)was[u]=[D[u].first,D[u].last];for(const u in W)was[u]=[W[u].f,W[u].l];
    S.nm={};for(const k in keep)if(!D[k]?.base)S.nm[k]=keep[k];this.open();const U=FAM.names([...Object.values(this.D).map(d=>d.first+' '+d.last),...Object.keys(keep).filter(k=>!D[k]).map(k=>keep[k].join(' '))]);
    for(const u in W){const d=W[u],k=keep[u]||(d.o&&this.D[d.o]?[this.D[d.o].first,this.D[d.o].last]:FAM.nameFor(U,S.seed,u,d.n,d.a,(NAT[d.n]||NAT.ITA).slice(1).map(x=>x.split(' '))));[d.f,d.l]=k}
    const M={};for(const u in was){const n=W[u]?[W[u].f,W[u].l]:[this.D[u].first,this.D[u].last];if(n[0]!==was[u][0]||n[1]!==was[u][1])M[u]=[...was[u],...n]}
    FAM.renamed(S,M,['wc_','nm','log','st','moves']);this.wc.names=null;this._ppl=null;this.cache=new Map;this.V++;this.save()}
  // the new names of 31 December gave some drivers of the women's series a man's first name: they get a woman's name of their country and keep the surname
  ladies(){const S=this.S,W=S.wc?.d||{},M={},full=new Set([...Object.values(W).map(d=>d.f+' '+d.l),...Object.values(this.D).map(d=>d.first+' '+d.last)]);
    for(const u in W){const d=W[u];if(d.k!=='aur'||WMN(d)||this.ag.has(u))continue;const F=FAM.girlsOf(d.n);if(!F.length)F.push(...FAM.girlsOf('ITA'));let f=null;for(let i=0,h=[...(u+S.seed)].reduce((a,x)=>a*31+x.charCodeAt(0)>>>0,7)%F.length;i<F.length&&!f;i++)if(!full.has(F[(h+i)%F.length]+' '+d.l))f=F[(h+i)%F.length];if(!f)continue;full.add(f+' '+d.l);M[u]=[d.f,d.l,f,d.l];if(d.o&&this.D[d.o]?.last===d.l&&!this.D[d.o].base){M[d.o]=M[u];S.nm&&(S.nm[d.o]=[f,d.l]);this.D[d.o].first=f}d.f=f}
    if(!Object.keys(M).length)return;FAM.renamed(S,M,['wc_','nm','log','st','moves']);this.wc.names=null;this._ppl=null;this.cache=new Map;this.V++;this.save()}
  // seat i of league f gets a newcomer; whoever sat there goes to seat j of league t, or leaves if there is none
  shift(f,i,t,j,season,used,m){const from=LEAGUES[f];if(t===-2){this.seat[from.key].splice(i,1);return}const uid=`${from.key}-${i}-s${season}`;if(t!=null&&t>=0)this.seat[LEAGUES[t].key][j]=this.seat[from.key][i];this.D[uid]=makeDriver(uid,this.S.seed,from,used,false,!!m);this.D[uid].since=season;this.seat[from.key][i]=uid}
  ageOf(d,season=this.S.season){return d.age+season-(d.since||1)}
  // the driver as of this season: a year older each time, stats moved by age and results
  // from this round on results the computer works out know about driving styles; earlier ones stay as they were written
  styled(r,season=this.S.season){const[a,b]=this.S.sp.at;return season>a||season===a&&r>=b}
  // the path a driver grows on: the one chosen last, else what comes naturally. p: [[growth so far when it was chosen, path], ...]
  nature(d){const N=this.nat_||(this.nat_=new Map());let n=N.get(d.uid);if(!n)N.set(d.uid,n=ST.nature(d,SKILLS));return n}
  path(uid){const w=this.S.sp.w[uid],p=this.S.sp.p[uid]?.at(-1)?.[1];return{now:p||this.nature(this.D[uid])[0],own:!!p,next:w?.[0]||null}}
  // a change of path: work already done this season still goes to the old one
  setPath(uid,key){const S=this.S.sp;if(!ST.pathOf(key)||!this.ag.has(uid))return false;if((this.wc.has(uid)?this.carPath(uid):this.path(uid).now)===key)delete S.w[uid];else S.w[uid]=[key,this.S.round];this.V++;this.save();return true}
  grown(d){const yrs=this.S.season-(d.since||1),all=this.S.dev[d.uid]||0,was=this.S.sp.d[d.uid]||0,v=was;if(!yrs)return d;const s={...d.stats},R=rng(hash(d.uid+'/grow')),age=this.ageOf(d);for(const t of STATS){const u=.6+R()*.8;if(t.kind==='skill')s[t.key]=Math.round(cl(s[t.key]+v*u+(t.key==='experience'?Math.min(10,yrs*1.6):t.key==='fitness'&&age>30?-(age-(d.age>=35?d.age:30))*1.2:0),25,99));else if(t.kind==='physical'){for(let a=d.age;a<Math.min(18,age);a++)s[t.key]+=Math.round(2+u*2)}}if(all!==was){let at=was,key=this.nature(d);for(const[from,k]of[...(this.S.sp.p[d.uid]||[]),[all]]){const to=k?from:all;if(to!==at)ST.grow(s,to-at,key,SKILLS,RC.WT);at=to;key=k||key}for(const k of SKILLS)s[k]=Math.round(cl(s[k],25,99))}return{...d,age,stats:s}}
  season(){this.L={};this.E={};this.fams=new Map();
    LEAGUES.forEach((lg,li)=>{const R=rng(hash(this.S.seed+'/teams/'+lg.key)),nt=Math.ceil(this.seat[lg.key].length/3),off=Math.floor(R()*24),teams=Array.from({length:nt},(_,i)=>({name:T1[(off+i*5)%24]+' '+T2[(li+Math.floor(i/24)*2+i)%T2.length],a:PAINT[(i*3+li)%10],b:PAINT[(i*3+li+4+Math.floor(i/10))%10]}));
      const nums=new Set(),codes=new Set();for(const u of this.seat[lg.key]){const d=this.D[u];if(d.base){nums.add(d.num);codes.add(d.code)}}
      const entries=this.seat[lg.key].map((uid,i)=>{const d=this.ag.trained(this.grown(this.D[uid]));let num=d.num;if(!d.base){while(nums.has(num))num=num%198+2;nums.add(num)}const code=d.base?d.code:code3(d.last,codes);return this.E[uid]={uid,id:i,driver:d,num,code,league:lg.key,team:teams[i%nt],crew:this.crewAt(uid,lg.key,teams,L=>L)||teams[i%nt],points:0,wins:0,podiums:0,finals:0,starts:0,grades:[],pos:[],pts:[],pens:[],pp:(this.S.carry[uid]||[]).slice()}});
      const level=Math.round(mean(entries.map(e=>OVERALL(e.driver))));this.L[lg.key]={...lg,size:entries.length,level,value:1,teams,entries,pace:/^kz/.test(lg.rung)?this.tender()?.pace||1:1}});
    // a league is worth more or less than the average of its step, as strong as that step is this season
    for(const g of RUNGS.filter(g=>!g.locked)){const X=LEAGUES.filter(l=>l.rung===g.key).map(l=>this.L[l.key]),ref=this.S.season===1?g.ref:mean(X.map(x=>x.level));for(const x of X)x.value=progressValue(x.level,g.key,ref)}}
  tally(L,[pos,pts,gr,pp,pen]){for(const i in pen||{})for(let j=0;j<pen[i].length;j+=2)L.entries[i].pens.push({round:L.entries[i].pos.length+1,code:CODE[pen[i][j]]||'contact',seconds:parseInt(pen[i][j+1],36)});L.entries.forEach((e,i)=>{const home=gr[i]<0;e.points+=pts[i];if(!home)e.starts++;e.pos.push(pos[i]);e.pts.push(pts[i]);if(pos[i]===1)e.wins++;if(pos[i]<=3)e.podiums++;if(pos[i]<=FINAL)e.finals++;e.grades.push(home?null:gr[i]/10);e.pp.push(pp[i]);if(e.pp.length>WINDOW)e.pp.shift()})}
  // ---- background, status, junior programs
  // {key,name,text}: fixed for life, made from the driver's id
  background(uid){const d=this.D[uid];if(!d)return null;if(d.bg)return d.bg;const R=rng(hash(this.S.seed+'/'+uid+'/home')),u=R(),reg=d.base?REGULAR[DRIVERS.indexOf(d.base)].split(' ')[0]:null,key=reg||(u<.065?'racing':u<.185?'funded':'ordinary'),h=HOMES[key];let text=h.text;
    if(key==='racing'){const F=(NAT[d.nation]||NAT.ITA)[1].split(' ').filter(x=>x!==d.first);text=`${KIN[Math.floor(R()*KIN.length)]} ${F[Math.floor(R()*F.length)]} ${d.last} ${DID[Math.floor(R()*DID.length)]}.`}return d.bg={key,name:h.name,text}}
  // status letter of a driver before round r (0-based) of this season
  statusAt(e,r=this.S.round){let s=this.S.st[e.league][e.id];const l=LEAGUES.findIndex(x=>x.key===e.league);for(const[q,a,i,to]of this.S.ch)if(a===l&&i===e.id&&q<=r)s=to;return s}
  // program number before round r, or null
  programAt(uid,r=this.S.round){const p=this.S.prog[uid];return p&&!(p[1]===this.S.season&&p[2]>r)?p[0]:null}
  // new driver: independent unless the family can pay or has a name in the sport. Higher up, fewer race on their own
  birth(uid,rung){const R=rng(hash(this.S.seed+'/'+uid+'/start')),k=this.background(uid).key,u=R();return u<({cadet:.97,junior:.6,kz2:.35,kz:.15}[rung]-(k==='ordinary'?0:.62))?'i':'t'}
  // first time: who drives for whom at the start, from how good everybody is. The regulars are set by hand
  found(){const S=this.S,st={};for(const lg of LEAGUES){const L=this.L[lg.key],E=L.entries,v=E.map(e=>OVERALL(e.driver)-L.level+bell(rng(hash(S.seed+'/'+e.uid+'/found')))*2.5+(this.background(e.uid).key==='ordinary'?0:3)+(S.round?(6-(mean(e.grades.filter(fin))||6))*-2:0)),O=E.map(e=>e.id).sort((a,b)=>v[b]-v[a]||a-b),a=Array(E.length),nf=FACTORY[lg.rung],nt=nf+Math.round(E.length*{cadet:.26,junior:.55,kz2:.62,kz:.6}[lg.rung]);
      O.forEach((i,n)=>a[i]=n<nf?'f':n<nt?'t':'i');for(const e of E)if(e.driver.base||this.D[e.uid].base){const q=REGULAR[+e.uid.split('-')[1]].split(' ')[1];if(a[e.id]==='i'||lg.key===WATCHED)a[e.id]=q==='p'?'t':q}st[lg.key]=a.join('')}
    S.st=st;S.prog={};const full=PROGRAMS.map(()=>0),order=PROGRAMS.flatMap((p,i)=>Array(p.places-(p.places>2?1:0)).fill(i)),reg=Object.values(this.E).find(e=>this.D[e.uid].base&&REGULAR[+e.uid.split('-')[1]].endsWith('p')&&(e.driver.age===13||e.driver.age===14)&&this.L[e.league].rung==='junior');
    const C=Object.values(this.E).filter(e=>!this.D[e.uid].base&&e.driver.age>=13&&e.driver.age<=17&&this.L[e.league].rung!=='cadet').map(e=>[e,OVERALL(e.driver)-(e.driver.age-13)*1.6+this.L[e.league].value*2+bell(rng(hash(S.seed+'/'+e.uid+'/scout')))*1.5]).sort((a,b)=>b[1]-a[1]||(a[0].uid<b[0].uid?-1:1));
    if(reg){S.prog[reg.uid]=[2,0,0];full[2]++}for(const[e]of C.slice(0,11-(reg?1:0))){const i=order.find(i=>full[i]<PROGRAMS[i].places&&!order.some(j=>full[j]<full[i]&&full[j]<PROGRAMS[j].places));if(i==null)break;full[i]++;S.prog[e.uid]=[i,0,0];this.set(st,e,'t',true)}}
  // a kart team the driver has signed with: S.tc[uid]=[name,tier,league,from season]. In a higher league a team of the same standing takes over
  crewAt(uid,lg,teams){const x=this.S.tc?.[uid];if(!x||this.S.season<x[3])return null;if(this.S.season===x[3]&&this.S.round<(x[4]||0))return teams.find(t=>t.name===x[5])||null;const same=x[2]===lg&&teams.find(t=>t.name===x[0]);if(same)return same;const T=teams.map((t,i)=>[t,i]).filter(q=>TM.tierOf(this,{key:lg,teams},q[1])===x[1]);return T.length?T[hash(uid+'/up/'+lg)%T.length][0]:null}
  // an invitation accepted in the middle of a season counts from the next race that has not begun
  joinNow(uid,o){const S=this.S,e=this.E[uid],rd=S.round+(this.ag.locked?1:0),t=()=>{if(e.status==='i')S.ch.push([rd,LEAGUES.findIndex(l=>l.key===e.league),e.id,'t'])};if(!e||rd>=ROUNDS)return;if(o.k==='p'){S.prog[uid]=[o.p,S.season,rd];this.note(e,rd,'prog',o.p);t()}else{(S.tc||(S.tc={}))[uid]=[o.n,o.tier,o.lg,S.season,rd,e.crew.name];const T=this.L[e.league].teams;if(rd<=S.round)e.crew=T.find(q=>q.name===o.n)||e.crew;t();this.note(e,rd,'team',o.n)}this.wear(e);this.fams.clear();this._ppl=null;this.V++}
  // what was agreed while a race weekend was running begins now, after the round: team, suit and kart
  changeOver(){for(const u of this.ag.ids){const e=this.E[u];if(!e)continue;if(this.S.tc?.[u]?.[4]===this.S.round)e.crew=this.crewAt(u,e.league,this.L[e.league].teams)||e.crew;const was=e.team;this.wear(e);if(was!==e.team){this.fams.clear();this._ppl=null}}}
  // the name of a team or program that begins only after the weekend that is running
  joining(uid){const r=this.S.round,p=this.S.prog[uid],t=this.S.tc?.[uid];return p&&p[1]===this.S.season&&p[2]>r?PROGRAMS[p[0]].name:t&&t[3]===this.S.season&&t[4]>r?t[0]:null}
  // kart teams also write after rounds 3 and 7
  teamLetters(e){const S=this.S,G=e.grades.filter(fin);if(G.length<2||e.status!=='i'||S.prog[e.uid]||BO.waiting(this.ag,e.uid))return;const q=(this.ag.rank(e)-1)/(this.ag.size(e)-1),g=mean(G),nm=this.ag.name(e.uid),u=rng(hash(`${S.seed}/${S.season}/${S.round}/${e.uid}/call`))();if(q<.06+nm*.12&&g>=6.2-nm*.25||q<.4+nm*.12&&g>=5.8-nm*.2&&u<.55+nm*.25)BO.invite(this.ag,e.uid,[],0,false)}
  // before the season turns: letters for next season, to the drivers of the agency
  winterLetters(){const S=this.S;if(!this.ag.active)return;const full=PROGRAMS.map(()=>0);for(const u in S.prog)if(this.E[u]&&this.E[u].driver.age<PROGAGE)full[S.prog[u][0]]++;const C=this.wanted(false).slice(0,6);for(const uid of this.ag.ids){const e=this.E[uid];if(!e||BO.letters(this.ag,uid)?.win)continue;const x=S.prog[uid]?null:C.find(x=>x[0]===e),P=x?this.freeFor(e,full).map(q=>q[2]):[];const G=e.grades.filter(fin);if(S.prog[uid]||e.status==='f'||G.length<3)continue;const q=(this.ag.rank(e)-1)/(this.ag.size(e)-1);if(!P.length&&!(q<.5&&mean(G)>=5.6||q<.62&&this.ag.name(uid)>0))continue;BO.invite(this.ag,uid,P,x?x[1]-4.3:0,true)}}
  wanted(mid){const S=this.S;return Object.values(this.E).filter(e=>!S.prog[e.uid]&&e.driver.age>=12&&e.driver.age<=17&&this.L[e.league].rung!=='cadet').map(e=>[e,this.scouted(e)+BK.push(this,e.uid)]).filter(x=>x[1]>=(mid?5.4:4.3)).sort((a,b)=>b[1]-a[1]||(a[0].uid<b[0].uid?-1:1))}
  freeFor(e,full){return PROGRAMS.map((p,i)=>[p.places+BK.extra(this,i)-full[i],-TM.fit(this,e,i),i]).filter(x=>x[0]>0).map(x=>[x[0]+1.5*hunger(this.wc,x[2])+(this.ag.hint(e.uid,x[2])||0)+BK.pull(this,e.uid,x[2]),x[1],x[2]]).sort((a,b)=>b[0]-a[0]||a[1]-b[1])}
  set(st,e,to,only){const s=st[e.league];if(only&&s[e.id]!=='i')return;st[e.league]=s.slice(0,e.id)+to+s.slice(e.id+1)}
  // team, colours and badge that go with the status
  dress(){for(const u in this.E)this.wear(this.E[u])}
  wear(e,s=this.statusAt(e)){e.status=s;const p=this.programAt(e.uid);e.program=p;const h=hash(e.uid+'/paint');e.team=s==='i'?e.own||(e.own={name:e.driver.last+' Family Racing',a:PAINT[h%10],b:PAINT[(h%10+3+(h>>>5)%6)%10]}):s==='f'?e.works||(e.works=(m=>({name:MAKERS[m]+' Factory Team',a:PAINT[m],b:PAINT[(m+4)%10]}))(this.makerOf(e.uid))):e.crew}
  // rounds an independent has no money for new tyres: at most two of the ten, none for a family that can pay
  lean(e,r){if(this.byFamily(r))return this.alone(e,r)&&!!this.family(e.uid,r)?.lean.includes(r);if(r<Math.max(2,this.S.raw)||!this.alone(e,r))return false;const R=rng(hash(`${this.S.seed}/${this.S.season}/${e.uid}/purse`)),n=R()<.35?0:R()<.7?1:2;for(let i=0;i<n;i++)if(2+Math.floor(R()*(ROUNDS-2))===r)return true;return false}
  // on the family's own money in round r, with nothing to fall back on
  alone(e,r){return this.statusAt(e,r)==='i'&&this.programAt(e.uid,r)==null&&this.background(e.uid).key==='ordinary'}
  // families.js decides from the round it came into the game; what was driven before stays as it was
  byFamily(r){const[a,b]=this.S.fam.at;return this.S.season>a||this.S.season===a&&r>=b}
  // the family's season up to round r (0-based), including the search before it: see families.js. null for works drivers and program members, who need no sponsor
  family(uid,r=this.S.round){const S=this.S,e=this.E[uid];if(!e||veteran(e.driver.age)&&this.L[e.league].rung==='kz2')return null;r=Math.min(r,ROUNDS-1);if(!this.byFamily(r)||this.programAt(uid,r)!=null||this.statusAt(e,r)==='f')return null;const end=this.S.round>=ROUNDS&&r===ROUNDS-1,k=uid+'/'+r+(end?'+':'');let f=this.fams.get(k);if(f)return f;const st=this.D[uid].stats||{};
    f=FAM.season({seed:S.seed,season:S.season,uid,pos:e.pos,size:this.L[e.league].size,like:cl(((st.composure??70)+(st.awareness??70)-130)/50,0,1),home:this.background(uid).key,seat:this.statusAt(e,0)==='t',from:S.season===S.fam.at[0]?S.fam.at[1]:0,keep:S.fam.k[uid],solo:q=>this.alone(e,q),mine:q=>q===S.round&&this.ag.has(uid)||!!this.ag.S?.at?.[uid]?.[q],help:q=>this.ag.help(uid,q)},r+1);this.fams.set(k,f);return f}
  // the sponsors of this driver have changed: count the family's money again
  refam(uid){for(const k of[...this.fams.keys()])if(k.startsWith(uid+'/'))this.fams.delete(k)}
  // stays at home in round r: no money for the entry
  absent(e,r){return this.byFamily(r)&&this.alone(e,r)&&!!this.family(e.uid,r)?.gone.includes(r)}
  kitAt(e,r){return this.prep(e,r)+this.ag.kit(e.uid,r)}
  prep(e,r){if(r<this.S.raw)return 0;if(this.programAt(e.uid,r)!=null)return STATUS.f.kit;if(this.lean(e,r))return-.7;const s=this.statusAt(e,r),[a,b]=this.S.tt;return s==='t'&&(this.S.season>a||this.S.season===a&&r>=b)?TM.kitOf(this,e):STATUS[s].kit}
  need(e){const g=rungOf(this.L[e.league].rung);return g.need?Math.round(g.need*(e.program!=null?NEED.p:NEED[e.status])/5)*5:0}
  // what the search of the last days brought: for the drivers people follow, and for those of the viewer
  familyNews(){const S=this.S;if(this.over)return;const L=this.ladder(this.S.lg||WATCHED);L.forEach((e,i)=>{const mine=this.ag.has(e.uid),f=(mine||i<40||this.D[e.uid].base)&&this.family(e.uid);if(!f)return;for(const x of f.log)if(x.round===S.round){this.note(e,S.round,x.key,x.i);if(mine&&x.key==='spon')this.ag.found(e.uid);if(mine)this.ag.write(e.uid,x.key==='spon'?`The ${f.who} found a sponsor: ${FAM.FIRMS[x.i][0]} gives ${FAM.GIVES[FAM.FIRMS[x.i][1]]} for ${x.n} ${x.n>1?'rounds':'round'}`:`${FAM.FIRMS[x.i][0]} stops as a sponsor after poor results`,x.key==='spon'?'good':'bad')}})}
  // one event: into the driver's own history, and into the news if it is about the league on screen, a program or the top of the ladder
  note(e,round,key,x,league=e.league){const S=this.S,h=[S.season,round,key,x];(S.cv[e.uid]||(S.cv[e.uid]=[])).push(h);if(S.cv[e.uid].length>14)S.cv[e.uid].shift();if(league===WATCHED||league===this.S.lg||this.D[e.uid].base||/^(prog|drop|end|champ|plea)$/.test(key)||key==='file'&&x%10<3||this.S.prog[e.uid]&&key==='up'){S.news.push([e.uid,e.driver.first+' '+e.driver.last,e.driver.age,LEAGUES.findIndex(l=>l.key===league),...h]);if(S.news.length>160)S.news.shift()}}
  // what a scout has to go on: results, the league they came in, how clean, the seasons before
  scouted(e){const L=this.L[e.league],T=this.ladder(e.league),rank=T.indexOf(e)/(T.length-1),G=e.grades.filter(fin);if(G.length<4)return -9;let v=(mean(G)-6.2)*1.1+3*(1-rank)**2+(L.value-1)*2+Math.min(1.6,sum(e.pp)/300)-.034*ST.HARSH[L.rung]*sum(e.pens.map(p=>p.seconds))/G.length*3;const P=this.S.past.filter(p=>p.all[e.uid]);if(P.length)v+=.5*(mean(P.map(p=>p.all[e.uid][3]))-6)+.8*mean(P.map(p=>{const[l,pos]=p.all[e.uid];return(1-(pos-1)/(LEAGUES[l].size-1))**2}));if(this.background(e.uid).key!=='ordinary')v+=.2;
    v+=this.ag.name(e.uid);const a=e.driver.age;return v-(a===13||a===14?0:a===15?1.8:a===12?1:a===16?2.4:4.5)}
  // drivers who are new in a class: S.nw[uid]=[season, step]. Written when they move up, from the first season change on
  fresh_(uid,r=this.S.round){const w=this.S.nw?.[uid];return w?{step:w[1],n:(this.S.season-w[0])*ROUNDS+r}:null}
  adapting(uid,r){const e=this.E[uid],w=e&&this.fresh_(uid,r);return w?{...AD.reading(uid,this.adapt0(uid),w.step,w.n),step:w.step,n:w.n}:null}
  adapt0(uid){const d=this.D[uid];return d?.stats?.adaptability??d?.base?.stats?.adaptability}
  // the league as it lines up in round r: what the agency adds, and what newcomers to the class still miss
  line_(L,r){const A=this.ag.field(L,r),N=this.S.nw;if(!N)return A;let hit=false;const E=A.entries.map(e=>{const w=N[e.uid]&&this.fresh_(e.uid,r),c=w&&AD.costs(e.uid,this.adapt0(e.uid),w.step,w.n);if(!c)return e;hit=true;const s={...e.driver.stats};for(const k in c)if(s[k]!=null)s[k]=Math.round(cl(s[k]+c[k],15,99));return{...e,driver:{...e.driver,stats:s}}});return hit?{...A,entries:E}:A}
  offersOn(uid){this.flush();return SCT.offers(this,uid,BK.push)}
  scoutsOn(uid){this.flush();return SCT.reports(this,uid)}
  gifts(){this.flush();return BK.gifts(this)}
  bonds(uid){const e=this.E[uid];return e?Object.keys(this.S.bk?.b[uid]||{}).map(p=>({p:+p,...BK.bond(this,e,p)})):[]}
  scoutDesk(p){this.flush();return BK.desk(this,p)}
  scoutList(p){this.flush();return SCT.board(this,p)}
  // teams and scouts look at the tables: after round 5 a little, after the last round properly. seat(e,to) stores the new status
  review(mid){const S=this.S,rd=S.round,now=(e,to)=>{if(mid)S.ch.push([rd,LEAGUES.findIndex(l=>l.key===e.league),e.id,to]);else this.set(S.st,e,to);e.status=to};if(!mid){for(const lg of LEAGUES)S.st[lg.key]=this.L[lg.key].entries.map(e=>e.status).join('');S.ch=[]}
    // programs first: members leave for age or results, then free places are filled with the best evidence
    const full=PROGRAMS.map(()=>0);for(const u in S.prog){const e=this.E[u],[p,since]=S.prog[u];if(!e){delete S.prog[u];continue}if(!mid){const T=this.ladder(e.league),rank=T.indexOf(e)/(T.length-1),g=mean(e.grades.filter(fin));if(e.driver.age>=PROGAGE){this.note(e,rd,'end',p);delete S.prog[u];continue}if(since<S.season&&(g<5.9&&rank>.35||rank>.62)&&!(BK.plea(this,u,p)&&(this.note(e,rd,'plea',p),1))){this.note(e,rd,'drop',p);delete S.prog[u];continue}}full[p]++}
    if(!mid){this.winterLetters();BO.overdue(this.ag,true);for(const u of this.ag.ids){const e=this.E[u],x=BO.letters(this.ag,u),o=x?.win&&x.yes!=null&&x.L[x.yes];if(!e||!o)continue;if(o.k==='p'){S.prog[u]=[o.p,S.season,rd];full[o.p]++;this.note(e,rd,'prog',o.p)}else{(S.tc||(S.tc={}))[u]=[o.n,o.tier,o.lg,S.season+1];this.note(e,rd,'team',o.n)}if(e.status==='i'){now(e,'t');this.wear(e,e.status)}}}const C=this.wanted(mid);let regs=Object.keys(S.prog).filter(u=>this.D[u].base).length,left=mid?2:4;
    for(const[e,sc]of C){if(!left&&!this.ag.has(e.uid)||this.D[e.uid].base&&regs)continue;const F=this.freeFor(e,full);if(this.ag.has(e.uid)){if(mid&&F.length&&BO.invite(this.ag,e.uid,F.map(x=>x[2]),sc-5.4,false)){left=Math.max(0,left-1);full[F[0][2]]++}continue}const home=this.S.season>=(this.S.ht||1)?this.heartTeam(e.uid):null,free=F.map(x=>[x[0]+(home!=null&&homeTeam(x[2])===home?1.3:0),x[1],x[2]]).sort((a,b)=>b[0]-a[0]||a[1]-b[1])[0];if(!free)break;const p=free[2];S.prog[e.uid]=[p,S.season,rd];full[p]++;left--;if(this.D[e.uid].base)regs++;this.note(e,rd,'prog',p);if(e.status==='i'){now(e,'t');this.wear(e,e.status)}}
    const mk=mid?null:this.factorySign(rd);for(const lg of LEAGUES){const T=this.ladder(lg.key),n=T.length,L=this.L[lg.key];let fac=T.filter(e=>e.status==='f').length;T.forEach((e,i)=>{const G=e.grades.filter(fin);if(G.length<3)return;const g=mean(G),q=i/(n-1),R=rng(hash(`${S.seed}/${S.season}/${rd}/${e.uid}/deal`)),u=R(),old=e.team.name,rich=this.background(e.uid).key!=='ordinary',member=S.prog[e.uid];
        const nm=this.ag.name(e.uid);if(e.status==='i'&&this.ag.has(e.uid)){if(mid)this.teamLetters(e)}else if(e.status==='i'){if(q<(mid?.06:.3)+nm*.12&&g>=6.2-nm*.25||!mid&&q<.45+nm*.08&&u<(rich?.7:.25)+nm*.2){now(e,'t');this.wear(e,e.status);this.note(e,rd,'team',e.team.name)}}
        else if(e.status==='f'){if(!mid&&q>.4&&!mk.has(e.uid)){fac--;now(e,'t');this.wear(e,e.status);this.note(e,rd,'unfact',old)}}
        else if(!mid&&!member&&(q>.62&&g<6&&u<(rich?.12:lg.rung==='kz'?.35:.55)||q>.3&&!rich&&u<.5&&!this.ag.has(e.uid)&&this.family(e.uid)?.short)){now(e,'i');this.wear(e,e.status);this.note(e,rd,'lost',old)}});
      if(!mid)for(const e of T){if(fac>=FACTORY[lg.rung])break;if(e.status!=='t'||T.indexOf(e)>=n*.33)continue;fac++;now(e,'f');this.wear(e,e.status);this.note(e,rd,'fact',e.team.name)}}
    this.ag.kept();if(mid){this.dress();this.cache.clear();this.fams.clear()}}
  // paddock news, newest first: [{season,round,uid (null when gone),name,age,league,key,kind,text}]
  news(){this.flush();return this.S.news.map(([uid,name,age,l,season,round,key,x])=>({uid:this.E[uid]?uid:null,name,age,league:LEAGUES[l].name,rung:LEAGUES[l].rung,season,round,key,kind:NEWSKIND[key],regular:!!this.D[uid]?.base,text:EVENT[key](x)})).reverse().sort((a,b)=>b.season-a.season||b.round-a.round||ORDER.indexOf(a.key)-ORDER.indexOf(b.key)||(b.league===HOME_LG)-(a.league===HOME_LG))}
  // the driver's own story so far, newest first
  career(uid){this.flush();return(this.S.cv[uid]||[]).map(([season,round,key,x])=>({season,round,key,text:EVENT[key](x)})).reverse()}
  // confidence going into round r, from the grades before it
  momentum(uid,r=this.S.round){const e=this.E[uid];let m=50;for(let i=0;i<Math.min(r,e.grades.length);i++)m=50+(m-50)*.6+((e.grades[i]??6)-6)*7;return Math.round(cl(m+this.ag.mom(uid,r),5,95))}
  // the meeting of round r (0-based) of this season; past ones are rebuilt when somebody asks
  meeting(key,r=this.over?ROUNDS-1:this.S.round){const own=this.on(r);key||(key=own);const id=key+'/'+r;let m=this.cache.get(id);if(m)return m;const L=this.L[key];m=new Meeting(this.line_(L,r),r,hash(`${this.S.seed}/${this.S.season}/${r}/${key}`),i=>this.momentum(L.entries[i].uid,r),key===own?this.S.wx?.[r]??+this.forecast(r):this.S.sx?.[r]?.[key]?.w??(r===this.S.round&&WATCH.includes(key)?+this.forecast(r,key):null),this.trackAt(key,r),i=>this.kitAt(L.entries[i],r),this.S.old[this.trackAt(key,r)]?.find(x=>r<x[0])?.[1],i=>this.absent(L.entries[i],r),this.styled(r)?i=>ST.suits(L.entries[i],this.trackAt(key,r)):undefined,this.sparesIn(key,r,L));if(r<this.S.round&&m.sp)m.full=this.S.ko?.[key+'/'+r]?.split(' ')||m.heats.map(h=>h.id);
    {const s=(key===own?this.S.seen[r]:this.S.sx?.[r]?.[key]?.seen)||{};for(const k of Object.keys(s).sort((a,b)=>'qhF'.indexOf(a[0])-'qhF'.indexOf(b[0])))m.put(k,Object.assign(s[k].f.map(f=>({...f})),{pairs:s[k].p}))}if(this.cache.size>14)this.cache.delete(this.cache.keys().next().value);this.cache.set(id,m);return m}
  // spare karts and faults between the sessions, from the round they came into the game (spares.js)
  sparesIn(key,r,L){const[a,b]=this.S.sk;if(!(this.S.season>a||this.S.season===a&&r>=b))return null;const M=[];return{of:i=>M[i]||(M[i]=SP.spareOf(this,L.entries[i])),ran:()=>r<this.S.round?null:key===this.on()?this.S.ran:this.S.sx?.[r]?.[key]?.ran||null}}
  // the kart a driver has in the session on screen or the last one: own, spare (his own second kart or the team's) or patched, with what happened
  kartOf(uid,sid=this.last?.r===this.S.round?this.last.id:null){this.flush();const e=this.E[uid];if(!e||!sid||this.over||e.league!==this.on())return{kart:'own'};const k=this.meeting().karts(sid).get(e.id);return k?{...k,kart:k.kart==='shared'?'spare':k.kart,team:k.kart==='shared'}:{kart:'own'}}
  spare(uid){const e=this.E[uid];return e?SP.spareOf(this,e):null}
  // the league on screen in round r of this season: fixed for the rounds already driven, the viewer's choice from this one on
  on(r=this.S.round){return(r<this.S.round?this.S.on?.[r]:this.S.lg)||WATCHED}
  // the front of a league's table, for a show race that counts for nothing
  showGrid(key,n=34){this.flush();return this.ladder(key).slice(0,n).map(e=>this.racer(e))}
  // the tender of a season for the gearbox classes; none in the seasons before it was brought in
  tender(season=this.S.season){return season>=this.S.kz?tender(this.S.seed,season):null}
  // the KZ World Championship: one weekend after the last round, the best 18 of each KZ league. Qualifying and heats are run by the computer
  get worldReady(){return this.over&&!this.S.kw[this.S.season]?.seen}
  worldTrack(season=this.S.season){const T=KZTOUR.Corrada.split(' ').filter(t=>!TRACKS[t].soon);return this.S.kw[season]?.track||T[(season-1)%T.length]}
  worldMeeting(){this.flush();if(!this.over)return null;const n=this.S.season;if(this.wm_?.s===n&&this.wm_.seed===this.S.seed)return this.wm_.m;const E=[],A=LEAGUES.filter(l=>l.rung==='kz').map(l=>this.ladder(l.key).slice(0,18));for(let i=0;i<18;i++)for(const a of A)if(a[i])E.push(a[i]);
    const L={...this.L['corrada-kz'],pace:this.L['corrada-kz'].pace,key:WORLD,name:WORLDNAME,entries:E.map((e,id)=>({...e,id}))},t=this.worldTrack(n),h=hash(`${this.S.seed}/${n}/kzworld`),m=new Meeting(L,ROUNDS,h,i=>this.momentum(E[i].uid,ROUNDS),null,t,i=>this.kitAt(E[i],ROUNDS-1),null,null,this.styled(ROUNDS)?i=>ST.suits(E[i],t):undefined);this.wm_={s:n,seed:this.S.seed,m};return m}
  worldSession(){const m=this.worldMeeting(),g=m.grid('F'),T=m.ranking();return{id:'F',kind:'final',name:'Final',laps:FINALLAPS,round:ROUNDS,season:this.S.season,wet:m.wet,track:m.track,place:TRACKS[m.track].place,trackName:TRACKS[m.track].name,league:'corrada-kz',leagueName:WORLDNAME,format:{laps:FINALLAPS,kind:'final'},tender:this.tender(),entries:g.map(i=>this.racer(m.L.entries[i])),relations:this.relations(g.map(i=>m.L.entries[i].uid)),tags:g.map(i=>T.find(x=>x.id===i).pts+' pts')}}
  // the result: from the race that was watched, or run by the computer. A watched result stays
  crown(race){if(!this.over)return null;const n=this.S.season,old=this.S.kw[n];if(old?.seen||old&&!race)return old;const m=this.worldMeeting(),row=(e,time,gap)=>[e.uid,e.driver.first,e.driver.last,e.num,e.driver.nation,e.driver.age,e.team.name,time==null?null:r3(time),gap==null?null:r3(gap)];let top;
    if(race){const F=facts(race).filter(x=>!x.out).sort((a,b)=>a.pos-b.pos);top=F.slice(0,3).map(f=>row(this.E[race.karts.find(k=>k.id===f.id).drv.uid],f.time,f.gap))}else top=m.rows('F').slice().sort((a,b)=>a.pos-b.pos).slice(0,3).map(f=>row(m.L.entries[f.id],f.time,f.gap));
    this.V++;this.S.kw[n]={track:m.track,seen:race?1:0,top};this.save();return this.S.kw[n]}
  worlds(season){const w=this.S.kw[season];return w?{season,place:TRACKS[w.track].place,trackName:TRACKS[w.track].name,seen:!!w.seen,top:w.top.map(([uid,first,last,num,nation,age,team,time,gap],i)=>({id:i,uid:this.E[uid]?uid:null,uid_:uid,first,last,name:first+' '+last,num,nation,age,team,time,gap,pos:i+1,penalty:0,points:0}))}:null}
  // anything driven in this round yet, in whatever league
  get began(){return!!(Object.keys(this.S.ran).length||Object.keys(this.S.sx?.[this.S.round]||{}).length)}
  // the final of the league on screen is over, but the weekend is still open for the other leagues (only with `hold`, which the screens set)
  get finished(){return!this.over&&!!this.S.ran.F}
  get canFollow(){return!this.over}
  canWatch(key){return WATCH.includes(key)}
  // another league on screen. In the middle of a weekend the one before is put aside with everything driven so far, and can be picked up again
  follow(key){this.flush();const S=this.S,old=this.on(),r=S.round;if(this.over||!WATCH.includes(key)||key===old)return false;const X=S.sx?.[r]||{};if(Object.keys(S.ran).length)X[old]={w:S.wx?.[r]??+this.forecast(r),seen:S.seen[r]||{},ran:S.ran};const n=X[key];delete X[key];S.sx={...S.sx,[r]:X};
    S.lg=key;S.pick=null;S.ran=n?.ran||{};if(n)S.seen[r]=n.seen;else delete S.seen[r];if(n)(S.wx||(S.wx={}))[r]=n.w;else if(S.wx)delete S.wx[r];for(const k of[...this.cache.keys()])if(k.endsWith('/'+r))this.cache.delete(k);this.last=null;this.V++;this.save();return true}
  // one league of the weekend, for the timetable: {key,name,track,wet,final,sessions:[{id,kind,name,size,done,watched,ready,mine:[uid]}]}
  weekend(key=this.on()){this.flush();if(this.over)return null;const S=this.S,r=S.round,own=key===this.on(),x=own?{ran:S.ran,seen:S.seen[r]||{}}:S.sx?.[r]?.[key]||{ran:{},seen:{}},m=this.meeting(key,r),ids=this.ag.ids,mine=m.L.entries.filter(e=>ids.includes(e.uid)).map(e=>e.id),all=m.heats.every(h=>x.ran[h.id]);
    return{key,name:m.L.name,rung:m.L.rung,track:m.track,wet:m.wet>.3,watch:WATCH.includes(key),started:Object.keys(x.ran).length>0,final:!!x.ran.F,sessions:m.sessions.map(s=>({id:s.id,kind:s.kind,name:s.name,laps:s.laps,done:!!x.ran[s.id],watched:!!x.seen[s.id],ready:s.kind!=='final'||all,size:s.kind==='qualifying'?s.seats.length:s.kind==='heat'?s.pair.reduce((a,g)=>a+m.groups[g].seats.length,0):FINAL,mine:(s.kind==='final'?all?m.grid('F').filter(i=>mine.includes(i)):[]:(s.kind==='qualifying'?s.seats:s.pair.flatMap(g=>m.groups[g].seats)).filter(i=>mine.includes(i))).map(i=>m.L.entries[i].uid)}))}}
  // the weekend is over for everybody: what nobody has watched is run by the computer
  endWeekend(spread=false){this.flush();if(this.over)return false;if(!this.S.ran.F){this.runHeats();this.meeting().rows('F');this.S.ran.F=1;this.last={r:this.S.round,id:'F'}}return this.settle(spread)}
  // ---- calendar
  tour(key=this.on(),old=false){const c=this.cal||(this.cal={}),k=key+old+this.S.season+'/'+this.S.seed;return c[k]||(c[k]=tour(LEAGUES.find(l=>l.key===key)[old?'was':'tracks'],`${this.S.seed}/${this.S.season}/tour/${key}`))}
  // gear: season and round from which the gearbox leagues drive on circuits of their own
  trackAt(key,r){const g=this.S.gear;return key===WATCHED&&this.S.pin&&r===this.S.from?this.S.pin:this.tour(key,g[0]===this.S.season&&r<g[1])[r]}
  // weather for the league on screen, unless the viewer has chosen another
  forecast(r,key=this.on(r)){return rng(hash(`${this.S.seed}/${this.S.season}/sky/${r}`))()<CIRCUIT[this.trackAt(key,r)].rain}
  // what the sky should look like for the next session: true for rain
  get rain(){return!!(this.over?0:this.S.wx?.[this.S.round]??this.forecast(this.S.round))}
  circuit(id){const t=TRACKS[id],c=CIRCUIT[id],n=NAT3[t.nation]||t.nation;return{id,name:t.name,place:t.place,nation:n,country:NATIONS[n]||n,feature:t.feature||'',soon:!!t.soon,cls:t.cls||'',...figures(id),character:character(id),rain:c.rain,suits:c.suits,...outline(id)}}
  // ten rounds of a league: {round,track,done,next,wet,winner}
  calendar(key=this.on()){this.flush();const L=this.L[key];return Array.from({length:ROUNDS},(_,r)=>{const done=r<this.S.round,w=done&&L.entries[this.S.log[key][r][0].indexOf(1)];return{round:r+1,track:this.trackAt(key,r),done,next:r===this.S.round,winner:w?{uid:w.uid,name:w.driver.first+' '+w.driver.last,nation:w.driver.nation}:null}})}
  // best dry lap ever at a circuit, one per class: [{rung,time,name,uid,league,season}]
  lapRecords(id){this.flush();return RUNGS.filter(g=>this.S.cr[id]?.[g.key]).map(g=>{const[time,uid,name,l,season]=this.S.cr[id][g.key];return{rung:g.name,time:time/1000,uid,name,league:LEAGUES[l].name,season}})}
  // one driver at every circuit: {id,place,home,best,lap,rounds}
  circuitRecord(uid){this.flush();const R=this.S.rec[uid]||{},kz=/^kz/.test(this.L[this.E[uid]?.league]?.rung),h=homeOf(this.D[uid]?.nation,kz);return Object.keys(CIRCUIT).filter(id=>R[letter(id)]||TRACKS[id].cls!=='car'&&(TRACKS[id].cls==='kz')===kz).map(id=>{const x=R[letter(id)];return{id,place:TRACKS[id].place,home:h===id,best:x?x[0]:null,lap:x&&x[1]?x[1]/1000:null,rounds:x?x[2]:0}})}
  keepRecords(L,m){const t=letter(m.track),dry=m.wet<.05,best={},on=m.track,P=m.reports();for(const s of m.sessions)for(const f of m.rows(s.id)){const v=m.old||f.at&&f.at!==on||f.out&&s.kind==='qualifying'?0:s.kind==='qualifying'?f.qTime:f.best||Math.min(...(f.laps||[]).filter(x=>x>0));if(v>0&&v<1e4&&!(best[f.id]<=v))best[f.id]=v}
    const C=this.S.cr[on]||(this.S.cr[on]={});for(const e of L.entries){if(P[e.id].absent)continue;const R=this.S.rec[e.uid]||(this.S.rec[e.uid]={}),x=R[t]||(R[t]=[999,0,0]),v=dry&&best[e.id]?Math.round(best[e.id]*1000):0;x[0]=Math.min(x[0],P[e.id].pos);if(v&&(!x[1]||v<x[1]))x[1]=v;x[2]++;if(v&&(!C[L.rung]||v<C[L.rung][0]))C[L.rung]=[v,e.uid,e.driver.first+' '+e.driver.last,LEAGUES.findIndex(l=>l.key===L.key),this.S.season]}}
  get round(){return this.S.round}get seasonNo(){return this.S.season}get rounds(){return ROUNDS}get over(){return this.S.round>=ROUNDS}
  get nextRound(){return this.over?1:this.S.round+1}
  // ---- the round as a list of sessions
  shape(m,s){const done=m.r<this.S.round||!!this.S.ran[s.id],open=s.kind!=='final'||done||m.heats.every(h=>this.S.ran[h.id]);const self=this;
    return{id:s.id,kind:s.kind,name:s.name,laps:s.laps,round:m.r+1,season:this.S.season,wet:m.wet,tender:/^kz/.test(m.L.rung)?this.tender():null,track:m.track,place:TRACKS[m.track].place,trackName:TRACKS[m.track].name,league:m.L.key,leagueName:m.L.name,done,watched:!!this.S.seen[m.r]?.[s.id],ready:open,poles:s.pair?s.pair.map(i=>m.groups[i].name):null,format:{laps:s.laps,kind:s.kind},career:null,size:s.kind==='final'?FINAL:s.kind==='heat'?m.groups[s.pair[0]].seats.length+m.groups[s.pair[1]].seats.length:s.seats.length,
      // drivers in starting order, so slot 0 is pole. Asking for the final's entries runs the heats that are still open.
      get seats(){return this._s||(Object.defineProperty(this,'_s',{value:s.kind==='qualifying'&&!done?s.seats:m.grid(s.id)})._s)},get entries(){return this._e||(Object.defineProperty(this,'_e',{value:this.seats.map(i=>{const o=self.racer(m.L.entries[i]),k=m.karts(s.id).get(i);if(k){o.kart=k;o.prep+=SP.LOSS[k.kart]||0}return o})})._e)},get grid(){return this.seats.map((_,i)=>i)},get garage(){const K=m.karts(s.id),o=[];for(const[i,k]of K){const e=m.L.entries[i];o.push({uid:e.uid,num:e.num,last:e.driver.last,...k,text:SP.tell(e.driver.last,k)})}return o.sort((a,b)=>(b.dns?2:b.back?1:0)-(a.dns?2:a.back?1:0))},get relations(){return self.relations(this.entries)},get results(){return done?m.rows(s.id):null},
      // what the starting grid shows next to each name
      get tags(){if(s.kind==='heat')return this.seats.map(i=>m.q[i].group+m.q[i].pos);if(s.kind==='final'){const T={};for(const x of m.ranking())T[x.id]=x.pts;return this.seats.map(i=>T[i]+' pts')}return this.seats.map(()=>'')}}}
  // weather on screen counts for the simulated heats of this round too, until the first heat has been run
  setWet(v){this.flush();if(this.over)return;const r=this.S.round,m=this.meeting();if(m.heats.some(h=>this.S.ran[h.id])||(this.S.wx?.[r]??+this.forecast(r))===v)return;(this.S.wx||(this.S.wx={}))[r]=v;this.cache.delete(m.L.key+'/'+r);this.V++}
  runQuali(){this.ag.arrive();const m=this.meeting();for(const s of m.sessions)if(s.kind==='qualifying')this.S.ran[s.id]||=1}
  sessions(){this.flush();const m=this.meeting();return m.sessions.map(s=>this.shape(m,s))}
  session(id){return this.sessions().find(s=>s.id===id)||null}
  // driver object for race.js: the fields of race.js DRIVERS plus uid, nation, team, momentum
  racer(e){const d=e.driver,s=d.stats,o=d.base&&d.stats===d.base.stats?{...d.base}:{first:d.first,last:d.last,code:e.code,num:e.num,age:d.age,pace:Math.round((s.racePace*2+s.qualifying+s.cornering)/4),craft:Math.round((s.overtaking+s.defending+s.awareness)/3),cons:s.consistency,brave:Math.round((s.braking+s.aggression)/2),stats:s,potential:d.potential};return Object.assign(o,{uid:e.uid,helm:this.S.hl?.[e.uid]?.[0],cls:/^kz/.test(this.L[e.league]?.rung)?'kz':undefined,age:o.age,art:artOf(e.uid),nation:d.nation,team:e.team,gear:TM.gear(this,e),prep:this.kitAt(e,this.S.round),momentum:this.momentum(e.uid)})}
  choose(id){this.S.pick=id;this.save()}
  // what goes on screen next: the chosen session, or the first qualifying group, then a heat of that group (the one with most of the regular fourteen), then the final
  // sid only, nothing is run
  upNext(){const S=this.S,m=this.meeting(),seen=Object.keys(S.seen[S.round]||{});if(S.pick&&!S.ran[S.pick]&&m.S[S.pick])return S.pick;const open=m.sessions.filter(s=>!S.ran[s.id]);if(S.ran.F)return'F';const own=g=>this.ag.S?m.groups[g].seats.filter(i=>this.ag.has(m.L.entries[i].uid)).length:0;if(!m.sessions.some(s=>s.kind!=='final'&&S.ran[s.id]))return m.sessions[m.groups.reduce((b,_,i)=>own(i)>own(b)?i:b,0)].id;
    // with drivers of your own every session they are in comes up, in the order of the weekend
    const o=this.ag.ids.length&&open.find(s=>s.kind==='qualifying'?s.seats.some(i=>this.ag.has(m.L.entries[i].uid)):s.kind==='heat'&&s.pair.some(own));if(o)return o.id;
    if(!seen.some(k=>k[0]==='h')){const q=seen.find(k=>k[0]==='q')?.[1],c=x=>x.pair.reduce((a,g)=>a+m.groups[g].seats.filter(i=>m.L.entries[i].driver.base).length+own(g)*40,0)+(q&&x.id.includes(q,1)?50:0),H=open.filter(x=>x.kind==='heat').sort((a,b)=>c(b)-c(a));if(H.length)return H[0].id}return'F'}
  nextSession(){this.flush();if(this.over)this.rollover();const S=this.S,id=this.upNext(),k=this.meeting().S[id].kind;if(k==='heat'&&this.meeting().sessions.some(q=>q.kind==='qualifying'&&!S.ran[q.id])){this.runQuali();this.save()}if(k==='final')this.runHeats();return this.session(id)}
  // the name of that session, without running anything
  nextName(){if(this.todo?.length)return'next race';if(this.ag.left)return'plan the days';if(this.over)return'season '+(this.S.season+1);if(this.finished)return'the weekend';const m=this.meeting();return Object.keys(this.S.ran).length?m.S[this.upNext()].name:`Round ${this.S.round+1}, ${TRACKS[m.track].place}`}
  sessionName(){return this.over||this.finished?'Qualifying A':this.meeting().S[this.upNext()].name}
  // heats that take their grid from a qualifying group, the one that comes next first
  feeds(id){const m=this.meeting(),n=this.upNext(),q=id[1];return m.heats.filter(h=>h.id.includes(q,1)&&!this.S.ran[h.id]).sort((a,b)=>(b.id===n)-(a.id===n)).map(h=>h.name)}
  // ---- the small screens (screens.js): a race that ran beside the big one is over
  // a kart session as the computer runs it: only written down as run
  screenRan(key,id){this.flush();if(this.over)return;if(key===this.on()){this.simulateSession(id);return}const r=this.S.round,S=this.S,m=this.meeting(key,r);if(!S.sx)S.sx={};const X=S.sx[r]||(S.sx[r]={}),x=X[key]||(X[key]={w:+this.forecast(r,key)});x.seen||={};x.ran||={};if(id[0]!=='q')for(const q of m.sessions)if(q.kind==='qualifying')x.ran[q.id]||=1;if(id==='F')for(const h of m.heats)x.ran[h.id]||=1;x.ran[id]=1;for(const k of[...this.cache.keys()])if(k===key+'/'+r)this.cache.delete(k);this.V++;this.save()}
  // a kart session that was on the big screen for a while: its own result counts
  screenKart(key,id,rows){const was=this.on();if(was!==key&&!this.follow(key))return false;const s=this.session(id),at=new Map(s.entries.map((e,i)=>[e.uid,i])),l=this.last,ok=this.applyResult(s,rows.filter(r=>at.has(r.uid)).map(r=>({...r,id:at.get(r.uid)})),true);if(was!==key){this.follow(was);this.last=l}return ok}
  runHeats(){this.runQuali();const m=this.meeting();for(const h of m.heats)if(!this.S.ran[h.id]){m.rows(h.id);this.S.ran[h.id]=1}this.V++;this.save()}
  // let the computer run it. Same path as a watched race.
  simulateSession(s,spread=false){this.flush();s=typeof s==='string'?this.session(s):s;if(!s||s.done)return false;this.ag.arrive();if(s.kind==='final')this.runHeats();else if(s.kind==='heat')this.runQuali();const m=this.meeting();m.rows(s.id);return this.close(s.id,spread)}
  // the result of a watched race: `from` is the race itself (best: pairs and lap times are read from its events) or an array like race.report()
  applyResult(s,from,spread=false){this.flush();if(s.league&&s.league!==this.on())this.follow(s.league);this.ag.arrive();const m=this.meeting(),d=m.S[s.id];if(!d||s.round!==m.r+1||s.season!==this.S.season||this.over||this.S.ran[s.id]||s.kind==='qualifying'&&m.heats.some(h=>this.S.ran[h.id]))return false;if(s.kind==='final')this.runHeats();else if(s.kind==='heat')this.runQuali();
    const race=Array.isArray(from)?null:from,raw=(race?facts(race):from).map(x=>({...x,at:race&&current.id!==m.track?current.id:undefined})),seat=id=>{const u=race?.karts.find(k=>k.id===id)?.drv?.uid??s.entries[id]?.uid,e=u!=null&&this.E[u];return e&&e.league===m.L.key?e.id:null},pr=race?pairs(race,raw):from.pairs||[],keep='grid pos time gap laps best avg spread passes passesTried lost held contacts spins offs lockups damage penalty prov flag pens del tr bl nl imp at out wet'.split(' ');
    const f=raw.map(x=>{const o={id:seat(x.id)};for(const k of keep)if(x[k]!=null)o[k]=k!=='pens'&&Array.isArray(x[k])?x[k].map(r3):typeof x[k]==='number'?r3(x[k]):x[k];if(o.pens)o.pens=o.pens.map(p=>p.other!=null?{...p,other:seat(p.other)}:p);return o});if(f.some(x=>x.id==null)||f.length!==s.entries.length||new Set(f.map(x=>x.id)).size!==f.length)return false;
    const p=pr.map(q=>{const o={...q,a:seat(q.a),b:seat(q.b)};for(const k of['by','spun','gone','won'])if(o[k]!=null)o[k]=seat(o[k]);return o});(this.S.seen[m.r]||(this.S.seen[m.r]={}))[s.id]={f,p};m.put(s.id,Object.assign(f.map(x=>({...x})),{pairs:p}));return this.close(s.id,spread)}
  close(id,spread){this.S.ran[id]=1;for(const[i,k]of this.meeting().karts(id)){const e=this.meeting().L.entries[i];if(this.ag.has(e.uid))this.ag.write(e.uid,`${this.meeting().S[id].name}: ${SP.tell(e.driver.last,k).replace(' starts ',' started ').replace(' drives ',' drove ')}`,k.dns?'bad':'plain')}this.S.pick=null;this.last={r:this.S.round,id};this.V++;if(id!=='F'||this.hold){this.save();return true}return this.settle(spread)}
  // the round ends: every league runs its own meeting, in small pieces
  settle(spread){const r=this.S.round,done={},J=[];{const own=this.on(),X=this.S.sx?.[r]||{};for(const k of WATCH)if(k!==own&&!X[k])X[k]={w:+this.forecast(r,k)};this.S.sx={...this.S.sx,[r]:X}}for(const lg of LEAGUES){const k=lg.key;J.push(()=>{const m=done[k]=this.meeting(k,r);if(m.sp&&!m.full){const a=Object.keys(m.sp.ran()||{}).filter(x=>x[0]==='h');m.full=a.concat(m.heats.map(h=>h.id).filter(h=>!a.includes(h)))}});for(let i=0;i<21;i++)J.push(()=>{const h=done[k].heats[i];if(h)done[k].rows(h.id)});J.push(()=>done[k].reports());J.push(()=>this.relate(this.L[k],r,done[k]))}
    J.push(()=>{for(const lg of LEAGUES){const m=done[lg.key],a=m.heats.map(h=>h.id).join(' ');if(m.full&&m.full.join(' ')!==a)(this.S.ko||(this.S.ko={}))[lg.key+'/'+r]=m.full.join(' ')}for(const lg of LEAGUES){const R=done[lg.key].reports(),x=[R.map(p=>p.pos),R.map(p=>p.points),R.map(p=>p.absent?-1:Math.round(p.grade*10)),R.map(p=>p.progress),Object.fromEntries(R.map((p,i)=>[i,p.pens.filter(q=>q.seconds).map(q=>(LETTER[q.code]||'c')+Math.min(35,q.seconds).toString(36)).join('')]).filter(q=>q[1]))];(this.S.log[lg.key]||(this.S.log[lg.key]=[])).push(x);this.tally(this.L[lg.key],x)}for(const lg of LEAGUES){this.title(this.L[lg.key],r);this.keepRecords(this.L[lg.key],done[lg.key])}(this.S.on||(this.S.on=[]))[r]=this.S.lg||WATCHED;for(const k in this.S.sx[r])delete this.S.sx[r][k].ran;this.S.round++;this.S.ran={};this.changeOver();this.familyNews();for(const f of BK.write(this)){const e=this.E[f.u],x=BK.code(f);this.note(e,this.S.round,'file',x);if(this.ag.has(f.u))this.ag.write(f.u,BK.line(x),/day|sign|room|hold|test/.test(f.a)?'good':'plain')}this.cool();this.wc.round();this.ag.settle();this.seats();this.factoryRound();if(this.S.round===7)for(const a of this.wc.file())if(this.ag.has(a.id))this.ag.appeal(a);if(this.over)this.wc.council();this.testDays();if(this.over)this.winterLetters()});J.push(()=>{if(this.S.round===5)this.review(true);else if(this.S.round===3||this.S.round===7)for(const u of this.ag.ids)if(this.E[u])this.teamLetters(this.E[u])});J.push(()=>{this.pack();this.V++});J.push(()=>this.save());
    this.todo=J;if(!spread)this.flush();return true}
  // one small piece of the round; true while there is more. Every reader finishes the rest first, so nobody sees half a round.
  work(){if(!this.todo?.length||this.busy)return false;this.busy=true;try{this.todo.shift()()}finally{this.busy=false}return this.todo.length>0}
  flush(){while(!this.busy&&this.work());}
  // for tests and "skip": the whole round simulated
  playRound(){if(this.over)this.rollover();return this.endWeekend()}

  // ---- relationships
  meet(){this.R=new Map();for(const k in this.S.rel){const[heat,resp,peak,met,last,hist]=this.S.rel[k],[a,b]=k.split('|'),o={heat,resp,peak,met,last,hist:hist.slice()},A=this.E[a],B=this.E[b];this.R.set(k,o);
      if(A&&B&&A.league===B.league){const ri=x=>RUNGS.findIndex(g=>g.key===LEAGUES.find(l=>l.key===x).rung),gap=this.S.season-last[0]-1;
        if(ri(A.league)>ri(last[1])&&gap>0){o.back={league:last[1],old:o.hist.filter(h=>h[2]===last[1]&&h[3]!=='reunion').sort((x,y)=>TELL[y[3]]-TELL[x[3]])[0]};this.tell(o,[this.S.season,1,A.league,'reunion',0,gap]);o.heat=cl(o.heat+(o.peak>=30?10:3),0,100);o.last=[this.S.season,A.league]}
        else if(o.hist.some(h=>h[3]==='reunion'&&h[0]===this.S.season)){const h=o.hist.filter(h=>h[0]<this.S.season&&h[3]!=='reunion').sort((x,y)=>TELL[y[3]]-TELL[x[3]])[0];if(h)o.back={league:h[2],old:h}}else o.last=[this.S.season,A.league]}}}
  tell(o,h){o.hist.push(h);if(o.hist.length>12){let j=0;o.hist.forEach((x,i)=>{if(TELL[x[3]]<TELL[o.hist[j][3]])j=i});o.hist.splice(j,1)}}
  names(k){const[a,b]=k.split('|').map(u=>this.D[u]);return a.last===b.last?[a.first+' '+a.last,b.first+' '+b.last]:[a.last,b.last]}
  told(k,h){const N=this.names(k),i=h[4]||0;return TOLD[h[3]](N[i],N[1-i],h[5],h[6]!=null?N[h[6]]:null)}
  // heat rises with contact and hard fights, respect with long clean ones. Races nobody watched leave only their big moments.
  relate(L,r,m){const S=this.S,seen=(L.key===this.on(r)?S.seen[r]:S.sx?.[r]?.[L.key]?.seen)||{};for(const s of m.sessions){if(s.kind==='qualifying')continue;const live=!!seen[s.id],fin_=s.kind==='final',part=live?1:.75;
    for(const p of m.rows(s.id).pairs||[]){const both=p.p[0]&&p.p[1],sw=p.p[0]+p.p[1];if(!live&&!(p.spun!=null||p.gone!=null||p.c>2||fin_&&(p.gap!=null&&p.pos===1||both&&sw>3)||!p.c&&p.near>=s.laps-1&&(fin_||both)))continue;
      const A=L.entries[p.a],B=L.entries[p.b],flip=A.uid>B.uid,k=pairKey(A.uid,B.uid),side=id=>id===p.a?+flip:+!flip;let o=this.R.get(k);if(!o)this.R.set(k,o=blank());
      const long=p.near>=s.laps-1,clean=!p.c&&(p.near>=3||both),up=(p.gone!=null?30:p.spun!=null?20:0)+2.2*Math.min(5,p.c)+(p.c>2?4:0)+(both?1.5*Math.min(6,sw):0)+(p.gap!=null?p.pos===1?5:2:0)+(p.near>=4?1.5:0),good=clean?1.5*Math.min(9,p.near)+(both?3:0)+(long?3:0)+(p.gap!=null?2:0):0,less=(p.gone!=null?16:p.spun!=null?11:0)+.8*Math.min(4,p.c);
      o.heat=cl(o.heat+1.8*up*part*(1-o.heat/115),0,100);o.resp=cl(o.resp+1.7*good*part*(1-o.resp/110)-less*part,0,100);o.peak=Math.max(o.peak,o.heat);o.met++;o.last=[S.season,L.key];
      const h=p.gone!=null?['gone',side(p.gone),1,p.by!=null&&p.by!==p.gone?side(p.by):null]:p.spun!=null?['spun',side(p.spun),1,p.by!=null&&p.by!==p.spun?side(p.by):null]:p.gap!=null&&p.pos===1?['win',side(p.won),p.gap]:both&&sw>=3?['swaps',0,sw]:p.c>=2?['hits',0,p.c]:p.gap!=null?['line',side(p.won),p.gap]:clean&&long?['clean',0,p.near]:null;
      if(h){if(h[3]==null)h.length=3;this.tell(o,[S.season,r+1,L.key].concat(h))}}}}
  // at most one line for the report of round r (1-based) about somebody the driver has a history with
  line(uid,r){let best=null,bv=0;for(const[k,o]of this.R){const i=k.startsWith(uid+'|')?0:k.endsWith('|'+uid)?1:-1;if(i<0)continue;const X=this.names(k)[1-i],other=k.split('|')[1-i];if(!X)continue;
      if(o.back&&r===1&&this.E[other]?.league===this.E[uid].league){if(bv<50){bv=50;best={with:other,reunion:true,text:`Last raced ${X} in the ${leagueName(o.back.league)}${o.back.old?`, where ${this.told(k,o.back.old)}`:''}`}}continue}
      const now=o.hist.filter(h=>h[0]===this.S.season&&h[1]===r&&h[3]!=='reunion').sort((a,b)=>TELL[b[3]]-TELL[a[3]])[0];if(!now)continue;const before=o.hist.some(h=>h[3]!=='reunion'&&(h[0]<this.S.season||h[1]<r)),v=TELL[now[3]]+o.heat/12+(before?1:0);if(TELL[now[3]]<8&&!before)continue;if(v>bv){bv=v;best={with:other,text:`${before?'Again with':'With'} ${X}: ${this.told(k,now)}`}}}return best}
  // a round later: heat cools, but a big moment is never quite forgotten
  cool(){for(const o of this.R.values()){const floor=o.peak>=35?o.peak*.2:0;o.heat=Math.max(floor,o.heat*.98);o.resp*=.994}}
  title(L,r){if(r<ROUNDS-3)return;const t=this.ladder(L.key),d=t[0].points-t[1].points;if(d>L.race[0])return;const k=pairKey(t[0].uid,t[1].uid);let o=this.R.get(k);if(!o)this.R.set(k,o=blank());o.heat=cl(o.heat+4,0,100);o.peak=Math.max(o.peak,o.heat);o.last=[this.S.season,L.key];if(r===ROUNDS-1)this.tell(o,[this.S.season,r+1,L.key,'title',+(t[0].uid>t[1].uid),d])}
  apart(k){const[a,b]=k.split('|');return this.E[a]?.league!==this.E[b]?.league}
  // keep what matters, rounded, and carry on from exactly what is saved
  pack(){const K=[];for(const[k,o]of this.R){const v=o.heat+o.resp+Math.max(0,...o.hist.map(h=>TELL[h[3]]))*2;if(v>=14)K.push([k,o,v+(k.includes(WATCHED+'-')||this.S.lg&&k.includes(this.S.lg+'-')?25:0)+(this.apart(k)?12:0)])}K.sort((a,b)=>b[2]-a[2]||(a[0]<b[0]?-1:1));const old=this.R;this.S.rel={};this.R=new Map();for(const[k,o]of K.slice(0,3200)){o.heat=r1(o.heat);o.resp=r1(o.resp);o.peak=r1(o.peak);this.R.set(k,o);this.S.rel[k]=[o.heat,o.resp,o.peak,o.met,o.last,o.hist]}}

  // new season: tables start at zero, the best move up a rung (to the league of their own region if there is one), the weakest there leaves, a newcomer takes the free seat
  rollover(){this.flush();if(this.over)this.crown();const S=this.S;this.factoryClose();this.testClose();this.review(false);const held={};for(const u in this.E)held[u]=this.E[u].status;const line={season:S.season,champs:{},all:{},up:[]},gone=new Set();for(const lg of LEAGUES){const t=this.ladder(lg.key);line.champs[lg.key]=t[0].uid;['champ','second','third'].forEach((k,i)=>this.note(t[i],ROUNDS,k,LEAGUES.indexOf(lg)));t.forEach((e,i)=>line.all[e.uid]=[LEAGUES.indexOf(lg),i+1,e.points,r1(mean(e.grades.filter(fin))),e.podiums,e.wins])}this.keepYear(line.all);S.hon.push({season:S.season,top:this.best(),gr:this.groupBest()});if(S.hon.length>40)S.hon.shift();
    const NW={},carry={},dev={},M=[],stay={};for(const u in S.nw)if(S.nw[u][0]===S.season)NW[u]=S.nw[u];for(const u in this.E){const e=this.E[u],d=e.driver,age=d.age,o=OVERALL(d),g=e.starts?mean(e.grades.filter(fin)):6;carry[u]=e.pp;stay[u]=this.L[e.league].rung==='kz2'&&veteran(age)?age+1<=38+hash(u+'/last')%16:age+1<=LAST[this.L[e.league].rung];
      // growth: quick when young, over by the late twenties, more after a good season, less the closer a driver is to the ceiling
      const by=age<=13?2.2:age<=16?1.8:age<=20?1.2:age<=27?.5:age<=31?0:-.9,q=by+cl((g-6)*.6,-1,1.4)+(S.prog[u]?.3:0),top=this.D[u].potential??this.D[u].base?.potential??OVERALL(this.D[u])+9,room=q>0?cl((top-o)/10,.08,1):1;dev[u]=r1((S.dev[u]||0)+q*room)}
    const idx=k=>LEAGUES.findIndex(l=>l.key===k),used=new Set(Object.values(this.D).map(d=>d.first+' '+d.last)),old_=e=>this.L[e.league].rung==='kz2'&&veteran(e.driver?.age??e.age),swap=(e,to,j,m=old_(e))=>{const f=idx(e.league),i=this.seat[e.league].indexOf(e.uid);M.push([f,i,to?idx(to):-1,to?j:0,...(m?[1]:[])]);this.shift(f,i,to?idx(to):null,j,S.season+1,used,m)};
    // the season the Masters group starts: the end of last season's table makes room. Later a driver who is too old for KZ may take the seat of the weakest Master
    if(S.season+1>=S.ms){const free={},busy=u=>gone.has(u)||this.ag.has(u)||S.prog[u]||this.D[u].base;for(const lg of LEAGUES.filter(l=>l.rung==='kz2')){const T=this.ladder(lg.key).reverse();if(S.season+1===S.ms)for(const e of T.filter(e=>!busy(e.uid)&&e.driver.age>17&&!veteran(e.driver.age)).slice(0,MASTERS)){gone.add(e.uid);swap(e,null,0,true)}else free[lg.key]=T.find(e=>old_(e)&&!busy(e.uid))}
      if(S.season+1>S.ms){const K=Object.values(this.E).filter(e=>this.L[e.league].rung==='kz'&&!stay[e.uid]&&!busy(e.uid)).sort((a,b)=>b.points-a.points||(a.uid<b.uid?-1:1));for(const k in free){const w=free[k],e=w&&K.shift();if(!e)continue;gone.add(w.uid);gone.add(e.uid);swap(e,k,this.seat[k].indexOf(w.uid),false);delete carry[e.uid]}}}
    this.wc.turn(this.graduates().map(e=>{const d=e.driver,o=OVERALL(d),x={uid:e.uid,first:d.first,last:d.last,nation:d.nation,age:d.age+1,num:e.num,sk:.9*(this.ag.has(e.uid)?mean(STATS.filter(t=>t.kind==='skill').map(t=>this.ag.S.m[e.uid].st[t.key])):o)-7.4,po:82+((this.D[e.uid].potential??this.D[e.uid].base?.potential??o+8)-94)*1.2+(hash(e.uid+'/car')/4294967296)**4*13,pr:S.prog[e.uid]?.[0]??null,ad:this.adapt0(e.uid),lp:this.L[e.league].rung==='kz'?[4,2,1][this.ladder(e.league).indexOf(e)]||0:0,cl:r1(cl(.92-e.pens.length*.055,.2,.95)),mt:r1(cl((d.stats.composure-55)/45,.15,.95))};gone.add(e.uid);swap(e,null,0);return x}));
    // families with nothing left and nobody to help: at most five a league, the weakest first. Good sponsors stay on for another year
    const keep={},poor=[];for(const u in this.E){const e=this.E[u],f=this.family(u);if(!f)continue;const T=this.L[e.league].entries.length,q=line.all[u][1]/T,d=f.now.at(-1);if(d&&!d.lost&&q<.45&&hash(`${S.seed}/${S.season}/${u}/renew`)%100<60)keep[u]=[d.i,3+hash(u+S.season)%6];
      if(!gone.has(u)&&!this.D[u].base&&!this.ag.has(u)&&f.short&&this.alone(e,ROUNDS)&&(f.gone.length||q>.6)&&q>.15&&!d)poor.push([e,q])}
    {const n={};for(const[e]of poor.sort((a,b)=>b[1]-a[1])){if((n[e.league]=(n[e.league]||0)+1)>5)continue;this.note(e,ROUNDS,'quit',0);gone.add(e.uid);swap(e,null,0)}}S.fam.k=keep;
    for(const g of RUNGS.filter(g=>!g.locked).reverse()){const all=this.drivers({rung:g.key}).filter(e=>!gone.has(e.uid)&&!(g.key==='kz2'&&veteran(e.age)&&stay[e.uid])).sort((a,b)=>b.progress-a.progress),reg=e=>!!this.D[e.uid].base;
      if(g.next){const into=LEAGUES.filter(l=>l.rung===g.next),old=e=>e.age+1>=rungOf(g.next).ages[0],weak=Object.fromEntries(into.map(l=>[l.key,this.ladder(l.key).filter(x=>!gone.has(x.uid)&&!this.D[x.uid].base&&!old_(x)).slice(-14)]));
        // up: whoever has the points, then those too old for this step who came at least half way (the regular fourteen always)
        const up=all.filter(e=>old(e)&&!(g.key==='kz2'&&veteran(e.age))&&e.progress>=this.need(e)).slice(0,into.length*6).concat(all.filter(e=>e.progress<this.need(e)&&!stay[e.uid]&&!(g.key==='kz2'&&veteran(e.age))&&(reg(e)||e.progress>=g.need/2)).sort((a,b)=>reg(b)-reg(a)||b.progress-a.progress));
        for(const e of up){const src=idx(e.league),near=into.find(l=>l.region===LEAGUES[src].region)||into[src%into.length],to=[near,...into].find(l=>weak[l.key].length)?.key,w_=to&&weak[to].pop();if(!w_)continue;const from=e.league,j=this.seat[to].indexOf(w_.uid);gone.add(w_.uid);gone.add(e.uid);swap(e,to,j);NW[e.uid]=[S.season+1,g.next];delete carry[e.uid];line.up.push([e.uid,from,to]);this.note(this.E[e.uid],ROUNDS,'up',idx(to),from)}}
      for(const e of all)if(!gone.has(e.uid)&&!stay[e.uid]&&!reg(e)){gone.add(e.uid);swap(e,null,0)}}
    // the season KZ becomes small: newcomers first, then the end of last season's table. Your drivers and junior programs keep their places
    if(S.season+1===S.kz)for(const lg of LEAGUES){if(lg.rung!=='kz')continue;const f=idx(lg.key),rank=new Map(this.ladder(lg.key).map((e,i)=>[e.uid,i])),worst=u=>this.D[u].since===S.season+1?1e3:this.ag.has(u)||S.prog[u]?-1:rank.get(u)??0;
      for(const u of this.seat[lg.key].slice().sort((a,b)=>worst(b)-worst(a)||(a<b?1:-1)).slice(0,lg.size-KZFIELD)){const i=this.seat[lg.key].indexOf(u);M.push([f,i,-2,0]);this.shift(f,i,-2)}}
    {const P=S.sp;for(const u in P.w){if(dev[u]==null){if(this.wc.has(u))P.p[u]=[[0,P.w[u][0]]];continue}const[k,r]=P.w[u],a=S.dev[u]||0,q=r<=1?0:r/ROUNDS;(P.p[u]||(P.p[u]=[])).push([r1(a+(dev[u]-a)*q),k])}P.w={}}
    S.moves.push(M);S.dev=dev;S.nw=NW;this.ag.turn();
    const left=new Set(Object.values(this.seat).flat());S.st={};S.ch=[];for(const lg of LEAGUES)S.st[lg.key]=this.seat[lg.key].map(u=>held[u]||this.birth(u,lg.rung)).join('');this.ag.clean(left);this.factoryWinter(left);BK.winter(this,left);for(const X of[carry,S.dev,S.rec,S.prog,S.cv,S.nw,S.sp.d])for(const u in X)if(!left.has(u))delete X[u];for(const u in S.sp.p)if(!left.has(u)&&!this.wc.has(u))delete S.sp.p[u];this.dropYears(left);this.moveFeuds(left);for(const u in S.hl||{})if(!left.has(u)&&!this.wc.has(u))delete S.hl[u];for(const k in S.rel)if(k.split('|').some(u=>!left.has(u)))delete S.rel[k];S.past.push(line);if(S.past.length>3)S.past.shift();Object.assign(S,{season:S.season+1,round:0,from:0,raw:0,old:{},ko:{},pin:null,log:{},seen:{},ran:{},wx:{},sx:{},on:[],pick:null,carry});this.last=null;this.open();this.flush();this.ag.newYear();this.save()}

  // who leaves karting for National cars after this season: members of junior programs, families who can pay, and those of your drivers you send
  graduates(){const o=[],E=Object.values(this.E).filter(e=>e.driver.age+1>=15&&e.driver.age<=17&&this.L[e.league].rung!=='cadet'),paid=[];for(const e of E){if(this.ag.has(e.uid)){if(this.ag.leaves(e.uid))o.push(e)}else if(this.S.prog[e.uid])o.push(e);else if(this.background(e.uid).key!=='ordinary'&&!this.D[e.uid].base&&!(this.S.fy?.k[e.uid]!=null&&e.status==='f'))paid.push(e)}
    paid.sort((a,b)=>OVERALL(b.driver)-OVERALL(a.driver)||(a.uid<b.uid?-1:1));return o.concat(paid.slice(0,Math.max(0,18-o.length)))}
  nationName(n){return NATIONS[n]||n}
  // ---- reading
  ladder(key){return this.L[key].entries.slice().sort((a,b)=>b.points-a.points||b.wins-a.wins||b.podiums-a.podiums||sum(b.pp)-sum(a.pp)||a.id-b.id)}
  row(e){const L=this.L[e.league],g=rungOf(L.rung),progress=sum(e.pp),G=e.grades.filter(fin),last=G.slice(-3),need=this.need(e),bg=this.background(e.uid),pr=e.program!=null?PROGRAMS[e.program]:null;return{uid:e.uid,background:bg.key,status:e.status,statusName:STATUS[e.status].name,program:pr?pr.name:null,badge:pr?pr.short:null,id:e.id,first:e.driver.first,last:e.driver.last,name:e.driver.first+' '+e.driver.last,nation:e.driver.nation,country:NATIONS[e.driver.nation],age:e.driver.age,num:e.num,code:e.code,team:e.team,league:e.league,leagueName:L.name,rung:L.rung,points:e.points,wins:e.wins,podiums:e.podiums,finals:e.finals,starts:e.starts,pens:e.pens.length,pensec:sum(e.pens.map(p=>p.seconds)),grade:G.length?r1(mean(G)):null,form:last.length?r1(mean(last)):null,progress,need,next:g.next?rungOf(g.next).name:null,share:need?Math.min(1,progress/need):null,ready:!!need&&progress>=need,wait:g.next&&e.driver.age+1<rungOf(g.next).ages[0]?rungOf(g.next).ages[0]:null}}
  standings(key=this.on()){this.flush();return this.ladder(key).map((e,i)=>Object.assign(this.row(e),{rank:i+1}))}
  leagues(rung){this.flush();return LEAGUES.filter(l=>!rung||l.rung===rung).map(l=>{const L=this.L[l.key];return{key:L.key,rung:L.rung,name:L.name,kind:L.kind,tracks:L.tracks,region:L.region,level:L.level,value:L.value,size:L.size,race:L.race,heats:L.heats,watched:L.key===this.on(),follow:WATCH.includes(L.key)}})}
  drivers({rung,league}={}){const o=[];for(const l of LEAGUES)if((!rung||l.rung===rung)&&(!league||l.key===league))o.push(...this.standings(l.key));return o}
  driver(uid){this.flush();const e=this.E[uid];return e?{...this.row(e),family:this.family(uid),stats:e.driver.stats,home:this.background(uid),run:{...STATUS[e.status],text:e.program!=null?`${PROGRAMS[e.program].name} pays ${Math.round(TM.programInfo(e.program).pays*100)}% of the season. ${STATUS[e.status].text}`:STATUS[e.status].text},lean:e.pos.map((_,i)=>this.lean(e,i)?i+1:0).filter(Boolean)}:null}
  // ---- teams, money, reasons and plans (teams.js)
  get programs(){return PROGRAMS}
  get gpNames(){return GPTEAMS}
  // the circuits a driver's series visits this season, as names
  placesOf(id){const e=this.E[id],o=new Set();for(let r=0;r<ROUNDS;r++)try{o.add(e?TRACKS[this.trackAt(e.league,r)].place:placeOf(this.wc.track(id,r)))}catch{}return[...o]}
  heartTeam(id){return FAM.heart(this,id)?.team?.t??null}
  heart(id){this.flush();return FAM.heart(this,id)}
  about(id){this.flush();return FAM.aboutLines(this,id)}
  leagueAt(i){return LEAGUES[i]}
  teams(key=this.on()){this.flush();return TM.teams(this,key)}
  team(id,key=this.on()){this.flush();return TM.team(this,id,key)}
  setup(uid){const e=this.E[uid];return e?TM.setupId(this,e):null}
  // a grown-up driver pays the bills, not the parents
  funding(uid){this.flush();const f=TM.funding(this,uid),e=this.E[uid];if(f&&e&&veteran(e.driver.age)&&this.L[e.league].rung==='kz2'){const own=t=>typeof t==='string'?t.replace(/for the family/g,'for the driver').replace(/[Tt]he family/g,m=>m[0]==='T'?'The driver':'the driver').replace(/^Family( savings)?$/,'Own money'):t;f.text=own(f.text);for(const k in f)if(Array.isArray(f[k]))for(const x of f[k])if(x&&x.who)x.who=own(x.who)}return f}
  reasons(uid){this.flush();return TM.reasons(this,uid)}
  // where a junior program leads: the seat a driver is meant for, the way there, and the line of the program
  target(uid){this.flush();const p=this.E[uid]?.program??this.wc.S?.d[uid]?.pr;return p==null?null:GPX.target(this.wc,p,uid)}
  road(uid){this.flush();const p=this.E[uid]?.program??this.wc.S?.d[uid]?.pr;return p==null?null:GPX.road(this.wc,p,uid)}
  juniors(p){this.flush();return GPX.plan(this.wc,p)}
  get grandPrix(){this.flush();return GPX.constructors(this.wc)}
  outlook(uid){this.flush();return TM.outlook(this,uid)}
  // setups for the paddock: those with a driver in session sid come first
  paddock(sid){const s=sid!=null?this.session(sid):null;const k=s?s.league:this.on();return TM.paddock(this,k,s?s.seats.map(i=>this.L[k].entries[i].uid):null)}
  // ranking of the meeting on now (or the last one): rows {uid,...,rank,pts,q,heats,through}, complete when all heats are done
  // the meeting to look at: the last one stays until something happens in the next
  get shown(){const S=this.S,n=this.over||S.round&&!S.pick&&!this.began?S.round-1:S.round;return n<S.from?S.round:n}
  // stewards' notices of the meeting on show: [{id,name,items:[{uid,name,num,seconds,why,prov,pos}]}] for sessions that have been run
  notices(){this.flush();const m=this.meeting(this.on(this.shown),this.shown);return m.sessions.filter(s=>m.r<this.S.round||this.S.ran[s.id]).map(s=>(m.rows(s.id),{id:s.id,name:s.name,items:m.pens(null,s.id).map(p=>{const e=m.L.entries[p.id];return{...p,uid:e.uid,name:e.driver.first+' '+e.driver.last,num:e.num}})}))}
  board(){this.flush();const m=this.meeting(this.on(this.shown),this.shown);return m.sessions.map(s=>this.shape(m,s))}
  overview(){this.flush();const m=this.meeting(this.on(this.shown),this.shown),L=m.L,all=m.r<this.S.round||m.heats.every(h=>this.S.ran[h.id]),some=m.heats.filter(h=>m.r<this.S.round||this.S.ran[h.id]),T=L.entries.map(e=>({id:e.id,pts:0,heats:{},q:m.q[e.id]})),by=T.slice();for(const h of some){const X=m.rows(h.id);for(const f of X){const p=heatPoints(X.length,f.pos,f.out);by[f.id].pts+=p;by[f.id].heats[h.id]={pos:f.pos,out:f.out,pts:p}}}
    T.splice(0,T.length,...T.filter(x=>x.q));T.sort((a,b)=>b.pts-a.pts||a.q.overall-b.q.overall);const F=m.r<this.S.round||this.S.ran.F?m.rows('F'):null,qd=g=>m.r<this.S.round||!!this.S.ran['q'+g];return{round:m.r+1,track:m.track,place:TRACKS[m.track].place,wet:m.wet>.3,complete:all,cut:FINAL,groups:m.groups.map(g=>g.name),heatsDone:some.length,heats:m.heats.length,rows:T.map((x,i)=>{const e=L.entries[x.id],f=F&&F.find(f=>f.id===x.id);return Object.assign(this.row(e),{place:i+1,hpts:x.pts,group:x.q.group,qpos:qd(x.q.group)?x.q.pos:null,heats:x.heats,through:i<FINAL,fpos:f?f.pos:null})})}}
  // the last session that was run: rows with a grade and notes each. Heat points for heats, championship points for finals.
  lastReport(l=null){this.flush();if(!l&&this.loose)return this.loose;l=l||this.last;if(!l)return null;const m=this.meeting(this.on(l.r),l.r),s=m.S[l.id],X=m.rows(l.id),R=evaluate({kind:s.kind,league:m.L,seed:hash(m.seed+'/'+l.id)},X);return{session:this.shape(m,s),name:s.name,kind:s.kind,round:l.r+1,rows:R.map(p=>Object.assign(this.row(m.L.entries[p.id]),{report:p,rel:l.r<this.S.round?this.line(m.L.entries[p.id].uid,l.r+1):null}))}}
  // a race without a session (no career entries): graded, but it counts for nothing
  friendly(race){const X=facts(race),R=evaluate({kind:'friendly',league:this.L[this.on()],seed:race.seed,who:id=>race.karts.find(k=>k.id===id)?.drv.last},X);this.loose={session:null,name:'Practice race',kind:'friendly',round:0,rows:R.map(p=>{const d=race.karts.find(k=>k.id===p.id)?.drv||{},e=this.E[d.uid]||this.L[this.on()].entries[p.id];return Object.assign(this.row(e),{report:p,rel:null})})};this.V++;return true}
  // called when the race on screen is over
  finish(race,session=race.session,spread=true){if(!race||race.state!=='done')return false;this.loose=null;return session&&!this.S.ran[session.id]&&this.applyResult(session,race,spread)||(this.friendly(race),false)}
  // one round of one driver, r 1-based: {pos,rank,through,points,grade,progress,group,qpos,heats,final,notes,rel}
  report(uid,r=this.S.round){this.flush();const e=this.E[uid];if(!e||r<1||r>this.S.round)return null;if(r<=this.S.from)return{old:true,season:this.S.season,round:r,pos:e.pos[r-1],points:e.pts[r-1],grade:e.grades[r-1],pens:[],notes:[],rel:null};const m=this.meeting(e.league,r-1);return{...m.reports()[e.id],track:m.track,place:TRACKS[m.track].place,season:this.S.season,lean:this.lean(e,r-1),home:this.absent(e,r-1),notes:m.notes(e.id),rel:this.line(uid,r)}}
  // ---- podiums and champions
  // the top three of a session of the league on screen, as it stands after the stewards: {id (seat),uid,driver,name,team,nation,pos,time,gap,penalty,points}
  podium(sid=this.last?.id,r=this.last?.r){this.flush();if(sid==null||r==null)return[];const m=this.meeting(this.on(r),r),s=m.S[sid];if(!s||r>=this.S.round&&!this.S.ran[sid])return[];return m.rows(sid).filter(f=>!f.out).sort((a,b)=>a.pos-b.pos).slice(0,3).map(f=>{const e=m.L.entries[f.id];return{id:f.id,uid:e.uid,driver:this.racer(e),name:e.driver.first+' '+e.driver.last,team:e.team.name,nation:e.driver.nation,pos:f.pos,time:s.kind==='qualifying'?f.qTime:f.time,gap:f.gap||0,penalty:f.penalty||0,points:s.kind==='heat'?heatPoints(36,f.pos,f.out):s.kind==='final'?racePoints(m.L,f.pos,f.out):0}})}
  // the best three of every league, short: {league:[[uid,first,last,number,nation,age,team,points,wins,podiums]x3]}
  best(){return Object.fromEntries(LEAGUES.map(l=>[l.key,this.ladder(l.key).slice(0,3).map(e=>[e.uid,e.driver.first,e.driver.last,e.num,e.driver.nation,e.driver.age,e.team.name,e.points,e.wins,e.podiums])]))}
  // KZ2 has a table for each age group. Every round the best of the group get points for their order among themselves. null for other classes
  group(key,k){this.flush();const l=this.L[key];return l?.rung==='kz2'&&(k!=='ms'||l.entries.some(e=>GROUPS.ms[1](e.driver.age)))?this.groupTable(key,k).map(x=>x[0]):null}
  groupTable(key,k){const G=this.ladder(key).filter(e=>GROUPS[k][1](e.driver.age)),P=new Map(G.map(e=>[e,0]));for(let r=0;r<this.S.round;r++)G.filter(e=>fin(e.pos[r])).sort((a,b)=>a.pos[r]-b.pos[r]).slice(0,GPTS.length).forEach((e,i)=>P.set(e,P.get(e)+GPTS[i]));return G.map((e,i)=>[e,P.get(e),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2])}
  groupOf(uid){const e=this.E[uid];if(!e)return null;for(const k in GROUPS)if(GROUPS[k][1](e.driver.age)){const G=this.group(e.league,k);if(G)return{key:k,name:GROUPS[k][0],pos:G.indexOf(e)+1,of:G.length,points:this.groupTable(e.league,k).find(x=>x[0]===e)[1]}}return null}
  groupBest(){const o={};for(const l of LEAGUES)for(const k in GROUPS){const G=this.group(l.key,k);if(G?.length){const[e,p]=this.groupTable(l.key,k)[0];(o[l.key]||(o[l.key]={}))[k]=[e.uid,e.driver.first+' '+e.driver.last,e.driver.age,p]}}return o}
  // winners of the age groups in one season: {league:[{name,who,uid,age,points}]}
  groupChamps(season){const T=season===this.S.season&&this.over?this.groupBest():this.S.hon.find(h=>h.season===season)?.gr||{};return Object.fromEntries(Object.entries(T).map(([l,g])=>[l,Object.entries(g).map(([k,[uid,who,age,points]])=>({name:GROUPS[k][0],uid:this.E[uid]?uid:null,who,age,points}))]))}
  // seasons with champions, newest first
  get honours(){this.flush();const o=this.S.hon.map(h=>h.season);if(this.over&&!o.includes(this.S.season))o.push(this.S.season);return o.reverse()}
  // every league with its best three: [{key,league,rung,watched,top:[{uid (null when gone),first,last,name,num,nation,age,team,points,wins,podiums}]}], top step first
  awards(season=this.honours[0]){this.flush();const T=season===this.S.season&&this.over?this.best():this.S.hon.find(h=>h.season===season)?.top;if(!T)return[];const ri=l=>RUNGS.findIndex(g=>g.key===l.rung);return LEAGUES.map(l=>({key:l.key,league:l.name,rung:rungOf(l.rung).name,step:ri(l),watched:l.key===this.on(),top:(T[l.key]||[]).map(([uid,first,last,num,nation,age,team,points,wins,podiums])=>({uid:this.E[uid]?uid:null,first,last,name:first+' '+last,num,nation,age,team,points,wins,podiums}))})).filter(x=>x.top.length).sort((a,b)=>b.step-a.step)}
  // one entry per league for the award evening, the league on screen last: {league,driver,points,team,nation,second,third}
  champions(season=this.honours[0]){const A=this.awards(season),now=season===this.S.season;return A.map(a=>{const[w,s,t]=a.top;return{league:a.league,key:a.key,driver:now&&w.uid?this.racer(this.E[w.uid]):{uid:w.uid,first:w.first,last:w.last,age:w.age,num:w.num,nation:w.nation,art:w.uid?artOf(w.uid):0,stats:w.uid?this.E[w.uid].driver.stats:null},points:w.points,team:w.team,nation:w.nation,second:s,third:t,watched:a.watched}}).sort((a,b)=>a.watched-b.watched)}
  // rounds of this season with a place among the first three
  podiums(uid){this.flush();const e=this.E[uid];return e?e.pos.map((pos,i)=>({pos,round:i+1,place:TRACKS[this.trackAt(e.league,i)].place})).filter(x=>x.pos<=3):[]}
  // penalties of one driver this season, grouped: {count,seconds,by:[{code,reason,count,seconds}],rounds:[...]}
  offences(uid){this.flush();const e=this.E[uid],B={};if(!e)return null;for(const p of e.pens){const b=B[p.code]||(B[p.code]={code:p.code,reason:reasonText(p.code),count:0,seconds:0});b.count++;b.seconds+=p.seconds}return{count:e.pens.length,seconds:sum(e.pens.map(p=>p.seconds)),by:Object.values(B).sort((a,b)=>b.count-a.count||b.seconds-a.seconds),rounds:e.pens}}
  // short list of every round this season, newest first, and the seasons before. Notes: report(uid, round)
  history(uid){this.flush();const e=this.E[uid];return e?{rounds:e.pos.map((pos,i)=>({round:i+1,track:this.trackAt(e.league,i),place:TRACKS[this.trackAt(e.league,i)].place,pos,points:e.pts[i],grade:e.grades[i],through:pos<=FINAL})).reverse(),seasons:this.S.past.filter(p=>p.all[uid]).map(p=>{const[l,pos,points,grade]=p.all[uid];return{season:p.season,league:LEAGUES[l].name,pos,points,grade,podiums:p.all[uid][4],wins:p.all[uid][5],champion:p.champs[LEAGUES[l].key]===uid}}).reverse()}:{rounds:[],seasons:[]}}
  // everyone this driver has a history with, strongest first
  relationships(uid,max=8){this.flush();const o=[],me=this.E[uid];if(!me)return o;for(const[k,v]of this.R){const[a,b]=k.split('|');if(a!==uid&&b!==uid)continue;const other=a===uid?b:a,e=this.E[other];if(!e)continue;const heat=Math.round(v.heat),respect=Math.round(v.resp);if(heat+respect<8&&!v.hist.some(h=>TELL[h[3]]>5))continue;
      o.push({uid:other,name:e.driver.first+' '+e.driver.last,league:e.league,leagueName:leagueName(e.league),here:e.league===me.league,heat,respect,met:v.met,label:bond(heat,respect,e.league===me.league&&e.team===me.team),history:v.hist.map(h=>({season:h[0],round:h[1],series:leagueName(h[2]),rung:LEAGUES.find(l=>l.key===h[2])?.rung,key:h[3],what:Cap(this.told(k,h))})).reverse()})}
    return o.sort((a,b)=>b.heat+b.respect*.8-a.heat-a.respect*.8||(a.uid<b.uid?-1:1)).slice(0,max)}
  // for race.js: {'uidA|uidB':{heat,respect}} with uidA<uidB, see pairKey(). Only pairs with a history.
  relations(ids){this.flush();const o={},h=new Set(ids.map(x=>x&&x.uid||x));for(const[k,v]of this.R){const i=k.indexOf('|');if(!h.has(k.slice(0,i))||!h.has(k.slice(i+1)))continue;const heat=Math.round(v.heat),respect=Math.round(v.resp);if(heat+respect>=3)o[k]={heat,respect}}return o}
}
installResume(Career.prototype,{LEAGUES,RUNGS,NATIONS,TELL,TOLD,bond,pairs,facts});installCars(Career.prototype);installSeat(Career.prototype);installSteps(Career.prototype);installPaint(Career.prototype);installFactory(Career.prototype,{MAKERS,PAINT,CIRCUIT});
