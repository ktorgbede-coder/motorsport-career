// How somebody drives, apart from how good they are. Three habits, each from -1 to 1, fixed for life by who the driver is and never worth lap time on average:
//   line   +1 brakes late, turns the corner into a V and is early on the power     -1 brakes early and rolls speed through a wide arc
//   hands  +1 busy, many small corrections, heats the tyres at once                -1 calm, one movement per corner, easy on the tyres
//   rear   +1 likes a rear that slides and turns with it                            -1 wants it planted
// Pure data: race.js turns it into driving, career.js into results the computer works out, the screens into words.
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},u=k=>hash(k)/4294967296,cl=(x,a,b)=>x<a?a:x>b?b:x,bell=k=>(u(k+'a')+u(k+'b')+u(k+'c')-1.5)/.85;
const KIND=[
 ['v','Late braker',s=>s.line-.25*Math.abs(s.hands),'Brakes last of all, turns sharply and is early on the power','slow corners and hairpins','long, fast bends'],
 ['u','Smooth',s=>-s.line*.75-s.hands*.55,'Brakes early and carries speed through the corner with calm hands','long, fast bends','stop-and-go circuits'],
 ['r','Loose rear',s=>s.rear+.1*s.hands,'Turns with a sliding rear and catches it','tight circuits and rain','long races on worn tyres'],
 ['p','Planted',s=>-s.rear*.8-s.hands*.3,'Wants a stable car and repeats the same lap','long races and high speed','cold tyres and rain'],
 ['a','Fighter',s=>s.hands+.15*s.line,'Always busy at the wheel, on the limit from the first lap','starts of a race and cold tyres','the last laps'],
 ['n','All-rounder',()=>.42,'No strong habit, copes with everything','nothing in particular','nothing in particular']];
const memo=new Map();
// d: a driver ({uid} or a name). 14 hand-made drivers have a uid too
export function styleOf(d){const k=typeof d==='string'?d:d.uid||(d.first||'')+(d.last||'');let s=memo.get(k);if(s)return s;const r2=x=>Math.round(cl(x,-1,1)*100)/100;s={line:r2(bell(k+'/line')),hands:r2(bell(k+'/hands')),rear:r2(bell(k+'/rear'))};let b=KIND[5],m=.42;for(const x of KIND){const v=x[2](s);if(v>m){m=v;b=x}}
  Object.assign(s,{key:b[0],name:b[1],text:b[3],likes:b[4],hates:b[5]});if(memo.size>4000)memo.clear();memo.set(k,s);return s}
// what a circuit pays for each habit, as a share of the lap time per unit. Measured with test/lead/sty.mjs, mean over all circuits taken out
export const PAYS={valdoro:[0.00144,-0.00064,0.00021],brisa:[-0.00071,0.00041,0.00051],karrvik:[-0.00186,0.00021,-0.00014],akamori:[0.00039,0.00056,-0.00044],sorrel:[0.00074,-0.00054,-0.00014],ostervelde:[-0.00122,0.00093,-0.00038],vaubrun:[0.00053,-0.00047,0.00113],montesarra:[0.00138,-0.00068,-0.00068],halcyon:[-0.00068,0.00023,-8e-05]};
export const suits=(d,track)=>{const s=styleOf(d),p=PAYS[track];return p?s.line*p[0]+s.hands*p[1]+s.rear*p[2]:0};
export const KINDS=KIND.map(([key,name,,text])=>({key,name,text}));
// ---- how a driver grows. Nobody gets better at everything: a path puts most of a season's progress into two or three abilities
const P=(key,name,main,text)=>({key,name,main,text});
export const PATHS=[
 P('qual','One-lap speed',{qualifying:3.2,cornering:2,braking:1.4},'For pole position: the perfect lap and the speed in the middle of corners'),
 P('brake','Late braking',{braking:3.2,overtaking:1.8,starts:1.5},'For attacks into corners: brakes later every year'),
 P('duel','Racecraft',{overtaking:3,awareness:2.2,defending:1.5},'For coming through the field: sees the gap and finishes the move'),
 P('hold','Hard to pass',{defending:3,starts:2,composure:1.6},'For staying in front: quick away and calm under pressure'),
 P('long','Race management',{tyres:3,racePace:2.4,consistency:1.6},'For the last laps: saves the tyres and never drops the pace'),
 P('rain','Feel for grip',{wet:3.2,adaptability:2.2,traction:1.6},'For rain, cold tyres and new circuits: finds grip first'),
 P('head','Cool head',{composure:2.6,consistency:2.2,experience:1.6},'For titles: makes fewer and fewer mistakes')];
const PB=Object.fromEntries(PATHS.map(p=>[p.key,p])),REST=.17;
export const pathOf=k=>PB[k];
// the way a driver goes when nobody decides: what they are good at already, their habits, and a little chance. Returns [first, second]
export function nature(d,skills){const s=d.stats,y=styleOf(d),m=skills.reduce((a,k)=>a+s[k],0)/skills.length,H={v:'brake',u:'long',r:'rain',p:'head',a:'duel',n:'qual'}[y.key];
  const V=PATHS.map(p=>{let w=0,n=0;for(const k in p.main){w+=(s[k]-m)*p.main[k];n+=p.main[k]}return[p.key,w/n+(p.key===H?2.5:0)+u((d.uid||d.last)+p.key)*5]}).sort((a,b)=>b[1]-a[1]);return[V[0][0],V[1][0]]}
// weights with mean 1 over all skills
export function weights(path,skills){const w={},A=Array.isArray(path)?path:[path];for(const k of skills)w[k]=A.length>1?.72*(PB[A[0]].main[k]??REST)+.28*(PB[A[1]].main[k]??REST):PB[A[0]].main[k]??REST;const m=skills.reduce((a,k)=>a+w[k],0)/skills.length;for(const k of skills)w[k]/=m;return w}
// spreads v points per skill over the abilities. What an ability near the top cannot take goes to the others of the path, then to the rest
// wt: how much each ability counts in the overall figure, so that every path is worth the same there
export function grow(s,v,path,skills,wt){if(!v)return;if(v<0){for(const k of skills)s[k]+=v;return}const w=weights(path,skills);if(wt){let a=0,b=0;for(const k of skills){const q=wt[k]||0;a+=q*w[k];b+=q}v/=cl(a/b,.72,1.35)}const room=k=>Math.max(0,s[k]<88?88-s[k]+3:(99-s[k])*.3);let left=v*skills.length;
  for(let pass=0;pass<4&&left>.05;pass++){const O=skills.filter(k=>room(k)>.1),W=O.reduce((a,k)=>a+w[k],0);if(!W)break;let used=0;for(const k of O){const x=Math.min(room(k),left*w[k]/W);s[k]+=x;used+=x}left-=used}}

// ---- mistakes and how they are judged. The youngest lock a wheel or run wide about twice as often as a grown driver, and nobody in karting holds it against them for long.
// slipsOf: how often, by age and rung. HARSH: how much a spin, an off or a penalty counts in a grade and with the scouts; 1 is a grown driver, cars go on from there.
export const rungOfKey=l=>/-kz2$/.test(l||'')?'kz2':/-kz$/.test(l||'')?'kz':/-cadet$/.test(l||'')?'cadet':'junior';
export const slipsOf=(age,rung)=>rung==='kz'?1:!(age>0)?1.3:age<=12?1.9:age===13?1.65:age===14?1.45:age===15?1.3:rung==='kz2'?1.1:1.2;
export const HARSH={cadet:.35,junior:.5,kz2:.75,kz:.9,nat:1,reg:1.15,pro:1.3,cha:1.5,gp:1.8};
