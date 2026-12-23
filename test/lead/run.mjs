import {build} from './t.mjs';import {D} from './des.mjs';import fs from 'fs';
let svg='',k=0;for(const[id,CP]of Object.entries(D)){
 // arc overlap check
 let bad=[];const n=CP.length,tt=CP.map((_,i)=>{const[bx,bz,r]=CP[i],a=CP[(i+n-1)%n],c=CP[(i+1)%n];const u=[a[0]-bx,a[1]-bz],v=[c[0]-bx,c[1]-bz],lu=Math.hypot(...u),lv=Math.hypot(...v),th=Math.acos((u[0]*v[0]+u[1]*v[1])/lu/lv);return[r/Math.tan(th/2),lv]});
 for(let i=0;i<n;i++)if(tt[i][0]+tt[(i+1)%n][0]>tt[i][1]-.5)bad.push(i+':'+(tt[i][1]-tt[i][0]-tt[(i+1)%n][0]).toFixed(1));
 const T=build(CP),{N,L,ds}=T;let ms=[];for(let i=0;i<N;i+=2)for(let j=i+2;j<N;j+=2){const g=Math.min(j-i,N-j+i)*ds;if(g<45)continue;const d=Math.hypot(T.X[i]-T.X[j],T.Z[i]-T.Z[j]);if(d<19)ms.push([d.toFixed(1),T.X[i]|0,T.Z[i]|0])}ms.sort((a,b)=>a[0]-b[0]);
 const V=T.speed(1.9,33);let v=Float64Array.from(V);for(let r=0;r<2;r++)for(let i=0;i<N;i++){const p=v[(i+N-1)%N],a=Math.max(.2,Math.min(5,75/p)-.0025*p*p);v[i]=Math.min(v[i],Math.sqrt(p*p+2*a*ds))}let t=0,vx=0,vn=99;for(const q of v){t+=ds/q;vx=Math.max(vx,q);vn=Math.min(vn,q)}
 let lo=1e9,hi=-1e9;for(const y of T.Y){lo=Math.min(lo,y);hi=Math.max(hi,y)}
 console.log(id,'L',L.toFixed(0),'t',t.toFixed(1),'vmax',(vx*3.6).toFixed(0),'vmin',(vn*3.6).toFixed(0),'dy',(hi-lo).toFixed(1),'overlap',bad.join(' '),'close',ms.length,ms.slice(0,3).join(' | '));
 let p='';for(let i=0;i<N;i+=3)p+=(i?'L':'M')+T.X[i].toFixed(1)+' '+T.Z[i].toFixed(1);
 svg+=`<g transform="translate(${170+(k%3)*330},${130+(k/3|0)*260})"><path d="${p}Z" fill="none" stroke="#333" stroke-width="9"/><path d="M-10 -70V-54" stroke="red" stroke-width="3"/><text x="-150" y="-85" font-size="16">${id}</text></g>`;k++}
fs.writeFileSync('o.html',`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="520" style="background:#fff">${svg}</svg>`);
