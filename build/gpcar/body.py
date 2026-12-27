# The bodywork of the GP Challenger car: tub, nose, side pods and engine cover in one skin, air box, fin, ground-effect floor, wings, halo. Livery sheet: see CH below.
from lib import *
from mathutils.bvhtree import BVHTree
from mathutils import Vector
RF=.035          # reference plane above the road
WB=2.92
DZ=.12           # the whole cockpit (seat, wheel, belts, halo) stands this much further forward than in the National car
# ------------------------------------------------ livery sheet, 2048 units wide, 480 units to the metre: name -> x,y,w,h and how a point of the car lands on it
S_=480
CH=dict(podL=(0,0,1212,474),podR=(0,474,1212,474),noseL=(0,948,1396,312),noseR=(0,1260,1396,312),noseT=(0,1572,1396,322),podT=(1216,0,620,970),
 rwL=(1840,0,206,330),rwR=(1840,330,206,330),mir=(1840,664,206,110),beam=(1840,778,206,60),finT=(1840,842,206,60),sw1=(1840,906,98,62),sw2=(1944,906,98,62),
 fwL=(1400,974,436,280),fwR=(1400,1258,436,280),epL=(1840,974,206,280),epR=(1840,1258,206,280),rwT=(1400,1542,520,170),rwF=(1400,1716,520,120),sw3=(1924,1542,120,140),sw4=(1924,1686,120,150),halo=(1400,1840,560,60),rwM=(0,1898,520,140))
Z0,Z1=-.425,2.10;N0,N1=1.21,4.115;ST=.80*S_;YT=1.02;YN=.72
def ch(k,v):
    v=np.asarray(v,float).reshape(-1,3);x,y,z=v.T;X,Y,W,H=CH[k]
    if k=='podL':u,w=X+(Z1-z)*S_,Y+(YT-y)*S_
    elif k=='podR':u,w=X+(z-Z0)*S_,Y+(YT-y)*S_
    elif k=='noseL':u,w=X+(N1-z)*S_,Y+(YN-y)*S_
    elif k=='noseR':u,w=X+(z-N0)*S_,Y+(YN-y)*S_
    elif k=='noseT':u,w=X+(z-N0)*S_,Y+H/2-x*S_
    elif k=='podT':u,w=X+W/2+x*ST,Y+(Z1-z)*ST            # seen from above, front at the top, driver's left on the right side of the picture
    elif k=='fwL':u,w=X+x*S_,Y+(4.07-z)*S_*.84
    elif k=='fwR':u,w=X+W+x*S_,Y+(4.07-z)*S_*.84
    elif k=='epL':u,w=X+(y-.04)*S_*1.40,Y+(4.02-z)*S_*.90
    elif k=='epR':u,w=X+W-(y-.04)*S_*1.40,Y+(4.02-z)*S_*.90
    elif k=='rwT':u,w=X+W/2+x*S_*.84,Y+(z+.92)*S_*.80
    elif k=='rwF':u,w=X+W/2-x*S_*.84,Y+H/2-(y-.90)*S_*.8
    elif k=='rwM':u,w=X+W/2-x*S_*.84,Y+4-(z+.765)*S_*-1.0          # under side of the rear wing's main plane, read from behind
    elif k=='rwL':u,w=X+(-.40-z)*S_*.88,Y+(1.0-y)*S_*.96
    elif k=='rwR':u,w=X+(z+.88)*S_*.88,Y+(1.0-y)*S_*.96
    elif k=='halo':u,w=X+W/2+x*S_*.9,Y+H/2-(y-.86)*S_
    elif k=='mir':u,w=X+W/2+x*S_*.15,Y+H/2-(y-.73)*S_*.8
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
# ------------------------------------------------ tub and nose: one skin, narrow raised nose that ends low over the front wing
z_=[1.14,1.52,1.87,2.27,2.57,2.92,3.25,3.55,3.80,3.96]
cz=lambda *a:Cu([.72]+z_,a,.06)
yt=cz(.50,.705,.700,.697,.690,.676,.640,.562,.452,.340,.268);xb=cz(.12,.262,.283,.280,.225,.180,.150,.146,.148,.152,.150);dB=cz(.03,.014,.012,.012,.012,.012,.012,.012,.012,.012,.012)
xc=cz(.16,.318,.338,.334,.290,.240,.200,.186,.184,.184,.180);dC=cz(.07,.060,.058,.058,.060,.062,.060,.052,.044,.036,.030)
xd=cz(.16,.320,.342,.340,.300,.250,.206,.188,.184,.182,.176);yd=cz(.17,.17,.17,.175,.200,.240,.284,.296,.268,.222,.194)
xe=cz(.22,.275,.280,.270,.205,.150,.116,.112,.120,.128,.128);y0=cz(.085,.085,.085,.085,.104,.162,.224,.240,.214,.176,.158)
OF,OR=2.165+DZ,1.085+DZ
def opn(z):
    if z>=OF or z<=OR:return 0.
    w=float(np.interp(z-DZ,[1.0,1.2,1.45,1.70,1.95,2.10,2.165],[.236,.240,.240,.224,.190,.160,.140]));a=(OF-z)/.115;b=(z-OR)/.05;f=lambda t:1. if t>=1 else math.sqrt(max(0,1-(1-t)**2.2));return w*f(a)*f(b)
def rimlift(z):z=z-DZ;return .012*math.exp(-((z-2.12)/.10)**2)+.022*float(np.clip((1.62-z)/.45,0,1))   # small lip in front of the driver, higher sides by the head
def tubsec(z,ins=0):
    o=opn(z);Y=yt(z)+rimlift(z)*(1 if o>0 or z>2+DZ else 0);yb_=yt(z)-dB(z)+rimlift(z)*.6;P=[(o,Y),(max(xb(z),o+.018),yb_),(xc(z),yt(z)-dC(z)),(xd(z),yd(z)),(xe(z),y0(z)),(0,y0(z))];return np.array(P),[0,.40,.36,.40,.42,0]
def tubchart(p):
    c=p.mean(0);n=np.cross(p[1]-p[0],p[2]-p[0]);n=np.abs(n)/(np.linalg.norm(n)+1e-12);s='L' if c[0]>0 else 'R'
    return ('noseT' if n[1]>.78 and c[1]>.2 else 'nose'+s)
NZ=3.17          # where the nose comes off
NE=3.96;NT=.135  # the round tip starts here and is this long
def tubmesh(zs,part):
    v,t=loft(zs,tubsec,Qn(3,1),Qn(8,2));M,n=v.shape[:2];f=grid(M,n);keep=['T' if t[min(i%n for i in q)]<1.5 else 'S' for q in f]
    for s in(1,-1):
        w=v.reshape(-1,3)*[s,1,1];ff=[x if s<0 else x[::-1] for x in f];tg=['noseT' if k=='T' else 'noseL' if s>0 else 'noseR' for k in keep]
        add(part,'paint',w,ff,fuv=[ch(k,w[x]) for k,x in zip(tg,ff)],sharp=1050);reg('tub',w,ff)
    return v,t,keep
def tubloop(z):
    P,F=tubsec(z);s,_=section(P,F,Qn(3,1),Qn(8,2));return np.r_[s,(s*[-1,1])[::-1][1:-1]],P
def build_tub():
    q=lambda a,b,n,p=1:list(a+(b-a)*np.linspace(0,1,Qn(n,3))**p)
    zs=q(.74,OR,8)[:-1]+[OR+.05*(1-math.cos(a)) for a in np.linspace(0,math.pi/2,Qn(8,3))]+q(OR+.05,2.05+DZ,18)[1:]+[2.05+DZ+.115*math.sin(a) for a in np.linspace(0,math.pi/2,Qn(13,5))][1:]+q(OF,NZ-.0014,18)[1:]
    zs[-1]=NZ-.0014;tubmesh(zs,'chassis')
    zn=[NZ+.0014]+q(NZ+.02,NE,24);v2,t,keep=tubmesh(zn,'nose');e=v2[-1];yc_=.205;R=[e]
    for a in np.linspace(0,1,Qn(16,5))[1:]:                  # blunt round tip: a superellipse in both directions, dropping a little
        h=math.sin(a*math.pi/2);k=max(1e-4,1-h**2.35)**(1/2.1);R.append(np.c_[e[:,0]*k,(e[:,1]-yc_)*k**.96+yc_-.012*h*h,np.full(len(e),NE+NT*h)])
    R=np.array(R);M,n=R.shape[:2];f=grid(M,n);w=R.reshape(-1,3);tg=['T' if t[min(i%n for i in x)]<1.5 else 'S' for x in f]
    for s in(1,-1):
        W_=w*[s,1,1];ff=[x if s<0 else x[::-1] for x in f];add('nose','paint',W_,ff,fuv=[ch('noseT' if k=='T' else 'noseL' if s>0 else 'noseR',W_[x]) for k,x in zip(tg,ff)],sharp=1070);reg('tub',W_,ff)
    # joint: both edges turn inwards, dark behind
    for z,g,d in((NZ-.0014,'chassis',-1),(NZ+.0014,'nose',1)):
        loop,P=tubloop(z);inn=poly_inset(loop,.012*np.sign(np.sum(loop[:,0]*np.roll(loop[:,1],-1)-np.roll(loop[:,0],-1)*loop[:,1])));n=len(loop)
        a=np.c_[loop,np.full(n,z)];b=np.c_[inn,np.full(n,z+d*.002)];add(g,'carbon',np.r_[a,b],orient(np.r_[a,b],grid(2,n,cv=True),lambda p:V(0,0,-d)),sharp=30)
        add(g,'carbonm',np.r_[b,[[0,P[:,1].mean(),z+d*.004]]],orient(np.r_[b,[[0,P[:,1].mean(),z+d*.004]]],[[i,(i+1)%n,n] for i in range(n)],lambda p:V(0,0,-d)),sharp=30)
    # bulkhead behind the nose: master cylinders, nose pins
    zb=NZ+.004;Y=(yt(NZ)+y0(NZ))/2
    for x in(-.050,0,.050):cyl('chassis','anored' if x else 'anoblack',(x,Y+.03,zb),(x,Y+.03,zb+.075),.015,16);cyl('chassis','bolt',(x,Y+.03,zb+.075),(x,Y+.03,zb+.083),.009,12,fine=1);tube('chassis','hose',spline([(x,Y+.045,zb+.05),(x,Y+.065,zb+.06),(x*1.2,Y+.07,zb+.02),(x*1.3,Y+.065,zb-.01)],5),.0045,8,fine=1)
    for x in(-.10,.10):
        for y in(Y-.09,Y+.09):box('chassis','alloy',(x,y,zb+.006),(.034,.034,.012),fine=1);cyl('chassis','steel',(x,y,zb),(x,y,zb+.05),.006,10,fine=1)
    # rim of the cockpit: the edge rolls over and goes down as a lining
    zz=[OR+.05*(1-math.cos(a)) for a in np.linspace(0,math.pi/2,Qn(14,4))]+list(np.linspace(OR+.05,2.05+DZ,Qn(30,8)))[1:]+[2.05+DZ+.115*math.sin(a) for a in np.linspace(0,math.pi/2,Qn(22,6))][1:]
    L=[(opn(z),yt(z)+rimlift(z),z) for z in zz];L=np.array(L+[(-x,y,z) for x,y,z in L[::-1]][1:]);keep=np.r_[True,np.linalg.norm(np.diff(L,axis=0),axis=1)>1e-5];L=L[keep];t=np.gradient(L,axis=0);t[:,1]=0;t/=np.linalg.norm(t,axis=1)[:,None];nn=np.c_[t[:,2],0*t[:,0],-t[:,0]];nn=nn*np.sign((nn*[1,0,1]*(V(0,0,1.6+DZ)-L)).sum(1))[:,None]
    prof=[(0,0),(.0035,.0014),(.0075,.001),(.010,-.003),(.0105,-.012),(.0105,-.026)];W=np.array([L+nn*a+[0,b,0] for a,b in prof]);M,n=W.shape[:2];paintadd('chassis',W.reshape(-1,3),orient(W,grid(M,n),lambda p:V(0,1,0)),lambda p:'noseT',sharp=70)
    prof=[(.0105,-.026),(.012,-.030),(.012,-.09),(.0,-.20)];W=np.array([L+nn*a+[0,b,0] for a,b in prof]);add('chassis','carbon',W.reshape(-1,3),orient(W,grid(len(prof),n),lambda p:V(0,p[1],1.65+DZ)-p),sharp=50)
    # inside of the tub
    zz=np.linspace(1.03+DZ,3.13,Qn(26,9));v=[]
    for z in zz:
        P=[(0,y0(z)+.015),(xe(z)-.03,y0(z)+.015),(xd(z)-.035,yd(z)),(xc(z)-.04,yt(z)-.10),(xb(z)-.03,yt(z)-.035)]
        if z>OF-.05:P.append((0,yt(z)-.030))
        else:P.append((max(opn(z)+.0,.01) if opn(z)<xb(z)-.03 else xb(z)-.031,yt(z)-.032))
        s,_=section(np.array(P),[0,.35,.3,.3,.3,0],Qn(4,2),Qn(5,2));v.append(np.c_[s,np.full(len(s),z)])
    v=np.array(v);M,n=v.shape[:2]
    for s in(1,-1):add('chassis','carbonm',v.reshape(-1,3)*[s,1,1],orient(v.reshape(-1,3)*[s,1,1],grid(M,n),lambda p:V(0,.4,p[2])-p),sharp=50)
    a=1.045+DZ;q=[(-.26,.10,a),(.26,.10,a),(.23,.64,a),(-.23,.64,a)];add('chassis','carbonm',q,orient(q,[[0,1,2,3]],lambda p:V(0,0,1)))
    q=[(-.09,.25,3.12),(.09,.25,3.12),(.09,.52,3.12),(-.09,.52,3.12)];add('chassis','carbonm',q,orient(q,[[3,2,1,0]],lambda p:V(0,0,-1)))
# ------------------------------------------------ side pods and engine cover: one skin from the spine down to the floor
zp=[-.44,-.22,.05,.30,.55,.80,1.00,1.18,1.50,1.82,2.06]
WALL=1.18        # the skin ends here behind the head; the pods alone go on to the inlets
cu=lambda *a,s=.05:Cu(zp,list(a)+[a[-1]]*(len(zp)-len(a)),s)
PX=[lambda z:0.,cu(.024,.026,.030,.036,.042,.050,.056,.060),cu(.070,.070,.074,.082,.094,.104,.108,.110),cu(.112,.118,.136,.166,.206,.246,.282,.310,.332,.334,.330),
    cu(.140,.152,.196,.284,.408,.532,.616,.664,.700,.712,.706),cu(.132,.150,.206,.304,.440,.568,.652,.694,.722,.730,.722),cu(.120,.138,.188,.272,.384,.486,.540,.548,.500,.440,.420),cu(.114,.132,.180,.262,.366,.460,.504,.496,.420,.372,.356)]
PY=[cu(.540,.560,.624,.722,.828,.926,.984,1.012),cu(.533,.553,.616,.713,.818,.915,.973,1.001),cu(.486,.496,.538,.616,.706,.788,.846,.878),cu(.388,.396,.420,.458,.506,.556,.602,.638,.664,.668,.662),
    cu(.318,.330,.356,.396,.448,.506,.560,.602,.636,.648,.644),cu(.254,.260,.278,.310,.354,.402,.450,.488,.522,.536,.536),cu(.160,.140,.124,.128,.146,.176,.214,.262,.346,.410,.436),cu(.130,.112,.094,.090,.092,.100,.120,.160,.256,.350,.400)]
# three schools of side pod. A: broad top, cut away underneath over its whole length. B: small high mouth, thin body that falls steeply to the floor, bigger air box. C: broad and low, the cut-away ends early
if K.V=='B':
    PX[4:]=[cu(.140,.150,.186,.256,.360,.470,.548,.596,.640,.660,.655),cu(.132,.148,.194,.272,.386,.500,.580,.624,.660,.678,.670),cu(.120,.134,.172,.236,.318,.396,.440,.452,.440,.410,.400),cu(.114,.128,.164,.226,.300,.372,.406,.408,.372,.345,.340)]
    PY[3:]=[cu(.388,.392,.408,.432,.470,.524,.582,.630,.668,.676,.670),cu(.318,.326,.344,.372,.414,.472,.538,.592,.640,.656,.652),cu(.254,.258,.270,.296,.334,.386,.446,.500,.556,.582,.580),cu(.160,.142,.130,.140,.170,.214,.268,.332,.440,.505,.520),cu(.130,.114,.098,.098,.110,.132,.168,.222,.350,.455,.490)]
if K.V=='C':
    PX[4:]=[cu(.140,.156,.210,.320,.470,.600,.664,.692,.706,.712,.706),cu(.132,.156,.224,.346,.504,.636,.700,.722,.732,.738,.730),cu(.120,.146,.212,.330,.486,.612,.668,.672,.610,.500,.455),cu(.114,.140,.204,.318,.468,.586,.632,.620,.540,.430,.385)]
    PY[3:]=[cu(.388,.394,.412,.440,.478,.524,.572,.612,.640,.650,.646),cu(.318,.328,.350,.380,.422,.476,.530,.574,.612,.628,.626),cu(.254,.258,.272,.296,.332,.376,.424,.464,.498,.516,.518),cu(.160,.138,.116,.110,.118,.136,.160,.192,.260,.352,.400),cu(.130,.110,.090,.084,.084,.086,.092,.108,.170,.290,.362)]
ABOX=dict(A=(1.,1.),B=(1.13,1.07),C=(.92,.965))[K.V]      # size of the mouth above the head
PF=[0,.5,.46,.44,.40,.44,.42,0]
def podsec(z):return np.array([(PX[i](z),PY[i](z)) for i in range(8)]),PF
def podfront(z):P,_=podsec(z);k=smooth((z-WALL-.02)/.26);P=P[3:8].copy();P[0,0]-=.045*k;P[4,0]-=.020*k;return P,[.30,.40,.44+.02*k,.42,.01+.39*k]
def rake(x,y,z):b=smooth((z-1.58)/.46);return b*(-.150*np.clip((x-.36)/.38,-.2,1.2)**1.6 if np.isscalar(x) else -.150*np.sign(x-.36)*np.abs(np.clip((x-.36)/.38,-.05,1.2))**1.6)+b*.35*(y-.52)*.9
def airline():   # outline of the air box at the wall: the skin above y .80, closed below
    P,F=podsec(WALL);s,_=section(P,F,Qn(5,2),Qn(9,3));a=s[s[:,1]>.812];d=np.linspace(0,1,Qn(7,3)+1)[1:];xb_=a[-1][0];b=np.c_[xb_*(1-d**1.7),.812-.034*np.sin(d*math.pi/2)];h=np.r_[a,b];return np.r_[h,(h*[-1,1])[::-1][1:-1]]
def build_pods():
    zs=np.r_[np.linspace(-.13,.3,Qn(16,5)),np.linspace(.3,WALL,Qn(24,7))[1:]];v,t=loft(zs,podsec,Qn(4,1),Qn(9,2));M,n=v.shape[:2];f=grid(M,n);podT=lambda q:3.0<q<4.02
    for s in(1,-1):
        w=v.reshape(-1,3)*[s,1,1];ff=[x if s<0 else x[::-1] for x in f];tg=['podT' if podT(t[min(i%n for i in x)]) else 'podL' if s>0 else 'podR' for x in f];add('chassis','paint',w,ff,fuv=[ch(k,w[x]) for k,x in zip(tg,ff)],sharp=1055);reg('pod',w,ff)
        # inner skin at the open back end, with a rolled edge
        k=Qn(9,3);inn=v[:k].copy()
        for i in range(k):
            P=inn[i][:,:2];d=np.gradient(P,axis=0);nn=np.c_[d[:,1],-d[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;nn*=np.sign((nn*(V(0,.30)-P)).sum(1).mean());inn[i][:,:2]=P+nn*(.004+.008*i/k)
        inn[:,:,0]=np.maximum(inn[:,:,0],0);add('chassis','carbonm',inn.reshape(-1,3)*[s,1,1],orient(inn.reshape(-1,3)*[s,1,1],grid(k,n),lambda p:V(0,.30,p[2])-p),sharp=60);e=np.r_[v[0],inn[0]]*[s,1,1];paintadd('chassis',e,orient(e,grid(2,n),lambda p:V(0,0,-1)),lambda p,s=s:'podL' if s>0 else 'podR',sharp=60)
    # pods ahead of the wall: closed ring that leaves the tub and lifts off the floor (undercut)
    zs=np.r_[np.linspace(WALL,1.76,Qn(18,5)),np.linspace(1.76,2.04,Qn(12,4))[1:]];R=[]
    for z in zs:
        P,F=podfront(z);s,t=section(P,F,Qn(5,1),Qn(9,2),closed=True);R.append(np.c_[s,z+rake(s[:,0],s[:,1],z)])
    R=np.array(R);M,n=R.shape[:2];f=orient(R,grid(M,n,cv=True),lambda p:p-V(.55,.45,p[2]));reg('pod',R.reshape(-1,3),f);reg('pod',R.reshape(-1,3)*[-1,1,1],[x[::-1] for x in f])
    def tg(k,s):q=t[k]+3;return 'podT' if podT(q) else 'podL' if s>0 else 'podR'
    # lip and duct
    e=R[-1];d=np.roll(e,-1,0)-np.roll(e,1,0);nn=np.c_[d[:,1],-d[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;nn*=np.sign((nn*(e[:,:2].mean(0)-e[:,:2])).sum(1).mean());r=.0105;ring=[e]
    for a in np.linspace(0,math.pi,Qn(10,3))[1:]:ring.append(np.c_[e[:,:2]+nn*r*(1-math.cos(a)),e[:,2]+r*1.9*math.sin(a)])
    ring+=[np.c_[e[:,:2]+nn*(2*r+o),e[:,2]-d_] for o,d_ in((.001,.030),(.003,.062))]
    ring=np.array(ring);m2=len(ring);D=[ring[-1]];cc=e[:,:2].mean(0)
    for q in np.linspace(0,1,Qn(8,3))[1:]:D.append(np.c_[ring[-1][:,:2]+(cc-ring[-1][:,:2])*[.10*q*q,-.10*q*q]+[0,-.02*q*q],ring[-1][:,2]-.13*q])
    D=np.array(D)
    for s in(1,-1):
        w=R.reshape(-1,3)*[s,1,1];ff=[x if s>0 else x[::-1] for x in f];add('chassis','paint',w,ff,fuv=[ch(tg(min(i%n for i in x) if max(i%n for i in x)-min(i%n for i in x)<n/2 else n-1,s),w[x]) for x in ff],sharp=1055)
        w=ring.reshape(-1,3)*[s,1,1];fr=orient(w,grid(m2,n,cv=True),lambda p:V(0,0,1));paintadd('chassis',w,fr,lambda p,s=s:'podL' if s>0 else 'podR',sharp=80)
        w=D.reshape(-1,3)*[s,1,1];add('chassis','carbonm',w,orient(w,grid(len(D),n,cv=True),lambda p:V(s*cc[0],cc[1],p[2])-p),sharp=60)
        # radiator: tilted core with end tanks
        w=D[-1]*[s,1,1];c_=w.mean(0);k_=np.linalg.lstsq(np.c_[w[:,:2]-c_[:2]],w[:,2]-c_[2],rcond=None)[0];w[:,2]=c_[2]+(w[:,:2]-c_[:2])@k_;b=np.r_[w,[c_]];uv=np.c_[b[:,0],b[:,1]]/SIZE['core'];fc=[[i,(i+1)%n,n] for i in range(n)];add('chassis','core',b,orient(b,fc,lambda p:V(0,0,1)),uv=uv,sharp=60)
        if not K.LOD:
            c=w.mean(0);dz=lambda x:c[2]+.016+(x-c[0])*k_[0]*1
            for y in(w[:,1].max()-.016,w[:,1].min()+.016):tube('chassis','alloy',[(c[0]+q*.105,y,dz(c[0]+q*.105)+(y-c[1])*k_[1]) for q in(-1,1)],.011,12)
            tube('chassis','carbonm',[(c[0],w[:,1].min(),c[2]+.05),(c[0],w[:,1].max(),c[2]+.05)],[.02,.02],10,flat=.25,up=V(1,0,0))
    # wall behind the head
    P,F=podsec(WALL);s,t=section(P,F,Qn(4,1),Qn(9,2));k=int(np.searchsorted(t,3.55));a=s[:k];R=[];c=V(0,.62)
    for q in np.linspace(0,math.pi/2,Qn(8,3)):R.append(np.c_[(a-c)*[1-.07*(1-math.cos(q)),1-.055*(1-math.cos(q))]+c,np.full(k,WALL+.022*math.sin(q))])
    e=R[-1].copy();e[:,:2]=(e[:,:2]-V(0,.60))*[.02,.02]+V(0,.60);R.append(e);R=np.array(R)
    for s in(1,-1):paintadd('chassis',R.reshape(-1,3)*[s,1,1],orient(R.reshape(-1,3)*[s,1,1],grid(len(R),k),lambda p:V(0,.3,1)),lambda p,s=s:'podL' if s>0 else 'podR',sharp=40)
# ------------------------------------------------ air box, roll hoop, camera on top, fin
def build_airbox():
    o=airline();n=len(o);C=V(0,.895);AF=1.262;rk=lambda y,z:(y-.90)*.30*smooth((z-WALL)/(AF-WALL));R=[]
    for z in np.linspace(WALL-.001,AF,Qn(9,4)):k=(z-WALL)/(AF-WALL);s=(o-C)*[1+(1.05*ABOX[0]-1)*k,1+(1.01*ABOX[1]-1)*k]+C;R.append(np.c_[s,z+rk(s[:,1],z)])
    R=np.array(R);M=len(R);w=R.reshape(-1,3);f=orient(w,grid(M,n,cv=True),lambda p:p-V(0,.90,p[2]));side=lambda p:'podL' if p[:,0].mean()>0 else 'podR'
    paintadd('chassis',w,f,side,sharp=60);reg('pod',w,f)
    e=R[-1];d=np.roll(e,-1,0)-np.roll(e,1,0);nn=np.c_[d[:,1],-d[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None];nn*=np.sign((nn*(e[:,:2].mean(0)-e[:,:2])).sum(1).mean());r=.0062;ring=[e]
    for a in np.linspace(0,math.pi,Qn(10,3))[1:]:ring.append(np.c_[e[:,:2]+nn*r*(1-math.cos(a)),e[:,2]+r*1.7*math.sin(a)])
    paintadd('chassis',np.array(ring).reshape(-1,3),orient(ring,grid(len(ring),n,cv=True),lambda p:V(0,0,1)),side,sharp=80);D=[ring[-1]]
    for q in np.linspace(0,1,Qn(7,3))[1:]:D.append(np.c_[(ring[-1][:,:2]-[0,.90])*(1-.28*q)+[0,.90-.05*q],ring[-1][:,2]-.30*q])
    D=np.array(D);add('chassis','carbonm',D.reshape(-1,3),orient(D,grid(len(D),n,cv=True),lambda p:V(0,.89,p[2])-p),sharp=60);b=np.r_[D[-1],[D[-1].mean(0)]];add('chassis','foam',b,orient(b,[[i,(i+1)%n,n] for i in range(n)],lambda p:V(0,0,1)))
    # fin on the engine cover: flush with the spine at the front, cut off square at the back
    y_=lambda z:float(PY[0](z))
    FT_=Cu([-.40,-.20,.05,.25,.45,.62,.86],[.800,.838,.880,.908,.930,.950,.975],.09)
    def fin(u,w):
        z0=.83;z1=-.130-.150*w**1.2;z=z0+(z1-z0)*u;b=y_(z)-.008;t=max(b,min(float(FT_(z)),float(FT_(z))-.05*max(0,(u-.93)/.07)**2.5));return V(0,b+(t-b)*w,z)
    shell('chassis','paint',fin,lambda u,w:.0076-.0030*w,52,10,lu=1.2,lv=.25,tag=lambda p,n:'podL' if n[0]>0 else 'podR')
    if K.LOD<2:
        for s in(-1,1):tube('chassis','steel',[(s*.050,.83,1.185),(s*.022,.985,1.180)],.010,10,fine=1)
        aero('chassis','carbon',(0,.80,1.19),(0,1.004,1.21),.05,.010)                                                 # splitter in the mouth
        # camera pod: a small wing-shaped body on a short stalk, eyes to both sides
        zc,yc_,rs=1.105,1.066,[(.075,.002),(.070,.45),(.055,.80),(.028,1.),(-.015,1.0),(-.055,.82),(-.090,.52),(-.108,.22),(-.114,.02)];R=[]
        for z,k in rs:
            a=np.linspace(0,2*math.pi,Qn(28,8)+1)[:-1];R.append(np.c_[.064*k**.6*np.sign(np.cos(a))*np.abs(np.cos(a))**.7,yc_+.0165*k*np.sign(np.sin(a))*np.abs(np.sin(a))**.8,np.full(len(a),zc+z)])
        R=np.array(R);add('chassis','dayglow' if 0 else 'carbon',R.reshape(-1,3),grid(len(R),R.shape[1],cv=True,flip=True),sharp=60);aero('chassis','carbon',(0,.985,zc-.02),(0,yc_-.004,zc-.02),.085,.024)
        for s in(-1,1):cyl('chassis','anoblack',(s*.040,yc_,zc+.052),(s*.040,yc_,zc+.070),.0125,20,fine=1);cyl('chassis','screen',(s*.040,yc_,zc+.068),(s*.040,yc_,zc+.0705),.009,20,fine=1)
        p=y_(.93);cyl('chassis','black',(0,p-.004,.93),(0,p+.012,.93),.010,12);tube('chassis','black',[(0,p+.010,.93),(0,p+.090,.912)],[.0022,.0014],6)
# ------------------------------------------------ halo: titanium ring under a fairing, middle leg, two rear feet
def build_halo():
    P=[(.262,.742,1.075),(.272,.782,1.13),(.283,.822,1.22),(.287,.848,1.36),(.281,.860,1.52),(.258,.864,1.68),(.208,.864,1.83),(.125,.860,1.945),(0,.856,1.985)];P=np.array(P+[(-x,y,z) for x,y,z in P[::-1]][1:]);C=spline(P,5)
    Tn=np.gradient(C,axis=0);Tn/=np.linalg.norm(Tn,axis=1)[:,None];n=Qn(18,6);v=[];h=np.linspace(-1,1,len(C))
    for i,p in enumerate(C):
        t=Tn[i];o=nrm(np.cross(t,V(0,1,0)));o=o if np.dot(o,p-V(0,.86,1.35))>0 else -o;u=nrm(np.cross(o,t));u=u if u[1]>0 else -u
        for k in range(n):
            a=2*math.pi*k/n;c,s=math.cos(a),math.sin(a);r=.0255;q=o*c*r*(1.32 if c>0 else 1.0)+u*s*r*(.92);v.append(p+q)     # fairing pulled out to a soft edge on the outside
    v=np.array(v);f=grid(len(C),n,cv=True);vv=v[f[0]];nn=np.cross(vv[1]-vv[0],vv[2]-vv[0]);f=f if np.dot(nn,vv.mean(0)-C[0])>0 else [x[::-1] for x in f];add('chassis','titan',v,orient(v,f,lambda q:q-C[np.argmin(((C-q)**2).sum(1))]),sharp=60);K.halo=C
    if K.LOD<2:
        for s in(-1,1):
            def hw(u,w,s=s):i=(.20+.16*u)*(len(C)-1);i=i if s>0 else len(C)-1-i;a=int(i);p=C[a]+(C[min(a+1,len(C)-1)]-C[a])*(i-a);o=nrm(V(p[0],0,p[2]-1.30));return p+V(0,.018,0)+(o*.052+V(0,.012,0))*w*math.sin(math.pi*(.08+.84*u))**.6
            shell('chassis','carbon',hw,.0034,16,4,lu=.3,lv=.05)
    # middle leg: thin blade that widens into the ring
    R=[];L=[(.640,2.175,.050,.0115),(.690,2.158,.047,.0105),(.740,2.128,.046,.0100),(.790,2.085,.050,.0105),(.825,2.035,.056,.0135),(.852,1.992,.050,.019)];L=np.array(L);q=np.linspace(0,1,Qn(12,4));L=np.stack([PchipInterpolator(np.linspace(0,1,len(L)),L[:,i])(q) for i in range(4)],1);n=Qn(20,6)
    for y,z,c,w in L:
        for k in range(n):a=2*math.pi*k/n;R.append((w*math.sin(a)*(1-.25*math.cos(a)),y+.12*c*math.cos(a),z+c*.62*math.cos(a)))
    f=grid(len(L),n,cv=True);w=np.array(R);p=w[f[0]];f=f if np.dot(np.cross(p[1]-p[0],p[2]-p[0]),p.mean(0)-w[:n].mean(0))>0 else [x[::-1] for x in f];add('chassis','titan',w,f,sharp=60)
    # feet
    Y=yt(2.16+DZ)+.006
    if K.LOD<2:
        plate('chassis','anoblack',fillet([(-.026,2.10),(.026,2.10),(.030,2.235),(-.030,2.235)],.012),.010,lambda a,b,h:V(a,Y-.012-(b-2.16)*.16+h+.004,b),bev=.002)
        for z in(2.115,2.222):
            for x in(-.018,.018):bolt('chassis',(x,Y-.001-(z-2.16)*.16,z),(0,1,.15),.0042,.004)
    for s in(-1,1):
        box('chassis','anoblack',(s*.262,.722,1.075),(.050,.040,.075),bev=.005);cyl('chassis','steel',(s*.232,.735,1.075),(s*.292,.735,1.075),.0085,14,fine=2)
        for z in(1.050,1.102):bolt('chassis',(s*.262,.742,z),(0,1,0),.0042,.004)
def tile(k,uv):x,y,w,h=TILES[k];uv=np.asarray(uv,float);return (np.array([x,y])+2+uv*[w-4,h-4])/2048
# ------------------------------------------------ ground-effect floor: tunnel mouths with fences, throat, big diffuser; edge with cut-out and a small wing
FXO=Cu([-.72,-.40,-.10,.20,.350,.405,.47,.60,1.0,1.9,2.3],[.528,.533,.536,.538,.542,.61,.725,.775,.792,.792,.792],.018)      # outer edge
FIN=lambda z:float(np.interp(z,[-.7,-.2,.3,2.4],[.115,.125,.150,.150]))
FLE=lambda a:2.34-.30*np.clip((a-.30)/.50,0,1)**2.1                                  # leading edge
FTE=-.700
def roof(a,z):       # height of the floor (middle of the sheet) at distance a from the centre
    xo=float(FXO(z));w=np.clip((a-.15)/(xo-.15),0,1);H=.080+.020*smooth((z-2.02)/.26)
    d=float(DIF(z));q=np.clip((w-.72)/.28,0,1);return H+d*(1-.46*(1-math.sqrt(max(0,1-q*q*.98))))
DIF=Cu([-.76,-.70,-.55,-.40,-.25,-.10,.05,.20,.35,.5,1,2.4],[.262,.248,.206,.160,.114,.072,.036,.012,.002,0,0,0],.05)
def floorpt(u,w):
    a0=.15+.642*w;z=FLE(a0)+(FTE-FLE(a0))*u;xi=FIN(z);a=xi+(float(FXO(z))-xi)*w;return V(a,roof(a,z)+.004*0,z)
def build_floor():
    with both():
        shell('chassis','carbon',floorpt,.011,58,15,lu=2.9,lv=.6)
        # diffuser side walls and strakes, all hanging from the roof
        def wall(x0,x1,z0,z1,lo,rk=.13):       # rk = how far the lower corner at the back is cut forwards
            def P(u,w):z=z0+(z1-z0)*u+rk*(1-w)**1.4*u**3;x=x0+(x1-x0)*u;t=roof(x,z)+.002;b=lo(u);return V(x,b+(t-b)*w,z)
            return P
        shell('chassis','carbon',wall(.536,.526,.22,-.715,lambda u:.052+.085*max(0,(u-.45)/.55)**2.2,.09),.007,26,8,lu=.93,lv=.2)
        shell('chassis','carbon',wall(.285,.262,.10,-.690,lambda u:.054+.110*u**2.6),.0045,18,7,lu=.8,lv=.15);shell('chassis','carbon',wall(.425,.408,.10,-.695,lambda u:.054+.110*u**2.6),.0045,18,7,lu=.8,lv=.15)
        shell('chassis','carbon',wall(.142,.122,.24,-.680,lambda u:.050+.060*u**2),.006,18,7,lu=.9,lv=.15)
        # gurney along the end of the diffuser
        shell('chassis','carbon',lambda u,w:(lambda a:V(a,roof(a,FTE)-.004+.022*w,FTE-.002-.003*w))(.118+.426*u),.003,16,2,lu=.43,lv=.022,fine=2)
        # wing along the edge of the floor: long thin blade on small brackets, curling up at the back
        def E(u,w):z=1.52-.98*u;k=1-.55*max(0,1-u/.18)**2-.35*max(0,(u-.86)/.14)**2;return V(.770+.052*w*k,.100+.010*w*w+.016*smooth((u-.80)/.20)*w+.004*math.sin(u*math.pi),z)
        shell('chassis','carbon',E,.0045,34,5,lu=1.06,lv=.05)
        for z in(1.40,1.20,1.0,.77,.62):plate('chassis','carbon',[(z-.022,.082),(z+.022,.082),(z+.014,.106),(z-.020,.106)],.003,lambda u,v_,h:V(.779+h,v_,u),bev=.001,fine=2)
        # upturned lip in front of the rear tyre and a row of small vanes on the edge
        shell('chassis','carbon',lambda u,w:(lambda z:V(float(FXO(z))-.006+.006*w,.080+.026*w*math.sin(math.pi*min(1,max(0,u))**.8),z))(.60-.30*u),.004,18,4,lu=.35,lv=.03)
        for i in range(3):
            def P(u,w,i=i):z=.62+.075*i-.060*u;return V(.700-.012*i+.030*u,.082+w*(.040-.004*i)*math.sin(math.pi*(.12+.80*u))**.6,z)
            shell('chassis','carbon',P,.0030,8,4,lu=.07,lv=.04,fine=2)
        for x,z in((.70,1.50),(.735,1.15),(.735,.90),(.52,.18),(.52,-.05)):bolt('chassis',(x,roof(x,z)+.0055,z),(0,1,0),.0036,.0022)
        # boards beside the pods: they catch the wake of the front wheel and turn it inwards; three upright panels one behind the other on a foot that reaches out
        def board(z0,ln,x0,x1,hg,rk):
            def P(u,w):
                z=z0-ln*u-rk*w*(1-.35*u);h=hg*(1-.20*max(0,(.22-u)/.22)**1.5)*(1-.24*max(0,u-.35));return V(x0+(x1-x0)*u+.020*math.sin(w*math.pi)-.030*w*w,.082+h*w,z)
            return P
        B1=board(2.360,.300,.600,.742,.355,.115);B2=board(2.085,.165,.700,.782,.300,.085);B3=board(1.930,.135,.745,.792,.235,.065)
        shell('chassis','paint',B1,.0085,22,12,lu=.32,lv=.36,tag=lambda p,n:'sw4');shell('chassis','carbon',B2,.0065,14,10,lu=.18,lv=.30);shell('chassis','carbon',B3,.0060,12,8,lu=.14,lv=.24)
        # rail that ties the panels together, half way up, and the foot
        shell('chassis','carbon',lambda u,w:(lambda z:V(float(np.interp(z,[1.76,1.90,2.05,2.30],[.792,.780,.742,.640]))+.006+.030*w,.225+.012*w,z))(2.215-.46*u),.0045,22,3,lu=.46,lv=.03)
        def foot(u,w):z=2.330-.60*u;xi=float(np.interp(z,[1.70,1.92,2.06,2.33],[.785,.778,.738,.604]));return V(xi+(.030+.060*math.sin(math.pi*min(1,.18+.70*u)))*w,.082+.022*w*w,z)
        shell('chassis','carbon',foot,.0055,26,5,lu=.6,lv=.08)
        for u,w in((.25,.30),(.75,.30),(.75,.66)):p_=B1(u,w);bolt('chassis',p_+V(.0045,0,0),(1,0,0),.0042,.0026)
        # stays from the floor up to the body and gearbox
        tube('chassis','steel',[(.115,.36,.02),(.505,roof(.505,.02)+.004,.06)],.0034,8,fine=2);tube('chassis','steel',[(.10,.36,-.34),(.44,roof(.44,-.46)+.004,-.46)],.0034,8,fine=2)
        tube('chassis','steel',[(.560,.300,.62),(.735,.090,.62)],.003,8,fine=2)
        cyl('chassis','alloy',(.505,roof(.505,.02)+.003,.06),(.505,roof(.505,.02)+.012,.06),.009,12,fine=1)
    # keel: stepped middle with a rounded bib in front, plank with its holes, centre of the diffuser
    out=[(-.17,-.28),(.17,-.28),(.172,1.2),(.172,2.25),(.150,2.50),(.10,2.62),(-.10,2.62),(-.150,2.50),(-.172,2.25),(-.172,1.2)];plate('chassis','carbonm',fillet(out,[.04,.04,.01,.05,.06,.06,.06,.06,.05,.01],5),.034,lambda a,b,h:V(a,RF+.022+h+.022*smooth((b-2.30)/.26),b),bev=.006)
    plate('chassis','wood',fillet([(-.15,-.26),(.15,-.26),(.15,2.42),(-.15,2.42)],.04),.009,lambda a,b,h:V(a,RF+.0005+h,b),bev=.0025)
    if K.LOD<2:
        for z in(-.05,.75,1.55,2.25):lathe('chassis','bolt',[(0,.002),(0,.036),(.0006,.040)],24,'y',(0,RF-.0046,z),fine=2)
        for s in(-1,1):aero('chassis','carbon',(s*.11,.080,2.36),(s*.12,.150,2.40),.06,.006)                     # stays of the bib
    shell('chassis','carbon',lambda u,w:(lambda z:V(-.13+.26*w,.055+.80*float(DIF(z)),z))(-.10-.56*u),.006,14,5,lu=.6,lv=.26)
# ------------------------------------------------ front wing (group fwing = main plane; fwL, fwR = three flaps with end plate)
FWX=.630;FWT=.640          # end plate; tip of the main plane
def fwz(x):x=abs(x);return 4.102-.215*(x/.925)**1.25
def fwy(x):x=abs(x);return .118-.034*smooth(x/.30)+.030*smooth((x-.40)/.24)
FL=((.176,.050,.150,.080,18,.165),(.292,.112,.132,.090,35,.165))      # two flaps: behind and above the main plane's leading edge, chord, camber, angle, inner end
FOPEN=-21.       # degrees that both flaps lie flatter on the straights
def flapst(j,x):
    dz,dy,c,cam,ang,x0=FL[j];k=smooth((x-.40)/.22);up=(.020+.026*j)*(1-smooth((x-.165)/.24))**1.4;return (x,fwz(x)-dz,fwy(x)+dy+.004*k*j+up,c*(1+.10*k),.10,cam,ang+3*k)
def build_fwing():
    S=lambda x:(x,fwz(x),fwy(x),.215-.020*smooth((abs(x)-.45)/.18),.085,.022+.030*smooth((abs(x)-.09)/.15),2.0+3.5*smooth((abs(x)-.09)/.15))
    h=np.r_[.05,np.linspace(.10,FWX,Qn(18,6))];xs=np.r_[-h[::-1],h];wing('fwing','paint',[S(x) for x in xs],uvf=lambda v:np.where((v[:,0]>0)[:,None],ch('fwL',v),ch('fwR',v)))
    with both():
        # pylon under the nose, from the skin down to the main plane
        plate('nose','carbon',fillet([(4.015,.105),(3.905,.105),(3.870,.215),(3.985,.225)] if K.V!='C' else [(3.950,.112),(3.780,.112),(3.760,.245),(3.915,.262)],.02,4),.016,lambda u,v_,h:V(.088+h+.10*(v_-.11)*0,v_,u),bev=.0078,k=3)
        # hinge line of the flaps: they turn together about the front one
        x=.400;f0=flapst(0,x);ORG['fdL']=dict(kind='drs',c=V(0,f0[2]+.004,f0[1]-.018),axis=V(1,0,0),open=math.radians(FOPEN));f1=flapst(1,x);ORG['fdL'].update(c2=V(0,f1[2]+.004,f1[1]-.014),open2=math.radians(FOPEN*1.55));ORG['fdR']=dict(ORG['fdL']);ORG['fmL']=dict(ORG['fdL']);ORG['fmR']=dict(ORG['fdL'])
        A=[]
        for j in range(2):
            q=[flapst(j,x) for x in np.r_[np.linspace(.165,.30,Qn(8,3)),np.linspace(.30,FWX-.007,Qn(12,4))[1:]]];wing('fmL' if j==0 else 'fdL','paint',q,uvf=lambda v:ch('fwL',v));A.append(q)
            if K.LOD<2 and j==1:   # gurney on the last flap
                g=[]
                for s in q:a=math.radians(s[6]);P=naca(s[3],s[4],s[5]);e=P[0];X=e[0]*math.cos(a)-e[1]*math.sin(a);Y=e[0]*math.sin(a)+e[1]*math.cos(a);g.append((V(s[0],s[2]+Y,s[1]-X),V(0,math.cos(a),math.sin(a))))
                v=np.array([p+u*o+V(0,0,w) for p,u in g for o,w in((-.001,0),(.006,0),(.006,-.0012),(-.001,-.0012))]);f=grid(len(g),4,cv=True);add('fdL','carbon',v,f+[[0,1,2,3],[len(v)-1,len(v)-2,len(v)-3,len(v)-4]],sharp=20)
        K.flap=A
        if K.LOD<2:
            for x_ in(.180,.36,.52):   # brackets that carry the flaps through the slots
                q=[flapst(j,x_) for j in range(2)];pt=[(fwz(x_)-.150,fwy(x_)+.014)]+[(s[1]-.45*s[3]*math.cos(math.radians(s[6])),s[2]+.45*s[3]*math.sin(math.radians(s[6]))+.006) for s in q];C=spline(pt,6);T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];N_=np.c_[-T_[:,1],T_[:,0]];N_*=np.sign(N_[:,1:2]);t=np.sin(np.linspace(.12,math.pi-.12,len(C)))[:,None]*.010+.003
                plate('fmL','anoblack',np.r_[C-N_*.008,(C+N_*t)[::-1]],.0030,lambda u,v_,h,x=x_:V(x+h,v_,u),bev=.0009)
            # actuator of the flaps in a small teardrop beside the nose
            f0=flapst(0,.215);aero('fwing','carbon',(.215,fwy(.215)+.010,fwz(.215)-.115),(.215,f0[2]+.035,f0[1]-.060),.060,.014)
        # end plate: long, high at the back, bowed; its upper edge falls to the front in one arc, the lower part turns outwards
        zf,zr=3.930,3.375
        def ep(u,w):
            z=zf+(zr-zf)*u+.030*w*u;yb_=.072+.008*math.sin(u*math.pi);t=float(EPT(u));return V(FWX+.004+.060*u**1.8*(.35+.65*(1-w))-.012*math.sin(w*math.pi),yb_+(t-yb_)*w,z)
        shell('fwL','paint',ep,.0095,38,14,lu=.58,lv=.26,tag=lambda p,n:'epL' if n[0]>0 else 'sw1')
        # broad blade outside the end plate that leads the air round the tyre, its outer edge rolled up
        def dv(u,w):
            z=3.900-.530*u-.045*w*(1-u);b=ep(min(1,max(0,(zf-z)/(zf-zr))),.02+.10*smooth((u-.55)/.45));k=smooth(u/.22);W=.875-b[0];return b+V(W*w*(.50+.50*k),.020*w*u+.050*smooth((w-.72)/.28)*k*(1-.35*u)+.010*math.sin(math.pi*u)*(1-w),0)
        shell('fwL','paint',dv,.0065,30,14,lu=.53,lv=.23,tag=lambda p,n:'sw1' if n[1]>0 else 'sw4')
        # small vane half way up the plate
        def dv2(u,w):z=3.690-.300*u-.03*w;t=(zf-z)/(zf-zr);b=ep(t,.46+.20*u);return b+V(.085*w*smooth(u*3+.25),.004+.018*w*w,0)
        shell('fwL','carbon',dv2,.0050,18,6,lu=.30,lv=.085)
        for u,w in((.30,.45),(.48,.66),(.62,.30),(.86,.80)):p=ep(u,w);bolt('fwL',p+V(.0046,0,0),(1,0,0),.0036,.0022)
EPT=Cu([0,.08,.20,.38,.56,.78,1],[.112,.168,.226,.292,.330,.346,.336],.03)
# ------------------------------------------------ rear: main plane on two pylons, two flaps that open together, plain end plates, no beam wing; tail with rain light
RW=.590;MAIN=(-.395,.846,.250,8.);FLAP=((-.612,.894,.150,25.),(-.728,.957,.112,43.));OPEN=30.;SPOON=lambda x:-(.038 if K.V!='B' else .004)*math.cos(min(1,abs(x)/.52)*math.pi/2)**2       # leading edge z, y, chord, angle; how far the flaps turn when open
def build_rear():
    z0,y0_,c0,a0=MAIN;xs=np.linspace(-RW,RW,Qn(19,5));dip=SPOON
    wing('rwing','paint',[(x,z0,y0_+dip(x),c0,.110,.066,a0) for x in xs],uvf='rwM')
    g='drs';w=RW-.0050;xs=np.linspace(-w,w,Qn(17,5));te=[]
    for zf,yf,cf,af in FLAP:
        wing(g,'paint',[(x,zf,yf+.6*dip(x),cf,.100,.074,af) for x in xs],uvf='rw');a=math.radians(af);P=naca(cf,.10,.074)[0];te.append(V(0,yf+P[0]*math.sin(a)+P[1]*math.cos(a),zf-P[0]*math.cos(a)+P[1]*math.sin(a)))
    zf,yf,cf,af=FLAP[1];a=math.radians(af);c=te[1];ORG[g]=dict(kind='drs',c=c.copy(),axis=V(1,0,0),open=-math.radians(OPEN)) if K.V!='B' else dict(kind='drs',c=V(0,FLAP[0][1]+.004,FLAP[0][0]-.016),axis=V(1,0,0),open=math.radians(21));d=V(0,math.cos(a),math.sin(a));dd=V(0,-math.sin(a),math.cos(a))
    if K.LOD<2:
        v=np.array([c+V(x,.6*dip(x),0)+d*a_+dd*b_ for x in xs for a_,b_ in((-.010,-.001),(.010,-.001),(.010,.0006),(-.010,.0006))]);add(g,'carbon',v,orient(v,grid(len(xs),4,cv=True),lambda p:dd*(1 if dd@(p-c-V(p[0],.6*dip(p[0]),0))>0 else -1))+[[0,1,2,3],[len(v)-1,len(v)-2,len(v)-3,len(v)-4]],sharp=20)
        for s in(-1,1):       # end pieces that tie the two flaps together
            plate(g,'carbon',fillet([(-.600,.876),(-.735,.930),(-.822,1.030),(-.800,1.046),(-.715,.985),(-.606,.915)],.010,4),.004,lambda u,v_,h,s=s:V(s*(w-.001)+h,v_,u),bev=.0015);cyl(g,'steel',(s*(w-.004),c[1],c[2]),(s*(RW+.006),c[1],c[2]),.0055,14)
        y=lambda z:y0_+dip(0)+(z0-z)*math.tan(math.radians(a0))
        # actuator in the middle: long pod on the main plane, rod to the flaps
        R=[];rs=[(-.375,.04),(-.395,.45),(-.430,.85),(-.490,1.),(-.560,.92),(-.610,.62),(-.640,.18)]
        for z,k in rs:q=np.linspace(0,2*math.pi,Qn(18,7)+1)[:-1];R.append(np.c_[.017*k*np.cos(q),y(z)+.034+.021*k*np.sin(q),np.full(len(q),z)])
        R=np.array(R);add('rwing','carbon',R.reshape(-1,3),orient(R,grid(len(R),R.shape[1],cv=True),lambda p:p-V(0,y(p[2])+.034,p[2])),sharp=60);aero('rwing','carbon',(0,y(-.48)+.004,-.48),(0,y(-.48)+.030,-.48),.13,.018)
        cyl(g,'steel',(0,y(-.61)+.040,-.622),(0,FLAP[0][1]+.034,-.690),.0045,12)
        for s in(-1,1):plate(g,'anoblack',fillet([(-.650,.880),(-.745,.915),(-.700,.950),(-.655,.935)],.010,4),.0035,lambda u,v_,h,s=s:V(s*.0095+h,v_,u),bev=.0012)
    # end plates: tall at the front edge, lower corner cut away to the back
    O=[(-.345,.760),(-.335,.985),(-.362,1.018),(-.845,1.052),(-.872,1.030),(-.880,.780),(-.835,.560),(-.700,.520),(-.560,.560),(-.420,.660)] if K.V!='B' else [(-.335,.800),(-.330,.955),(-.400,1.006),(-.780,1.052),(-.866,1.012),(-.880,.800),(-.868,.590),(-.760,.505),(-.600,.520),(-.440,.690)];r=[.10,.05,.03,.02,.02,.10,.05,.10,.10,.10]
    B0=lambda y:RW+.0052-.050*smooth((.80-y)/.28)-.006*smooth((y-.96)/.08);P=fillet(O,r,6)
    for s in(1,-1):
        bow=lambda z,y,s=s:s*B0(y)
        plate('rwing','paint',P,.0095,lambda u,v_,h,s=s,b=bow:V(b(u,v_)+h,v_,u),bev=.004,k=3,uvf=lambda v,s=s:np.where((v[:,0]*s>B0(v[:,1]))[:,None],ch('rwL' if s>0 else 'rwR',v),ch('sw1',v)))
        if K.LOD<2:
            box('rwing','rain',(s*(RW+.0040),.905,-.8765),(.0085,.180,.006),bev=.002,uvf=lambda v:np.c_[(v[:,1]*90)%1,v[:,1]*60])
            for z,y in((-.45,.862),(-.58,.885),(-.79,1.005),(-.62,.60),(-.78,.61)):bolt('rwing',(bow(z,y)+s*.0048,y,z),(s,0,0),.0038,.0022)
    # two pylons: from the gearbox up to the lower side of the main plane
    low=lambda z:y0_+dip(.08)+(z0-z)*math.tan(math.radians(a0))-.030
    P=[(-.262,.372),(-.400,.372),(-.418,.560),(-.470,.720),(-.530,low(-.53)),(-.405,low(-.405)),(-.360,.720),(-.312,.560)]
    if K.V=='B':P=[(-.262,.372),(-.410,.372),(-.436,.560),(-.492,.720),(-.560,low(-.56)),(-.405,low(-.405)),(-.352,.720),(-.300,.560)]      # one deep blade in the middle
    for s in(-1,1) if K.V!='B' else(1,):
        plate('rwing','carbon',fillet(P,[.004,.004,.14,.14,.004,.004,.14,.14],6),.022 if K.V!='B' else .034,lambda u,v_,h,s=s:V((s*(.082+.012*smooth((v_-.4)/.4)) if K.V!='B' else 0)+h*(1-.3*smooth((v_-.70)/.12)),v_,u),bev=.0105,k=4)
        for z,y in((-.31,.40),(-.355,.53),(-.375,.40)):bolt('rwing',(s*.0945,y,z),(s,0,0),.0042,.003)
    # tail: carbon crash box
    R=[]
    for z,w,yh,yl in((-.12,.092,.392,.205),(-.26,.086,.388,.232),(-.42,.076,.378,.258),(-.58,.064,.366,.278),(-.700,.056,.358,.288),(-.716,.050,.354,.292)):
        s,_=section(np.array([(-w,yh),(w,yh),(w,yl),(-w,yl)]),[.16]*4,Qn(3,1),Qn(5,2),closed=True);R.append(np.c_[s,np.full(len(s),z)])
    R=np.array(R);n=R.shape[1];f=grid(len(R),n,cv=True,flip=True)+[list(range((len(R)-1)*n,len(R)*n))];add('chassis','carbon',R.reshape(-1,3),f,sharp=50)
    box('chassis','black',(0,.322,-.719),(.092,.050,.012),bev=.004);box('chassis','rain',(0,.322,-.726),(.082,.040,.008),bev=.003,uvf=lambda v:np.c_[(v[:,0]+.041)/.082*8,(v[:,1]-.302)/.040*4])
    # towing eye, jack bar, starter hole
    tube('chassis','dayglow',spline([(-.022,.286,-.655),(-.020,.252,-.675),(0,.238,-.683),(.020,.252,-.675),(.022,.286,-.655)],5),.0048,8)
    with both():tube('chassis','steel',spline([(.050,.285,-.60),(.075,.262,-.665),(.085,.255,-.700)],5),.0065,10);tube('chassis','steel',[(.085,.255,-.700),(0,.255,-.700)],.0065,10)
