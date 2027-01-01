// Tyre stops of the GP Challenger feature race. Every driver has to use both dry compounds (js/tyres.js, PAIR), so everybody comes in once: not before six laps are done and not on the last lap.
// The rules follow the published ones of the class below Grand Prix: six people work on the car, nobody warms tyres beforehand, whoever has used only one compound at the flag is out of the result; in the rain the duty falls away.
// Pure logic on the race's own clock. The lane, the box and the calls belong to js/pitstop.js; js/pitcrew.js draws the people from k.stop.
// k.plan {first, to, lap, done}; k.stop.why==='tyres' with stop.len, stop.slow (corner that sticks: 0..3 or -1) and stop.at (seconds at which each corner is done)
import {CK} from './carclass.js';import {PAIR,CMP,fit,STINT} from './tyres.js';import {track as T} from './track.js';import {PIT} from './surface.js';
const L=T.L,cl=(x,a,b)=>x<a?a:x>b?b:x,hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;return(Math.imul(h,2246822507)>>>0)/4294967296};
const GP=CK==='gp';
export const FIRST=6,STOPS=!!PAIR;                                     // laps that have to be done before the stop counts
export const tyreName=c=>c==='W'?'Wet':CMP[c]?CMP[c].name[0].toUpperCase()+CMP[c].name.slice(1):'';
export const tyreStops=({rng})=>({
  // the compound a car starts on. Softs give a better start and early laps, hards a longer first stint and fresh softs for the finish: about three in five start on the option, further back it is an even bet
  firstTyre(id,p,n){if(!PAIR)return undefined;if(this.live)return GP?'S':PAIR[1];if(GP){if(!this.duty)return'M';const A=this.gpPlan(id,p,n);(this.plan0||(this.plan0=new Map())).set(id,A);return A[0][0]}if(!this.duty)return PAIR[0];const u=hash(this.seed+'/'+id+'/strategy');return u<.70-.28*p/n?PAIR[1]:PAIR[0]},
  // once, before the start: every pit wall writes down its plan
  plans(){this.plan0=null;this.duty=STOPS&&!this.live&&!!this.stops&&this.wet<.5&&this.end>FIRST+3;this.Rt=rng(this.seed*3571+41)},
  // Grand Prix cars bring three dry compounds and two different ones must be used. What each lasts follows from its wear (CMP): a soft about 19 laps, a medium 26, a hard 35 where STINT is 26.
  // The wall adds up the pace each compound gives, the time lost to wear and about 21 seconds a stop, and picks among the best plans; places further back gamble more. Returns [[compound, laps], ...]
  gpPlan(id,p,n){const e=this.end,u=i=>hash(this.seed+'/'+id+'/gp'+i),out=[],life=c=>STINT/CMP[c].wear,all=[['M','H'],['H','M'],['S','H'],['H','S'],['S','M'],['M','S'],['S','M','H'],['M','H','S'],['S','H','M'],['M','H','M'],['S','H','S'],['M','S','M'],['M','M','H'],['S','M','M'],['M','S','S']];
    all.forEach((A,i)=>{const T=A.reduce((a,c)=>a+life(c),0),r=e/T;let c=(A.length-1)*21;for(const x of A){const l=life(x)*r;c+=-l*(CMP[x].mu-1)*45+l*1.5*r*.5+(r>1?(r-1)**2*l*9:0)}out.push([c+(A[0]==='S'?-1.5:A[0]==='H'?2.5:0)*(1-p/n*.7)+u(i)*(5+9*p/n),A.map(x=>[x,life(x)*r])])});return out.sort((a,b)=>a[0]-b[0])[0][1]},
  planOf(k){if(!this.duty)return;const R=this.Rt;if(GP){let l=0;const W=this.plan0.get(k.id);k.plan={first:k.ty.key,list:W.slice(0,-1).map(([,n],i)=>{l+=n;return{to:W[i+1][0],lap:Math.max(2,Math.round(l+(R()-.5)*3))}}),n:0,ok:false,done:false};Object.assign(k.plan,k.plan.list[0]);k.crew=cl(.5+(hash((k.drv.team?.name||k.drv.team||k.id)+'/crew')-.5)*.9,0,1);return}
    const opt=k.ty.key===PAIR[1],e=this.end;k.plan={first:k.ty.key,to:opt?PAIR[0]:PAIR[1],lap:Math.round(opt?Math.max(FIRST,e*.30)+R()*e*.17:cl(e*(.55+R()*.18),FIRST+2,e-2)),done:false};
    k.crew=cl(.5+(hash((k.drv.team?.name||k.drv.team||k.id)+'/crew')-.5)*.9,0,1)},
  // every tick of the scoring: is this the lap?
  wallCalls(){if(!this.duty)return;const ld=this.order[0],end=this.limit&&ld?.lap>2?Math.min(this.end,ld.lap+Math.floor((this.limit-this.t)/Math.max(40,ld.race.avgLap))+1):this.end;for(const k of this.karts){const P=k.plan;if(!P||P.done||k.out||k.fin||k.rail||P.asked===k.lap||k.calls.some(c=>c.why==='tyres'))continue;const s=((k.b.dist%L)+L)%L;if(k.lap<(GP?1:FIRST)||s<L*.42||s>L*.62)continue;P.asked=k.lap;
      const left=this.end-k.lap;if(left<=0)continue;const R=this.Rt,must=!(GP&&P.ok)&&end-k.lap<=(end<this.end?2:1),worn=k.ty.worn;if(GP&&P.ok&&left<4&&worn<.8)continue;const cheap=this.sc&&/wait|out/.test(this.sc.phase)&&left>2&&(k.lap>=P.lap-Math.max(4,end*.3)||worn>.4)&&R()<.86;let go=must||k.lap>=P.lap||worn>.66||cheap,why=must?'last':k.lap>=P.lap?'plan':cheap?'safety':'worn';
      if(!go){const i=k.pos-1,A=this.order[i-1],B=this.order[i+1];
        if(A&&!A.rail&&k.lap>=P.lap-2&&k.gapAhead>0&&k.gapAhead<1.4&&R()<.34){go=true;why='undercut'}
        else if(B&&B.plan?.done&&B.lastPit>=k.lap-1&&k.lap>=P.lap-3&&R()<.42){go=true;why='cover'}}
      const mate=this.karts.find(o=>o!==k&&o.bay2===k.bay2);if(go&&!must&&mate&&!mate.out&&(mate.rail==='thru'||mate.calls.some(c=>c.why==='tyres')&&Math.abs(mate.b.dist-k.b.dist)<900)){P.lap=k.lap+1;continue}
      if(go){const c={why:'tyres',to:P.to,t:this.t,lap:k.lap,reason:why};if(must)k.calls.unshift(c);else k.calls.push(c);P.lap=k.lap;this.ev('call',k.id,null,{why:'tyres',to:P.to,reason:why})}}},
  // the car is in the lane: how long will it stand? Six people, four wheels; now and then a nut does not want to come off
  tyreWork(k,S,w){const R=this.Rt,q=k.crew??.5,at=[0,1,2,3].map(()=>GP?1.62-.3*q+R()*.42+(1-q)*R()*.35:2.55-.55*q+R()*.75+(1-q)*R()*.6),u=R();S.slow=-1;if(u<.055+.05*(1-q)){S.slow=R()*4|0;at[S.slow]+=2.4+R()*(u<.016?9:3.6)}S.corner=at;S.to=w.to;S.from=k.ty.key;S.len=Math.max(S.why==='tyres'?0:S.len,Math.max(...at)+(GP?.55:.85))},
  newTyres(k){const S=k.stop;if(!S||!S.to)return;const D=k.dmg;if(Math.max(...D.punc)){for(const a of[D.punc,D.leak,D.shred])a.fill(0);this.fix(k)}k.oldTy=k.ty;fit(k,{wet:this.wet,care:k.careT,cmp:S.to});k.ty.lap0=k.lap;if(k.plan){const P=k.plan;if(P.list){P.ok=P.ok||S.to!==S.from;P.n++;const x=P.list[P.n];if(x)Object.assign(P,x);else P.done=true}else P.done=true}k.lastPit=k.lap;(k.used||(k.used=[])).push([S.from,S.to,k.lap]);k.joinT=this.t},
  boxOf(k){return PIT.box(k.bay2)}
});
