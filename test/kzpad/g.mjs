const D='/home/user/game/kzpad2/js/';globalThis.location={search:'?track=ostervelde',hash:''};const {Career,LEAGUES}=await import(D+'career.js');const mem={};const c=new Career({seed:5,store:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v}});
for(let r=0;r<10;r++){const t={};for(const l of LEAGUES)(t[c.trackAt(l.key,r)]??=[]).push(l.key);console.log(r,JSON.stringify(t).slice(0,700))}
