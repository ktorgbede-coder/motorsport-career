def ed(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
    open(p,'w').write(s)
G='/home/user/game/site/js/'
ed(G+'ceremony.js',[
("&&!a.lo&&!a.out).sort((a,b)=>a.d-b.d).slice(0,hiMax);","&&!a.lo&&!a.out).sort((a,b)=>a.d-b.d+((b.lead||0)-(a.lead||0))*1.2).slice(0,hiMax);"),
("const H=S.filter(","const V9=S.filter(a=>!a.out&&!a.k.helm).sort((a,b)=>a.d-b.d+((b.lead||0)-(a.lead||0))*1.2);V9.forEach((a,i)=>a.rank=i);const H=S.filter("),
("off:a.k.helm,out:a.out})","off:a.k.helm,out:a.out,rank:a.rank})"),
("this.hiMax||4,","this.hiMax||3,"),
("a.drv=drv;a.d=d;a.st=","a.drv=drv;a.lead=1;a.d=d;a.st="),
("a.lo=!!o.lo;a.arm","a.lo=!!o.lo;a.lead=0;a.arm"),
("g.body=cut(['suit','hand','boot']);","g.body=cut(['suit','hand','boot']);g.shade=cut(['suit','boot']);"),
("g.setIndex(L.g[k]);const ar","const ix=sh?L.g.shade:L.g[k];g.setIndex(ix);const ar"),
("sh,tris:L.g[k].length/3}","sh,tris:ix.length/3}"),
])
ed(G+'people.js',[("const lv=a.d<.62?0:a.d<1.7?1:2;","const lv=a.d<.62&&a.rank<2?0:a.d<1.7&&a.rank<5?1:2;"),
("(p.lv==='hi')!==(a.d<1.25)","(p.lv==='hi')!==(a.d<1.25&&a.rank<4)")])
