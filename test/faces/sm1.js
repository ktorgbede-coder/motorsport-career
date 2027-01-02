(()=>{const O={first:'Oliver',last:'S',nation:'GBR',age:13},J={first:'Joao',last:'S',nation:'ITA',age:24};
const eyes=[[.30,'eye-@-slit'],[.45,'!@-cheek-trans-up'],[.18,'!@-cheek-volume-incr']],R={
A:[[.55,'mouth-corner-puller'],[.35,'mouth-retraction'],...eyes],
B:[[.45,'mouth-corner-puller'],[.5,'!mouth-scale-horiz-incr'],[.3,'!mouth-angles-up'],...eyes],
C:[[.55,'mouth-corner-puller'],[.35,'!mouth-scale-horiz-incr'],[.5,'!mouth-laugh-lines-in'],...eyes],
D:[[.55,'mouth-corner-puller'],[.35,'mouth-elevation'],...eyes],
U1:[[1,'mouth-corner-puller']],U2:[[1,'mouth-retraction']],U3:[[1,'mouth-elevation']],U4:[[1,'mouth-upward-retraction']],U5:[[1,'mouth-part-later']],U6:[[1,'!mouth-laugh-lines-in']],U7:[[1,'mouth-parling']],U8:[[1,'!mouth-angles-up']]};
return Object.entries(R).flatMap(([k,x])=>[J].map(d=>({o:{drv:d},expr:{smile:1},ex:{smile:x},ang:15,hy:1.57,t:k+' '+(x.length<2?x[0][1]:'')})))})()
