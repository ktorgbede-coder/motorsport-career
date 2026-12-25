// What the scouts of the nine junior programs and of the kart teams know about a driver. No rendering code; worked out from the career, nothing stored.
// A scout only knows what was seen: the more rounds watched, the narrower the figures. Each has an own eye, own priorities and own doubts.
import {STATS} from './race.js';
import {programInfo,fit,tierOf} from './teams.js';
import {adapts,TYPES} from './adapt.js';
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
export function freePlaces(c,p){const m=memo(c),F=m.F||(m.F=(()=>{const o=c.programs.map(x=>x.places);for(const u in c.S.prog)if(c.E[u])o[c.S.prog[u][0]]--;return o})());return Math.max(0,F[p])}
// rounds of this season the scout has been to: strong leagues every other weekend, weak ones hardly ever
export const been=(c,e,key)=>{const L=c.L[e.league],p=cl((L.level-58)/45,.08,.62),o=[];for(let i=0;i<e.grades.length;i++)if(fin(e.grades[i])&&u01(`${c.S.seed}/${c.S.season}/${i}/${e.league}/${key}`)<p)o.push(i);return o};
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
const ceiling=(c,e,key,eye,n)=>{const d=c.D[e.uid],pot=d.potential??d.base?.potential??85,now=mean(SKILLS.map(k=>e.driver.stats[k]??70)),v=pot-now+(u01(`${key}/${e.uid}/ceil`)-.5)*12*eye/(1+n*.35);return n<2?null:v>14?'Far from the limit. Could still make big steps':v>8?'Still has room to grow':v>4?'Some room left, not much':'Close to the limit already'};
// one program about one driver
export function report(c,e,p,full=true){const S=SCOUTS[p],key='p'+p,P=programInfo(p),R=been(c,e,key),ev=(c.ag?.evals?.(e.uid)||[]).filter(x=>x.p===p),n=R.length+ev.length*3,age=e.driver.age,s=c.scouted(e),mine=e.program===p,other=e.program!=null&&!mine,C=candidates(c),rank=C.findIndex(x=>x[0]===e)+1,free=freePlaces(c,p),f=fit(c,e,p),X=evidence(c,e),last=ev.at(-1);
  let lv=s>=5.4?4:s>=4.3?3:s>=2.6?2:s>=1?1:0;if(last&&last.v==='offer')lv=Math.max(lv,3);if(last&&(last.v==='no'||last.v==='late'))lv=Math.min(lv,1);if(age<12||age>17||c.L[e.league].rung==='cadet')lv=0;if(!n&&lv>2)lv=2;
  const level=mine?['In the program','good']:other?['With another program','plain']:LEVEL[lv],o={p,name:c.programs[p].name,short:c.programs[p].short,scout:S.name,says:S.says,seen:R.length,evals:ev.length,level:level[0],tone:level[1],lv:mine?5:lv,free,rank,score:s,fit:f,colour:P.colour};if(!full)return o;
  o.sure=n>=7?'Knows the driver well':n>=4?'Has a clear picture':n>=2?'Has a first impression':n?'Has seen the driver once':'Has only seen the results';
  o.skills=P.like.map(k=>look(c,e,k,key,S.eye,n));o.good=[];o.bad=[];
  const top=o.skills.filter(x=>x.tone==='good'),low=o.skills.filter(x=>x.tone==='bad');if(n){if(top.length)o.good.push(`${and(top)}: what this program looks for`);if(low.length)o.bad.push(`${and(low)} below what the program wants`)}
  o.good.push(...X.good);o.bad.push(...X.bad);const st=e.driver.stats;
  if(n>=2){if(S.no==='nerves'&&(st.composure??70)<68)o.bad.push('Loses calm when it matters. That worries this scout most');if(S.no==='swings'&&(st.consistency??70)<68)o.bad.push('Lap times swing too much for this scout');if(S.no==='fade'&&(st.tyres??70)<68)o.bad.push('The tyres are finished before the race is');if(S.no==='penalties'&&X.pens>1)o.bad.push('This scout counts penalties twice');if(S.no==='learning'&&adapts(e.uid,c.adapt0(e.uid))<2)o.good.push('Picks up new things quickly, which counts double here');if(S.no==='speed'&&X.rk<=3)o.good.push('Fast enough on speed alone')}
  const ch=change(c,e,key,S.eye,n);o.change=ch?.text||null;if(ch&&ch.tone!=='plain')(ch.tone==='good'?o.good:o.bad).push(ch.text);o.room=ceiling(c,e,key,S.eye,n);
  o.last=last?{text:last.text,season:last.s,round:last.r+1}:null;
  // where the driver stands against the others on the same list
  const list=C.map(x=>[x[0],x[1]+.06*fit(c,x[0],p)]).sort((a,b)=>b[1]-a[1]),i=list.findIndex(x=>x[0]===e),need=5.4-s;o.place=i+1;o.names=list.length;
  o.against=mine||other||i<0?null:i===0?`First of ${list.length} names they could sign`:`${ord(i+1)} on their list. Ahead: ${list.slice(Math.max(0,i-2),i).reverse().map(x=>x[0].driver.first+' '+x[0].driver.last).join(' and ')}`;
  o.next=mine?'Reviewed at the end of the season':other?null:c.L[e.league].rung==='cadet'||age<12?'Comes back when the driver is 12 and races juniors':age>17?'Too old for a junior program':!free?'No place free. Somebody has to leave the program first':X.n<4?'Decides nothing before four rounds have been raced':lv>=4?`A place is free. Decisions fall after ${c.S.round<5?'round 5':'the last round'}`:lv===3?'One or two strong weekends away from an offer':lv===2?need>1.6?`Wants to see ${age>=15?'podiums soon, time is running out':'the driver near the front of the league'}`:'Wants to see the same again, a few places further up':'Not enough so far. Results in a stronger league or a big step up would help';
  o.tell=mine?null:o.bad[0]&&lv<4?o.bad[0]:o.good[0]||null;return o}
// all programs about one driver, most interested first
export function reports(c,uid){const e=c.E[uid];if(!e)return null;const P=c.programs.map((_,p)=>report(c,e,p,false)).sort((a,b)=>b.lv-a.lv||b.evals-a.evals||b.seen-a.seen||b.fit-a.fit);return{programs:P.slice(0,3).map(x=>report(c,e,x.p)),rest:P.slice(3),teams:kartTeams(c,e)}}
// the names on the list of a program
export function board(c,p){const L=candidates(c).slice(0,60).map(x=>[x[0],x[1]+.06*fit(c,x[0],p)]).sort((a,b)=>b[1]-a[1]).slice(0,6);return{scout:SCOUTS[p],free:freePlaces(c,p),names:L.map(([e])=>{const r=report(c,e,p);return{...r,uid:e.uid,who:e.driver.first+' '+e.driver.last,age:e.driver.age,num:e.num,league:c.L[e.league].name,at:place(c,e)}})}}
// the kart teams of the same league and the maker: they want other things than a program does
function kartTeams(c,e){const L=c.L[e.league],n=L.size,rk=place(c,e),q=(rk-1)/(n-1),G=e.grades.filter(fin),g=G.length?mean(G):null,st=e.driver.stats,X=evidence(c,e),T=L.teams.map((t,i)=>[t,tierOf(c,L,i),u01(`${c.S.seed}/${e.uid}/${t.name}`)]).filter(x=>x[0]!==e.crew||e.status==='i'),pick=k=>T.filter(x=>x[1]===k).sort((a,b)=>a[2]-b[2])[0],o=[];if(!G.length)return o;
  const rich=c.background(e.uid).key!=='ordinary',who=t=>KART[hash(t.name)&1][hash(t.name+'s')%6],fam=c.family(e.uid),add=(t,kind,want,lv,why,no,next)=>o.push({name:t.name,a:t.a,b:t.b,kind,scout:who(t),want,level:LEVEL[lv][0],tone:LEVEL[lv][1],lv,good:why.filter(Boolean),bad:no.filter(Boolean),next});
  const big=pick(3),mid=pick(2),small=pick(1),av=(st.awareness+st.composure)/2;
  if(big){const lv=q<.08&&g>=6.2?4:q<.18&&g>=6?3:q<.35?2:q<.55?1:0;add(big[0],'Front-running team','A driver who wins now',lv,[q<.18&&`${ord(rk)} of ${n}`,e.podiums&&`${e.podiums} ${e.podiums>1?'podiums':'podium'}`,X.good.find(x=>/better|every final/.test(x))],[q>=.18&&`${ord(rk)} of ${n}. They want the first ${Math.round(n*.18)}`,X.pens>2&&`${X.pens} penalties cost points a team needs`],lv>=3?'Could take the driver when a seat comes free':'Looks again after the next rounds')}
  if(mid){const lv=q<.3&&g>=6.2?4:q<.42&&g>=5.8?3:q<.6?2:1;add(mid[0],'Established team','Clean results and good feedback for the engineer',lv,[q<.42&&`${ord(rk)} of ${n}, enough for a seat`,av>=74&&'Explains clearly what the kart does',!X.pens&&'Brings the kart home in one piece'],[q>=.42&&`Needs a place in the first ${Math.round(n*.42)}`,av<64&&'Cannot tell the engineer what is wrong',X.pens>2&&`${X.pens} penalties`],lv>=4?'Ready to talk at the next review':'Wants to see a full season')}
  if(small){const short=!!fam?.short,lv=short&&q>.3?1:rich?3:q<.45?3:2;add(small[0],'Small team','Somebody who pays on time and does not break things',lv,[rich&&'The family can pay for the seat',!X.pens&&'A clean record',q<.45&&`${ord(rk)} of ${n} is more than they hoped for`],[short&&'The family has run out of money',!rich&&!short&&'Would need a sponsor for part of the season'],lv>=3?'Would take the driver tomorrow':'Has a seat if the money is there')}
  return e.program!=null?[]:o}
// a team in the league that already has the driver keeps quiet; programs send somebody to an evaluation day. host: the program that invites, or null
export function host(c,uid){const e=c.E[uid];if(!e||e.program!=null||e.driver.age<12||e.driver.age>17||c.L[e.league].rung==='cadet')return null;const s=c.scouted(e),E=c.ag?.evals?.(uid)||[],back=E.at(-1),again=back&&/again|touch|close/.test(back.v)&&(c.S.season-back.s)*10+c.S.round-back.r<=11;if(s<(again?1.6:2.6))return null;
  const P=c.programs.map((_,p)=>{const l=E.filter(x=>x.p===p).at(-1);return[p,.12*fit(c,e,p)+(freePlaces(c,p)?1:0)+(l?/again|touch|close|offer/.test(l.v)?2.2:-3:0)+u01(`${c.S.seed}/${c.S.season}/${c.S.round}/${uid}/${p}`)*.9]}).sort((a,b)=>b[1]-a[1])[0];return P[0]}
