// Camera and film look (no motion blur: the owner does not want it): ambient occlusion, temporal anti-aliasing, depth of field, glow, grade and grain.
import * as THREE from 'three/webgpu';
import {pass,mrt,output,normalView,velocity,uniform,vec2,vec3,vec4,float,uv,mix,smoothstep,length,renderOutput,luminance,time,fract,sin,dot,screenUV,screenCoordinate,packNormalToRGB,unpackRGBToNormal,sample,convertToTexture,max,min,screenSize} from 'three/tsl';
import {ao} from '../lib/tsl/GTAONode.js';import {traa} from '../lib/tsl/TRAANode.js';import {dof} from '../lib/tsl/DepthOfFieldNode.js';import {bloom} from '../lib/tsl/BloomNode.js';
export function buildPost(renderer,scene,camera,quality,off={}){
  const P=new THREE.RenderPipeline(renderer),u={focus:uniform(20),range:uniform(16),bokeh:uniform(1.2),warm:uniform(new THREE.Color(1,1,1)),fade:uniform(1)};
  const sp=pass(scene,camera);const hq=quality==='high',mq=quality!=='low';
  const M=mq?mrt({output,normal:vec4(packNormalToRGB(normalView),1),velocity:vec4(velocity,0,1)}):mrt({output,velocity:vec4(velocity,0,1)});
  // see-through things (rain, spray, dust, fences, skid marks) must leave the motion and surface data of what is behind them alone, or the smoothing filter loses the karts
  const blend=new THREE.BlendMode(THREE.MaterialBlending);for(const n of['normal','velocity'])M.setBlendMode(n,blend);sp.setMRT(M);
  scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.transparent){m.mrtNode=mq?mrt({normal:vec4(0),velocity:vec4(0)}):mrt({velocity:vec4(0)});m.mrtNode.setBlendMode('velocity',blend).setBlendMode('normal',blend);m.needsUpdate=true}});
  const col=sp.getTextureNode('output'),dep=sp.getTextureNode('depth'),vel=sp.getTextureNode('velocity');let c=col;
  if(mq&&!off.ao){const nt=sp.getTexture('normal');nt.type=THREE.UnsignedByteType;const nn=sample(q=>unpackRGBToNormal(sp.getTextureNode('normal').sample(q)));const g=ao(dep,nn,camera);g.resolutionScale=.5;g.samples.value=hq?12:8;g.radius.value=.55;g.scale.value=1.15;g.thickness.value=1;const at=g.getTextureNode(),ap=vec2(2.2).div(screenSize);let occ=at.sample(screenUV).r.mul(2);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])occ=occ.add(at.sample(screenUV.add(ap.mul(vec2(x,y)))).r.mul(x&&y?.75:1));occ=occ.div(9);c=vec4(col.rgb.mul(mix(1,occ,smoothstep(90,40,sp.getViewZNode().negate()))),col.a)}
  if(!off.taa){const t=traa(c,dep,vel,camera);t.maxVelocityLength=512;c=t}
  if(hq&&!off.dof)c=dof(c,sp.getViewZNode(),u.focus,u.range,u.bokeh);
  // crisp the picture up after the temporal filter: contrast-limited sharpening from four neighbours
  c=convertToTexture(c);const px=vec2(1).div(screenSize),n1=c.sample(screenUV.add(px.mul(vec2(1,0)))).rgb,n2=c.sample(screenUV.sub(px.mul(vec2(1,0)))).rgb,n3=c.sample(screenUV.add(px.mul(vec2(0,1)))).rgb,n4=c.sample(screenUV.sub(px.mul(vec2(0,1)))).rgb;
  const lo=min(min(n1,n2),min(n3,n4)).min(c.rgb),hi=max(max(n1,n2),max(n3,n4)).max(c.rgb),sh=c.rgb.add(c.rgb.mul(4).sub(n1).sub(n2).sub(n3).sub(n4).mul(.42)).clamp(lo.mul(.9),hi.mul(1.08));
  let f=off.bloom?sh:sh.add(bloom(c,.16,.55,1.1).rgb);
  const q=screenUV.sub(.5),vig=smoothstep(.95,.30,length(q.mul(vec2(1.1,1))));f=f.mul(mix(.72,1,vig)).mul(u.warm).mul(u.fade);
  let o=renderOutput(vec4(f,1));const l=luminance(o.rgb),gr=fract(sin(dot(screenCoordinate.xy.add(fract(time).mul(631)),vec2(12.9898,78.233))).mul(43758.5453)).sub(.5);
  o=vec4(mix(vec3(l),o.rgb,1.17).sub(.5).mul(1.10).add(.5).add(gr.mul(.028).mul(l.oneMinus().mul(.7).add(.3))),1);P.outputColorTransform=false;P.outputNode=o;return{P,u,render:()=>P.render()}}
