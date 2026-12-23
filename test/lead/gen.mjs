import {D} from './des.mjs';import fs from 'fs';
const M={valdoro:['Valdoro Kart Circuit','Valdoro','ITA','valley',1,[[-78,24,2.8,3000],[118,52,-2,2200],[52,-12,1.5,900]]],
karrvik:['Karrvik Skogsbana','Karrvik','SWE','forest',1.3,[[70,40,4.5,1800],[-10,20,-3,900],[-80,90,5,2200],[-90,0,-1.5,900]]],
brisa:['Autodromo Porto Brisa','Porto Brisa','PRT','coast',.45,[[-60,110,1.2,5000]]],
sorrel:['Sorrel Flats Raceway','Sorrel Flats','USA','desert',.7,[[120,50,3.5,1500],[60,60,-2,900],[-100,20,2.5,2000]]],
akamori:['Akamori Night Circuit','Akamori','JPN','evening',.8,[[-20,75,2,2500],[90,40,-1.5,1500],[-90,10,2,1800]]]};
let o=`// The circuits of the karting calendar: plain data. Corner points are [x, z, radius]; every main straight lies at z=-62 heading +x with the line at x=-10,
// so stand, paddock and pit lane (x -92..92, z -118..-57) can be shared. theme: what world.js builds round it. relief: [x, z, height, spread], waves: how much gentle undulation.
export const TRACKS={\n`;
for(const id in D){const[name,place,nation,theme,w,r]=M[id];o+=`${id}:{id:'${id}',name:'${name}',place:'${place}',nation:'${nation}',theme:'${theme}',waves:${w},relief:${JSON.stringify(r)},
 points:${JSON.stringify(D[id])}},\n`}
o+=`};
// Which one is loaded. Everything else derives its tables from the centre line at import time, so changing circuit means loading the page again.
const pick=()=>{try{const h=/[#&?]track=(\\w+)/.exec((globalThis.location?.hash||'')+(globalThis.location?.search||''));return globalThis.VKR_TRACK||globalThis.process?.env?.VKR_TRACK||h?.[1]||globalThis.localStorage?.getItem('vkr.track')}catch{return null}};
export const current=TRACKS[pick()]||TRACKS.valdoro;\n`;
fs.writeFileSync('/home/user/game/site/js/tracks.js',o);
let t=fs.readFileSync('/home/user/game/site/js/track.js','utf8');
t=t.replace(/^\/\/ Corner points as.*\nconst CP=.*\n/m,"// Corner points come from tracks.js: straights joined by constant-radius arcs, the way real circuits are drawn. Clockwise.\nimport {current} from './tracks.js';\nconst CP=current.points,WAVES=current.waves,RELIEF=current.relief;\n")
.replace(/const b=1\.5\*Math\.sin\(x\*\.021\+1\)\*Math\.cos\(z\*\.026\)\+\.7\*Math\.sin\(x\*\.047\+z\*\.031\);/,'const b=WAVES*(1.5*Math.sin(x*.021+1)*Math.cos(z*.026)+.7*Math.sin(x*.047+z*.031));')
.replace(/  const w=2\.8\*Math\.exp.*\n/,'  let w=0;for(const[a,c,h,s]of RELIEF)w+=h*Math.exp(-((x-a)**2+(z-c)**2)/s);\n')
.replace('export const track=build();','export const track=build();track.info=current;');
fs.writeFileSync('/home/user/game/site/js/track.js',t)
