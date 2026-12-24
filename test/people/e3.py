def ed(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
    open(p,'w').write(s)
G='/home/user/game/'
ed(G+'build/people/head.py',[
("def decim(v,t,n): #","def decim(v,t,n,pin=True): #"),
("rim=np.unique(eu[ec_==1])","rim=np.unique(eu[ec_==1]) if pin else np.zeros(0,int)"),
("tt=decim(P[u[:,0]],tt,2600)","tt=decim(P[u[:,0]],tt,1400,False)"),
("lo_=decim(P[u[:,0]],tt,700)","lo_=decim(P[u[:,0]],tt,800,False)"),
])
ed(G+'site/js/people.js',[
# work in small steps, so that no frame has to wait for long
("fillIn(h){this.h=h;","fillIn(h){if(!h.expr){h.eg??=this.expr(h);const r=h.eg.next();if(!r.done)return false;h.expr=r.value;return false}this.h=h;"),
("if(!h.expr)h.expr=this.expr();const e=h.expr;","const e=h.expr;"),
("this.ready=true}\n","this.ready=true;this.kept=new Map();return true}\n"),
("  expr(){const h=this.h,n=h.h0","  *expr(h){const n=h.h0"),
("all(h.B,X0,N0);\n    EXPR.forEach((k,e)=>{const P","all(h.B,X0,N0);yield;\n    for(let e=0;e<E;e++){const k=EXPR[e],P"),
("D[b+v*4+c]=f(N[v*3+c]-N0[v*3+c])}});return{D,R}}","D[b+v*4+c]=f(N[v*3+c]-N0[v*3+c])}yield}return{D,R}}"),
# finished faces are kept, so a person can move to another place in the cast for nothing
("  set(i,g){const h=this.h,P=this.mix(g)","""  key(g){return g.id+'/'+g.age+'/'+g.hs+'/'+(g.capOn?1:0)}
  layer(i){const n=this.rows*2*WT*4;return this.H16.subarray(i*n,(i+1)*n)}
  // work a face out ahead of time; true if there was something to do
  prime(g){const k=this.key(g);if(this.kept.has(k))return false;this.make(this.kept.size<44?null:this.kept.keys().next().value,g,k);return true}
  set(i,g){const k=this.key(g);this.prime(g);const d=this.kept.get(k);this.kept.delete(k);this.kept.set(k,d);this.layer(i).set(d);this.pt.addLayerUpdate(i);this.pt.needsUpdate=true;this.g[i]=g;this.look(i,g)}
  make(old,g,key){let D=old!=null?this.kept.get(old):null;if(old!=null)this.kept.delete(old);D??=new Uint16Array(this.rows*2*WT*4);this.kept.set(key,D);const h=this.h,P=this.mix(g)"""),
("D=this.H16,o0=i*this.rows*2*WT*4,o1=o0+this.rows*WT*4;","o0=0,o1=this.rows*WT*4;"),
("D[b+2]=f(N[j+2])}this.pt.addLayerUpdate(i);this.pt.needsUpdate=true;this.g[i]=g;this.X=X;this.look(i,g)}","D[b+2]=f(N[j+2])}}"),
("const lv=a.d<.62?0:a.d<1.7?1:2;","if(a.out&&!p.sh)continue;const lv=a.d<.62?0:a.d<1.7?1:2;"),
("if(!p.sh&&(p.lv==='hi')!==(lv<2))continue}p.ar","if(!p.sh&&(p.lv==='hi')!==(a.d<1.25))continue}p.ar"),
("eye(14,28,I);for(let i=n0;i<I.length;i++)mid.push(I[i]);eye(5,10,lo);","for(let i=n0;i<I.length;i++)mid.push(I[i]);eye(14,28,I);eye(8,16,mid);eye(5,10,lo);"),
])
ed(G+'site/js/ceremony.js',[
("  who(a,o){const d=o.drv,q=d?","  geneOf(o,i=0,ko={cap:o.cap!==false,helm:!!o.helmet}){const d=o.drv,q=d?"),
("uid:'p'+(o.seed??a.i*37+5),age:o.age??24+((o.seed||a.i)*7919%26)","uid:'p'+(o.seed??i*37+5),age:o.age??24+((o.seed||i)*7919%26)"),
("g=PP.genes(q),A=q.age,k=ss(8,17,A),f=g.girl?1:0;g.capOn=!!(a.k.cap&&!a.k.helm);g.hs=PP.styleOf(g,o.style);g.flush=d?.62:.30;g.sweat=d?.45:.05;",
 "g=PP.genes(q);g.capOn=ko.cap&&!ko.helm;g.hs=PP.styleOf(g,o.style);g.flush=d?.62:.30;g.sweat=d?.45:.05;return g}\n  who(a,o){const g=this.geneOf(o,a.i,a.k),A=g.age,k=ss(8,17,A),f=g.girl?1:0;"),
("a.flip=0;const key=g.id+A+g.hs+g.capOn;if(a.key!==key){a.key=key;this.heads.g[a.i]=null;this.todo=this.todo.filter(x=>x!==a);this.todo.push(a)}else if(this.heads.g[a.i])this.heads.look(a.i,g)}",
 "a.flip=0;const key=this.heads.key(g);this.todo=this.todo.filter(x=>x!==a);if(a.key!==key||!this.heads.g[a.i]){a.key=key;this.heads.g[a.i]=null;if(!a.k.helm)this.todo.push(a)}else this.heads.look(a.i,g)}"),
("  // the heads arrive when they are first needed; n faces are worked out per call\n","  // the heads arrive when they are first needed: one small step per call, first the pictures and shapes, then n faces of the cast, then the list of people expected soon\n"),
("if(h.next())return;if(!this.heads.ready){this.heads.fillIn(h);return}this.todo.sort","if(h.next())return;if(!this.heads.ready){this.heads.fillIn(h);return}if(!this.todo.length){while(this.soon_?.length)if(this.heads.prime(this.soon_.shift()))break;return}this.todo.sort"),
("  get settled()","""  // all people on stage now, within ms if possible; whoever is left borrows a face for the moment
  finish(ms=300){const t=performance.now(),l=()=>performance.now()-t;if(!this.human)return;while(!this.heads.ready&&l()<ms*4)this.heads_();while(!this.settled&&l()<ms)this.heads_()}
  get settled()"""),
("list(eye,tan,hiMax=9){const S=this.A.filter(a=>a.on&&a.root);","list(eye,tan,hiMax=9,sees){const S=this.A.filter(a=>a.on&&a.root&&(a.k.helm||this.heads.g[a.i]));for(const a of S)a.out=!!sees&&!sees(a);"),
("const H=S.filter(a=>a.d<(a.hi?2.0:3.0)&&!a.lo)","const H=S.filter(a=>a.d<(a.hi?2.4:2.0)&&!a.lo&&!a.out)"),
("if(!p.sh&&(p.lod===0)!==a.hi)continue;p.ar","if(!p.sh&&(a.out||(p.lod===0)!==a.hi))continue;p.ar"),
("({i:a.i,d:a.d,off:a.k.helm})","({i:a.i,d:a.d,off:a.k.helm,out:a.out})"),
("this.crew.add({...o,seed:this.used+3})","this.crew.add({...o,seed:o.seed??this.used+3})"),
("this.crew.update(1/60);this.crew.update(1/60);this.say('start',{kind});","this.crew.load();this.crew.finish();this.crew.update(1/60);this.crew.update(1/60);this.say('start',{kind});"),
("  shot(t,name,f){this.shots","""  // called every frame while people race: when the flag is out the human files are fetched and the faces of the podium, its staff and the front row are worked out, one a frame
  near(race){if(!this.crew||this.on||!race)return;if(this.race_!==race){this.race_=race;this.pr=0}if(race.state!=='flag'&&race.state!=='done')return;const c=this.crew;c.load();if(!c.human)return;
    const n=(race.order||[]).filter(k=>k.ft).length;if(c.heads.ready&&(!this.pr||n>=3&&this.pr<2)){this.pr=n>=3?2:1;c.soon_=[...race.order.slice(0,3).map(k=>this.drvO(k.drv)),...STAFF,...this.fanO(11)].map(o=>c.geneOf(o))}
    c.todo.length=0;c.heads_()}
  shot(t,name,f){this.shots"""),
("{const drv=d.driver||d.drv||d,age=drv.age||14,sc=","{const o=this.drvO(d,helmet),{drv}=o,a=this.person(o);a.drv=drv;a.d=d;a.st=drv.stats||{};a.hot=cl(((a.st.aggression??60)-50)/45,0,1);a.calm=cl(((a.st.composure??60)-50)/45,0,1);a.kart=d.id??drv.id??0;a.smile=.8;return a}\n  drvO(d,helmet){const drv=d.driver||d.drv||d,age=drv.age||14,sc="),
(",a=this.person({drv,seed:h%9973+1,",";return{drv,seed:h%9973+1,"),
("(h>>>3)%5<2});a.drv=drv;a.d=d;a.st=drv.stats||{};a.hot=cl(((a.st.aggression??60)-50)/45,0,1);a.calm=cl(((a.st.composure??60)-50)/45,0,1);a.kart=d.id??drv.id??0;a.smile=.8;return a}","(h>>>3)%5<2}}"),
("  fans(n){const R=rng(91),T_=","  fanO(n){const R=rng(97),T_="),
("G=['#39405a','#2b2b2f','#7a6a56','#5a6278'];this.fan=[];for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.70+(R()-.5)*.16,z=6.12-x*x*.045+R()*.12,kid=R()<.35,f=this.person({seed:200+i,",
 "G=['#39405a','#2b2b2f','#7a6a56','#5a6278'];return Array.from({length:n},(_,i)=>{const kid=R()<.35;return{seed:200+i,"),
("capB:'#f0f0ee'});f.place(x,z,","capB:'#f0f0ee'}})}\n  fans(n){const R=rng(91);this.fan=[];const O=this.fanO(n);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.70+(R()-.5)*.16,z=6.12-x*x*.045+R()*.12,f=this.person(O[i]);f.place(x,z,"),
("export class Ceremony{","const STAFF=[{seed:23,cap:false,hairStyle:1},{seed:31},{seed:32,hairStyle:1},{seed:33}];   // presenter and the three with the cups, as in final()\nexport class Ceremony{"),
("this.hiMax||(this.kind==='season'?5:8))","this.hiMax||4,a=>{const q=X9.copy(a.root).applyMatrix4(this.root.matrixWorld);q.y+=.9;q.sub(wp);const l=q.length()||1e-3,w=wl.distanceTo(wp),c=q.dot(Y9.copy(wl).sub(wp))/(l*w);return l<1.6||Math.acos(cl(c,-1,1))<Math.atan(Math.tan(f*PI/360)*Math.hypot(1,camera.aspect))+1.25/l})"),
])
s=open(G+'site/js/ceremony.js').read()
s=s.replace("const STAFF=","const X9=new THREE.Vector3(),Y9=new THREE.Vector3(),STAFF=",1)
open(G+'site/js/ceremony.js','w').write(s)
ed(G+'site/js/marshals.js',[
("const SKIN=['#e6b191','#9c6644','#d9a07c','#4b2e22','#c68a63','#6d4430'];","const NAT=['ITA','IND','POL','SEN','ESP','GHA'];"),
("skin:SKIN[i],hairStyle:i===3?1:0})","nation:NAT[i],hairStyle:i===3?1:0})"),
("for(const p of crew.parts)p.m.visible=false;busy=false}","for(const p of[...crew.parts,...crew.heads.parts])p.m.visible=false;busy=false}"),
("warm(on){for(const p of crew.parts)","warm(on){for(const p of[...crew.parts,...crew.heads.parts])"),
("busy=true;tick++;","busy=true;tick++;crew.load();"),
])
