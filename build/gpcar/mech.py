# Everything mechanical: wheels, suspension, gearbox end, exhaust, cockpit, steering wheel, mirrors, shut lines and fasteners.
from body import *
FT,RT=.805,.765; FRa,RRa=.3525,.3550     # wheel centres from the middle, tyre radii (285/690-18, 355/690-18)
FC,RC=V(FT,FRa-.0025,WB),V(RT,RRa-.0035,0)
WF,WR=.280,.375; DR=.166                             # tyre widths, brake disc radius
SW_C=V(0,.572,1.800);SW_T=math.radians(20)          # steering wheel centre, lean back (in the National car's cockpit, moved by DZ in build.py)
ORG={}                                               # turning points, written into the file
import body as _b;_b.ORG=ORG
def tyre(g,R,W,wall):
    b=.2310;h=W/2;H=R-b;n=60
    pr=[(-h*.900,b),(-h*.945,b+.009),(-h*.985,b+.10*H+.012),(-h*1.035,b+.36*H),(-h*1.050,b+.56*H),(-h*1.030,R-.030),(-h*.990,R-.0165)];sh=[(-h*.945,R-.0075),(-h*.865,R-.0028),(-h*.77,R-.0012)]
    c=[(x,R-.0012+.0012*math.cos(x/(h*.77)*math.pi/2)**2) for x in np.linspace(-h*.77,h*.77,7 if K.LOD<2 else 3)]
    side=spline(pr+sh[:1],3) if K.LOD<2 else np.array(pr[::2]+sh[:1]);tr=np.array(sh[:]+c[1:-1]+[(-x,y) for x,y in sh[::-1]])
    lathe(g,'tyrew',side,n,uvw=(TILES[wall][0]/2048,(TILES[wall][1]+200)/2048,1,-200/2048),sharp=180)
    s2=side[::-1]*[-1,1];lathe(g,'tyrew',s2,n,uvw=(1,TILES[wall][1]/2048,-1,200/2048),sharp=180)
    m=Qn(n,8);v=[];q=[]
    for x,r in tr:
        for k in range(m+1):a=2*math.pi*k/m;v.append((x,r*math.cos(a),r*math.sin(a)));q.append((k/m*7,(x+h)/(2*h)))
    add(g,'tyre',v,grid(len(tr),m+1),uv=q,sharp=180)
def rim(g,W,hx,left=True):      # 18 inch: deep dish, eight straight spokes, deep machined lip
    h=W/2;o=.0635;q=lambda L:[(x,r+o) for x,r in L];pr=q([(-h,.170),(-h,.1785),(-h+.006,.1785),(-h+.010,.168),(-h+.034,.166),(-h+.052,.150),(h-.070,.150),(h-.040,.166),(h-.010,.168),(h-.006,.1785),(h,.1785),(h+.0015,.1765)]);n=68
    lathe(g,'rim',pr[:8],n,sharp=30);lathe(g,'rimlip',pr[7:]+q([(h+.0008,.1742),(h-.004,.1712)]),n,sharp=30);inn=q([(h-.004,.1712),(h-.009,.1640),(h-.040,.1420),(h-.056,.1350),(h-.066,.1370),(h-.080,.1460),(-h+.045,.1460),(-h+.030,.160),(-h,.166),(-h,.170)]);lathe(g,'rim',inn,n,sharp=40)
    N=6
    def leg(a0,a1,w0,w1,r0,r1,x0,x1,d0,d1,bow=.012):
        M=Qn(9,3);nn=10 if K.LOD<1 else 6 if K.LOD<2 else 4;v=[]
        for i in range(M):
            t=i/(M-1);r=r0+(r1-r0)*t;a=a0+(a1-a0)*t**1.6;x=x0+(x1-x0)*t**1.5-bow*math.sin(math.pi*t);w=(w0+(w1-w0)*t**.8)+.030*max(0,(t-.70)/.30)**2+.016*max(0,(.25-t)/.25)**1.5;d=d0+(d1-d0)*t;e=V(0,math.cos(a),math.sin(a));s=V(0,-math.sin(a),math.cos(a));b=w*.18
            o=[(-w/2,-d/2),(-w*.42,-d*.60),(w*.42,-d*.60),(w/2,-d/2),(w/2,d*.28),(w/2-b,d*.44),(w*.12,d*.50),(-w*.12,d*.50),(-w/2+b,d*.44),(-w/2,d*.28)] if nn==10 else [(-w/2,-d/2),(w/2,-d/2),(w/2,d*.3),(w*.3,d*.5),(-w*.3,d*.5),(-w/2,d*.3)] if nn==6 else [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]
            for p,q in o:v.append(V(x+q,0,0)+e*r+s*p)
        add(g,'rim',v,grid(M,nn,cv=True),sharp=26)
    for i in range(N):
        a=2*math.pi*i/N
        leg(a,a,.0520,.0640,.050,.2010,hx,h-.044,.034,.022,-.004)
    lathe(g,'rim',[(hx-.055,.044),(hx-.055,.064),(hx-.008,.068),(hx+.004,.062),(hx+.010,.050),(hx+.010,.036)],44,sharp=30)
    if K.LOD<2:
        lathe(g,'anoblack',[(hx+.008,.035),(hx+.012,.0365),(hx+.017,.0365),(hx+.019,.032)],40);a=np.arange(6)*math.pi/3
        plate(g,'anoblack',fillet(np.c_[np.cos(a),np.sin(a)]*.0305,.004,2),.028,lambda u,v_,q:V(hx+.031+q,u,v_),bev=.0018);lathe(g,'steel',[(hx+.045,.021),(hx+.054,.0195),(hx+.054,.012),(hx+.036,.011),(hx+.036,1e-5)],24);cyl(g,'dayglow',(hx+.050,-.026,0),(hx+.050,.026,0),.0016,8,fine=1)
        for i in range(12):a=2*math.pi*(i+.5)/12;cyl(g,'steel',(hx+.002,.0555*math.cos(a),.0555*math.sin(a)),(hx+.013,.0555*math.cos(a),.0555*math.sin(a)),.0036,10,fine=1)
        a=.94;R=rot((1,0,0),a);tube(g,'steel',[R@V(h-.012,.160+o,0),R@V(h+.008,.157+o,0)],[.0032,.0028],8,fine=1);cyl(g,'black',R@V(h+.006,.157+o,0),R@V(h+.014,.157+o,0),.0042,10,fine=1)
        for i,a in enumerate((2.2,2.24)):R=rot((1,0,0),a);box(g,'steel',R@V(h-.020,.1628+o,0),(.018,.003,.011),R,bev=.0006,fine=1)
def disc(g,x,r=DR):
    lathe(g,'disc',[(x-.012,r*.66),(x-.012,r-.001),(x-.011,r),(x-.005,r)],64,sharp=30);lathe(g,'disc',[(x+.005,r),(x+.011,r),(x+.012,r-.001),(x+.012,r*.66)],64,sharp=30)
    if K.LOD<2:
        lathe(g,'disch',[(x-.005,r),(x-.005,r-.012),(x+.005,r-.012),(x+.005,r)],48)
        for i in range(30):
            a=2*math.pi*i/30;R=rot((1,0,0),a);box(g,'disch',R@V(x,r-.006,0),(.0098,.011,.0035),R,bev=0,fine=1)
        for i in range(10):
            a=2*math.pi*i/10
            for s in(-1,1):
                P=[rot((1,0,0),a+t*.16)@V(x+s*.01225,r*(.70+.27*t),0) for t in(0,.5,1)];e=[rot((1,0,0),a+t*.16+.012)@V(x+s*.01225,r*(.70+.27*t),0) for t in(0,.5,1)];add(g,'gap',P+e,orient(P+e,grid(2,3),lambda p:V(s,0,0)),fine=1)
    lathe(g,'anoblack',[(x-.012,r*.66),(x-.010,r*.63),(x+.002,r*.61),(x+.030,r*.42),(x+.034,.040)],48,sharp=40);lathe(g,'anoblack',[(x+.034,.040),(x+.030,r*.40),(x+.012,r*.66)][::1],48,sharp=40)
    if not K.LOD:
        for i in range(10):a=2*math.pi*i/10;bolt(g,(x+.0125,r*.645*math.cos(a),r*.645*math.sin(a)),(1,0,0),.0032,.003)
def caliper(g,C,x,a,r=DR):
    n=20;w=.040;d=math.radians(33);pr=[(-w,r*.62),(-w-.002,r*.80),(-w,r*1.06),(-w*.6,r*1.13),(w*.6,r*1.13),(w,r*1.06),(w+.002,r*.80),(w,r*.62),(.016,r*.62),(.016,r*1.03),(-.016,r*1.03),(-.016,r*.62),(-w,r*.62)];M=Qn(n,4);v=[]
    for i in range(M):
        q=a-d+2*d*i/(M-1);e=math.sin(math.pi*min(1,min(i,M-1-i)/(M-1)*7+.25)/2)
        for p,s in pr[:-1]:s2=r*.62+(s-r*.62)*(.80+.20*e);v.append(C+V(x+p*(.86+.14*e),s2*math.cos(q),s2*math.sin(q)))
    m=len(pr)-1;f=grid(M,m,cv=True);
    for i,fl in((0,1),(M-1,0)):
        for A in((0,1,2,3,10,11),(3,4,9,10),(4,5,6,7,8,9)):x_=[i*m+k for k in A];f.append(x_ if fl else x_[::-1])
    add(g,'caliper',v,f,sharp=30)
    if not K.LOD:
        for s in(-1,1):
            for q in(-.26,.26):e=V(0,math.cos(a+q),math.sin(a+q));cyl(g,'caliper',C+V(x,0,0)+e*r*.84+V(s*w*.98,0,0),C+V(x,0,0)+e*r*.84+V(s*(w+.006),0,0),.0165,22);cyl(g,'steel',C+V(x,0,0)+e*r*.84+V(s*(w+.005),0,0),C+V(x,0,0)+e*r*.84+V(s*(w+.0072),0,0),.008,14)
        for q in(-.45,-.15,.15,.45):e=V(0,math.cos(a+q),math.sin(a+q));bolt(g,C+V(x+.02,0,0)+e*r*1.12,e,.0045,.005)
        e=V(0,math.cos(a),math.sin(a));q=[C+V(x+u*.018,0,0)+rot((1,0,0),a+w_*.22)@V(0,r*1.1335,0) for u in(-1,1) for w_ in(-1,1)];add(g,'gap',q,orient(q,[[0,1,3,2]],lambda p:e))
def joints(): # static points of the suspension, left side
    S=Surf(['tub']);t=lambda y,z,d=.004:(lambda p:V(p[0]-d,p[1],p[2]))(S.ray((1,y,z),(-1,0,0))[0])
    J=dict(FL=dict(c=FC,uo=V(.652,.448,2.900),lo=V(.668,.190,2.932),ui=[t(.505,3.115),t(.535,2.660)],li=[t(.292,3.115),t(.268,2.640)],po=V(.600,.222,2.918),pi=t(.560,2.905,.010),qo=V(.600,.436,2.912),qi=t(.268,2.880,.010),to=V(.655,.375,3.035),ti=t(.400,3.070,.01)),
     RL=dict(c=RC,uo=V(.606,.448,-.005),lo=V(.622,.186,.010),ui=[V(.122,.405,.200),V(.106,.392,-.250)],li=[V(.140,.175,.235),V(.110,.182,-.245)],po=V(.560,.218,.008),pi=V(.134,.462,.095),qo=V(.556,.434,.040),qi=V(.128,.212,.118),to=V(.612,.212,-.118),ti=V(.110,.200,-.292)))
    return J
def build_susp():
    J=joints()
    with both():
        for e in('FL','RL'):
            j=J[e];rear=e=='RL';C=j['c'];g=e[0]+'_'
            for k,o,i in(('uaL','uo','ui'),('laL','lo','li')):
                n=g+k;p=j[o];a,b=j[i];ax=nrm(a-b);ORG[n]=dict(kind='wishbone',inner=[a,b],outer=p);dn=V(0,.12 if k=='uaL' else .05,1)
                for q in(a,b):
                    t=nrm(q-p);aero(n,'arm',p+t*.018,q-t*.012,.064 if not rear else .054,.0135,dirc=dn);cyl(n,'steel',q-t*.050,q-t*.018,.0075,12,fine=2);rodend(n,q-t*.004,ax,.0115)
                    # bracket on the car
                    if K.LOD<2:
                        s=V(1,0,0);box('chassis','anoblack',q+V(-.012,0,0),(.020,.034,.040),bev=.004)
                aero(n,'arm',p+nrm(a-p)*.05,p+nrm(b-p)*.05,.046,.011,dirc=nrm((a+b)/2-p)) if K.LOD<2 else None
                cyl(n,'alloy',p-V(0,.011,0),p+V(0,.011,0),.0165,20,fine=2);cyl(n,'steel',p-V(0,.016,0),p+V(0,.016,0),.0075,12,fine=2)
            pull=K.V=='B';a,b=(j['po'],j['pi']) if not pull else (j['qo'],j['qi']);n=g+'prL';ORG[n]=dict(kind='rod',a=a,b=b,to='laL' if not pull else 'uaL');t=nrm(b-a);aero(n,'arm',a+t*.045,b-t*.010,.046,.0150,dirc=V(0,0,1));cyl(n,'steel',a+t*.012,a+t*.030,.008,14,fine=2);cyl(n,'anoblue',a+t*.029,a+t*.047,.0098,6,fine=2);rodend(n,a,V(0,0,1),.0125)
            if K.LOD<2:box(n,'alloy',a-V(0,.012 if not pull else -.012,0),(.026,.022,.026),bev=.004)
            a,b=j['to'],j['ti'];n=g+'trL';ORG[n]=dict(kind='rod',a=a,b=b,to='upL');t=nrm(b-a);aero(n,'arm',a+t*.035,b,.044,.0125,dirc=V(0,.1,1));cyl(n,'steel',a+t*.010,a+t*.026,.0065,12,fine=2);cyl(n,'anoblue',a+t*.024,a+t*.038,.0085,6,fine=2);rodend(n,a,V(0,1,0),.0105)
            # upright: machined block with ribs, hub, steering arm, disc brake, air duct
            u=g+'upL';ORG[u]=dict(kind='upright',c=C,uo=j['uo'],lo=j['lo'])
            U,Lw=j['uo'],j['lo'];x0=U[0]+.012
            P=fillet([(C[2]-.030,Lw[1]-.014),(C[2]+.036,Lw[1]-.014),(C[2]+.058,C[1]-.03),(C[2]+.052,C[1]+.045),(U[2]+.026,U[1]+.014),(U[2]-.026,U[1]+.014),(C[2]-.052,C[1]+.045),(C[2]-.055,C[1]-.03)],.018,4)
            plate(u,'cast',P,.034,lambda a,b,h:V(x0+.010+h,b,a),bev=.004)
            if K.LOD<2:
                cyl(u,'alloy',(x0-.030,C[1],C[2]),(x0+.045,C[1],C[2]),.036,30);lathe(u,'steel',[(x0-.032,.012),(x0-.032,.030),(x0-.028,.031)],24,at=(0,C[1],C[2]))
                box(u,'cast',(U[0]+.004,U[1],U[2]),(.034,.030,.040),bev=.004);box(u,'cast',(Lw[0]+.004,Lw[1],Lw[2]),(.034,.030,.040),bev=.004);t=j['to'];s=1 if t[2]>C[2] else -1;box(u,'cast',(t[0]+.010,t[1],(t[2]+C[2]+s*.03)/2),(.030,.020,abs(t[2]-C[2])-.0),bev=.004)
                caliper(u,C,-.034,math.radians(-88 if not rear else 82))
                # air duct: oval mouth in front of the disc, drum shell
                mx=x0-.052;R=[]
                for q in np.linspace(0,1,Qn(12,4)):
                    a=np.linspace(0,2*math.pi,Qn(18,6)+1)[:-1];z=C[2]+.150-.125*q;R.append(np.c_[mx+.046*q**1.5+np.cos(a)*(.024+.006*q),C[1]+.035-.035*q+np.sin(a)*(.050+.018*q),np.full(len(a),z)])
                R=np.array(R);n_=R.shape[1];O=lambda p:R.reshape(-1,3)[np.argmin(abs(R.reshape(-1,3)[:,2]-p[2]))//n_*n_:][:n_].mean(0)*[1,1,0]+p*[0,0,1];add(u,'carbon',R.reshape(-1,3),orient(R,grid(len(R),n_,cv=True),lambda p:p-O(p)),sharp=50);R2=R.copy();cc=R.mean(1)[:,None];R2=cc+(R-cc)*.93;add(u,'black',R2.reshape(-1,3),orient(R2,grid(len(R),n_,cv=True),lambda p:O(p)-p),sharp=50);add(u,'carbon',np.r_[R[0],R2[0]],orient(np.r_[R[0],R2[0]],grid(2,n_,cv=True),lambda p:V(0,0,1)))
                add(u,'black',np.r_[R2[-1],[R2[-1].mean(0)]],orient(np.r_[R2[-1],[R2[-1].mean(0)]],[[i,(i+1)%n_,n_] for i in range(n_)],lambda p:V(0,0,1)))
                tube(u,'braid',spline([C+V(-.070,.05,-.10 if not rear else .10),C+V(-.115,.08,-.09 if not rear else .09),C+V(-.150,.11,-.05),j['uo']+V(-.06,.012,.0)],6),.0032,7,fine=1);tube(u,'cable' if 0 else 'black',spline([C+V(-.080,-.02,.03),C+V(-.12,.03,.045),j['uo']+V(-.05,.016,.02)],6),.0025,6,fine=1)
            # tethers and lines along the upper arm
            if not K.LOD:
                a,b=j['uo'],j['ui'][1];n=g+'uaL';t=b-a
                for h,r,m in((.0105,.0036,'hose'),(.0085,.0024,'braid')):
                    s=.006 if m=='hose' else -.006;tube(n,m,[a+t*q+V(0,h,s) for q in np.linspace(.08,.98,12)],r,7)
                for q in(.2,.4,.6,.8):c=a+t*q;tube(n,'black',[c+V(0,-.0085,-.004),c+V(0,.0,.0185),c+V(0,.0135,.004),c+V(0,.0125,-.010),c+V(0,0,-.0185),c+V(0,-.0085,-.004)],.0012,5)
            w='F_whL' if not rear else 'R_whL';ORG[w]=dict(kind='wheel',c=C)
        # drive shafts
        ORG['R_dsL']=dict(kind='shaft',a=RC+V(-.115,0,0),b=V(.128,.3180,0));a,b=ORG['R_dsL']['a'],ORG['R_dsL']['b'];cyl('R_dsL','steel',a,b,.0125,16)
        if K.LOD<2:
            for p,s in((a,-1),(b,1)):lathe('R_dsL','rubber',[(s*.010,.040),(s*.022,.040),(s*.026,.034),(s*.032,.036),(s*.037,.029),(s*.044,.031),(s*.050,.023),(s*.057,.025),(s*.064,.016)][::s],24,at=p,sharp=25);lathe('R_dsL','steel',[(-.012,.030),(-.012,.043),(.012,.043),(.012,.030)],24,at=p)
    # wheels in their own axes, outside = +x; the right hand ones are the same turned round by half a turn
    tyre('F_whL',FRa,WF,'wallF');rim('F_whL',.300,.070);disc('F_whL',-.034);tyre('R_whL',RRa,WR,'wallR');rim('R_whL',.366,.072);disc('R_whL',-.034)
    return J
def build_tail():   # engine block end, gearbox, springs, two exhausts of the V6
    R=[]
    for z,w,yh,yl in((.62,.20,.44,.10),(.36,.18,.43,.105),(.24,.135,.415,.112),(.05,.122,.405,.122),(-.12,.110,.398,.135),(-.29,.098,.390,.160)):
        s,_=section(np.array([(-w,yh),(w,yh),(w,yl),(-w,yl)]),[.22]*4,Qn(4,1),Qn(4,2),closed=True);R.append(np.c_[s,np.full(len(s),z)])
    R=np.array(R);n=R.shape[1];add('chassis','cast',R.reshape(-1,3),grid(len(R),n,cv=True,flip=True)+[list(range((len(R)-1)*n,len(R)*n))],sharp=40)
    if K.LOD<2:
        for z in(.24,.04,-.13,-.28):
            w=np.interp(z,[-.29,.05,.24],[.098,.122,.135]);yb=np.interp(z,[-.29,.05,.24],[.160,.122,.112])-.004;yh=np.interp(z,[-.29,.05,.24],[.390,.405,.415])+.004;s,_=section(np.array([(-w-.004,yh),(w+.004,yh),(w+.004,yb),(-w-.004,yb)]),[.2]*4,3,4,closed=True);plate('chassis','cast',s,.012,lambda a,b,h,z=z:V(a,b,z+h),bev=.002,k=1)
            for sx in(-1,1):
                for y in(.19,.27,.35):bolt('chassis',(sx*(w-.004),y,z-.006),(0,0,-1),.0045,.005)
        with both():
            cyl('chassis','alloy',(.09,.318,0),(.130,.318,0),.054,28)
            for z in(.14,-.06,-.20):box('chassis','cast',(np.interp(z,[-.29,.05,.24],[.098,.122,.135])+.002,.26,z),(.008,.20,.010),bev=.002,fine=1)      # ribs
            a,b=V(.058,.432,.16),V(.052,.426,-.12);cyl('chassis','anoblack',a,b,.016,20);cyl('chassis','anogold',a+(b-a)*.78,a+(b-a)*1.06,.012,16);t=np.linspace(0,7*2*math.pi,Qn(84,24));tube('chassis','steel',np.c_[a[0]+(b[0]-a[0])*t/t[-1]*.8+np.cos(t)*.024,.431+np.sin(t)*.024,.14-.19*t/t[-1]],.0042,5,fine=1)
        box('chassis','alloy',(0,.430,.18),(.20,.02,.035),bev=.004)
        for s in(-1,1):tube('chassis','hose',spline([(s*.06,.39,-.02),(s*.09,.42,-.10),(s*.080,.405,-.24),(s*.04,.36,-.30)],7),.006,8,fine=1)
        tube('chassis','anoblue',spline([(.10,.33,-.16),(.13,.34,-.22),(.10,.36,-.28)],6),.007,8,fine=1)
    build_foil()
    for x,r0,y0_,ze in((0,.0520,0,-.205),(.074,.0150,-.012,-.190),(-.074,.0150,-.012,-.190)):       # the turbine's pipe in the middle, a small one from each waste gate
        P=spline([(x*.6,.42+y0_,.34),(x*.8,.445+y0_,.20),(x,.462+y0_,.06),(x,.470+y0_,-.08),(x,.474+y0_,ze)],6);n=len(P);r=np.full(n,r0);H=np.linspace(0,1,n)[:,None];tint=np.repeat(np.clip(V(1,.93,.80)*(1-H)+V(.80,.62,.95)*H*(H<.7)+V(.62,.70,1.15)*H*(H>=.7),0,2),Qn(26,5)+1,0)
        tube('chassis','exhaust',P,r,26,cap=False,tint=tint);tube('chassis','gap',P[::-1],r*.93,20,cap=False);e=P[-1];lathe('chassis','exhaust',[(-.001,r0*.93),(-.002,r0*.98),(.0,r0*1.045),(.004,r0*1.06),(.006,r0*1.01)],30,'z',e,sharp=60,tint=(.62,.66,1.05))
        if not K.LOD and not x:
            q=P[int(n*.86)];lathe('chassis','steel',[(-.008,r0*1.005),(-.008,r0*1.07),(.008,r0*1.07),(.008,r0*1.005)],28,'z',q,sharp=40);box('chassis','steel',q+V(0,r0+.006,0),(.014,.012,.014),bev=.002)
def build_foil():    # gold heat shield on the gearbox below the end of the pipe
    shell('chassis','foil',lambda u,w:(lambda x,z:V(x,.4105-.010*(z<-.05)*(-.05-z)/.24+.006*math.sin(x*71+z*23)*math.sin(z*57-x*31)+.0025*math.sin(z*160+x*95),z))(-.088+.176*w,.10-.375*u),.0016,34,18,lu=.37,lv=.17)
def build_wheel():   # steering wheel in the car's axes; ORG has centre and axis
    c=SW_C;ca,sa=math.cos(SW_T),math.sin(SW_T);X,U,N=V(1,0,0),V(0,ca,sa),V(0,sa,-ca);ORG['steer']=dict(kind='steer',c=c,axis=N);g='steer';F=lambda a,b,h:c+X*a+U*b+N*h
    P=fillet([(-.082,-.060),(-.040,-.074),(.040,-.074),(.082,-.060),(.098,-.030),(.094,.045),(.070,.072),(-.070,.072),(-.094,.045),(-.098,-.030)],[.02,.02,.02,.02,.02,.03,.02,.02,.03,.02],5);plate(g,'carbon',P,.016,F,bev=.004,k=3)
    with both():
        Q=[(.086,.074),(.118,.070),(.1365,.048),(.140,.012),(.137,-.026),(.122,-.060),(.090,-.072)];C=np.array([F(a,b,.004) for a,b in spline(Q,7)]);n=len(C);r=.0148+.0035*np.sin(np.linspace(0,1,n)*math.pi)**2;tube(g,'suede',C,r,16,sq=2.3)
        for b in(.030,.004,-.022):tube(g,'gap',[F(.1225,b-.004,.012),F(.1235,b,.017),F(.1225,b+.004,.012)],.0008,5,fine=1)
        P=fillet([(.052,-.022),(.118,-.030),(.128,.012),(.112,.040),(.052,.022)],[.004,.02,.03,.015,.004],4);plate(g,'carbon',P,.003,lambda a,b,h:F(a,b,-.030+h),bev=.0012);cyl(g,'alloy',F(.060,0,-.028),F(.060,0,-.006),.006,12,fine=2)
        P=fillet([(.060,-.050),(.100,-.056),(.104,-.040),(.060,-.034)],.004,3);plate(g,'anoblack',P,.003,lambda a,b,h:F(a,b,-.026+h),bev=.0008,fine=2)
    x=.060;q=[F(-x,-.012,.0088),F(x,-.012,.0088),F(x,.052,.0088),F(-x,.052,.0088)];uv=tile('screen',[(1,1),(0,1),(0,0),(1,0)]);add(g,'screen',q,orient(q,[[0,1,2,3]],lambda p:N),uv=uv)
    if K.LOD<2:
        a=fillet([(-.066,-.017),(.066,-.017),(.066,.057),(-.066,.057)],.004,3);b=fillet([(-.0595,-.0115),(.0595,-.0115),(.0595,.0515),(-.0595,.0515)],.001,3);n=len(a)
        if len(a)==len(b):v=[F(p[0],p[1],.0082) for p in a]+[F(p[0],p[1],.0115) for p in (a*.985)]+[F(p[0],p[1],.0115) for p in b]+[F(p[0],p[1],.0086) for p in b];add(g,'black',v,orient(v,grid(4,n,cv=True),lambda p:N),sharp=20)
        B=[(-.077,.046,'btnr'),(-.077,.022,'btny'),(-.077,-.002,'btnw'),(.077,.046,'btng'),(.077,.022,'btnb'),(.077,-.002,'btnw'),(-.052,.0635,'btnb'),(.052,.0635,'btnr'),(-.030,-.060,'btnw'),(.030,-.060,'btny')]
        for i,(a,b,m) in enumerate(B):
            lathe(g,'anoblack',[(.008,.0088),(.0125,.0088),(.0125,.0068),(.009,.0066)],22,'z',F(a,b,0),np.stack([X,U,N],1)@np.eye(3) if 1 else None,fine=1);cyl(g,m,F(a,b,.007),F(a,b,.0142),.0062,18,bev=.0012,fine=1)
            u0,v0=TILES['btn'][0]+(i%4)*128,TILES['btn'][1]+(i//4)*100;s=-1 if a<0 else 1;w=.0085;o=(a+s*-.0,b-.0125);add(g,'decal',[F(o[0]-w,o[1]-.0028,.0084),F(o[0]+w,o[1]-.0028,.0084),F(o[0]+w,o[1]+.0028,.0084),F(o[0]-w,o[1]+.0028,.0084)],[[0,1,2,3]][::1] if np.dot(np.cross(X,U),N)>0 else [[3,2,1,0]],uv=np.array([(u0+116,v0+72),(u0+12,v0+72),(u0+12,v0+28),(u0+116,v0+28)])/2048,fine=1)
        for a,b in((-.046,-.034),(0,-.036),(.046,-.034)):
            cyl(g,'anoblack',F(a,b,.007),F(a,b,.018),.0115,24,bev=.0015,fine=1);box(g,'btnw',F(a,b+.006,.0185),(.0018,.008,.0012),np.stack([X,U,N],1),bev=.0003,fine=1)
            for k in range(11):t=math.pi*(k/10*1.5-.25);d=V(math.cos(t),math.sin(t));add(g,'white',[F(a+d[0]*r_+e*d[1]*.0006,b+d[1]*r_-e*d[0]*.0006,.0084) for r_ in(.0135,.0160) for e in(-1,1)],orient([F(a+d[0]*r_+e*d[1]*.0006,b+d[1]*r_-e*d[0]*.0006,.0084) for r_ in(.0135,.0160) for e in(-1,1)],[[0,2,3,1]],lambda p:N),fine=1)
    # column, quick release, dash hoop
    cyl(g,'anored',F(0,0,-.010),F(0,0,-.040),.026,28);cyl('chassis','steel',F(0,0,-.040),F(0,-.02,-.50),.012,16)
    K.F=F
def build_cockpit(J):
    # dash bulkhead under the lip, with a hole look and switches
    P=[(-.20,.46),(-.225,.60),(-.15,.668),(.15,.668),(.225,.60),(.20,.46),(.10,.52),(-.10,.52)];plate('chassis','carbon',fillet(P,[.02,.04,.04,.04,.04,.02,.04,.04],4),.006,lambda a,b,h:V(a,b,2.055+h-(b-.5)*.25),bev=.002,fine=2)
    if K.LOD<2:
        for i,m in enumerate(('btnr','btng','btny','btnb')):x=.13-.028*i*0-i*.087;x=(-.165,-.135,.135,.165)[i];z=2.055-(.60-.5)*.25;cyl('chassis',m,(x,.60,z),(x,.60,z-.012),.008,16,fine=1);lathe('chassis','anoblack',[(-.006,.0085),(-.006,.011),(0,.011)],18,'z',(x,.60,z-.002),fine=1)
    # seat shell moulded to the driver
    zq=[(2.02,.255,.11),(1.86,.205,.12),(1.70,.125,.135),(1.58,.112,.15),(1.50,.130,.155),(1.42,.205,.165),(1.34,.300,.185),(1.26,.400,.20),(1.19,.490,.205),(1.13,.560,.20)];C=spline([(z,y,w) for z,y,w in zq],3);v=[];n=Qn(15,5)
    for i,(z,y,w) in enumerate(C):
        t=C[min(i+1,len(C)-1)]-C[max(i-1,0)];nn=nrm(V(-t[1],t[0]))*(-1);nn=nn if nn[1]>0 else -nn
        for k in range(n):s=k/(n-1)*2-1;e=abs(s)**3.0;hh=.085*e;v.append((s*w*1.18,y+nn[1]*hh,z+nn[0]*hh))
    f=orient(v,grid(len(C),n),lambda p:V(0,1,.8));add('chassis','carbonm',v,f,sharp=60);add('chassis','carbonm',np.array(v)-[0,.004,0],[x[::-1] for x in f],sharp=60)
    # head protection: a U of foam in a skin, held by pins
    L=[];S=[]
    path=[(.196,1.60),(.198,1.50),(.199,1.38),(.196,1.26),(.176,1.185),(.120,1.142),(.0,1.130)];path=np.array(path+[(-x,z) for x,z in path[::-1]][1:]);C=spline(path,4);T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];N_=np.c_[T_[:,1],-T_[:,0]];N_*=np.sign((N_*(V(0,1.42)-C)).sum(1))[:,None]
    R=[]
    for i,(p,nn) in enumerate(zip(C,N_)):
        e=min(i,len(C)-1-i)/(len(C)-1);k=min(1,e*9+.35)**.5;top=yt(p[1]+DZ)+rimlift(p[1]+DZ)+.006+.030*np.clip((1.45-p[1])/.25,0,1);hw=.034*k;w=np.array([(-hw,top-.17),(-hw,top),(hw,top),(hw,top-.17)]);w[1:3,1]-=(1-k)*.02
        s,_=section(w,[0,.30,.30,0],Qn(2,1),Qn(6,2));R.append([(p[0]+nn[0]*a,b,p[1]+nn[1]*a) for a,b in s])
    R=np.array(R);n=R.shape[1];f=grid(len(R),n);w=R.reshape(-1,3);vv=w[f[len(f)//2]]
    flip=np.dot(np.cross(vv[1]-vv[0],vv[2]-vv[0]),V(0,1,0));mid=f[(len(R)//2)*(n-1)+(n-1)//2];vv=w[mid];up=np.cross(vv[1]-vv[0],vv[2]-vv[0])[1];f=f if up>0 else [x[::-1] for x in f];f+=[list(range(n)) if up<0 else list(range(n))[::-1],[(len(R)-1)*n+i for i in range(n)][::-1 if up<0 else 1]];add('chassis','foam',w,orient(w,f,lambda p:V(0,1,0)),sharp=60)
    if not K.LOD:
        for s in(-1,1):
            for z in(1.24,1.52):cyl('chassis','anored',(s*.199,yt(z+DZ)+rimlift(z+DZ)+.002+.030*np.clip((1.45-z)/.25,0,1),z),(s*.199,yt(z+DZ)+rimlift(z+DZ)+.0095+.030*np.clip((1.45-z)/.25,0,1),z),.008,16)
        # stitched seam along the top of the foam
        for h in(-.016,.016):
            q=np.array([(p[0]+nn[0]*h,yt(p[1]+DZ)+rimlift(p[1]+DZ)+.0062+.030*np.clip((1.45-p[1])/.25,0,1),p[1]+nn[1]*h) for p,nn in zip(C[4:-4],N_[4:-4])]);tube('chassis','black',q,.0011,5)
    # pedals with cleats, footrest
    for x,h,m in((.085,.15,'alloy'),(-.02,.15,'alloy'),(-.105,.16,'alloy')):
        g='chassis';z=2.545;aero(g,'alloy',(x,.13,z+.02),(x,.13+h,z-.025),.018,.012);box(g,m,(x,.15+h,z-.035),(.062 if x>-.1 else .05,.075,.006),rot((1,0,0),.35),bev=.002)
        for i in range(3 if not K.LOD else 0):box(g,'black',(x,.128+h+i*.022,z-.0315-.008*i+.0-.004),(.05,.004,.003),rot((1,0,0),.35),bev=.0005)
    q=np.load('/home/user/game/gpcar/build/fit.npz');FIT=BVHTree.FromPolygons([Vector(p) for p in q['v']],q['i'].tolist())
    # belts: shoulder, lap, crotch, with buckle on the driver
    def strap(P,w,m,nup,g='chassis'):
        C=spline(P,10)
        for i,p in enumerate(C):                                    # lies on the driver's suit (fit.npz comes from test/fit.mjs)
            n_=nrm(nup(p));h,_,_,_=FIT.ray_cast(Vector(p+n_*.22),Vector(-n_));C[i]=np.array(h)+n_*.005 if h is not None and np.linalg.norm(np.array(h)-p)<.16 else p
        C=gaussian_filter1d(C,1.1,axis=0,mode='nearest');Tn=np.gradient(C,axis=0);v=[];uv=[];L=0
        for i,p in enumerate(C):
            t=nrm(Tn[i]);u=nrm(np.cross(t,nup(p)));o=np.cross(u,t);L+=np.linalg.norm(C[i]-C[i-1]) if i else 0
            for a,b in((-w/2,0),(-w/2+.002,.0016),(w/2-.002,.0016),(w/2,0)):v.append(p+u*a+o*b);uv.append((a/SIZE['weave'],L/SIZE['weave']))
        f=grid(len(C),4);add(g,m,v,orient(v,f,lambda p:nup(p)),uv=np.array(uv)*1,sharp=60)
    K.strap=strap
    # rolled belts lie on the seat when nobody is in; the driver's own belts are part of `belts`
    ch_=lambda p:nrm(V(0,.68,.73))
    with both():
        strap([(.085,.600,1.155),(.085,.640,1.20),(.092,.632,1.265),(.095,.560,1.365),(.080,.470,1.440),(.045,.395,1.495)],.048,'belt',ch_,'beltsL');strap([(.200,.205,1.50),(.165,.270,1.545),(.095,.330,1.560),(.035,.345,1.545)],.046,'belt',lambda p:nrm(V(.45,.75,.55)),'beltsL')
        h=FIT.ray_cast(Vector(V(.093,.522,1.406)+V(0,.68,.73)*.2),Vector(-V(0,.68,.73)))[0];box('beltsL','alloy',(np.array(h)+V(0,.0055,.006)) if h is not None else (.093,.522,1.406),(.058,.036,.006),np.stack([V(1,0,0),nrm(V(0,.73,-.68)),nrm(V(0,.68,.73))],1),bev=.002,fine=2)
    R_=np.stack([V(1,0,0),nrm(V(0,.85,-.53)),nrm(V(0,.53,.85))],1);h=FIT.ray_cast(Vector(V(0,.360,1.530)+R_[:,2]*.25),Vector(-R_[:,2]))[0];B0=(np.array(h) if h is not None else V(0,.36,1.53))-R_[:,2]*.004;cyl('beltsL','anoblack',B0,B0+R_[:,2]*.022,.030,28,bev=.003);cyl('beltsL','anored',B0+R_[:,2]*.021,B0+R_[:,2]*.026,.020,24,bev=.0015,fine=2);strap([(0,.350,1.545),(0,.270,1.640),(0,.215,1.70)],.044,'belt',lambda p:nrm(V(0,.8,.6)),'beltsL')
    # electrics on the cockpit wall, fire handle, drink line
    if not K.LOD:
        tube('chassis','black',spline([(-.262,.50,1.75),(-.268,.46,1.95),(-.22,.42,2.2)],8),.005,8);tube('chassis','hose',spline([(.262,.52,1.70),(.266,.47,1.95),(.22,.45,2.2)],8),.0045,8);box('chassis','anoblack',(-.262,.52,1.72),(.018,.06,.09),bev=.003);cyl('chassis','btnr',(-.252,.53,1.72),(-.240,.53,1.72),.010,16)
def build_extras():
    S=Surf(['tub','pod'])
    K.re={'chassis':'pod'}
    # mirrors: flat housing above the mouth of the pod, two blade stays, glass a few millimetres inside
    with both():
        c=V(.600,.760,2.120);R=[];tw=rot((0,1,0),-.10)
        for t,k in[(.066*math.sin(q),max(.02,1-math.sin(q)**2.8)**(1/2.3)) for q in np.linspace(0,1.53,Qn(15,5))]:
            s,_=section(np.array([(-.090,.026),(.092,.031),(.086,-.028),(-.086,-.025)]),[.34]*4,Qn(5,1),Qn(9,3),closed=True);R.append(np.c_[s*[k**.9,k],np.full(len(s),t)]@tw.T+c)
        R=np.array(R);n=R.shape[1];ti=R[-1].mean(0)+[0,0,.0006];R1=np.r_[R.reshape(-1,3),[ti]];Z_=len(R)*n;f=grid(len(R),n,cv=True)+[[Z_-n+i,Z_-n+(i+1)%n,Z_] for i in range(n)];O=lambda p:p-(c-V(0,0,.02));paintadd('chassis',R1,orient(R1,f,O),lambda p:'mir',sharp=1060)
        i1=(R[0]-c)*[.95,.90,1]+c;i2=i1+[0,0,.006];w=np.r_[R[0],i1,i2];add('chassis','black',w,orient(w,grid(3,n,cv=True)[:n],lambda p:V(0,0,-1))+grid(3,n,cv=True)[n:],sharp=20)
        b=np.r_[i2,[i2.mean(0)+[0,0,.0012]]];ff=[[i,(i+1)%n,n] for i in range(n)];add('chassis','glass',b,orient(b,ff,lambda p:V(0,0,-1)),sharp=90)
        p,_=S.near((.300,.670,2.150));aero('chassis','carbon',p-V(.008,0,0),c+V(-.078,-.004,.022),.030,.0060);p,_=S.near((.60,.640,1.950));aero('chassis','carbon',p-V(0,.006,0),c+V(.030,-.020,.020),.028,.0055)
        if not K.LOD:p,nn=S.near((.300,.670,2.150));bolt('chassis',p+V(.002,.018,0),nn,.003,.002);bolt('chassis',p+V(.002,-.014,.004),nn,.003,.002)
    K.re={}
    # aerials, speed probe, small forward camera
    t=lambda x,z:S.ray((x,2,z),(0,-1,0))
    if K.LOD<2:
        p,n=t(0,2.78);cyl('chassis','black',p-n*.002,p+n*.010,.013,18);tube('chassis','black',[p+n*.008,p+n*.010+V(0,.080,-.012)],[.0024,.0014],7)
        p,n=t(0,2.52);plate('chassis','black',fillet([(-.03,0),(.03,0),(.012,.030),(-.022,.034)],.006,3),.006,lambda a,b,h:p+V(h,b-.003,-a),bev=.0026)
        p,n=t(0,3.36);tube('nose','alloy',spline([p-n*.004,p+V(0,.050,.0),p+V(0,.062,.012),p+V(0,.064,.075)],5),.0034,8);cyl('nose','black',p-n*.002,p+n*.004,.010,14)
        for x in(-.030,.030):p,n=t(x,3.31);cyl('nose','black',p-n*.002,p+n*.003,.0055,12,fine=1)
        # towing eye at the front: strap loop in signal colour
        p,n=t(0,3.12);tube('chassis','dayglow',spline([(-.016,p[1]-.004,3.095),(-.015,p[1]+.016,3.108),(0,p[1]+.024,3.112),(.015,p[1]+.016,3.108),(.016,p[1]-.004,3.095)],5),.0042,8)
        # camera housings on both sides of the nose
        for s in(-1,1):
            p,nn=S.ray((s,.455,3.33),(-s,0,0));c=p+V(s*.040,0,0);R=[]
            for z,k in((.055,.05),(.050,.5),(.036,.85),(.012,1.),(-.030,.92),(-.066,.62),(-.088,.25),(-.093,.03)):q=np.linspace(0,2*math.pi,Qn(18,7)+1)[:-1];R.append(np.c_[.017*k*np.cos(q),.020*k*np.sin(q),np.full(len(q),z)]+c)
            R=np.array(R);add('nose','carbon',R.reshape(-1,3),orient(R,grid(len(R),R.shape[1],cv=True),lambda p,c=c:(p-c)*[1,1,.2]),sharp=60);aero('nose','carbon',p-V(s*.006,0,0),c-V(s*.006,0,.004),.055,.010);cyl('nose','screen',c+V(0,0,.049),c+V(0,0,.0535),.0085,16,fine=1)
    if K.LOD:return
    # ---- shut lines: two painted edges that round down into a dark gap
    def line(P,surf,d,g='chassis',w=.0045,gap=.0011,closed=False,chart=None,every=0,step=.022):
        P=np.asarray(P,float);P=np.r_[P,P[:1]] if closed else P;q=[]
        for a,b in zip(P[:-1],P[1:]):
            m=max(1,int(np.linalg.norm(b-a)/step));q+=[a+(b-a)*k/m for k in range(m)]
        if not closed:q.append(P[-1])
        o=[]
        for p in q:
            a,n=surf.ray(p,d(p) if callable(d) else d)
            if a is not None:o.append((a,n))
        if len(o)<2:return
        A=np.array([a for a,_ in o]);N=np.array([n for _,n in o]);N=gaussian_filter1d(N,1.2,axis=0,mode='wrap' if closed else 'nearest');N/=np.linalg.norm(N,axis=1)[:,None];t=np.gradient(A,axis=0) if not closed else np.roll(A,-1,0)-np.roll(A,1,0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;B=np.cross(N,t);m=len(A)
        for s in(1,-1):
            v=np.array([A+B*s*w+N*.0003,A+B*s*(gap+.0014)+N*.0007,A+B*s*gap+N*.0004]).reshape(-1,3);nn=np.array([N,N*.95-B*s*.12,N*.62-B*s*.78]).reshape(-1,3);nn/=np.linalg.norm(nn,axis=1)[:,None];f=grid(3,m,cv=closed);x=v[f[0]];f=f if np.cross(x[1]-x[0],x[2]-x[0])@N[0]>0 else [y[::-1] for y in f]
            fuv=[ch(chart or auto(v[x],N[x[0]%m]),v[x]) for x in f];add(g,'paint',v,f,fuv=fuv,nor=nn,sharp=180)
        v=np.array([A+B*gap+N*.00045,A-B*gap+N*.00045]).reshape(-1,3);f=grid(2,m,cv=closed);x=v[f[0]];f=f if np.cross(x[1]-x[0],x[2]-x[0])@N[0]>0 else [y[::-1] for y in f];add(g,'gap',v,f,nor=np.r_[N,N],sharp=180)
        if every:
            L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))]
            for l in np.arange(every*.5,L[-1],every):
                i=int(np.searchsorted(L,l));i=min(i,m-1);c=A[i]+B[i]*.014*K.side;p,n=surf.near(c);n=n if n@N[i]>0 else -n;dzus(g,p,n)
    def auto(v,n):
        c=v.mean(0);s='L' if c[0]>0 else 'R'
        if K.sf=='tub':return 'noseT' if n[1]>.72 else 'nose'+s
        return 'podT' if n[1]>.52 and abs(c[0])>PX[3](min(c[2],1.88))+.004 else 'pod'+s
    TB,PD=Surf(['tub']),Surf(['pod']);K.sf='tub';K.side=1;dn=V(0,-1,0);top=lambda P:np.asarray(P,float)[:,[0,1,1]]*[1,0,1]+[0,2,0]
    line(top(fillet([(-.088,2.50),(.088,2.50),(.066,3.03),(-.066,3.03)],.02,4)),TB,dn,closed=True,every=.16)       # hatch over the springs
    line(top(fillet([(-.045,3.46),(.045,3.46),(.040,3.62),(-.040,3.62)],.012,4)),TB,dn,'nose',closed=True)
    e_=lambda z:float(PX[3](z))
    for s in(1,-1):
        X=V(-s,0,0);K.sf='tub';K.re={}
        for y in(.33,.50):
            p,n=TB.ray((s,y,3.21),X)
            if p is not None:dzus('nose',p,n,.009)
        K.sf='pod';K.side=1;K.re={'chassis':'pod'}
        # engine cover: across the shoulder behind the head, then along the foot of the cover to the tail
        line([(s*x,2,1.145) for x in np.linspace(.118,e_(1.145)+.016,12)],PD,dn);K.side=-1
        line([(s*(e_(z)+.016),2,z) for z in np.linspace(1.145,-.43,40)],PD,dn,every=.20)
        # side pod: seam below the shoulder, joint to the front part
        K.side=1;line([(s*1.5,y,z) for y,z in((.470,1.62),(.455,1.10),(.415,.80),(.372,.55),(.318,.25),(.285,-.02),(.262,-.42))],PD,X,every=.26)
        # oval service flap with fasteners, filler cap
        line([(s*1.5,.735+.040*math.sin(a),.80+.075*math.cos(a)) for a in np.linspace(0,2*math.pi,29)[:-1]],PD,X,closed=True,every=.15)
        # stickers and small labels
        for k,y,z,h in(('scrut',.715,1.065,.032),('pads',.80,1.00,.044),('warn',.330,.36,.030)):
            wd=h*TILES[k][2]/TILES[k][3];q=[];t=[];m=7          # laid on the skin point by point, so that a round panel does not swallow it
            for b in np.linspace(-1,1,m):
                for a in np.linspace(-1,1,m):
                    p,n=PD.ray((s*1.5,y+b*h/2,z-a*s*wd/2),X);q.append(p+n*.0007 if p is not None else None);t.append(((a+1)/2,(1-b)/2))
            if all(x is not None for x in q):add('chassis','decal',q,orient(q,grid(m,m),lambda p:-X),uv=tile(k,t),sharp=90)
    K.re={}
