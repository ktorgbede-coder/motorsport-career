p='new/director.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("import {LINES} from './physics.js';","import {LINES} from './physics.js';\nimport {PIT} from './surface.js';")
r("orbit:'Parc fermé'}","orbit:'Parc fermé',queue:'Pit lane',head:'Pit lane, head-on'}")
# pit lane positions
r("const TREE={jac","""// qualifying: the pit lane has its own positions, found by where a kart is and not by lap distance
const NOQ=new Float32Array(NS),PITCAM={exit:{name:'Pit exit',x:PIT.light.x+14.6,z:PIT.light.z-2.1,h:.62,view:3.3,shake:1},entry:{name:'Pit entry',x:-41,z:-68.05,h:2.3,view:4.6,shake:.8}};
const stage=k=>k.stage||(k.fin?'done':num(k.lap)<2?'out':'fly');
const inLane=k=>num(k.z,99)<-64&&k.x>-84&&k.x<34&&T.dist(k.x,k.z)>5.4; // in the pit lane or the paddock behind it
const TREE={jac""")
r("this.q3={};for(const m of['drone'","this.pit={};for(const n in PITCAM){const c=PITCAM[n];this.pit[n]={...c,y:this.h(c.x,c.z)+c.h,type:'kerb',kind:'fixed',pit:n,q:NOQ}}\n    this.q3={};for(const m of['drone'")
# events: sector colours of the lap in progress
r("const k=race.karts.find(k=>k.id===e.id);if(!k)continue;const p=","const k=race.karts.find(k=>k.id===e.id);if(!k)continue;if(race.live)this.mark(e,k,race);const p=")
r("  // returns {k,rival,why,w}: the most interesting","""  // ------------------------------------------------------------ qualifying
  mark(e,k,race){const x=this.laps[k.id]||(this.laps[k.id]={n:0,up:0,off:0,done:-99,good:false});
    if(e.type==='sector'){const c=e.best;x.n++;x.up=c==='purple'?Math.max(x.up,0)+1:c==='green'?Math.max(x.up,0)+.6:c?x.up-.5:x.up;if(k===this.focus)this.split=true}
    else if(e.type==='lap'){x.good=num(k.best,999)>=num(e.time)-1e-3;x.done=this.now;x.n=0;x.up=0;x.off=0;if(k===this.focus)this.split=true}
    else if(e.type==='off'||e.type==='spin'||e.type==='limits'||e.type==='lapDeleted')x.off=1}
  // how much a kart in qualifying is worth showing: a lap that is getting better counts more the closer it comes to the line
  worth(race,k){const st=stage(k),rest=Math.min(1,(this.now-num(this.seen[k.id],-60))/60);if(st==='out')return inLane(k)?0:.2+.14*rest+.1*mod(num(k.dist),L)/L;if(st!=='fly')return 0;
    const x=this.laps[k.id],u=mod(num(k.dist),L)/L,up=x?x.up:0;let w=.42+.16*rest+.1*(1-num(k.pos,9)/Math.max(1,race.karts.length))+up*(.16+.34*u)+(up>=0?.22*u*u:0);if(x&&x.off)w*=.45;if(num(k.v)<4)w*=.4;
    if(u<.05&&x&&this.now-x.done<4&&this.focus!==k)w*=.7;return w}
  qualiStory(race){const old=this.focus,K=race.karts,pick=(k,why,h)=>{this.focus=k;this.rival=null;this.story=why;this.hold=h;return old!==k};
    if(this.followId!=null){const k=K.find(k=>k.id===this.followId);if(k)return pick(k,'follow',0)}
    if(this.alert){const a=this.alert;if(this.now-a.t>2.5||inLane(a.k))this.alert=null;else if(this.now-a.t>.18&&this.mode==='tv'&&this.story!=='line'){this.alert=null;this.last.inc=this.now;return pick(a.k,'incident',4)}}
    let head=null,go=null,back=null,run=0,b=null,bw=0;
    for(const k of K){const st=stage(k),lane=(st==='pit'||st==='out')&&inLane(k);
      if(lane){if(k.x>PIT.light.x+1||st==='out'){if(!go||k.x<go.x)go=k}else if(st==='pit'&&k.x>-26.5&&k.z>-75&&(!head||k.x>head.x))head=k}
      if(st==='fly'||st==='out'&&!lane)run++;if(st==='in'&&num(k.v)>2&&(!back||num(k.pos,9)<num(back.pos,9)))back=k;
      const w=this.worth(race,k);if(w>bw){bw=w;b=k}}
    // karts leaving: the first few of the session one after the other, later only when nobody is on a lap and the lane has not been seen for a while
    const f=old&&K.includes(old)?old:null;
    if(f&&this.story==='leaving'&&stage(f)!=='in'&&(inLane(f)||mod(num(f.dist),L)<PIT.join.s+14))return false;
    if(go&&(this.left<3||this.now-num(this.last['Pit exit'],-99)>24&&!K.some(k=>stage(k)==='fly'))&&go.x<PIT.light.x+9&&(this.story!=='flying'||this.hold<=0)){this.left++;return pick(go,'leaving',2)}
    if(!run&&!go){if(head)return pick(head,'queue',0)&&this.story!=='queue';if(back)return f===back?false:f&&stage(f)==='in'&&num(f.v)>2&&this.hold>0?false:pick(back,'back',6);return f?false:pick(race.order[0]||K[0],'wrap',0)}
    if(!b){if(f)return false;return pick(go||head||race.order[0],'on track',2)}
    if(f&&this.story==='line'){if(this.now-num(this.laps[f.id]&&this.laps[f.id].done,-99)<1.7)return false}
    const fs=f?stage(f):'',why=stage(b)==='fly'?'flying':'on track';if(!f||this.story==='queue'||this.story==='leaving'||fs!=='fly'&&fs!=='out')return pick(b,why,5);
    if(fs==='fly'&&!inLane(f)&&this.story!=='incident'){const tl=(L-mod(num(f.dist),L))/Math.max(10,num(f.v)),x=this.laps[f.id];if(tl<5&&!(x&&(x.off||x.up<0))||this.story==='line'&&tl<9){this.story='line';return false}} // nobody leaves a lap that is about to end
    if(b===f){this.story=this.story==='incident'&&this.hold>0?'incident':why;return false}
    if(this.shot&&this.shot.sector&&fs==='fly')return false;
    const near=(L-mod(num(b.dist),L))/Math.max(10,num(b.v)),x=this.laps[b.id],hot=stage(b)==='fly'&&near<14&&near>4&&x&&x.up>.5;
    if(bw>this.worth(race,f)+(this.story==='line'?-9:hot?.12:this.hold>0?.6:.1)&&!(this.story==='incident'&&this.hold>0))return pick(b,why,8+this.rnd()*5);return false}
  qualiShot(race){const cur=this.shot,k=this.focus,why=this.story,min=this.age>=MIN_SHOT,sp=(kind,o)=>({kind,name:LABEL[kind],type:kind,...o});
    if(why==='wrap'||race.state==='done')return undefined;
    if(why==='queue'||why==='follow'&&stage(k)==='pit'&&k.x>-26.5&&k.x<PIT.light.x+1){const kd=cur&&cur.kind;if(kd==='queue')return this.age>6.5?sp('head'):null;if(kd==='head')return this.age>8?sp('queue'):null;return sp('queue')}
    if(inLane(k)||why==='leaving'){const n=stage(k)==='in'||stage(k)==='done'||k.x<-26.5&&stage(k)!=='out'?'entry':'exit',c=this.pit[n];
      if(cur&&cur.kind==='head'&&!this.force&&k.x<PIT.light.x+6&&this.age<9)return null; // stay for the green light and the first metres
      if(n==='entry'&&(k.x<-86||k.z<-76||k.x>-30))return cur&&cur.kind==='chase'?null:sp('chase');
      if(cur===c){if(this.changed)this.op.whip=.9;return null}return min||!cur||this.force||cur.pit||cur.kind==='queue'||cur.kind==='head'?c:(this.changed?this.defer():0,null)}
    if(cur&&(cur.pit||cur.kind==='queue'||cur.kind==='head'))return this.choose(race);
    if(!cur||this.force)return undefined;
    if(this.changed)return undefined;
    const st=stage(k);
    if(st==='fly'){const u=mod(num(k.dist),L),tl=(L-u)/Math.max(10,num(k.v));
      if(cur.sector){if(this.split&&this.age>3||mod(num(k.dist)-cur.from,L)>L*.46||num(k.v)<5||k.incident||tl<2.7){this.split=false}else return null}
      if((why==='line'||why==='flying')&&cur.name!=='Finish line'&&tl<3.4&&(min||tl<2.6&&this.age>1)){const c=this.cams.find(c=>c.name==='Finish line');if(c&&this.remain(c.q,k)[0]>1.2)return c}
      if(cur.name==='Finish line'&&(u>L-75||u<26))return null;
      // one whole sector from the kart, from the split to the next one
      if(this.split&&min&&u<L*.75&&num(k.v)>8&&this.now-num(this.last.sector,-25)>48){this.split=false;this.last.sector=this.now;return{kind:'hoop',name:LABEL.hoop,type:'hoop',rigid:true,sector:true,from:num(k.dist)}}}
    this.split=false;return undefined}
  // returns {k,rival,why,w}: the most interesting""")
r("  storyStep(race){const old","  storyStep(race){if(race.live&&race.state!=='done'&&(race.pit||race.state!=='grid')){return this.qualiStory(race)}const old")
r("  tv(race){const st=race.state,cur=this.shot,","  tv(race){if(race.live&&race.state!=='done'&&(race.pit||race.state!=='grid')&&!(this.shot&&(this.shot.kind==='grid'||this.shot.kind==='lights'))){const n=this.qualiShot(race);if(n!==undefined)return n}\n    const st=race.state,cur=this.shot,")
r("if(this.story==='last lap'||this.story==='finish'){const tl=","if(this.story==='last lap'||this.story==='finish'||this.story==='line'){const tl=")
r("if(v>8){mv('hoop',mounted+","if(v>8){if(!race.live)mv('hoop',mounted+")
r("hist=[];this.nose","hist=[];this.laps={};this.left=0;this.split=false;this.nose")
r("this.wrapN=-1;this.wrapT=0;this.prev=null}","this.wrapN=-1;this.wrapT=0;this.prev=null;this.laps={};this.left=0;this.split=false}")
r("if(shot.kind==='orbit')this.orb=1.0*(this.rnd()<.5?-1:1);","""if(shot.kind==='orbit'){this.orb=1.0*(this.rnd()<.5?-1:1);if(race.live){const p=this.pose(k,this.pa),ok=g=>{for(let i=0;i<3;i++){const a=p.yaw+g*(1-i*.25),x=p.x+Math.sin(a)*5.2,z=p.z+Math.cos(a)*5.2;if(this.solid[Math.round(z+150)*this.gx+Math.round(x+200)]||!this.los(x,Math.max(p.y,this.h(x,z))+1.25,z,p.x,p.y+.5,p.z))return false}return true};for(const g of[this.orb,-this.orb,this.orb*2.2,-this.orb*2.2])if(ok(g)){this.orb=g;break}}}""")
r("c.kind!=='grid'&&c.kind!=='lights'){const tx","c.kind!=='grid'&&c.kind!=='lights'&&c.kind!=='queue'&&c.kind!=='head'){const tx")
r("    else if(c.kind==='heli'){const H","""    else if(c.kind==='queue'){const x=-1.5-A*1.7,z=PIT.light.z+2.35;o.x=x;o.z=z;o.y=this.h(x,z)+1.95;tx=x-4.6;tz=PIT.light.z;ty=this.h(tx,tz)+.55;fixedFov=36;shake=.6;r=null} // along the pit wall, down the file
    else if(c.kind==='head'){const x=PIT.light.x+9.5-A*.12,z=PIT.light.z+.95;o.x=x;o.z=z;o.y=this.h(x,z)+1.45;tx=PIT.light.x-3;tz=PIT.light.z-.35;ty=this.h(tx,tz)+1.05;fixedFov=25;shake=.8;r=null}
    else if(c.kind==='heli'){const H""")
open(p,'w').write(s)
