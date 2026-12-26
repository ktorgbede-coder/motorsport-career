# Everything mechanical: wheels, suspension, gearbox end, exhaust, cockpit, steering wheel, mirrors, shut lines and fasteners.
from body import *
FT,RT=.7875,.765; FRa,RRa=.290,.305       # wheel centres from the middle, tyre radii
RO=.0254           # an inch more rim radius than 13 inch wheels
FC,RC=V(FT,FRa-.002,ZF),V(RT,RRa-.003,ZR)
SW_C=V(0,.572,1.800);SW_T=math.radians(20)          # steering wheel centre, lean back
ORG={}                                               # turning points, written into the file
def tyre(g,R,W,wall):
    b=.166+RO;h=W/2;pr=[(-h*.94,b),(-h*.985,b+.009),(-h*1.015,b+.024),(-h*1.05,b+.044),(-h*1.040,R-.030),(-h*.990,R-.0165)];sh=[(-h*.945,R-.0085),(-h*.87,R-.0034),(-h*.79,R-.0012)];n=72
    c=[(x,R-.0012+.0012*math.cos(x/(h*.79)*math.pi/2)**2) for x in np.linspace(-h*.79,h*.79,7 if K.LOD<2 else 3)]
    side=spline(pr+sh[:1],3) if K.LOD<2 else np.array(pr[::2]+sh[:1]);tr=np.array(sh[:]+c[1:-1]+[(-x,y) for x,y in sh[::-1]])
    lathe(g,'tyrew',side,n,uvw=(TILES[wall][0]/2048,(TILES[wall][1]+200)/2048,1,-200/2048),sharp=180)
    s2=side[::-1]*[-1,1];lathe(g,'tyrew',s2,n,uvw=(1,TILES[wall][1]/2048,-1,200/2048),sharp=180)
    m=Qn(n,8);v=[];q=[]
    for x,r in tr:
        for k in range(m+1):a=2*math.pi*k/m;v.append((x,r*math.cos(a),r*math.sin(a)));q.append((k/m*6,(x+h)/(2*h)))
    f=grid(len(tr),m+1);vv=np.array(v);l=np.linalg.norm(vv[:,1:],axis=1);sl=np.gradient(np.interp(vv[:,0],tr[:,0],tr[:,1]))
    add(g,'tyre',v,f,uv=q,sharp=180)
def rim(g,W,hx,left=True):
    h=W/2;o_=RO;pr=[(-h,.170),(-h,.1785),(-h+.006,.1785),(-h+.010,.168),(-h+.032,.166),(-h+.048,.152),(h-.055,.152),(h-.034,.166),(h-.010,.168),(h-.006,.1785),(h,.1785),(h+.0015,.1765)];n=72;pr=[(a,b+o_) for a,b in pr]
    lathe(g,'rim',pr[:8],n,sharp=30);lathe(g,'rimlip',pr[7:]+[(h+.0008,.1740+o_),(h-.004,.1712+o_)],n,sharp=30);inn=[(h-.004,.1712+o_),(h-.012,.1640+o_),(h-.026,.1600+o_),(h-.046,.1480+o_),(-h+.045,.1475+o_),(-h+.030,.160+o_),(-h,.166+o_),(-h,.170+o_)];lathe(g,'rim',inn,n,sharp=40)
    # ten slim spokes; each leaves the hub as one blade and forks shortly before the rim, dished inwards
    N=10;M=Qn(8,4);nn=10 if K.LOD<1 else 4;xr=h-.0195;r0,rf,r1=.046,.112,.1665+o_
    def bar(pts):       # pts: (radius, angle, x, width, depth)
        v=[]
        for r,a,x,w,d in pts:
            e=V(0,math.cos(a),math.sin(a));s_=V(0,-math.sin(a),math.cos(a));b=w*.22
            o=[(-w/2,-d/2),(-w*.30,-d*.62),(w*.30,-d*.62),(w/2,-d/2),(w/2,d*.26),(w/2-b,d*.45),(w*.10,d*.50),(-w*.10,d*.50),(-w/2+b,d*.45),(-w/2,d*.26)] if nn==10 else [(-w/2,-d/2),(w/2,-d/2),(w*.42,d/2),(-w*.42,d/2)]
            for p_,q_ in o:v.append(V(x+q_,0,0)+e*r+s_*p_)
        add(g,'rim',v,grid(len(pts),nn,cv=True),sharp=26)
    xf=lambda r:hx+(xr-hx)*np.clip((r-r0)/(r1-r0),0,1)**1.7-.006*math.sin(math.pi*np.clip((r-r0)/(r1-r0),0,1))
    for i in range(N):
        a=2*math.pi*i/N
        if K.LOD<2:
            bar([(r,a,xf(r)-.004*max(0,(r-rf)/.014)**1.5,(.0225-.0055*math.sin(math.pi*min(1,(r-r0)/(rf-r0))*.5))*(1-.75*max(0,(r-rf)/.014)**1.4),(.027-.050*(r-r0))*(1-.55*max(0,(r-rf)/.014))) for r in [*np.linspace(r0,rf,Qn(5,2)),rf+.007,rf+.014]])
            for s in(-1,1):
                P=[]
                for t in np.linspace(0,1,M):r=rf+(r1-rf)*t;P.append((r,a+s*(.022+.148*t**1.25),xf(r),.0110+.0035*t+.014*max(0,(t-.72)/.28)**2,.0225-.007*t+.006*max(0,(t-.8)/.2)))
                bar(P)
        else:bar([(r0,a,hx,.022,.02),(rf,a,xf(rf),.018,.02),(r1,a,xr,.030,.012)])
    lathe(g,'rim',[(hx-.055,.040),(hx-.055,.060),(hx-.010,.062),(hx+.006,.0555),(hx+.012,.046),(hx+.012,.034)],44,sharp=30)
    c='anored' if 1 else 'anoblue'                      # one large nut with flats, pin through it
    if K.LOD<2:
        lathe(g,'anored',[(hx+.010,.033),(hx+.014,.0345),(hx+.018,.0345),(hx+.020,.031)],40);a=np.arange(6)*math.pi/3
        plate(g,'anored',fillet(np.c_[np.cos(a),np.sin(a)]*.0285,.004,2),.026,lambda u,v_,q:V(hx+.031+q,u,v_),bev=.0018);lathe(g,'steel',[(hx+.044,.020),(hx+.052,.0185),(hx+.052,.012),(hx+.036,.011),(hx+.036,1e-5)],24);cyl(g,'dayglow',(hx+.048,-.024,0),(hx+.048,.024,0),.0016,8,fine=1)
        for i in range(12):a=2*math.pi*(i+.5)/12;cyl(g,'steel',(hx+.004,.050*math.cos(a),.050*math.sin(a)),(hx+.014,.050*math.cos(a),.050*math.sin(a)),.0036,10,fine=1)
        a=.9;R=rot((1,0,0),a);tube(g,'steel',[R@V(h-.012,.160+RO,0),R@V(h+.010,.157+RO,0)],[.0032,.0028],8,fine=1);cyl(g,'black',R@V(h+.008,.157+RO,0),R@V(h+.016,.157+RO,0),.0042,10,fine=1)
        for i,a in enumerate((2.2,2.26)):R=rot((1,0,0),a);box(g,'steel',R@V(h-.019,.1630+RO,0),(.018,.003,.011),R,bev=.0006,fine=1)
RD=.150            # brake disc radius
def disc(g,x,r=RD):
    lathe(g,'disc',[(x-.012,r*.66),(x-.012,r-.001),(x-.011,r),(x-.005,r)],64,sharp=30);lathe(g,'disc',[(x+.005,r),(x+.011,r),(x+.012,r-.001),(x+.012,r*.66)],64,sharp=30)
    if K.LOD<2:
        lathe(g,'disch',[(x-.005,r),(x-.005,r-.012),(x+.005,r-.012),(x+.005,r)],48)
        for i in range(36):
            a=2*math.pi*i/36;R=rot((1,0,0),a);box(g,'disch',R@V(x,r-.006,0),(.0098,.011,.0035),R,bev=0,fine=1)
    lathe(g,'anoblack',[(x-.012,r*.66),(x-.010,r*.63),(x+.002,r*.61),(x+.030,r*.42),(x+.034,.040)],48,sharp=40);lathe(g,'anoblack',[(x+.034,.040),(x+.030,r*.40),(x+.012,r*.66)][::1],48,sharp=40)
    if not K.LOD:
        for i in range(10):a=2*math.pi*i/10;bolt(g,(x+.0125,r*.645*math.cos(a),r*.645*math.sin(a)),(1,0,0),.0032,.003)
def caliper(g,C,x,a,r=RD):
    n=20;w=.040;d=math.radians(35);pr=[(-w,r*.62),(-w-.002,r*.80),(-w,r*1.06),(-w*.6,r*1.13),(w*.6,r*1.13),(w,r*1.06),(w+.002,r*.80),(w,r*.62),(.016,r*.62),(.016,r*1.03),(-.016,r*1.03),(-.016,r*.62),(-w,r*.62)];M=Qn(n,4);v=[]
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
    J=dict(FL=dict(c=FC,uo=V(.672,.410,ZF-.016),lo=V(.688,.168,ZF+.012),ui=[t(.455,3.020),t(.485,2.520)],li=[t(.262,3.010),t(.225,2.490)],po=V(.618,.194,ZF+.002),pi=t(.545,2.790,.012),to=V(.672,.336,ZF+.118),ti=t(.372,2.955,.01)),
     RL=dict(c=RC,uo=V(.634,.440,ZR-.008),lo=V(.650,.172,ZR+.012),ui=[V(.130,.392,.110),V(.074,.386,-.340)],li=[V(.150,.222,.140),V(.098,.248,-.300)],po=V(.578,.204,ZR+.006),pi=V(.084,.440,-.030),to=V(.640,.214,ZR-.112),ti=V(.088,.272,-.415)))
    return J
def build_susp():
    J=joints()
    with both():
        for e in('FL','RL'):
            j=J[e];rear=e=='RL';C=j['c'];g=e[0]+'_'
            for k,o,i in(('uaL','uo','ui'),('laL','lo','li')):
                n=g+k;p=j[o];a,b=j[i];ax=nrm(a-b);ORG[n]=dict(kind='wishbone',inner=[a,b],outer=p);dn=V(0,.12 if k=='uaL' else .05,1)
                for q in(a,b):
                    t=nrm(q-p);aero(n,'arm',p+t*.018,q-t*.012,.034 if not rear else .032,.0125,dirc=dn);cyl(n,'steel',q-t*.050,q-t*.018,.0075,12,fine=2);rodend(n,q-t*.004,ax,.0115)
                    # bracket on the car
                    if K.LOD<2:
                        s=V(1,0,0);box('chassis','anoblack',q+V(-.012,0,0),(.020,.034,.040),bev=.004)
                aero(n,'arm',p+nrm(a-p)*.05,p+nrm(b-p)*.05,.030,.010,dirc=nrm((a+b)/2-p)) if K.LOD<2 else None
                cyl(n,'alloy',p-V(0,.011,0),p+V(0,.011,0),.0165,20,fine=2);cyl(n,'steel',p-V(0,.016,0),p+V(0,.016,0),.0075,12,fine=2)
            a,b=j['po'],j['pi'];n=g+'prL';ORG[n]=dict(kind='rod',a=a,b=b,to='laL');t=nrm(b-a);aero(n,'arm',a+t*.045,b-t*.010,.030,.0135,dirc=V(0,0,1));cyl(n,'steel',a+t*.012,a+t*.030,.008,14,fine=2);cyl(n,'anoblue',a+t*.029,a+t*.047,.0098,6,fine=2);rodend(n,a,V(0,0,1),.0125)
            if K.LOD<2:box(g+'laL','alloy',a-V(0,.012,0),(.026,.022,.026),bev=.004)
            a,b=j['to'],j['ti'];n=g+'trL';ORG[n]=dict(kind='rod',a=a,b=b,to='upL');t=nrm(b-a);aero(n,'arm',a+t*.035,b,.026,.0115,dirc=V(0,.1,1));cyl(n,'steel',a+t*.010,a+t*.026,.0065,12,fine=2);cyl(n,'anoblue',a+t*.024,a+t*.038,.0085,6,fine=2);rodend(n,a,V(0,1,0),.0105)
            # upright: machined block with ribs, hub, steering arm, disc brake, air duct
            u=g+'upL';ORG[u]=dict(kind='upright',c=C,uo=j['uo'],lo=j['lo'])
            U,Lw=j['uo'],j['lo'];x0=U[0]+.012
            P=fillet([(C[2]-.030,Lw[1]-.014),(C[2]+.036,Lw[1]-.014),(C[2]+.058,C[1]-.03),(C[2]+.052,C[1]+.045),(U[2]+.026,U[1]+.014),(U[2]-.026,U[1]+.014),(C[2]-.052,C[1]+.045),(C[2]-.055,C[1]-.03)],.018,4)
            plate(u,'cast',P,.034,lambda a,b,h:V(x0+.010+h,b,a),bev=.004)
            if K.LOD<2:
                cyl(u,'alloy',(x0-.030,C[1],C[2]),(x0+.045,C[1],C[2]),.036,30);lathe(u,'steel',[(x0-.032,.012),(x0-.032,.030),(x0-.028,.031)],24,at=(0,C[1],C[2]))
                box(u,'cast',(U[0]+.004,U[1],U[2]),(.034,.030,.040),bev=.004);box(u,'cast',(Lw[0]+.004,Lw[1],Lw[2]),(.034,.030,.040),bev=.004);t=j['to'];s=1 if t[2]>C[2] else -1;box(u,'cast',(t[0]+.010,t[1],(t[2]+C[2]+s*.03)/2),(.030,.020,abs(t[2]-C[2])-.0),bev=.004)
                caliper(u,C,-.032 if not rear else -.034,math.radians(-88 if not rear else 82) )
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
        ORG['R_dsL']=dict(kind='shaft',a=RC+V(-.120,0,0),b=V(.130,RC[1]+.002,ZR));a,b=ORG['R_dsL']['a'],ORG['R_dsL']['b'];cyl('R_dsL','steel',a,b,.0125,16)
        if K.LOD<2:
            for p,s in((a,-1),(b,1)):lathe('R_dsL','rubber',[(s*.010,.040),(s*.022,.040),(s*.026,.034),(s*.032,.036),(s*.037,.029),(s*.044,.031),(s*.050,.023),(s*.057,.025),(s*.064,.016)][::s],24,at=p,sharp=25);lathe('R_dsL','steel',[(-.012,.030),(-.012,.043),(.012,.043),(.012,.030)],24,at=p)
    # wheels in their own axes, outside = +x; the right hand ones are the same turned round by half a turn
    tyre('F_whL',FRa,.250,'wallF');rim('F_whL',.262,.066);disc('F_whL',-.032);tyre('R_whL',RRa,.312,'wallR');rim('R_whL',.312,.070);disc('R_whL',-.034)
    return J
def build_tail():   # gearbox, bell housing, springs, exhaust
    R=[]
    for z,w,yh,yl in((.45,.19,.40,.105),(.20,.165,.385,.110),(.10,.120,.370,.118),(-.05,.112,.366,.128),(-.20,.102,.360,.158),(-.38,.090,.348,.205)):
        s,_=section(np.array([(-w,yh),(w,yh),(w,yl),(-w,yl)]),[.22]*4,Qn(4,1),Qn(4,2),closed=True);R.append(np.c_[s,np.full(len(s),z)])
    R=np.array(R);n=R.shape[1];add('chassis','cast',R.reshape(-1,3),grid(len(R),n,cv=True,flip=True)+[list(range((len(R)-1)*n,len(R)*n))],sharp=40)
    if K.LOD<2:
        for z in(.10,-.08,-.22,-.37):
            w=np.interp(z,[-.38,-.05,.1],[.090,.112,.120]);yl=np.interp(z,[-.38,-.2,-.05,.1],[.201,.154,.124,.114]);s,_=section(np.array([(-w-.004,np.interp(z,[-.38,.1],[.352,.374])),(w+.004,np.interp(z,[-.38,.1],[.352,.374])),(w+.004,yl),(-w-.004,yl)]),[.2]*4,3,4,closed=True);plate('chassis','cast',s,.012,lambda a,b,h,z=z:V(a,b,z+h),bev=.002,k=1)
            for sx in(-1,1):
                for y in(yl+.05,.27,.32):bolt('chassis',(sx*(w-.004),y,z-.006),(0,0,-1),.0045,.005)
        with both():cyl('chassis','alloy',(.09,RC[1]+.002,ZR),(.135,RC[1]+.002,ZR),.052,28)
        for s in(-1,1):tube('chassis','hose',spline([(s*.06,.36,-.12),(s*.10,.38,-.20),(s*.085,.36,-.32),(s*.05,.345,-.40)],7),.006,8,fine=1)
        with both():tube('chassis','braid',spline([(.05,.352,-.25),(.075,.375,-.38),(.080,.36,-.47),(.060,.342,-.52)],6),.0045,8,fine=1)
    P=spline([(0,.40,.20),(0,.402,-.05),(0,.404,-.30),(0,.407,-.48),(0,.414,-.640)],5);n=len(P);r=np.full(n,.0355);H=np.linspace(0,1,n)[:,None];tint=np.repeat(np.clip(V(1,.93,.80)*(1-H)+V(.80,.62,.95)*H*(H<.7)+V(.62,.70,1.15)*H*(H>=.7),0,2),Qn(28,4)+1,0)
    tube('chassis','exhaust',P,r,28,cap=False,tint=tint);tube('chassis','gap',P[::-1],r*.93,24,cap=False);T_=nrm(P[-1]-P[-2]);lathe('chassis','exhaust',[(-.001,.0330),(-.0035,.0345),(-.003,.0362),(.0,.0372),(.012,.0372),(.014,.0356)],32,'z',P[-1],frame(-T_),sharp=60,tint=(.62,.66,1.05))
    if not K.LOD:
        for z in(-.545,):lathe('chassis','steel',[(-.006,.0356),(-.006,.0378),(.006,.0378),(.006,.0356)],32,'z',(0,.4095,z));box('chassis','steel',(0,.4095+.041,z),(.016,.010,.014),bev=.001);bolt('chassis',(.008,.4105+.041,z),(1,0,0),.003,.004)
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
        e=min(i,len(C)-1-i)/(len(C)-1);k=min(1,e*9+.35)**.5;top=yt(p[1])+rimlift(p[1])+.006+.030*np.clip((1.45-p[1])/.25,0,1);hw=.034*k;w=np.array([(-hw,top-.17),(-hw,top),(hw,top),(hw,top-.17)]);w[1:3,1]-=(1-k)*.02
        s,_=section(w,[0,.30,.30,0],Qn(2,1),Qn(6,2));R.append([(p[0]+nn[0]*a,b,p[1]+nn[1]*a) for a,b in s])
    R=np.array(R);n=R.shape[1];f=grid(len(R),n);w=R.reshape(-1,3);vv=w[f[len(f)//2]]
    flip=np.dot(np.cross(vv[1]-vv[0],vv[2]-vv[0]),V(0,1,0));mid=f[(len(R)//2)*(n-1)+(n-1)//2];vv=w[mid];up=np.cross(vv[1]-vv[0],vv[2]-vv[0])[1];f=f if up>0 else [x[::-1] for x in f];f+=[list(range(n)) if up<0 else list(range(n))[::-1],[(len(R)-1)*n+i for i in range(n)][::-1 if up<0 else 1]];add('chassis','foam',w,orient(w,f,lambda p:V(0,1,0)),sharp=60)
    if not K.LOD:
        for s in(-1,1):
            for z in(1.24,1.52):cyl('chassis','anored',(s*.199,yt(z)+rimlift(z)+.002+.030*np.clip((1.45-z)/.25,0,1),z),(s*.199,yt(z)+rimlift(z)+.0095+.030*np.clip((1.45-z)/.25,0,1),z),.008,16)
        # stitched seam along the top of the foam
        for h in(-.016,.016):
            q=np.array([(p[0]+nn[0]*h,yt(p[1])+rimlift(p[1])+.0062+.030*np.clip((1.45-p[1])/.25,0,1),p[1]+nn[1]*h) for p,nn in zip(C[4:-4],N_[4:-4])]);tube('chassis','black',q,.0011,5)
    # pedals with cleats, footrest
    for x,h,m in((.085,.15,'alloy'),(-.02,.15,'alloy'),(-.105,.16,'alloy')):
        g='chassis';z=2.545;aero(g,'alloy',(x,.13,z+.02),(x,.13+h,z-.025),.018,.012);box(g,m,(x,.15+h,z-.035),(.062 if x>-.1 else .05,.075,.006),rot((1,0,0),.35),bev=.002)
        for i in range(3 if not K.LOD else 0):box(g,'black',(x,.128+h+i*.022,z-.0315-.008*i+.0-.004),(.05,.004,.003),rot((1,0,0),.35),bev=.0005)
    q=np.load('/home/user/game/regcar/build/fit.npz');FIT=BVHTree.FromPolygons([Vector(p) for p in q['v']],q['i'].tolist())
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
    # mirrors: housing on two thin stalks, glass a few millimetres inside
    with both():
        c=V(.465,.728,1.800);R=[]
        for t,k in[(.0725*math.sin(q),max(.02,1-math.sin(q)**2.6)**(1/2.2)) for q in np.linspace(0,1.53,Qn(14,5))]:
            s,_=section(np.array([(-.094,.024),(.096,.034),(.090,-.027),(-.090,-.025)]),[.42]*4,Qn(4,1),Qn(10,3),closed=True);R.append(np.c_[s*k,np.full(len(s),t)]+c)
        R=np.array(R);n=R.shape[1];f=grid(len(R),n,cv=True);f=[x[::-1] for x in f] if np.cross(R[0][1]-R[0][0],R[1][0]-R[0][0])@(R[0][0]-c)<=0 else f;Z_=len(R)*n;ti=R[-1].mean(0)+[0,0,.0006];R1=np.r_[R.reshape(-1,3),[ti]];cp=[[Z_-n+i,Z_-n+(i+1)%n,Z_] for i in range(n)];q=R1[cp[0]];cp=cp if np.cross(q[1]-q[0],q[2]-q[0])[2]>0 else [x[::-1] for x in cp];f=f+cp;paintadd('chassis',R1,f,lambda p:'mir',sharp=60)
        i1=(R[0]-c)*[.95,.90,1]+c;i2=i1+[0,0,.006];add('chassis','black',np.r_[R[0],i1,i2],[x[::-1] for x in (f[:0])]+[q if np.cross(R[0][1]-R[0][0],R[1][0]-R[0][0])@(R[0][0]-c)<0 else q[::-1] for q in grid(3,n,cv=True)],sharp=20)
        b=np.r_[i2,[i2.mean(0)+[0,0,.0012]]];ff=[[i,(i+1)%n,n] for i in range(n)];q=b[ff[0]];ff=ff if np.cross(q[1]-q[0],q[2]-q[0])[2]<0 else [x[::-1] for x in ff];add('chassis','glass',b,ff,sharp=90)
        p,_=S.near((.300,.655,1.86));aero('chassis','carbon',p-V(.006,0,0),c+V(-.062,-.010,.026),.030,.0055);p,_=S.ray((.50,1,1.735),(0,-1,0));aero('chassis','carbon',p-V(0,.005,0),c+V(.022,-.014,.026),.030,.0055)
    # aerials, speed probe
    t=lambda x,z:S.ray((x,2,z),(0,-1,0))
    if K.LOD<2:
        p,n=t(0,2.62);cyl('chassis','black',p-n*.002,p+n*.010,.013,18);tube('chassis','black',[p+n*.008,p+n*.010+V(0,.080,-.012)],[.0024,.0014],7)
        p,n=t(0,2.42);R=frame(V(0,0,1));plate('chassis','black',fillet([(-.03,0),(.03,0),(.012,.030),(-.022,.034)],.006,3),.006,lambda a,b,h:p+V(h,b-.001,-a),bev=.0026)
        p,n=t(0,3.30);tube('nose','alloy',spline([p-n*.004,p+V(0,.050,.0),p+V(0,.062,.012),p+V(0,.064,.075)],5),.0034,8);cyl('nose','black',p-n*.002,p+n*.004,.010,14)
        # towing eye at the front: strap loop in signal colour
        p,n=t(0,3.02);tube('chassis','dayglow',spline([(-.016,yt(3.0)-.002,2.985),(-.015,yt(3.0)+.018,3.0),(0,yt(3.0)+.026,3.004),(.015,yt(3.0)+.018,3.0),(.016,yt(3.0)-.002,2.985)],5),.0042,8)
    if K.LOD<2:
        with both():          # small camera housings on the nose, bar for the front jack
            p,n=S.ray((1,.345,3.56),(-1,0,0));c=p+V(.030,.004,0);R=[]
            for z,k in((.062,.03),(.058,.45),(.046,.78),(.020,1.),(-.02,.96),(-.048,.72),(-.066,.35),(-.074,.03)):a=np.linspace(0,2*math.pi,Qn(20,7)+1)[:-1];R.append(np.c_[.0165*k*np.cos(a),.0185*k*np.sin(a),np.full(len(a),z)]+c)
            R=np.array(R);add('nose','carbon',R.reshape(-1,3),orient(R,grid(len(R),R.shape[1],cv=True),lambda q:q-V(c[0],c[1],q[2])),sharp=60);aero('nose','carbon',p-V(.006,0,0),c,.055,.012);cyl('nose','glass',c+V(0,0,.054),c+V(0,0,.0615),.0078,18,fine=1)
        # openings in the engine cover where the rear arms go in: dark slot with a rubber lip, laid on the skin
        PS=Surf(['pod'])
        def slot(p,q,c,th,up):
            t=nrm(q-p);d=nrm(up-t*np.dot(up,t));w=np.cross(t,d);n=Qn(22,8);rings=[];h0,n0=PS.ray(p,t)
            if h0 is None:return
            for k in(0,.4,.75,1.):
                r=[]
                for i in range(n if k else 1):
                    u=2*math.pi*i/n;h,nn=PS.ray(p+d*c*k*math.cos(u)+w*th*k*math.sin(u),t)
                    if h is None or np.linalg.norm(h-h0)>.09:return
                    r.append(h+nn*.0011)
                rings.append(r)
            v=[rings[0][0]]+[x for r in rings[1:] for x in r];f=[[0,1+i,1+(i+1)%n] for i in range(n)]+[[1+b*n+i for b,i in((k,j),(k,(j+1)%n),(k+1,(j+1)%n),(k+1,j))] for k in range(2) for j in range(n)]
            add('chassis','gap',v,orient(v,f,lambda x:n0),sharp=1060);e=rings[-1];tube('chassis','rubber',np.array(e+[e[0]]),.0030,6,cap=False,fine=1)
        with both():
            for k,o in list(ORG.items()):
                if k[:2]!='R_':continue
                if o['kind']=='wishbone':
                    for q in o['inner']:slot(o['outer'],q,.024,.0135,V(0,.1,1))
                elif o['kind']=='rod':slot(o['a'],o['b'],.023,.0135,V(0,.1,1))
                elif o['kind']=='shaft':slot(o['a'],o['b'],.030,.030,V(0,1,0))
        tube('chassis','steel',spline([(-.07,.235,2.985),(-.07,.196,2.99),(0,.190,2.992),(.07,.196,2.99),(.07,.235,2.985)],5),.006,10)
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
        return 'podT' if (n[1]>.70 and abs(c[0])>PX[2](min(c[2],1.7))) else 'pod'+s
    TB,PD=Surf(['tub']),Surf(['pod']);K.sf='tub';K.side=1;dn=V(0,-1,0)
    line(fillet([(-.075,2.38),(.075,2.38),(.062,2.92),(-.062,2.92)],.02,4)[:,[0,1,1]]*[1,0,1]+[0,2,0],TB,dn,closed=True,every=.16)       # hatch over the springs
    line(fillet([(-.052,3.36),(.052,3.36),(.047,3.48),(-.047,3.48)],.012,4)[:,[0,1,1]]*[1,0,1]+[0,2,0],TB,dn,'nose',closed=True)
    for s in(1,-1):
        X=V(-s,0,0);K.sf='tub'
        for z in(3.115,3.045):                                                                     # nose bolts
            for y in(.31,.50):p,n=TB.ray((s,y,z),X);dzus('nose' if z>NZ else 'chassis',p,n,.009) if p is not None else None
        line([(s*1.5,.36+.042*math.sin(a),2.70+.070*math.cos(a)) for a in np.linspace(0,2*math.pi,29)[:-1]],TB,X,closed=True,every=.14)          # hand hole at the pedals
        K.sf='pod';K.side=1
        # engine cover: front edge across the shoulder, along the pod joint to the tail; pod skin: front edge and lower edge
        line([(s*1.5,y,1.030) for y in(.965,.90,.815)],PD,X,chart='podL' if s>0 else 'podR')
        line([(s*x,2,1.030) for x in(.140,.20,.285)],PD,dn,chart='podL' if s>0 else 'podR');K.side=-1
        line([(s*(PX[5](z)+.022),2,z) for z in np.linspace(1.030,.02,14)],PD,dn,chart='podT',every=.24);K.side=1
        line([(s*1.5,PY[7](z)-.018,z) for z in np.linspace(1.030,-.34,16)],PD,X,every=.24)
        line([(s*x,2,1.030) for x in(.372,.48,.60,.66)],PD,dn);line([(s*1.5,y,1.030) for y in(.47,.40)],PD,X)
        line([(s*1.5,.738+.026*math.sin(a),.905+.058*math.cos(a)) for a in np.linspace(0,2*math.pi,29)[:-1]],PD,X,closed=True,every=.16)
        for k,y,z,h,S_u in(('scrut',.215,2.30,.040,TB),('pads',.585,2.255,.046,TB)):
            wd=h*TILES[k][2]/TILES[k][3];q=[]
            for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):
                p,n=S_u.ray((s*1.5,y+b*h/2,z-a*s*wd/2),X);q.append(p+n*.0007 if p is not None else None)
            if all(x is not None for x in q):add('chassis','decal',q,orient(q,[[0,1,2,3]],lambda p:-X),uv=tile(k,[(0,1),(1,1),(1,0),(0,0)]),sharp=90)
