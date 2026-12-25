// Watches whole races through the director and measures the pictures. node coverage.mjs [races] [fps] [speed] [-v] [--mode=..] [--seed=n]
import {track as T,HALF} from '../../site/js/track.js';
import {Director} from '../../site/js/director.js';
import {Race} from '../../site/js/race.js';
import * as THREE from 'three/webgpu';
import {world} from './world.mjs';
const [,,N=4,FPS=60,SPEED=1]=process.argv,V=process.argv.includes('-v'),arg=n=>(process.argv.find(a=>a.startsWith('--'+n+'='))||'').slice(n.length+3),mode=arg('mode'),S0=+arg('seed')||1;
const W=await world();
const pct=(a,b)=>(100*a/Math.max(1,b)).toFixed(1)+'%',q=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a.length?+a[Math.floor((a.length-1)*p)].toFixed(2):0};
const tot={fr:0,in:0,size:0,los:0,under:0,ontrk:0,nan:0,tree:0},len=[],short=[],fovs=[],pans=[],sizes=[],flips=[0,0],names={},kinds={},stories={},fin=[],acc=[],miss={};let gaps=0,maxGap=0,simT=0,cost=0,frames=0,maxCost=0;
for(let r=0;r<+N;r++){
  const race=new Race(r+S0,process.argv.includes('--wet')||r%3===2?1:0),cam=new THREE.PerspectiveCamera(30,16/9,.1,2000),D=new Director(cam,W);if(mode)D.setMode(mode);if(arg('follow'))D.follow(+arg('follow'));
  let shot=null,t0=0,t=0,gap=0,prevAx=0,after=0,wasFin=false,rr=1;const v=new THREE.Vector3(),pose={},dir=new THREE.Vector3(),pd=new THREE.Vector3(),dt=1/FPS;
  while(after<24&&t<900){rr=(rr*48271)%2147483647;const d=dt*(.6+.8*rr/2147483647);race.step(d*SPEED);const c0=performance.now();D.update(d,race);const c1=performance.now()-c0;cost+=c1;frames++;if(frames>200)maxCost=Math.max(maxCost,c1);t+=d;simT+=d;if(race.state==='done')after+=d;
    const k=D.focus,p=D.pose(k,pose);cam.updateMatrixWorld(true);
    if(![cam.position.x,cam.position.y,cam.position.z,cam.quaternion.x,cam.quaternion.w,cam.fov,D.focusDist].every(Number.isFinite)){tot.nan++;continue}
    const c=D.shot,moving=c.rigid||c.kind==='chase';cam.getWorldDirection(dir);
    if(D.cut){if(shot){const l=t-t0;len.push(l);if(l<2.45)short.push([l.toFixed(2),shot.name,'>',c.name,D.story]);const fx=D.axis(cam.position.x,cam.position.z,k);if(!c.rigid&&prevAx){flips[1]++;if(Math.abs(fx)>.3&&Math.abs(prevAx)>.3&&fx*prevAx<0)flips[0]++}}
      if(V)console.log(t.toFixed(1).padStart(6),race.state.padEnd(5),'L'+k.lap,'s',String(Math.round(k.s)).padStart(3),k.drv.code,'P'+k.pos,D.story.padEnd(9),c.name,shot?'(prev '+(t-t0).toFixed(1)+'s)':'');
      shot=c;t0=t;names[c.name]=(names[c.name]||0)+1}
    else if(!moving){const ang=pd.angleTo(dir)/d;pans.push(ang/SPEED);acc.push(ang/SPEED/(cam.fov*Math.PI/180))}
    pd.copy(dir);prevAx=c.rigid?0:c.axis||0;kinds[c.type]=(kinds[c.type]||0)+d;stories[D.story]=(stories[D.story]||0)+d;
    if(race.order[0].fin&&!wasFin){wasFin=true;fin.push(race.order[0]===k?c.name:'LEADER NOT SHOWN '+k.drv.code+' '+c.name)}
    if(c.kind==='grid'||c.kind==='lights')continue;
    fovs.push(cam.fov);tot.fr++;const y=cam.position.y-W.h(cam.position.x,cam.position.z);if(y<.15)tot.under++;if(c.kind==='fixed'&&c.type!=='gantry'&&T.dist(cam.position.x,cam.position.z)<HALF+1.2)tot.ontrk++;if(D.inTree(cam.position.x,cam.position.y,cam.position.z))tot.tree++;
    if(c.kind==='helmet'||c.kind==='hoop'){tot.in++;tot.size++;tot.los++;gap=0;continue}
    v.set(p.x,p.y+.5,p.z).project(cam);const inn=v.z<1&&Math.abs(v.x)<.95&&Math.abs(v.y)<.95,dist=Math.hypot(p.x-cam.position.x,p.z-cam.position.z,p.y-cam.position.y),h=1/(2*dist*Math.tan(cam.fov*Math.PI/360));
    const los=D.los(cam.position.x,cam.position.y,cam.position.z,p.x,p.y+.2,p.z);if(c.kind!=='nose')sizes.push(h);if(inn)tot.in++;if(los)tot.los++;const ok=inn&&(c.kind==='nose'||h>(c.kind==='heli'?.045:.07)&&h<.62);if(ok)tot.size++;
    if(!ok||!los){const m=c.name+(inn?los?(h<.1?' small':' big'):' blocked':' out of frame');miss[m]=(miss[m]||0)+d}
    if(inn&&los){if(gap>maxGap)maxGap=gap;if(gap>.35){gaps++;if(V)console.log('   gap',gap.toFixed(2),c.name,'at',t.toFixed(1),'s',Math.round(k.s),'v',k.v.toFixed(0),'x',v.x.toFixed(2),v.y.toFixed(2),D.op.whip>0?'whip':'')}gap=0}else gap+=d}
}
console.log(`races ${N} at ${FPS} fps x${SPEED}, ${simT.toFixed(0)} s of pictures, NaN frames ${tot.nan}, director cost ${(cost/frames).toFixed(3)} ms mean ${maxCost.toFixed(1)} max`);
console.log('in frame',pct(tot.in,tot.fr),' in frame and sensible size',pct(tot.size,tot.fr),' line of sight',pct(tot.los,tot.fr),' gaps >0.35s',gaps,'longest',maxGap.toFixed(2));
console.log('misses (s)',Object.entries(miss).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>k+' '+v.toFixed(1)).join(', '));
console.log('kart height as share of frame p5/50/95',q(sizes,.05),q(sizes,.5),q(sizes,.95),' fov p5/50/95',q(fovs,.05),q(fovs,.5),q(fovs,.95));
console.log('shots',len.length,'length min/p10/50/90/max',q(len,0),q(len,.1),q(len,.5),q(len,.9),q(len,1),'under 2.45 s:',short.length,JSON.stringify(short.slice(0,12)));
console.log('pan rad/s p50/95/max',q(pans,.5),q(pans,.95),q(pans,1),' frame-heights/s p50/95/99',q(acc,.5),q(acc,.95),q(acc,.99),' line crossings',flips[0],'of',flips[1]);
console.log('underground',tot.under,'on track',tot.ontrk,'in tree',tot.tree);console.log('finish camera:',fin.join('; '));
const s=Object.values(kinds).reduce((a,b)=>a+b,0);console.log('time by type',Object.entries(kinds).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+pct(v,s)).join(', '));
console.log('time by story',Object.entries(stories).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+pct(v,s)).join(', '));console.log('shots used',Object.entries(names).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', '));
