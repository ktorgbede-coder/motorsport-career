# everything that is bolted on. Lists go to P[material]; wheels to W
for m in skin:put(m,*skin[m],mir=True)
for name,pp,ff in WALLS:
    m='gap' if name in('archF','archR') else 'black';put(m,pp,ff,sm=50,mir=True,outward=False)
def on(pts,axis):       # points given in two coordinates, thrown onto the skin along the third
    pts=np.asarray(pts,float);a={'x':(None,1,2),'y':(0,None,2),'z':(0,1,None),'-z':(0,1,None)}[axis];n=len(pts)
    lo,hi=dict(x=(.45,1.1),y=(.55,1.40),z=(-.35,2.4)).get(axis,(-1.0,-2.4));q=np.zeros((n,3));q[:,0 if axis!='x' else 1]=pts[:,0];q[:,1 if axis[-1]=='z' else 2]=pts[:,1];k={'x':0,'y':1}.get(axis,2)
    A=np.full(n,lo,float);S=np.linspace(hi,lo,160);hit=np.full(n,lo,float);done=np.zeros(n,bool);prev=np.full(n,hi,float)
    for s in S:
        t=q.copy();t[:,k]=s;ins=F(*t.T)<0;new=ins&~done;A[new]=s;hit[new]=prev[new];done|=ins;prev[:]=s
    for _ in range(18):
        m=(A+hit)/2;t=q.copy();t[:,k]=m;ins=F(*t.T)<0;A=np.where(ins,m,A);hit=np.where(ins,hit,m)
    q[:,k]=(A+hit)/2;return q
def dense(P_,step=.02,closed=False,rnd=0):
    P_=np.asarray(P_,float);n=len(P_)
    if rnd:           # round the corners
        o=[]
        for i in range(n):
            if not closed and i in(0,n-1):o.append(P_[i]);continue
            a,b,c=P_[i-1],P_[i],P_[(i+1)%n];d1,d2=min(rnd,np.linalg.norm(a-b)*.48),min(rnd,np.linalg.norm(c-b)*.48);s,e=b+(a-b)/np.linalg.norm(a-b)*d1,b+(c-b)/np.linalg.norm(c-b)*d2
            for t in np.linspace(0,1,6):o.append(s*(1-t)**2+2*b*t*(1-t)+e*t*t)
        P_=np.array(o)
    if closed:P_=np.vstack([P_,P_[:1]])
    o=[P_[0]]
    for a,b in zip(P_[:-1],P_[1:]):
        k=max(1,int(np.ceil(np.linalg.norm(b-a)/step)))
        for i in range(1,k+1):o.append(a+(b-a)*i/k)
    return np.array(o)
def ribbon(m,q,w,up=.0010,mir=True,prof=None):  # a strip that lies on the skin
    n=nz(grad(q));t=nz(np.gradient(q,axis=0));s=nz(np.cross(n,t));k=len(q)
    if prof is None:L=[q-s*w/2+n*up,q+s*w/2+n*up];nn=[n,n]
    else:L=[q+s*a*w/2+n*b for a,b in prof];nn=None
    p=np.concatenate(L);f=[]
    for j in range(len(L)-1):
        for i in range(k-1):a,b=j*k+i,(j+1)*k+i;f+=[[a,a+1,b+1],[a,b+1,b]]
    f=np.array(f)
    if nn:put(m,p,f,np.concatenate(nn),mir)
    else:
        k=np.einsum('ij,ij->i',np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),np.concatenate([n]*len(L))[f[:,0]])
        put(m,p,f if k.sum()>0 else f[:,::-1],mir=mir,sm=60,outward=False)
SEAL=[(-1,.0004),(-.8,.0028),(.8,.0028),(1,.0004)]
GAPW=.0042
# window seals and pillars
ribbon('black',on(dense([(.0,.935),(.35,.935),(.70,.955),(.505,1.215),(.30,1.232),(0,1.232)],.025,rnd=.03),'z'),.020,prof=SEAL)
sid=[(.470,.975),(.13,1.150),(-.10,1.198),(-.45,1.205),(-.85,1.160),(-1.16,1.085),(-1.36,1.012),(-1.30,.990),(-.4,.972)]
ribbon('black',on(dense([(b,a) for a,b in sid],.025,True,.03),'x'),.018,prof=SEAL)
ribbon('black',on(dense([(0,-.86),(.445,-.86),(.405,-1.78),(0,-1.78)],.025,rnd=.09),'y'),.016,prof=SEAL)
ribbon('black',on(dense([(.985,-.50),(1.20,-.62)],.02),'x'),.055,prof=[(-1,.0006),(-.95,.0022),(.95,.0022),(1,.0006)])
# shut lines
door=[(.955,.52),(.66,.700),(.27,.735),(.215,.70),(.205,-.40),(.30,-.60),(.60,-.70),(.80,-.72),(.955,-.66)]
ribbon('gap',on(dense(door,.02,rnd=.07),'x'),GAPW)
ribbon('gap',on(dense([(0,2.035),(.30,2.020),(.50,1.965),(.575,1.80),(.62,1.30),(.665,.86),(.60,.79)],.03,rnd=.12),'y'),GAPW)
ribbon('gap',on(dense([(.735,1.745),(.60,1.82),(.42,1.78),(.24,1.775)],.02,rnd=.05),'x'),GAPW)
ribbon('gap',on(dense([(.735,-1.785),(.58,-1.86),(.40,-1.80),(.24,-1.80)],.02,rnd=.05),'x'),GAPW)
ribbon('gap',on(dense([(0,-1.84),(.40,-1.84),(.56,-1.92),(.60,-2.17)],.03,rnd=.10),'y'),GAPW)
a=np.linspace(0,2*np.pi,30);fl=on(np.c_[.80+.062*np.sin(a),-1.16+.062*np.cos(a)],'x');n0=len(P.get('gap',[]));ribbon('gap',fl,GAPW,mir=False)
# door handles, set flush
hq=on(dense([(.742,-.33),(.750,-.50)],.02),'x');ribbon('black',hq,.040,prof=[(-1,.0006),(-.85,.0015),(.85,.0015),(1,.0006)]);ribbon('paint',hq[1:-1],.024,prof=[(-1,.002),(-.7,.007),(.7,.007),(1,.002)])
# grille: a dark back with bars in front; the intakes with blades
g=lambda y:np.interp(y,[.20,.405,.44],[.60,.51,.38])
back_=lambda x:ZF(np.abs(x))
for i,y in enumerate(np.linspace(.224,.436,9)):
    xs=np.linspace(-g(y)-.02,g(y)+.02,25);q=np.c_[xs,np.full(25,y),back_(xs)+SF(np.full(25,y))-.030];d=nz(np.gradient(q,axis=0));o=[(-.004,0),(0,.010),(.004,0),(0,-.030)];pp=np.concatenate([q+np.c_[np.zeros(25),np.full(25,a),np.full(25,b)] for a,b in o]);ff=[]
    for j in range(4):
        for k in range(24):A_,B_=j*25+k,((j+1)%4)*25+k;ff+=[[A_,B_+1,A_+1],[A_,B_,B_+1]]
    put('steel' if i in(0,8) else 'black',pp,ff,sm=30)
for x in np.linspace(-.42,.42,7):y0,y1=.21,.44;put('black',*box(.004,y1-y0,.02,(x,(y0+y1)/2,float(back_(x))-.050)))
xs=np.linspace(-.66,.66,21);pp=np.concatenate([np.c_[xs,np.full(21,.19),back_(xs)-.085],np.c_[xs,np.full(21,.47),back_(xs)-.095]]);put('gap',pp,[t for k in range(20) for t in([k,k+1,k+22],[k,k+22,k+21])],outward=False)
for y in(.262,.305,.348):
    xs=np.linspace(.700,.885,8);q=np.c_[xs,np.full(8,y),back_(xs)-.032];put('black',*tube(q,.0055,6),mir=True)
xs=np.linspace(.68,.90,6);pp=np.concatenate([np.c_[xs,np.full(6,.20),back_(xs)-.09],np.c_[xs,np.full(6,.44),back_(xs)-.10]]);put('gap',pp,[t for k in range(5) for t in([k,k+1,k+7],[k,k+7,k+6])],mir=True,outward=False)
# brake duct vent behind the wheel
q=on(np.c_[np.linspace(.40,.65,6),np.linspace(.86,.80,6)],'x')
for a in range(4):y=.43+a*.055;put('black',*box(.004,.012,.09,(float(side(np.array([y]),np.array([.85]))[0])-.018,y,.848-(y-.42)*.10),rot=R('y',18)),mir=True)
put('gap',np.array([[.90,.36,.93],[.90,.70,.86],[.86,.70,.76],[.86,.36,.80]]),[[0,1,2],[0,2,3],[0,2,1],[0,3,2]],mir=True,outward=False)
# splitter with a signal edge, side skirts, diffuser
def plate_(zc,off,y,th,m,x0,x1,inn=.16,n=40,fun=None):
    x=np.linspace(-x1,x1,n);zo=fun(x);p=np.concatenate([np.c_[x,np.full(n,y+th/2),zo-inn],np.c_[x,np.full(n,y+th/2),zo-.004],np.c_[x,np.full(n,y),zo],np.c_[x,np.full(n,y-th/2),zo-.004],np.c_[x,np.full(n,y-th/2),zo-inn]]);f=[]
    for j in range(4):
        for k in range(n-1):a,b=j*n+k,(j+1)*n+k;f+=[[a,b+1,a+1],[a,b,b+1]]
    put(m,p,f,sm=40)
sp=lambda x:ZF(np.abs(x)*.985)+.046
plate_(0,0,.121,.016,'carbon',0,.955,.40,48,sp);plate_(0,0,.1215,.0175,'orange',0,.950,.007,48,lambda x:sp(x)+.0022)
for s in(1,):
    zs=np.linspace(.93,-.98,24);x=side(np.full(24,.20),zs);p=np.concatenate([np.c_[x-.10,np.full(24,.137),zs],np.c_[x+.022,np.full(24,.142),zs],np.c_[x+.030,np.full(24,.134),zs],np.c_[x+.022,np.full(24,.126),zs],np.c_[x-.10,np.full(24,.126),zs]]);f=[]
    for j in range(4):
        for k in range(23):a,b=j*24+k,(j+1)*24+k;f+=[[a,a+1,b+1],[a,b+1,b]]
    put('carbon',p,f,mir=True,sm=40);p2=np.concatenate([np.c_[x+.0225,np.full(24,.1428),zs],np.c_[x+.0315,np.full(24,.1335),zs]]);put('orange',p2,[t for k in range(23) for t in([k,k+1,k+25],[k,k+25,k+24])],mir=True,outward=False)
put('gap',*box(1.72,.02,4.1,(0,.142,-.02)))
put('black',np.array([[-.74,.13,-1.95],[.74,.13,-1.95],[.74,.31,-2.19],[-.74,.31,-2.19]]),[[0,2,1],[0,3,2],[0,1,2],[0,2,3]],sm=1,outward=False)
for x in(.10,.27,.44,.60):put('carbon',*outline([(-1.90,.125),(-2.235,.150),(-2.245,.215),(-2.17,.31),(-1.95,.16)],.007,(x,0,0),rot=np.array([[0,0,1],[0,1,0],[1,0,0]]),bev=.001),mir=True)
for x in(.335,.455):
    pr=[(.0,.040),(.10,.046),(.112,.0475),(.116,.045),(.112,.0425),(.0,.0385)];a,b=lathe(pr,28,'z');put('steel',a*[1,1,-1]+V(x,.300,-2.135),b[:,::-1],mir=True);a,b=lathe([(.03,0),(.03,.041)],20,'z');put('gap',a*[1,1,-1]+V(x,.300,-2.13),np.vstack([b,b[:,::-1]]),mir=True,outward=False)
# number plate, badge plinth, reversing camera
put('white',*box(.47,.105,.008,(0,.622,-2.193),.003,R('x',-4)));put('gap',*box(.52,.13,.006,(0,.622,-2.185)))
put('red',*box(.30,.012,.01,(0,1.218,-.835),.003,R('x',18)))
# lamps: under a dark cover the light itself: a thin line and two projectors
lq=on(dense([(.575,.590),(.735,.612),(.865,.660),(.905,.700)],.012,rnd=.05),'z');ribbon('head',lq,.0085,up=.0012)
lq=on(dense([(.60,.625),(.70,.664),(.80,.695)],.012,rnd=.05),'z');ribbon('head',lq,.004,up=.0012)
for x,y in((.700,.633),(.790,.665)):
    c=on([(x,y)],'z')[0];n=nz(grad(c[None]))[0];t=nz(np.cross(V(0,1,0),n));b=np.cross(n,t);a=np.linspace(0,2*np.pi,21)[:-1];ring=c+n*.0016+.0165*(np.cos(a)[:,None]*t+np.sin(a)[:,None]*b);put('head',np.vstack([c+n*.0016,ring]),[[0,i+1,(i+1)%20+1] for i in range(20)],np.tile(n,(21,1)),True);ring2=c+n*.0014+.024*(np.cos(a)[:,None]*t+np.sin(a)[:,None]*b);put('steel',np.vstack([ring+n*.0003,ring2]),[t_ for i in range(20) for t_ in([i,i+20,(i+1)%20+20],[i,(i+1)%20+20,(i+1)%20])],np.tile(n,(40,1)),True)
ribbon('black',on(dense([(.545,.585),(.60,.640),(.74,.690),(.90,.735),(.925,.700),(.88,.640),(.74,.590),(.60,.560)],.015,True,.02),'z'),.006,prof=SEAL)
# the red band at the back: a light line in a dark band
ribbon('tail',on(dense([(0,.811),(.60,.811),(.80,.822),(.90,.824)],.02,rnd=.05),'-z'),.010,up=.0016)
# the words: real letters cut from the font, laid on the skin (Saira Semi Condensed, Open Font License)
def words(txt,size,put_,axis,m,up=.0012,slant=.16,step=.05,flip=False,mir=False):
    """put_(u,v): a point of the text, centred, in metres -> the two coordinates that on() wants"""
    cu_=bpy.data.curves.new('w','FONT');cu_.font=bpy.data.fonts.load('/home/user/game/safecar/build/saira_sc_800.ttf',check_existing=True);cu_.body=txt;cu_.size=size;cu_.align_x='CENTER';cu_.align_y='CENTER';cu_.resolution_u=4;cu_.shear=slant;o=bpy.data.objects.new('w',cu_);bpy.context.scene.collection.objects.link(o);e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();q=np.array([v.co[:] for v in e.vertices]);f=np.array([t.vertices[:] for t in e.loop_triangles] if len(e.loop_triangles) else []);
    if not len(f):e.calc_loop_triangles();f=np.array([t.vertices[:] for t in e.loop_triangles])
    bpy.data.objects.remove(o);q,f=clean(q,f,1e-5)
    for k in(0,1):
        for c in np.arange(-1.2,1.2,step):
            if q[:,k].min()<c<q[:,k].max():q,f,_=split(q,f,lambda w,k=k,c=c:w[:,k]-c)
    s=on(np.array([put_(u,v) for u,v in q[:,:2]]),axis);n=nz(grad(s));s=s+n*up;a_,b_,c_=s[f[:,0]],s[f[:,1]],s[f[:,2]]
    if np.sum(np.cross(b_-a_,c_-a_)*n[f[:,0]])<0:f=f[:,::-1]
    put(m,s,f,n,mir);return s
def otherside(m):q,f,n=P[m][-1];return q,f,n
# left flank reads from tail to nose when seen from the left: +u runs towards the tail there, towards the nose on the right
s=words('SAFETY CAR',.265,lambda u,v:(.515+v,-.20-u),'x','white')
s2=words('SAFETY CAR',.265,lambda u,v:(.515+v,-.20+u),'x','tmp');q,f,n=P.pop('tmp')[0];put('white',q*[-1,1,1],f[:,::-1],n*[-1,1,1])
words('SAFETY CAR',.150,lambda u,v:(u,1.50-v),'y','white',step=.04);words('WCRA',.070,lambda u,v:(u,1.70-v),'y','orange',step=.04)
words('SAFETY CAR',.070,lambda u,v:(u,1.196+v*.42),'z','white',step=.03)
words('SAFETY CAR',.105,lambda u,v:(-u,.470+v),'-z','white',step=.03)
for y,z,w_ in((.395,.0,0),):
    for sgn in(1,-1):
        words('WCRA',.075,lambda u,v,sgn=sgn:(.345+v,.44-u*sgn),'x','tmp');q,f,n=P.pop('tmp')[0];put('orange',*( (q,f,n) if sgn>0 else (q*[-1,1,1],f[:,::-1],n*[-1,1,1])))
# three signal bars over the rear wing of the body
for i in range(3):
    z0=-.80-i*.085;pa=dense([(.24,z0-.02),(.78,z0-.02-.17)],.03);ribbon('orange' if i!=1 else 'white',on(pa[(np.hypot(pa[:,1]-RA,pa[:,0]-RR)>AR+.03)],'x'),.034,up=.0011)
# mirrors
u=np.linspace(0,np.pi,13);w_=np.linspace(0,2*np.pi,25);a_,b_=np.meshgrid(u,w_,indexing='ij');e=.75;c_=lambda t:np.sign(np.cos(t))*np.abs(np.cos(t))**e;s_=lambda t:np.sign(np.sin(t))*np.abs(np.sin(t))**e
mp=np.stack([.105*c_(b_)*np.sin(a_)**.7,.062*s_(b_)*np.sin(a_)**.7,.085*np.cos(a_)],-1).reshape(-1,3);mp[:,2]=np.where(mp[:,2]<0,mp[:,2]*.35,mp[:,2]);mp=mp@R('y',-8).T@R('z',4).T+V(.985,1.005,.395);ff=[]
for i in range(12):
    for j in range(24):a,b=i*25+j,(i+1)*25+j;ff+=[[a,b,b+1],[a,b+1,a+1]]
put('paint',mp,ff,sm=80,mir=True)
gl=outline([(-.088,-.045),(-.094,.02),(-.07,.048),(.075,.050),(.094,.02),(.085,-.045)],.004,(0,0,0));put('mirror',gl[0]@R('y',-8).T+V(.988,1.005,.3625),gl[1],mir=True)
put('black',*tube([(.80,.945,.42),(.87,.957,.41),(.93,.972,.405)],[.020,.015,.016],10),mir=True)
# rear wing on two uprights, end plates; wipers; tow eye; aerials
def foil(ch,th,cam,n=18):
    t=(1-np.cos(np.linspace(0,np.pi,n)))/2;y=5*th*(.2969*np.sqrt(t)-.126*t-.3516*t**2+.2843*t**3-.1036*t**4);c=cam*4*t*(1-t);u=np.c_[t*ch,c+y*ch];l=np.c_[t*ch,c-y*ch];return np.vstack([u[::-1],l[1:]])
fo=foil(.255,.10,-.018);n=len(fo);xs=np.linspace(-.86,.86,17);pp=[]
for x in xs:an=math.radians(9);z=-2.005-(fo[:,0]*math.cos(an));y=1.160+fo[:,1]+fo[:,0]*math.sin(an)-.012*(x/.86)**2;pp.append(np.c_[np.full(n,x),y,z])
pp=np.concatenate(pp);ff=[]
for i in range(16):
    for j in range(n-1):a,b=i*n+j,(i+1)*n+j;ff+=[[a,b+1,b],[a,a+1,b+1]]
put('carbon',pp,ff,sm=50);put('orange',*box(1.72,.004,.010,(0,1.2015,-2.258)))
put('carbon',*outline([(-1.955,1.115),(-1.965,1.205),(-2.02,1.225),(-2.285,1.240),(-2.290,1.165),(-2.22,1.110)],.009,(.866,0,0),rot=np.array([[0,0,1],[0,1,0],[1,0,0]]),bev=.002),mir=True)
put('carbon',*outline([(-1.93,.93),(-1.985,1.09),(-2.03,1.158),(-2.16,1.168),(-2.155,1.12),(-2.12,1.05),(-2.13,.93)],.014,(.47,0,0),rot=np.array([[0,0,1],[0,1,0],[1,0,0]]),bev=.003),mir=True)
for a,b in(((.10,.70),(.60,.665)),((-.50,.70),(.02,.690))):
    t=np.linspace(0,1,9);xz=np.c_[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+.0];q=on(xz,'y');put('black',*tube(q+V(0,.014,0),np.linspace(.0085,.004,9),6));put('black',*tube(q+V(0,.006,0),.0045,4))
put('orange',*tube([V(.36,.262,2.16)+V(.024*math.cos(a),.024*math.sin(a),.035) for a in np.linspace(0,2*np.pi,17)],.0055,6));put('black',*tube([(.36,.262,2.10),(.36,.262,2.172)],.007,6))
put('black',*tube([(.0,1.262,-.62),(0,1.292,-.655)],[.012,.004],8));put('black',*tube([(.18,1.258,-.60),(.18,1.40,-.68)],.0022,5))
# light bar: carrier, two amber heads turned a little outwards, a green one, camera pod between them
ry=float(RO(-.12));put('black',*box(1.02,.020,.075,(0,ry+.052,-.13),.008));put('black',*box(.40,.030,.20,(0,ry+.070,-.13),.012))
for s in(1,-1):
    put('black',*outline([(-.05,-.02),(-.075,.062),(-.045,.066),(.045,.066),(.075,.062),(.05,-.02)],.03,(s*.43,ry-.010,-.13),rot=R('y',90)))
    r_=R('y',s*9);put('black',*box(.375,.022,.150,(s*.372,ry+.082,-.135),.008,r_));put('black',*box(.375,.010,.140,(s*.372,ry+.142,-.135),.004,r_))
    for i in range(3):
        o_=r_@V((i-1)*.118,0,0);put('amber.a' if s>0 else 'amber.b',*box(.112,.046,.138,V(s*.372,ry+.116,-.135)+o_,.010,r_))
put('green',*box(.105,.030,.05,(0,ry+.104,-.055),.008));put('black',*outline([(-.085,0),(-.060,.075),(.060,.075),(.085,0)],.17,(0,ry+.083,-.16)));put('black',*tube([(0,ry+.150,-.16),(0,ry+.185,-.16)],.012,8));put('black',*box(.10,.052,.085,(0,ry+.205,-.15),.012));a,b=lathe([(0,.0),(0,.017)],16,'z');put('lens',a+V(0,ry+.205,-.105),np.vstack([b,b[:,::-1]]),outward=False)
# wheel houses and what one sees below
for z,yc,r in((FA,RF,AF),(RA,RR,AR)):
    a,b=lathe([(.48,r*.98),(.90 if z>0 else .92,r*.998)],40,'x',220);t=a.copy();ang=math.radians(-20);t[:,1],t[:,2]=a[:,1]*math.cos(ang)-a[:,2]*math.sin(ang),a[:,1]*math.sin(ang)+a[:,2]*math.cos(ang)
    q=t@R('x',-90).T;q=np.c_[t[:,0],t[:,2],t[:,1]]+V(0,yc,z);put('gap',q,b,sm=80,mir=True,outward=False);put('gap',q,b[:,::-1],sm=80,mir=True,outward=False)
    put('gap',*box(.02,.74,.76,(.47,yc+.02,z)),mir=True)
# ---- wheels, outside towards +x, centre at the origin
W={}
def wheel(r,w,rr):
    Q={};sv=dict(P);P.clear();hw=w/2
    prof=[(-hw+.004,rr*.985),(-hw,rr+.012),(-hw-.003,rr+(r-rr)*.55),(-hw+.004,r-.016),(-hw+.016,r-.004),(-hw+.032,r)]+[(-hw+.032+(w-.064)*t,r+.0008*math.sin(t*math.pi)) for t in(.25,.5,.75)]+[(hw-.032,r),(hw-.016,r-.004),(hw-.004,r-.016),(hw+.003,rr+(r-rr)*.55),(hw,rr+.012),(hw-.004,rr*.985)]
    a,b=lathe(prof,72);put('tyre',a,b,sm=40)
    for t in(.27,.5,.73):a,b=lathe([(-hw+w*t-.0045,r+.0014),(-hw+w*t+.0045,r+.0014)],72);put('gap',a,b,sm=80)
    a,b=lathe([(hw-.006,rr*1.0),(hw+.0045,rr+.004),(hw+.005,rr-.006),(hw-.004,rr-.013),(hw-.05,rr-.022),(-hw+.02,rr-.030)],72);put('rim',a,np.vstack([b,b[:,::-1]]),sm=40,outward=False);a2,b2=lathe([(hw+.0052,rr+.0035),(hw+.0056,rr-.0045)],72);put('rimc',a2,np.vstack([b2,b2[:,::-1]]),sm=80,outward=False)
    # ten double spokes, thin at the rim, dished
    ns=10
    for i in range(ns):
        for s in(-1,1):
            A0=2*np.pi*i/ns;pts=[]
            for t in np.linspace(0,1,7):
                rad=.052+(rr-.020-.052)*t;an=A0+s*(.02+.118*t**1.35)*1.0;x=hw-.052+.040*t**1.6+.012*math.sin(t*math.pi);pts.append((x,rad,an,.0135-.0045*t,.020-.006*t))
            pp=[];ff=[]
            for x,rad,an,hwd,dp in pts:
                e=V(0,math.cos(an),math.sin(an));q=V(0,-math.sin(an),math.cos(an));c0=e*rad
                for u_,v_ in((-hwd,-dp),(-hwd*.80,-.0015),(-hwd*.45,0),(hwd*.45,0),(hwd*.80,-.0015),(hwd,-dp)):pp.append(c0+q*u_+V(x+v_,0,0))
            for k in range(6):
                for j in range(5):a,b=k*6+j,(k+1)*6+j;ff+=[[a,b,b+1],[a,b+1,a+1]]
            put('rim',pp,ff,sm=38,outward=False);fc=np.array(pp).reshape(7,6,3)[:,2:4]+V(.0004,0,0);put('rimc',fc.reshape(-1,3),[t for k in range(6) for t in([k*2,k*2+2,k*2+3],[k*2,k*2+3,k*2+1])],outward=False)
    a,b=lathe([(hw-.085,.085),(hw-.050,.080),(hw-.040,.062),(hw-.038,.034),(hw-.030,.030),(hw-.028,.0)],30);put('rim',a,b,sm=35)
    for i in range(5):t=2*np.pi*i/5+.31;a,b=lathe([(0,.0095),(.010,.0095),(.012,.007),(.012,0)],8);put('steel',a+V(hw-.041,.049*math.cos(t),.049*math.sin(t)),b)
    a,b=lathe([(-.012,.095),(-.012,rr*.80),(-.0135,rr*.81),(-.026,rr*.81),(-.030,rr*.80),(-.030,.095)],48);put('disc',a+V(hw-.090,0,0),b,sm=30);a,b=lathe([(0,.0),(.008,.075),(.002,.098),(-.016,.100)],30);put('rim',a+V(hw-.10,0,0),b)
    q=dict(P);P.clear();P.update(sv);return q
W['F']=wheel(RF,.265,.262);W['R']=wheel(RR,.305,.268)
def caliper(rr,x,z,yc,an):
    a,b=lathe([(-.055,rr*.60),(-.055,rr*.88),(-.035,rr*.93),(.030,rr*.93),(.050,rr*.88),(.050,rr*.60)],10,'x',62);q=a@R('x',an).T+V(x,yc,z);put('cal',q,b,sm=35,mir=True);
    for k in(0,10):
        i=[k+j*11 for j in range(6)];p6=q[i];put('cal',p6,[[0,1,2],[0,2,3],[0,3,4],[0,4,5],[0,2,1],[0,3,2],[0,4,3],[0,5,4]],mir=True,outward=False)
FX=float(side(np.array([.56]),np.array([FA]))[0])-.2-.265/2+.176;RX=float(side(np.array([.56]),np.array([RA]))[0])-.305/2-.026
FX=float(side(np.array([.56]),np.array([FA]))[0])-.265/2-.022
caliper(.262,FX+.265/2-.110,FA,RF,150);caliper(.268,RX+.305/2-.110,RA,RR,-30)
def joined(Q):
    o={}
    for m,L in Q.items():
        k=0;a,b,c=[],[],[]
        for p_,f_,n_ in L:a.append(p_);b.append(f_+k);c.append(n_);k+=len(p_)
        o[m]=(np.concatenate(a),np.concatenate(b),np.concatenate(c))
    return o
BODY=joined(P);WH={k:joined(q) for k,q in W.items()}
import pickle;pickle.dump(dict(body=BODY,wheels=WH,FX=FX,RX=RX),open('/tmp/sc/car.pkl','wb'))
A={}
def addp(m,p,f,n):A.setdefault(m,[]).append((p,f,n))
for m,(p_,f_,n_) in BODY.items():addp(m,p_,f_,n_)
for k,(x,y,z) in dict(F=(FX,RF,FA),R=(RX,RR,RA)).items():
    for m,(p_,f_,n_) in WH[k].items():
        addp(m,p_+V(x,y,z),f_,n_);addp(m,p_*[-1,1,-1]+V(-x,y,z),f_,n_*[-1,1,-1])
np.savez('/tmp/sc/car.npz',**{f'{m}:{k}':v for m,t in joined(A).items() for k,v in zip('pfn',t)})
print({m:len(v[1]) for m,v in BODY.items()},{k:sum(len(v[1]) for v in q.values()) for k,q in WH.items()},'FX',round(FX,3),'RX',round(RX,3))
