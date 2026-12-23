p='new/world.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
r("CORNERS,BIG} from './surface.js'","CORNERS,BIG,PIT,land,height} from './surface.js'")
# ground height now lives in surface.js
a=s.index("  const pad=(x,z)=>");b=s.index("  const ell=(x,z)=>")
s=s[:a]+"  const gy=land,h=height,pad=(x,z)=>ss(x,-112,-90)*(1-ss(x,92,112))*ss(z,-140,-119)*(1-ss(z,-70,-65));W.h=h; // the same ground the karts drive on\n"+s[b:]
# asphalt mask
r("[[-26,5.5],[62,7]]","[[62,7]]")
a=s.index("   c.beginPath();for(const[x,z]of[[-60,-66.2]");b=s.index("   c.beginPath();c.roundRect(mx(38)")
s=s[:a]+"   c.lineCap='butt';c.lineWidth=(PIT.w+.5)*MS;c.strokeStyle='rgb(255,0,0)';for(const A of[PIT.out,PIT.in]){c.beginPath();for(const p of A)c.lineTo(mx(p.x),mz(p.z));c.stroke()} // pit lane\n"+s[b:]
# paint
a=s.index("   for(let q=0;q<6;q++)wl(-59+q*2.4");b=s.index("   const m=matte({polygonOffset:true")
s=s[:a]+"""   {const o={},YEL=[.60,.40,.03],pt=(A,l,d)=>{PIT.at(A,l,o);const x=o.x+Math.cos(o.h)*d,z=o.z-Math.sin(o.h)*d;return[x,(T.dist(x,z)<HALF?T.Y[T.nearest(x,z)]:h(x,z))+.026,z]},along=(A,a,b,d,w,C=WH)=>{const K=Math.max(1,Math.ceil((b-a)/.75));for(let q=0;q<K;q++){const u=a+(b-a)*q/K,v=a+(b-a)*(q+1)/K,Q=[pt(A,u,d-w/2),pt(A,u,d+w/2),pt(A,v,d+w/2),pt(A,v,d-w/2)];if(Q.some(p=>T.dist(p[0],p[2])<HALF-.05))continue;tri(Q,C)}},bar=(A,l,w=PIT.w-.3,t=.3,C=WH)=>tri([pt(A,l,-w/2),pt(A,l,w/2),pt(A,l+t,w/2),pt(A,l+t,-w/2)],C),fig=(A,l,t,H)=>num(t,(u,v)=>pt(A,l+v*1.7,-u),H),arrow=(A,l)=>{along(A,l,l+1.5,0,.16);tri([pt(A,l+1.5,-.42),pt(A,l+1.5,.42),pt(A,l+2.5,0)],WH)};
    for(const A of[PIT.out,PIT.in])for(const e of[-1,1])along(A,0,A.at(-1).l,e*(PIT.w/2-.06),.12);
    bar(PIT.out,PIT.light,undefined,.4);bar(PIT.out,PIT.light-.7,undefined,.12,YEL);fig(PIT.out,PIT.light+4.5,'25',1);for(const l of[PIT.light+2,PIT.stand+5])arrow(PIT.out,l);
    fig(PIT.in,19,'25',1);arrow(PIT.in,14.5);arrow(PIT.in,24);bar(PIT.in,33,undefined,.3);
    // blend line on the circuit: joining karts keep to the left of it
    const B=PIT.blend,L0=B.s1-B.s0;for(let q=0;q<L0;q+=.75){const f=t=>HALF+(B.d-HALF)*Math.min(1,t/7);tri([[q,-.07],[q,.07],[q+.75,.07],[q+.75,-.07]].map(([t,e])=>{const g=T.pos(B.s0+t,f(t)+e,{});return[g.x,g.y+.009,g.z]}),YEL)}}
"""+s[b:]
r("const n=attribute('k'","const n=attribute('k'",0)
# gantry: the left tower stands beyond the pit lane
r("for(const e of[-7.25,7.25]){for(const[a,b]","for(const e of[-12.35,7.25]){for(const[a,b]")
r("P3(s.x+a,y+b,z-7.55),P3(s.x+a,y+b,z+7.55)","P3(s.x+a,y+b,z-12.65),P3(s.x+a,y+b,z+7.55)");r("k<24;k++){const a=z-7.2+k*.6","k<33;k++){const a=z-12.6+k*.6")
r("W.spans=[{s:1.2,w:7.9,y0","W.spans=[{s:1.2,w:7.9,wl:12.9,y0")
# weighing/medical/furniture that stood in the way
r("sign('med',1.6,.6,-50,h(-50,-88)+2.0,-87.3,0);box(g,3.2,2.2,2,-50,h(-50,-88)+1.3,-88.4,0xf1f1ee,.3);solid(-51.7,-48.3,-89.5,-87.3,2.6)","sign('med',1.6,.6,-68,h(-68,-80)+2.0,-78.9,0);box(g,3.2,2.2,2,-68,h(-68,-80)+1.3,-80,0xf1f1ee,.3);solid(-69.7,-66.3,-81.1,-78.9,2.6)")
r("if(x>-34&&x<28)continue;const z=-71.9,y=h(x,z);","if(x>-38&&x<6)continue;const z=x<-57?-71.9:-73.7,y=h(x,z);")
r("i<9?[-50+i*2,-71.1]:i<18","i<9?[14.5+i*2.2,-68.7+i*.24]:i<18")
r("-88+R()*3],y=h(...a);const c=new THREE.ConeGeometry","-88+R()*3],y=h(...a);if(PIT.dist(...a)<(i<9?1.9:2.8)||i>27&&Math.abs(a[1]+87)<3&&a[0]>-22&&a[0]<30)continue;const c=new THREE.ConeGeometry")
r("[-78,-44,-20,30,52,70,86,24,-8][i],z=[-87,-90,-90,-88,-90,-79,-88,-91,-98][i]","[-81,-44,-19.5,33,52,70,86,31,-8][i],z=[-83,-90.6,-93.8,-88.4,-90,-79,-88,-92,-98][i]")
r("for(let i=0;i<60;i++)if(i%2)qd(-84+i*2.9,-74,2.2,.12)","for(let i=0;i<60;i++)if(i%2&&(i<9||i>31))qd(-84+i*2.9,-75.2,2.2,.12)")
r("x=-76+R()*160,z=-91-R()*2;if(x>-21&&x<18)continue;","x=-76+R()*160,z=-91-R()*2;if(x>-27&&x<30)continue;")
r("x=-54+R()*20,z=-72.9-R()*.6;P(pick(['cross','hips','photo']),x,h(x,z),z,(R()-.5)*.5)}","x=-55+R()*17,z=-74.3-R()*.7;P(pick(['cross','hips','photo']),x,h(x,z),z,(R()-.5)*.5)}\n   for(let i=0;i<12;i++){const x=-15.5+i*1.38+R()*.5,z=-73.35-(i%3)*.55-R()*.2;P(i%4===1?'cross':'hips',x,h(x,z),z,(R()-.5)*1.1,{top:[[.42,.02,.02],[.03,.08,.30],[.05,.05,.055],[.06,.30,.16]][i%4],leg:[.04,.04,.045]})}P('flag',2.7,h(2.7,-73.3),-73.3,-.5,{top:[.68,.17,.01],leg:[.68,.17,.01]}); // mechanics by the queue, and the marshal who waves the karts out")
r("n=16,g=new THREE.PlaneGeometry(.72","n=12,g=new THREE.PlaneGeometry(.72")
r("spots.push(i<8?[-15+i*7.4,-72.7]:[-86+(i-8)*5.4,-72.9])","spots.push(i<6?[17+i*6.6,-74.6]:[-84+(i-6)*4.8,-72.9])")
r("{const row=[];for(let x=-12;x<=54;x+=3)row.push([x,-71.45]);boards(row,3,0,1);","{const row=[];for(let x=18;x<=54;x+=3)row.push([x,-73.45]);boards(row,3,0,1);")
# pit wall with sponsor panels, light, board, trolleys
r("   // trucks, vans, cars\n","""   // pit wall between lane and circuit
   for(let x=-43;x<12;x+=3){const c=x+1.5,y=h(c,-68.72);box(g,2.96,.86,.34,c,y+.40,-68.72,[.50,.50,.48],.85);box(g,2.96,.16,.62,c,y+.05,-68.72,[.44,.44,.42],.9);for(const f of[1,-1])W.banners.push([[0,3,5,1,6,4][Math.floor((x+43)/9)%6],2.96,c,-68.72+f*.19,f>0?0:Math.PI,y-.19,y-.19,[x,-68.72]]);W.low.push([x,-68.72,1],[c,-68.72,1])}
   for(const[x,e]of[[-43.3,-1],[12.3,1]]){const y=h(x,-68.72);for(let q=0;q<3;q++)box(g,.5,.9,.5,x+e*.1,y+.45,-68.25-q*.5,q%2?[.58,.57,.54]:[.42,.02,.018],.55)}
   // light at the end of the queue: red until the marshals open the track
   {const x=1.4,z=-73.0,y=h(x,z);strut(g,P3(x,y-.1,z),P3(x,y+3.1,z),.05,8,0x3a3d40);strut(g,P3(x,y+2.95,z),P3(x,y+2.95,z+1.0),.035,8,0x3a3d40);const X=x,Z=z+.95;box(g,.24,1.0,.42,X,y+2.55,Z,0x0c0d0f,.5);const lamp=(yy,col)=>{const L0=[];for(const f of[-1,1]){const d=new THREE.CircleGeometry(.155,20);d.rotateY(f*Math.PI/2);d.translate(X+f*.128,y+yy,Z);L0.push(d);const v=new THREE.CylinderGeometry(.18,.18,.14,14,1,true,-.2,Math.PI+.4);v.rotateZ(Math.PI/2);v.translate(X+f*.19,y+yy,Z);g.B.push(paintG(v,0x0c0d0f,.5))}const m=new THREE.MeshStandardNodeMaterial({color:new THREE.Color(...col).multiplyScalar(.10),emissive:new THREE.Color(...col),emissiveIntensity:0,roughness:.3});add(mergeGeometries(L0),m,false,false);return m},lr=lamp(2.79,[1,.03,.01]),lg=lamp(2.33,[.02,1,.22]);W.pitLight=on=>{lr.emissiveIntensity=on?0:13;lg.emissiveIntensity=on?11:0};W.pitLight(false);
     box(g,.07,.66,1.75,x+.02,y+3.5,z+.15,0x24272a,.6);for(const f of[-1,1])sign('px',1.68,.6,x+.02+f*.045,y+3.5,z+.15,f*Math.PI/2);W.low.push([x,z,3.1]);
     // tool trolleys and starters of the teams
     for(const[tx,c]of[[-13.2,0xa81222],[-8.6,0x17407c],[-4.1,0x20242a]]){const tz=-75.1,ty=h(tx,tz);box(g,.95,.62,.5,tx,ty+.52,tz,c,.35);box(g,.99,.04,.54,tx,ty+.86,tz,0x17181a);box(g,.4,.18,.24,tx-.18,ty+.96,tz,0x8a8d90,.4);for(const a of[-.38,.38])for(const b of[-.18,.18])box(g,.07,.2,.07,tx+a,ty+.1,tz+b,0x141414,.8)}}
   // trucks, vans, cars
""")
r("cell('kg',","cell('px','#0f7a4a','#fff',['PIT EXIT'],120);cell('kg',")
open(p,'w').write(s)
