
const MANY=new Map(MORE.split('\n').map(x=>{const[c,f,l]=x.split('|');return[c,[f.split(' '),l.split(' ')]]}));
export const GIRLS=new Set([...MANY.values()].flatMap(([f])=>f.filter((_,i)=>i%2)));
// who already has which name. keep: {id:[first,last]} drivers who keep the name they had
export const names=(taken=[],keep={})=>{const b={full:new Set,n:new Map,kin:new Map,keep};for(const x of taken)enter(b,x);for(const k in keep)enter(b,keep[k].join(' '));return b};
const enter=(b,x)=>{if(b.full.has(x))return;b.full.add(x);const l=x.slice(x.indexOf(' ')+1);b.n.set(l,(b.n.get(l)||0)+1)};
// the name of a new driver. old: [first names, surnames] of the country as they were. No full name is given twice, and a surname that few people have comes first.
// Some get the surname of a driver they are brother or sister to: kinOf decides that by the two ids, so here only the name has to follow
export function nameFor(b,seed,uid,nat,age,old){const K=b.keep[uid],M=MANY.get(nat)||[[],[]],F=[...old[0],...M[0]],L=[...old[1],...M[1]],R=rng(`${seed}/${uid}/name`),since=+(/-s(\d+)$/.exec(uid)?.[1]||1),born=since-age,G=b.kin.get(nat)||b.kin.set(nat,[]).get(nat);let f,l;const odd=/^w/.test(uid)?1:0;   // karts and cars name their newcomers apart from each other, so each has its own half of all the names
  if(K)[f,l]=K;else{let sib=null;if(R()<.16&&!/^w/.test(uid))sib=G.find(p=>p.id!==uid&&Math.abs(p.born-born)<=7&&Math.abs(p.born-born)>0&&!p.two&&u1([uid,p.id].sort().join('+')+'/kin')<.055);
    if(sib){l=sib.l;sib.two=1}else for(let i=0,m=1e9;i<9;i++){const x=L[Math.floor(R()*L.length)],n=b.n.get(x)||0;if(n<m){m=n;l=x}}
    for(let i=0;i<300;i++){f=F[Math.floor(R()*F.length)];if(!b.full.has(f+' '+l)&&hash(f+l)%2===odd)break;if(i>60)l=L[Math.floor(R()*L.length)]}}
  enter(b,f+' '+l);G.push({id:uid,l,born});return[f,l]}
// an older career: every text of the save that belongs to a renamed driver gets the new name. M: id → [old first, old last, new first, new last]
export function renamed(S,M,skip){const all=new Map;for(const k in M){const[a,b,c,d]=M[k],x=a+' '+b;all.set(x,all.has(x)&&all.get(x)!==c+' '+d?null:c+' '+d)}
  const walk=(o,ids)=>{const V=Object.entries(o),here=V.map(([k,v])=>typeof v==='string'&&M[v]||M[k]&&typeof v==='object'&&null).filter(Boolean),I=here.length?here:ids;
    for(const[k,v]of V){if(typeof v==='string'){let t=v;for(const[a,b,c,d]of I){if(t===a)t=c;else if(t===b)t=d;else if(t.includes(a+' '+b))t=t.split(a+' '+b).join(c+' '+d);else if(I===here&&here.length===1&&t.length>b.length&&new RegExp(`(^|[^\\p{L}])${b}([^\\p{L}]|$)`,'u').test(t))t=t.split(b).join(d)}
        if(t===v&&/ /.test(v))for(const[x,y]of all)if(y&&v.includes(x)){t=t.split(x).join(y);break}
        if(t!==v)o[k]=t}else if(v&&typeof v==='object'&&!(o===S&&skip.includes(k)))walk(v,M[k]?[M[k]]:I===here&&here.length===1?here:[])}};
  walk(S,[])}
