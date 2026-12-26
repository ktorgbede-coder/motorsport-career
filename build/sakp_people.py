# People of the Sakurano party (js/venues/sakurano_party.js): python3 sakp_people.py [all|names] -> car9b/a/sakp_people.glb
# Same distance fields as the crowd (crowd.py, podium.py; no other person source), but at rest and with bone weights, so that everybody can dance, eat and drum. Four levels of detail.
# Bodies 'B_<cloth><level>', heads 'H_<head><level>'. COLOR_0: r class, g back or front, b free, a shade. JOINTS_0/WEIGHTS_0: the 26 bones of podium.py. TEXCOORD_0: place on the pattern as in crowd.py.
import sys
_a=sys.argv;src=open('/home/user/game/build/crowd.py').read();src=src[:src.index("if __name__")].replace('[1,1.5,1.5][lod]','[1,1.25,1.5,1.5][lod]').replace('[.0016,.006,.010][lod]','[.0016,.003,.006,.010][lod]').replace('if lod==2 else','if lod==3 else')
sys.argv=['x'];exec(src);sys.argv=_a
CLS.update(sash=11,apron=12)
TL=[dict(up=6400,lo=3600,bare=760,hand=2600,boot=560,x=1100,head=2000,hair=900,cap=500),dict(up=640,lo=360,bare=140,hand=120,boot=70,x=130,head=420,hair=230,cap=170),dict(up=210,lo=130,bare=56,hand=44,boot=28,x=44,head=140,hair=84,cap=70),dict(up=88,lo=60,bare=26,hand=12,boot=12,x=16,head=42,hair=34,cap=30)]
qq=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
JS=J[1];DA=nrm(JS['wr']-JS['sh'])
fold=lambda p,a:(noise(p@rot((0,0,1),32),17,52)*.0045+noise(p*V(1,.25,1),26,53)*.0040)*a
# cloth: soft valleys and pinched ridges that run the way the cloth is pulled, not the same on both sides
crease=lambda n,w:np.exp(-(n/w)**2)
def drape(p,kind):
    x,y,z=p[...,0],p[...,1],p[...,2];d=0.
    if kind=='up':
        arm=np.abs(x)>.205;s=np.sign(x);a=(p*np.stack([s,s*0+1,s*0+1],-1)-JS['sh'])@DA;an=np.arctan2(z+.01,(p*np.stack([s,s*0+1,s*0+1],-1)-JS['sh'])@nrm(np.cross(DA,V(0,0,1))))
        q1=p@rot((0,0,1),38);q2=p@rot((0,0,1),-34)
        t=crease(noise(q1*V(1,.13,.8),15,152),.26)*.0036+crease(noise(q2*V(1,.14,.8),18,153),.24)*.0028+noise(p*V(1,.12,1),9,154)*.0026
        t=t+np.sin(np.arctan2(x,z)*8+noise(p*V(1,.2,1),12,155)*2)*.0050*sst(1.15,.90,y)+crease(noise(p*V(.35,1,.35),24,156),.26)*.0018*sst(1.10,.96,y)*sst(.88,.93,y)
        e=np.exp(-((a-.262)/.075)**2);r=crease(np.sin(a*74+an*1.3+noise(p,14,157)*1.8),.42)*.0062*(.15+e*1.0)+noise(p*V(1,.5,1),14,158)*.0014
        sh=sst(1.40,1.30,y);d=np.where(arm,r*.75,t*.72*sh)
    if kind=='lo':
        s=np.where(x>=0,1.,-1.);kn=np.exp(-((y-.50)/.085)**2);an=sst(.30,.13,y);cr_=sst(.70,.88,y)
        d=crease(np.sin(y*66+x*s*20+noise(p,13,160)*2.2),.40)*(.0068*kn*sst(.03,-.05,z)+.0070*an)+crease(noise((p@rot((0,0,1),30))*V(1,.25,1),21,161),.2)*.0058*(.35+cr_)+crease(noise((p@rot((0,0,1),-30))*V(1,.25,1),21,162),.2)*.0046*(.35+cr_)+noise(p*V(1,.4,1),12,163)*.0050
    if kind=='robe':
        a=np.arctan2(x,z);d=crease(np.sin(a*5+noise(p*V(1,.15,1),6,170)*2.4),.55)*.0075*sst(1.0,.5,y)+crease(noise((p@rot((0,0,1),16))*V(1,.10,1),17,171),.22)*.0065+noise(p*V(1,.3,1),9,172)*.0050
    return d-(.004 if kind!='up' else .003*sst(1.40,1.30,y))
def torso(p,r=.012):return suit(p,False)*(1-sst(.17,.23,np.abs(p[...,0])))+suit(p)*sst(.17,.23,np.abs(p[...,0]))-r
def tube(p,y0,y1,A,B,k=.0): # an oval tube from y0 (radii A) up to y1 (radii B), pleats of depth k
    t=np.clip((p[...,1]-y0)/(y1-y0),0,1);rx=A[0]+(B[0]-A[0])*t;rz=A[1]+(B[1]-A[1])*t;an=np.arctan2(p[...,0]/rx,p[...,2]/rz);r=np.sqrt((p[...,0]/rx)**2+(p[...,2]/rz)**2);d=(r-1)*np.minimum(rx,rz)*.93
    if k:d=d-k*(1-t)*np.sin(an*17+noise(p*V(1,.12,1),9,5)*.8)
    return smax(smax(d,y0-p[...,1],.004),p[...,1]-y1,.004)
def sleeve(q,a0,a1,rad,bag):
    w=q-JS['el'];a=w@DA;n=nrm(np.cross(DA,V(0,0,1)));b=w@n;c=w@nrm(np.cross(n,DA));m=(a0+a1)/2;h=(a1-a0)/2
    d=smax(np.sqrt(b*b/1.0+((c+bag*.42)/(1+bag*2.6))**2)-rad,np.abs(a-m)-h,.01);
    if bag:dd=np.maximum(np.maximum(np.abs(a-(a1-.115))-.115,np.abs(b)-.020),np.abs(c+.03+bag/2)-bag/2);d=smin(d,dd-.006,.035)
    return d
def yukata(o):
    def up(p):
        q=qq(p);d=torso(p,.013+.3*fold(p,sst(1.05,1.25,p[...,1])));d=np.where(q[...,0]>.25,9.,d);d=smax(d,.98-p[...,1],.004);d=smax(d,p[...,1]-1.470,.004)
        # crossed collar: a low ridge
        x=p[...,0];y=p[...,1];e=np.abs(np.abs(x)-(y-1.215)*.36)-.017;c=smax(smax(torso(p,.019),e,.004),np.maximum(1.215-y,.02-p[...,2]),.004);d=np.minimum(d,c)
        return smin(d,smax(sleeve(q,-.205,.165,.070,.21 if o.get('f') else .16),-(q[...,0]-.15),.01),.03)-noise(p,30,9)*.0012
    lo=lambda p:tube(p,.085,1.10,(.158,.150),(.172,.134))-.3*fold(p,sst(.9,.5,p[...,1])*.8)-.004*np.exp(-((p[...,0]-.055+.02*np.sin(p[...,1]*4))/.006)**2)*(p[...,2]>0)
    return up,lo
def obi(o):
    f=o.get('f')
    def g(p):
        y0,y1=(1.015,1.165) if f else (.965,1.030);d=smax(smax(torso(p,.026 if f else .022)-noise(p*V(.2,1,.2),40,7)*.0016,y0-p[...,1],.004),p[...,1]-y1,.004)
        if f:
            x=np.abs(p[...,0]);b=smin(ell(np.stack([x,p[...,1],p[...,2]],-1),V(.085,1.135,-.165),V(.085,.060,.030)),ell(p,V(0,1.11,-.165),V(.030,.034,.036)),.012);t=np.maximum(np.maximum(np.abs(x-.045-(1.10-p[...,1])*.12)-.030,np.abs(p[...,1]-1.03)-.085),np.abs(p[...,2]+.158)-.007);d=np.minimum(d,smin(b,t,.01));d=np.minimum(d,np.maximum(torso(p,.034),np.abs(p[...,1]-1.09)-.007))
        else:d=smin(d,ell(p,V(.02,.99,-.15),V(.055,.040,.028)),.01)
        return d
    return g
def happi(o):
    def up(p):
        q=qq(p);y=p[...,1];d=smin(torso(p,.018+fold(p,1.)),tube(p,.735,1.10,(.215,.165),(.175,.135)),.03);d=np.where(q[...,0]>.25,9.,d);d=smax(d,.735-y,.004);d=smax(d,y-1.470,.004)
        op=.014+.05*sst(.75,1.45,y)*0+.028*sst(1.25,1.45,y);d=smax(d,np.where(p[...,2]>0,op-q[...,0],-1.),.004)            # open in front
        c=smax(smax(torso(p,.026+0*y),np.abs(q[...,0]-op-.020)-.020,.004),np.maximum(.80-y,.0-p[...,2]),.004);d=np.minimum(d,np.where(y>1.05,c,9.))
        return smin(d,smax(sleeve(q,-.205,.10,.086,.0),-(q[...,0]-.15),.01),.03)
    return up
def legs(o):return cloth({**o,'hem':.90})[1]
def skirt(o):return lambda p:tube(p,o.get('y0',.52),1.02,(.245,.215),(.158,.118),.010)-fold(p,.6)
def apron(p):
    y=p[...,1];x=np.abs(p[...,0]);b=np.minimum(torso(p,.020),tube(p,.50,1.05,(.185,.16),(.166,.130)));d=smax(b,np.where(y>1.04,x-.115-.02*sst(1.25,1.06,y),x-.185),.004);return smax(smax(smax(d,.02-p[...,2],.004),.52-y,.004),y-1.32,.004)
STRAIGHT={'tee':((.164,.122),(.158,.110),.865),'teeb':((.178,.142),(.168,.118),.86),'girl':((.143,.107),(.138,.098),.885),'hood':((.168,.128),(.165,.116),.875),'jacket':((.170,.128),(.166,.116),.865),'cook':((.176,.130),(.160,.110),.875)}
B_={'tee':dict(tee=.175),'teeb':dict(tee=.19,belly=.02,wide=1,hem=.86,flare=.02),'girl':dict(tee=.14,bust=.012,flare=.010,shorts=1),'hood':dict(hood=1,flare=.022,hem=.86),'jacket':dict(flare=.016,hem=.87,bust=.008),
  'dress':dict(tee=.15,bust=.012,flare=.004,skirt=1),'happi':dict(happi=1),'yuk':dict(yuk=1,f=1),'yukm':dict(yuk=1),'cook':dict(tee=.19,apron=1)}
def wrobe(v,W0,y0): # the lower part of a robe or skirt hangs between both legs
    y=v[:,1];x=v[:,0];t=sst(.97,.62,y);L=sst(-.13,.13,x);k=sst(.60,.36,y);W=np.zeros((len(v),NB));W[:,0]=(1-t)+t*.18;W[:,18]=t*.82*L*(1-k);W[:,19]=t*.82*L*k;W[:,21]=t*.82*(1-L)*(1-k);W[:,22]=t*.82*(1-L)*k;m=sst(1.0,1.10,y);W=W*(1-m[:,None]);W[:,1]+=m;return W
# the hands of the podium's body (a/people_body.glb, already in the game): same skeleton
def realhands():
    b=open('/home/user/game/car9b/a/people_body.glb','rb').read();jl=struct.unpack('<I',b[12:16])[0];E=json.loads(b[20:20+jl])['extras'];o=28+jl;R=[]
    for L in E['lod']:
        n=L['n'];A=lambda k,t,c:np.frombuffer(b,t,n*c,o+L[k]).reshape(n,c);P=A('pos','<i2',4)[:,:3]/32767*2;N=A('nor','i1',4)[:,:3]/127;C=A('col','u1',4)/255;S=A('si','u1',4);Wt=A('sw','u1',4)[:,:3]/255;I=np.frombuffer(b,'<u2',L['m'],o+L['idx']);out=[]
        for g,a,m in L['groups']:
            if g!='hand':continue
            f=I[a:a+m].reshape(-1,3);u,iv=np.unique(f,return_inverse=True);W=np.zeros((len(u),NB))
            for e in range(3):np.add.at(W,(np.arange(len(u)),S[u,e]),Wt[u,e])
            c=np.zeros((len(u),4));c[:,0]=CLS['hand'];c[:,3]=np.clip(C[u,3],.3,1)*255;out.append((P[u].copy(),N[u].copy(),iv.reshape(-1,3),W,c,np.zeros((len(u),2))))
        R.append(out)
    return R
HANDS=realhands()
def body4(name,o,lod):
    out=[];P=lambda *a,**k:part(out,lod,*a,**k);fl=.0 if lod<3 else .003
    sh=o.get('shorts') or o.get('skirt') or o.get('yuk')
    up,lo,bare=cloth({**o,'shorts':sh})
    if o.get('yuk'):up,lo=yukata(o)
    if o.get('happi'):up=happi(o);lo=legs({});inner=cloth(dict(tee=.10,hem=.95))[0];bare=lambda p:arm(qq(p),.047,.0400,.0265)
    if o.get('skirt'):lo=skirt(o)
    if name in STRAIGHT: # shirts and jackets hang from the chest, they do not hug the waist
        (r0,z0),(r1,z1),hm=STRAIGHT[name];u1=up;up=lambda p:np.where(np.abs(p[...,0])<.235,smin(u1(p),tube(p,hm,1.28,(r0,z0),(r1,z1)),.045),u1(p))
    if lod<2:
        kl='robe' if o.get('yuk') or o.get('skirt') else 'lo';u0,l0=up,lo;
        def soft(g,k): # folds everywhere but at the hems: those are cut straight
            def f(p):
                d=g(p);b=(g(p-V(0,.010,0))-d)/.010;return d-drape(p,k)*(1-sst(.25,.80,b))
            return f
        up=soft(u0,'up');lo=soft(l0,kl)
    amb=lambda p:MIN(up(p),lo(p),skin(p),*[hand(p,s) for s in(1,-1)],*[boot(p,s) for s in(1,-1)])
    P('up',up,(-.56,.72,-.36),(.56,1.52,.24),.0056 if lod==0 else .0068,'top',amb,uv='up');n0=len(out)
    P('lo',lo,(-.30,.06,-.26),(.30,1.12,.26),.0058 if lod==0 else .0072,'leg',amb,uv='lo')
    if o.get('yuk'):P('x',obi(o),(-.30,.86,-.26),(.30,1.24,.24),.0054,'sash',amb,bone=1)
    if o.get('happi'):P('x',inner,(-.23,.93,-.18),(.23,1.47,.20),.0070,'white',amb);P('x',lambda p:smax(torso(p,.028),np.abs(p[...,1]-.99)-.022,.004),(-.26,.94,-.22),(.26,1.05,.22),.0060,'sash',amb,bone=0)
    if o.get('apron'):P('x',apron,(-.25,.50,.0),(.25,1.35,.26),.0066,'apron',amb)
    if o.get('tee') or sh or o.get('happi'):P('bare',bare,(-.54,.08,-.14),(.54,1.45,.14),.0062,'skin',amb)
    for s in(1,-1):
        m=J[s]['wr']+J[s]['d2']*.07;lod>1 and P('hand',lambda p:hand(p,s)-fl,m-.125,m+.125,.0038,'hand',amb,s,'hand');P('boot',(lambda p:smax(boot(p,s),p[...,1]-.095,.004)) if sh else (lambda p:boot(p,s)),(s*.11-.07,-.012,-.09),(s*.11+.07,.23,.20),.0058,'shoe',amb,s,'boot')
    if lod<2:out+=HANDS[lod]
    # weights: robes and skirts; long coats follow the thighs a little
    q=[]
    for i,(v,n,f,w,c,u) in enumerate(out):
        k=int(np.bincount(c[:,0].astype(int)).argmax())
        if k==CLS['leg'] and (o.get('yuk') or o.get('skirt')):w=wrobe(v,w,.1)
        if k==CLS['top'] and o.get('happi'):
            t=sst(.99,.80,v[:,1])*(np.abs(v[:,0])<.26);r=wrobe(v,w,.7);w=w*(1-t[:,None])+r*t[:,None]
        if k==CLS['top'] and o.get('yuk'): # the bag of the sleeve goes with the forearm
            for s,b in((1,4),(-1,11)):
                a=(v-J[s]['el'])@(DA*V(s,1,1));m=(np.abs(v[:,0])>.16)&(v[:,0]*s>0)&(v[:,2]<-.045);z=w[m]*0;t=sst(-.17,-.02,a[m]);z[:,b+1]=1-t;z[:,b+2]=t;w[m]=z
        if k==CLS['apron']:
            t=sst(1.0,.80,v[:,1]);r=wrobe(v,w,.5);w=w*(1-t[:,None])+r*t[:,None]
        q.append((v,n,f,w,c,u))
    return q
def pack4(P):
    k=0;F=[]
    for p in P:F.append(p[2]+k);k+=len(p[0])
    v,n,w,c,u=[np.concatenate([p[i] for p in P]) for i in(0,1,3,4,5)];return v,n,np.concatenate(F),w,c,u
def hair4(k):
    base=hairf('s');fringe=lambda p:smax(ell(p,V(0,1.655,.052),V(.066,.036,.042)),1.628+.006*np.sin(p[...,0]*170+1)-p[...,1],.004)
    st=lambda p,a:np.sin(np.arctan2(p[...,0],p[...,2]+.02)*36+noise(p*V(1,.25,1),45,71)*2.4)*a
    if k=='f1':return lambda p:smin(base(p)-.004,fringe(p),.012)-st(p,.0014)
    if k=='f2':return lambda p:smin(hairf('c')(p)-.004,fringe(p),.014)
    if k=='bob':return lambda p:smin(hairf('b')(p),fringe(p),.01)
    if k=='long':return lambda p:smin(hairf('w')(p),fringe(p),.01)
    if k=='bun':return lambda p:smin(smin(smin(base(p),fringe(p),.012),ell(p,V(.0,1.705,-.085),V(.046,.044,.046))-st(p,.002),.02),ell(p,V(0,1.55,-.082),V(.055,.045,.030)),.03)
    return hairf(k)
H_={'f1':dict(h='f1'),'f2':dict(h='f2'),'buzz':dict(h='z'),'cap':dict(h='s',cap=1),'bucket':dict(h='s',bucket=1),'tail':dict(h='l'),'long':dict(h='long'),'bob':dict(h='bob'),'bun':dict(h='bun',pin=1),'band':dict(h='s',band=1),'bald':dict(h='f')}
def head4(name,o,lod):
    out=[];h=hair4(o['h']);hat=o.get('cap') or o.get('bucket');P=lambda *a,**k:part(out,lod,*a,**k)
    P('head',SKN,(-.10,1.43,-.13),(.10,1.75,.13),.0030,'skin',SKN,wk='head',uv='face')
    P('hair',(lambda p:smax(h(p),p[...,1]-1.652,.004)+(.010 if lod>1 else 0)) if hat else h,(-.13,1.38,-.18),(.13,1.80,.13),.0040,'hair',SKN,wk='hair')
    lite=lambda p:np.minimum(np.maximum(ell(p,V(0,1.646,-.010),V(.0910,.0950,.1120)),1.638-p[...,1]),np.maximum(ell(p,V(0,1.640,.085),V(.082,.10,.092)),np.abs(p[...,1]-1.640)-.0055))
    if o.get('cap'):P('cap',lite if lod else capp,(-.10,1.60,-.13),(.10,1.76,.19),.0036,'cap',SKN,wk='cap')
    if o.get('bucket'):P('cap',(lambda p:bucketf(p)-(.002 if lod else 0)),(-.15,1.58,-.17),(.15,1.76,.16),.0040,'cap',SKN,wk='cap')
    if o.get('band'):
        def bd(p):
            q=p-V(0,1.652+.0,0);d=np.maximum(np.minimum(h(p),SKN(p))-.0045-(.002 if lod else 0)-np.sin((p[...,0]+p[...,1])*190)*.0012,np.abs(p[...,1]-1.650-.10*p[...,2]*-.4)-.0125);return np.minimum(d,smin(ell(p,V(.030,1.655,-.118),V(.030,.013,.012)),ell(p,V(-.028,1.645,-.118),V(.030,.013,.012)),.008))
        P('x',bd,(-.12,1.60,-.15),(.12,1.70,.13),.0034,'cap',SKN,bone=3)
    if o.get('pin') and lod<3:
        def pn(p):
            d=9.
            for i in range(5):a=i*1.2566;d=np.minimum(d,ell(p,V(.070+.0,1.690,-.045)+V(.006,.016*math.sin(a),.016*math.cos(a)),V(.007,.011,.011)))
            return np.minimum(np.minimum(d,ell(p,V(.082,1.690,-.045),V(.005,.006,.006))),cap(p,V(.075,1.68,-.045),V(.082,1.62,-.040),.0022,.0030)[0])
        P('x',pn,(.04,1.59,-.09),(.11,1.73,.0),.0026,'cap',SKN,bone=3)
    v,n,f,w,c,u=pack4(out);v=v-V(0,1.475,-.008);print('head',name,lod,len(v),len(f),flush=True);return v,n,f,None,c,u
def armpit(o): # where sleeve and side of the chest meet the weights run into each other: otherwise raised arms pull thorns out of the shirt
    v,n,f,w,c,u=o;cl=np.round(c[:,0]).astype(int);top=(cl==CLS['top'])|(cl==CLS['white']);x=np.abs(v[:,0]);y=v[:,1];g=np.where(top,sst(.285,.235,x)*sst(.84,.92,y),0.)
    k=np.round(v*2e4).astype(int);_,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.ravel();m=iv.max()+1;W=np.zeros((m,NB));cnt=np.bincount(iv,minlength=m);np.add.at(W,iv,w);W/=cnt[:,None];G=np.zeros(m);np.maximum.at(G,iv,g);P=np.zeros((m,3));P[iv]=v
    # nothing of the flank below the armpit belongs to the arm
    ax=np.abs(P[:,0]);fl=sst(.215,.185,ax)*sst(1.33,1.24,P[:,1])*(G>0)
    for a in(5,6,7,12,13,14):W[:,2]+=W[:,a]*fl;W[:,a]*=1-fl
    e=iv[np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]])];e=e[G[e].max(1)>0];l=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1);it=int(np.clip((.060/max(.004,np.median(l)))**2*1.2,2,90))
    for _ in range(it):
        A=W.copy();q=np.ones(m)
        for a,b in((0,1),(1,0)):np.add.at(A,e[:,a],W[e[:,b]]);np.add.at(q,e[:,a],1)
        W=W+(A/q[:,None]-W)*G[:,None]
    # the coarser levels read only three or two bones: arm against trunk must not need more
    for i in np.where(G>0)[0]:
        q=W[i];b=[5,6] if P[i,0]>0 else [12,13];t=[0,1,2,4,11];A=q[b].sum();T=q[t].sum()
        if A>.01 and T>.01:z=np.zeros(NB);z[b[int(q[b].argmax())]]=A;z[t[int(q[t].argmax())]]=T;W[i]=z
    return v,n,f,W[iv]/W[iv].sum(1,keepdims=True),c,u
if __name__=='__main__':
    import pickle,os,time;PK='/tmp/sakp_people.pkl';only=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else None;O=pickle.load(open(PK,'rb')) if os.path.exists(PK) and only else {}
    for lod in(0,1,2,3):
        for k in H_:
            if not only or 'H_'+k in only:O[f'H_{k}{lod}']=head4(k,H_[k],lod)
        for k in B_:
            if not only or 'B_'+k in only:t=time.time();O[f'B_{k}{lod}']=pack4(body4(k,B_[k],lod));print('body',k,lod,len(O[f'B_{k}{lod}'][0]),len(O[f'B_{k}{lod}'][2]),'%.1f s'%(time.time()-t),flush=True)
    pickle.dump(O,open(PK,'wb'))
    for k in list(O):
        if k[0]=='B' and k[-1] in '012':O[k]=armpit(O[k])
        if k[0]=='B' and k[-1]=='2': # hands of the second level also serve the third one: fewer triangles would make claws
            v,n,f,w,c,u=O[k];h=np.round(c[:,0]).astype(int)==CLS['hand'];v1,n1,f1,w1,c1,u1=O[k[:-1]+'1'];h1=np.round(c1[:,0]).astype(int)==CLS['hand'];r=np.cumsum(~h)-1;r1=np.cumsum(h1)-1+int((~h).sum())
            O[k]=tuple(np.concatenate([a[~h],b[h1]]) for a,b in((v,v1),(n,n1)))+(np.concatenate([r[f[~h[f[:,0]]]],r1[f1[h1[f1[:,0]]]]]),)+tuple(np.concatenate([a[~h],b[h1]]) for a,b in((w,w1),(c,c1),(u,u1)))
    if os.environ.get('OUT'):pickle.dump(O,open(os.environ['OUT'],'wb'))
    blob=b'';bv=[];ac=[];ms=[];nd=[]
    def view(a,ct,ty,norm,tgt,**x):
        global blob
        while len(blob)%4:blob+=b'\0'
        b=a.tobytes();bv.append(dict(buffer=0,byteOffset=len(blob),byteLength=len(b),target=tgt,**({'byteStride':a.shape[1]*a.itemsize} if tgt==34962 else {})));blob+=b;ac.append(dict(bufferView=len(bv)-1,componentType=ct,count=len(a) if tgt==34962 else a.size,type=ty,**({'normalized':True} if norm else {}),**x));return len(ac)-1
    for nm,(v,n,f,w,c,u) in O.items():
        p=np.zeros((len(v),4),'<i2');p[:,:3]=np.round(v*16000);z=np.zeros((len(v),1));at=dict(POSITION=view(v.astype('<f4'),5126,'VEC3',False,34962,min=[float(a) for a in v.min(0)],max=[float(a) for a in v.max(0)]),NORMAL=view(np.c_[np.round(n*127),z].astype('i1'),5120,'VEC3',True,34962),TEXCOORD_0=view(np.round(u*65535).astype('<u2'),5123,'VEC2',True,34962),COLOR_0=view(np.round(c).astype('u1'),5121,'VEC4',True,34962))
        if w is not None:
            i=np.argsort(-w,1)[:,:4];s=np.take_along_axis(w,i,1);s=s/s.sum(1,keepdims=True);s=np.round(s*255);s[:,0]+=255-s.sum(1);at.update(JOINTS_0=view(i.astype('u1'),5121,'VEC4',False,34962),WEIGHTS_0=view(s.astype('u1'),5121,'VEC4',True,34962))
        ms.append(dict(name=nm,primitives=[dict(attributes=at,indices=view(f.astype('<u2').ravel()[None].T,5123,'SCALAR',False,34963))]));nd.append(dict(mesh=len(ms)-1,name=nm))
    while len(blob)%4:blob+=b'\0'
    JT={k+('L' if s>0 else 'R'):[round(float(x),5) for x in J[s][k]] for s in(1,-1) for k in('cl','sh','el','wr','kn','k2','hip','knee','ank','toe','d1','d2','zc','pn')}
    js=json.dumps(dict(asset=dict(version='2.0',generator='sakp_people.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(nd))),extras=JT)],nodes=nd,meshes=ms,accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(blob))]),separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
    d=struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+blob;out='/home/user/game/car9b/a/sakp_people.glb';open(out,'wb').write(struct.pack('<III',0x46546C67,2,12+len(d))+d);print(out,12+len(d))
