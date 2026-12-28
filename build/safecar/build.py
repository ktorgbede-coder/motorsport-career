# python3 build.py : the safety car -> /tmp/sc/car.npz (preview), site form in out.py
import bpy,numpy as np,math,sys
from shape import *
from skimage.measure import marching_cubes
P={}           # name -> list of (points, faces, normals)
V=lambda *a:np.array(a,float);nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def put(m,p,f,n=None,mir=False,sm=35,outward=True):
    p=np.asarray(p,float);f=np.asarray(f,int).reshape(-1,3)
    if n is None:
        if outward:      # a closed piece: its volume tells which way it looks
            c=p.mean(0);a,b,d=p[f[:,0]]-c,p[f[:,1]]-c,p[f[:,2]]-c
            if np.sum(np.cross(a,b)*d)<0:f=f[:,::-1]
        p,f,n=soften(p,f,sm)
    else:
        k=np.einsum('ij,ij->i',np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),n[f].sum(1))<0;f=np.where(k[:,None],f[:,::-1],f)
    P.setdefault(m,[]).append((p,f,n))
    if mir:P[m].append((p*[-1,1,1],f[:,::-1],n*[-1,1,1]))
def soften(p,f,deg):   # normals with hard edges where two faces meet at more than deg
    a,b,c=p[f[:,0]],p[f[:,1]],p[f[:,2]];fn=np.cross(b-a,c-a);ok=np.linalg.norm(fn,axis=1)>1e-12;f=f[ok];fn=fn[ok];u=nz(fn);q=np.round(p*2e4).astype(np.int64);_,k=np.unique(q,axis=0,return_inverse=True);k=k.ravel()
    by={}
    for i,t in enumerate(f):
        for j in t:by.setdefault(k[j],[]).append(i)
    np_,nf,nn,seen=[],[],[],{};co=math.cos(math.radians(deg))
    for i,t in enumerate(f):
        r=[]
        for j in t:
            L=np.array(by[k[j]]);w=L[u[L]@u[i]>co];n=nz(fn[w].sum(0));key=(k[j],*np.round(n*200).astype(int))
            if key not in seen:seen[key]=len(np_);np_.append(p[j]);nn.append(n)
            r.append(seen[key])
        nf.append(r)
    return np.array(np_),np.array(nf),np.array(nn)
# ---- small solids
def box(w,h,d,at=(0,0,0),r=0,rot=None):
    if not r:
        p=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float)*[w/2,h/2,d/2];f=[[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]]
    else:
        p,f=[],[];ring=[]
        for iz,(z,ins) in enumerate([(-d/2,r),(-d/2+r*.3,r*.3),(-d/2+r,0),(d/2-r,0),(d/2-r*.3,r*.3),(d/2,r)]):
            for cx,cy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
                for a in(0,30,60,90):t=math.radians(a0+a);p.append([cx*(w/2-r)+(r-ins)*math.cos(t),cy*(h/2-r)+(r-ins)*math.sin(t),z])
        n=16
        for i in range(5):
            for j in range(n):a,b=i*n+j,i*n+(j+1)%n;f+=[[a,b,b+n],[a,b+n,a+n]]
        for i,o in((0,0),(5,1)):
            for j in range(1,n-1):t=[i*n,i*n+j,i*n+j+1];f.append(t if o else t[::-1])
        p=np.array(p)
    p=np.asarray(p,float)
    if rot is not None:p=p@np.asarray(rot).T
    return p+np.array(at),np.array(f)
def R(ax,d):
    c,s=math.cos(math.radians(d)),math.sin(math.radians(d));return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def lathe(pr,n,ax='x',arc=360):   # profile [(along axis, radius)]
    pr=np.array(pr,float);t=np.radians(np.linspace(0,arc,n+1));p=np.stack([np.repeat(pr[:,0:1],n+1,1),pr[:,1:2]*np.cos(t),pr[:,1:2]*np.sin(t)],-1).reshape(-1,3);f=[]
    for i in range(len(pr)-1):
        for j in range(n):a=i*(n+1)+j;b=a+n+1;f+=[[a,b,b+1],[a,b+1,a+1]]
    if ax=='z':p=p[:,[2,1,0]]*[-1,1,1]
    if ax=='y':p=p[:,[1,0,2]]*[-1,1,1]
    return p,np.array(f)
def tube(pts,r,n=8):
    pts=np.asarray(pts,float);r=np.broadcast_to(r,len(pts));t=nz(np.gradient(pts,axis=0));up=V(0,1,0) if abs(t[0][1])<.9 else V(1,0,0);a=nz(np.cross(t,up));b=np.cross(t,a);an=np.arange(n)*2*np.pi/n;p=(pts[:,None]+r[:,None,None]*(a[:,None]*np.cos(an)[None,:,None]+b[:,None]*np.sin(an)[None,:,None])).reshape(-1,3);f=[]
    for i in range(len(pts)-1):
        for j in range(n):q,s=i*n+j,i*n+(j+1)%n;f+=[[q,q+n,s+n],[q,s+n,s]]
    for i,o in((0,1),(len(pts)-1,0)):
        for j in range(1,n-1):w=[i*n,i*n+j,i*n+j+1];f.append(w[::-1] if o else w)
    return p,np.array(f)
def outline(poly,d,at,rot=None,bev=.004):    # flat plate from an outline in x,y; thickness d along z
    q=np.array(poly,float);n=len(q);c=q.mean(0);s=q+(c-q)*np.minimum(1,bev/np.maximum(np.linalg.norm(q-c,axis=1),1e-6))[:,None];L=[(s,-d/2),(q,-d/2+bev),(q,d/2-bev),(s,d/2)];p=np.concatenate([np.c_[a,np.full(n,z)] for a,z in L]);f=[];ar=np.sum(q[:,0]*np.roll(q[:,1],-1)-np.roll(q[:,0],-1)*q[:,1])
    for i in range(3):
        for j in range(n):a,b=i*n+j,i*n+(j+1)%n;f+=[[a,b,b+n],[a,b+n,a+n]]
    from mathutils.geometry import tessellate_polygon as tp
    t=np.asarray(tp([[(a,b,0) for a,b in q.tolist()]])).reshape(-1,3);A=q[t];e1,e2=A[:,1]-A[:,0],A[:,2]-A[:,0];k=np.sign(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])*np.sign(ar);t=np.where(k[:,None]>0,t,t[:,::-1]);f+=t[:,::-1].tolist()+(t+3*n).tolist();f=np.array(f)
    if ar<0:f=f[:,::-1]
    if rot is not None:p=p@np.asarray(rot).T
    return p+np.array(at),f
# ---- the skin
def split(p,f,g):      # cut triangles where g changes sign; returns points, faces, side of every face
    d=g(p);d=np.where(np.abs(d)<1e-7,1e-7,d);s=d>0;p=list(p);E={};out=[];lab=[]
    def cut(a,b):
        k=(min(a,b),max(a,b))
        if k not in E:t=d[k[0]]/(d[k[0]]-d[k[1]]);E[k]=len(p);p.append(p[k[0]]*(1-t)+p[k[1]]*t)
        return E[k]
    n=s[f].sum(1);keep=(n==0)|(n==3);out=f[keep].tolist();lab=(n[keep]==3).tolist()
    for t in f[~keep]:
        q=[s[i] for i in t];i=q.index(sum(q)==1);a,b,c=t[i],t[(i+1)%3],t[(i+2)%3];ab,ca=cut(a,b),cut(c,a);out+=[[a,ab,ca],[ab,b,c],[ab,c,ca]];lab+=[q[i],not q[i],not q[i]]
    return np.array(p),np.array(out),np.array(lab)
def clean(p,f,eps=.0022):     # drop slivers: join points that lie almost on top of each other
    from scipy.spatial import cKDTree
    pr=cKDTree(p).query_pairs(eps,output_type='ndarray');m=np.arange(len(p))
    for a,b in pr[np.argsort(pr[:,1])] if len(pr) else []:m[b]=min(m[b],m[a])
    for _ in range(4):m=m[m]
    f=m[f];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];u,k=np.unique(f,return_inverse=True);return p[u],k.reshape(-1,3)
h=.017;X=np.arange(-h*2,1.04,h);Y=np.arange(.09,1.31,h);Z=np.arange(-2.36,2.36,h);v=F(np.abs(X)[:,None,None]*np.sign(X+1e-9)[:,None,None],Y[None,:,None],Z[None,None,:]);p,f,_,_=marching_cubes(v,0,spacing=(h,h,h));p+=[X[0],Y[0],Z[0]];p=snap(p);p,f=clean(p,f,.005);p=snap(p,2)
if np.sum(np.einsum('ij,ij->i',np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),grad(p[f].mean(1))))<0:f=f[:,::-1]
p,f,l=split(p,f,lambda p:p[:,0]);f=f[l]
ar=lambda c,r,z:lambda p:np.hypot(p[:,2]-z,p[:,1]-c)-r
def front(P_,r,z0,x0=None):return lambda p:np.maximum(poly(p[:,0],p[:,1],P_,r),z0-p[:,2])
def back(P_,r,z0):return lambda p:np.maximum(poly(p[:,0],p[:,1],P_,r),p[:,2]-z0)
def lat(P_,r,x0):return lambda p:np.maximum(poly(p[:,2],p[:,1],P_,r),x0-p[:,0])
def above(P_,r,y0):return lambda p:np.maximum(poly(p[:,0],p[:,2],P_,r),y0-p[:,1])
GR=[(-.585,.225),(-.50,.405),(-.36,.440),(.36,.440),(.50,.405),(.585,.225)]
IN=[(.735,.225),(.700,.370),(.785,.415),(.850,.395),(.862,.235)]
VE=[(.900,.40),(.850,.61),(.795,.665),(.800,.53),(.840,.40)]
PL=[(-.27,.555),(-.27,.690),(.27,.690),(.27,.555)];DI=[(-.76,.02),(-.63,.315),(-.30,.350),(.30,.350),(.63,.315),(.76,.02)]
CUT=[('archF',ar(RF,AF,FA),V(-.34,0,0)),('archR',ar(RR,AR,RA),V(-.36,0,0)),('grille',front(GR,.026,1.9),V(0,0,-.13)),('inlet',front(IN,.014,1.6),V(0,0,-.12)),('vent',lat(VE,.010,.8),V(-.05,0,-.012)),('plate',back(PL,.018,-1.9),V(0,0,.030)),('diff',back(DI,.02,-1.9),V(0,0,.17))]
def wall(p,f,e0,mv,mat,name):     # the open edge folds round and runs inwards
    e=np.array(e0);u,k=np.unique(e,return_inverse=True);k=k.reshape(-1,2);q=p[u];n=nz(grad(q));m=nz(mv);L=[q,q+m*.004-n*.0005,q+m*.012-n*.002,q+mv];n_=len(u);pp=np.concatenate(L);ff=[]
    for i in range(3):
        for a,b in k:a,b=a+i*n_,b+i*n_;ff+=[[a,b+n_,b],[a,a+n_,b+n_]]
    fb=np.array(ff);return pp,fb
WALLS=[]
for name,g,mv in CUT:
    p,f,l=split(p,f,g);fi=f[~l];f=f[l]
    E=set();[E.symmetric_difference_update([(a,b)]) for a,b in []]
    d=g(p);on=np.abs(d)<2e-4;ed={}
    for t in f:
        for a,b in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
            if on[a] and on[b]:ed[(a,b)]=1
    ed=[(a,b) for a,b in ed if (b,a) not in ed];pp,ff=wall(p,f,ed,mv,None,name);WALLS.append((name,pp,ff))
    print(name,len(fi),'cut out, edge',len(ed))
# materials on the skin
SCR=lambda p:np.maximum(poly(p[:,0],p[:,1],[(-.70,.955),(-.505,1.215),(-.30,1.232),(.30,1.232),(.505,1.215),(.70,.955),(.35,.935),(-.35,.935)],.014),-.02-p[:,2])
SID=lat([(.470,.975),(.13,1.150),(-.10,1.198),(-.45,1.205),(-.85,1.160),(-1.16,1.085),(-1.36,1.012),(-1.30,.990),(-.4,.972)],.014,.42)
REA=lambda p:np.maximum(poly(p[:,0],p[:,2],[(-.445,-.86),(-.405,-1.78),(.405,-1.78),(.445,-.86)],.05),.93-p[:,1])
LAM=lambda p:np.maximum(poly(p[:,0],p[:,1],[(.545,.585),(.60,.640),(.74,.690),(.90,.735),(.925,.700),(.88,.640),(.74,.590),(.60,.560)],.008),1.55-p[:,2])
TAI=lambda p:np.maximum(poly(p[:,0],p[:,1],[(-.60,.800),(-.60,.822),(.60,.822),(.80,.850),(.915,.842),(.92,.812),(.80,.792),(.60,.800)],.006),p[:,2]+1.70)
lab=np.array(['paint']*len(f),dtype=object)
for m,g in(('glass',SCR),('glass',SID),('glass',REA),('lens',LAM),('red',TAI)):
    # keep the labels while cutting
    k={}
    names=sorted(set(lab));newp=p;F2=[];L2=[]
    if m=='glass':g0=g;g=lambda p,g0=g0:g0(p)
    p,f3,l=split(p,np.concatenate([f]),g)
    # labels again from where the triangles lie
    old=lab;f=f3;c=None
    lab=np.where(l,'x',m).astype(object);CH=globals().setdefault('CHAIN',[]);CH.append((m,g))
    for i in np.nonzero(l)[0]:pass
c=p[f].mean(1);lab=np.array(['paint']*len(f),dtype=object)
for m,g in CHAIN:lab[g(c)<0]=m
N=nz(grad(p))
def piece(m):
    q=f[lab==m];u,k=np.unique(q,return_inverse=True);return p[u],k.reshape(-1,3),N[u]
skin={m:piece(m) for m in set(lab)}
def border(f):
    e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True);return np.unique(u[c==1])
def thin(p,f,n,to):     # fewer triangles where the form is calm; the edges stay where they are
    me=bpy.data.meshes.new('t');me.from_pydata(p.tolist(),[],f.tolist());o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o);b=set(border(f).tolist());g=o.vertex_groups.new(name='g');g.add([i for i in range(len(p)) if i not in b],1.0,'REPLACE')
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,to/len(f));m.use_collapse_triangulate=True;m.vertex_group='g';m.vertex_group_factor=60;d=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(d).to_mesh();q=np.array([v.co[:] for v in e.vertices]);t=np.array([x.vertices[:] for x in e.polygons]);bpy.data.objects.remove(o)
    b2=border(t);k=np.ones(len(q),bool);k[b2]=False;q2=snap(q,3);far=np.linalg.norm(q2-q,axis=1)>.02;q=np.where((k&~far)[:,None],q2,q);print('  thinner',len(f),'->',len(t),'edge',len(b),len(b2));return q,t,nz(grad(q))
if 'full' not in sys.argv:skin={m:thin(*t,dict(paint=13500,glass=4200,lens=420,red=420)[m]) for m,t in skin.items()}
np.savez('/tmp/sc/skin.npz',**{f'{m}:{k}':v for m,(a,b,c) in skin.items() for k,v in(('p',a),('f',b),('n',c))});print({m:len(v[1]) for m,v in skin.items()})
exec(open('parts.py').read())
