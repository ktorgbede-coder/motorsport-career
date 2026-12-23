// contact sound on its own: engines silenced, chase distance, 20 m/s
import {writeFileSync,readFileSync} from 'fs';import {makeDSP} from '../../site/js/audio.js';
const D=makeDSP(),B=[],X={m:[],c:[],g:[]};for(const _ of D.build((k,i,d)=>{if(k==='b')B[i]=d;else X[k][i]=d}));
const out={};for(const[nm,a,rub]of[['light',.06,.47],['medium',.35,.59],['hard',.8,.82]]){const c=new D.Core(48000);B.forEach((b,i)=>c.bankIn(i,{...b,on:b.on.map(()=>0),off:b.off.map(()=>0),inn:b.inn.map(()=>0)}));X.g.forEach((q,i)=>c.msg({k:"g",i,d:q.map(d=>d.map(()=>0))}));
 const n=72064,L=new Float32Array(n),l=new Float32Array(128),r=l.slice(),p=l.slice(),q=l.slice();for(let k=0;k<563;k++){const t=k*128/48000;if(k%6===0){const f=new Float32Array(44);f.set([1,k===0?1:0,1,0,0,1.5,-3.2,0,0,20,0,0,1,0,1,0,1.5,0,0]);f.set([0,0,t*20,0,0,20,0,9800,.6,0],24);f[4+2]=-3.2+t*20;f[24+16]=t>.5&&t<.5+.35?rub:0;f[24+17]=1.5;c.msg({k:'f',f})}if(k===188)c.msg({k:'e',e:'hit',id:0,a});c.process(l,r,p,q,128);L.set(l,k*128)}
 writeFileSync(new URL(`hit_${nm}.f32`,import.meta.url),Buffer.from(L.buffer))}
