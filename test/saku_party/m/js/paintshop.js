// The helmet a driver of the agency wears: what is on offer this season, what was chosen, what it cost. Designs and drawing are in helmets.js.
// Everybody else wears what helmets.js decides from who they are. Installed on Career by career.js; saved as S.hl[uid] = [key, season, round].
import {designOf,offers,STUDIOS,OWNSAY,coreOf} from './helmets.js';
const M={
  helm(uid){return this.S.hl?.[uid]?.[0]},
  // a driver as the paint shop sees them, in karts or in cars
  helmHead(uid){const e=this.E[uid];if(e)return this.racer(e);const d=this.wc.S.d[uid];return d?this.carRacer(uid,d,{n:new Set(),c:new Set()}):null},
  helmets(uid){const d=this.helmHead(uid);if(!d)return null;const now=designOf(d),own=[0,1,2].map(i=>({key:'own:'+i,studio:null,name:['The first drawing','Colours swapped','Big race number'][i],text:OWNSAY[i](coreOf(d).motif),price:120})),L=[...own,...offers({...d,gear:{...d.gear,level:Math.min(6,(d.gear?.level||0)+1)}},this.S.season).filter(o=>o.studio)].filter(o=>o.key!==now.key),cash=this.ag.S?.money||0;return{driver:d,now:{...now,name:now.studio?STUDIOS[now.studio].name:'Own drawing'},list:L.map(o=>({...o,design:designOf({...d,helm:o.key}),ok:o.price<=cash}))}},
  // the agency pays, so the studios one step above the driver's own means answer too
  // paid at once from the agency's account, worn from the next session on
  setHelm(uid,key){if(!this.ag.has(uid))return false;const H=this.helmets(uid),o=H?.list.find(o=>o.key===key);if(!o||!o.ok)return false;this.ag.S.money-=o.price;(this.S.hl||(this.S.hl={}))[uid]=[key,this.S.season,this.S.round];this.V++;this.save();return true},
};
export const install=P=>{for(const k in M)P[k]=M[k]};
