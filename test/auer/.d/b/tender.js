// Gearbox karting, the rules of a season: field sizes, the yearly tender for tyres, fuel and carburettors, and the KZ World Championship.
// Every name is invented. tender() depends on the career's seed and the season only, so a replayed career always meets the same material.
export const KZFIELD=54,WORLD='kzworld',WORLDNAME='KZ World Championship';
const TYRES=['Sorrento','Kaldan','Verrix','Ostman','Tresco'],FUELS=['Petrolux','Norvane','Helmar'],CARBS=['Dellaro','Virtanen','Tillmark'];
const rnd=n=>{n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return((n^n>>>15)>>>0)/4294967296};
// grip: speed through a lap, wear: how fast the tyres fade, power: engine. All small: together a few tenths on a lap
export function tender(seed,season){const R=(k,s=season)=>rnd(Math.imul(seed+7,0x9e3779b1)+s*7919+k*104729),pick=(A,k)=>{let a=-1;for(let s=1;s<=season;s++){const i=Math.floor(R(k,s)*A.length);a=s===1||R(k+1,s)<.55?i===a?(a+1)%A.length:i:a}return A[a]};
  const g=(R(1)+R(2)-1)*.007,p=(R(3)-.5)*.004,w=.8+R(4)*.5-g*20;return{season,tyre:pick(TYRES,10),fuel:pick(FUELS,20),carb:pick(CARBS,30),grip:g,power:p,wear:w,pace:1-g-p*.5,words:[g>.0025?'grippier tyre':g<-.0025?'harder tyre':'middle of the road tyre',w>1.18?'wears quickly':w<.92?'lasts well':'wears normally']}}
// tenths per lap against a neutral season, on a lap of the given length
export const shift=(t,lap)=>Math.round((t.pace-1)*lap*100)/100;
