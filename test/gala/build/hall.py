# The hall: walls, columns, balcony, ceiling, stage, drapes. x to the right as seen from the stage's left... metres, y up, the stage front at z=0, guests at z>0.  python3 hall.py -> ../tmp/hall.npz
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from geo import *
T='/home/user/game/test/gala/tmp/'
look('ivory',(.66,.58,.46),.55);look('ivory2',(.52,.44,.33),.6);look('gold',(.86,.60,.24),.36,1,6);look('marble',(.46,.36,.27),.16,0,1);look('velvet',(.150,.008,.016),.85,0,2);look('silk',(.10,.055,.045),.62,0,5);look('floor',(.075,.036,.018),.26,0,3);look('stage',(.010,.010,.012),.10,0,4)
look('black',(.012,.012,.013),.55);look('carpet',(.115,.006,.012),.95,0,2);look('lamp',(1,.78,.5),.5,0,7);look('steel',(.10,.10,.105),.42,1);look('dark',(.022,.017,.015),.5);look('mirror',(.55,.53,.50),.06,1,11);look('riser',(.035,.030,.028),.3,0,4);look('strip',(1,.8,.5),.5,0,7);look('ceil',(.60,.53,.43),.7);look('drape2',(.018,.020,.030),.8,0,2)
W,ZB,H=16.,35.,12.4      # half width, back wall, ceiling
BAY=5.0;Z0=2.5;NB=6      # bays of the side walls: columns at Z0+i*BAY
BY=5.1;BD=2.4;CY=10.0    # balcony floor and depth, cornice
SY=.95;PW,PH=9.6,8.3     # stage floor; opening of the stage: half width, height
def stage_edge(x):return 1.35-1.35*(np.abs(x)/9.6)**2.2
def column(M,x,z,ry,h0,h1,r,half=True):
    q=move(x,0,z,ry);a0,a1=(-pi*.0,pi) if half else(0,2*pi);seg=48
    M.box((0,h0+.20,0),(r*2.9,.40,r*2.9),'marble',T=q);b=h0+.40;M.lathe([(r*1.36,b),(r*1.40,b+.05),(r*1.36,b+.11),(r*1.18,b+.13),(r*1.16,b+.17),(r*1.24,b+.21),(r*1.20,b+.26),(r*1.04,b+.29)],'gold',28,T=q)
    ys=np.linspace(b+.29,h1-.95,14);fl=lambda th,y:1-.045*np.clip(np.cos(th*24),-.35,1)*np.clip((y-ys[0])/.15,0,1)*np.clip((ys[-1]-y)/.12,0,1);M.lathe([(r*(1.0-.12*((y-b)/(h1-b))**1.6),y) for y in ys],'marble',seg*2,mod=fl,T=q)
    c=h1-.95;rr=r*.88;M.lathe([(rr*1.0,c),(rr*1.10,c+.03),(rr*1.10,c+.06),(rr*1.0,c+.08)],'gold',24,T=q)
    lv=lambda k,f:(lambda th,y:1+f*np.clip(np.cos(th*k),0,1)**.6*np.clip((y-c-.08)/.5,0,1)**2)
    M.lathe([(rr*1.0,c+.08),(rr*1.05,c+.22),(rr*1.16,c+.34),(rr*1.34,c+.42),(rr*1.30,c+.45),(rr*1.10,c+.44)],'gold',64,mod=lv(8,.16),T=q);M.lathe([(rr*1.04,c+.36),(rr*1.10,c+.52),(rr*1.26,c+.66),(rr*1.56,c+.74),(rr*1.50,c+.78),(rr*1.15,c+.76)],'gold',64,mod=lambda th,y:lv(8,.18)(th+pi/8,y),T=q)
    M.box((0,c+.85,0),(r*3.0,.17,r*3.0),'gold',T=q)
CORN=[(0,0),(.05,0),(.05,.10),(.09,.13),(.09,.30),(.16,.34),(.22,.42),(.24,.52),(.42,.54),(.42,.66),(.50,.70),(.58,.80),(.60,.90),(.60,.95),(0,.95)]
def frame(M,x0,y0,x1,y1,T_,l='gold',w=.10): # raised moulding round a panel, in the plane z=0 of T_
    P=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)];pr=[(0,0),(.0,.03),(.03,.05),(.05,.035),(.07,.045),(w,.0)]
    for i in range(4):
        a,b=A(P[i],float),A(P[(i+1)%4],float);d=nrm(b-a);n=A([-d[1],d[0]]);L=np.linalg.norm(b-a);k=max(2,int(L/.7)+1);G=[]
        for o,h in pr:
            p0=a+d*o+n*o;p1=b-d*o+n*o;G.append([[*(p0+(p1-p0)*t),h] for t in np.linspace(0,1,k)])
        M.sheet(A(G),l,T=T_)
def arch(M,xc,w,y0,ys,T_,depth=.0,l='gold',tw=.22,seg=24): # moulded band round a round-headed opening: springs at ys
    th=np.linspace(pi,0,seg+1);r=w/2;P=[(xc-r,y) for y in np.linspace(y0,ys,8)[:-1]]+[(xc+r*math.cos(t),ys+r*math.sin(t)) for t in th]+[(xc+r,y) for y in np.linspace(ys,y0,8)[1:]];P=A(P);t=nrm(np.gradient(P,axis=0));n=np.stack([-t[:,1],t[:,0]],1);pr=[(0,-.25),(0,.02),(.02,.05),(.06,.06),(.08,.035),(.14,.035),(.16,.07),(tw,.075),(tw+.02,0)]
    M.sheet(A([[[*(p+q*o),h] for p,q in zip(P,n)] for o,h in pr]),l,T=T_)
def arched_wall(M,w,y0,y1,aw,ys,T_,l): # wall field w wide with a round-headed opening
    r=aw/2;th=np.linspace(pi,0,25);
    for sg in(1,-1):
        X=np.linspace(r,w/2,4);Y=np.linspace(y0,ys,9);M.sheet([[[sg*x,y,0] for x in X] for y in Y],l,flip=sg<0,T=T_)
    t=np.linspace(-1,1,33);top=[];ar=[]
    a=[math.atan2(1,0)]
    for u in np.linspace(0,1,25):
        th_=pi*(1-u);px,py=r*math.cos(th_),ys+r*math.sin(th_);ar.append((px,py))
        # matching point on the outer edge
        c,s=math.cos(th_),math.sin(th_);k=min((w/2)/max(abs(c),1e-6),(y1-ys)/max(s,1e-6));top.append((c*k,ys+s*k))
    G=[[[a_[0]+(b_[0]-a_[0])*q,a_[1]+(b_[1]-a_[1])*q,0] for a_,b_ in zip(ar,top)] for q in np.linspace(0,1,6)];M.sheet(G,l,T=T_)
def curtain(M,x0,x1,y0,y1,z,l='velvet',folds=None,amp=.10,T_=None,tie=0,seed=0,sway=0,nx=None,ny=26): # hung cloth with folds that differ
    r=np.random.default_rng(abs(seed)+(seed<0)*999);w=abs(x1-x0);folds=folds or max(3,int(w/.26));nx=nx or folds*8;u=np.linspace(0,1,nx+1);k=np.cumsum(r.uniform(.7,1.35,folds));k=np.r_[0,k]/k[-1];ph=np.interp(u,k,np.arange(folds+1)*2*pi);am=np.interp(u,k,r.uniform(.6,1.25,folds+1));v=np.linspace(0,1,ny+1);G=[]
    for t in v:
        y=y1+(y0-y1)*t;sq=1-tie*math.exp(-((t-.62)/.20)**2) if tie else 1;x=x0+(x1-x0)*(u*sq+(sway*(1-sq)));a=amp*am*(.55+.45*t)*(1+.12*np.sin(t*5+ph*.3));G.append(np.stack([x+.35*a*np.sin(2*ph)*.4+.02*np.sin(t*4+ph),np.full_like(u,y),z+a*np.cos(ph+.25*np.sin(t*3+k[0]))],1))
    M.sheet(G,l,flip=x1>x0,T=T_)
def swag(M,x0,x1,y,drop,z,l='velvet',T_=None,n=9):
    u=np.linspace(-1,1,37);G=[]
    for i in range(n*4+1):
        t=i/(n*4);f=(t**.9);d=drop*f;yy=y-d*(1-u**2*.96)-.05*t;zz=z+.10*np.cos(t*n*2*pi)*(1-abs(u)**3)+.05+.12*np.sin(t*pi);G.append(np.stack([(x0+x1)/2+u*(x1-x0)/2,yy,np.full_like(u,0)+zz],1))
    M.sheet(G,l,flip=False,T=T_)
def build():
    M=Mesh()
    # floor of the hall, stage body
    X=np.linspace(-W,W,65);Z=np.linspace(-.5,ZB,73);M.sheet([[[x,0,z] for x in X] for z in Z],'floor',flip=True)
    xs=np.linspace(-PW-1.2,PW+1.2,45);e=np.where(np.abs(xs)<9.6,stage_edge(xs),0)
    M.sheet([[[x,SY,-9.4+(ze+9.4)*t] for x,ze in zip(xs,e)] for t in np.linspace(0,1,24)],'stage',flip=True)
    # stage front: riser with a lit strip and a gold nosing; steps in the middle
    path=[(x,z) for x,z in zip(xs,e)];M.sweep([(0,0),(0,SY-.10)],path[::-1],'riser');M.sweep([(0,SY-.10),(.045,SY-.10),(.045,SY-.02),(.03,SY+.0),(0,SY+.001)],path[::-1],'gold');M.sweep([(.012,SY-.135),(.012,SY-.105)],path[::-1],'strip')
    R=5
    for i in range(R-1):
        h=SY*(R-1-i)/R;d=.36*(i+1);xx=np.linspace(-2.9-d*.55,2.9+d*.55,33);zz=stage_edge(xx*0)+d-.55*(np.abs(xx)/(2.9+d*.55))**5*d*.9;pt=[(x,z) for x,z in zip(xx,zz)];pt=[(xx[0],0.3)]+pt+[(xx[-1],0.3)]
        M.sheet([[[x,h,.3+(z-.3)*t] for x,z in pt[1:-1]] for t in np.linspace(0,1,5)],'stage',flip=True);M.sweep([(0,h-SY/R),(0,h-.035)],pt[::-1],'riser');M.sweep([(0,h-.035),(.012,h-.03),(.012,h-.004),(0,h+.0005)],pt[::-1],'gold');M.sweep([(.004,h-.06),(.004,h-.042)],pt[::-1],'strip')
    # back of the stage: black box and floor to the sides
    M.box((0,5.2,-9.5),(24,10.4,.2),'black',1.2);
    for s in(1,-1):M.box((s*11.6,5.2,-4.6),(.2,10.4,9.4),'black',1.2)
    M.box((0,10.4,-4.6),(24,.2,9.4),'black',1.2)
    # drapes on the stage: dark ones round the screen, legs at the sides
    for s in(1,-1):
        curtain(M,s*8.05,s*11.2,SY,9.0,-7.0,'velvet',14,.13,seed=5+s);curtain(M,s*8.9,s*11.4,SY,9.0,-3.6,'velvet',10,.14,seed=9+s)
    curtain(M,-9.4,9.4,7.75,9.6,-6.3,'velvet',50,.10,seed=3,ny=8)
    # front curtain drawn to the sides and its swags
    for s in(1,-1):curtain(M,s*7.9,s*(PW+.3),SY,PH+.6,-.95,'velvet',11,.13,seed=21+s,tie=.45,sway=1,ny=34)
    for i in range(5):swag(M,-PW+i*2*PW/5-.12,-PW+(i+1)*2*PW/5+.12,PH+.35,1.05,-.72)
    # wall round the stage: ivory with a gold frame
    q=move(0,0,-.45)
    for s in(1,-1):
        Xs=np.linspace(PW+.25,W,10);Ys=np.linspace(0,CY,22);M.sheet([[[s*x,y,0] for x in Xs] for y in Ys],'ivory',flip=s<0,T=q);frame(M,*sorted([s*(PW+1.75),s*(W-.75)])[:1],1.5,sorted([s*(PW+1.75),s*(W-.75)])[1],4.4,q);frame(M,sorted([s*(PW+1.75),s*(W-.75)])[0],5.5,sorted([s*(PW+1.75),s*(W-.75)])[1],9.2,q)
        column(M,s*(PW+1.0),-.40,0,0,CY,.42)
    M.sheet([[[x,y,0] for x in np.linspace(-PW-.3,PW+.3,33)] for y in np.linspace(PH+.45,CY,5)],'ivory',T=q)
    pr=[(0,-.4),(0,.0),(.05,.10),(.10,.14),(.16,.10),(.22,.16),(.30,.20),(.36,.12),(.44,.0)];pts=[(-PW,y) for y in np.linspace(0,PH-1.2,14)]+[(-PW+1.2-1.2*math.cos(a),PH-1.2+1.2*math.sin(a)) for a in np.linspace(0,pi/2,9)[1:]]+[(x,PH) for x in np.linspace(-PW+1.2,PW-1.2,26)[1:-1]]+[(PW-1.2+1.2*math.sin(a),PH-1.2+1.2*math.cos(a)) for a in np.linspace(0,pi/2,9)]+[(PW,y) for y in np.linspace(PH-1.2,0,14)[1:]]
    p=A(pts);t=nrm(np.gradient(p,axis=0));n=np.stack([-t[:,1],t[:,0]],1);M.sheet([[[*(a+b*o),h] for a,b in zip(p,n)] for o,h in pr],'gold',T=q)
    # cartouche over the stage
    M.ball((0,PH+.95,-.30),.55,'gold',28,14,(1.15,1.0,.30));M.ball((0,PH+.95,-.16),.40,'velvet',28,12,(1.15,1.0,.18))
    for s in(1,-1):
        for i in range(9):M.ball((s*(.72+i*.21),PH+.78+.18*math.sin(i*.8),-.36),.155-.011*i,'gold',12,7,(1.5,.65,.55))
    # side walls: columns, arches with mirrors below, boxes above the balcony
    for s in(1,-1):
        for i in range(NB+1):
            z=Z0+i*BAY;q=move(s*(W-.12),0,z,-s*pi/2);column(M,s*(W-.12),z,-s*pi/2,0,BY-.45,.34);column(M,s*(W-.12),z,-s*pi/2,BY,CY,.30)
        for i in range(-1,NB+1):
            zc=Z0+(i+.5)*BAY;w=BAY
            if i<0:zc=(Z0-.45)/2;w=Z0+.45
            if i==NB:zc=(Z0+NB*BAY+ZB)/2;w=ZB-Z0-NB*BAY
            q=move(s*W,0,zc,-s*pi/2)
            if w>4:
                aw=2.7;arched_wall(M,w,0,BY-.4,aw,2.75,q,'ivory');arch(M,0,aw,0,2.75,q);arched_wall(M,w,BY,CY,aw,7.6,q,'ivory');arch(M,0,aw,BY,7.6,q)
                b=move(s*(W+.24),0,zc,-s*pi/2);M.sheet([[[x,y,0] for x in np.linspace(-1.36,1.36,7)] for y in np.linspace(0,4.15,9)],'mirror' if i%2 else 'silk',T=b);M.sheet([[[x,y,-.9] for x in np.linspace(-1.36,1.36,7)] for y in np.linspace(BY,9.0,9)],'silk',T=b)
                for k in(1,-1):curtain(M,k*1.35,k*.62,.0,4.0,.10,'velvet',4,.055,T_=b,tie=.5,sway=1,seed=i*3+k+s*50,ny=22);curtain(M,k*1.35,k*.55,BY,8.9,-.1,'velvet',4,.055,T_=b,tie=.5,sway=1,seed=i*5+k+s*70,ny=22)
                swag(M,-1.30,1.30,8.75,.55,-.05,T_=b,n=4)
                for sx_ in(1,-1):frame(M,sx_*1.95-.36 if sx_>0 else -2.31,.6,2.31 if sx_>0 else -1.95+.36,4.2,q,w=.07)
            else:M.sheet([[[x,y,0] for x in np.linspace(-w/2,w/2,5)] for y in np.linspace(0,CY,22)],'ivory',T=q)
        # wall lamps on the columns
        for i in range(NB+1):
            z=Z0+i*BAY;x=s*(W-.62)
            for y0 in(2.5,):
                M.tube([(s*(W-.44),y0-.1,z),(x+s*.02,y0-.16,z),(x-s*.05,y0-.02,z)],.022,'gold',8);
                for k in(-1,1):M.tube([(x,y0-.15,z),(x-s*.04,y0-.14,z+k*.12),(x-s*.05,y0-.02,z+k*.19)],.014,'gold',6);M.lathe([(.035,0),(.055,.02),(.05,.035)],'gold',12,T=move(x-s*.05,y0-.02,z+k*.19));M.lathe([(.03,.03),(.045,.10),(.035,.17),(.0,.185)],'lamp',12,T=move(x-s*.05,y0-.02,z+k*.19))
    # back wall
    q=move(0,0,ZB,pi)
    M.sheet([[[x,y,0] for x in np.linspace(-W,W,45)] for y in np.linspace(0,CY,20)],'ivory',T=q)
    for i in range(6):frame(M,-14.6+i*5.0,.7,-10.6+i*5.0,4.2,q);frame(M,-14.6+i*5.0,5.9,-10.6+i*5.0,9.2,q)
    # balcony: slab, front with panels, rail; runs along both sides and the back
    zf=1.2;xi=W-BD;zi=ZB-BD;inner=[(-xi,zf)]+[(-xi,z) for z in np.linspace(zf,zi-1.5,30)[1:]]+[(-xi+1.5-1.5*math.cos(a),zi-1.5+1.5*math.sin(a)) for a in np.linspace(0,pi/2,9)[1:]]+[(x,zi) for x in np.linspace(-xi+1.5,xi-1.5,26)[1:-1]]+[(xi-1.5+1.5*math.sin(a),zi-1.5+1.5*math.cos(a)) for a in np.linspace(0,pi/2,9)]+[(xi,z) for z in np.linspace(zi-1.5,zf,30)[1:]]
    outer=[(-W,zf)]+[(-W,p[1]) for p in inner[1:30]]+[(-W,ZB)]*8+[(p[0],ZB) for p in inner[38:62]]+[(W,ZB)]*9+[(W,p[1]) for p in inner[-29:]];assert len(outer)==len(inner),(len(outer),len(inner))
    for y,l,f in((BY,'carpet',1),(BY-.42,'ceil',0)):M.sheet([[[a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t] for a,b in zip(inner,outer)] for t in np.linspace(0,1,6)],l,flip=bool(f))
    fr=[(0,-.42),(.05,-.42),(.10,-.34),(.18,-.30),(.20,-.18),(.10,-.12),(.06,-.05),(.06,.12),(.10,.14),(.10,.72),(.06,.74),(.12,.80),(.18,.86),(.18,.92),(.0,.93),(-.12,.93),(-.12,.0)]
    M.sweep([(a,b+BY) for a,b in fr[:6]],inner[::-1],'gold');M.sweep([(a,b+BY) for a,b in fr[5:11]],inner[::-1],'ivory');M.sweep([(a,b+BY) for a,b in fr[10:15]],inner[::-1],'gold');M.sweep([(a,b+BY) for a,b in fr[14:]],inner[::-1],'velvet')
    # swags of gold on the balcony front
    P=A(inner);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];tot=L[-1];n=int(tot/1.25)
    at=lambda s_:(np.interp(s_,L,P[:,0]),np.interp(s_,L,P[:,1]))
    for i in range(n):
        s0=(i+.5)*tot/n;x,z=at(s0);x1,z1=at(s0+.05);x0,z0=at(s0-.05);ry=math.atan2(-(z1-z0),x1-x0);T_=move(x,BY,z,ry);
        G=[[u*.42,.56-.26*(1-u*u),-.115] for u in np.linspace(-1,1,13)];M.tube(G,[.018+.026*(1-u*u) for u in np.linspace(-1,1,13)],'gold',7,T=T_);M.ball((.56,.55,-.11),.055,'gold',10,6,(1,1,.5),T=T_)
        if i%2==0: # small lamps under the balcony front
            M.lathe([(.05,-.47),(.075,-.52),(.07,-.60),(.0,-.63)],'lamp',12,T=T_@move(0,0,.55))
    # cornice, cove, coffered ceiling
    c=[(-W,-.45),(-W,ZB),(W,ZB),(W,-.45)];g=[];
    for a,b in zip(c,c[1:]+c[:1]):
        k=int(max(abs(a[0]-b[0]),abs(a[1]-b[1]))/.9);g+=[(a[0]+(b[0]-a[0])*t/k,a[1]+(b[1]-a[1])*t/k) for t in range(k)]
    M.sweep([(a,b+CY) for a,b in CORN],g,'gold',closed=True);M.sweep([(.05+1.45*(1-math.cos(a)),CY+.95+1.45*math.sin(a)) for a in np.linspace(0,pi/2,9)],g,'ceil',closed=True);M.sweep([(1.45,H-.10),(1.52,H-.16),(1.62,H-.10),(1.70,H-.04),(1.70,H)],g,'gold',closed=True)
    x0,x1,z0,z1=-W+1.5,W-1.5,1.05,ZB-1.5;nx,nz=7,8;dx,dz=(x1-x0)/nx,(z1-z0)/nz
    for i in range(nx):
        for j in range(nz):
            cx,cz=x0+(i+.5)*dx,z0+(j+.5)*dz;b=.32;hx,hz=dx/2,dz/2
            def ring(o,h,o2,h2,l):
                for ax in range(4):
                    c0=[(-1,-1),(1,-1),(1,1),(-1,1)];a,e_=c0[ax],c0[(ax+1)%4];G=[[(cx+(a[0]+(e_[0]-a[0])*t)*(hx-oo),H+hh,cz+(a[1]+(e_[1]-a[1])*t)*(hz-oo)) for t in np.linspace(0,1,8)] for oo,hh in((o,h),(o2,h2))];M.sheet(G,l,flip=False)
            ring(0,0,b,0,'ceil');ring(b,0,b,.10,'gold');ring(b,.10,b+.10,.10,'gold');ring(b+.10,.10,b+.16,.34,'ceil');ring(b+.16,.34,b+.30,.34,'gold')
            r=hx-b-.30;r2=hz-b-.30;M.sheet([[[cx+u*r,H+.42,cz+v*r2] for u in np.linspace(-1,1,6)] for v in np.linspace(-1,1,6)],'velvet' if False else 'ivory2')
            M.lathe([(.0,.27),(.10,.28),(.16,.33),(.30,.36),(.34,.42)],'gold',32,mod=lambda th,y:1+.12*np.cos(th*8),T=move(cx,H,cz))
    # lighting truss over the first tables and over the stage front
    for z,y,w in((2.6,8.55,8.6),(-2.4,8.75,8.4),(9.0,9.3,8.0)):
        for a,b in((-.16,-.16),(.16,-.16),(-.16,.16),(.16,.16)):M.tube([(x,y+b,z+a) for x in(-w,0,w)],.026,'steel',6)
        for i in range(int(w*2/.4)):
            x=-w+i*.4;f=1 if i%2 else -1
            for a in(-.16,.16):M.tube([(x,y-.16*f,z+a),(x+.4,y+.16*f,z+a)],.011,'steel',4);M.tube([(x,y+a,z-.16*f),(x+.4,y+a,z+.16*f)],.011,'steel',4)
        for x in(-w*.8,0,w*.8):M.tube([(x,y+.16,z),(x,H+.1 if z>0 else 10.3,z)],.008,'steel',4)
    # frame of the screen
    M.box((0,4.45,-7.42),(15.5,6.3,.3),'black',2);
    return face_views(M.done(),A([(0,2,20),(9,1.7,12),(-9,1.7,12),(9,1.7,28),(-9,1.7,28),(0,7,18),(8,9,10),(-8,9,10),(8,9,28),(-8,9,28),(0,2.2,-3),(6,2,-3.5),(-6,2,-3.5),(0,.3,4),(14.6,7,8),(-14.6,7,8),(14.6,7,22),(-14.6,7,22),(0,11.5,16),(14.6,2.5,15),(-14.6,2.5,15),(0,7,34.4)]))
if __name__=='__main__':
    m=build();np.savez(T+'hall.npz',**m,look=A([[*c,r,me,k] for _,c,r,me,k in LOOK.values()]),names=list(LOOK));print(len(m['v']),'points',len(m['f']),'triangles');l=m['l'];f=m['f']
    for n,(i,*_) in LOOK.items():print(n,(l[f[:,0]]==i).sum())
