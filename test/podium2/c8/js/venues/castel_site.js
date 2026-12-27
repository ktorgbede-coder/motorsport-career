// Castelnuovo, on the crest of the banking: concrete steps along the rail where people have sat since the first race, and the old grandstand with its thin curved roof, arcade behind it, flags on top.
import {vec2,vec3,float,texture,attribute,mix,smoothstep,step,fract,floor,abs,sin,time,uv,positionWorld,positionLocal,normalWorldGeometry,dot,max} from 'three/tsl';
export function castelSite(H){const{THREE,A,U,R,T,h,nz,std,matte,add,canvas,FONT,W}=H,rn=(a,b)=>a+(b-a)*R();
  const P=[],N=[],C=[],quad=(a,b,c,d,col)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1;for(const q of[a,b,c,a,c,d]){P.push(...q);N.push(n[0]/l,n[1]/l,n[2]/l);C.push(...col)}};
  const box=(F,x0,x1,y0,y1,z0,z1,c,bot)=>{quad(F(x0,y0,z1),F(x1,y0,z1),F(x1,y1,z1),F(x0,y1,z1),c);quad(F(x1,y0,z0),F(x0,y0,z0),F(x0,y1,z0),F(x1,y1,z0),c);quad(F(x1,y0,z1),F(x1,y0,z0),F(x1,y1,z0),F(x1,y1,z1),c);quad(F(x0,y0,z0),F(x0,y0,z1),F(x0,y1,z1),F(x0,y1,z0),c);quad(F(x0,y1,z1),F(x1,y1,z1),F(x1,y1,z0),F(x0,y1,z0),c);if(bot)quad(F(x0,y0,z0),F(x1,y0,z0),F(x1,y0,z1),F(x0,y0,z1),c)};
  const CON=[1,.94,.82],LIGHT=[1.12,1.04,.90],DARKC=[.62,.58,.52],PLAS=[1.55,1.32,.98],RED=[.50,.055,.075],IRON=[.10,.10,.105],o={};
  // point at s metres, d metres to the left of the middle of the road (the outside of the banked curve), y above the level crest
  const rail=(s,d)=>{T.pos(s,0,o);return[o.x+Math.cos(o.h)*d,o.z-Math.sin(o.h)*d]},yb=s=>{const[x,z]=rail(s,17);return h(x,z)},S0=1232,HL=34;
  // ---------------------------------------------------------------- steps
  const RI=.42,TR=.92,ROWS=6,D0=14.2;
  for(const[a,b]of[[868,948],[956,1040],[1048,1132],[1140,S0-HL-7],[S0+HL+7,1330],[1338,1420],[1428,1500]]){const n=Math.round((b-a)/2.6),Y=[],ang=[];let base=-99;for(let i=0;i<=n;i++){const s=a+(b-a)*i/n;Y.push(yb(s));T.pos(s,0,o);ang.push(o.h)}
    const y=(i)=>Y[i],pt=(i,d,q)=>{const s=a+(b-a)*i/n,[x,z]=rail(s,d);return[x,y(i)+q,z]},gang=i=>i%9===4;
    for(let i=0;i<n;i++){for(let r=0;r<ROWS;r++){const d=D0+r*TR,t=RI*(r+1),sh=.93+.14*R(),c=CON.map(v=>v*sh);quad(pt(i,d,t-RI-(r?0:.8)),pt(i+1,d,t-RI-(r?0:.8)),pt(i+1,d,t),pt(i,d,t),c.map(v=>v*.9));quad(pt(i,d,t),pt(i+1,d,t),pt(i+1,d+TR,t),pt(i,d+TR,t),c);
        if(gang(i)){const u=(d,q,e)=>{const s=a+(b-a)*(i+e)/n,[x,z]=rail(s,d);return[x,y(i)+q,z]};quad(u(d-TR/2,t-RI/2,.1),u(d-TR/2,t-RI/2,.6),u(d,t-RI/2,.6),u(d,t-RI/2,.1),LIGHT);quad(u(d-TR/2,t-RI-.3,.1),u(d-TR/2,t-RI-.3,.6),u(d-TR/2,t-RI/2,.6),u(d-TR/2,t-RI/2,.1),LIGHT)}
        else for(let k=0;k<4;k++){if(R()<.30+.10*Math.sin(i*.9+r))continue;const s=a+(b-a)*(i+(k+.5)/4)/n,[x,z]=rail(s,d+.10);H.seats.push([x,y(i)+t-RI,z,ang[i]-Math.PI/2])}}
      const top=RI*ROWS,dB=D0+ROWS*TR;quad(pt(i+1,dB,-1.5),pt(i,dB,-1.5),pt(i,dB,top),pt(i+1,dB,top),CON.map(v=>v*.86));
      // parapet at the back with a rail
      const F0=(d0,d1,q0,q1,c)=>{quad(pt(i,d0,q0),pt(i+1,d0,q0),pt(i+1,d0,q1),pt(i,d0,q1),c);quad(pt(i+1,d1,q0),pt(i,d1,q0),pt(i,d1,q1),pt(i+1,d1,q1),c);quad(pt(i,d0,q1),pt(i+1,d0,q1),pt(i+1,d1,q1),pt(i,d1,q1),c)};F0(dB-.22,dB,top,top+.72,PLAS.map(v=>v*.62))}
    for(const i of[0,n]){const e=i?1:-1;for(let r=0;r<ROWS;r++){const d=D0+r*TR,q=[pt(i,d,-1.5),pt(i,d+TR,-1.5),pt(i,d+TR,RI*(r+1)),pt(i,d,RI*(r+1))];e>0?quad(q[1],q[0],q[3],q[2],DARKC):quad(...q,DARKC)}}}
  // ---------------------------------------------------------------- the grandstand
  {T.pos(S0,0,o);const oh=o.h,[cx,cz]=rail(S0,15.2),y0=yb(S0),ry=oh-Math.PI/2,c=Math.cos(ry),n=Math.sin(ry),F=(a,b,e)=>[cx+a*c+e*n,y0+b,cz-a*n+e*c],rows=10,D=.9,r0=1.5,B=rows*D,BAY=2*HL/8;   // e: towards the road
    for(let r=0;r<rows;r++){const Y=r0+RI*(r+1),Z=-r*D;box(F,-HL,HL,Y-RI-(r?.3:r0+1.4),Y,Z-D,Z,CON.map(v=>v*(.95+.1*R())));for(let q=0;q<2*HL/.55-1;q++){const a=-HL+.5+q*.55;if(Math.abs((a+HL)%17-8.5)<.8||R()<.20)continue;const[x,,z]=F(a,0,Z-.12);H.seats.push([x,y0+Y-RI,z,ry])}for(let k=0;k<4;k++){const a=-HL+8.5+k*17;box(F,a-.7,a+.7,Y-RI-.02,Y-RI/2,Z,Z+D/2,LIGHT)}}
    // front wall with a painted band, back wall with arches, end walls stepped
    box(F,-HL-.3,HL+.3,-1.5,r0+1.0,0.0,.28,PLAS);box(F,-HL-.36,HL+.36,r0+.98,r0+1.14,-.04,.36,LIGHT);
    const top=r0+RI*rows;
    for(let k=0;k<8;k++){const a=-HL+k*BAY,m=a+BAY/2,w=2.9,ys=2.5,G=(x,y,z)=>F(m-x,y,-B-.02-z);   // arcade seen from behind
      const wl=(x0,x1,q0,q1,z,col)=>quad(G(x0,q0,z),G(x1,q0,z),G(x1,q1,z),G(x0,q1,z),col);wl(-BAY/2,-w,-1.8,top+1,0,PLAS);wl(w,BAY/2,-1.8,top+1,0,PLAS);const K=12,pa=i=>[-Math.cos(Math.PI*i/K)*w,ys+Math.sin(Math.PI*i/K)*w*.72];for(let i=0;i<K;i++){const[x0,q0]=pa(i),[x1,q1]=pa(i+1);quad(G(x0,q0,0),G(x1,q1,0),G(x1,top+1,0),G(x0,top+1,0),PLAS);quad(G(x0,q0,0),G(x0,q0,-1),G(x1,q1,-1),G(x1,q1,0),PLAS.map(v=>v*.7));quad(G(x0,q0,.05),G(x0*1.09,ys+(q0-ys)*1.12,.05),G(x1*1.09,ys+(q1-ys)*1.12,.05),G(x1,q1,.05),LIGHT)}
      for(const e of[-1,1])quad(G(e*w,-1.8,e>0?0:-1),G(e*w,-1.8,e>0?-1:0),G(e*w,ys,e>0?-1:0),G(e*w,ys,e>0?0:-1),PLAS.map(v=>v*.7));wl(-w,w,-1.8,ys+w*.72,-1,[.07,.065,.06]);
      // round windows above, string course, pilaster
      wl(-.55,.55,top-.55,top+.35,.02,[.10,.10,.11]);box((x,y,z)=>G(x,y,z),BAY/2-.35,BAY/2+.35,-1.8,top+1,0,.22,LIGHT)}
    box(F,-HL-.4,HL+.4,top+1,top+1.24,-B-.34,-B+.25,LIGHT,1);box(F,-HL,HL,top-.02,top+1,-B,-B+.22,PLAS);
    for(const e of[-1,1]){const x=e*HL;for(let r=0;r<rows;r++){const Z=-r*D,Y=r0+RI*(r+1)+.95;box(F,x-.18,x+.18,-1.6,Y,Z-D,Z,PLAS);}}
    // thin shell of concrete on eight ribs: rises towards the road and curls up at its edge
    const Z=t=>-B-1.3+t*(B+5.4),YR=t=>top+4.1+1.5*t*t+.9*Math.pow(t,5)-1.1*Math.sin(Math.PI*Math.min(1,t*1.6))*.35,TH=t=>.34-.22*t,K=14;
    for(let i=0;i<K;i++){const a=i/K,b=(i+1)/K;quad(F(-HL-1.6,YR(a)+TH(a),Z(a)),F(-HL-1.6,YR(b)+TH(b),Z(b)),F(HL+1.6,YR(b)+TH(b),Z(b)),F(HL+1.6,YR(a)+TH(a),Z(a)),LIGHT);quad(F(HL+1.6,YR(a),Z(a)),F(HL+1.6,YR(b),Z(b)),F(-HL-1.6,YR(b),Z(b)),F(-HL-1.6,YR(a),Z(a)),[1.25,1.16,1.0]);
      for(const e of[-1,1]){const x=e*(HL+1.6),q=[F(x,YR(a),Z(a)),F(x,YR(b),Z(b)),F(x,YR(b)+TH(b),Z(b)),F(x,YR(a)+TH(a),Z(a))];e<0?quad(...q,LIGHT):quad(q[1],q[0],q[3],q[2],LIGHT)}
      for(let k=0;k<=8;k++){const x=-HL+k*BAY,d=t=>(.95-.75*t);quad(F(x-.16,YR(a)-d(a),Z(a)),F(x-.16,YR(b)-d(b),Z(b)),F(x-.16,YR(b),Z(b)),F(x-.16,YR(a),Z(a)),CON);quad(F(x+.16,YR(b)-d(b),Z(b)),F(x+.16,YR(a)-d(a),Z(a)),F(x+.16,YR(a),Z(a)),F(x+.16,YR(b),Z(b)),CON);quad(F(x+.16,YR(a)-d(a),Z(a)),F(x+.16,YR(b)-d(b),Z(b)),F(x-.16,YR(b)-d(b),Z(b)),F(x-.16,YR(a)-d(a),Z(a)),CON)}}
    quad(F(-HL-1.6,YR(1),Z(1)),F(HL+1.6,YR(1),Z(1)),F(HL+1.6,YR(1)+TH(1),Z(1)),F(-HL-1.6,YR(1)+TH(1),Z(1)),RED);quad(F(HL+1.6,YR(0),Z(0)),F(-HL-1.6,YR(0),Z(0)),F(-HL-1.6,YR(0)+TH(0),Z(0)),F(HL+1.6,YR(0)+TH(0),Z(0)),LIGHT);
    for(let k=0;k<=8;k++){const x=-HL+k*BAY;box(F,x-.22,x+.22,-1.6,YR(.12)-.6,-B-.05,-B+.6,CON);box(F,x-.03,x+.03,YR(.1)+.3,YR(.1)+8.6,-B-.5,-B-.44,IRON)}
    // name along the front wall and on the edge of the roof
    const nm=canvas(2048,128,(q,w,v)=>{q.fillStyle='#e6dcc4';q.fillRect(0,0,w,v);q.fillStyle='#8e1b2f';q.font=`800 92px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.letterSpacing='34px';q.fillText('AUTODROMO DI CASTELNUOVO',w/2,v/2+6)}),g=new THREE.PlaneGeometry(26,1.62),m=std({roughness:.8});m.colorNode=texture(nm).rgb.mul(nz(positionWorld.xz.add(positionWorld.y),1.3).x.mul(.08).add(.92));const p=add(g,m);p.position.set(...F(0,1.05,.30));p.rotation.y=ry;p.name='stand name';
    // flags
    const fp=[],fc=[],fu=[],fi=[];for(let k=0;k<=8;k++){const x=-HL+k*BAY,b=fp.length/3,q=F(x,YR(.1)+8.4,-B-.47);for(let i=0;i<=8;i++)for(let j=0;j<=1;j++){fp.push(q[0],q[1]-j*1.9,q[2]);fu.push(i/8*2.5,k*1.7);fc.push(...(k%2?[.42,.02,.045]:[.78,.72,.60]));if(i&&j){const e=b+i*2+1;fi.push(e-3,e-2,e-1,e-1,e-2,e)}}}
    const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setAttribute('normal',new THREE.Float32BufferAttribute(fp.map((_,i)=>i%3===1?.3:.7),3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));fg.setAttribute('vc',new THREE.Float32BufferAttribute(fc,3));fg.setIndex(fi);const fm=std({roughness:.8,side:THREE.DoubleSide}),u=uv(),wv=sin(u.x.mul(3.1).sub(time.mul(5.2)).add(u.y)).mul(u.x).mul(.11);fm.positionNode=positionLocal.add(vec3(u.x.mul(1.1),u.x.mul(u.x).mul(-.07),u.x.mul(.42).add(wv)));fm.colorNode=attribute('vc','vec3').mul(wv.mul(1.4).add(1));const fo=add(fg,fm,true);fo.frustumCulled=false;fo.name='flags';
    W.casts?.push?.([cx-HL,cx+HL,cz-HL*.4,cz+HL*.4,y0,y0+6])}
  // ---------------------------------------------------------------- material: cast concrete and plaster with boards' marks, water stains below the edges, moss where nobody walks
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('vc',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();
  const m=std({}),w=positionWorld,nw=normalWorldGeometry,flat=step(.6,abs(nw.y)),k=step(abs(nw.x),abs(nw.z)),a=mix(mix(vec2(w.z,w.y),vec2(w.x,w.y),k),w.xz,flat),t=texture(A.conc_c,a.div(2.7)).rgb,b=texture(A.kcon,a.div(5.1)),n1=nz(a,1.9),n2=nz(a,7.3),st=nz(vec2(a.x,a.y.mul(.12)),1.4).x,l=dot(t,vec3(.333));
  let c=attribute('vc','vec3').mul(l.mul(.95).add(.10)).mul(b.r.mul(.8).add(.62)).mul(vec3(1.0,.97,.91));c=c.mul(smoothstep(.1,1.1,st.add(n2.x.mul(.4))).mul(.36).mul(flat.oneMinus()).oneMinus()).mul(n2.y.mul(.07).add(1));c=mix(c,vec3(.075,.078,.045),smoothstep(.55,1.15,n1.x.mul(.5).add(n2.z.mul(.8))).mul(.35));c=mix(c,c.mul(.35),smoothstep(.3,.6,b.g).mul(.5));
  m.colorNode=c.mul(mix(1,.55,U.wet));m.roughnessNode=mix(float(.92),.38,U.wet);const M=add(g,m,true);M.name='old stand';
  // people on the grass between the steps and along the top
  const old=H.people;H.people=(Q,pick)=>{old?.(Q,pick);for(let i=0;i<150;i++){const s=rn(850,1530),up=R()<.45,d=up?D0+ROWS*TR-.75:rn(11,13.6);if(Math.abs(s-S0)<HL+6&&d>12)continue;const[x,z]=rail(s,d);T.pos(s,0,o);if(up&&(s<868||s>1500||Math.abs(s-S0)<HL+7))continue;Q(pick(['cross','stand','photo','clap','drink','point','wave','cheer','hips']),x,up?yb(s)+RI*ROWS:h(x,z),z,o.h-Math.PI/2+rn(-.5,.5),{})}}}
