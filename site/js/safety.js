// The safety car (cars only). It waits at the pit exit, joins just ahead of the leader, collects the field, and leaves again at the end of a lap when the road is clear.
// While it is out nobody passes, everybody keeps to the lap time given to them and drives up to the queue. The leader then sets the pace alone and picks the moment to go;
// passing is allowed again from the line. After the rules of the real junior and Grand Prix series, much shortened.
//   race.sc: null, or {phase:'wait' on its way out | 'out' | 'in' lights off, back at the end of this lap | 'free' the leader has the field | 'go', dist, d, v, x,y,z,h,pitch, lamp, roll}
import {track as T,HALF} from './track.js';import {PIT} from './surface.js';import {LINES,H} from './physics.js';import {CS} from './carclass.js';import {LEN} from './carbrain.js';
const L=T.L,cl=(x,a,b)=>x<a?a:x>b?b:x,mod=x=>((x%L)+L)%L,N=T.N,DS=T.ds,at=(a,s)=>{const f=mod(s)/DS,i=Math.floor(f)%N,t=f-Math.floor(f);return a[i]+(a[(i+1)%N]-a[i])*t},E1=LINES[1].E,K1=LINES[1].K,near=d=>d-L*Math.round(d/L);
const sm=x=>{x=cl(x,0,1);return x*x*(3-2*x)},PL=PIT.thruL?PIT.thruL-93:0,LAT=6.7,outLat=l=>LAT*sm((PIT.thruL-l-34)/52),homeLat=l=>LAT*sm((l-PL+50)/44),PAR={nat:[.50,.36],reg:[.46,.36],pro:[.42,.38],cha:[.40,.42],gp:[.34,.42]}[CS.key]||[.4,.4]; // how often a car beside the road brings it out; share of race speed it drives
const TOP=CS.key==='gp'||CS.key==='cha'?56:48;
export const safety=({ADT,STEP})=>({
  // once a tick of the scoring
  scTick(dt){if(this.live||this.scOff||this.state!=='race'&&!this.sc)return;const S=this.sc,ld=this.order[0];if(!this.R9){let s=(this.seed*9301+49297)|0;this.R9=()=>((s=(s*16807)%2147483647)&2147483647)/2147483647;this.R9();this.scN=0;this.scAt=-1e9;this.scSaw=new Set(this.scPre||[])}
    if(!S){if(this.t<14)return;for(const k of this.recs){if(this.scSaw.has(k.id))continue;const r=k.rec;if(!r||r.age<1.5&&this.t-(k.scT??=this.t)<2.5)continue;this.scSaw.add(k.id);const many=this.recs.filter(o=>o.rec&&o.rec.work!=='done').length,road=k.solid||Math.abs(k.b.d)<HALF+2.5;
        const p=this.end-ld.lap<3||ld.fin||this.scN>2||this.t-this.scAt<1.6*this.RT/Math.max(1,this.end)?0:road||many>1?1:PAR[0];if(this.R9()<p){this.scCall(k);break}}
      if(this.scAsk&&!this.sc){this.scAsk=0;this.scCall(null)}return}
    S.age+=dt;const lead=S.phase==='wait'?ld:null,run=this.karts.filter(k=>!k.rail&&!k.out&&!k.park&&!k.fin);
    if(S.phase==='wait'){S.x0??=1;S.lamp=1;
      if(!S.v&&!S.rolling){if(lead&&!lead.rail&&!lead.fin){const g=mod(PIT.join.s-lead.b.dist);if(g<1100){let t=0;for(let x=0;x<g;x+=10)t+=10/Math.max(9,.70*at(this.V,lead.b.dist+x));if(t>7.6&&t<10.7){S.rolling=1;S.go=lead.id}}}
        if(ld.fin||this.end-ld.lap<1){this.sc=null;this.ev('safetyoff',ld.id);return}}}
    else if(S.phase==='out'){if(!S.lap0)S.lap0=S.dist;const laps=(S.dist-S.lap0)/L,busy=this.recs.some(k=>k.rec&&k.rec.work!=='done'&&k.rec.phase!=='gone')||this.zones.length||this.haz.length,s=mod(S.dist);
      // is the queue closed up? every car within reach of the next one
      const Q=run.filter(k=>!(k.pitS===S)).map(k=>mod(S.dist-k.b.dist)).sort((a,b)=>a-b);let loose=0;for(let i=1;i<Q.length;i++)if(Q[i]-Q[i-1]>75)loose++;S.loose=loose;
      if(laps>.85&&(!busy&&(loose<2||laps>1.9)||laps>5)||this.end-ld.lap<1){if(s>L*.42&&s<L*.72){S.phase='in';S.lamp=0;this.ev('safetyin',ld.id)}}}
    if(S.phase==='free'||S.phase==='in'){S.front=null;let b=1e9;for(const k of run){const g=S.phase==='in'?mod(S.dist-k.b.dist):-1e3-near(k.b.dist-S.line);const w=S.phase==='in'?g:mod(S.line-k.b.dist);if(w<b){b=w;S.front=k}}}
    if(S.phase==='free'){const k=S.front,left=k?S.line-k.b.dist:0;if(!k||left<S.at||left<0){S.phase='go';S.t1=this.t;this.ev('restart',k?.id??ld.id);this.mood&&k&&this.mood(k,2)}}
    if(S.phase==='go'&&this.t-S.t1>4&&(run.every(k=>k.b.dist>=(k.scL??0))||this.t-S.t1>45)&&S.l>PL-1){this.sc=null;this.scAt=this.t;for(const k of this.karts)k.scL=undefined}},
  scCall(k){this.scN++;this.sc={phase:'wait',l:PL,lat:LAT,dist:0,d:0,v:0,age:0,lamp:1,roll:0,for:k?.id};for(const o of this.karts)if(o.ph)this.endMove(o,'lost');this.scPose();this.ev('safety',k?.id??this.order[0].id)},
  // it moves with the cars, every tick of the physics
  scMove(){const S=this.sc,dt=H;if(S.phase==='wait'){if(!S.rolling){this.scPose();return}const left=PIT.thruL-S.l;S.v=Math.min(S.v+5.2*dt,left>58?21:TOP);S.l+=S.v*dt;S.lat=outLat(S.l);S.dl=(outLat(S.l+.5)-outLat(S.l-.5));
        if(S.l>=PIT.thruL-.5){S.phase='out';const o=this.karts.find(k=>k.id===S.go)||this.order[0];S.dist=o.b.dist+mod(PIT.join.s-o.b.dist);S.d=PIT.join.d;this.ev('safetyon',o.id)}}
    else if(S.phase==='out'||S.phase==='in'){const s=S.dist,V=this.V,gl=mod(PIT.leave.s-s);let vt=Math.min(TOP,Math.min(at(V,s),at(V,s+S.v*.9)*1.05,at(V,s+S.v*1.8)*1.22)*(S.phase==='in'?.73:.50+PAR[1]*.35));
        for(const z of this.zones){const g=mod(z.s0-s+30);if(g<60||mod(s-z.s0)<z.len+20)vt=Math.min(vt,24)}
        if(S.phase==='out'){let g=1e9;for(const k of this.karts)if(!k.rail&&!k.out&&!k.park&&!k.fin)g=Math.min(g,mod(s-k.b.dist));if(g>170)vt*=.72}            // wait for the one behind
        const home=S.phase==='in'&&gl<500;if(home)vt=Math.min(vt,Math.sqrt(28*28+2*5*gl));S.v+=cl(vt-S.v,-6.5*dt,4.4*dt);S.dist+=S.v*dt;const td=home&&gl<230?PIT.leave.d:at(E1,s+S.v*.3);S.dd=(S.dd||0)+(cl((td-S.d)*1.1,-3.2,3.2)-(S.dd||0))*Math.min(1,dt*2.5);S.d+=S.dd*dt*cl(S.v/12,0,1);
        if(home&&(gl<=S.v*dt||gl>L-5)){S.phase='free';S.l=gl>L-5?0:Math.max(0,S.v*dt-gl);S.e=S.d-PIT.leave.d;S.home=1;S.line=Math.ceil(((this.scFront()?.b.dist??S.dist)+.5)/L)*L;const r=this.R9();S.at=50+r*r*.75*mod(S.line-(this.scFront()?.b.dist??S.dist));for(const k of this.karts)k.scL=Math.ceil((k.b.dist+.5)/L)*L}}
    if(S.home){const left=PL-S.l;S.v=S.l<0?S.v:Math.max(0,Math.min(S.v+3*dt,Math.max(16.6,S.v-6*dt),Math.sqrt(2*3*Math.max(0,left))));S.l=Math.min(PL,S.l+S.v*dt);S.e*=Math.exp(-S.v*dt/14);S.lat=homeLat(S.l)+S.e;S.dl=homeLat(S.l+.5)-homeLat(S.l-.5)-S.e/14}
    S.roll+=S.v*dt/.345;this.scPose()},
  scFront(){const S=this.sc;let b=1e9,f=null;for(const k of this.karts)if(!k.rail&&!k.out&&!k.park&&!k.fin){const g=mod(S.dist-k.b.dist);if(g<b){b=g;f=k}}return f},
  scPose(){const S=this.sc,o=S.o||(S.o={});S.px=S.x;S.py=S.y;S.pz=S.z;if(S.phase==='wait'||S.home){PIT.at(PIT.thru,S.l,o);const c=Math.cos(o.h),s=Math.sin(o.h);S.x=o.x+c*S.lat;S.z=o.z-s*S.lat;S.y=o.y+.022;S.h=o.h+Math.atan(S.dl||0);const p=PIT.at(PIT.thru,Math.min(PIT.thruL,S.l+2),S.o2||(S.o2={}));S.pitch=Math.atan2(p.y-o.y,2);S.bank=0;S.lane=1}
    else{T.pos(S.dist,S.d,o);const l=T.pos(S.dist,S.d+1,S.o2||(S.o2={}));S.x=o.x;S.y=o.y;S.z=o.z;S.h=o.h+Math.atan2(S.dd||0,Math.max(6,S.v));S.pitch=o.pitch;S.bank=l.y-o.y;S.lane=0}S.steer=at(K1,S.dist)},
  // does the driver have to stay behind here? k may be left out
  scHold(k){const S=this.sc;return!!S&&(S.phase!=='go'||!k||k.b.dist<(k.scL??0))},
  // the speed a driver may go. A: how far the queue ahead is, whoever leads it
  scPace(k,vt,vNow,v,me){const S=this.sc;if(!S||k.fin||k.out)return vt;const on=S.phase==='out'||S.phase==='in',go=S.phase==='go';
    let gap=1e9,vo=0,who=null;for(const o of this.karts){if(o===k||o.rail||o.park||o.out||o.fin&&S.phase!=='go'||o.spin>.25||o.b.vf<5&&o.wide)continue;const g=mod(o.b.dist-me);if(g<gap&&g<L*.6){gap=g;vo=o.b.vf;who=o}}
    if(on){const g=mod(S.dist-me);if(g<gap){gap=g;vo=S.v;who=S}}
    if(go){if(k.b.dist>=(k.scL??0))return vt;const g=gap-LEN,cap=who&&g<60?vo+cl((g-(3+.16*v))*.7,-6,9):1e9;return Math.min(vt,cap)}     // the leader has gone: after him, but nobody passes before the line
    let w=Math.min(vNow*(S.phase==='free'?.60:.76),S.phase==='free'?TOP*.86:TOP*1.32);
    if(who){const free=S.phase==='free',g=gap-LEN,des=(who===S?14:free?5:7)+v*(free?.20:.34)+3*this.wet;w=Math.min(w,g<150?Math.max(0,vo+(g>des?Math.sqrt(2*2.6*(g-des)+.4)-.6:cl((g-des)*.45,-9,0))):1e9)}
    if((S.phase==='free'||S.phase==='in')&&k===S.front){S.fv=(S.fv??v)+cl(Math.min(vNow*.56,TOP*.8)-(S.fv??v),-4*ADT,3*ADT);w=Math.min(w,S.fv)}
    if(w>=vt)return vt;return Math.max(w,vNow<14?Math.min(vt,8):5)},
  // warm tyres: from side to side on the straights
  scWeave(k,me,v){const S=this.sc;if(!S||S.phase==='go'||k.fin||v<14||v>62)return 0;const c=Math.max(Math.abs(at(K1,me)),Math.abs(at(K1,me+v)),Math.abs(at(K1,me+v*2))),f=cl((.006-c)/.004,0,1)*(1-.8*cl(this.wet*2,0,1));k.wv=(k.wv||0)+(f-(k.wv||0))*ADT*1.5;k.wph=(k.wph??k.i*2.1)+ADT*(1.7+.25*Math.sin(k.i*7));return k.wv*2.1*Math.sin(k.wph)}
});
// where it stands when nobody needs it: at the end of the pit lane, on the garage side
export const SCPARK=()=>{const o=PIT.at(PIT.thru,PL,{}),p=PIT.at(PIT.thru,PL-2,{});return{pitch:Math.atan2(o.y-p.y,2),x:o.x+Math.cos(o.h)*LAT,z:o.z-Math.sin(o.h)*LAT,y:o.y+.022,h:o.h}};
