// Tyres of the National car: four of them, each with its own heat and wear. No blankets in this class, so every session starts on cold rubber.
// physics.js adds up what each contact patch turns into heat (b.te, joules: force times sliding speed) and reads the grip factor back (b.tg).
// One dry compound that lasts the race: wear costs tenths, not seconds, but a driver who slides, locks up or sits in dirty air pays at the end.
import {H} from './physics.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x;
export const AIR=24,LOW=74,HIGH=102;              // degrees: outside air, and the window in which the core works
const CS=1500,CC=5200,H1=120,KS=.8;             // J/K of the skin and of the core, W/K between them, share of the friction heat that stays in the tyre
// rain tyres work 44 degrees cooler: low is shifted by that
export const RAIN=44,grip=(T,w,sh=0)=>{T+=sh;const c=T<LOW?.0016*(LOW-T)+.0000085*(LOW-T)**2:0,h=T>HIGH?.0018*(T-HIGH):0;return Math.max(.72,1-c-h-(.045*w+(w>.65?.16*(w-.65):0)))};
export function fit(k,{wet=0,care=0,track=30,warm=0}={}){k.ty={S:[AIR,AIR,AIR,AIR].map(x=>x+4+warm),C:[AIR,AIR,AIR,AIR].map(x=>x+4+warm),w:[0,0,0,0],flat:0,sh:RAIN*wet,hands:cl(1.02-.22*care,.8,1.25),track:track-10*wet};k.b.te.fill(0);read(k)}
const read=k=>{const t=k.ty,g=k.b.tg;for(let i=0;i<4;i++)g[i]=grip(.35*t.S[i]+.65*t.C[i],t.w[i],t.sh);t.f=(g[0]+g[1])/2;t.r=(g[2]+g[3])/2;t.worn=(t.w[0]+t.w[1]+t.w[2]+t.w[3])/4;t.temp=(t.C[0]+t.C[1]+t.C[2]+t.C[3])/4};
// dt seconds of life: v speed, dist metres of the race one set has to last, wet 0..1
export function live(k,dt,v,dist,wet){const t=k.ty,e=k.b.te,hs=14+.45*v+wet*70,rate=WEAR*t.hands/dist;
  for(let i=0;i<4;i++){const P=Math.min(e[i]/dt,160000)*KS*t.hands;e[i]=0;const f=H1*(t.S[i]-t.C[i]),roll=k.b.fz[i]*v*.0042;                           // roll: the rubber warms itself by bending
    t.S[i]+=(P-f-hs*(t.S[i]-(AIR+t.track)/2))/CS*dt;t.C[i]+=(f+roll-(4+.12*v+wet*12)*(t.C[i]-AIR))/CC*dt;t.S[i]=cl(t.S[i],10,190);
    const hot=1+Math.max(0,t.S[i]-118)*.02+Math.max(0,60-t.S[i])*.004;t.w[i]=Math.min(1,t.w[i]+P*dt*rate*hot*(1-.6*wet))}
  read(k)}
export const WEAR=.0092;                          // share of the tread per joule and metre of race distance: an average driver ends a race with about 40 % gone
