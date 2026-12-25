// The player's agency: up to three drivers, one calendar. Every day between two race weekends is a day to plan. Pure data and logic: no DOM, runs in node.
// What a day does reaches the racing in three ways, all fixed when the drivers arrive at the circuit (arrive): skills, confidence, and how well the kart is prepared.
import {STATS} from './race.js';
import {TRACKS} from './tracks.js';
import {COUNCIL,placeOf} from './authority.js';import {SER} from './series.js';
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},u01=s=>hash(s)/4294967296;
const cl=(x,a,b)=>x<a?a:x>b?b:x,mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,r2=x=>Math.round(x*100)/100,DAY=864e5,fin=Number.isFinite;
const SKILL=STATS.filter(s=>s.kind==='skill'&&s.key!=='experience'),NAME=Object.fromEntries(STATS.map(s=>[s.key,s.label]));
export const MAXDRIVERS=3,TESTCAP=10,ROUNDS=10;
export const FOCUS=SKILL.filter(s=>s.key!=='fitness').map(s=>({key:s.key,label:s.label,hint:s.hint}));
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MO=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const dateName=(ms,long)=>{const d=new Date(ms),w=WD[d.getUTCDay()],m=MO[d.getUTCMonth()];return long?`${w} ${d.getUTCDate()} ${m}`:`${d.getUTCDate()} ${m.slice(0,3)}`};
// first day of that kind (0 Sunday) on or after a date
const from=(y,m,d,w)=>{let t=Date.UTC(y,m-1,d);while(new Date(t).getUTCDay()!==w)t+=DAY;return t};
export const yearOf=season=>2026+season;
// race weekends: every third Saturday from the end of March
export const saturday=(season,r)=>from(yearOf(season),3,18,6)+r*21*DAY;
// the days that lead to round r (0-based): free days, the day of travel and the race weekend
const lists={};
export function window_(season,r){const k=season+'/'+r;if(lists[k])return lists[k];const y=yearOf(season),sat=saturday(season,r),a=r?saturday(season,r-1)+2*DAY:from(y,2,8,1),o=[];
  for(let t=a;t<=sat+DAY;t+=DAY){const w=new Date(t).getUTCDay(),md=(new Date(t).getUTCMonth()+1)*100+new Date(t).getUTCDate(),left=Math.round((sat-t)/DAY),kind=left>2?'free':left===2?'travel':'race',school=w>0&&w<6&&(md<=625||md>=901)&&!(md>=401&&md<=414);
    const exam=md>=614&&md<=618&&w>0&&w<6;o.push({i:o.length,ms:t,w,left,kind,school,exam,label:dateName(t),long:dateName(t,true),mark:left===2?'Travel':left===1?'Practice':left===0?'Qualifying and heats':left<0?'Final':exam?'School exams':''})}
  // junior programs look at drivers on two Saturdays a season
  if(COUNCIL.includes(r)){const d=o.find(d=>d.kind==='free'&&d.w===3);if(d){d.council=true;d.mark=d.mark||'Council meeting'}}
  if(r===4||r===9){const d=o.filter(d=>d.kind==='free'&&d.w===6)[1]||o.find(d=>d.kind==='free'&&d.w===6);if(d){d.mark='Evaluation day';d.evaluation=true}}
  return lists[k]=o}
// what a day can be used for. en: energy, you: the manager has to be there (one driver a day), gain: [skill points, on what]
export const ACTS={
  rest:{name:'Rest day',short:'Rest',en:13,mo:.5,text:'Sleep, friends and no karts. The quickest way to get energy back.'},
  study:{name:'Study',short:'Study',en:4,sc:5,text:'Catch up on school. Families stop test days when school goes badly.'},
  gym:{name:'Gym',short:'Gym',en:-6,gain:['fitness',.15],text:'Neck, arms and heart. A fitter driver does not fade in the second half of a race.'},
  sim:{name:'Simulator',short:'Sim',en:-4,gain:['focus',.08],know:7,cost:60,text:'Learns the next circuit and works a little on the focus.'},
  coach:{name:'Driver coach',short:'Coach',en:-6,gain:['focus',.17],cost:110,text:'A full session on the focus you have set.'},
  test:{name:'Test day',short:'Test',en:-13,gain:['focus',.2],know:17,kit:.12,cost:650,text:'A day at the next circuit. Learns the track, works on the kart and on the focus.'},
  talk:{name:'Meeting with you',short:'You',en:3,you:true,text:'Sit down with the driver. What you talk about depends on how things are going.'},
  team:{name:'Team meeting',short:'Team',en:0,you:true,text:'Ask the team boss for something: a better engine, a test, or an honest opinion.'},
  scout:{name:'Show to teams',short:'Teams',en:-2,you:true,cost:150,text:'Lunch with a team boss. An independent with a better name gets a seat sooner.'},
  sponsor:{name:'Sponsor day',short:'Sponsor',en:-7,you:true,text:'Meet a company that could pay for part of the season.'},
  evaluation:{name:'Evaluation day',short:'Program',en:-12,text:'By invitation. A junior program watches the driver for a day.'}};
export const START=9000,CARFEE=15000;
const REPLY={hi:'Likely',mid:'Even chance',lo:'Unlikely'};

export class Agency{
  constructor(c){this.c=c}
  get S(){return this.c.S.ag}
  // the save gets its place for the agency when somebody signs
  make(){const S=this.c.S;return S.ag||(S.ag={v:1,s:S.season,r:S.round,i:0,money:START,m:{},gain:{},at:{},log:[],ask:null,scene:null})}
  get ids(){return this.S?Object.keys(this.S.m).filter(u=>this.e(u)):[]}
  // a driver of the agency races karts (career.js) or cars (authority.js); both look the same from here
  e(uid){return this.c.E[uid]||this.c.wc?.entry(uid)||null}
  size(e){return e.cars?this.c.wc.size(e.uid):this.c.L[e.league].size}
  level(e){return e.cars?this.c.wc.level(e.uid):this.c.L[e.league].level}
  rank(e){return e.cars?this.c.wc.rank(e.uid):this.c.ladder(e.league).indexOf(e)+1}
  place(t){return t?TRACKS[t]?.place||placeOf(t):undefined}
  get active(){return this.ids.length>0}
  has(uid){return!!this.S?.m[uid]}
  // ---- what the racing asks. Rounds that have been driven keep the figures they were driven with
  live(uid){const m=this.S?.m[uid];if(!m)return null;const tired=cl((55-m.en)/55,0,1),fresh=cl((m.en-82)/18,0,1),s={};for(const k in m.g)s[k]=m.g[k];const add=(k,v)=>s[k]=(s[k]||0)+v;
    if(tired){add('composure',-9*tired);add('consistency',-8*tired);add('awareness',-7*tired);add('fitness',-10*tired);add('racePace',-3*tired)}if(fresh){add('composure',1.5*fresh);add('fitness',2*fresh)}for(const k in s)s[k]=Math.round(s[k]);
    const t=this.track(uid);return{s,m:Math.round(cl((m.mo-50)*.3,-13,13)),k:r2((m.know[t]||0)/100*.45+Math.min(.5,m.kit))}}
  figures(uid,r){const S=this.S;if(!S)return null;const c=this.c,a=S.at[uid]?.[r];if(a)return a;return r===c.S.round&&r===S.r&&S.s===c.S.season&&S.m[uid]?this.live(uid):null}
  mom(uid,r){return this.figures(uid,r)?.m||0}
  kit(uid,r){return this.figures(uid,r)?.k||0}
  // training of earlier seasons stays for good
  trained(d){const g=this.S?.gain[d.uid];if(!g)return d;const s={...d.stats};for(const k in g)s[k]=Math.min(99,Math.round(s[k]+g[k]));return{...d,stats:s}}
  // the league as it lines up in round r
  field(L,r){if(!this.S)return L;let hit=false;const E=L.entries.map(e=>{const f=this.figures(e.uid,r);if(!f||!Object.values(f.s).some(x=>x))return e;hit=true;const s={...e.driver.stats};for(const k in f.s)s[k]=cl(s[k]+f.s[k],20,99);return{...e,driver:{...e.driver,stats:s}}});return hit?{...L,entries:E}:L}
  // what teams and scouts add to the results they see in the tables
  name(uid){return this.S?.m[uid]?.name||0}
  // ---- signing
  track(uid,r=this.c.S.round){const e=this.e(uid);return!e||r>=ROUNDS?null:e.cars?this.c.wc.track(uid,r):this.c.trackAt(e.league,r)}
  price(e){const T=this.c.ladder(e.league),q=T.indexOf(e)/(T.length-1);return Math.round((600+3400*(1-q)**2+(this.c.background(e.uid).key==='ordinary'?0:900))/50)*50}
  // three independents worth a look, each for another reason. They change with every round
  scouts(){const c=this.c,L=c.ladder(c.on()),n=L.length,key=`${c.S.seed}/${c.S.season}/${c.S.round}/`,free=L.filter(e=>e.status==='i'&&!c.absent(e,c.S.round)&&!this.has(e.uid)&&!(this.S?.no?.[e.uid]===c.S.season)),pick=[],g=e=>{const G=e.grades.filter(fin);return G.length?mean(G):6},skill=e=>mean(SKILL.map(s=>e.driver.stats[s.key])),take=(f,why)=>{const e=free.filter(e=>!pick.some(p=>p.e===e)).sort((a,b)=>f(b)-f(a)||(a.uid<b.uid?-1:1))[0];if(e)pick.push({e,why})};
    const started=c.S.round>0;take(e=>started?-L.indexOf(e):skill(e),started?'Best result':'Strongest today');take(e=>-(e.driver.age-12)*3+skill(e)*.35+g(e)*1.5+u01(key+e.uid)*3,'Youngest with promise');take(e=>{const b=c.background(e.uid).key;return(b==='ordinary'?3:0)+g(e)*2+u01(key+'b'+e.uid)*5-this.price(e)/900},'Best value');
    return pick.map(({e,why})=>{const s=e.driver.stats,o=SKILL.slice().sort((a,b)=>s[b.key]-s[a.key]),bg=c.background(e.uid),room=(this.c.D[e.uid].potential??c.D[e.uid].base?.potential??85)-mean(SKILL.map(k=>s[k.key]))+(u01(e.uid+'/eye')-.5)*7;
      return{uid:e.uid,name:e.driver.first+' '+e.driver.last,first:e.driver.first,last:e.driver.last,age:e.driver.age,nation:e.driver.nation,num:e.num,why,place:started?L.indexOf(e)+1:null,size:n,grade:e.grades.length?r2(g(e)):null,podiums:e.podiums,price:this.price(e),home:bg.name,homeText:bg.text,good:[o[0].label,o[1].label],weak:[o.at(-1).label,o.at(-2).label],room:room>13?'A lot of room to improve, says the coach you brought':room>7?'Still has room to improve, says the coach you brought':'Close to a finished driver already, says the coach you brought'}})}
  sign(uid){const c=this.c,e=this.e(uid);if(!e||this.has(uid)||this.ids.length>=MAXDRIVERS||c.over||e.league!==c.on())return false;const p=this.price(e);if((this.S?.money??START)<p)return false;const S=this.make();if(!Object.keys(S.m).length&&(S.s!==c.S.season||S.r!==c.S.round)){S.s=c.S.season;S.r=c.S.round;S.i=0}
    // in the middle of a race weekend the days before it are over
    if(this.locked)S.i=this.free.length;const s=e.driver.stats,low=FOCUS.slice().sort((a,b)=>s[a.key]-s[b.key])[0].key,R=k=>u01(uid+'/'+k);
    S.money-=p;S.m[uid]={since:[c.S.season,c.S.round],en:Math.round(66+R('en')*16),mo:52,tr:Math.round(46+R('tr')*12),sc:Math.round(58+R('sc')*28),know:{},g:{},kit:0,name:0,foc:low,tests:0,plan:{}};if(this.locked)(S.at[uid]||(S.at[uid]={}))[c.S.round]={s:{},m:0,k:0};this.write(uid,`Signed with your agency for ${money(p)}`,'good');this.touch();c.save();return true}
  release(uid,left){const S=this.S;if(!S?.m[uid])return false;this.write(uid,left?'Left your agency':'Contract ended by you',left?'bad':'plain');(S.no||(S.no={}))[uid]=S.s;const r=this.c.S.round;if(this.locked&&!S.at[uid]?.[r])this.freeze(uid);delete S.m[uid];if(S.scene?.uid===uid)S.scene=null;if(S.ask?.uid===uid)S.ask=null;this.touch();this.c.save();return true}
  write(uid,text,tone='plain',ms=this.day?.ms){const S=this.S,e=this.e(uid);S.log.push([S.s,ms??null,e?e.driver.last:'',text,tone,uid]);if(S.log.length>90)S.log.shift()}
  touch(){const c=this.c;c.V++;if(!this.locked)for(const k of[...c.cache.keys()])if(k.endsWith('/'+c.S.round))c.cache.delete(k)}
  // ---- days
  // true once a session of this round has been run, or everybody has travelled there
  get locked(){const c=this.c,S=this.S;return Object.keys(c.S.ran||{}).length>0||!!S&&S.there===c.S.season+'/'+c.S.round}
  get days(){const c=this.c;return c.over?[]:window_(c.S.season,c.S.round)}
  get free(){return this.days.filter(d=>d.kind==='free')}
  get day(){return this.S?this.days[Math.min(this.S.i,this.days.length-1)]:this.days[0]}
  get left(){return!this.active||this.c.over||this.locked?0:Math.max(0,this.free.length-this.S.i)}
  term(uid,d){return d.school&&this.e(uid).driver.age<=16}
  // costs depend on who the driver races for: teams include some of it, programs all of it
  cost(uid,k){const e=this.e(uid),m=this.S.m[uid],a=ACTS[k].cost||0;if(!a||k==='scout')return a;if(e.program!=null)return 0;if(e.cars)return k==='test'?m.tests<2?0:3800:k==='sim'?0:a;if(e.status==='f')return k==='test'?m.tests<6?0:350:0;if(e.status==='t')return k==='sim'?0:k==='test'?m.tests<3?0:450:80;return a}
  // may the driver do this on day i? {ok,why}
  may(uid,i,k){const S=this.S,m=S.m[uid],e=this.e(uid),d=this.days[i],a=ACTS[k],no=why=>({ok:false,why});if(!d||d.kind!=='free'||!a)return no('Travel and race days are fixed');if(k==='evaluation')return!d.evaluation?no('Only on the evaluation days'):this.invited(uid)?{ok:true}:no('No program has sent an invitation');
    if(a.you){const o=this.ids.find(u=>u!==uid&&ACTS[S.m[u].plan[i]]?.you);if(o)return no('You are with '+this.e(o).driver.first+' that day')}
    if(k==='team'&&e.status==='i')return no('Drives without a team');if(k==='scout'&&e.status!=='i')return no('Already has a team');
    if(k==='test'){const n=Object.entries(m.plan).filter(([j,x])=>+j>=S.i&&+j!==i&&x==='test').length;if(m.tests+n>=TESTCAP)return no(`The limit is ${TESTCAP} test days a season`);if(d.left<=6)return no('The circuit is closed for tests in the last days before a race');if(d.exam&&e.driver.age<=16)return no('School exams');if(m.sc<40&&e.driver.age<=16)return no('The family wants better school results first')}
    if(k==='study'&&e.driver.age>16)return no('Has finished school');if(S.money<this.cost(uid,k))return no('Not enough money');return{ok:true}}
  options(uid,i){return Object.keys(ACTS).filter(k=>k!=='evaluation'||this.days[i]?.evaluation).filter(k=>k!==(this.e(uid).status==='i'?'team':'scout')).filter(k=>k!=='study'||this.e(uid).driver.age<=16).map(k=>({key:k,...ACTS[k],cost:this.cost(uid,k),half:this.term(uid,this.days[i])&&['gym','sim','coach'].includes(k),skips:k==='test'&&this.term(uid,this.days[i]),...this.may(uid,i,k)}))}
  plan(uid,i,k){const m=this.S?.m[uid];if(!m||i<this.S.i||!k||!this.may(uid,i,k).ok)return false;m.plan[i]=k;this.c.V++;this.c.save();return true}
  planned(uid,i){return this.S.m[uid].plan[i]||null}
  focus(uid,k){const m=this.S?.m[uid];if(!m||!FOCUS.some(f=>f.key===k))return false;m.foc=k;this.c.V++;this.c.save();return true}
  // a sensible day from the assistant: energy first, then school, then one test and training
  advice(uid,i,en=this.S.m[uid].en){const S=this.S,m=S.m[uid],e=this.e(uid),d=this.days[i],ok=k=>this.may(uid,i,k).ok,rich=S.money>1500+this.ids.length*600;if(d.evaluation&&ok('evaluation'))return'evaluation';if(S.ask?.uid===uid&&i>=S.i&&i<=S.ask.until&&i>=1&&!Object.values(m.plan).includes('talk')&&ok('talk'))return'talk';if(en<46||d.left===3)return'rest';if(e.driver.age<=16&&(d.exam||m.sc<56&&d.school))return'study';
    const T=Object.entries(m.plan).filter(([j,k])=>k==='test').length;if(!T&&d.left>=7&&d.left<=13&&(d.w===6||d.w===0||!this.term(uid,d))&&(this.cost(uid,'test')===0||rich)&&ok('test'))return'test';if(d.w===0)return'rest';if(d.w===6)return ok('coach')&&(rich||!this.cost(uid,'coach'))?'coach':'gym';
    return d.w===1?'gym':d.w===2||d.w===4?ok('sim')?'sim':'gym':d.w===3?ok('coach')&&(rich||!this.cost(uid,'coach'))?'coach':'gym':'rest'}
  // fills the empty days, for one driver or for all
  fill(uid){const S=this.S;for(const u of uid?[uid]:this.ids){let en=S.m[u].en;for(const d of this.free){if(d.i<S.i)continue;const k=S.m[u].plan[d.i]||(S.m[u].plan[d.i]=this.advice(u,d.i,en));en=cl(en+this.tire(u,d,k),0,100)}}this.c.V++;this.c.save()}
  clear(uid){const m=this.S.m[uid];for(const k in m.plan)if(+k>=this.S.i)delete m.plan[k];this.c.V++;this.c.save()}
  tire(uid,d,k){const t=this.term(uid,d);return ACTS[k].en*(t&&['gym','sim','coach'].includes(k)?.7:t&&k==='rest'?.7:1)-(t&&k!=='test'?1.5:0)}
  // energy at the end of each day with the plan as it is (empty days count as rest)
  forecast(uid){let en=this.S.m[uid].en;return this.free.filter(d=>d.i>=this.S.i).map(d=>({i:d.i,en:en=cl(en+this.tire(uid,d,this.S.m[uid].plan[d.i]||'rest'),0,100)}))}
  // one day passes. Returns the lines about it; stops when a conversation needs an answer (scene)
  step(auto){const S=this.S,c=this.c;if(!this.left||S.scene&&!auto)return[];if(S.scene)this.answer(S.scene.def);S.tw=null;const d=this.day,n0=S.log.length,note=[];let scene=null;
    for(const uid of this.ids){const m=S.m[uid],e=this.e(uid),F=e.driver.first,t=this.term(uid,d);let k=m.plan[d.i]||(auto?this.advice(uid,d.i):'rest');if(!this.may(uid,d.i,k).ok)k='rest';m.plan[d.i]=k;const a=ACTS[k],half=t&&['gym','sim','coach'].includes(k)?.6:1,R=x=>u01(`${c.S.seed}/${S.s}/${S.r}/${d.i}/${uid}/${x}`);
      S.money-=this.cost(uid,k);m.en=r2(cl(m.en+this.tire(uid,d,k),0,100));m.mo=r2(cl(m.mo+(a.mo||0)+(50-m.mo)*.045,0,100));if(e.driver.age<=16){m.sc=r2(cl(m.sc+(a.sc||0)-(t?.5:0)-(k==='test'&&t?5:0),0,100));if(d.exam&&d.w===5){const ok=m.sc>=50;m.mo=cl(m.mo+(ok?4:-7),0,100);if(!ok)m.tr=cl(m.tr-4,0,100);this.write(uid,ok?`Passed the school exams`:`Failed two school exams. The family blames the travelling`,ok?'good':'bad',d.ms)}}
      if(a.gain){const q=a.gain[0]==='focus'?m.foc:a.gain[0],was=m.g[q]||0;const v=a.gain[1]*half*(.8+R('g')*.4)*(m.en<30?.4:1)*(.7+m.tr/170)/(1+was/4);m.g[q]=r2(was+v)}
      const T=this.track(uid);if(a.know&&T)m.know[T]=r2(cl((m.know[T]||0)+a.know*half*(1-(m.know[T]||0)/130),0,100));if(a.kit)m.kit=r2(Math.min(.4,m.kit+a.kit*(.6+R('kit')*.8)));
      if(k==='test'){m.tests++;const wet=R('sky')<.2;if(wet)m.g.wet=r2((m.g.wet||0)+.25);this.write(uid,`Tested at ${this.place(T)}${wet?' in the rain':''}${t?', and missed school':''}. Test day ${m.tests} of ${TESTCAP}`,'good',d.ms);if(!e.cars&&!auto&&T)(S.tw||(S.tw=[])).push({uid,at:T,wet,ms:d.ms,n:m.tests})}
      if(k==='evaluation'){const s=e.driver.stats,v=(mean(SKILL.map(x=>s[x.key]))-this.level(e))/12+(m.en-55)/60+(R('ev')-.45)*1.2;m.name=r2(cl(m.name+(v>.35?1.1:v>-.2?.5:-.2),0,2));this.write(uid,v>.35?'Impressed a junior program at the evaluation day':v>-.2?'A solid evaluation day. The program stays interested':'A poor evaluation day. Too many small mistakes',v>.35?'good':v>-.2?'plain':'bad',d.ms)}
      if(a.you&&!scene)scene=this.talkAbout(uid,k,d);
      if(m.en<22&&R('ill')<.3){m.en=cl(m.en-4,0,100);m.mo=cl(m.mo-4,0,100);this.write(uid,'Ill in bed after too many hard days','bad',d.ms)}}
    if(S.ask&&S.ask.until<=d.i){const u=S.ask.uid,m=S.m[u];if(m&&!Object.keys(m.plan).some(j=>+j>=S.ask.i&&+j<=d.i&&m.plan[j]==='talk')){m.tr=r2(cl(m.tr-5,0,100));this.write(u,'Asked for a meeting and got none','bad',d.ms)}S.ask=null}
    if(d.council&&S.r===9)c.wc?.council();
    S.i++;if(scene){S.scene=scene;if(auto)this.answer(scene.def)}this.touch();return S.log.slice(Math.min(n0,S.log.length)).concat(note)}
  // runs days until the race weekend, a conversation or something worth stopping for
  toWeekend(auto=true){let n=0;while(this.left&&n++<80){this.step(auto);const S=this.S,k=S.s+'/'+S.r;if(S.scene)return false;if(!auto&&S.tws!==k&&this.tests.length){S.tws=k;return false}}if(!this.left)this.arrive();return true}
  freeze(uid){const S=this.S,r=this.c.S.round;(S.at[uid]||(S.at[uid]={}))[r]=this.live(uid)}
  // everybody is at the circuit: from here the figures of this round do not change any more
  arrive(){const c=this.c,S=this.S;if(!S||c.over||!this.active)return;const key=c.S.season+'/'+c.S.round;if(S.there===key)return;if(S.s!==c.S.season||S.r!==c.S.round){S.s=c.S.season;S.r=c.S.round;S.i=0}if(Object.keys(c.S.ran||{}).length)S.i=this.free.length;while(this.left)this.step(true);if(S.scene)this.answer(S.scene.def);
    for(const u of this.ids)if(!S.at[u]?.[c.S.round])this.freeze(u);S.there=key;for(const k of[...c.cache.keys()])if(k.endsWith('/'+c.S.round)&&!Object.keys(c.S.ran||{}).length)c.cache.delete(k);c.V++}
  // the round is over: what it did to the drivers and to the bank account
  settle(){const c=this.c,S=this.S;if(!S)return;const r=c.S.round-1,ms=saturday(c.S.season,r)+DAY;
    for(const uid of this.ids){const e=this.e(uid),m=S.m[uid],pos=e.pos.at(-1),g=e.grades.at(-1),n=this.size(e),T=this.track(uid,r);if(!fin(g))continue;const pay=Math.round(({i:120,t:320,f:650}[e.status]+(e.program!=null?500:0)+(e.cars?e.cls.pay+(this.c.wc.role(uid)?.pay||0):0)+(pos<=3?900-(pos-1)*200:pos<=10?350:pos<=36?120:0)+(m.deal||0))/10)*10;S.money+=pay;m.en=r2(cl(m.en-22,5,100));m.mo=r2(cl(m.mo+(g-6)*5+(pos<=3?6:0),0,100));m.tr=r2(cl(m.tr+(g>=7?2:g<4.5?-2:.5),0,100));m.know[T]=r2(cl((m.know[T]||0)+15,0,100));for(const t in m.know)if(t!==T)m.know[t]=r2(m.know[t]*.93);m.kit=0;m.plan={};
      this.write(uid,`Round ${r+1}, ${this.place(T)}: ${e.cars||pos<=36?'P'+pos:'missed the final, P'+pos} of ${n}. Your share: ${money(pay)}`,g>=7?'good':g<4.5?'bad':'plain',ms);if(m.tr<18)this.release(uid,true)}
    S.r=c.S.round;S.s=c.S.season;S.i=0;S.scene=null;S.ask=null;S.there=null;S.tw=null;
    // somebody who is unhappy or very happy asks for a meeting
    const u=this.ids.map(u=>[u,Math.abs((this.e(u).grades.at(-1)??6)-6)+(S.m[u].en<40?2:0)]).filter(x=>x[1]>1.6).sort((a,b)=>b[1]-a[1])[0];if(u&&!c.over)S.ask={uid:u[0],i:0,until:6}}
  // new season: a year of training becomes part of the driver
  turn(){const S=this.S;if(!S)return;for(const uid in S.m){const m=S.m[uid],g=S.gain[uid]||(S.gain[uid]={});for(const k in m.g)g[k]=r2((g[k]||0)+m.g[k]);if(m.st&&this.c.wc.S.d[uid]){for(const k in m.g)m.st[k]+=m.g[k];const w=this.c.wc.S.d[uid].sk-mean(SKILL.map(s=>m.st[s.key]));for(const s of SKILL)m.st[s.key]=Math.round(cl(m.st[s.key]+w,25,99))}m.g={};m.tests=0;m.kit=0;m.name=0;m.plan={};m.en=82;m.mo=r2(50+(m.mo-50)*.4);m.sc=cl(m.sc+6,0,100)}S.at={};S.s=this.c.S.season+1;S.r=0;S.i=0;S.scene=S.ask=null;S.there=null}
  // after the seats have been given out: who has gone
  clean(left){const S=this.S;if(!S)return;for(const X of[S.gain,S.m])for(const u in X)if(!left.has(u)&&!this.c.wc?.has(u)){if(X===S.m)S.log.push([S.s,null,this.c.D[u]?.last||'',`${this.c.D[u]?this.c.D[u].first+' ':''}stopped racing`,'plain',null]);delete X[u]}}
  invited(uid){const e=this.e(uid);return!e.cars&&e.program==null&&e.driver.age>=12&&e.driver.age<=17&&this.c.scouted(e)>=2.6}
  // ---- conversations. Every one starts from something that is true today; each answer: [text, what happens, effect]
  talkAbout(uid,k,d){const c=this.c,S=this.S,e=this.e(uid),m=S.m[uid],F=e.driver.first,s=e.driver.stats,G=e.grades,g=G.at(-1),pos=e.pos.at(-1),n=this.size(e),R=u01(`${S.s}/${S.r}/${d.i}/${uid}/talk`),A=[],q=(text,say,fx,odds)=>A.push({text,say,fx,odds:odds==null?null:REPLY[odds>.62?'hi':odds>.38?'mid':'lo'],p:odds??1}),fail=(say,fx)=>{A.at(-1).no=say;A.at(-1).nofx=fx};let title,line,def=0;const next=this.place(this.track(uid)),foc=NAME[m.foc].toLowerCase(),done=(m.talks||(m.talks=[])).slice(-4),rk=this.rank(e);
    if(k==='team'){const P=cl(.25+(g??6)*.05+(m.tr-50)/200-(rk/n)*.25,.1,.85);title=`${e.team.name}: the team boss has ten minutes`;line=rk<=n*.25?`"${F} is one of the reasons we are looking good this year. What do you need?"`:rk<=n*.6?`"${F} is doing all right. What is it about?"`:`"Between us, we expected more from ${F}. But go on."`;
      q('Ask for a fresh engine for the next round','The team bolts on an engine straight from the tuner.',{kit:.3},P);fail('"Everybody wants that engine. Give me results first."',{mo:-2});q('Ask for an extra test day','One more test day is booked at the team\'s cost.',{tests:-1,money:300},P+.12);fail('"The test budget is spent."',{});q(`Ask for more time with the engineer`,`The engineer goes through every lap with ${F}.`,{gain:.35,tr:1});def=2}
    else if(k==='scout'){const P=cl(.3+((g??5.5)-5.5)*.14+(1-rk/n)*.4,.08,.9);title='Lunch with a kart team';line=`"I have seen number ${e.num}. ${rk<=n*.3?'Quick. Why is nobody running '+F+' yet?':'Tell me why I should look twice.'}"`;
      q('Show the lap times and results','They put the name on their list.',{name:.45},P);fail('They have seen better numbers.',{});q(`Let ${F} do the talking`,`${F} explains the last race corner by corner. They like it.`,{name:.6,tr:2,mo:2},P*.6+.3*s.composure/100);fail(`${F} is nervous and hardly says a word.`,{mo:-3});q('Offer that the family pays part of the seat','That always helps.',{name:.25,money:-400});def=0}
    else if(k==='sponsor'){const P=cl(.25+(1-rk/n)*.4+(e.podiums?.15:0),.12,.85);title=`A company near ${F}'s home might pay for part of the season`;line=`"We have never sponsored a racing driver. What would we get?"`;
      q('A small sticker on the kart, a small sum','They agree on the spot.',{money:350+Math.round(R*20)*10});q('A deal for every round','They sign for the season.',{deal:260,mo:2},P);fail('"That is too much for us." They leave without a deal.',{});q(`Invite them to a race with ${F}`,'They pay for the day and love it.',{money:900,en:-3},P+.05);fail('The visit is called off.',{en:-2});def=0}
    else{const pen=e.pens.filter(p=>p.round===S.r).length,had=x=>done.includes(x);let key;
      if(m.en<38){key='tired';title=`${F} looks worn out`;line='"I fell asleep on the bus again. I am fine, really."';q('Cancel the next three days','Three days of sleep. The relief is easy to see.',{rest:3,tr:6,en:4});q('Hold on until the race',`${F} nods, but does not look convinced.`,{tr:-4,mo:-2});q('Keep only the simulator','Less travelling helps a little.',{en:7,tr:2})}
      else if(fin(g)&&g<4.8&&!had('bad')){key='bad';title=`${F} has not got over round ${S.r}`;line=pos>36&&!e.cars?'"I did not even make the final. Maybe I am just not good enough."':`"P${pos}. I know what everybody is thinking."`;q('Watch the race together on video','You stop the film at every mistake. There are fewer than it felt like.',{gain:.4,on:'awareness',tr:4,mo:3,en:-3});q('Say that it was not good enough',s.aggression>=70?`${F} gets angry, which seems to be the right thing.`:`${F} goes quiet.`,s.aggression>=70?{mo:7,tr:-1}:{mo:-6,tr:-5,gain:.25});q('Forget it and look at the next race',`"All right. ${next}, then."`,{mo:6,tr:2})}
      else if(pen&&!had('pen')){key='pen';title=`The stewards gave ${F} a penalty`;line='"There was a gap. What was I supposed to do, wait?"';q('Go through the rule book',`${F} sighs, and listens.`,{gain:.35,on:'awareness',mo:-1});q('Take the driver\'s side',`That means a lot to ${F}.`,{tr:6,mo:4});q('Ask for calmer driving','Fewer risks for a while.',{gain:.3,on:'consistency',tr:-1})}
      else if(fin(g)&&(g>=7.4||pos<=3)&&!had('good')){key='good';title=`${F} cannot stop smiling`;line=pos<=3?`"P${pos}! Did you see the last lap?"`:'"We were really quick, weren\'t we?"';q('Go out for dinner with the family','The best evening in months.',{mo:5,en:6,tr:4});q('Raise the target',`${F} likes that you believe in more.`,{mo:3,gain:.35,tr:1});q('Use it: call the local paper','A half-page story, and a company calls the next day.',{money:450,en:-4,name:.2})}
      else if(m.sc<48&&e.driver.age<=16&&!had('school')){key='school';title='The parents have called about school';line='"They say no more test days if my marks stay like this."';q('Make a study plan together','Two evenings a week, in writing.',{sc:12,tr:2});q('Hire a tutor','Expensive, but it works.',{sc:20,money:-300});q('Say that racing comes first',`${F} grins. The parents do not.`,{mo:3,sc:-4,tr:-2})}
      else if(m.tr<40&&!had('trust')){key='trust';title=`${F} is not sure about you`;line='"My dad says other managers call their drivers every week."';q('Promise a call every week, and keep it','A small thing that changes a lot.',{tr:10});q('Show what you have done so far',`The list is ${this.S.log.filter(x=>x[5]===uid).length>8?'long':'short'}.`,{tr:this.S.log.filter(x=>x[5]===uid).length>8?7:1});q('Tell the truth: results decide','Hard, but fair.',{tr:-1,mo:-1,gain:.3})}
      else{const o=[['plan',`Planning for ${next}`,`"What should I look at before ${next}?"`],['goal','Halfway through a normal week',`"Where do you see me in two years?"`],['focus',`Is ${foc} the right thing to work on?`,`"I feel better when we work on ${foc}. But is it enough?"`]].filter(x=>!had(x[0])),x=o[Math.floor(R*o.length)]||['plan',`Planning for ${next}`,`"What should I look at before ${next}?"`];key=x[0];title=x[1];line=x[2];
        if(key==='plan'){q('Walk the lap on paper','Every corner, twice.',{know:9,tr:1});q('Watch last year\'s final there','You both see where the passes happen.',{know:4,gain:.25,on:'overtaking'});q('Ask what the driver needs','Mostly somebody who listens.',{tr:6,mo:2})}
        else if(key==='goal'){q('In a kart team, with your own mechanic',`${F} likes a plan with small steps.`,{tr:5,mo:2});q('In a junior program','Big eyes, and an extra hour in the gym.',{mo:6,gain:.2,on:'fitness'});q('That depends on you',`${F} thinks about it all evening.`,{gain:.3,tr:-1})}
        else{q('Stay with it until it is a strength','Good. No more doubts.',{gain:.4,mo:1});q('Do something fun instead this week','Mountain bikes. Nobody mentions karts.',{en:9,mo:4,tr:2});q('Look at the data together','The numbers say it is working.',{gain:.25,tr:3})}}
      m.talks=[...done,key]}
    return{uid,kind:k,ms:d.ms,title,line,def,options:A}}
  // a program wants to ask the authority for a short cut for one of your drivers
  appeal(a){const c=this.c,S=this.S,d=c.wc.S.d[a.id],P=c.programs[a.p].name,F=d.f,what={age:'race in Grand Prix at 17',cha:'skip GP Prospect and go straight to GP Challenger',pro:'skip Regional cars and go straight to GP Prospect'}[a.kind];S.scene={uid:a.id,kind:'appeal',ms:window_(c.S.season,Math.min(9,c.S.round))[0].ms,title:`${P} wants to appeal to the council`,line:`"We think ${F} is ready to ${what}. Most appeals are refused, and a refusal hurts. Are you with us?"`,def:1,options:[{text:`Back it, and pay for a driving record report (${money(2500)})`,say:'The report goes in with the appeal. The council rules in September.',fx:{money:-2500,tr:2,appeal:6},odds:null,p:1},{text:'Agree and let the program do the talking',say:'The appeal is filed. The council rules in September.',fx:{mo:3,appeal:0},odds:null,p:1},{text:'Say no: every class in turn',say:`The program is not pleased, but withdraws. ${F} has another year to learn.`,fx:{mo:d.mt>.6?0:-4,tr:d.mt>.6?3:-4,appeal:-1},odds:null,p:1}]}}
  // ---- a test day on screen: the driver and five others of the same league, five timed laps. Watching costs nothing; at the end the driver asks what to do with the last run
  get tests(){const c=this.c;return(this.S?.tw||[]).filter(t=>!t.done&&this.has(t.uid)&&!c.circuit(t.at).soon)}
  testSession(){const c=this.c,t=(this.S?.tw||[]).find(t=>t.go&&!t.done);if(!t||!this.has(t.uid))return null;const e=this.e(t.uid),L=c.ladder(e.league),i=L.indexOf(e),h=x=>u01(`${c.S.seed}/${t.ms}/${t.uid}/${x}`),M=L.filter((x,j)=>x!==e&&Math.abs(j-i)<=24&&!this.has(x.uid)).sort((a,b)=>h(a.uid)-h(b.uid)).slice(0,5);
    return{id:'test',kind:'qualifying',name:'Test day',laps:5,wet:t.wet?1:0,track:t.at,league:e.league,leagueName:'Test day',tender:/^kz/.test(c.L[e.league].rung)?c.tender():null,entries:[e,...M].map(x=>c.racer(x)),who:`${e.driver.first} ${e.driver.last}`}}
  tested(race){const S=this.S,t=(S?.tw||[]).find(t=>t.go&&!t.done);if(!t||!this.has(t.uid))return false;t.done=1;const O=race.order,k=O.find(k=>k.drv.uid===t.uid),F=this.e(t.uid).driver.first;if(!k||S.scene)return false;const has=k.best>0&&k.best<999,n=O.indexOf(k)+1,gap=has?k.best-O[0].best:0,time=x=>`${x>=60?Math.floor(x/60)+':':''}${(x%60).toFixed(3).padStart(6,'0')}`.replace(/^0/,'');
    const q=(text,say,fx,p=1,odds='',no='',nofx={})=>({text,say,fx,p,odds,no,nofx});
    S.scene={uid:t.uid,kind:'test',ms:t.ms,title:`${F} comes in after the last run`,line:!has?`"I never got a clean lap. Can I go out again?"`:n===1?`"${time(k.best)}. Nobody was quicker today. There is still more in the last corner."`:`"${time(k.best)}. ${gap<.15?'Only':'That is'} ${gap.toFixed(2)} off the best one here. Where do I find it?"`,def:1,options:[
      q('Try another set-up while the track is open','The kart turns in better at once. The mechanic writes it down.',{kit:.07,en:-3},.65,'Works two times out of three','It gets worse with every change. You put it all back.',{en:-3,mo:-2}),
      q('Same kart, ten more laps on the same line','Every lap a little calmer, and the times come closer together.',{know:6,en:-3}),
      q('Enough for today, go home early',`${F} sleeps in the car before you reach the motorway.`,{en:6,tr:1})]};this.touch();return true}
  // the player's answer. Returns what happened
  answer(i){const S=this.S,x=S?.scene;if(!x)return null;const a=x.options[i]||x.options[x.def],m=S.m[x.uid],ok=a.p>=1||u01(`${this.c.S.seed}/${x.ms}/${x.uid}/${i}`)<a.p,fx=(ok?a.fx:a.nofx)||{},say=ok?a.say:a.no;S.scene=null;if(!m)return null;const add=(k,v)=>m[k]=r2(cl(m[k]+v,0,100));
    for(const k of['en','mo','tr','sc'])if(fx[k])add(k,fx[k]);if(fx.gain){const q=fx.on||m.foc;m.g[q]=r2((m.g[q]||0)+fx.gain)}if(fx.money)S.money+=fx.money;if(fx.appeal!=null){const W=this.c.wc.S,a=W.ap.find(a=>a.id===x.uid);if(a){if(fx.appeal<0)W.ap=W.ap.filter(b=>b!==a);else a.add=fx.appeal}}if(fx.deal)m.deal=Math.min(900,(m.deal||0)+fx.deal);if(fx.kit)m.kit=r2(Math.min(.5,m.kit+fx.kit));if(fx.name)m.name=r2(Math.min(2,m.name+fx.name));if(fx.tests)m.tests=Math.max(0,m.tests+fx.tests);const T=this.track(x.uid);if(fx.know&&T)m.know[T]=r2(cl((m.know[T]||0)+fx.know,0,100));if(fx.rest)for(let j=S.i,n=0;n<fx.rest&&j<this.free.length;j++,n++)m.plan[j]='rest';
    this.write(x.uid,`${x.title}${x.title.endsWith("?")?"":"."} ${say}`,ok?'good':'bad',x.ms);if(S.ask?.uid===x.uid&&x.kind==='talk')S.ask=null;this.touch();this.c.save();return{ok,say,effects:effects(fx,m.foc)}}
  // everything the screen needs about one driver
  view(uid){const c=this.c,S=this.S,m=S.m[uid],r=this.row(uid),T=this.track(uid);return{...r,en:Math.round(m.en),mo:Math.round(m.mo),tr:Math.round(m.tr),sc:r.age<=16?Math.round(m.sc):null,know:T?Math.round(m.know[T]||0):0,where:T?this.place(T):null,focus:m.foc,focusName:NAME[m.foc],tests:m.tests,deal:m.deal||0,trained:Object.entries(m.g).filter(x=>x[1]>=.05).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({key:k,label:NAME[k],v:Math.round(v*10)/10})),asks:S.ask?.uid===uid?S.ask:null,invited:this.free.some(d=>d.evaluation&&d.i>=S.i)&&this.invited(uid)}}
  row(uid){const c=this.c,r=c.driver(uid);if(r)return r;const e=this.e(uid),d=e.driver,G=e.grades,k=c.wc.card(uid);return{uid,cars:true,first:d.first,last:d.last,name:d.first+' '+d.last,num:e.num,age:d.age,nation:d.nation,country:c.nationName(d.nation),league:e.league,leagueName:k.group,status:'t',statusName:k.cls,program:null,own:e.program!=null?c.programs[e.program].name:null,team:e.team,starts:e.starts,grade:G.length?r2(mean(G)):null,stats:d.stats,rank:k.rank,points:e.points}}
  // may a kart driver leave for cars at the end of the season? A program or a rich family pays, otherwise the agency does
  roads(uid){const e=this.e(uid);if(e?.cars)return this.ways(uid);if(!e||e.driver.age+1<15)return null;const paid=e.program!=null||this.c.background(uid).key!=='ordinary';return{to:this.S.m[uid].road||(e.program!=null?'cars':'karts'),fee:paid?0:CARFEE}}
  // a driver in cars can stay where he is or take the offer of another series
  ways(uid){const w=this.c.wc,k=w.S.d[uid]?.k,O=w.offers(uid);if(!k||!O.length)return null;const to=this.S.m[uid].road,L=[{key:k,name:SER[k]?`Stay in ${SER[k].name}`:k==='gp'?'Stay in Grand Prix':'Go on towards Grand Prix',text:SER[k]?'Same series, another season.':k==='gp'?'As long as a team keeps the seat.':'The results and the licence decide about the next class.'},...O.map(o=>({key:o.key,name:o.name,text:o.text}))];return{cars:true,to:L.some(x=>x.key===to)?to:k,list:L}}
  road(uid,to){const m=this.S.m[uid],r=this.roads(uid);if(!r)return false;m.road=to;this.c.V++;this.c.save();return true}
  // called when the season turns: who goes, and with which skills
  leaves(uid){const r=this.roads(uid);if(!r||r.cars||r.to!=='cars')return false;if(this.S.money<r.fee){this.write(uid,`Stays in karts: ${money(r.fee)} for a car seat was not in the account`,'bad',null);return false}this.S.money-=r.fee;const m=this.S.m[uid],s={...this.e(uid).driver.stats};for(const k in m.g)s[k]=Math.min(99,Math.round(s[k]+m.g[k]));m.st=s;m.know={};this.write(uid,`Leaves karts for National cars${r.fee?`, the seat costs ${money(r.fee)}`:''}`,'good',null);return true}
  log(uid,n=14){return(this.S?.log||[]).filter(x=>!uid||x[5]===uid).slice(-n).reverse().map(([season,ms,who,text,tone])=>({season,date:ms?dateName(ms):'',who,text,tone}))}
}
export const money=v=>(v<0?'-':'')+'€'+Math.abs(Math.round(v)).toLocaleString('en-US');
const effects=(fx,foc)=>{const o=[],p=(k,l)=>{if(fx[k])o.push([l,fx[k]>0?1:-1])};p('en','Energy');p('mo','Confidence');p('tr','Trust');p('sc','School');p('know','Track knowledge');p('kit','Kart');p('name','Reputation');p('money','Money');if(fx.deal)o.push(['Money every round',1]);if(fx.gain)o.push([NAME[fx.on||foc],1]);if(fx.tests)o.push(['Test days',1]);return o};
