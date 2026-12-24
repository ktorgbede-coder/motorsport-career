# every part of the kart; run by kz.py
def polar(g,radii,xs,n,keep,th,c=(0,0,0),tint=None,fine=False):   # ring shaped plate across x with windows: radii with their x offset, keep(ring, sector)
    if fine and LOD:return
    m=len(radii);a=2*np.pi*np.arange(n)/n;vs=[]
    for s in(1,-1):
        for r,x in zip(radii,xs):
            for t in a:vs.append((x+s*th/2,r*math.cos(t),r*math.sin(t)))
    f=[];uv=[];K=lambda i,k:0<=i<m-1 and keep(i,k%n);I=lambda s,i,k:s*m*n+i*n+k%n
    for i in range(m-1):
        for k in range(n):
            if not K(i,k):continue
            u0,u1=a[k]*radii[-1]*.8,(a[k]+2*np.pi/n)*radii[-1]*.8;q=[(u0,radii[i]),(u1,radii[i]),(u1,radii[i+1]),(u0,radii[i+1])]
            f.append((I(0,i,k),I(0,i,k+1),I(0,i+1,k+1),I(0,i+1,k)));uv.append(q);f.append((I(1,i,k),I(1,i+1,k),I(1,i+1,k+1),I(1,i,k+1)));uv.append([q[0],q[3],q[2],q[1]])
            for on,p,e in((K(i-1,k),(i,k),(i,k+1)),(K(i+1,k),(i+1,k+1),(i+1,k)),(K(i,k-1),(i+1,k),(i,k)),(K(i,k+1),(i,k+1),(i+1,k+1))):
                if not on:f.append((I(0,*p),I(1,*p),I(1,*e),I(0,*e)));uv.append([(0,0),(th,0),(th,.01),(0,.01)])
    add(g,np.array(vs)+np.array(c),f,uv,tint)
# ================================================================ frame
fr=.016;y0=.055;S2=(1,-1)
rail=lambda s:[(s*.33,y0+.035,-.065),(s*.33,y0+.012,.02),(s*.33,y0,.12),(s*.322,y0,.42),(s*.262,y0,.70),(s*.175,y0,.92),(s*.158,y0,1.12),(s*.14,y0+.005,1.33)]
for s in S2:
    tube('frame',rail(s),fr,16,7)
    tube('frame',[(s*.176,y0,.925),(s*.27,y0+.006,.995),(s*.372,y0+.022,WB)],fr,16)
    weld((s*.186,y0,.932),(s*.8,.05,.55),fr);weld((s*.33,RY-.053,-.03),(0,.1,1),fr)
    # C-shaped bracket that holds the king pin
    for q in(1,-1):
        box('frame',(s*.376,FY+q*.041,WB),(.052,.009,.044),.003,seg=2);bolt((s*KX,FY+q*.046,WB),(0,q,0),.006,'zinc',nut=q<0)
        rev('ano',[(-.004,.008),(-.004,.0165),(.004,.0165),(.004,.008)],(s*KX,FY+q*.052,WB),(0,q,0),20,fine=True)
    box('frame',(s*.354,FY-.002,WB),(.010,.086,.044),.003);weld((s*.352,FY-.045,WB),(.4*s,1,0),.016)
    # side bars: lower and upper
    for zz,h in((.655,0),(.180,0)):tube('frame',[(s*.31,y0,zz),(s*.40,.062,zz),(s*.50,.072,zz)],.010,12,2);weld((s*.335,y0+.002,zz),(1,0,0),.010)
    # bearing carriers of the rear axle
    v,f=bevelled(*(lambda P:(np.r_[np.c_[np.full(len(P),-.014),P[:,1],P[:,0]],np.c_[np.full(len(P),.014),P[:,1],P[:,0]]],[list(range(len(P))),list(range(len(P),2*len(P)))[::-1]]+[[i,(i+1)%len(P),(i+1)%len(P)+len(P),i+len(P)] for i in range(len(P))]))(hull([(0,0,.047),(-.038,-.052,.010),(.040,-.052,.010)],22)),.0025,2,40)
    add('magnesium',v+np.array([s*.33,RY,0]),f)
    for q in(1,-1):rev('zinc',[(0,.026),(.0165,.026),(.0165,.034),(.0150,.035),(.0150,.041),(0,.041)],(s*.33,RY,0),(q,0,0),30,tint=.8);bolt((s*.33,RY-.052,q*.039-.0),(s,0,0),.004,h=.006);bolt((s*.33+s*.016,RY+.036,q*.018),(s,0,0),.003)
    for t in(40,160,280):rev('dark',[(0,0),(0,.0028),(.003,.0028),(.003,0)],(s*.33+s*.0166,RY+.030*math.cos(math.radians(t)),.030*math.sin(math.radians(t))),(s,0,0),6,fine=True)
    # rear bumper carriers
    tube('frame',[(s*.33,y0+.035,-.05),(s*.33,.105,-.12),(s*.33,.13,-.185)],.011,12);rev('rubber',[(-.012,.0),(-.012,.017),(.012,.017),(.012,0)],(s*.33,.117,-.150),(0,.4,-1),16)
tube('frame',[(-.328,y0,.30),(-.15,y0-.003,.30),(.15,y0-.003,.30),(.328,y0,.30)],fr,16,3)
tube('frame',[(-.248,y0,.74),(-.1,y0-.004,.755),(.1,y0-.004,.755),(.248,y0,.74)],fr,16,3)
tube('frame',[(-.14,y0+.005,1.33),(0,y0+.005,1.342),(.14,y0+.005,1.33)],fr,16,3)
tube('frame',[(-.33,y0+.035,-.06),(0,y0+.034,-.072),(.33,y0+.035,-.06)],fr,16,3)
tube('frame',[(-.232,y0-.0,.76),(-.238,y0,.55),(-.24,y0,.30)],.0125,14,3)                      # fifth tube under the engine
for x,z in((-.313,.30),(.313,.30),(-.234,.742),(.234,.742),(-.128,1.332),(.128,1.332),(-.312,-.063),(.312,-.063)):weld((x,y0+(.035 if z<0 else 0),z),(1,0,0),fr)
for s in S2:                                                                                   # front bumper, two hoops
    tube('zinc',[(s*.14,.06,1.29),(s*.152,.076,1.37),(s*.10,.084,1.425),(0,.086,1.43)],.0095,12);tube('zinc',[(s*.12,.06,1.25),(s*.135,.15,1.315),(s*.10,.190,1.345),(0,.195,1.350)],.008,12)
    box('black',(s*.105,.198,1.335),(.036,.030,.040),.007);box('black',(s*.105,.225,1.300),(.030,.014,.075),.005);tube('steel',[(s*.105,.215,1.33),(s*.105,.228,1.285),(s*.105,.205,1.262)],.0035,8,3)
# floor tray: sheet aluminium with turned up edges and holes for the heels to grip
W_=[(.60,.255),(.70,.232),(.80,.205),(.92,.150),(1.05,.139),(1.20,.130),(1.325,.122)];vs=[];tt=[];nz,nx=[24,8][LOD],[12,6][LOD]
for i in range(nz+1):
    z=.60+.725*i/nz;w=lerp(z,[a for a,b in W_],[b for a,b in W_])
    for k in range(nx+1):x=(k/nx-.5)*2;vs.append((x*w,.0325+(.007*max(0,abs(x)-.93)/.07)+(.010*max(0,i/nz-.95)/.05),z));e=abs(abs(x*w)-.10)<.05 and 1.02<z<1.14;tt.append([.62 if e else .9+.1*rng.random()]*3)
n=len(vs);f=quads(nz+1,nx+1,False);add('tray',np.r_[vs,np.array(vs)-[0,.0022,0]],f+[[i+n for i in q[::-1]] for q in f],None,np.r_[tt,tt],sharp=60)
for s in S2:
    for z in(.66,.78,.98,1.12,1.27):bolt((s*(lerp(z,[a for a,b in W_],[b for a,b in W_])-.016),.0335,z),(0,1,0),.0032)
# ================================================================ axle and what turns with it (origin on the axle)
AX=V(0,RY,0);node('axle','axle','steel',AX);node('axledisc','axle','disc',AX);node('axlealloy','axle','alloy',AX);node('axlesprocket','axle','ano',AX);node('axlemark','axle','decal',AX)
rev('axle',[(-.655,.021),(-.655,.0245),(-.654,.025),(.654,.025),(.655,.0245),(.655,.021),(.60,.021),(.60,0)],(0,0,0),LEFT,30);rev('axle',[(-.60,0),(-.60,.021),(-.655,.021)],(0,0,0),LEFT,30,tint=.5)
rev('axlemark',[(-.115,.0252),(.0,.0252)],(0,0,0),LEFT,24) if False else None
SPX=-.236;NT=26;PR=NT*.0127/(2*math.pi)
T_=[]                                                                                          # sprocket: 26 teeth for the half inch chain
for k in range(NT):
    for t,r in((-.42,PR-.0035),(-.24,PR-.0028),(-.10,PR+.0048),(.10,PR+.0048),(.24,PR-.0028),(.42,PR-.0035)):a=2*math.pi*(k+t+.5)/NT;T_.append((r*math.cos(a),r*math.sin(a)))
plate('axlesprocket',T_,.0045,YZ,(SPX,0,0),[circ(0,0,.0265,24)]+[circ(.0385*math.cos(a),.0385*math.sin(a),.0052,10) for a in np.arange(6)*math.pi/3],bev=.0005)
rev('axlealloy',[(-.032,.0252),(-.032,.036),(-.029,.038),(-.006,.038),(-.004,.046),(.0,.046),(.0,.0252)],(SPX-.0025,0,0),LEFT,28)
for k in range(6):a=k*math.pi/3+.52;bolt((SPX+.0025,.043*math.cos(a),.043*math.sin(a)),LEFT,.0026)
DX=.198                                                                                        # rear disc, vented, on a floating carrier
n=[48,24][LOD]
polar('axledisc',[.052,.058,.066,.075,.084,.0925,.0955],[0]*7,n,lambda i,k:not(i in(1,2,3,4) and (k+i*1)%6==0) if not LOD else True,.0045,(DX-.0042,0,0));polar('axledisc',[.052,.058,.066,.075,.084,.0925,.0955],[0]*7,n,lambda i,k:not(i in(1,2,3,4) and (k+i*1)%6==0) if not LOD else True,.0045,(DX+.0042,0,0))
polar('axledisc',[.056,.090],[0,0],n,lambda i,k:k%3==0,.0042,(DX,0,0),tint=.35,fine=True)
rev('axlealloy',[(-.022,.0252),(-.022,.034),(-.004,.036),(-.0035,.050),(.0035,.050),(.004,.036),(.022,.034),(.022,.0252)],(DX,0,0),LEFT,30)
for k in range(6):a=k*math.pi/3;bolt((DX+.0045,.0525*math.cos(a),.0525*math.sin(a)),LEFT,.0034);rev('axlealloy',[(-.0095,0),(-.0095,.0062),(.009,.0062),(.009,0)],(DX,.0525*math.cos(a),.0525*math.sin(a)),LEFT,12,tint=(1,.7,.3),fine=True)
for s in S2:                                                                                   # locking collars beside the bearings, belt pulley of the water pump
    rev('axlealloy',[(-.006,.0252),(-.006,.037),(-.005,.038),(.005,.038),(.006,.037),(.006,.0252)],(s*.302,0,0),LEFT,26,tint=(1,.25,.2));bolt((s*.302,.033,.012),(0,.6,-1),.002)
rev('axlealloy',[(-.012,.0252),(-.012,.037),(-.009,.037),(-.007,.034),(-.004,.037),(0,.037),(.002,.034),(.005,.037),(.008,.037),(.008,.0252)],(.262,0,0),LEFT,28,tint=.5)
# ================================================================ chain
def chain():
    A=V(0,RY,0);r0=PR;z1,y1=.246,.135;r1=17*.0127/(2*math.pi);d=math.hypot(z1,y1-RY);ph=math.atan2(y1-RY,z1);b=math.acos((r0-r1)/d);pts=[]
    P=lambda c,r,t:(c[0]+r*math.cos(t),c[1]+r*math.sin(t));C0,C1=(0,RY),(z1,y1)                 # angles in the z,y plane
    for t in np.linspace(ph+b,ph+2*math.pi-b,40):pts.append(P(C0,r0,t))
    lo=np.array(pts[-1]);e=np.array(P(C1,r1,ph-b));pts+=[tuple(lo+(e-lo)*t-np.array([0,.006*math.sin(t*math.pi)])) for t in np.linspace(.05,.95,14)]
    for t in np.linspace(ph-b,ph+b,24):pts.append(P(C1,r1,t))
    lo=np.array(pts[-1]);e=np.array(pts[0]);pts+=[tuple(lo+(e-lo)*t-np.array([0,.009*math.sin(t*math.pi)])) for t in np.linspace(.05,.95,14)]
    p=np.array(pts+[pts[0]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];n=int(round(s[-1]/.0127));n+=n%2;q=np.linspace(0,s[-1],n+1)[:-1];Z=np.interp(q,s,p[:,0]);Y=np.interp(q,s,p[:,1])
    if LOD:
        c=np.stack([np.full(n,SPX),Y,Z],1);T,U=frames(c,True);add('chain',np.concatenate([c+U*.005-T*0+LEFT*.006,c+U*.005-LEFT*.006,c-U*.005-LEFT*.006,c-U*.005+LEFT*.006]).reshape(4,n,3).transpose(1,0,2).reshape(-1,3),quads(n,4,True,wrap=True),tint=.55);return
    for i in range(n):
        a,b_=V(SPX,Y[i],Z[i]),V(SPX,Y[(i+1)%n],Z[(i+1)%n]);d_=nrm(b_-a);u=np.cross(LEFT,d_);L=np.linalg.norm(b_-a);o=.0062 if i%2 else .0048;r=.0056
        g=[(r*math.cos(t),r*math.sin(t)) for t in np.linspace(math.pi/2,3*math.pi/2,5)]+[(L*.5,-r*.72)]+[(L+r*math.cos(t),r*math.sin(t)) for t in np.linspace(-math.pi/2,math.pi/2,5)]+[(L*.5,r*.72)];M=np.stack([d_,u,LEFT],1);k=.75+.35*rng.random()
        for s in S2:
            m=len(g);v=np.array([(x,y,s*(o+.0007)) for x,y in g]+[(x,y,s*(o-.0007)) for x,y in g]);add('chain',v@M.T+a,[list(range(m))]+[[j,(j+1)%m,(j+1)%m+m,j+m] for j in range(m)],tint=k,sharp=100)
        rev('chain',[(-.0045,.0042),(.0045,.0042)],a,LEFT,6,tint=k*.8,smooth=True);[rev('chain',[(.0066,.0019),(.0080,0)],a,LEFT*s,6,tint=1.2,smooth=True) for s in S2]
chain()
rev('steel',[(-.006,0),(-.006,.028),(-.0022,.0385),(.0022,.0385),(.006,.028),(.006,.016),(.012,.016),(.012,0)],(SPX,.135,.246),LEFT,34,rad=lambda t:1+.035*math.cos(17*t),tint=.7)
G=[(-.080,RY+.040),(-.055,RY+.062),(.0,RY+.073),(.06,RY+.071),(.13,RY+.066),(.13,RY+.056),(.06,RY+.062),(0,RY+.064),(-.048,RY+.053),(-.070,RY+.035)];plate('black',spline(G,4,True),.026,YZ,(SPX,0,0),bev=.003,seg=2);bolt((SPX-.013,RY+.067,.04),(-1,0,0),.003)
tube('steel',[(SPX,RY+.06,.09),(SPX-.03,.12,.11),(-.30,.08,.12),(-.325,.062,.13)],.004,8)
# ================================================================ wheels (own origin, modelled for the left side: +x is the outside)
for n,m in(('tyreF','tyre'),('mark_tyreF','mark'),('rimF','rim'),('nuts_tyreF','nuts'),('hub_F','alloy'),('disc_F','disc'),('valve_F','rubber')):node(n,'F',m,FW)
for n,m in(('tyreR','tyre'),('mark_tyreR','mark'),('rimR','rim'),('nuts_tyreR','nuts'),('hub_R','alloy'),('valve_R','rubber')):node(n,'R',m,RW)
def wheel(L,r,w,rim,inner,wall,rep):
    hw=w/2;p=[(-hw*.80,rim+.001),(-hw*.90,rim+.004),(-hw*.965,rim+.013),(-hw,(r+rim)/2+.002),(-hw*.985,r-.018),(-hw*.93,r-.0062),(-hw*.84,r-.0017),(-hw*.6,r-.0003),(-hw*.3,r),(0,r),(hw*.3,r),(hw*.6,r-.0003),(hw*.84,r-.0017),(hw*.93,r-.0062),(hw*.985,r-.018),(hw,(r+rim)/2+.002),(hw*.965,rim+.013),(hw*.90,rim+.004),(hw*.80,rim+.001)]
    P=spline([(a,b,0) for a,b in p],[2,1][LOD])[:,:2];n=len(P);seg=[64,26][LOD];l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];C=2*math.pi*r;tl=SIZE['rubber'];cu=round(C/tl)*tl;vs=[];uv=[];tt=[]
    for k in range(seg+1):
        t=2*math.pi*k/seg
        for i in range(n):
            tr=np.clip((P[i,1]-(r-.007))/.0045,0,1);e=abs(P[i,0])/hw;g=rng.random();c=1+tr*(.95+.35*g-(.35 if e>.62 else 0));mb=.0009*max(0,g-.72)*3 if .60<e<.92 and tr>.5 and not LOD else 0   # picked-up rubber on the shoulders
            vs.append((P[i,0],(P[i,1]+mb)*math.cos(t),(P[i,1]+mb)*math.sin(t)));uv.append((k/seg*cu/tl,l[i]/tl));tt.append((c*1.02,c,c*.97))
    v=np.array(vs);add('tyre'+L,v,quads(seg+1,n,False,flip=True),uv=uv,tint=tt,sharp=80)
    # printed ring on both sidewalls
    P2=P[P[:,0]>0];o=np.argsort(P2[:,1]);R_=P2[o];x_at=lambda q:float(np.interp(q,R_[:,1],R_[:,0]));a0,a1=rim+.0085,r-.0085;rr=np.linspace(a0,a1,[5,3][LOD]);xs=np.array([x_at(q) for q in rr]);m=len(rr);seg2=[64,24][LOD];K=seg2//rep
    for side in(1,-1):
        vs=[];uv=[];f=[]
        for h in range(rep):
            b=len(vs)
            for k in range(K+1):
                t=2*math.pi*(h*K+k)/seg2
                for i in range(m):vs.append((side*(xs[i]+.0005),rr[i]*math.cos(t),rr[i]*math.sin(t)));uv.append(tile(wall,(k/K) if side>0 else 1-k/K,1-i/(m-1)))
            f+=[[q+b for q in x] for x in quads(K+1,m,False,flip=side<0)]
        # text reads clockwise seen from outside
        uv=np.array(uv);u0,u1=tile(wall,0,0)[0],tile(wall,1,0)[0];uv[:,0]=u0+u1-uv[:,0];add('mark_tyre'+L,vs,f,uv=uv,sharp=80)
    # rim: rolled edges, drop centre, spoked plate, bead screws
    e=hw*.80;b=rim
    rev('rim'+L,[(-e+.001,b-.010),(-e-.004,b-.006),(-e-.0055,b+.002),(-e-.003,b+.0065),(-e+.0005,b+.0055),(-e+.003,b+.0005),(-e+.022,b-.002),(-e+.028,b-.010),(e-.028,b-.010),(e-.022,b-.002),(e-.003,b+.0005),(e-.0005,b+.0055),(e+.003,b+.0065),(e+.0055,b+.002),(e+.004,b-.006),(e-.001,b-.010),(e-.026,b-.0135),(-e+.026,b-.0135)],(0,0,0),LEFT,[56,20][LOD],closed=True)
    ns=[48,18][LOD];rq=[.021,.030,.040,.046,.0505,.0535] if not LOD else [.021,.040,.0535];px=inner;xs=[px,px,px+.001,px+.004,px+.008,px+.012] if not LOD else [px,px,px+.01]
    polar('rim'+L,rq,xs,ns,lambda i,k:not(i in(2,3) and (k%8) in(2,3,4,5)) if not LOD else True,.007)
    for k in range(3):a=2*math.pi*k/3+.0;c=(px+.0035,.034*math.cos(a),.034*math.sin(a));bolt(c,LEFT,.0052,'nuts_tyre'+L,nut=True)
    if LOD:rev('nuts_tyre'+L,[(px,.0),(px,.040),(px+.012,.034),(px+.012,0)],(0,0,0),LEFT,8,tint=.8)
    for sd in S2:
        for k in range(3):a=2*math.pi*k/3+.8;bolt((sd*(e+.002),(b-.003)*math.cos(a),(b-.003)*math.sin(a)),(sd,0,0),.0028,'nuts_tyre'+L,washer=False)
    a=2.4;tube('valve_'+L,[(e-.012,(b-.012)*math.cos(a),(b-.012)*math.sin(a)),(e+.004,(b-.020)*math.cos(a),(b-.020)*math.sin(a)),(e+.016,(b-.023)*math.cos(a),(b-.023)*math.sin(a))],[.0055,.0042,.0036],10,2)
wheel('F',FY,.132,.0650,.012,'wallF',2);wheel('R',RY,.188,.0650,.030,'wallR',2)
# front hub, bearings and brake disc (inside of the wheel)
rev('hub_F',[(-.100,.0128),(-.100,.0225),(-.098,.024),(-.078,.024),(-.074,.021),(-.030,.0205),(-.012,.0225),(.004,.0235),(.0085,.0235),(.0085,.0128)],(0,0,0),LEFT,32);rev('hub_F',[(.0085,.0235),(.036,.0165),(.040,.0150),(.040,.0)],(0,0,0),LEFT,24,tint=(1,.12,.08))
polar('hub_F',[.0205,.030,.0405],[.004]*3,[36,16][LOD],lambda i,k:i==0 or LOD or k%12 in(0,1,2,10,11),.007)
DF=-.088;n=[45,20][LOD]
for q in(-.0034,.0034):polar('disc_F',[.040,.0445,.050,.057,.064,.0705,.0725],[0]*7,n,lambda i,k:not(i in(2,3,4) and (k+i)%5==0) if not LOD else True,.0034,(DF+q,0,0))
polar('disc_F',[.0445,.0695],[0,0],n,lambda i,k:k%3==0,.0036,(DF,0,0),tint=.35,fine=True)
rev('hub_F',[(DF-.0035,.023),(DF-.0035,.0385),(DF+.0035,.0385),(DF+.0035,.023)],(0,0,0),LEFT,30,tint=.45)
for k in range(6):a=k*math.pi/3+.3;rev('hub_F',[(-.0062,0),(-.0062,.0052),(.0062,.0052),(.0062,0)],(DF,.0412*math.cos(a),.0412*math.sin(a)),LEFT,12,tint=(1,.62,.2),fine=True)
# rear hub, long clamp on the axle
rev('hub_R',[(-.105,.0252),(-.105,.034),(-.102,.036),(-.030,.036),(-.012,.0385),(.020,.0385),(.026,.0435),(.0265,.0435),(.0265,.0252)],(0,0,0),LEFT,34)
for x in(-.088,-.062):box('hub_R',(x,.0,.036),(.018,.028,.020),.003,fine=True);bolt((x,.0145,.038),(0,1,0),.0034);bolt((x,-.0145,.038),(0,-1,0),.0034,nut=True)
# ================================================================ front stub axles (left one; the right one is mirrored when the file is written). origin = king pin axis at wheel height
UPO=V(KX,FY,WB)
for n,m in(('up_alloy','alloy'),('up_steel','steel'),('up_caliper','caliper'),('up_gold','gold'),('up_black','cable'),('up_decal','decal'),('up_dark','magnesium')):node(n,'up',m,UPO)
O=V(0,0,0)
rev('up_dark',[(-.0355,.0),(-.0355,.0155),(-.030,.0165),(.030,.0165),(.0355,.0155),(.0355,0)],O,UP,24);tube('up_dark',[(.008,0,0),(.030,0,0)],[.0165,.0145],18,1,False);weld((.016,0,0),LEFT,.0150,g='up_steel',tint=.5)
tube('up_steel',[(.028,0,0),(.182,0,0)],.0085 if LOD else .0125,16,1,False);rev('up_steel',[(.0,.0125),(.013,.0105),(.013,0)],(.180,0,0),LEFT,6)
plate('up_dark',[(-.012,-.014),(.012,-.014),(.012,.016),(.004,.10),(-.008,.10)],.010,np.stack([LEFT,FWD*-1,UP],1),(0,-.022,0),[circ(-.002,.088,.0035,10),circ(-.0015,.072,.0035,10)],bev=.0015,seg=1);bolt((-.002,-.016,-.088),UP,.0042,'up_steel');rev('up_steel',[(-.006,0),(-.006,.0085),(.006,.0085),(.006,0)],(-.002,-.036,-.088),UP,14,fine=True)
# four piston caliper behind the axle, above
CA=math.radians(118);cd=V(0,math.sin(CA),math.cos(CA));ct=np.cross(LEFT,cd);cx=.525-KX+DF;M=np.stack([LEFT,cd,ct],1)
def caliper(P,c,M,w,h,l,gap,rb,suffix=('up_caliper','up_gold','up_steel','up_decal'),k='caliper'):
    a,b,d,e=suffix
    for s in S2:
        q=[(-l/2,-h*.42),(-l*.36,-h/2),(l*.36,-h/2),(l/2,-h*.42),(l/2,h*.22),(l*.30,h/2),(-l*.30,h/2),(-l/2,h*.22)];MM=np.stack([M[:,2],M[:,1],M[:,0]],1);plate(a,q,(w-gap)/2,MM,c+M[:,0]*s*(w+gap)/4,bev=.004,seg=3)
        for t in S2:
            o=c+M[:,0]*s*w/2+M[:,2]*t*l*.21-M[:,1]*h*.06;rev(a,[(-.004,rb*1.18),(.0035,rb*1.18),(.0045,rb*1.08)],o,M[:,0]*s,22);rev(b,[(.0,rb*1.05),(.0050,rb*1.05),(.0058,rb*.95),(.0058,rb*.45),(.0035,rb*.38),(.0035,0)],o,M[:,0]*s,20)
    box(a,c+M[:,1]*h*.36,(w*.96,h*.24,l*.40),.003,M,2)
    for t in(-.40,-.13,.13,.40):bolt(c+M[:,0]*w/2+M[:,2]*t*l*.92+M[:,1]*h*(.30 if abs(t)<.3 else .04),M[:,0],.0030,d)
    for s in S2:box(d,c+M[:,0]*s*gap*.30-M[:,1]*h*.10,(gap*.26,h*.72,l*.70),.001,M,1,tint=.45,fine=True)
    rev(b,[(0,.0045),(.007,.0045),(.007,.0030),(.012,.0028),(.012,0)],c+M[:,1]*h*.5+M[:,2]*l*.3,M[:,1],8,fine=True)
    if e:decal(k,c+M[:,1]*(h*.5-.0005+.0002)-M[:,2]*0,M[:,2],M[:,0],l*.5,w*.42,e)
caliper(None,V(cx,0,0)+cd*.066,M,.043,.048,.082,.013,.0125)
box('up_dark',V(cx-.026,0,0)+cd*.045,(.010,.070,.045),.003,M);tube('up_dark',[(.012,.0,-.004),(cx-.024,.02,-.012)],.010,10,1,False)
for t in(-.014,.014):bolt(V(cx-.031,0,0)+cd*.058+ct*t,-LEFT,.0042,'up_steel')
# ================================================================ steering
SW=V(0,.455,.505);SA=nrm(V(0,.62,-.78));wu=V(1,0,0);wv=nrm(np.cross(wu,SA)*-1);wv=wv if wv[1]>0 else -wv
for n,m in(('wheelgrip','wheelgrip'),('wheelhub','wheelhub'),('dash','dash'),('screen','screen'),('wheelbolts','steel'),('wheelano','ano'),('wheelcable','cable'),('wheelred','decal')):node(n,'wheel',m)
node('clutchlever','clutch','clutchlever')
def rimp(a,r=1.0):
    rad=.155*r;x=math.sin(a)*rad;y=math.cos(a)*rad;y=max(y,-.09);return SW+wu*x+wv*y
tube('wheelgrip',[rimp(2*math.pi*i/36) for i in range(36)],.0148,14,2,closed=True)
if not LOD:tube('wheelbolts',[rimp(2*math.pi*i/36,.904) for i in range(36)],.0009,4,2,closed=True,tint=(.9,.12,.08))      # stitching on the inside of the leather
MW=np.stack([-wu,wv,SA],1)
for a in(1.50,-1.50,math.pi):                                                                                                      # three flat spokes with holes
    d=V(math.sin(a)*.155,max(math.cos(a)*.155,-.09));L_=np.linalg.norm(d);d=d/L_;e=V(-d[1],d[0]);q=[d*x+e*y for x,y in((.024,-.020),(L_*.55,-.0125),(L_-.004,-.016),(L_-.004,.016),(L_*.55,.0125),(.024,.020))];q=[(-x[0],x[1]) for x in q];ho=[[(-p[0],p[1]) for p in [d*c+np.array(z) for z in circ(0,0,r_,14)]] for c,r_ in((L_*.46,.0072),(L_*.63,.0062),(L_*.78,.0055))]
    plate('wheelhub',q,.0045,MW,SW-SA*.004,ho,bev=.0008)
rev('wheelhub',[(-.052,.0),(-.052,.017),(-.012,.018),(-.008,.036),(.0015,.036),(.003,.034),(.003,0)],SW,SA,28)
for k in range(6):a=k*math.pi/3;bolt(SW+SA*.003+(wu*math.cos(a)+wv*math.sin(a))*.027,SA,.0028,'wheelbolts')
box('dash',SW+wv*.030+SA*.020,(.128,.078,.020),.007,MW,3);box('dash',SW+wv*.030+SA*.008,(.05,.04,.014),.003,MW);decal('dial',SW+wv*.0335+SA*.0302,-wu,wv,.114,.057,'screen')
for x in(-.045,-.015,.015,.045):rev('wheelano',[(0,.0045),(.0022,.0045),(.0030,.0035),(.0030,0)],SW-wu*x-wv*.0035+SA*.0297,SA,14,fine=True)
tube('wheelcable',[SW+wv*.066+SA*.014,SW+wv*.085-SA*.005,SW+wv*.05-SA*.05,SW-wv*.01-SA*.09],.0028,8)
decal('kestrel',SW-wv*.062+SA*(-.0015),-wu,wv,.040,.012,'wheelred')
# clutch lever behind the left side of the rim, with its perch and cable
CL=SW-SA*.036+wv*.004;NODE['clutchlever']['org']=CL+wu*.030
box('wheelano',CL+wu*.024,(.032,.020,.022),.004,MW);bolt(CL+wu*.030+wv*.010,wv,.004,'wheelbolts')
q=[(0,.010),(.02,.0105),(.055,.0065),(.095,.0062),(.115,.0085),(.121,0),(.115,-.0085),(.095,-.0060),(.055,-.0065),(.02,-.0105),(0,-.010),(-.010,0)];plate('clutchlever',q,.0105,np.stack([nrm(wu-SA*.10),SA,wv],1),(0,0,0),[circ(.045+.016*i,0,.0033,10) for i in range(3)],bev=.003,seg=2)
tube('wheelcable',[CL+wu*.018-SA*.012,CL+wu*.005-SA*.03-wv*.02,SW-SA*.10-wv*.045+wu*.01],.0032,8)
# column, its bearing and stays
CB=V(0,.088,WB-.10);tube('steel',[SW-SA*.045,CB],.0095,16,1,False);rev('steel',[(-.012,0),(-.012,.013),(.010,.013),(.010,0)],CB+SA*.0,SA,16)
CK=SW+(CB-SW)*.52;rev('rubber',[(-.012,.0),(-.012,.0225),(.012,.0225),(.012,0)],CK,SA,24);box('ano',CK-wv*.024,(.040,.012,.026),.003,MW);
for s in S2:tube('frame',[(s*.14,y0+.006,.762),(s*.075,.18,.765),CK-wv*.030+wu*s*.012],.0085,12);bolt(CK-wv*.024+wu*s*.012+SA*.013,SA,.0036);weld((s*.139,y0+.012,.762),(-s*.4,1,0),.0085)
plate('alloy',[(-.055,-.014),(.055,-.014),(.034,.034),(-.034,.034)],.006,np.stack([LEFT,FWD*-1,UP],1),CB+V(0,.022,0),bev=.001)
for s in S2:
    a,b=V(s*.036,.112,WB-.125),V(s*(KX-.004),FY-.034,WB-.088);tube('ano',[a+(b-a)*.12,a+(b-a)*.88],.0068,12,1,False);tube('steel',[a,b],.0040,8,1,False)
    for p,t in((a,.12),(b,.88)):
        c=a+(b-a)*t;rev('steel',[(-.004,0),(-.004,.0072),(.004,.0072),(.004,0)],c,b-a,6,fine=True);rev('steel',[(-.0055,.0),(-.0055,.0095),(.0055,.0095),(.0055,0)],p,UP,16);bolt(p+V(0,.006,0),UP,.0034)
# ================================================================ pedals and brake pumps
for s in S2:
    x=s*.172;q=[(1.122,.050),(1.150,.050),(1.158,.085),(1.186,.120),(1.214,.165),(1.226,.215),(1.226,.252),(1.212,.262),(1.202,.250),(1.204,.215),(1.192,.176),(1.162,.142),(1.130,.112),(1.118,.080)]   # cut from alloy plate, a knurled bar for the foot
    for o in(-.024,.024):plate('alloy',spline(q,3,True) if not LOD else q,.005,YZ,(x+o,0,0),[circ(1.172,.128,.0055,10),circ(1.206,.182,.0050,10),circ(1.137,.090,.0050,10)] if False else (),bev=.001)
    rev('alloy',[(-.040,0),(-.040,.0105),(.040,.0105),(.040,0)],(x,.244,1.214),LEFT,20);rev('alloy',[(-.036,0),(-.036,.0085),(.036,.0085),(.036,0)],(x,.205,1.216),LEFT,16)
    for k in range(9):rev('alloy',[(-.0014,.0104),(0,.0116),(.0014,.0104)],(x-.032+.008*k,.244,1.214),LEFT,18,tint=.8,fine=True)
    rev('steel',[(-.032,0),(-.032,.0085),(.032,.0085),(.032,0)],(x,.062,1.135),LEFT,14);tube('chrome',[(x-s*.045,.055,1.02),(x-s*.045,.088,1.035),(x+s*.030,.088,1.035),(x+s*.030,.055,1.02)],.0055,10,3)
    spring('steel',(x-s*.02,.075,1.15),(x-s*.03,.075,1.30),.0055,9)
rev('caliper',[(-.040,0),(-.040,.013),(.034,.013),(.040,.010),(.040,0)],(.150,.094,.89),FWD,20);rev('caliper',[(-.040,0),(-.040,.013),(.034,.013),(.040,.010),(.040,0)],(.182,.094,.89),FWD,20);box('caliper',(.166,.074,.89),(.060,.020,.050),.004);box('caliper',(.166,.092,.89),(.030,.018,.060),.003)
tube('steel',[(.166,.094,.925),(.166,.100,1.03),(.172,.115,1.185)],.0035,8,2);rev('gold',[(-.012,0),(-.012,.007),(.012,.007),(.012,0)],(.166,.098,1.0),FWD,6);tube('steel',[(.150,.094,.928),(.182,.094,.928)],.005,8,1,False)
for x in(.150,.182):
    rev('tank',[(0,0),(0,.0135),(.024,.0145),(.024,0)],(x,.108,.875),UP,18,tint=(1,.92,.70));rev('black',[(.024,.0155),(.030,.0155),(.032,.014),(.032,0)],(x,.108,.875),UP,18);tube('cable',[(x,.139,.875),(x+.012,.150,.87),(x+.02,.13,.86)],.0018,6,3,fine=True)
def braided(P,r=.0038):
    C=np.array(P,float);tube('braid',P,r,8,6)
    for a,b in((C[0],C[1]),(C[-1],C[-2])):d=nrm(b-a);rev('ano',[(-.004,0),(-.004,.0055),(.009,.0055),(.012,.0048),(.012,0)],a+d*.004,d,6,fine=True)
q=V(.525+DF,FY,WB)+cd*.092
braided([(.150,.090,.925),(.12,.075,.98),(.16,.075,1.09),(.27,.10,1.12),(.36,.20,1.075),q+V(-.02,.01,.0)]);braided([(.182,.088,.925),(.09,.070,1.0),(-.08,.070,1.09),(-.16,.075,1.10),(-.27,.10,1.12),(-.36,.20,1.075),V(-q[0],q[1],q[2])+V(.02,.01,0)])
braided([(.166,.074,.86),(.215,.050,.78),(.285,.040,.60),(.300,.040,.40),(.290,.055,.20),(.255,.10,.05),(.235,.215,-.045)])
for z,x in((.74,.232),(.52,.295),(.36,.300)):tie((x,.048,z),(-.2,0,1),.017)
caliper(None,V(DX,RY,0)+V(0,math.cos(.75),-math.sin(.75))*.082,np.stack([LEFT,V(0,math.cos(.75),-math.sin(.75)),np.cross(LEFT,V(0,math.cos(.75),-math.sin(.75)))],1),.062,.058,.112,.018,.0165,('caliper','gold','steel','decal'))
plate('alloy',[(-.075,.085),(-.02,.055),(.0,.050),(.02,-.04),(-.03,-.055),(-.075,.02)],.008,YZ,(.250,RY+.012,0),[circ(-.052,.055,.006,10)],bev=.0015);box('alloy',(.270,RY+.055,-.052),(.045,.016,.022),.003)
box('black',(DX,.036,.0),(.030,.010,.17),.004)
# ================================================================ seat
C_=spline([(0,.098,.625),(0,.074,.52),(0,.068,.38),(0,.085,.24),(0,.16,.13),(0,.285,.066),(0,.375,.030),(0,.455,-.003)],12);s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C_,axis=0),axis=1))]
def seat_at(t):
    q=t*s_[-1];p=V(0,np.interp(q,s_,C_[:,1]),np.interp(q,s_,C_[:,2]));e=.01*s_[-1];b=V(0,np.interp(q+e,s_,C_[:,1]),np.interp(q+e,s_,C_[:,2]));a=V(0,np.interp(q-e,s_,C_[:,1]),np.interp(q-e,s_,C_[:,2]));T=nrm(b-a);return p,nrm(np.cross(T,V(1,0,0)))*(1 if np.cross(T,V(1,0,0))@V(0,1,1)>0 else -1)
A=[];nt,nu=[30,14][LOD],[3,1][LOD]
for t in np.linspace(0,1,nt):
    p,N=seat_at(t);w=lerp(t,[0,.25,.5,.75,.92,1],[.138,.176,.179,.171,.140,.100]);h=lerp(t,[0,.12,.3,.5,.72,.9,1],[.012,.05,.14,.20,.155,.062,.006]);pts=[(-1.03,1.0),(-1.0,.72),(-.985,.42),(-.9,.17),(-.68,.03),(-.35,.0),(0,0),(.35,0),(.68,.03),(.9,.17),(.985,.42),(1.0,.72),(1.03,1.0)];A.append(spline([p+V(a*w,0,0)+N*b*h for a,b in pts],nu))
A=np.array(A)
for _ in range([6,2][LOD]):A[1:-1]=.25*A[:-2]+.5*A[1:-1]+.25*A[2:]
m,n=A.shape[:2];T1=np.gradient(A,axis=0);T2=np.gradient(A,axis=1);N=np.cross(T1,T2);N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9;c=A[m//2,n//2];N*=np.sign(N[m//2,n//2]@V(0,1,1));B_=A-N*.0052
u=np.cumsum(np.r_[0,np.linalg.norm(np.diff(A[m//2],axis=0),axis=1)]);uv=np.array([(u[k],i*s_[-1]/(m-1)) for i in range(m) for k in range(n)]);n0=m*n;f=quads(m,n,False);F=f+[[i+n0 for i in q[::-1]] for q in f];U=[uv[q] for q in f]+[uv[q[::-1]] for q in f]
edge=[(0,k) for k in range(n)]+[(i,n-1) for i in range(1,m)]+[(m-1,k) for k in range(n-2,-1,-1)]+[(i,0) for i in range(m-2,0,-1)]
for a,b in zip(edge,edge[1:]+edge[:1]):i,j=a[0]*n+a[1],b[0]*n+b[1];F.append([j,i,i+n0,j+n0]);U.append([(0,0),(.01,0),(.01,.01),(0,.01)])
add('seat',np.r_[A.reshape(-1,3),B_.reshape(-1,3)],F,U,sharp=50)
if not LOD:tube('seatedge',[ (A[i,k]+B_[i,k])/2 for i,k in edge[::2]],.0031,7,1,closed=True)                                          # rubber lip round the edge
for s in S2:                                                                                                                          # seat stays and big washers
    for a,b,c in(((s*.174,.275,.105),(s*.25,.225,.05),(s*.318,RY+.045,.012)),((s*.172,.13,.25),(s*.22,.085,.27),(s*.30,.066,.27))):
        tube('zinc',[a,b,c],.0085,12,4);box('zinc',c,(.036,.012,.024),.003,fine=True);bolt(V(*a)+V(s*.010,0,0),(s,0,0),.0045);rev('black',[(-.008,.020),(-.004,.021),(.0,.020),(0,0)],V(*a)+V(s*.009,0,0),(s,0,0),20,fine=True)
    for z,y in((.40,.105),(.30,.115)):bolt((s*.186,y+.02,z),(s,0,0),.0045)
for s in S2:                                                                                             # washers under the bolts of the stays, inside the shell
    for t_,u_ in((.60,.90),(.70,.90),(.80,.88)):
        i=int(t_*(m-1));k=int(round((.5+s*(u_-.5))*(n-1)));a0=A[i,k];d=np.cross(A[min(i+1,m-1),k]-A[i-1,k],A[i,min(k+1,n-1)]-A[i,k-1]);d=nrm(d)*np.sign(d@V(-s,0.0,.25));[rev(g_,q_,a0+d*o_,d,20,fine=True) for g_,q_,o_ in(('ano' if t_<.75 else 'black',[(0,.0150),(.0022,.0145),(.0030,.012),(.0030,0)],0),)];bolt(a0+d*.003,d,.0042,fine=True);bolt(a0-d*.006,-d,.0045,fine=True)
q=V(0,.36,.032);decal('seat',q-nrm(V(0,.32,.95))*.0066+V(0,.02,-.012),(-1,0,0),nrm(V(0,.95,-.36)),.17,.060)
box('steel',(0,.245,.068),(.13,.075,.014),.003,R('x',-27),tint=.45);[bolt((x,.245,.058),(0,.35,-1),.005) for x in(-.045,.045)]                    # lead ballast behind the seat

# ================================================================ engine, on the driver's right. Clutch on the outside, chain on the inside, carburettor and air box in front, exhaust to the rear
exec(open('kz_engine.py').read())
exec(open('kz_body.py').read())
