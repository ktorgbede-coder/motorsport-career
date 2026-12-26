# The bodywork: tub, nose, side pods with engine cover, air box, floor, wings, halo. Livery sheet: see CH below.
from lib import *
from mathutils.bvhtree import BVHTree
from mathutils import Vector
RF=.035          # reference plane above the road
# Everything is modelled with the cockpit where the National car has it, so the driver, the seat and the belts fit as they are. The rear axle is then at z = ZR; build.py moves the finished car by DZ, so that the file has its origin under the rear axle.
WB=2.90;DZ=.10;ZR=-DZ;ZF=WB-DZ
# ------------------------------------------------ livery sheet, 2048 units wide, 490 units to the metre: name -> x,y,w,h and how a point of the car (model axes, z before the move) lands on it
S_=490
CH=dict(podL=(0,0,1160,494),podR=(0,494,1160,494),noseL=(0,992,1482,344),noseR=(0,1340,1482,344),noseT=(0,1688,1482,352),podT=(1164,0,660,990),
 fwL=(1484,994,396,290),fwR=(1484,1288,396,290),epL=(1884,994,160,240),epR=(1884,1238,160,240),rwT=(1484,1582,468,200),rwF=(1484,1786,468,130),halo=(1484,1920,560,60),sw1=(1960,1582,80,80),sw2=(1960,1666,80,80),sw3=(1960,1750,80,80),sw4=(1960,1834,80,80),
 rwL=(1828,0,216,290),rwR=(1828,294,216,290),mir=(1828,588,216,120),podIn=(1828,712,216,120))
Z0,Z1=-.55,1.80;N0,N1=1.05,4.00;ST=.85*S_
def ch(k,v):
    v=np.asarray(v,float).reshape(-1,3);x,y,z=v.T;X,Y,W,H=CH[k]
    if k=='podL':u,w=X+(Z1-z)*S_,Y+(1.0-y)*S_
    elif k=='podR':u,w=X+(z-Z0)*S_,Y+(1.0-y)*S_
    elif k=='noseL':u,w=X+(N1-z)*S_,Y+(.74-y)*S_
    elif k=='noseR':u,w=X+(z-N0)*S_,Y+(.74-y)*S_
    elif k=='noseT':u,w=X+(z-N0)*S_,Y+H/2-x*S_
    elif k=='podT':u,w=X+W/2+x*ST,Y+(Z1-z)*ST            # seen from above, front at the top, driver's left on the right side of the picture
    elif k=='fwL':u,w=X+x*S_,Y+(3.94-z)*S_*.9
    elif k=='fwR':u,w=X+W+x*S_,Y+(3.94-z)*S_*.9
    elif k=='epL':u,w=X+(y-.04)*S_,Y+(3.85-z)*S_*.88
    elif k=='epR':u,w=X+W-(y-.04)*S_,Y+(3.85-z)*S_*.88
    elif k=='rwT':u,w=X+W/2+x*S_*.94,Y+(z+.87)*S_*.88
    elif k=='rwF':u,w=X+W/2-x*S_*.94,Y+H/2-(y-.82)*S_*1.1
    elif k=='rwL':u,w=X+(-.36-z)*S_*.68,Y+(.95-y)*S_*.98
    elif k=='rwR':u,w=X+(z+.99)*S_*.68,Y+(.95-y)*S_*.98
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
z_=[1.0,1.4,1.75,2.15,2.45,2.80,3.10,3.40,3.70,3.93]
C_=lambda *a:Cu([.60,.82]+z_,a,.05)
yt=C_(.46,.60,.700,.705,.700,.692,.676,.640,.578,.474,.345,.252);xb=C_(.08,.15,.255,.262,.280,.272,.214,.166,.138,.120,.108,.094);dB=C_(.03,.02,.014,.012,.012,.010,.010,.011,.012,.013,.014,.014)
xc=C_(.10,.20,.312,.322,.340,.326,.272,.222,.188,.166,.152,.136);dC=C_(.07,.06,.058,.055,.052,.046,.044,.046,.048,.048,.044,.036)
xd=C_(.10,.20,.318,.330,.342,.322,.268,.216,.182,.160,.148,.134);yd=C_(.18,.17,.17,.17,.17,.175,.195,.250,.285,.262,.205,.178)
xe=C_(.10,.17,.27,.282,.285,.258,.192,.140,.112,.104,.108,.104);y0=C_(.12,.085,.085,.085,.085,.086,.112,.182,.226,.216,.172,.158)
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
NZ=3.08          # where the nose comes off
def crown(s,t,k=1.):        # the two halves meet on the centre line without a ridge
    i=int(np.searchsorted(t,.4999));Y,e=s[0,1],s[i];q=s[:i+1,0]/max(e[0],1e-9)
    if e[0]>1e-6 and s[0,0]<1e-9:s[:i+1,1]=s[:i+1,1]*(1-k)+k*(Y-(Y-e[1])*(2*q*q-q**3))
    return s
def tubmesh(zs,part,reverse=False):
    v,t=loft(zs,tubsec,Qn(5,2),Qn(7,2))
    for i,z in enumerate(zs):crown(v[i],t,float(np.clip((z-OF)/.06,0,1)))
    M,n=v.shape[:2];tb=t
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
    zs=q(.66,OR,8)[:-1]+[OR+.05*(1-math.cos(a)) for a in np.linspace(0,math.pi/2,Qn(8,3))]+q(OR+.05,2.05,18)[1:]+[2.05+.115*math.sin(a) for a in np.linspace(0,math.pi/2,Qn(13,5))][1:]+q(OF,NZ-.0014,16)[1:]
    zs[-1]=NZ-.0014;v,t=tubmesh(zs,'chassis')
    # nose: same skin further on, closed by a round tip
    zn=[NZ+.0014]+q(NZ+.02,3.86,22)+[3.895,3.925];v2,_=tubmesh(zn,'nose');e=v2[-1];c=V(0,.204,3.925);R=[e]
    for a in np.linspace(0,math.pi/2,Qn(12,4))[1:]:k=max(math.cos(a),.02);R.append(np.c_[(e[:,:2]-c[:2])*[k**.72,k]+c[:2]+[0,-.008*(1-k)],3.925+.044*math.sin(a)*(1-.45*(e[:,0]*k**.72/.136)**2)])
    R=np.array(R);M,n=R.shape[:2];f=grid(M,n);w=R.reshape(-1,3)
    for s in(1,-1):paintadd('nose',w*[s,1,1],[x if s<0 else x[::-1] for x in f],tubchart,sharp=1060);reg('tub',w*[s,1,1],[x if s<0 else x[::-1] for x in f])
    # joint: both edges turn inwards, dark behind
    for z,g,d in((NZ-.0014,'chassis',-1),(NZ+.0014,'nose',1)):
        P,F=tubsec(z);s,_=section(P,F,Qn(3,1),Qn(7,2));loop=np.r_[s,(s*[-1,1])[::-1][1:-1]];inn=poly_inset(loop,.012*np.sign(np.sum(loop[:,0]*np.roll(loop[:,1],-1)-np.roll(loop[:,0],-1)*loop[:,1])));n=len(loop)
        a=np.c_[loop,np.full(n,z)];b=np.c_[inn,np.full(n,z+d*.002)];add(g,'carbon',np.r_[a,b],orient(np.r_[a,b],grid(2,n,cv=True),lambda p:V(0,0,-d)),sharp=30)
        add(g,'carbonm',np.r_[b,[[0,P[:,1].mean(),z+d*.004]]],orient(np.r_[b,[[0,P[:,1].mean(),z+d*.004]]],[[i,(i+1)%n,n] for i in range(n)],lambda p:V(0,0,-d)),sharp=30)
    # bulkhead behind the nose: pedal box cover, master cylinders
    zb=NZ+.004
    for x in(-.055,0,.055):cyl('chassis','anored' if x else 'anoblack',(x,.42,zb),(x,.42,zb+.075),.016,16);cyl('chassis','bolt',(x,.42,zb+.075),(x,.42,zb+.083),.010,12,fine=1);tube('chassis','hose',spline([(x,.435,zb+.05),(x,.455,zb+.06),(x*1.2,.46,zb+.02),(x*1.3,.455,zb-.01)],5),.0045,8,fine=1)
    for x in(-.10,.10):
        for y in(.29,.47):box('chassis','alloy',(x,y,zb+.006),(.034,.034,.012),fine=1);cyl('chassis','steel',(x,y,zb),(x,y,zb+.05),.006,10,fine=1)
    # rim of the cockpit: the edge rolls over and goes down as a lining
    zz=[OR+.05*(1-math.cos(a)) for a in np.linspace(0,math.pi/2,Qn(14,4))]+list(np.linspace(OR+.05,2.05,Qn(30,8)))[1:]+[2.05+.115*math.sin(a) for a in np.linspace(0,math.pi/2,Qn(22,6))][1:]
    L=[(opn(z),yt(z)+rimlift(z),z) for z in zz];L=np.array(L+[(-x,y,z) for x,y,z in L[::-1]][1:]);keep=np.r_[True,np.linalg.norm(np.diff(L,axis=0),axis=1)>1e-5];L=L[keep];t=np.gradient(L,axis=0);t[:,1]=0;t/=np.linalg.norm(t,axis=1)[:,None];nn=np.c_[-t[:,2]*0+t[:,2],0*t[:,0],-t[:,0]];nn=nn*np.sign((nn*[1,0,1]*(V(0,0,1.6)-L)).sum(1))[:,None]
    prof=[(0,0),(.0035,.0014),(.0075,.001),(.010,-.003),(.0105,-.012),(.0105,-.026)];W=np.array([L+nn*a+[0,b,0] for a,b in prof]);M,n=W.shape[:2];paintadd('chassis',W.reshape(-1,3),orient(W,grid(M,n),lambda p:V(0,1,0)),lambda p:'noseT',sharp=70)
    prof=[(.0105,-.026),(.012,-.030),(.012,-.09),(.0,-.20)];W=np.array([L+nn*a+[0,b,0] for a,b in prof]);add('chassis','carbon',W.reshape(-1,3),orient(W,grid(len(prof),n),lambda p:V(0,p[1],1.65)-p),sharp=50)
    K.rim=L;K.rimn=nn
    # inside of the tub
    zz=np.linspace(1.03,3.05,Qn(26,9));v=[];
    for z in zz:
        P=[(0,y0(z)+.015),(xe(z)-.03,y0(z)+.015),(xd(z)-.035,yd(z)),(xc(z)-.04,yt(z)-.10),(xb(z)-.03,yt(z)-.035)]
        if z>OF-.05:P.append((0,yt(z)-.030))
        else:P.append((max(opn(z)+.0,.01) if opn(z)<xb(z)-.03 else xb(z)-.031,yt(z)-.032))
        s,_=section(np.array(P),[0,.35,.3,.3,.3,0],Qn(4,2),Qn(5,2));v.append(np.c_[s,np.full(len(s),z)])
    v=np.array(v);M,n=v.shape[:2]
    for s in(1,-1):add('chassis','carbonm',v.reshape(-1,3)*[s,1,1],orient(v.reshape(-1,3)*[s,1,1],grid(M,n),lambda p:V(0,.4,p[2])-p),sharp=50)
    add('chassis','carbonm',[(-.26,.10,1.045),(.26,.10,1.045),(.23,.64,1.045),(-.23,.64,1.045)],orient([(-.26,.10,1.045),(.26,.10,1.045),(.23,.64,1.045),(-.23,.64,1.045)],[[0,1,2,3]],lambda p:V(0,0,1)))
    add('chassis','carbonm',[(-.15,.25,3.06),(.15,.25,3.06),(.15,.55,3.06),(-.15,.55,3.06)],orient([(-.15,.25,3.06),(.15,.25,3.06),(.15,.55,3.06),(-.15,.55,3.06)],[[3,2,1,0]],lambda p:V(0,0,-1)))
# ------------------------------------------------ engine cover with fin, air box and side pods: one skin
# corners from the top down: 0 top of the fin, 1 its edge, 2 root of the fin / side of the air box, 3 neck, 4 shoulder, 5 joint with the pod, 6 pod shoulder, 7 widest point, 8 lower lip, 9 undercut, 10 floor
zp=[-.52,-.36,-.22,-.05,.20,.45,.70,.90,1.06,1.30,1.55,1.76]
cu=lambda *a:Cu(zp,a,.045)
PY=[cu(.480,.560,.715,.752,.800,.858,.918,.962,.984,.994,.994,.994),cu(.477,.556,.711,.748,.795,.852,.909,.951,.972,.982,.982,.982),cu(.462,.485,.505,.540,.612,.705,.808,.882,.915,.930,.930,.930),cu(.440,.448,.455,.462,.500,.580,.685,.772,.812,.828,.828,.828),
 cu(.418,.412,.400,.385,.415,.492,.592,.688,.738,.76,.76,.76),cu(.392,.376,.350,.322,.338,.384,.450,.515,.552,.566,.566,.560),cu(.362,.336,.304,.278,.292,.340,.414,.482,.524,.552,.560,.552),cu(.334,.300,.262,.232,.234,.262,.322,.384,.424,.456,.472,.470),
 cu(.306,.262,.216,.186,.176,.180,.212,.252,.288,.322,.352,.372),cu(.288,.238,.186,.146,.126,.119,.126,.142,.156,.176,.238,.345),cu(.274,.222,.164,.120,.094,.094,.094,.094,.094,.094,.176,.336)]
PX=[lambda z:0.*z,cu(.007,.006,.006,.006,.007,.011,.024,.046,.064,.072,.072,.072),cu(.022,.016,.014,.014,.018,.034,.066,.096,.110,.108,.108,.108),cu(.054,.056,.058,.062,.076,.092,.106,.112,.112,.098,.098,.098),
 cu(.094,.104,.116,.136,.174,.216,.256,.286,.300,.30,.30,.30),cu(.116,.132,.150,.178,.232,.290,.330,.345,.350,.332,.326,.326),cu(.130,.154,.186,.250,.390,.530,.622,.652,.662,.666,.664,.648),cu(.136,.166,.206,.280,.436,.588,.680,.706,.712,.714,.712,.696),
 cu(.134,.166,.208,.282,.432,.578,.660,.682,.682,.680,.682,.680),cu(.126,.156,.198,.268,.404,.530,.572,.560,.540,.518,.520,.580),cu(.118,.146,.188,.256,.386,.502,.530,.506,.478,.448,.420,.420)]
FL=[0,.45,.46,.42,.44,.46,.46,.44,.44,.46,0]
KS,KC=lambda:Qn(3,1),lambda:Qn(8,2)
def podsec(z):return np.array([(PX[i](z),PY[i](z)) for i in range(11)]),FL
def podfront(z):P,_=podsec(z);return np.r_[P[5:11],[(.322,PY[10](z))]],[.30,.46,.44,.44,.46,.42,.30]
def rake(x,y,z):b=np.clip((z-1.20)/.56,0,1);b=b*b*(3-2*b);return b*(-.150*np.clip((x-.36)/.33,0,1.2)**1.5+.10*(y-.45)/.12)       # the inlet leans: upper lip ahead of the lower one, swept back outside
def podchart(tag,s):return 'podT' if 5.0<tag<6.45 else 'podL' if s>0 else 'podR'
def roll_in(e,axis_c,r,n,adv=1.5):      # lip of an opening: rolls forward and back inside
    d=np.roll(e,-1,0)-np.roll(e,1,0);nn=np.c_[d[:,1],-d[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;nn*=np.sign((nn*(axis_c-e[:,:2])).sum(1).mean());nn=gaussian_filter1d(nn,1.,axis=0,mode='wrap');ring=[e]
    for a in np.linspace(0,math.pi,n)[1:]:ring.append(np.c_[e[:,:2]+nn*r*(1-math.cos(a)),e[:,2]+r*adv*math.sin(a)])
    return ring,nn
def build_pods():
    zs=np.r_[np.linspace(-.52,-.22,Qn(16,6)),np.linspace(-.22,.30,Qn(15,6))[1:],np.linspace(.30,1.06,Qn(22,8))[1:]];v,t=loft(zs,podsec,KS(),KC());[crown(x,t) for x in v];M,n=v.shape[:2];f=grid(M,n)
    for s in(1,-1):
        w=v.reshape(-1,3)*[s,1,1];ff=[x if s<0 else x[::-1] for x in f];tg=[podchart(t[min(i%n for i in x)],s) for x in f];add('chassis','paint',w,ff,fuv=[ch(k,w[x]) for k,x in zip(tg,ff)],sharp=1055);reg('pod',w,ff)
        # inner skin at the open back end, with a rolled edge
        k=Qn(16,5);inn=v[:k].copy();cy=lambda z:float(np.interp(z,[-.52,-.2],[.365,.30]))
        for i in range(k):
            P=inn[i][:,:2];d=np.gradient(P,axis=0);nn=np.c_[-d[:,1],d[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;nn=gaussian_filter1d(nn,1.5,axis=0,mode='nearest');nn*=np.sign((nn*(V(0,cy(inn[i][0,2]))-P)).sum(1)[n//3:].mean());inn[i][:,:2]=P+nn*(.0035+.004*min(1,i/3))
        inn[:,:,0]=np.maximum(inn[:,:,0],0);inn[:,:,1]=np.minimum(inn[:,:,1],np.array([PY[2](z)-.004 for z in zs[:k]])[:,None]);add('chassis','carbonm',inn.reshape(-1,3)*[s,1,1],orient(inn.reshape(-1,3)*[s,1,1],grid(k,n),lambda p:V(0,cy(p[2]),p[2])-p),sharp=60)
        q=t>2.0;e=np.r_[v[0][q],inn[0][q]]*[s,1,1];add('chassis','carbon',e,orient(e,grid(2,int(q.sum())),lambda p:V(0,0,-1)),sharp=60);q=t<=2.1;e=np.r_[v[0][q],np.c_[np.zeros(int(q.sum())),v[0][q][:,1:]]]*[s,1,1];paintadd('chassis',e,orient(e,grid(2,int(q.sum())),lambda p:V(0,0,-1)),lambda p,s=s:'podL' if s>0 else 'podR',sharp=60)
    # front half: closed ring that leaves the tub
    zs=np.linspace(1.06,1.76,Qn(26,8));R=[]
    for z in zs:
        P,F=podfront(z);s,t=section(P,F,KS(),KC(),closed=True);R.append(np.c_[s,z+rake(s[:,0],s[:,1],z)])
    R=np.array(R);M,n=R.shape[:2];f=orient(R,grid(M,n,cv=True),lambda p:p-V(.50,.34,p[2]));reg('pod',R.reshape(-1,3),f);reg('pod',R.reshape(-1,3)*[-1,1,1],[x[::-1] for x in f])
    tg=lambda k,s:podchart(t[k]+5,s)
    e=R[-1];ring,nn=roll_in(e,e[:,:2].mean(0),.0125,Qn(10,4),1.7);r=.0125;ring+=[np.c_[e[:,:2]+nn*(2*r+o),e[:,2]-d_] for o,d_ in((.001,.030),(.003,.062))]
    ring=np.array(ring);m2=len(ring);D=[ring[-1]]
    for q in np.linspace(0,1,Qn(9,3))[1:]:D.append(np.c_[e[:,:2]+nn*(2*r+.003+.012*q*q),e[:,2]-.062-.100*q])
    D=np.array(D)
    for s in(1,-1):
        w=R.reshape(-1,3)*[s,1,1];ff=[x if s>0 else x[::-1] for x in f];add('chassis','paint',w,ff,fuv=[ch('sw1' if np.cross(w[x[1]]-w[x[0]],w[x[2]]-w[x[0]])[0]*s<-1e-9 and abs(w[x[0]][0])<.40 else tg(min(i%n for i in x) if max(i%n for i in x)-min(i%n for i in x)<n/2 else n-1,s),w[x]) for x in ff],sharp=1055)
        w=ring.reshape(-1,3)*[s,1,1];fr=orient(w,grid(m2,n,cv=True),lambda p:V(0,0,1));paintadd('chassis',w,fr,lambda p,s=s:'podL' if s>0 else 'podR',sharp=80)
        w=D.reshape(-1,3)*[s,1,1];add('chassis','carbonm',w,orient(w,grid(len(D),n,cv=True),lambda p:V(s*.50,.45,p[2])-p),sharp=60)
        w=D[-1]*[s,1,1];c_=w.mean(0);k_=np.linalg.lstsq(np.c_[w[:,:2]-c_[:2]],w[:,2]-c_[2],rcond=None)[0];w[:,2]=c_[2]+(w[:,:2]-c_[:2])@k_;b=np.r_[w,[c_]];uv=np.c_[b[:,0],b[:,1]]/SIZE['core'];fc=[[i,(i+1)%n,n] for i in range(n)];add('chassis','core',b,orient(b,fc,lambda p:V(0,0,1)),uv=uv,sharp=60)
        if not K.LOD:
            c=w.mean(0);tube('chassis','alloy',[(c[0]-s*.13,.518,c[2]+.040),(c[0]+s*.10,.512,c[2]-.02)],.011,12)
            aero('chassis','carbon',(c[0]+s*.02,.385,c[2]+.045),(c[0]+s*.02,.538,c[2]+.075),.05,.006)        # one upright splitter in the duct
    # gills on the pod top: raised blades over dark slots, in a carbon insert that follows the skin
    if K.LOD<2:
        S=Surf(['pod'])
        for s in(1,-1):
            za,zb=1.000,.560;sw=lambda x:.16*(x-.36);xo=lambda z:float(np.interp(z,[.45,.70,.90,1.06],[.445,.548,.585,.595]));xi=lambda z:float(np.interp(z,[.45,.70,.90,1.06],[.325,.372,.384,.386]));nz_=Qn(26,9);nx=Qn(16,7);W_=[]
            for i in range(nz_):
                a=i/(nz_-1);q=(1-math.cos(a*math.pi))/2;z=za+(zb-za)*q;d=min(za-z,z-zb);k=.024-min(d,.024);ins=.024-math.sqrt(max(0,.024**2-k*k))
                for x in np.linspace(xi(z)+ins,xo(z)-ins,nx):p,nn=S.ray((x*s,1.2,z-sw(x)),(0,-1,0));W_.append(p+nn*.0012)
            add('chassis','carbon',W_,orient(W_,grid(nz_,nx),lambda p:V(0,1,0)),sharp=60)
            for i in range(9):
                z=.970-i*.0445;x0,x1=xi(z-.02)+.016,xo(z-.03)-.016;m=Qn(24,8);nr=Qn(6,3);rows=[[] for _ in range(nr)];c=[];g=[];e=[]
                for k in range(m):
                    x=x0+(x1-x0)*k/(m-1);h=min(1,min(k,m-1-k)/(m-1)/.20);h=h*h*(3-2*h);zz=z-sw(x)
                    for r in range(nr):q=r/(nr-1);p,nn=S.ray((x*s,1.2,zz-.031*q),(0,-1,0));rows[r].append(p+nn*(.0120*h*q*q*(3-2*q)+.0012-.0008*(1-q)-.0005*(1-h)))
                    b=rows[-1][-1];c.append(b-nn*.0016*h);g.append(p+nn*.0017+[0,0,.009*h]);e.append(p+nn*.0017-[0,0,.009*h])
                b=rows[-1];rw=np.array(rows).reshape(-1,3);add('chassis','carbon',rw,orient(rw,grid(nr,m),lambda p:V(0,1,0)),sharp=60);add('chassis','carbonm',np.array(b+c),orient(b+c,grid(2,m),lambda p:V(0,0,-1)));add('chassis','gap',np.array(c+g),orient(c+g,grid(2,m),lambda p:V(0,0,-1)));add('chassis','gap',np.array(g+e),orient(g+e,grid(2,m),lambda p:V(0,1,0)))
    # wall behind the head: from the neck under the air box out to the cover's edge, rounded forward
    P,F=podsec(1.06);s,t_=section(P,F,KS(),KC());e=s[(t_>=2.55)&(t_<5.1)&(s[:,1]<.90)];mx=Qn(14,5)
    for q in(1,-1):
        R=[]
        for x,y in e:
            for a in np.linspace(0,math.pi/2,mx):R.append((q*x*math.cos(a),y-.012*math.sin(a),1.06+min(.026,.35*x)*min(1,math.sin(a)*1.6)**.6*1.0))
        paintadd('chassis',R,orient(R,grid(len(e),mx),lambda p:V(0,.2,1)),lambda p,q=q:'podL' if q>0 else 'podR',sharp=50)
def build_airbox():         # the cover's own section runs on ahead of the roll hoop and ends in the intake
    zs=np.linspace(1.06,1.175,Qn(8,4));R=[]
    for z in zs:
        P,F=podsec(z);s,t=section(P,F,KS(),KC());crown(s,t);h=s[t<=3.0];yb_=h[-1][1];xb_=h[-1][0];bt=[(xb_*math.cos(a)**.6 if a<math.pi/2 else 0,yb_-.016*math.sin(a)) for a in np.linspace(0,math.pi/2,Qn(6,3))[1:]];h=np.r_[h,bt];l=np.r_[h,(h*[-1,1])[::-1][1:-1]];R.append(np.c_[l,z-np.clip((z-1.06)/.115,0,1)**1.5*(l[:,1]-.905)*-.30])
    R=np.array(R);M,n=R.shape[:2];w=R.reshape(-1,3);f=orient(w,grid(M,n,cv=True),lambda p:p-V(0,.90,p[2]));paintadd('chassis',w,f,lambda p:'podL' if p[:,0].mean()>0 else 'podR',sharp=1060);reg('pod',w,f)
    e=R[-1];ring,nn=roll_in(e,e[:,:2].mean(0),.0062,Qn(10,4),1.7);paintadd('chassis',np.array(ring).reshape(-1,3),orient(ring,grid(len(ring),n,cv=True),lambda p:V(0,0,1)),lambda p:'podL' if p[:,0].mean()>0 else 'podR',sharp=80);D=[ring[-1]]
    for q in np.linspace(0,1,Qn(7,3))[1:]:D.append(np.c_[(ring[-1][:,:2]-[0,.905])*(1-.20*q)+[0,.905-.035*q],ring[-1][:,2]-.30*q])
    D=np.array(D);add('chassis','carbonm',D.reshape(-1,3),orient(D,grid(len(D),n,cv=True),lambda p:V(0,.89,p[2])-p),sharp=60);b=np.r_[D[-1],[D[-1].mean(0)]];add('chassis','foam',b,orient(b,[[i,(i+1)%n,n] for i in range(n)],lambda p:V(0,0,1)))
    if K.LOD<2:
        for s in(-1,1):tube('chassis','carbonm',[(s*.072,.828,1.115),(s*.040,.905,1.105),(s*.022,.970,1.100)],.0085,10,flat=.7,fine=1)
        # camera housing on a short stalk, two lenses; aerials behind it
        rs=[(1.090,.02),(1.088,.40),(1.080,.68),(1.064,.90),(1.035,1.),(.995,.97),(.962,.80),(.936,.48),(.922,.03)];R=[]
        for z,k in rs:
            a=np.linspace(0,2*math.pi,Qn(26,8)+1)[:-1];R.append(np.c_[.060*k**.6*np.sign(np.cos(a))*np.abs(np.cos(a))**.7,1.034+.0165*k*np.sign(np.sin(a))*np.abs(np.sin(a))**.8,np.full(len(a),z)])
        R=np.array(R);add('chassis','carbon',R.reshape(-1,3),grid(len(R),R.shape[1],cv=True,flip=True),sharp=60);aero('chassis','carbon',(0,.965,1.010),(0,1.028,1.015),.085,.020)
        for s in(-1,1):cyl('chassis','anoblack',(s*.034,1.034,1.076),(s*.034,1.034,1.0905),.0125,20,fine=1);cyl('chassis','glass',(s*.034,1.034,1.088),(s*.034,1.034,1.0912),.009,20,fine=1)
        for z,h in((.80,.085),(.735,.060)):y=float(PY[0](z));cyl('chassis','black',(0,y-.006,z),(0,y+.006,z),.0085,12);tube('chassis','black',[(0,y+.004,z),(0,y+h,z-.014)],[.0021,.0013],6)
# ------------------------------------------------ halo: titanium ring under a fairing, middle leg, two rear feet
def build_halo():
    P=[(.262,.742,1.075),(.272,.782,1.13),(.283,.822,1.22),(.287,.848,1.36),(.281,.860,1.52),(.258,.864,1.68),(.208,.864,1.83),(.125,.860,1.945),(0,.856,1.985)];P=np.array(P+[(-x,y,z) for x,y,z in P[::-1]][1:]);C=spline(P,5)
    Tn=np.gradient(C,axis=0);Tn/=np.linalg.norm(Tn,axis=1)[:,None];n=Qn(18,6);v=[];h=np.linspace(-1,1,len(C))
    for i,p in enumerate(C):
        t=Tn[i];o=nrm(np.cross(t,V(0,1,0)));o=o if np.dot(o,p-V(0,.86,1.35))>0 else -o;u=nrm(np.cross(o,t));u=u if u[1]>0 else -u
        for k in range(n):
            a=2*math.pi*k/n;c,s=math.cos(a),math.sin(a);r=.0255;q=o*c*r*(1.62 if c>0 else 1.0)+u*s*r*(.90 if c<=0 else .90*(1-.10*c*c));v.append(p+q)     # fairing pulled out to a soft edge on the outside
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
DZs=[.74,.55,.35,.15,-.05,-.20,-.35,-.50,-.64,-.74];DYs=[.0835,.0845,.088,.098,.119,.146,.182,.226,.268,.292]
dif=Cu(DZs,DYs,.03)                                                   # roof of the diffuser, seen from below
fw_=lambda z:float(np.interp(z,[-.74,-.45,.05,.24,.34,.44,.60,.80],[.530,.530,.530,.540,.575,.640,.712,.748]))
def build_floor():
    up=lambda a,b,h:V(a,.089+h,b)
    P=[(0,.30),(.545,.30),(.600,.375),(.655,.450),(.712,.60),(.750,.80),(.752,1.56),(.735,1.70),(.665,1.815),(.50,1.90),(.36,2.03),(.27,2.10),(0,2.10)]
    P=np.array(P);r=[0,.002,.05,.05,.07,.10,.07,.06,.07,.08,.06,.04,0];h=fillet(P,r,5);out=np.r_[h,(h*[-1,1])[::-1][1:-1]];plate('chassis','carbon',out,.008,up,bev=.0038,k=2)
    # behind that the floor climbs with the diffuser: upper skin with a turned-up edge, lower skin
    zs=np.r_[np.linspace(.302,-.70,Qn(26,7)),[-.722,-.74]];R=[];Q=[]
    for z in zs:
        y=float(dif(z))+.0075 if z<.30 else .093;y=max(y,.093);w=.545+(.530-.545)*np.clip((.302-z)/.2,0,1);li=.012*np.clip((.30-z)/.12,0,1);R.append([(0,y,z),(w*.5,y,z),(w-.045,y,z),(w-.020,y+li*.3,z),(w-.006,y+li,z),(w-.001,y+li*1.05,z),(w,y+li*.8,z),(w-.004,y-.003,z),(w-.010,y-.0075,z)]);Q.append([(w-.010,y-.0075,z),(w-.05,y-.0078,z),(w*.5,y-.0078,z),(0,y-.0078,z)])
    for A,d in((np.array(R),1),(np.array(Q),-1)):
        for s in(1,-1):w=A.reshape(-1,3)*[s,1,1];add('chassis','carbon',w,orient(w,grid(*A.shape[:2]),lambda p:V(0,d,0)),sharp=1040)
    ye=float(dif(-.74));plate('chassis','carbon',fillet([(-.530,ye-.004),(.530,ye-.004),(.530,ye+.020),(-.530,ye+.020)],.004,2),.006,lambda a,b,h:V(a,b,-.741+h),bev=.0022)      # small lip along the end
    # roof ahead of the ramp (the floor has a shallow channel there), seen only from below
    with both():
        # floor edge: a separate strip with a gap, on small stays, rolled upwards; ends in a curl ahead of the rear tyre
        zz=np.linspace(1.50,.62,Qn(26,8));A=[]
        for z in zz:
            k=np.clip(min(1.50-z,(z-.62)*.8)/.10,0,1);k=k*k*(3-2*k);xo=.758+.016*k-.040*np.clip((.80-z)/.18,0,1)**2;A.append([(xo-.050*k-.006,.0955+.012*k,z),(xo-.032*k-.004,.0935+.0125*k,z),(xo-.014*k,.096+.016*k,z),(xo-.003*k,.103+.022*k,z),(xo,.112+.030*k,z),(xo+.0025,.1125+.030*k,z),(xo+.0025,.108+.027*k,z),(xo-.001*k,.099+.020*k,z),(xo-.012*k,.0915+.0145*k,z),(xo-.032*k-.004,.0895+.011*k,z),(xo-.050*k-.006,.0925+.0105*k,z)])
        A=np.array(A);n=A.shape[1];add('chassis','carbon',A.reshape(-1,3),grid(len(A),n,cv=True)+[list(range(n)),[(len(A)-1)*n+i for i in range(n)][::-1]],sharp=50)
        if K.LOD<2:
            for z in(1.36,1.16,.96,.76):plate('chassis','alloy',fillet([(0,0),(.016,0),(.014,.026),(.002,.026)],.002,2),.0022,lambda u,v_,h,z=z:V(.742+u*1.3,.092+v_,z+h),bev=.0006,k=1);bolt('chassis',(.732,.0935,z),(0,1,0),.0032,.002)
        # one curved fence at the leading edge, one low one behind it: simple shapes only
        for i,(x,z,L,hh,a0,a1) in enumerate(((.700,1.775,.34,.115,16,1),(.575,1.870,.25,.070,24,6))):
            Pp=fillet([(0,0),(L,0),(L*.98,hh*.30),(L*.60,hh*.92),(L*.34,hh),(L*.07,hh*.55)],[.002,.004,.02,.06,.05,.04],6);cx=lambda u,a0=a0,a1=a1,L=L:math.sin(math.radians(a0))*u+(math.sin(math.radians(a1))-math.sin(math.radians(a0)))*u*u/2/L
            panel('chassis','carbon',Pp,.0045,lambda u,v_,q,x=x,z=z,cx=cx:V(x+cx(u)+q+.10*v_,.091+v_,z-u*.97),d=.022,bev=.002)
        # slots of the floor cut-out and a small vane ahead of the rear tyre
        P=fillet([(.0,0),(.17,0),(.165,.030),(.10,.052),(.02,.040)],[.002,.002,.01,.03,.02],5);panel('chassis','carbon',P,.004,lambda u,v_,q:V(.632-.42*u+q,.092+v_,.52-u),d=.02,bev=.0018)
        P=fillet([(.0,0),(.13,0),(.125,.026),(.07,.040),(.015,.030)],[.002,.002,.01,.03,.02],5);panel('chassis','carbon',P,.004,lambda u,v_,q:V(.580-.40*u+q,.092+v_,.50-u),d=.02,bev=.0018)
        for x,z in((.70,1.55),(.70,1.10),(.62,.62),(.50,.36)):bolt('chassis',(x,.0932,z),(0,1,0),.0035,.002)
        a=(.150,.385,-.44);b=(.44,float(dif(-.50))+.010,-.52);tube('chassis','steel',[a,b],.0036,8,fine=2);cyl('chassis','alloy',V(*b)-[0,.004,0],V(*b)+[0,.010,0],.009,12,fine=1)       # floor stay
    # stepped bottom and plank with its four openings and skid pads
    plate('chassis','carbonm',fillet([(-.25,.36),(.25,.36),(.25,1.95),(.17,2.38),(-.17,2.38),(-.25,1.95)],.06),.050,lambda a,b,h:V(a,RF+.028+h,b),bev=.004)
    P=[(-.12,.02),(.12,.02),(.25,.37),(-.25,.37)];plate('chassis','carbonm',P,.050,lambda a,b,h:V(a,RF+.028+h*np.clip(.18+(b-.02)/.35,.18,1)+.018*np.clip((.37-b)/.35,0,1),b),bev=.002)         # boat tail into the diffuser
    plate('chassis','wood',fillet([(-.15,.30),(.15,.30),(.15,2.45),(-.15,2.45)],.03),.006,lambda a,b,h:V(a,RF-.0005+h,b),bev=.002)
    if not K.LOD:
        for z in(.55,1.05,1.60,2.20):cyl('chassis','gap',(0,RF-.0036,z),(0,RF-.0041,z),.040,24)
        for z in(.42,2.33):
            for s in(-1,1):box('chassis','steel',(s*.085,RF-.0045,z),(.075,.004,.10),bev=.0015)
    # diffuser walls and curved strakes
    for s in(-1,1):
        for x0,x1,zf,yb,cut,m in((.527,.527,.16,.058,.0,'carbon'),(.395,.440,.36,.052,.03,'carbon'),(.270,.305,.40,.050,.05,'carbon'),(.150,.170,.30,.050,.07,'carbon')):
            zt=np.linspace(-.735,zf,Qn(14,6));top=[(z,float(dif(z))+.002) for z in zt];end=-.75 if m and x0>.5 else -.735;P=top+[(zf-.03,yb+.018),(zf-.12,yb),(-.35,yb+.012+cut*.3),(-.60,yb+.050+cut),(end+.01,yb+.110+cut)];panel('chassis',m,P,.0045,lambda u,v_,h,x0=x0,x1=x1,zf=zf:V(s*(x0+(x1-x0)*np.clip((zf-u)/(zf+.74),0,1)**1.6)+h,v_,u),d=.05,bev=.0016,k=1)
# ------------------------------------------------ front wing (group fwing = main plane; fwL, fwR = flap with end plate)
HW=.795
def fwz(x):return 3.905-.150*np.clip((np.abs(x)-.06)/.735,0,1)**1.55
def mainS(x):
    a=abs(x);k=np.clip((a-.10)/.16,0,1);k=k*k*(3-2*k);t=np.clip((a-.3)/.5,0,1);return (x,float(fwz(x)),.128-.016*k+.004*t,.300+.012*k-.030*t,.090,.026+.030*k-.010*t,2.5+4.0*k-1.0*t)
def te(s):      # trailing edge of a wing section
    a=math.radians(s[6]);P=naca(s[3],s[4],s[5])[0];return V(s[0],s[2]+P[0]*math.sin(a)+P[1]*math.cos(a),s[1]-P[0]*math.cos(a)+P[1]*math.sin(a)),V(0,math.cos(a),math.sin(a))
def build_fwing():
    xs=np.r_[np.linspace(-HW+.004,-.27,Qn(16,4)),np.linspace(-.25,-.09,Qn(8,3)),np.linspace(-.05,.05,Qn(3,2)),np.linspace(.09,.25,Qn(8,3)),np.linspace(.27,HW-.004,Qn(16,4))];wing('fwing','paint',[mainS(x) for x in xs],uvf='sw2')
    # two pylons, curved in plan view, from the nose down to the main plane
    for s in(-1,1):
        P=fillet([(3.640,.135),(3.845,.130),(3.880,.185),(3.700,.235),(3.590,.260)],[.02,.02,.02,.05,.02],5);panel('fwing','carbon',P,.0105,lambda u,v_,h,s=s:V(s*(.074+(v_-.13)*.14+.25*(3.75-u)**2)+h,v_,u),d=.03,bev=.005,k=3)
        for z in(3.68,3.76):bolt('fwing',(s*(.0845),.162,z),(s,-.1,0),.0035,.003)
    with both():
        q=[];x0=.170
        for x in np.r_[np.linspace(x0,.26,Qn(7,3)),np.linspace(.29,HW-.006,Qn(16,4))]:
            m,_=te(mainS(x));k=(x-x0)/(HW-x0);r=min(1,(x-x0)/.11);r=r*r*(3-2*r);q.append((x,float(m[2])+.026-.004*r,float(m[1])+.012+.012*r,(.198-.050*k)*(.55+.45*r),.095,.070-.012*k,(27-6*k)*(.45+.55*r)))
        wing('fwL','paint',q,uvf='sw1');K.flap=q
        if K.LOD<2:
            g=[te(s) for s in q];hh=.008;v=np.array([p+u*o+V(0,0,w) for p,u in g for o,w in((-.001,0),(hh,0),(hh,-.0012),(-.001,-.0012))]);f=grid(len(g),4,cv=True);add('fwL','carbon',v,f+[[0,1,2,3],[len(v)-1,len(v)-2,len(v)-3,len(v)-4]],sharp=20)
            for x in(.205,.500):        # slot brackets
                m,_=te(mainS(x));z,y=float(m[2]),float(m[1]);P=fillet([(z+.085,y+.004),(z+.02,y+.006),(z-.06,y+.044),(z-.10,y+.070),(z-.095,y+.082),(z-.05,y+.064),(z+.015,y+.030),(z+.08,y+.018)],[.003,.02,.02,.004,.006,.02,.02,.006],4);plate('fwL','anoblack',P,.0026,lambda u,v_,h,x=x:V(x+h,v_,u),bev=.0009)
                for z2,y2 in((z+.055,y+.011),(z-.062,y+.058)):bolt('fwL',(x+.0013,y2,z2),(1,0,0),.0028,.0025)
            x=.262;m,_=te(mainS(x));t_=te(min(q,key=lambda s:abs(s[0]-x)))[0];a=V(x,m[1]+.010,m[2]+.055);b=V(x,t_[1]-.004,t_[2]+.030);tube('fwL','steel',[a,b],.0034,8);d=nrm(b-a);L=np.linalg.norm(b-a);cyl('fwL','anogold',a+d*L*.35,a+d*L*.68,.0075,14);cyl('fwL','anoblack',a-V(.010,0,0),a+V(.010,0,0),.0065,12,fine=1)       # flap turnbuckle
        # end plate: rises out of the wing tip in a curve, washes outwards towards the back
        X=HW;off=lambda u,v_:X+.030*np.clip((3.80-u)/.5,0,1)**1.8-.030*np.clip((.100-v_)/.05,0,1)**2*np.clip((3.80-u)/.2,0,1)
        P=fillet([(3.800,.062),(3.815,.100),(3.765,.165),(3.600,.252),(3.430,.292),(3.310,.296),(3.290,.270),(3.300,.180),(3.318,.062)],[.012,.04,.09,.16,.10,.018,.03,.05,.02],7);panel('fwL','paint',P,.010,lambda u,v_,h:V(off(u,v_)+h,v_,u),d=.03,bev=.0048,k=3,face=lambda front:'epL' if front else 'sw1')
        P=fillet([(3.800,HW-.040),(3.315,HW-.040),(3.300,.842),(3.40,.858),(3.68,.838),(3.79,.806)],[.004,.004,.02,.05,.08,.02],5);plate('fwL','carbon',P,.005,lambda u,v_,h:V(v_,.0610+h,u),bev=.0022)
        S_f=lambda x,z,y,c,a:(x,z,y,c,.07,.06,a);wing('fwL','carbon',[S_f(HW+.004,3.660,.112,.200,12),S_f(HW+.030,3.640,.115,.176,13),S_f(HW+.056,3.605,.124,.120,15)])       # dive plane
        for z,y in((3.735,.110),(3.70,.180),(3.52,.100),(3.44,.120),(3.35,.255)):bolt('fwL',(off(z,y)+.005,y,z),(1,0,0),.0036,.0022)
    for s in(-1,1):tube('fwing','rubber',[(s*.10,.147,3.72),(s*.13,.143,3.71)],.004,6,fine=1)
# ------------------------------------------------ rear: wing, beam, end plates, tail with rain light
RW=.500
def build_rear():
    W=RW-.006;xs=np.linspace(-W,W,Qn(15,5));dr=lambda x:.010*math.cos(x/W*math.pi/2)
    M_=[(x,-.405,.742+dr(x)*-1.0,.285,.105,.075,9) for x in xs];wing('rwing','paint',M_,uvf='rw')
    fl=[(x,-.672,.812-dr(x)*.8,.172,.095,.075,33) for x in xs];wing('rwing','paint',fl,uvf='rw')
    if K.LOD<2:
        g=[te(s) for s in fl];v=np.array([p+u*o+V(0,0,w) for p,u in g for o,w in((-.001,0),(.011,0),(.011,-.0014),(-.001,-.0014))]);add('rwing','carbon',v,grid(len(g),4,cv=True)+[[0,1,2,3],[len(v)-1,len(v)-2,len(v)-3,len(v)-4]],sharp=20)
        plate('rwing','anoblack',fillet([(-.63,.752),(-.70,.752),(-.745,.800),(-.735,.838),(-.69,.812)],[.01,.01,.01,.01,.01],3),.004,lambda u,v_,h:V(h,v_+.018,u),bev=.001)          # flap link in the middle
        cyl('rwing','steel',(-.007,.800,-.665),(.007,.800,-.665),.006,12,fine=1)
    # end plates: straight above, drawn in towards the beam wing below; winglets and slots
    W0=RW;Cx=Cu([.33,.42,.50,.58,.68,.96],[.092,.070,.030,.008,0,0],.03);off=lambda v_:W0-float(Cx(v_))
    P=fillet([(-.355,.420),(-.345,.62),(-.362,.930),(-.520,.946),(-.900,.946),(-.945,.900),(-.930,.760),(-.850,.600),(-.785,.480),(-.790,.352),(-.440,.352)],[.05,.08,.030,.03,.03,.05,.08,.10,.08,.02,.05],7)
    with both():
        panel('rwing','paint',P,.010,lambda u,v_,h:V(off(v_)+h,v_,u),d=.035,bev=.004,k=3,face=lambda front:'rwL' if front else 'sw1')
        beam=lambda x,k:(x,-.500-.03*k,.372+.030*k,.170,.10,.070,8+4*k) 
        for y,L,z,w in((.665,.150,-.690,.032),(.622,.125,-.672,.028)):wing('rwing','carbon',[(W0+.002,z,y,L,.06,.07,14),(W0+w*.6,z-.008,y+.002,L*.92,.06,.07,15),(W0+w,z-.028,y+.005,L*.62,.06,.06,17)])     # winglets outside
        if K.LOD<2:
            for i in range(3):y=.915-i*.020;plate('rwing','gap',fillet([(-.430-i*.012,y-.0028),(-.430-i*.012,y+.0028),(-.575,y+.0028),(-.575,y-.0028)],.0028,3),.0008,lambda u,v_,h:V(W0+.0053+h,v_,u),bev=.0002,k=1,fine=1)
            box('rwing','rain',(W0-.001,.775,-.9385),(.0085,.10,.006),bev=.002,uvf=lambda v:np.c_[(v[:,1]*90)%1,v[:,1]*60])
            for z,y in((-.46,.765),(-.62,.800),(-.71,.835),(-.80,.880)):bolt('rwing',(W0+.0052,y,z),(1,0,0),.0038,.0022)
            for z,y in((-.55,.400),(-.68,.420)):bolt('rwing',(off(y)+.0052,y,z),(1,0,0),.0038,.0022)
    # beam wing, two elements, arched over the exhaust
    bx=np.linspace(-1,1,Qn(17,5));b0=lambda x:.030*math.exp(-(x/.13)**2);wb=off(.40)-.004
    wing('rwing','carbon',[(x*wb,-.485,.385+b0(x*wb)*2.6,.165,.10,.065,10) for x in bx]);wing('rwing','carbon',[(x*wb,-.640,.422+b0(x*wb)*2.6,.100,.09,.07,30) for x in bx])
    # two swan necks from the tail to the upper side of the main plane
    for s in(-1,1):
        P=fillet([(-.455,.330),(-.420,.460),(-.350,.640),(-.330,.760),(-.385,.838),(-.500,.842),(-.590,.822),(-.585,.792),(-.500,.793),(-.420,.782),(-.388,.735),(-.405,.640),(-.485,.460),(-.560,.330)],[.01,.12,.14,.06,.05,.04,.01,.01,.03,.03,.05,.12,.12,.01],6)
        panel('rwing','carbon',P,.0105,lambda u,v_,h,s=s:V(s*(.070+.030*np.clip((v_-.40)/.4,0,1))+h,v_,u),d=.04,bev=.005,k=3)
        for y,z in((.345,-.475),(.345,-.520),(.375,-.470),(.375,-.510)):bolt('rwing',(s*.0755,y,z),(s,0,0),.004,.003)
        for z in(-.45,-.55):bolt('rwing',(s*(.1055),.808,z),(s,0,0),.0036,.003)
    # tail: carbon crash box under the exhaust, with side blades and the rain light
    R=[]
    for z,w,yh,yl in((-.30,.088,.345,.215),(-.44,.080,.345,.232),(-.60,.070,.342,.254),(-.75,.060,.337,.272),(-.862,.052,.332,.282),(-.878,.048,.329,.285)):
        s,_=section(np.array([(-w,yh),(w,yh),(w,yl),(-w,yl)]),[.20]*4,Qn(3,1),Qn(6,2),closed=True);R.append(np.c_[s,np.full(len(s),z)])
    R=np.array(R);n=R.shape[1];f=grid(len(R),n,cv=True,flip=True)+[list(range((len(R)-1)*n,len(R)*n))];add('chassis','carbon',R.reshape(-1,3),f,sharp=50)
    box('chassis','black',(0,.307,-.882),(.092,.056,.014),bev=.004);box('chassis','rain',(0,.307,-.890),(.080,.044,.008),bev=.003,uvf=lambda v:np.c_[(v[:,0]+.04)/.08*9,(v[:,1]-.285)/.044*5])
    for s in(-1,1):wing('chassis','carbon',[(s*.045,-.690,.296,.150,.07,.03,2),(s*.085,-.715,.299,.115,.07,.03,3),(s*.115,-.755,.303,.065,.07,.03,4)])
    # jack hook and towing loop
    tube('chassis','dayglow',spline([(-.022,.285,-.80),(-.021,.250,-.822),(0,.236,-.830),(.021,.250,-.822),(.022,.285,-.80)],5),.0048,8);tube('chassis','steel',spline([(-.055,.255,-.60),(-.055,.222,-.605),(0,.216,-.607),(.055,.222,-.605),(.055,.255,-.60)],5),.0065,10)
