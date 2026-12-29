// Where a driver has raced, season by season. Real seasons are written down at every turn of the year: S.yr[uid]=[[season, index in LEAGUES, position, team in the league, -1 for the family or the name of a factory team, wins, podiums]] for karts,
// d.h=[[season, class, position, team, wins, group]] for cars. What lies before a driver's first real season is invented from the seed of the career and always comes out the same. Pure logic, no screen; used by career.js (installResume).
// Invented seasons from the time when this world already existed (season 1 and later) name races abroad and no position, so that they never contradict a table that was watched.
import {CREWS,ALL14,TOP11} from './carcrews.js';import {SER,SERIES} from './series.js';import {CLASSES,GPTEAMS} from './authority.js';import {yearOf} from './days.js';
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},u=s=>hash(s)/4294967296,cl=(x,a,b)=>x<a?a:x>b?b:x;
const ORD=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),WORD=['','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth'],nth=n=>WORD[n]||ORD(n);
const KART=['cadet','junior','kz2','kz'],CAR=['nat','reg','pro','cha','gp'],AWAY={kart:['Regional karting','Club championship','Winter karting series','Karting school series'],car:['Formula racing overseas','Winter formula series','National formula racing','One-make cup racing']};
const clsOf=k=>CLASSES.find(c=>c.key===k)||SER[k]||SERIES.find(c=>c.key===k);
// place in the list of kart teams of the league, -1 for the family, the name itself for factory teams, which are in no list
const seatOf=(e,T)=>{if(e.status==='i'&&e.program==null)return-1;const i=T.findIndex(x=>x.name===e.team?.name);return i<0?e.team?.name??null:i};
export function install(P,{LEAGUES,RUNGS,NATIONS}){
  const of=(rung,reg)=>{const L=LEAGUES.map((l,i)=>[l,i]).filter(x=>x[0].rung===rung);return L.find(x=>x[0].region===reg)||null},ages=k=>RUNGS.find(r=>r.key===k).ages;
  // at the turn of the year, before anybody changes seats
  P.keepYear=function(all){const Y=this.S.yr||(this.S.yr={});for(const q in all){const e=this.E[q],[l,pos,,,pod,wins]=all[q];if(!e)continue;const T=this.L[e.league].teams,t=seatOf(e,T);this.oldYears(q);(Y[q]||(Y[q]=[])).push([this.S.season,l,pos,t,wins||0,pod||0])}};
  P.dropYears=function(left){const Y=this.S.yr;if(Y)for(const q in Y)if(!left.has(q)&&!this.wc.has(q))delete Y[q]};
  // careers from before this list was kept still know their last three seasons. The team was not written down: in the same league it is the one of today, elsewhere a drawn one
  P.oldYears=function(q){const Y=this.S.yr||(this.S.yr={});if(Y[q])return;const e=this.E[q],team=l=>{const k=LEAGUES[l].key,T=this.L[k].teams;if(e?.league===k)return seatOf(e,T);return hash(`${this.S.seed}/${q}/was/${l}`)%T.length},L=this.S.past.filter(p=>p.all[q]&&p.season<this.S.season).map(p=>{const[l,pos,,,pod,wins]=p.all[q];return[p.season,l,pos,team(l),wins||0,pod||0]});if(L.length)Y[q]=L};
  P.resume=function(id){this.flush();const S=this.S,e=this.E[id],d=e?null:this.wc.S?.d[id];if(!e&&!d)return null;const now=S.season,key=S.seed+'/'+id,rows=[],put=(s,o)=>rows.push({season:s,year:yearOf(s),...o});
    const kart=(s,l,o)=>put(s,{kind:'kart',at:LEAGUES[l].rung,series:LEAGUES[l].name,li:l,...o}),tn=(l,t)=>t==null?null:typeof t==='string'?t:t<0?'Family team':this.L[LEAGUES[l].key].teams[t]?.name||null;
    const car=(s,k,g,o)=>{const c=clsOf(k);put(s,{kind:'car',at:k,series:(g==null?c.groups.length>1?c.name:c.groups[0]:c.groups[g])||c.name,g,...o})},ct=(k,t)=>t==null?null:k==='gp'?GPTEAMS[t]:SER[k]?SER[k].teams[t%SER[k].teams.length]:CREWS[t]?.name||null;
    // this season
    if(e){const l=LEAGUES.findIndex(x=>x.key===e.league);kart(now,l,{now:true,team:e.status==='i'&&e.program==null?'Family team':e.team?.name,pos:e.starts?this.ladder(e.league).indexOf(e)+1:null,wins:e.wins,podiums:e.podiums})}
    else{const p=d.p,x=p.length?this.wc.table(d.k,d.g).find(q=>q.id===id):null;car(now,d.k,d.g,{now:true,team:this.wc.team(d),pos:p.length?this.wc.rank(id):null,wins:x?.wins||0,podiums:p.filter(q=>q<4).length})}
    // the seasons that were really driven
    if(d)for(const[s,k,pos,t,w,g]of d.h.slice().reverse())if(s<now)car(s,k,g,{pos,team:ct(k,t??(k==='gp'&&d.k===k?d.t:null)),wins:w||0,champion:pos===1||clsOf(k).pair&&pos===2});
    this.oldYears(id);for(const[s,l,pos,t,w,pod]of(S.yr[id]||[]).slice().reverse())if(s<now&&!rows.some(r=>r.season===s))kart(s,l,{pos,team:tn(l,t),wins:w,podiums:pod,champion:pos===1});
    // ---- before that: invented, from the age and the series of the first real season
    const F=rows.at(-1);if(!(d&&d.h.length>=20)){let s=F.season,a=(e?e.driver.age:d.a)-(now-s),n=0;const R=t=>u(key+'/cv/'+t),slot=+(id.match(/-(\d+)(?:-s\d+)?$/)?.[1]??id.match(/^w(\d+)$/)?.[1]??hash(id)%997),home=NATIONS[(e?e.driver:{nation:d.n}).nation]||'',base=rows.length,cap=()=>rows.length<base+15;
      // only one driver of the world may say that a title before the first season was theirs
      const owner=(k,s,N)=>hash(`${S.seed}/${k}/${s}/title`)%N===slot%N,place=(k,s,N,last,top)=>{if(top&&owner(k,s,N))return 1;const q=u(`${key}/${k}/${s}/p`);return last?2+Math.floor(q*q*N*.12):4+Math.floor((.12+.72*q)*(N-6))};
      const away=(kind,at)=>{const A=AWAY[kind];put(s,{kind,at,series:A[hash(key+kind)%A.length]+(home?`, ${home}`:''),pos:null,team:null,away:true})};
      const kartYear=(l,rung,last,same,top)=>{s--;a--;if(s>=1)return away('kart',rung);const L=LEAGUES[l],T=this.L[L.key].teams,fam=rung==='cadet'?R('f'+Math.floor(s/2))<.7:rung==='junior'?R('f'+Math.floor(s/2))<.3:false,pos=place(L.key,s,L.size,last,top);kart(s,l,{pos,team:fam?'Family team':T[hash(key+'/t/'+l+'/'+Math.floor(s/3))%T.length].name,champion:pos===1})};
      const karts=(from,l,first)=>{let r=from,reg=l!=null?LEAGUES[l].region:LEAGUES[hash(key+'/reg')%LEAGUES.length].region;if(first){// more seasons in the series of the first real season
          const lo=ages(KART[r])[0],most=Math.max(0,a-lo),must=r?Math.max(0,a-ages(KART[r-1])[1]-1):0;n=Math.min(8,Math.max(Math.min(must,8),Math.floor(R('n')*(Math.min(most,r>1?5:3)+1))));for(let i=0;i<n&&a>lo&&cap();i++)kartYear(l,KART[r],false,first,r===3);r--}
        for(;r>=0&&cap();r--){const[lo,hi]=ages(KART[r]),f=of(KART[r],reg)||[0,LEAGUES.findIndex(x=>x.rung===KART[r])],li=f[1],begin=r===0?8+hash(key+'/begin')%4:0,long=r===0?9:1+hash(key+'/m'+r)%3;if(a-1>hi+1&&r<3&&r>0&&a-1>hi+3)continue;let m=0;while(a-1>=Math.max(lo,begin)&&(m<long||r>0&&a-1>ages(KART[r-1])[1])&&m<6&&cap()){kartYear(li,KART[r],m===0,null,m===0&&r===3);m++}}};
      if(F.kind==='kart')karts(KART.indexOf(F.at),F.li,F.team||'Family team');
      else if(!d.o&&/^w\d+$/.test(id)||!d.o&&!(S.yr[id]||[]).length){const k=F.at,i=CAR.indexOf(k);
        const carYear=(k,g,last,same,top)=>{s--;a--;if(s>=1)return away('car',k);const c=clsOf(k),q=c.size,A=k==='cha'?TOP11:ALL14,z=Math.floor((s+40)/2),pos=place(k+g,s,c.pair?q/2:q,last,top);car(s,k,g,{pos,team:same&&R('t'+z)<.72?same:k==='gp'?GPTEAMS[hash(key+'/gp/'+z)%10]:c.teams?c.teams[hash(key+k+z)%c.teams.length]:CREWS[A[hash(key+k+z)%A.length]].name,champion:pos===1})};
        const lo=clsOf(k).age,most=i<0?Math.min(8,Math.max(0,a-22)):k==='gp'?Math.min(12,Math.max(0,a-20)):Math.min(k==='nat'?2:3,Math.max(0,a-lo-(i>0?1:0)));n=Math.floor(R('n')*(most+1));if(k==='gp'&&a>27)n=Math.max(n,Math.min(12,a-26));if(clsOf(k).stay)n=Math.min(n,clsOf(k).stay-1);
        for(let j=0;j<n&&cap();j++)carYear(k,F.g??d.g??0,false,F.team,true);
        for(let r=i<0?3:i-1;r>=0&&cap();r--){const c=CLASSES[r],m=1+(R('c'+r)<.42?1:0);if(r===1&&i!==1&&i!==2&&R('skip')<.3)continue;for(let j=0;j<m&&a-1>=c.age&&cap();j++)carYear(c.key,hash(key+'/g'+r)%c.groups.length,j===0,null,j===0)}
        // then the kart years, straight before the first car
        if(cap()){while(a>17&&cap()){carYear('nat',hash(key+'/g0')%3,false,null,false)}karts(a>15?2:1,null,null)}}}
    const at=rows[0].at,nIn=rows.filter(r=>r.at===at).length,rung=rows[0].kind==='kart'?RUNGS.find(r=>r.key===at).name:clsOf(at).name;
    return{rows,here:nIn,total:rows.length,rookie:nIn===1,cls:rung,line:nIn===1?rows.length===1?`First season in ${rung}, and the first in racing.`:`First season in ${rung}, ${ORD(rows.length)} year of racing.`:nIn===rows.length?`${nth(nIn)} season in ${rung}.`:`${nth(nIn)} season in ${rung}, ${ORD(rows.length)} year of racing.`}}
}

// ---- on the pages: the line at the top of a driver, and the table of all seasons. Looks: menu.css and hud.css, class rsm
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export function sinceLine(c,id){const r=c.resume(id);if(!r)return'';const p=el('p','rsl');p.append(el('b',r.rookie?'new':'',r.rookie?`First season in ${r.cls}`:`${nth(r.here)} season in ${r.cls}`),r.total===r.here?r.rookie?', and the first in racing':'':`, ${ORD(r.total)} year of racing`);return p}
export function seasons(c,id,most=6){const r=c.resume(id);if(!r)return'';const w=el('div','rsm'),t=el('table'),h=el('tr'),H=el('thead'),B=el('tbody'),TP=r.rows.map(x=>x.at);for(const x of['Year','Series and team','Finish']){const q=el('th','',x);q.scope='col';h.append(q)}H.append(h);t.append(H);
  r.rows.forEach((x,i)=>{const tr=el('tr',(x.now?'now':'')+(i&&TP[i-1]!==x.at?' cut':'')),y=el('td','y',x.year),s=el('td'),f=el('td','f');if(x.season>0)y.append(el('small','',`season ${x.season}`));s.append(el('b','',x.series));if(x.team)s.append(el('span','',x.team));if(x.now)f.append(el('b','',x.pos?`${ORD(x.pos)} now`:'Not raced yet'));else if(x.champion)f.append(el('b','win','Champion'));else f.append(el('b','',x.pos?ORD(x.pos):'\u2013'));const n=[x.wins?`${x.wins} ${x.wins>1?'wins':'win'}`:'',x.podiums>(x.wins||0)?`${x.podiums} ${x.podiums>1?'podiums':'podium'}`:''].filter(Boolean).join(', ');if(n)f.append(el('span','',n));tr.append(y,s,f);if(i>=most&&r.rows.length>most+1)tr.hidden=true;B.append(tr)});t.append(B);w.append(t);
  if(r.rows.length>most+1){const b=el('button','rsb',`Show all ${r.rows.length} seasons`);b.type='button';b.setAttribute('aria-expanded','false');b.addEventListener('click',e=>{e.stopPropagation();const on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',on);[...B.children].forEach((x,i)=>x.hidden=!on&&i>=most);b.textContent=on?'Show fewer':`Show all ${r.rows.length} seasons`});w.append(b)}return w}
