import {track as T} from '../../site/js/track.js';import {LINES,profile} from '../../site/js/physics.js';const V=profile(LINES[1],1.8,6.6).real;
let o='';for(let s=-70;s<=110;s+=6){const i=T.m(Math.round(s/T.ds));o+=`${s}:x${T.X[i].toFixed(0)} E${LINES[1].E[i].toFixed(1)} v${(V[i]*3.6).toFixed(0)} y${T.Y[i].toFixed(2)} | `}console.log(o);
