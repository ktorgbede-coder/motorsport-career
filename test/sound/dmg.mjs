// damage sounds alone, engines muted, chase distance: light crack, heavy crack, dragging nose at 8 / 18 / 28 m/s, chain
import {writeFileSync} from 'fs';import {makeDSP} from '../../site/js/audio.js';
const D=makeDSP(),B=[],g=[];for(const _ of D.build((k,i,d)=>{if(k==='b')B[i]=d;if(k==='g')g[i]=d}));const z=d=>d.map(()=>0);
const out={};for(const [nm,e,drag,v] of [['crack1',{e:'crack',l:1,a:.36}],['crack2',{e:'crack',l:2,a:.77}],['drag8',null,1,8],['drag18',null,1,18],['drag28',null,1,28],['chain',{e:'chain'}],['hit',{e:'hit',a:.8}]]){
 const c=new D.Core(48000);B.forEach((b,i)=>c.msg({k:'b',i,d:{...b,on:z(b.on),off:z(b.off),inn:z(b.inn)}}));g.forEach((q,i)=>c.msg({k:'g',i,d:q.map(z)}));const N=562,L=new Float32Array(N*128),o=[0,1,2,3].map(()=>new Float32Array(128)),sp=v||20;
 for(let k=0;k<N;k++){const t=k*128/48000;if(k%6===0){const f=new Float32Array(44);f.set([1,k?0:1,1,0,0,1.5,-3.2+t*sp,0,0,sp,0,0,1,0,1,0,1.5]);f.set([0,0,t*sp,0,0,sp,0,9800,.6,sp],24);f[42]=drag&&t>.4&&t<1.1?1:0;c.msg({k:'f',f})}if(k===188&&e)c.msg({k:'e',id:0,...e});c.process(...o,128);L.set(o[0],k*128)}
 out[nm]=1;writeFileSync(new URL(`dmg_${nm}.f32`,import.meta.url),Buffer.from(L.buffer))}
