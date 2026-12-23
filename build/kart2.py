# Builds the racing kart and driver. Coordinates: x=left, y=up, z=forward, metres. Rear axle at z=0.
import bpy, numpy as np, sys, math
from skimage.measure import marching_cubes
rng=np.random.default_rng(3)
V=lambda *a:np.array(a,float)
nrm=lambda v:v/(np.linalg.norm(v)+1e-9)
parts={}   # group -> list of (verts,faces,uv|None,mask|None,morphs|None)
def add(g,v,f,uv=None,mask=None,mo=None): parts.setdefault(g,[]).append((np.asarray(v,float),[list(x) for x in f],uv,mask,mo))
def spline(P,n=8,closed=False):
    P=np.asarray(P,float);m=len(P);out=[]
    seg=m if closed else m-1
    for i in range(seg):
        g=(lambda k:P[k%m]) if closed else (lambda k:P[min(max(k,0),m-1)])
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.arange(n)/n: out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-3*c+d-a)*t**3))
    if not closed: out.append(P[-1])
    return np.array(out)
def tube(g,P,r,seg=10,n=6,smooth=True,caps=True,closed=False):
    C=spline(P,n,closed) if smooth else np.asarray(P,float)
    m=len(C);T=np.array([nrm(C[(i+1)%m if closed else min(i+1,m-1)]-C[(i-1)%m if closed else max(i-1,0)]) for i in range(m)])
    u=nrm(np.cross(T[0],V(0,1,0) if abs(T[0][1])<.9 else V(1,0,0)));vs=[]
    for i in range(m):
        u=nrm(u-T[i]*np.dot(u,T[i]));w=np.cross(T[i],u);rr=r[i*len(r)//m] if hasattr(r,'__len__') else r
        for k in range(seg):
            a=2*math.pi*k/seg;vs.append(C[i]+rr*(math.cos(a)*u+math.sin(a)*w))
    f=[]
    for i in range(m if closed else m-1):
        j=(i+1)%m
        for k in range(seg):f.append((i*seg+k,i*seg+(k+1)%seg,j*seg+(k+1)%seg,j*seg+k))
    if caps and not closed:f+= [list(range(seg))[::-1],[ (m-1)*seg+k for k in range(seg)]]
    add(g,vs,f)
def rev(g,prof,c,axis=(1,0,0),seg=32,closed=False,uvs=None):
    # revolve profile of (along axis, radius)
    a=nrm(np.array(axis,float));u=nrm(np.cross(a,V(0,1,0) if abs(a[1])<.9 else V(0,0,1)));w=np.cross(a,u);c=np.array(c,float)
    vs=[];f=[];n=len(prof)
    for k in range(seg):
        t=2*math.pi*k/seg;d=math.cos(t)*u+math.sin(t)*w
        for h,r in prof:vs.append(c+a*h+d*r)
    for k in range(seg):
        j=(k+1)%seg
        for i in range(n if closed else n-1):
            q=(i+1)%n;f.append((k*n+i,j*n+i,j*n+q,k*n+q))
    add(g,vs,f)
def box(g,c,s,bev=.004,rot=None,seg=2):
    import bmesh
    b=bmesh.new();bmesh.ops.create_cube(b,size=1)
    for v in b.verts:v.co=[v.co[i]*s[i] for i in range(3)]
    if bev:bmesh.ops.bevel(b,geom=list(b.edges),offset=min(bev,min(s)*.45),segments=seg,profile=.5,affect='EDGES')
    vs=np.array([v.co[:] for v in b.verts]);b.verts.index_update()
    f=[[v.index for v in x.verts] for x in b.faces];b.free()
    if rot is not None:vs=vs@np.array(rot).T
    add(g,vs+np.array(c),f)
def R(ax,deg):
    t=math.radians(deg);c,s=math.cos(t),math.sin(t)
    return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def ends(secs,n0,n1,ax):
    S=[np.array(q,float) for q in secs];m=len(S)
    def sh(i,k,n,sgn):
        t=(k+.0)/n;c=S[i].mean(0);q=math.sqrt(max(1-(1-t)**2,0))*.97+.03
        o=S[i]-c;S[i]=c+o*q
    for k in range(n0):sh(k,k,n0,1)
    for k in range(n1):sh(m-1-k,k,n1,1)
    return S
def loft(g,secs,uvf,thick=None,close=True,caps=True,flip=False):
    S=np.array(secs);m,n=S.shape[:2];vs=S.reshape(-1,3);f=[]
    for i in range(m-1):
        for k in range(n if close else n-1):
            q=(k+1)%n;a=(i*n+k,i*n+q,(i+1)*n+q,(i+1)*n+k);f.append(a[::-1] if flip else a)
    if caps:f+=[list(range(n))[::-1] if not flip else list(range(n)),[(m-1)*n+k for k in range(n)][::(-1 if flip else 1)]]
    add(g,vs,f,uv=np.array([uvf(p) for p in vs]))

# ---------- chassis ----------
WB=1.045;RY=.139;FY=.127;fr=.015;y0=.055
for s in(1,-1):
    tube('frame',[(s*.33,y0+.035,-.06),(s*.33,y0,.10),(s*.32,y0,.42),(s*.26,y0,.70),(s*.17,y0,.92),(s*.155,y0,1.12),(s*.13,y0+.005,1.33)],fr)
    tube('frame',[(s*.17,y0,.93),(s*.27,y0+.004,1.0),(s*.375,y0+.02,WB)],fr)           # kingpin arm
    rev('frame',[(-.035,0),(-.035,.016),(.035,.016),(.035,0)],(s*.385,FY,WB),(0,1,.12),14)
    tube('steel',[(s*.385,FY,WB),(s*.46,FY,WB),(s*.59,FY,WB)],.0085,n=2)               # stub axle
    box('frame',(s*.375,FY-.045,WB),(.05,.008,.055));box('frame',(s*.375,FY+.045,WB),(.05,.008,.055))
    tube('steel',[(s*.385,FY-.02,WB),(s*.36,FY-.025,WB-.09)],.007,n=1)
    tube('steel',[(s*.36,FY-.025,WB-.09),(s*.03,.115,WB-.13)],.006,n=1,smooth=False)      # tie rod
    for zz in(.0,.03):box('alloy',(s*.33,RY-.03,0),(.03,.085,.075),.01)
    rev('steel',[(-.016,.0),(-.016,.045),(.016,.045),(.016,0)],(s*.33,RY,0),(1,0,0),24)
    # side bumper bars
    tube('frame',[(s*.31,y0+.005,.62),(s*.50,.075,.62),(s*.60,.10,.58),(s*.61,.11,.44),(s*.60,.10,.28),(s*.50,.075,.24),(s*.32,y0+.005,.24)],.010)
    # pedals
    tube('steel',[(s*.17,.075,1.10),(s*.17,.17,1.14),(s*.17,.235,1.125)],.007);tube('steel',[(s*.13,.15,1.135),(s*.21,.15,1.135)],.007,n=1)
tube('frame',[(-.33,y0,.33),(0,y0,.33),(.33,y0,.33)],fr,n=3)
tube('frame',[(-.24,y0,.74),(0,y0-.003,.76),(.24,y0,.74)],fr,n=3)
tube('frame',[(-.13,y0+.005,1.33),(0,y0+.005,1.345),(.13,y0+.005,1.33)],fr,n=3)
tube('frame',[(-.33,y0+.035,-.06),(0,y0+.035,-.07),(.33,y0+.035,-.06)],fr,n=3)
# front bumper hoop
tube('frame',[(-.15,.07,1.30),(-.22,.08,1.40),(-.1,.09,1.43),(.1,.09,1.43),(.22,.08,1.40),(.15,.07,1.30)],.009)
tube('frame',[(-.13,.07,1.25),(-.13,.19,1.36),(0,.2,1.375),(.13,.19,1.36),(.13,.07,1.25)],.009)
# floor tray
fl=[(-.155,1.32),(.155,1.32),(.17,1.0),(.24,.74),(.27,.60),(-.27,.60),(-.24,.74),(-.17,1.0)]
add('tray',[(x,y,z) for y in(.034,.030) for x,z in fl],[list(range(8)),list(range(8,16))[::-1]]+[(i,(i+1)%8+0,(i+1)%8+8,i+8)[::-1] for i in range(8)])
# axle, sprocket, brake disc
tube('steel',[(-.69,RY,0),(.69,RY,0)],.025,20,1,False)
for s in(1,-1):
    rev('alloy',[(-.045,.026),(-.045,.04),(.04,.045),(.045,.026)],(s*.50,RY,0),(1,0,0),20)
rev('steel',[(-.002,.03),(-.002,.092),(.002,.092),(.002,.03)],(-.215,RY,0),(1,0,0),72)
rev('steel',[(-.006,.045),(-.006,.098),(-.002,.098),(-.002,.05),(.002,.05),(.002,.098),(.006,.098),(.006,.045)],(.20,RY,0),(1,0,0),48)
box('red',(.20,RY+.02,.085),(.06,.085,.06),.01)
# ---------- seat: shell ----------
SX=.0
def seat_sec(t):   # t 0 front lip ->1 top of back
    c=spline([(0,.095,.62),(0,.072,.52),(0,.068,.38),(0,.085,.24),(0,.16,.13),(0,.29,.065),(0,.40,.02),(0,.48,-.015)],10)
    i=t*(len(c)-1);k=min(int(i),len(c)-2);p=c[k]+(c[k+1]-c[k])*(i-k);T=nrm(c[k+1]-c[k]);N=nrm(np.cross(T,V(1,0,0)));
    if N[1]<0 and t<.4:N=-N
    N=nrm(np.cross(V(1,0,0),T))*(-1);
    if np.dot(N,V(0,1,1))<0:N=-N
    return p,N
secs=[]
for t in np.linspace(0,1,34):
    p,N=seat_sec(t);w=np.interp(t,[0,.25,.5,.75,1],[.135,.175,.178,.168,.115]);h=np.interp(t,[0,.12,.3,.5,.72,.9,1],[.01,.05,.14,.20,.15,.055,.004])
    row=[]
    pts=[(-1.0,1.0),(-1.0,.72),(-.985,.42),(-.9,.17),(-.68,.03),(-.35,.0),(0,0),(.35,0),(.68,.03),(.9,.17),(.985,.42),(1.0,.72),(1.0,1.0)]
    for a,b in pts:row.append(p+V(a*w*1.0,0,0)+N*b*h)
    row=list(spline(row,2));out=[q-(N*.006 if abs(i-len(row)/2)<len(row)*.3 else V(math.copysign(-.006,q[0]),0,0)*1.0) for i,q in enumerate(row)]
    secs.append(row+out[::-1])
loft('seat',secs,lambda p:(p[0]+.5,p[2]))
for s in(1,-1):
    tube('steel',[(s*.18,.27,.12),(s*.27,.18,.06),(s*.33,RY+.02,.02)],.008)
# ---------- steering ----------
SW=V(0,.455,.505);SA=nrm(V(0,.62,-.78))    # wheel centre and axis (towards driver)
tube('steel',[SW-SA*.02,V(0,.09,WB-.10)],.009,n=1,smooth=False)
for s in(1,-1):tube('frame',[(s*.12,y0,.80),(s*.06,.24,.78),(0,.345,.665)],.008)
tube('steel',[(0,.33,.66),(0,.34,.78),(0,.42,.80)],.008)
wu=V(1,0,0);wv=nrm(np.cross(SA,wu))
if wv[1]<0:wv=-wv
def rimp(a,r=1.0): # a from top, + to left
    rad=.155*r;x=math.sin(a)*rad;y=math.cos(a)*rad
    if y<-.09:y=-.09-(y+.09)*.0
    return SW+wu*x+wv*y
tube('wheelgrip',[rimp(2*math.pi*i/28) for i in range(28)],.0145,12,3,closed=True)
for a in(1.57,-1.57,3.14):tube('wheelhub',[SW-SA*.012+wu*0,SW+(rimp(a)-SW)*.55-SA*.008,rimp(a)],.010,8,2,smooth=False)
rev('wheelhub',[(-.02,0),(-.02,.036),(.004,.036),(.008,.03),(.008,0)],SW,SA,24)
Rw=np.stack([wu,wv,SA],1)
box('dash',SW+wv*.055+SA*.012,(.125,.075,.022),.006,Rw);box('screen',SW+wv*.057+SA*.0235,(.10,.052,.002),0,Rw)
# ---------- engine, driver's right (x<0) ----------
ex,ez=-.345,.30
box('engine',(ex,.125,ez),(.145,.12,.16),.022,seg=3);box('engine',(ex+.09,.115,ez+.005),(.05,.10,.11),.015)
rev('engine',[(-.02,0),(-.02,.052),(.012,.056),(.02,.045),(.02,0)],(ex-.085,.125,ez),(1,0,0),28)   # ignition cover
for i in range(6):box('engine',(ex,.195+i*.0125,ez+.015),(.125,.006,.13),.002)
box('engine',(ex,.225,ez+.015),(.10,.09,.10),.01);box('red',(ex,.277,ez+.015),(.118,.022,.12),.008)
for a in range(6):rev('steel',[(0,0),(0,.007),(.007,.007),(.007,0)],(ex+.045*math.cos(a*1.047),.287,ez+.015+.045*math.sin(a*1.047)),(0,1,0),6)
rev('black',[(0,.008),(.03,.008),(.032,.012),(.055,.010),(.056,0)],(ex,.288,ez+.015),(0,1,0),12)
tube('black',[(ex,.34,ez+.015),(ex+.02,.36,ez-.05),(ex+.05,.27,ez-.12),(ex+.05,.15,ez-.10)],.0042,8)
rev('alloy',[(-.05,.0),(-.05,.03),(.03,.034),(.05,.022),(.05,0)],(ex+.0,.185,ez-.105),(0,.25,1),20)      # carb
box('black',(ex+.035,.235,ez-.235),(.115,.115,.20),.03,seg=4)                                             # airbox
for s in(1,-1):tube('black',[(ex+.035+s*.03,.27,ez-.32),(ex+.035+s*.03,.275,ez-.375)],.021,16,1)
# exhaust
ec=spline([(ex-.02,.20,ez+.09),(ex-.055,.18,ez+.16),(ex-.10,.13,ez+.10),(ex-.125,.12,ez-.03),(ex-.12,.13,ez-.18),(ex-.06,.15,ez-.36),(.0-.12,.16,ez-.44)],8)
tube('exhaust',ec,[.02,.021,.024,.03,.043,.052,.052,.045,.032,.028],20,smooth=False)
tube('exhaust',[(-.13,.16,-.14),(.05,.16,-.145)],[.036,.038],20,1,False);tube('exhaust',[(.05,.16,-.145),(.085,.16,-.145)],.012,12,1,False)
# radiator, driver's left
rr=R('x',-22);box('radiator',(.36,.255,.34),(.20,.29,.032),.004,rr);
for s in(1,-1):box('alloy',V(.36,.255,.34)+rr@V(0,s*.15,0),(.205,.022,.04),.006,rr)
tube('hose',[(.30,.12,.38),(.2,.08,.36),(-.1,.085,.36),(-.27,.13,.36)],.0125);tube('hose',[(.28,.385,.30),(.24,.36,.2),(.22,.16,-.04),(-.1,.22,-.075),(-.27,.24,.18),(-.31,.27,.28)],.0125,n=8)
box('black',(-.232,.185,.12),(.018,.075,.30),.008)                                                           # chain guard
rev('tank',[(-.09,0),(-.09,.05),(-.08,.065),(.08,.065),(.09,.05),(.09,0)],(0,.115,.83),(0,0,1),24);rev('red',[(0,.022),(.018,.022),(.02,.016),(.02,0)],(0,.178,.86),(0,1,0),18)
# ---------- bodywork (livery UV atlas) ----------
# atlas: nose v .5-1, side L u0-.5 v .25-.5, side R u.5-1 v.25-.5, panel u0-.35 v0-.25, rear u.35-1 v0-.25
from scipy.interpolate import PchipInterpolator
def lerp(x,a,b):return float(PchipInterpolator(a,b)(min(max(x,a[0]),a[-1])))
secs=[]
for x in np.r_[-.60,-.598,-.593,-.585,-.574,np.linspace(-.56,.56,57),.574,.585,.593,.598,.60]:
    ax=abs(x)
    zf=lerp(ax,[0,.08,.2,.35,.48,.56,.60],[1.60,1.592,1.56,1.51,1.455,1.41,1.385])
    zb=lerp(ax,[0,.2,.33,.45,.6],[1.22,1.23,1.27,1.265,1.255])
    ht=lerp(ax,[0,.10,.16,.24,.33,.45,.56,.60],[.262,.256,.226,.182,.170,.180,.182,.176])
    lo=lerp(ax,[0,.4,.6],[.035,.035,.045]);L=zf-zb
    P=[(zb+.03,lo+.02),(zf-.10,lo),(zf-.035,lo-.002),(zf-.004,lo+.016),(zf-.002,lo+.04),(zf-.022,lo+.062),(zf-.075,lo+.082),
       (zf-L*.42,lo+(ht-lo)*.62),(zf-L*.66,lo+(ht-lo)*.88),(zb+.045,ht),(zb+.006,ht-.006),(zb,ht-.03),(zb+.012,ht-.032),(zb+.05,ht-.018),(zf-L*.5,lo+(ht-lo)*.55),(zf-.09,lo+.05),(zb+.03,lo+.03)]
    P=spline([(0,b,a) for a,b in P],3,True);secs.append(P+V(x,0,0))
def nuv(p):return (.5-p[0]/1.26, .5+.5*np.clip((1.62-p[2])*.0+ (p[1]-.03)*1.05+(1.62-p[2])*.62,0,1)*.98+.005)
loft('body',ends(secs,5,5,0),nuv,flip=True)
for s in(1,-1):
    secs=[]
    for z in np.r_[.205,.207,.212,.22,.231,np.linspace(.245,.795,42),.809,.82,.828,.833,.835]:
        t=(z-.205)/.63
        xo=lerp(t,[0,.05,.2,.6,.9,1],[.60,.648,.672,.665,.625,.565])
        xi=lerp(t,[0,.2,1],[.47,.445,.44]);h=lerp(t,[0,.05,.25,.6,.9,1],[.19,.222,.238,.225,.205,.165]);lo=.042
        P=[(xi,lo+.03),(xo-.05,lo),(xo-.012,lo+.004),(xo,lo+.022),(xo-.006,lo+.055),(xo-.024,lo+(h-lo)*.5),(xo-.014,lo+(h-lo)*.74),(xo-.012,h-.022),(xo-.03,h-.003),(xo-.075,h),(xi+.02,h-.012),(xi,h-.03),(xi+.02,h-.032),(xo-.07,h-.02),(xo-.045,lo+(h-lo)*.5),(xo-.06,lo+.03)]
        secs.append(spline([(s*a,b,0) for a,b in P],3,True)+V(0,0,z))
    if s>0: f=lambda p:(.5*(.02+.96*(.84-p[2])/.64),.25+.25*np.clip((p[1]-.03)/.32+max(0,(.66-abs(p[0]))*.9) ,0.01,.99))
    else:   f=lambda p:(.5+.5*(.02+.96*(p[2]-.2)/.64),.25+.25*np.clip((p[1]-.03)/.32+max(0,(.66-abs(p[0]))*.9),0.01,.99))
    loft('body',ends(secs,5,5,2),f,flip=s>0)
# front panel (number)
secs=[]
for t in np.linspace(0,1,24):
    c=V(0,.17+.33*t,1.10-.335*t-.04*math.sin(t*math.pi)*-1);hw=lerp(t,[0,.15,.5,.85,1],[.125,.145,.138,.115,.08])
    row=[]
    for a in np.linspace(-1,1,17):row.append(c+V(a*hw,-.012*a*a,-.055*abs(a)**2.4))
    b=[q+V(0,-.004,-.006) for q in row][::-1];secs.append(row+b)
loft('body',secs,lambda p:(.175-p[0]/.31*.34,.005+.24*np.clip((p[1]-.15)/.36,0,1)),flip=False)
tube('steel',[(0,.33,.80),(0,.40,.86)],.007,n=1);tube('steel',[(0,.10,1.03),(0,.20,1.03)],.007,n=1)
# rear bumper
secs=[]
for x in np.r_[-.69,-.688,-.683,-.675,-.664,np.linspace(-.65,.65,53),.664,.675,.683,.688,.69]:
    ax=abs(x);zc=-lerp(ax,[0,.35,.5,.62,.69],[.215,.215,.225,.21,.165]);h=lerp(ax,[0,.3,.42,.6,.69],[.155,.16,.225,.23,.20]);lo=lerp(ax,[0,.3,.42,.69],[.085,.08,.045,.055])
    P=[(zc+.055,lo+.01),(zc+.01,lo),(zc-.012,lo+.015),(zc-.02,(lo+h)/2),(zc-.012,h-.015),(zc+.01,h),(zc+.055,h-.01),(zc+.05,(lo+h)/2)]
    secs.append(spline([(0,b,a) for a,b in P],4,True)+V(x,0,0))
loft('body',ends(secs,5,5,0),lambda p:(.675+p[0]/1.40*.62,.005+.24*np.clip((p[1]-.03)/.22,0,1)),flip=False)
for s in(1,-1):tube('frame',[(s*.33,y0+.035,-.05),(s*.33,.12,-.18)],.011,n=1)
# ---------- wheels (own origin; axle along x) ----------
def wheel(gt,gr,r,w,rim):
    hw=w/2;p=[(-hw*.80,rim),(-hw*.93,rim+.012),(-hw,(r+rim)/2),(-hw*.965,r-.020),(-hw*.88,r-.0065),(-hw*.74,r-.0012),(-hw*.4,r),(0,r+.0005),(hw*.4,r),(hw*.74,r-.0012),(hw*.88,r-.0065),(hw*.965,r-.020),(hw,(r+rim)/2),(hw*.93,rim+.012),(hw*.80,rim)]
    P=spline([(a,b,0) for a,b in p],3)
    n=len(P);seg=56;vs=[];uv=[];f=[]
    for k in range(seg+1):
        t=2*math.pi*k/seg
        for i in range(n):vs.append((P[i][0],P[i][1]*math.cos(t),P[i][1]*math.sin(t)));uv.append((k/seg,i/(n-1)))
    for k in range(seg):
        for i in range(n-1):f.append((k*n+i,k*n+i+1,(k+1)*n+i+1,(k+1)*n+i))
    add(gt,vs,f,uv=np.array(uv))
    e=hw*.82
    rev(gr,[(-e,rim+.006),(-e-.002,rim+.002),(-e,rim-.008),(-e+.02,rim-.012),(-.012,rim-.014),(-.012,.022),(.012,.022),(.012,rim-.014),(e-.02,rim-.012),(e,rim-.008),(e+.002,rim+.002),(e,rim+.006)],(0,0,0),(1,0,0),48)
    for k in range(3):
        a=k*2.094;c=(0,.034*math.cos(a),.034*math.sin(a))
        rev('nuts_'+gt,[(-.02,0),(-.02,.008),(.02,.008),(.02,0)],c,(1,0,0),6)
    for k in range(6):
        a=k*1.047+.5;rev('holes_'+gt,[(-.0126,0),(-.0126,.0125),(.0126,.0125),(.0126,0)],(0,.049*math.cos(a),.049*math.sin(a)),(1,0,0),14)
wheel('tyreF','rimF',FY,.118,.066);wheel('tyreR','rimR',RY,.182,.066)

# ---------- driver body, smooth signed distance ----------
def cap(p,a,b,ra,rb):
    ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t),t
def ell(p,c,r,M=None):
    q=p-c
    if M is not None:q=q@M
    k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/(k1+1e-9)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
PEL=V(0,.175,.265);CH=V(0,.415,.165);NK=V(0,.60,.105);HEAD=V(0,.765,.135)
J={}
for s,n in((1,'L'),(-1,'R')):
    J[n]=dict(hip=V(s*.085,.165,.31),knee=V(s*.195,.355,.725),ank=V(s*.165,.145,1.065),toe=V(s*.172,.235,1.165),sh=V(s*.178,.535,.125),el=V(s*.318,.365,.265),wr=V(s*.180,.462,.445),hand=V(s*.158,.472,.50))
TM=np.stack([V(1,0,0),nrm(CH-PEL),nrm(np.cross(V(1,0,0),nrm(CH-PEL)))],1)
def noise(p,f,seed):
    r=np.random.default_rng(seed);o=0
    for i in range(5):
        d=nrm(r.normal(size=3))*f*(1+.5*i);o=o+np.sin(p@d+r.uniform(0,6.28)+1.7*np.sin(p@(np.roll(d,1)*.6)+i))/(1+.5*i)
    return o/3
def suit(p,wr=True):
    d=ell(p,PEL+V(0,.0,.02),V(.165,.115,.13));d=smin(d,ell(p,(PEL+CH)/2+V(0,.01,.02),V(.148,.17,.105),TM),.07);d=smin(d,ell(p,CH+V(0,.045,.0),V(.175,.17,.112),TM),.06)
    d=smin(d,cap(p,J['L']['sh']+V(-.03,.015,0),J['R']['sh']+V(.03,.015,0),.066,.066)[0],.05)
    d=smin(d,cap(p,NK-V(0,.05,-.0),NK+V(0,.045,.012),.066,.058)[0],.04)
    fold=np.zeros(p.shape[:-1])
    for n in'LR':
        j=J[n]
        a,t=cap(p,j['hip'],j['knee'],.097,.066);d=smin(d,a,.05)
        b,t2=cap(p,j['knee'],j['ank'],.064,.047);d=smin(d,b,.025)
        near=np.exp(-(np.linalg.norm(p-j['knee'],axis=-1)/.10)**2)
        fold+=near*np.sin((p@nrm(j['ank']-j['hip']))*150+3*noise(p,9,4))*.0042
        fold+=np.exp(-(np.linalg.norm(p-j['ank'],axis=-1)/.085)**2)*np.sin((p@nrm(j['ank']-j['knee']))*165+2*noise(p,12,5))*.0045
        fold+=np.exp(-(np.linalg.norm(p-j['hip'],axis=-1)/.13)**2)*np.sin((p@nrm(V(.3*(1 if n=='L' else -1),.8,-.6)))*120+3*noise(p,8,6))*.004
        a,t=cap(p,j['sh'],j['el'],.061,.049);d=smin(d,a,.035)
        b,t2=cap(p,j['el'],j['wr'],.047,.036);d=smin(d,b,.018)
        fold+=np.exp(-(np.linalg.norm(p-j['el'],axis=-1)/.085)**2)*np.sin((p@nrm(j['wr']-j['sh']))*170+3*noise(p,10,7))*.0042
        fold+=np.exp(-(np.linalg.norm(p-j['wr'],axis=-1)/.06)**2)*np.sin((p@nrm(j['wr']-j['el']))*200+2*noise(p,12,8))*.003
        fold+=np.exp(-(np.linalg.norm(p-j['sh'],axis=-1)/.10)**2)*np.sin((p@nrm(j['el']-j['sh']+V(0,.1,.2)))*110+3*noise(p,9,9))*.0032
    fold+=np.exp(-(np.linalg.norm((p-(PEL*.65+CH*.35))/V(1.6,1,1),axis=-1)/.11)**2)*np.sin((p@nrm(CH-PEL))*125+3.2*noise(p,9,10))*.0055
    return d-(fold*1.75+noise(p,24,11)*.0028+noise(p,60,13)*.0012 if wr else 0)
def mc(fn,lo,hi,h):
    ax=[np.arange(lo[i],hi[i],h) for i in range(3)];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1);d=fn(g)
    v,f,_,_=marching_cubes(d,0,spacing=(h,)*3);return v+np.array(lo),f[:,::-1]
def decim(v,f,n):
    me=bpy.data.meshes.new('d');me.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist());o=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(o)
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(f));dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh()
    V_=np.array([q.co[:] for q in e.vertices]);F_=[list(p.vertices) for p in e.polygons];bpy.data.objects.remove(o);return V_,F_
LOD=int(sys.argv[1]) if len(sys.argv)>1 else 0
def ik(sh,wr,l1,l2,hint):
    d=wr-sh;L=min(np.linalg.norm(d),l1+l2-.001);a=(l1*l1-l2*l2+L*L)/(2*L);h=math.sqrt(max(l1*l1-a*a,0));dn=nrm(d);k=hint-sh;k=nrm(k-dn*(k@dn));return sh+dn*a+k*h
def rotax(p,c,ax,t):
    q=p-c;return c+q*math.cos(t)+np.cross(ax,q)*math.sin(t)+np.outer(q@ax,ax)*(1-math.cos(t))
def seg_tf(p,a,b,a2,b2):
    u,v=nrm(b-a),nrm(b2-a2);ax=np.cross(u,v);s=np.linalg.norm(ax);t=math.atan2(s,u@v);return rotax(p,a,ax/(s+1e-9),t)+(a2-a) if s>1e-6 else p+(a2-a)
ST=math.radians(42)
def steer(p,t,kind):
    out=p.copy()
    for s,n in((1,'L'),(-1,'R')):
        j=J[n];w2=rotax(j['wr'][None],SW,SA,t)[0];w2=j['wr']+(w2-j['wr']);e2=ik(j['sh'],w2,np.linalg.norm(j['el']-j['sh']),np.linalg.norm(j['wr']-j['el']),j['el'])
        if kind=='hand':
            m=(p[:,0]*s>0);out[m]=rotax(p[m],SW,SA,t);continue
        du,tu=cap(p,j['sh'],j['el'],.06,.05);df,tf=cap(p,j['el'],j['wr'],.05,.04)
        side=np.clip((p[:,0]*s-.10)/.09,0,1)
        wa=side*np.clip((.05-np.minimum(du,df))/.03,0,1)*np.clip(tu*3,0,1)
        wf=1/(1+np.exp(-(du-df)*90-((tf>.02)*2-1)*1.0))
        pu=seg_tf(p,j['sh'],j['el'],j['sh'],e2);pf=seg_tf(p,j['el'],j['wr'],e2,w2)
        q=pu*(1-wf[:,None])+pf*wf[:,None];out=out*(1-wa[:,None])+q*wa[:,None] if s>0 else out+(q-p)*wa[:,None]
    return out-p
v,f=mc(suit,(-.40,.02,-.02),(.40,.70,1.13),.0062);v,f=decim(v,f,[26000,5000][LOD])
keep=np.ones(len(v),bool)
# colour masks: r = second colour, g = accent, b = dark
MIN=lambda *a:np.minimum.reduce(np.broadcast_arrays(*a))
r_=np.full(len(v),-1.);g_=r_.copy();b_=r_.copy()
for s,n in((1,'L'),(-1,'R')):
    j=J[n];du,tu=cap(v,j['sh'],j['el'],.06,.05);df,tf=cap(v,j['el'],j['wr'],.05,.04);dl,tl=cap(v,j['hip'],j['knee'],.09,.06);ds,ts=cap(v,j['knee'],j['ank'],.06,.05)
    ia=MIN(.03-np.minimum(du,df),v[:,0]*s-.13);uu=(v-j['sh'])@nrm(j['el']-j['sh']);lf=np.linalg.norm(j['wr']-j['el']);ff_=(v-j['el'])@nrm(j['wr']-j['el']);up=(du<df)
    r_=np.maximum(r_,MIN(ia,uu-.045));g_=np.maximum(g_,MIN(ia,np.where(up,.016-np.abs(uu-.062),-1)));g_=np.maximum(g_,MIN(ia,np.where(up,-1,.011-np.abs(ff_-lf*.74))));b_=np.maximum(b_,MIN(ia,np.where(up,-1,ff_-lf*.80)))
    il=MIN(.035-np.minimum(dl,ds),v[:,2]-.34);th=dl<ds;c=np.where(th[:,None],j['hip']+(j['knee']-j['hip'])*tl[:,None],j['knee']+(j['ank']-j['knee'])*ts[:,None]);o=(v-c)[:,0]*s
    r_=np.maximum(r_,MIN(il,o-.034));g_=np.maximum(g_,MIN(il,.007-np.abs(o-.026)));b_=np.maximum(b_,MIN(il,np.where(th,-1,(v-j['knee'])@nrm(j['ank']-j['knee'])-.375)))
ax=np.abs(v[:,0]);ta=nrm(CH-PEL);tor=MIN(.36-v[:,2],.19-ax)
r_=np.maximum(r_,MIN(tor,ax-.112,.50-v[:,1]));g_=np.maximum(g_,MIN(tor,.006-np.abs(ax-.106),.50-v[:,1]))
g_=np.maximum(g_,MIN(tor,ax-.082,.030-np.abs(ax-.112),v[:,1]-.53));b_=np.maximum(b_,MIN(tor,.021-np.abs((v-(PEL*.75+CH*.25))@ta)));b_=np.maximum(b_,v[:,1]-.605)
m=np.clip(.5+np.stack([r_,g_,b_],1)*12,0,1)
add('suit',v,f,mask=m,mo=(steer(v,ST,'suit'),steer(v,-ST,'suit')))
# gloves with fingers round the rim
for s,n in((1,'L'),(-1,'R')):
    a0=s*1.22;pc=rimp(a0);j=J[n];tan=nrm(rimp(a0+.05)-rimp(a0-.05));out=nrm(pc-SW)
    palm=pc+SA*.030+out*.014;wr=j['wr']
    def glove(p):
        d=cap(p,wr,wr+(palm-wr)*.55,.040,.036)[0];d=smin(d,ell(p,palm,V(.043,.021,.039),np.stack([tan,SA,out],1)),.02)
        for k in range(4):
            o=tan*((k-1.5)*.0205);A=pc+o+out*.034+SA*.014;B=pc+o+out*.026-SA*.020;C=pc+o-out*.004-SA*.028;D=pc+o-out*.027-SA*.010
            for a,b in((palm+o*.9+out*.012,A),(A,B),(B,C),(C,D)):d=smin(d,cap(p,a,b,.0112,.0105)[0],.006)
        th=pc+tan*s*0-out*.022+SA*.022
        d=smin(d,cap(p,palm-out*.018,th+wv*.018,.0135,.0125)[0],.010);d=smin(d,cap(p,th+wv*.018,pc-out*.028+wv*.040-SA*.002,.0125,.011)[0],.006)
        return d-noise(p,90,12)*.0007
    c=(palm+wr)/2;gv,gf=mc(glove,c-.12,c+.12,.0034);gv,gf=decim(gv,gf,[4500,500][LOD])
    t=(gv-wr)@nrm(palm-wr);gm=np.clip(.5+12*np.stack([((gv-palm)@SA)-.012,.018-t,t*0-1],1),0,1)
    add('glove',gv,gf,mask=gm,mo=(steer(gv,ST,'hand'),steer(gv,-ST,'hand')))
    # boots
    a,t=j['ank'],j['toe'];heel=a+V(0,-.052,.012);d1=nrm(t-heel)
    def boot(p):
        d=cap(p,a+nrm(j['knee']-a)*.075,a,.047,.047)[0];d=smin(d,ell(p,heel+V(0,.018,.0),V(.037,.038,.042)),.03);d=smin(d,cap(p,a+V(0,-.015,.02),t-V(0,.02,.0),.040,.036)[0],.03);d=smin(d,ell(p,t,V(.042,.052,.031)),.02)
        up=nrm(j['knee']-a);return d-np.sin((p@up)*210)*.0012*np.exp(-(np.linalg.norm(p-a,axis=-1)/.06)**2)
    bv,bf=mc(boot,V(min(a[0],t[0])-.09,.04,.94),V(max(a[0],t[0])+.09,.34,1.26),.005);bv,bf=decim(bv,bf,[3500,500][LOD])
    q=(bv-heel)@nrm(np.cross(V(1,0,0),d1));bm=np.clip(.5+12*np.stack([q*0-1,np.minimum(bv[:,1]-a[1]-.045,a[2]+.03-bv[:,2]),q-.036],1),0,1);add('boot',bv,bf,mask=bm)
# ---------- helmet, own origin at head centre ----------
def hel(p):
    d=ell(p,V(0,.012,-.008),V(.126,.138,.150));d=smin(d,ell(p,V(0,-.062,.052),V(.098,.074,.108)),.045);d=smin(d,ell(p,V(0,-.055,-.045),V(.108,.082,.095)),.05)
    return np.maximum(d,-(p[...,1]+.128))
def ray(dirs,f):
    lo=np.zeros(dirs.shape[:-1]);hi=lo+.3
    for _ in range(26):
        mid=(lo+hi)/2;i=f(dirs*mid[...,None])<0;lo=np.where(i,mid,lo);hi=np.where(i,hi,mid)
    return lo
def sph(ph,th):return np.stack([np.sin(ph)*np.cos(th),np.sin(th),np.cos(ph)*np.cos(th)],-1)   # ph 0 = front, + = left
TH=np.sort(np.r_[np.linspace(-1.30,1.5707,64),-.33,-.315,.30,.315]);PH=np.linspace(-np.pi,np.pi,97)
gp,gt=np.meshgrid(PH,TH);D=sph(gp,gt);r=ray(D,hel)
def port(ph,th):  # 1 inside eye port
    w=1.36-.25*np.clip((th-.0)/.33,-1,1)**2;return (np.abs(ph)<w)&(th>-.325)&(th<.31)
sp=np.exp(-((gt-.62)/.09)**2)*np.exp(-((np.abs(gp)-np.pi)/.75)**2)*.016;r=r+sp
r=r+np.exp(-((gt+.46)/.05)**2)*np.exp(-(gp/.30)**2)*-.006
P=D*r[...,None];nx=len(PH);ny=len(TH);idx=lambda i,k:i*nx+k
ff=[(idx(i,k),idx(i,k+1),idx(i+1,k+1),idx(i+1,k)) for i in range(ny-1) for k in range(nx-1)]
add('helmet',P.reshape(-1,3),ff,uv=np.stack([.5-gp/(2*np.pi),(gt+1.5708)/np.pi],-1).reshape(-1,2))
def patch(g,ph0,th0,th1,off,n=56,m=14,edge=.0):
    a=np.linspace(-1,1,n);b=np.linspace(0,1,m);A,B=np.meshgrid(a,b);th=th0+(th1-th0)*B
    # rounded sides
    w=ph0*(1-.10*np.abs(2*B-1)**3);ph=A*w;D=sph(ph,th);rr=ray(D,hel);e=np.minimum(np.minimum(B,1-B)*m/1.2,np.minimum(A+1,1-A)*n/2/1.2);rr=rr+off*np.clip(e,0,1)-.002*(e<.01)
    P=D*rr[...,None];add(g,P.reshape(-1,3),[(i*n+k,i*n+k+1,(i+1)*n+k+1,(i+1)*n+k) for i in range(m-1) for k in range(n-1)],uv=np.stack([A*.5+.5,B],-1).reshape(-1,2))
patch('hblack',1.47,-.385,.375,.0022);patch('visor',1.40,-.335,.325,.0058)
for s in(1,-1):
    d=sph(np.array(s*1.50),np.array(-.02));q=d*ray(d[None],hel)[0];rev('hblack',[(0,.0),(-.002,.021),(.006,.020),(.009,.016),(.009,0)],q,d,24)
for ph,th,sz in((0,-.62,(.050,.014,.01)),(.0,.92,(.05,.02,.010)),(.42,.82,(.026,.012,.008)),(-.42,.82,(.026,.012,.008))):
    d=sph(np.array(ph),np.array(th));q=d*ray(d[None],hel)[0];u=nrm(np.cross(V(0,1,0),d));box('hblack',q,sz,.004,np.stack([u,np.cross(d,u),d],1),3)
# neck brace + helmet strap area
rev('hblack',[(-.028,.098),(-.034,.12),(-.012,.135),(.018,.128),(.022,.105),(0,.092)],NK+V(0,.052,.008)-HEAD,(0,1,.10),36,closed=True)

# ---------- to Blender ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;objs={}
for g,L in parts.items():
    vs=[];fs=[];uv=[];mk=[];m1=[];m2=[];o=0
    for v,f,u,m,mo in L:
        n=len(v);vs.append(v);fs+=[[i+o for i in q] for q in f];o+=n
        uv.append(u if u is not None else np.stack([v[:,0]*2+v[:,2]*.7,v[:,1]*2+v[:,2]*.7],1));mk.append(m if m is not None else np.zeros((n,3)))
        m1.append(mo[0] if mo else np.zeros((n,3)));m2.append(mo[1] if mo else np.zeros((n,3)))
    v=np.concatenate(vs);B=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1)
    me=bpy.data.meshes.new(g);me.from_pydata(B(v).tolist(),[],fs);u=np.concatenate(uv);l=me.uv_layers.new(name='UVMap')
    li=np.array([q.vertex_index for q in me.loops]);l.data.foreach_set('uv',u[li].ravel().astype('f4'))
    mk=np.concatenate(mk);ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.c_[mk,np.ones(len(mk))].ravel().astype('f4'))
    ob=bpy.data.objects.new(g,me);sc.collection.objects.link(ob);objs[g]=ob
    me.validate();me.update()
    if g in('body','seat') or g.startswith(('tyre','rim')) or True:
        import bmesh;b=bmesh.new();b.from_mesh(me)
        if g in('body','seat') or g in('suit','glove','boot'):pass
        bmesh.ops.recalc_face_normals(b,faces=b.faces) if g not in('helmet','visor') and not g.startswith('tyre') else None;b.to_mesh(me);b.free()
    if any(np.abs(x).max()>0 for x in m1):
        ob.shape_key_add(name='Basis')
        for nm,mm in(('steerL',m1),('steerR',m2)):
            k=ob.shape_key_add(name=nm,from_mix=False);k.data.foreach_set('co',B(v+np.concatenate(mm)).ravel().astype('f4'))
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if g not in('suit','glove','boot','helmet','visor','body'):me.set_sharp_from_angle(angle=math.radians(38))
    if g=='body':me.set_sharp_from_angle(angle=math.radians(62))
    mat=bpy.data.materials.new(g);me.materials.append(mat)
for g in objs:
    if 'tyreF' in g or g=='rimF':objs[g]['wheel']='F'
print({g:len(o.data.polygons) for g,o in objs.items()})

# static decimation for the far version
if LOD:
    for g,o in objs.items():
        if g in('suit','glove','boot'):continue
        n=len(o.data.polygons);t={'body':1800,'helmet':700,'visor':120,'frame':500,'tyreF':260,'tyreR':260,'rimF':120,'rimR':120,'seat':200,'wheelgrip':120,'exhaust':150,'hose':60,'steel':250}.get(g,120)
        if n*2>t:
            mo=o.modifiers.new('d','DECIMATE');mo.ratio=min(1,t/(n*2));bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.wm.save_as_mainfile(filepath=f'/home/user/game/build/kart{LOD}.blend')
