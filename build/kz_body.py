# bodywork: same picture layout as the junior kart (nose, left pod, right pod, number panel, rear), different shapes
node('body','body','black');node('bodydark','hard','black')
NS=[60,26][LOD];SN=[2,1][LOD]
def inner(C,n,k):return C if LOD else C[[i for i in range(len(C)) if i<k*SN or i%SN==0]]          # fewer points on the hidden side of the shell
def sec(P,k=19):return inner(spline([(0,b,a) for a,b in P],SN,True),len(P),k)
# ---- nose: full rounded front, step below the shoulder, flanks that dip and rise again to the ends, high centre
S=[]
for x in np.r_[-.600,-.5985,-.594,-.586,-.574,np.linspace(-.558,.558,NS),.574,.586,.594,.5985,.600]:
    a=abs(x)
    zf=lerp(a,[0,.08,.18,.30,.44,.54,.60],[1.604,1.597,1.570,1.528,1.470,1.424,1.380]);zb=lerp(a,[0,.12,.20,.28,.40,.50,.60],[1.205,1.212,1.240,1.272,1.272,1.262,1.262])
    ht=lerp(a,[0,.075,.13,.18,.235,.30,.42,.53,.58,.60],[.302,.297,.268,.222,.186,.170,.166,.181,.180,.170]);lo=lerp(a,[0,.3,.52,.6],[.034,.036,.040,.048]);L=zf-zb;H_=ht-lo
    f=lerp(a,[0,.2,.45,.60],[.112,.108,.104,.092]);d=lerp(a,[0,.13,.26,.45,.60],[.0,.012,.022,.024,.008]);y=lambda k:lo+f+(H_-f)*k
    P=[(zb+.035,lo+.012),(zf-.20,lo+.001),(zf-.085,lo),(zf-.034,lo+.002),(zf-.012,lo+.011),(zf-.004,lo+.026),(zf-.004,lo+.033),(zf-.011,lo+.038),(zf-.009,lo+.045),(zf-.001,lo+.054),(zf-.004,lo+f*.70),(zf-.018,lo+f*.88),(zf-.046,lo+f),
       (zf-L*.27,y(.17)-d*.35),(zf-L*.44,y(.42)-d*.85),(zf-L*.61,y(.68)-d),(zf-L*.79,y(.90)-d*.45),(zb+.034,ht-.001),(zb+.012,ht),(zb+.001,ht-.008),(zb+.004,ht-.022),(zb+.018,ht-.021),(zf-L*.79,y(.90)-d*.45-.017),(zf-L*.44,y(.42)-d*.85-.016),(zf-.060,lo+f-.018),(zf-.035,lo+.040),(zf-.10,lo+.016),(zb+.04,lo+.020)]
    S.append(sec(P)+V(x,0,0))
# the picture is laid along the skin, so lettering on the front face is not stretched where the face turns into the top
S=ends(S,5,5);U=[]
for c in S:
    i0=int(np.argmin(np.abs(np.arange(len(c))-3*SN)));l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]-0;l=l-l[i0];top=l[min(18*SN,len(c)-1)];w=np.interp(l,[-.4,0,.13,max(top,.14),top+.45],[.502,.505,.595,.752,.60]);U+=[(.5-p[0]/1.26,v) for p,v in zip(c,w)]
S=np.array(S);m,n=S.shape[:2];add('body',S.reshape(-1,3),quads(m,n,True,True)+[list(range(n)),[(m-1)*n+k for k in range(n)][::-1]],uv=np.array(U),sharp=48)
# ---- side pods
for s in S2:
    S=[];z0,z1=.205,.842
    for z in np.r_[z0,z0+.0016,z0+.006,z0+.014,z0+.026,np.linspace(z0+.042,z1-.042,[32,14][LOD]),z1-.026,z1-.014,z1-.006,z1-.0016,z1]:
        t=(z-z0)/(z1-z0);xo=lerp(t,[0,.05,.16,.5,.85,1],[.628,.660,.674,.668,.640,.592]);xi=(lerp(t,[0,.2,1],[.470,.448,.442]) if s>0 else lerp(t,[0,.45,.62,1],[.520,.518,.470,.446]))
        h=lerp(t,[0,.05,.22,.55,.82,1],[.196,.228,.240,.226,.202,.168]);lo=lerp(t,[0,.1,.9,1],[.050,.041,.041,.050]);g=lerp(t,[0,.12,.45,.85,1],[.004,.014,.026,.016,.004]);H_=h-lo
        P=[(xi+.012,lo+.030),(xo-.060,lo+.003),(xo-.016,lo),(xo-.001,lo+.008),(xo,lo+.026),(xo-.010,lo+.040),(xo-g*.8,lo+H_*.34),(xo-g,lo+H_*.50),(xo-g*.62,lo+H_*.63),(xo-.006,lo+H_*.74),(xo-.003,lo+H_*.86),(xo-.012,h-.008),(xo-.030,h),(xo-.060,h-.003),(xi+.050,h-.017),(xi+.018,h-.016),(xi+.002,h-.020),(xi+.004,h-.032),(xi+.030,h-.033),(xo-.066,h-.021),(xo-.040,h-.034),(xo-g-.026,lo+H_*.50),(xo-.045,lo+.035),(xi+.04,lo+.040)]
        S.append(inner(spline([(s*a,b,0) for a,b in P],SN,True),0,17)+V(0,0,z))
    f=(lambda p:(.5*(.02+.96*(.85-p[2])/.65),.25+.25*np.clip((p[1]-.03)/.32+max(0,(.66-abs(p[0]))*.9),.01,.99))) if s>0 else (lambda p:(.5+.5*(.02+.96*(p[2]-.2)/.65),.25+.25*np.clip((p[1]-.03)/.32+max(0,(.66-abs(p[0]))*.9),.01,.99)))
    loft('body',ends(S,5,5),f,sharp=48)
    for z in(.33,.545):bolt((s*.612,.2305 if z<.5 else .2235,z),UP,.0045);tube('zinc',[(s*.606,.172,z),(s*.610,.215,z)],.006,8,1)
# ---- number panel
S=[]
for t in np.linspace(0,1,[22,12][LOD]):
    c=V(0,.165+.345*t,1.115-.345*t+.045*math.sin(t*math.pi));w=lerp(t,[0,.06,.18,.55,.86,.96,1],[.120,.142,.152,.138,.112,.092,.070]);row=[];K=[23,11][LOD]
    for a in np.linspace(-1,1,K):b=abs(a);row.append(c+V(a*w,-.016*a*a,-.058*b**2.4-.010*math.exp(-((b-.86)/.07)**2)*(1 if .05<t<.95 else 0)))
    S.append(row+[q+V(0,-.004,-.0055) for q in row][::-1])
loft('body',S,lambda p:(.175-p[0]/.31*.34,.005+.24*np.clip((p[1]-.15)/.37,0,1)),sharp=48)
for s in S2:bolt((s*.05,.483,.803),(0,.55,1),.0038);bolt((s*.05,.196,1.093),(0,.35,1),.0038)
tube('steel',[(0,.30,.80),(0,.36,.84),(0,.40,.885)],.0065,10,3);tube('steel',[(-.05,.482,.79),(-.03,.40,.76),CK+V(0,-.01,.01),(.03,.40,.76),(.05,.482,.79)],.005,8,4);tube('steel',[(-.06,.06,1.06),(-.05,.195,1.085),(.05,.195,1.085),(.06,.06,1.06)],.005,8,4)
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
