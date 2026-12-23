import {track as T,HALF} from '../../site/js/track.js';import * as S from '../../site/js/surface.js';import {writeFileSync} from 'fs';
console.log(S.CORNERS.map(c=>c.no+':'+(c.s>0?'L':'R')+(c.a*T.ds|0)+' r'+c.r.toFixed(0)+' run'+c.run.toFixed(0)).join('  '),'big',S.BIG.map(c=>c.no));console.log(S.KERBS.length,S.KERBS.filter(k=>k[3]==='exit').map(k=>(k[0]*T.ds|0)).join(' '));
writeFileSync('plan.json',JSON.stringify({X:[...T.X],Z:[...T.Z],TX:[...T.TX],TZ:[...T.TZ],HALF,KERBS:S.KERBS,TAR:S.TARMAC.map(a=>[...a]),G0:S.GRAVEL.map(a=>[...a]),G1:S.GRAVEL1.map(a=>[...a]),C:S.CORNERS}));
