# small kit for building meshes as arrays: every part has its own points, normals and a look (index into LOOK)
import numpy as np,math
A=np.array;pi=math.pi;nrm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
# name: colour (linear), roughness, metal, kind (0 plain 1 marble 2 velvet 3 parquet 4 stage 5 wall cloth 6 gold leaf 7 lamp 8 glass 9 linen 10 leaf/flower 11 mirror)
LOOK={}
def look(n,c,r,m=0,k=0):LOOK[n]=(len(LOOK),c,r,m,k)
class Mesh:
    def __init__(s):s.V=[];s.F=[];s.N=[];s.L=[];s.n=0;s.P=[]
    def add(s,v,f,n,l,T=None):
        v=A(v,float).reshape(-1,3);n=A(n,float).reshape(-1,3);f=A(f,int).reshape(-1,3)
        if T is not None:v=v@T[:3,:3].T+T[:3,3];n=nrm(n@np.linalg.inv(T[:3,:3]))
        if T is not None and np.linalg.det(T[:3,:3])<0:f=f[:,::-1]
        s.V.append(v);s.F.append(f+s.n);s.N.append(n);s.L.append(np.full(len(v),LOOK[l][0]));s.P.append(np.full(len(v),len(s.P)));s.n+=len(v);return s
    def done(s):return dict(v=np.concatenate(s.V),f=np.concatenate(s.F),n=np.concatenate(s.N),l=np.concatenate(s.L),part=np.concatenate(s.P))
    # a sheet of points P[i,j]; normals from its own slopes
    def sheet(s,P,l,flip=False,close_i=False,close_j=False,T=None,sharp=False):
        P=A(P,float);a,b=P.shape[:2];ia=np.arange(a if close_i else a-1);jb=np.arange(b if close_j else b-1);I,J=np.meshgrid(ia,jb,indexing='ij');I=I.ravel();J=J.ravel();I2=(I+1)%a;J2=(J+1)%b
        id_=lambda i,j:i*b+j;F=np.concatenate([np.stack([id_(I,J),id_(I2,J),id_(I2,J2)],1),np.stack([id_(I,J),id_(I2,J2),id_(I,J2)],1)]);v=P.reshape(-1,3)
        if flip:F=F[:,::-1]
        n=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]])
        if sharp:v=v[F].reshape(-1,3);N=np.repeat(nrm(n),3,0);F=np.arange(len(v)).reshape(-1,3)
        else:
            N=np.zeros_like(v);[np.add.at(N,F[:,k],n) for k in range(3)];N=nrm(N)
        return s.add(v,F,N,l,T)
    def box(s,c,d,l,seg=.6,T=None,skip=()): # centre, size
        c,d=A(c,float),A(d,float)/2
        for ax in range(3):
            for sg in(1,-1):
                if (ax,sg) in skip:continue
                u,w=(ax+1)%3,(ax+2)%3;nu,nw=[max(1,int(math.ceil(2*d[q]/seg))) for q in(u,w)];U,W=np.meshgrid(np.linspace(-d[u],d[u],nu+1),np.linspace(-d[w],d[w],nw+1),indexing='ij');P=np.zeros((*U.shape,3));P[...,ax]=sg*d[ax];P[...,u]=U;P[...,w]=W;s.sheet(P+c,l,flip=sg<0,T=T)
        return s
    # profile [(r,y)] turned round the upright axis; mod(theta,k)->factor
    def lathe(s,prof,l,seg=24,at=(0,0,0),mod=None,T=None,a0=0,a1=2*pi,hard=30):
        R=A(prof,float);th=np.linspace(a0,a1,seg+1);full=abs(a1-a0-2*pi)<1e-6
        # split at sharp corners so that edges stay crisp
        d=nrm(np.diff(R,axis=0));cut=[0]+[i for i in range(1,len(R)-1) if d[i-1]@d[i]<math.cos(math.radians(hard))]+[len(R)-1]
        for p,q in zip(cut[:-1],cut[1:]):
            r=R[p:q+1];m=np.ones((len(r),seg+1)) if mod is None else mod(np.broadcast_to(th,(len(r),seg+1)),r[:,1][:,None]);P=np.stack([r[:,0][:,None]*m*np.cos(th),np.broadcast_to(r[:,1][:,None],m.shape),r[:,0][:,None]*m*np.sin(th)],-1)+A(at)
            s.sheet(P[:,:-1] if full else P,l,close_j=full,T=T)
        return s
    # a moulding: profile [(out,up)] carried along a line of points in the plan, `out` to the left of the way
    def sweep(s,prof,path,l,closed=False,hard=30,T=None,up=None):
        R=A(prof,float);P=A(path,float);n=len(P);t=np.roll(P,-1,0)-P if closed else np.vstack([P[1:]-P[:-1],P[-1:]-P[-2:-1]]);t=nrm(t);pr=np.roll(t,1,0) if closed else np.vstack([t[:1],t[:-1]]);nl=np.stack([t[:,1],-t[:,0]],1);np_=np.stack([pr[:,1],-pr[:,0]],1);b=nrm(nl+np_);k=1/np.maximum(.3,(b*nl).sum(1))
        y=np.zeros(n) if up is None else A(up);d=nrm(np.diff(R,axis=0));cut=[0]+[i for i in range(1,len(R)-1) if d[i-1]@d[i]<math.cos(math.radians(hard))]+[len(R)-1]
        for p,q in zip(cut[:-1],cut[1:]):
            r=R[p:q+1];G=np.stack([P[None,:,0]+r[:,0:1]*b[:,0]*k,y[None]+np.broadcast_to(r[:,1:2],(len(r),n)),P[None,:,1]+r[:,0:1]*b[:,1]*k],-1);s.sheet(G,l,close_j=closed,flip=True,T=T)
        return s
    def tube(s,P,r,l,seg=8,T=None):
        P=A(P,float);r=np.broadcast_to(r,len(P));t=nrm(np.gradient(P,axis=0));u=np.cross(t,A([0,1,0]) if abs(t[0][1])<.9 else A([1,0,0]));u=nrm(u);w=np.cross(t,u);th=np.arange(seg)*2*pi/seg;G=P[:,None]+r[:,None,None]*(u[:,None]*np.cos(th)[None,:,None]+w[:,None]*np.sin(th)[None,:,None]);return s.sheet(G,l,close_j=True,flip=False,T=T)
    def ball(s,c,r,l,a=12,b=8,sq=(1,1,1),T=None):
        t=np.linspace(0,pi,b+1);p=np.linspace(0,2*pi,a+1)[:-1];G=np.stack([np.sin(t)[:,None]*np.cos(p)*r*sq[0],np.broadcast_to((np.cos(t)*r*sq[1])[:,None],(b+1,a)),np.sin(t)[:,None]*np.sin(p)*r*sq[2]],-1)+A(c);return s.sheet(G,l,close_j=True,T=T,flip=True)
def move(x=0,y=0,z=0,ry=0,s=1):
    c,n=math.cos(ry),math.sin(ry);s=A([s,s,s],float) if np.isscalar(s) else A(s,float);M=np.eye(4);M[:3,:3]=A([[c,0,n],[0,1,0],[-n,0,c]])*s;M[:3,3]=(x,y,z);return M
def fit(m): # make every triangle face the way its normals point
    v,f,n=m['v'],m['f'],m['n'];c=np.einsum('ij,ij->i',np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),n[f].mean(1));b=c<0;f[b]=f[b][:,::-1];a=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1)>1e-10;m['f']=f[a];return m

def face_views(m,views,k=14): # turn whole parts round when more of what can be seen of them shows its back
    import bpy
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    fit(m);v,f,n,p=m['v'],m['f'],m['n'],m['part'];B=BVHTree.FromPolygons(v.tolist(),f.tolist());c=v[f].mean(1);g=n[f].mean(1);pf=p[f[:,0]];o=np.argsort(pf,kind='stable');st=np.searchsorted(pf[o],np.arange(p.max()+2));r=np.random.default_rng(1);flip=np.zeros(p.max()+1,bool);un=0
    for q in range(p.max()+1):
        ix=o[st[q]:st[q+1]]
        if not len(ix):continue
        t=0
        for i in r.choice(ix,min(k,len(ix)),replace=False):
            for w in views:
                d=w-c[i];L=np.linalg.norm(d);d/=L;h=B.ray_cast(Vector(c[i]+d*.004),Vector(d),L-.01)
                if h[0] is None:t+=d@g[i]
        flip[q]=t<0;un+=t==0
    m['n'][flip[p]]*=-1;print('parts',len(flip),'turned',flip.sum(),'unseen',un);return fit(m)
