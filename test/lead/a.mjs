const{track:T}=await import('/home/user/game/site/js/track.js');const S=await import('/home/user/game/site/js/surface.js');
let lo=1e9,hi=-1e9,g=0;T.Y.forEach((y,i)=>{lo=Math.min(lo,y);hi=Math.max(hi,y);g=Math.max(g,Math.abs(T.Y[(i+5)%T.N]-y)/(5*T.ds))});let near=1e9;
console.log(T.info.id,T.L.toFixed(1),'corners',S.CORNERS.filter(c=>c.no).length,'height',(hi-lo).toFixed(1),'max grade',(g*100).toFixed(1)+'%')
