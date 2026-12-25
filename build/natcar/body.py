# The bodywork: tub, nose, side pods with engine cover, air box, floor, wings, halo. Livery sheet: see CH below.
from lib import *
from mathutils.bvhtree import BVHTree
from mathutils import Vector
RF=.035          # reference plane above the road
WB=2.80
# ------------------------------------------------ livery sheet, 2048 units wide, 520 units to the metre: name -> x,y,w,h and how a point of the car lands on it
S_=520
CH=dict(podL=(0,0,1160,494),podR=(0,494,1160,494),noseL=(0,992,1482,344),noseR=(0,1340,1482,344),noseT=(0,1688,1482,352),podT=(1164,0,660,990),
 fwL=(1484,994,364,290),fwR=(1484,1288,364,290),epL=(1852,994,140,240),epR=(1852,1238,140,240),rwT=(1484,1582,468,200),rwF=(1484,1786,468,130),halo=(1484,1920,560,60),sw1=(1960,1582,80,80),sw2=(1960,1666,80,80),sw3=(1960,1750,80,80),sw4=(1960,1834,80,80),
 rwL=(1828,0,216,290),rwR=(1828,294,216,290),mir=(1828,588,216,120),podIn=(1828,712,216,120))
Z0,Z1=-.45,1.78;N0,N1=1.05,3.90;ST=.85*S_
def ch(k,v):
    v=np.asarray(v,float).reshape(-1,3);x,y,z=v.T;X,Y,W,H=CH[k]
    if k=='podL':u,w=X+(Z1-z)*S_,Y+(1.0-y)*S_
    elif k=='podR':u,w=X+(z-Z0)*S_,Y+(1.0-y)*S_
    elif k=='noseL':u,w=X+(N1-z)*S_,Y+(.71-y)*S_
    elif k=='noseR':u,w=X+(z-N0)*S_,Y+(.71-y)*S_
    elif k=='noseT':u,w=X+(z-N0)*S_,Y+H/2-x*S_
    elif k=='podT':u,w=X+W/2+x*ST,Y+(Z1-z)*ST            # seen from above, front at the top, driver's left on the right side of the picture
    elif k=='fwL':u,w=X+(x-.0)*S_,Y+(3.88-z)*S_
    elif k=='fwR':u,w=X+W+(x)*S_,Y+(3.88-z)*S_
    elif k=='epL':u,w=X+(y-.03)*S_*.9,Y+(3.82-z)*S_*.9
    elif k=='epR':u,w=X+W-(y-.03)*S_*.9,Y+(3.82-z)*S_*.9
    elif k=='rwT':u,w=X+W/2+x*S_,Y+(z+.80)*S_*.95
    elif k=='rwF':u,w=X+W/2-x*S_,Y+H/2-(y-.76)*S_*.8
    elif k=='rwL':u,w=X+(-.26-z)*S_*.62,Y+(.86-y)*S_*.5
    elif k=='rwR':u,w=X+(z+.92)*S_*.62,Y+(.86-y)*S_*.5
    elif k=='halo':u,w=X+W/2+x*S_*.9,Y+H/2-(y-.86)*S_
    elif k=='mir':u,w=X+W/2+x*S_*.2,Y+H/2-(y-.7)*S_*.5
    elif k=='podIn':u,w=X+W/2+x*S_*.1,Y+H/2-(y-.3)*S_*.1
    else:u,w=X+W/2+0*x,Y+H/2+0*x
    u=np.clip(u,X+1,X+W-1);w=np.clip(w,Y+1,Y+H-1);return np.c_[u,w]/2048
def paintadd(g,v,f,tagf,sharp=40,nor=None,fine=0,mat='paint'):
    """tagf(list of face corner points)->chart name"""
    v=np.asarray(v,float);fuv=[ch(tagf(v[x]),v[x]) for x in f];add(g,mat,v,f,fuv=fuv,sharp=sharp,nor=nor,fine=fine)
def loft(zs,fn,ks,kc):
    R=[fn(z) for z in zs];S=[section(P,F,ks,kc) for P,F in R];t=S[0][1];return np.array([[(p[0],p[1],z) for p in s[0]] for s,z in zip(S,zs)]),t
BV=[]            # surfaces that shut lines and fasteners can sit on
def reg(name,v,f):BV.append((name,v,f))
class Surf:
    def __init__(s,names):
        v=[];f=[];o=0
        for n,a,b in BV:
            if n in names:v+=[Vector(p) for p in a];f+=[[i+o for i in x] for x in b];o+=len(a)
        s.t=BVHTree.FromPolygons(v,f)
    def near(s,p):
        a,n,_,_=s.t.find_nearest(Vector(p));return np.array(a),np.array(n)
    def ray(s,p,d):
        a,n,_,_=s.t.ray_cast(Vector(p),Vector(d));return (None,None) if a is None else (np.array(a),np.array(n)*(1 if np.dot(n,d)<0 else -1))
# ------------------------------------------------ tub and nose
z_=[1.02,1.4,1.75,2.15,2.45,2.80,3.2,3.6,3.86]
yt=Cu([.60]+z_,[.50,.705,.698,.688,.662,.600,.515,.412,.318,.266],.06);xb=Cu([.60]+z_,[.12,.262,.283,.278,.222,.172,.138,.110,.092,.080],.06);dB=Cu([.60]+z_,[.03,.014,.012,.012,.014,.016,.016,.015,.012,.010],.06)
xc=Cu([.60]+z_,[.16,.318,.338,.330,.278,.220,.178,.146,.122,.104],.06);dC=Cu([.60]+z_,[.07,.060,.058,.058,.058,.056,.052,.046,.038,.030],.06)
xd=Cu([.60]+z_,[.16,.320,.340,.332,.290,.235,.188,.148,.120,.100],.06);yd=Cu([.60]+z_,[.17,.17,.17,.165,.165,.190,.225,.235,.222,.206],.06)
xe=Cu([.60]+z_,[.22,.275,.285,.275,.225,.165,.125,.095,.080,.070],.06);y0=Cu([.60]+z_,[.085,.085,.085,.085,.088,.118,.165,.192,.194,.186],.06)
OF,OR=2.165,1.085
def opn(z):
    if z>=OF or z<=OR:return 0.
    w=float(np.interp(z,[1.0,1.2,1.45,1.70,1.95,2.10,2.165],[.236,.240,.240,.224,.190,.160,.140]));a=(OF-z)/.115;b=(z-OR)/.05;f=lambda t:1. if t>=1 else math.sqrt(max(0,1-(1-t)**2.2));return w*f(a)*f(b)
def rimlift(z):return .012*math.exp(-((z-2.12)/.10)**2)+.022*float(np.clip((1.62-z)/.45,0,1))   # small lip in front of the driver, higher sides by the head
def tubsec(z,ins=0):
    o=opn(z);Y=yt(z)+rimlift(z)*(1 if o>0 or z>2 else 0);yb_=yt(z)-dB(z)+rimlift(z)*.6;P=[(o,Y),(max(xb(z),o+.018),yb_),(xc(z),yt(z)-dC(z)),(xd(z),yd(z)),(xe(z),y0(z)),(0,y0(z))];return np.array(P),[0,.42,.42,.40,.42,0]
def tubchart(p):
    c=p.mean(0);n=np.cross(p[1]-p[0],p[2]-p[0]);n=np.abs(n)/(np.linalg.norm(n)+1e-12);s='L' if c[0]>0 else 'R'
    return ('noseT' if n[1]>.78 else 'nose'+s)
NZ=3.06          # where the nose comes off
def tubmesh(zs,part,reverse=False):
    v,t=loft(zs,tubsec,Qn(3,1),Qn(7,2));M,n=v.shape[:2];tb=t
    mid=np.searchsorted(tb,1.5)                                # chart changes on the chamfer
    f=grid(M,n);vv=v.reshape(-1,3);keep=[];
    for q in f:
        k=min(i%n for i in q);keep.append('T' if tb[k]<1.5 else 'S')
    for s in(1,-1):
        w=vv*[s,1,1];ff=[x if s<0 else x[::-1] for x in f];tg={id(x):('noseT' if k=='T' else 'noseL' if s>0 else 'noseR') for x,k in zip(ff,keep)}
        up=[x for x in ff if w[x][:,1].mean()>-1]
        add(part,'paint',w,up,fuv=[ch(tg[id(x)],w[x]) for x in up],sharp=1050);reg('tub',w,up)
    return v,t
def build_tub():
    q=lambda a,b,n,p=1:list(a+(b-a)*np.linspace(0,1,Qn(n,3))**p)
    zs=q(.62,OR,8)[:-1]+[OR+.05*(1-math.cos(a)) for a in np.linspace(0,math.pi/2,Qn(8,3))]+q(OR+.05,2.05,18)[1:]+[2.05+.115*math.sin(a) for a in np.linspace(0,math.pi/2,Qn(13,5))][1:]+q(OF,NZ-.0014,16)[1:]
    zs[-1]=NZ-.0014;v,t=tubmesh(zs,'chassis')
    # nose: same skin further on, closed by a round tip
    zn=[NZ+.0014]+q(NZ+.02,3.80,20)+[3.84,3.86];v2,_=tubmesh(zn,'nose');e=v2[-1];c=V(0,.226,3.86);R=[e]
    for a in np.linspace(0,math.pi/2,Qn(10,4))[1:]:k=max(math.cos(a),.02);R.append(np.c_[(e[:,:2]-c[:2])*[k,k]+c[:2]+[0,-.006*(1-k)],np.full(len(e),3.86+.05*math.sin(a))])
    R=np.array(R);M,n=R.shape[:2];f=grid(M,n);w=R.reshape(-1,3)
    for s in(1,-1):paintadd('nose',w*[s,1,1],[x if s<0 else x[::-1] for x in f],tubchart,sharp=1060);reg('tub',w*[s,1,1],[x if s<0 else x[::-1] for x in f])
    # joint: both edges turn inwards, dark behind
    for z,g,d in((NZ-.0014,'chassis',-1),(NZ+.0014,'nose',1)):
        P,F=tubsec(z);s,_=section(P,F,Qn(3,1),Qn(7,2));loop=np.r_[s,(s*[-1,1])[::-1][1:-1]];inn=poly_inset(loop,.012*np.sign(np.sum(loop[:,0]*np.roll(loop[:,1],-1)-np.roll(loop[:,0],-1)*loop[:,1])));n=len(loop)
        a=np.c_[loop,np.full(n,z)];b=np.c_[inn,np.full(n,z+d*.002)];add(g,'carbon',np.r_[a,b],orient(np.r_[a,b],grid(2,n,cv=True),lambda p:V(0,0,-d)),sharp=30)
        add(g,'carbonm',np.r_[b,[[0,P[:,1].mean(),z+d*.004]]],orient(np.r_[b,[[0,P[:,1].mean(),z+d*.004]]],[[i,(i+1)%n,n] for i in range(n)],lambda p:V(0,0,-d)),sharp=30)
    # bulkhead behind the nose: pedal box cover, master cylinders
    zb=NZ+.004
    for x in(-.055,0,.055):cyl('chassis','anored' if x else 'anoblack',(x,.36,zb),(x,.36,zb+.075),.016,16);cyl('chassis','bolt',(x,.36,zb+.075),(x,.36,zb+.083),.010,12,fine=1);tube('chassis','hose',spline([(x,.375,zb+.05),(x,.395,zb+.06),(x*1.2,.40,zb+.02),(x*1.3,.395,zb-.01)],5),.0045,8,fine=1)
    for x in(-.10,.10):
        for y in(.24,.40):box('chassis','alloy',(x,y,zb+.006),(.034,.034,.012),fine=1);cyl('chassis','steel',(x,y,zb),(x,y,zb+.05),.006,10,fine=1)
    # rim of the cockpit: the edge rolls over and goes down as a lining
    zz=[OR+.05*(1-math.cos(a)) for a in np.linspace(0,math.pi/2,Qn(14,4))]+list(np.linspace(OR+.05,2.05,Qn(30,8)))[1:]+[2.05+.115*math.sin(a) for a in np.linspace(0,math.pi/2,Qn(22,6))][1:]
    L=[(opn(z),yt(z)+rimlift(z),z) for z in zz];L=np.array(L+[(-x,y,z) for x,y,z in L[::-1]][1:]);keep=np.r_[True,np.linalg.norm(np.diff(L,axis=0),axis=1)>1e-5];L=L[keep];t=np.gradient(L,axis=0);t[:,1]=0;t/=np.linalg.norm(t,axis=1)[:,None];nn=np.c_[-t[:,2]*0+t[:,2],0*t[:,0],-t[:,0]];nn=nn*np.sign((nn*[1,0,1]*(V(0,0,1.6)-L)).sum(1))[:,None]
    prof=[(0,0),(.0035,.0014),(.0075,.001),(.010,-.003),(.0105,-.012),(.0105,-.026)];W=np.array([L+nn*a+[0,b,0] for a,b in prof]);M,n=W.shape[:2];paintadd('chassis',W.reshape(-1,3),orient(W,grid(M,n),lambda p:V(0,1,0)),lambda p:'noseT',sharp=70)
    prof=[(.0105,-.026),(.012,-.030),(.012,-.09),(.0,-.20)];W=np.array([L+nn*a+[0,b,0] for a,b in prof]);add('chassis','carbon',W.reshape(-1,3),orient(W,grid(len(prof),n),lambda p:V(0,p[1],1.65)-p),sharp=50)
    K.rim=L;K.rimn=nn
    # inside of the tub
    zz=np.linspace(1.03,3.05,Qn(26,9));v=[];
    for z in zz:
        P=[(0,.10),(xe(z)-.03,.10),(xd(z)-.035,yd(z)),(xc(z)-.04,yt(z)-.10),(xb(z)-.03,yt(z)-.035)]
        if z>OF-.05:P.append((0,yt(z)-.030))
        else:P.append((max(opn(z)+.0,.01) if opn(z)<xb(z)-.03 else xb(z)-.031,yt(z)-.032))
        s,_=section(np.array(P),[0,.35,.3,.3,.3,0],Qn(4,2),Qn(5,2));v.append(np.c_[s,np.full(len(s),z)])
    v=np.array(v);M,n=v.shape[:2]
    for s in(1,-1):add('chassis','carbonm',v.reshape(-1,3)*[s,1,1],orient(v.reshape(-1,3)*[s,1,1],grid(M,n),lambda p:V(0,.4,p[2])-p),sharp=50)
    add('chassis','carbonm',[(-.26,.10,1.045),(.26,.10,1.045),(.23,.64,1.045),(-.23,.64,1.045)],orient([(-.26,.10,1.045),(.26,.10,1.045),(.23,.64,1.045),(-.23,.64,1.045)],[[0,1,2,3]],lambda p:V(0,0,1)))
    add('chassis','carbonm',[(-.13,.21,3.04),(.13,.21,3.04),(.13,.42,3.04),(-.13,.42,3.04)],orient([(-.13,.21,3.04),(.13,.21,3.04),(.13,.42,3.04),(-.13,.42,3.04)],[[3,2,1,0]],lambda p:V(0,0,-1)))
# ------------------------------------------------ side pods and engine cover: one skin
zp=[-.37,-.15,.10,.40,.70,.90,1.06,1.30,1.55,1.74]
cu=lambda *a:Cu(zp,a,.05)
PY=[cu(.405,.462,.555,.690,.830,.915,.958,.958,.958,.958),cu(.385,.435,.520,.640,.760,.835,.868,.86,.86,.86),cu(.350,.378,.418,.478,.535,.566,.580,.592,.590,.580),cu(.335,.358,.388,.436,.484,.512,.527,.540,.545,.540),cu(.262,.272,.286,.310,.330,.345,.352,.360,.368,.372),cu(.200,.155,.105,.094,.094,.094,.094,.094,.094,.094)]
PX=[lambda z:0.,cu(.036,.038,.042,.050,.064,.080,.094,.1,.1,.1),cu(.082,.098,.126,.165,.205,.238,.262,.300,.352,.372),cu(.122,.165,.262,.415,.535,.580,.598,.610,.618,.620),cu(.142,.196,.322,.505,.632,.676,.692,.700,.698,.690),cu(.126,.160,.262,.425,.548,.592,.604,.598,.580,.565)]
def podsec(z):q=[(PX[i](z),PY[i](z)) for i in range(6)];return np.array(q+[(PX[2](z)+.004,PY[5](z))]),[0,.5,.46,.42,.46,.34,0]
def podfront(z):P,_=podsec(z);xi=PX[2](z);return np.r_[P[2:6],[(xi+.004,.094)]],[.30,.42,.46,.34,.30]
def rake(x,y,z):b=np.clip((z-1.12)/.60,0,1);b=b*b*(3-2*b);return b*(-.17*np.clip((x-.36)/.33,-.2,1.2)+.055*(y-.32)/.22)
SPLIT=2.02       # seam between side picture and top picture, in corner numbers
def podchart(tag,s):return 'podT' if 1.86<tag<2.98 else 'podL' if s>0 else 'podR'
def build_pods():
    zs=np.r_[np.linspace(-.37,.2,Qn(14,5)),np.linspace(.2,1.06,Qn(20,7))[1:]];v,t=loft(zs,podsec,Qn(4,1),Qn(8,2));M,n=v.shape[:2];f=grid(M,n)
    for s in(1,-1):
        w=v.reshape(-1,3)*[s,1,1];ff=[x if s<0 else x[::-1] for x in f];tg=[podchart(t[min(i%n for i in x)],s) for x in f];add('chassis','paint',w,ff,fuv=[ch(k,w[x]) for k,x in zip(tg,ff)],sharp=1055);reg('pod',w,ff)
        # inner skin at the open back end, with a rolled edge
        k=Qn(10,3);inn=v[:k].copy();c=np.stack([np.zeros(k),np.full(k,.27),np.zeros(k)],1)
        for i in range(k):
            P=inn[i][:,:2];d=np.gradient(P,axis=0);nn=np.c_[d[:,1],-d[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;nn*=np.sign((nn*(V(0,.27)-P)).sum(1).mean());inn[i][:,:2]=P+nn*(.004+.008*i/k)
        inn[:,:,0]=np.maximum(inn[:,:,0],0);add('chassis','carbonm',inn.reshape(-1,3)*[s,1,1],orient(inn.reshape(-1,3)*[s,1,1],grid(k,n),lambda p:V(0,.28,p[2])-p),sharp=60);e=np.r_[v[0],inn[0]]*[s,1,1];paintadd('chassis',e,orient(e,grid(2,n),lambda p:V(0,0,-1)),lambda p,s=s:'podL' if s>0 else 'podR',sharp=60)
    # front half: closed ring that leaves the tub
    zs=np.linspace(1.06,1.74,Qn(18,7));R=[]
    for z in zs:
        P,F=podfront(z);s,t=section(P,F,Qn(4,1),Qn(8,2),closed=True);R.append(np.c_[s,z+rake(s[:,0],s[:,1],z)])
    R=np.array(R);M,n=R.shape[:2];f=orient(R,grid(M,n,cv=True),lambda p:p-V(.49,.32,p[2]));reg('pod',R.reshape(-1,3),f);reg('pod',R.reshape(-1,3)*[-1,1,1],[x[::-1] for x in f])
    def tg(k,s):q=t[k]+2;return 'podT' if (1.86<q<2.98) else 'podL' if s>0 else 'podR'
    # lip and duct
    e=R[-1];d=np.roll(e,-1,0)-np.roll(e,1,0);nn=np.c_[d[:,1],-d[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;nn*=np.sign((nn*(e[:,:2].mean(0)-e[:,:2])).sum(1).mean());r=.0165;ring=[e]
    for a in np.linspace(0,math.pi,Qn(9,3))[1:]:ring.append(np.c_[e[:,:2]+nn*r*(1-math.cos(a)),e[:,2]+r*1.5*math.sin(a)])
    ring+=[np.c_[e[:,:2]+nn*(2*r+o),e[:,2]-d_] for o,d_ in((.001,.030),(.003,.062))]
    ring=np.array(ring);m2=len(ring);D=[ring[-1]]
    for q in np.linspace(0,1,Qn(8,3))[1:]:D.append(np.c_[e[:,:2]+nn*(2*r+.003+.010*q*q),e[:,2]-.062-.060*q])
    D=np.array(D)
    for s in(1,-1):
        w=R.reshape(-1,3)*[s,1,1];ff=[x if s>0 else x[::-1] for x in f];add('chassis','paint',w,ff,fuv=[ch(tg(min(i%n for i in x) if max(i%n for i in x)-min(i%n for i in x)<n/2 else n-1,s),w[x]) for x in ff],sharp=1055)
        w=ring.reshape(-1,3)*[s,1,1];fr=orient(w,grid(m2,n,cv=True),lambda p:V(0,0,1));paintadd('chassis',w,fr,lambda p,s=s:'podL' if s>0 else 'podR',sharp=80)
        w=D.reshape(-1,3)*[s,1,1];add('chassis','carbonm',w,orient(w,grid(len(D),n,cv=True),lambda p:V(s*.49,.32,p[2])-p),sharp=60)
        # radiator: tilted core with end tanks
        w=D[-1]*[s,1,1];c_=w.mean(0);k_=np.linalg.lstsq(np.c_[w[:,:2]-c_[:2]],w[:,2]-c_[2],rcond=None)[0];w[:,2]=c_[2]+(w[:,:2]-c_[:2])@k_;b=np.r_[w,[c_]];uv=np.c_[b[:,0],b[:,1]]/SIZE['core'];fc=[[i,(i+1)%n,n] for i in range(n)];add('chassis','core',b,orient(b,fc,lambda p:V(0,0,1)),uv=uv,sharp=60)
        if not K.LOD:
            c=w.mean(0)
            tube('chassis','alloy',[(c[0]-.12,.488,c[2]+.012),(c[0]+.12,.488,c[2]+.012)],.014,12);tube('chassis','alloy',[(c[0]-.11,.146,c[2]+.012),(c[0]+.10,.146,c[2]+.012)],.014,12)
    # louvres on the pods: raised blades over dark slots
    if K.LOD<2:
        S=Surf(['pod'])
        for s in(1,-1):
            zz=np.r_[.968-.022*(1-np.cos(np.linspace(0,math.pi/2,Qn(7,4)))),np.linspace(.946,.672,Qn(16,7))[1:-1],.650+.022*(1-np.sin(np.linspace(0,math.pi/2,Qn(7,4))))];nx=Qn(16,7);W_=[]      # carbon insert, corners rounded, lies on the skin
            for z in zz:
                d=min(.968-z,z-.650);q=.022-min(d,.022);ins=.022-math.sqrt(max(0,.022**2-q*q));k=(.935-z)/.056
                for x in np.linspace(.350+.003*k+ins,.562-.019*k-ins,nx):p,nn=S.ray((x*s,1.2,z),(0,-1,0));W_.append(p+nn*.0012)
            add('chassis','carbon',W_,orient(W_,grid(len(zz),nx),lambda p:V(0,1,0)),sharp=60)
            for i in range(5):
                z=.935-i*.056;x0,x1=.365+.003*i,.545-.019*i;m=Qn(24,8);nr=Qn(6,3);rows=[[] for _ in range(nr)];c=[];g=[];e=[]
                for k in range(m):      # each blade swells out of the skin and sinks back into it at both ends
                    x=x0+(x1-x0)*k/(m-1);h=min(1,min(k,m-1-k)/(m-1)/.24);h=h*h*(3-2*h)
                    for r in range(nr):q=r/(nr-1);p,nn=S.ray((x*s,1.2,z-.038*q),(0,-1,0));rows[r].append(p+nn*(.0125*h*q*q*(3-2*q)+.0012-.0008*(1-q)-.0005*(1-h)))
                    b=rows[-1][-1];c.append(b-nn*.0018*h);g.append(p+nn*.0017+[0,0,.010*h]);e.append(p+nn*.0017-[0,0,.011*h])
                b=rows[-1];rw=np.array(rows).reshape(-1,3);add('chassis','carbon',rw,orient(rw,grid(nr,m),lambda p:V(0,1,0)),sharp=60);add('chassis','carbonm',np.array(b+c),orient(b+c,grid(2,m),lambda p:V(0,0,-1)));add('chassis','gap',np.array(c+g),orient(c+g,grid(2,m),lambda p:V(0,0,-1)));add('chassis','gap',np.array(g+e),orient(g+e,grid(2,m),lambda p:V(0,1,0)))
    # the rear skin starts at a real wall, not at an open edge
    P,F=podsec(1.06);s,tt_=section(P,F,Qn(4,1),Qn(8,2));e=s[(tt_<2.6)&(s[:,0]>.16)]
    for q in(1,-1):w=np.r_[np.c_[e[:,0]*q,e[:,1],np.full(len(e),1.0598)],np.c_[e[:,0]*q,e[:,1]-.13,np.full(len(e),1.0598)]];paintadd('chassis',w,orient(w,grid(2,len(e)),lambda p:V(0,0,1)),lambda p:'podT',sharp=1060)
    # wall behind the head
    P,F=podsec(1.06);s,t=section(P,F,Qn(4,1),Qn(8,2));k=int(np.searchsorted(t,2.0))+1;a=s[:k];R=[]
    for q in np.linspace(0,math.pi/2,Qn(7,3)):
        c=V(0,.62);sc=1-.055*(1-math.cos(q));R.append(np.c_[(a-c)*[1-.10*(1-math.cos(q)),sc]+c,np.full(k,1.06+.022*math.sin(q))])
    e=R[-1].copy();e[:,:2]=(e[:,:2]-V(0,.60))*[.02,.02]+V(0,.60);R.append(e);R=np.array(R)
    for s in(1,-1):paintadd('chassis',R.reshape(-1,3)*[s,1,1],orient(R.reshape(-1,3)*[s,1,1],grid(len(R),k),lambda p:V(0,.3,1)),lambda p,s=s:'podL' if s>0 else 'podR',sharp=40)
# ------------------------------------------------ air box and roll hoop
def build_airbox():
    def sec(z,e=0):
        yb=np.interp(z,[.62,.85,1.0,1.135],[.70,.80,.832,.845]);yh=np.interp(z,[.62,.72,.80,.9,1.02,1.135],[.735,.838,.902,.955,.984,.990]);wb=np.interp(z,[.62,.85,1.0,1.135],[.05,.080,.100,.104]);wt=np.interp(z,[.62,.85,1.0,1.135],[.022,.040,.056,.062]);return np.array([(-wt,yh),(wt,yh),(wb,(yb*.62+yh*.38)),(wb*.62,yb),(-wb*.62,yb),(-wb,(yb*.62+yh*.38))]),[.40,.40,.42,.42,.42,.42]
    zs=np.linspace(.62,1.135,Qn(15,6));R=[]
    for z in zs:P,F=sec(z);s,_=section(P,F,Qn(5,2),Qn(8,2),closed=True);R.append(np.c_[s,z-np.clip((z-.9)/.235,0,1)*(s[:,1]-.99)*-.22*1])
    R=np.array(R);M,n=R.shape[:2];w=R.reshape(-1,3);f=orient(w,grid(M,n,cv=True),lambda p:p-V(0,.90,p[2]))
    paintadd('chassis',w,f,lambda p:'podL' if p[:,0].mean()>0 else 'podR',sharp=60);reg('pod',w,f)
    e=R[-1];d=np.roll(e,-1,0)-np.roll(e,1,0);nn=np.c_[d[:,1],-d[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None];nn*=np.sign((nn*(e[:,:2].mean(0)-e[:,:2])).sum(1).mean());r=.0065;ring=[e]
    for a in np.linspace(0,math.pi,Qn(9,3))[1:]:ring.append(np.c_[e[:,:2]+nn*r*(1-math.cos(a)),e[:,2]+r*1.6*math.sin(a)])
    paintadd('chassis',np.array(ring).reshape(-1,3),orient(ring,grid(len(ring),n,cv=True),lambda p:V(0,0,1)),lambda p:'podL' if p[:,0].mean()>0 else 'podR',sharp=80);D=[ring[-1]]
    for q in np.linspace(0,1,Qn(6,3))[1:]:D.append(np.c_[(ring[-1][:,:2]-[0,.92])*(1-.25*q)+[0,.92-.03*q],ring[-1][:,2]-.26*q])
    D=np.array(D);add('chassis','carbonm',D.reshape(-1,3),orient(D,grid(len(D),n,cv=True),lambda p:V(0,.90,p[2])-p),sharp=60);b=np.r_[D[-1],[D[-1].mean(0)]];add('chassis','foam',b,orient(b,[[i,(i+1)%n,n] for i in range(n)],lambda p:V(0,0,1)))
    if K.LOD<2:
        # hoop tubes seen inside the intake, camera pod and aerial on top
        for s in(-1,1):tube('chassis','steel',[(s*.045,.86,1.06),(s*.018,.975,1.05)],.009,10,fine=1)
        P=[];w=[(x,.990+y,z) for x,y,z in []]
        rs=[(1.085,.002),(1.078,.55),(1.06,.85),(1.03,1.),(.985,.95),(.95,.7),(.93,.35),(.922,.02)];R=[]
        for z,k in rs:
            a=np.linspace(0,2*math.pi,Qn(24,8)+1)[:-1];R.append(np.c_[.056*k**.6*np.sign(np.cos(a))*np.abs(np.cos(a))**.8,1.024+.014*k*np.sign(np.sin(a))*np.abs(np.sin(a))**.8,np.full(len(a),z)])
        R=np.array(R);add('chassis','carbon',R.reshape(-1,3),grid(len(R),R.shape[1],cv=True,flip=True),sharp=60);aero('chassis','carbon',(0,.975,1.0),(0,1.02,1.0),.075,.022)
        for s in(-1,1):cyl('chassis','anoblack',(s*.036,1.024,1.070),(s*.036,1.024,1.083),.0125,20,fine=1);cyl('chassis','screen',(s*.036,1.024,1.081),(s*.036,1.024,1.0838),.009,20,fine=1)
        cyl('chassis','black',(0,.985,.93),(0,1.0,.93),.010,12);tube('chassis','black',[(0,1.0,.93),(-.0,1.10,.915)],[.0022,.0014],6)
# ------------------------------------------------ halo: titanium ring under a fairing, middle leg, two rear feet
def build_halo():
    P=[(.262,.742,1.075),(.272,.782,1.13),(.283,.822,1.22),(.287,.848,1.36),(.281,.860,1.52),(.258,.864,1.68),(.208,.864,1.83),(.125,.860,1.945),(0,.856,1.985)];P=np.array(P+[(-x,y,z) for x,y,z in P[::-1]][1:]);C=spline(P,5)
    Tn=np.gradient(C,axis=0);Tn/=np.linalg.norm(Tn,axis=1)[:,None];n=Qn(18,6);v=[];h=np.linspace(-1,1,len(C))
    for i,p in enumerate(C):
        t=Tn[i];o=nrm(np.cross(t,V(0,1,0)));o=o if np.dot(o,p-V(0,.86,1.35))>0 else -o;u=nrm(np.cross(o,t));u=u if u[1]>0 else -u
        for k in range(n):
            a=2*math.pi*k/n;c,s=math.cos(a),math.sin(a);r=.0255;q=o*c*r*(1.32 if c>0 else 1.0)+u*s*r*(.92);v.append(p+q)     # fairing pulled out to a soft edge on the outside
    v=np.array(v);f=grid(len(C),n,cv=True);vv=v[f[0]];nn=np.cross(vv[1]-vv[0],vv[2]-vv[0]);f=f if np.dot(nn,vv.mean(0)-C[0])>0 else [x[::-1] for x in f];paintadd('chassis',v,f,lambda p:'halo' if p[:,2].mean()>1.95+.0*p[0][0] and np.cross(p[1]-p[0],p[2]-p[0])[2]>0 else 'sw4',sharp=1060) if orient(v,f,lambda q:q-C[np.argmin(((C-q)**2).sum(1))]) is None else paintadd('chassis',v,(lambda F:F)(orient(v,f,lambda q:q-C[np.argmin(((C-q)**2).sum(1))])),lambda p:'halo' if np.cross(p[1]-p[0],p[2]-p[0])[2]>1e-7 and p[:,2].mean()>1.80 else 'sw4',sharp=60);K.halo=C
    # middle leg: thin blade that widens into the ring
    R=[];L=[(.640,2.175,.050,.0115),(.690,2.158,.047,.0105),(.740,2.128,.046,.0100),(.790,2.085,.050,.0105),(.825,2.035,.056,.0135),(.852,1.992,.050,.019)];L=np.array(L);q=np.linspace(0,1,Qn(12,4));L=np.stack([PchipInterpolator(np.linspace(0,1,len(L)),L[:,i])(q) for i in range(4)],1);n=Qn(20,6)
    for y,z,c,w in L:
        for k in range(n):a=2*math.pi*k/n;R.append((w*math.sin(a)*(1-.25*math.cos(a)),y+.12*c*math.cos(a),z+c*.62*math.cos(a)))
    f=grid(len(L),n,cv=True);w=np.array(R);p=w[f[0]];f=f if np.dot(np.cross(p[1]-p[0],p[2]-p[0]),p.mean(0)-w[:n].mean(0))>0 else [x[::-1] for x in f];paintadd('chassis',w,f,lambda p:'sw4',sharp=60)
    # feet
    Y=yt(2.16)+.006
    if K.LOD<2:
        plate('chassis','anoblack',fillet([(-.026,2.10),(.026,2.10),(.030,2.235),(-.030,2.235)],.012),.010,lambda a,b,h:V(a,Y-.012-(b-2.16)*.16+h+.004,b),bev=.002)
        for z in(2.115,2.222):
            for x in(-.018,.018):bolt('chassis',(x,Y-.001-(z-2.16)*.16,z),(0,1,.15),.0042,.004)
    for s in(-1,1):
        box('chassis','anoblack',(s*.262,.722,1.075),(.050,.040,.075),bev=.005);cyl('chassis','steel',(s*.232,.735,1.075),(s*.292,.735,1.075),.0085,14,fine=2)
        for z in(1.050,1.102):bolt('chassis',(s*.262,.742,z),(0,1,0),.0042,.004)
def tile(k,uv):x,y,w,h=TILES[k];uv=np.asarray(uv,float);return (np.array([x,y])+2+uv*[w-4,h-4])/2048
# ------------------------------------------------ floor, plank, diffuser
def build_floor():
    up=lambda a,b,h:V(a,.089+h,b)
    P=[(0,-.03),(.46,-.03),(.545,.10),(.548,.30),(.61,.46),(.70,.62),(.718,.80),(.720,1.62),(.700,1.72),(.62,1.80),(.44,1.955),(.30,2.02),(0,2.02)]
    P=np.array(P);r=[0,.01,.05,.04,.06,.06,.05,.05,.05,.06,.08,.05,0];h=fillet(P,r,4);out=np.r_[h,(h*[-1,1])[::-1][1:-1]];plate('chassis','carbon',out,.008,up,bev=.0038,k=2)
    # rolled strip along the edge and four small vanes on it
    with both():
        C=[(.713,.094,.80),(.7195,.096,1.0),(.7195,.096,1.55),(.706,.094,1.69)];tube('chassis','carbon',spline(C,6),.006,8)
        for i,(x,z,L) in enumerate(((.612,1.83,.13),(.688,1.745,.13))):         # turning vanes in front of the pod
            h_=[.105,.085][i];a=math.radians(8+i*7);Pp=fillet([(0,0),(L,0),(L*.86,h_*.86),(L*.62,h_),(L*.12,h_*.62)],[.004,.004,.03,.04,.03],5);plate('chassis','carbon',Pp,.004,lambda u,v_,q,x=x,z=z,a=a:V(x+math.cos(a)*q+math.sin(a)*(-u),.092+v_,z+.05-u*math.cos(a)+0*q)+V(0,0,-math.sin(a)*q),bev=.0018)
        for z in(1.45,1.05,.70):bolt('chassis',(.690 if z>.8 else .655,.0935,z),(0,1,0),.0035,.002)
        tube('chassis','steel',[(.10,.30,.02),(.42,.096,.06)],.0032,7,fine=2)
    # stepped bottom and plank
    plate('chassis','carbonm',fillet([(-.25,.0),(.25,.0),(.25,2.05),(.12,2.30),(-.12,2.30),(-.25,2.05)],.05),.050,lambda a,b,h:V(a,RF+.028+h,b),bev=.004)
    plate('chassis','wood',fillet([(-.15,.28),(.15,.28),(.15,2.35),(-.15,2.35)],.03),.006,lambda a,b,h:V(a,RF-.0005+h,b),bev=.002)
    # diffuser: ramp with walls and strakes
    D=[(-.01,.085),(-.10,.098),(-.20,.128),(-.30,.170),(-.40,.216),(-.43,.232)];n=len(D);v=[];W=.475
    for z,y in D:v+=[(-W,y,z),(W,y,z)]
    for z,y in D:v+=[(-W,y+.004,z),(W,y+.004,z)]
    f=[]
    for i in range(n-1):a=2*i;f.append([a,a+1,a+3,a+2]);b=2*n+2*i;f.append([b,b+2,b+3,b+1])
    f+=[[2*n-2,2*n-1,4*n-1,4*n-2]];add('chassis','carbon',v,[orient(v,[x],lambda p,i=i:V(0,1 if (i%2 and i<len(f)-1) else -1,0))[0] if i<len(f)-1 else orient(v,[x],lambda p:V(0,0,-1))[0] for i,x in enumerate(f)],sharp=30);Z=[z for z,_ in D];Yy=[y for _,y in D]
    aero('chassis','carbon',(-W,.236,-.432),(W,.236,-.432),.008,.014)
    for x,yb,zf in((.475,.060,-.0),(-.475,.060,-.0),(.30,.066,-.06),(-.30,.066,-.06),(.15,.070,-.06),(-.15,.070,-.06)):
        P=[(zf,yb+.012),(-.10,yb),(-.40,yb+.035),(-.438,yb+.075)]+[(z,np.interp(z,Z[::-1],Yy[::-1])) for z in(-.43,-.36,-.28,-.20,-.10,zf)];plate('chassis','carbon',P,.004,lambda u,v_,h,x=x:V(x+h,v_,u),bev=.0015,k=1)
# ------------------------------------------------ front wing (group fwing = main plane; fwL, fwR = flaps with end plate)
def fwz(x):x=abs(x);return 3.800-.10*np.clip((x-.12)/.56,0,1)**1.3
def build_fwing():
    MY=.112
    def S(x):
        a=abs(x);k=np.clip((a-.10)/.10,0,1);k=k*k*(3-2*k);return (x,fwz(x),MY-.012*k-.006*np.clip((a-.45)/.22,0,1),.27-.03*k,.105,.030+.028*k,2.0+2.2*k)
    xs=np.r_[np.linspace(-.688,-.22,Qn(9,3)),np.linspace(-.2,-.09,Qn(6,2)),np.linspace(-.05,.05,2),np.linspace(.09,.2,Qn(6,2)),np.linspace(.22,.688,Qn(9,3))];wing('fwing','paint',[S(x) for x in xs],uvf=lambda v:np.where((v[:,0]>0)[:,None],ch('fwL',v),ch('fwR',v)))
    # pylons under the nose
    for s in(-1,1):
        P=fillet([(3.565,.100),(3.775,.100),(3.800,.205),(3.60,.215)],[.01,.02,.02,.02],4);plate('fwing','carbon',P,.009,lambda u,v_,h,s=s:V(s*(.056+(v_-.1)*.09)+h,v_,u),bev=.0042,k=3)
        for z in(3.63,3.72):bolt('fwing',(s*.0645,.185,z),(s,0,0),.0035,.003)
    with both():
        A=[]
        for j,(dz,dy,c,cam,ang,x0) in enumerate(((.214,.040,.125,.075,19,.150),(.318,.092,.108,.085,35,.175))):
            q=[]
            for x in np.linspace(x0,.687,Qn(12,4)):
                k=(x-x0)/(.687-x0);r=min(1,(x-x0)/.10);r=r*r*(3-2*r);q.append((x,fwz(x)-dz+.03*k*(1 if j else .6)+.012*(1-r),MY-.012+dy*(.62+.38*r)+.012*k*j,c*(.62+.38*r)*(1-.14*k),.10,cam,ang*(.55+.45*r)-4*k))
            wing('fwL','paint',q,uvf=lambda v:ch('fwL',v));A.append(q)
            # gurney
            if K.LOD<2:
                g=[]
                for s in q:a=math.radians(s[6]);P=naca(s[3],s[4],s[5]);e=P[0];X=e[0]*math.cos(a)-e[1]*math.sin(a);Y=e[0]*math.sin(a)+e[1]*math.cos(a);g.append((V(s[0],s[2]+Y,s[1]-X),V(0,math.cos(a),math.sin(a))))
                hh=.008 if j else .005;v=np.array([p+u*o+V(0,0,w) for p,u in g for o,w in((-.001,0),(hh,0),(hh,-.0012),(-.001,-.0012))]);f=grid(len(g),4,cv=True);add('fwL','carbon',v,f+[[0,1,2,3],[len(v)-1,len(v)-2,len(v)-3,len(v)-4]],sharp=20)
        K.flap=A
        if K.LOD<2:      # flap adjusters, slot brackets
            for x in(.31,.575):
                k=(x-.175)/(.512);z=fwz(x);y=MY
                P=fillet([(z-.155,y+.004),(z-.240,y+.024),(z-.335,y+.078),(z-.385,y+.125),(z-.372,y+.138),(z-.322,y+.098),(z-.235,y+.046),(z-.155,y+.022)],[.004,.02,.02,.004,.006,.02,.02,.006],4);plate('fwL','anoblack',P,.0024,lambda u,v_,h,x=x:V(x+h,v_,u),bev=.0009)
                bolt('fwL',(x+.0012,y+.046,z-.254),(1,0,0),.003,.0025);bolt('fwL',(x+.0012,y+.112,z-.352),(1,0,0),.003,.0025)
            x=.44;tube('fwL','steel',[(x,MY+.012,fwz(x)-.17),(x,MY+.120,fwz(x)-.345)],.0036,8);cyl('fwL','anogold',(x,MY+.052,fwz(x)-.235),(x,MY+.076,fwz(x)-.274),.0072,12)
        # end plate: 10 mm thick with round edges, foot and outer blade
        X=.6935;P=fillet([(3.735,.058),(3.755,.105),(3.70,.185),(3.56,.262),(3.40,.292),(3.335,.285),(3.325,.10),(3.35,.058)],[.02,.05,.10,.12,.03,.02,.03,.02],6)
        plate('fwL','paint',P,.010,lambda u,v_,h:V(X+h,v_,u),bev=.0048,k=3,uvf=lambda v:np.where((v[:,0]>X-.002)[:,None],ch('epL',v),ch('sw1',v)))
        P=fillet([(3.735,.690),(3.335,.690),(3.330,.722),(3.42,.735),(3.66,.735)],[.004,.004,.01,.04,.06],4);plate('fwL','carbon',P,.005,lambda u,v_,h:V(v_,.0585+h,u),bev=.0022)
        P=fillet([(3.60,.150),(3.37,.205),(3.36,.225),(3.45,.222),(3.585,.175)],[.01,.01,.01,.03,.02],4);wing('fwL','carbon',[(.698,3.56,.098,.17,.07,.06,10),(.733,3.53,.106,.13,.07,.06,12)])
        for z,y in((3.69,.10),(3.58,.12),(3.46,.16),(3.385,.215)):bolt('fwL',(.6985,y,z),(1,0,0),.0036,.0022)
    for s in(-1,1):tube('fwing','rubber',[(s*.10,.13,3.60),(s*.13,.128,3.60)],.004,6,fine=1)
# ------------------------------------------------ rear: wing, beam, end plates, tail with rain light
def build_rear():
    W=.437;xs=np.linspace(-W,W,Qn(13,5))
    mz=lambda x:-.445;wing('rwing','paint',[(x,-.415,.722+.004*math.cos(x/W*math.pi/2),.245,.115,.062,10) for x in xs],uvf='rw')
    fl=[(x,-.640,.782+.004*math.cos(x/W*math.pi/2),.125,.10,.075,36) for x in xs];wing('rwing','paint',fl,uvf='rw')
    a=math.radians(36);P=naca(.125,.10,.075)[0];X=P[0]*math.cos(a)-P[1]*math.sin(a);Y=P[0]*math.sin(a)+P[1]*math.cos(a);c=V(0,fl[len(fl)//2][2]+Y,-.640-X);d=V(0,math.cos(a),math.sin(a));dd=V(0,-math.sin(a),math.cos(a))
    if K.LOD<2:plate('rwing','carbon',[(-W,-.012),(W,-.012),(W,.011),(-W,.011)],.0016,lambda u,v_,h:c+V(u,0,0)+d*v_+dd*(h-.001),bev=.0004,k=1)
    wing('rwing','carbon',[(x,-.44,.345,.16,.11,.055,9) for x in np.linspace(-W,W,Qn(7,3))]);wing('rwing','carbon',[(x,-.585,.378,.085,.10,.07,30) for x in np.linspace(-W,W,Qn(7,3))])
    # end plates with cut-out at the bottom and louvres at the top
    P=fillet([(-.335,.360),(-.335,.60),(-.352,.832),(-.80,.832),(-.812,.70),(-.790,.55),(-.735,.440),(-.735,.300),(-.42,.300)],[.05,.06,.022,.022,.05,.10,.05,.02,.04],6)
    for s in(1,-1):
        plate('rwing','paint',P,.010,lambda u,v_,h,s=s:V(s*W+s*.005+h,v_,u),bev=.004,k=3,uvf=lambda v,s=s:np.where((v[:,0]*s>W+.003)[:,None],ch('rwL' if s>0 else 'rwR',v),ch('sw1',v)))
        if K.LOD<2:
            for i in range(4):y=.808-i*.017;box('rwing','gap',(s*(W+.0102),y,-.455),(.0010,.0050,.10),bev=.0004,fine=1)
            for y in(.47,.60):box('rwing','rain',(s*W+s*.005,y+.10,-.806-.004),(.0085,.085,.006),bev=.002,uvf=lambda v:np.c_[(v[:,1]*90)%1,v[:,1]*60]) if y==.60 else None
            for z,y in((-.47,.735),(-.60,.770),(-.70,.805),(-.50,.348),(-.60,.372)):bolt('rwing',(s*(W+.0102),y,z),(s,0,0),.0038,.0022)
    # two pylons from the tail to the main plane
    for s in(-1,1):
        P=fillet([(-.375,.335),(-.395,.55),(-.455,.690),(-.475,.742),(-.590,.745),(-.560,.66),(-.500,.54),(-.490,.335)],[.01,.12,.05,.01,.01,.06,.10,.01],5);plate('rwing','carbon',P,.010,lambda u,v_,h,s=s:V(s*.072+h,v_,u),bev=.0048,k=3)
        for y in(.36,.40):bolt('rwing',(s*.0775,y,-.43),(s,0,0),.004,.003)
    # tail: carbon crash box
    R=[]
    for z,w,yh,yl in((-.10,.090,.372,.185),(-.24,.084,.366,.215),(-.40,.074,.352,.245),(-.55,.062,.338,.268),(-.655,.054,.330,.276),(-.668,.050,.327,.279)):
        s,_=section(np.array([(-w,yh),(w,yh),(w,yl),(-w,yl)]),[.16]*4,Qn(3,1),Qn(5,2),closed=True);R.append(np.c_[s,np.full(len(s),z)])
    R=np.array(R);n=R.shape[1];f=grid(len(R),n,cv=True,flip=True)+[list(range((len(R)-1)*n,len(R)*n))];add('chassis','carbon',R.reshape(-1,3),f,sharp=50)
    box('chassis','black',(0,.303,-.671),(.088,.046,.012),bev=.004);box('chassis','rain',(0,.303,-.678),(.078,.036,.008),bev=.003,uvf=lambda v:np.c_[(v[:,0]+.039)/.078*8,(v[:,1]-.285)/.036*4])
    # towing eye, jack bar
    with_=V(0,.262,-.60);tube('chassis','dayglow',spline([(-.022,.27,-.62),(-.020,.236,-.640),(0,.222,-.648),(.020,.236,-.640),(.022,.27,-.62)],5),.0048,8);
