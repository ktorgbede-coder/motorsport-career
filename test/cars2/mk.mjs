import fs from 'fs';globalThis.VKR_TRACK='auerwald';globalThis.VKR_CLASS='pro';
const {Career}=await import('/home/user/game/car8/js/career.js');const m={};const st={getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v,removeItem:k=>delete m[k]};
const c=new Career({store:st,seed:8});for(let r=0;r<4;r++)c.playRound();c.save();while(c.work&&c.work());console.log(Object.keys(m),c.carsOpen(),c.S.round,c.carTrack('pro0'));for(const k in m)fs.writeFileSync('/tmp/spro.json',m[k]);process.exit()
