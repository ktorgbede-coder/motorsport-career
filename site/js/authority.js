// The World Circuit Racing Authority (WCRA) and the car classes above karting. Pure data and logic: no DOM, runs in node, same seed gives the same world.
// Cars are simulated season by season. The normal road takes every class in turn; only an appeal that the council grants can shorten it, and that is meant to be rare.
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(x,a,b)=>x<a?a:x>b?b:x,mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,sum=a=>a.reduce((x,y)=>x+y,0),r1=x=>Math.round(x*10)/10,bell=R=>(R()+R()+R()+R()-2)*1.72;
export const RACES=10;
// lp: licence points for the places in the championship. needs: age, licence points over three seasons, seasons in cars
export const CLASSES=[
 {key:'nat',name:'National cars',size:28,groups:['Halvern National Cars','Corrada National Cars','Sundra Bay National Cars'],age:15,need:0,cars:0,lp:[12,10,7,5,3,2,1],sk:70,pay:150,text:'Five races on a lower licence and a car test'},
 {key:'reg',name:'Regional cars',size:28,groups:['Continental Regional Series','Pacific Regional Series'],age:16,need:0,cars:1,lp:[20,16,12,9,6,4,3,2,1],sk:76,pay:250,text:'One season in cars'},
 {key:'pro',name:'GP Prospect',size:28,groups:['GP Prospect'],age:16,need:0,cars:1,lp:[30,25,20,15,12,9,7,5,3,2],sk:81,pay:500,text:'One season in cars'},
 {key:'cha',name:'GP Challenger',size:22,groups:['GP Challenger'],age:17,need:14,cars:2,lp:[40,40,30,24,18,12,8,6,4,3],sk:85,pay:1100,text:'14 licence points and two seasons in cars'},
 {key:'gp',name:'Grand Prix',size:20,groups:['Grand Prix World Championship'],age:18,need:40,cars:2,lp:[],sk:90,pay:6000,text:'40 licence points, two seasons in cars and a theory test'}];
const AT=Object.fromEntries(CLASSES.map((c,i)=>[c.key,i])),PTS=[25,18,15,12,10,8,6,4,2,1];
// Grand Prix teams. The first eight belong to a junior program (same order as PROGRAMS in career.js), the ninth program only has a GP Challenger team
export const GPTEAMS=['Aurelio Corse','Norvane','Kronberg','Meridian','Castellane','Highmoor','Tessara','Akagane','Varnholt','Solenti'];
const SMALL=['Ardenne Motorsport','Prima Linea','Hexagon Racing','Van Marle','Carrera Norte','Kestrel Grand Prix','Tricolore','Blackfen','Rhine Engineering','Silverline','Ostara Racing','Campo Verde','Aldergate','Fjord Racing'];
const PLACES=['Montefiore','Auerwald','Kingsmere','Port Selene','Lac Vernier','Sakurano','Serra Alta','Red Mesa','Castelnuovo','Dunmarrow','Ostermoor','Harbour Point'];
export const placeOf=t=>PLACES[+t.slice(1)]||t;
export const COUNCIL=[0,3,6,9]; // the council meets before these rounds (0-based)
export const WEIGHT={results:40,test:20,clean:20,mature:20};
const OUT={granted:'Granted',practice:'Practice sessions only',deferred:'Deferred',refused:'Refused'};
const WHAT={age:'for a Grand Prix licence at 17',cha:'to skip GP Prospect',pro:'to skip Regional cars'};

export class Authority{
  constructor(c,person){this.c=c;this.person=person}
  get S(){return this.c.S.wc}
  // the first time a save meets the car world: full grids of the right age for every class
  make(){const S=this.c.S;if(S.wc)return S.wc;const W=S.wc={v:1,seq:0,s:S.season,r:0,d:{},ap:[],rule:[],champ:[]};this.names=null;
    CLASSES.forEach((k,i)=>{for(let g=0;g<k.groups.length;g++)for(let j=0;j<k.size;j++){const d=this.spawn(k.key,g);if(k.key==='gp')d.t=j>>1}});for(let r=0;r<S.round;r++)this.round();return W}
  used(){if(!this.names){this.names=new Set(Object.values(this.c.D).map(d=>d.first+' '+d.last));for(const u in this.S.d)this.names.add(this.S.d[u].f+' '+this.S.d[u].l)}return this.names}
  spawn(key,g,young){const W=this.S,id='w'+W.seq++,R=rng(hash(`${this.c.S.seed}/wc/${id}`)),k=CLASSES[AT[key]],p=this.person(id,this.used()),i=AT[key],age=key==='gp'?young?19+Math.floor(R()*7):20+Math.floor(R()*R()*18):k.age+Math.floor(R()*(young?2:4)),sk=k.sk+bell(R)*(key==='gp'?3:3.6),po=Math.min(99,sk+(key==='gp'?2+R()*3:3+R()*(24-age>4?11:6)));
    return W.d[id]=this.join({f:p.first,l:p.last,n:p.nation,a:age,sk:r1(sk),po:r1(po),pr:null,cs:i,lp:[0,i>=3?16:0,i>=4?40:0],cl:r1(.35+R()*.6),mt:r1(.3+R()*.6),h:[],o:null},key,g)}
  join(d,key,g){d.k=key;d.g=g;d.y=0;d.t=key==='gp'?d.t:null;d.p=[];return d}
  // the grid of a class: [id, record]
  field(key,g=0){return Object.entries(this.S.d).filter(([,d])=>d.k===key&&d.g===g)}
  car(d){return d.k==='gp'?mod(hash(`${this.c.S.seed}/car/${d.t}/${Math.floor((this.S.s+d.t)/3)}`),1000)/1000:mod(hash(`${this.S.s}/${d.k}/${d.f}${d.l}/car`),1000)/1000}
  // one race weekend for every class
  round(){const W=this.S;if(!W||W.r>=RACES)return;for(const k of CLASSES)k.groups.forEach((_,g)=>{const R=rng(hash(`${this.c.S.seed}/${W.s}/${W.r}/${k.key}${g}`)),F=this.field(k.key,g),x=F.map(([id,d])=>[id,d,d.sk+(this.car(d)-.5)*(k.key==='gp'?9:4)+bell(R)*3.3-(R()<.05?25:0)+this.own(id)]).sort((a,b)=>b[2]-a[2]);x.forEach(([,d],i)=>d.p.push(i+1))});W.r++}
  // what the agency's work with a driver is worth on track
  own(id){const f=this.c.ag?.live(id),v=f?Object.values(f.s):[];return f?(v.length?sum(v)/10:0)+f.m*.07+f.k*2.5:0}
  points(d){return sum(d.p.map(p=>PTS[p-1]||0))}
  table(key,g=0){return this.field(key,g).map(([id,d])=>({id,d,pts:this.points(d),best:Math.min(99,...d.p),wins:d.p.filter(p=>p===1).length})).sort((a,b)=>b.pts-a.pts||a.best-b.best||b.d.sk-a.d.sk)}
  rank(id){const d=this.S.d[id];return this.table(d.k,d.g).findIndex(x=>x.id===id)+1}
  licence(d,age=d.a){const lp=sum(d.lp);let top=null;for(const k of CLASSES)if(age>=k.age&&lp>=k.need&&d.cs>=k.cars)top=k;return{points:lp,top}}
  team(d){return d.k==='gp'?GPTEAMS[d.t]:d.k==='cha'&&d.pr===8?'Ostara Racing':SMALL[hash(d.f+d.l+d.k)%SMALL.length]}
  // ---- appeals: filed after round 7 for a seat in the next season, heard by the council before round 10
  score(id,d,kind){const T=this.table(d.k,d.g),i=T.findIndex(x=>x.id===id),lead=i?0:cl((T[0].pts-T[1].pts)/70,0,1),tgt=kind==='age'?CLASSES[4]:CLASSES[AT[kind]];return{results:Math.round(40*cl((i===0?.74:i===1?.6:i===2?.5:.3)+lead*.26,0,1)),test:Math.round(20*cl((d.sk-(tgt.sk-(kind==='age'?20:7)))/(kind==='age'?12:9),0,1)),clean:Math.round(20*d.cl),mature:Math.round(20*cl(d.mt+(d.a-15)*.05,0,1))}}
  file(){const W=this.S,out=[];W.ap=[];if(!W)return;for(let p=0;p<9;p++){const C=Object.entries(W.d).filter(([,d])=>d.pr===p).map(([id,d])=>{const n=d.a+1,rk=this.rank(id);let kind=null;if(p<8&&n===17&&['reg','pro','cha'].includes(d.k)&&rk<=5&&d.sk>=77)kind='age';else if(d.k==='reg'&&n>=17&&rk<=3&&d.sk>=79)kind='cha';else if(d.k==='nat'&&n===16&&rk<=3&&d.sk>=73)kind='pro';return kind&&{id,p,kind,sk:d.sk-CLASSES[AT[d.k]].sk}}).filter(Boolean).sort((a,b)=>b.sk-a.sk||(a.id<b.id?-1:1));if(C[0])out.push(C[0])}
    W.ap=out.sort((a,b)=>b.sk-a.sk).slice(0,3).map(({id,p,kind})=>({id,p,kind,add:0,s:W.s}));return W.ap}
  // the council rules on what has been filed. Rulings are published with the four marks and a reason
  council(){const W=this.S;if(!W)return[];const out=[];for(const a of W.ap){const d=W.d[a.id];if(!d||a.done)continue;a.done=true;const s=this.score(a.id,d,a.kind),t=Math.min(100,sum(Object.values(s))+a.add),bar=76,res=t>=bar?'granted':t>=bar-5&&a.kind==='age'?'practice':t>=bar-8?'deferred':'refused',low=Object.keys(s).sort((x,y)=>s[x]/WEIGHT[x]-s[y]/WEIGHT[y])[0],hi=Object.keys(s).sort((x,y)=>s[y]/WEIGHT[y]-s[x]/WEIGHT[x])[0];
      const N={results:'the results',test:'the 300 km test',clean:'the driving record',mature:'maturity'},why=res==='granted'?`The council was convinced by ${N[hi]}. The licence is on probation for twelve months.`:res==='practice'?`Strong on ${N[hi]}, but ${N[low]} did not convince. The driver may take part in practice sessions.`:res==='deferred'?`The council wants to see more. It is not yet satisfied with ${N[low]}.`:`Not enough on ${N[low]}. The normal road is open to the driver.`;
      const x={s:W.s,id:a.id,name:d.f+' '+d.l,age:d.a,p:a.p,kind:a.kind,cls:d.k,res,marks:s,add:a.add,total:t,why};W.rule.push(x);if(W.rule.length>40)W.rule.shift();d.ok=res==='granted'?a.kind:null;if(res==='practice')d.lp[0]+=4;out.push(x);if(this.c.ag?.has(a.id)){const m=this.c.ag.S.m[a.id];this.c.ag.write(a.id,`The council ruled on the appeal ${WHAT[a.kind]}: ${OUT[res].toLowerCase()}. ${why}`,res==='granted'?'good':res==='refused'?'bad':'plain');m.mo=cl(m.mo+(res==='granted'?12:res==='refused'?-9:-2),0,100);if(res==='refused')m.tr=cl(m.tr-4,0,100)}}
    W.ap=W.ap.filter(a=>!a.done);return out}
  // ---- end of the season. come: drivers who leave karting for cars [{uid,first,last,nation,age,sk,po,pr,cl}]
  turn(come=[]){const W=this.S;if(!W)return;while(W.r<RACES)this.round();this.council();const s0=this.c.S.seed+'/'+W.s+'/turn',R=rng(hash(s0)),D=W.d,line={s:W.s,w:{}};for(const id in D){const m=this.c.ag?.S?.m[id],d=D[id];if(m?.st){const v=sum(Object.values(m.g))/11;d.sk=r1(d.sk+v);d.po=r1(Math.min(99,d.po+v*.6))}}
    for(const k of CLASSES)k.groups.forEach((n,g)=>{const T=this.table(k.key,g);line.w[n]=T[0].id&&T[0].d.f+' '+T[0].d.l;T.forEach((x,i)=>{const d=x.d;d.q=i+1;d.lp=[k.lp[i]||0,d.lp[0],d.lp[1]];d.h.push([W.s,k.key,i+1]);if(d.h.length>9)d.h.shift()})});W.champ.push(line);if(W.champ.length>20)W.champ.shift();
    for(const id in D){const d=D[id];d.a++;d.cs++;d.y++;d.sk=r1(d.a<=20?d.sk+(d.po-d.sk)*(.22+R()*.12):d.a<=27?d.sk+(d.po-d.sk)*.14:d.a>33?d.sk-.5-R():d.sk);d.p=[]}
    const out=id=>{delete D[id]},own=id=>!!this.c.ag?.has(id),of=key=>Object.entries(D).filter(([,d])=>d.k===key),go=(id,key,g=0,t=null)=>{const d=D[id];this.join(d,key,g);d.t=t;d.ok=null;d.new=W.s+1};
    // Grand Prix: who stops, who loses the seat, who comes in. A program looks at its own drivers first
    const open=[];for(let t=0;t<10;t++){const F=of('gp').filter(([,d])=>d.t===t),A=Object.entries(D).find(([,d])=>d.ok==='age'&&d.pr===t);F.sort((a,b)=>b[1].q-a[1].q);let n=0;for(const[id,d]of F)if(d.a>=38||d.a>33&&d.q>9&&R()<.45||d.y>=2&&d.q>15&&R()<.5&&!own(id)){out(id);n++}if(A){if(!n&&F[0]){out(F[0][0]);n++}go(A[0],'gp',0,t);n--}for(let i=F.length;i<2;i++)n++;for(;n>0;n--)open.push(t)}
    for(const t of open){const C=of('cha').filter(([,d])=>d.a>=18&&sum(d.lp)>=40&&d.cs>=2).sort((a,b)=>val(b[1],t)-val(a[1],t))[0];if(C&&C[1].q<=9)go(C[0],'gp',0,t);else{const d=this.spawn('gp',0,true);d.t=t}}
    // below: up strictly one class at a time, unless the council said otherwise
    for(const key of['cha','pro','reg']){const k=CLASSES[AT[key]],from=CLASSES[AT[key]-1];for(const[id,d]of of(key)){if(d.new===W.s+1)continue;if(d.y>=(key==='cha'?4:3)||d.a>(key==='cha'?25:22)||d.q>k.size*.75&&R()<.45)own(id)&&d.y<4?0:out(id)}
      k.groups.forEach((_,g)=>{let n=k.size-this.field(key,g).length;for(const[id,d]of Object.entries(D))if(n>0&&d.ok===key){go(id,key,g);n--}
        const C=of(from.key).filter(([,d])=>d.new!==W.s+1&&d.a>=k.age&&sum(d.lp)>=k.need&&d.cs>=k.cars&&d.q<=from.size*(key==='reg'?.6:.55)).sort((a,b)=>val(b[1])-val(a[1])),many=Math.ceil(C.length/(k.groups.length-g));for(const[id]of C.slice(0,Math.min(n,many))){go(id,key,g);n--}
        for(;n>0;n--){const d=this.spawn(key,g,true);d.sk=r1(d.sk-2)}})}
    for(const[id,d]of of('nat')){if(d.new===W.s+1)continue;if(d.y>=2||d.a>19||d.q>20&&R()<.5)own(id)&&d.y<3?0:out(id)}
    for(const x of come){const g=[0,1,2].sort((a,b)=>this.field('nat',a).length-this.field('nat',b).length)[0],F=this.field('nat',g);if(F.length>=28){const w=F.filter(([id])=>!own(id)&&D[id].new!==W.s+1).sort((a,b)=>b[1].q-a[1].q)[0];if(!w)continue;out(w[0])}D[x.uid]=this.join({f:x.first,l:x.last,n:x.nation,a:x.age,sk:r1(x.sk),po:r1(cl(x.po,x.sk+1,99)),pr:x.pr??null,cs:0,lp:[x.lp||0,0,0],cl:x.cl,mt:x.mt,h:[],o:x.uid,num:x.num,new:W.s+1},'nat',g)}
    CLASSES[0].groups.forEach((_,g)=>{for(let n=28-this.field('nat',g).length;n>0;n--)this.spawn('nat',g,true)});
    // programs sign the best young car drivers too, at most three in cars below Grand Prix
    for(let p=0;p<9;p++){const M=Object.entries(D).filter(([,d])=>d.pr===p&&d.k!=='gp');for(const[id,d]of M)if(d.a>21||d.y>=1&&d.q>12&&!own(id))d.pr=null;if(M.filter(([,d])=>d.pr===p).length<2){const C=Object.entries(D).filter(([,d])=>d.pr==null&&d.a<=18&&(d.k==='nat'||d.k==='reg')&&d.sk>CLASSES[AT[d.k]].sk+2).sort((a,b)=>b[1].sk-a[1].sk)[0];if(C)C[1].pr=p}}
    W.s++;W.r=0;W.ap=[];for(const id in D)if(D[id].new<W.s)delete D[id].new}
  // ---- the same shape as a kart entry, for the agency (days.js)
  has(uid){return!!this.S?.d[uid]}
  entry(uid){const d=this.S?.d[uid];if(!d)return null;const k=CLASSES[AT[d.k]],T=d.p,st=this.c.ag?.S?.m[uid]?.st;return{uid,cars:true,cls:k,league:d.k+d.g,status:'t',program:d.pr,num:d.num??(hash(uid)%89+10),code:d.l.slice(0,3).toUpperCase(),team:{name:this.team(d)},driver:{first:d.f,last:d.l,nation:d.n,age:d.a,stats:st||flat(d.sk)},grades:T.map(p=>r1(cl(6.1+(this.want(uid,d)-p)/k.size*5+(1-p/k.size)*.8+(p<=3?.8:0),1,10))),pos:T,pens:[],podiums:T.filter(p=>p<=3).length,wins:T.filter(p=>p===1).length,starts:T.length,points:this.points(d)}}
  want(uid,d){const F=this.field(d.k,d.g).map(x=>x[1].sk).sort((a,b)=>b-a);return F.filter(x=>x>d.sk).length+1}
  size(uid){return CLASSES[AT[this.S.d[uid].k]].size}
  level(uid){return CLASSES[AT[this.S.d[uid].k]].sk}
  track(uid,r){const d=this.S.d[uid];return'c'+(hash(`${this.c.S.seed}/${this.S.s}/${d.k}`)%12+r*5)%12}
  // what the screens show about a driver's licence
  card(uid){const d=this.S?.d[uid];if(!d)return null;const L=this.licence(d),n=CLASSES[AT[d.k]+1];return{cls:CLASSES[AT[d.k]].name,group:CLASSES[AT[d.k]].groups[d.g],top:L.top?.name,points:L.points,next:n?{name:n.name,age:n.age,need:n.need,cars:n.cars,okAge:d.a+1>=n.age,okPts:L.points>=n.need,okCars:d.cs+1>=n.cars}:null,rank:d.p.length?this.rank(uid):null,h:d.h.slice().reverse().map(([s,k,q])=>({season:s,cls:CLASSES[AT[k]].name,pos:q}))}}
  rulings(n=20){return(this.S?.rule||[]).slice(-n).reverse().map(x=>({...x,what:WHAT[x.kind],out:OUT[x.res],program:this.c.programs[x.p].name,mine:!!this.c.ag?.has(x.id)}))}
  open(){return(this.S?.ap||[]).map(a=>{const d=this.S.d[a.id];return{...a,name:d.f+' '+d.l,age:d.a,cls:CLASSES[AT[d.k]].name,what:WHAT[a.kind],program:this.c.programs[a.p].name,mine:!!this.c.ag?.has(a.id)}})}
}
const mod=(a,b)=>(a%b+b)%b,flat=sk=>new Proxy({},{get:(_,k)=>typeof k==='string'?Math.round(sk):undefined});
const val=(d,t)=>sum(d.lp)+d.sk*.9-(d.q||30)*.8+(t!=null&&d.pr===t?25:0)+(d.pr!=null?5:0);
