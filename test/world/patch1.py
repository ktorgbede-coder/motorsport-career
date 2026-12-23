p='new/world.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("import {LINES} from './physics.js';","import {LINES} from './physics.js';\nimport {KERBS,TARMAC,GRAVEL,GRAVEL1,CORNERS,BIG} from './surface.js';")
# dust map
r("PW=9.2,","PW=2*HALF+.5,");r("k<30;k++){const s=r()*L,l=3+","k<42;k++){const s=r()*L,l=3+");r("k<46;k++){const s=r()*L,d=-3.8+r()*7.6","k<64;k++){const s=r()*L,d=.7-HALF+r()*(2*HALF-1.4)")
r("Math.max(-4.3,Math.min(4.3,","Math.max(.2-HALF,Math.min(HALF-.2,")
# kerbs
a=s.index("  {const segs=[],want=");b=s.index("  const gs=segs.map(")
s=s[:a]+"  {const segs=KERBS;\n"+s[b:]
r("gs=segs.map(([i0,n,s])=>ribbon(i0,n,q=>{const f=Math.min(1,q/5,(n-q)/5),","gs=segs.map(([i0,n,s,kind])=>ribbon(i0,n,q=>{const f=Math.min(1,q/5,(n-q)/5)*(kind==='exit'?.4:1),")
r("// ================================================================ kerbs (rule shared with physics.js)","// ================================================================ kerbs (from surface.js, shared with physics.js)")
# forest keeps away from the circuit, stands and the fence
r("forest=(x,z)=>{const e=ell(x,z),n=fn(x,z);if(e<116)return 0;","keep=[[112,-78,142,-26],[-128,50,-101,94]],forest=(x,z)=>{const e=ell(x,z),n=fn(x,z);if(e<116||keep.some(k=>x>k[0]&&x<k[2]&&z>k[1]&&z<k[3]))return 0;const cd=T.dist(x,z),off=ss(cd,HALF+18,HALF+25);if(!off)return 0;")
r("return Math.max(belt,wood,hill)}","return Math.max(belt,wood,hill)*off}")
# mask
r("const ex=T.E[i]*s>HALF-1.6;if(!ex||R()<.72)continue;","const ex=LINES[1].E[i]*s>HALF-1.6;if(!ex||R()<.72||TARMAC[s>0?0:1][i])continue;")
a=s.index("   // gravel beds follow the outside");b=s.index("   c.globalCompositeOperation='lighter';c.fillStyle='rgb(255,0,0)';c.beginPath();c.roundRect(")
s=s[:a]+"""   // gravel beds and asphalt run-off, as laid down in surface.js
   c.globalCompositeOperation='source-over';W.gravel=[];const strip=(b,A0,A1,st)=>{const sg=b?-1:1,at=(i,d)=>[mx(T.X[i]+T.TZ[i]*d*sg),mz(T.Z[i]-T.TX[i]*d*sg)];c.fillStyle=c.strokeStyle=st;c.lineWidth=.3*MS;for(let i=0;i<T.N;i++){if(!A1[i]||A1[T.m(i-1)])continue;const a=[],o=[];let q=i;for(;A1[T.m(q)]&&q<i+T.N;q++){const k=T.m(q);a.push(at(k,A0?A0[k]:HALF-.3));o.push(at(k,A1[k]))}c.beginPath();for(const p of a.concat(o.reverse()))c.lineTo(...p);c.closePath();c.fill();if(!A0)c.stroke()}};
   for(const b of[0,1]){strip(b,GRAVEL[b],GRAVEL1[b],'rgb(0,255,0)');strip(b,null,TARMAC[b],'rgb(255,0,0)')}
"""+s[b:]
r("for(const[x,w]of[[-52,7],[62,7]])","for(const[x,w]of[[-26,5.5],[62,7]])")
r("c.lineWidth=5*MS;c.strokeStyle='rgb(255,0,0)';c.beginPath();c.moveTo(mx(88)","""c.beginPath();for(const[x,z]of[[-60,-66.2],[-51,-70.4],[-32,-70.6],[-29,-72],[-20,-72],[-22,-66.2]])c.lineTo(mx(x),mz(z));c.fill(); // deceleration lane into the servicing park
   c.beginPath();c.roundRect(mx(38),mz(34),15*MS,19*MS,2*MS);c.fill();c.lineWidth=4*MS;c.strokeStyle='rgb(255,0,0)';c.beginPath();c.moveTo(mx(48),mz(52));c.lineTo(mx(47),mz(66));c.lineTo(mx(44),mz(84));c.stroke(); // rescue post in the infield
   c.lineWidth=5*MS;c.strokeStyle='rgb(255,0,0)';c.beginPath();c.moveTo(mx(88)""")
# verge ribbon, carried out under the run-off where there is one
r("c=[[HALF+.12,-.04],[HALF+.6,-.022],[HALF+1.1,-.014],[HALF+2.2,at(HALF+2.2)+.015],[HALF+3.6,at(HALF+3.6)-.04]];return s>0?c.reverse():c.map(([a,b])=>[-a,b])}",
"c=verge(i,s);return s>0?c.reverse():c.map(([a,b])=>[-a,b])}")
r("const at=d=>h(T.X[i]+T.TZ[i]*d*s,T.Z[i]-T.TX[i]*d*s)-T.Y[i],","")
r("    for(const s of[1,-1])add(ribbon(0,T.N,","    W.verge=verge;for(const s of[1,-1])add(ribbon(0,T.N,")
r("    // land beyond: rings","""    const verge=(i,s)=>{const at=d=>h(T.X[i]+T.TZ[i]*d*s,T.Z[i]-T.TX[i]*d*s)-T.Y[i],t=TARMAC[s>0?0:1][i]-HALF,l=t>.3,w=t>2.7,q=t>3.7,z=Math.max(4.7,t+.7);return[[HALF+.12,l?-.012:-.04],[HALF+.6,l?-.010:-.022],[HALF+1.1,l?-.010:-.014],[HALF+2.2,at(HALF+2.2)+.015],[HALF+3.6,at(HALF+3.6)+(w?.015:-.04)],[HALF+4.7,at(HALF+4.7)+(q?.015:-.07)],[HALF+z+.02,at(HALF+z+.02)-(q?.05:.09)]]};
    // land beyond: rings""")
# trees
a=s.index("  for(const[x,z,k]of[[0,-2,'sml']");b=s.index("  {const cand=[],grid=")
s=s[:a]+"""  for(const[x,z,k,q]of[[33,-22,'isl'],[37,-26,'sml'],[31,-9,'sml'],[42,62,'sml'],[38,67,'isl'],[33,24,'sml'],[37,13,'sml'],[118,34,'isl'],[123,42,'sml'],[119,52,'sml'],[86,62,'sml',.7],[85,70,'sml',.6],[-62,-18,'sml',.8],[-42,-19,'isl',.7],[-88,-18,'sml',.7],[-34,11,'sml',.8],[-92,14,'sml'],[-104,13,'isl',.8],[-12,43,'isl',.8],[-19,45,'sml',.8],[-32,76,'isl',.75],[-38,75,'sml',.7],[8,77,'sml'],[14,76,'isl',.8],[126,-12,'isl'],[134,-4,'sml'],[-134,-22,'isl'],[-128,-34,'sml'],[-104,60,'sml'],[-104,-86,'sml'],[100,-88,'sml'],[108,-92,'isl']])if(T.dist(x,z)>11.5)put(k,x,z,(.8+R()*.32)*(q||1),1);
"""+s[b:]
r("T.dist(a,b)<HALF+17||pad(a,b)>.05","T.dist(a,b)<HALF+19||pad(a,b)>.05")
# atlas 4 x 12
r("canvas(2048,2048,(c)=>{c.textAlign='center';c.textBaseline='middle';const cell","canvas(2048,3072,(c)=>{c.textAlign='center';c.textBaseline='middle';const cell")
r("1-((i>>2)+1)/8]","1-((i>>2)+1)/12]");r("v0+.004+t.getY(i)*.117","v0+.003+t.getY(i)*.0773");r("4 x 8 cells","4 x 12 cells")
r("cell('150','#f4f4f0','#111','150',230);","cell('75','#f4f4f0','#111','75',230);cell('25','#f4f4f0','#111','25',230);cell('scl','#f4f4f0','#111',['WEIGHING'],96);cell('kg','#0d1114','#ff5a1e','162.4',170);")
r("cell('tent',","for(let i=1;i<=24;i+=2)cell('n'+i,'#f4f4f0','#c8102e','',10,(x,y)=>{c.font=`800 190px ${FONT}`;for(const e of[0,1]){c.fillStyle=e?'#f4f4f0':'#f4f4f0';c.fillStyle='#c8102e';c.fillRect(x+e*256,y,256,30);c.fillRect(x+e*256,y+226,256,30);c.fillStyle='#111';c.fillText(''+(i+e),x+128+e*256,y+136,230)}});cell('tent',")
r("W.sign=(n,w,hh,x,y,z,ry)=>q.push([n,w,hh,x,y,z,ry]);","W.sign=(n,w,hh,x,y,z,ry,half)=>q.push([n,w,hh,x,y,z,ry,half]);")
r("q.map(([n,w,hh,x,y,z,ry])=>{","q.map(([n,w,hh,x,y,z,ry,half])=>{");r("u0+.004+t.getX(i)*.242","u0+(half?.125:0)+.004+t.getX(i)*(half==null?.242:.117)")
# gantry legs clear of the verge
r("for(const e of[-6.7,6.7]){for(const[a,b]","for(const e of[-7.25,7.25]){for(const[a,b]")
r("P3(s.x+a,y+b,z-7),P3(s.x+a,y+b,z+7)","P3(s.x+a,y+b,z-7.55),P3(s.x+a,y+b,z+7.55)");r("k<22;k++){const a=z-6.6+k*.6","k<24;k++){const a=z-7.2+k*.6")
# flags, cones, barriers, people around the lane
r("spots.push(i<11?[-46+i*9.6,-70.9]:[-84+(i-11)*7,-72.4])","spots.push(i<9?[-15+i*8.6,-72.7]:[-84+(i-9)*7,-72.7])")
r("i<9?[-60+i*1.9,-70+Math.sin(i)*.2]","i<9?[-50+i*2,-71.1]");r("if(i<18&&a[0]>-57&&a[0]<-47)continue;","")
r("if(x>-25&&x<28)continue;if(Math.abs(x+52)<6||Math.abs(x-62)<6)continue;const z=-71.6","if(x>-34&&x<28)continue;const z=-71.9")
r("const x=-44+R()*24,z=-72.6-R()*.6;","const x=-54+R()*20,z=-72.9-R()*.6;")
# marshals, drains, tripods
r("d=HALF+8.0,x=T.X[i]+T.TZ[i]*d*s,z=T.Z[i]-T.TX[i]*d*s;if(T.dist(x,z)<HALF+7||inTar(x,z)||W.inGravel(x,z)","d=HALF+8.6,x=T.X[i]+T.TZ[i]*d*s,z=T.Z[i]-T.TX[i]*d*s;if(T.dist(x,z)<HALF+7||inTar(x,z)||W.inTar(x,z)||W.inGravel(x,z)||placed.some(p=>p.near&&Math.hypot(p.x-x,p.z-z)<3.2)")
r("k<16;k++){const i=T.m(Math.round(40+k*81))","k<22;k++){const i=T.m(Math.round(40+k*83))");r("W.kerbs.some(([a,n,q])=>q===s&&((i-a+T.N)%T.N)<n))continue;box(g,.42","W.kerbs.some(([a,n,q])=>q===s&&((i-a+4+T.N)%T.N)<n+8)||TARMAC[s>0?0:1][i])continue;box(g,.42")
r("for(const i of[250,520,700,1010]){","for(const c of CORNERS){if(c.no%3!==2)continue;const i=c.b;")
r("(HALF+7.2)*s,{}),y=h(o.x,o.z);if(T.dist(o.x,o.z)<HALF+6)continue;","(HALF+7.2)*s,{}),y=h(o.x,o.z);if(T.dist(o.x,o.z)<HALF+6||W.inGravel(o.x,o.z)||W.inTar(o.x,o.z)||W.tyres.some(p=>Math.hypot(p[0]-o.x,p[1]-o.z)<1.2))continue;")
r("const s=T.K[i]>0?-1:1,o=T.pos(i*T.ds,(HALF+7.2)*s,{})","const s=c.s,o=T.pos(i*T.ds,(HALF+7.2)*s,{})")
# braking boards at their true distance, corner numbers
a=s.index("   // braking boards before slow corners");b=s.index("   // half-buried tyres inside the apexes")
s=s[:a]+"""   // braking boards at their true distance from the turn-in point, and the number of every corner
   {const board=(i,s,d,n,w,hh,y0,half)=>{const x=T.X[i]+T.TZ[i]*d*s,z=T.Z[i]-T.TX[i]*d*s;if(T.dist(x,z)<HALF+2.3||W.tyres.some(p=>Math.hypot(p[0]-x,p[1]-z)<1))return false;const y=h(x,z),r=Math.atan2(-T.TX[i],-T.TZ[i]),g0=bx(w+.05,hh+.05,.05,0,0,0);g0.rotateY(r);g0.translate(x,y+y0,z);g.B.push(paintG(g0,0xdddcd6,.6));sign(n,w,hh,x+Math.sin(r)*.03,y+y0,z+Math.cos(r)*.03,r,half);for(const e of[-.32,.32])strut(g,P3(x+Math.cos(r)*e*w,y-.1,z-Math.sin(r)*e*w),P3(x+Math.cos(r)*e*w,y+y0-hh/2,z-Math.sin(r)*e*w),.018,5);return true};
    for(const c of BIG)for(const m of[100,75,50,25])if(c.run>m+22)board(T.m(c.a-Math.round(m/T.ds)),-c.s,Math.max(HALF+2.6,TARMAC[c.s>0?1:0][T.m(c.a-Math.round(m/T.ds))]+.6),''+m,.92,.46,.62);
    for(const c of CORNERS)if(c.no)for(const[d,o]of[[HALF+3.0,-8],[HALF+3.0,-14],[HALF+2.6,2]])if(board(T.m(c.a+Math.round(o/T.ds)),c.s,d,'n'+(c.no-(c.no+1)%2),.6,.6,.72,(c.no+1)%2))break}
"""+s[b:]
r("if(Math.abs(T.K[mid])<.04||T.K[mid]*s<0)continue;","if(kind!=='apex'||Math.abs(T.K[mid])<.04)continue;");r("for(const[i0,n,s]of W.kerbs){const mid","for(const[i0,n,s,kind]of W.kerbs){const mid")
r("for(const[i0,n,s]of W.kerbs){c.lineWidth","for(const[i0,n,s]of W.kerbs){if(TARMAC[s>0?0:1][T.m(i0+(n>>1))])continue;c.lineWidth")
open(p,'w').write(s)
