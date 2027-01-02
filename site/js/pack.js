// The 3D models and tables of numbers. They are kept as JSON (a/<name>_glb.json, a/<name>_bin.json, made by build/pack_models.py from models/), because people who
// open the game from a shared link or a copy do not receive .glb and .bin files: for them the loading picture stood still for ever (27 December 2026).
// The code keeps calling them a/<name>.glb and a/<name>.bin.
const wait=t=>new Promise(r=>setTimeout(r,t));
// a file that does not arrive is asked for twice more before we give up
export async function again(get){for(let i=0;;i++)try{return await get()}catch(e){if(i>1)throw e;await wait(600+1400*i)}}
const plain=s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const t=atob(s),n=t.length,b=new Uint8Array(n);for(let i=0;i<n;i++)b[i]=t.charCodeAt(i);return b};
const json=url=>again(async()=>{const f=url.replace(/\.(glb|bin)$/,'_$1.json'),r=await fetch(f);if(!r.ok)throw new Error(f.split('/').pop()+' did not arrive ('+r.status+')');return r.json()});
export const bin=async url=>plain((await json(url)).base64).buffer;
// our own tables are packed with deflate
const inflate=b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
export const table=async url=>inflate(await bin(url));
// the bytes of the .glb as they were: head, JSON, geometry
export async function glb(url){const J=await json(url),B=J.buffers[0];let D=plain(B.uri.slice(B.uri.indexOf(',')+1));if(/x-deflate/.test(B.uri.slice(0,60)))D=new Uint8Array(await inflate(D));delete B.uri;
  const T=new TextEncoder().encode(JSON.stringify(J)),j=T.length+3&~3,n=D.length+3&~3,o=new Uint8Array(28+j+n),v=new DataView(o.buffer);
  [0x46546c67,2,o.length,j,0x4e4f534a].forEach((x,i)=>v.setUint32(i*4,x,true));o.fill(32,20,20+j);o.set(T,20);v.setUint32(20+j,n,true);v.setUint32(24+j,0x004e4942,true);o.set(D,28+j);return o.buffer}
export const model=async(loader,url)=>loader.parseAsync(await glb(url),url.slice(0,url.lastIndexOf('/')+1));
