import {Race} from '../site/js/race.js';import {decide,classify} from '../site/js/stewards.js';
for(const [s,w] of [[+process.argv[2]||1,0],[+process.argv[2]+5||6,1]]){const r=new Race(s,w,{n:36});while(r.state!=='done'&&r.t<900)r.step(1/60);
 for(const e of r.events)if(e.type==='contact'&&e.by==null)e.by=e.id;
 const x=decide(r),c=classify(r,x.decisions),n={};for(const d of x.decisions)n[d.code+d.seconds]=(n[d.code+d.seconds]||0)+1;const h={};for(const d of x.warnings)h[d.code]=(h[d.code]||0)+1;
 console.log(s,w,'pen',n,'warn',h,'limits',r.events.filter(e=>e.type==='limits').length,'forces',r.events.filter(e=>e.type==='contact').map(e=>+e.force.toFixed(1)).sort((a,b)=>b-a).slice(0,12).join(),'moved',c.filter((q,i)=>q.id!==r.order[i].id).length,'winner same',c[0].id===r.order[0].id)}
