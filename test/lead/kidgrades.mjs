// node kidgrades.mjs <dir>: one round of the watched karting leagues worked out by the computer: mistakes and grades per rung
const d=process.argv[2];const {Career,LEAGUES}=await import(`/home/user/game/${d}/js/career.js`);const c=new Career({store:null});
for(const key of ['valdoro-cadet','veltro','valdoro-kz2','corrada-kz']){const L=c.L[key],m=c.meeting(key,0),R=m.reports().filter(x=>x&&x.grade!=null);let sp=0,of=0,lk=0,n=0,out=0,pen=0;for(const id of Object.keys(m.S)){if(id[0]==='q')continue;for(const f of m.rows(id)){n++;sp+=f.spins;of+=f.offs;lk+=f.lockups;out+=f.out?1:0;pen+=f.penalty>0}}
const g=R.map(x=>x.grade).sort((a,b)=>a-b);console.log(d,key,'per race spin',(sp/n).toFixed(3),'off',(of/n).toFixed(3),'lock',(lk/n).toFixed(3),'out',(out/n).toFixed(3),'grades min/med/mean/max',g[0],g[g.length>>1],(g.reduce((a,b)=>a+b)/g.length).toFixed(2),g.at(-1))}
c.playRound();c.playRound();console.log('two rounds ok');
