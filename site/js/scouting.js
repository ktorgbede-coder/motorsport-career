// What the scouts of the nine junior programs and of the kart teams know about a driver. No rendering code; worked out from the career, nothing stored.
// A scout only knows what was seen: the more rounds watched, the narrower the figures. Each has an own eye, own priorities and own doubts.
import {STATS} from './race.js';
import {programInfo,fit,tierOf} from './teams.js';import {desk} from './scoutbook.js';import {talk,kartWord} from './scouttalk.js';import {reasonText} from './stewards.js';
import {adapts,TYPES} from './adapt.js';
import {bond,fileOn,extra,asked,pull,note} from './scoutbook.js';
import {programNext,programOwn,teamNext} from './ahead.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,fin=Number.isFinite,sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>a.length?sum(a)/a.length:0;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},u01=s=>hash(s)/4294967296;
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),W=['no','one','two','three','four','five','six','seven','eight','nine','ten'],w=n=>W[n]||String(n);
const LABEL=Object.fromEntries(STATS.map(s=>[s.key,s.label])),SKILLS=STATS.filter(s=>s.kind==='skill').map(s=>s.key);
// the head scout of each program. eye: how wrong the first look can be. key: what makes this scout say no
export const SCOUTS=[
 {name:'Livia Morandi',eye:.7,says:'Watches the last ten minutes of qualifying, when it counts.',no:'nerves'},
 {name:'Dag Ellingsen',eye:.8,says:'Stands at the slowest corner and counts the moves.',no:'speed'},
 {name:'Katrin Vogt',eye:.6,says:'Writes down every lap time of the final by hand.',no:'swings'},
 {name:'Tom Harcastle',eye:.9,says:'Talks to the mechanics before talking to the driver.',no:'learning'},
 {name:'Étienne Marchal',eye:.75,says:'Only believes a stopwatch, and only on new tyres.',no:'speed'},
 {name:'Fiona Rutherglen',eye:.65,says:'Asks for the school report as well.',no:'penalties'},
 {name:'Paulo Teixeira',eye:.6,says:'Looks at the tyres after the race, not at the result.',no:'fade'},
 {name:'Kenji Morimoto',eye:.7,says:'Watches the first two corners of every heat and then leaves.',no:'nerves'},
 {name:'Signe Aune',eye:1,says:'Looks for drivers the others have crossed off.',no:'learning'}];
const KART=[['Rosa Bellini','Bram Verhoeven','Colin Ashdown','Mira Stankov','Jorge Pinheiro','Henrik Dahl'],['Ada Lindgren','Marco Tedeschi','Owen Prys','Yuki Sakamoto','Lena Brandt','Pascal Roux']];
const and=a=>{const L=a.map((x,i)=>i?x.label.toLowerCase():x.label);return L.length>1?L.slice(0,-1).join(', ')+' and '+L.at(-1):L[0]};
const LEVEL=[['Not on the list','bad'],['Name noted','plain'],['Watching','plain'],['On the shortlist','good'],['Wants to sign','good']];
const memo=c=>c._sc&&c._sc.v===c.V&&c._sc.r===c.S.round&&c._sc.s===c.S.season?c._sc:(c._sc={v:c.V,r:c.S.round,s:c.S.season,rk:{}});
const ladder=(c,k)=>{const m=memo(c);return(m.lad||(m.lad={}))[k]||(m.lad[k]=c.ladder(k))},place=(c,e)=>ladder(c,e.league).indexOf(e)+1;
// everybody a program may sign, best evidence first
export function candidates(c){const m=memo(c);return m.C||(m.C=Object.values(c.E).filter(e=>e.program==null&&e.driver.age>=12&&e.driver.age<=17&&c.L[e.league].rung!=='cadet').map(e=>[e,c.scouted(e)]).filter(x=>x[1]>-8).sort((a,b)=>b[1]-a[1]||(a[0].uid<b[0].uid?-1:1)))}
export function freePlaces(c,p){const m=memo(c),F=m.F||(m.F=(()=>{const o=c.programs.map(x=>x.places);for(const u in c.S.prog)if(c.E[u])o[c.S.prog[u][0]]--;return o})());return Math.max(0,F[p]+extra(c,p))}
// rounds of this season the scout has been to: strong leagues every other weekend, weak ones hardly ever
const visit=(c,e,p,i)=>{const L=c.L[e.league];return u01(`${c.S.seed}/${c.S.season}/${i}/${e.league}/p${p}`)<cl((L.level-58)/45,.08,.62)};
// a scout who is taken with a driver comes back for that driver alone. n: the page in the notebook
export const went=(c,e,p,i,n)=>visit(c,e,p,i)||!!n&&n.t>=55&&u01(`${c.S.seed}/${c.S.season}/${i}/${e.uid}/p${p}/back`)<(n.g?.75:n.t>=70?.55:.3);
export const been=(c,e,p)=>{const o=new Set(note(c,e.uid,p)?.r);for(let i=0;i<e.grades.length;i++)if(fin(e.grades[i])&&visit(c,e,p,i))o.add(i);return[...o].sort((a,b)=>a-b)};
const statRank=(c,e,k)=>{const o=memo(c).rk,q=e.league+k,A=o[q]||(o[q]=c.L[e.league].entries.map(x=>x.driver.stats[k]??0).sort((a,b)=>b-a));return A.indexOf(e.driver.stats[k]??0)+1};
// one ability as this scout sees it: a range that narrows and moves towards the truth
function look(c,e,k,key,eye,n){const v=e.driver.stats[k]??70,wide=7*eye/(1+n*.45),mid=v+(u01(`${key}/${e.uid}/${k}`)-.5)*2*wide*.85,h=Math.max(1,Math.round(wide)),lo=Math.round(cl(mid-h,25,99)),hi=Math.round(cl(mid+h,25,99)),r=statRank(c,e,k),N=c.L[e.league].size,q=r/N;
  return{key:k,label:LABEL[k],lo,hi,rank:n>=3?r:null,of:N,word:q<=.08?'Among the best here':q<=.25?'Strong':q<=.55?'Good enough':q<=.8?'Has to improve':'Weak',tone:q<=.25?'good':q<=.55?'plain':'bad'}}
// what the results say, good and bad, whoever is looking
function evidence(c,e){const G=e.grades.filter(fin),L=c.L[e.league],n=G.length,rk=place(c,e),good=[],bad=[],P=e.pos.filter((_,i)=>fin(e.grades[i])),fi=P.filter(p=>p<=36).length,pens=e.pens.length;
  if(n<2)return{good,bad:['Not enough races yet to say anything'],n,rk};
  const a=mean(G.slice(0,Math.ceil(n/2))),b=mean(G.slice(Math.ceil(n/2))),sd=Math.sqrt(mean(P.map(p=>(p-mean(P))**2)));
  if(rk<=L.size*.05)good.push(`${ord(rk)} of ${L.size} in the ${L.name}`);else if(rk>L.size*.45)bad.push(`Only ${ord(rk)} of ${L.size} in the ${L.name}`);
  if(n>=4&&b-a>.5)good.push(`Getting better: average grade ${a.toFixed(1)} in the first rounds, ${b.toFixed(1)} since`);else if(n>=4&&a-b>.6)bad.push(`Going backwards: average grade ${a.toFixed(1)} in the first rounds, ${b.toFixed(1)} since`);
  if(e.podiums)good.push(`${e.podiums>1?w(e.podiums)[0].toUpperCase()+w(e.podiums).slice(1)+' podiums':'One podium'} this season`);
  if(fi===n&&n>=4)good.push('In every final so far');else if(fi<n*.6)bad.push(`Missed ${w(n-fi)} of ${w(n)} finals`);
  if(n>=4&&sd>L.size*.17)bad.push(`Results jump from P${Math.min(...P)} to P${Math.max(...P)}`);else if(n>=4&&sd<L.size*.055&&rk<L.size*.4)good.push('Finishes in the same few places every weekend');
  if(pens>=3)bad.push(`${pens} time penalties in ${n} rounds`);else if(!pens&&n>=4)good.push('No time penalty all season');
  return{good,bad,n,rk,sd,trend:b-a,pens}}
// how a scout expects the driver to take to the next class. Being near the truth takes a few weekends
function change(c,e,key,eye,n){const A=c.adapting?.(e.uid),t=adapts(e.uid,c.adapt0(e.uid)),g=cl(Math.round(t+(u01(`${key}/${e.uid}/ad`)-.5)*4*eye/(1+n*.5)),0,3);
  if(A&&A.n>=2&&A.n<8)return{text:`New in this class, ${w(A.n)} rounds in: ${TYPES[t].name.toLowerCase()}`,tone:t<2?'good':t===2?'plain':'bad'};
  return n<2?null:{text:['Would be quick in a faster class from the first weekend','Would need a few rounds in a faster class','Would need half a season in a faster class','A faster class would cost a whole season'][g],tone:g<2?'good':g===2?'plain':'bad'}}
const ceiling=(c,e,key,eye,n)=>{const d=c.D[e.uid],pot=d.potential??d.base?.potential??85,now=mean(SKILLS.map(k=>e.driver.stats[k]??70)),v=pot-now+(u01(`${key}/${e.uid}/ceil`)-.5)*12*eye/(1+n*.35);return n<2?null:[['Far from the limit. Could still make big steps','No ceiling in sight yet','Has only just started. There is a lot more in there'],['Still has room to grow','Will be a good deal quicker in two years','Not finished yet, not by far'],['Some room left, not much','A little more with a good coach','Nearly there. The rest is detail'],['Close to the limit already','What you see is what you get','No more big steps to expect']][v>14?0:v>8?1:v>4?2:3][hash(e.uid+key)%3]};
// the next round this scout comes to, and the driver of the program who stands worst
const nameOf=e=>e.driver.first+' '+e.driver.last,coming=(c,e,p)=>{for(let i=c.S.round;i<10;i++)if(went(c,e,p,i,note(c,e.uid,p)))return i;return null};
const weakest=(c,p)=>{const m=memo(c),A=m.wk||(m.wk={});if(p in A)return A[p];const L=Object.keys(c.S.prog).filter(u=>c.S.prog[u][0]===p&&c.E[u]).map(u=>c.E[u]).map(e=>[e,place(c,e)/c.L[e.league].size]).sort((a,b)=>b[1]-a[1])[0];return A[p]=L&&L[1]>.3?nameOf(L[0]):null};
// one program about one driver
export function report(c,e,p,full=true,told=null){const S=SCOUTS[p],key='p'+p,P=programInfo(p),R=been(c,e,p),bd=bond(c,e,p),fl=fileOn(c,e.uid,p),ev=(c.ag?.evals?.(e.uid)||[]).filter(x=>x.p===p),n=R.length+ev.length*3+(bd?Math.min(6,(bd.weekends-(note(c,e.uid,p).r.length))*.6):0),age=e.driver.age,s=c.scouted(e),mine=e.program===p,other=e.program!=null&&!mine,C=candidates(c),rank=C.findIndex(x=>x[0]===e)+1,free=freePlaces(c,p),f=fit(c,e,p),X=evidence(c,e),last=ev.at(-1);
  let lv=s>=5.4?4:s>=4.3?3:s>=2.6?2:s>=1?1:0;if(last&&last.v==='offer')lv=Math.max(lv,3);if(last&&(last.v==='no'||last.v==='late'))lv=Math.min(lv,1);if(age<12||age>17||c.L[e.league].rung==='cadet')lv=0;if(!n&&lv>2)lv=2;if(fl&&fl.s===c.S.season&&lv)lv=Math.max(lv,{day:4,sign:4,room:4,hold:3,test:3,wait:2,no:1}[fl.a]);else if(bd&&lv&&bd.t>=70)lv=Math.max(lv,3);
  const level=mine?['In the program','good']:other?['With another program','plain']:LEVEL[lv],o={p,name:c.programs[p].name,short:c.programs[p].short,scout:S.name,says:S.says,seen:R.length,evals:ev.length,level:level[0],tone:level[1],lv:mine?5:lv,free,rank,score:s,fit:f,colour:P.colour,bond:bd,file:fl,gift:!!bd?.gift},tk=(full,gift=false)=>talk(c,e,p,{n,lv,eye:S.eye,seen:R,pen:reasonText,gift,state:mine?'mine':other?'other':null,full,told:full?told:null});o.tell=tk(false).head;if(!full)return o;
  o.sure=n>=7?'Knows the driver well':n>=4?'Has a clear picture':n>=2?'Has a first impression':n?'Has seen the driver once':'Has only seen the results';
  o.skills=P.like.map(k=>look(c,e,k,key,S.eye,n));o.good=[];o.bad=[];
  const top=o.skills.filter(x=>x.tone==='good'),low=o.skills.filter(x=>x.tone==='bad');if(n){if(top.length)o.good.push(`${and(top)}: what this program looks for`);if(low.length)o.bad.push(`${and(low)} below what the program wants`)}
  if(bd?.gift)o.good.unshift('The scout believes this is a future champion');o.good.push(...X.good);o.bad.push(...X.bad);const st=e.driver.stats;
  if(n>=2){if(S.no==='nerves'&&(st.composure??70)<68)o.bad.push('Loses calm when it matters. That worries this scout most');if(S.no==='swings'&&(st.consistency??70)<68)o.bad.push('Lap times swing too much for this scout');if(S.no==='fade'&&(st.tyres??70)<68)o.bad.push('The tyres are finished before the race is');if(S.no==='penalties'&&X.pens>1)o.bad.push('This scout counts penalties twice');if(S.no==='learning'&&adapts(e.uid,c.adapt0(e.uid))<2)o.good.push('Picks up new things quickly, which counts double here');if(S.no==='speed'&&X.rk<=3)o.good.push('Fast enough on speed alone')}
  const ch=change(c,e,key,S.eye,n);o.change=ch?.text||null;if(ch&&ch.tone!=='plain')(ch.tone==='good'?o.good:o.bad).push(ch.text);o.room=ceiling(c,e,key,S.eye,n);
  o.last=last?{text:last.text,season:last.s,round:last.r+1}:null;
  // where the driver stands against the others on the same list
  const list=C.map(x=>[x[0],x[1]+.06*fit(c,x[0],p)]).sort((a,b)=>b[1]-a[1]),i=list.findIndex(x=>x[0]===e),need=5.4-s;o.place=i+1;o.names=list.length;
  o.against=mine||other||i<0?null:i===0?`First of ${list.length} names they could sign`:`${ord(i+1)} on their list. Ahead: ${list.slice(Math.max(0,i-2),i).reverse().map(x=>x[0].driver.first+' '+x[0].driver.last).join(' and ')}`;
  o.next=mine?programOwn(c,e,p):other?null:c.L[e.league].rung==='cadet'||age<12?'Comes back when the driver is 12 and races juniors':age>17?'Too old for a junior program':programNext(c,e,p,{n:X.n,free,lv,rank,pos:i+1,scout:S.name,like:P.like,low:low.map(x=>x.key),visit:coming(c,e,p),ahead:i>0?nameOf(list[i-1][0]):i===0&&list[1]?nameOf(list[1][0]):null,out:free?null:weakest(c,p)});
  let said;o.words=()=>said??(said=tk(true,!!bd?.gift&&n>=2).text||'');return o}
// all programs about one driver, most interested first
export function reports(c,uid){const e=c.E[uid];if(!e)return null;const P=c.programs.map((_,p)=>report(c,e,p,false)).sort((a,b)=>(b.gift-a.gift)||b.lv-a.lv||(b.bond?.t||0)-(a.bond?.t||0)||b.evals-a.evals||b.seen-a.seen||b.fit-a.fit);const told=new Set();return{programs:P.slice(0,3).map(x=>report(c,e,x.p,true,told)),rest:P.slice(3),teams:kartTeams(c,e)}}
// the names on the list of a program
export function board(c,p){const told=new Set();const L=candidates(c).slice(0,60).map(x=>[x[0],x[1]+.06*fit(c,x[0],p)+.5*pull(c,x[0].uid,p)]).sort((a,b)=>b[1]-a[1]).slice(0,6);return{scout:SCOUTS[p],free:freePlaces(c,p),files:desk(c,p),names:L.map(([e])=>{const r=report(c,e,p,true,told);return{...r,uid:e.uid,who:e.driver.first+' '+e.driver.last,age:e.driver.age,num:e.num,league:c.L[e.league].name,at:place(c,e)}})}}
// the kart teams of the same league and the maker: they want other things than a program does
function kartTeams(c,e){const L=c.L[e.league],n=L.size,rk=place(c,e),q=(rk-1)/(n-1),G=e.grades.filter(fin),g=G.length?mean(G):null,st=e.driver.stats,X=evidence(c,e),T=L.teams.map((t,i)=>[t,tierOf(c,L,i),u01(`${c.S.seed}/${e.uid}/${t.name}`)]).filter(x=>x[0]!==e.crew||e.status==='i'),pick=k=>T.filter(x=>x[1]===k).sort((a,b)=>a[2]-b[2])[0],o=[];if(!G.length)return o;
  const rich=c.background(e.uid).key!=='ordinary',who=t=>KART[hash(t.name)&1][hash(t.name+'s')%6],fam=c.family(e.uid),add=(t,kind,want,lv,why,no,next)=>o.push({name:t.name,a:t.a,b:t.b,kind,scout:who(t),want,level:LEVEL[lv][0],tone:LEVEL[lv][1],lv,good:[kw(t.name).good,...why].filter(Boolean),bad:[kw(t.name).bad,...no].filter(Boolean),next});
  const kw=t=>kartWord(c,e,t),big=pick(3),mid=pick(2),small=pick(1),av=(st.awareness+st.composure)/2;
  if(big){const lv=q<.08&&g>=6.2?4:q<.18&&g>=6?3:q<.35?2:q<.55?1:0;add(big[0],'Front-running team','A driver who wins now',lv,[q<.18&&`${ord(rk)} of ${n}`,e.podiums&&`${e.podiums} ${e.podiums>1?'podiums':'podium'}`,X.good.find(x=>/better|every final/.test(x))],[q>=.18&&`${ord(rk)} of ${n}. They want the first ${Math.round(n*.18)}`,X.pens>2&&`${X.pens} penalties cost points a team needs`],teamNext(c,e,big[0],'big',lv))}
  if(mid){const lv=q<.3&&g>=6.2?4:q<.42&&g>=5.8?3:q<.6?2:1;add(mid[0],'Established team','Clean results and good feedback for the engineer',lv,[q<.42&&`${ord(rk)} of ${n}, enough for a seat`,av>=74&&'Explains clearly what the kart does',!X.pens&&'Brings the kart home in one piece'],[q>=.42&&`Needs a place in the first ${Math.round(n*.42)}`,av<64&&'Cannot tell the engineer what is wrong',X.pens>2&&`${X.pens} penalties`],teamNext(c,e,mid[0],'mid',lv))}
  if(small){const short=!!fam?.short,lv=short&&q>.3?1:rich?3:q<.45?3:2;add(small[0],'Small team','Somebody who pays on time and does not break things',lv,[rich&&'The family can pay for the seat',!X.pens&&'A clean record',q<.45&&`${ord(rk)} of ${n} is more than they hoped for`],[short&&'The family has run out of money',!rich&&!short&&'Would need a sponsor for part of the season'],teamNext(c,e,small[0],'small',lv))}
  return e.program!=null?[]:o}
// a team in the league that already has the driver keeps quiet; programs send somebody to an evaluation day. host: the program that invites, or null
export function host(c,uid){const e=c.E[uid];if(!e||e.program!=null||e.driver.age<12||e.driver.age>17||c.L[e.league].rung==='cadet')return null;const s=c.scouted(e),E=c.ag?.evals?.(uid)||[],back=E.at(-1),again=back&&/again|touch|close/.test(back.v)&&(c.S.season-back.s)*10+c.S.round-back.r<=11;if(s<(again?1.6:2.6)&&!c.programs.some((_,p)=>asked(c,uid,p)))return null;
  const P=c.programs.map((_,p)=>{const l=E.filter(x=>x.p===p).at(-1);return[p,.12*fit(c,e,p)+(freePlaces(c,p)?1:0)+(l?/again|touch|close|offer/.test(l.v)?2.2:-3:0)+pull(c,uid,p)*.5+(asked(c,uid,p)&&!E.some(x=>x.p===p&&x.s===c.S.season)?3:0)+u01(`${c.S.seed}/${c.S.season}/${c.S.round}/${uid}/${p}`)*.9]}).sort((a,b)=>b[1]-a[1])[0];return P[0]}

// ---- who would really take a driver of the agency, for the page My drivers. The chances were counted over several careers (test/bond/chances.mjs):
// how often a driver with this place on the scouts' list, or this place in the table, had a letter by the start of the next season
const PCH=[[3,[.1,.28,.8,.9]],[6,[.04,.35,.5,.6]],[12,[.01,.17,.1,.1]],[25,[.01,.05,.05,.02]]],
 TCH=[[.06,[[.24,1,.98],[1,1,.97],[0,1,1]]],[.12,[[.6,1,.7],[.5,1,.8],[.3,1,.8]]],[.2,[[.75,.95,.33],[.7,1,.28],[.7,1,.16]]],[.32,[[.8,.75,.2],[.68,.82,.08],[.3,.85,0]]],[.4,[[.68,.44,.07],[.82,.35,0],[.85,.15,0]]],[.5,[[.52,.32,.04],[.47,.16,0],[.7,.06,0]]],[.62,[[.29,.15,0],[.23,.07,0],[.12,0,0]]],[2,[[.1,.07,0],[.05,0,0],[0,0,0]]]],
 WIN=[[.06,[[.15,.99,.8],[1,1,.97],[0,1,1]]],[.12,[[.3,.98,.45],[.39,1,.57],[.25,1,.75]]],[.2,[[.43,.8,.22],[.4,1,.2],[.6,1,.15]]],[.32,[[.5,.56,.15],[.53,.63,.06],[.3,.82,0]]],[.4,[[.49,.33,.04],[.73,.29,0],[.86,.15,0]]],[.5,[[.41,.24,0],[.45,.15,0],[.72,.06,0]]],[.62,[[.25,.1,0],[.23,.06,0],[.12,0,0]]],[2,[[.1,.05,0],[.05,0,0],[0,0,0]]]];
export function offers(c,uid,push){const a=c.ag,e=a.e(uid),out=[],miss=[],S=c.S,x=a.letters(uid),r=Math.max(1,c.round);if(!e)return{list:out,miss};const said=(a.S.nv||{})[uid]||[],wrote=new Set((x?.V||[]).map(v=>v.name));
  // factories first asked their scout; the ones that follow the driver
  const fac=[];for(const t of c.factoryTeams()){const f=t.follow.find(f=>f.uid===uid);if(!f||f.t<52||e.fa!=null)continue;fac.push({k:'f',name:t.name,a:t.a,b:t.b,kind:t.kart?'Factory team':`Factory team, ${t.group}`,tone:f.tone,word:f.word,who:t.scout,text:`${f.w} ${f.w===1?'weekend':'weekends'} at the track since ${f.since}${f.m?`, ${f.m}`:''}.`,next:t.kart?c.round<8?'Decides after round 8 who comes to the factory day.':'The next factory day is after round 8 of the coming season.':'Decides after the last round who comes to the test.',n:f.t})}
  fac.sort((p,q)=>q.n-p.n);
  if(e.cars||!c.E[uid]){out.push(...fac.slice(0,4));if(!fac.length)miss.push(`No factory follows ${e.driver.last} yet. Their scouts come back for drivers who finish in the first third several weekends in a row.`);const t=c.target(uid)?.text;if(t)miss.push('Next class: '+t);return{list:out,miss}}
  const k=c.E[uid],L=c.L[k.league],n=L.size,rk=a.rank(k),q=(rk-1)/(n-1),G=k.grades.filter(fin),g=G.length?mean(G):0,age=k.driver.age,last=k.driver.last,ph=r<3?0:r<5?1:r<7?2:3,sees=age>=12&&age<=17&&L.rung!=='cadet';
  if(c.over){out.push(...fac.slice(0,3));if(k.program==null)miss.push('Everybody has written who wanted to. The next letters can come after the second round of the new season.');return{list:out,miss}}
  if(k.program==null&&sees&&G.length){const C=Object.values(c.E).filter(z=>z.program==null&&z.driver.age>=12&&z.driver.age<=17&&c.L[z.league].rung!=='cadet').map(z=>[z,c.scouted(z)+push(c,z.uid)]).sort((p,q)=>q[1]-p[1]),i=C.findIndex(z=>z[0]===k),row=PCH.find(z=>i<z[0]),full=c.programs.map(()=>0);for(const u in S.prog)if(c.E[u]&&c.E[u].driver.age<18)full[S.prog[u][0]]++;
    const free=c.freeFor(k,full).map(z=>z[2]).filter(p=>!said.includes('p'+p+'/'+S.season)),told=new Set();
    c.programs.forEach((P,p)=>{const at=free.indexOf(p),R=report(c,k,p,false),day=R.file&&R.file.s===S.season&&/^(day|sign|test|hold)$/.test(R.file.a);let ch=row&&at>=0&&at<3?row[1][ph]*(at===2?.8:1):0;if(day&&at>=0)ch=Math.max(ch,.06);if(ch<.05||wrote.has(P.name))return;const F=report(c,k,p,true,told);out.push({k:'p',name:P.name,a:F.colour[0],b:F.colour[1],kind:'Junior program',ch,tone:F.tone,word:F.level,who:F.scout,text:F.words(),good:F.good[0],bad:F.bad[0],next:F.next,rep:F})});
    out.sort((p,q)=>q.ch-p.ch);
    if(!out.length)miss.push(`Junior programs: ${last} is ${ord(i+1)} of ${C.length} names on the scouts' lists. They write to about the first ${i<25?6:25}. ${lack(c,k)}`)}
  else if(k.program==null&&!sees)miss.push(age>17?'Junior programs take nobody older than 17.':'Junior programs look at drivers from 12 on, in the junior classes and above.');
  else if(k.program==null)miss.push('Junior programs want to see a race first.');
  out.push(...fac.slice(0,3));if(!fac.length&&L.rung!=='cadet')miss.push(`Factory teams: no scout of a maker follows ${last}. They come back for a driver who impresses over several weekends.`);
  if(k.program==null&&k.status!=='f'&&G.length){const solo=k.status==='i',has=solo?0:tierOf(c,L,L.teams.indexOf(k.crew)),row=(solo?TCH:WIN).find(z=>q<z[0])[1][ph>2?2:ph?1:0],pts=[];
    for(let t=3;t>has;t--){let ch=row[t-1]*(g>=5.8?1:g>=5.4?.75:.3);if(ch<.05)continue;const F=L.teams.map((z,i)=>[u01(`${S.seed}/${S.season}/${uid}/${z.name}/iv`),z,i]).filter(z=>tierOf(c,L,z[2])===t&&!said.includes('t'+z[1].name+'/'+S.season)&&z[1]!==k.crew&&!wrote.has(z[1].name)).sort((p,q)=>p[0]-q[0])[0];if(!F)continue;const w=kartWord(c,k,F[1].name);
      pts.push({k:'t',name:F[1].name,a:F[1].a,b:F[1].b,kind:['','Small kart team','Established kart team','Front-running kart team'][t],ch,tone:ch>=.5?'good':'plain',word:ch>=.5?'Interested':'Watching',who:KART[hash(F[1].name)&1][hash(F[1].name+'s')%6],text:'',good:w.good&&!pts.some(z=>z.good===w.good)?w.good:`${ord(rk)} of ${n} in the table`,bad:pts.some(z=>z.bad===w.bad)?null:w.bad,next:solo?'Can write after any round.':'Writes before the new season.'})}
    out.push(...pts.sort((p,q)=>q.ch-p.ch));if(!pts.length)miss.push(has===3?`${k.crew.name} is a front-running team already. No other kart team is better.`:`Kart teams: they look at the first half of the table with an average grade of 5.6 or more. ${last} is ${ord(rk)} of ${n} with ${g.toFixed(1)}.`)}
  else if(k.program==null&&!G.length)miss.push('Kart teams want to see a race first.');
  return{list:out,miss}}
// what a scout would want to see changed first, in one sentence
const lack=(c,e)=>{const X=evidence(c,e),b=X.bad.slice(0,2);return b.length?`What stands in the way: ${b.map(x=>x[0].toLowerCase()+x.slice(1)).join('; ')}.`:'Better places in the finals would help most.'};
export const chanceWord=p=>p>=.75?'Very likely':p>=.5?'Likely':p>=.25?'Possible':'Small chance';
