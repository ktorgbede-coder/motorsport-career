import fs from 'fs';const S='/home/user/game/site/';globalThis.fetch=async p=>({ok:true,body:new Blob([fs.readFileSync(p)]).stream()});
const T=await import('/home/user/game/node_modules/three/build/three.webgpu.js');T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
const P=await import(S+'js/people.js');const h=await P.loadHuman(S+'a/');const F=new P.Faces(h,1,new T.Texture(),78);
const g=F.geo.bits;console.log('bits',g.at.position.count,g.I.length,g.at.vk.array.slice(0,6),g.at.uv.array.slice(0,8),'h0',h.h0,'er',F.er,'NVT',h.NVT,'rows',F.rows);
const G=P.genes({uid:'x',age:14,nation:'ITA'});G.hs=0;F.set(0,G);const v=g.at.vk.array;for(const i of[0,30,300,600]){const id=v[i*3];console.log(id,v[i*3+1],F.X.slice(id*3,id*3+3))}console.log('pal',F.pal.slice(16,20));
const D=F.et.image.data,f=T.DataUtils.fromHalfFloat;P.EXPR.forEach((k,e)=>{let m=0;for(let i=0;i<h.h0;i++)m=Math.max(m,Math.abs(f(D[(e*2*F.er*1024+i)*4+1])));console.log(k,m,h.at[k])});
console.log(h.pieces.length,h.pieces.map(e=>[e.k,e.V.length,e.nv,e.v0]),h.B.slice(0,6),h.S.w.slice(0,5),h.q);
