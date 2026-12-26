// Who runs a driver, what that includes, what it costs, who pays, why the driver was picked and what is expected next. No rendering code.
// Everything is worked out from the career (career.js): results, stats, status and the driver's own story. Nothing here is stored.
// Money is in euros for a season of ten rounds. Sizes come from published prices: about 150 a day for a place under an awning, 240 a day for a mechanic,
// 200 to 270 for a set of tyres, 300 a day for a race engine, 30,000 to 40,000 as the least for a national season.
import {fileOn,bond} from './scoutbook.js';
import {STATS} from './race.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,fin=Number.isFinite,sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>a.length?sum(a)/a.length:0,r1=x=>Math.round(x*10)/10;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},u01=s=>hash(s)/4294967296;
const ordn=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),W=['none','one','two','three','four','five','six','seven','eight','nine','ten'],w=n=>W[n]||String(n),Cap=s=>s[0].toUpperCase()+s.slice(1);
const LABEL=Object.fromEntries(STATS.map(s=>[s.key,s.label])),SKILLS=STATS.filter(s=>s.kind==='skill').map(s=>s.key);
export const euro=n=>'€'+Math.round(n).toLocaleString('en-US');

// ---- the nine junior programs. places as in career.js. pays: share of the season they cover. like: what their scouts look at first
const PROG=[
 {pays:.8,like:['qualifying','composure','consistency'],colour:['#7d1020','#f3e6c8'],idea:'Takes the most drivers and gives them time. Four weeks a year at its own training centre.',sim:12,camps:4,coach:'Full-time coach at every round',school:'Distance teaching during race weeks'},
 {pays:1,like:['racePace','overtaking','aggression'],colour:['#0b1f4a','#ff5a1f'],idea:'Pays for everything and expects results. Two reviews a season, no third.',sim:14,camps:2,coach:'Full-time coach at every round',school:'None, the family arranges it'},
 {pays:.9,like:['racePace','consistency','awareness'],colour:['#c9ced4','#101418'],idea:'Picks steady scorers early and moves them up slowly.',sim:10,camps:3,coach:'Full-time coach at every round',school:'Tutor at the track'},
 {pays:.6,like:['braking','overtaking','adaptability'],colour:['#ff8a1c','#1c2430'],idea:'Works with the kart team instead of replacing it. The family still pays a part.',sim:8,camps:2,coach:'Coach at six rounds',school:'None, the family arranges it'},
 {pays:.7,like:['cornering','qualifying','fitness'],colour:['#1557c0','#f5f5f2'],idea:'Signs drivers who are fast over one lap and trains the rest.',sim:9,camps:3,coach:'Coach at eight rounds',school:'Distance teaching during race weeks'},
 {pays:.6,like:['wet','awareness','experience'],colour:['#0c4b35','#d8c27a'],idea:'Looks at family, school and attitude as much as at results.',sim:8,camps:2,coach:'Coach at six rounds',school:'School place near the factory'},
 {pays:.5,like:['tyres','racePace','traction'],colour:['#0f7f86','#f2f2ee'],idea:'One place only. Half the budget, but a race engineer to itself.',sim:6,camps:1,coach:'Coach at every round, shared with nobody',school:'None, the family arranges it'},
 {pays:.75,like:['starts','braking','composure'],colour:['#d11f3a','#ffffff'],idea:'Brings drivers through its own kart races first, then abroad.',sim:10,camps:3,coach:'Full-time coach at every round',school:'Tutor at the track'},
 {pays:.5,like:['adaptability','defending','consistency'],colour:['#5b2a86','#ffd24a'],idea:'Small and new. Pays half and takes chances on drivers others passed over.',sim:5,camps:1,coach:'Coach at four rounds',school:'None, the family arranges it'}];
export const programInfo=i=>PROG[i];
// how well a driver suits a program: the listed stats against the league average
export const fit=(c,e,i)=>mean(PROG[i].like.map(k=>(e.driver.stats[k]??70)-avg(c,e.league,k)));

// ---- what a season costs, by item, for a Junior driver in a middling team; alone; and how the other steps compare
const ITEMS=[['entry','Entries and licence',3500,3500],['tyres','Tyres',7500,3900],['engine','Engines, leased and rebuilt',9500,3600],['chassis','Chassis and parts',8000,2600],['crew','Mechanics',9500,600],['place','Awning, truck and tools',6000,900],['data','Data and coaching',5000,0],['test','Test days',7000,1500],['travel','Travel and hotels',6500,4200]];
const STEP={cadet:.6,junior:1,kz2:1.35,kz:1.9},TIER=[0,.76,1,1.38],MORE={entry:0,travel:.35,tyres:.6};
const near=n=>Math.round(n/100)*100;
export const TIERNAME=['','Small team','Established team','Front-running team'];

// ---- teams ----------------------------------------------------------------------------------------------------------
const sid=(L,i)=>`t/${L.key}/${i}`;
export function tierOf(c,L,i){const T=L.tiers||(L.tiers=(()=>{const n=L.teams.length,o=L.teams.map((_,k)=>k).sort((a,b)=>hash(c.S.seed+'/tier/'+L.key+a)-hash(c.S.seed+'/tier/'+L.key+b)),t=[];o.forEach((k,p)=>t[k]=p<n*.2?3:p<n*.6?2:1);return t})());return T[i]}
const crewOf=(c,e)=>c.L[e.league].teams.indexOf(e.crew);
// id of the setup a driver works from: the program's truck, the maker's truck, the team's awning or the family van
export const setupId=(c,e)=>e.program!=null?'p/'+e.program:e.status==='f'?'f/'+e.team.name.split(' ')[0]:e.status==='t'?sid(c.L[e.league],crewOf(c,e)):'i/'+e.uid;
// how well the team prepares the kart (career.js kitAt)
export const kitOf=(c,e)=>[0,.5,.6,.7][tierOf(c,c.L[e.league],crewOf(c,e))];
const OFFER={
 i:{karts:'One kart, no spare',vehicle:'Family van',awning:'One pop-up gazebo',mechanics:'A parent, or a friend who knows engines',engines:'Own engine, rebuilt once a season',tyres:'1 or 2 new sets a round, none when money is short',tests:'2 or 3 days a year',data:'A stopwatch and the lap timer on the wheel',coach:'None',gear:'Own suit and helmet, second-hand bodywork',food:'Whatever is in the cool box'},
 1:{karts:'One kart for each driver, no spare',vehicle:'Box van',awning:'Shared double awning',mechanics:'One mechanic for two drivers',engines:'2 leased engines for each driver',tyres:'2 new sets a round',tests:'6 days a year',data:'Laps compared in the evening',coach:'None',gear:'Team suit, team bodywork',food:'Shared lunch'},
 2:{karts:'One kart for each driver and one spare for the team',vehicle:'Race trailer',awning:'Race awning with a floor',mechanics:'One mechanic for each driver',engines:'2 leased engines and a shared spare',tyres:'3 new sets a round',tests:'10 days a year',data:'A data engineer for the whole team',coach:'Driver coach at five rounds',gear:'Team suit, bodywork and travel wear',food:'Team lunch'},
 3:{karts:'Two karts for each driver',vehicle:'Race trailer with workshop',awning:'Long race awning with walls and lights',mechanics:'One mechanic for each driver and a chief mechanic',engines:'3 engines, each checked before the round',tyres:'3 new sets a round and a test allowance',tests:'16 days a year',data:'A data engineer for every two drivers',coach:'Driver coach at every round',gear:'Team suit, bodywork and travel wear, two sets',food:'Cook on site'},
 f:{karts:'Two karts for each driver, one always ready',vehicle:'Works race truck',awning:'Works awning with an engine room',mechanics:'Two mechanics for each driver',engines:'Works engines, new parts first',tyres:'As many as the rules allow',tests:'20 days a year, testing new parts',data:'A race engineer for each driver',coach:'Works driver as coach',gear:'Works suit, new bodywork every round',food:'Hospitality in the truck'}};
const LINES=[['vehicle','Transport'],['awning','Awning'],['mechanics','Mechanics'],['karts','Karts'],['engines','Engines'],['tyres','Tyres'],['tests','Testing'],['data','Data'],['coach','Coaching'],['gear','Gear'],['food','Food']];
const progOffer=i=>{const p=PROG[i];return{karts:'Two karts for each driver, one always ready',vehicle:'Program race truck, shared with the kart team',awning:'Race awning with a drivers\' lounge',mechanics:'The kart team\'s mechanics and a race engineer',engines:'Works engines, new parts first',tyres:'As many as the rules allow',tests:'20 days a year',data:'Every lap sent to the program\'s engineers',coach:p.coach,gear:'Program suit and helmet band over the team\'s gear',food:'Hospitality in the truck',sim:`${p.sim} simulator days a year`,fitness:`Personal fitness plan, ${w(p.camps)} training ${p.camps>1?'camps':'camp'} a year`,school:p.school,future:'A way into cars, if the results keep coming'}};
const PLUS=[['sim','Simulator'],['fitness','Fitness'],['school','School'],['future','Future']];
const lines=(o,keys)=>keys.filter(k=>o[k[0]]).map(([key,label])=>({key,label,text:o[key]}));

// ---- one driver: season budget and who pays -------------------------------------------------------------------------
const league=(c,k)=>c.L[k],cacheOf=c=>c._t&&c._t.v===c.V&&c._t.s===c.S.season&&c._t.r===c.S.round?c._t:(c._t={v:c.V,s:c.S.season,r:c.S.round,avg:{},rk:{},lad:{}});
const avg=(c,k,s)=>{const o=cacheOf(c).avg,q=k+s;return o[q]??(o[q]=mean(c.L[k].entries.map(e=>e.driver.stats[s]??70)))};
// place in the league for one stat, 1 is best
const statRank=(c,e,s)=>{const o=cacheOf(c).rk,q=e.league+s,A=o[q]||(o[q]=c.L[e.league].entries.map(x=>x.driver.stats[s]??0).sort((a,b)=>b-a));return A.indexOf(e.driver.stats[s]??0)+1};
const ladder=(c,k)=>{const o=cacheOf(c).lad;return o[k]||(o[k]=c.ladder(k))},rankOf=(c,e)=>ladder(c,e.league).indexOf(e)+1;
// when the present arrangement began: {season,round,key} from the driver's story, or null when it was there from the start
function since(c,e,kinds){const H=(c.S.cv[e.uid]||[]);for(let i=H.length-1;i>=0;i--)if(kinds.includes(H[i][2]))return{season:H[i][0],round:H[i][1],key:H[i][2]};return null}
// results on the table when the offer was made
function evidence(c,e,at){const S=c.S,E={league:null};
  if(at&&at.season===S.season&&at.round<10){const n=at.round,L=c.L[e.league],tot=x=>sum(x.pts.slice(0,n)),P=e.pos.slice(0,n);E.place=1+L.entries.filter(x=>tot(x)>tot(e)).length;E.size=L.size;E.league=L.name;E.wins=P.filter(p=>p===1).length;E.podiums=P.filter(p=>p<=3).length;E.grade=mean(e.grades.slice(0,n).filter(fin));E.when=`after ${w(n)} rounds of season ${at.season}`;E.pens=e.pens.filter(p=>p.round<=n).length;return E}
  if(at){const p=S.past.find(p=>p.season===at.season&&p.all[e.uid]);if(p){const[l,pos,,grade,pod,wins]=p.all[e.uid],L=c.leagueAt(l);return{place:pos,size:L.size,league:L.name,grade,podiums:pod,wins,when:`at the end of season ${at.season}`}}
    if(at.season===S.season)return{place:rankOf(c,e),size:c.L[e.league].size,league:c.L[e.league].name,grade:mean(e.grades.filter(fin)),podiums:e.podiums,wins:e.wins,pens:e.pens.length,when:`at the end of season ${at.season}`}}
  return null}
// 0 to 1: how much the driver brings on the track. Decides what a team adds from its own pocket. Fixed while the arrangement lasts
function merit(c,e,at){const x=evidence(c,e,at),L=c.L[e.league],skill=cl((mean(SKILLS.map(k=>e.driver.stats[k]??70))-L.level)/12+.45,0,1);return x?cl(.75*(1-(x.place-1)/(x.size-1))**1.6+.25*cl((x.grade-5)/3,0,1),0,1):skill*.8}
const hired=(c,e)=>e.program!=null?since(c,e,['prog']):e.status==='f'?since(c,e,['fact']):e.status==='t'?(()=>{const s=since(c,e,['team','lost','unfact','up','prog']);return s&&s.key!=='lost'?s:null})():null;
export function funding(c,uid){const e=c.E[uid];if(!e)return null;const lg=c.L[e.league],bg=c.background(uid),st=e.status,pr=e.program,k=STEP[lg.rung],R=u01(`${c.S.seed}/${uid}/purse`),tier=st==='t'?tierOf(c,lg,crewOf(c,e)):st==='f'?3:0,rich=bg.key!=='ordinary';
  const items=ITEMS.map(([key,label,full,own])=>{let v=st==='i'?own*(rich?1.35:1)*(.9+R*.2):full*(1+(TIER[tier]*(st==='f'?1.18:1)-1)*(MORE[key]??1));if(key==='data'&&st==='i')v=rich?1500:0;return{key,label,cost:near(v*k)}}).filter(x=>x.cost);
  if(pr!=null)items.push({key:'extra',label:'Simulator, camps and coach',cost:near(PROG[pr].sim*650+PROG[pr].camps*1800+6000)});
  const total=sum(items.map(x=>x.cost)),at=hired(c,e),m=merit(c,e,at),pay={},put=(who,kind,v)=>{v=near(Math.min(v,left));if(v>0){pay[kind]={who,kind,amount:v};left-=v}};let left=total;const name=e.team.name,wins=e.podiums;
  if(pr!=null){const extra=items.find(x=>x.key==='extra').cost;put(c.programs[pr].name,'program',PROG[pr].pays*(total-extra)+extra)}
  if(st==='f')put(name,'maker',left*(pr!=null?1:.92));
  else if(st==='t')put(name,'team',pr!=null?left*.4*m:total*(bg.key==='funded'?0:bg.key==='racing'?.05+.3*m:.05+.45*m));
  // what the parents have found: each firm for the rounds it helps. Before families.js decided it, and for works drivers, a rough share
  const F=c.family(uid),deals=F?F.deals.map(d=>({...d,rounds:d.end-d.from,worth:near(left/10*d.value*(d.end-d.from))})):[];
  if(F){const v=sum(deals.map(d=>d.worth));if(v)put(deals.length===1?deals[0].firm:'Sponsors','sponsor',v)}else{const sponsor=left>0?left*cl((st==='i'?.05:.07)+R*.12+Math.min(.16,wins*.03),0,.35):0;if(sponsor>=300)put('Personal sponsors','sponsor',sponsor)}
  if(left>0){pay.family={who:rich?'Family':'Family savings',kind:'family',amount:left};left=0}
  const payers=['program','maker','team','sponsor','family'].filter(q=>pay[q]).map(q=>({...pay[q],share:pay[q].amount/total})),lean=e.pos.map((_,i)=>c.lean(e,i)?i+1:0).filter(Boolean),fam=pay.family?.amount||0;
  const helped=sum(payers.filter(p=>/program|maker|team/.test(p.kind)).map(p=>p.amount));
  const text=st==='i'?(bg.key==='ordinary'?`The family pays ${euro(fam)} of ${euro(total)}. ${lean.length?`It was too little for new tyres in ${lean.length>1?'rounds':'round'} ${lean.join(' and ')}.`:'New tyres are bought when there is money for them.'}`:`The family pays ${euro(fam)} and could afford a team as well.`):pr!=null?`${c.programs[pr].name} pays ${Math.round(PROG[pr].pays*100)}% of the racing and all of the training. ${fam?`${euro(fam)} is left for the family.`:'The family pays nothing.'}`:st==='f'?`${name} pays for the racing. ${fam?`${euro(fam)} is left for the family, mostly travel.`:''}`:helped?`${name} puts in ${euro(helped)} of its own money, ${Math.round(helped/total*100)}% of the season. The rest is the driver's bill.`:`${name} adds nothing: the family pays the full price of the seat.`;
  return{total,perRound:near(total/10),deals,items,payers,helped,family:fam,lean,text:text.trim()}}

// ---- why the driver was picked --------------------------------------------------------------------------------------
export function reasons(c,uid){const e=c.E[uid];if(!e||e.status==='i')return null;const pr=e.program,bg=c.background(uid),at=hired(c,e),x=evidence(c,e,at),out=[],add=(text,kind='good')=>out.push({text,kind}),who=pr!=null?c.programs[pr].name:e.team.name;
  if(x){const q=x.place/x.size;add(`${ordn(x.place)} of ${x.size} in the ${x.league} ${x.when}`,q<.4?'good':'plain');if(x.wins)add(`${Cap(w(x.wins))} ${x.wins>1?'wins':'win'} in the finals of that season`);else if(x.podiums)add(`${Cap(w(x.podiums))} ${x.podiums>1?'podiums':'podium'} in that season`);if(x.grade>=6.8)add(`Average grade ${x.grade.toFixed(1)}: finished higher than the grid places promised`);if(x.pens===0&&at.round>=5)add('Not one time penalty up to that point')}
  const like=pr!=null?PROG[pr].like:SKILLS,top=like.map(k=>[k,statRank(c,e,k)]).filter(q=>e.driver.stats[q[0]]!=null).sort((a,b)=>a[1]-b[1]).slice(0,pr!=null?2:x?1:2),n=c.L[e.league].size;
  let said=pr==null;for(const[k,r]of top)if(r<=n*.33){add(`${LABEL[k]} ${e.driver.stats[k]}, ${r===1?'the best':ordn(r)+' best'} of ${n} drivers in the league${said?'':', and the program looks at that first'}`);said=true}
  if(pr!=null){const f=fileOn(c,uid,pr),b=bond(c,e,pr);if(f&&!/wait|no/.test(f.a))out.unshift({text:`${f.scout} took the name to ${f.boss}, the ${f.role}: "${f.ask}"`,kind:'good'});else if(b&&b.lv>2)add(`The scout had followed the driver for ${b.weekends} weekends`)}
  const age=at?e.driver.age-(c.S.season-at.season):null;if(pr!=null&&age>=12&&age<=14)add(`Signed at ${age}, early enough to be taught for years`);
  if(bg.key==='funded'&&pr==null&&e.status==='t')add('The family can pay for every round, so the seat is safe for the team','plain');if(bg.key==='racing')add(`A known name in the paddock: ${bg.text[0].toLowerCase()+bg.text.slice(1).replace(/\.$/,'')}`,'plain');
  if(!out.length)add('A free seat, a clean enough record and a family that paid its share','plain');
  return{who,since:at?at.round>=10?`Signed after season ${at.season}`:at.key==='up'?`Since season ${at.season+(at.round>=10?1:0)}`:`Signed after round ${at.round}, season ${at.season}`:e.driver.since>1||c.D[uid].since?`Joined as a newcomer in season ${c.D[uid].since}`:'With the team since before your career began',list:out.slice(0,5)}}

// ---- what they see ahead ---------------------------------------------------------------------------------------------
// The targets are the same rules career.js uses when it reviews teams, factory seats and programs
export function outlook(c,uid){const e=c.E[uid];if(!e)return null;const L=c.L[e.league],n=L.size,rank=rankOf(c,e),q=(rank-1)/(n-1),G=e.grades.filter(fin),g=G.length?mean(G):null,row=c.row(e),pr=e.program,st=e.status,age=e.driver.age,at=hired(c,e),started=G.length>0,steps=[],P=x=>'P'+Math.max(1,Math.floor(x*(n-1))+1);
  const trend=G.length>=4?mean(G.slice(-3))-mean(G.slice(0,-3)):0;
  let role,target,ok=null,risk=null;
  if(pr!=null){const first=!at||at.season>=c.S.season;target=`${P(.35)} or better in the league, or an average grade of 5.9`;ok=!started?null:rank<=1+.35*(n-1)||g>=5.9&&q<=.62;risk=first&&at?'Safe for the first season. The first real review comes at the end of the next one.':`Dropped at the end of the season below ${P(.62)}, or below ${P(.35)} with a grade under 5.9.`}
  else if(st==='f'){target=`${P(.4)} or better at the end of the season`;ok=!started?null:q<=.4;risk=`Loses the works seat below ${P(.4)}.`}
  else if(st==='t'){target=`${P(.62)} or better, or an average grade of 6`;ok=!started?null:q<=.62||g>=6;risk=`The seat can go to somebody else below ${P(.62)} with a grade under 6.`}
  else{target=`${P(.3)} and an average grade of 6.2 to get an offer from a kart team`;ok=!started?null:q<=.3&&g>=6.2;risk='Nobody has promised anything. Teams look at the tables after round 5 and at the end of the season.'}
  const skill=mean(SKILLS.map(k=>e.driver.stats[k]??70))-L.level;
  role=started&&q<.05?'Title contender':started&&q<.15?'Podium candidate':started&&q<1/3||!started&&skill>3?'Regular in the finals':age<=(L.rung==='cadet'?10:L.rung==='junior'?13:L.rung==='kz2'?17:20)?'Long-term project':funded(c,uid)?'Paying driver':'Has to prove a point';
  const T=L.rung==='kz'?null:row;if(T&&T.next){steps.push(row.ready?`${row.next} next season${row.wait?`, once old enough at ${row.wait}`:''}: enough progress points already`:`${row.next} when ${Math.max(0,row.need-row.progress)} more progress points are in${row.wait?`, from age ${row.wait}`:''}`)}else steps.push('Already on the last step of karting. The next step is National cars, up to the age of 17');
  if(pr!=null)steps.push(age>=17?'Too old for the program at 18, so this is the last season to earn a drive elsewhere':age>=15?'Moves to National cars after this season':'Stays in karts until about 15, then National cars');
  else if(st==='t')steps.push(q<=.33&&started?'In range of a factory seat if one comes free':`A factory seat needs a place in the top third`);
  if(st!=='f'&&pr==null&&age>=12&&age<=14&&L.rung!=='cadet')steps.push('At the right age for a junior program. Scouts want results in a strong league and few penalties');
  const pool=(pr!=null?PROG[pr].like:SKILLS).filter(k=>e.driver.stats[k]!=null),weak=SKILLS.filter(k=>e.driver.stats[k]!=null&&k!=='experience').map(k=>[k,statRank(c,e,k)]).sort((a,b)=>b[1]-a[1]).slice(0,2).filter(x=>x[1]>n*.4),pens=e.pens.length,work=weak.map(([k,r])=>`${LABEL[k]}: ${e.driver.stats[k]}, ${ordn(r)} of ${n} in the league`);if(pens>=3&&pens>=c.round*.4)work.push(`Penalties: ${pens} in ${c.round} rounds`);
  const verdict=ok==null?'Season not started':ok?q<.1||trend>.6?'Ahead of plan':'On plan':g>=5.5||trend>.5?'Behind plan':'Seat at risk';
  const view=pr!=null?VIEW.p:st==='f'?VIEW.f:st==='t'?VIEW.t:VIEW.i,mood=ok==null?3:ok?q<.1||trend>.6?0:1:2;
  return{role,verdict,tone:ok==null?'plain':ok?'good':'bad',view:view[mood],target,now:started?`P${rank}, average grade ${(Math.floor(g*10+1e-9)/10).toFixed(1)}`:'No round driven yet',steps,work,risk,review:c.over?'Decision comes now, before the next season':c.S.round<5?'Next look after round 5':'Next look at the end of the season'}}
const funded=(c,u)=>c.background(u).key==='funded';
const VIEW={p:['They see a future car driver and want to move up as soon as age and points allow.','They are content. Another season like this keeps the place and the budget.','They have doubts. Results have to come before the end of the season.','They want to see the first rounds before they say more.'],
 f:['The maker builds its season around this driver.','The maker gets the results it pays for.','The maker has started to look at other names for the seat.','The seat is safe for now. The maker waits for the first results.'],
 t:['The team would like to keep this driver for years and lowers the bill to do it.','The team is satisfied and plans to go on together.','The team thinks about giving the seat to somebody else.','The team waits for the first rounds.'],
 i:['Good enough for a team. The phone should ring soon.','Going well enough to be noticed.','Racing for fun and experience at the moment. Money is the limit.','No team yet. The first rounds are the chance to be seen.']};

// ---- lists for the screen -------------------------------------------------------------------------------------------
const drv=(c,e)=>({uid:e.uid,first:e.driver.first,last:e.driver.last,num:e.num,age:e.driver.age,rank:rankOf(c,e),league:e.league,leagueName:c.L[e.league].name});
const price=(L,t)=>near(sum(ITEMS.map(([key,,full])=>full*(1+(TIER[t]-1)*(MORE[key]??1))))*STEP[L.rung]);
// all setups that run drivers in a league: programs with a driver there, makers, teams. Independents are one entry
export function teams(c,key){const L=c.L[key],G=new Map();for(const e of L.entries){const id=setupId(c,e);if(id[0]==='i')continue;(G.get(id)||G.set(id,[]).get(id)).push(e)}
  const o=[];for(const[id,E]of G)o.push(card(c,id,E,L));
  const own=L.entries.filter(e=>e.status==='i'&&e.program==null);o.sort((a,b)=>'pft'.indexOf(a.kind)-'pft'.indexOf(b.kind)||b.tier-a.tier||(a.best??999)-(b.best??999));
  o.push({id:'i',kind:'i',name:'Independents',short:'Independent',a:'#8a8f94',b:'#c9ccce',tier:0,level:'Out of pocket',text:'No team. The family pays, drives the van and holds the spanners.',price:near(sum(ITEMS.map(x=>x[3]))*STEP[L.rung]),adds:0,offer:lines(OFFER.i,LINES),plus:[],drivers:own.map(e=>drv(c,e)).sort((a,b)=>a.rank-b.rank),best:own.length?Math.min(...own.map(e=>rankOf(c,e))):null,kit:0});return o}
function card(c,id,E,L){const k=id[0],D=E.map(e=>drv(c,e)).sort((a,b)=>a.rank-b.rank),F=E.map(e=>funding(c,e.uid)),helped=Math.round(mean(F.map(f=>f.helped))),best=D[0]?.rank??null;
  if(k==='p'){const i=+id.slice(2),p=PROG[i],P=c.programs[i],all=Object.values(c.E).filter(e=>e.program===i);return{id,kind:'p',name:P.name,short:P.short,a:p.colour[0],b:p.colour[1],tier:3,level:'Junior program',text:p.idea,pays:p.pays,places:P.places,taken:all.length,looks:p.like.map(q=>LABEL[q]),price:0,adds:helped,offer:lines(progOffer(i),LINES),plus:lines(progOffer(i),PLUS),drivers:D,all:all.map(e=>drv(c,e)),best,kit:1}}
  if(k==='f'){const t=E[0].team;return{id,kind:'f',name:t.name,short:t.name.split(' ')[0],a:t.a,b:t.b,tier:3,level:'Factory team',text:'Run by the kart maker. Drivers are chosen for results and pay almost nothing.',price:0,adds:helped,offer:lines(OFFER.f,LINES),plus:[],drivers:D,best,kit:1}}
  const i=+id.split('/')[2],t=L.teams[i],tier=tierOf(c,L,i);return{id,kind:'t',name:t.name,short:t.name.split(' ')[0],a:t.a,b:t.b,tier,level:TIERNAME[tier],text:['','Few people, fair prices, and the owner drives the van.','A mechanic for every driver and a data engineer to ask.','The best people money can hire, at a price to match.'][tier],price:price(L,tier),adds:helped,offer:lines(OFFER[tier],LINES),plus:[],drivers:D,best,kit:[0,.5,.6,.7][tier]}}
export function team(c,id,key){const L=c.L[key];if(id[0]==='i')return teams(c,key).find(t=>t.id==='i');const E=L.entries.filter(e=>setupId(c,e)===id);if(!E.length&&id[0]!=='p'&&id[0]!=='t')return null;return card(c,id,E,L)}
// setups in the paddock, for the league on screen
const VEH={i:['van','gazebo'],1:['boxvan','double'],2:['trailer','race'],3:['trailer','race'],f:['artic','race'],p:['artic','hospitality']};
// spare karts: js/spares.js has the rules, this only asks it
const sparesOf=(c,e)=>c.spare?.(e.uid)||{};
// -> [{of:[uid,...], engines, own}], one per spare kart, for the drivers E of set-up t
const spares=(c,t,E)=>{if(t.kind==='i')return[];const o=[];let sh=null;for(const d of E){const e=c.E[d.uid];if(!e)continue;const q=sparesOf(c,e);if(q.own)o.push({of:[d.uid],engines:q.engines||0,own:1});else if(q.shared){if(!sh)o.push(sh={of:[],engines:q.engines||0,own:0});sh.of.push(d.uid)}}return o};
// sid: the session it is dressed for; it says who drives a spare kart in it and who cannot start
export function paddock(c,key,seats,sid){const L=c.L[key],KZ=/^kz/.test(L.rung),here=new Set(seats||[]),o=[],T=teams(c,key),mk=(t,k,E)=>{const[vehicle,awning]=VEH[k];return{id:t.id,kind:{p:'program',f:'factory',t:'team',i:'family'}[t.kind],name:t.name,short:t.short,a:t.a,b:t.b,tier:t.tier||1,vehicle,awning,crew:Math.max(1,Math.round(E.length*(k==='i'?1:k===1?.5:k==='f'||k==='p'?2:1.3))),...(KZ?{rung:L.rung,tyre:c.tender?.()?.tyre}:{}),spares:spares(c,t,E),drivers:E.map(e=>({uid:e.uid,last:e.last,num:e.num,...(k=>({kst:k.kart,dns:k.dns||null}))(c.kartOf?.(e.uid,sid)||{kart:'own'}),here:here.has(e.uid),...(KZ&&c.E[e.uid]?(d=>({first:d.first,nation:d.nation,drv:c.racer(c.E[e.uid])}))(c.E[e.uid].driver):{})}))}};
  const score=x=>(x.drivers.some(d=>d.dns)?-900:x.drivers.filter(d=>d.here).length?0:500)+Math.min(...x.drivers.map(d=>c.E[d.uid]?rankOf(c,c.E[d.uid]):400)),cut=(A,n)=>A.sort((a,b)=>score(a)-score(b)).slice(0,n),by=k=>T.filter(t=>t.kind===k&&t.drivers.length).map(t=>mk(t,k==='t'?t.tier:k,t.drivers));
  o.push(...cut([...by('p'),...by('f')],4),...cut(by('t'),12));const fam=T.find(t=>t.id==='i').drivers.map(d=>{const e=c.E[d.uid];return mk({id:'i/'+d.uid,kind:'i',name:e.team.name,short:d.last,a:e.team.a,b:e.team.b},'i',[d])});return[...o,...cut(fam,14)]}

// ---- what the driver wears -------------------------------------------------------------------------------------------
const SHOPS=['Hollis Tyres','Baxter Garage','Corner Bakery','Mill Road Autos','Petra Flooring','Delmar Plumbing','Nordhus Tools','Lakeside Café'],lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255},ink=(a,b)=>{const l=(lum(a)+lum(b))/2;return l>.5?'#14161c':'#ffffff'};
export function gear(c,e){const st=e.status,bg=c.background(e.uid),h=hash(e.uid+'/gear'),pr=e.program,level=st==='f'?3:st==='t'?2:bg.key==='ordinary'?0:1,a=level===0&&h%3===0?'#e9e9e4':e.team.a,b=level===0&&h%3===0?e.team.a:e.team.b,p=pr!=null?PROG[pr]:null;
  return{level,col:[a,b,ink(a,b)],suit:level===0?['#17191d','#23262c','#1c2a44'][h%3]:a,team:e.team.name,sponsor:level<2?(F=>F?.length?F.map(d=>d.firm):level===1?[SHOPS[(h>>3)%8]]:[])(c.family(e.uid)?.now):[],badge:p?{name:c.programs[pr].name,short:c.programs[pr].short,a:p.colour[0],b:p.colour[1]}:null,wear:Math.round(100*[.6+.4*((h>>5)%100)/100,.3,.15,.05][level])/100}}
