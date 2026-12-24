E=V(-.335,.145,.395);ZY=lambda C,x0,x1,g,bev,tint=None,seg=3,n=26:(lambda H:plate(g,H,abs(x1-x0),YZ,(E[0]+(x0+x1)/2,0,0),bev=bev,seg=seg,tint=tint))(hull(C,n))
CASE=[(.395,.145,.064),(.305,.139,.058),(.246,.135,.042),(.275,.112,.034),(.375,.108,.028)];big=lambda q:[(a,b,r+q) for a,b,r in CASE]
ZY(CASE,.004,.060,'cast',.010);ZY(CASE,-.060,-.004,'cast',.010);ZY(big(.0045),-.0045,.0045,'cast',.0012,tint=1.12,seg=2)
H=hull(big(-.001),40);sH=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[H,H[:1]],axis=0),axis=1))]
for q in np.arange(9)/9*sH[-1]+.02:                                                                                    # bosses and screws round the joint of the cases
    z=np.interp(q%sH[-1],sH,np.r_[H[:,0],H[0,0]]);y=np.interp(q%sH[-1],sH,np.r_[H[:,1],H[0,1]]);rev('cast',[(-.020,.0),(-.020,.0072),(-.018,.0082),(.022,.0082),(.024,.0072),(.024,0)],(E[0],y,z),LEFT,14);bolt((E[0]+.024,y,z),LEFT,.0034);bolt((E[0]-.020,y,z),-LEFT,.0030,nut=True)
for k in range(4):plate('cast',[(.245+.017*k,.180-.004*k),(.249+.017*k,.180-.004*k),(.262+.013*k,.110),(.258+.013*k,.110)],.006,YZ,(E[0]+.062,0,0),bev=.0012,fine=True)
# clutch side cover: machined face, screws, clutch dome with its actuating arm, raised name
CL_=[(.398,.147,.047),(.305,.139,.062),(.262,.132,.045)];ZY(CL_,-.0795,-.0605,'dark',.004,seg=3);H=hull([(a,b,r-.006) for a,b,r in CL_],40);sH=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[H,H[:1]],axis=0),axis=1))]
for q in np.arange(10)/10*sH[-1]:bolt((E[0]-.0795,np.interp(q,sH,np.r_[H[:,1],H[0,1]]),np.interp(q,sH,np.r_[H[:,0],H[0,0]])),-LEFT,.0030)
ZY([(.305,.139,.0505)],-.094,-.0795,'dark',.0055,tint=1.25,n=44);rev('ano',[(.0,.034),(.0018,.0335),(.0018,.030),(.0004,.0295),(.0004,0)],(E[0]-.094,.139,.305),-LEFT,40)
for k in range(8):a=k*math.pi/4+.2;box('dark',(E[0]-.0815,.139+.0545*math.sin(a)*1.0,.305+.0545*math.cos(a)),(.004,.003,.012),.0008,R('x',-math.degrees(a)),1,tint=1.2,fine=True)
text('white','ORVANO',.0145,(E[0]-.0935,.139,.305),(0,0,1) if False else (0,0,-1),UP,.0007) if False else None
decal('kr',(E[0]-.0800,.150,.398),(0,0,1),UP,.052,.0173);text('alloy','KR125',.0135,(E[0]-.0946+.0008,.139,.305),(0,0,1),UP,.0009)
rev('zinc',[(0,.010),(.006,.010),(.007,.009),(.007,0)],(E[0]-.0795,.176,.262),-LEFT,6);rev('ano',[(0,.0095),(.008,.0095),(.0095,.008),(.0095,0)],(E[0]-.0795,.108,.352),-LEFT,16)
# clutch arm on top of the cover, cable coming from the steering wheel
rev('zinc',[(0,.007),(.012,.007),(.012,0)],(E[0]-.070,.200,.292),UP,16);plate('zinc',hull([(0,0,.009),(.045,0,.0055)],12),.004,np.stack([nrm(V(-.3,0,1)),LEFT,UP],1),(E[0]-.070,.2125,.292),bev=.0008);bolt((E[0]-.070,.2145,.292),UP,.003)
tube('cable',[(E[0]-.083,.2145,.335),(E[0]-.090,.214,.37),(E[0]-.095,.20,.47),(-.35,.10,.60),(-.20,.09,.74),(-.06,.17,.80),CK+wu*-.02+wv*.01,SW-SA*.10-wv*.045+wu*.01],.0031,8,7);rev('zinc',[(0,.0042),(.020,.0042),(.020,.003),(.03,.003),(.03,0)],(E[0]-.0835,.2145,.337),(-.1,0,1),8)
# ignition on the inside, dark cover with its lead
rev('magnesium',[(0,.049),(.014,.049),(.019,.045),(.0195,.030),(.022,.027),(.022,0)],(E[0]+.060,.145,.395),LEFT,40);decal('pulsar',(E[0]+.0825,.145,.395),(0,0,-1),UP,.042,.0126)
for k in range(4):a=k*math.pi/2+.6;bolt((E[0]+.0792,.145+.0405*math.sin(a),.395+.0405*math.cos(a)),LEFT,.0026)
# engine mount on the two tubes
box('magnesium',(-.292,.0755,.335),(.110,.011,.165),.003)
for z in(.27,.40):
    for x in(-.3285,-.2395):box('magnesium',(x,.052,z),(.040,.026,.022),.004,seg=2);[bolt((x+q,.0385,z),(0,-1,0),.0036) for q in(-.0125,.0125)]
    for x in(-.31,-.265):bolt((x,.081,z+.022),UP,.004)
# barrel, leaning forward
ML=R('x',9);W=lambda x,y,z:E+ML@V(x,y,z);DU,DF_,DX_=ML@UP,ML@FWD,LEFT
def se(w,d,y,n=32,p=3.6,ox=0,oz=0):
    t=2*np.pi*np.arange(n if not LOD else 16)/(n if not LOD else 16);c,s=np.cos(t),np.sin(t);return [W(ox+w/2*np.sign(a)*abs(a)**(2/p),y,oz+d/2*np.sign(b)*abs(b)**(2/p)) for a,b in zip(c,s)]
S=[(.100,.108,.062),(.104,.112,.0635),(.104,.112,.0705),(.100,.108,.072),(.086,.092,.0735),(.086,.092,.080),(.094,.102,.086),(.101,.110,.096),(.103,.113,.110),(.101,.110,.124),(.094,.100,.132),(.090,.094,.1355),(.094,.098,.137),(.098,.102,.1385),(.098,.102,.1465),(.096,.100,.148)]
loft('cast',[se(a,b,y) for a,b,y in S],sharp=45)
for sx in S2:                                                                                                         # transfer passages standing out of the casting, studs, side plugs
    for sz in S2:bolt(W(sx*.043,.0725,sz*.046),DU,.0040,nut=True)
    v,f=bevelled(np.array([(x,y,z) for x in(-.5,.5) for y in(-.5,.5) for z in(-.5,.5)])*[.014,.046,.060],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],.0065,3);add('cast',np.array([W(*(q+[sx*.052,.106,0])) for q in v]),f)
    rev('zinc',[(0,.0075),(.004,.0075),(.005,.0065),(.005,0)],W(sx*.059,.110,.0),(sx,0,0),6,fine=True)
text('cast','125',.020,W(-.0592,.106,-.0),(0,0,1),DU,.0010,tint=1.25)
# head: turned from solid, coloured, with sealing ring, cap nuts and the plug
rev('gold',[(.0,.0),(.0,.0515),(.0015,.053),(.010,.053),(.0115,.0515),(.0118,.047),(.0165,.0455),(.0205,.041),(.0225,.034),(.0226,.017),(.017,.014),(.017,0)],W(0,.148,0),DU,64);rev('black',[(-.0008,.050),(-.0008,.0516),(.0006,.0516),(.0006,.050)],W(0,.148,0),DU,40,fine=True)
for k in range(6):a=k*math.pi/3+.26;p=W(.0435*math.cos(a),.1595,.0435*math.sin(a));rev('steel',[(0,.0088),(.0015,.0088),(.0015,.0070),(.0085,.0070),(.011,.0052),(.0125,.0025),(.0125,0)],p,DU,6 if False else 12,fine=True);rev('steel',[(.0015,.0074),(.0070,.0074),(.0078,.0066)],p,DU,6)
for k in range(3):a=k*2.094+.8;rev('dark',[(0,.0035),(.0004,.0035),(.0004,0)],W(.038*math.cos(a+.26),.1700,.038*math.sin(a+.26)),DU,10,fine=True)
rev('steel',[(.0,.0125),(.0015,.0125),(.0015,.0100),(.010,.0100),(.011,.009),(.011,.006)],W(0,.165,0),DU,6);rev('white',[(.011,.0055),(.026,.0050),(.026,0)],W(0,.165,0),DU,16,fine=True)
PL=W(0,.192,0);pd=nrm(DU+V(.25,0,-.55));rev('ano',[(-.012,.0),(-.012,.0098),(-.008,.0108),(.012,.0100),(.016,.0085),(.016,0)],PL,DU,20);tube('ano',[PL+DU*.008,PL+DU*.012+V(.012,0,-.020)],[.0085,.0066],14,2);tube('cable',[PL+DU*.012+V(.012,0,-.018),PL+V(.035,.006,-.055),(-.285,.265,.30),(-.262,.215,.315),(-.262,.165,.35)],.0038,10,7)
tube('cable',[W(.03,.166,-.02),W(.06,.185,-.04),(-.26,.25,.36),(-.24,.16,.45),(-.235,.085,.55),(-.14,.10,.78),(-.02,.16,.83),SW-SA*.10],.0016,6,6,fine=True)      # water temperature lead
# exhaust flange and studs. A KZ engine breathes the other way round from a motocross one: carburettor and reeds in front, exhaust to the rear
rev('cast',[(.040,.031),(.0535,.030),(.0585,.0285),(.0585,0)],W(0,.112,0),-DF_,30);plate('steel',hull([(-.034,0,.010),(.034,0,.010),(0,0,.0275)],26),.006,np.stack([LEFT,DU,DF_],1),W(0,.112,-.0615),bev=.001);[bolt(W(q*.034,.112,-.0645),-DF_,.0038,nut=True) for q in S2]
# ---------------- reed block, rubber manifold, carburettor, air box
D=nrm(V(0,.32,.95));P0=V(E[0],.170,.452);MR=np.stack([LEFT,np.cross(D,LEFT),D],1);box('cast',P0+D*.004,(.074,.052,.034),.007,MR,3);box('dark',P0+D*.026,(.070,.050,.012),.003,MR);[bolt(P0+D*.032+LEFT*a*.028+MR[:,1]*b*.018,D,.003) for a in S2 for b in S2]
rev('rubber',[(.0,.024),(.008,.0245),(.016,.0225),(.030,.0225)],P0+D*.030,D,26);clamp(P0+D*.052,D,.0226)
C0=P0+D*.062;tw=nrm(V(-.42,.90,-.1));tw=nrm(tw-D*(tw@D));ts=np.cross(D,tw)
rev('alloy',[(-.004,.0205),(.004,.0205),(.005,.0225),(.052,.0225),(.054,.026),(.062,.0265),(.064,.024),(.064,0)],C0,D,30,tint=.86);rev('cast',[(-.036,0),(-.036,.0195),(-.033,.0215),(-.008,.0215),(.0,.019),(.026,.0185),(.030,.0205),(.040,.0205),(.041,0)],C0+D*.028,tw,26,tint=.95)
rev('dark',[(.040,.0215),(.052,.0215),(.055,.019),(.057,.0065),(.066,.006),(.068,.0)],C0+D*.028,tw,26);box('cast',C0+D*.028-tw*.038,(.040,.022,.044),.005,np.stack([ts,tw,D],1),3,tint=.92);rev('zinc',[(0,.008),(.005,.008),(.006,.007),(.006,0)],C0+D*.028-tw*.049,-tw,6)
rev('gold',[(0,.004),(.009,.0042),(.009,0)],C0+D*.018+ts*.022,ts,10,fine=True);rev('steel',[(0,.0045),(.012,.0045),(.012,0)],C0+D*.040+ts*.020,ts,10,fine=True);tube('cable',[C0+D*.028+tw*.066,C0+D*.02+tw*.10,(-.300,.23,.66),(-.268,.12,.80),(-.20,.09,.93),(-.17,.10,1.05),(-.172,.17,1.205)],.0030,8,7)
AR=R('x',-13);AC=V(-.350,.196,.722);Al=lambda x,y,z:AC+AR@V(x,y,z)
def rr_sec(w,h,z,c,n=32,p=5.5):t=2*np.pi*np.arange(n if not LOD else 14)/(n if not LOD else 14);return [c+V(w/2*np.sign(math.cos(a))*abs(math.cos(a))**(2/p),h/2*np.sign(math.sin(a))*abs(math.sin(a))**(2/p),z) for a in t]
def ab(L,g='silver'):loft(g,[[AC+AR@(q) for q in rr_sec(w,h,z,V(x,y,0),p=p_)] for z,w,h,x,y,p_ in L],sharp=50)
ab([(-.110,.066,.050,0,-.016,4),(-.108,.082,.064,0,-.016,4),(-.098,.112,.080,0,-.016,5),(-.080,.140,.088,0,-.016,5),(-.050,.152,.092,0,-.016,6),(-.004,.156,.093,0,-.016,6),(-.0035,.163,.097,0,-.016,6),(.0035,.163,.097,0,-.016,6),(.004,.156,.093,0,-.016,6),(.060,.154,.086,0,-.019,6),(.088,.148,.074,0,-.024,6),(.098,.136,.060,0,-.028,5),(.101,.118,.044,0,-.030,4)])
for s in S2:                                                                                              # two long lobes on top, each ends in a black trumpet
    x=s*.036;ab([(-.092,.028,.020,x,.020,2.2),(-.086,.050,.044,x,.022,2.2),(-.070,.064,.064,x,.026,2.3),(-.020,.068,.072,x,.028,2.3),(.050,.066,.070,x,.027,2.3),(.080,.060,.062,x,.026,2.2),(.092,.052,.052,x,.026,2.1),(.096,.040,.040,x,.026,2)])
    a=Al(x,.026,.092);d=nrm(AR@V(s*.05,.10,1));rev('black',[(-.004,.0205),(.008,.0205),(.010,.0165),(.026,.0150),(.040,.0165),(.050,.0215),(.055,.0275),(.0565,.0290),(.0555,.0278),(.046,.0185),(.034,.0125),(.006,.0118),(.006,0)],a,d,30)
for z,o in((.018,0),(-.052,.0)):                                                                          # rubber straps round the box
    k=1.0 if z>0 else .985;tube('rubber' if z>0 else 'black',[Al(x*k,y,z+q) for x,y,q in((.080,-.050,0),(.081,.010,.002),(.066,.048,.004),(.036,.0655,.004),(.0,.046,.003),(-.036,.0655,.004),(-.066,.048,.004),(-.081,.010,.002),(-.080,-.050,0),(0,-.066,0))],.0030,8,5,closed=True) if z>0 else None
box('silver',Al(-.0785,-.004,-.052),(.006,.010,.034),.002,AR,fine=True)
for k in range(2):box('silver',Al(-.079,-.030-.012*k,.052),(.004,.004,.050),.0012,AR,1,fine=True)
p1=C0+D*.064;tube('rubber',[p1-D*.004,p1+D*.014,Al(.0,-.014,-.118),Al(0,-.014,-.104)],[.0275,.0285,.029,.029],26,5,caps=False);clamp(p1+D*.004,D,.0277)
tube('steel',[Al(.03,-.062,-.05),(-.315,.11,.665),(-.262,.066,.66)],.0055,8);tube('zinc',[Al(.03,-.062,.05),(-.31,.11,.78),(-.236,.066,.79)],.0055,8)
# ================================================================ exhaust: pressed sheet, welded cones, springs, silencer behind the seat
xs=W(0,.112,-.066);PX=[xs,W(0,.112,-.10),(-.350,.277,.255),(-.386,.279,.185),(-.418,.284,.10),(-.424,.291,.01),(-.392,.299,-.078),(-.315,.303,-.140),(-.215,.301,-.168),(-.100,.296,-.177),(.0,.292,-.178),(.060,.291,-.178)]
ex_r=lambda q:float(np.interp(q,[0,.045,.27,.40,.60,.635,.75,.775,.915,.935,1],[.0215,.0215,.0255,.036,.0555,.0575,.0575,.0555,.0155,.0135,.0135]))
def heat(q):
    a=np.array([.62,.50,.42]);b=np.array([.44,.42,.60]);c=np.array([.92,.80,.60]);d=np.array([1,.97,.93]);k=[0,.05,.12,.20,.34,.7,1];C=np.array([a*.55,a*.8,b,c*1.05,d,d*.93,d*.82]);return np.array([np.interp(q,k,C[:,i]) for i in range(3)])*(.93+.14*rng.random())
Cx,Tx,sx,rx=tube('exhaust',PX,ex_r,34,10,tint=heat);L_=sx[-1]
at=lambda q:(np.array([np.interp(q*L_,sx,Cx[:,i]) for i in range(3)]),nrm(np.array([np.interp(q*L_,sx,Tx[:,i]) for i in range(3)])),ex_r(q))
for q in(.045,.14,.27,.335,.40,.47,.535,.60,.692,.775,.822,.868,.915):c,d,r=at(q);weld(c,d,r,.0022,'exhaust',tint=heat(q)*(.86,.82,.78))
if not LOD:                                                                                                         # the seam where the two pressed halves meet
    T,U=frames(Cx)
    for sg in S2:
        v=[];ids=[i for i in range(len(Cx)) if .045<sx[i]/L_<.915]
        for i in ids:u=nrm(np.cross(Tx[i],UP))*sg;w=np.cross(Tx[i],u);[v.append(Cx[i]+u*(rx[i]+a)+w*b) for a,b in((-.002,-.0011),(.0026,-.0009),(.0026,.0009),(-.002,.0011))]
        add('exhaust',v,quads(len(ids),4,True),None,.95)
c,d,r=at(.045);rev('steel',[(-.022,.0225),(-.022,.0262),(.0,.0262),(.003,.0228)],c,d,26,tint=(.7,.6,.5))
for sg in S2:u=nrm(np.cross(d,UP))*sg;spring('steel',W(sg*-.026,.112,-.050)+DU*.0,c+d*.034+u*.0265,.0048,9);c2,d2,_=at(.92);spring('steel',c2+UP*sg*.0185-d2*.030,c2+UP*sg*.0235+d2*.026,.0042,9);box('exhaust',c2+UP*sg*.0165-d2*.030,(.004,.010,.004),.001,None,1);box('steel',c2+UP*sg*.022+d2*.028,(.004,.010,.004),.001,None,1)
c,d,r=at(.70);u=nrm(np.cross(d,UP));u=u if u[0]<0 else -u;decal('homol',c+nrm(u+UP*.9)*(r+.0002),d*(1 if np.cross(d,UP)@u>0 else -1),nrm(UP-u*.9)*1,.055,.030,bend=0,n=1) if False else None
# straps that hold the pipe
c,d,r=at(.655);clampr=r+.001
rev('steel',[(-.009,r),(-.009,r+.0016),(.009,r+.0016),(.009,r)],c,d,30);tube('zinc',[c-UP*(r+.001),c-UP*(r+.02)+V(-.01,0,.02),(-.31,.10,-.075)],.006,8);rev('rubber',[(-.011,0),(-.011,.012),(.011,.012),(.011,0)],c-UP*(r+.012),UP,16)
SC=V(.075,.291,-.178);SL=.260                                                                                     # silencer
rev('alloy',[(-.012,.0145),(-.012,.018),(.0,.020),(.006,.041),(.010,.0455),(.022,.0455),(.022,.0)],SC,LEFT,40,tint=.9);rev('carbon',[(.020,.0445),(SL-.020,.0445)],SC,LEFT,48);rev('alloy',[(SL-.022,.0),(SL-.022,.0455),(SL-.010,.0455),(SL-.004,.041),(SL,.030),(SL,.0165),(SL-.01,.0155),(SL-.01,0)],SC,LEFT,40,tint=.9)
for x in(.016,SL-.016):[rev('steel',[(0,.0026),(.0012,.0022),(.0016,.0)],SC+V(x,.0455*math.cos(t),.0455*math.sin(t)),V(0,math.cos(t),math.sin(t)),8,fine=True) for t in np.arange(10)*math.pi/5]
tube('exhaust',[SC+V(SL-.012,0,0),SC+V(SL+.030,-.001,-.002),SC+V(SL+.055,-.010,-.022),SC+V(SL+.062,-.022,-.050)],.0155,20,5,caps=False,tint=(.80,.74,.68));tube('black',[SC+V(SL-.012,0,0),SC+V(SL+.030,-.001,-.002),SC+V(SL+.055,-.010,-.022),SC+V(SL+.061,-.020,-.046)],.0140,14,4,tint=.3)
rev('rubber',[(-.011,.0445),(-.011,.0475),(.011,.0475),(.011,.0445)],SC+V(.175,0,0),LEFT,36);rev('steel',[(-.008,.0474),(-.008,.0486),(.008,.0486),(.008,.0474)],SC+V(.175,0,0),LEFT,36);tube('zinc',[SC+V(.175,-.046,.005),SC+V(.185,-.09,.03),(.29,.15,-.10),(.33,.105,-.09)],.0065,10)
decal('halden' if False else 'homol',SC+V(.075,.012,-.0432),(-1,0,0),nrm(V(0,1,-.27)),.056,.0305);decal('warn',SC+V(.130,.012,-.0432),(-1,0,0),nrm(V(0,1,-.27)),.034,.024)
node('radiator','hard')
# ================================================================ radiator on the driver's left, two cores one behind the other
RB,RT=V(.392,.092,.176),V(.392,.480,.046);ry=nrm(RT-RB);rn=np.cross(LEFT,ry);MR=np.stack([LEFT,ry,rn],1);RC=(RB+RT)/2;hw,hh=.116,np.linalg.norm(RT-RB)/2;Z_=lambda a,b,c:RC+LEFT*a+ry*b+rn*c
for d in(.0125,-.0165):
    nn=[7,3][LOD];v=[];uv=[]
    for j in range(nn+1):
        for i in range(nn+1):a,b=(i/nn-.5)*2*(hw-.006),(j/nn-.5)*2*(hh-.026);v.append((a,b));uv.append((a,b))
    v=np.array(v);f=quads(nn+1,nn+1,False)
    for z in(.0125,-.0125):p=np.array([Z_(a,b,d+z) for a,b in v]);add('core',p,[q if z>0 else q[::-1] for q in f],[np.array(uv)[q if z>0 else q[::-1]] for q in f])
    box('core',Z_(0,0,d),(2*hw-.014,2*hh-.054,.0235),0,MR,0,tint=.4)
    for s in S2:
        box('radiator',Z_(s*(hw-.003),0,d),(.006,2*hh-.046,.027),.0015,MR)
for s in S2:
    v,f=bevelled(np.array([(x,y,z) for x in(-.5,.5) for y in(-.5,.5) for z in(-.5,.5)])*[2*hw+.004,.034,.060],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],.009,3);add('radiator',np.array([Z_(*(q+[0,s*(hh-.012),-.002])) for q in v]),f)
    if not LOD:
        for z in(.0275,-.0315):tube('radiator',[Z_(a,s*(hh-.0305),z) for a in np.linspace(-hw,hw,40)],lambda q:.0021+.0005*math.sin(q*300),6,1,False,tint=.8)
rev('radiator',[(0,.014),(.010,.014),(.010,.0165),(.012,.0165),(.012,0)],Z_(.060,hh+.004,-.002),ry,24);rev('black',[(.012,.0205),(.020,.0205),(.022,.019),(.022,0)],Z_(.060,hh+.004,-.002),ry,28,rad=lambda t:1+.03*math.cos(12*t));decal('cap',Z_(.060,hh+.0262,-.002),-LEFT,-rn,.024,.024)
decal('radiator',Z_(0,hh-.012,.0282),LEFT*-1 if False else -LEFT,ry,.110,.026) if False else None
decal('radiator',Z_(-.02,hh-.012,.0283),LEFT,ry,.105,.0265);decal('radiator',Z_(.0,hh-.012,-.0323),-LEFT,ry,.105,.0265)
PIN=Z_(-hw-.004,hh-.014,-.002);POUT=Z_(-hw-.004,-hh+.014,-.002);[ (rev('radiator',[(-.006,.0105),(.018,.0105),(.020,.0118),(.023,.0105),(.023,0)],p,-LEFT,20),weld(p,-LEFT,.0105,.002,'radiator')) for p in(PIN,POUT)]
# blind that covers the lower part of the core, on a roller, and the coloured rubber cords that hold it
yt=-hh+.262;v=[];uv=[]
for j in range(13):
    for i in range(9):a,b=(i/8-.5)*2*(hw-.004),-hh+.012+(yt+hh-.012)*j/12;v.append(Z_(a,b,.0290+.0012*math.sin(i*.9)*math.sin(j*.8)))
add('black',v,quads(13,9,False),tint=1.0,sharp=80)
for y_ in(yt,-hh+.004):rev('black',[(-hw-.006,0),(-hw-.006,.0085),(hw+.006,.0085),(hw+.006,0)],Z_(0,y_,.0330),LEFT,18)
for s in S2:
    for q in(.006,-.008):tube('cord',[Z_(s*(hw+q),-hh-.002,.036),Z_(s*(hw+q),0,.0375),Z_(s*(hw+q),hh-.020,.034),Z_(s*(hw+q),hh+.007,.012),Z_(s*(hw+q),hh+.005,-.020),Z_(s*(hw+q),hh-.03,-.036),Z_(s*(hw+q),-hh+.03,-.036),Z_(s*(hw+q),-hh-.006,-.014)],.0021,6,4,closed=True)
decal('radiator',Z_(-.01,yt-.040,.0312),LEFT,ry,.090,.0227)
for a,b,c in((Z_(-hw-.002,-.04,0),(.262,.18,.10),(.325,.075,.13)),(Z_(-.05,-hh-.002,0),(.340,.075,.175),(.332,.066,.19))):tube('zinc',[a,b,c],.007,10,5);rev('rubber',[(-.007,0),(-.007,.0125),(.007,.0125),(.007,0)],a,-LEFT if a[1]>.2 else -ry,16);box('zinc',V(*c)+V(0,-.004,0),(.036,.020,.024),.003,fine=True)
tube('zinc',[Z_(-hw+.02,hh-.05,-.034),(.262,.33,-.0),(.235,.27,.02),(.21,.24,.055)],.0065,10,5)
# water pump, driven from the axle by two round belts
WP=V(.262,.098,.118);rev('axlealloy' if False else 'ano',[(.010,.0),(.010,.024),(.013,.0275),(.030,.0275),(.034,.022),(.036,.0)],WP,LEFT,30);rev('dark',[(-.012,0),(-.012,.019),(-.009,.019),(-.007,.016),(-.004,.019),(0,.019),(.002,.016),(.005,.019),(.008,.019),(.008,0)],WP,LEFT,26)
for x in(-.007,.002):
    a,b=np.array([0,RY]),np.array([.118,.098]);dd=b-a;ll=np.linalg.norm(dd);an=math.atan2(dd[1],dd[0]);bb=math.acos((.0355-.0175)/ll);P=[(WP[0]+x,a[1]+.0355*math.sin(t),a[0]+.0355*math.cos(t)) for t in np.linspace(an+bb,an+2*math.pi-bb,24)]+[(WP[0]+x,b[1]+.0175*math.sin(t),b[0]+.0175*math.cos(t)) for t in np.linspace(an-bb,an+bb,12)];tube('hose',P,.0022,7,1,False,closed=True,tint=(9,3,.4))
box('zinc',WP+V(.022,-.028,0),(.014,.030,.030),.002)
def hose(P,r=.0118):tube('hose',P,r,14,8);C=[V(*p) for p in P];clamp(C[0]+nrm(C[1]-C[0])*.010,C[1]-C[0],r);clamp(C[-1]+nrm(C[-2]-C[-1])*.010,C[-2]-C[-1],r)
hose([POUT-LEFT*.008,POUT-LEFT*.034+V(0,.002,-.004),WP+V(.052,.012,.022),WP+V(.050,.002,.0),WP+V(.034,0,0)])
hose([WP+V(.018,.024,.012),WP+V(.0,.012,.045),(.215,.052,.205),(.10,.0455,.225),(-.08,.0455,.228),(-.200,.056,.255),(-.215,.090,.345),(-.222,.175,.395),W(.082,.090,.0),W(.058,.090,.0)])
hose([W(.022,.166,-.030),W(.034,.190,-.052),(-.250,.300,.275),(-.206,.268,.165),(-.200,.250,.045),(-.175,.243,-.030),(-.07,.225,-.052),(.10,.225,-.050),(.185,.285,-.028),(.232,.395,.0),PIN-LEFT*.040+V(0,.0,.0),PIN-LEFT*.008])
rev('alloy',[(-.006,.0),(-.006,.0105),(.018,.0105),(.018,0)],W(.022,.160,-.030),DU,18)
tie((-.08,.0455,.228),LEFT,.0122);tie((-.02,.219,-.053),LEFT,.0122);tie((-.200,.250,.045),(0,.05,1),.0122)
# ================================================================ fuel tank under the steering column: tall, shoulders falling to the sides, sticker panels, breather hoses
S=[];TT=lambda y:lerp(y,[.040,.10,.165,.225,.272],[.118,.116,.104,.082,.060])                     # half width at a height
for i,y in enumerate([.040,.0405,.043,.050,.075,.10,.1015,.106,.1075,.135,.165,.195,.225,.250,.264,.2705,.2718,.272] if not LOD else [.040,.050,.10,.165,.225,.260,.272]):
    k=lerp(y,[.040,.050,.250,.272],[.86,1,1,.70]);w=TT(y)*k-(.0035 if .1005<y<.107 else 0);f=lerp(y,[.040,.10,.20,.272],[.835,.815,.755,.722])-.02*(1-k);r=lerp(y,[.040,.20,.272],[.632,.640,.652])+.02*(1-k)
    S.append(np.array([V(w*np.sign(math.cos(t))*abs(math.cos(t))**.45,y,(f+r)/2-(f-r)/2*np.sign(math.sin(t))*abs(math.sin(t))**.45) for t in 2*np.pi*np.arange(36 if not LOD else 14)/(36 if not LOD else 14)]))
S=np.array(S);yy=S.reshape(-1,3)[:,1:2];tt=np.where(yy<.17,V(.93,.90,.78)[None],V(1.03,1.03,1.03)[None]);loft('tank',S,None,sharp=70,tint=tt)
for s in S2:                                                                                             # panels on both sides, in the frame's colour with a white sticker
    ys=np.linspace(.114,.228,[13,4][LOD]);n=len(ys);zr=lambda y:lerp(y,[.114,.150,.200,.228],[.662,.655,.664,.676]);zf=lambda y:lerp(y,[.114,.128,.190,.215,.228],[.758,.776,.752,.730,.708]);cor=lambda q,z:q*max(0,1-max(0,(abs(z-.705)/.09)-.55)*.10)     # follows the bulge of the tank
    P=[(s*(cor(TT(y),z)+.0016),y,z) for y in ys for z in np.linspace(zr(y),zf(y),5)];add('frame',P,quads(n,5,False,s>0),sharp=80)
    ys=np.linspace(.180,.158,[5,2][LOD]);n=len(ys);P=[(s*(cor(TT(y),z)+.0023),y,z) for y in ys for z in np.linspace(.668,.744,6)];add('decal',P,quads(n,6,False,s<0),uv=[tile('norden',(i/5) if s<0 else 1-i/5,j/(n-1)) for j in range(n) for i in range(6)])
rev('black',[(-.004,.023),(.004,.023),(.005,.026),(.022,.026),(.024,.024),(.024,0)],(.034,.268,.672),UP,32,rad=lambda t:1+.03*math.cos(14*t))
for i,(x,z) in enumerate(((-.030,.690),(-.012,.672),(-.036,.664))):rev('gold' if i else 'ano',[(-.002,.0055),(.007,.0055),(.007,.0035),(.018,.0035),(.018,0)],(x,.271,z),UP,8)
CLR=[lambda P:tube('clear',P,.0040,8,7)][0]
CLR([(-.030,.283,.690),(-.030,.330,.692),(-.010,.385,.655),(.014,.392,.640),(.024,.340,.668),(.030,.292,.672)])
CLR([(-.036,.283,.664),(-.040,.315,.660),(-.060,.215,.628),(-.105,.085,.600),(-.180,.070,.570),(-.262,.090,.530),(-.300,.135,.505),C0+D*.020-tw*.030+ts*.018])
CLR([(-.012,.283,.672),(-.012,.345,.672),(.006,.402,.640),(.026,.350,.668),(.046,.285,.660),(.030,.284,.690)])
tie((-.030,.330,.691),UP,.0046);tie((-.150,.076,.582),(-1,0,-.3),.0046)
# ================================================================ gear lever: turns low beside the tank, rises between tank and right leg, bends outwards and back under the right of the rim
GP=V(*LEVER[0]);node('gearlever','lever','chrome',GP);node('gearknob','lever','black',GP);node('gearrod','lever','zinc',GP)
Lv=[V(*p)-GP for p in LEVER];kd=nrm(V(*KNOB)-V(*LEVER[-1]));tube('gearlever',[Lv[0]-V(0,.034,0),*Lv,Lv[-1]+kd*.012],.0052,12,6)
rev('gearknob',[(-.012,.0),(-.012,.0068),(-.006,.0082),(.012,.0088),(.030,.0100),(.050,.0122),(.062,.0136),(.070,.0136),(.075,.0118),(.0775,.007),(.078,0)],Lv[-1],kd,22)
for q in(.004,.010,.016,.022):rev('gearknob',[(q-.0012,.0088),(q,.0102),(q+.0012,.0088)],Lv[-1],kd,16,fine=True)
rev('gearrod',[(-.011,.0),(-.011,.0105),(.011,.0105),(.011,0)],(0,0,0),LEFT,18);bolt((-.011,0,0),-LEFT,.0042,'gearrod');rev('gearrod',[(-.012,.0),(-.012,.0078),(.012,.0078),(.012,0)],(0,.012,0),UP,12)
# its carrier on the cross tube, and the rod that runs back past the air box to the gearbox
box('zinc',GP+V(.0145,-.030,0),(.005,.080,.026),.0015);box('zinc',(GP[0]+.004,.074,GP[2]),(.030,.006,.034),.0015);tube('frame',[(GP[0],y0,GP[2]+.10),(GP[0]+.002,.066,GP[2]+.02),(GP[0]+.002,.068,GP[2]-.015)],.009,10,3)
a,b=GP+V(-.010,-.034,.0),V(-.262,.088,.345);tube('zinc',[a+(b-a)*.10,a+(b-a)*.90],.0050,12,1,False);tube('steel',[a,b],.0034,8,1,False)
for p in(a,b):rev('steel',[(-.005,.0),(-.005,.0088),(.005,.0088),(.005,0)],p,LEFT,16)
for t in(.09,.91):rev('gold',[(-.0035,0),(-.0035,.0066),(.0035,.0066),(.0035,0)],a+(b-a)*t,b-a,6,fine=True)
plate('zinc',hull([(0,0,.0085),(0,.030,.0060)],12),.005,np.stack([UP,FWD,LEFT],1)@np.eye(3),(-.268,.088,.316),bev=.0008);rev('steel',[(-.008,0),(-.008,.006),(.004,.006),(.004,0)],(-.268,.088,.316),LEFT,12)
