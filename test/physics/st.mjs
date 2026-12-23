// stewards: node st.mjs seed wet n
const [,,seed,wet,n]=process.argv;const {Race,makeField}=await import('../../site/js/race.js');
const r=new Race(+seed,+wet,{entries:makeField(+n)});let f=0;const near=[];const med=a=>a.sort((x,y)=>x-y)[a.length>>1]??0;
while(r.state!=='done'&&f++<60*800){r.step(1/60);if(f%60===0&&r.state==='race'&&r.t>20&&r.order[0].lap>=3&&r.order[0].lap<=5)near.push(r.order.slice(1).filter(k=>k.gapAhead<.35).length/(n-1))}
const D=r.stewards.decisions,P=r.provisional,F=r.result.map(o=>o.id),c={},p={};for(const e of r.events)c[e.type]=(c[e.type]||0)+1;for(const d of D)p[d.code]=(p[d.code]||0)+1;
const H=r.events.filter(e=>e.type==='contact');const T=r.karts.filter(k=>k.fin).map(k=>k.ft).sort((a,b)=>a-b);
console.log('S',process.env.VKR_TRACK,wet,seed,'pen',D.length,'podium',+(P.slice(0,3).join()!==F.slice(0,3).join()),'near',med(near).toFixed(3),'contacts',H.length,'hard',H.filter(e=>e.force>1.2).length,'spin',c.spin||0,'out',c.retire||0,'limits',c.limits||0,'nose',r.karts.filter(k=>k.dmg.noseOff).length,'top5pen',D.filter(d=>P.indexOf(d.id)<5).map(d=>d.code+d.seconds).join('+')||'-','gap14',(T[3]-T[0]).toFixed(1),'gap15',(T[14]-T[0]).toFixed(1),JSON.stringify(p))
