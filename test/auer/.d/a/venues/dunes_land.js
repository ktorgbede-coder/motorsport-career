// The lie of the land at Ostervelde: plain numbers, shared by track.js (so that ground, cameras and karts agree) and by the venue dunes.js. No imports, no rendering code.
// Sea in the south (+z), polder in the north. South of the circuit a line of dunes higher than the track, with one low gap where the path goes down to the beach.
export const SEA=-4.4,GAP=[64,17],POLDER=-.4;
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
const hash=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
export const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v),p=hash(i,j),q=hash(i+1,j),r=hash(i,j+1),s=hash(i+1,j+1);return p+(q-p)*a+(r-p)*b+(p-q-r+s)*a*b}; // 0..1
export const fbm=(x,z)=>noise(x,z)*.53+noise(x*2.1+7.3,z*2.1+1.7)*.27+noise(x*4.3+3.1,z*4.3+9.2)*.14+noise(x*8.9,z*8.9)*.06;
const ridge=(x,z)=>{const a=1-Math.abs(noise(x,z)*2-1);return a*a*.7+.3*(1-Math.abs(noise(x*2.2+5,z*2.2+3)*2-1))}; // sharp crests, round hollows
export const crest=x=>199+9*Math.sin(x*.017+.6)+5*Math.sin(x*.043+2);  // z of the main crest
export const shoreZ=x=>402+16*Math.sin(x*.0061+1)+7*Math.sin(x*.017);     // z of the water's edge
export const gap=x=>1-ss(GAP[1]*.35,GAP[1]*2.1,Math.abs(x-GAP[0]));
// height of the dunes over the level land
export function dune(x,z){let h=0;const c=crest(x),g=gap(x),west=ss(-150,-215,x),east=ss(150,205,x);
  // main line of dunes: long slope towards the land, steeper towards the beach
  if(z>120&&z<300){const u=z-c,b=u<0?Math.exp(-((u/33)**2)):Math.exp(-((u/20)**2)),H=13.2+5.0*(noise(x*.019+4,2.2)-.5)*2+3.2*(noise(x*.05,8.1)-.5)*2;h+=H*b*(1-.88*g)*(.80+.34*ridge(x*.034+1.3,z*.034));
    const v=z-c-44;h+=(4.2+2.4*(noise(x*.03,5.5)-.5)*2)*Math.exp(-((v/15)**2))*(1-.8*g)}
  // lower dunes at both ends, breaking up inland among the pines
  const side=Math.max(west,east)*ss(-175,-60,z)*(1-ss(150,215,z));if(side)h+=side*(1.4+10.5*ridge(x*.021+.4,z*.021+2.1)*fbm(x*.017,z*.017+4)*1.5);
  // hummocks everywhere the sand still lies loose
  const f=1-ss(262,278,z);if(z>-60)h+=f*ss(-60,-30,z)*(.10+2.9*Math.max(0,ridge(x*.052+2,z*.052)-.32)*fbm(x*.02+9,z*.02)*1.4+.34*fbm(x*.19,z*.19));
  return h}
// added to the land inside the circuit's own sheet; d: distance to the centre line. Flat beside the road, first rise behind the tyre walls, real dunes behind the fence
export function lie(x,z,d){if(d<11.5)return 0;const k=.30*ss(11.5,17,d)+.70*ss(17,34,d);
  if(z<-52&&x>-104&&x<112)return 0;const p=ss(-52,-34,z)+ss(104,122,Math.abs(x))*(1-ss(-52,-34,z));return dune(x,z)*k*Math.min(1,p)}
// the land beyond: level polder, dunes, a wide flat beach, the sea bed
export function beyond(x,z){const s=shoreZ(x),b=z-268;let y=POLDER+dune(x,z);if(z>250){const q=.9-(z-268)/(s-268)*(.9-SEA),w=ss(252,276,z);y=y*(1-w)+w*(z<s?Math.min(.9,q):SEA-(z-s)*.022);if(z>s+300)y=SEA-6.6}
  return y+(b>0&&z<s?.16*(noise(x*.02,z*.055)-.5)*ss(0,20,b):0)}
// how much grows at a place, 0..1: r marram and litter, g bare blown sand, b moss and short turf, w thicket (sea buckthorn, creeping willow)
export function cover(x,z,d,o){const c=crest(x),g=gap(x),h=dune(x,z),n=fbm(x*.045+3,z*.045+8),n2=fbm(x*.16+1,z*.16),blow=ss(.53,.64,fbm(x*.021+40,z*.026+11))*ss(3,6,h),scar=ss(.60,.68,fbm(x*.047+60,z*.047+31))*ss(-58,-46,z)*ss(12,19,d);
  const path=ss(3.4,1.5,Math.abs(x-GAP[0]-6*Math.sin(z*.03))+(n2-.5)*2)*ss(118,150,z);
  let bare=Math.max(blow,path,scar*.92,ss(.80,1,g)*ss(165,190,z)*.55,ss(250,266,z)),blot=ss(.50,.60,fbm(x*.058+21,z*.058+5)),mar=Math.max(ss(1.0,3.6,h)*(.55+.45*ss(.30,.55,n)),.72*blot*ss(-62,-48,z))*(1-bare)*ss(11,17,d);
  if(z>262)mar*=1-ss(262,272,z);const wet=ss(1.6,.5,h),thick=ss(.57,.68,fbm(x*.034+17,z*.034+3))*ss(.55,.9,1-Math.abs(h-2.6)/6)*(1-bare)*ss(19,25,d)*(1-ss(222,240,z));
  o.r=mar*(1-thick);o.g=Math.max(bare,ss(.52,.66,n2)*ss(2,6,h)*.6);o.b=wet*(1-bare);o.w=thick;return o}
