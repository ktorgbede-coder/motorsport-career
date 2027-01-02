// Live commentary, sound only. Three parts that know nothing of each other:
//  Director  listens to race.events and the gaps, ranks what it finds and decides what is said, when, and what is left out
//  WRITERS   turn a moment into lines: [{who:'lead'|'color',bits:[{name,hot}|{text,hot,id}]}]. `book` is the game's own
//  VOICES    speak lines: play(lines,done) returns the length in seconds or 0, stop() falls silent
// Another writer or voice needs the same two calls and an entry in the table. Made by build/voice/make.py from commentary.src.js and book.txt
const BOOK=/*BOOK*/``;
const NAMES=/*NAMES*/``,CUT=/*CUT*/``;
const FR=.024,LAG=.046;   // one mp3 frame; what the decoder puts in front
export const parse=txt=>{const B={},P=[],ID=new Map();let c=null;for(let l of txt.split('\n')){l=l.trim();if(!l||l[0]==='#')continue;if(l[0]==='@'){const[k,h]=l.slice(1).split(' ');c=B[k]={hot:!!h,rows:[]};continue}
  const row=[];l.split('>>').forEach((t,w)=>{const bits=[];for(const x of t.split(/(\{[abc][!,]\})/)){const q=x.trim();if(!q)continue;if(q[0]==='{'){bits.push({slot:q[1],hot:q[2]==='!'});continue}const hot=c.hot&&!w,k=(w?'C':hot?'H':'L')+q;if(!ID.has(k)){ID.set(k,P.length);P.push({who:w?'C':'L',hot,text:q})}bits.push({text:q,hot,id:ID.get(k)})}bits.forEach((b,i)=>{if(b.slot&&!b.hot){const n=bits[i+1]?.text;b.end=!n||/^[A-Z]/.test(n)}});if(bits.length)row.push({who:w?'color':'lead',bits})});c.rows.push(row)}return{B,P}};
const{B,P}=parse(BOOK),CARWORD=/\bcars?\b|front wing|pit lane/i,cl=(x,a,b)=>x<a?a:x>b?b:x;
const textOf=l=>l.bits.map(b=>b.name?b.name+(b.hot?'!':b.end?'.':','):b.text).join(' ');

// ---- writers
const used=new Map;let tick=0;   // what has been said, in every race since the page was opened: the line that is longest ago comes next
class Book{constructor(r=Math.random){this.r=r}
  has(k){return!!B[k]}
  compose(k,who={},o={}){const b=B[k];if(!b)return null;let best=null,bs=1e18;b.rows.forEach((row,i)=>{if(o.kart&&row.some(l=>l.bits.some(x=>x.text&&CARWORD.test(x.text))))return;
      if(row.some(l=>l.bits.some(x=>x.slot&&!who[x.slot])))return;const talk=row.length>1;if(o.solo&&talk&&row[0].who==='lead')return;const s=(used.get(k+i)||0)+this.r()*6;if(s<bs){bs=s;best=i}});
    if(best===null)return null;used.set(k+best,10+ ++tick);return b.rows[best].map(l=>({who:l.who,bits:l.bits.map(x=>x.slot?{name:who[x.slot],hot:x.hot,end:x.end}:x)}))}}
export const WRITERS={book:()=>new Book};

// ---- voices
let DATA=null;const names=new Map,cuts=[];   // one file with every clip, one after the other
const index=()=>{if(cuts.length)return;let o=0;for(let i=0;i<CUT.length;i+=2){const n=parseInt(CUT.slice(i,i+2),36);cuts.push([o,n]);o+=n}NAMES.split(' ').forEach((n,i)=>names.set(n,i))};
// the lines are fetched once; the names of a race only when they are needed, if the server can send a part of a file
const URLV=()=>new URL('../a/voice.mp3',import.meta.url),NAMED=new Map;
const part=(a,b)=>fetch(URLV(),{headers:{Range:`bytes=${a}-${b-1}`}}).catch(()=>({})).then(r=>r.ok?r:fetch(URLV())).then(async r=>{if(!r.ok)throw 0;const d=await r.arrayBuffer();return{all:d.byteLength>b-a+9,d}});
const fetchVoice=()=>DATA||(index(),DATA=globalThis.document?part(0,cuts[P.length][0]*72).catch(()=>{DATA=null;return null}):Promise.resolve(null));
const bytes=async i=>{const q=await DATA,[o,n]=cuts[i],a=o*72,b=(o+n)*72;if(!q)throw 0;if(q.all||i<P.length)return q.d.slice(a,b);const g=(i-P.length)/3|0,f=P.length+g*3,s=cuts[f][0]*72,e=(cuts[f+2][0]+cuts[f+2][1])*72;if(!NAMED.has(g))NAMED.set(g,part(s,e).then(x=>x.all?(DATA=Promise.resolve(x),x.d.slice(s,e)):x.d).catch(()=>{NAMED.delete(g);throw 0}));const d=await NAMED.get(g);return d.slice(a-s,b-s)};
class Recorded{constructor(s){this.s=s;this.buf=new Map;this.on=[];this.data=null;fetchVoice().then(d=>this.data=d)}
  get ready(){return!!this.data}
  knows(n){index();return names.has(n)}
  clip(b){return b.name?names.has(b.name)?P.length+names.get(b.name)*3+(b.hot?0:b.end?2:1):-1:b.id}
  async load(i){let b=this.buf.get(i);if(b)return b;b=await this.s.ctx.decodeAudioData(await bytes(i));if(this.buf.size>260)this.buf.delete(this.buf.keys().next().value);this.buf.set(i,b);return b}
  prepare(L){if(!this.data||!this.s.ctx)return false;let w=0;for(const n of L){const g=names.get(n);if(g!==undefined)setTimeout(()=>{for(const q of[0,1,2])this.load(P.length+g*3+q).catch(()=>{})},60*w++)}return true}
  play(lines){if(!this.data||!this.s.ctx)return 0;const seq=[];let len=0;for(const l of lines){if(seq.length)len+=.22;l.bits.forEach((b,i)=>{const k=this.clip(b);if(k<0)return;const d=cuts[k][1]*FR-.075;seq.push([k,len,d,l.who]);len+=d+(b.hot?.02:.045)})}if(!seq.length||lines.some(l=>l.bits.some(b=>b.name&&!names.has(b.name))))return 0;
    const me=this.me={},s=this.s,c=s.ctx;Promise.all(seq.map(q=>this.load(q[0]))).then(B=>{if(this.me!==me||!s.on)return;const t=c.currentTime+.03,g=c.createGain();g.gain.value=.72;g.connect(s.vbus);this.g=g;this.on=B.map((b,i)=>{const n=c.createBufferSource(),[,at,d]=seq[i];n.buffer=b;n.connect(g);n.start(t+at,LAG,d+.03);return n});s._duck(t,len)}).catch(()=>{});return len+.1}
  stop(){this.me=null;const c=this.s.ctx;if(!this.on.length||!c)return;const t=c.currentTime;this.g.gain.setTargetAtTime(0,t,.02);for(const n of this.on)try{n.stop(t+.12)}catch{}this.on=[];this.s._duck(t,0)}}
class Browser{constructor(s){this.s=s;this.ready=!!globalThis.speechSynthesis}
  knows(){return true}
  play(lines){const S=globalThis.speechSynthesis;if(!S)return 0;const L=S.getVoices().filter(v=>/^en/i.test(v.lang)),gb=L.filter(v=>/gb/i.test(v.lang));let n=0;for(const l of lines){const u=new SpeechSynthesisUtterance(textOf(l)),v=(l.who==='lead'?gb[0]:gb[1]||L[1])||L[0];if(v)u.voice=v;u.rate=l.bits.some(b=>b.hot)?1.25:1.08;u.pitch=l.who==='lead'?1:1.15;u.volume=cl(.85*(this.s.vol??1),0,1);S.speak(u);n+=textOf(l).length}const d=n*.062+.3;this.s._duck(this.s.ctx.currentTime,d);return d}
  stop(){try{globalThis.speechSynthesis?.cancel()}catch{}if(this.s.ctx)this.s._duck(this.s.ctx.currentTime,0)}}
export const VOICES={recorded:s=>new Recorded(s),browser:s=>new Browser(s)};

// for the speed page: does the voice arrive, in parts or whole, and can this browser read a name from it
export const probe=async()=>{const t=performance.now(),q=await fetchVoice();if(!q)return'voice: no file';const a=Math.round(performance.now()-t),c=new OfflineAudioContext(1,48000,48000),b=await c.decodeAudioData(await bytes(P.length+300)),z=await DATA,d=b.getChannelData(0);let p=0;for(const v of d)p=Math.max(p,Math.abs(v));return`voice: ${z.all?'whole file':'in parts'} ${z.d.byteLength>>10} KB in ${a} ms, a name ${b.duration.toFixed(2)} s, loudest ${p.toFixed(2)}`};

// ---- what the commentators know: about one driver, and about two
export const factsOf=(c,race,k)=>{const u=k.drv.uid,s=race.session;if(!c||!u||!s||!s.league)return[];const o=[];let R,a,now=[],d;try{R=c.resume(u);d=c.wc?.S?.d?.[u];a=c.E?.[u];if(d&&!a)now=(d.p||[]).filter(p=>p>0).slice().reverse().map(pos=>({pos}));else now=c.history(u).rounds}catch{return o}if(!R)return o;
  const past=R.rows.filter(r=>!r.now),wins=now.filter(r=>r.pos===1).length,run=(()=>{let n=0;for(const r of now){if(r.pos!==1)break;n++}return n})();
  if(s.round>2){const T=s.tags?.map(t=>parseInt(t)||0),i=s.entries.findIndex(e=>e.uid===u);if(T&&i>=0&&T[i]>0&&T[i]>=Math.max(...T))o.push('h_leadpts')}
  if(run>1)o.push('h_streak2');else if(run===1)o.push('h_won');if(past[0]?.champion)o.push('h_champ');if(now.some(r=>r.place&&r.place===s.place&&r.pos===1))o.push('h_here');if(R.rookie&&R.total>1)o.push('h_rookie');
  if(now.length>3&&!now.some(r=>r.pos<=3))o.push('h_dry');if(now.length>2&&!wins&&now.filter(r=>r.pos<=3).length>1)o.push('h_near');
  if(k.drv.mine||c.ag?.has?.(u))o.push('h_mine');if((a?.driver?.potential||d?.pot||0)>=88&&(k.drv.age||99)<21)o.push('h_talent');if(a?.program!=null)o.push('h_junior');
  const I=c.wc?.inside?.(u);if(I?.warn>1)o.push('h_last');else if(I?.warn)o.push('h_warned');if(I?.one==='me')o.push('h_one');else if(I?.one)o.push('h_two');if(I?.trust>80)o.push('h_loved');
  const ages=s.entries.map(e=>e.age||0).sort((x,y)=>x-y),age=k.drv.age;if(age&&age>=ages[ages.length-1]&&age>ages[ages.length>>1]+2)o.push('h_old');if(age&&age<=ages[0]&&age<ages[ages.length>>1]-1)o.push('h_young');
  if(race.wet>.3&&(k.drv.stats?.wet||0)>=88)o.push('h_wet');if(!past[0]?.champion&&past.some(r=>r.champion))o.push('h_title');if(R.here>3)o.push('h_years');if(globalThis.VKR_CAR&&past.some(r=>r.kind==='kart'&&!r.away&&r.pos&&r.pos<6))o.push('h_kart');
  for(const[q,f]of[['overtaking','h_pass'],['defending','h_def'],['tyres','h_tyre']]){const v=k.drv.stats?.[q]||0;if(v>=70&&s.entries.filter(e=>(e.stats?.[q]||0)>=v).length<3)o.push(f)}
  o.noWin=!wins&&!past.some(x=>x.wins&&x.at===R.rows[0].at);return o};
export const betweenOf=(c,a,b)=>{const u=a.drv.uid,w=b.drv.uid;if(a.drv.team?.name&&a.drv.team.name===b.drv.team?.name&&globalThis.VKR_CAR){const i=c?.wc?.inside?.(u);return i?.sour?'m_order':i?.one?'m_one':'m_mates'}if(!c||!u||!w)return null;
  const k=u<w?u+'|'+w:w+'|'+u,r=c.R?.get?.(k),q=c.wc?.S?.rl?.[k];if(!r&&!q)return null;const H=q?q[5]:r.hist||[],heat=q?q[0]:r.heat||0,has=k=>H.find(h=>h[3]===k);
  for(const k of['gone','title','win','swaps','hits'])if(has(k))return'm_'+k;if(heat>=35)return'm_rival';if(has('reunion')&&globalThis.VKR_CAR)return'm_reunion';return has('clean')?'m_clean':null};

// ---- director
const SPAN={start:1.6,turn1:3,in:5,out:5,pass:6,lead:6,win:6,safety:9,retire:9,retirelead:9,last:5,spin:5,contact:4};
export class Director{constructor(sound,o={}){this.s=sound;this.o=o;this.kind={voice:'recorded',writer:'book'};this.write=WRITERS.book();this.voice=null;this.race=null}
  set(what,k){this.kind[what]=k;if(what==='writer')this.write=(WRITERS[k]||WRITERS.book)();else{this.pre=false;this.voice?.stop();this.voice=k==='off'?null:(VOICES[k]||VOICES.recorded)(this.s)}}
  warm(){if(!this.off&&!this.voice)setTimeout(()=>{if(!this.off&&!this.voice)this.set('voice',this.kind.voice)},2500)}
  get off(){return this.kind.voice==='off'}
  quiet(){this.voice?.stop();this.q=[];this.busy=0;this.sc=0}
  reset(race){this.quiet();this.race=race;this.K=new Map(race.karts.map(k=>[k.id,k]));this.i=race.t>1?race.events.length:0;this.t=0;this.free=0;this.said={};this.pairs=new Map;this.told=new Set;this.st=race.state;this.top=null;this.b=new Map;this.sec=0;this.lap=0;this.last=0;this.p0=new Map(race.karts.map(k=>[k.id,k.race.gridPos||k.pos]));this.changes=[];this.sf=false;this.fin=0;this.pre=false;this.won=null;this.rn=undefined;this.hello=false;{const c=this.o.career?.();this.own=new Set(race.karts.filter(k=>c?.ag?.has?.(k.drv.uid)).map(k=>k.id))}this.n=0;this.log=this.o.log?[]:null}
  // offer a moment: key in the book, drivers, importance, seconds it stays worth saying, what the second voice may add
  say(key,who,score,o={}){if(!this.write.has(key))return;this.q.push({key,who,score,till:this.t+(o.span||SPAN[key]||7),more:o.more||null,at:this.t+(o.wait||0),solo:o.solo})}
  cool(k,s){const a=this.said[k];if(a!==undefined&&this.t-a<s)return false;this.said[k]=this.t;return true}
  fact(k,plus=[]){if(!k)return null;const F=factsOf(this.o.career?.(),this.race,k);for(const f of[...plus.filter(x=>x!=='h_first'||F.noWin),...F]){const key=f==='h_streak2'?'h_streak':f;if(this.told.has(k.id+f)||!B[key]||this.t-(this.said['f_'+key]??-999)<300)continue;if(f==='h_streak2'&&!plus.includes('won'))continue;return{key,tag:k.id+f,f:'f_'+key}}return null}
  between(a,b){const m=betweenOf(this.o.career?.(),a,b);if(!m)return null;const tag=m+[a.id,b.id].sort();return this.told.has(tag)?null:{key:m,tag}}
  weight(k){const f=this.o.focus?.();return Math.max(0,26-k.pos*2.2)+(f===k.id?16:0)+(this.own.has(k.id)?14:0)}
  update(race,dt,o={}){if(!(dt>0)){if(this.busy&&++this.stop>3)this.quiet();return}this.stop=0;if(this.off||race.announce===false||race.qs||race.seat||race.session?.fk||/quali|test|practice/.test(race.kind||''))return;if(!this.voice)this.set('voice',this.kind.voice);if(race!==this.race)this.reset(race);this.t+=dt;if((o.speed||1)>1.5&&race.state==='race'){this.i=race.events.length;this.q=[];return}
    this.hear(race);this.sec-=dt;if(this.sec<=0){this.sec=.5;this.watch(race)}if(!this.pre&&(!this.voice.prepare||this.voice.prepare(race.karts.map(k=>k.drv.last))))this.pre=true;this.speak()}
  hear(r){const E=r.events,K=this.K;if(r.state!==this.st){if(this.st==='grid'||this.st==='roll'||this.st==='form')if(r.state==='race'){this.go=this.t;this.q=[];this.say('start',{},100);if(r.karts.length>9)this.say('turn1',{},62,{wait:3,span:7})}this.st=r.state}
    for(;this.i<E.length;this.i++){const e=E[this.i],a=K.get(e.id),b=K.get(e.other),x={a:a&&a.drv.last,b:b&&b.drv.last},w=a?this.weight(a):0;
      switch(e.type){
      case'overtake':{if(!a||!b||r.state!=='race')break;this.changes.push([this.t,a.id,b.id]);const early=this.t-(this.go??-99)<22;if(b.give===a.id)break;if(a.pos===1){this.say(early?'steal':'lead',x,early?93:96,{more:this.between(a,b)||1});break}if(early){if(a.pos<4&&w>10)this.say('pass',x,38+w*.3,{solo:true,span:3});break}
        if(b.out||b.spin||b.stop||a.stop)break;const back=this.changes.some(c=>c[1]===b.id&&c[2]===a.id&&this.t-c[0]<25),key=back?'back':a.pos===3?'podium':e.mistake?'gift':e.forceful?'force':this.how(a,b);
        this.say(key,x,(a.pos===3?64:40)+w+(back?8:0),{more:back?null:this.between(a,b)||(w>12?1:null)});break}
      case'order':if(a&&b)this.say(e.kind==='swap'?'tmorder':'orderhold',x,66+w*.3,{wait:1.5,span:12});break;
      case'orderback':if(a&&b&&!e.yes)this.say(e.kind==='swap'?'orderno':'orderbroke',x,74+w*.3,{wait:3,span:12});break;
      case'gaveway':if(a&&b)this.say('orderok',x,70+w*.3,{span:9});break;
      case'contact':if(b&&e.force>2.6&&w+this.weight(b)>12&&this.cool('hit'+Math.min(e.id,e.other),20))this.say('contact',x,46+w*.6,{more:this.between(a,b)});break;
      case'spin':this.say('spin',x,52+w);break;
      case'off':if(w>6&&this.cool('off'+e.id,40))this.say('off',x,30+w*.8);break;
      case'lockup':if(w>12&&this.cool('lock',90))this.say('lockup',x,22+w*.5);break;
      case'retire':this.say(a&&this.top===a.id?'retirelead':'retire',x,a&&this.top===a.id?97:68+w*.6,{wait:.8});break;
      case'puncture':this.say('puncture',x,56+w);break;
      case'damage':if((e.level||0)>1&&(e.part==='nose'||e.part==='wing')&&w>8&&this.cool('dmg'+e.id,120))this.say('damage',x,34+w*.6);break;
      case'yellow':if(!e.debris&&this.cool('yel',45))this.say('yellow',{},58,{wait:1.6,span:8});break;
      case'clear':if(!r.zones?.length&&this.said.yel!==undefined&&this.cool('clr',60))this.say('clear',{},34);break;
      case'safetyon':this.say('safety',{},97);this.sf=true;this.said.safe=this.t;break;
      case'safetyin':this.say('safetyin',{},80,{span:12});break;
      case'restart':this.say('restart',{},95,{span:3});this.sf=false;break;
      case'fastest':if(a&&a.lap>3&&this.cool('fl',110))this.say('fastest',x,36+w*.4,{more:1});break;
      case'pitin':if(w>4&&this.cool('pit',14))this.say('pitin',x,34+w*.7);break;
      case'pitstop':if(e.slow&&w>3)this.say('pitslow',x,42+w*.6);else if(e.time<2.6&&w>12)this.say('pitfast',x,30+w*.4);break;
      case'penalty':if(a&&r.state==='race')this.say('penalty',x,46+w*.5,{span:14});break;
      case'jump':this.say('jump',x,40+w*.4,{span:25,wait:9});break;
      case'limits':if(e.count===3&&w>8)this.say('limits',x,24+w*.5);break;
      case'finish':if(e.pos===1&&!this.won){this.won=a;const B2=r.order[1],gap=B2&&!B2.fin?(a.b.dist-B2.b.dist)/Math.max(20,B2.b.vf||20):9,g=this.p0.get(a.id)||1,plus=['h_first','won'];
          const m=gap<.7?{key:'winclose'}:g>=9?{key:'wincharge'}:this.fact(a,plus)||{key:'wincolor'};this.q=[];this.say('win',x,100,{more:m})}break;
      }}}
  // inside or outside: which side of the other car, and which way the next corner goes
  how(a,b){const T=this.o.track?.();if(!T||!T.K&&!T.turn)return'pass';const s=a.b.dist,c=T.turn?T.turn(s):0;if(!c)return'pass';return(a.b.d-b.b.d)*c>.4?'in':(a.b.d-b.b.d)*c<-.4?'out':'pass'}
  watch(r){const O=r.order,go=this.go;if(r.state==='done'&&this.won&&!this.fin&&O.length>2){this.fin=1;return}
    if(this.won&&!this.fin&&O[2]?.fin){this.fin=1;this.say('second',{a:O[1].drv.last,b:O[2].drv.last},70,{span:20});return}
    if(go===undefined||r.state!=='race'){if(!this.hello&&this.t>1.2&&this.voice?.ready!==false){this.hello=true;const c=globalThis.VKR_CLASS;this.say(globalThis.VKR_CAR?'hello_'+(c||'nat'):'hello_kart',{},60,{span:20});const a=O[0],b=O[1];if(a&&b&&this.t<60)this.say('pole',{a:a.drv.last,b:b.drv.last},50,{wait:7,span:40,more:1});if(r.lap0||r.state==='form')this.say('form',{},44,{wait:16,span:40});this.say('grid',{},30,{wait:26,span:60})}return}
    const T=this.t-go,lead=O.find(k=>!k.out&&!k.fin),left=r.laps-(lead?lead.lap:0)+1;if(!lead)return;
    if(this.top===null&&T>11){const g=this.p0.get(lead.id);this.top=lead.id;if(g===1)this.say('lead1',{a:lead.drv.last},70,{more:1})}else if(this.top!==null)this.top=lead.id;
    if(lead.lap!==this.lap){this.lap=lead.lap;const x={a:lead.drv.last};if(r.laps>3&&left===1)this.say('last',x,90,{span:10});else if(left===2&&r.laps>6)this.say('togo2',{},52);else if(left===3&&r.laps>8)this.say('togo3',{},54);else if(left===5&&r.laps>11)this.say('togo5',{},56);else if(left===10&&r.laps>24)this.say('togo10',{},50);else if(r.laps>11&&lead.lap===(r.laps>>1)+1)this.say('half',{},46,{span:15})}
    if(T<25)return;
    // fights: two cars that have been within a second for a while
    for(let i=1;i<(this.sf?0:Math.min(O.length,16));i++){const a=O[i-1],b=O[i],id=a.id+'-'+b.id;if(a.out||b.out||a.stop||b.stop||b.fin)continue;const g=(a.b.dist-b.b.dist)/Math.max(18,b.b.vf||18);let n=this.b.get(id)||0;n=g<.95?n+.5:Math.max(0,n-1);this.b.set(id,n);
      if(n>7&&this.t>this.free-1&&this.cool('fight'+id,150)){const x={a:a.drv.last,b:b.drv.last};if(!this.cool('fights',i===1?16:28)){delete this.said['fight'+id];continue}this.say(i===1?'battlelead':'battle',x,(i===1?48:30)+this.weight(a)*.7,{more:this.between(a,b)||1,span:5})}}
    if(this.t<this.free+4.5)return;   // nobody has spoken for a while
    const live=O.filter(k=>!k.out&&!k.fin),two=live[1],gap=two?(lead.b.dist-two.b.dist)/Math.max(18,two.b.vf||18):0,x=k=>({a:k.drv.last}),s=r.session||{},C=[];if(this.sf&&this.t-(this.said.behind??-999)>55&&this.t-(this.said.safe??-999)>20)C.push(['behind',{},40,'',null,'behind']);
    const up=live.map(k=>[(this.p0.get(k.id)||k.pos)-k.pos,k]).sort((p,q)=>q[0]-p[0]);
    if(!this.sf&&up[0]&&up[0][0]>=6&&!this.told.has('ch'+up[0][1].id))C.push(['charge',x(up[0][1]),26,'ch'+up[0][1].id,1]);const dn=up.at(-1);if(!this.sf&&dn&&dn[0]<=-7&&!this.told.has('sl'+dn[1].id))C.push(['slide',x(dn[1]),18,'sl'+dn[1].id]);
    if(!this.sf&&gap>4&&this.t-(this.said.gap??-999)>260)C.push(['gap',x(lead),22,'',1,'gap']);
    if(live[2]&&this.t-(this.said.order??-60)>230)C.push(['order',{a:lead.drv.last,b:two.drv.last,c:live[2].drv.last},21,'',null,'order']);
    if(r.wet>.3&&!this.told.has('rain'))C.push(['rain',{},24,'rain']);if(globalThis.VKR_CAR&&r.laps>11&&lead.lap>r.laps*.6&&!this.told.has('tyre')&&!(r.wet>.3))C.push(['tyres',{},23,'tyre']);
    const rounds=this.rounds();if(s.league&&rounds&&s.round>=rounds&&!this.told.has('final'))C.push(['p_final',{},20,'final']);else if(s.league&&s.round===2&&!this.told.has('early'))C.push(['p_early',{},12,'early']);
    const pts=s.tags?.map(t=>parseInt(t)||0).sort((p,q)=>q-p);if(rounds&&s.round>rounds*.6&&pts?.[1]>0&&pts[0]-pts[1]<=pts[0]*.08&&!this.told.has('title'))C.push(['p_title',{},21,'title']);
    let n=0,run=null;for(let i=1;i<live.length;i++){const g=(live[i-1].b.dist-live[i].b.dist)/Math.max(18,live[i].b.vf||18);if(g<1.1){n++;if(n>=4&&!run)run=live[i-n]}else n=0}if(!this.sf&&run&&run.pos>1&&this.t-(this.said.train??-999)>200)C.push(['train',x(run),20,'',null,'train']);
    const f=this.K.get(this.o.focus?.()),m=f&&!f.out&&!f.fin&&this.fact(f);if(m&&this.t-(this.said.face??-999)>45)C.push(['order1',f,19,'',m,'face']);
    C.sort((p,q)=>q[2]-p[2]);const c=C[0];if(!c)return;if(c[3])this.told.add(c[3]);if(c[5])this.said[c[5]]=this.t;if(c[0]==='order1'){this.q.push({key:null,name:f.drv.last,who:{a:f.drv.last},score:19,till:this.t+4,at:this.t,more:m});return}this.say(c[0],c[1],c[2],{more:c[4]||null})}
  rounds(){const c=this.o.career?.(),s=this.race.session;if(this.rn===undefined)this.rn=c&&s?.league?10:0;return this.rn}
  speak(){const t=this.t;if(!this.q.length)return;this.q=this.q.filter(m=>m.till+(m.at>t?9:0)>t);const now=this.q.filter(m=>m.at<=t);if(!now.length)return;let m=now[0];for(const x of now)if(x.score>m.score)m=x;
    if(t<this.busy){if(!(m.score>=86&&this.sc<80))return;this.voice?.stop()}else if(t<this.free+(m.score>55?.1:m.score>35?1.1:2.6))return;
    this.q=this.q.filter(x=>x!==m&&!(x.score<45&&m.score>60));const kart=!globalThis.VKR_CAR;let L=m.key?this.write.compose(m.key,m.who,{kart,solo:m.solo||!!m.more&&!['win'].includes(m.key)&&m.score<100}):[];if(!L&&m.more)L=this.write.compose(m.key,m.who,{kart});if(!L)return;
    if(m.more===1){const n=L.flatMap(l=>l.bits).filter(b=>b.name).at(-1)?.name;m.more=n&&!L.some(l=>l.who==='color')&&this.write.r()<.75?this.fact([...this.K.values()].find(k=>k.drv.last===n)):null}
    if(m.more&&!L.some(l=>l.who==='color')){const c=this.write.compose(m.more.key,m.who,{kart});if(c){if(!m.key)L=[{who:'lead',bits:[{name:m.name,hot:false,end:true}]}];L=L.concat(c);if(m.more.tag)this.told.add(m.more.tag);if(m.more.f)this.said[m.more.f]=this.t}}
    if(!L.length)return;const d=this.voice?.play(L)||0;if(!d)return;this.n++;this.busy=t+d;this.free=this.busy;this.sc=m.score;this.log?.push([+this.race.t.toFixed(1),m.key,L.map(l=>(l.who==='color'?'>> ':'')+textOf(l)).join(' ')])}
}
