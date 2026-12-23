import re
p='new/world.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]);s=s.replace(a,b)
# ---- painted markings
r("quad=(s,d,l,w,k)=>{","quad=(s,d,l,w,k)=>{const C=Array.isArray(k)?k:[k*.56,k*.56,k*.56];")
r("pos.push(o.x,o.y+.008,o.z);c.push(k)}","pos.push(o.x,o.y+.008,o.z);c.push(...C)}")
r("b<20;b++)quad(.1+a*.4,-3.8+b*.4","b<22;b++)quad(.1+a*.4,-4.2+b*.4")
r("   const m=std({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,transparent:true,depthWrite:false}),p=positionWorld.xz,n=nz(p,1.35),k=attribute('k','float');m.colorNode=vec3(k.mul(.56))","""   // figures made of bars, for grid places and the pit limit; `f` maps figure space (u right, v up) to the ground
   const tri=(q,C)=>{const b=pos.length/3;for(const[x,y,z]of q){pos.push(x,y,z);c.push(...C)}idx.push(b,b+1,b+2);if(q.length>3)idx.push(b,b+2,b+3)},WH=[.56,.56,.54],SEG=[119,36,93,109,46,107,123,37,127,111];
   const num=(t,f,H,C=WH)=>{const w=H*.55,b=H*.15;[...t].forEach((ch,k)=>{const x0=(k-(t.length-1)/2)*(w+b*1.6)-w/2,g=SEG[+ch];[[0,H-b,w,b],[0,H/2,b,H/2],[w-b,H/2,b,H/2],[0,H/2-b/2,w,b],[0,0,b,H/2],[w-b,0,b,H/2],[0,0,w,b]].forEach(([x,y,a,h],q)=>{if(g>>q&1)tri([[x,y],[x+a,y],[x+a,y+h],[x,y+h]].map(([u,v])=>f(x0+u,v)),C)})})};
   for(let p=0;p<14;p++){const s=-6-p*4.2+1.25,d=(p%2?-1:1)*3.55;num(''+(p+1),(u,v)=>{const o=T.pos(s+v,d-u,{});return[o.x,o.y+.008,o.z]},.6)}
   // bands along the run-off: blue in the braking zones, green behind the exit kerbs, white at the outer edge
   const vy=(i,s,e)=>{const v=W.verge(i,s);let k=0;while(k<v.length-2&&v[k+1][0]<HALF+e)k++;const[a,ya]=v[k],[b,yb]=v[k+1];return ya+(yb-ya)*Math.max(0,Math.min(1,(HALF+e-a)/(b-a)))},kerbAt=(i,b)=>KERBS.some(([a,n,q])=>(q>0?0:1)===b&&((i-a+T.N)%T.N)<=n);
   for(const b of[0,1]){const sg=b?-1:1,at=(i,e)=>{const d=(HALF+e)*sg;return[T.X[i]+T.TZ[i]*d,T.Y[i]+vy(i,sg,e)+.010,T.Z[i]-T.TX[i]*d]};
     for(let i=0;i<T.N;i++){const j=T.m(i+1),t0=TARMAC[b][i]-HALF,t1=TARMAC[b][j]-HALF;if(!(t0>.5&&t1>.5))continue;let mx=0;for(let q=-60;q<=60;q++){const v=TARMAC[b][T.m(i+q)];if(!v){if(q>0)break;mx=0}else mx=Math.max(mx,v-HALF)}const band=(a0,b0,a1,b1,C)=>{if(b0>a0+.02||b1>a1+.02)tri([at(i,a0),at(i,Math.max(a0,b0)),at(j,Math.max(a1,b1)),at(j,a1)].slice()[b?'reverse':'slice'](),C)};
       const k=kerbAt(i,b)?1.02:.12;if(mx>3)for(const[e,w,C]of[[1.25,.62,[.025,.085,.33]],[2.5,.62,[.025,.085,.33]],[3.75,.62,[.025,.085,.33]]])band(e,Math.min(e+w,t0-.2),e,Math.min(e+w,t1-.2),C);else band(k,t0-.12,k,t1-.12,[.028,.17,.07]);band(t0-.12,t0,t1-.12,t1,WH)}}
   // lane into the servicing park
   const wl=(ax,az,bx,bz,w,C=WH)=>{const l=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/l*w/2,nz_=(bx-ax)/l*w/2,K=Math.ceil(l/1.5);for(let q=0;q<K;q++){const P=(t,e)=>{const x=ax+(bx-ax)*t+nx*e,z=az+(bz-az)*t+nz_*e;return[x,h(x,z)+.028,z]};tri([P(q/K,-1),P(q/K,1),P((q+1)/K,1),P((q+1)/K,-1)].reverse(),C)}};
   for(let q=0;q<6;q++)wl(-59+q*2.4,-66.78,-57.8+q*2.4,-66.78,.12);wl(-44.6,-66.78,-24,-66.78,.14);wl(-59.4,-66.7,-51,-70.05,.12);wl(-51,-70.05,-32,-70.25,.12);wl(-30.2,-71.6,-20.6,-71.6,.3);
   for(const x of[-48,-38]){wl(x,-68.4,x+1.6,-68.4,.16);tri([[x+1.6,-68.85],[x+1.6,-67.95],[x+2.7,-68.4]].map(([a,b])=>[a,h(a,b)+.028,b]).reverse(),WH)}num('25',(u,v)=>[-43.6+v*1.6,h(-43,-68.4)+.028,-68.4+u],1);
   const m=std({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,transparent:true,depthWrite:false,side:THREE.DoubleSide}),p=positionWorld.xz,n=nz(p,1.35),k=attribute('k','vec3');m.colorNode=k""")
r("{k:[c,1]}","{k:[c,3]}")
# ---- helper to build in local space and turn into place
r("  const solid=(x0,x1,z0,z1,h)=>","""  const EX=group(),turn=(l,x,y,z,ry)=>{const M=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);for(const k of['B','S'])for(const q of l[k]){q.applyMatrix4(M);EX[k].push(q)}}; // EX: hard objects spread over the whole circuit
  const solid=(x0,x1,z0,z1,h)=>""")
# ---- tyres behind foam blocks at the end of the straights
r("const d=HALF+9.5,x=T.X[i]","const d=HALF+9.5+.95*foam(i,s),x=T.X[i]")
r("  {const outer=[],pts=[];","""  {const n_=x=>Math.round(x/T.ds),foam=(i,s)=>{let f=0;for(const c of BIG)if(c.s===-s){let q=(i-c.a+n_(6)+T.N)%T.N;const l=n_(6)+Math.min(c.b-c.a,n_(26));if(q<=l)f=Math.max(f,ss(q,0,6)*ss(l-q,0,6))}return f};
   const outer=[],pts=[];""")
r("  // ================================================================ fence and banners","""  // foam barrier blocks strapped together in front of the tyres where the straights end
  for(const c of BIG){const s=-c.s,d=HALF+9.62,l=group();let x0=null,z0=null,k=0;for(let i=c.a-Math.round(3/T.ds);(i-c.a)*T.ds<Math.min((c.b-c.a)*T.ds,26)-3;i++){const j=T.m(i),x=T.X[j]+T.TZ[j]*d*s,z=T.Z[j]-T.TX[j]*d*s;if(T.dist(x,z)<d-.35){x0=null;continue}if(x0==null){x0=x;z0=z;continue}const D=Math.hypot(x-x0,z-z0);if(D<1.52)continue;const cx=(x+x0)/2,cz=(z+z0)/2,ry=Math.atan2(-(z-z0),x-x0),y=h(cx,cz),C=[[.42,.02,.018],[.58,.57,.54],[.03,.09,.33],[.58,.57,.54]][(k++)%4],P=(g,C,ro)=>{g.rotateY(ry);g.translate(cx,y,cz);EX.B.push(paintG(g,C,ro))};
     P(bx(D-.03,.50,.60,0,.27,0),C,.55);P(bx(D-.03,.50,.60,0,.84,0),C,.55);P(bx(D-.12,.10,.50,0,.55,0),[.03,.03,.03],.8);P(bx(D-.2,.05,.46,0,1.11,0),C,.55);P(bx(.05,1.0,.64,D/2,.56,0),[.02,.02,.022],.7);W.tyres.push([cx,cz]);x0=x;z0=z}}
  // ================================================================ fence and banners""")
# ---- sponsor boards beside the straights
r("   const at=canvas(2048,2048,c=>{BRANDS","""   W.low=[];const boards=(pts,e0,nx0,nz0)=>{for(let q=0;q<pts.length-1;q++){if(q%6===5)continue;const a=pts[q],b=pts[q+1],cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,s=Math.hypot(b[0]-a[0],b[1]-a[1]);if(T.dist(cx,cz)<HALF+4||W.inGravel(cx,cz)||W.tyres.some(p=>Math.hypot(p[0]-cx,p[1]-cz)<2.2)||placed.some(p=>p.near&&Math.hypot(p.x-cx,p.z-cz)<2.4))continue;let nx=-(b[1]-a[1])/s,nz_=(b[0]-a[0])/s;if(nx*nx0+nz_*nz0<0){nx=-nx;nz_=-nz_}W.banners.push([(e0+Math.floor(q/6)*3)%8,s,cx+nx*.03,cz+nz_*.03,Math.atan2(nx,nz_),h(...a),h(...b),a]);W.low.push([a[0],a[1],1.1],[cx,cz,1.1],[b[0],b[1],1.1]);
       for(const t of[.04,.96]){const x=a[0]+(b[0]-a[0])*t-nx*.05,z=a[1]+(b[1]-a[1])*t-nz_*.05,y=h(x,z);strut(EX,P3(x,y-.1,z),P3(x,y+1.05,z),.022,5);strut(EX,P3(x,y+.8,z),P3(x-nx*.5,y,z-nz_*.5),.016,4)}}};
   {const row=[];for(let x=-12;x<=54;x+=3)row.push([x,-71.45]);boards(row,3,0,1);for(const[s0,s1,d,e]of[[16,76,-11.4,0],[214,258,-11.2,5],[700,754,-11.2,2],[1030,1088,11.2,6],[542,556,11,1],[590,640,-11.4,4]]){const p=[];for(let q=s0;q<=s1;q+=3){const o=T.pos(q,d,{});p.push([o.x,o.z])}const o=T.pos((s0+s1)/2,0,{}),m=p[p.length>>1];boards(p,e,o.x-m[0],o.z-m[1])}}
   const at=canvas(2048,2048,c=>{BRANDS""")
# ---- stands, arches, painted grass
r("  // ================================================================ start gantry","""  // open terraces at the two best overtaking corners, built facing +z and turned into place
  {const terrace=(x,z,ry,len,rows,e)=>{const l=group(),c=Math.cos(ry),n=Math.sin(ry),W2=(a,b)=>[x+c*a+n*b,z-n*a+c*b],dz=rows*.82;let y=-99;for(const a of[-len/2,0,len/2])for(const b of[0,-dz])y=Math.max(y,h(...W2(a,b)));y+=.05;
     for(let r=0;r<rows;r++){const Y=.36*(r+1),Z=-r*.82-.41;box(l,len,.07,.84,0,Y,Z,[.36,.36,.35],.8);box(l,len,.34,.04,0,Y-.19,Z+.41,[.20,.21,.22],.7);for(let k=0;k<3;k++)box(l,len/3-.5,.05,.32,(k-1)*len/3,Y+.42,Z-.16,(k+r)%2?[.045,.12,.33]:[.40,.03,.03],.45);for(let k=0;k<6;k++)box(l,.06,.38,.06,-len/2+.6+k*(len-1.2)/5,Y+.2,Z-.16,0x3a3d40,.6);
       for(let q=.8;q<len-.8;q+=.62)if(R()<.5&&Math.abs((q%(len/3))-len/3/2)<len/6-.4){const[a,b]=W2(q-len/2,Z+.14);W.seats.push([a,y+Y+.03,b,ry])}}
     const top=.36*rows,zb=-dz-.05;for(let k=0;k<=6;k++){const a=-len/2+k*len/6;strut(l,P3(a,-1.6,zb),P3(a,top+1.15,zb),.035);strut(l,P3(a,-1.6,-.1),P3(a,1.15,-.0),.03);strut(l,P3(a,-.6,-.1),P3(a,top-.1,zb),.025);if(k<6){strut(l,P3(a,-.8,zb),P3(a+len/6,top-.1,zb),.022);strut(l,P3(a+len/6,-.8,zb),P3(a,top-.1,zb),.022)}}
     for(const q of[.45,.8,1.15])strut(l,P3(-len/2,top+q,zb),P3(len/2,top+q,zb),.022);for(const q of[.75,1.15])strut(l,P3(-len/2,q,.02),P3(len/2,q,.02),.022);for(const E of[-1,1])for(const q of[.5,1.1])strut(l,P3(E*len/2,.36+q,-.1),P3(E*len/2,top+q,zb),.022);
     box(l,len,.7,.05,0,.30,.06,e,.5);turn(l,x,y,z,ry);const P=[[-len/2,.4],[len/2,.4],[-len/2,-dz-.4],[len/2,-dz-.4]].map(p=>W2(...p)),X=P.map(p=>p[0]),Z=P.map(p=>p[1]);solid(Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z),2.9)};
   terrace(119.6,-52,-Math.PI/2,27,6,[.03,.09,.33]);terrace(-107.6,72,Math.PI/2,27,6,[.42,.02,.018])}
  // sponsor arches over two straights
  W.spans=[{s:1.2,w:7.9,y0:4.05,y1:5.85}];
  {const pl=[],y0=4.55;[[563,2],[1062,5]].forEach(([s,e],k)=>{const o=T.pos(s,0,{}),l=group(),C=new THREE.Color(BRANDS[e][1]).toArray();for(const E of[-7.2,7.2]){for(const[a,b]of[[-.26,-.26],[.26,-.26],[-.26,.26],[.26,.26]])strut(l,P3(E+a,-.8,b),P3(E+a,y0+1.2,b),.035);box(l,.62,2.7,.62,E,1.45,0,C,.5);box(l,1.3,.45,1.3,E,-.02,0,[.36,.35,.33],.9);for(let q=0;q<4;q++)strut(l,P3(E-.26,2.8+q*.5,.26),P3(E+.26,3.3+q*.5,.26),.016,5),strut(l,P3(E+.26,2.8+q*.5,-.26),P3(E-.26,3.3+q*.5,-.26),.016,5)}
     for(const[a,b]of[[-.26,y0],[.26,y0],[-.26,y0+1.2],[.26,y0+1.2]])strut(l,P3(-7.5,b,a),P3(7.5,b,a),.035);for(let q=0;q<20;q++)strut(l,P3(-7.2+q*.72,y0+1.2,-.26),P3(-6.48+q*.72,y0+1.2,.26),.014,4);turn(l,o.x,o.y,o.z,o.h);
     for(const f of[0,1]){const g=new THREE.PlaneGeometry(13.2,1.16),t=g.attributes.uv;for(let i=0;i<4;i++)t.setY(i,(1-k)/2+t.getY(i)/2);g.translate(0,y0+.6,.32);g.rotateY(o.h+f*Math.PI);g.translate(o.x,o.y,o.z);pl.push(g)}W.spans.push({s,w:7.6,y0:y0-.08,y1:y0+1.28})});
   const m=std({roughness:.55});m.colorNode=texture(canvas(2048,360,(c,w,hh)=>[2,5].forEach((e,i)=>{const[t,b,f]=BRANDS[e];c.fillStyle=b;c.fillRect(0,i*180,w,180);c.fillStyle=f;c.fillRect(0,i*180+158,w,10);c.font=`italic 900 128px ${FONT}`;c.textAlign='center';c.textBaseline='middle';for(const x of[.24,.76])c.fillText(t,x*w,i*180+84,900)}))).rgb.mul(.8);add(mergeGeometries(pl),m,true)}
  // sponsors sprayed on the infield grass, read from the air and the stands
  {const L4=[[52,-49.2,0,17,4.6,0],[-83,-47.5,0,15,4.4,3],[85.5,54,-Math.PI/2,14,4.2,7],[-62,72.4,0,15,4.4,5],[-68,10,0,15,4.4,2]],gs=L4.map(([x,z,ry,w,d,e],k)=>{const g=new THREE.PlaneGeometry(w,d,24,8);g.rotateX(-Math.PI/2);g.rotateY(ry);g.translate(x,0,z);const p=g.attributes.position,t=g.attributes.uv;for(let i=0;i<p.count;i++){p.setY(i,h(p.getX(i),p.getZ(i))+.035);t.setY(i,1-(k+1)/5+t.getY(i)/5)}g.computeVertexNormals();return g});
   const tx=texture(canvas(1024,1280,c=>{L4.forEach(([,,,,,e],k)=>{c.fillStyle='#fff';c.font=`italic 900 170px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(BRANDS[e][0],512,k*256+128,960);c.fillRect(60,k*256+222,904,14)})},false)),m=matte({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),p=positionWorld.xz,n=nz(p,1.1),n2=nz(p,.31);
   m.colorNode=vec3(.44,.45,.42).mul(n.x.mul(.08).add(1)).mul(mix(1,.6,U.wet)).mul(shadeOf(p));m.opacityNode=tx.a.mul(smoothstep(-1.5,.2,n2.x.add(n.z.mul(.6)))).mul(.82);m.roughnessNode=float(.9);add(mergeGeometries(gs),m)}
  // ================================================================ start gantry""")
r("  const PW=","  const PW=") if False else None
# ---- weighing area and rescue post
r("const car=(x,z,c,van)=>{const y=h(x,z),","const car=(x,z,c,van,g=G0)=>{const y=h(x,z),")
r("  {const g=group(),awn=0xe8e8e6,","  {const g=group(),G0=g,awn=0xe8e8e6,")
r("   // trucks, vans, cars\n","""   // weighing area just inside the park gate: scale plate with ramps, read-out, canopy
   {const x=-47.5,z=-80,y=h(x,z);box(g,1.7,.10,2.3,x,y+.07,z,[.50,.51,.52],.4);for(const e of[-1,1])box(g,1.5,.05,.7,x,y+.03,z+e*1.45,[.45,.35,.03],.6);for(const a of[-2.2,2.2])for(const b of[-2,2])strut(g,P3(x+a,y,z+b),P3(x+a,y+2.7,z+b),.04);box(g,4.9,.10,4.5,x,y+2.76,z,0xe8e8e6,.6);box(g,4.94,.42,.06,x,y+2.6,z+2.25,0x17407c,.5);sign('scl',2.4,.38,x,y+2.6,z+2.3,0);box(g,1.0,.5,.12,x+1.5,y+1.9,z-.4,0x101214,.4);sign('kg',.9,.42,x+1.5,y+1.9,z-.33,0);strut(g,P3(x+1.5,y,z-.42),P3(x+1.5,y+1.7,z-.42),.03);solid(x-2.4,x+2.4,z-2.2,z+2.3,3)}
   // rescue post in the infield: hut, ambulance, recovery van and a stack of spare barriers
   {const x=42,z=39,y=h(x,z);box(EX,5.4,2.6,2.8,x,y+1.2,z,0xe4e3de,.6);box(EX,5.9,.14,3.5,x,y+2.58,z+.2,0x2b3036);box(EX,1,2,.05,x-1.6,y+1.0,z+1.42,0x6b7075);box(EX,1.9,.9,.05,x+1,y+1.5,z+1.42,0x0d151b,.1);sign('med',1.9,.6,x+1,y+2.25,z+1.44,0);solid(x-2.8,x+2.8,z-1.5,z+1.6,2.7);
    car(48.5,40.5,0xe9e9e6,true,EX);box(EX,1.82,.18,5.22,48.5,h(48.5,40.5)+1.1,40.5,[.5,.02,.015],.3);box(EX,1.2,.12,.24,48.5,h(48.5,40.5)+2.5,41.8,[.02,.08,.5],.2);car(48.6,47.4,0xd06a10,true,EX);solid(47.4,49.7,37.6,50.2,2.5);for(let k=0;k<5;k++)box(EX,1.5,.5,.6,40.6+(k%3)*1.6,h(41,48)+.26+(k>2?.52:0),48,k%2?[.42,.02,.018]:[.58,.57,.54],.55)}
   // trucks, vans, cars
""")
r("  {const g=group();W.marshals=[];","  {const g=EX;W.marshals=[];")
r("P(pick(['stand','cross','cheer','photo','hips','cheer','stand']),s[0],s[1],s[2],(R()-.5)*.7);","P(pick(['stand','cross','cheer','photo','hips','cheer','stand']),s[0],s[1],s[2],(s[3]||0)+(R()-.5)*.7);")
open(p,'w').write(s)
p='new/director.js';s=open(p).read()
r("    for(const b of W.solids||[])","    for(const p of W.low||[]){raise(p[0],p[1],p[2]);mark(p[0],p[1])}\n    for(const b of W.solids||[])")
open(p,'w').write(s)
