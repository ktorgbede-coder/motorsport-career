// node look.mjs <car dir> <seed> <seasons>: prints season histories, checks that they never change and have no holes
const[dir,seed=1,N=3]=process.argv.slice(2),{Career}=await import(`../../${dir}/js/career.js`);const c=new Career({store:null,seed:+seed});
const say=id=>{const r=c.resume(id),e=c.E[id],d=e?null:c.wc.S.d[id];return`${e?e.driver.first+' '+e.driver.last+' '+e.driver.age:d.f+' '+d.l+' '+d.a} | ${r.line}\n`+r.rows.map(x=>`   ${x.year} s${x.season} ${x.series} | ${x.team} | ${x.pos}${x.champion?' CHAMPION':''} ${x.wins||''}`).join('\n')};
const old=new Map(),st={};let bad=0,titles={};
for(let s=1;s<=+N;s++){c.flush();const ids=[...Object.keys(c.E),...Object.keys(c.wc.S.d)];let t=Date.now(),rook={},cnt={};for(const id of ids){const r=c.resume(id);const k=r.cls;cnt[k]=(cnt[k]||0)+1;if(r.rookie)rook[k]=(rook[k]||0)+1;
  for(let i=1;i<r.rows.length;i++)if(r.rows[i].season!==r.rows[i-1].season-1){if(bad++<5)console.log('hole',id,say(id))}
  for(const x of r.rows){if(!x.series||x.series.includes('undefined')||x.pos===0||!x.now&&!x.away&&x.team==null)if(bad++<8)console.log('odd',id,JSON.stringify(x));if(x.champion&&x.season<1&&s===1){const q=x.series+x.season;(titles[q]??=[]).push(id)}}
  const past=JSON.stringify(r.rows.filter(x=>!x.now&&x.season<s-0).map(x=>[x.season,x.series,x.team,x.pos])),was=old.get(id);if(was&&!past.includes(was.slice(1,-1))&&was!=='[]')if(bad++<8)console.log('changed',id,was,past);old.set(id,past)}
 console.log('season',s,'drivers',ids.length,'ms',Date.now()-t,'first season',Object.entries(cnt).map(([k,v])=>`${k} ${rook[k]||0}/${v}`).join(', '),'size',JSON.stringify(c.S).length,'yr',JSON.stringify(c.S.yr||{}).length);
 if(s===1||s===+N){const g=k=>Object.entries(c.wc.S.d).filter(x=>x[1].k===k).map(x=>x[0]);for(const id of[...['cadet','junior','kz2','kz'].map(r=>Object.values(c.E).filter(e=>c.L[e.league].rung===r)[7].uid),...['nat','reg','pro','cha','gp','oval','aur'].map(k=>g(k)[5])])console.log(say(id))}
 if(s<+N){while(!c.over)c.playRound();c.rollover()}}
console.log('bad',bad,'double titles',Object.entries(titles).filter(x=>x[1].length>1).length,'of',Object.keys(titles).length);
