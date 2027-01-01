// Tyres of the National car: four of them, each with its own heat and wear. No blankets in this class, so every session starts on cold rubber.
// physics.js adds up what each contact patch turns into heat (b.te, joules: force times sliding speed) and reads the grip factor back (b.tg).
// One dry compound that lasts the race: wear costs tenths, not seconds, but a driver who slides, locks up or sits in dirty air pays at the end.
import {current} from './tracks.js';import {CK,CS as CAR_} from './carclass.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x;
export const TY=CAR_.ty,AIR=24,LOW=TY.low,HIGH=TY.high;              // degrees: outside air, and the window in which the core works
const CS=TY.cs*(globalThis.CSK??.72),CC=TY.cc*(globalThis.CCK??.35),H1=TY.h1,KS=TY.ks;             // J/K of the skin and of the core, W/K between them, share of the friction heat that stays in the tyre
// rain tyres work 44 degrees cooler: low is shifted by that
export const RAIN=44,grip=(T,w,sh=0)=>{T+=sh;const c=T<LOW?TY.cold*(LOW-T)+TY.bow*(LOW-T)**2:0,h=T>HIGH?TY.hot*(T-HIGH):0;return Math.max(.72,1-c-h-(TY.fade*w+(w>TY.knee?TY.cliff*(w-TY.knee):0)))};
// GP Prospect brings three dry compounds and the authority names one for a weekend: hard for long fast corners, soft for slow ones. grip, wear, degrees by which the window moves, how slowly it warms (softs are ready after one or two laps, on cool or slow tracks after up to three; test/cars2/warm.mjs)
export const CMP={H:{name:'hard',ring:'#e8e8e6',mu:.992,wear:.74,win:5,slow:1.25},M:{name:'medium',ring:'#f2c619',mu:1,wear:1,win:0,slow:1.05},S:{name:'soft',ring:'#d6202b',mu:1.009,wear:1.38,win:-6,slow:.92}};
export const compoundFor=place=>CK!=='pro'?null:({kingsmere:'H',auerwald:'M',serraalta:'S',sakurano:'S',castelnuovo:'H',redmesa:'H',vernier:'M',montefiore:'M',dunmarrow:'H',ceniza:'H',coolara:'H'})[place]||'HMS'[[...String(place)].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%3];
// GP Challenger brings two dry compounds to every weekend, the prime (harder) and the option (softer). The feature race asks for both; a driver starts on one and changes to the other (js/tyrestop.js)
export const PAIR=CK!=='cha'&&CK!=='gp'?null:({kingsmere:'HS',auerwald:'MS',serraalta:'MS',sakurano:'HS',castelnuovo:'HS',qasrmarin:'MS'})[current.id]||'MS',STINT=CK==='gp'?{auerwald:27,sakurano:24,serraalta:29}[current.id]||26:{auerwald:24.5,sakurano:20,serraalta:26}[current.id]||23;   // STINT: laps that a set is made for, whatever the length of the race
export const TODAY=PAIR?CMP[PAIR[0]]:CMP[compoundFor(current.id)]||CMP.M;
export function fit(k,{wet=0,care=0,track=30,warm=0,cmp}={}){const c=cmp?CMP[cmp]:TODAY;if(TY.heat&&wet<.5)warm=Math.max(warm,TY.heat-AIR-4);k.ty={c,key:wet>.5?'W':cmp||PAIR?.[0],laps:0,S:[AIR,AIR,AIR,AIR].map(x=>x+4+warm),C:[AIR,AIR,AIR,AIR].map(x=>x+4+warm),w:[0,0,0,0],flat:0,sh:RAIN*wet-c.win*(1-wet),hands:cl(1.02-.22*care,.8,1.25),track:track-10*wet};k.b.te.fill(0);read(k)}
const read=k=>{const t=k.ty,g=k.b.tg;for(let i=0;i<4;i++)g[i]=(t.sh>20?1:t.c.mu)*grip(.35*t.S[i]+.65*t.C[i],t.w[i],t.sh);t.f=(g[0]+g[1])/2;t.r=(g[2]+g[3])/2;t.worn=(t.w[0]+t.w[1]+t.w[2]+t.w[3])/4;t.temp=(t.C[0]+t.C[1]+t.C[2]+t.C[3])/4};
// heat: Grand Prix slicks come out of electric blankets at 70 degrees. No other class may use them, and rain tyres are never heated
// dt seconds of life: v speed, dist metres of the race one set has to last, wet 0..1
// how much air cools the tyres: teams choose pressures and brake ducts for each circuit, so that the medium settles in the middle of its window after four or five laps. Found with test/cars2/cal.mjs; dry only
const DUCT=globalThis.DUCT??({nat:{kingsmere:.78,auerwald:.99,serraalta:.77,sakurano:.53,castelnuovo:.91,redmesa:.736,vernier:.815,montefiore:.8,dunmarrow:.773,ceniza:.899,coolara:.849},reg:{kingsmere:.74,auerwald:.95,serraalta:.71,sakurano:.5,castelnuovo:.9,redmesa:.718,vernier:.806,montefiore:.775,dunmarrow:.772,ceniza:.869,coolara:.829},pro:{kingsmere:.63,auerwald:.87,serraalta:.69,sakurano:.52,castelnuovo:.74,redmesa:.638,vernier:.729,montefiore:.71,dunmarrow:.711,ceniza:.824,coolara:.719},cha:{valmont:.869,coolara:.768,ceniza:.88,kingsmere:.68,auerwald:.89,serraalta:.63,sakurano:.52,castelnuovo:.84,qasrmarin:.876},gp:{valmont:.73,coolara:.72,ceniza:.83,qasrmarin:.78,castelnuovo:.95}}[CK]||{})[current.id]??(CK==='gp'?.95:.75);
export function live(k,dt,v,dist,wet){const t=k.ty,e=k.b.te,air=(TY.cool||1)*(1+(DUCT-1)*(1-wet)),hs=(14+.45*v)*air+wet*70,rate=TY.wear*t.c.wear*t.hands/dist;
  for(let i=0;i<4;i++){const P=Math.min(e[i]/dt,160000)*KS*t.hands;e[i]=0;const f=H1*(t.S[i]-t.C[i]),roll=k.b.fz[i]*v*.0042;                           // roll: the rubber warms itself by bending
    t.S[i]+=(P-f-hs*(t.S[i]-(AIR+t.track)/2))/CS*dt;t.C[i]+=(f+roll-((4+.12*v)*air+wet*12)*(t.C[i]-AIR))/(CC*(wet>.5?1:t.c.slow))*dt;t.S[i]=cl(t.S[i],10,190);
    const hot=1+Math.max(0,t.S[i]-118)*.02+Math.max(0,60-t.S[i])*.004;t.w[i]=Math.min(1,t.w[i]+P*dt*rate*hot*(1-.6*wet))}
  read(k)}
export const WEAR=TY.wear*TODAY.wear;                          // share of the tread per joule and metre of race distance: an average driver ends a race with about 40 % gone
