globalThis.VKR_TRACK='castelnuovo';globalThis.VKR_CAR=true;globalThis.VKR_CLASS='pro';
const T=(await import('/home/user/game/car8town/js/track.js')).track;
console.log(T.L,T.N,T.ds);for(let s=0;s<T.L;s+=60){const i=Math.floor(s/T.ds);console.log(s,T.X[i]|0,T.Z[i]|0,T.Y[i].toFixed(1),(T.BANK?.[i]||0).toFixed(2))}
