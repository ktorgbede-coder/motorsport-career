// What scouts know, on screen: on a driver's page, on the page of a junior program and in the agency. Data from scouting.js and days.js.
const el=(tag,cls,text,at)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(at)for(const k in at)e.setAttribute(k,at[k]);return e};
// a stripe that can be seen on the dark page
const lit=(a,b)=>{const n=parseInt(a.slice(1),16),l=(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11;return l<48&&b?b:a};
// one ability as a range on a scale from 40 to 100, the way the scout sees it
function range(x){const li=el('li','sc-r'),b=el('span','sc-b',null,{'aria-hidden':'true'}),i=el('i','v-'+x.tone),p=v=>Math.max(0,Math.min(100,(v-40)/.6));i.style.left=p(x.lo)+'%';i.style.width=Math.max(4,p(x.hi)-p(x.lo))+'%';b.append(i);li.append(el('span','sc-l',x.label),el('b','',x.lo===x.hi?x.lo:`${x.lo} to ${x.hi}`),b,el('span','sc-w',x.word+(x.rank?`, ${x.rank} of ${x.of}`:'')));return li}
const facts=(good,bad)=>{const u=el('ul','sc-f');for(const t of good.slice(0,4))u.append(el('li','good',t));for(const t of bad.slice(0,4))u.append(el('li','bad',t));return u};
const lines=(D,L)=>{const d=el('dl','pd-run');for(const[k,v]of L)if(v)d.append(el('dt','',k),el('dd','',v));D.append(d)};
// a report of one program, folded: the verdict is always visible
export function program(r,open){const d=el('details','sc'),s=el('summary');d.open=!!open;d.style.setProperty('--a',lit(...(r.colour||[r.a])));s.append(el('b','',r.name),el('span','v-'+r.tone,r.level),el('span','sc-t',r.tell||r.next||''));d.append(s);
  d.append(el('p','sc-who',`${r.scout}. ${r.says}`),el('p','pay-t',`${r.sure}: ${r.seen?`${r.seen} ${r.seen>1?'weekends':'weekend'} at the track this season`:'not at the track this season'}${r.evals?`, ${r.evals} evaluation ${r.evals>1?'days':'day'}`:''}.`));
  const u=el('ul','sc-s');for(const x of r.skills)u.append(range(x));d.append(u,facts(r.good,r.bad));lines(d,[['Room to grow',r.room],['In a faster class',r.change],['Evaluation day',r.last&&`${r.last.text}, season ${r.last.season}`],['Against the others',r.against],['What happens next',r.next]]);return d}
function team(r){const d=el('details','sc'),s=el('summary');d.style.setProperty('--a',lit(r.a,r.b));s.append(el('b','',r.name),el('span','v-'+r.tone,r.level),el('span','sc-t',`${r.kind}: ${r.want[0].toLowerCase()+r.want.slice(1)}`));d.append(s,el('p','sc-who',`${r.scout} looks for this team.`),facts(r.good,r.bad));lines(d,[['What happens next',r.next]]);return d}
// everything about one driver
export function scouts(D,c,uid,open=true){const R=c.scoutsOn(uid);if(!R)return;const e=c.driver(uid),N=c.adapting(uid);
  if(N&&(N.left>0||N.n<4)){D.append(el('h3','pd-h','New in this class'),el('p','pay-t',`${N.name}. ${N.text}`))}
  D.append(el('h3','pd-h','What the scouts say'));if(!e.starts){D.append(el('p','pay-t','The scouts write their first reports after the first round.'));return}
  if(e.age<12||e.rung==='cadet')D.append(el('p','pay-t','Junior programs look at drivers from the age of 12, in junior and gearbox karts.'));else if(e.age>17)D.append(el('p','pay-t','Junior programs only sign drivers up to the age of 17.'));else{R.programs.forEach((r,i)=>D.append(program(r,open&&!i)));const o=el('ul','sc-o');for(const r of R.rest){const li=el('li');li.append(el('span','',r.short),el('span','v-'+r.tone,r.level));o.append(li)}const d=el('details','sc sc-all'),s=el('summary');s.append(el('b','','The other programs'));d.append(s,o);D.append(d)}
  if(R.teams.length){D.append(el('h3','pd-h','What kart teams say'));for(const t of R.teams)D.append(team(t))}}
// the list a program works from
export function board(D,c,p,go){const B=c.scoutList(p);D.append(el('h3','pd-h','The scout\'s list'),el('p','pay-t',`${B.scout.name}. ${B.scout.says} ${B.free?`${B.free} ${B.free>1?'places are':'place is'} free.`:'No place is free at the moment.'}`));if(!B.names.length){D.append(el('p','pay-t','The list opens after the fourth round.'));return}
  B.names.forEach((r,i)=>{const d=program({...r,name:`${i+1}. ${r.who}`,tell:`${r.age} years, P${r.at} in the ${r.league}`,scout:r.sure,says:''},false),q=d.querySelector('.sc-who');q.remove();const b=el('button','link','Show the driver',{type:'button'});b.addEventListener('click',()=>go(r.uid));d.append(b);D.append(d)})}
// the notes of an evaluation day
export const sheet=S=>{const u=el('dl','sc-n');for(const[k,v,t]of S)u.append(el('dt','',k),el('dd','v-'+t,v));return u};
export function evals(D,c,L){if(!L.length)return;D.append(el('h3','pd-h','Evaluation days'));L.forEach((x,i)=>{const d=el('details','sc'),s=el('summary');d.open=!i;s.append(el('b','',c.programs[x.p].name),el('span','sc-t',`Season ${x.s}, before round ${x.r+1}. ${x.text}`));d.append(s,el('p','sc-q',x.say),sheet(x.sheet));D.append(d)})}
