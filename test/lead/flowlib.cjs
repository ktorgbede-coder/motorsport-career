const {chromium}=require('playwright'),fs=require('fs');
module.exports=async(dir,save,out,w=1000,h=640)=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(200000);p.on('pageerror',e=>console.log('ERR',(e.stack||e.message).slice(0,500)));p.on('console',m=>{if(m.type()==='error'||/TypeError|No ceremony/.test(m.text()))console.log('CON',m.text().slice(0,300))});
if(save!=='-')await p.addInitScript(s=>{if(!localStorage['vkr.career1'])localStorage['vkr.career1']=s},fs.readFileSync(save,'utf8'));
const T0=Date.now(),say=(...a)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',...a.map(x=>typeof x==='string'?x:JSON.stringify(x)));
const up=async()=>{await p.waitForFunction('window.__ready||window.__err');await p.waitForTimeout(400)};
const st=async l=>say(l,await p.evaluate(()=>{const h=__g.hud,c=h.career,s=h.live_||h.ses;return{tr:localStorage['vkr.track'],menu:h.menu.on,page:h.menu.s?.page,wat:h.watching,racing:h.menu.racing,season:c.seasonNo,round:c.round,over:c.over,fin:c.finished,lg:c.on?.(),up:c.over?null:c.upNext(),ses:s?.id,show:h.show_,race:__g.race?.state,n:__g.race?.karts.length,cer:h.cerOn&&h.cerK,go:h.load.isConnected?h.go.textContent:'',fgo:h.fGo.textContent,big:h.menu.on?h.menu.app.querySelector('h1,h2')?.textContent:''}}));
// act: run something that may reload the page; afterwards the page is ready again
const act=async(f,a)=>{const o=await p.evaluate(()=>performance.timeOrigin);await p.evaluate(([s,a])=>{setTimeout(()=>(0,eval)('('+s+')')(a),0)},[f.toString(),a]);await p.waitForTimeout(2500);await up();const n=await p.evaluate(()=>performance.timeOrigin);if(n!==o)say('  travelled');return n!==o};
const click=async t=>{say('  click',t);return act(t=>{const r=document.querySelectorAll('*'),all=[];const walk=x=>{for(const e of x.querySelectorAll('*')){if(e.tagName==='BUTTON')all.push(e);if(e.shadowRoot)walk(e.shadowRoot)}};walk(document);const hit=all.filter(e=>e.offsetParent&&!e.disabled&&e.textContent.trim().startsWith(t));if(!hit.length)console.error('no button: '+t+' in '+all.filter(e=>e.offsetParent).map(e=>e.textContent.trim()).slice(0,40).join('|'));else hit[0].click()},t)};
const run=()=>p.evaluate(()=>{const g=__g;while(g.race.state!=='done'&&g.race.t<1800)g.race.step(1/30);for(let i=0;i<5;i++){g.renderer._nodes?.nodeFrame?.update();g.frame(.25)}});
const fr=(n,d=.2)=>p.evaluate(([n,d])=>{for(let i=0;i<n;i++){__g.renderer._nodes?.nodeFrame?.update();__g.frame(d)}},[n,d]);
const shot=n=>p.screenshot({path:`${out}_${n}.png`,timeout:150000});
await p.goto(`http://localhost:8124/${dir}/index.html?gl&manual&q=low&px=.2&seed=3`);await up();
return{b,p,say,up,st,act,click,run,fr,shot}};
