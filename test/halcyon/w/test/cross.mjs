import {track as T,HALF} from '../site/js/track.js';const c=T.cross;console.log(c);console.log('N',T.N,'ds',T.ds);
const S=c.ux*c.lz-c.uz*c.lx,C=c.uz*c.lz+c.ux*c.lx;console.log('S',S,'C',C);
let a=c.lower;while(Math.abs(T.K[T.m(a)])<.002)a--;let b=c.lower;while(Math.abs(T.K[T.m(b)])<.002)b++;console.log('lower straight u',(a-c.lower)*T.ds,(b-c.lower)*T.ds);
a=c.upper;while(Math.abs(T.K[T.m(a)])<.002)a--;b=c.upper;while(Math.abs(T.K[T.m(b)])<.002)b++;console.log('upper straight p',(a-c.upper)*T.ds,(b-c.upper)*T.ds);
for(const q of[-40,-25,-10,0,10,25,40])console.log(q,'lower Y',T.Y[T.m(c.lower+Math.round(q/T.ds))].toFixed(2),'upper Y',T.Y[T.m(c.upper+Math.round(q/T.ds))].toFixed(2));
