// The season gala: which prizes are given, in which order, and to whom. Only words and names; js/gala.js plays the evening on the stage.
// The order of an evening: the youngest first, the prizes nobody can win on points in between, the Grand Prix World Champion last. Works only between the last race and the new season (career.over).
import {CLASSES} from './authority.js';
import {SERIES} from './series.js';
import {constructors} from './grandprix.js';
const many=(n,w)=>`${n} ${w}${n===1?'':'s'}`,ORD=['Champion','Second','Third'],fin=v=>v!=null&&v<90;
const said={ // what the host says about a champion, from how the title was won
  close:(w,g)=>g?`Settled by ${many(g,'point')}.`:'Level on points, decided by the better results.',wins:w=>`${many(w.wins,'win')} on the way.`,steady:w=>`Not a single win, and still nobody scored more.`};
export function gala(c){if(!c.over)return null;const W=c.wc,used=new Set(),L=[],kart=e=>({uid:e.uid,name:e.driver.first+' '+e.driver.last,driver:c.racer(e),team:e.team.name,nation:e.driver.nation,age:e.driver.age,points:e.points,wins:e.wins,mine:!!c.ag?.has(e.uid)}),names={n:new Set(),c:new Set()},
    car=x=>({uid:x.id,name:x.d.f+' '+x.d.l,driver:c.carRacer(x.id,x.d,{n:new Set(),c:new Set()}),team:W.team(x.d),nation:x.d.n,age:x.d.a,points:x.pts,wins:x.wins,mine:!!c.ag?.has(x.id)});
  const line=T=>{const g=T[0].points-(T[1]?.points??0);return g<=8&&T[1]?said.close(T[0],g)+(T[0].wins?' '+said.wins(T[0]):''):T[0].wins?said.wins(T[0]):said.steady(T[0])};
  const add=(act,title,top,text,o={})=>{if(!top.length)return;top.forEach(p=>used.add(p.uid));L.push({act,title,top,text:text||line(top),...o})};
  // ---- karts. The champions already had their own evening after the last kart event, so here only the champion of each class comes up
  const K=c.leagues(),of=r=>K.filter(l=>l.rung===r).map(l=>c.ladder(l.key).slice(0,3).map(kart));
  for(const[r,t]of[['cadet','Cadet kart champions'],['junior','Junior kart champions'],['kz2','KZ2 champions']]){const T=of(r).filter(x=>x.length).map(x=>x[0]);if(T.length)add('karts',t,T,`${T.length>1?'One champion from every league':T[0].name}, together on the stage.`,{group:true,leagues:K.filter(l=>l.rung===r).map(l=>l.name)})}
  const w=c.worlds(c.seasonNo);if(w){const T=w.top.map(p=>{const e=c.E[p.uid_];return e?{...kart(e),points:0}:{uid:p.uid_,name:p.name,driver:null,team:p.team,nation:p.nation,age:p.age,points:0,wins:0}});add('karts','KZ World Champion',T,`One final, ${w.place}, and nobody faster.`)}
  // ---- national and regional cars, then the other roads, then the last steps
  const cls=(k,act)=>k.groups.forEach((n,g)=>{const T=W.table(k.key,g);if(!T.length)return;const P=k.pair?T.slice(0,2):T.slice(0,3);add(act,k.pair?`${n}, champions`:`${n}, champion`,P.map(car),k.pair?`Two drivers, one car, ${many(T[0].pts,'point')}.`:null,{pair:!!k.pair,key:k.key})});
  const by=q=>CLASSES.find(k=>k.key===q);cls(by('nat'),'cars');cls(by('reg'),'cars');for(const k of SERIES)cls(k,'world');cls(by('pro'),'top');cls(by('cha'),'top');
  // ---- prizes of the evening: worked out from the season itself, never the same name twice
  const E=Object.values(c.E),A=[],climb=E.map(e=>{const h=e.pos.length>>1,a=e.pos.slice(0,h).filter(fin),b=e.pos.slice(h).filter(fin),m=a=>a.reduce((x,y)=>x+y,0)/a.length;return a.length>2&&b.length>2?[e,m(a)-m(b)]:null}).filter(Boolean).sort((a,b)=>b[1]-a[1]);
  const pick=(l,f=x=>x)=>l.map(f).find(p=>p&&!used.has(p.uid));
  {const p=pick(climb,x=>({...kart(x[0]),by:x[1]}));if(p)A.push(['Most improved kart driver',p,`${Math.round(p.by)} places better a race in the second half of the season than in the first.`])}
  {const F=Object.entries(W.S.d).filter(([,d])=>(d.cs||0)===0&&/^(nat|reg)$/.test(d.k)&&d.p.length).map(([id,d])=>W.table(d.k,d.g).map((x,i)=>({...x,i})).find(x=>x.id===id)).filter(Boolean).sort((a,b)=>a.i-b.i||b.pts-a.pts),p=pick(F,x=>({...car(x),at:x.i+1}));if(p)A.push(['Rookie of the year',p,`First season in cars, ${['champion','second','third'][p.at-1]||`${p.at}th`} in the championship.`])}
  {const F=W.table('gp').filter(x=>(x.d.cs||0)<3||x.d.a<22),p=pick(F.slice(1),car);if(p&&F.length)A.push(['Young driver of the year',p,`${p.age} years old, ${many(p.points,'point')} in Grand Prix.`])}
  for(const[t,p,s]of A)add('prizes',t,[p],s);
  // ---- the end: the teams, then the champion of the world with the two who came closest
  const T=constructors(W);if(T.length)L.push({act:'final',title:'Grand Prix World Championship for teams',team:T[0].name,top:T[0].drivers.map(d=>car({id:d.id,d:d.d,pts:d.pts,wins:d.d.p.filter(p=>p===1).length})),text:`${T[0].name}, ${many(T[0].pts,'point')}, ${T[0].pts-T[1].pts} more than ${T[1].name}.`,second:T[1].name,third:T[2]?.name});
  const G=W.table('gp').slice(0,3).map(car);if(G.length){const n=(W.S.champ||[]).filter(l=>l.w['Grand Prix World Championship']===G[0].name).length+1;L.push({act:'final',title:'Grand Prix World Champion',top:G,text:line(G)+(n>1?` World Champion for the ${['','first','second','third','fourth','fifth','sixth','seventh','eighth'][n]||n+'th'} time.`:' World Champion for the first time.'),last:true})}
  return{season:c.seasonNo,acts:['karts','prizes','cars','world','top','final'].flatMap(a=>L.filter(x=>x.act===a))}}
