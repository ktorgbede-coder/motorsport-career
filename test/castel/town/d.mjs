globalThis.VKR_TRACK='castelnuovo';globalThis.VKR_CAR=true;globalThis.VKR_CLASS='pro';
const {track:T,ground}=await import('/home/user/game/car8town/js/track.js');const L=await import('/home/user/game/car8town/js/venues/castel_land.js');
let o='',mn=1e9;for(let a=0;a<360;a+=10){const t=a*Math.PI/180,r=150*L.HS(t),d=T.dist(668+Math.cos(t)*r,262+Math.sin(t)*r);mn=Math.min(mn,d);o+=a+':'+r.toFixed()+'/'+d.toFixed()+' '}console.log(o,mn,L.BC);
