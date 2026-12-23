// the real buildWorld with stub textures, so trees, tyres, fence and stand are exactly the ones in the game
import * as THREE from 'three/webgpu';
import fs from 'node:fs';
import {track as T,HALF,ground} from '../../site/js/track.js';
export async function world(){
  const ctx=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:()=>({data:new Uint8ClampedArray(4),width:1,addColorStop(){}}),set:(o,k,v)=>(o[k]=v,true)});
  globalThis.Path2D??=class{moveTo(){}lineTo(){}arc(){}closePath(){}rect(){}bezierCurveTo(){}quadraticCurveTo(){}ellipse(){}addPath(){}};
  globalThis.document??={createElement:()=>({width:1,height:1,getContext:ctx,style:{}}),createElementNS:()=>({style:{}}),fonts:{load:async()=>[],ready:Promise.resolve()}};
  const people=new THREE.Group();for(const k of['stand','cross','cheer','photo','hips','flag','clap','sit','walk'])for(const n of'0123'){const g=new THREE.BoxGeometry();g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(96),4));const m=new THREE.Mesh(g);m.name=k+n;people.add(m)}
  const base={people:{scene:people}};for(const k of['jac','isl','sml']){base[k+'_j']=JSON.parse(fs.readFileSync(new URL(`../../site/a/${k}.json`,import.meta.url)));const s=new THREE.Group();s.add(new THREE.Mesh(new THREE.BoxGeometry()));base[k]={scene:s}}
  const A=new Proxy(base,{get:(o,k)=>k in o?o[k]:typeof k==='string'?(o[k]=new THREE.Texture()):undefined});
  try{const {buildWorld}=await import('../../site/js/world.js');return buildWorld(A,new THREE.Scene())}
  catch(e){console.log('world.js failed in node:',e.stack.split('\n').slice(0,4).join(' | '));return null}}
