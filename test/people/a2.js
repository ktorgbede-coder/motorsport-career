window.K=['short02','messy','short01','pony','afro','short04'];
[['veltro-3','Tommaso','ITA',14],['veltro-1','Moritz','GER',12],['v-9','Haruto','JPN',14],['v-14','Freya','GBR',14],['v-21','Kwabena','GHA',14],['v-33','Vihaan','IND',14]].forEach((d,i)=>who({uid:d[0],first:d[1],nation:d[2],age:d[3]},(i-2.5)*.34,0,0,K[i],i%2?{smile:.8,teeth:.7}:{smile:.25}));
