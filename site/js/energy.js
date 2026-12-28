// The electric half of a Grand Prix car. Rules of 2026: up to 350 kW on the rear axle, less above 290 km/h and nothing above 345; a driver within a second of the car ahead at the
// line keeps the full power up to 337 km/h on the next lap and may use half a megajoule more. The battery holds 4 MJ between full and empty; a lap may give back 7 MJ, under braking,
// from the engine while the throttle is only partly open, and, when that is not enough, at the end of a straight with the throttle still down. Pure numbers, no drawing. physics.js moves the energy, `manage` decides for the driver.
import {CS} from './carclass.js';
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
    const quick=this.qs&&k.stage==='fly',slow=k.fin||k.stage==='out'||k.stage==='in'||k.stage==='cool'||this.lap0,full=e.soc/CAP,push=!this.live&&(k.ph>0||k.run||B&&bg<v*.3&&B.b.vf>v-1);
    let cut=this.W.cut;if(quick)cut=60+44*Math.max(0,full-.9*(1-lapPos)*.75+.12);else cut+=(full-.52)*(full<.52?46:26)+(push?9:0)+(e.over&&(push||A&&ag<v*1.1)?14:0)+(k.att?4:-4)*(k.lap>=1?1:0);   // an attack is paid with energy saved in the laps before
    let u=slow?0:cl((cut-v)/3,0,1);if(v<12||br>.02||full<.03)u=0;
    if(!slow&&!quick&&u===0&&th>.98&&v>55&&full<(push?.10:.30)&&e.back<LAPMAX)u=-1;if(slow&&th>.5&&v>30&&full<.98)u=-.6;                         // charge on the straight
    e.use+=(u-e.use)*Math.min(1,ADT/.12)}
}}
