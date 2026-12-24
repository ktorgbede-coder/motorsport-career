// node kzs.mjs <dir>: small KZ fields, tender, World Championship, over 4 seasons and a reload
const D='/home/user/game/'+process.argv[2]+'/js/';globalThis.location??={search:'',hash:''};
const {Career,LEAGUES,KEY}=await import(D+'career.js');const mem={};const store={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v}};
const old=process.argv[3];if(old){const O=await import('/home/user/game/'+old+'/js/career.js');const o=new O.Career({seed:11,store});for(let i=0;i<9;i++)o.playRound();console.log('save written by '+old+', kz' ,o.S.kz)}const c=new Career({seed:11,store});if(old)console.log('opened at round',c.S.round,c.S.season)
const kz=LEAGUES.filter(l=>l.rung==='kz').map(l=>l.key),ok=(b,t)=>console.log(b?'ok  ':'FAIL',t);
const sig=c=>JSON.stringify([c.S.season,c.S.round,...LEAGUES.map(l=>c.ladder(l.key).slice(0,5).map(e=>[e.uid,e.points]))]);
for(let s=1;s<=4;s++){const t0=Date.now();console.log('season',c.S.season,kz.map(k=>c.L[k].entries.length+' level '+c.L[k].level).join(', '),'kz2',c.L['valdoro-kz2'].entries.length,JSON.stringify(c.tender()));
 for(let r=c.S.round;r<10;r++){c.playRound();if(r===4){const d=new Career({store});ok(sig(d)===sig(c),'reload mid season')}}
 const nq=c.meeting('corrada-kz',9).sessions.map(x=>x.name).join();console.log(nq);const d0=new Career({store});ok(d0.over&&sig(d0)===sig(c),'reload at the end');
 const ws=c.worldSession();ok(ws.entries.length===36&&new Set(ws.entries.map(e=>e.uid)).size===36,'36 in the world final at '+ws.trackName);if(s===2){const w=c.crown();console.log(w.top.map(t=>t[1]+' '+t[2]+' '+t[8]).join(', '))}
 c.rollover();ok(!!c.worlds(s),'world champion kept: '+c.worlds(s).top.map(t=>t.name).join(', '));const d=new Career({store});ok(d.S.season===c.S.season&&sig(d)===sig(c),'reload after rollover');console.log((Date.now()-t0)/1000+' s, save '+Math.round((mem[KEY]||'').length/1024)+' KB')}
