// one car alone: how closely it follows its path, and how it answers a sidestep of 5 m at speed
globalThis.VKR_TRACK='auerwald';const D=`/home/user/game/car1/js/`,{Race,makeField}=await import(D+'race.js'),{track:T}=await import(D+'track.js'),{LINES}=await import(D+'physics.js');
const r=new Race(1,0,{entries:makeField(1,1),format:{laps:2,kind:'final'}}),k=r.karts[0];let w=0,at=0;const E=LINES[1].E;const o=[];
while(r.state!=='done'&&r.t<200){r.step(1/60);if(k.lap===2&&!at){const e=Math.abs(k.b.d-(E[k.b.fi]+k.dv));o.push([e,k.b.s,k.b.vf,k.b.d,E[k.b.fi],k.dv,k.slip])}
 if(process.env.ST&&k.lap===2&&k.b.s>560){if(!at){at=r.t;k.bias-=5}if(r.t-at<4&&Math.round((r.t-at)*60)%12===0)console.log((r.t-at).toFixed(2),'s',k.b.s|0,'v',k.b.vf.toFixed(1),'d-E',(k.b.d-E[k.b.fi]).toFixed(2),'dv',k.dv.toFixed(2),'steer',(k.b.steer*57).toFixed(1),'slip',(k.slip*57).toFixed(1))}}
o.sort((a,b)=>b[0]-a[0]);console.log(k.lt,'mean err',(o.reduce((a,b)=>a+b[0],0)/o.length).toFixed(2),'worst');let last=-99;for(const x of o){if(Math.abs(x[1]-last)<120)continue;last=x[1];console.log(x.map(y=>y.toFixed(2)).join(' '));if(++w>6)break}
