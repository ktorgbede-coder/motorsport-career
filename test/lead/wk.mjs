globalThis.location={search:'',hash:''};const fs=await import('fs');const{Career,KEY}=await import(`/home/user/game/${process.argv[2]}/js/career.js`);const m={[KEY]:fs.readFileSync(process.argv[3],'utf8')};const c=new Career({store:{getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v}}});
for(const k of['veltro','valdoro-kz2','corrada-kz']){console.log(k,c.round,c.L?.[k]?.cal||'',c.meeting(k,c.round).track?.id??c.meeting(k,c.round).tid,c.weekend(k).sessions.map(s=>s.id+(s.ready?'':'!')).join(' '))}
console.log(c.weekend.toString().slice(0,1400));console.log('AG',c.ag.S?.scene,c.ag.left)
console.log(['veltro','valdoro-kz2','corrada-kz'].map(k=>k+': '+[...Array(10)].map((_,r)=>c.meeting(k,r).track?.id||JSON.stringify(c.meeting(k,r).track)).join(' ')).join('\n'))
