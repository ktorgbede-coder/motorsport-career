import {track as T} from '../site/js/track.js';import {CROSS as c,height,WALLD,LIMIT,TARMAC,GRAVEL} from '../site/js/surface.js';
console.log(c.HALFWALL,c.PARAPET);for(const v of[-6.7,6.7]){let o='';for(let u=-34;u<=34;u+=4)o+=(height(...c.low(u,v))-height(...c.low(u,Math.sign(v)*6.5))).toFixed(2)+' ';console.log('wall step v',v,o)}
let o='';for(let e=-18;e<=18;e+=2)o+=height(...c.up(-14,e)).toFixed(2)+' ';console.log('across upper p-14',o);
const j=T.m(c.lower-40);for(const at of[c.lower,c.upper]){let o='';for(let q=-70;q<=70;q+=7)o+=[0,1].map(b=>WALLD[b][T.m(at+q)].toFixed(1)).join('/')+' ';console.log(o)}
let mx=0;for(let x=-60;x<80;x+=.5)for(let z=-20;z<100;z+=.5){const q=c.loc(x,z);if(Math.abs(Math.abs(q.v)-6.6)<.6)continue;const d=Math.abs(height(x+.5,z)-height(x,z));if(d>mx){mx=d;console.log('jump',d.toFixed(2),x,z,JSON.stringify(c.loc(x,z)))}}
