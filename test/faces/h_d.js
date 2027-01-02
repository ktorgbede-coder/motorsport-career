(()=>{const F=window.F,t=window.Q_||0;const S=[['pony','Lena','GER',15],['short01','Marco','ITA',15],['pony','Lena','GER',15],['short01','Marco','ITA',15]];
const m=F.hairMat;const old=F.show.bind(F);let n=0;F.show=L=>{const r=old(L);if(L[0]&&window.HID)for(const p of F.parts)if(p.which==='hair')p.m.visible=false;return r};
return S.map(([h,f,n,a],i)=>({o:{drv:{first:f,last:'S',nation:n,age:a}},hs:h,t:h,ang:25,hy:1.68,gene:g=>{g.hs=window.PP.HAIR.indexOf(h);window.HID=1}}))})()
