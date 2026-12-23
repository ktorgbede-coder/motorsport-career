// The circuits of the karting calendar: plain data. Corner points are [x, z, radius]; every main straight lies at z=-62 heading +x with the line at x=-10,
// so stand, paddock and pit lane (x -92..92, z -118..-57) can be shared. theme: what world.js builds round it. relief: [x, z, height, spread], waves: how much gentle undulation.
export const TRACKS={
valdoro:{id:'valdoro',name:'Valdoro Kart Circuit',place:'Valdoro',nation:'ITA',theme:'valley',waves:1,relief:[[-78,24,2.8,3000],[118,52,-2,2200],[52,-12,1.5,900]],
 points:[[104,-62,12],[97,-32,10],[60,-36,10],[44,-6,11],[98,0,30],[142,14,24],[136,86,13],[104,80,11],[100,30,9],[70,34,9],[72,88,15],[-8,94,60],[-92,84,9],[-84,60,9],[18,62,9],[18,30,10],[-18,24,16],[-44,40,16],[-72,24,18],[-100,38,16],[-132,26,12],[-126,-4,12],[-74,-4,40],[2,6,9],[14,-24,9],[-30,-36,40],[-104,-28,12],[-108,-62,14]]},
karrvik:{id:'karrvik',name:'Karrvik Skogsbana',place:'Karrvik',nation:'SWE',theme:'forest',waves:1.3,relief:[[70,40,4.5,1800],[-10,20,-3,900],[-80,90,5,2200],[-90,0,-1.5,900]],
 points:[[96,-62,10],[92,-34,10],[48,-30,14],[36,-2,12],[98,2,12],[104,34,12],[52,36,12],[42,66,14],[96,72,11],[92,104,12],[14,98,30],[-10,58,14],[8,24,12],[-24,10,14],[-46,44,14],[-34,84,16],[-62,106,15],[-112,96,14],[-116,62,12],[-80,50,12],[-76,16,12],[-118,10,12],[-116,-17,12],[-50,-19.5,9.5],[-54,-41,9.5],[-106,-41,9.5],[-116,-62,9.5]]},
brisa:{id:'brisa',name:'Autodromo Porto Brisa',place:'Porto Brisa',nation:'PRT',theme:'coast',waves:0.45,relief:[[-60,110,1.2,5000]],
 points:[[150,-62,18],[158,-10,24],[112,14,26],[128,62,28],[160,98,22],[136,138,22],[40,142,80],[-10,108,34],[-84,136,28],[-160,128,20],[-156,84,16],[-70,86,30],[-24,54,22],[40,72,18],[66,30,16],[24,-6,16],[-44,8,40],[-100,34,24],[-152,18,20],[-142,-62,24]]},
sorrel:{id:'sorrel',name:'Sorrel Flats Raceway',place:'Sorrel Flats',nation:'USA',theme:'desert',waves:0.7,relief:[[120,50,3.5,1500],[60,60,-2,900],[-100,20,2.5,2000]],
 points:[[116,-62,11],[104,-36,9],[52,-32,12],[70,2,14],[130,4,14],[134,60,16],[108,92,13],[84,62,14],[58,34,13],[26,44,13],[34,92,14],[-100,98,12],[-96,70,11],[-14,64,12],[-12,24,13],[-52,30,14],[-76,44,14],[-122,38,13],[-116,2,14],[-30,-8,9],[-32,-32,9],[-112,-24,12],[-110,-62,12]]},
akamori:{id:'akamori',name:'Akamori Night Circuit',place:'Akamori',nation:'JPN',theme:'evening',waves:0.8,relief:[[-20,75,2,2500],[90,40,-1.5,1500],[-90,10,2,1800]],
 points:[[108,-62,12],[112,-14,15],[82,-2,15],[70,-32,12],[40,-28,12],[30,8,14],[62,30,18],[108,28,14],[112,84,14],[82,88,11],[72,58,12],[36,58,14],[12,90,16],[-22,64,18],[-54,90,18],[-112,84,14],[-108,48,13],[-62,44,13],[-56,14,12],[-10,20,10],[-6,-10,9],[-50,-18,18],[-86,10,16],[-122,-2,13],[-118,-62,14]]},
};
// Which one is loaded. Everything else derives its tables from the centre line at import time, so changing circuit means loading the page again.
const pick=()=>{try{const h=/[#&?]track=(\w+)/.exec((globalThis.location?.hash||'')+(globalThis.location?.search||''));return globalThis.VKR_TRACK||globalThis.process?.env?.VKR_TRACK||h?.[1]||globalThis.localStorage?.getItem('vkr.track')}catch{return null}};
export const current=TRACKS[pick()]||TRACKS.valdoro;
