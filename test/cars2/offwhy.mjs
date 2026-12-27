// node offwhy.mjs <dir> <class> <track> <seed> <until> <format kind>: every time a car leaves the road, with the 5 s before it
for(const e of["XT","XO","XE","XB","XL","XP","XH","XZ"])if(process.env[e])globalThis[e]=+process.env[e];const[,,dir,cls,tr,seed,until=420,kind='qualifying']=process.argv;globalThis.VKR_TRACK=tr;globalThis.VKR_CAR=true;globalThis.VKR_CLASS=cls;const D='/home/user/game/'+dir+'/js/',{Race,makeField}=await import(D+'race.js'),{track:T,HALF}=await import(D+'track.js'),{LINES}=await import(D+'physics.js');
const E1=LINES[1].E,at=s=>E1[Math.floor((((s%T.L)+T.L)%T.L)/T.ds)%T.N],near=x=>x-T.L*Math.round(x/T.L);
const N=cls==='cha'?22:28,F=makeField(N,+seed).map((d,i)=>({...d,team:{name:'T'+(i>>1)}})),r=new Race(+seed,0,{entries:F,n:N,laps:+(process.env.LAPS||3),format:{kind,laps:+(process.env.LAPS||3)}});
const H=new Map,was=new Map;let m=0;const sum={};
while(r.t<+until&&r.state!=='done'){r.step(1/30);if(++m%6===0)for(const k of r.karts)if(!k.out&&!k.rail){let A=null,g=1e9;for(const o of r.karts){if(o===k||o.rail||o.out)continue;const d=near(o.b.dist-k.b.dist);if(d>-6&&d<g){g=d;A=o}}
 const h=H.get(k)??H.set(k,[]).get(k);h.push([r.t,k.b.vf*3.6,k.b.d,at(k.b.dist),k.dv,r.V?.[k.b.fi]*3.6,k.b.thr??k.b.thrC,k.b.brk??k.b.brkC,A?g:null,A?.stage,A?A.b.vf*3.6:0,A?.b.d,k.errT>0?k.err:'',k.asd|0,k.b.dist%T.L,k.ty?.temp|0]);if(h.length>25)h.shift()}
 for(const k of r.karts){if(k.out||k.rail)continue;const b=k.b,o=Math.abs(b.d)>HALF+1.6&&b.vf>4;if(o&&!was.get(k)){const h=H.get(k)||[];const w=k.stage;sum[w]=(sum[w]||0)+1;
  console.log(`-- t${r.t.toFixed(0)} ${k.id} ${w} lap${k.lap} s${(b.dist%T.L)|0} v${(b.vf*3.6)|0} d${b.d.toFixed(1)} tyre ${k.ty?.temp|0} spin${k.spin?1:0} err${k.errT>0?k.err:'-'} wide${k.wide?1:0}`);
  if(process.env.LONG)for(const x of h.filter((_,i)=>i%2===0))console.log('   ',(x[0]-r.t).toFixed(1),'v',x[1]|0,'target',x[5]|0,'d',x[2].toFixed(1),'line',x[3].toFixed(1),'dv',x[4]?.toFixed(1),'thr',x[6]?.toFixed(2),'brk',x[7]?.toFixed(2),'err',x[12],'asd',x[13],'| ahead',x[8]?.toFixed(0),x[9],x[10]|0,'d',x[11]?.toFixed(1),'s',x[14]|0,x[15]+'C')}
  was.set(k,o||(was.get(k)&&Math.abs(b.d)>HALF))}}
console.log('SUM',kind,seed,JSON.stringify(sum));
