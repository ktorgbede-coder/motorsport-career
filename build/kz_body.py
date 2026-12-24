# bodywork. Every panel is a thin shell: a grid of points for the skin, its edge folded inwards and a dark inside.
# Picture layout (1024 px sheet, y from the top): nose y 256-512, pods y 512-768, rear below right as on the junior kart; NEW: the long fairing lies on its side in y 0-240, x 10-690.
# All of them have the same scale in both directions, so lettering is never stretched. Small dark patches for the insides: see DARKF, DARKN, DARKP (drawn by livery.js for this class).
node('body','body','black');node('bodydark','hard','black')
NS=[60,26][LOD];SN=[2,1][LOD]
def inner(C,n,k):return C if LOD else C[[i for i in range(len(C)) if i<k*SN or i%SN==0]]
def sec(P,k=19):return inner(spline([(0,b,a) for a,b in P],SN,True),len(P),k)
DARKF,DARKN,DARKP=(730,30),(1008,270),(256,760)
def pic(x,y,nose=False):x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));return np.stack([1-x/1024 if nose else x/1024,1-y/1024],-1)   # kart.js turns the nose half left to right
def grid(P,nu,nv):   # smooth surface through a table of points
    P=np.array(P,float);A=np.array([spline(r,12) for r in P]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=1),axis=2).mean(0))];q=np.linspace(0,l[-1],nv);A=np.stack([[np.interp(q,l,r[:,c]) for c in range(3)] for r in A]).transpose(0,2,1)
    B=np.array([spline(A[:,k],12) for k in range(nv)]).transpose(1,0,2);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(B,axis=0),axis=2).mean(1))];q=np.linspace(0,l[-1],nu);return np.stack([[np.interp(q,l,B[:,k,c]) for c in range(3)] for k in range(nv)]).transpose(2,0,1)
def shell(A,uv,ref,dark,nose,fold=.009,th=.0032,step=2,edges='abcd',inside=True):   # A (m,n,3); ref: a direction the middle of the skin faces; edges: which ones get a rolled edge
    m,n=A.shape[:2];T1=np.gradient(A,axis=0);T2=np.gradient(A,axis=1);N=np.cross(T1,T2);N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-12;s=np.sign(np.sum(N[m//4:-(m//4),n//4:-(n//4)].mean((0,1))*ref));N*=s;fl=s<0
    add('body',A.reshape(-1,3),quads(m,n,False,not fl),uv=uv.reshape(-1,2),sharp=40)
    E=[(0,k) for k in range(n)]+[(i,n-1) for i in range(1,m)]+[(m-1,k) for k in range(n-2,-1,-1)]+[(i,0) for i in range(m-2,0,-1)];c=A.reshape(-1,3).mean(0);R_=[]
    for i,k in E:                                                                                      # rounded lip: out over the edge, back underneath
        t=nrm((A[i,k]-A[i,k-1] if k==n-1 else A[i,0]-A[i,1] if k==0 else V(0,0,0))+(A[i,k]-A[i-1,k] if i==m-1 else A[0,k]-A[1,k] if i==0 else V(0,0,0)));p,q=A[i,k],N[i,k];R_.append([p,p+t*th*.55-q*th*.45,p+t*th*.35-q*th*1.25,p-q*th*1.6-t*.004]+([p-q*th*1.3-t*fold] if not LOD else []))
    R_=np.array(R_);k=R_.shape[1];U=np.stack([np.stack([uv[i,j]]*2+[np.array(dark)]*(k-2)) for i,j in E]);f=quads(len(E),k,False,wrap=True)
    a,b,d=R_[0,0],R_[0,1],R_[1,0];o=np.cross(R_[1,0]-R_[0,0],R_[0,1]-R_[0,0])@N[E[0]];f=[x[::-1] for x in f] if o<0 else f
    if LOD:f=[x for x in f if x[0]%k<2]
    add('body',R_.reshape(-1,3),f,uv=U.reshape(-1,2),sharp=70)
    if inside and not LOD:
        I=np.unique(np.r_[np.arange(0,m,min(step,2)),m-1]);J=np.unique(np.r_[np.arange(0,n,step),n-1]);B=(A-N*(.0075 if step>3 else .0055))[np.ix_(I,J)];add('body',B.reshape(-1,3),quads(len(I),len(J),False,fl),uv=np.broadcast_to(dark,(len(I)*len(J),2)),sharp=60)
    return N
# ---- nose: a wide low blade that dips between the middle and the ends, and pointed end plates that stand up in front of the tyres. rows: lip, low, middle, shoulder, back edge
NT_=[[(0,.031,1.606),(0,.062,1.612),(0,.112,1.578),(0,.158,1.490),(0,.196,1.335)],
 [(.10,.031,1.602),(.10,.062,1.607),(.10,.110,1.573),(.10,.153,1.485),(.10,.188,1.330)],
 [(.20,.031,1.584),(.20,.060,1.589),(.20,.101,1.556),(.20,.131,1.470),(.20,.150,1.322)],
 [(.31,.031,1.550),(.31,.058,1.555),(.31,.093,1.524),(.31,.112,1.447),(.31,.118,1.322)],
 [(.42,.032,1.502),(.42,.058,1.507),(.42,.091,1.478),(.42,.112,1.415),(.42,.120,1.322)],
 [(.50,.033,1.455),(.50,.060,1.459),(.502,.102,1.434),(.503,.140,1.385),(.505,.166,1.318)],
 [(.566,.035,1.406),(.568,.066,1.408),(.571,.122,1.388),(.573,.176,1.352),(.572,.222,1.296)],
 [(.606,.038,1.360),(.609,.070,1.361),(.614,.129,1.343),(.614,.191,1.310),(.608,.250,1.262)],
 [(.627,.042,1.312),(.632,.072,1.312),(.636,.128,1.297),(.635,.188,1.272),(.627,.249,1.238)],
 [(.634,.048,1.262),(.639,.074,1.262),(.641,.122,1.253),(.640,.170,1.238),(.631,.222,1.216)]]
full=[[(-x,y,z) for x,y,z in r] for r in NT_[:0:-1]]+NT_;A=grid(full,[74,38][LOD],[21,10][LOD]);m,n=A.shape[:2]
r0=A[:,int(n*.35)];su=np.r_[0,np.cumsum(np.linalg.norm(np.diff(r0,axis=0),axis=1))];su-=su[-1]/2;KN=505/su[-1];sv=np.c_[np.zeros(m),np.cumsum(np.linalg.norm(np.diff(A,axis=1),axis=2),axis=1)]
mid=np.interp(su,[su[0],0,su[-1]],[-1,0,1]);uv=pic(512+su[:,None]*KN+(A[...,0]-r0[:,None,0])*KN*0,507-sv*KN,True);shell(A,uv,V(0,.6,1),pic(*DARKN,True),True,step=4)
AN=A
def nose_y(x,z):q=AN[np.argmin(np.abs(r0[:,0]-x))];return float(np.interp(z,q[::-1,2],q[::-1,1]))
print('nose: px per metre',round(KN),'girth px',round(sv.max()*KN))
# ---- the long fairing: from above the steering column down over the middle of the nose, number field on its upper part, air scoop in the lower part
FZ=[.752,.80,.88,.98,1.08,1.17,1.26,1.35,1.44,1.52,1.57,1.594,1.600];FY_=[.520,.514,.486,.444,.398,.355,.310,.268,.224,.180,.150,.130,.121];FH=[.118,.142,.156,.154,.134,.109,.116,.142,.142,.114,.074,.038,.014];FS=[.468,.450,.408,.352,.300,.256,.215,.184,.158,.132,.120,.114,.112]
ZC=1.222;zz=np.unique(np.r_[np.linspace(.752,ZC-.0008,[26,13][LOD]),ZC+.0008,ZC+.018+(1.600-ZC-.018)*(1-(1-np.linspace(0,1,[24,12][LOD]))**1.6)]);K=[23,13][LOD];A=[]
for z in zz:
    yc,hw_,ys=[lerp(z,FZ,q) for q in(FY_,FH,FS)]
    row=[]
    for t in np.linspace(-1,1,K):
        a=t*math.pi/2;x=hw_*np.sign(t)*abs(math.sin(a))**.86;y=ys+(yc-ys)*max(math.cos(a),0)**.62
        cr=.0035*math.exp(-((abs(t)-.60)/.10)**2)*(1 if .80<z<1.5 else 0)                             # a soft crease along each shoulder
        dep=0
        if z>ZC:q=min((z-ZC)/.165,1);dep=.034*(1-q)**1.5*float(np.clip((.62-abs(t))/.14,0,1)**.7 if abs(t)<.62 else 0)
        else:dep=-.006*math.exp(-((ZC-z)/.03)**2)*max(0,1-(abs(t)/.7)**4)                                     # the lip of the scoop stands up a little
        if z>1.33:y=max(y,nose_y(x,z)+.0045)
        row.append((x,y+cr-dep*.93,z-dep*.35))
    A.append(row)
A=np.array(A);m,n=A.shape[:2];c_=n//2
sm=np.r_[0,np.cumsum([min(np.linalg.norm(d),abs(dz)*1.35+.0002) for d,dz in zip(np.diff(A[:,c_-c_//2],axis=0),np.diff(zz))])];sx_=np.cumsum(np.c_[np.zeros(m),np.linalg.norm(np.diff(A,axis=1),axis=2)],axis=1);sx_-=sx_[:,c_:c_+1];KF=600
print('fairing: length',round(sm[-1],3),'half girth',round(np.abs(sx_).max(),3))
uv=pic(np.broadcast_to(12+sm[:,None]*KF,(m,n)),np.clip(120-sx_*KF,2,238),True);shell(A,uv,V(0,1,.4),pic(*DARKF,True),True,step=3)
if 1:                                                                                                         # the dark mouth of the scoop
    j=int(np.searchsorted(zz,ZC));ks=[k for k in range(n) if abs(np.linspace(-1,1,K)[k])<.60];q=np.array([[A[j-1,k]+V(0,-.0035,.0012) for k in ks],[A[j,k]+V(0,.0010,.0022) for k in ks]]);add('body',q.reshape(-1,3),quads(2,len(ks),False,True),uv=np.broadcast_to(pic(*DARKF,True),(2*len(ks),2)),sharp=80)
for s in S2:                                                                                                  # quick pins, and the stays of the fairing
    for z in(.835,):k=int(np.argmin(np.abs(zz-z)));i=n-4 if s>0 else 3;p=A[k,i];d=nrm(V(s*1,.25,0));rev('black',[(.0,.0125),(.003,.0120),(.004,.009),(.004,0)],p,d,18);bolt(p+d*.003,d,.0040,'zinc');tube('steel',[p+d*.010+V(0,-.010,-.012),p+d*.012,p+d*.010+V(0,.008,.016)],.0012,5,3,fine=True)
    tube('steel',[A[int(np.argmin(np.abs(zz-.835))),n-4 if s>0 else 3]-V(s*.004,0,0),(s*.055,.405,.735),CK+V(s*.016,0,.012)],.0045,8,4)
    bolt((s*.045,A[-9 if not LOD else -4,c_,1]+.0015,A[-9 if not LOD else -4,c_,2]),(0,1,.45),.0038);tube('steel',[(s*.105,.09,1.30),(s*.075,.16,1.31),(s*.060,.215,1.325)],.0045,8,3)
# ---- side pods: slim upright shells with a rounded front end, cut straight at the back, standing on chrome bars well clear of the frame
KP=787
for s in S2:
    z1=.838;z0=.196;xo=lambda z:.6725-.050*(z-z0)/(z1-z0);nz_=[34,15][LOD];q=np.linspace(0,1,nz_);Z=z0+(z1-z0)*(1-(1-q)**1.55);S=[]                          # more rows at the round front
    for z in Z:
        f=max(0,(z-(z1-.115))/.115);r=math.sqrt(max(0,1-f*f*.9985));lo0,hi0=.038,.232-.030*((z-z0)/(z1-z0))**1.5;ym=(lo0+hi0)/2-.004;h=(hi0-lo0)/2*r;yc=ym+(.0)*f;X=xo(z)-.050*(1-math.sqrt(max(0,1-f*f*.94)));d=.062*(.35+.65*r)
        P=[(X-d,yc-h*.80),(X-d*.72,yc-h*.94),(X-d*.38,yc-h),(X-d*.12,yc-h*.93),(X-.002,yc-h*.76),(X+.003,yc-h*.42),(X+.004,yc),(X+.001,yc+h*.42),(X-.006,yc+h*.74),(X-d*.28,yc+h*.93),(X-d*.55,yc+h),(X-d*.85,yc+h*.985),(X-d*1.08,yc+h*.90)]
        S.append([(s*x,y,z) for x,y in P])
    A=grid(S,nz_,[27,11][LOD]) if 0 else np.array([(lambda C:np.stack([np.interp(np.linspace(0,1,[27,12][LOD]),np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]/np.linalg.norm(np.diff(C,axis=0),axis=1).sum(),C[:,c]) for c in range(3)],1))(spline(r,8)) for r in S])
    m,n=A.shape[:2];l=np.cumsum(np.c_[np.zeros(m),np.linalg.norm(np.diff(A,axis=1),axis=2)],axis=1);g=l[0,-1];l=l-l[:,-1:]/2                                 # measured from the middle of the skin, so the picture stays level
    py=np.clip(626-l*KP,514,748);px=np.broadcast_to((8+(z1-Z)*KP)[:,None],(m,n));px=px if s>0 else 1024-px
    uv=pic(px,py);shell(A,uv,V(s,.2,0),pic(DARKP[0] if s>0 else 1024-DARKP[0],DARKP[1]),False,step=3)
    k=int(n*.80)
    for z in(.30,.62):i=int(np.argmin(np.abs(Z-z)));bolt(A[i,k],nrm(V(s*.5,1,0)),.0042)
    print('pod girth px',round(g*KP))
    # bars: a chrome bow from the frame out to the pod and back, and an upper one behind the shell
    tube('chrome',[(s*.40,.064,.655),(s*.50,.066,.690),(s*.575,.078,.668),(s*.597,.092,.60),(s*.606,.095,.46),(s*.612,.095,.30),(s*.590,.088,.215),(s*.52,.070,.180),(s*.40,.064,.180)],.0095,14,8)
    tube('chrome',[(s*.597,.094,.585),(s*.592,.150,.560),(s*.598,.178,.50),(s*.610,.180,.34),(s*.612,.150,.265),(s*.611,.096,.250)],.0075,12,6)
    for z in(.33,.53):box('black',(s*(.614 if z<.5 else .604),.180,z),(.022,.026,.030),.004);box('black',(s*(.616 if z<.5 else .606),.095,z),(.024,.026,.026),.004)
# ---- stays of the front: chrome bow under the blade
tube('chrome',[(-.205,.074,1.075),(-.236,.098,1.18),(-.243,.112,1.30),(-.205,.106,1.405),(-.10,.100,1.455),(0,.099,1.465),(.10,.100,1.455),(.205,.106,1.405),(.243,.112,1.30),(.236,.098,1.18),(.205,.074,1.075)],.0090,14,8)
for s in S2:rev('zinc',[(-.012,.0),(-.012,.0135),(.012,.0135),(.012,0)],(s*.215,.080,1.10),(s*.3,.2,1),16);box('zinc',(s*.196,.064,1.075),(.034,.022,.026),.004);tube('chrome',[(s*.243,.112,1.30),(s*.36,.095,1.36),(s*.46,.085,1.385),(s*.545,.095,1.345)],.0065,10,6)
# ---- rear bumper: three lobes with a hollow band, ends wrapped round the tyres
S=[]
for x in np.r_[-.690,-.6885,-.684,-.676,-.665,np.linspace(-.652,.652,[52,24][LOD]),.665,.676,.684,.6885,.690]:
    a=abs(x);zc=-lerp(a,[0,.20,.32,.46,.60,.69],[.214,.216,.224,.236,.226,.176]);h=lerp(a,[0,.22,.30,.40,.62,.69],[.206,.204,.212,.238,.242,.212]);lo=lerp(a,[0,.26,.36,.60,.69],[.078,.075,.056,.050,.064]);H_=h-lo;g=lerp(a,[0,.25,.40,.60,.69],[.006,.010,.020,.016,.004])
    P=[(zc+.062,lo+.012),(zc+.022,lo+.001),(zc+.004,lo+.002),(zc-.008,lo+.014),(zc-.010,lo+H_*.22),(zc-.006,lo+H_*.32),(zc-.010+g,lo+H_*.42),(zc-.010+g,lo+H_*.60),(zc-.010,lo+H_*.72),(zc-.013,lo+H_*.82),(zc-.006,h-.008),(zc+.008,h),(zc+.030,h-.001),(zc+.062,h-.008),(zc+.060,h-.016),(zc+.03,h-.013),(zc+.014,lo+H_*.7),(zc+.022,lo+H_*.4),(zc+.024,lo+.016),(zc+.058,lo+.018)]
    S.append(sec(P,13)+V(x,0,0))
def ruv(p):                                                                                                    # the low middle still shows the whole name
    a=abs(p[0]);k=lerp(a,[0,.31,.37],[1,1,0]);q=(p[1]-.03)/.225;f=.30+.70*(p[1]-.077)/.128;return .675+p[0]/1.40*.62,.005+.24*np.clip(q+(f-q)*k,0,1)
loft('body',ends(S,5,5),ruv,sharp=48)
for s in S2:[bolt((s*x,.130,lerp(x,[.20,.33,.46],[-.227,-.232,-.247])),(0,0,-1),.0045) for x in(.30,.36)];box('bodydark',(s*.33,.130,-.200),(.075,.050,.012),.004)
decal('plate',(-.0,y0+.0165,.752),(-1,0,0),(0,0,1),.05,.014);decal('kestrel',(.33+.0,y0+.0155,.45),(0,0,1),nrm(V(1,.25,0)),.10,.020) if False else None
decal('arkos',(-.12,.0445,1.24),(-1,0,0),FWD,.09,.027);decal('pulsar',(.05,.0346,1.22),(-1,0,0),FWD,.10,.030);decal('kestrel',(0,.0337,.90),(-1,0,0),FWD,.14,.042)
