// Dust, tyre smoke, spray from wet roads, wheel tracks in the water, and rain.
// Every puff is written once, when it is born: place, speed, size and life. The graphics card works out where it is now (air drag, weight, wind), so thousands cost next to nothing.
import {CS,CK} from './carclass.js';import * as THREE from 'three/webgpu';
import {step,attribute,abs,vec2,vec3,vec4,float,uv,varying,mix,smoothstep,length,texture,exp,floor,fract,max,min,dot,select,positionGeometry,positionWorld,cameraViewMatrix,cameraProjectionMatrix,cameraPosition,time,uniform,normalize,cross,sin,clamp} from 'three/tsl';
import {U,matte} from './world.js';
import {track as TRK} from './track.js';
const CAR=!!globalThis.VKR_CAR||TRK.info?.cls==='car',cl=(x,a,b)=>x<a?a:x>b?b:x,R=Math.random;
// how much water a class throws up: wide tyres and a big diffuser lift far more than a kart
const LIFT=CAR?{nat:.55,reg:.66,pro:.8,cha:.92,gp:1}[CK]||.6:.26;
// four puffs in one picture: two soft clouds of mist, two torn sheets of drops
const puffs=()=>{const S=256,H=S/2,d=new Uint8Array(S*S*4),G=64,g=new Float32Array(G*G).map(R),v=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,h=y-b,u=f*f*(3-2*f),w=h*h*(3-2*h),q=(i,j)=>g[(j&63)*G+(i&63)];return(q(a,b)*(1-u)+q(a+1,b)*u)*(1-w)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*w},fb=(x,y,o)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*v(x,y);x=x*2.03+7;y=y*2.03+3;a*=.5}return s};
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const tx=x>=H?1:0,ty=y>=H?1:0,px=(x%H+.5)/H*2-1,py=(y%H+.5)/H*2-1,o=tx*17+ty*31,r=Math.hypot(px,py),e=Math.max(0,1-r);let a;
    if(!ty){const n=fb(px*2.2+o,py*2.2+o,5);a=cl(e*e*(3-2*e)*(n*1.9-.28)*1.5,0,1)}
    else{const n=fb(px*5+o,py*1.7+o,5),m=fb(px*16+o,py*7+o,3);a=cl((e*1.25)**1.3*cl((n-.33)*2.8,0,1)*(.45+m*1.15),0,1)}
    const i=(y*S+x)*4;d[i]=d[i+1]=d[i+2]=255;d[i+3]=a*255}
  const t=new THREE.DataTexture(d,S,S);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};
export function buildFX(scene){
  const NT=CAR?4200:1500,NM=CAR?3000:700,NO=700,N=NT+NM+NO,quad=()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,1,3,2]);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);return g};
  const inst=(g,n,names)=>{const o={};for(const k of names){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);o[k]=a}g.instanceCount=n;return o};
  // only what was written since the last picture goes to the graphics card
  const ring=(n,at,base=0)=>{let h=0,from=0,cnt=0,drawn=-1,stale=false;return{next(){if(stale){stale=false;from=h;cnt=0}const i=h;h=(h+1)%n;cnt++;return base+i},
    fresh(){const t=globalThis.__calm?.tick??0;if(t!==drawn){drawn=t;stale=true}},get due(){return cnt>0&&!stale},mark(a){const c=Math.min(cnt,n),s=cnt>=n?0:from,e=s+c;a.addUpdateRange((base+s)*4,Math.min(c,n-s)*4);if(e>n)a.addUpdateRange(base*4,(e-n)*4)}}};
  const flush=(at,rings)=>{const R=rings.filter(r=>r.due);if(R.length)for(const a of Object.values(at)){a.clearUpdateRanges();for(const r of R)r.mark(a);a.needsUpdate=true}};
  const light=uniform(new THREE.Color(1,1,1)),T=uniform(0),wind=uniform(new THREE.Vector3(.5,0,.2));let now=0;
  const right=vec3(cameraViewMatrix[0].x,cameraViewMatrix[1].x,cameraViewMatrix[2].x),up=vec3(cameraViewMatrix[0].y,cameraViewMatrix[1].y,cameraViewMatrix[2].y),back=vec3(cameraViewMatrix[0].z,cameraViewMatrix[1].z,cameraViewMatrix[2].z);
  // ---- puffs: mist (few, long lives) and drops (many, short lives) have a share of the store each, so neither crowds the other out
  const g=quad(),at=inst(g,N,['pa','pb','pc','pd']),pools=[ring(NM,at,0),ring(NT,at,NM),ring(NO,at,NM+NT)],tex=puffs();const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false});
  {const pa=attribute('pa','vec4'),pb=attribute('pb','vec4'),pc=attribute('pc','vec4'),pd=attribute('pd','vec4'),age=T.sub(pa.w).toVar(),a=age.div(pb.w.max(.01)).toVar(),live=select(a.greaterThanEqual(0).and(a.lessThan(1)),float(1),float(0)),kind=floor(pd.w),drop=kind.clamp(0,1),seed=fract(pd.w),ek=exp(pd.z.mul(age).negate()).toVar(),tr=ek.oneMinus().div(pd.z),
     s=pd.x.add(pd.y.mul(exp(a.mul(-1.9)).oneMinus())).mul(live).toVar();
   const c=pa.xyz.add(pb.xyz.mul(tr)).add(wind.mul(age.sub(tr))).add(vec3(0,1,0).mul(age.mul(age).mul(mix(.10,-2.6,drop)))),cy=max(c.y,pa.y.add(s.mul(mix(.34,.12,drop)))),q=vec3(c.x,cy,c.z);
   // sheets of drops point along their flight, mist turns slowly
   const vel=pb.xyz.mul(ek).add(vec3(0,1,0).mul(age.mul(-5.2).mul(drop))),fl=vel.sub(back.mul(dot(vel,back))),L=length(fl),dir=mix(up,fl.div(L.max(.01)),smoothstep(.4,2.5,L).mul(drop)).normalize(),rt=normalize(cross(dir,back)),ang=seed.mul(6.28).add(age.mul(seed.sub(.5))).mul(drop.oneMinus()),X=rt.mul(ang.cos()).add(dir.mul(ang.sin())),Y=dir.mul(ang.cos()).sub(rt.mul(ang.sin()));
   // puffs that would fill the picture: only some of them are drawn, denser instead, or a pack in the rain would paint the screen seventy times over
   const part=clamp(float(.42).div(s.mul(cameraProjectionMatrix[1].y).div(length(cameraPosition.sub(q)).max(.6))),.16,1).toVar(),lot=fract(seed.mul(13.7)),kept=smoothstep(lot.sub(.1),lot,part).toVar(),s2=select(kept.greaterThan(.01),s,float(0)),more=varying(kept.mul(part.pow(-.85)));
   const w=q.add(X.mul(positionGeometry.x.mul(s2))).add(Y.mul(positionGeometry.y.mul(s2).mul(mix(1,1.55,drop))));m.positionNode=w;
   const vc=varying(pc),vq=varying(vec4(a,drop,seed,pa.y)),wy=varying(w.y),dist=varying(length(cameraPosition.sub(q))),near=smoothstep(.5,2.6,dist).mul(smoothstep(420,260,dist)),tile=vec2(select(vq.z.greaterThan(.5),float(.5),float(0)),vq.y.mul(.5)),d=texture(tex,uv().mul(.484).add(.008).add(tile)).a;
   const top=varying(positionGeometry.y.mul(ang.cos()).add(positionGeometry.x.mul(ang.sin()))),sunny=varying(U.sun.y.max(0));
   m.colorNode=vc.rgb.mul(light).mul(top.mul(.42).add(.95).add(d.oneMinus().mul(sunny).mul(.12)));
   m.opacityNode=vc.a.mul(more).mul(d).mul(near).mul(smoothstep(0,.07,vq.x)).mul(vq.x.oneMinus().pow(1.25)).mul(smoothstep(-.03,.30,wy.sub(vq.w))).clamp(0,.92)}
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;scene.add(o);
  const born=(x,y,z,vx,vy,vz,s,gr,life,c,al,drag=2.6,kind=0,ago=0,pool=2)=>{const i=pools[pool].next()*4,a=at.pa.array,b=at.pb.array,e=at.pc.array,d=at.pd.array;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=now-ago;b[i]=vx;b[i+1]=vy;b[i+2]=vz;b[i+3]=life;e[i]=c[0];e[i+1]=c[1];e[i+2]=c[2];e[i+3]=al;d[i]=s;d[i+1]=gr*life;d[i+2]=drag;d[i+3]=kind+R()*.98};
  // ---- sparks: thin glowing lines that jump once or twice and are gone within a second
  const NS=CAR?420:140,sg=quad(),sa=NS?inst(sg,NS,['sa','sb']):null,sr=NS?ring(NS,sa):null;if(NS){const a=attribute('sa','vec4'),b=attribute('sb','vec4'),age=T.sub(a.w).toVar(),u=age.div(b.w.max(.01)).toVar(),ok=select(u.greaterThanEqual(0).and(u.lessThan(1)),float(1),float(0)),place=t=>{const e=exp(t.mul(-1.5)).oneMinus().div(1.5);return vec3(a.x.add(b.x.mul(e)),a.y.add(abs(b.y.mul(t).sub(t.mul(t).mul(4.9))).mul(exp(t.mul(-2.2)))).add(.008),a.z.add(b.z.mul(e)))},
     p=place(age),q=place(age.sub(.016).max(0)),d=p.sub(q).toVar(),sd=normalize(cross(d.add(vec3(1e-5,0,0)),cameraPosition.sub(p))),far=length(cameraPosition.sub(p)),wd=max(float(.0055),far.mul(.0011).div(cameraProjectionMatrix[1].y.mul(.5))).mul(ok);const sm=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
     sm.positionNode=mix(q,p,positionGeometry.y.add(.5)).add(sd.mul(positionGeometry.x.mul(wd)));const f=varying(u),y=varying(positionGeometry.xy);sm.colorNode=mix(vec3(9,5.2,2.1),vec3(3.4,.75,.10),f);sm.opacityNode=f.oneMinus().pow(.7).mul(smoothstep(.5,.2,y.x.abs())).mul(y.y.add(.75).clamp(0,1));
     const so=new THREE.Mesh(sg,sm);so.frustumCulled=false;so.renderOrder=5;scene.add(so)}
  const sparks=(x,y,z,vx,vz,n=2)=>{if(!NS)return;for(;n>0;n--){const i=sr.next()*4,a=sa.sa.array,b=sa.sb.array,w=.55+.5*R();a[i]=x+(R()-.5)*.12;a[i+1]=y;a[i+2]=z+(R()-.5)*.12;a[i+3]=now-R()*.016;b[i]=vx*w+(R()-.5)*5;b[i+1]=.4+R()*R()*4.5;b[i+2]=vz*w+(R()-.5)*5;b[i+3]=.16+R()*.5}};
  // ---- tracks the tyres press into the water: darker and dull, they fill again within a few seconds
  const M=CAR?1800:900,tg=quad(),ta=inst(tg,M,['ta','tb']),tr_=ring(M,ta),tm=matte({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3},float(.12),float(.12));
  {const A=attribute('ta','vec4'),B=attribute('tb','vec4'),e=positionGeometry.y.add(.5),w=positionGeometry.x,ax=B.xyz.sub(A.xyz),sd=normalize(vec3(ax.z,0,ax.x.negate()).add(vec3(1e-5,0,0))),age=T.sub(A.w),ok=select(age.greaterThanEqual(0).and(age.lessThan(4.5)),float(1),float(0));
   tm.positionNode=mix(A.xyz,B.xyz,e).add(sd.mul(w.mul(B.w).mul(ok))).add(vec3(0,.012,0));tm.normalNode=cameraViewMatrix.mul(vec4(0,1,0,0)).xyz;tm.colorNode=vec3(.030,.031,.033);tm.roughnessNode=float(.52);const va=varying(age),vx=varying(w);
   tm.opacityNode=smoothstep(4.4,.2,va).pow(1.5).mul(smoothstep(.5,.30,vx.abs())).mul(.62).mul(U.wet)}
  const trk=new THREE.Mesh(tg,tm);trk.frustumCulled=false;trk.renderOrder=2;trk.receiveShadow=false;scene.add(trk);const last={};
  // ---- rain in three depths: single drops near the lens, a thinner veil further away, long streaks at the back
  const rains=[];const layer=(n,bx,by,ahead,wd,len,al,sp,n0,n1)=>{const rg=new THREE.InstancedBufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));rg.setIndex([0,1,2,1,3,2]);const s=new Float32Array(n*3);for(let i=0;i<n*3;i++)s[i]=R();rg.setAttribute('sd',new THREE.InstancedBufferAttribute(s,3));rg.instanceCount=n;rg.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);
    const rm=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide}),sd=attribute('sd','vec3'),box=vec3(bx,by,bx),centre=uniform(new THREE.Vector3()),fall=vec3(sd.x.mul(bx),sd.y.mul(by).sub(time.mul(sd.z.mul(2).add(sp))),sd.z.mul(bx).add(time.mul(1.2))),w=fract(fall.sub(centre).div(box)).sub(.5).mul(box).add(centre),side=normalize(cross(vec3(0,1,0),cameraPosition.sub(w)));
    rm.positionNode=w.add(side.mul(positionGeometry.x.mul(wd).mul(float(3.2).div(cameraProjectionMatrix[1].y).min(1)))).add(vec3(0,1,-.14).mul(positionGeometry.y.mul(len)));rm.colorNode=vec3(.72,.77,.84).mul(light);const near=varying(smoothstep(n0,n1,length(cameraPosition.sub(w)))),edge=varying(positionGeometry.xy),dry=CAR?varying(step(-104,w.x).mul(step(w.x,80.8)).mul(step(-97,w.z)).mul(step(w.z,-83.6)).oneMinus()):float(1);/* none inside the pit garages */rm.opacityNode=float(al).mul(dry).mul(U.wet).mul(near).mul(float(1).sub(edge.x.abs().mul(2).pow(2))).mul(smoothstep(0,.25,edge.y)).mul(smoothstep(1,.6,edge.y)); // a drop right at the lens would read as a white bar
    const rain=new THREE.Mesh(rg,rm);rain.frustumCulled=false;rain.renderOrder=6;scene.add(rain);rains.push({rain,centre,ahead})};
  layer(4600,18,11,7,.0045,.32,.26,8.5,1,3.2);layer(4200,56,26,24,.011,.62,.15,8.8,8,14);layer(3200,150,60,72,.030,1.5,.085,9,30,48);
  // ---- who throws what
  let thin=1;const acc={},due=(id,rate,dt)=>{const n=(acc[id]||0)+rate*dt,k=Math.floor(n);acc[id]=n-k;return k},was=new THREE.Vector3();let first=true;
  const WATER=[.60,.64,.69],MUD=[.42,.38,.31],pt=new THREE.Vector3();
  // the spray of one car. ago: how long ago (0: now), used to fill the air behind the cars after a cut to another camera
  const spray=(k,dt,wet,dist,past)=>{const v=k.v,q=cl((v-7)/52,0,1)**.72,sy=Math.sin(k.yaw),cy=Math.cos(k.yaw),far=(dist>150?dist>300?.22:.45:1)*thin,big=far<.4?1.6:far<.75?1.3:1,hw=CAR?[CS.tf/2,CS.tr/2]:[.52,.61],wb=CAR?CS.wb:1.045,wet_=wet*(CAR?1:1),d=k.b?.d??0,edge=CAR?1+.45*cl((Math.abs(d)-3.6)/2,0,1):1;
    const put=(lx,lz,ago)=>{const b=lz-v*ago;pt.set(k.x+sy*b+cy*lx,k.y+.04,k.z+cy*b-sy*lx);return pt};
    for(let i=0;i<4;i++){const rear=i>1,wh=(k.wheels||[])[i]||{},s=i%2?-1:1,lx=s*hw[rear?1:0],lz=rear?-.22:wb-.2,c=wh.grass?MUD:WATER,n=due(k.id*8+i,v*(rear?.80:.42)*far*Math.sqrt(LIFT)*edge,dt),L=LIFT*(rear?1:.55);
      for(let j=0;j<n;j++){const ago=past?R()*past:R()*dt,p=put(lx+(R()-.5)*(rear?.30:.2),lz,ago),out=s*(R()*1.6-.1)*(rear?.8:1.1)*(edge>1?1.5:1),f=v*(.30+.22*R()),h=(1.1+q*9*L)*(.3+.9*R());
        born(p.x,p.y,p.z,sy*f+cy*out,h,cy*f-sy*out,(.26+.34*q)*big*(CAR?1:.6),(1.8+4.2*q*L)*big,(.50+.55*q*L)*(.75+.5*R()),c,(rear?.54:.30)*wet_*(.45+.55*q)/Math.sqrt(big),2.1,1,ago,1)}}
    // mist: what the wake of the whole car carries along, much more of it the faster it goes
    const n=due(k.id*8+4,v*.62*far*LIFT*(.25+.75*q),dt);for(let j=0;j<n;j++){const ago=past?R()*past*1.6:R()*dt,p=put((R()-.5)*1.5,-.9-R()*.8,ago),f=v*(.22+.25*R()),o_=(R()-.5)*2.4;
      born(p.x,p.y+.25,p.z,sy*f+cy*o_,(.8+3.4*q)*(.3+R()),cy*f-sy*o_,(.7+.5*q)*big,(1.4+1.6*q)*LIFT*big,(1.5+1.9*q)*(.7+.6*R()),WATER,.26*wet_*(.3+.7*q)/Math.sqrt(big),1.25,0,ago,0)}
    // the red lamp at the back lights the water around it
    if(CAR&&dist<160&&(now*3.2+k.id*.37)%1<.55){const p=put(0,-1.35,0);born(p.x,p.y+.30,p.z,sy*v,0,cy*v,.35+.4*q,.1,Math.max(.03,dt*1.7),[1.35,.07,.05],.20*q,.01,0,0)}
    // wheel tracks: a new piece every two metres
    if(!past&&dist<140&&k.b!==undefined){const e=last[k.id]||(last[k.id]={x:k.x,z:k.z,p:null}),m2=Math.hypot(k.x-e.x,k.z-e.z);if(m2>40){e.x=k.x;e.z=k.z;e.p=null}else if(m2>(dist<50?1.6:3.2)){const now_=[1,-1].map(s=>[k.x+cy*s*hw[1],k.y,k.z-sy*s*hw[1]]);if(e.p)for(let i=0;i<2;i++){const u=tr_.next()*4,a=ta.ta.array,b=ta.tb.array;a.set([...e.p[i],now],u);b.set([...now_[i],(CAR?.34:.16)],u)}e.p=now_;e.x=k.x;e.z=k.z}}};
  let mist=0,ground=null;
  return{sparks,born,set thin(v){thin=v},light,get mist(){return mist},set ground(f){ground=f},reset(){for(const a of[at.pa,ta.ta,...(sa?[sa.sa]:[])]){for(let i=3;i<a.array.length;i+=4)a.array[i]=-1e4;a.clearUpdateRanges();a.needsUpdate=true}for(const k in last)delete last[k];first=true},
    update(dt,race,cam,fwd,wet,still){const on=wet>.05||still===true;for(const r of rains){r.rain.visible=on;r.centre.value.copy(cam).addScaledVector(fwd,r.ahead)}trk.visible=on;now+=dt;T.value=now;for(const r of pools)r.fresh();sr?.fresh();tr_.fresh();wind.value.set(.35+.35*U.wind.value,0,.25*U.wind.value);
      const cut=first||was.distanceTo(cam)>45;was.copy(cam);let mw=0;
      if(dt>0)for(const k of race.karts){const dx=k.x-cam.x,dz=k.z-cam.z,dist=Math.hypot(dx,dz);
        if(wet>.05&&k.v>5){if(dist<420){if(cut&&dist<260)spray(k,1.3,wet,dist,1.3);spray(k,dt,wet,dist,0)}
          // how much of this car's mist hangs around the camera
          if(dist<90){const sy=Math.sin(k.yaw),cy=Math.cos(k.yaw),la=Math.abs(dx*cy-dz*sy),be=(cam.x-k.x)*sy+(cam.z-k.z)*cy;if(be<-2.2)mw+=cl((k.v-12)/50,0,1)*LIFT*Math.exp(be/34)*cl(1.35-la/(3+(-be)*.10),0,1)*cl(1.5-(cam.y-k.y)/5,0,1)}}
        if(dist>130)continue;const sy=Math.sin(k.yaw),cy=Math.cos(k.yaw);(k.wheels||[]).forEach((wh,i)=>{let rate=0,c,al,gr,life,sz,up_=.3,carry=.45,drag=2.6,kind=0;
          if(wet>.05){if(!(wh.grass&&k.v>5&&i>1))return;rate=k.v*.5;c=MUD;al=.30;gr=1.3;life=.8;sz=.2;up_=2.4;carry=.4;kind=1}
          else if(wh.grass&&k.v>3){rate=k.v*2.2;c=[.36,.30,.20];al=.42;gr=2.0;life=1.6;sz=.3;up_=1.1}
          else if(i>1&&k.f0?.burning&&k.b.wr[i-2]*.283>k.v+2.5){rate=75;c=[.72,.72,.73];al=.34;gr=1.9;life=1.9;sz=.32;up_=.5;carry=.12}   // burnout before the grid
          else if(CAR&&i>1&&k.go==='spin'&&race.t<k.react+k.goT&&k.v<24){rate=60;c=[.70,.70,.71];al=.26;gr=1.8;life=1.4;sz=.26;up_=.45;carry=.15}   // too much throttle at the start
          else if(wh.slide>.62&&k.v>6){rate=(wh.slide-.5)*42;c=[.62,.62,.62];al=.14;gr=1.7;life=.9;sz=.16;up_=.25;carry=.25}
          if(!rate)return;const lx=(i%2?-1:1)*(CAR?i<2?CS.tf/2:CS.tr/2:i<2?.52:.61),lz=i<2?CAR?CS.wb:1.045:0,x=k.x+sy*lz+cy*lx,z=k.z+cy*lz-sy*lx;for(let n=due(k.id*8+i,rate,dt);n>0;n--)born(x+(R()-.5)*.15,k.y+.05,z+(R()-.5)*.15,sy*k.v*carry+(R()-.5)*1.1,up_*(.5+R()),cy*k.v*carry+(R()-.5)*1.1,sz*(.7+R()*.6),gr,life*(.7+R()*.6),c,al,drag,kind)})}
      // drops bursting on the road in front of a low camera
      if(dt>0&&wet>.05&&ground){const y0=ground(cam.x+fwd.x*6,cam.z+fwd.z*6);if(cam.y-y0<4.5)for(let n=due('spl',620*wet,Math.min(dt,.05));n>0;n--){const r=2+R()*R()*22,a=(R()-.5)*1.5,x=cam.x+(fwd.x*Math.cos(a)-fwd.z*Math.sin(a))*r,z=cam.z+(fwd.z*Math.cos(a)+fwd.x*Math.sin(a))*r;if(CAR&&x>-104&&x<80.8&&z>-97&&z<-83.6)continue;born(x,ground(x,z)-.01,z,0,.5+R()*.5,0,.035,.35,.13+R()*.08,WATER,.55,2,1)}}
      first=false;mist+=((wet>.05?1-Math.exp(-mw*1.25):0)-mist)*(cut?1:1-Math.exp(-dt*3.5));flush(at,pools);flush(ta,[tr_]);if(sa)flush(sa,[sr])}}}
