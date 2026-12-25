import {track as T,HALF} from '../site/js/track.js';import {CORNERS,BIG,WALLD,POSTS,FACE} from '../site/js/surface.js';import {site} from '../site/js/sites.js';
console.log('L',T.L,'HALF',HALF,CORNERS.map(c=>`T${c.no} s${(c.a*T.ds)|0}-${(c.b*T.ds)|0} r${c.r.toFixed(0)} side${c.s}${BIG.includes(c)?'*':''}`).join(' | '));
for(const b of[0,1]){let o='',l=null;for(let i=0;i<T.N;i+=8){const v=(FACE[b][i]-HALF).toFixed(1);o+=v+' '}console.log(b,o)}
console.log('posts',POSTS.map(p=>[p[0]|0,p[1]|0,(p[2]*T.ds)|0,p[3]].join()).join(' '));console.log(JSON.stringify({r:site.rescue,t:site.turf,te:site.terraces,ar:site.arches,k:site.keep}));
