globalThis.VKR_TRACK='sakurano';globalThis.VKR_CAR=true;const D='/home/user/game/car9a/js/';const {track:T,HALF}=await import(D+'track.js'),S=await import(D+'scooter.js');
for(const g of[1,-1]){let was=null;for(let s=230;s<4250;s+=5){const ok=!!S.road(-1,s,g);if(ok!==was)console.log(g,s,ok);was=ok}}
