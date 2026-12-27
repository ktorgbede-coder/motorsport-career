// Held up in qualifying: the team of the car on the fast lap reports it, the stewards look at it after the flag and may move the offender back on the grid.
// As in real single-seater racing the penalty is places on the grid, usually three, because a qualifying session has no race time to add seconds to.
// Pure logic, mixed into Race by race.js next to pitwall.js.
//   w.bk      Map id -> {lost, aside, t}: seconds this car lost behind somebody on a slow lap, and how much of that time the other one was off the line
//   race.claims [{id: offender, other: victim, lap, t, lost, moved, warned, hit, own}]   own: seen by race control, nobody had to report it
//   race.blocks() -> [{...claim, places, res: 'grid'|'warn'|'none'}]   race.gridAfter() -> the cars in the order of the grid, after the penalties
const cl=(x,a,b)=>x<a?a:x>b?b:x,hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
const KEEP=.9,BACK=3,HARD=5;                                      // seconds that are worth a report, places for blocking, places when it ended in a crash or happened again
export const blocking={
  // called by the driver's brain while a fast lap loses time behind car o
  qHeld(k,o,s){if(o.stage==='fly'||o.out||o.rail||o.spin)return;const w=k.wall,M=w.bk||(w.bk=new Map());let b=M.get(o.id);if(!b)M.set(o.id,b={lost:0,aside:0,warned:false});b.lost+=s;if(o.asd)b.aside+=s;if(this.t-(o.wall?.warnT??-99)<20)b.warned=true},
  // a fast car and a slow one have touched
  qTouch(a,b,force){if(!this.qs||force<3)return;const p=x=>x.wall?.phase==='push',k=p(a)?a:p(b)?b:null,o=k===a?b:a;if(!k||p(o)||o.rail||k.rail)return;const w=k.wall,M=w.bk||(w.bk=new Map());let x=M.get(o.id);if(!x)M.set(o.id,x={lost:0,aside:0,warned:false});x.hit=Math.max(x.hit||0,force);
    // off the line: at the edge of the road or beyond. Then the fast one was the careless one
    x.edge=!!o.asd&&Math.abs(o.b.d)>3.4;this.qReport(k)},
  // the lap is over, given up or ruined: does the team go to the stewards?
  qReport(k){const w=k.wall,M=w.bk;w.bk=null;if(!M)return;let id=null,b=null;for(const[i,x]of M)if(!b||x.lost+(x.hit?9:0)>b.lost+(b.hit?9:0)){id=i;b=x}if(!b||!(b.hit&&!b.edge)&&b.lost<KEEP)return;
    const C=this.claims||(this.claims=[]);if(C.some(c=>c.id===id&&c.other===k.id&&c.lap===k.lap))return;
    const own=!!b.hit||b.lost>1.6;if(!own&&hash(this.seed+'/'+k.id+'/'+k.lap+'/claim')>.45+.5*w.wq)return;                                    // a weaker pit wall lets it pass
    C.push({id,other:k.id,lap:k.lap,t:this.t,lost:b.lost,moved:b.lost>0?cl(b.aside/b.lost,0,1):0,warned:b.warned,hit:b.hit||0,edge:!!b.edge,own});this.ev('claim',k.id,id,{lost:b.lost,hit:!!b.hit,own});this.say(k,b.hit?'crashed':'report','wall',id,{x:this.karts.find(x=>x.id===id)?.drv.last||'that car'})},
  // after the flag. The later cases of a driver weigh more than the first one
  blocks(){if(this.ruled_&&this.ruled_.n===(this.claims||[]).length)return this.ruled_.R;const seen={},R=[];
    for(const c of(this.claims||[]).slice().sort((a,b)=>a.t-b.t)){const again=seen[c.id]||0;let v=c.hit?(c.edge?.2:1.0):.50*c.lost-.40*c.moved+(c.warned?.12:0);v+=.35*again+.24*(hash(this.seed+'/'+c.id+'/'+c.other+'/'+c.lap)-.5);
      const res=v>=.80?'grid':v>=.52?'warn':'none',places=res==='grid'?(c.hit&&!c.edge||again?HARD:BACK):0;if(res!=='none')seen[c.id]=again+1;R.push({...c,res,places})}
    this.ruled_={n:(this.claims||[]).length,R};return R},
  gridAfter(){const P={};for(const b of this.blocks())if(b.places)P[b.id]=Math.min(10,(P[b.id]||0)+b.places);const n=this.order.length,G=Array(n).fill(null),rest=[];
    // everybody with a penalty takes the place he qualified in plus the penalty; the others fill the free places in their order
    this.order.forEach((k,i)=>{if(!P[k.id])return rest.push(k);let j=Math.min(n-1,i+P[k.id]);while(j<n&&G[j])j++;if(j>=n){j=n-1;while(G[j])j--}G[j]=k});for(let j=0;j<n;j++)G[j]||=rest.shift();return G}};
