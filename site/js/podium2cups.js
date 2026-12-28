// Trophies of the car classes, each class with a family of its own; karts keep their cups (ceremony.js). carCup(class, place, Kit) -> [geometry, height]; place 0 to 2, 3 = the winning team.
// The hands of js/ceremony.js hold a trophy at 57 % of its height, where it is .108 H wide from the middle, or by the foot at 7.5 %, .150 H from the middle: every shape keeps to that.
import * as THREE from 'three/webgpu';
const PI=Math.PI,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},V=(x,y,z)=>new THREE.Vector3(x,y,z);
const MET=[['#ffc14d','#fff0c0'],['#dfe3e8','#ffffff'],['#d08048','#f3b98c'],['#8f979f','#ff7a2e']],DARK='#0b0c0f';
// a fin: a flat blade that follows a curve. at(u) -> [radius, angle, height], half width and thickness by u
function fin(at,wid,th,n=30){const P=[],I=[];for(let i=0;i<=n;i++){const u=i/n,[r,a,y]=at(u),[r1,a1,y1]=at(Math.min(1,u+.01)),[r0,a0,y0]=at(Math.max(0,u-.01)),c=V(Math.cos(a)*r,y,Math.sin(a)*r),t=V(Math.cos(a1)*r1,y1,Math.sin(a1)*r1).sub(V(Math.cos(a0)*r0,y0,Math.sin(a0)*r0)).normalize(),o=V(Math.cos(a),0,Math.sin(a)),s=o.clone().cross(t).normalize(),d=t.clone().cross(s).normalize(),w=wid(u),h=th/2;for(const[x,y]of[[-1,-1],[-1,1],[1,1],[1,-1]])P.push(c.clone().addScaledVector(d,x*w).addScaledVector(s,y*h))}
  const p=[],q=(a,b,c,d)=>p.push(a,b,c,a,c,d);for(let i=0;i<n;i++)for(let e=0;e<4;e++){const a=i*4+e,b=i*4+(e+1)%4;q(P[a],P[b],P[b+4],P[a+4])}q(P[3],P[2],P[1],P[0]);const m=n*4;q(P[m],P[m+1],P[m+2],P[m+3]);
  // smooth along the blade, sharp at its edges: the normals of each of the four sides are worked out by themselves
  const N=[];for(let i=0;i<n;i++)for(let e=0;e<4;e++){const nr=k=>{const j=Math.min(n-1,Math.max(0,k)),a=P[j*4+e],b=P[j*4+(e+1)%4],c=P[j*4+4+(e+1)%4],d=P[j*4+4+e];return b.clone().sub(a).cross(d.clone().sub(a)).add(c.clone().sub(b).cross(d.clone().sub(b))).normalize()},x=nr(i-1).add(nr(i)).normalize(),z=nr(i).add(nr(i+1)).normalize();N.push(x,x,z,x,z,z)}for(const[a,b,c]of[[3,2,1],[m,m+1,m+2]]){const k=P[b].clone().sub(P[a]).cross(P[c].clone().sub(P[a])).normalize();N.push(k,k,k,k,k,k)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flatMap(v=>[v.x,v.y,v.z]),3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N.flatMap(v=>[v.x,v.y,v.z]),3));return g}
const ring=(r,t,y,n=64)=>{const g=new THREE.TorusGeometry(r,t,12,n);g.rotateX(PI/2);g.translate(0,y,0);return g};
const prism=(r0,r1,y0,y1,n)=>{const g=new THREE.CylinderGeometry(r1,r0,y1-y0,n,1);g.rotateY(PI/n);g.translate(0,(y0+y1)/2,0);const o=g.toNonIndexed();o.computeVertexNormals();return o};
export const HEIGHT={nat:[.40,.35,.31],reg:[.47,.41,.36],pro:[.55,.48,.42],cha:[.68,.58,.52,.60],gp:[.80,.68,.60,.66]};
export function carCup(cls,i,Kit){const H=(HEIGHT[cls]||HEIGHT.nat)[i],k=new Kit(),[c,c2]=MET[i],L=(P,col,ro=.14,me=1,n=48)=>k.lathe(P.map(([a,b])=>[a*H,b*H]),col,ro,me,0,0,0,n);
  if(cls==='nat'){// a plain tall beaker, eight sides, on a dark foot with a plate
    k.push(prism(.158*H,.150*H,0,.10*H,8),'#16181c',.35,.2);k.push(prism(.128*H,.118*H,.10*H,.125*H,8),c,.18,1);L([[0,.125],[.040,.125],[.032,.17],[.030,.25],[.050,.30],[.055,.31],[0,.31]],c,.14);
    const Q=[[.050,.31],[.078,.42],[.108,.57],[.140,.80],[.165,1]];for(let j=0;j<4;j++)k.push(prism(Q[j][0]*H,Q[j+1][0]*H,Q[j][1]*H,Q[j+1][1]*H,8),c,.12,1);k.push(prism(.155*H,.060*H,.999*H,.55*H,8),c2,.25,1);k.push(prism(.1205*H,.1335*H,.655*H,.75*H,8),DARK,.3,.3);k.box(.13*H,.05*H,.006*H,0,.052*H,.146*H,c,.25,1)}
  else if(cls==='reg'){// three open fins round a slim core, a plain ring on top
    L([[0,0],[.158,0],[.160,.012],[.156,.085],[.150,.095],[0,.095]],DARK,.28,.3);L([[.1605,.030],[.1615,.032],[.1605,.060],[.159,.062]],c,.2);L([[0,.095],[.10,.095],[.094,.115],[0,.118]],c,.16);
    const R=u=>.062+.048*ss(.05,.55,u)+.050*ss(.55,1,u);for(let q=0;q<3;q++)k.push(fin(u=>[R(u)*H,q*PI*2/3+u*1.0,(.11+u*.80)*H],u=>H*(.040+.012*Math.sin(u*PI)),H*.016),c,.13,1);
    L([[0,.11],[.020,.115],[.014,.40],[.024,.62],[.050,.76],[.085,.86],[.100,.915],[.094,.918],[.074,.86],[.036,.78],[0,.765]],c2,.10);k.push(ring(.158*H,.013*H,.925*H),c,.12,1)}
  else if(cls==='pro'){// five fins that open like a flame, dark core, polished bowl between their tips
    k.push(prism(.160*H,.154*H,0,.055*H,5),DARK,.22,.3);k.push(prism(.150*H,.140*H,.055*H,.085*H,5),c,.16,1);k.push(prism(.132*H,.100*H,.085*H,.115*H,5),DARK,.22,.3);
    const R=u=>.050+.060*ss(0,.56,u)+.075*Math.pow(ss(.50,1,u),1.3);for(let q=0;q<5;q++)k.push(fin(u=>[R(u)*H,q*PI*.4+u*1.5,(.10+u*.90)*H],u=>H*(.034+.020*Math.sin(Math.min(1,u*1.15)*PI)-.022*ss(.8,1,u)),H*.014,36),q%5?c:c2,.12,1);
    L([[0,.11],[.030,.115],[.018,.30],[.022,.48],[.046,.60],[.086,.70],[.112,.80],[.118,.86],[.113,.862],[.104,.80],[.076,.715],[.030,.64],[0,.63]],c2,.08);k.push(ring(.1165*H,.006*H,.861*H),DARK,.2,.5);L([[0,.30],[.0195,.30],[.0230,.47],[0,.47]],DARK,.25,.4)}
  else if(i===3){// the winning team: a wheel of blades standing on the same foot
    foot(k,H,c,c2);for(let q=0;q<9;q++)k.push(fin(u=>[(.050+.060*ss(0,.6,u))*H,q*PI*2/9-u*.9,(.12+u*.50)*H],u=>H*.018,H*.012,24),q%3?c:c2,.14,1);k.push(ring(.110*H,.010*H,.625*H),c2,.14,1);
    const w=(g,col,ro,me)=>{g.rotateX(PI/2);g.translate(0,.815*H,0);k.push(g,col,ro,me)};w(ring(.170*H,.016*H,0),c,.12,1);w(ring(.135*H,.006*H,0),c2,.14,1);w(new THREE.CylinderGeometry(.040*H,.040*H,.05*H,32),DARK,.25,.4);w(new THREE.CylinderGeometry(.018*H,.018*H,.058*H,6),c2,.14,1);
    for(let q=0;q<10;q++){const g=fin(u=>[(.036+u*.132)*H,q*PI/5+u*.55,0],u=>H*.012,H*.007,12);w(g,q%2?c:c2,.12,1)}k.rod(V(0,.60*H,0),V(0,.66*H,0),.022*H,c,.14,1,20)}
  else if(cls==='gp'){// a tall fluted chalice between two sweeping wings, a crown of points round its lip
    foot(k,H,c,c2);L([[0,.12],[.060,.124],[.030,.17],[.020,.24],[.019,.33],[.030,.39],[.046,.405],[.030,.42],[0,.42]],c2,.08,1,72);k.push(ring(.046*H,.006*H,.405*H),DARK,.18,.7);
    const B=u=>.024+.084*ss(0,.42,u)+.032*ss(.45,1,u);L([[0,.415],...Array.from({length:25},(_,j)=>[B(j/24)-.004,.415+j/24*.515]),[.132,.932],[.120,.90],[.090,.70],[.040,.52],[0,.49]],c2,.07,1,96);
    for(let q=0;q<32;q++)k.push(fin(u=>[B(u)*H,q*PI/16+u*.55,(.418+u*.50)*H],u=>H*.0052,H*.0075,30),q%2?c:c2,.10,1);k.push(ring(.137*H,.008*H,.932*H,96),c,.07,1);
    for(let q=0;q<20;q++)k.push(fin(u=>[(.137+.010*u)*H,q*PI/10,(.935+u*(q%5?.030:.062))*H],u=>H*.008*(1-u*.9),H*.004,8),c,.1,1);
    for(const e of[0,PI])for(let q=0;q<3;q++)k.push(fin(u=>[(.030+(.150-q*.020)*Math.sin(Math.min(1,u*1.02)*PI*.62)+.030*ss(.6,1,u))*H,e+(q-1)*.10,(.36+q*.035+u*(.56-q*.10))*H],u=>H*(.017-.009*u),H*.006,40),q===1?DARK:c,.10,1);
    k.push(prism(.034*H,.034*H,.20*H,.31*H,6),DARK,.2,.5)}
  else{// Challenger: eleven tall fins twisted round a dark spire, a crown of tips over a polished bowl
    foot(k,H,c,c2);const n=11,R=u=>.052+.056*ss(0,.52,u)+.078*Math.pow(ss(.46,1,u),1.25);for(let q=0;q<n;q++)k.push(fin(u=>[R(u)*H,q*PI*2/n+u*2.05,(.115+u*(q%2?.885:.80))*H],u=>H*(.020+.016*Math.sin(Math.min(1,u*1.1)*PI)-.014*ss(.78,1,u)),H*.0085,44),q%2?c:c2,.10,1);
    L([[0,.12],[.036,.12],[.020,.24],[.013,.42],[.017,.56],[0,.58]],DARK,.18,.6);L([[0,.555],[.022,.565],[.066,.64],[.104,.735],[.122,.83],[.125,.865],[.119,.867],[.110,.82],[.086,.735],[.046,.665],[0,.645]],c2,.07);k.push(ring(.1225*H,.005*H,.866*H),c,.1,1);
    k.push(ring(.1125*H,.0075*H,.575*H),DARK,.18,.7);k.push(new THREE.SphereGeometry(.036*H,32,20).translate(0,.735*H,0),c,.05,1)}
  return[k.done(),H]}
function foot(k,H,c,c2){const L=(P,col,ro,me)=>k.lathe(P.map(([a,b])=>[a*H,b*H]),col,ro,me,0,0,0,72);L([[0,0],[.166,0],[.172,.006],[.172,.050],[.166,.058],[0,.058]],DARK,.16,.35);L([[.1722,.022],[.1732,.024],[.1732,.036],[.1722,.038]],c,.2,1);L([[0,.058],[.152,.058],[.156,.064],[.150,.090],[.142,.094],[0,.094]],c,.13,1);L([[0,.094],[.118,.094],[.100,.112],[.060,.124],[0,.126]],DARK,.16,.35);
  for(let i=0;i<24;i++){const a=i*PI/12,g=new THREE.BoxGeometry(.006*H,.016*H,.004*H);g.translate(0,.077*H,.1545*H);g.rotateY(a);k.push(g,c2,.15,1)}}
