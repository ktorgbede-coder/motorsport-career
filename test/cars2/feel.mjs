// node feel.mjs <track> <cls> <seed> <laps> <dir> [wet]: how a race feels, in numbers that can be compared with official timing:
// gaps at the line per lap, passes per lap and car, swaps back, time beside each other, following distance in corners and on straights, contact, sideways wandering
const[,,tr,cls='nat',seed=1,LP=15,dir='car10',wet=0]=process.argv;globalThis.VKR_TRACK=tr;globalThis.VKR_CAR=true;globalThis.VKR_CLASS=cls;const D='/home/user/game/'+dir+'/js/',{Race,makeField}=await import(D+'race.js'),{track:T}=await import(D+'track.js'),{choose,fxOf}=await import(D+'gpconcept.js'),{CS}=await import(D+'carclass.js');
const n=cls==='gp'?20:cls==='cha'?22:28,des=choose(+seed,0,null),F=cls==='gp'?makeField(20,+seed).map((d,i)=>({...d,stats:Object.fromEntries(Object.entries(d.stats).map(([k,v])=>[k,process.env.GP?86+(v-74)*.5:v])),team:{name:'T'+(i>>1)},fx:fxOf(des[i>>1].c)})):makeField(n,+seed);
const r=new Race(+seed,+wet,{entries:F,n,laps:+LP,format:{kind:'final',laps:+LP,...(cls==='gp'||cls==='cha'?{limit:7200,stops:1}:{})}});
const cross=new Map,LPT=[],col={},C=[[],[],[]],lat={n:0,rev:0,s:new Map},H=1/30,w=T.info?.width;let sbs=0,sbsC=0,tot=0,tot1=0,sbs1=0,st=0,three=0;
const pct=(a,p)=>{if(!a.length)return NaN;a.sort((x,y)=>x-y);return a[Math.floor(p*(a.length-1))]};
while(r.state!=='done'&&r.t<8000){r.step(H);st++;const O=r.order;
 for(const k of r.karts){const c=cross.get(k)||{l:0,t:[]};if(k.lap>c.l){c.l=k.lap;if(k.lap>0)c.t[k.lap]=r.t}cross.set(k,c)}
 if(r.t>8&&st%3===0&&r.state==='race')for(let i=0;i<O.length;i++){const k=O[i],b=k.b;if(k.out||k.fin||k.stage&&k.stage!=='race')continue;const f=k.lap<1;if(f)tot1++;else tot++;let bes=0;
   for(const o of O){if(o===k||o.out)continue;const ds=Math.abs(((b.dist-o.b.dist+T.L/2)%T.L+T.L)%T.L-T.L/2);if(ds<CS.len&&Math.abs(b.d-o.b.d)>1.4)bes++}
   const K=Math.abs(T.K[b.fi]),corner=K>.006;if(bes){if(f)sbs1++;else{sbs++;if(corner)sbsC++}if(bes>1)three++}
   // following: seconds to the car ahead when closer than 1.5 s, split by slow corner, fast corner, straight
   if(!f&&i){const a=O[i-1];if(!a.out){const g=((a.b.dist-b.dist)%T.L+T.L)%T.L,s=g/Math.max(8,b.vf);if(s<1.5&&g>CS.len)C[corner?(b.vf<38?0:1):2].push([s,g-CS.len])}}
   // sideways: how often a car that is alone on a straight changes direction
   if(!corner&&!bes&&b.vf>35&&!k.ph){lat.n++;const x=lat.s.get(k)||{v:0};const v=b.vl;if(Math.abs(v)>.25&&v*x.v<0)lat.rev++;if(Math.abs(v)>.25)x.v=v;lat.s.set(k,x)}}}
const E={},ov=[];for(const e of r.events){E[e.type]=(E[e.type]||0)+1;if(e.type==='overtake')ov.push(e)}
const gap=l=>{const t=[...cross.values()].map(c=>c.t[l]).filter(x=>x).sort((a,b)=>a-b);return t.length?[4,9,14,19].map(i=>t[i]?(t[i]-t[0]).toFixed(1):'-').join('/')+' med '+pct(t.slice(1).map((x,i)=>x-t[i]),.5).toFixed(2):''};
const back=ov.filter((e,i)=>ov.some((f,j)=>j<i&&f.id===e.other&&f.other===e.id&&e.t-f.t<40)).length,L1=ov.filter(e=>e.lap!==undefined?e.lap<1:e.t<100).length;
console.log(`${tr} ${cls} s${seed} laps ${LP} t ${r.t|0} in ${r.karts.filter(k=>!k.out).length}/${n}`);console.log('  gaps P5/10/15/20 after lap '+[1,2,5,10,20,+LP-1].filter((l,i,a)=>l<+LP&&a.indexOf(l)===i).map(l=>l+': '+gap(l+1)).join(' | '));
console.log('  passes',ov.length,'firstlap',L1,'back',back,'per car lap',(ov.length/n/LP).toFixed(3),'attempts',r.attempts,'| beside % L1',(100*sbs1/tot1).toFixed(1),'later',(100*sbs/tot).toFixed(1),'in corners',(100*sbsC/tot).toFixed(1),'3wide',(100*three/tot).toFixed(1));
console.log('  follow s (10/50%), metres 10%:',['slow','fast','straight'].map((x,i)=>x+' '+pct(C[i].map(a=>a[0]),.1)?.toFixed(2)+'/'+pct(C[i].map(a=>a[0]),.5)?.toFixed(2)+' '+pct(C[i].map(a=>a[1]),.1)?.toFixed(1)+'m').join(' | '),'| wander /min',(lat.rev/(lat.n/10/60)).toFixed(1));
console.log('  ',JSON.stringify(E));process.exit(0)
