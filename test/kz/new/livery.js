// What karts, suits and helmets look like, drawn from a driver's `gear` (see CONTRACT.md): out of pocket, own design, kart team, works team, and a junior program on top.
// Everything lands in the shared artwork sheets of kart.js. A driver without gear looks as before.
import * as THREE from 'three/webgpu';import {BRANDS} from './world.js';
const F='"Saira Semi Condensed","Arial Narrow",Impact,sans-serif',PLAIN='Arial,"Helvetica Neue",sans-serif',DK='#101216',WH='#fbfbf8';
const TEAMS=[['#c8102e','#ffffff','#11131a'],['#0b3c8f','#ff7a1a','#ffffff'],['#f2f2ee','#0e9b6b','#10131a'],['#ffc400','#15171c','#ffffff'],['#15171c','#19c3e6','#ffffff'],['#e8450e','#f4f4f0','#1a2350'],['#5a1fa8','#ffe14a','#ffffff']];
const own=id=>{const[a,b,c]=TEAMS[id%7];return[[a,b,c],[a,c,b],[b,a,c],[c,a,b]][Math.floor(id/7)%4]};
// kart colours: from the gear, else from the driver's `art` number (a plain number works too): seven makes, each with four ways of wearing its colours
export const kartColours=d=>typeof d==='object'&&d?.gear?.col?.length>=3?d.gear.col:own(typeof d==='object'?d?.art??d?.id??0:d);
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},toHex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const p=rgb(a),q=rgb(b);return toHex(p.map((v,i)=>v+(q[i]-v)*t))},lin=v=>(v/=255)<.04045?v/12.92:((v+.055)/1.055)**2.4,lum=h=>{const[r,g,b]=rgb(h);return lin(r)*.2126+lin(g)*.7152+lin(b)*.0722};
const ratio=(a,b)=>{const p=lum(a)+.05,q=lum(b)+.05;return p>q?p/q:q/p},on=h=>ratio(h,DK)>ratio(h,WH)*1.15?DK:'#ffffff';
const apart=(h,bg,m=1.6)=>ratio(h,bg)>=m?h:on(bg); // a colour that stands out from its ground
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const old_=(h,w)=>{const g=lum(h)**(1/2.2)*255;return mix(mix(h,toHex([g,g,g]),w*.38),'#a9a69c',w*.20)}; // sun and years take the colour out
// two teams with nearly the same main colour never get the same pattern; a team keeps the one it got
const PATS=8,given=new Map(),near=(a,b)=>{const p=rgb(a),q=rgb(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<115};
export function patterns(list){for(const d of [...list].filter(d=>d.gear?.level>=2).sort((a,b)=>hash(a.gear.team)-hash(b.gear.team))){const g=d.gear,t=g.team;if(given.has(t))continue;let p=Number.isInteger(g.pat)?g.pat%PATS:hash(t)%PATS;for(let n=0;n<PATS&&[...given.values()].some(o=>o.p===p&&near(o.a,g.col[0]));n++)p=(p+1)%PATS;given.set(t,{p,a:g.col[0]})}}
const patOf=g=>given.get(g.team)?.p??hash(g.team)%PATS;
const short=(s,n=13)=>{s=String(s||'').toUpperCase();if(s.length<=n)return s;const w=s.split(' ');let o='';for(const q of w){if(o&&(o+' '+q).length>n)break;o=o?o+' '+q:q}return o};
// teams without a sponsor of their own carry the partners of the championship
const partners=g=>g.sponsor?.length||!(g.level>=2)?g.sponsor||[]:[0,3].map(i=>BRANDS[(hash(g.team)+i)%8][0].split(' ')[0]);
export const key=d=>d.art+'|'+d.num+'|'+d.last+'|'+(d.gear?JSON.stringify(d.gear):'');
const T_=c=>(t,x,y,s,col,wmax,{sy=.7,it='italic ',f=F,rot=0,out,w=900}={})=>{if(!t)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(1,sy);c.font=`${w} ${it}${s}px ${f}`;c.textAlign='center';c.textBaseline='middle';if(out){c.lineJoin='round';c.lineWidth=s*.16;c.strokeStyle=out;c.strokeText(t,0,0,wmax)}c.fillStyle=col;c.fillText(t,0,0,wmax);c.restore()};
const P_=c=>(col,p)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()};
const rng=s=>{let r=(s>>>0)%2147483646+1;return()=>(r=(r*16807)%2147483647)/2147483647};
// how shiny the artwork is travels in the alpha channel: .75 dull, 1 full gloss
const shine=(c,W,H,g)=>{if(g>=1)return;c.save();c.globalCompositeOperation='destination-in';c.fillStyle=`rgba(0,0,0,${.752+.248*g})`;c.fillRect(0,0,W,H);c.restore()};
export const glossOf=d=>!d.gear?1:[.12,.62,.86,1][d.gear.level]??1;

// ================================================================ bodywork, 1024 x 1024. Nose: y 250 to 512, front lip at the bottom. Side pods: y 512 to 768, left and right half. Number panel: below, x up to 358. Rear bumper: the rest
export function livery(c,d){const W=1024,H=1024,g=d.gear,num=String(d.num),last=d.last.toUpperCase();if(!g){before(c,d.art??0,num,d.last);if(KZ())fairing(c,d);return}
  const[a0,b0,c0]=g.col,L=g.level,seed=hash(d.last+num),R=rng(seed),txt=T_(c),poly=P_(c),X=512,sp=partners(g),w=g.wear??[.8,.3,.15,.05][L];
  const pods=f=>{for(const s of[0,1]){const x0=s*512;c.save();c.beginPath();c.rect(x0,512,512,256);c.clip();f(x=>{if(KZ())x=512-x;return s?x0+512-x:x0+x},s);c.restore()}};
  const plate=(x,y,W_,H_,s,rot=0,o={})=>{c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=o.bg||(KZ()?YEL:WH);c.beginPath();c.roundRect(-W_/2,-H_/2,W_,H_,o.r??12);c.fill();if(o.edge){c.lineWidth=o.lw||7;c.strokeStyle=o.edge;c.stroke()}c.restore();txt(num,x,y+s*.03,s,'#0c0d10',W_*.9,{sy:.86,it:'',rot,f:o.f||F})};
  if(L===0){ // bought used: one colour or bare white plastics, tape, one panel off another kart
    const bare=lum(a0)>.6,base=old_(a0,w*.8),ink=on(base),mark=old_(apart(b0,a0),w*.6),rot=()=>(R()-.5)*.15,odd=seed%3===2?-1:seed>>4&1,alien=old_(bare?['#2a4f9a','#a32020','#d8a81c','#24262b','#2f7d4c'][seed%7%5]:'#e4e3dc',w);
    c.fillStyle=base;c.fillRect(0,0,W,H);const tape=(x0,y0,x1,y1,s,col)=>{c.save();c.lineWidth=s;c.strokeStyle=col;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.lineWidth=1.5;c.strokeStyle='rgba(0,0,0,.28)';c.beginPath();const q=s/2;c.moveTo(x0,y0-q);c.lineTo(x1,y1-q+2);c.moveTo(x0,y0+q);c.lineTo(x1,y1+q-1);c.stroke();c.restore()};
    if(seed%2){tape(X-150,240,X-172,512,40,mark);if(seed%4>1)tape(X-96,240,X-112,512,12,mark)}else tape(0,404,1024,392+R()*22,34,mark);
    pods((m,s)=>{const o=s===odd;if(o){c.fillStyle=alien;c.fillRect(s*512,512,512,256)}const bg=o?alien:base;if(!o)tape(m(0),700,m(512),712+R()*10,30,mark);
      if(o){c.fillStyle=mix(alien,'#ffffff',.28);c.save();c.translate(m(330),640);c.rotate(.03);c.fillRect(-120,-34,240,64);c.fillStyle=alien;for(let i=0;i<9;i++)c.fillRect(-125+R()*230,-36+R()*60,8+R()*30,3+R()*9);c.restore()} // where the last owner's sticker was
      plate(m(105),628,128,118,104,rot(),{r:3,f:PLAIN});txt(last,m(330),o?694:640,54,on(bg),270,{it:'',f:PLAIN,w:700,sy:.8,rot:(R()-.5)*.03})});
    if(sp[0]){c.save();c.translate(X+(seed%2?80:0),462);c.rotate(rot()*.4);c.fillStyle=WH;c.fillRect(-112,-24,224,48);c.restore();txt(short(sp[0]),X+(seed%2?80:0),464,40,'#1c1d22',205,{it:'',f:PLAIN,w:700,sy:.8})}
    plate(179,866,204,150,150,rot(),{r:4,f:PLAIN});txt(last,179,982,36,ink,250,{it:'',f:PLAIN,w:700,sy:.85});
    tape(358,790,1024,784,20,mark);plate(470,890,120,112,92,rot(),{r:3,f:PLAIN});plate(912,890,120,112,92,rot(),{r:3,f:PLAIN})}
  else{const a=old_(a0,w*.35),b=old_(apart(b0,a0,1.45),w*.35),k=old_(apart(c0,b,1.45),w*.35),p=L===1?(d.art??seed)%5:patOf(g),name=L===1?short(sp[0]):short(g.team),two=L===1?short(sp[1]):short(sp[0]),three=L===1?'':short(sp[1]);
    c.fillStyle=a;c.fillRect(0,0,W,H);const nose=[],mir=(col,q)=>{for(const s of[-1,1])poly(col,q.map(([x,y])=>[X+s*x,y]))};let mid=a,side=a; // the ground the lettering stands on
    if(L===1){ // the driver's own design, cut by a friend: two colours and a line
      if(p===0){mir(b,[[70,250],[250,512],[430,512],[190,250]]);side=a}else if(p===1){poly(b,[[0,360],[1024,300],[1024,512],[0,512]]);poly(k,[[0,346],[1024,286],[1024,300],[0,360]]);mid=side=b}else if(p===2){mir(b,[[512,250],[330,250],[150,512],[512,512]]);side=b}else if(p===3){poly(b,[[X-120,240],[X+120,240],[X+165,512],[X-165,512]]);mid=b}else{mir(b,[[200,250],[290,250],[250,512],[160,512]]);side=a}
      pods(m=>{poly(b,[[m(0),768],[m(0),660],[m(512),700],[m(512),768]]);poly(k,[[m(0),650],[m(0),660],[m(512),700],[m(512),690]]);if(p>2)poly(b,[[m(400),512],[m(470),512],[m(512),570],[m(512),650]]);plate(m(92),600,124,112,100,0,{edge:b});txt(name,m(320),620,76,on(a),300,{sy:.8});txt(last,m(300),732,42,on(b),300,{sy:.8})});
      poly(b,[[358,900],[1024,860],[1024,1024],[358,1024]])}
    else{ // team and works karts: one pattern for every kart of the team
      const crisp=L===3,edge=(q,t)=>poly(k,q.map(([x,y])=>[x,y+t])),E=crisp?16:10;
      if(p===0){mir(k,[[60,240],[110,240],[330,512],[270,512]]);mir(b,[[110,240],[512,240],[512,512],[330,512]]);side=b}
      else if(p===1){poly(k,[[X-190-E,240],[X+190+E,240],[X+E,560],[X-E,560]]);mir(b,[[190+E,240],[512,240],[512,512],[E,512]]);poly(a,[[X-190,240],[X+190,240],[X+110,512],[X-110,512]]);side=b}
      else if(p===2){for(let i=0;i<4;i++)mir(i%2?k:b,[[210+i*62,240],[250+i*62,240],[180+i*62,512],[140+i*62,512]])}
      else if(p===3){poly(b,[[0,376],[1024,376],[1024,512],[0,512]]);poly(k,[[0,376-E],[1024,376-E],[1024,376],[0,376]]);mid=side=b}
      else if(p===4){poly(b,[[0,240],[600,240],[430,512],[0,512]]);poly(k,[[600,240],[600+E*2,240],[430+E*2,512],[430,512]]);mid=null;side=null}
      else if(p===5){c.fillStyle=b;for(let i=0;i<9;i++)for(let j=0;j<5;j++)if((i+j)%2){const z=52*(1-j*.13);for(const s of[-1,1])c.fillRect(X+s*(210+i*36)-z/2,500-j*52-z/2,z,z)}}
      else if(p===6){mir(b,[[0,240],[150,240],[240,512],[0,512]]);mir(k,[[150,240],[150+E*1.6,240],[240+E*1.6,512],[240,512]]);mid=b}
      else{mir(b,[[512,330],[230,290],[300,400],[150,512],[512,512]]);mir(k,[[512,314],[205,270],[270,396],[118,512],[150,512],[300,400],[230,290],[512,330]]);side=b}
      pods(m=>{let q; // the same pattern on the side
        if(p===0)q=[[230,512],[512,512],[512,768],[110,768]];else if(p===1)q=[[0,768],[0,690],[512,570],[512,768]];else if(p===2)for(let i=0;i<4;i++)poly(i%2?k:b,[[m(420+i*34),512],[m(442+i*34),512],[m(352+i*34),768],[m(330+i*34),768]]);else if(p===3)q=[[0,768],[0,676],[512,676],[512,768]];else if(p===4)q=[[0,512],[300,512],[190,768],[0,768]];
        else if(p===5){for(let i=0;i<14;i++)for(let j=0;j<3;j++)if((i+j)%2){c.fillStyle=b;c.fillRect(m(i*37)-(m(1)<m(0)?37:0),768-(j+1)*24,37,24)}}else if(p===6)q=[[380,512],[512,512],[512,768],[470,768]];else q=[[512,560],[250,540],[330,650],[90,768],[512,768]];
        if(q){const t=p===1||p===3?[0,-E]:[-E,0];poly(k,q.map(([x,y])=>[m(x+t[0]*1.2),y+t[1]]));poly(b,q.map(([x,y])=>[m(x),y]))}
        const s_=crisp?96:84;plate(m(82),606,122,116,104,0,{edge:k});const ground=p===0||p===7?b:a;txt(name,m(322),628,s_,on(ground),330,{sy:.86,out:p===3||p===5?0:on(ground)===DK?'#ffffff':DK});txt(last,m(110),716,40,on([3,4].includes(p)?b:a),180,{sy:.8,out:p===1||p===5||p===7||p===0?(on(a)===DK?'#ffffff':DK):0});txt(two,m(360),728,42,on([0,1,3,7].includes(p)?b:a),210,{sy:.8,out:p===2||p===5||p===4?(on(a)===DK?'#ffffff':DK):0});if(three)txt(three,m(330),548,30,on(ground),200,{sy:.8})});
      if(crisp){c.save();c.globalAlpha=.5;for(const[x0,y0]of[[0,262],[1024,262]])for(let i=0;i<11;i++)for(let j=0;j<6;j++){const z=7*(1-i/12);c.fillStyle=k;c.beginPath();c.arc(x0+(x0?-1:1)*(14+i*20+(j%2)*10),y0+j*17,z,0,7);c.fill()}c.restore();poly(k,[[0,506],[1024,506],[1024,512],[0,512]])}
      poly(p%2?b:k,[[358,940],[1024,940],[1024,1024],[358,1024]]);poly(p%2?k:b,[[358,930],[1024,930],[1024,942],[358,942]])}
    const O=q=>q?0:'#ffffff',lt=mid||WH;if(KZ())txt(name,X,487,44,mid?on(mid):DK,200,{out:mid?0:'#ffffff'});else txt(name,X,L===3?448:452,L===3?92:L===2?84:74,mid?on(mid):DK,p===6&&L>1?330:p===3&&L===1?230:300,{out:L>1&&mid&&p!==3?(on(mid)===DK?'#ffffff':DK):O(mid)});if(two)for(const s of[-1,1])txt(two,X+s*330,446,42,side?on(side):DK,180,{out:side&&p!==2&&p!==5&&p!==7?0:on(side||WH)===DK?'#ffffff':DK});
    // number panel in front of the driver
    c.fillStyle=a;c.fillRect(0,768,358,256);poly(b,[[0,1024],[0,L===1?968:944],[358,L===1?920:944],[358,1024]]);if(L>1){poly(k,[[0,936],[358,936],[358,946],[0,946]])}plate(179,856,206,144,162,0,{edge:L>1?k:0});txt(last,179,982,L===1?38:44,on(b),240,{sy:.82});
    // rear bumper
    txt(name,691,L===1?830:856,L===1?66:88,on(a),270,{sy:.95});if(two)txt(two,691,982,46,on(L===1?b:p%2?b:k),250,{sy:.9});plate(448,864,112,112,92,0,{edge:L>1?k:0});plate(934,864,112,112,92,0,{edge:L>1?k:0});
    if(g.badge){const B=g.badge,q=old_(B.a,w*.3),z=apart(B.b,B.a,2.6),e=apart(q,a,1.5)===q?on(q):on(a); // the program that pays: band over the nose, badge at the number, its mark at the back
      const sh=short(B.short||B.name,9);poly(e,[[0,288],[1024,288],[1024,378],[0,378]]);poly(q,[[0,296],[1024,296],[1024,370],[0,370]]);for(const x of[150,X,874])txt(sh,x,335,70,z,210,{sy:.78});
      const disc=(x,y,r)=>{c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,r+5,0,7);c.fill();c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,7);c.fill();txt(sh,x,y+2,r*.95,z,r*1.7,{sy:.9})};disc(306,912,40);disc(52,912,40);
      pods(m=>{poly(e,[[m(420),512],[m(512),512],[m(512),586],[m(420),586]]);poly(q,[[m(426),512],[m(512),512],[m(512),580],[m(426),580]]);txt(sh,m(469),548,34,z,80,{sy:.9})});poly(q,[[590,768],[792,768],[770,802],[612,802]]);txt(sh,691,786,30,z,150,{sy:.9})}}
  if(KZ())fairing(c,d);
  // use: scuffs, scratches, stone chips, rubber, and on old plastics long white grazes where it met others
  const n=60+w*420;for(let i=0;i<n;i++){const x=R()*W,y=R()*H;c.strokeStyle=`rgba(${R()<.6?'20,20,20':'225,225,220'},${R()*(.14+w*.3)})`;c.lineWidth=.5+R()*(1+w*1.6);c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*(40+w*90),y+(R()-.5)*(6+w*10));c.stroke()}
  for(let i=0;i<120+w*700;i++){c.fillStyle=`rgba(15,14,12,${R()*.42})`;c.fillRect(R()*W,440+R()*72,1+R()*2,1+R()*2)}
  if(w>.4){for(let i=0;i<w*16;i++){const x=R()*W,y=520+R()*240,l=30+R()*110;c.strokeStyle=`rgba(${i%3?'232,230,222':'28,27,25'},${.25+R()*.35})`;c.lineWidth=2+R()*5;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y+(R()-.5)*14,x+l,y+(R()-.5)*18);c.stroke()}const q=c.createLinearGradient(0,470,0,512);q.addColorStop(0,'rgba(38,33,26,0)');q.addColorStop(1,`rgba(38,33,26,${w*.5})`);c.fillStyle=q;c.fillRect(0,470,W,42)}
  shine(c,W,H,glossOf(d))}

// gearbox karts: the long fairing over the nose lies on its side in y 0 to 240 (top end at x 12, 600 px to the metre, middle at y 120); yellow number fields are the rule in this class. Dark patches: insides of the panels
const KZ=()=>globalThis.VKR_KZ,YEL='#ffd500';
function fairing(c,d){const g=d.gear,L=g?g.level:2,w=g?g.wear??[.8,.3,.15,.05][L]:.1,q=kartColours(d),a=old_(q[0],w*.4),b=old_(apart(q[1],q[0],1.45),w*.4),k=old_(apart(q[2],b,1.45),w*.4),P=P_(c),t=T_(c),M=120,mir=(col,p)=>{for(const s of[-1,1])P(col,p.map(([x,y])=>[x,M+s*y]))},v=hash(g?.team||d.last)%3,name=short(g?(L===1?g.sponsor?.[0]:L>1?g.team:'')||'':BRANDS[(d.art??0)%8][0].split(' ')[0],10);
  const up=(s,x,z,col,m,o={})=>t(s,x,M,z,col,m,{sy:.86,rot:-Math.PI/2,...o});c.save();c.beginPath();c.rect(0,0,690,240);c.clip();c.fillStyle=a;c.fillRect(0,0,690,240);
  if(L>0){if(v===0){mir(k,[[0,86],[250,92],[420,30],[600,16],[600,0],[690,0],[690,130],[0,130]]);mir(b,[[0,96],[256,101],[440,40],[600,24],[690,24],[690,130],[0,130]])}
    else if(v===1){mir(b,[[232,0],[300,130],[420,130],[330,0]]);mir(k,[[330,0],[420,130],[436,130],[346,0]]);mir(b,[[470,0],[560,130],[690,130],[690,0]])}
    else{P(b,[[336,0],[690,0],[690,240],[336,240]]);mir(k,[[0,100],[336,64],[336,76],[0,112]]);mir(b,[[0,112],[336,76],[336,130],[0,130]]);mir(a,[[490,0],[560,30],[620,0]])}}
  const f=o=>[[30-o,-44-o],[30-o,44+o],[66,78+o],[178,78+o],[226+o*1.4,34+o*.6],[226+o*1.4,-34-o*.6],[178,-78-o],[66,-78-o]].map(([x,y])=>[x,M+y]);P(L?k:a,f(5));P(YEL,f(0));t(String(d.num),124,M,150,'#0c0d10',134,{sy:.92,it:'',rot:-Math.PI/2});
  if(name)up(name,284,38,v===1&&L>0?on(b):on(a),112,{out:v===1&&L>0?0:on(a)===DK?'#ffffff':DK});const base=v===2?b:a;if(name&&L>1)up(name,452,40,on(base),v===0?70:140);
  c.restore();c.fillStyle='#0b0b0c';c.fillRect(700,4,64,56);c.fillRect(988,256,36,30);c.fillRect(0,752,1024,16)}

// ================================================================ helmet, 1024 x 512, wrapped round: the design belongs to the driver for life; what changes is how much of it was paid for and who is printed on it
export function helmet(c,d){const id=d.art??0,last=d.last.toUpperCase(),g=d.gear,L=g?g.level:-1,[a,b,c0]=own(id),v=(id*3+1)%5,alt=['#ffffff',DK,'#e9e2cf','#0f1b4d'][id%4],W=1024,H=512,y=t=>(90-t)/180*H,x=p=>W/2+p/360*W,ground=v%2?alt:a;c.fillStyle=L===0?old_(ground,(g.wear??.8)*.6):ground;c.fillRect(0,0,W,H);
  const band=(f,q,col)=>{c.fillStyle=col;c.beginPath();for(let p=-180;p<=180;p+=3)c.lineTo(x(p),y(f(p)));for(let p=180;p>=-180;p-=3)c.lineTo(x(p),y(q(p)));c.fill()},w=p=>Math.abs(p)/180,R=Math.PI/180;
  const t=(s,p,e,z,col,o)=>{if(!s)return;c.save();c.translate(x(p),y(e));c.scale(.62,1);c.font=o?.plain?`700 ${z}px ${PLAIN}`:`900 italic ${z}px ${F}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;if(!o){c.lineJoin='round';c.lineWidth=g?8:5;c.strokeStyle=g?'rgba(12,14,18,.92)':'rgba(0,0,0,.35)';c.strokeText(s,0,0)}c.fillText(s,0,0,o?.w);c.restore()};
  if(L===0){ // the shop's plain helmet in the driver's colour, one stripe of the later design
    const col=old_(apart(v%2?a:b,ground,1.7),.35),ink=on(ground);if(v===1||v===2){for(const p of[-180,0,180]){c.fillStyle=col;c.fillRect(x(p)-26,0,52,H)}}else band(p=>44-50*w(p),p=>33-50*w(p),col);
    for(const s of[-1,1])t(last,s*104,-14,32,ink,{plain:1});const q=rng(hash(last));for(let i=0;i<150;i++){const X=q()*W,Y=q()*H;c.strokeStyle=`rgba(${i%2?'20,20,20':'235,235,230'},${q()*.35})`;c.lineWidth=.6+q()*1.6;c.beginPath();c.moveTo(X,Y);c.lineTo(X+(q()-.5)*34,Y+(q()-.5)*14);c.stroke()}shine(c,W,H,.2);return}
  if(v===0){band(p=>62-40*w(p),p=>42-62*w(p),b);band(p=>41-62*w(p),p=>36-62*w(p),c0);band(p=>-20-30*w(p),p=>-80,b)}
  if(v===1){for(let i=0;i<8;i++)band(p=>86,p=>30+25*Math.cos(p*R*4+i),i%2?a:b);band(p=>-26+10*Math.cos(p*R*2),p=>-32+10*Math.cos(p*R*2),b);band(p=>-34,p=>-90,a)}
  if(v===2){c.fillStyle=b;for(let p=-180;p<180;p+=60){c.beginPath();c.moveTo(x(p),y(90));c.lineTo(x(p+38),y(90));c.lineTo(x(p+58),y(-5));c.lineTo(x(p+44),y(-5));c.fill()}band(p=>-24,p=>-30,c0);band(p=>-34,p=>-90,c0)}
  if(v===3){band(p=>70+6*Math.sin(p*R*3),p=>44+12*Math.sin(p*R*3+1),a);band(p=>40+12*Math.sin(p*R*3+1),p=>32+12*Math.sin(p*R*3+1),b);band(p=>-8-16*Math.cos(p*R),p=>-60,a);band(p=>-4-16*Math.cos(p*R),p=>-8-16*Math.cos(p*R),b)}
  if(v===4){band(p=>90,p=>55-20*Math.cos(p*R),b);band(p=>53-20*Math.cos(p*R),p=>47-20*Math.cos(p*R),c0);band(p=>-30+12*Math.cos(p*R),p=>-90,b)}
  const br=!g?BRANDS[id%8][0].split(' ')[0]:L===1?short(g.sponsor?.[0]):short(g.team),b2=!g?BRANDS[(id+2)%8][0].split(' ')[0]:L===1?short(g.sponsor?.[1]):short(partners(g)[0]),B=g?.badge;
  if(B){const z=apart(B.b,B.a,2.6),e=on(B.a);band(p=>49,p=>22,e);band(p=>47,p=>24,B.a);const s=short(B.short||B.name,9);for(const p of[-180,-90,0,90,180])t(s,p,35.5,48,z,{w:190})}else t(br,0,31,40,'#fff');
  for(const s of[-1,1]){t(last,s*118,-10,38,'#fff');t(B?br:b2,s*52,-46,30,'#fff')}if(!B)for(const p of[180,-180])t(last,p,20,44,'#fff');else for(const p of[180,-180])t(last,p,8,40,'#fff');if(g)shine(c,W,H,[.2,.75,.9,1][L])}

// ================================================================ suit: three cloth colours, lettering, and what is printed on chest and back
export function suitOf(d){const g=d.gear,n=d.art??0;if(!g){const[a,b,c]=own(n),z=n%3;return{s:[z===0?'#f1f1ee':z===1?a:c,z===0?a:z===1?c:a,b],ink:z===0?'#14161c':'#ffffff',cap:[a,b]}}
  const[a,b,c]=g.col,L=g.level,h=hash(d.last+d.num),w=g.wear??[.8,.3,.15,.05][L];let s,cap=[a,apart(b,a)];
  if(L===0){const m=typeof g.suit==='string'?mix(g.suit,'#8a8a86',.06):['#25272d','#1d2b4c','#5a2024','#3b3e45','#23262b','#28402f'][h%6],q=old_(m,w);s=[q,mix(q,'#000000',.16),mix(q,'#b9b6ae',h%2?.10:.34)];cap=[mix(m,'#6b6a66',.3),mix(m,'#000000',.2)]}
  else{const z=(Number.isInteger(g.suit)?g.suit:L===1?n:hash(g.team))%3,main=z===0?'#f1f1ee':z===1?a:lum(c)<lum(a)&&lum(c)<.2?c:'#17191f',two=apart(z===0?a:z===1?apart(c,a):a,main);s=[main,two,apart(b,main,1.3)].map(q=>old_(q,w*.35));if(Array.isArray(g.suit)&&g.suit.length>=3)s=g.suit.slice(0,3)}
  if(g.badge){s[2]=apart(g.badge.a,s[0],1.25)===g.badge.a?g.badge.a:apart(g.badge.b,s[0]);cap=[g.badge.a,apart(g.badge.b,g.badge.a)]}
  return{s,ink:L===0?'#d3d0c7':on(s[0]),cap}}
export function print(c,x,y,W,H,d){const g=d.gear,last=d.last.toUpperCase(),z=W/512;c.save();c.clearRect(x,y,W,H);c.beginPath();c.rect(x,y,W,H);c.clip();c.translate(x,y);c.scale(z,H/256);c.fillStyle='#fff';const t=T_(c);
  if(!g){t(BRANDS[(d.art??0)%8][0].split(' ')[0],256,70,92,'#fff',470,{sy:1});t(last,256,192,84,'#fff',470,{sy:1,it:'',w:800})}
  else if(g.level===0)t(last,256,140,58,'#fff',330,{sy:1,it:'',f:PLAIN,w:700});
  else{const B=g.badge,top=short(g.level===1?g.sponsor?.[0]:g.team);if(B){t(short(B.short||B.name,9),256,38,62,'#fff',300,{sy:1});c.fillRect(60,72,392,7);t(top,256,122,80,'#fff',480,{sy:1});t(last,256,208,76,'#fff',470,{sy:1,it:'',w:800})}else{t(top,256,76,g.level===1?78:100,'#fff',485,{sy:1});if(g.level===3)c.fillRect(40,130,432,8);t(last,256,196,g.level===3?92:80,'#fff',470,{sy:1,it:'',w:800})}}
  c.restore()}
// bare metal of the frame: tired and grey at first, the team's own colour later
export const frameOf=(d,i)=>{const F_=['#b8b9bb','#c8102e','#111318','#d8a400'];if(!d.gear)return F_[i%4];const g=d.gear;return g.level===0?['#5d5c59','#6b655c','#4a4b4d'][hash(d.last)%3]:g.level===1?'#a9aaac':g.level===3?apart(g.col[0],'#0a0a0a',1.8):F_[hash(g.team)%4]};

// ================================================================ before there was gear
function before(c,id,num,last){const W=1024,H=1024,[a,b,c0]=own(id),v=id%5,q=id*7919%97,lm=h=>{const k=new THREE.Color(h);return k.r*.3+k.g*.6+k.b*.1},on=h=>lm(h)>.35?DK:'#ffffff',T=T_(c),txt=(t,x,y,s,col,wmax,sy=.7,it='italic ')=>T(t,x,y,s,col,wmax,{sy,it}),poly=P_(c);
  c.fillStyle=a;c.fillRect(0,0,W,H);
  // nose: canvas 0..512, front lip at the bottom
  const X=512;if(v===0){for(const s of[-1,1])poly(b,[[X+s*70,250],[X+s*250,512],[X+s*430,512],[X+s*190,250]]);for(const s of[-1,1])poly(c0,[[X+s*205,250],[X+s*445,512],[X+s*470,512],[X+s*222,250]])}
  else if(v===1){poly(b,[[0,360],[1024,300],[1024,512],[0,512]]);poly(c0,[[0,346],[1024,286],[1024,300],[0,360]])}
  else if(v===2){for(const s of[-1,1]){poly(b,[[X+s*512,250],[X+s*330,250],[X+s*150,512],[X+s*512,512]]);poly(c0,[[X+s*330,250],[X+s*306,250],[X+s*126,512],[X+s*150,512]])}}
  else if(v===3){poly(b,[[X-90,240],[X+90,240],[X+130,512],[X-130,512]]);poly(c0,[[X-104,240],[X-90,240],[X-130,512],[X-150,512]]);poly(c0,[[X+104,240],[X+90,240],[X+130,512],[X+150,512]])}
  else for(let i=0;i<9;i++){const x=i*128-60;poly(i%2?b:a,[[x,250],[x+90,250],[x-20,512],[x-110,512]])}
  const br=BRANDS[id%8][0].split(' ')[0],b2=BRANDS[(id+3)%8][0].split(' ')[0];txt(br,X,455,v===3?64:78,on(v===1||v===3?b:a),v===3?215:v===0?300:270);txt(b2,185,440,40,on(v===0||v===3?a:b),190);txt(b2,839,440,40,on(v===0||v===3?a:b),190);
  // side pods 512..768: left half = left pod, right half = right pod
  for(const s of[0,1]){const x0=s*512;c.save();c.beginPath();c.rect(x0,512,512,256);c.clip();const m=x=>s?x0+512-x:x0+x;poly(b,[[m(0),768],[m(0),640],[m(190),600],[m(512),690],[m(512),768]]);poly(c0,[[m(0),640],[m(0),624],[m(190),584],[m(512),674],[m(512),690],[m(190),600]]);
    if(v>2)poly(b,[[m(360),512],[m(430),512],[m(512),600],[m(512),660]]);txt(br,m(270),668,96,on(b)===on(a)?on(a):'#ffffff',330,.86);txt(String(num),m(75),596,100,on(a),120,.9);txt(b2,m(400),590,40,on(a),170);c.restore()}
  // number panel 768..1024, u 0..358
  c.fillStyle=a;c.fillRect(0,768,358,256);poly(b,[[0,1024],[0,960],[358,900],[358,1024]]);c.fillStyle='#fbfbf8';c.beginPath();c.roundRect(76,788,206,150,14);c.fill();txt(String(num),179,868,168,'#0c0d10',190,.86,'');txt(last.toUpperCase(),179,978,40,on(b),220,.8);
  // rear bumper
  c.fillStyle=c0;c.fillRect(358,768,666,256);poly(a,[[358,768],[560,768],[500,1024],[358,1024]]);poly(a,[[1024,768],[822,768],[882,1024],[1024,1024]]);txt(b2,691,880,84,on(c0),250,.95);c.fillStyle='#fbfbf8';c.fillRect(395,826,92,104);c.fillRect(895,826,92,104);txt(String(num),441,880,84,'#0c0d10',84,.9,'');txt(String(num),941,880,84,'#0c0d10',84,.9,'');
  // race wear: scuffs, stone chips, rubber
  let r=q*13+7;const rn=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<260;i++){const x=rn()*W,y=rn()*H;c.strokeStyle=`rgba(${rn()<.6?'20,20,20':'225,225,220'},${rn()*.28})`;c.lineWidth=.5+rn()*2;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rn()-.5)*70,y+(rn()-.5)*9);c.stroke()}for(let i=0;i<500;i++){c.fillStyle=`rgba(15,14,12,${rn()*.4})`;c.fillRect(rn()*W,440+rn()*72,1+rn()*2,1+rn()*2)}}
