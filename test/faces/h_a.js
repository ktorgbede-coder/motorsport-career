(()=>{const P=[['Marco','ITA',12],['Lena','GER',15],['Kofi','GHA',15],['Mila','GBR',24]];return P.flatMap(([f,n,a])=>[0,60].map(ang=>({o:{drv:{first:f,last:'S',nation:n,age:a}},ang,t:f})))})()
