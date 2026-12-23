import {track as T,HALF} from '../../site/js/track.js';
import {Director} from '../../site/js/director.js';
import {PerspectiveCamera} from 'three/webgpu';
import {world} from './world.mjs';
import fs from 'node:fs';
const W=await world();if(!W)process.exit(1);let t=performance.now();const d=new Director(new PerspectiveCamera(30,16/9,.1,2000),W);console.log('survey ms',(performance.now()-t).toFixed(0),'trees',W.trees.length,'crowns',d.crowns.length);
const n=d.cams[0].q.length,cnt=new Array(n).fill(0);
for(const c of d.cams){let r='';for(let i=0;i<n;i+=4){let q=0;for(let k=0;k<4&&i+k<n;k++)q+=c.q[i+k]/4;r+=q<.05?'.':Math.min(9,Math.floor(q*10))}console.log(c.name.padEnd(22),'s',c.s,'d',c.off,'h',(c.y-W.h(c.x,c.z)).toFixed(1),'score',c.score.toFixed(2),r);c.q.forEach((q,i)=>{if(q>.2)cnt[i]++})}
console.log('fixed cams per sample: min',Math.min(...cnt),'zero samples',cnt.map((c,i)=>c?null:Math.round(i*T.L/n)).filter(x=>x!=null).join(' '));
for(const m in d.q3)console.log(m,'blocked at',[...d.q3[m]].map((q,i)=>q?null:Math.round(i*T.L/n)).filter(x=>x!=null).join(' '));
let s='<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1100" viewBox="-160 -125 320 235"><rect x="-160" y="-125" width="320" height="235" fill="#fff"/>';
let p='';for(let i=0;i<T.N;i+=2)p+=(i?'L':'M')+T.X[i].toFixed(1)+' '+T.Z[i].toFixed(1);s+=`<path d="${p}Z" fill="none" stroke="#777" stroke-width="8.6"/>`;
for(const c of d.crowns)s+=`<circle cx="${c[0]}" cy="${c[2]}" r="${c[3]}" fill="#2a4" opacity=".4"/>`;
for(let k=0;k<969;k+=50){const o=T.pos(k,0,{});s+=`<text x="${o.x}" y="${o.z}" font-size="4">${k}</text>`}
for(const f of W.fence)s+=`<circle cx="${f[0]}" cy="${f[1]}" r=".4" fill="#00f"/>`;
for(const f of W.tyres)s+=`<circle cx="${f[0]}" cy="${f[1]}" r=".4" fill="#f00"/>`;
for(const c of d.cams){const i=c.q.indexOf(Math.max(...c.q)),o=T.pos(i*T.L/n,0,{});s+=`<line x1="${c.x}" y1="${c.z}" x2="${o.x}" y2="${o.z}" stroke="#c0c" stroke-width=".4"/><circle cx="${c.x}" cy="${c.z}" r="1.6" fill="#c0c"/><text x="${c.x+2}" y="${c.z}" font-size="4.4" fill="#808">${c.name}</text>`}
fs.writeFileSync(new URL('./plan.svg',import.meta.url),s+'</svg>');
