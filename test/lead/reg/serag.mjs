// an agency driver in cars takes the offer of another series, works as reserve, and an old save goes on
import fs from 'fs';import {execSync} from 'child_process';const {Career,KEY}=await import('../../../car1/js/career.js');const m=globalThis.M||{};
if(process.argv[2]==='old'){const s=execSync(`node --input-type=module -e "globalThis.location={search:'',hash:''};const {Career,KEY}=await import('/home/user/game/rc14/js/career.js');const m={};const c=new Career({seed:7,store:{getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v}}});for(let i=0;i<35;i++){if(c.over)c.rollover();c.playRound()}process.stdout.write(m[KEY])"`,{maxBuffer:1e8}).toString();m[KEY]=s}
const store={getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v}};let c=new Career({seed:7,store});for(let i=0;i<14;i++){if(c.over)c.rollover();c.playRound()}
const W=c.wc.S,a=c.ag;console.log('season',W.s,'series drivers',Object.values(W.d).filter(d=>['end','oval','volt','aur'].includes(d.k)).length);
const S=a.make();S.s=c.S.season;S.r=c.S.round;const id=Object.entries(W.d).find(([i,d])=>d.k==='pro'&&c.wc.offers(i).length)[0],rs=W.staff.map?.(x=>x)||Object.values(W.staff);const r2=rs.find(x=>x.r)?.r;
const mk=u=>{S.m[u]={g:{},en:80,mo:50,tr:70,sc:50,know:{},kit:0,name:0,plan:{},foc:'racePace',tests:0,deal:0}};mk(id);mk(r2);
console.log(W.d[id].f,W.d[id].k,a.roads(id),'\nreserve',c.wc.role(r2));const z=a.roads(id),to=z.list.at(-1).key;console.log('take',to,a.road(id,to),a.roads(id).to);
while(!c.over)c.playRound();c.rollover();console.log('now',W.d[id]?.k,W.d[id]?.t,c.wc.team(W.d[id]),c.wc.entry(id).cls.name,a.S.money,a.S.log.slice(-4));
c.save();const c2=new Career({store});const same=JSON.stringify(c2.wc.S)===JSON.stringify(c.wc.S);console.log('reload same',same);for(let i=0;i<3;i++){c2.playRound()}console.log('ok',c2.wc.S.d[id]?.p)
