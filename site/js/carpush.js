// The two helps of the stronger classes. GP Prospect: a flap in the rear wing that opens on marked straights. Regional: a button for a little more engine, a limited number of times.
// Rules of the flap (js/council.js calls them the authority's): dry road, from the third lap on, not under yellow, less than a second behind the car ahead at the line before the zone; in qualifying it is free in the zones. It closes at the first touch of the brake.
// Rules of the button: ten presses of at most fifteen seconds in a race, not in the first lap, none in qualifying.
import {track as T} from './track.js';import {LINES} from './physics.js';import {CS} from './carclass.js';
const N=T.N,L=T.L,DS=T.ds,K=LINES[1].K,mod=i=>(i%N+N)%N;
// marked straights: [detection line, opening line, end], metres along the lap; the three longest that are worth it
export const ZONES=(()=>{if(!CS.drs)return[];const run=[],ok=i=>Math.abs(K[mod(i)])<.0021;let s=0;while(s<N&&ok(s))s++;if(s===N)s=0;for(let i=s;i<s+N;i++){if(!ok(i))continue;let j=i;while(j<s+N&&ok(j+1))j++;const len=(j-i)*DS;if(len>(CS.dlf?300:430))run.push([i*DS,len]);i=j}
  return run.sort((a,b)=>b[1]-a[1]).slice(0,CS.dlf?6:3).map(([a,len])=>[((a-25)%L+L)%L,(a+Math.min(CS.dlf?60:110,len*.16))%L,(a+len)%L,len]).sort((a,b)=>a[1]-b[1])})();
export const PRESSES=10,HOLD=15;
const inside=(s,a,b)=>((s-a)%L+L)%L<((b-a)%L+L)%L;
export function helps(ADT){return{
  flap(k,A,ag,br,corner,yel){const b=k.b,s=((b.dist%L)+L)%L,v=b.vf;let want=0;
    if((this.wet<.15||CS.dlf)&&!yel&&!k.out&&k.errT<=0)for(let i=0;i<ZONES.length;i++){const z=ZONES[i];
      if(inside(s,z[0],z[0]+40)){if(k.armD!==i){k.armD=i;k.armZ=i;k.arm=CS.dlf?(this.qs?k.stage==='fly'?1:0:!this.live&&!k.fin&&!this.lap0?1:0):this.qs?k.stage==='fly'?1:0:!this.live&&!k.fin&&k.lap>=2&&A&&!A.out&&ag/Math.max(20,v)<1.0?1:0}}else if(k.armD===i)k.armD=-1;
      if(k.arm&&k.armZ===i&&inside(s,z[1],z[2])&&br<=.02&&(k.flapOn||br<=0&&corner<.5&&v>30)){want=1;if(br>0)k.arm=0}else if(k.flapOn&&k.armZ===i)k.arm=0}
    if(want&&!(k.flapOn)){k.flapOn=1;this.ev('flap',k.id)}else if(!want)k.flapOn=0;b.drs+=((want?this.wet<.15?1:.4:0)-b.drs)*Math.min(1,ADT/(want?.09:.05));if(!want&&b.drs<.02)b.drs=0},
  button(k,A,ag,B,bg,th,yel){const b=k.b;if(k.pushes===undefined){k.pushes=PRESSES;k.pushOn=0;k.pushRest=0}k.pushRest-=ADT;
    const race=!this.live&&!k.fin&&!k.out&&k.lap>=1&&this.t>20&&!yel;
    if(k.pushOn>0){k.pushOn-=ADT;if(!race||k.brkT>.4||k.pushOn<=0){k.pushOn=0;k.pushRest=2.5}}
    else if(race&&k.pushes>0&&k.pushRest<=0&&th>.98&&b.vf>28){const left=Math.max(1,this.end-k.lap),spare=k.pushes/left,near=k.ph===1||k.run&&ag<b.vf*.35,def=B&&bg<b.vf*.28&&B.b.vf>b.vf-1,last=left<=2;
      if((near||def)&&(spare>.6||k.pushes>3||last)&&this.zoneRoom(k)>170){k.pushes--;k.pushOn=HOLD;k.brkT=0;this.ev('boost',k.id,null,{left:k.pushes,kind:near?'attack':'defend'})}}
    k.brkT=b.brkC>.05?(k.brkT||0)+ADT:0;b.boost+=((k.pushOn>0?1:0)-b.boost)*Math.min(1,ADT/.12)},
  zoneRoom(k){return this.W.zn[k.b.fi]}
}}
