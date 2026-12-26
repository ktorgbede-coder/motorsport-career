// node oldsave.mjs <old dir> <new dir>: a career saved by the live game goes on in the new one
const M=new Map();globalThis.localStorage={getItem:k=>M.get(k)??null,setItem:(k,v)=>M.set(k,String(v)),removeItem:k=>M.delete(k)};
const [,,a,b]=process.argv,G='/home/user/game/';const A=await import(G+a+'/js/career.js');const c=new A.Career();for(let i=0;i<3;i++)c.playRound();c.flush();c.save();const k=[...M.keys()];console.log(k,[...M.values()].map(v=>v.length));
const B=await import(G+b+'/js/career.js');const d=new B.Career();console.log('taken over',d.round===c.round,d.seasonNo,d.round);for(let i=0;i<9;i++){d.playRound();d.flush()}console.log('day',!!d.S.sd,'season',d.seasonNo,'round',d.round);
