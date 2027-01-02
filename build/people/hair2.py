"""Haircuts of our own for people.js: every head of hair is some thousand narrow ribbons ("cards") with a few strands each, grown from the scalp of the average
head along a field of directions. Own work, no Blender. python3 hair2.py <in human_bin.json|human.bin> <out human.bin> [out human_bin.json] [style ...]
Adds to the table: 'locks' = list of cuts {k,id,n,kc,k2,nl,...}. For every cut: A (triangle of the skin the point hangs on) Q (place in it) O (offset, 1e-5 m)
N (turn of the hair there) D (light that gets in) for n*kc control points and then the points of the coarse shell; W (half width .05 mm) G (tint of the tuft) per card;
C how much of the skin is under hair, H the shade hair throws on the skin; L triangles of the shell."""
import json,zlib,base64,sys,os,time,numpy as np
import scipy.sparse as sp
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,map_coordinates
IN,OUT=sys.argv[1:3];OUTJ=sys.argv[3] if len(sys.argv)>3 and sys.argv[3].endswith('.json') else None;ONLY=[a for a in sys.argv[3:] if not a.endswith('.json')]
def ss(a,b,x):
    x=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return x*x*(3-2*x)
def unit(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
raw=base64.b64decode(json.load(open(IN))['base64']) if IN.endswith('.json') else open(IN,'rb').read()
r=zlib.decompress(raw);n_=int.from_bytes(r[:4],'little');h=json.loads(r[4:4+n_]);D_=r[4+n_:]
isarr=lambda v:isinstance(v,list) and len(v)==3 and isinstance(v[0],str) and isinstance(v[1],int)
arr={k:np.frombuffer(D_,v[0],v[2],v[1]).copy() for k,v in h.items() if isarr(v)};NR,nB=h['NR'],h['nB']
def csr(k):return sp.csr_matrix((arr[k+'W']/1e4,arr[k+'I'].astype(int),arr[k+'P'].astype(int)),(len(arr[k+'P'])-1,nB))
# ---- the average head where people.js puts it (place() and the neck in make())
P=arr['base'].reshape(-1,3).astype('f8');t,c=P[h['top']].copy(),P[h['chin']].copy();s=.232/(t[1]-c[1]);sk=P[np.array(h['skin'])];m=sk[:,1]>c[1]+.12/s
z0,z1=sk[m,2].min(),sk[m,2].max();mx=P[np.concatenate(h['eye']),0].mean();P=np.stack([(P[:,0]-mx)*s,P[:,1]*s+1.737-t[1]*s,P[:,2]*s-.004-(z0+z1)/2*s],1);S=csr('sk');X=S@P
sk=P[np.array(h['skin'])];m=(sk[:,1]>1.455)&(sk[:,1]<1.49)&(np.hypot(sk[:,0],sk[:,2])<.09);cx,cz=sk[m,0].mean(),sk[m,2].mean()
q=np.maximum(0,1.515-X[:,1]);X[:,1]-=q*ss(.030,-.012,X[:,2])
y=X[:,1].copy();k=1-ss(1.478,1.530,y);c_=-.010+.30*np.maximum(0,y-1.462)*k;x=X[:,0]-cx*k;z=X[:,2]+(c_-cz)*k;rr=np.hypot(x,z-c_);mm=.0505+.010*ss(1.470,1.500,y)+.2*ss(1.496,1.535,y)-.026*(1-ss(1.400,1.430,y));f=np.where(rr>mm,mm/np.maximum(rr,1e-9),1);ok=k>0;X[ok,0]=(x*f)[ok];X[ok,2]=((z-c_)*f+c_)[ok]
c=-.010+.30*(np.minimum(y,1.53)-1.462);z=X[:,2]-c;rr=np.hypot(X[:,0],z);mm=.0525+.040*ss(1.482,1.585,y);f=1+(mm/np.maximum(rr,1e-6)-1)*ss(-.004,-.036,z)*(1-ss(1.555,1.59,y));ok=(y>1.47)&(y<1.59)&(rr>mm)&(z<0);X[ok,0]*=f[ok];X[ok,2]=(c+z*f)[ok]
T=arr['pt'].reshape(-1,3).astype(int);o=t=0;E=np.zeros(nB)
for k_,kind,cc in h['shapes']:
    if kind!='m':
        if k_=='ear-wing+':
            ti=arr['ti'][t:t+cc].astype(int);E[ti]=np.sqrt(arr['tdx'][o:o+cc].astype(float)**2+arr['tdy'][o:o+cc].astype(float)**2+arr['tdz'][o:o+cc].astype(float)**2)
        t+=cc
    o+=cc
ear=ss(.10,.30,S@(E/E.max()))
fn=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]);Nv=np.zeros_like(X)
for i in range(3):np.add.at(Nv,T[:,i],fn)
Nv=unit(Nv);area=np.linalg.norm(fn,axis=1)/2;fc=X[T].mean(1)
good=(ear[T].max(1)<.02)&(fc[:,1]>1.44)&((fc*[1,1,1]-[0,1.62,-.01])*fn).sum(1).__gt__(0)&~((fc[:,2]>.02)&(fc[:,1]<1.56)&(np.abs(fc[:,0])<.03));gT=np.where(good)[0];gtree=cKDTree(fc[gT])
gv=np.unique(T[gT]);vtree=cKDTree(X[gv]);Ng=unit(Nv[gv])
def skull(p):
    "height over the skin (without the ears) and its direction"
    d,i=vtree.query(p,k=6);w=1/(d+.002)**2;w/=w.sum(-1,keepdims=True);n=unit((Ng[i]*w[...,None]).sum(-2));return (((p[...,None,:]-X[gv][i])*Ng[i]).sum(-1)*w).sum(-1),n
# ---- where hair grows: height of the line by the angle around the head
LINE={'m':[[0,1.680],[18,1.679],[32,1.683],[44,1.677],[54,1.660],[62,1.640],[69,1.618],[75,1.592],[90,1.586],[104,1.584],[118,1.550],[140,1.540],[180,1.536]],
      'f':[[0,1.677],[20,1.675],[36,1.670],[48,1.659],[58,1.641],[66,1.621],[72,1.607],[80,1.602],[90,1.600],[104,1.588],[118,1.552],[140,1.540],[180,1.534]]}
def azim(p):return np.degrees(np.arctan2(np.abs(p[...,0]),p[...,2]+.012))
def wob(p,a=1):x=p[...,0];return a*(.0022*np.sin(x*210+1.3)+.0016*np.sin(x*437+p[...,2]*300)+.0012*np.sin(p[...,1]*700+x*90))
def line(p,sex='m'):L=np.array(LINE[sex]);return np.interp(azim(p),L[:,0],L[:,1])+wob(p)
def over(p,sex='m'):return p[...,1]-line(p,sex)          # metres above the line
CROWN=np.array([-.012,1.728,-.052])
def rootset(rng,n,dens,sex='m'):
    w=area*(ear[T].max(1)<.35)*(fc[:,1]>1.50);c=rng.choice(len(T),n*9,p=w/w.sum());u=rng.random((n*9,2));f=u.sum(1)>1;u[f]=1-u[f];b=np.stack([1-u.sum(1),u[:,0],u[:,1]],1)
    p=(X[T[c]]*b[...,None]).sum(1);n0=unit((Nv[T[c]]*b[...,None]).sum(1));d=dens(p)*(ear[T[c]].max(1)<.10);k=(rng.random(len(p))<d)&((n0*(p-[0,1.62,-.01])).sum(1)>0);p,n0=p[k],n0[k]
    # even out: drop points that crowd others
    if len(p)>n:
        lo,hi=0,.02
        for _ in range(12):
            r=(lo+hi)/2;tr=cKDTree(p);keep=np.ones(len(p),bool);pr=tr.query_pairs(r,output_type='ndarray');pr=pr[np.lexsort((pr[:,1],pr[:,0]))] if len(pr) else pr
            for a,bb in pr:
                if keep[a]:keep[bb]=False
            if keep.sum()>n:lo=r
            else:hi=r
        r=lo;keep=np.ones(len(p),bool);pr=tr.query_pairs(r,output_type='ndarray');pr=pr[np.lexsort((pr[:,1],pr[:,0]))]
        for a,bb in pr:
            if keep[a]:keep[bb]=False
        ix=np.where(keep)[0][:n];p,n0=p[ix],n0[ix]
    _,nn=skull(p);return p,nn
def tang(v,n):return unit(v-(v*n).sum(-1,keepdims=True)*n)
def whorl(p,n,sw=.35):v=tang(p-CROWN,n);return unit(v+sw*np.cross(n,v))
def noise3(rng,f,a):
    K=rng.normal(size=(8,3))*f;ph=rng.random((8,3))*6.28;A=rng.normal(size=(8,3))*a/2.8
    return lambda p:sum(A[i]*np.sin((p@K[i])[...,None]+ph[i]) for i in range(8))
def march(p,n,L,flow,lift,top,M=22,g=.0,stiff=.75,floor=None,stop=None,smooth=2):
    """grow: L length, lift angle to the skin at the root (rad), top(p,t) height aimed at, g pull of weight, floor(p) pushes out of ears and shoulders"""
    N=len(p);d=flow(p,n);d=unit(n*np.sin(lift)[:,None]+d*np.cos(lift)[:,None]);Q=[p];st=L/M;run=np.ones(N)
    for i in range(M):
        t=(i+1)/M;p2=p+d*(st*run)[:,None];hh,nn=skull(p2);want=top(p2,t)
        low=want*.55;p2=p2+nn*(np.maximum(0,low*min(1,t*3)-hh)*.8)[:,None]
        if floor:p2=floor(p2,t)
        f=flow(p2,nn);pull=np.clip((want-hh)/.012,-1.2,1.0);pull=np.where(pull<0,pull*ss(1.555,1.625,p2[:,1]),pull);f=f+nn*pull[:,None]*.9+np.array([0,-1,0])*(g*t**.7)
        real=unit(p2-p+1e-12);d=unit(real*stiff+unit(f)*(1-stiff))
        if stop is not None:run=run*(1-stop(p2,t))
        p=p2;Q.append(p)
    Q=np.stack(Q,1)
    for _ in range(smooth):Q[:,1:-1]=Q[:,1:-1]*.5+(Q[:,:-2]+Q[:,2:])*.25
    return Q
def resample(Q,K,pw=1.):
    l=np.concatenate([np.zeros((len(Q),1)),np.cumsum(np.linalg.norm(np.diff(Q,axis=1),axis=2)+1e-7,1)],1);out=np.zeros((len(Q),K,3))
    for i in range(len(Q)):
        u=np.linspace(0,1,K)**pw*l[i,-1]
        for a in range(3):out[i,:,a]=np.interp(u,l[i],Q[i,:,a])
    return out
def clump(rng,Q,size,k,pw=1.2,tight=1.):
    "tufts: strands lean towards the nearest leading strand, the more the nearer to the tip"
    N=len(Q);M=max(2,int(N/size));c=rng.choice(N,M,replace=False);_,i=cKDTree(Q[c,0]).query(Q[:,0]+rng.normal(size=(N,3))*.001);g=Q[c][i];t=np.linspace(0,1,Q.shape[1])[None,:,None]
    kk=(k*(rng.random((N,1,1))*.5+.6)).clip(0,.97);return Q+(g-Q)*kk*t**pw,i
def curl(rng,Q,R,wl,ph=None,pw=.5,sub=None,jit=.15):
    "winds the way around itself; R radius, wl length of a turn"
    l=np.cumsum(np.concatenate([np.zeros((len(Q),1)),np.linalg.norm(np.diff(Q,axis=1),axis=2)],1),1);tn=unit(np.gradient(Q,axis=1));_,n=skull(Q[:,0]);a=unit(np.cross(tn,np.broadcast_to(n[:,None],tn.shape)+[.01,.02,.03]));b=np.cross(tn,a)
    N=len(Q);R=np.broadcast_to(np.asarray(R,float).reshape(-1,1),(N,1));ph=rng.random(N)*6.28 if ph is None else ph;w=6.283/np.asarray(wl*(1+jit*rng.normal(size=N)))[:,None]*rng.choice([-1,1],N)[:,None];t=np.linspace(0,1,Q.shape[1])[None]
    A=(w*l+ph[:,None]);r=R*t**pw;return Q+a*(np.cos(A)-np.cos(ph)[:,None])[...,None]*r[...,None]+b*(np.sin(A)-np.sin(ph)[:,None])[...,None]*r[...,None]
def nhead(p):
    "the turn of a round head of hair"
    c=np.stack([np.zeros(p.shape[:-1]),np.clip(p[...,1],1.50,1.640),np.full(p.shape[:-1],-.008)],-1);return unit(p-c+1e-9)
# things in the way: ears; shoulders and back
def ears(p,t=1,x0=.087):
    "hair lies over the ear"
    a=np.exp(-(((p[:,1]-1.598)/.040)**4+((p[:,2]+.012)/.032)**4));m=np.abs(p[:,0]);w=np.where((p[:,1]<1.66),a*x0,0);f=np.maximum(m,w)*np.where(p[:,0]<0,-1,1);q=p.copy();q[:,0]=f;return q
ZB=np.array([[1.28,-.131],[1.32,-.130],[1.36,-.126],[1.40,-.113],[1.44,-.097],[1.47,-.075],[1.49,-.045],[1.52,.010],[1.56,.060],[1.60,.10],[1.8,.2]])
def back(p,t=1):q=ears(p);zm=np.interp(q[:,1],ZB[:,0],ZB[:,1]);q[:,2]=np.where(q[:,2]>zm,q[:,2]+(zm-q[:,2])*.5,q[:,2]);return q
def brow(p,sex='f',amax=56,up=.001):
    "what is combed back does not run over the forehead and the temples"
    q=p.copy();a=azim(q);k=1-ss(amax-9,amax,a);up=up+.009*(np.arange(len(p))*.618%1)**1.5-.002;q[:,1]+=np.maximum(0,line(q,sex)+up-q[:,1])*k;return q
def face(p,xm=.071):
    "hair stays out of the face"
    q=brow(p);k=ss(.045,.065,q[:,2])*(1-ss(1.655,1.672,q[:,1]));m=np.abs(q[:,0]);q[:,0]=np.where(q[:,0]<0,-1,1)*np.maximum(m,xm*k);return q
def curt(p,d=0.):
    "a curtain: open in the middle of the forehead, over the temples, beside the cheeks"
    q=brow(p,'f',40);k=ss(.030,.055,q[:,2])*(1-ss(1.660,1.676,q[:,1]));m=np.abs(q[:,0]);xm=np.interp(q[:,1],[1.50,1.56,1.60,1.64,1.665],[.066,.068,.0655,.059,.046])-d;q[:,0]=np.where(q[:,0]<0,-1,1)*np.maximum(m,xm*k);return q
STY={}
def style(k,**o):
    def d(f):STY[k]=(f,o);return f
    return d
def pack(Q,hw,g=None,N=None,an=None,tint=None,ao=1.):
    n=len(Q);return dict(Q=Q,hw=np.broadcast_to(np.asarray(hw,float),(n,)).copy(),g=np.zeros(n) if g is None else g,N=N,an=an,ao=np.broadcast_to(np.asarray(ao,float),(n,)).copy())
def rt(rng,i,n=997):return rng.random(n)[np.asarray(i)%n]
def fine(rng,sex,n,flow,Kc,L=(.006,.014),hw=.0011,up=-.001):
    "short fine hair in front of the hairline, so that it has no edge"
    p,nn=rootset(rng,n,lambda p:(np.exp(-((over(p,sex)-up)/.003)**2)-.05)*(azim(p)<82),sex);l=rng.uniform(*L,len(p));Q=march(p,nn,l,flow,rng.uniform(.15,.5,len(p)),lambda p,t:np.full(len(p),.0032),M=8);return pack(resample(Q,Kc),hw,rng.random(len(p)))

# ============================================================ the cuts
def sideblend(p,sex='m'):
    "0 at the faded sides and the nape, 1 on top"
    a=azim(p);edge=np.interp(a,[0,40,60,90,130,180],[1.60,1.650,1.668,1.672,1.658,1.644]);return ss(0,.044,p[:,1]-edge)
def crop(rng,L1=.036,fade=(.0025,.015),K=4,n=5600,cl=(11,.72),fwd=.8,hi=.017):
    def flow(p,n):
        w=whorl(p,n,.3);b=sideblend(p);f=tang(np.array([0,-.15,1.])+np.stack([p[:,0]*2.5,0*p[:,0],0*p[:,0]],1),n);front=ss(-.045,.0,p[:,2])*b;return unit(w*(1-front*fwd)[:,None]+f*(front*fwd)[:,None]+nz(p)*.5)
    nz=noise3(rng,55,1.)
    p,n=rootset(rng,n,lambda p:ss(-.003,.005,over(p))*(.52+.48*(1-sideblend(p))),'m');b=sideblend(p);up=ss(0,.06,over(p))
    L=fade[0]+(fade[1]-fade[0])*up**1.3;L=L*(1-b)+b*L1*(rng.random(len(p))*.45+.72)*(1-.25*ss(.05,.10,p[:,2]));lift=(.42+.30*b)*rng.uniform(.7,1.3,len(p))+b*.25*ss(.03,.09,p[:,2])
    lift=lift+.35*np.exp(-(np.linalg.norm(p-CROWN,axis=1)/.016)**2);Q=march(p,n,L,flow,lift,lambda q,t:.0016+sideblend(q)*hi*(.45+.55*t),M=14,g=.15);Q=resample(Q,9);Q2,i=clump(rng,Q,cl[0],cl[1],1.0);b_=b[:,None,None];Q=Q+(Q2-Q)*b_;Q=curl(rng,Q,.0016*b+.0001,.035,pw=1);Q=resample(Q,K)
    return [pack(Q,(.00055+.0010*b)*rng.uniform(.8,1.25,len(p)),rt(rng,i)*b+(1-b)*rng.random(len(p))),fine(rng,'m',260,flow,K,(.006,.013),.0008,.002)]
@style('short01',kc=4,k2=5,w=1)
def _(rng):return crop(rng)
@style('short04',kc=5,k2=6,w=1)
def side(rng):
    K=5;px=.036;nz=noise3(rng,45,1.)
    def flow(p,n):
        w=whorl(p,n,.2);b=sideblend(p);a=1-ss(px-.004,px+.004,p[:,0]);L=tang(np.array([-1.,.05,.10])+np.array([0,0,-.55])*ss(.0,.09,p[:,2])[:,None],n);R=tang(np.array([.55,-1.,-.35]),n);f=L*a[:,None]+R*(1-a)[:,None];top=b*ss(-.085,-.035,p[:,2]);sd=tang(np.array([0,-1,-.45]),n)
        return unit(f*top[:,None]+(w*.5+sd*.5)*(1-top)[:,None]+nz(p)*.16)
    def part(p):return 1-.85*np.exp(-((p[:,0]-px)/.0022)**2)*ss(-.03,0,p[:,2])*ss(1.69,1.70,p[:,1])
    p,n=rootset(rng,4300,lambda p:ss(-.003,.005,over(p))*part(p)*(.7+.3*(1-sideblend(p))));b=sideblend(p);up=ss(0,.07,over(p));L=(.006+.022*up)*(1-b)+b*.062*(rng.random(len(p))*.3+.8);a=(p[:,0]<px)
    lift=.30+b*(.35+.35*np.exp(-((p[:,0]-px+.008)/.018)**2)*a+.3*ss(.05,.09,p[:,2]));Q=march(p,n,L,flow,lift*rng.uniform(.8,1.2,len(p)),lambda q,t:.002+.004*ss(1.60,1.66,q[:,1])+sideblend(q)*.013*(1-.35*t)*(rng.random(len(q))*.6+.6),g=.25,stiff=.72);Q=resample(Q,9);Q,i=clump(rng,Q,14,.62,1.1);Q=curl(rng,Q,.0009,.05,pw=1);Q=resample(Q,K)
    g=pack(Q,(.0010+.0007*b)*rng.uniform(.8,1.25,len(p)),rt(rng,i));return [g,stray(rng,g,110,.0035),fine(rng,'m',260,flow,K,(.006,.013),.0008,.002)]
@style('short02',kc=6,k2=8,w=1)
def messy(rng):
    K=6;nz=noise3(rng,38,1.);n2=noise3(rng,16,1.)
    def flow(p,n):
        w=whorl(p,n,.45);f=tang(np.array([-.28,-.35,1.]),n);front=ss(-.03,.03,p[:,2])*(1-ss(.045,.075,np.abs(p[:,0])));return unit(w*(1-front*.7)[:,None]+f*(front*.7)[:,None]+nz(p)*.42+n2(p)*.3)
    p,n=rootset(rng,2950,lambda p:ss(-.003,.005,over(p)));hi=ss(1.60,1.70,p[:,1]);L=(.030+.046*hi)*(rng.random(len(p))*.40+.75);fr=ss(.055,.085,p[:,2]);L=L*(1-.28*fr)
    Q=march(p,n,L,flow,(.55+.35*hi)*rng.uniform(.7,1.25,len(p)),lambda q,t:.004+.016*ss(1.60,1.69,q[:,1])*(rng.random(len(q))*.7+.5),g=.55,stiff=.74,floor=lambda q,t:ears(q,t,.084));Q=resample(Q,12);Q,i=clump(rng,Q,13,.70,1.1);Q=curl(rng,Q,.0030*rt(rng,i)+.0008,.060,ph=rt(rng,i)*6.28+rng.normal(size=len(p))*.5,pw=1);Q=resample(Q,K)
    g=pack(Q,.0020*rng.uniform(.6,1.25,len(p)),rt(rng,i));return [g,stray(rng,g,130,.005),fine(rng,'m',200,flow,K,(.010,.022))]
@style('buzz',kc=2,k2=2,w=.8)
def buzz(rng):
    nz=noise3(rng,40,1.);flow=lambda p,n:unit(whorl(p,n,.4)+nz(p)*.3)
    p,n=rootset(rng,13500,lambda p:ss(-.004,.006,over(p)));up=ss(0,.07,over(p));L=(.0022+.0036*up)*rng.uniform(.8,1.2,len(p));d=flow(p,n);a=rng.uniform(.5,.95,len(p));v=n*np.sin(a)[:,None]+d*np.cos(a)[:,None];Q=np.stack([p,p+v*L[:,None]],1)
    return [pack(Q,.00085,rng.random(len(p)))]
def coil(rng,n,L0,R,wl,K,hi,sex='m',hw=.0008,cl=10):
    nz=noise3(rng,120,1.);flow=lambda p,n:unit(whorl(p,n,.2)+nz(p)*.9)
    p,nn=rootset(rng,n,lambda p:ss(-.003,.005,over(p,sex)),sex);up=ss(0,.05,over(p,sex));L=(L0[0]+(L0[1]-L0[0])*up)*rng.uniform(.75,1.15,len(p));Q=march(p,nn,L,flow,rng.uniform(.9,1.5,len(p)),lambda q,t:hi(q)*(.3+.9*t),M=12,stiff=.85);Q=resample(Q,24)
    Q,i=clump(rng,Q,cl,.55,1.);Q=curl(rng,Q,R*rng.uniform(.7,1.2,len(p))*(.35+.65*up),wl,pw=.35,jit=.2);return pack(resample(Q,K),hw*rng.uniform(.8,1.3,len(p)),rt(rng,i)),flow
def cloud(rng,n,H,R,turns,K,sex='m',hw=.0008):
    "curls that fill the space up to height H(p) over the skin, most of them near the outside"
    p,nn=rootset(rng,n,lambda p:ss(-.004,.004,over(p,sex)),sex);n=len(p);top=H(p);dp=rng.random(n)**.30;c=p+nn*(top*dp)[:,None]+rng.normal(size=(n,3))*.0015;ax=unit(nn*rng.uniform(.2,1.2,n)[:,None]+rng.normal(size=(n,3))*.75);a=unit(np.cross(ax,rng.normal(size=(n,3))));b=np.cross(ax,a);u=np.linspace(0,1,K)[None];w=6.283*turns*rng.uniform(.7,1.2,n)[:,None]*u+rng.random(n)[:,None]*6.28;r=(R*rng.uniform(.6,1.25,n))[:,None]*(.75+.35*np.sin(u*5+w[:,:1]));h_=(R*rng.uniform(1.2,2.6,n))[:,None]*(u-.5)
    Q=c[:,None]+a[:,None]*(np.cos(w)*r)[...,None]+b[:,None]*(np.sin(w)*r)[...,None]+ax[:,None]*h_[...,None];_,i=cKDTree(c[::9]).query(c);return pack(Q,hw*rng.uniform(.8,1.3,n),rt(rng,i)*.6+rng.random(n)*.4,N=unit(nhead(Q)*.85+unit(Q-c[:,None])*.55))
@style('coils',kc=6,k2=7,w=1,q=.45,core=1)
def coils(rng):
    a,f=coil(rng,700,(.004,.013),.0016,.0100,6,lambda q:.003+.008*ss(1.62,1.68,q[:,1]));H=lambda p:.0015+.0125*ss(0,.045,over(p))*(.55+.45*ss(1.62,1.69,p[:,1]));return [a,cloud(rng,3000,H,.0024,1.05,6,hw=.0014)]
@style('afro',kc=7,k2=10,w=1,q=.50,core=1)
def afro(rng):
    a,f=coil(rng,450,(.014,.036),.0030,.0170,7,lambda q:.010+.026*ss(1.55,1.66,q[:,1]),'f',.0014,8);H=lambda p:.004+.036*ss(-.002,.030,over(p,'f'))*(.72+.28*ss(1.58,1.68,p[:,1]));return [a,cloud(rng,2000,H,.0046,1.1,7,'f',.0019)]
@style('twists',kc=8,k2=9,w=1)
def twists(rng):
    K=8;nz=noise3(rng,70,1.);flow=lambda p,n:unit(whorl(p,n,.2)+nz(p)*.45);p,n=rootset(rng,430,lambda p:ss(.0,.006,over(p)));up=ss(0,.05,over(p));L=(.012+.024*up)*rng.uniform(.85,1.15,len(p))
    Q=march(p,n,L,flow,rng.uniform(.8,1.2,len(p)),lambda q,t:.006+.012*ss(1.60,1.68,q[:,1]),M=14,g=.35,stiff=.8,floor=lambda q,t:ears(q,t,.084));Q=resample(Q,16);out=[];tn=unit(np.gradient(Q,axis=1));a=unit(np.cross(tn,np.broadcast_to(n[:,None],tn.shape)+[.01,.02,.03]));b=np.cross(tn,a);t=np.linspace(0,1,16)[None]
    for j in range(6):
        turns=L/.011;st=j*np.pi/3;ph=st+rng.normal(size=len(p))*.5;u=ph[:,None]+6.283*turns[:,None]*t;r=.0021*(1-.30*t**3)*(.55+.45*np.minimum(1,t*5));rr=rng.uniform(.75,1.15,len(p))[:,None];nn=a*np.cos(u)[...,None]+b*np.sin(u)[...,None];q=Q+nn*(r*rr)[...,None];out.append(pack(resample(q,K),.0015,rng.random(len(p)),N=unit(resample(nn,K)*.8+nhead(resample(q,K))*.6)))
    return out
def sleek(rng,tie,n,K,nh=.0045,sex='f',part=None):
    "combed tightly to one place"
    nz=noise3(rng,40,1.)
    def flow(p,n):
        v=tie-p;f=tang(v,n)
        # around the head instead of over the neck: first back and up
        return unit(f+np.array([0,.0,-.35])*ss(.02,.09,p[:,2])[:,None]+nz(p)*.10)
    def stop(p,t):return (np.linalg.norm(p-tie,axis=1)<.012).astype(float)
    p,nn=rootset(rng,n,lambda p:ss(-.002,.004,over(p,sex))*(.28+.72*(1-ss(.005,.020,over(p,sex)))),sex);dist=np.linalg.norm(p-tie,axis=1);L=np.minimum(dist*1.45+.01,.30);lay=rng.random(len(p))
    Q=march(p,nn,L,flow,np.full(len(p),.35),lambda q,t:.0016+nh*lay*(.5+t),M=40,stiff=.55,stop=stop,floor=lambda q,t:brow(q,sex,86));Q=resample(Q,14);Q,i=clump(rng,Q,9,.35,.8);Q=curl(rng,Q,.0007,.06,pw=.6);return pack(resample(Q,K,1.25),(.0016+.0011*ss(.004,.018,over(p,sex)))*rng.uniform(.7,1.2,len(p)),rt(rng,i)),flow
def loose(rng,n,K,L=(.05,.11),sex='f'):
    "wisps at the temples and in the neck"
    c=np.array([[sx*(.070+.004*j),1.652-.016*j,.044-.018*j] for sx in(-1,1) for j in range(3)]);_,i=vtree.query(c);c=X[gv][i];j=np.repeat(np.arange(len(c)),n);p=c[j]+rng.normal(size=(len(j),3))*.0070;_,ii=vtree.query(p);_,nn=skull(p);l=np.repeat(rng.uniform(*L,len(c)),n)*rng.uniform(.7,1.1,len(j));sd=np.sign(p[:,0])
    def flow(q,n):return unit(np.stack([sd*.15,-np.ones(len(q)),.28-q[:,2]*5],1))
    Q=march(p,nn,l,flow,np.full(len(p),.5),lambda q,t:np.full(len(q),.0045),g=.4,floor=lambda q,t:ears(q,t,.082));Q=resample(Q,12);Q,_=clump(rng,Q,n,.18,.8);Q=curl(rng,Q,.0050,.085,ph=j*1.7+rng.random(len(j))*1.5,pw=1.,jit=.05);return pack(resample(Q,K),.00034,rng.random(len(p)))
def tube(rng,C,R,n,K,Lr,wave=.003,hw=.0019,t0=None,core=.25):
    "strands along a bundle with middle line C(u), radius R(u); u 0-1"
    u0=rng.random(n)**1.5*.55 if t0 is None else t0;ln=rng.uniform(*Lr,n);u=np.clip(u0[:,None]+np.linspace(0,1,14)[None]*ln[:,None],0,1);a=rng.random(n)*6.283;r=np.sqrt(rng.random(n)*(1-core)+core);c=C(u);tn=unit(C(np.minimum(u+.01,1.01))-C(u-.01));sx=unit(np.cross(tn,np.array([.02,.03,1.])+0*tn));b=np.cross(tn,sx);w=a[:,None]+.5*np.sin(u*7+a[:,None]*2)*.4
    nn=sx*np.cos(w)[...,None]+b*np.sin(w)[...,None];Q=c+nn*(R(u)*r[:,None])[...,None]+wave*np.stack([np.sin(u*15+rt(rng,(a*3).astype(int),97)[:,None]*6),0*u,np.cos(u*13+a[:,None])],-1)*u[...,None];l=resample(np.concatenate([Q,nn],-1)[...,:3],K);ix=np.linspace(0,13,K).round().astype(int);return Q,l,nn[:,ix],r
def ring(rng,c,ax,R,K,n=34,w=.0016):
    ax=unit(ax);a=unit(np.cross(ax,[1,.2,.1]));b=np.cross(ax,a);j=np.arange(n);u=j/n*6.283*3+np.linspace(0,1,K)[:,None]*1.5;u=u.T;o=(rng.random(n)-.5)*.008;nn=a*np.cos(u)[...,None]+b*np.sin(u)[...,None];return pack(c+nn*(R+.0015)+ax*o[:,None,None],w,np.zeros(n),N=nn,ao=.10)
@style('pony',kc=7,k2=8,w=1)
def pony(rng):
    K=7;tie=np.array([0,1.680,-.1135]);a,f=sleek(rng,tie,1900,K);pts=np.array([[0,1.680,-.110],[0,1.688,-.136],[0,1.670,-.160],[0,1.625,-.176],[.002,1.565,-.183],[.004,1.505,-.184],[.004,1.445,-.178],[.003,1.395,-.168]]);us=np.linspace(0,1,len(pts));from scipy.interpolate import CubicSpline;cs=CubicSpline(us,pts);C=lambda u:cs(u)
    R=lambda u:np.interp(u,[0,.08,.16,.35,.6,.85,1],[.011,.010,.014,.024,.026,.018,.008]);Q,l,nn,r=tube(rng,C,R,900,K,(.45,1.0),.0035);b=pack(l,.0021*rng.uniform(.7,1.2,900),rng.random(900),N=nn,an=tie,ao=.35+.65*r)
    return [a,b,ring(rng,np.array([0,1.685,-.124]),np.array([0,.25,-1]),.0115,K),loose(rng,15,K),fine(rng,'f',520,f,K,(.014,.038),.0012)]
@style('braid',kc=7,k2=8,w=1)
def braid(rng):
    K=7;tie=np.array([0,1.560,-.088]);a,f=sleek(rng,tie,1900,K,.0055);from scipy.interpolate import CubicSpline;pts=np.array([[0,1.575,-.092],[0,1.535,-.116],[0,1.49,-.128],[0,1.44,-.132],[0,1.38,-.147],[0,1.32,-.155],[0,1.26,-.155]]);cs=CubicSpline(np.linspace(0,1,7),pts);out=[a];LT=.325;tu=LT/.058
    for j in range(3):
        ph=j*2.0944
        def C(u):c=cs(np.clip(u,-.02,1.02));A=6.283*tu*u+ph;k=(ss(-.02,.08,u)*(1-.35*u))[...,None];return c+np.stack([.0125*np.sin(A),0*u,.0068*np.sin(2*A)],-1)*k
        R=lambda u:.0088*(1-.38*u);n=390;t0=rng.random(n)*1.0-.06;Q,l,nn,r=tube(rng,C,R,n,K,(.14,.22),.0006,t0=t0.clip(0,.86),core=.55);out.append(pack(l,.0017*rng.uniform(.7,1.2,n),rng.random(n),N=nn,an=tie,ao=(.45+.55*r)))
    C=lambda u:np.array([0,1.262,-.155])+np.stack([0*u,-.055*u,.004*u],-1);Q,l,nn,r=tube(rng,C,lambda u:.006+.006*np.sin(np.clip(u,0,1)*2.6),110,K,(.6,1.),.002,t0=np.zeros(110));out.append(pack(l,.0014,rng.random(110),N=nn,an=tie,ao=.6+.4*r));out.append(ring(rng,np.array([0,1.262,-.155]),np.array([0,-1.,0]),.0058,K,26));out+=[loose(rng,13,K),fine(rng,'f',520,f,K,(.014,.038),.0012)];return out
def fall(rng,n,K,end,px,Lmax,vol,sex='f',wave=.004,wl=.11,floor=back,cl=14,inw=0.,fringe=0):
    "hair that hangs: from the parting to the sides and down, until it reaches end(p)"
    nz=noise3(rng,30,1.)
    def side_(p):return 1-ss(px-.003,px+.003,p[:,0])
    sgn=None
    def flow(p,n):
        sd=sgn if sgn is not None and len(sgn)==len(p) else np.where(p[:,0]<px,-1,1);top=ss(1.665,1.70,p[:,1]);bk=1-ss(-.085,-.02,p[:,2]);fr_=ss(.050,.075,p[:,2])*(1-ss(.045,.065,np.abs(p[:,0])));v=np.stack([sd*(1-.75*bk),-.25-.6*bk-.55*fr_,(-.30-.55*ss(.03,.09,p[:,2]))*(1-.5*fr_)],1);dn=np.stack([-inw*sd*(1-ss(1.535,1.60,p[:,1])),-np.ones(len(p)),-.10-.55*ss(.030,.058,p[:,2])],1);return unit(tang(v,n)*top[:,None]+dn*(1-top)[:,None]+nz(p)*.10)
    def part(p):return 1-.7*np.exp(-((p[:,0]-px)/.0012)**2)*ss(-.05,-.02,p[:,2])*ss(1.685,1.70,p[:,1])
    p,nn=rootset(rng,n,lambda p:ss(-.002,.004,over(p,sex))*part(p)*(.5+.5*(1-ss(.006,.022,over(p,sex)))),sex);sgn=np.where(p[:,0]<px,-1,1);lay=rng.random(len(p));up=ss(1.56,1.72,p[:,1]);H=vol*(.22+.42*up+.36*lay)
    yend=end(p)+rng.normal(size=len(p))*.006-rng.random(len(p))**4*-.05
    def stop(q,t):return (q[:,1]<yend).astype(float)
    Q=march(p,nn,np.full(len(p),Lmax),flow,(.6+.45*ss(.05,.085,p[:,2])),lambda q,t:.002+H*ss(0,.25,t),M=46,g=.55,smooth=5,stiff=.72,floor=lambda q,t:curt(floor(q,t)),stop=stop);Q=resample(Q,22,1.4);Q,i=clump(rng,Q,cl,.55,1.3);rc=rt(rng,i);Q=curl(rng,Q,wave*(.5+rc),wl,ph=rc*6.28+rng.normal(size=len(p))*.35,pw=1.,jit=.04)
    Q=np.stack([floor(Q[:,j]) for j in range(Q.shape[1])],1);Q=np.stack([curt(Q[:,j],.002) for j in range(Q.shape[1])],1);return pack(resample(Q,K,1.55),.0027*rng.uniform(.65,1.25,len(p)),rc),flow
def stray(rng,g,n,a=.006):
    "single strands that leave the others"
    i=rng.choice(len(g['Q']),n,replace=False);Q=g['Q'][i].copy();K=Q.shape[1];t=np.linspace(0,1,K)[None,:,None]**1.4;w=rng.normal(size=(n,1,3))*a*t+rng.normal(size=(n,K,3))*a*.3*t;w+=nhead(Q)*np.abs(rng.normal(size=(n,1,1)))*a*1.2*t;return pack(Q+w,.0006,rng.random(n))
@style('long',kc=8,k2=11,w=1)
def long_(rng):
    a,f=fall(rng,1950,8,lambda p:1.365+.05*ss(.0,.09,p[:,2])+.02*np.abs(p[:,0])/.07,-.012,.48,.013);return [a,stray(rng,a,110),fine(rng,'f',420,f,8,(.005,.013),.0005,.0025)]
@style('bob',kc=7,k2=10,w=1)
def bob(rng):
    a,f=fall(rng,2150,7,lambda p:1.537-.012*ss(.0,.09,p[:,2]),.026,.27,.016,wave=.0018,wl=.14,floor=lambda q,t=1:ears(q),inw=.55);return [a,stray(rng,a,110),fine(rng,'f',420,f,7,(.005,.013),.0005,.0025)]

# ============================================================ finish: light inside the hair, anchors, shell
def finish(k,f,o):
    t0=time.time();rng=np.random.default_rng(abs(hash_(k)));G=f(rng);Kc=o['kc'];Q=np.concatenate([g['Q'] for g in G]);hw=np.concatenate([g['hw'] for g in G]);tint=np.concatenate([g['g'] for g in G]);aok=np.concatenate([g['ao'] for g in G])
    N=np.concatenate([nhead(g['Q']) if g['N'] is None else g['N'] for g in G]);own=np.concatenate([np.full(len(g['Q']),g['N'] is not None) for g in G]);an=np.concatenate([np.full((len(g['Q']),3),np.nan) if g['an'] is None else np.tile(g['an'],(len(g['Q']),1)) for g in G]);assert not np.isnan(Q).any(),k
    # skin under the points: nothing may dive into it
    lowy=Q[...,1]>1.53;hh,nn=skull(Q.reshape(-1,3));hh=hh.reshape(Q.shape[:2]);nn=nn.reshape(Q.shape);t=np.linspace(0,1,Kc)[None];need=np.where(t==0,-.0006,.0008);push=np.clip(need-hh,0,.01)*lowy*np.isnan(an[:,:1]);Q=Q+nn*push[...,None]
    if k in('short01','short02','short04','twists','pony','braid'):   # short hair ends above the ear, no loose tips inside it
        keep=~((Q[...,1]>1.552)&(Q[...,1]<1.613)&(np.abs(Q[...,0])>.071)&(Q[...,2]>-.036)&(Q[...,2]<.016)).any(1);print(k,'over the ear',(~keep).sum());Q,hw,tint,N,an,aok,own=[v[keep] for v in(Q,hw,tint,N,an,aok,own)]
    sh=rng.permutation(len(Q));Q,hw,tint,N,an,aok,own=Q[sh],hw[sh],tint[sh],N[sh],an[sh],aok[sh],own[sh];n=len(Q)
    # how much hair lies between a point and the open air, on a grid of 3 mm
    lo=np.array([-.16,1.18,-.23]);vs=.003;dim=(np.array([.16,1.80,.16])-lo)/vs;dim=dim.astype(int)+1;V=np.zeros(dim);u=np.linspace(0,1,40);fq=np.stack([np.stack([np.interp(u,np.linspace(0,1,Kc),Q[i,:,a]) for a in range(3)],-1) for i in range(n)]);seg=np.linalg.norm(np.diff(Q,axis=1),axis=2).sum(1)/40;w=(seg*hw*2*.55)[:,None]*np.ones((1,40));ix=((fq-lo)/vs).astype(int).clip(0,dim-1);np.add.at(V,(ix[...,0],ix[...,1],ix[...,2]),w);V=gaussian_filter(V/vs**3,.9)   # square metres of hair per cubic metre
    def inside(p,n_,far=.045):
        tot=0
        for d in np.arange(.5,far/vs):tot=tot+map_coordinates(V,(((p+n_*d*vs)-lo)/vs-.5).reshape(-1,3).T,order=1).reshape(p.shape[:-1])*vs
        return tot
    up=np.array([0,1.,0]);od=(inside(Q+N*.001,N)+inside(Q+N*.001,unit(N+up*.9)))/2;yb=np.clip(((Q[...,1]-1.2)/.55*16).astype(int),0,15)
    for b in np.unique(yb):m=yb==b;lo_,md=np.quantile(od[m],[.14,.62]);od[m]=np.maximum(0,od[m]-lo_)/max(md-lo_,.25 if not own.any() else .15)
    ao=np.exp(-od*.85);ao=(ao*.93+.07)*aok[:,None]
    # shade on the skin and how much of it is covered
    sv=X;far=np.minimum(np.exp(-.55*(inside(sv+Nv*.002,Nv)+inside(sv+Nv*.002,unit(Nv+[0,.9,.45])))/1.0),1);H=(1-far)*(sv[:,1]>1.40)
    sex='f' if k in('afro','pony','braid','long','bob') else 'm';ov=over(X,sex);C=(ss(-.011,.007,ov) if k in('pony','braid','long','bob') else ss(-.006,.006,ov))*(1-ear);
    if k=='buzz':C=C*(.50+.24*ss(0,.05,ov))
    elif k=='short01':C=C*(.42+.32*ss(0,.035,ov)+.30*sideblend(X))
    elif k=='short04':C=C*(.62+.38*ss(0,.03,ov))
    H=np.where(C>.9,H*(.35 if k in('pony','braid','long','bob') else 1),H);pt=dict(short04=.036,long=-.012,bob=.026).get(k);C=C if pt is None else C*(1-(.72 if k=='short04' else .45)*np.exp(-((X[:,0]-pt)/(.0025 if k=='short04' else .0016))**2)*ss(-.022,.005,X[:,2])*ss(1.685,1.70,X[:,1]));back_=(X[:,1]>1.52)&((Nv*(X-[0,1.62,-.01])).sum(1)>0);C=C*back_;H=H*((Nv*(X-[0,1.62,-.01])).sum(1)>-.2)
    # ---- the shell for far away and for shadows: outer face of the hair as seen from the middle of the head
    cen=np.array([0,1.625,-.012]);NA,NE=30,17;el=np.linspace(np.pi/2,-1.28,NE);az=np.arange(NA)/NA*2*np.pi;dirs=np.stack([np.cos(el)[:,None]*np.sin(az)[None],np.repeat(np.sin(el)[:,None],NA,1),np.cos(el)[:,None]*np.cos(az)[None]],-1)
    pq=fq[(~own)|(k=='twists')].reshape(-1,3)[::3];rel=pq-cen;rad=np.linalg.norm(rel,axis=1);tr=cKDTree(rel/rad[:,None]);body=X[good_v];br=np.linalg.norm(body-cen,axis=1);tb=cKDTree((body-cen)/br[:,None]);d,i=tb.query(dirs.reshape(-1,3));skr=np.where(d<.15,br[i],.05).reshape(NE,NA)
    def shell(q):
        R=skr-.006;ok=np.zeros((NE,NA),bool)
        for e in range(NE):
            for a in range(NA):
                j=tr.query_ball_point(dirs[e,a],.115)
                if len(j)>25:R[e,a]=max(skr[e,a]+.001,np.quantile(rad[j],q)-.0008);sp0=cen+dirs[e,a]*skr[e,a];ok[e,a]=len(tr.query_ball_point(dirs[e,a],.05 if not o.get('core') else .09))>6 and (azim(sp0)>60 or over(sp0,sex)>.005)
        v=(cen+dirs*R[...,None]).reshape(-1,3);ok=ok.reshape(-1);tri=[]
        for e in range(NE-1):
            for a in range(NA):
                b=(a+1)%NA;p0,p1,p2,p3=e*NA+a,e*NA+b,(e+1)*NA+a,(e+1)*NA+b
                for tq in([p0,p2,p1],[p1,p2,p3]):
                    if ok[tq].sum()>=2 and not(e==0 and tq==[p0,p2,p1]):tri.append(tq)
        return v,ok,np.array(tri)
    sp_,okv,tri=shell(.84);ncore=0;lightv=np.where(okv,.62,.1)
    if o.get('core'):
        v2,o2,t2=shell(.58);ov_=over(v2-dirs.reshape(-1,3)*.01,sex);cr=(o2&(ov_>.012)&(v2[:,1]>1.56))[t2].all(1);tri=np.concatenate([t2[cr]+len(sp_),tri]);ncore=int(cr.sum());sp_=np.concatenate([sp_,v2]);lightv=np.concatenate([lightv,np.where(o2,.24,.1)])
    sn=nhead(sp_);aq=np.concatenate([Q.reshape(-1,3),sp_]);aN=np.concatenate([N.reshape(-1,3),sn]);aD=np.concatenate([ao.reshape(-1),lightv])
    # anchors: the nearest triangle of the skull; what hangs down follows the head above it
    qa=aq.copy();qa[:,1]=np.maximum(qa[:,1],1.555);at=np.repeat(an,Kc,0);hv=~np.isnan(at[:,0]);qa[:len(at)][hv]=at[hv];_,i=gtree.query(qa,k=8)
    best=np.zeros(len(qa),int);bb=np.zeros((len(qa),3));bd=np.full(len(qa),9.)
    for j in range(8):
        tt=gT[i[:,j]];A,B,C3=X[T[tt,0]],X[T[tt,1]],X[T[tt,2]];v0,v1,v2=B-A,C3-A,qa-A;d00,d01,d11,d20,d21=[(a_*b_).sum(1) for a_,b_ in((v0,v0),(v0,v1),(v1,v1),(v2,v0),(v2,v1))];de=np.maximum(d00*d11-d01*d01,1e-16);v=(d11*d20-d01*d21)/de;w_=(d00*d21-d01*d20)/de;b3=np.clip(np.stack([1-v-w_,v,w_],1),0,1);b3/=b3.sum(1,keepdims=True);pp=A*b3[:,:1]+B*b3[:,1:2]+C3*b3[:,2:];d=np.linalg.norm(pp-qa,axis=1);m=d<bd;best[m]=tt[m];bb[m]=b3[m];bd[m]=d[m]
    Qb=np.round(bb[:,1:]*255).astype('u1');b2=Qb/255.;b3=np.stack([1-b2.sum(1),b2[:,0],b2[:,1]],1);pp=(X[T[best]]*b3[...,None]).sum(1);O=np.round((aq-pp)/s*1e5);assert abs(O).max()<32767,(k,abs(O).max())
    tris=n*(o['k2']-1)*2;print(f"{k:8s} cards {n} tris {tris} points {n*o['k2']} shell {len(tri)} ao {ao.mean():.2f} cover {C.max():.2f} {time.time()-t0:.1f}s")
    return dict(k=k,n=n,kc=Kc,k2=o['k2'],ns=len(sp_),core=ncore),dict(A=best.astype('u2'),Q=Qb.ravel(),O=O.astype('i2').T.ravel(),N=np.round(aN*127).astype('i1').T.ravel(),D=np.round(aD*255).astype('u1'),W=np.clip(np.round(hw/5e-5),1,255).astype('u1'),G=np.round(tint*255).astype('u1'),C=np.round(np.clip(C,0,1)*255).astype('u1'),H=np.round(np.clip(H,0,1)*255).astype('u1'),L=tri.astype('u2').ravel())
def hash_(k):return zlib.crc32(k.encode())
good_v=gv
ORDER=['short01','short02','short04','afro','pony','braid','long','buzz','coils','bob','twists'];old={e['k']:e for e in h.get('locks',[])};L_=[];NM={'uint8':'uint8'}
for j,k in enumerate(ORDER):
    id_='l'+str(j)
    if ONLY and k not in ONLY and k in old:L_.append(old[k]);continue
    e,a=finish(k,*STY[k]);e['id']=id_;L_.append(e)
    for q_,v in a.items():arr[id_+q_]=v
h['locks']=L_
blob=bytearray();meta={k:v for k,v in h.items() if not isarr(v)}
for k in arr:
    while len(blob)%4:blob.append(0)
    z=arr[k];meta[k]=[z.dtype.name,len(blob),int(z.size)];blob+=z.tobytes()
j=json.dumps(meta,separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4);raw2=np.uint32(len(j)).tobytes()+j+bytes(blob);z=zlib.compress(raw2,9);open(OUT,'wb').write(z);print('bytes',len(r),len(raw2),'packed',len(z))
if OUTJ:
    J={'about':'Motorsport Career, human: tables of numbers, see build/pack_models.py','bytes':len(z),'base64':base64.b64encode(z).decode()}
    if os.path.exists(OUTJ):os.remove(OUTJ)
    json.dump(J,open(OUTJ,'w'),separators=(',',':'),ensure_ascii=False);assert base64.b64decode(json.load(open(OUTJ))['base64'])==z;print(OUTJ,os.path.getsize(OUTJ))
