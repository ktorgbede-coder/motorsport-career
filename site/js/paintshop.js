// The helmet a driver of the agency wears: what is on offer this season, what was chosen, what it cost. Designs and drawing are in helmets.js.
// Everybody else wears what helmets.js decides from who they are. Installed on Career by career.js; saved as S.hl[uid] = [key, season, round].
import {designOf,offers,STUDIOS,OWNSAY,coreOf} from './helmets.js';import {EVENTS,SHARE,PRICE,occasion} from './specials.js';
import {TRACKS} from './tracks.js';import {CARTOUR} from './carday.js';import {outline,ROUNDS} from './career.js';import {natPlace,formPlace,placeOf} from './authority.js';
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return h>>>0};
// the line of a circuit as points between -1 and 1, for painting
const MAPS={};function mapOf(id){if(MAPS[id])return MAPS[id];const P=[];let q=null;for(const m of outline(id).d.matchAll(/([MLA])([^MLAZ]+)/g)){const n=m[2].trim().split(/[ ,]+/).map(Number);if(m[1]!=='A'){P.push(q=[n[0],n[1]]);continue}
    const R=n[0],w=n[4],e=[n[5],n[6]],dx=e[0]-q[0],dy=e[1]-q[1],l=Math.hypot(dx,dy)||1e-6,h=Math.sqrt(Math.max(0,R*R-l*l/4)),k=w?1:-1,c=[(q[0]+e[0])/2-dy/l*h*k,(q[1]+e[1])/2+dx/l*h*k],a=Math.atan2(q[1]-c[1],q[0]-c[0]);let t=Math.atan2(e[1]-c[1],e[0]-c[0])-a;while(t*k<0)t+=k*2*Math.PI;for(let i=1;i<=5;i++)P.push([c[0]+R*Math.cos(a+t*i/5),c[1]+R*Math.sin(a+t*i/5)]);q=e}
  const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),z=Math.max(x1-x0,(y1-y0)*1.2)/2;return MAPS[id]=P.map(([x,y])=>[+((x-(x0+x1)/2)/z).toFixed(3),+(-(y-(y0+y1)/2)/z).toFixed(3)])}
const M={
  helm(uid){return this.S.hl?.[uid]?.[0]},
  // a driver as the paint shop sees them, in karts or in cars
  helmHead(uid){const e=this.E[uid];if(e)return this.racer(e);const d=this.wc.S.d[uid];return d?this.dressUp(uid,d,this.carRacer(uid,d,{n:new Set(),c:new Set()})):null},
  helmets(uid){let d=this.helmHead(uid);if(!d)return null;const one=d.one?{...designOf(d),name:EVENTS[d.one.k].name}:null;d={...d,one:null};const now=designOf(d),own=[0,1,2].map(i=>({key:'own:'+i,studio:null,name:['The first drawing','Colours swapped','Big race number'][i],text:OWNSAY[i](coreOf(d).motif),price:120})),L=[...own,...offers({...d,gear:{...d.gear,level:Math.min(6,(d.gear?.level||0)+1)}},this.S.season).filter(o=>o.studio)].filter(o=>o.key!==now.key),cash=this.ag.S?.money||0;return{driver:d,one,now:{...now,name:now.studio?STUDIOS[now.studio].name:'Own drawing'},list:L.map(o=>({...o,design:designOf({...d,helm:o.key}),ok:o.price<=cash}))}},
  // ---- helmets for one weekend (specials.js)
  placeAt(d,r){return d.k==='nat'?natPlace(d.g,r,this.S.season):formPlace(this.S.seed,d.k,d.g,r,this.S.season)},
  // the reason a driver has in a round of this season: {k, n, track}
  reason(uid,d,r=this.S.round){const id=CARTOUR[this.placeAt(d,r)],t=TRACKS[id],l=d.h.at(-1),starts=(d.cs||0)*ROUNDS+r+1,k=occasion({tier:d.k,nation:d.n,track:t?{id,nation:t.nation}:null,round:r,rounds:ROUNDS,starts,champion:!!l&&l[0]===this.S.season-1&&l[2]===1});
    return k?{k,n:k==='start'?starts:k==='gold'?d.h.filter(h=>h[2]===1).length:0,track:id,r}:null},
  // everything the painter needs to know
  brief(d,w,v){const N=i=>placeOf('c'+this.placeAt(d,i)),o={k:w.k,v,n:w.n,track:w.track||''};if(w.k==='home')o.place=placeOf('c'+this.placeAt(d,w.r));if(w.track&&TRACKS[w.track]&&w.k==='home')o.map=mapOf(w.track);if(w.k==='start')o.places=Array.from({length:ROUNDS},(_,i)=>N(i));if(w.k==='finale')o.year=(d.p||[]).slice(0,ROUNDS).map((p,i)=>[N(i),p]);return o},
  // the others decide for themselves; a driver of the agency wears one only if it was ordered
  dressUp(uid,d,q){const w=SHARE[d.k]&&this.S.wc?.S!==null?this.reason(uid,d):null;if(!w)return q;const mine=this.ag?.has?.(uid);if(mine){const o=this.S.ho?.[uid]?.find(o=>o[0]===w.k&&o[2]===this.S.season&&o[3]===w.r);return o?{...q,one:this.brief(d,w,o[1])}:q}
    const h=hash(`${this.S.seed}/${uid}/${this.S.season}/${w.k}/one`);return h%1000/1000<(SHARE[d.k][w.k]||0)?{...q,one:this.brief(d,w,(h>>>12)%EVENTS[w.k].v)}:q},
  // for a driver of the agency: the next two occasions of this season with their designs
  occasions(uid){const d=this.wc.S?.d[uid];if(!d||!PRICE[d.k]||!this.ag.has(uid))return[];const q=this.carRacer(uid,d,{n:new Set(),c:new Set()}),L=[],cash=this.ag.S?.money||0,begun=this.carDay(d.k==='nat'?d.g:d.k+d.g);for(let r=this.S.round+(begun&&(begun.q||begun.sp||begun.res)?1:0);r<ROUNDS&&L.length<2;r++){const w=this.reason(uid,d,r);if(!w)continue;const E=EVENTS[w.k],own=this.S.ho?.[uid]?.find(o=>o[0]===w.k&&o[2]===this.S.season&&o[3]===r),price=Math.round(PRICE[d.k]*(w.k==='gold'?1.35:1)/10)*10,place=placeOf('c'+this.placeAt(d,r));
      L.push({...w,name:E.name,text:E.say(place,w.n),place,round:r+1,price,ok:price<=cash,own:own?own[1]:null,driver:q,designs:Array.from({length:E.v},(_,v)=>designOf({...q,one:this.brief(d,w,v)}))})}return L},
  setOne(uid,k,r,v){const o=this.occasions(uid).find(o=>o.k===k&&o.r===r);if(!o||o.own!=null||!o.ok||!(v>=0&&v<o.designs.length))return false;this.ag.S.money-=o.price;const H=this.S.ho||(this.S.ho={});H[uid]=[...(H[uid]||[]).filter(x=>x[2]===this.S.season),[k,v,this.S.season,r]];this.V++;this.save();return true},
  // the agency pays, so the studios one step above the driver's own means answer too
  // paid at once from the agency's account, worn from the next session on
  setHelm(uid,key){if(!this.ag.has(uid))return false;const H=this.helmets(uid),o=H?.list.find(o=>o.key===key);if(!o||!o.ok)return false;this.ag.S.money-=o.price;(this.S.hl||(this.S.hl={}))[uid]=[key,this.S.season,this.S.round];this.V++;this.save();return true},
};
export const install=P=>{for(const k in M)P[k]=M[k]};
