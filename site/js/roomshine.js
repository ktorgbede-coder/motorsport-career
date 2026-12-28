// The light of the ceiling lamps on whatever stands inside a Grand Prix garage: a factor for the own colour of a surface, null in every other class.
import {positionWorld,normalWorldGeometry,smoothstep} from 'three/tsl';import {U} from './world.js';import {GPT} from './surface.js';
export function roomShine(){if(!GPT.on)return null;const p=positionWorld;
  const z=smoothstep(-83.2,-85.4,p.z).mul(smoothstep(-97.6,-97.2,p.z)),x=smoothstep(GPT.x0-.4,GPT.x0,p.x).mul(smoothstep(GPT.x0+GPT.w*10+.4,GPT.x0+GPT.w*10,p.x));
  return z.mul(x).mul(normalWorldGeometry.y.mul(.34).add(.46)).mul(U.lamp.mul(.5).add(.55))}
