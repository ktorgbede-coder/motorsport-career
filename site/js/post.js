// Camera and film look (no motion blur: the owner does not want it): ambient occlusion, temporal anti-aliasing, depth of field, glow, grade and grain.
import * as THREE from 'three/webgpu';
import {Fn,If,floor,smoothstep as sstep,hash,exp,abs,pass,mrt,output,normalView,velocity,uniform,vec2,vec3,vec4,float,uv,mix,smoothstep,length,renderOutput,luminance,time,fract,sin,dot,screenUV,screenCoordinate,packNormalToRGB,unpackRGBToNormal,sample,convertToTexture,max,min,screenSize} from 'three/tsl';
import {ao} from '../lib/tsl/GTAONode.js';import {traa} from '../lib/tsl/TRAANode.js';import {taau} from './upscale.js';import {dof} from '../lib/tsl/DepthOfFieldNode.js';import {bloom} from '../lib/tsl/BloomNode.js';
// The scene can be drawn small and put together at full size from several slightly shifted frames (off.up: share of the full size; 0: draw at full size).
// Textures then have to be read as sharp as the full size asks for: BIAS shifts the choice of their size in every material built from now on
let BIAS=0;export function sharpTextures(renderer){const B=renderer.backend,make=B.createNodeBuilder.bind(B);B.createNodeBuilder=(o,r)=>{const b=make(o,r);if(!o||o.isQuadMesh)return b;const plain=b.generateTexture.bind(b);
  b.generateTexture=(t,n,uv,d,of,stage)=>{const st=stage||b.shaderStage;return BIAS&&st==='fragment'&&t.generateMipmaps&&!t.isDepthTexture&&!b.isUnfilterable?.(t)?b.generateTextureBias(t,n,uv,BIAS.toFixed(2),d,of,st):plain(t,n,uv,d,of,stage)};return b}}
// Motion is measured without the small shift that every frame gets. Whether a material does so used to depend on the moment it was built (nearly all were built before the shift was known,
// and carried the shift as motion: soft edges). One matrix for all, always the same object, always up to date
const VP=new THREE.Matrix4();velocity.projectionMatrix=VP;velocity.setProjectionMatrix=m=>{if(m)VP.copy(m)};
export function buildPost(renderer,scene,camera,quality,off={}){
  const P=new THREE.RenderPipeline(renderer),u={focus:uniform(20),range:uniform(16),bokeh:uniform(1.2),warm:uniform(new THREE.Color(1,1,1)),fade:uniform(1),dk:uniform(1),lens:uniform(0),rush:uniform(0),mist:uniform(0),mistCol:uniform(new THREE.Color(.5,.53,.57))};
  const sp=pass(scene,camera),up=off.up||0,sized=[];if('up'in off)BIAS=up?globalThis.VKR_BIAS??-.8:0;if(up)sp.setResolutionScale(up);
  // a picture of the same size as the scene, whatever the size of the canvas
  const small=n=>{const t=convertToTexture(n);if(!t.isRTTNode)return t;Object.defineProperty(t,'autoResize',{value:false});const go=t.updateBefore.bind(t);t.updateBefore=f=>{const a=sp.renderTarget,b=t.renderTarget;if(a.width!==b.width||a.height!==b.height)b.setSize(a.width,a.height);go(f)};return t};const hq=quality==='high',mq=quality!=='low';
  const M=mq?mrt({output,normal:vec4(packNormalToRGB(normalView),1),velocity:vec4(velocity,0,1)}):mrt({output,velocity:vec4(velocity,0,1)});
  // see-through things (rain, spray, dust, fences, skid marks) must leave the motion and surface data of what is behind them alone, or the smoothing filter loses the karts
  const blend=new THREE.BlendMode(THREE.MaterialBlending);for(const n of['normal','velocity'])M.setBlendMode(n,blend);sp.setMRT(M);
  scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.transparent){m.mrtNode=mq?mrt({normal:vec4(0),velocity:vec4(0)}):mrt({velocity:vec4(0)});m.mrtNode.setBlendMode('velocity',blend).setBlendMode('normal',blend);m.needsUpdate=true}});
  const col=sp.getTextureNode('output'),dep=sp.getTextureNode('depth'),vel=sp.getTextureNode('velocity');let c=col;
  if(mq&&!off.ao){const nt=sp.getTexture('normal');nt.type=THREE.UnsignedByteType;const nn=sample(q=>unpackRGBToNormal(sp.getTextureNode('normal').sample(q)));const g=ao(dep,nn,camera);g.resolutionScale=.5*(up||1);if(up)sized.push(k=>g.resolutionScale=.5*k);g.samples.value=hq?12:8;g.radius.value=.55;g.scale.value=1.15;g.thickness.value=1;const at=g.getTextureNode(),ap=vec2(2.2).div(screenSize);let occ=at.sample(screenUV).r.mul(2);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])occ=occ.add(at.sample(screenUV.add(ap.mul(vec2(x,y)))).r.mul(x&&y?.75:1));occ=occ.div(9);c=vec4(col.rgb.mul(mix(1,occ,smoothstep(90,40,sp.getViewZNode().negate()))),col.a)}
  if(up){if(hq&&!off.dof)c=dof(small(c),sp.getViewZNode(),u.focus,u.range,u.bokeh.mul(u.dk));const t=taau(small(c),dep,vel,camera);t.maxVelocityLength=512*up;c=t}
  else if(!off.taa){const t=traa(c,dep,vel,camera);t.maxVelocityLength=512;c=t}
  if(!up&&hq&&!off.dof)c=dof(c,sp.getViewZNode(),u.focus,u.range,u.bokeh.mul(u.dk));
  // crisp the picture up after the temporal filter: contrast-limited sharpening from four neighbours
  c=convertToTexture(c);
  // drops on the glass of an onboard camera or a visor: small lenses that turn the picture upside down, grow, and are blown outwards by the wind
  const asp=screenSize.x.div(screenSize.y),h2=(p,k)=>{const n=p.x.mul(127.1).add(p.y.mul(311.7)).add(k);return vec3(fract(sin(n).mul(43758.55)),fract(sin(n.add(7.3)).mul(22578.15)),fract(sin(n.add(17.9)).mul(19642.35)))};
  const drops=Fn(()=>{const o=vec3(0).toVar();If(u.lens.greaterThan(.01),()=>{const p=screenUV.sub(.5).mul(vec2(asp,1)).toVar();
    for(const[n,sz,k,run]of[[8,.25,1,0],[15,.30,5,0],[29,.32,9,0],[52,.30,21,0],[12,.16,13,1]]){const q=p.mul(n).add(run?vec2(0,u.rush.mul(-1.5)):vec2(0)),id=floor(q),r0=h2(id,k),t=u.rush.mul(run?0:.35).add(time.mul(.06)).add(r0.z.mul(9)),cyc=floor(t),f=fract(t),r1=h2(id.add(cyc.mul(3.7)),k+31),d=fract(q).sub(.5).sub(r1.xy.sub(.5).mul(.5)).toVar(),
      // no drop is round: a wavy outline, and a little longer the way the wind and its weight pull it
      wav=sin(d.x.mul(17).add(r1.x.mul(40))).add(sin(d.y.mul(21).add(r1.y.mul(40)))).mul(.055).add(1),e=d.mul(vec2(r1.x.mul(.5).add(1),run?.30:r1.y.mul(.35).add(.62))),R_=float(sz).mul(r1.z.mul(r1.z).mul(.8).add(.22)).mul(sstep(0,.08,f)).mul(sstep(1,.7,f)).mul(r0.x.greaterThan(run?.80:.55).select(1,0)),l=length(e).mul(wav),k1=sstep(R_,R_.mul(.45),l).mul(R_.greaterThan(.01).select(1,0));
      o.assign(mix(o,vec3(d.div(n).mul(-2.3),.9),k1))}
    o.mulAssign(vec3(1,1,1).mul(sstep(0,.5,u.lens)))});return o})().toVar(),suv=screenUV.add(vec2(drops.x.div(asp),drops.y.negate().mul(-1))).clamp(.002,.998).toVar();
  const px=vec2(1).div(screenSize),n1=c.sample(suv.add(px.mul(vec2(1,0)))).rgb,n2=c.sample(suv.sub(px.mul(vec2(1,0)))).rgb,n3=c.sample(suv.add(px.mul(vec2(0,1)))).rgb,n4=c.sample(suv.sub(px.mul(vec2(0,1)))).rgb;const plain=c;c=vec4(plain.sample(suv).rgb,1);
  const lo=min(min(n1,n2),min(n3,n4)).min(c.rgb),hi=max(max(n1,n2),max(n3,n4)).max(c.rgb),sh=c.rgb.add(c.rgb.mul(4).sub(n1).sub(n2).sub(n3).sub(n4).mul(.42)).clamp(lo.mul(.9),hi.mul(1.08));
  const glow=off.bloom?null:bloom(plain,.16,.55,1.1);if(up&&glow){glow.setResolutionScale(.5*up);sized.push(k=>glow.setResolutionScale(.5*k))}
  let f=off.bloom?sh:sh.add(glow.rgb);
  // the air behind other cars is full of water: the further away, the less can be seen
  {const z=sp.getViewZNode().negate(),a=u.mist.mul(exp(z.mul(u.mist).mul(-.055)).oneMinus()).clamp(0,.96);f=mix(f,u.mistCol,a);f=f.mul(mix(1,1.07,drops.z))}
  const q=screenUV.sub(.5),vig=smoothstep(.95,.30,length(q.mul(vec2(1.1,1))));f=f.mul(mix(.72,1,vig)).mul(u.warm).mul(u.fade);
  let o=renderOutput(vec4(f,1));const l=luminance(o.rgb),gr=fract(sin(dot(screenCoordinate.xy.add(fract(time).mul(631)),vec2(12.9898,78.233))).mul(43758.5453)).sub(.5);
  o=vec4(mix(vec3(l),o.rgb,1.17).sub(.5).mul(1.10).add(.5).add(gr.mul(.028).mul(l.oneMinus().mul(.7).add(.3))),1);P.outputColorTransform=false;P.outputNode=o;return{P,u,up,scale:k=>{sp.setResolutionScale(k);for(const f of sized)f(k)},render:()=>{/* the lens blur counts in drawn points: keep it the same share of the screen however small the scene is drawn */const H=sp.renderTarget.height;if(H>1)u.dk.value=Math.min(1.1,H/(innerHeight*1.38));camera.updateProjectionMatrix();VP.copy(camera.projectionMatrix);P.render()}}}
