import fs from 'fs';
for(const d of ['car45','car46']){const{makeDSP}=await import(`/home/user/game/${d}/js/audio.js`);const D=makeDSP('');const it=D.build(()=>{});
let C=[];const it2=D.build((k,i,p)=>{if(k==='c')C.push(p)});for(const _ of it2);const c=C[0],x=c.d.slice(1,c.len+1),F=c.fs;
let pk=0,e=0;for(const v of x){pk=Math.max(pk,Math.abs(v));e+=v*v}
// envelope modulation: 5 ms rms frames, ratio of std to mean
const W=F*.005|0,E=[];for(let i=0;i+W<x.length;i+=W){let s=0;for(let j=0;j<W;j++)s+=x[i+j]**2;E.push(Math.sqrt(s/W))}const m=E.reduce((a,b)=>a+b)/E.length,sd=Math.sqrt(E.reduce((a,b)=>a+(b-m)**2,0)/E.length);
// spectrum by goertzel bands
const B=[300,600,1000,1500,2200,3200,4500,7000].map(f=>{let s=0;const w=2*Math.PI*f/F,r=.985,q=2*r*Math.cos(w);let a=0,b=0;for(const v of x){const y=v*(1-r)+q*a-r*r*b;b=a;a=y;s+=y*y}return Math.sqrt(s/x.length)});const mb=Math.max(...B);
console.log(d,'crest',(pk/Math.sqrt(e/x.length)).toFixed(1),'modulation',(sd/m).toFixed(2),'bands',B.map(v=>(20*Math.log10(v/mb)).toFixed(0)).join(' '));
const b=Buffer.alloc(44+x.length*2);b.write('RIFF');b.writeUInt32LE(36+x.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(F,24);b.writeUInt32LE(F*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(x.length*2,40);for(let i=0;i<x.length;i++)b.writeInt16LE(Math.max(-1,Math.min(1,x[i]))*32000,44+i*2);fs.writeFileSync(`/tmp/w/clap_${d}.wav`,b)}
