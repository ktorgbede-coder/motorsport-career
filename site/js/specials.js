// Helmets for one weekend: the race at home, the 50th and the 100th start, the champion's gold, the last race of a season, the nights at Sakurano.
//   occasion(o)           which reason a driver has this weekend, if any
//   EVENTS                names, prices and texts
//   SPECIAL[kind](X, K)   the drawing, on the same shell and with the same tools as helmets.js (K)
// Pure logic and drawing lists. When somebody wears one is decided in paintshop.js.
export const EVENTS={
  home:{name:'Home race',say:c=>`For the race at home, at ${c}.`,v:3},
  start:{name:'Milestone',say:(c,n)=>`Start number ${n} in cars.`,v:2},
  gold:{name:"Champion's gold",say:()=>'For the first race as the reigning champion.',v:3},
  finale:{name:'Season finale',say:()=>'For the last race of the year, signed with every circuit of the season.',v:2},
  sakura:{name:'Sakurano night',say:()=>'For the race along the cherry canal in Tokyo.',v:3}};
// how likely a driver of a class turns up with one, and what it costs. National and Regional: a champion now and then; Challenger: a few a season; Grand Prix: the rule
export const SHARE={nat:{gold:.25},reg:{gold:.5},pro:{home:.12,gold:.7,start:.3},cha:{home:.75,start:.9,gold:1,finale:.16,sakura:.18},gp:{home:.95,start:1,gold:1,finale:.55,sakura:.6}};
export const PRICE={nat:950,reg:1400,pro:2200,cha:3900,gp:8500};
export const HATN={home:['The flag','The old racing colours','The road home'],start:['Every circuit so far','Slices of the years'],gold:['Engraved gold','Gold leaf','The crown'],finale:['White, signed','Black, signed'],sakura:['City lights','Waves and sun','Cherry branch']};
const HOMEWORD={ITA:'GARA DI CASA',GER:'HEIMRENNEN',FRA:'CHEZ NOUS',GBR:'HOME RACE',ESP:'EN CASA',SWE:'HEMMA',FIN:'KOTIKISA',NED:'THUIS',POL:'W DOMU',CZE:'DOMA',HUN:'HAZAI',DEN:'HJEMME',POR:'EM CASA',BRA:'EM CASA',ARG:'EN CASA',USA:'HOME RACE',CAN:'HOME RACE',JPN:'HOME RACE',KOR:'HOME RACE',IND:'HOME RACE',RSA:'HOME RACE',GHA:'HOME RACE',AUS:'HOME RACE',MAR:'HOME RACE',SEN:'CHEZ NOUS',SUI:'HEIMRENNEN',IRL:'HOME RACE',BEL:'CHEZ NOUS'};
// the racing colours countries wore before sponsors came: shell, band
const RACING={ITA:'#a5151b #f0e6cf',GER:'#c3c8cc #15171a',FRA:'#1d4fa0 #f0e6cf',GBR:'#0c3b2a #e8c65a',ESP:'#b3161c #f2c230',BEL:'#e9b81e #15171a',NED:'#e8641b #f4efe2',JPN:'#f3efe4 #c21f2b',USA:'#f2eee2 #1c3f94',SWE:'#1c5fa8 #f4cf2e',POL:'#f2eee2 #c5202e',HUN:'#f2eee2 #2c7a45',CZE:'#f2eee2 #1d4b93',POR:'#a3161d #f2eee2',BRA:'#e9cf2a #0f7a3c',ARG:'#5d9fd6 #f2d23a',SUI:'#b8141f #f2eee2',FIN:'#14161b #7fb2e0',DEN:'#c0c5c9 #b51a26',IRL:'#0f6b41 #e88a2a',CAN:'#b51a26 #f2eee2',RSA:'#c99a2e #0f6b41',AUS:'#0f5a3a #e8c02e'};
const CODE={DEU:'GER',PRT:'POR',NLD:'NED',DNK:'DEN',CHE:'SUI',ZAF:'RSA'};
export const homeCode=n=>CODE[n]||n;
// o: {tier, nation, track:{id,name,nation}, round, rounds, starts, champion}
export function occasion(o){const t=o.track;if(!SHARE[o.tier])return null;
  if(o.champion&&o.round===0)return'gold';if(o.starts===50||o.starts===100||o.starts===150||o.starts===200)return'start';if(t&&homeCode(t.nation)===o.nation)return'home';if(o.round===o.rounds-1)return'finale';if(t&&t.id==='sakurano')return'sakura';return null}

// ================================================================ drawing
const petal=(()=>{const P=[];for(let i=0;i<5;i++){const a0=Math.PI/2+i*Math.PI*.4;for(const[r,w]of[[.16,-.55],[.62,-.52],[.95,-.26],[.82,0],[.95,.26],[.62,.52],[.16,.55]])P.push([Math.cos(a0+w)*r,Math.sin(a0+w)*r])}return P})();
function tools(K,art){const{A,B,S,nrm,crs,line,curve,mix}=K,g={};
  // a flat figure laid on the shell: P in units, z = half size in metres
  g.lay=(P,c,u,z,col,o={})=>{c=nrm(c);const r=nrm(crs(u,c)),v=crs(c,r);return art.poly((o.curve?curve(P,5,true):P).map(([x,y])=>nrm(c.map((q,j)=>q+(r[j]*x+v[j]*y)*z/.142))),col,o)};
  g.path=(P,c,u,z,col,w,o={})=>{c=nrm(c);const r=nrm(crs(u,c)),v=crs(c,r);return art.ink(P.map(([x,y])=>nrm(c.map((q,j)=>q+(r[j]*x+v[j]*y)*z/.142))),col,w,o)};
  g.bloom=(c,z,rot,cols,o={})=>{c=nrm(c);const up=Math.abs(c[1])>.9?[0,0,1]:[0,1,0],q=nrm(crs(up,c)),v=crs(c,q),u=v.map((x,j)=>x*Math.cos(rot)+q[j]*Math.sin(rot));g.lay(petal,c,u,z,cols[0],o);g.lay(petal,c,u,z*.52,cols[1],o);art.dot(c,z*.13,cols[2],o)};
  // a soft change of colour from the crown (90) down to the neck
  g.fade=(stops,fin,step=3)=>{const at=e=>{for(let i=0;i<stops.length-1;i++){const[a,x]=stops[i],[b,y]=stops[i+1];if(e<=a&&e>=b)return mix(x,y,(a-e)/(a-b||1))}return e>stops[0][0]?stops[0][1]:stops.at(-1)[1]};for(let e=90;e>-78;e-=step)art.ring(()=>e+.4,()=>e-step,at(e-step/2),{fin})};
  // a skyline or a ridge: f(p) = its height for a compass direction, down to `to`
  g.ridge=(f,to,col,o={},d=2)=>{for(let a=-180;a<180;a+=20){const P=[];for(let p=a;p<=a+20.5;p+=d)P.push(A(p,f(p)));P.push(A(a+20.5,to),A(a+10,to),A(a,to));art.poly(P,col,o)}};
  // the circuit as a line, both on the crown and at the sides
  g.circuit=(map,c,u,z,col,w,o={})=>{if(map&&map.length>4)g.path([...map,map[0]],c,u,z,col,w,o)};
  return g}
const noise=(R,n,amp)=>{const V=Array.from({length:n},()=>R());return p=>{const x=((p+180)/360*n+n)%n,i=x|0,f=x-i,s=f*f*(3-2*f);return(V[i%n]*(1-s)+V[(i+1)%n]*s-.5)*2*amp}};
const LAUREL=(g,S,art,c,z,col,o)=>{for(const m of[1,-1])for(let i=0;i<8;i++){const t=-1.25+i*.29,r=1,x=Math.cos(t)*r*m,y=Math.sin(t)*r,a=t+Math.PI/2;for(const q of[-1,1]){const n=a+q*.62,L=.40*(1-i*.045),P=[[0,0],[.5,.17],[1,0],[.5,-.17]].map(([u,v])=>[(u*L*Math.cos(n)-v*L*1.2*Math.sin(n))*m+x,u*L*Math.sin(n)+v*L*1.2*Math.cos(n)+y]);g.lay(P,c,[0,1,0],z,col,{curve:1,...o})}}};

export const SPECIAL={
  // ---------------------------------------------------------------- the race at home
  home(X,K){const{Art,S,A,B,mix,on,ratio,name,back,top,rng,FLAKE,CHROME,GLOSS,SATIN,DK,WH,lum}=K,{a,b,k,flag,q}=X,o=X.d.one,R=rng(X.R()*1e6),v=q.v%3,word=HOMEWORD[X.d.nation]||'HOME RACE',leaf='#e2b55c';
    if(v===1){ // the old racing colours of the country
      const[c0,c1]=(RACING[X.d.nation]||`${mix(a,'#6b5a3a',.15)} #f0e6cf`).split(' '),art=new Art(c0,.30),g=tools(K,art),ink=on(c0),fin=.26,cream='#f3ead3';
      art.ring(p=>35.5-Math.abs(p)*.185,p=>20-Math.abs(p)*.16,c1,{fin});art.ring(p=>37.5-Math.abs(p)*.185,p=>36.7-Math.abs(p)*.185,mix(c1,DK,.55),{fin});art.ring(p=>18.7-Math.abs(p)*.16,p=>17.9-Math.abs(p)*.16,mix(c1,DK,.55),{fin});
      art.spine(48,232,9.5,c1,{fin});art.rails(48,232,11,11.9,mix(c1,DK,.55),{fin});art.ring(p=>-33+Math.abs(p)*.02,()=>-80,c1,{fin});
      art.both(G=>{const c=S(-.50,.06,G);art.dot(c,.0485,mix(c1,DK,.7),{side:G,fin});art.dot(c,.0470,cream,{side:G,fin});art.text(X.num,c,[0,1,0],.052,'#17150f',{side:G,max:.070,f:K.SERIF,fin});
        art.text(word,S(.06,-.285,G),[0,1,0],.0120,ink,{side:G,max:.085,f:K.SERIF,w:700,fin})});
      g.circuit(o.map,B(0,112),[0,.2,1],.034,mix(c1,DK,.75),.0030,{fin});back(X,art,on(c1),{f:K.SERIF,at:200,h:.028});X.na=.02;art.text(X.last,A(0,-24.5),[0,1,0],.0001,ink);art.chin=c1;art.stripBg=c0;art.stripInk=on(c0);art.stripEdge=c1;art.on=on(c1);art.noFlag=0;return art}
    if(v===2){ // the land around the circuit at dusk, and the road home through it
      const F=flag.filter(c=>c!=='#ffffff'&&lum(c)>.03),hot=F[0]||a,sky=mix(hot,'#ffd9a0',.55),art=new Art('#12172b',FLAKE),g=tools(K,art);
      g.fade([[90,'#10152c'],[55,mix('#22244e',hot,.25)],[28,mix(hot,'#ff8a4a',.45)],[8,sky],[-10,mix(sky,WH,.3)]],.45);
      for(let i=0;i<70;i++)art.dot(B((R()-.5)*120,55+R()*110),.0004+R()*R()*.0014,'#fff6df',{fin:GLOSS});
      art.both(G=>{const c=S(-.36,.20,G);art.dot(c,.047,mix(sky,WH,.35),{side:G,fin:GLOSS});art.dot(c,.041,'#fff1cc',{side:G,fin:GLOSS})});
      const C=[mix(sky,hot,.55),mix(hot,'#2b2350',.45),mix(hot,'#191a3c',.72),'#15182f'];C.forEach((c,i)=>{const n1=noise(R,14+i*5,9-i*1.2),n2=noise(R,60,1.6);g.ridge(p=>12-i*13+n1(p)+n2(p),-85,c,{fin:.34})});
      const trees=[];art.both(G=>{for(let i=0;i<34;i++){const p=-1.0+i*.045+R()*.02,y=-.235-R()*.05,h=.05+R()*.05;art.poly([S(p-.014,y,G),S(p,y+h,G),S(p+.014,y,G)],'#0a0d1c',{side:G,fin:.3})}});
      const road=[[1.02,-.62],[.60,-.50],[.24,-.47],[-.05,-.53],[-.32,-.52],[-.50,-.42],[-.44,-.33],[-.58,-.27],[-.72,-.235]];{const Q=K.curve(road,7);for(let i=0;i<Q.length-1;i++)art.sideInk([Q[i],Q[Math.min(Q.length-1,i+2)]],'#f4e3c0',.0125*(1-i/Q.length)**1.3+.0010,{fin:GLOSS})}
      g.circuit(o.map,B(0,104),[0,.2,1],.036,leaf,.0028,{fin:CHROME});name(X,art,WH,{b:-.40,a:.10,h:.0150});art.both(G=>art.text(word,S(-.62,-.60,G),[0,1,0],.0105,'#ffd98a',{side:G,max:.075,fin:GLOSS}));back(X,art,leaf,{out:'#12172b',fin:CHROME,at:196});art.chin='#15182f';art.stripBg='#15182f';art.stripInk=leaf;art.on=WH;return art}
    // the flag as cloth that streams back from the visor
    const base=lum(a)<lum(b)?a:b,deep=lum(base)>.35?'#14161d':mix(base,DK,.35),art=new Art(deep,FLAKE),g=tools(K,art),W=.125;
    const in_=p=>{const l=Math.hypot(...p);return l>1.0&&p[0]<0?[p[0]/l,p[1]/l]:p},cloth=(y0,col)=>{const top_=[],bot=[],n=26;for(let i=0;i<=n;i++){const t=i/n,x=1.05-t*2.1,am=.018+.070*t,y=y0-.02+t*.10+am*Math.sin(t*9.2+.5);top_.push(in_([x,y+W*(1+t*.30)/2]));bot.push(in_([x,y-W*(1+t*.30)/2]))}art.side([...top_,...bot.reverse()],col,{fin:.42});
      for(let j=0;j<20;j++){const f=j%10,t0=.10+(j/10|0)*.37+f*.017+(f>4?.05:0),H=[],L=[];for(let i=0;i<=4;i++){const t=t0+i*.0045,x=1.05-t*2.1,am=.018+.070*t,y=y0-.02+t*.10+am*Math.sin(t*9.2+.5);H.push(in_([x,y+W*(1+t*.30)/2]));L.push(in_([x,y-W*(1+t*.30)/2]))}art.side([...H,...L.reverse()],f>4?mix(col,WH,.30*Math.sin((f-4.5)*.63)):mix(col,DK,.42*Math.sin((f+.5)*.63)),{fin:.42})}};
    const Y=.66;flag.forEach((c,i)=>cloth(Y-i*W*1.02,c));
    const edge=(y0,s)=>{const P=[];for(let i=0;i<=30;i++){const t=i/30,am=.018+.070*t;P.push([1.05-t*2.1,y0-.02+t*.10+am*Math.sin(t*9.2+.5)+s*W*(1+t*.30)/2])}art.sideInk(P.map(in_),leaf,.0021,{fin:CHROME})};edge(Y+W*.10,1);edge(Y-W*2.12,-1);
    art.side([[1.05,-.215],[.40,-.235],[.0,-.205],[-.36,-.29],[-1.05,-.42],[-1.05,-.70],[1.05,-.70]],mix(deep,DK,.55),{curve:0,fin:FLAKE});art.sideInk([[1.05,-.215],[.40,-.235],[.0,-.205],[-.36,-.29],[-1.05,-.42]],leaf,.0020,{fin:CHROME});
    art.both(G=>g.circuit(o.map,S(-.50,-.05,G),[0,1,0],.030,leaf,.0032,{side:G,fin:CHROME}));top(X,art,.024,[leaf,DK,DK],{at:112,fin:CHROME});art.both(G=>{art.text(word,S(.10,-.315,G),[0,1,0],.0115,'#ffd98a',{side:G,max:.085,fin:GLOSS})});name(X,art,WH,{b:-.415,a:.06,h:.0155});back(X,art,WH,{out:DK,h:.032});art.chin=mix(deep,DK,.55);art.stripBg=DK;art.stripInk=leaf;art.on=WH;art.noFlag=1;return art},

  // ---------------------------------------------------------------- the 50th, the 100th start
  start(X,K){const{Art,S,A,B,mix,on,ratio,name,back,top,rng,FLAKE,CHROME,GLOSS,DK,WH,lum}=K,{a,b,k,q}=X,o=X.d.one,n=String(o.n||50),v=q.v%2,leaf=+n>=100?'#e2b55c':'#dfe3e8',R=rng(X.R()*1e6);
    if(v===0){ // every circuit so far in fine print, the number across it
      const deep=mix(lum(a)<lum(b)?a:b,'#101218',.55),art=new Art(deep,.10),g=tools(K,art),L=o.places?.length?o.places:['HOME'],soft=mix(deep,WH,.34),hot=[a,b,k].sort((x,y)=>ratio(y,deep)-ratio(x,deep))[0];let i=0;
      art.both(G=>{let m=G>0?0:3;for(let y=.90;y>-.62;y-=.085){let x=y>.36?.70:y<-.22?.62:-.02;x=Math.min(x,Math.sqrt(Math.max(0,.96-y*y)));const lo=-Math.sqrt(Math.max(0,1.02-y*y));let c=0;while(x>lo+.08&&c++<9){const w=L[m++%L.length].toUpperCase(),l=w.length*.0088/.142*.56;if(y>-.16&&y<.42&&x-l>-.86&&x-l/2<-.16){x=-.80;continue}art.text(w,S(x-l/2,y,G),[0,1,0],.0088,m%5===2?hot:soft,{side:G,fin:.12,w:700,raw:1});x-=l+.05}}});
      art.both(G=>{const c=S(-.46,.13,G);art.text(n,c,[0,1,-.10],n.length>2?.088:.112,leaf,{side:G,fin:CHROME,out:deep,ow:.20,max:.150,it:'italic '})});
      art.spine(46,226,5,hot,{fin:GLOSS});art.side([[1.05,-.215],[.38,-.235],[.0,-.205],[-.20,-.34],[.02,-.66],[1.05,-.66]],hot,{fin:GLOSS});art.text(n,B(0,108),[0,.2,1],.044,leaf,{out:deep,ow:.18,fin:CHROME,max:.07});name(X,art,on(hot),{b:-.40,a:.22,h:.0150,max:.085});back(X,art,on(hot),{out:hot,at:201});art.chin=hot;art.stripBg=deep;art.stripInk=leaf;art.on=on(hot);return art}
    // slices of the years: one panel for every stage, side by side
    const art=new Art(a,GLOSS),g=tools(K,art),P=[a,b,mix(a,b,.5),k,b,a,k];const T=[];art.both(G=>{for(let i=0;i<6;i++){const x0=.62-i*.29,x1=x0-.29,c=P[(i+coreShift(X))%P.length],e=ratio(a,c)>1.5?a:ratio(b,c)>1.5?b:on(c),L=(x,y)=>S(x+(y-.1)*-.32,y,G),box=[];for(let j=0;j<=10;j++)box.push(L(x0,-.70+j*.18));for(let j=10;j>=0;j--)box.push(L(x1,-.70+j*.18));art.poly(box.map(p=>p),c,{side:G,fin:i%2?FLAKE:GLOSS});
        const at=(u,y)=>L(x0+(x1-x0)*u,y);
        if(i===0)for(let y=-.5;y<1;y+=.16)art.poly([at(0,y),at(1,y+.05),at(1,y+.11),at(0,y+.06)],e,{side:G});
        else if(i===1)for(let y=-.55,j=0;y<1;y+=.095,j++)for(const u of j%2?[.25,.75]:[.5])art.dot(at(u,y),.0050,e,{side:G});
        else if(i===2)for(let y=-.55,j=0;y<1;y+=.13,j++){art.poly([at(0,y),at(.5,y+.08),at(1,y),at(1,y+.05),at(.5,y+.13),at(0,y+.05)],e,{side:G})}
        else if(i===3)for(let y=-.60,j=0;y<1;y+=.10,j++)for(let u=0;u<4;u++)if((u+j)%2)art.poly([at(u/4,y),at((u+1)/4,y),at((u+1)/4,y+.10),at(u/4,y+.10)],e,{side:G});
        else if(i===4)for(let y=-.5,j=0;y<1;y+=.2,j++)art.glyph(X.motif,at(.5,y),[0,1,0],.0155,[e,c,c],{side:G,flip:G>0});
        else for(let u=.12;u<1;u+=.19)art.ink([at(u,-.6),at(u,.2),at(u,1)],e,.0016,{side:G});
        art.ink(Array.from({length:11},(_,j)=>L(x1,-.70+j*.18)),leaf,.0022,{side:G,fin:CHROME})}});
    const dk=mix(lum(a)<lum(b)?a:b,DK,.5);art.both(G=>{const c=S(-.42,.12,G);art.dot(c,.0585,leaf,{side:G,fin:CHROME});art.dot(c,.0560,dk,{side:G,fin:FLAKE});art.text(n,S(-.42,.14,G),[0,1,0],n.length>2?.050:.062,leaf,{side:G,fin:CHROME,max:.090});art.text('STARTS',S(-.42,-.10,G),[0,1,0],.0095,leaf,{side:G,fin:CHROME})});
    art.spine(40,226,8,dk,{fin:FLAKE});art.rails(40,226,8.4,9.3,leaf,{fin:CHROME});top(X,art,.022,[leaf,dk,dk],{at:104,fin:CHROME});art.side([[1.05,-.215],[.38,-.235],[.0,-.205],[-.10,-.30],[.10,-.66],[1.05,-.66]],dk,{fin:FLAKE});name(X,art,WH,{b:-.40,a:.30,h:.0145,max:.080});back(X,art,leaf,{fin:CHROME});art.chin=dk;art.stripBg=dk;art.stripInk=leaf;art.on=WH;return art},

  // ---------------------------------------------------------------- the reigning champion
  gold(X,K){const{Art,S,A,B,mix,on,ratio,name,back,top,rng,FLAKE,CHROME,GLOSS,DK,WH,lum,sideMotif}=K,{a,b,k,q}=X,v=q.v%3,gold='#e3b04a',deepG='#a87420',o=X.d.one,own=[a,b,k].filter(c=>lum(c)<.55).sort((x,y)=>sat(K,y)-sat(K,x))[0]||DK,R=rng(X.R()*1e6),stars=Math.max(1,o.n||1);
    const art=new Art(v===1?mix(own,DK,.35):v===2?'#f5f2ea':gold,v===1?FLAKE:v===2?.45:CHROME),g=tools(K,art);
    if(v===0){ // all gold, engraved
      for(let i=0;i<15;i++){const P=[];for(let t=0;t<=16;t++){const x=1.02-t*.128;P.push([x,.88-i*.095+.05*Math.sin(x*5.2+i*.16)+t*.006])}art.sideInk(P,deepG,.0009,{fin:.92})}
      art.side([[1.05,-.20],[.40,-.225],[-.04,-.195],[-.40,-.34],[-.62,-.70],[1.05,-.70]],'#101114',{fin:GLOSS});art.sideInk([[1.05,-.185],[.40,-.21],[-.05,-.18],[-.42,-.33],[-.64,-.70]],own,.0036,{fin:FLAKE});art.spine(44,230,8,'#101114',{fin:GLOSS});art.rails(44,230,8.8,10.6,own,{fin:FLAKE});
      art.both(G=>{const c=S(-.42,.17,G);art.dot(c,.0400,'#101114',{side:G,fin:GLOSS});art.dot(c,.0375,gold,{side:G,fin:CHROME});art.dot(c,.0355,'#101114',{side:G,fin:GLOSS});art.text('1',c,[0,1,0],.052,gold,{side:G,fin:CHROME});LAUREL(g,S,art,c,.0500,'#101114',{side:G,fin:GLOSS})});top(X,art,.026,[gold,'#101114','#101114'],{at:100,fin:CHROME})}
    else if(v===1){ // own colours, gold leaf torn along the shell
      const leafs=(y0,y1,s)=>{const U=[],L=[];for(let i=0;i<=34;i++){const t=i/34,x=1.05-t*2.1,jag=()=>(R()-.5)*.045*(t+.2);U.push([x,y0+s*t*t+jag()]);L.push([x,y1+s*t*t*.8+jag()])}art.side([...U,...L.reverse()],gold,{fin:CHROME})};leafs(.52,.33,.34);leafs(-.22,-.33,.10);
      art.both(G=>{for(let i=0;i<46;i++){const x=.5-R()*1.5,y=(R()<.5?.50:-.05)+(R()-.5)*.34,z=.0012+R()*R()*.0055,P=Array.from({length:5},(_,j)=>{const t=j*1.257+R()*.6,r=.5+R()*.6;return[Math.cos(t)*r,Math.sin(t)*r]});g.lay(P,S(x,y,G),[0,1,0],z,gold,{side:G,fin:CHROME})}});
      art.both(G=>{const c=S(-.44,.13,G);LAUREL(g,S,art,c,.044,gold,{side:G,fin:CHROME});art.glyph(X.motif,c,[0,1,0],.0275,[gold,mix(own,DK,.35),mix(own,DK,.35)],{side:G,flip:G>0&&!K.EVEN.has(X.motif),fin:CHROME})});art.spine(66,140,2.2,gold,{fin:CHROME})}
    else{ // pearl white with a crown of gold round the top
      art.ring(()=>99,p=>55+7*Math.abs(((p+3600)%24)/12-1)-Math.abs(p)*.03,gold,{fin:CHROME});art.ring(p=>49.5-Math.abs(p)*.03,p=>47.5-Math.abs(p)*.03,gold,{fin:CHROME});for(let p=-168;p<=180;p+=24)art.dot(A(p,51.8-Math.abs(p)*.03),.0036,own,{fin:FLAKE});
      top(X,art,.034,['#17130a',gold,gold],{at:92,fin:GLOSS});art.side([[1.05,-.21],[.40,-.23],[-.02,-.205],[-.38,-.29],[-1.05,-.33],[-1.05,-.70],[1.05,-.70]],own,{fin:FLAKE});art.sideInk([[1.05,-.21],[.40,-.23],[-.02,-.205],[-.38,-.29],[-1.05,-.33]],gold,.0040,{fin:CHROME});art.both(G=>{const c=S(-.45,.12,G);LAUREL(g,S,art,c,.046,gold,{side:G,fin:CHROME});art.text('1',c,[0,1,0],.056,own,{side:G,fin:GLOSS})})}
    art.both(G=>{for(let i=0;i<Math.min(6,stars);i++)art.glyph('star',S(-.74+i*.07,-.42,G),[0,1,0],.0085,[gold],{side:G,fin:CHROME})});
    const low=v===0?'#101114':v===1?mix(own,DK,.35):own;name(X,art,v===2?on(own):gold,{b:-.40,a:.12,h:.0155,fin:GLOSS});art.both(G=>art.text('CHAMPION',v===1?S(.10,-.525,G):S(-.02,-.29,G),[0,1,0],.0100,v===0?gold:v===1?gold:on(own),{side:G,max:.06,fin:GLOSS}));back(X,art,v===2?own:gold,{fin:v===2?GLOSS:CHROME,out:v===2?0:DK});art.chin=low;art.stripBg='#101114';art.stripInk=gold;art.on=on(low);return art},

  // ---------------------------------------------------------------- the last race of the season
  finale(X,K){const{Art,S,A,B,mix,on,ratio,name,back,top,rng,DK,WH,GLOSS,HAND,lum}=K,{a,b,k,q}=X,o=X.d.one,v=q.v%2,paper=v?'#17191d':'#f4f1e8',ink=v?'#f1eee4':'#1b1c20',art=new Art(paper,.06),g=tools(K,art),R=rng(X.R()*1e6),C=[a,b,k].filter(c=>ratio(c,paper)>1.9);if(!C.length)C.push(ink);const L=o.year?.length>2?o.year.slice(-14):[['Auerwald',4],['Kingsmere',2]],H={f:HAND,it:'',w:700,fin:.08};
    // a stripe of loose marker strokes from the visor over the crown
    for(let i=0;i<26;i++){const w=(R()-.5)*22,P=[];for(let t=40+R()*14;t<128+R()*46;t+=9)P.push(B(w+(R()-.5)*1.6,t));art.ink(P,C[i%C.length],.0016+R()*.0022,{fin:.10,alpha:.9})}
    const AT=[[.30,.60],[-.26,.72],[-.10,.45],[-.60,.47],[-.46,.24],[-.52,.04],[-.46,-.15]];art.both(G=>{const M=L.filter((_,i)=>i%2===(G>0?0:1)).concat(L.filter((_,i)=>i%2===(G>0?1:0)));M.slice(0,7).forEach(([t,p],i)=>{const[x,y0]=AT[i],y=y0+(R()-.5)*.03,won=p>0&&p<=3,ti=(R()-.5)*.20,z=won?.0195:.0155,w=(t.length+3)*z*.5/.142;art.text(`${t}${p?' P'+p:''}`,S(x,y,G),[0,1,ti],z,won?C[0]:i%3===2&&C[1]?C[1]:ink,{side:G,...H,max:.115});
      if(won)for(const e of[0,.014])art.ink(Array.from({length:9},(_,j)=>S(x-w/2+j*w/8,y-.066-e+(R()-.5)*.010,G)),C[0],.0013,{side:G,fin:.08});if(p===1)art.glyph('star',S(x-w/2-.07,y+.01,G),[0,1,ti],.0095,[C[0]],{side:G,fin:.08})});
      art.text('Thank you',S(-.05,-.40,G),[0,1,-.14],.0250,C[0],{side:G,...H,max:.105})});
    art.text(String(X.d.first||X.last),B(0,196),[0,.8,-.6],.018,C[0],{...H,max:.08});art.glyph(X.motif,B(0,238),[0,1,0],.0001,[ink]);X.na=.02;art.chin=paper;art.stripBg=C[0];art.on=ink;art.named=0;return art},

  // ---------------------------------------------------------------- Sakurano
  sakura(X,K){const{Art,S,A,B,T,mix,on,ratio,name,back,top,rng,FLAKE,CHROME,GLOSS,DK,WH,lum}=K,{a,b,k,q}=X,v=q.v%3,R=rng(X.R()*1e6),art=new Art(v===0?'#0a0a1c':v===1?'#12265c':'#f8eef0',FLAKE),g=tools(K,art),pink='#ff9cc2',hot='#ff2f7d',cy='#35e0ff';
    if(v===0){ // the city at night in neon
      g.fade([[90,'#070817'],[40,'#1a1040'],[14,'#5a1766'],[-4,'#e0357f'],[-20,'#ff8a5c']],.40);
      art.both(G=>{const c=S(-.40,.26,G);for(let i=0;i<7;i++)art.dot(c,.056-i*.0012,mix('#ff2f7d','#ffd37a',i/6),{side:G,fin:GLOSS});for(let i=0;i<5;i++){const y=.18-i*.052,w=.004+i*.0022;art.side([[-.02,y+w],[-.80,y+w],[-.80,y-w],[-.02,y-w]].map(p=>p),mix('#5a1766','#1a1040',.3),{fin:.40})}});
      const N=[];for(let p=-180;p<180;){const w=4+R()*7;N.push([p,Math.min(180,p+w),-4+R()*R()*24-Math.abs(Math.abs(p)-105)*.03,R()]);p+=w}for(const[i,c]of[[0,'#3b1158'],[1,'#0b0a1e']])for(const[p0,p1,h,r]of N){const e=h+(i?-9:0)*1+(i?r*6:4),P0=p0+(i?2.5:0),P1=p1+(i?2.5:0);art.poly([A(P0,e),A((P0+P1)/2,e),A(P1,e),A(P1,-46),A((P0+P1)/2,-46),A(P0,-46)],c,{fin:.34});if(i){if(r>.7)art.ink([A((P0+P1)/2,e),A((P0+P1)/2,e+4)],c,.0009);for(let y=e-2.2;y>-34;y-=2.6)for(let x=P0+1.1;x<P1-.6;x+=1.7)if(R()<.42)art.poly([A(x,y),A(x+.8,y),A(x+.8,y-1.15),A(x,y-1.15)],[cy,'#ffd37a',hot,'#ffe9b8'][R()*4|0],{fin:GLOSS})}}
      art.ring(p=>-33,p=>-85,'#0b0a1e',{fin:FLAKE});art.ring(()=>-33.2,()=>-34.6,cy,{fin:GLOSS});art.ring(()=>-36,()=>-36.8,hot,{fin:GLOSS});for(let i=0;i<30;i++){const c=B((R()-.5)*130,40+R()*150);g.bloom(c,.0045+R()*R()*.013,R()*6,[mix(pink,WH,R()*.5),WH,hot],{fin:GLOSS})}
      name(X,art,WH,{b:-.445,a:.30,h:.0150});back(X,art,cy,{out:'#0b0a1e',at:190});top(X,art,.0001,[cy]);art.chin='#0b0a1e';art.stripBg='#0b0a1e';art.stripInk=pink;art.on=WH}
    else if(v===1){ // waves of indigo and white, the sun on the crown
      const ind='#12265c',wh='#f3efe4',red='#d3202f',gold='#d9b25f';art.fin=GLOSS;for(let r=0,e=26;e>-66;e-=6.6,r++)for(let p=-180;p<180;p+=15){const c=A(p+(r%2?7.5:0),e-Math.abs(p)*.03);[.0205,.0180,.0145,.0120,.0085,.0060].forEach((z,i)=>art.dot(c,z,i%2?ind:i===0?wh:mix(wh,ind,r*.02),{fin:.34}))}
      art.ring(()=>99,p=>27-Math.abs(p)*.03,wh,{fin:.42});art.ring(p=>28.6-Math.abs(p)*.03,p=>26.4-Math.abs(p)*.03,gold,{fin:CHROME});art.dot(B(0,104),.066,red,{fin:FLAKE});art.dot(B(0,104),.0675,red,{fin:FLAKE});g.path(Array.from({length:41},(_,i)=>[Math.cos(i*.157),Math.sin(i*.157)]),B(0,104),[0,.2,1],.072,gold,.0018,{fin:CHROME});
      art.both(G=>{for(const[x,y,z]of[[-.40,.40,.021],[-.55,.52,.013],[-.23,.50,.011],[-.62,.36,.009]])g.bloom(S(x,y,G),z,R()*6,[pink,'#ffd9e6',red],{side:G,fin:GLOSS})});art.side([[1.05,-.225],[.42,-.25],[.04,-.225],[-.04,-.34],[.14,-.54],[1.05,-.54]],red,{fin:FLAKE});name(X,art,WH,{b:-.39,a:.30,h:.0150,max:.080});back(X,art,red,{out:wh});art.chin=red;art.stripBg=red;art.stripInk=wh;art.on=WH}
    else{ // a branch in flower on pearl
      g.fade([[90,'#fdf8f6'],[30,'#fbe9ee'],[0,'#f7c3d4'],[-30,'#ea7fa6'],[-55,'#b8437a']],.46);const wood='#2a1a20',tw=(P,w)=>{for(let i=0;i<P.length-1;i++)art.sideInk([P[i],P[i+1]],wood,w*(1-i/P.length*.75),{fin:.3})};
      tw([[-1.0,-.30],[-.86,-.12],[-.70,.02],[-.52,.10],[-.38,.24],[-.18,.34],[.04,.50],[.16,.70]],.0085);tw([[-.52,.10],[-.34,.07],[-.20,.12],[-.08,.08]],.0042);tw([[-.38,.24],[-.46,.42],[-.40,.58],[-.46,.74]],.0044);tw([[-.70,.02],[-.82,.20],[-.80,.38]],.0040);
      const at=[[-.08,.08,.017],[-.22,.13,.021],[-.36,.06,.014],[-.18,.36,.022],[-.30,.29,.015],[.04,.50,.019],[-.05,.42,.012],[.16,.70,.016],[-.45,.44,.020],[-.38,.60,.016],[-.46,.75,.019],[-.52,.33,.011],[-.80,.40,.020],[-.84,.22,.014],[-.64,.08,.015],[-.72,-.05,.011]];art.both(G=>{for(const[x,y,z]of at){g.bloom(S(x+.012,y-.014,G),z,R()*6,['#d9628f','#d9628f','#d9628f'],{side:G,fin:GLOSS,alpha:.55});g.bloom(S(x,y,G),z,R()*6,[mix('#ffd3e2',WH,R()*.6),'#ffaecb','#c22a62'],{side:G,fin:GLOSS})}for(let i=0;i<26;i++){const c=S(.75-R()*1.6,-.62+R()*.75,G),z=.0016+R()*.0036,t=R()*6;g.lay([[1,0],[.2,.55],[-.8,.2],[-.8,-.2],[.2,-.55]].map(([x,y])=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)]),c,[0,1,0],z,mix('#ffffff','#ffb4cf',R()),{side:G,fin:GLOSS,curve:1})}});
      g.bloom(B(0,102),.034,.3,['#ffd3e2','#ffaecb','#c22a62'],{fin:GLOSS});g.bloom(B(13,80),.016,1.3,['#ffe6ee','#ffaecb','#c22a62'],{fin:GLOSS});g.bloom(B(-15,122),.020,2.2,['#ffe6ee','#ffaecb','#c22a62'],{fin:GLOSS});name(X,art,'#5e1238',{b:-.41,a:.10,h:.0160});back(X,art,'#8c2a5a',{out:WH});art.chin='#a93a70';art.stripBg='#8c2a5a';art.on=WH}
    art.noFlag=v===0||v===2?0:0;return art}};
const sat=(K,h)=>{const q=K.rgb(h);return Math.max(...q)-Math.min(...q)};
const coreShift=X=>X.v%3;
