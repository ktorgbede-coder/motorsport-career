# Plants of the volcano venue (Monte Sarra), laid out here with leaves, blades and bark cut out of Poly Haven scans (CC0; the parts come from dunes_plants.py): prickly pear, broom in flower, golden dry grass, a vine on its wire, wormwood, wild fennel.
# python3 volcano_plants.py <folder with the models> <folder for the results>   -> volcano_veg.webp, 4 x 2 pictures for crossed cut-outs
import sys,os
PHD,OD=sys.argv[1:3];sys.argv=[sys.argv[0],'veg',PHD,OD];exec(open(os.path.dirname(os.path.abspath(__file__))+'/dunes_plants.py').read().split("if KIND=='veg':")[0]);r=np.random.default_rng(31)
def pad(B,p,d,n,w,l,t,col):   # one joint of the prickly pear: a flat egg, thick at the foot, with rows of spine cushions
    s=np.cross(d,n);nT,nF=11,14;th=np.linspace(0,np.pi,nT);f=np.arange(nF+1)*2*np.pi/nF;tp=.62+.55*(1-np.cos(th))/2-.17*((1-np.cos(th))/2)**3
    P=p+d*(l*(1-np.cos(th))/2)[:,None,None]+s*(w/2*np.sin(th)**.8*tp)[:,None,None]*np.cos(f)[None,:,None]+n*(t/2*np.sin(th)**.6)[:,None,None]*np.sin(f)[None,:,None]
    N=nrm(s*(np.cos(f)/w)[None,:,None]+n*(np.sin(f)/t)[None,:,None]-d*(np.cos(th)/l)[:,None,None]);q=np.stack([P[:-1,:-1],P[:-1,1:],P[1:,1:],P[1:,:-1]],2).reshape(-1,4,3);k=len(q);v=np.repeat((1-np.cos(th[:-1]))/2,nF)[:,None]
    B.add(q,np.zeros((4,2)),np.array(col)*(.80+.32*v)*(1+.05*r.normal(size=(k,1))),N[:-1,:-1].reshape(-1,3),'ber')
    c=[];
    for i in range(1,7):
        for j in range(-3,4):
            a=(j+.5*(i%2))/3.4;z=i/7
            if abs(a)<.88*math.sin(math.acos(1-2*z))**.8:c.append((a,z))
    for sg in(1,-1):
        a=np.array(c);T=np.arccos(1-2*a[:,1]);ww=w/2*(.62+.55*a[:,1]-.17*a[:,1]**3);h=t/2*np.sin(T)**.6*np.sqrt(np.maximum(0,1-(a[:,0]/np.sin(T)**.8)**2));q=p+d*(l*a[:,1])[:,None]+s*(ww*a[:,0])[:,None]+n*(sg*h+sg*.002)[:,None];e=.0052;B.add(np.stack([q-s*e-d*e,q+s*e-d*e,q+s*e+d*e,q-s*e+d*e],1),np.zeros((4,2)),(.40,.36,.22),n*sg,'ber')
        for g in range(2):k=len(q);b=nrm(n*sg+r.normal(size=(k,3))*.7);L=.018+.016*r.random((k,1));x=nrm(np.cross(b,d+.01))*.0009;B.add(np.stack([q-x,q+x,q+x*.3+b*L,q-x*.3+b*L],1),np.zeros((4,2)),(.62,.58,.46),n*sg,'ber')
def egg(B,p,d,L,R0,col):tube(B,[p+d*L*t for t in(0,.12,.35,.65,.88,1)],[R0*.35,R0*.8,R0,R0*.98,R0*.75,R0*.2],8,'ber',col)
def pear(B,H,spread,n0,fruit,seed):
    global r;r=np.random.default_rng(seed);GR=[(.105,.165,.062),(.125,.185,.075),(.090,.150,.070),(.150,.190,.080)]
    def grow(p,d,n,l,lv):
        w=l*(.60+.16*r.random());old=lv==0;pad(B,p,d,n,w,l,l*(.16 if old else .085),np.array(GR[r.integers(4)])*(np.array([1.0,.80,.75]) if old else 1));s=np.cross(d,n);tip=p+d*l
        if tip[2]>H*.98 or lv>5:kids=0
        else:kids=int(r.choice([1,2,2,3,3] if lv<4 else [0,1,1,2]))
        for i,a in enumerate(r.permutation(np.linspace(-.95,.95,max(kids,1)))[:kids]):
            a=a*(1 if kids>1 else .5)+r.normal()*.12;z=.5+.5*math.cos(a);q=p+d*(l*(.5+.5*math.cos(a*1.05)))*.985+s*(w*.46*math.sin(a));d2=nrm(d*.8+s*math.sin(a)*.95+n*r.normal()*.28+np.array([0,0,.45]));n2=nrm(n+s*r.normal()*.55+d*r.normal()*.2);n2=nrm(n2-d2*(n2@d2));grow(q,d2,n2,l*(.80+.22*r.random()) if lv<2 else l*(.78+.2*r.random()),lv+1)
        if lv>=2:
            for a in np.linspace(-1.15,1.15,8):
                if r.random()<fruit*(1.6 if not kids else .5):
                    q=p+d*(l*(.5+.5*math.cos(a)))+s*(w*.47*math.sin(a));dd=nrm(d*math.cos(a)+s*math.sin(a));egg(B,q-dd*.008,dd,.062+.018*r.random(),.021,[(.52,.10,.05),(.62,.24,.05),(.38,.05,.06),(.30,.30,.08)][r.integers(4)])
    for i in range(n0):a=i*2.4+r.random();x=spread*(.15+.8*r.random());y=np.array([math.cos(a)*x,math.sin(a)*x*.5,-.03]);d=nrm(np.array([math.cos(a)*.35*x/spread,math.sin(a)*.3,1.]));f=r.normal()*.8;n=nrm(np.array([math.sin(f),-math.cos(f),.05]));n=nrm(n-d*(n@d));grow(y,d,n,.38+.08*r.random(),0)
def broom(B,H,W,n,fl,seed):   # whips like a rush, no leaves; blossom on the upper half
    global r;r=np.random.default_rng(seed);FP=[]
    for i in range(n):
        a=r.random()*6.283;q=r.random()**.6;L=H*(.62+.5*r.random())*(1-.18*q);d=[math.cos(a)*q*W*.62/H*.9+.05,math.sin(a)*q*W*.5/H,1.];P=walk([math.cos(a)*q*.16*W,math.sin(a)*q*.12*W,-.03],d,L,9,.05,[math.cos(a)*.03*q,math.sin(a)*.03*q,.015]);v=.7+.6*r.random();tube(B,P,np.linspace(.0042,.0016,len(P)),4,'ber',(.085*v,.150*v,.045*v))
        for j in range(3):
            p,d2=along(P,.35+.4*r.random());b=r.random()*6.283;Q=walk(p,d2+np.array([math.cos(b),math.sin(b),.1])*.32,L*(.25+.25*r.random()),6,.05,[0,0,.05]);tube(B,Q,np.linspace(.0026,.0012,len(Q)),3,'ber',(.10*v,.175*v,.05*v));FP+=[along(Q,.25+.75*t)[0] for t in r.random(int(16*fl))]
        FP+=[along(P,.55+.45*t)[0] for t in r.random(int(12*fl))]
    for i in range(12):a=i*2.4;P=walk([math.cos(a)*.05,math.sin(a)*.05,-.04],[math.cos(a)*.5,math.sin(a)*.4,1],H*.4,6,.15,[0,0,0]);tube(B,P,np.linspace(.014,.006,len(P)),5,'brk',(.5,.45,.4))
    p=np.array(FP);k=len(p)
    if k:
        p=p+r.normal(size=(k,3))*.012
        for g in range(2):n=nrm(r.normal(size=(k,3))+[0,-.6,.6]);s=nrm(np.cross(n,r.normal(size=(k,3))));t=np.cross(n,s);e=(.010+.007*r.random((k,1)));B.add(np.stack([p-s*e-t*e*.6,p+s*e*.7-t*e,p+s*e+t*e*.7,p-s*e*.6+t*e],1),np.zeros((4,2)),np.array([.80,.56,.025])*(.65+.5*r.random((k,1))),nrm(n+[0,0,.6]),'ber')
def vine(B,seed,ns=12,nl=44,aut=.07):   # one metre and a half of a trained row: old stem, two arms along the wire, shoots tied upright, leaves, grapes
    global r;r=np.random.default_rng(seed);tube(B,[[-.78,.02,-.05],[-.77,.0,1.75]],[.036,.030],6,'brk',(.72,.66,.60))
    for z in(.72,1.12,1.52):tube(B,[[-1.0,0,z],[0,0,z-.012],[1.0,0,z]],[.0018]*3,3,'ber',(.20,.20,.20))
    st=walk([0,0,-.05],[.12,.05,1],.78,9,.16,[0,0,.05]);tube(B,st,np.linspace(.036,.024,len(st)),8,'brk',(.55,.46,.40));pts=[]
    for sg in(-1,1):
        A=walk(st[-1],[sg,0,.10],.82,9,.10,[0,0,0]);tube(B,A,np.linspace(.020,.011,len(A)),6,'brk',(.55,.46,.40))
        for i in range(ns):
            p,_=along(A,(i+r.random())/ns);Q=walk(p,[r.normal()*.25,r.normal()*.22,1],.62+.55*r.random(),9,.09,[r.normal()*.03,r.normal()*.04,.02]);tube(B,Q,np.linspace(.0048,.002,len(Q)),4,'brk',(.60,.42,.28))
            for t in r.random(nl)**.9:q,_=along(Q,t);pts.append(q+r.normal(size=3)*[.05,.065,.03])
        for i in range(3):
            p,_=along(A,.1+.85*r.random());p=p+[0,-.05,-.04]
            for g in range(38):t=r.random();q=p+np.array([r.normal()*.026*(1.1-t),r.normal()*.026*(1.1-t),-.15*t]);egg(B,q,np.array([0,0,1.]),.015,.0080,(.022,.014,.040))
    p=np.array(pts);k=len(p);a=r.random(k)*6.283;o=np.c_[np.cos(a),np.sin(a),np.zeros(k)];v=r.random((k,1));leaves(B,p,o+[0,-.25,-.55]+r.normal(size=(k,3))*.3,nrm(o*.4+[0,-.5,.8]+r.normal(size=(k,3))*.4),.092*(.65+.7*r.random(k)),1.02,np.where(v>1-aut*.4,np.array([[.62,.16,.07]]),np.where(v>1-aut,np.array([[.85,.62,.22]]),np.array([[.40,.50,.42]])*(.62+.75*v))),'hrt',nrm(o*.5+[0,-.5,.7]+r.normal(size=(k,3))*.3))
def fennel(B,seed):
    global r;r=np.random.default_rng(seed)
    for i in range(9):
        a=r.random()*6.283;L=1.0+.65*r.random();P=walk([r.normal()*.12,r.normal()*.08,-.02],[math.cos(a)*.16+.05,math.sin(a)*.14,1],L,9,.045,[0,0,.02]);v=.8+.4*r.random();c=(.30*v,.27*v,.11*v);tube(B,P,np.linspace(.0065,.003,len(P)),5,'ber',c)
        for t in(.62,.78,.9,1.0):
            p,d=along(P,t);b=r.random()*6.283;Q=walk(p,d+np.array([math.cos(b),math.sin(b),0])*(.55 if t<1 else 0),.10+.16*(1.1-t),4,.05,[0,0,.1]);tube(B,Q,np.linspace(.0026,.0018,len(Q)),3,'ber',c);h=Q[-1]
            for g in range(16):
                b=g*2.4;R=.045+.03*r.random();q=h+np.array([math.cos(b)*R*math.sqrt(g/16),math.sin(b)*R*math.sqrt(g/16),.045]);tube(B,[h,q],[.0009,.0008],3,'ber',c)
                m=5;w=q+r.normal(size=(m,3))*[.008,.008,.003];e=.0042;B.add(np.stack([w+[-e,0,-e],w+[e,0,-e],w+[e,0,e],w+[-e,0,e]],1),np.zeros((4,2)),(.42,.36,.10),[0,-.4,.9],'ber')
A=Image.new('RGBA',(2048,1024));sc.view_settings.view_transform='Standard'
def c0(B):pear(B,1.75,.40,5,.17,41);return 2.45
def c1(B):pear(B,1.15,.55,6,.10,52);return 2.25
def c2(B):broom(B,1.45,1.5,330,1.0,3);return 1.85
def c3(B):
    for q in range(20):tuft(B,(r.random()-.5)*.80-.08,(r.random()-.5)*.35,.07,90,.32+.36*r.random(),.96,(.25,.05),1 if q%3 else 3,W=.0042)
    return 1.30
def c4(B):vine(B,5);return 1.95
def c5(B):vine(B,23,7,30,.40);return 1.95   # thinner, already turning
def c6(B):bush(B,.72,1.25,(.1,.0),'sil',(.030,.30,120),1.5,col=(1.15,1.22,1.05),stems=19);return 1.40
def c7(B):
    fennel(B,12)
    for q in range(16):tuft(B,(r.random()-.5)*.9,(r.random()-.5)*.3,.07,50,.30+.25*r.random(),.85,(.2,0),1,W=.0045)
    return 1.85
for i,f in enumerate((c0,c1,c2,c3,c4,c5,c6,c7)):
    if ONLY and str(i) not in ONLY:continue
    B=Bag();S=f(B);o,_=B.build();AOD[0]=S*.11;shade('c');A.paste(shot(f'{TMP}{i}.png',0,0,S,elev=.10),((i%4)*512,(i//4)*512));bpy.data.objects.remove(o);print('cell',i,S,flush=True)
a=np.array(A).astype(float);al=a[...,3:]/255;a[...,:3]=bleed(a,al);Image.fromarray(np.clip(a,0,255).astype('u1')).save(OD+('/volcano_veg.webp' if not ONLY else '/veg_test.webp'),quality=86,alpha_quality=80,method=6)
