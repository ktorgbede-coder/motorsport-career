// The sky pictures. a/<name>_sky.png is an ordinary 8-bit RGBA PNG in Radiance's shared-exponent form: red, green, blue, and the exponent in alpha
// (value = c / 255 * 2^(alpha - 128)), made by build/hdr2png.py without loss from the .hdr. PNG instead of .hdr because a page shared by link only
// opens for others when every file has a common format; it is also half the size.
// Read here and not through a canvas: a canvas multiplies colour by alpha, and some browsers add noise to what is read back from one.
import * as THREE from 'three';
async function png(buf){
  const d=new DataView(buf),idat=[];let o=8,w=0,h=0;
  if(d.getUint32(0)!==0x89504e47)throw new Error('sky: not a PNG');
  while(o<buf.byteLength){const n=d.getUint32(o),t=d.getUint32(o+4);
    if(t===0x49484452){w=d.getUint32(o+8);h=d.getUint32(o+12);if(d.getUint16(o+16)!==0x0806||d.getUint8(o+20))throw new Error('sky: wrong PNG kind')}
    else if(t===0x49444154)idat.push(new Uint8Array(buf,o+8,n));else if(t===0x49454e44)break;
    o+=n+12}
  const r=new Uint8Array(await new Response(new Blob(idat).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),W=w*4,p=new Uint8Array(W*h);
  if(r.length!==(W+1)*h)throw new Error('sky: cut short');
  for(let y=0;y<h;y++){const f=r[y*(W+1)],s=y*(W+1)+1,q=y*W,u=q-W;
    for(let x=0;x<W;x++){const a=x>3?p[q+x-4]:0,b=y?p[u+x]:0;let v=r[s+x];
      if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=(a+b)>>1;
      else if(f===4){const c=x>3&&y?p[u+x-4]:0,e=a+b-c,A=Math.abs(e-a),B=Math.abs(e-b),C=Math.abs(e-c);v+=A<=B&&A<=C?a:B<=C?b:c}
      p[q+x]=v}}
  return{w,h,p}}
export async function loadSky(url,roll=0){   // roll: turns the picture round the upright axis, in parts of a full circle
  const res=await fetch(url);if(!res.ok)throw new Error(url+' '+res.status);
  const{w,h,p}=await png(await res.arrayBuffer()),H=new Uint16Array(w*h*4),half=THREE.DataUtils.toHalfFloat,one=half(1);
  const R=Math.round(roll*w);for(let i=0;i<p.length;i+=4){const k=2**(p[i+3]-128)/255,y=Math.floor(i/4/w),o=(y*w+(i/4-y*w+R)%w)*4;for(let c=0;c<3;c++)H[o+c]=half(Math.min(p[i+c]*k,65504));H[o+3]=one}
  const t=new THREE.DataTexture(H,w,h,THREE.RGBAFormat,THREE.HalfFloatType);
  t.colorSpace=THREE.LinearSRGBColorSpace;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.flipY=true;t.needsUpdate=true;
  t.mapping=THREE.EquirectangularReflectionMapping;return t}
