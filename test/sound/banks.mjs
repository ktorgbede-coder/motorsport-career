// render banks in node, dump WAVs of the raw loops and a rev sweep for analysis
import {writeFileSync} from 'fs';import {makeDSP} from '../../site/js/audio.js';
const D=makeDSP(),t0=performance.now(),B=[],X={m:[],c:[],g:[]};
for(const _ of D.build((k,i,d)=>{if(k==='b')B[i]=d;else X[k][i]=d}));
console.log('build ms',Math.round(performance.now()-t0),'MB',(B.filter(b=>b).reduce((s,b)=>s+b.on.length+b.off.length+b.inn.length,0)*4/1e6).toFixed(1));
export const wav=(f,ch,sr=48000)=>{const n=ch[0].length,c=ch.length,b=Buffer.alloc(44+n*c*2);b.write('RIFF',0);b.writeUInt32LE(36+n*c*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(c,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*c*2,28);b.writeUInt16LE(c*2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*c*2,40);for(let i=0;i<n;i++)for(let j=0;j<c;j++)b.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(ch[j][i]*32767))),44+(i*c+j)*2);writeFileSync(f,b)};
const O=new URL('.',import.meta.url).pathname;
for(const i of [14,20,24]){const b=B[i],r=Math.round(60*48000/b.spr);for(const k of['on','off','inn']){let pk=0,bad=0;for(const v of b[k]){pk=Math.max(pk,Math.abs(v));if(v!==v)bad++}console.log(i,r,k,'peak',pk.toFixed(2),'nan',bad);wav(`${O}bank_${k}_${r}.wav`,[b[k].map(x=>x*.45)])}}
wav(O+'murmur.wav',[X.m[0].d,X.m[1].d.slice(0)].map(x=>x.slice(0,146000)),24000);wav(O+'cheer.wav',[X.c[0].d,X.c[1].d].map(x=>x.slice(0,100000)),24000);
// one kart driven straight through the core: sweep up, lift, burble, back on
const c=new D.Core(48000);B.forEach((b,i)=>c.bankIn(i,b));X.g.forEach((d,i)=>c.msg({k:"g",i,d}));const join=a=>{const o=new Float32Array(a.length*1300);a.forEach((d,i)=>o.set(d.subarray(1,1301),i*1300));return o};for(const i of[0,1,2]){const j=join(X.g[i]);let m=0;for(const v of j)m=Math.max(m,Math.abs(v));wav(`${O}fire${i}.wav`,[j.map(v=>v/m*.9)])}const n=48000*12,L=new Float32Array(n),R=new Float32Array(n),l=new Float32Array(128),r=l.slice(),a=l.slice(),z=l.slice();
for(let k=0;k<n/128|0;k++){const t=k*128/48000;if(k%6===0){const f=new Float32Array(24+20);f.set([1,k===0?1:0,1,0,0,1.6,-4,0,0,0,0,0,1,0,1,0,1.6,0,0]);const on=t<5?1:t<8?0:1;const rpm=t<5?4000+11000*Math.min(1,t/4.5):t<8?15000-9000*(t-5)/3:6000+9000*Math.min(1,(t-8)/3.4);f.set([0,0,0,0,0,0,0,rpm,on,0],24);c.msg({k:'f',f})}
 c.process(l,r,a,z,128);L.set(l,k*128);R.set(r,k*128)}
wav(O+'sweep.wav',[L,R]);

// steady low revs, one kart, on and off throttle, then the clutch-slip launch
const c2=new D.Core(48000);B.forEach((b,i)=>c2.bankIn(i,b));X.g.forEach((d,i)=>c2.msg({k:"g",i,d}));const plan=[[1500,0],[2500,0],[3400,0],[3400,1],[4500,0],[4500,1],[6000,0],[6000,1],[7500,0],[7500,1],[8200,1],[9000,1],[10500,1]],n2=48000*2*plan.length,L2=new Float32Array(n2),R2=new Float32Array(n2);
for(let k=0;k<n2/128|0;k++){const t=k*128/48000,q=plan[Math.min(plan.length-1,t/2|0)];if(k%6===0){const f=new Float32Array(24+20);f.set([1,k===0?1:0,1,0,0,1.6,-4,0,0,0,0,0,1,0,1,0,1.6,0,0]);f.set([0,0,0,0,0,0,0,q[0],q[1],0],24);c2.msg({k:'f',f})}c2.process(l,r,a,z,128);L2.set(l,k*128);R2.set(r,k*128)}
wav(O+'lowsteps.wav',[L2,R2]);
