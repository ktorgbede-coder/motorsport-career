// The flyover of a figure-of-eight circuit: walls of the cutting, deck, parapets, lamps, and the tyres that lead karts past the ends of it.
// Geometry comes from CROSS in surface.js, so what is drawn is what physics.js drives against. Built by world.js when track.cross exists.
import {vec2,vec3,vec4,float,mix,smoothstep,step,abs,fract,max,positionWorld,attribute,texture,normalMap,uv} from 'three/tsl';
import {track as T,HALF} from './track.js';
import {CROSS as X,LIMIT,height} from './surface.js';
const TH=.46;   // thickness of the deck
// darkness under the deck, 1 in the open: multiplies everything whose colour goes through world.js shadeOf(). Tells the two roads apart by height
const axes=p=>{const a=p.sub(vec2(X.x,X.z));return[a.dot(vec2(X.lx,X.lz)),a.x.mul(X.lz).sub(a.y.mul(X.lx)),a.x.mul(X.uz).sub(a.y.mul(X.ux))]};
const below=()=>step(positionWorld.y,X.yu(0)-1.05);
export const under=p=>{const[,v,e]=axes(p);return mix(1,.34,smoothstep(10,4,abs(e)).mul(step(abs(v),X.cut+.2)).mul(below()))};
// light of the lamps under the deck, for the emissive part of what they fall on
export const lamps=(p,U,all)=>{const[u,v,e]=axes(p),r=q=>float(1).div(abs(v).sub(q).div(2.6).pow(2).add(1));return vec3(1,.84,.60).mul(r(6.2).mul(.9).add(.12)).mul(smoothstep(11,4,abs(e))).mul(fract(u.div(4)).sub(.5).mul(6.283).cos().mul(-.30).add(.8)).mul(all?1:step(abs(v),X.cut+.25).mul(below())).mul(U.lamp.min(1.4)).mul(2.6)};
// ground heights the world mesh needs beside the walls
export const inWall=(u,v,g=0)=>{const w=X.HALFWALL[v>0?0:1];return u>w[0]-g&&u<w[1]+g};
export const outer=(u,v)=>height(...X.low(u,v));

export function bridge(H,D){const{A,U,T:_,P3,geo,add,std,nz,strut,box,paintG,bx,cyl}=H,{EX,shadeOf,W}=D;
  let lampG=[];const pos=[],idx=[],uvs=[],k=[],q4=(a,b,c,d,ua,ub,uc,ud,ka,kb,kc,kd)=>{const n=pos.length/3;for(const p of[a,b,c,d])pos.push(...p);for(const p of[ua,ub,uc,ud])uvs.push(...p);for(const p of[ka,kb,kc,kd])k.push(...p);idx.push(n,n+1,n+2,n+1,n+3,n+2)};
  // k: height above the foot, depth below the top edge, daylight, kind (0 wall, 1 soffit, 2 walkway and parapet)
  // ---- walls of the cutting, with coping, gutter and weep pipes
  const C=X.cut,fence=[],top=(u,s)=>{const[x,z]=X.low(u,(C+.15)*s),e=X.loc(x,z).e,p=X.loc(x,z).p;return Math.abs(e)<X.EDGE+.35?X.yu(p)-TH:height(x,z)+.24};
  for(const s of[1,-1]){const[u0,u1]=X.HALFWALL[s>0?0:1],st=.5;let prev=null;for(let u=u0;u<=u1+.01;u+=st){const t=top(u,s),f=X.yl(u)-.05,e=Math.abs(X.loc(...X.low(u,C*s)).e),day=.42+.58*Math.min(1,Math.max(0,(e-3.5)/7));const c={u,t,f,e,day};
      if(prev&&t-f>.12){const[a,b]=s>0?[prev,c]:[c,prev],P=(w,y,v=C)=>{const[x,z]=X.low(w.u,v*s);return[x,y,z]};
        const M=3;for(let g=0;g<M;g++){const y0=w=>w.f-.4+(w.t-w.f+.4)*g/M,y1=w=>w.f-.4+(w.t-w.f+.4)*(g+1)/M,K=(w,y)=>[y-w.f,w.t-y,w.day*(.62+.38*Math.min(1,Math.max(0,(y-w.f)/1.1))),0];q4(P(a,y0(a)),P(b,y0(b)),P(a,y1(a)),P(b,y1(b)),[a.u,y0(a)],[b.u,y0(b)],[a.u,y1(a)],[b.u,y1(b)],K(a,y0(a)),K(b,y0(b)),K(a,y1(a)),K(b,y1(b)))}
        // top of the wall, .45 m deep, and its back edge
        if(e>X.EDGE+.2){const o=.05,cp=(v0,y0,v1,y1,d)=>q4(P(a,a.t+y0,v0),P(b,b.t+y0,v0),P(a,a.t+y1,v1),P(b,b.t+y1,v1),[a.u,0],[b.u,0],[a.u,.5],[b.u,.5],[9,d,1,2],[9,d,1,2],[9,d,1,2],[9,d,1,2]);cp(C-o,-.14,C-o,.02,.1);cp(C-o,.02,C+.42,.02,.1);cp(C,-.14,C-o,-.14,.2);cp(C+.42,.02,C+.42,-.5,.1)}
        // gutter along the foot
        {const g=(v0,y0,v1,y1,h)=>q4(P(a,a.f+y0,v0),P(b,b.f+y0,v0),P(a,a.f+y1,v1),P(b,b.f+y1,v1),[a.u,v0],[b.u,v0],[a.u,v1],[b.u,v1],[h,9,a.day*.8,2],[h,9,b.day*.8,2],[h,9,a.day*.6,2],[h,9,b.day*.6,2]);g(C-.62,.02,C-.60,.13,0);g(C-.60,.13,C-.46,.13,0);g(C-.46,.13,C-.44,.03,0);g(C-.44,.03,C,.05,0)}}
      prev=c}
    // fence on the wall where the drop is deep
    let a=null;for(let u=u0;u<=u1;u+=2.9){const[x,z]=X.low(u,(C+.2)*s),e=Math.abs(X.loc(x,z).e),t=top(u,s);const ok=e>X.EDGE+.9&&t-X.yl(u)>.9;if(ok&&a)fence.push([a[0],a[1],a[2],x,z,t]);a=ok?[x,z,t]:null}
    for(let u=Math.ceil(u0)+1;u<u1;u+=3){const[x,z]=X.low(u,(C-.06)*s),[x2,z2]=X.low(u,(C+.2)*s),y=X.yl(u)+.75;if(top(u,s)-X.yl(u)<1.3)continue;EX.B.push(paintG(cyl(.045,P3(x2,y+.02,z2),P3(x,y,z),8),0x3b3f42,.7))}}
  // ---- deck: soffit, edges, walkway, parapet
  const E=X.EDGE,F=E+.32,NV=10,END=X.END;const at=(v,e,y)=>{const p=X.pv(v,e),[x,z]=X.up(p,e);return[x,X.yu(p)+y,z]};
  const strip=(e0,y0,e1,y1,V,K)=>{for(let i=0;i<NV;i++){const a=-V+2*V*i/NV,b=-V+2*V*(i+1)/NV;q4(at(a,e0,y0),at(b,e0,y0),at(a,e1,y1),at(b,e1,y1),[a,e0+y0],[b,e0+y0],[a,e1+y1],[b,e1+y1],K,K,K,K)}};
  // upper face order: strip(e0..e1) with e rising faces down when S<0
  const face=(e0,y0,e1,y1,K,V=END)=>X.S<0?strip(e0,y0,e1,y1,V,K):strip(e1,y1,e0,y0,V,K);
  {const n=6;for(let i=0;i<n;i++){const a=-F+2*F*i/n,b=-F+2*F*(i+1)/n,m=Math.abs((a+b)/2);face(a,-TH,b,-TH,[9,m>4?.4:2,.40+.35*Math.max(0,m-3)/3.4,1])}
   for(const s of[1,-1]){const o=(a,ya,b,yb,K)=>s>0?face(a,ya,b,yb,K):face(-b,yb,-a,ya,K);
     o(F,-TH,F,.46,[9,.3,1,2]);o(F,.46,E,.46,[9,.1,1,2]);o(E,.46,E,.02,[.2,.4,.9,2]);o(E,.02,HALF+.12,.004,[.1,9,.9,2])}}
  const gd=X.PARAPET;for(const b of[0,1]){const s=b?-1:1,[p0,p1]=gd[b],n=5,l=(p1-p0)/n;for(let i=0;i<n;i++){const a=p0+l*i,c=a+l,[x0,z0]=X.up(a,E*s),[xc,zc]=X.up(a+l/2,(E-.03)*s),[xo,zo]=X.up(a+l/2,(F+.03)*s),ya=X.yu(a),yb=X.yu(c),nx=-X.uz*s,nz=X.ux*s;
      W.banners.push([[0,4,2,5,1][i],l,xc,zc,Math.atan2(nx,nz),ya-.10,yb-.10,[x0,z0]],[[3,0,4,2,6][i],l,xo,zo,Math.atan2(-nx,-nz),ya-.64,yb-.64,[x0,z0]]);
      const q=(E+.16)*s,[f0,g0]=X.up(a,q),[f1,g1]=X.up(c,q);fence.push([f0,g0,ya+.46,f1,g1,yb+.46])}
     // block at each end, hazard stripes towards the traffic
     for(const[p,g]of[[p0,-1],[p1,1]]){const[x,z]=X.up(p+g*.25,(E+.16)*s),y=X.yu(p),r=Math.atan2(X.ux,X.uz);box(EX,.42,1.15,.5,x,y+.45,z,[.40,.395,.375],.85,r);for(let i=0;i<4;i++)box(EX,.44,.13,.52,x,y+.27+i*.24,z,i%2?[.55,.40,.02]:[.02,.02,.022],.6,r)}}
  // expansion joints across the road
  for(const v of[-END+.12,END-.12])for(const[o,w,c]of[[0,.16,[.02,.02,.021]],[-.13,.05,[.16,.16,.165]],[.13,.05,[.16,.16,.165]]]){const n=8;for(let i=0;i<n;i++){const e0=-E+2*E*i/n,e1=-E+2*E*(i+1)/n,g=geo([...at(v+o-w/2,e0,.012),...at(v+o+w/2,e0,.012),...at(v+o-w/2,e1,.012),...at(v+o+w/2,e1,.012)],X.S<0?[0,2,1,1,2,3]:[0,1,2,1,3,2]);EX.B.push(paintG(g,c,.5))}}
  // lamps on both walls under the deck
  {const L=[];for(const s of[1,-1])for(let u=-6;u<=6;u+=4){const[x,z]=X.low(u,(C-.12)*s);if(Math.abs(X.loc(x,z).e)>E-.3)continue;const y=X.yu(X.loc(x,z).p)-TH-.42,r=Math.atan2(X.lx,X.lz);box(EX,.2,.2,1.15,x,y,z,0x4a4e52,.5,r);const[a,b]=X.low(u,(C-.235)*s);L.push(bx(.03,.12,1.02,a,y-.02,b,r));const[c,d]=X.low(u+2,(C-.05)*s);strut(EX,P3(x,y+.14,z),P3(c,y+.14,d),.016,5,0x6a6e72)}lampG=L}
  // ---- concrete
  const m=std({}),K=attribute('bk','vec4'),p=uv(),pw=positionWorld,n1=nz(vec2(p.x,p.y.mul(.10)),1.9),n2=nz(p,3.3),n3=nz(p,.7),wall=float(1).sub(K.w.min(1)),sof=float(1).sub(abs(K.w.sub(1)).min(1)),tex=A.conc_c?texture(A.conc_c,p.div(2.6)).rgb:texture(A.asp2_c,p.div(5)).rgb.mul(2.2);
  let c=vec3(tex.dot(vec3(.3,.55,.15))).mul(vec3(1.02,1,.955)).mul(n2.x.mul(.10).add(n2.y.mul(.06)).add(1)).mul(1.12);
  // painted band along the foot of the wall, worn; tyre marks on it
  const band=smoothstep(.16,.20,K.x).mul(smoothstep(1.02,.98,K.x)).mul(wall),chip=smoothstep(.15,1.15,n3.x.add(n2.z.mul(.9)));c=mix(c,vec3(.50,.50,.475).mul(n3.z.mul(.05).add(1)),band.mul(chip.mul(.85).oneMinus()));
  c=mix(c,vec3(.03,.029,.028),smoothstep(.45,1.5,nz(vec2(p.x.mul(.18),p.y),.8).y.add(n2.x.mul(.5))).mul(band).mul(.7));
  // water: dark runs from the top edge, rust and lime under the weep pipes, moss at the foot and on ledges
  const run=smoothstep(-.1,1.5,n1.x.add(n1.y.mul(.5))).mul(smoothstep(3.4,.1,K.y)),pipe=smoothstep(.16,.02,abs(fract(p.x.div(3)).sub(p.x.mul(0)).sub(.5)).sub(.5).abs()).mul(smoothstep(.85,.4,K.x)).mul(wall);
  c=c.mul(run.mul(.55).mul(max(wall,step(1.5,K.w).mul(.8))).oneMinus());c=mix(c,vec3(.10,.066,.038),pipe.mul(n3.y.mul(.3).add(.6)).mul(.6));
  c=mix(c,vec3(.030,.043,.016),smoothstep(.55,.0,K.x.add(n2.x.mul(.16)).add(n3.x.mul(.08))).mul(wall.mul(.75).add(.25)).mul(.72));
  c=mix(c,vec3(.34,.335,.32),smoothstep(.9,1.6,n2.y.add(n3.x.mul(.5))).mul(sof).mul(.35));c=mix(c,c.mul(.45),smoothstep(.4,1.5,n2.z.add(n3.y.mul(.4))).mul(sof).mul(.7));
  const day=K.z,lampy=lamps(pw.xz,U,1).mul(smoothstep(X.yu(0)+.1,X.yu(0)-.3,pw.y)).mul(mix(1,.45,sof));m.colorNode=c.mul(day).mul(mix(1,mix(.62,.9,sof),U.wet));m.roughnessNode=mix(float(.88),mix(float(.42),.8,sof),U.wet);
  if(A.conc_n)m.normalNode=normalMap(texture(A.conc_n,p.div(2.6)),vec2(.8));m.emissiveNode=c.mul(lampy);
  const g=geo(pos,idx,{uv:[uvs,2],bk:[k,4]}),o=add(g,m,true);o.name='flyover';
  W.bridge={fence,mesh:o,lamps:lampG};return W.bridge}

// tyre walls that lead past the ends of walls and parapets: [x, z, node, side, own] as world.js keeps them
export function guards(){const runs=[],add=(b,at,p,g)=>{const s=b?-1:1,r=[];for(let q=.7;q<19;q+=.375){const i=T.m(at+Math.round((p+g*q)/T.ds)),d=LIMIT[b][i]+1.22,x=T.X[i]+T.TZ[i]*d*s,z=T.Z[i]-T.TX[i]*d*s;if(d>HALF+9.6)break;const w=X.loc(x,z);if(Math.abs(w.v)<X.cut+.55&&Math.abs(w.u)<18)continue;r.push([x,z,i,s,1])}if(r.length>8)runs.push(g<0?r.reverse():r)};
  for(const b of[0,1])for(const e of[0,1]){add(b,X.lower,X.HALFWALL[b][e],e?1:-1);add(b,X.upper,X.PARAPET[b][e],e?1:-1)}return runs}
