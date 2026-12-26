// Families and money: who the parents are, how they look for sponsors between rounds, and what happens when nobody helps.
// Everything follows from the career's seed and the places a driver has finished in so far, so a round can always be written again exactly as it was.
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);return(h^h>>>15)>>>0};
const rng=s=>{let a=hash(s);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},cl=(x,a,b)=>x<a?a:x>b?b:x;
// parent's work, and how many people with a company they know (0 to 1)
const JOBS=[['runs a small garage',.9],['sells insurance',.85],['owns a café',.8],['is an electrician',.7],['drives a lorry',.5],['is a carpenter',.65],['teaches at a school',.45],['is a nurse',.35],['works at the town hall',.55],['farms',.5],['drives a bus',.35],['works in a warehouse',.25],['is a plumber',.65],['runs a hair salon',.7],['is an accountant',.75],['works nights at a bakery',.3]];
// local firms: name, what they are most likely to give
export const FIRMS=[['Hollis Tyres','tyres'],['Baxter Garage','tyres'],['Corner Bakery','cash'],['Mill Road Autos','fuel'],['Petra Flooring','cash'],['Delmar Plumbing','cash'],['Nordhus Tools','cash'],['Lakeside Café','cash'],['Osric Fuels','fuel'],['Tanner Roofing','cash'],['Vela Pizza','cash'],['Kestle Windows','cash'],['Orchard Vets','cash'],['Rundle Transport','fuel'],['Birch Lane Dental','cash'],['Fenwick Paints','cash'],['Marlo Electric','cash'],['Quayside Fish','cash'],['Stubbs Haulage','fuel'],['Harrow Gym','cash'],['Alder Kitchens','cash'],['Penrose Tyres','tyres'],['Copper Kettle','cash'],['Dunmore Glass','cash']];
export const GIVES={cash:'money',tyres:'new tyres',fuel:'fuel'};
const VALUE={cash:.17,tyres:.2,fuel:.09},ROUNDS=10;   // share of what a round costs the family
const LEANS=.8;                                       // a round on used tyres costs this much of a full one

export function parents(seed,uid){const R=rng(`${seed}/${uid}/parents`),u=R(),who=u<.43?'father':u<.8?'mother':u<.92?'grandfather':'aunt',j=JOBS[Math.floor(R()*JOBS.length)];return{who,job:j[0],knows:j[1],keen:.7+R()*.6,wealth:R()}}

/* One season of one family up to round r (0-based, not included). o: {seed,season,uid,pos (places so far),size,like 0..1,home (ordinary|funded|racing), seat: begins the season in a team, solo(q) is on its own money in round q,
   from: first round the rules apply to, keep: [firm,left] a deal carried over from last season, mine(q): a driver of the viewer in round q, who never stays at home}
   r-1 is the round about to be driven, so its search and its choice are known. Returns {deals:[{firm,kind,value,from,to,end}],lean[],gone[],asked,no,left (money in rounds),short} */
export function season(o,r){const P=parents(o.seed,o.uid),A=[],lean=[],gone=[],rich=o.home!=='ordinary',f=Math.min(o.from||0,ROUNDS),log=[];let asked=0,no=0;
  let money=(rich?1.6:.76+.42*P.wealth+.10*rng(`${o.seed}/${o.season}/${o.uid}/year`)()+(o.seat?.17:0))*(ROUNDS-f);
  const live=q=>A.filter(d=>d.from<=q&&(d.end==null||q<d.end)),sign=(q,i,n,old)=>{const d={firm:FIRMS[i][0],i,kind:FIRMS[i][1],value:VALUE[FIRMS[i][1]],from:q,to:Math.min(ROUNDS,q+n),end:Math.min(ROUNDS,q+n),old:!!old};A.push(d);return d};
  if(o.keep)sign(f,o.keep[0],o.keep[1],true);
  for(let q=f;q<r;q++){const R=rng(`${o.seed}/${o.season}/${o.uid}/ask/${q}`),L=live(q),x=o.pos.slice(Math.max(0,q-3),q),best=x.length?Math.min(...x):o.size/2,av=x.length?x.reduce((a,b)=>a+b,0)/x.length:o.size/2;
    // the sponsors they have: a run of poor results costs one now and then
    if(q>f+2&&x.length===3&&av>o.size*.72)for(const d of L)if(d.from<=q-3&&R()<.22){d.end=q;d.lost=true;log.push({round:q,key:'spoff',i:d.i})}
    // the evenings with the phone: three or four firms between two rounds, most say no
    const n=live(q).length,tries=2+Math.floor(R()*3*P.keen);if(n<2){const p=cl((.002+.011*P.knows+.007*o.like+(best<=3?.1:best<=o.size*.12?.05:best<=o.size/4?.02:0))*(n?.45:1)*(o.home==='racing'?1.5:1),0,.3);let hit=-1;
      for(let k=0;k<tries&&hit<0;k++){asked++;if(R()<p)hit=Math.floor(R()*FIRMS.length);else no++}
      if(hit>=0&&!A.some(d=>d.i===hit)){const d=sign(q,hit,3+Math.floor(R()*6));log.push({round:q,key:'spon',i:hit,n:d.to-q})}}
    const D=live(q),help=D.reduce((a,d)=>a+d.value,0),tyres=D.some(d=>d.kind==='tyres'),solo=o.solo(q);money+=help;
    if(!solo||rich){money-=1;continue}
    const a=money/(ROUNDS-q);   // what is there for each round still to come
    if(!o.mine(q)&&q>=3&&a<.62&&q<ROUNDS-1&&gone.at(-1)!==q-1&&R()<.55){gone.push(q);continue}
    if(a<.9&&!tyres&&q>=1&&R()<.62){lean.push(q);money-=LEANS}else money-=1}
  return{who:P.who,job:P.job,deals:A,now:live(Math.max(f,Math.min(r,ROUNDS)-1)),lean,gone,asked,no,log,left:money,per:r<ROUNDS?money/(ROUNDS-r):null,short:!rich&&(r<ROUNDS?money/(ROUNDS-r)<.75:money<-.35)}}
