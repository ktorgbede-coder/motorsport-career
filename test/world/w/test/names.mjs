import * as THREE from 'three/webgpu';import {world} from './coverage/world.mjs';import {track as T} from '../site/js/track.js';import {Director} from '../site/js/director.js';
const W=await world(),D=new Director(new THREE.PerspectiveCamera(30,16/9,.1,2000),W);console.log(T.info.id,T.L);for(const c of D.cams)console.log(c.name,c.type,c.win.map(Math.round).join('-'));
