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
Z0,Z1=-.56,1.965;N0,N1=1.21,4.115;ST=.80*S_;YT=1.02;YN=.72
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
    elif k=='rwT':u,w=X+W/2+x*S_,Y+(z+.92)*S_*.80
    elif k=='rwF':u,w=X+W/2-x*S_,Y+H/2-(y-.90)*S_*.8
    elif k=='rwM':u,w=X+W/2-x*S_,Y+4-(z+.765)*S_*-1.0          # under side of the rear wing's main plane, read from behind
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
yt=cz(.50,.705,.700,.697,.690,.676,.640,.558,.425,.288,.208);xb=cz(.12,.262,.283,.280,.225,.180,.148,.140,.138,.138,.132);dB=cz(.03,.014,.012,.012,.012,.012,.012,.012,.012,.012,.012)
xc=cz(.16,.318,.338,.334,.290,.240,.200,.184,.180,.176,.168);dC=cz(.07,.060,.058,.058,.060,.062,.060,.052,.044,.036,.030)
xd=cz(.16,.320,.342,.340,.300,.250,.206,.186,.180,.176,.168);yd=cz(.17,.17,.17,.175,.200,.240,.284,.282,.226,.160,.134)
xe=cz(.22,.275,.280,.270,.205,.150,.116,.112,.118,.124,.122);y0=cz(.085,.085,.085,.085,.104,.162,.222,.224,.166,.114,.096)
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
    zn=[NZ+.0014]+q(NZ+.02,NE,24);v2,t,keep=tubmesh(zn,'nose');e=v2[-1];yc_=.146;R=[e]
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
zp=[-.44,-.22,.05,.30,.55,.80,1.00,1.18,1.45,1.70,1.90]
WALL=1.18        # the skin ends here behind the head; the pods alone go on to the inlets
cu=lambda *a,s=.05:Cu(zp,list(a)+[a[-1]]*(len(zp)-len(a)),s)
PX=[lambda z:0.,cu(.030,.032,.036,.042,.048,.054,.058,.060),cu(.098,.096,.094,.098,.108,.112,.112,.110),cu(.142,.152,.178,.215,.255,.285,.310,.326,.336,.336,.332),
    cu(.170,.190,.250,.366,.520,.650,.718,.746,.764,.768,.764),cu(.158,.190,.268,.396,.562,.700,.758,.778,.788,.786,.776),cu(.142,.174,.248,.376,.545,.676,.714,.690,.555,.415,.350),cu(.136,.170,.242,.368,.534,.658,.690,.640,.470,.372,.336)]
PY=[cu(.522,.540,.592,.690,.800,.905,.975,1.008),cu(.516,.534,.586,.683,.792,.895,.964,.997),cu(.482,.492,.528,.606,.700,.785,.845,.876),cu(.392,.404,.428,.468,.524,.584,.630,.656,.664,.660,.650),
    cu(.318,.336,.366,.408,.466,.540,.592,.618,.638,.644,.638),cu(.252,.260,.280,.314,.360,.412,.452,.480,.502,.512,.514),cu(.158,.138,.122,.120,.126,.136,.158,.206,.318,.406,.446),cu(.130,.112,.092,.088,.088,.088,.088,.104,.216,.362,.436)]
PF=[0,.5,.46,.44,.40,.44,.42,0]
def podsec(z):return np.array([(PX[i](z),PY[i](z)) for i in range(8)]),PF
def podfront(z):P,_=podsec(z);k=smooth((z-WALL-.02)/.22);P=P[3:8].copy();P[0,0]-=.045*k;P[4,0]-=.020*k;return P,[.30,.40,.44+.02*k,.42,.01+.39*k]
def rake(x,y,z):b=smooth((z-1.45)/.45);return b*(-.150*np.clip((x-.36)/.38,-.2,1.2)**1.6 if np.isscalar(x) else -.150*np.sign(x-.36)*np.abs(np.clip((x-.36)/.38,-.05,1.2))**1.6)+b*.35*(y-.52)*.9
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
    zs=np.r_[np.linspace(WALL,1.62,Qn(16,5)),np.linspace(1.62,1.88,Qn(12,4))[1:]];R=[]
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
    # louvres on the pod tops: raised blades over dark slots in a carbon insert
    if K.LOD<2:
        S=Surf(['pod'])
        for s in(1,-1):
            z1,z0=1.01,.50;X0=lambda z:float(PX[3](z))+.035;X1=lambda z:float(PX[4](z))-.055
            zz=np.r_[z1-.022*(1-np.cos(np.linspace(0,math.pi/2,Qn(7,4)))),np.linspace(z1-.022,z0+.022,Qn(22,8))[1:-1],z0+.022*(1-np.sin(np.linspace(0,math.pi/2,Qn(7,4))))];nx=Qn(18,7);W_=[]
            for z in zz:
                d=min(z1-z,z-z0);q=.022-min(d,.022);ins=.022-math.sqrt(max(0,.022**2-q*q))
                for x in np.linspace(X0(z)+ins,X1(z)-ins,nx):p,nn=S.ray((x*s,1.2,z),(0,-1,0));W_.append(p+nn*.0012)
            add('chassis','carbon',W_,orient(W_,grid(len(zz),nx),lambda p:V(0,1,0)),sharp=60)
            for i in range(8):
                z=z1-.030-i*.056;x0,x1=X0(z)+.014,X1(z)-.014;m=Qn(22,8);nr=Qn(6,3);rows=[[] for _ in range(nr)];c=[];g=[];e=[]
                for k in range(m):      # each blade swells out of the skin and sinks back into it at both ends
                    x=x0+(x1-x0)*k/(m-1);h=min(1,min(k,m-1-k)/(m-1)/.20);h=h*h*(3-2*h)
                    for r in range(nr):q=r/(nr-1);p,nn=S.ray((x*s,1.2,z-.038*q),(0,-1,0));rows[r].append(p+nn*(.0115*h*q*q*(3-2*q)+.0012-.0008*(1-q)-.0005*(1-h)))
                    b=rows[-1][-1];c.append(b-nn*.0018*h);g.append(p+nn*.0017+[0,0,.010*h]);e.append(p+nn*.0017-[0,0,.011*h])
                b=rows[-1];rw=np.array(rows).reshape(-1,3);add('chassis','carbon',rw,orient(rw,grid(nr,m),lambda p:V(0,1,0)),sharp=60);add('chassis','carbonm',np.array(b+c),orient(b+c,grid(2,m),lambda p:V(0,0,-1)));add('chassis','gap',np.array(c+g),orient(c+g,grid(2,m),lambda p:V(0,0,-1)));add('chassis','gap',np.array(g+e),orient(g+e,grid(2,m),lambda p:V(0,1,0)))
    # wall behind the head
    P,F=podsec(WALL);s,t=section(P,F,Qn(4,1),Qn(9,2));k=int(np.searchsorted(t,3.55));a=s[:k];R=[];c=V(0,.62)
    for q in np.linspace(0,math.pi/2,Qn(8,3)):R.append(np.c_[(a-c)*[1-.07*(1-math.cos(q)),1-.055*(1-math.cos(q))]+c,np.full(k,WALL+.022*math.sin(q))])
    e=R[-1].copy();e[:,:2]=(e[:,:2]-V(0,.60))*[.02,.02]+V(0,.60);R.append(e);R=np.array(R)
    for s in(1,-1):paintadd('chassis',R.reshape(-1,3)*[s,1,1],orient(R.reshape(-1,3)*[s,1,1],grid(len(R),k),lambda p:V(0,.3,1)),lambda p,s=s:'podL' if s>0 else 'podR',sharp=40)
# ------------------------------------------------ air box, roll hoop, camera on top, fin
def build_airbox():
    o=airline();n=len(o);C=V(0,.895);AF=1.262;rk=lambda y,z:(y-.90)*.30*smooth((z-WALL)/(AF-WALL));R=[]
    for z in np.linspace(WALL-.001,AF,Qn(9,4)):k=(z-WALL)/(AF-WALL);s=(o-C)*[1+.05*k,1+.01*k]+C;R.append(np.c_[s,z+rk(s[:,1],z)])
    R=np.array(R);M=len(R);w=R.reshape(-1,3);f=orient(w,grid(M,n,cv=True),lambda p:p-V(0,.90,p[2]));side=lambda p:'podL' if p[:,0].mean()>0 else 'podR'
    paintadd('chassis',w,f,side,sharp=60);reg('pod',w,f)
    e=R[-1];d=np.roll(e,-1,0)-np.roll(e,1,0);nn=np.c_[d[:,1],-d[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None];nn*=np.sign((nn*(e[:,:2].mean(0)-e[:,:2])).sum(1).mean());r=.0062;ring=[e]
    for a in np.linspace(0,math.pi,Qn(10,3))[1:]:ring.append(np.c_[e[:,:2]+nn*r*(1-math.cos(a)),e[:,2]+r*1.7*math.sin(a)])
    paintadd('chassis',np.array(ring).reshape(-1,3),orient(ring,grid(len(ring),n,cv=True),lambda p:V(0,0,1)),side,sharp=80);D=[ring[-1]]
    for q in np.linspace(0,1,Qn(7,3))[1:]:D.append(np.c_[(ring[-1][:,:2]-[0,.90])*(1-.28*q)+[0,.90-.05*q],ring[-1][:,2]-.30*q])
    D=np.array(D);add('chassis','carbonm',D.reshape(-1,3),orient(D,grid(len(D),n,cv=True),lambda p:V(0,.89,p[2])-p),sharp=60);b=np.r_[D[-1],[D[-1].mean(0)]];add('chassis','foam',b,orient(b,[[i,(i+1)%n,n] for i in range(n)],lambda p:V(0,0,1)))
    # fin on the engine cover: flush with the spine at the front, cut off square at the back
    y_=lambda z:float(PY[0](z))
    FT_=Cu([-.20,.05,.25,.45,.62,.86],[.735,.785,.832,.876,.910,.952],.09)
    def fin(u,w):
        z0=.83;z1=.150-.120*w**1.2;z=z0+(z1-z0)*u;b=y_(z)-.008;t=max(b,min(float(FT_(z)),float(FT_(z))-.05*max(0,(u-.93)/.07)**2.5));return V(0,b+(t-b)*w,z)
    shell('chassis','paint',fin,lambda u,w:.0072-.0028*w,44,10,lu=1.1,lv=.25,tag=lambda p,n:'podL' if n[0]>0 else 'podR')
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
FXO=Cu([-.72,-.40,-.10,.20,.335,.385,.46,.60,1.0,1.9,2.3],[.545,.555,.565,.570,.575,.63,.735,.775,.792,.792,.792],.022)      # outer edge
FIN=lambda z:float(np.interp(z,[-.7,-.2,.3,2.4],[.115,.125,.150,.150]))
FLE=lambda a:2.27-.46*np.clip((a-.30)/.50,0,1)**2.1                                  # leading edge
FTE=-.700
def roof(a,z):       # height of the floor (middle of the sheet) at distance a from the centre
    xo=float(FXO(z));w=np.clip((a-.15)/(xo-.15),0,1);H=.080+.155*smooth((z-1.42)/.80)*(1-w**2.6)*(1-.35*(1-w)**3)
    d=float(DIF(z));q=np.clip((w-.72)/.28,0,1);return H+d*(1-.46*(1-math.sqrt(max(0,1-q*q*.98))))
DIF=Cu([-.76,-.70,-.55,-.40,-.25,-.10,.05,.20,.35,.5,1,2.4],[.292,.272,.218,.162,.108,.060,.026,.007,0,0,0,0],.05)
def floorpt(u,w):
    a0=.15+.642*w;z=FLE(a0)+(FTE-FLE(a0))*u;xi=FIN(z);a=xi+(float(FXO(z))-xi)*w;return V(a,roof(a,z)+.004*0,z)
def build_floor():
    with both():
        shell('chassis','carbon',floorpt,.011,58,15,lu=2.9,lv=.6)
        # diffuser side walls and strakes, all hanging from the roof
        def wall(x0,x1,z0,z1,lo,rk=.13):       # rk = how far the lower corner at the back is cut forwards
            def P(u,w):z=z0+(z1-z0)*u+rk*(1-w)**1.4*u**3;x=x0+(x1-x0)*u;t=roof(x,z)+.002;b=lo(u);return V(x,b+(t-b)*w,z)
            return P
        shell('chassis','carbon',wall(.570,.546,.22,-.715,lambda u:.052+.085*max(0,(u-.45)/.55)**2.2,.09),.007,26,8,lu=.93,lv=.2)
        shell('chassis','carbon',wall(.285,.262,.10,-.690,lambda u:.054+.110*u**2.6),.0045,18,7,lu=.8,lv=.15);shell('chassis','carbon',wall(.425,.408,.10,-.695,lambda u:.054+.110*u**2.6),.0045,18,7,lu=.8,lv=.15)
        shell('chassis','carbon',wall(.142,.122,.24,-.680,lambda u:.050+.060*u**2),.006,18,7,lu=.9,lv=.15)
        # gurney along the end of the diffuser
        shell('chassis','carbon',lambda u,w:(lambda a:V(a,roof(a,FTE)-.004+.022*w,FTE-.002-.003*w))(.118+.426*u),.003,16,2,lu=.43,lv=.022,fine=2)
        # fences in the tunnel mouths: they start at the leading edge and turn outwards
        for i,(x0,x1,zl) in enumerate(((.325,.350,.62),(.435,.500,.56),(.548,.650,.47),(.662,.768,.36))):
            def P(u,w,x0=x0,x1=x1,zl=zl):
                z=float(FLE(x0))+.018-zl*u;x=x0+(x1-x0)*u**1.55;t=roof(x,z)+.002;b=.050+.050*max(0,1-u/.16)**2.2;return V(x+.010*(1-w)*u,b+(t-b)*w,z)
            shell('chassis','carbon',P,.0042,22,7,lu=zl,lv=.12)
        # wing along the edge of the floor: long thin blade on small brackets, curling up at the back
        def E(u,w):z=1.60-1.06*u;k=1-.55*max(0,1-u/.18)**2-.35*max(0,(u-.86)/.14)**2;return V(.770+.052*w*k,.100+.010*w*w+.016*smooth((u-.80)/.20)*w+.004*math.sin(u*math.pi),z)
        shell('chassis','carbon',E,.0045,34,5,lu=1.06,lv=.05)
        for z in(1.46,1.23,1.0,.77,.62):plate('chassis','carbon',[(z-.022,.082),(z+.022,.082),(z+.014,.106),(z-.020,.106)],.003,lambda u,v_,h:V(.779+h,v_,u),bev=.001,fine=2)
        # upturned lip in front of the rear tyre and a row of small vanes on the edge
        shell('chassis','carbon',lambda u,w:(lambda z:V(float(FXO(z))-.006+.006*w,.080+.026*w*math.sin(math.pi*min(1,max(0,u))**.8),z))(.60-.30*u),.004,18,4,lu=.35,lv=.03)
        for i in range(3):
            def P(u,w,i=i):z=.62+.075*i-.060*u;return V(.700-.012*i+.030*u,.082+w*(.040-.004*i)*math.sin(math.pi*(.12+.80*u))**.6,z)
            shell('chassis','carbon',P,.0030,8,4,lu=.07,lv=.04,fine=2)
        for x,z in((.70,1.50),(.735,1.15),(.735,.90),(.52,.18),(.52,-.05)):bolt('chassis',(x,roof(x,z)+.0055,z),(0,1,0),.0036,.0022)
        # tall painted vane at the front corner of the floor, rolled inwards at the top, with a stay
        def vane(u,w):z=2.300-.330*u-.05*w*(1-u);h=.190+.085*smooth(u*2.2)-.045*max(0,(u-.8)/.2)**2-.05*max(0,(.12-u)/.12)**2;return V(.640+.130*u**.8-.085*max(0,(w-.55)/.45)**2+.012*math.sin(w*math.pi),.085+h*w,z)
        shell('chassis','paint',vane,.0085,22,12,lu=.36,lv=.38,tag=lambda p,n:'sw1')
        def vfoot(u,w):z=2.300-.330*u;return V(.640+.130*u**.8+.050*w*math.sin(math.pi*min(1,.15+.75*u)),.086+.016*math.sin(w*math.pi*.5),z)
        shell('chassis','carbon',vfoot,.004,14,4,lu=.36,lv=.05)
        tube('chassis','arm',[vane(.72,.78),(.560,.335,1.93)],.007,10,fine=1)
        for u,w in((.25,.30),(.72,.30),(.72,.62)):p_=vane(u,w);bolt('chassis',p_+V(.0045,0,0),(1,0,0),.0042,.0026)
        # stays from the floor up to the body and gearbox
        tube('chassis','steel',[(.115,.36,.02),(.505,roof(.505,.02)+.004,.06)],.0034,8,fine=2);tube('chassis','steel',[(.10,.36,-.34),(.44,roof(.44,-.46)+.004,-.46)],.0034,8,fine=2)
        tube('chassis','steel',[(.560,.300,.62),(.735,.090,.62)],.003,8,fine=2)
        cyl('chassis','alloy',(.505,roof(.505,.02)+.003,.06),(.505,roof(.505,.02)+.012,.06),.009,12,fine=1)
    # keel: stepped middle with a rounded bib in front, plank with its holes, centre of the diffuser
    out=[(-.17,-.28),(.17,-.28),(.172,1.2),(.172,2.2),(.150,2.45),(.10,2.56),(-.10,2.56),(-.150,2.45),(-.172,2.2),(-.172,1.2)];plate('chassis','carbonm',fillet(out,[.04,.04,.01,.05,.06,.06,.06,.06,.05,.01],5),.034,lambda a,b,h:V(a,RF+.022+h+.022*smooth((b-2.30)/.26),b),bev=.006)
    plate('chassis','wood',fillet([(-.15,-.26),(.15,-.26),(.15,2.42),(-.15,2.42)],.04),.009,lambda a,b,h:V(a,RF+.0005+h,b),bev=.0025)
    if K.LOD<2:
        for z in(-.05,.75,1.55,2.25):lathe('chassis','bolt',[(0,.002),(0,.036),(.0006,.040)],24,'y',(0,RF-.0046,z),fine=2)
        for s in(-1,1):aero('chassis','carbon',(s*.11,.080,2.36),(s*.12,.150,2.40),.06,.006)                     # stays of the bib
    shell('chassis','carbon',lambda u,w:(lambda z:V(-.13+.26*w,.055+.80*float(DIF(z)),z))(-.10-.56*u),.006,14,5,lu=.6,lv=.26)
# ------------------------------------------------ front wing (group fwing = main plane; fwL, fwR = three flaps with end plate)
FWX=.690;FWT=.925          # end plate; tip of the main plane, which goes on outside it
def fwz(x):x=abs(x);return 4.102-.172*(x/.925)**1.12
def fwy(x):x=abs(x);return .112-.034*smooth(x/.30)+.022*smooth((x-.72)/.205)
FL=((.158,.044,.150,.078,17,.150),(.262,.112,.138,.086,33,.150))      # two carbon flaps: behind and above the main plane's leading edge, chord, camber, angle, inner end
def flapst(j,x):
    dz,dy,c,cam,ang,x0=FL[j];k=smooth((x-.45)/.24);up=(.026+.020*j)*(1-smooth((x-.15)/.26))**1.4;return (x,fwz(x)-dz+.010*k*j,fwy(x)+dy+.006*k*j+up,c*(1+.06*k),.10,cam,ang-2*k)
def build_fwing():
    S=lambda x:(x,fwz(x),fwy(x),.262-.085*smooth((abs(x)-.70)/.225),.085,.020+.026*smooth((abs(x)-.09)/.15)*(1-smooth((abs(x)-.7)/.2)),2.0+2.5*smooth((abs(x)-.09)/.15))
    h=np.r_[.05,np.linspace(.10,FWX,Qn(14,5)),np.linspace(FWX,FWT,Qn(8,3))[1:]];xs=np.r_[-h[::-1],h];wing('fwing','paint',[S(x) for x in xs],uvf=lambda v:np.where((v[:,0]>0)[:,None],ch('fwL',v),ch('fwR',v)))
    for s in(-1,1):tube('fwing','rubber',[(s*.10,.120,3.84),(s*.15,.110,3.84)],.004,6,fine=1)
    with both():
        A=[]
        for j in range(2):
            q=[flapst(j,x) for x in np.r_[np.linspace(.150,.30,Qn(8,3)),np.linspace(.30,FWX-.004,Qn(9,3))[1:]]];wing('fwL','carbon',q);A.append(q)
            if K.LOD<2 and j==1:   # gurney on the last flap
                g=[]
                for s in q:a=math.radians(s[6]);P=naca(s[3],s[4],s[5]);e=P[0];X=e[0]*math.cos(a)-e[1]*math.sin(a);Y=e[0]*math.sin(a)+e[1]*math.cos(a);g.append((V(s[0],s[2]+Y,s[1]-X),V(0,math.cos(a),math.sin(a))))
                v=np.array([p+u*o+V(0,0,w) for p,u in g for o,w in((-.001,0),(.007,0),(.007,-.0012),(-.001,-.0012))]);f=grid(len(g),4,cv=True);add('fwL','carbon',v,f+[[0,1,2,3],[len(v)-1,len(v)-2,len(v)-3,len(v)-4]],sharp=20)
        K.flap=A
        # the tall fin that holds the flaps, shaped like a shark's
        x=.355;z=fwz(x);y=fwy(x);O=[(z-.030,y+.004),(z-.120,y+.060),(z-.225,y+.165),(z-.330,y+.268),(z-.405,y+.292),(z-.392,y+.180),(z-.360,y+.080),(z-.250,y+.004)]
        plate('fwL','carbon',fillet(O,[.01,.12,.12,.09,.012,.12,.05,.02],6),.0065,lambda u,v_,h,x=x:V(x+h-.020*smooth((v_-.12)/.25),v_,u),bev=.0025)
        if K.LOD<2:
            for z_b,y_b in((z-.10,y+.024),(z-.205,y+.070),(z-.300,y+.150)):bolt('fwL',(x+.0035,y_b,z_b),(1,0,0),.0036,.0024)
            for x_ in(.54,):   # slot bracket
                q=[flapst(j,x_) for j in range(2)];pt=[(fwz(x_)-.175,fwy(x_)+.012)]+[(s[1]-.5*s[3]*math.cos(math.radians(s[6])),s[2]+.5*s[3]*math.sin(math.radians(s[6]))+.006) for s in q];C=spline(pt,6);T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];N_=np.c_[-T_[:,1],T_[:,0]];N_*=np.sign(N_[:,1:2]);t=np.sin(np.linspace(.12,math.pi-.12,len(C)))[:,None]*.009+.003
                plate('fwL','anoblack',np.r_[C-N_*.010,(C+N_*t)[::-1]],.0026,lambda u,v_,h,x=x_:V(x+h,v_,u),bev=.0009)
            cyl('fwL','black',(.52,fwy(.52)+.010,fwz(.52)-.10),(.52,fwy(.52)+.017,fwz(.52)-.10),.008,16,fine=1)
        # end plate: high, its upper edge falls to the front in one long arc, the back edge turns outwards
        zf,zr=3.990,3.425
        def ep(u,w):
            z=zf+(zr-zf)*u+.030*w*u;yb_=.070+.006*math.sin(u*math.pi);t=float(EPT(u));return V(FWX+.004+.042*u**2.2*(.55+.45*w)+.008*math.sin(w*math.pi),yb_+(t-yb_)*w,z)
        shell('fwL','paint',ep,.0095,34,14,lu=.58,lv=.26,tag=lambda p,n:'epL' if n[0]>0 else 'sw1')
        def ft(u,w):z=3.720-.300*u;x=FWX+.004+.042*(.47+.53*u)**2.2*.55;return V(x+.215*w*(1-.22*u)*smooth(1.2-u*.55),.080+.030*w*w+.020*math.sin(math.pi*u)*w,z)
        shell('fwL','carbon',ft,.0045,18,8,lu=.30,lv=.20)
        # winglet on the outside: a broad blade that curls up at its tip
        def dv(u,w):z=3.800-.235*u-.020*w;t=(zf-z)/(zf-zr);b=ep(t,(.165+.045*u-.07)/max(.02,float(EPT(t))-.07));return b+V(.165*w*(1-.12*(1-u)),.034*max(0,(w-.55)/.45)**2+.006*w,0)
        shell('fwL','paint',dv,.0060,18,10,lu=.235,lv=.165,tag=lambda p,n:'sw1')
        for u,w in((.30,.5),(.45,.70),(.52,.25),(.80,.30),(.90,.80),(.90,.25)):p=ep(u,w);bolt('fwL',p+V(.0046,0,0),(1,0,0),.0036,.0022)
EPT=Cu([0,.08,.20,.38,.56,.78,1],[.112,.172,.238,.306,.338,.344,.334],.03)
# ------------------------------------------------ rear: main plane on two swan necks, flap that opens, beam wing, end plates with cut-outs, tail with rain light
RW=.500;MAIN=(-.478,.846,.300,7.);FLAP=(-.745,.908,.176,34.);OPEN=31.;SPOON=lambda x:-.074*math.cos(min(1,abs(x)/.44)*math.pi/2)**2       # leading edge z, y, chord, angle; how far the flap turns down when open
def build_rear():
    z0,y0_,c0,a0=MAIN;zf,yf,cf,af=FLAP;xs=np.linspace(-RW,RW,Qn(15,5));dip=SPOON;dF=lambda x:.45*SPOON(x)
    wing('rwing','paint',[(x,z0,y0_+dip(x),c0,.115,.062,a0) for x in xs],uvf='rwM')
    g='drs';ORG[g]=dict(kind='drs',c=V(0,yf+cf*math.sin(math.radians(af)),zf-cf*math.cos(math.radians(af))),axis=V(1,0,0),open=-math.radians(OPEN));w=RW-.0045;xs=np.linspace(-w,w,Qn(13,5));wing(g,'paint',[(x,zf,yf+dF(x),cf,.100,.070,af) for x in xs],uvf='rw')
    a=math.radians(af);P=naca(cf,.10,.07)[0];X=P[0]*math.cos(a)-P[1]*math.sin(a);Y=P[0]*math.sin(a)+P[1]*math.cos(a);c=V(0,yf+Y,zf-X);d=V(0,math.cos(a),math.sin(a));dd=V(0,-math.sin(a),math.cos(a))
    if K.LOD<2:
        v=np.array([c+V(x,dF(x),0)+d*a_+dd*b_ for x in xs for a_,b_ in((-.010,-.001),(.011,-.001),(.011,.0006),(-.010,.0006))]);add(g,'carbon',v,orient(v,grid(len(xs),4,cv=True),lambda p:dd*(1 if dd@(p-c-V(p[0],dF(p[0]),0))>0 else -1))+[[0,1,2,3],[len(v)-1,len(v)-2,len(v)-3,len(v)-4]],sharp=20)
        for s in(-1,1):plate(g,'carbon',fillet([(-.012,-.016),(cf*.96,-.014),(cf*.96,.020),(cf*.4,.024),(-.012,.014)],.008,4),.004,lambda u,v_,h,s=s:V(s*(w-.001)+h,yf+u*math.sin(a)+v_*math.cos(a),zf-u*math.cos(a)+v_*math.sin(a)),bev=.0015);cyl(g,'steel',(s*(w-.004),yf,zf),(s*(RW+.006),yf,zf),.0055,14)
        yf+=dF(0)
        o=lambda u,v_:V(0,yf+u*math.sin(a)+v_*math.cos(a),zf-u*math.cos(a)+v_*math.sin(a))
        for s in(-1,1):plate(g,'anoblack',fillet([(.002,.0),(.085,-.004),(.075,.014),(.045,.036),(.026,.036)],.006,4),.0035,lambda u,v_,h,s=s:o(u,v_)+V(s*.0095+h,0,0),bev=.0012)
        cyl(g,'steel',o(.036,.027)-V(.0135,0,0),o(.036,.027)+V(.0135,0,0),.0040,12)
    # beam wing
    for z,y,c_,cam,an in((-.548,.414,.190,.060,9),(-.716,.462,.118,.080,31)):wing('rwing','carbon',[(x,z,y,c_*(1-.12*smooth((.12-abs(x))/.1)),.11,cam,an) for x in np.linspace(-.430,.430,Qn(11,3))])
    # end plates: cut back at the top rear corner, slits at the leading edge, narrow waist above the beam wing
    O=[(-.500,.520),(-.420,.700),(-.404,.900),(-.450,1.008),(-.850,1.008),(-.900,.965),(-.900,.690),(-.850,.600),(-.772,.500),(-.752,.300),(-.600,.300),(-.555,.420)]
    r=[.12,.12,.12,.10,.02,.030,.09,.10,.07,.03,.05,.08]
    B0=lambda y:RW+.0052-.112*smooth((.70-y)/.40)-.010*smooth((y-.93)/.08)      # leans in towards the beam wing below
    P=fillet(O,r,6)
    for s in(1,-1):
        bow=lambda z,y,s=s:s*B0(y)
        plate('rwing','paint',P,.0095,lambda u,v_,h,s=s,b=bow:V(b(u,v_)+h,v_,u),bev=.004,k=3,uvf=lambda v,s=s:np.where((v[:,0]*s>B0(v[:,1]))[:,None],ch('rwL' if s>0 else 'rwR',v),ch('sw1',v)))
        if K.LOD<2:
            box('rwing','rain',(s*(RW+.0052),.818,-.8965),(.0085,.180,.006),bev=.002,uvf=lambda v:np.c_[(v[:,1]*90)%1,v[:,1]*60])
            for z,y in((-.53,.86),(-.66,.885),(-.62,.432),(-.72,.462),(-.58,.862)):bolt('rwing',(bow(z,y)+s*.0048,y,z),(s,0,0),.0038,.0022)
    # one pylon in the middle: from the gearbox up in front of the wing, over it and down on to its upper side, ending in a horn
    top=lambda z:y0_+dip(0)+(z0-z)*math.tan(math.radians(a0))
    P=[(-.262,.372),(-.462,.372),(-.448,.520),(-.440,.640),(-.448,.735),(-.480,top(-.49)+.012),(-.560,top(-.56)-.002),(-.690,top(-.69)-.002),(-.655,top(-.655)+.050),(-.668,top(-.67)+.105),(-.712,1.002),(-.640,.985),(-.520,.930),(-.420,.850),(-.375,.760),(-.352,.640),(-.330,.500)]
    plate('rwing','carbon',fillet(P,[.004,.004,.10,.10,.05,.03,.02,.004,.04,.05,.006,.08,.10,.10,.10,.12,.10],6),.026,lambda u,v_,h:V(h*(1-.55*smooth((v_-.80)/.18)),v_,u),bev=.0125,k=4)
    for s in(-1,1):
        plate('rwing','carbon',fillet([(-.470,top(-.47)+.004),(-.690,top(-.69)-.001),(-.640,top(-.64)+.022),(-.520,top(-.52)+.026)],.012,4),.004,lambda u,v_,h,s=s:V(s*(.012+.55*max(0,.030-(v_-top(u))))+h,v_,u),bev=.0015)
        plate('rwing','alloy',fillet([(-.300,.395),(-.345,.395),(-.372,.560),(-.352,.565)],.006,3),.002,lambda u,v_,h,s=s:V(s*.0140+h,v_,u),bev=.0006,fine=2)
        for z,y in((-.31,.41),(-.355,.53),(-.415,.42),(-.415,.50),(-.60,top(-.60)+.028),(-.50,top(-.5)+.045)):bolt('rwing',(s*.0138,y,z),(s,0,0),.0042,.003)
    # tail: carbon crash box
    R=[]
    for z,w,yh,yl in((-.12,.092,.392,.205),(-.26,.086,.388,.232),(-.42,.076,.378,.258),(-.58,.064,.366,.278),(-.700,.056,.358,.288),(-.716,.050,.354,.292)):
        s,_=section(np.array([(-w,yh),(w,yh),(w,yl),(-w,yl)]),[.16]*4,Qn(3,1),Qn(5,2),closed=True);R.append(np.c_[s,np.full(len(s),z)])
    R=np.array(R);n=R.shape[1];f=grid(len(R),n,cv=True,flip=True)+[list(range((len(R)-1)*n,len(R)*n))];add('chassis','carbon',R.reshape(-1,3),f,sharp=50)
    box('chassis','black',(0,.322,-.719),(.092,.050,.012),bev=.004);box('chassis','rain',(0,.322,-.726),(.082,.040,.008),bev=.003,uvf=lambda v:np.c_[(v[:,0]+.041)/.082*8,(v[:,1]-.302)/.040*4])
    # towing eye, jack bar, starter hole
    tube('chassis','dayglow',spline([(-.022,.286,-.655),(-.020,.252,-.675),(0,.238,-.683),(.020,.252,-.675),(.022,.286,-.655)],5),.0048,8)
    with both():tube('chassis','steel',spline([(.050,.285,-.60),(.075,.262,-.665),(.085,.255,-.700)],5),.0065,10);tube('chassis','steel',[(.085,.255,-.700),(0,.255,-.700)],.0065,10)
