// The light inside the pit garages.
// roomShine(): what the ceiling lamps add to people and cars who stand in there, a factor for the own colour of a surface, null where a circuit has no garages.
// roomLight(): light worked out beforehand by following rays (build/garage/bake.py): lamps and daylight through the door apart, as a light map for the room and the large things (lamps in the left half of the picture, day in the right), per corner for the small ones,
// and a round view from the middle of a bay for reflections, in five steps from sharp to blurred. Read from a/garage_<set>_bin.json.
import * as THREE from 'three/webgpu';
import {textureLoad,ivec2,positionWorld,positionLocal,normalWorld,normalWorldGeometry,cameraPosition,smoothstep,texture,attribute,vec2,vec3,float,int,uniformArray,clamp,floor,fract,mix,max,min,abs,sign,select,reflect,normalize,atan,acos,dot,uv,length,step,vec4,modelWorldMatrix} from 'three/tsl';import {U} from './world.js';import {GPT} from './surface.js';import {current} from './tracks.js';import {CK} from './carclass.js';import {uniformArray as u4} from './shared.js';
// roomIn(): 1 inside, 0 outside. dim(m): less light of the sky on a material in there. roomCar(m,rough): both, and the lines of light on the ceiling mirrored in the paint.
export function roomIn(){if(current.cls!=='car')return null;const p=positionWorld,gp=GPT.on,w=gp?GPT.w*10:184.8,back=gp?-97.6:-94.6;
  return smoothstep(-83.2,-85.4,p.z).mul(smoothstep(back,back+.4,p.z)).mul(smoothstep(GPT.x0-.4,GPT.x0,p.x)).mul(smoothstep(GPT.x0+w+.4,GPT.x0+w,p.x))}
export function roomShine(){const k=roomIn();return k&&k.mul(normalWorldGeometry.y.mul(.5).add(.5).pow(1.4).mul(.72).add(.16)).mul(vec3(1,.975,.94)).mul(.80).mul(GPT.on?1:CK==='pro'||CK==='cha'?.95:.8)}
export function dim(m,k=.42){const i=roomIn();if(i)m.aoNode=(m.aoNode??float(1)).mul(mix(float(1),float(k),i));return m}
export function roomCar(m,rough){const k=roomIn();if(!k)return m;const gp=GPT.on,long=gp||CK==='pro'||CK==='cha',n=normalWorld,V=normalize(cameraPosition.sub(positionWorld)),R=reflect(V.negate(),n),y0=modelWorldMatrix.mul(vec4(0,0,0,1)).y,hit=positionWorld.add(R.mul(y0.add(gp?3.0:long?2.86:3.24).sub(positionWorld.y).div(R.y.max(.03)))),
    half=gp?GPT.bay:3.3,tw=gp?GPT.w:13.2,lx=fract(hit.x.sub(GPT.x0).div(tw)).sub(.5).mul(tw),dx=abs(abs(lx).sub(half)),z=hit.z.add(84),w=rough.mul(.5).add(.03),soft=(d,h)=>smoothstep(w.add(h),max(float(h).sub(w),0),d);
  const bar=long?soft(abs(dx.sub(gp?1.30:1.25)),.09).mul(smoothstep(gp?-9.1:-8.4,gp?-8.9:-8.2,z)).mul(smoothstep(gp?-.7:-1.6,gp?-.9:-1.8,z)):[-1.7,-4.3,-6.9,-9.2].map(q=>soft(abs(z.sub(q)),.08)).reduce((a,b)=>a.add(b)).mul(soft(abs(dx.sub(1.45)),.73)),
    fr=float(1).sub(clamp(dot(n,V),0,1)).pow(5).mul(.9).add(.05),e=bar.mul(step(.03,R.y)).mul(fr).mul(float(1).sub(rough).pow(2)).mul(5).mul(k).mul(vec3(1,.98,.95));
  m.emissiveNode=(m.emissiveNode??vec3(0)).add(e);return dim(m,.38)}
const raw=s=>{const t=atob(s),b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);return b};
export async function loadRoom(name,base='a/'){let J;for(let i=0;;i++)try{const r=await fetch(`${base}garage_${name}_bin.json`);if(!r.ok)throw new Error('garage light '+r.status);J=await r.json();break}catch(e){if(i>1)throw e;await new Promise(r=>setTimeout(r,800))}
  const pic=async(s,flip)=>{const im=new Image();im.src='data:image/webp;base64,'+s;await im.decode();const t=new THREE.Texture(im);t.flipY=flip;t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};
  const[lm,env]=await Promise.all([pic(J.lm,true),pic(J.env,false)]),uv={};for(const k in J.uv)uv[k]=new Uint16Array(raw(J.uv[k]).buffer);return{lm,env,uv,d:raw(J.d),ml:J.ml,md:J.md,me:J.me,lev:J.lev||.5,lv:J.lv}}
// gives a geometry (corners in the order of the bake) its place on the map, or its own light; false when the numbers do not fit
export const seat=(g,L,k)=>{const n=g.attributes.position.count,a=k==='small'?L?.d:L?.uv[k];if(!a||a.length!==n*2){if(L)console.warn('garage light does not fit',k,n,a?.length/2);return false}g.setAttribute('lu',new THREE.BufferAttribute(a,2,true));return true};
// L.lev: light of the lamps on the floor as baked; q.lamp is what it shall be in the game
// box {x0,x1,y0,y1,z0,z1,p:[x,y,z]}: the right-hand bay in local metres and the eye of the round view; the left one is its mirror image. q: lamp, day = how bright they are
export function roomLight(L,box,q){
  const lit=c=>{const a=c.mul(c);return a.x.mul(L.ml/L.lev).mul(q.lamp).mul(vec3(1,.975,.94)).add(a.y.mul(L.md).mul(q.day).mul(vec3(.94,.98,1.04)))},
    big=()=>{const u=attribute('lu','vec2');return lit(vec2(texture(L.lm,u.mul(vec2(.5,1))).x,texture(L.lm,u.mul(vec2(.5,1)).add(vec2(.5,0))).x))},small=()=>lit(attribute('lu','vec2')),
    lv=uniformArray(L.lv.map(v=>new THREE.Vector4(...v))),pl=positionLocal;
  // reflection: the ray meets the walls of the bay, the meeting point seen from the eye of the round view gives the place in the picture
  const view=(n,ro)=>{const V=normalize(cameraPosition.sub(positionWorld)),R0=reflect(V.negate(),n),m=pl.x.lessThan(0).select(-1,1),P=vec3(pl.x.mul(m),pl.y,pl.z),R=vec3(R0.x.mul(m),R0.y,R0.z),
      inv=vec3(1).div(R.sign().mul(max(abs(R),vec3(1e-4)))),a=vec3(box.x0,box.y0,box.z0).sub(P).mul(inv),b=vec3(box.x1,box.y1,box.z1).sub(P).mul(inv),f=max(a,b),t=max(min(f.x,min(f.y,f.z)),0),D=normalize(P.add(R.mul(t)).sub(vec3(...box.p)));
    // round view: middle of the picture = into the room (-z), to the right = +x
    const u=atan(D.x,D.z.negate()).div(6.2831853).add(.5),v=acos(clamp(D.y,-1,1)).div(3.14159265),k=clamp(ro.mul(ro).mul(-1.6).add(ro.mul(5.2)),0,4).toVar(),i=clamp(floor(k),0,3),
      at=j=>{const e=lv.element(int(j.add(.5)));return texture(L.env,vec2(e.x.add(u.mul(e.z)),e.y.add(v.mul(e.w))).div(1024)).level(0).rgb},c=mix(at(i),at(i.add(1)),k.sub(i));return{c:c.mul(c).mul(L.me/L.lev).mul(q.lamp),V}};
  // colour that leaves the surface: own colour times the light, and the room mirrored in it
  const out=(col,ro,me,light,n=normalWorld)=>{const{c,V}=view(n,ro),f0=mix(vec3(.04),col,me),nv=clamp(dot(n,V),0,1),F=f0.add(max(vec3(float(1).sub(ro)),f0).sub(f0).mul(float(1).sub(nv).pow(5))),lu=dot(light,vec3(.33));return col.mul(me.oneMinus()).mul(light).add(c.mul(F).mul(clamp(lu.mul(1.3).add(.22),0,1)))};
  return{big,small,out}}

// Soft shade where cars and people stand on the floor of the garages, which has its light worked out beforehand and takes no shadows. It is part of the floor's own shader: every team has the places of two cars and of
// PER people in a table. node(p,ti): what is left of the light at a place of the world in garage ti. people(feet): [[x,z],...] once; cars(race): every picture.
const PER=16;
export function shade(n,x0,w){const Q=PER+2,D=new Float32Array(n*Q*4).fill(999),X=new THREE.DataTexture(D,Q,n,THREE.RGBAFormat,THREE.FloatType),put=(t,i,a,b,c,d)=>{const k=(t*Q+i)*4;if(Math.abs(D[k]-a)+Math.abs(D[k+1]-b)>.004||Math.abs(D[k+2]-c)>.01){D[k]=a;D[k+1]=b;D[k+2]=c;D[k+3]=d;X.needsUpdate=true}},at=(i,r)=>textureLoad(X,ivec2(int(i),r));X.needsUpdate=true;const cnt=new Int32Array(n),T=x=>Math.floor((x-x0)/w);
  return{node(p,ti){const i0=int(ti.add(.5));let k=float(1);for(let i=0;i<PER;i++){const d=at(i,i0).xy.sub(p.xz).div(vec2(.66,.60)),q=clamp(float(1).sub(dot(d,d)),0,1),q2=q.mul(q);k=k.mul(float(1).sub(q2.mul(.50).add(q2.mul(q2).mul(q2).mul(.36))))}
      for(let i=0;i<2;i++){const e=at(PER+i,i0),d=p.xz.sub(e.xy),a=abs(vec2(d.x.mul(e.w).sub(d.y.mul(e.z)),d.x.mul(e.z).add(d.y.mul(e.w)))),q=max(a.sub(vec2(.80,2.05)),0).div(vec2(.95,1.05)),t=clamp(float(1).sub(length(q)),0,1);k=k.mul(float(1).sub(t.mul(t).mul(float(3).sub(t.mul(2))).mul(.90)))}return k.pow(2.6)},
    people(feet){for(const[x,z]of feet){const t=T(x);if(t<0||t>=n||cnt[t]>=PER)continue;put(t,cnt[t]++,x,z,0,0)}},
    men(list){const c=Int32Array.from(cnt);for(const m of list||[]){if(!m.a?.on||!m.used&&!m.go||!(m.z<-83&&m.z>-96))continue;const t=T(m.x);if(t<0||t>=n||c[t]>=PER)continue;put(t,c[t]++,m.x,m.z,0,0)}for(let t=0;t<n;t++)for(let i=c[t];i<PER;i++)put(t,i,999,999,0,0)},
    cars(race){const on=new Set();for(const k of race?.karts||[]){if(!(k.z<-82.5&&k.z>-96))continue;const t=T(k.x);if(t<0||t>=n)continue;const y=k.yaw||0,s=Math.sin(y),c=Math.cos(y),i=(k.x-x0)/w-t>.5?1:0;on.add(t*2+i);put(t,PER+i,k.x+s*1.5,k.z+c*1.5,s,c)}for(let q=0;q<n*2;q++)if(!on.has(q))put(q>>1,PER+(q&1),999,999,0,1)}}}
