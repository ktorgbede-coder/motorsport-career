// node shot.cjs outPrefix view[:mode[:tag]] ... ; env GL=1, W,H, EXTRA=js to eval
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const[pre,...vs]=process.argv.slice(2);const gl=process.env.GL;
const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-vulkan=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-angle=vulkan']});
const W=+process.env.W||960,H=+process.env.H||540,p=await b.newPage({viewport:{width:W,height:H}});const seen=new Set();p.on('console',m=>{const t=m.text().slice(0,1500);if(!seen.has(t)&&seen.size<14&&!/GPU stall/.test(t)){seen.add(t);console.log('['+m.type()+']',t)}});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,900)));
const modes=[...new Set(vs.map(v=>v.split(':')[1]||'day'))];if(!modes.includes('day'))modes.unshift('day');
await p.goto(`http://localhost:${process.env.PORT||8123}/test/world/?w=${W}&h=${H}&sky=${modes}${gl?'&gl':''}${process.env.NOKARTS?'':'&karts'}${process.env.NOAA?'&noaa':''}`);
try{await p.waitForFunction('window.ready',{timeout:180000})}catch(e){console.log('not ready');await b.close();process.exit(1)}
if(process.env.EXTRA)console.log(await p.evaluate(process.env.EXTRA));
for(const v of vs){const[n,m='day',tag='']=v.split(':');const t=Date.now();try{const i=await p.evaluate(async([n,m])=>{mode(m);return await shot(n[0]==='{'?JSON.parse(n.replace(/;/g,':')):n)},[n,m]);await p.screenshot({path:`${pre}${n[0]==='{'?'x'+tag:n}_${m}${tag&&n[0]!=='{'?tag:''}.png`,timeout:120000});console.log(n.slice(0,60),m,JSON.stringify(i),Date.now()-t)}catch(e){console.log(n,'FAIL',e.message.slice(0,500))}}
await b.close()})()
