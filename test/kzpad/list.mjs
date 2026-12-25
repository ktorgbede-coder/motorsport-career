const D='/home/user/game/'+(process.argv[2]||'kzpad1')+'/js/';globalThis.location??={search:'',hash:''};
const {Career,LEAGUES}=await import(D+'career.js');const mem={};const c=new Career({seed:5,store:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v}});
const T=await import(D+'teams.js');for(let s=0;s<2;s++){for(const l of LEAGUES.filter(l=>/^kz/.test(l.rung))){const p=T.paddock(c,l.key,null);const n={};for(const x of p){const k=x.kind+x.tier;n[k]??=[];n[k].push(x.drivers.length)}
console.log(l.key,l.name,c.L[l.key].entries.length,JSON.stringify(n), T.teams(c,l.key).filter(t=>t.kind!=='i').length)}if(s<1){for(let r=0;r<10;r++)c.playRound();c.rollover()}}
console.log(JSON.stringify(T.paddock(c,'corrada-kz',null).slice(0,2)));
