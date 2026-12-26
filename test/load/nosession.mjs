// node nosession.mjs <dir> <track>: a circuit opened while no session of the career is due there (this once searched for a free garage for ever)
const [,,dir,t]=process.argv;const T=await import('/home/user/game/'+dir+'/js/tracks.js');const c=T.TRACKS[t].cls;globalThis.VKR_CAR=c==='car';globalThis.VKR_KZ=c==='kz';
const {Race}=await import('/home/user/game/'+dir+'/js/race.js');for(const s of[1,77,4321]){const r=new Race(s,0,null);for(let i=0;i<200;i++)r.step(1/30)}console.log(t,'ok');
