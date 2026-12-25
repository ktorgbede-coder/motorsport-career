// Where the hand-placed things stand on each circuit: trees in the open, sponsor names on the grass, terraces, arches, rows of boards, the rescue post.
// Valdoro is laid out by hand. Any other circuit is worked out here from its centre line and corners; an entry in SITES (same fields) overrides that.
// The main straight, stand, paddock and pit lane are the same everywhere and live in world.js. No rendering code.
import {track as T,HALF} from './track.js';
import {CORNERS,BIG,TARMAC,GRAVEL1} from './surface.js';
const DW=HALF-4.5,L=T.L,N=T.N,m=T.m,node=s=>m(Math.round(s/T.ds)),mod=(a,n)=>((a%n)+n)%n;
export const SITES={valdoro:{
  // [x, z, kind, size]
  trees:[[33,-22,'isl'],[31,-9,'sml'],[42,62,'sml'],[37,13,'sml'],[118,34,'isl'],[123,42,'sml'],[119,52,'sml'],[86,62,'sml',.7],[-62,-18,'sml',.8],[-42,-19,'isl',.7],[-77,-17,'sml',.7],[-34,11,'sml',.8],[-92,14,'sml'],[-12,43,'isl',.8],[-32,76,'isl',.75],[-2,77,'sml',.8],[126,-12,'isl'],[-134,-22,'isl'],[-109,45,'sml'],[-104,-86,'sml'],[108,-92,'isl']],
  turf:[[52,-49.2,0,17,4.6,0],[-83,-47.5,0,15,4.4,3],[85.5,54,-Math.PI/2,14,4.2,7],[-62,72.4,0,15,4.4,5],[-68,10,0,15,4.4,2]],   // [x, z, turn, width, depth, brand]
  terraces:[[119.6,-52,-Math.PI/2,27,6,[.03,.09,.33]],[-107.6,72,Math.PI/2,27,6,[.42,.02,.018]]],                                    // [x, z, turn, length, rows, colour]; front edge centre, faces +z before turning
  keep:[[112,-78,142,-26],[-128,50,-101,94]],                                                                                       // no woodland in these boxes
  arches:[[563,2],[1062,5]],                                                                                                        // [metres into the lap, brand]
  boards:[[16,76,-11.4,0],[214,258,-11.2,5],[700,754,-11.2,2],[1030,1088,11.2,6],[542,556,11,1],[590,640,-11.4,4]],                 // [from, to, metres from the centre line, brand]
  rescue:{x:42,z:39,road:[[48,52],[47,66],[44,84]]}},
  vaubrun:{terraces:[]}, // its long grandstand and the steps in the grass are built by js/venues/arena.js
};                                                                              // hut centre and its track to the circuit
// ---------------------------------------------------------------- worked out
function lay(){
  let seed=1;for(const c of T.info?.id||'x')seed=(seed*31+c.charCodeAt(0))%2147483647;const R=()=>(seed=seed*48271%2147483647)/2147483647;
  const maxX=Math.max(...T.X.map(Math.abs)),maxZ=Math.max(...T.Z);
  const inside=(x,z)=>{let c=false;for(let i=0,j=N-3;i<N;j=i,i+=3)if((T.Z[i]>z)!==(T.Z[j]>z)&&x<(T.X[j]-T.X[i])*(z-T.Z[i])/(T.Z[j]-T.Z[i]||1e-9)+T.X[i])c=!c;return c};
  const service=(x,z,g=0)=>z<-57+g&&x>-94-g&&x<100+g||z<-88&&x>80; // stand, paddock, pit lane, access road
  // free of asphalt run-off and gravel, with `gap` metres to spare
  const bare=(x,z,gap=1)=>{const i=T.nearest(x,z),s=(x-T.X[i])*T.TZ[i]-(z-T.Z[i])*T.TX[i]>0?0:1,d=T.dist(x,z);for(let k=-6;k<=6;k+=3)if(Math.max(TARMAC[s][m(i+k)],GRAVEL1[s][m(i+k)])+gap>d)return false;return true};
  const used=DW>0?[[-1.3,T.z0+12.8+DW,6]]:[],free=(x,z,r)=>used.every(u=>Math.hypot(u[0]-x,u[1]-z)>r+u[2]);
  const rect=(x,z,ry,x0,x1,z0,z1,gap,f)=>{const c=Math.cos(ry),n=Math.sin(ry);let lo=99;for(let i=0;i<=8;i++)for(let j=0;j<=4;j++){const a=x0+(x1-x0)*i/8,b=z0+(z1-z0)*j/4,X=x+c*a+n*b,Z=z-n*a+c*b,d=T.dist(X,Z);if(d<gap||f&&!f(X,Z))return 0;lo=Math.min(lo,d)}return lo};
  // straights and near-straights away from the main one
  const straights=[];{let a=-1;const flat=i=>Math.abs(T.K[m(i)])<.012;for(let i=0;i<=N;i++){if(i<N&&flat(i)){if(a<0)a=i}else if(a>=0){const s0=a*T.ds,s1=i*T.ds;if(s0>30&&s1<L-30&&s1-s0>24)straights.push([s0,s1]);a=-1}}straights.sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))}
  const o={};
  // arches over the two longest straights with room for the legs
  const arches=[];for(const[a,b]of straights){if(arches.length>1||b-a<24)break;for(const f of[.5,.4,.6,.3,.7]){const s=a+(b-a)*f;if([-7.2-DW,7.2+DW].every(d=>{T.pos(s,d,o);return T.dist(o.x,o.z)>6.9+DW&&(!T.cross||Math.hypot(o.x-T.cross.x,o.z-T.cross.z)>42)&&bare(o.x,o.z,.9)&&!service(o.x,o.z)})){arches.push([Math.round(s),arches.length?5:2]);for(const d of[-7.2-DW,7.2+DW]){T.pos(s,d,o);used.push([o.x,o.z,2.2])}break}}}
  // rescue post: the roomiest place inside the lap that is still close to the track
  let rescue=null,bq=-1;for(let x=-maxX;x<maxX;x+=2.5)for(let z=-46;z<maxZ;z+=2.5){if(!inside(x,z)||!free(x+3,z+4,13))continue;const q=rect(x,z,0,-4,11,-5,14,HALF+5.5,(X,Z)=>bare(X,Z,1.2));if(q&&Math.min(q,14)-.02*Math.hypot(x,z)>bq){bq=Math.min(q,14)-.02*Math.hypot(x,z);rescue={x,z}}}
  if(rescue){const X=rescue.x+6,Z=rescue.z+13;let b=null;for(let i=0;i<N;i+=2)for(const s of[1,-1]){const e=HALF+2,x=T.X[i]+T.TZ[i]*e*s,z=T.Z[i]-T.TX[i]*e*s;if(Math.max(TARMAC[s>0?0:1][i],GRAVEL1[s>0?0:1][i])||T.dist(x,z)<e-.3)continue;const D=Math.hypot(x-X,z-Z);if(!b||D<b[0]){let ok=true;for(let k=1;k<8;k++)if(T.dist(X+(x-X)*k/8,Z+(z-Z)*k/8)<HALF+1.4)ok=false;if(ok)b=[D,x,z]}}
    rescue.road=b?[[X,Z],[(X+b[1])/2,(Z+b[2])/2],[b[1],b[2]]]:[];used.push([rescue.x+3,rescue.z+4,11])}
  // terraces on the outside of the hardest braking zones, behind the fence
  const terraces=[],keep=[],LEN=27,ROWS=6;for(const c of[...BIG,...CORNERS.filter(c=>c.no&&!BIG.includes(c))].sort((p,q)=>q.run-p.run)){if(terraces.length>1)break;let best=null;for(let i=c.a-Math.round(8/T.ds);i<=c.b+Math.round(6/T.ds);i+=3)for(let e=HALF+13.4;e<HALF+22;e+=1){const j=m(i),x=T.X[j]-T.TZ[j]*e*c.s,z=T.Z[j]+T.TX[j]*e*c.s,q=T.nearest(x,z),ry=Math.atan2(T.X[q]-x,T.Z[q]-z);if(inside(x,z)||service(x,z,8)||!free(x,z,13))continue;if(!rect(x,z,ry,-LEN/2-.5,LEN/2+.5,-ROWS*.82-1,.3,HALF+12.6,(X,Z)=>!service(X,Z,3)))continue;const v=-e-.05*Math.abs(i-(c.a+c.b)/2)*T.ds;if(!best||v>best[0])best=[v,x,z,ry]}
    if(!best||terraces.some(t=>Math.hypot(t[0]-best[1],t[1]-best[2])<70))continue;const[,x,z,ry]=best;terraces.push([x,z,ry,LEN,ROWS,terraces.length?[.42,.02,.018]:[.03,.09,.33]]);const fx=Math.sin(ry)*4,fz=Math.cos(ry)*4;keep.push([x+fx-19,z+fz-19,x+fx+19,z+fz+19]);used.push([x-fx*.6,z-fz*.6,15])}
  // names on the grass: first the two beside the main straight, then wherever a flat piece of verge has room
  const turf=[],T0=(x,z,ry,w,d)=>rect(x,z,ry,-w/2,w/2,-d/2,d/2,HALF+3,(X,Z)=>bare(X,Z,1)&&!service(X,Z)),put=(x,z,ry,w,d)=>{turf.push([x,z,ry,w,d,[0,3,7,5,2][turf.length]]);used.push([x,z,w*.55])};
  for(const[x,z,w,d]of[[52,-49.2,17,4.6],[-83,-47.5,15,4.4],[-60,-47.5,15,4.4]])if(turf.length<2&&free(x,z,8)&&T0(x,z,0,w,d))put(x,z,0,w,d);
  for(let k=0;k<9000&&turf.length<5;k++){const x=(R()*2-1)*(maxX+8),z=-40+R()*(maxZ+46),ry=k%3?0:-Math.PI/2,d=T.dist(x,z);if(d>15+DW||!free(x,z,9)||turf.some(t=>Math.hypot(t[0]-x,t[1]-z)<48)||!T0(x,z,ry,15,4.4))continue;put(x,z,ry,15,4.4)}
  // rows of boards along the straights, on whichever side has the clearer run
  const c1=CORNERS.find(c=>c.no===1),boards=[[16,Math.min(76,c1.a*T.ds-14),-11.4-DW,0]];for(const[a,b]of straights){if(boards.length>5)break;let s0=a+4,s1=Math.min(b-4,a+62),best=null;for(const d of[-11.2-DW,11.2+DW]){let n=0;for(let s=s0;s<=s1;s+=3){T.pos(s,d,o);if(T.dist(o.x,o.z)>10.6+DW&&bare(o.x,o.z,.6)&&free(o.x,o.z,1)&&!service(o.x,o.z))n++}if(!best||n>best[0])best=[n,d]}if(best[0]>4)boards.push([Math.round(s0),Math.round(s1),best[1],[5,2,6,1,4][boards.length-1]])}
  // single trees and small groups in the open, clear of everything above
  const trees=[];for(let k=0;k<9000&&trees.length<21;k++){const x=(R()*2-1)*(maxX+26),z=-90+R()*(maxZ+112),d=T.dist(x,z),inn=inside(x,z);if(d<(inn?11.8:15)+DW||d>32+DW||service(x,z,4)||!free(x,z,6)||!bare(x,z,3.5)||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<(R()<.25?6.5:13)))continue;if(!inn&&trees.filter(t=>t[4]).length>8)continue;if(keep.some(q=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]))continue;trees.push([+x.toFixed(1),+z.toFixed(1),R()<.4?'isl':'sml',d<14+DW?.75:1,!inn])}
  return{trees,turf,terraces,keep,arches,boards,rescue}}
const own=SITES[T.info?.id];export const site=own&&own.trees?own:Object.assign(lay(),own||{});
// half size of the detailed ground sheet, and how much further out the woods begin than at Valdoro
const mx=Math.max(...T.X.map(Math.abs)),mz=Math.max(...T.Z);export const EXTENT={w:Math.max(360,Math.ceil((mx+24)/6)*12),h:Math.max(260,Math.ceil((mz+26)/5)*10),far:Math.max(...T.X.map((x,i)=>Math.hypot(x,T.Z[i])))};
{let e=0;for(let i=0;i<N;i++)e=Math.max(e,Math.hypot(T.X[i]/1.35,T.Z[i]));EXTENT.woods=Math.max(1,e/138)}
