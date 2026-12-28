// How a driver takes to a new class: some are quick from the first weekend, most need a few rounds, some half a season or more.
// A pure function of the driver, so a career that is replayed from its log gives the same races. No rendering code.
const cl=(x,a,b)=>x<a?a:x>b?b:x,hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0},u01=s=>hash(s)/4294967296;
// lose: stat points missing in the first round of the new class. rounds: how long until nothing is missing
export const TYPES=[
 {key:'natural',name:'Quick at once',lose:.5,rounds:1,text:'Needs a few laps, not a few months.'},
 {key:'quick',name:'Learns fast',lose:3.5,rounds:4,text:'A little careful in the first rounds, then on the pace.'},
 {key:'steady',name:'Needs time',lose:7,rounds:7,text:'Half a season until the new kart feels normal.'},
 {key:'slow',name:'Slow to adapt',lose:10.5,rounds:13,text:'The first season is for learning. Results come in the second.'}];
export const adapts=(uid,stat)=>{const a=u01(uid+'/adapt'),b=stat==null?(u01(uid+'/ad2')+u01(uid+'/ad3'))/2:cl((stat-45)/50,0,1),u=.62*a+.38*b;return u>.78?0:u>.57?1:u>.3?2:3};
// what is different in the new class. k: stats that suffer, with their weight. how much: size of the step
const STEP={junior:{big:.8,what:'A heavier kart with more power and grip',k:{cornering:1,traction:1,overtaking:.8,racePace:.8,qualifying:.8}},
 kz2:{big:1.1,what:'Six gears, brakes on all four wheels and much more power',k:{braking:1.4,traction:1.3,starts:1.2,qualifying:1,racePace:1,tyres:.8,consistency:.7,overtaking:.7}},
 kz:{big:.55,what:'The same power on softer tyres, against the best in the world',k:{qualifying:1.2,racePace:1.2,tyres:1.2,starts:.7,defending:.7}},
 car:{big:1.1,what:'A car: three times the weight, wings and long races'},up:{big:1,what:'A faster car with more downforce'},side:{big:.9,what:'A different kind of car and new circuits'},gp:{big:1.2,what:'The fastest cars there are'}};
export const stepOf=k=>STEP[k]||STEP.up;
// points missing after n rounds in the class. Learning is quick at first
export const missing=(type,step,n)=>{const T=TYPES[type],q=cl(1-n/T.rounds,0,1);return T.lose*stepOf(step).big*q**1.3};
// the same for cars, where one figure stands for speed: nobody is at home in a car he has never raced, not even the quick learners. n may start above 0 for somebody who has tested the car
const CARS=[[1.8,3],[4,6],[6.4,10],[8.8,16]];
export const carGap=(type,step,n)=>{const[a,r]=CARS[type],q=cl(1-n/r,0,1);return a*stepOf(step).big*q**1.3};
// {stat: points} for a kart driver, or null
export function costs(uid,stat,step,n){const v=missing(adapts(uid,stat),step,n);if(v<.4)return null;const K=stepOf(step).k,o={};for(const k in K)o[k]=-v*K[k];return o}
// what people around the driver can say after n rounds: they do not know before they have seen some
export function reading(uid,stat,step,n,car){const t=adapts(uid,stat),T=TYPES[t],left=Math.max(0,(car?CARS[t][1]:T.rounds)-n),v=car?carGap(t,step,n):missing(t,step,n),S=stepOf(step);
  return{type:n<2?null:T.key,name:n<2?'Too early to say':T.name,what:S.what,left,pace:v,
    text:n<2?`${S.what}. Nobody knows yet how fast the change will go.`:v<.4?(t===0?`${T.text}`:'The change is behind them.'):`${car?T.text.replace('new kart','new car'):T.text} ${v>5?'Still a long way from full speed.':v>2?'Getting closer every round.':'Almost there.'}`}}
