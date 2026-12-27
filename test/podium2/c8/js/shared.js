// Uniforms of the world that are the same for every object. Kept in one buffer that is written once a picture, not once per object:
// js/calm.js skips the per-object work for things that stand still, and these values must reach them all the same.
import {uniform as u0,uniformArray as a0,renderGroup} from 'three/tsl';
export const uniform=(...a)=>u0(...a).setGroup(renderGroup),uniformArray=(...a)=>a0(...a).setGroup(renderGroup);
