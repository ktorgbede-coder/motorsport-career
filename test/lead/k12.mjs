// KZ against KZ2: same drivers, same circuit
globalThis.VKR_TRACK=process.argv[2]||'ostervelde';const {Race}=await import('../../rc12/js/race.js');
for(const lg of['valdoro-kz2','corrada-kz'])for(const seed of[1,2,3]){const r=new Race(seed,0,{n:34,league:lg});let q=0;while(q++<60*60*9&&!(r.karts.filter(k=>!k.out).every(k=>k.fin)))r.step(1/60);const b=r.karts.map(k=>k.best).filter(x=>x>0).sort((a,b)=>a-b);console.log(lg,seed,'best',b[0].toFixed(2),'mid',b[b.length>>1].toFixed(2),'passes',r.karts.reduce((a,k)=>a+k.race.passes,0),'out',r.karts.filter(k=>k.out).length)}
