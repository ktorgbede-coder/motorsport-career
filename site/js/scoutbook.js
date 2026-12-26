// The scouts' notebooks: what the head scout of each junior program remembers about a driver, over seasons, and what he takes to the racing director or the team principal.
// Pure logic, runs in node. Kept in the save as S.bk={b:{uid:{p:note}},f:[files],x:{p:uid}}.
// note: w weekends in all, s0 first season, sn seasons with a visit, l last season seen, t impression 0 to 100, r rounds seen this season, m moments [season,round,kind,league], g 1 when the scout is sure to have found a prodigy
import {fit} from './teams.js';
import {freePlaces,went,SCOUTS} from './scouting.js';
import {kartWord} from './scouttalk.js';import {TRACKS} from './tracks.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,fin=Number.isFinite,mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,r1=x=>Math.round(x*10)/10;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},u01=s=>hash(s)/4294967296;
// who decides. ear: what this racing director listens to
export const BOSS=[
 {d:'Matteo Grandi',p:'Vittoria Salis',ear:'result',says:'wants results first'},
 {d:'Ingrid Solheim',p:'Casper Lund',ear:'talent',says:'would rather sign too early than too late'},
 {d:'Jonas Reuter',p:'Annelise Harder',ear:'result',says:'asks for the lap times before the name'},
 {d:'Grace Whitcombe',p:'Neil Ashworth',ear:'person',says:'wants to meet the family'},
 {d:'Luc Fontenay',p:'Hélène Daubigny',ear:'result',says:'has heard about too many future champions'},
 {d:'Rory Calder',p:'Moira Strachan',ear:'person',says:'trusts the scout more than the table'},
 {d:'Inês Valadas',p:'Duarte Falcão',ear:'person',says:'signs few drivers and keeps them for long'},
 {d:'Shun Takamori',p:'Haruka Ishii',ear:'result',says:'looks at three seasons, not at three races'},
 {d:'Elin Bergqvist',p:'Magnus Rydell',ear:'talent',says:'likes the ones nobody else wants'}];
// what stays in the memory of a scout: points and words. The taste of each scout makes some of them count more
const KIND={win:[13,'Won the final'],pod:[8,'Finished on the podium'],drive:[7,'Drove much better than the result shows'],step:[6,'A big step forward from the weekends before'],back:[8,'Came back strongly after a bad weekend'],family:[7,'Beat funded teams with a family kart'],young:[6,'Beat older drivers'],pen:[-6,'Took a penalty'],bad:[-6,'Had a hopeless weekend']};
const TASTE={nerves:{back:1.6,pen:1.2},speed:{win:1.35,pod:1.3,drive:1.2},swings:{bad:1.7,step:.8,pod:1.2},learning:{step:1.7,back:1.4,young:1.3},penalties:{pen:2.2,back:1.2},fade:{drive:1.5}};
const LOVE=8; // program of the scout who looks for drivers the others have crossed off
const book=c=>c.S.bk||(c.S.bk={b:{},f:[],x:{}});
export const note=(c,uid,p)=>c.S.bk?.b[uid]?.[p]||null;
const may=(c,e)=>e.driver.age>=11&&e.driver.age<=17&&c.L[e.league].rung!=='cadet';
const past=n=>n.w-n.r.length,know=n=>n.r.length+past(n)*.6;
// what happened at the weekend with index i
export function moments(c,e,i){const g=e.grades[i],pos=e.pos[i],n=c.L[e.league].size,G=e.grades.slice(0,i).filter(fin),o=[];if(!fin(g))return o;
  if(pos===1)o.push('win');else if(pos<=3)o.push('pod');else if(g>=8&&pos>5)o.push('drive');
  if(G.length>=3&&g-mean(G.slice(-3))>1.7&&g>=6.8)o.push('step');if(G.length&&G.at(-1)<4.6&&g>=7.2)o.push('back');
  if(e.status==='i'&&pos<=Math.max(5,n*.07))o.push('family');if(e.driver.age<=13&&pos<=n*.1)o.push('young');
  if(e.pens.some(p=>p.round===i+1&&p.seconds>=5))o.push('pen');if(g<4)o.push('bad');return o}
// how high a scout thinks the driver can go. The more weekends, the closer to the truth; some prodigies are none
const ceiling=(c,e,p,n)=>{const d=c.D[e.uid],pot=d.potential??d.base?.potential??85;return pot+(u01(`${c.S.seed}/${e.uid}/${p}/gift`)-.5)*40*SCOUTS[p].eye/(1+know(n)*.12)};
export const GIFT=104.5;
// after every round: the scouts who were there write down what they saw, and some of them go to the racing director
export function write(c){const S=c.S,B=book(c),i=S.round-1,A=[];if(i<0)return A;
  for(const uid in c.E){const e=c.E[uid];if(!may(c,e)||!fin(e.grades[i]))continue;const M=moments(c,e,i),own=B.b[uid];if(!M.length&&!own)continue;
    for(let p=0;p<9;p++){let n=own?.[p];const there=went(c,e,p,i,n);if(!there){if(n)n.t=r1(Math.max(0,n.t-.5));continue}
      if(!n){if(!M.some(k=>KIND[k][0]>0))continue;n=(B.b[uid]||(B.b[uid]={}))[p]={w:0,s0:S.season,sn:0,l:0,t:38,r:[],m:[]}}
      if(n.l!==S.season){n.l=S.season;n.sn++}n.w++;n.r.push(i);const T=TASTE[SCOUTS[p].no]||{};let v=(e.grades[i]-6)*1.3+fit(c,e,p)*.25;
      for(const k of M){const x=KIND[k][0]*(T[k]||1)*(p===LOVE&&k==='family'?1.8:1);v+=x>0?x*(1-n.t/135):x;if(x>0||k==='pen'){n.m.push([S.season,S.round,k,e.league]);if(n.m.length>5)n.m.splice(n.m.findIndex(q=>q[2]==='pen')>=0?n.m.findIndex(q=>q[2]==='pen'):0,1)}}
      n.t=r1(cl(n.t+(v>0?v*.7:v)-Math.max(0,n.t-45)*.07,0,100));if(!n.g&&e.driver.age<=14&&know(n)>=3.5&&n.t>=58&&ceiling(c,e,p,n)>=GIFT){n.g=1;n.gs=S.season}}}
  if(S.round>=4&&S.round<10)A.push(...cases(c));trim(c);return A}
// a scout keeps the forty names that impressed most, and everybody in the own program
function trim(c){const B=c.S.bk.b,L=Array.from({length:9},()=>[]);for(const u in B){for(const p in B[u])L[p].push([u,B[u][p]]);}
  L.forEach((A,p)=>{A.sort((a,b)=>b[1].t+(b[1].g?40:0)-a[1].t-(a[1].g?40:0));A.slice(40).forEach(([u])=>{if(c.E[u]?.program!==p)delete B[u][p]})});for(const u in B)if(!Object.keys(B[u]).length)delete B[u]}
// the files that go up. A racing director hears two names a season at most; with a prodigy the scout goes on to the team principal
function cases(c){const S=c.S,B=S.bk,out=[];for(let p=0;p<9;p++){const F=B.f.filter(f=>f.s===S.season&&f.p===p);if(F.length>=2||F.some(f=>S.round-f.r<2))continue;
    const C=Object.keys(B.b).map(u=>[u,B.b[u][p],c.E[u]]).filter(([u,n,e])=>n&&e&&e.program==null&&e.driver.age>=12&&n.r.length&&(n.g?know(n)>=3.5:know(n)>=4.4&&n.t>=71)&&!F.some(f=>f.u===u)).sort((a,b)=>(b[1].g||0)*30+b[1].t-(a[1].g||0)*30-a[1].t)[0];if(!C)continue;
    const[u,n,e]=C,H=BOSS[p],s=c.scouted(e),free=freePlaces(c,p),x=u01(`${S.seed}/${S.season}/${S.round}/${u}/${p}/boss`),v=Math.max(0,s)+(n.t-60)/18+fit(c,e,p)*.08+(x-.5)*1.6+(n.g?H.ear==='talent'?1.8:1:0)+(H.ear==='person'&&n.sn>1?.8:0)-(H.ear==='result'&&s<3?.7:0),top=!!n.g&&(n.t>=72||!free);
    const open=free-B.f.filter(f=>f.p===p&&f.a==='sign'&&f.u!==u&&live(c,f)&&c.E[f.u]?.program==null).length;let a=v>=6.7&&s>=3.8?open>0?'sign':free?'test':'hold':v>=4.4?'test':v>=3?'wait':'no';if(top&&!free&&B.x[p]==null&&x>.45&&v>=5)a='room';if(a==='room')B.x[p]=u;
    const f={s:S.season,r:S.round,u,p,a,top:top?1:0,g:n.g?1:0,w:n.w,n:e.driver.first+' '+e.driver.last};B.f.push(f);if(B.f.length>60)B.f.shift();out.push(f)}return out}
const last=(c,uid,p)=>c.S.bk?.f.filter(f=>f.u===uid&&f.p===p).at(-1)||null,live=(c,f)=>f&&(f.s===c.S.season||f.s===c.S.season-1&&c.S.round<5);
// what a file is worth when the places are given out: [points for the driver, points for this program]
const WORTH={day:[4,9],sign:[1.3,4],room:[3,8],hold:[.9,2.5],test:[.35,1],wait:[.1,.4],no:[0,0]};
export const push=(c,uid)=>{let v=0;for(const f of c.S.bk?.f||[])if(f.u===uid&&live(c,f))v=Math.max(v,WORTH[f.a][0]);return v};
export const pull=(c,uid,p)=>{const f=last(c,uid,p),n=note(c,uid,p);return(live(c,f)?WORTH[f.a][1]:0)+(n?Math.max(0,n.t-50)/50:0)};
export const asked=(c,uid,p)=>{const f=last(c,uid,p);return!!f&&f.a==='test'&&live(c,f)};
// a place more, made by the team principal for one driver. It is gone again when that driver leaves the program
export const extra=(c,p)=>{const u=c.S.bk?.x[p];if(u==null)return 0;if(c.S.prog[u]?.[0]===p||c.E[u]&&c.S.prog[u]==null&&live(c,last(c,u,p)))return 1;delete c.S.bk.x[p];return 0};
// a program wants to let a driver go: once, a scout with a long memory can ask for another season
export function plea(c,uid,p){const n=note(c,uid,p);if(!n||n.k||n.t<62||n.sn<2)return false;n.k=1;return true}
// the end of a season: rounds start again, a winter takes a little of the impression, names that are gone are deleted
export function winter(c,left){const B=c.S.bk;if(!B)return;for(const u in B.b){if(!left.has(u)){delete B.b[u];continue}for(const p in B.b[u]){const n=B.b[u][p];n.r=[];n.t=r1(n.t*.94+2)}}}
const W=['no','one','two','three','four','five','six','seven','eight','nine','ten'],w=n=>W[n]||String(n),many=(n,x)=>`${w(n)} ${x}${n===1?'':'s'}`,Cap=s=>s[0].toUpperCase()+s.slice(1);
// how close the two are. A relation takes time: weekends at the track, best over more than one season
export function bond(c,e,p){const n=note(c,e.uid,p);if(!n)return null;const k=know(n),lv=k>=8&&n.t>=70&&n.sn>1?4:k>=4.5&&n.t>=58?3:k>=2.5?2:1,t=n.t>=80?'Convinced':n.t>=66?'Impressed':n.t>=50?'Interested':n.t>=34?'Not sure':'Disappointed',since=n.s0===c.S.season?'this season':`season ${n.s0}`;
  return{lv,name:[,'Knows the name','Says hello in the paddock','Talks with the driver and the family','A close relationship'][lv],mood:t,tone:n.t>=66?'good':n.t>=34?'plain':'bad',t:Math.round(n.t),weekends:n.w,seasons:n.sn,text:`${Cap(many(n.w,'weekend'))} at the track since ${since}`,gift:!!n.g,giftSince:n.gs,kept:!!n.k,
    moments:n.m.slice().reverse().map(([s,r,kind,l])=>({season:s,round:r,kind,good:KIND[kind][0]>0,text:s===c.S.season&&c.L[l]?`${KIND[kind][1]} in ${TRACKS[c.trackAt(l,r-1)].place}, round ${r}`:`${KIND[kind][1]}, season ${s}, round ${r}`,league:c.L[l]?.name}))}}
const SAY={ day:[['Best of the six in the car. I would not let this one go home without a contract.','You saw the laps yourself. This one learns faster than the others.'],['I have seen the data. We sign at the next decision.','Agreed. The engineers want this driver too.']],
 // the scout, then the answer; which words are used depends on the file
 sign:[['Give this one a place before somebody else does.','I have made up my mind. We should sign.','If you ask me for one name this year, it is this one.'],['You have shown me enough. The place is ready at the next decision.','Good. Tell the family to keep the summer free.','Then we do it. I will call them myself.']],
 room:[['I have waited years for a driver like this.','In all my years I have written this down twice.'],['Then we make room. One place more, for this driver only.','I will find the money. Do not let anybody else near.']],
 hold:[['We should not let this one go.','We will regret it if we only watch.'],['We are full. The next free place goes to this driver.','No place this year. Stay close, and make sure they know it.']],
 test:[['I want to see this driver in one of our karts.','The table is not enough. Let me put this one next to five others.'],['Fine. Invite the driver to an evaluation day, then we talk again.','Send the invitation. I will come and look for myself.']],
 wait:[['I see something here that the table does not show.','Look at how this one drives, not at where.'],['Maybe. Come back when the results say it too.','Not yet. Keep going there, and tell me if it lasts.']],
 no:[['I would sign this driver.','I like what I see here.'],['I do not see it. Keep watching if you like.','There are ten like this one. Find me the other kind.']]};
const words=(f,i)=>{const A=SAY[f.a][i];return A[hash(`${f.u}/${f.p}/${f.s}/${i}`)%A.length]},proof=f=>f.w?f.w>=8?`I have been to ${f.w} of this driver's weekends. `:f.w>=3?`Seen ${w(f.w)} times now. `:'':'';
export const ANSWER={day:['Contract after the single-seater day','good'],sign:['Wants to sign','good'],room:['Makes an extra place','good'],hold:['Next free place','good'],test:['Evaluation day','good'],wait:['Come back later','plain'],no:['Not convinced','bad']};
// one file in words
export const file=(c,f)=>{const H=BOSS[f.p],who=f.top?H.p:H.d;return{...f,uid:c.E[f.u]?f.u:null,season:f.s,round:f.r,name:f.n,program:c.programs[f.p].name,scout:SCOUTS[f.p].name,boss:who,role:f.top?'team principal':'racing director',says:f.top?null:H.says,ask:(proof(f)+(c.E[f.u]&&/day|sign|room|hold|test/.test(f.a)&&kartWord(c,c.E[f.u],'p'+f.p).good||'')+' '+(f.g?'I think this is a future champion. ':'')+words(f,0)).replace(/ {2,}/g,' ').trim(),reply:words(f,1),word:ANSWER[f.a][0],tone:ANSWER[f.a][1],signed:c.S.prog[f.u]?.[0]===f.p,end:c.S.prog[f.u]?.[0]===f.p?'Signed':c.S.prog[f.u]?`Signed by the ${c.programs[c.S.prog[f.u][0]].name} instead`:!c.E[f.u]?'Has left karting':/sign|room|hold/.test(f.a)&&!live(c,f)?'The place went to somebody else':null}};
export const fileOn=(c,uid,p)=>{const f=last(c,uid,p);return f?file(c,f):null};
export const desk=(c,p)=>(c.S.bk?.f||[]).filter(f=>f.p===p&&f.s>=c.S.season-1).reverse().map(f=>file(c,f));
// the names that scouts believe to be a prodigy, for the page of prospects
export const gifts=c=>{const o=[];for(const u in c.S.bk?.b||{})for(const p in c.S.bk.b[u])if(c.S.bk.b[u][p].g&&c.E[u])o.push({uid:u,p:+p,t:c.S.bk.b[u][p].t});return o.sort((a,b)=>b.t-a.t)};
// news and the diary of the agency
export const line=x=>{const p=Math.floor(x/10),a=Object.keys(SAY)[x%10],S=SCOUTS[p],H=BOSS[p];return{sign:`${S.name} took the name to ${H.d}, who wants to sign`,room:`${S.name} calls this a future champion. ${H.p} makes an extra place`,hold:`${S.name} took the name to the top. The next free place is promised`,test:`${S.name} convinced ${H.d} to send an invitation`,wait:`${S.name} spoke up, ${H.d} wants to wait`,no:`${S.name} spoke up, ${H.d} was not convinced`}[a]};
export const code=f=>f.p*10+Object.keys(SAY).indexOf(f.a);
