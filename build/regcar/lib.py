# Small modelling kit: every piece is points + faces + picture coordinates, sorted by "group:material". x = driver's left, y up, z forward, metres.
import numpy as np, math, json
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
T=json.load(open('/home/user/game/regcar/build/tex.json'));LAYERS=T['layers'];SIZE=T['size'];TILES=T['tiles']
cr2=lambda a,b:a[0]*b[1]-a[1]*b[0]
V=lambda *a:np.array(a,float);nrm=lambda v:np.asarray(v,float)/(np.linalg.norm(v)+1e-12)
class K:LOD=0
parts={};GROUPS={}
class Or(list):pass         # faces that already look the right way
# colour (linear), metalness, roughness, clear coat, surface layer (-1 = sticker sheet, -2 = tread; 20.. = glows: 20 rain light, 21 brake disc, 22 display)
MAT=dict(paint=([1,1,1],0,.4,1,-3),carbon=([.040,.041,.043],.0,.42,1,'carbon'),carbonm=([.034,.035,.037],.0,.50,.18,'carbon'),black=([.016,.016,.017],0,.5,0,'plastic'),gap=([.003,.003,.003],0,.9,0,'plastic'),steel=([.52,.52,.52],1,.30,0,'machined'),bolt=([.42,.41,.40],1,.34,0,'machined'),alloy=([.64,.64,.65],1,.33,0,'machined'),
 cast=([.36,.36,.365],.92,.52,0,'cast'),magnesium=([.13,.125,.112],.75,.55,0,'cast'),anored=([.46,.018,.016],1,.30,0,'machined'),anoblue=([.02,.10,.44],1,.30,0,'machined'),anogold=([.58,.36,.10],1,.32,0,'machined'),anoblack=([.022,.022,.024],.6,.38,0,'machined'),
 rim=([.085,.086,.090],.80,.36,.45,'paint'),rimlip=([.60,.60,.61],1,.24,.3,'brushed'),disc=([.33,.32,.31],1,.30,0,21),disch=([.05,.05,.055],.5,.45,0,'machined'),caliper=([.50,.36,.13],.85,.40,0,'cast'),pad=([.06,.05,.045],0,.8,0,'cast'),
 arm=([.075,.077,.080],.30,.30,1,'carbon'),rubber=([.017,.017,.018],0,.72,0,'plastic'),hose=([.02,.02,.021],0,.5,0,'weave'),braid=([.36,.36,.37],.9,.40,0,'weave'),wood=([.20,.115,.055],0,.62,0,'wood'),core=([.62,.62,.64],.75,.5,0,'core'),exhaust=([.40,.36,.32],1,.36,0,'brushed'),
 suede=([.020,.020,.021],0,.94,0,'suede'),foam=([.022,.022,.024],0,.88,0,'suede'),belt=([.018,.075,.34],0,.62,0,'weave'),beltb=([.02,.02,.022],0,.62,0,'weave'),glass=([.62,.64,.66],1,.03,0,'paint'),decal=([1,1,1],0,.36,.4,-1),tyrew=([1,1,1],0,.74,0,-1),tyre=([.020,.020,.0205],0,.80,0,-2),
 rain=([.10,.004,.004],0,.18,1,20),screen=([1,1,1],0,.10,1,22),white=([.72,.72,.70],0,.4,.3,'plastic'),dayglow=([.95,.12,.01],0,.45,0,'plastic'),btnr=([.6,.012,.012],0,.35,.2,'plastic'),btng=([.02,.36,.06],0,.35,.2,'plastic'),btnb=([.02,.10,.55],0,.35,.2,'plastic'),btny=([.75,.42,.01],0,.35,.2,'plastic'),btnw=([.75,.75,.74],0,.35,.2,'plastic'))
def add(g,m,v,f,uv=None,fuv=None,sharp=40,tint=None,nor=None,fine=0):
    """uv per point or fuv per face corner; without either a box projection in metres. fine: 1 = near only, 2 = near and middle"""
    if fine and K.LOD>=fine:return
    sharp+=1000 if isinstance(f,Or) else 0;v=np.asarray(v,float).reshape(-1,3);f=[list(x) for x in f];ly=MAT[m][4]
    if uv is not None:uv=np.asarray(uv,float);fuv=[uv[x] for x in f];s=1 if ly in(-1,-3,22) else SIZE.get(ly,1)
    elif fuv is not None:s=1
    else:
        s=SIZE.get(ly,.2);fuv=[]
        for x in f:
            p=v[x];n=np.zeros(3)
            for i in range(1,len(p)-1):n=n+np.cross(p[i]-p[0],p[i+1]-p[0])
            k=int(np.argmax(np.abs(n)));fuv.append(p[:,[(2,1),(0,2),(0,1)][k]])
    t=np.ones((len(v),3)) if tint is None else np.broadcast_to(np.asarray(tint,float),(len(v),3))
    parts.setdefault(g+':'+m,[]).append((v,f,[np.asarray(u,float)/s for u in fuv],t,sharp,nor))
def mirror_last(g,m,g2=None,n=1):
    for v,f,u,t,s,nor in parts[g+':'+m][-n:]:parts.setdefault((g2 or g)+':'+m,[]).append((v*[-1,1,1],[x[::-1] for x in f],[q[::-1] for q in u],t,s,None if nor is None else nor*[-1,1,1]))
def orient(v,f,want):      # turn an open skin round as a whole so that it looks the way want(point) says
    v=np.asarray(v,float).reshape(-1,3);s=0
    for x in f[::max(1,len(f)//60)]:p=v[x];n=np.cross(p[1]-p[0],p[2]-p[0]);s+=np.dot(n,want(p.mean(0)))
    return Or(f if s>0 else [list(x)[::-1] for x in f])
class both:                        # with both(): everything added inside is added again on the other side; groups ending in L become R
    def __enter__(s):s.n={k:len(v) for k,v in parts.items()}
    def __exit__(s,*a):
        for k in list(parts):
            q=parts[k][s.n.get(k,0):]
            if not q:continue
            g,m=k.split(':');g2=g[:-1]+'R' if g[-1]=='L' else g
            if m in('decal','screen'):q2=[(v*[-1,1,1],[x[::-1] for x in f],[np.c_[u_[::-1,0],u_[::-1,1]] for u_ in u],t,sh,None) for v,f,u,t,sh,nor in q]
            else:q2=[(v*[-1,1,1],[x[::-1] for x in f],[u_[::-1] for u_ in u],t,sh,None if nor is None else nor*[-1,1,1]) for v,f,u,t,sh,nor in q]
            if m=='paint':      # lettering must not turn round: the right hand flap and end plates take their own pictures
                from body import CH
                def own(u_):
                    c=u_.mean(0)*2048
                    for a,b in(('epL','epR'),('rwL','rwR'),('fwL','fwR')):
                        (x,y,w,h),(x2,y2,_,_)=CH[a],CH[b]
                        if x<=c[0]<=x+w and y<=c[1]<=y+h:return np.c_[(x2+w-(u_[:,0]*2048-x)),(y2+u_[:,1]*2048-y)]/2048
                    return u_
                q2=[(v,f,[own(np.asarray(u_,float)) for u_ in u],*z) for v,f,u,*z in q2]
            parts.setdefault(g2+':'+m,[]).extend(q2)
Qn=lambda n,lo=3:max(lo,int(round(n*[1,.52,.34][K.LOD])))
def grid(m,n,cv=False,cu=False,flip=False):
    f=[]
    for i in range(m if cu else m-1):
        for k in range(n if cv else n-1):
            q=(k+1)%n;j=(i+1)%m;a=[i*n+k,i*n+q,j*n+q,j*n+k];f.append(a[::-1] if flip else a)
    return f
# ---- a value along the car: smooth curve through given points
class Cu:
    def __init__(s,z,v,sig=.035):
        z=np.asarray(z,float);v=np.asarray(v,float);o=np.argsort(z);z,v=z[o],v[o];s.a,s.b=z[0],z[-1];n=800;q=np.linspace(s.a,s.b,n);y=PchipInterpolator(z,v)(q)
        k=sig/(s.b-s.a)*n;p=int(4*k)+1;y=np.r_[2*y[0]-y[p:0:-1],y,2*y[-1]-y[-2:-p-2:-1]];s.q,s.y=q,gaussian_filter1d(y,k)[p:p+n]
    def __call__(s,z):return np.interp(z,s.q,s.y)
def section(P,F,ks,kc,closed=False):
    """P corner points (n,2), F how much of the neighbouring edges a corner rounds off (0 to .5). Returns points and for each the corner number"""
    n=len(P);out=[];tag=[];R=range(n) if closed else range(1,n-1)
    if not closed:out.append(P[0]);tag.append(0)
    a=lambda i:P[i%n];L=[]
    for i in R:
        p,q,r=a(i-1),a(i),a(i+1);L.append((q+(p-q)*F[i%n],q,q+(r-q)*F[i%n],i))
    prev=P[0] if not closed else L[-1][2]
    for s,q,e,i in L:
        for t in np.arange(1,ks)/ks:out.append(prev+(s-prev)*t);tag.append(i-.5)
        for t in np.arange(kc+1)/kc:out.append((1-t)**2*s+2*t*(1-t)*q+t*t*e);tag.append(i-.5+t)
        prev=e
    if not closed:
        for t in np.arange(1,ks+1)/ks:out.append(prev+(P[-1]-prev)*t);tag.append(n-1.5+t/2)
    return np.array(out),np.array(tag)
def tube(g,m,C,r,n=10,cap=True,uv=True,tint=None,fine=0,flat=1,up=None,sharp=40,sq=2):
    """pipe along points C; r number or list; flat <1 squeezes it along `up`"""
    C=np.asarray(C,float);M=len(C);r=np.broadcast_to(np.asarray(r,float),(M,));n=Qn(n,4 if K.LOD<2 else 3)
    Tn=np.gradient(C,axis=0);Tn/=np.linalg.norm(Tn,axis=1)[:,None]+1e-12;u=nrm(np.cross(Tn[0],up if up is not None else (V(0,1,0) if abs(Tn[0][1])<.9 else V(1,0,0))));v=[];q=[];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    for i in range(M):
        u=nrm(np.cross(Tn[i],up)) if up is not None else nrm(u-Tn[i]*np.dot(u,Tn[i]));w=np.cross(Tn[i],u)
        for k in range(n+1):
            a=2*math.pi*k/n;c,s_=math.cos(a),math.sin(a);c=math.copysign(abs(c)**(2/sq),c);s_=math.copysign(abs(s_)**(2/sq),s_);v.append(C[i]+u*c*r[i]-w*s_*r[i]*flat);q.append((k/n*2*math.pi*r.max(),L[i]))
    f=grid(M,n+1);v=np.array(v)
    if cap:
        for i,fl in((0,0),(M-1,1)):
            b=len(v);v=np.r_[v,v[i*(n+1):i*(n+1)+n]];q+=[(float(p[0]),float(p[1])) for p in v[b:,:2]];x=list(range(b,b+n));f.append(x if fl else x[::-1])
    add(g,m,v,f,uv=q,tint=tint,fine=fine,sharp=sharp)
def spline(P,n=8,closed=False):
    P=np.asarray(P,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[P,P[:1]] if closed else P,axis=0),axis=1)**.5)]
    from scipy.interpolate import CubicSpline
    n=Qn(n,2)*(len(P)-(0 if closed else 1));q=np.linspace(0,t[-1],n+1);c=CubicSpline(t,np.r_[P,P[:1]] if closed else P,bc_type='periodic' if closed else 'natural')(q);return c[:-1] if closed else c
def rot(ax,a):
    ax=nrm(ax);c,s=math.cos(a),math.sin(a);x,y,z=ax;return np.array([[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c)]])
def frame(d,up=V(0,1,0)):   # matrix whose third column points along d
    z=nrm(d);up=up if abs(np.dot(z,up))<.95 else V(1,0,0);x=nrm(np.cross(up,z));return np.stack([x,np.cross(z,x),z],1)
def lathe(g,m,prof,n=44,ax='x',at=(0,0,0),R=None,uvw=None,tint=None,fine=0,sharp=32,a0=0,a1=2*math.pi,uv=None):
    """profile (along axis, radius). uv='wall' gives u round, v along the profile (0..1) into tile uvw"""
    prof=np.asarray(prof,float);n=Qn(n,8);M=len(prof);full=abs(a1-a0-2*math.pi)<1e-6;v=[];q=[];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(prof,axis=0),axis=1))];Rm=prof[:,1].max()
    for i in range(M):
        for k in range(n+1):
            a=a0+(a1-a0)*k/n;v.append((prof[i][0],prof[i][1]*math.cos(a),prof[i][1]*math.sin(a)));t=k/n
            q.append((uvw[0]+uvw[2]*t,uvw[1]+uvw[3]*L[i]/L[-1]) if uvw else (t*2*math.pi*Rm,L[i]))
    v=np.array(v)
    if ax=='z':v=v[:,[1,2,0]]
    if ax=='y':v=v[:,[2,0,1]]
    if R is not None:v=v@np.asarray(R).T
    add(g,m,v+np.array(at),grid(M,n+1),uv=q,tint=tint,fine=fine,sharp=sharp)
def poly_inset(P,e):
    n=len(P);o=[]
    for i in range(n):
        a,b,c=P[i-1],P[i],P[(i+1)%n];d1,d2=nrm(b-a),nrm(c-b);n1,n2=V(-d1[1],d1[0]),V(-d2[1],d2[0]);h=n1+n2;o.append(b+h*e/max(.35,np.dot(h,n1)))
    return np.array(o)
def fillet(P,r,k=5):      # round the corners of a closed outline
    P=np.asarray(P,float);n=len(P);r=np.broadcast_to(np.asarray(r,float),(n,));o=[];k=Qn(k,1)
    for i in range(n):
        a,b,c=P[i-1],P[i],P[(i+1)%n];d=min(r[i],.48*np.linalg.norm(a-b),.48*np.linalg.norm(c-b));s,e=b+nrm(a-b)*d,b+nrm(c-b)*d
        if d<1e-5:o.append(b);continue
        for t in np.arange(k+1)/k:o.append((1-t)**2*s+2*t*(1-t)*b+t*t*e)
    return np.array(o)
def dense(P,d):          # closed outline with extra points so that no edge is longer than d
    P=np.asarray(P,float);o=[]
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)];n=max(1,int(math.ceil(np.linalg.norm(b-a)/d)));o+=[a+(b-a)*k/n for k in range(n)]
    return np.array(o)
def panel(g,m,P,th,fn,d=.03,bev=.0015,k=2,fine=0,uvf=None,sharp=35,face=None):
    """plate that may be bent: the faces are filled with a net of points d apart. fn(u,v,h) as in plate"""
    from scipy.spatial import Delaunay
    d*=[1,1.8,3.4][K.LOD];P=dense(P,d);ar=.5*np.sum(P[:,0]*np.roll(P[:,1],-1)-np.roll(P[:,0],-1)*P[:,1]);P=P if ar>0 else P[::-1];n=len(P);bev=max(min(bev,th*.499),1e-6);k=1 if K.LOD else k
    r=[(bev*(1-math.sin(math.pi/2*i/k)),th/2-bev*(1-math.cos(math.pi/2*i/k))) for i in range(k+1)];r=r+[(e,-h) for e,h in r[::-1]];Q0=poly_inset(P,r[0][0]);v=[fn(p[0],p[1],h) for e,h in r for p in (poly_inset(P,e) if e>1e-9 else P)];M=len(r);f=grid(M,n,cv=True)
    from matplotlib.path import Path
    lo,hi=Q0.min(0),Q0.max(0);gx,gy=np.meshgrid(np.arange(lo[0]+d/2,hi[0],d),np.arange(lo[1]+d/2,hi[1],d*.87));gx=gx+(np.arange(gx.shape[0])%2)[:,None]*d/2;I=np.c_[gx.ravel(),gy.ravel()];pa=Path(Q0);I=I[pa.contains_points(I)]
    if len(I):I=I[np.min(np.linalg.norm(I[:,None]-Q0[None],axis=2),1)>d*.45]
    A=np.r_[Q0,I];t=[x for x in Delaunay(A).simplices.tolist() if pa.contains_point(A[x].mean(0)) and abs(cr2(A[x[1]]-A[x[0]],A[x[2]]-A[x[0]]))>1e-9];b=len(v);v+=[fn(p[0],p[1],th/2) for p in I]+[fn(p[0],p[1],-th/2) for p in I]
    for x in t:
        x=x if cr2(A[x[1]]-A[x[0]],A[x[2]]-A[x[0]])>0 else x[::-1];f.append([i if i<n else b+i-n for i in x]);f.append([(M-1)*n+i if i<n else b+len(I)+i-n for i in x[::-1]])
    c=P.mean(0);e=[np.array(fn(c[0]+a,c[1]+b_,h))-fn(c[0],c[1],0) for a,b_,h in((.001,0,0),(0,.001,0),(0,0,.001))]
    if np.dot(np.cross(e[0],e[1]),e[2])<0:f=[x[::-1] for x in f]
    v=np.array(v)
    if face:          # face(centre, is it the front side) -> name of the chart; the edge goes with the back
        import body
        N=len(f);nr=(M-1)*n;return add(g,m,v,f,fuv=[body.ch(face(i>=nr and (i-nr)%2==0),v[x]) for i,x in enumerate(f)],sharp=sharp,fine=fine)
    add(g,m,v,f,uv=None if uvf is None else uvf(v),sharp=sharp,fine=fine)
def plate(g,m,P,th,fn,bev=.0015,k=2,fine=0,uvf=None,sharp=35,tint=None):
    """flat piece: closed outline P (2D), thickness th, fn(u,v,h)->point (h from -th/2 to th/2). Edges rounded. uvf(points)->uv"""
    P=np.asarray(P,float);area=.5*np.sum(P[:,0]*np.roll(P[:,1],-1)-np.roll(P[:,0],-1)*P[:,1]);P=P if area>0 else P[::-1];n=len(P);bev=max(min(bev,th*.499),1e-6);k=1 if K.LOD else k
    rings=[]
    for i in range(k+1):a=math.pi/2*i/k;rings.append((bev*(1-math.sin(a)),th/2-bev*(1-math.cos(a))))
    rings=rings+[(e,-h) for e,h in rings[::-1]];v=[]
    for e,h in rings:
        for p in poly_inset(P,e) if e>1e-9 else P:v.append(fn(p[0],p[1],h))
    v=np.array(v);M=len(rings);f=grid(M,n,cv=True)
    from mathutils.geometry import tessellate_polygon
    from mathutils import Vector
    t=tessellate_polygon([[Vector((p[0],p[1],0)) for p in poly_inset(P,rings[0][0])]]);t=[list(x) for x in t]
    q=poly_inset(P,rings[0][0])
    for x in t:
        a,b,c=q[x[0]],q[x[1]],q[x[2]];s=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);x=x if s>0 else x[::-1];f.append(x);f.append([(M-1)*n+i for i in x[::-1]])
    # which way is out depends on fn
    e=np.array(fn(1,0,0))-fn(0,0,0),np.array(fn(0,1,0))-fn(0,0,0),(np.array(fn(0,0,1e-3))-fn(0,0,0))
    if np.dot(np.cross(e[0],e[1]),e[2])<0:f=[x[::-1] for x in f]
    # sides are wound for outward: check one
    add(g,m,v,f,uv=None if uvf is None else uvf(v),sharp=sharp,fine=fine,tint=tint)
def box(g,m,c,s,R=None,bev=.002,fine=0,sharp=35,uvf=None):
    s=np.asarray(s,float);R=np.eye(3) if R is None else np.asarray(R);c=np.asarray(c,float);P=[(-s[0]/2,-s[1]/2),(s[0]/2,-s[1]/2),(s[0]/2,s[1]/2),(-s[0]/2,s[1]/2)];P=fillet(P,min(bev*1.5,.3*min(s[:2])),2)
    plate(g,m,P,s[2],lambda a,b,h:c+R@V(a,b,h),bev=bev,fine=fine,sharp=sharp,uvf=uvf)
def cyl(g,m,a,b,r,n=12,bev=.0006,fine=0,r2=None,tint=None):
    a,b=np.asarray(a,float),np.asarray(b,float);L=np.linalg.norm(b-a);r2=r if r2 is None else r2;bev=min(bev,r*.4,L*.4)
    p=[(0,1e-5),(0,r-bev),(bev,r),(L-bev,r2),(L,r2-bev),(L,1e-5)] if K.LOD<1 and r>.013 else [(0,1e-5),(0,r),(L-bev,r2),(L,r2-bev),(L,1e-5)] if K.LOD<1 and r>.005 else [(0,1e-5),(0,r),(L,r2),(L,1e-5)];n_=n if r>.007 else min(n,9);R=frame(b-a)
    lathe(g,m,p,n_,'z',a,R,fine=fine,tint=tint)
def bolt(g,at,d,r=.004,h=.003,m='bolt',fine=1):
    if K.LOD>=fine:return
    at,d=np.asarray(at,float),nrm(d);R=frame(d);a=np.arange(8)*math.pi/4;q=[at+R@V(math.cos(t)*r*1.5,math.sin(t)*r*1.5,o) for o in(-.0005,h*.32) for t in a];add(g,'bolt',q,grid(2,8,cv=True)+[list(range(8,16))],sharp=20)
    a=np.arange(6)*math.pi/3;q=[at+R@V(math.cos(t)*r*k,math.sin(t)*r*k,o) for o,k in((h*.3,1),(h*1.05,1),(h*1.2,.86)) for t in a];add(g,m,q,grid(3,6,cv=True)+[list(range(12,18))],sharp=20)
def dzus(g,at,d,r=.0075,fine=1):   # quarter-turn fastener, flush
    at,d=np.asarray(at,float),nrm(d);R=frame(d);lathe(g,'alloy',[(.0002,r*1.12),(.0008,r),(.0008,r*.80),(.0002,r*.74),(.0004,r*.7),(.0004,1e-5)],12,'z',at,R,fine=fine)
    box(g,'gap',at+d*.0006,(r*1.1,r*.22,.0004),R@rot((0,0,1),float(at.sum()*40)),bev=.0001,fine=fine)
# ---- wing sections
def naca(c,t,m,p=.42,n=22,te=.0014):  # upside down: pressure side on top. points (along chord 0..c from the front, height), closed, starts at trailing edge top
    n=Qn(n,6);x=(1-np.cos(np.linspace(0,math.pi,n)))/2;yt=5*t*(.2969*np.sqrt(x)-.126*x-.3516*x**2+.2843*x**3-.1036*x**4)+te/c/2*x;yc=np.where(x<p,m/p**2*(2*p*x-x*x),m/(1-p)**2*(1-2*p+2*p*x-x*x))
    up=np.c_[x,-yc+yt];lo=np.c_[x,-yc-yt];return np.r_[up[::-1],lo[1:]]*c
def wing(g,m,S,uvf=None,cap=True,sharp=50,fine=0):
    """S list of (x, z of leading edge, y, chord, thickness, camber, angle up at the back in degrees[,twist axis])"""
    v=[];q=[];n=None
    for s in S:
        P=naca(s[3],s[4],s[5]);n=len(P);a=math.radians(s[6]);c,sn=math.cos(a),math.sin(a);X=P[:,0]*c-P[:,1]*sn;Y=P[:,0]*sn+P[:,1]*c
        v+=[(s[0],s[2]+y,s[1]-x) for x,y in zip(X,Y)];q+=[(s[0],p) for p in P[:,0]]
    M=len(S);fl=S[-1][0]>S[0][0];f=grid(M,n,flip=fl)
    # close the blunt trailing edge
    for i in range(M-1):a=[i*n+n-1,i*n,(i+1)*n,(i+1)*n+n-1];f.append(a[::-1] if fl else a)
    v=np.array(v);
    if cap:
        b=len(v);v=np.r_[v,v[:n],v[(M-1)*n:]];q=q+q[:n]+q[(M-1)*n:];h=n//2
        for o,w in((b,fl),(b+n,not fl)):
            for k in range(h):
                a=[o+k,o+k+1,o+n-2-k,o+n-1-k];a=[x for i,x in enumerate(a) if x not in a[:i]]
                if len(a)>2:f.append(a if not w else a[::-1])
    if isinstance(uvf,str):         # painted wings: lettering only on the side it is meant for, plain colour on the other
        import body
        fu=[]
        for x in f:
            p=v[x];nn=np.cross(p[1]-p[0],p[2]-p[0]);ks=[y%n for y in x];top=max(ks)<=n//2 and x[0]<M*n;nn=nn if (nn[1]>0)==top else -nn      # the first half of a section is its upper side
            if uvf=='rw':k='rwT' if top else 'rwF' if nn[2]<=0 or max(ks)-min(ks)>1 else 'sw2'
            else:k=('fwL' if p[:,0].mean()>0 else 'fwR') if top else uvf
            fu.append(body.ch(k,p))
        return add(g,m,v,f,fuv=fu,sharp=sharp,fine=fine)
    add(g,m,v,f,uv=None if uvf is None else uvf(v),sharp=sharp,fine=fine)
def aero(g,m,a,b,chord,th,dirc=V(0,0,1),n=18,taper=1,fine=0,ends=.03):
    """streamlined arm from a to b, long side along dirc"""
    a,b=np.asarray(a,float),np.asarray(b,float);t=nrm(b-a);d=nrm(dirc-t*np.dot(dirc,t));w=np.cross(t,d);n=Qn(n,6);k=np.arange(n)*2*math.pi/n;S=[(math.cos(q)*.5+.06*math.cos(2*q),math.sin(q)*.5*(1+.18*math.cos(q))) for q in k];L=np.linalg.norm(b-a);v=[]
    st=[(0,.55,1.2),(ends/L,1,1),(1-ends/L,taper,1),(1,.55*taper,1.2)] if K.LOD<2 else [(0,1,1),(1,taper,1)]
    for s,c,h in st:
        for x,y in S:v.append(a+(b-a)*s+d*x*chord*c+w*y*th*h*(taper if s>.5 else 1))
    M=len(st);f=grid(M,n,cv=True,flip=True);f+=[list(range(n)),[(M-1)*n+i for i in range(n)][::-1]]
    add(g,m,v,f,sharp=50,fine=fine)
def rodend(g,p,d,r=.011,m='steel',fine=1):  # spherical joint seen from the side
    p,d=np.asarray(p,float),nrm(d);R=frame(d);w=r*.75
    lathe(g,m,[(-w*.5,r*.62),(-w*.5,r),(w*.5,r),(w*.5,r*.62)],16,'z',p,R,fine=fine);a=np.linspace(-1.0,1.0,7);lathe(g,'alloy',[(math.sin(q)*r*.62,math.cos(q)*r*.62) for q in a],14,'z',p,R,fine=fine);cyl(g,'bolt',p-d*w*.95,p+d*w*.95,r*.34,10,fine=fine)
