import {track as T,ground,HALF} from '../site/js/track.js';import {height} from '../site/js/surface.js';
console.log(T.Y.reduce((a,b)=>a+b,0).toFixed(3));for(const x of[60,100,140]){let o=x+': ';for(let z=-62;z<175;z+=2)o+=z+':'+height(x,z).toFixed(1)+' ';console.log(o)}
