// Tyre stops of the GP Challenger feature race. Every driver has to use both dry compounds (js/tyres.js, PAIR), so everybody comes in once: not before six laps are done and not on the last lap.
// The rules follow the published ones of the class below Grand Prix: six people work on the car, nobody warms tyres beforehand, whoever has used only one compound at the flag is out of the result; in the rain the duty falls away.
// Pure logic on the race's own clock. The lane, the box and the calls belong to js/pitstop.js; js/pitcrew.js draws the people from k.stop.
// k.plan {first, to, lap, done}; k.stop.why==='tyres' with stop.len, stop.slow (corner that sticks: 0..3 or -1) and stop.at (seconds at which each corner is done)
import {CK} from './carclass.js';import {PAIR,CMP,fit} from './tyres.js';import {track as T} from './track.js';import {PIT} from './surface.js';
const L=T.L,cl=(x,a,b)=>x<a?a:x>b?b:x,hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;return(Math.imul(h,2246822507)>>>0)/4294967296};
export const FIRST=6,STOPS=!!PAIR;                                     // laps that have to be done before the stop counts
export const tyreName=c=>c==='W'?'Wet':CMP[c]?CMP[c].name[0].toUpperCase()+CMP[c].name.slice(1):'';
export const tyreStops=({rng})=>({
  // the compound a car starts on. Softs give a better start and early laps, hards a longer first stint and fresh softs for the finish: about three in five start on the option, further back it is an even bet
  firstTyre(id,p,n){if(!PAIR)return undefined;if(this.live)return PAIR[1];if(!this.duty)return PAIR[0];const u=hash(this.seed+'/'+id+'/strategy');return u<.70-.28*p/n?PAIR[1]:PAIR[0]},
  // once, before the start: every pit wall writes down its plan
  plans(){this.duty=STOPS&&!this.live&&!!this.stops&&this.wet<.5&&this.end>FIRST+3;this.Rt=rng(this.seed*3571+41)},
  planOf(k){if(!this.duty)return;const R=this.Rt,opt=k.ty.key===PAIR[1],e=this.end;k.plan={first:k.ty.key,to:opt?PAIR[0]:PAIR[1],lap:Math.round(opt?Math.max(FIRST,e*.30)+R()*e*.17:cl(e*(.55+R()*.18),FIRST+2,e-2)),done:false};
    k.crew=cl(.5+(hash((k.drv.team?.name||k.drv.team||k.id)+'/crew')-.5)*.9,0,1)},
  // every tick of the scoring: is this the lap?
  wallCalls(){if(!this.duty)return;const ld=this.order[0],end=this.limit&&ld?.lap>2?Math.min(this.end,ld.lap+Math.floor((this.limit-this.t)/Math.max(40,ld.race.avgLap))+1):this.end;for(const k of this.karts){const P=k.plan;if(!P||P.done||k.out||k.fin||k.rail||P.asked===k.lap||k.calls.some(c=>c.why==='tyres'))continue;const s=((k.b.dist%L)+L)%L;if(k.lap<FIRST||s<L*.42||s>L*.62)continue;P.asked=k.lap;
      const left=this.end-k.lap;if(left<=0)continue;const R=this.Rt,must=end-k.lap<=(end<this.end?2:1),worn=k.ty.worn;let go=must||k.lap>=P.lap||worn>.66,why=must?'last':k.lap>=P.lap?'plan':'worn';
      if(!go){const i=k.pos-1,A=this.order[i-1],B=this.order[i+1];
        if(A&&!A.rail&&k.lap>=P.lap-2&&k.gapAhead>0&&k.gapAhead<1.4&&R()<.34){go=true;why='undercut'}
        else if(B&&B.plan?.done&&B.lastPit>=k.lap-1&&k.lap>=P.lap-3&&R()<.42){go=true;why='cover'}}
      const mate=this.karts.find(o=>o!==k&&o.bay2===k.bay2);if(go&&!must&&mate&&!mate.out&&(mate.rail==='thru'||mate.calls.some(c=>c.why==='tyres')&&Math.abs(mate.b.dist-k.b.dist)<900)){P.lap=k.lap+1;continue}
      if(go){const c={why:'tyres',to:P.to,t:this.t,lap:k.lap,reason:why};if(must)k.calls.unshift(c);else k.calls.push(c);P.lap=k.lap;this.ev('call',k.id,null,{why:'tyres',to:P.to,reason:why})}}},
  // the car is in the lane: how long will it stand? Six people, four wheels; now and then a nut does not want to come off
  tyreWork(k,S,w){const R=this.Rt,q=k.crew??.5,at=[0,1,2,3].map(()=>2.55-.55*q+R()*.75+(1-q)*R()*.6),u=R();S.slow=-1;if(u<.055+.05*(1-q)){S.slow=R()*4|0;at[S.slow]+=2.4+R()*(u<.016?9:3.6)}S.corner=at;S.to=w.to;S.from=k.ty.key;S.len=Math.max(S.why==='tyres'?0:S.len,Math.max(...at)+.85)},
  newTyres(k){const S=k.stop;if(!S||!S.to)return;k.oldTy=k.ty;fit(k,{wet:this.wet,care:k.careT,cmp:S.to});k.ty.lap0=k.lap;if(k.plan)k.plan.done=true;k.lastPit=k.lap;(k.used||(k.used=[])).push([S.from,S.to,k.lap]);k.joinT=this.t},
  boxOf(k){return PIT.box(k.bay2)}
});
