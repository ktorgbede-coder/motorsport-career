// What the engineers of a Grand Prix team decide before a season: six parts of the car, each with something to win and something to pay. Pure logic, no three.js.
// The same numbers pick the parts of the 3D model (pod, nose, flaps, wing, front, rear: gpcar, natcar.js set()), move the results of the simulated races and are read by the physics (fx).
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const PARTS={
 pod:{name:'Side pods',opts:[
  {name:'Broad top, cut away underneath from front to back',gain:'Clean air reaches the rear wing and the diffuser in fast corners',cost:'Heavy radiators sit high',fx:{fast:.9,slow:-.3,cool:.2}},
  {name:'Small and slim, falling steeply to the floor',gain:'Least drag of all three',cost:'Little room for cooling, so hot races hurt',fx:{drag:-.9,fast:.2,cool:-1}},
  {name:'Wide and low',gain:'Keeps the wake of the front tyres away from the floor in slow corners',cost:'More drag on the straights',fx:{slow:.9,drag:.5,cool:.5}}]},
 nose:{name:'Nose',opts:[
  {name:'Narrow',gain:'Feeds the floor with air',cost:'A smaller front wing area to work with',fx:{fast:.4,slow:-.2}},
  {name:'Broad',gain:'More front grip at low speed',cost:'Blocks some air on its way to the floor',fx:{slow:.5,fast:-.2}},
  {name:'Short and high',gain:'Light, with a free way under the car',cost:'Nervous close behind another car',fx:{fast:.3,drag:-.2,dirty:.7}}]},
 flaps:{name:'Front wing on the straights',opts:[
  {name:'Both flaps open',gain:'The largest cut in drag',cost:'The balance moves a lot when they shut',fx:{drag:-.5,ready:-.3}},
  {name:'Only the upper flap opens',gain:'The car stays calm under braking',cost:'A little slower on the straights',fx:{drag:.2,slow:.2,ready:.4}}]},
 wing:{name:'Rear wing',opts:[
  {name:'Flap swings up',gain:'Opens the widest gap and has the highest top speed',cost:'The air needs a moment to settle again before the corner',fx:{drag:-.6,slow:-.3}},
  {name:'Trailing edge drops back',gain:'Grip returns at once under braking',cost:'Opens less, so less top speed',fx:{drag:.3,slow:.4,fast:.1}}]},
 front:{name:'Front suspension',opts:[
  {name:'Push rod',gain:'Quick to adjust between sessions',cost:'The weight sits higher',fx:{ready:.4,slow:-.1}},
  {name:'Pull rod',gain:'Low weight and calmer air to the floor',cost:'Hard to reach and slow to set up',fx:{fast:.4,ready:-.5}}]},
 rear:{name:'Rear suspension',opts:[
  {name:'Push rod',gain:'Leaves room for the diffuser',cost:'More weight high at the back',fx:{fast:.3,wear:.2}},
  {name:'Pull rod',gain:'Low weight, kind to the rear tyres',cost:'Takes room from the diffuser',fx:{wear:-.5,fast:-.2,ready:-.2}}]}};
const KEY=Object.keys(PARTS),SUM=['slow','fast','drag','cool','dirty','ready','wear'];
// what the houses believe in: the first choice of every team, in the order of GP in grandprix.js, and what the head of design cares about
export const HOUSE=[[0,0,0,0,0,0],[1,1,0,0,0,0],[2,0,1,1,0,1],[2,2,0,0,1,1],[0,1,0,1,1,0],[1,2,1,0,1,1],[0,2,1,1,1,1],[1,0,0,1,0,1],[2,1,1,0,0,0],[0,0,1,0,1,1]];
// share of the wind tunnel time that a team may use, by its place in the last championship: the best get least
export const tunnel=q=>70+5*q;
// the parts for one season. prev: {t: list of codes, order: teams of the last championship, best first} or null in the first season
export function choose(seed,s,prev){const out=[];for(let t=0;t<10;t++){const R=rng(hash(`${seed}/gpc/${s}/${t}`)),was=prev?.t[t],q=prev?.order?.indexOf(t)??5;let c=was?[...was]:HOUSE[t].map((v,i)=>R()<.16?Math.floor(R()*PARTS[KEY[i]].opts.length):v);const old=[...c];
    if(was){const best=prev.order?.[0],p=q<3?.07:q<6?.17:.33;for(let i=0;i<c.length;i++)if(R()<p){const n=PARTS[KEY[i]].opts.length,copy=best!=null&&best!==t&&R()<.55?prev.t[best][i]:null;c[i]=copy!=null&&copy!==c[i]?copy:(c[i]+1+Math.floor(R()*(n-1)))%n}}
    // how well the work turned out: not every idea in the tunnel works on the road
    out.push({c,old:was?old:null,q:was?q:null,hit:Math.round((R()+R()-1)*100)/100})}return out}
export const model=c=>({pod:c[0],nose:c[1],flaps:c[2],wing:c[3],front:c[4],rear:c[5]});
export function fxOf(c){const o=Object.fromEntries(SUM.map(k=>[k,0]));c.forEach((v,i)=>{const f=PARTS[KEY[i]].opts[v].fx;for(const k in f)o[k]+=f[k]});return o}
// what the circuits ask for, in the order of PLACES in authority.js: slow corners, fast corners, straights, heat, passing in traffic
export const ASK=[[.4,.8,.5,.3,.5],[.3,.7,.9,.2,.6],[.3,.9,.6,.2,.6],[.5,.8,.5,.6,.5],[.5,.7,.4,.3,.4],[1,.1,.4,.5,.2],[.6,.7,.3,.1,.3],[.4,.6,.8,1,.7],[.3,.8,1,.5,.8],[.5,.7,.5,.2,.5],[.7,.5,.4,.4,.4],[.9,.2,.5,.5,.2],[1,.1,.4,.6,.1],[.5,.5,.9,1,.7],[.6,.6,.5,.7,.5],[.2,.9,1,.3,.9]];
// what a car wins or loses at a circuit against the average car, in points of driver speed: about -1.5 to +1.5
export function fit(o,p,r=0){const f=fxOf(o.c),a=ASK[p]||ASK[0];return(f.slow*a[0]+f.fast*a[1]-f.drag*a[2]*1.1-(a[3]>.55?Math.max(0,-f.cool)*a[3]*.9:0)-Math.max(0,f.dirty)*(1-a[4])*.6-f.wear*a[3]*.7)*.62+f.ready*.25+(o.q==null?0:(tunnel(o.q)-92)/45*r/9*1.6)+o.hit*r/9*.9}
// texts: a list is walked from a place that changes every season, one step per team, so that two teams do not say the same
const FIRST=['The red cars have looked this way for as long as anybody at the factory remembers.','The head of design came from aeroplanes and still draws like it.','Its engineers wanted a car that is easy to follow on the data, and accepted the drag.','Two groups worked against each other over the winter. This is what was left on the table.','The floor was drawn first and everything else had to fit round it.','With the smallest budget on the grid, the team chose what it can build and repair itself.','The body is made of more single parts than any other, so pieces can change from race to race.','The engine people asked for room and got it.','It buys the gearbox from outside, so the back of the car was decided by somebody else.','A young group of engineers, and a car that shows it.'],
 AIM={drag:['Top speed came first.','Every choice was made for the straights.','They want to be the car nobody can pass.','They gave away corner speed on purpose and hope to race from the front.','It should be hard to catch once it is in clean air.'],slow:['Slow corners came first.','Half the calendar is decided below 150 km/h, they say.','They built it for traction and tight corners.','Street circuits are where they expect their best Sundays.','The car should turn in where others still wait.'],
 fast:['Fast corners came first.','The floor decides everything on this car.','They gave the floor all the air they could.','The drivers say it gets better the faster it goes.','One long fast bend after another is what it was made for.'],even:['They looked for a car without a weak circuit.','No single strength, and they mean it as a compliment.','A careful car, easy to set up.','They would rather be third everywhere than first twice.','Every part was judged by how it works with the rest.']},
 KEEP=[(n,q)=>q<3?`Place ${q+1} last season, so ${n} kept the idea and refined it.`:`${n} keeps the idea of last season. The engineers think it has not shown all it can do.`,()=>'Nothing visible is new. The work went under the skin.',()=>'The same idea once more. Now they know what it needs.',()=>'The winter went into weight and cooling, the shape stayed.',n=>`${n} saved its tunnel time for new parts during the season.`],
 COPY=[(q,p,b)=>`After place ${q} last season they changed the ${p} to what ${b} runs.`,(q,p,b)=>`They looked closely at ${b}: the ${p} follow the same idea now.`,(q,p,b)=>`Place ${q} was not enough. ${b} showed what the ${p} can do, and they went the same way.`],
 OWN=[(q,p)=>`After place ${q} last season they went another way with the ${p}.`,(q,p)=>`New ${p}, because the old idea had reached its end.`,(q,p)=>`They drew the ${p} again from nothing over the winter.`,(q,p)=>`The drivers had asked for different ${p} since the summer.`];
const at=(a,k,t)=>a[(hash(k)+t)%a.length];
// why the car looks as it does. Teams that stay, teams that copy and teams that go their own way do not say the same
export function reason(seed,s,t,o,name,bestName,bestC){const k=`${seed}/${s}/`,f=fxOf(o.c),aim=at(AIM[f.drag<-1.1?'drag':f.slow>.9?'slow':f.fast>1?'fast':'even'],k+'aim',t),part=i=>['side pods','nose and its mounts','front flaps','rear wing parts','front suspension arms','rear suspension arms'][i];if(!o.old)return FIRST[t]+' '+aim;
  const ch=o.c.map((v,i)=>v!==o.old[i]?i:-1).filter(i=>i>=0);if(!ch.length)return at(KEEP,k+'keep',t)(name,o.q)+' '+aim;const like=bestC?ch.filter(i=>o.c[i]===bestC[i]):[],m=like[0]??ch[0],n=ch.find(i=>i!==m);
  return(like.length?at(COPY,k+'copy',t)(o.q+1,part(m),bestName):at(OWN,k+'own',t)(o.q+1,part(m)))+(n!=null?` The ${part(n)} are new as well.`:'')+' '+aim}
// all: the designs of the whole grid. Good and bad circuits are measured against the others, because some circuits reward every car
export function sheet(o,places,all=[o]){const L=KEY.map((k,i)=>({part:PARTS[k].name,...PARTS[k].opts[o.c[i]],fresh:!!o.old&&o.old[i]!==o.c[i]})),v=places.map((p,r)=>({p,r,v:fit(o,p)-all.reduce((a,q)=>a+fit(q,p),0)/all.length})).sort((a,b)=>b.v-a.v);return{list:L,good:v.slice(0,2),bad:v.slice(-2).reverse()}}
