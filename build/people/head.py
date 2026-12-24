# Heads for every person: one mesh, many shapes. Output ../../site/a/human.bin (packed, see js/people.js) and pictures human_*.webp
# Sources: MakeHuman CC0 data and asset packs, listed in ../CREDITS.md. From the skin pictures only the head and neck are cut out here.
import sys;sys.path.insert(0,'/home/user/game/build/people')
import mh,numpy as np,json,zlib,glob,os,bpy
import scipy.sparse as sp
from mathutils.bvhtree import BVHTree
from PIL import Image,ImageDraw,ImageFilter
S='/home/user/mhpacks/x_makehuman_system_assets/';H1='/home/user/mhpacks/x_hair01/';OUT='/home/user/game/test/people/out/'
Image.MAX_IMAGE_PIXELS=None
used=set()
def src(p):used.add(p);return p
RACE=['caucasian','asian','african'];AGE=['baby','child','young','old'];SEX=['male','female']
neu=mh.macro(15,.5,{r:1/3 for r in RACE})
# ---- which faces: head and neck
nk=mh.joint(neu,'neck');c=neu[mh.F].mean(1);sel=mh.faces('body')&(c[:,1]>nk[1]-.30)&((np.hypot(c[:,0],c[:,2]-nk[2])<1.0)|(c[:,1]>nk[1]-.02)&(np.hypot(c[:,0],c[:,2]-nk[2])<1.55)|(c[:,1]>nk[1]+.30))&(np.abs(c[:,0])<1.3)
F=mh.F[sel];FT=mh.FT[sel]
print('faces',len(F))
# ---- pieces hung on the head
PIECES=[('lash',S+'eyelashes/eyelashes01/eyelashes01'),('teeth',S+'teeth/teeth_base/teeth_base'),('tongue',S+'tongue/tongue01/tongue01')]
BROW=['009','012','010','002','001','011'];BR=[('brow',S+f'eyebrows/eyebrow{b}/eyebrow{b}') for b in BROW]
HAIR=[('short01',S+'hair/short01/short01'),('short02',S+'hair/short02/short02'),('short04',S+'hair/short04/short04'),('afro',S+'hair/afro01/afro01'),('pony',S+'hair/ponytail01/ponytail01'),('braid',S+'hair/braid01/braid01'),('long',S+'hair/long01/long01')]
def load(p):
    cl=mh.mhclo(src(p+'.mhclo'));o=cl[2].get('obj_file',os.path.basename(p)+'.obj');v,t,f,ft,g=mh.obj(src(os.path.join(os.path.dirname(p),o)));assert len(cl[0])==len(v),(p,len(cl[0]),len(v));return cl,v,t,f,ft
ps=[(k,p,load(p)) for k,p in PIECES+BR];hs=[(k,p,load(p)) for k,p in HAIR]
eyes=[mh.group('helper-l-eye'),mh.group('helper-r-eye')]
ids=set(np.unique(F).tolist())|set(np.concatenate(eyes).tolist())
for k,p,(cl,*_) in ps+hs:ids|=set(cl[0][:,:3].astype(int).ravel().tolist())
B=np.array(sorted(ids));inv=np.full(mh.NV,-1);inv[B]=np.arange(len(B));nB=len(B);print('base points',nB)
skinB=np.unique(inv[F])
# ---- shapes
T=[];off=[]
def add(name,d,kind):
    d=d[B]*.1
    if kind=='m':d=d-d[skinB].mean(0)
    T.append((name,kind,d))
for r in RACE:
    for s in SEX:
        for a in AGE:add('esn'[RACE.index(r)]+s[0]+a[0],mh.target(f'macrodetails/{r}-{s}-{a}'),'m')
for s in SEX:
    for a in AGE:
        for w in('minweight','averageweight','maxweight'):add(f'u{s[0]}{a[0]}{w[1]}',mh.target(f'macrodetails/universal-{s}-{a}-averagemuscle-{w}'),'m')
PAIR='''head/head-scale-depth head/head-scale-horiz head/head-scale-vert head/head-fat head/head-back-scale-depth
forehead/forehead-nubian forehead/forehead-scale-vert forehead/forehead-temple
nose/nose-flaring nose/nose-greek nose/nose-hump nose/nose-nostrils-width nose/nose-point-width nose/nose-scale-depth nose/nose-scale-horiz nose/nose-scale-vert nose/nose-volume nose/nose-width1 nose/nose-width2 nose/nose-width3 nose/nose-septumangle
mouth/mouth-cupidsbow mouth/mouth-lowerlip-height mouth/mouth-lowerlip-volume mouth/mouth-scale-horiz mouth/mouth-upperlip-height mouth/mouth-upperlip-volume mouth/mouth-philtrum-volume mouth/mouth-lowerlip-width
chin/chin-bones chin/chin-height chin/chin-jaw-drop chin/chin-prognathism chin/chin-prominent chin/chin-width chin/chin-cleft'''.split()
for p in PAIR:
    for q in('decr','incr'):add(f'{p.split("/")[1]}{"-" if q=="decr" else "+"}',mh.target(f'{p}-{q}'),'d')
for p,a,b in[('nose/nose-base','down','up'),('nose/nose-point','down','up'),('nose/nose-curve','concave','convex'),('nose/nose-trans','down','up'),('mouth/mouth-trans','down','up'),('mouth/mouth-angles','down','up'),('eyebrows/eyebrows-trans','down','up'),('eyebrows/eyebrows-trans','backward','forward'),('eyebrows/eyebrows-angle','down','up')]:
    n=p.split('/')[1]+('Z' if a=='backward' else '')
    for q,z in((a,'-'),(b,'+')):add(n+z,mh.target(f'{p}-{q}'),'d')
def both(f):return mh.target(f.replace('@','l-',1))+mh.target(f.replace('@','r-',1))
for p,a,b in[('cheek/@cheek-bones','decr','incr'),('cheek/@cheek-inner','decr','incr'),('cheek/@cheek-volume','decr','incr'),('cheek/@cheek-trans','down','up'),('ears/@ear-scale','decr','incr'),('ears/@ear-wing','decr','incr'),('ears/@ear-lobe','decr','incr'),('ears/@ear-flap','decr','incr'),('eyes/@eye-scale','decr','incr'),('eyes/@eye-height1','decr','incr'),('eyes/@eye-height2','decr','incr'),('eyes/@eye-height3','decr','incr'),('eyes/@eye-trans','in','out'),('eyes/@eye-trans','down','up'),('eyes/@eye-push1','in','out'),('eyes/@eye-corner1','down','up'),('eyes/@eye-corner2','down','up'),('eyes/@eye-bag','decr','incr'),('eyes/@eye-eyefold','down','up'),('eyes/@eye-epicanthus','in','out')]:
    n=p.split('@')[1]+('Y' if 'eye-trans' in p and a=='down' else '')
    for q,z in((a,'-'),(b,'+')):add(n+z,both(f'{p}-{q}'),'d')
for f in['head-oval','head-round','head-rectangular','head-square','head-triangular','head-invertedtriangular','head-diamond']:add(f,mh.target('head/'+f),'d')
AS=[f'asym-{n}' for n in('brown-1','brown-2','cheek-1','cheek-2','ear-1','ear-3','eye-1','eye-3','eye-5','eye-7','jaw-1','jaw-2','jaw-3','mouth-1','mouth-2','nose-1','nose-2','nose-3','nose-4','temple-1','top-1')]
for f in AS:
    for q in 'lr':add(f+q,mh.target(f'asym/{f}-{q}'),'a')
# expressions, in the average of the three origins
def ex(*L):
    o=0
    for w,n in L:
        if n[0]=='!':o=o+w*mh.target(n[1:]);continue
        for m in([n.replace('@',s) for s in('left','right')] if '@' in n else [n]):o=o+w*sum(mh.target(f'expression/units/{r}/{m}') for r in RACE)/3
    return o
EX=dict(blink=[(1,'eye-@-closure')],smile=[(.78,'mouth-corner-puller'),(.12,'!mouth/mouth-angles-up'),(.16,'mouth-compression'),(.34,'eye-@-slit'),(.12,'nose-@-dilatation'),(.55,'!cheek/l-cheek-trans-up'),(.55,'!cheek/r-cheek-trans-up'),(.22,'!cheek/l-cheek-volume-incr'),(.22,'!cheek/r-cheek-volume-incr')],teeth=[(.42,'mouth-part-later'),(.30,'mouth-upward-retraction')],open=[(1,'mouth-open')],up=[(1,'eyebrows-@-up')],frown=[(1,'eyebrows-@-down')],sad=[(1,'eyebrows-@-inner-up'),(.8,'mouth-depression')],press=[(1,'mouth-compression'),(.5,'eye-@-slit')])
for k,l in EX.items():add(k,ex(*l),'e')
print('shapes',len(T))
# ---- refine once (Catmull-Clark): every fine point is a fixed mix of base points
def refine(Q):
    vs=np.unique(Q);m={v:i for i,v in enumerate(vs)};q=np.vectorize(m.get)(Q);n=len(vs);nf=len(q);E={};EF=[];ed=np.zeros((nf,4),int)
    for f in range(nf):
        for k in range(4):
            a,b=q[f][k],q[f][(k+1)%4];key=(min(a,b),max(a,b))
            if key not in E:E[key]=len(E);EF.append([])
            ed[f,k]=E[key];EF[E[key]].append(f)
    ne=len(E);ev=np.array(list(E.keys()));A=sp.lil_matrix((n+ne+nf,n))
    fp=sp.csr_matrix((np.full(nf*4,.25),(np.repeat(np.arange(nf),4),q.ravel())),(nf,n))
    vf=[[] for _ in range(n)];vb=[[] for _ in range(n)];ve=[[] for _ in range(n)]
    for f in range(nf):
        for k in range(4):vf[q[f][k]].append(f)
    for e,(a,b) in enumerate(ev):
        ve[a].append(e);ve[b].append(e)
        if len(EF[e])==1:vb[a].append(b);vb[b].append(a)
    I=sp.identity(n,format='csr');rows=[]
    for v in range(n):
        if vb[v]:rows.append(.75*I[v]+.125*sum(I[b] for b in vb[v][:2]) if len(vb[v])==2 else I[v]);continue
        k=len(vf[v]);Fm=sum(fp[f] for f in vf[v])/k;R=sum((I[ev[e][0]]+I[ev[e][1]])*.5 for e in ve[v])/k;rows.append((Fm+2*R+(k-3)*I[v])/k)
    for e,(a,b) in enumerate(ev):
        rows.append((I[a]+I[b])*.5 if len(EF[e])==1 else (I[a]+I[b]+fp[EF[e][0]]+fp[EF[e][1]])*.25)
    A=sp.vstack(rows+[fp]).tocsr();q2=[];src_=[]
    for f in range(nf):
        for k in range(4):q2.append([q[f][k],n+ed[f,k],n+ne+f,n+ed[f,(k-1)%4]]);src_.append((f,k))
    return vs,A,np.array(q2),src_
vs,A,Q2,sr=refine(inv[F]);NR=A.shape[0];print('fine points',NR,'quads',len(Q2))
C=sp.csr_matrix(A);col=sp.csr_matrix((np.ones(len(vs)),(np.arange(len(vs)),vs)),(len(vs),nB));C=(C@col).tocsr()
C.data[np.abs(C.data)<1e-4]=0;C.eliminate_zeros()
base=neu[B]*.1;fine=C@base
# ---- picture coordinates: the head's own part of the map, stretched so that the face gets most of the picture
t0=mh.T0;fu=t0[FT];uvq=[]
for(f,k) in sr:
    a=fu[f];uvq.append([a[k],(a[k]+a[(k+1)%4])/2,a.mean(0),(a[k]+a[(k-1)%4])/2])
uvq=np.array(uvq)
def eyec(P):return [(P[inv[e]].max(0)+P[inv[e]].min(0))/2 for e in eyes]
fc=fine[Q2].mean(1);U=uvq.mean(1);ec=eyec(base);chin=fine[(np.abs(fine[:,0])<.01)&(fine[:,2]>ec[0][2]-.02)][:,1]
face=(fc[:,2]>ec[0][2]-.045)&(np.abs(fc[:,0])<.058)&(fc[:,1]>ec[0][1]-.105)&(fc[:,1]<ec[0][1]+.035);mouthin=(U[:,1]<.14)
print('face map box',U[face&~mouthin].min(0),U[face&~mouthin].max(0),'all',U.min(0),U.max(0),'mouth',mouthin.sum())
lo=uvq.reshape(-1,2).min(0)-.004;hi=uvq.reshape(-1,2).max(0)+.004;fa,fb=U[face&~mouthin].min(0),U[face&~mouthin].max(0)
W_=[]
for e in(0,1):
    x=np.linspace(lo[e],hi[e],2001);s=.02;w=1/(1+np.exp(-(x-fa[e])/s*2))*1/(1+np.exp((x-fb[e])/s*2));d=1+[1.1,2.6][e]*w
    if e==1:d*=np.where(x<.20,.45,1)
    g=np.cumsum(d);g=(g-g[0])/(g[-1]-g[0]);W_.append((x,g))
warp=lambda uv:np.stack([np.interp(uv[...,e],*W_[e]) for e in(0,1)],-1)
def unwarp(n):g=(np.arange(n)+.5)/n;return np.interp(g,W_[0][1],W_[0][0]),np.interp(g,W_[1][1],W_[1][0])
uvw=warp(uvq)
key=np.round(np.concatenate([Q2.reshape(-1,1),np.round(uvw.reshape(-1,2)*16000)],1)).astype(int);uq,ix,iv=np.unique(key,axis=0,return_index=True,return_inverse=True);rv=uq[:,0];ruv=uvw.reshape(-1,2)[ix];iv=iv.reshape(-1,4)
d1=np.linalg.norm(fine[Q2[:,0]]-fine[Q2[:,2]],axis=1);d2=np.linalg.norm(fine[Q2[:,1]]-fine[Q2[:,3]],axis=1)
def split(q,m):return np.concatenate([np.where(m[:,None],q[:,[0,1,2]],q[:,[0,1,3]]),np.where(m[:,None],q[:,[0,2,3]],q[:,[1,2,3]])])
tri_s=split(iv,d1<=d2);tri_p=split(Q2,d1<=d2);print('skin corners',len(rv),'tris',len(tri_s))
# ---- pictures of the skin, head only
SK=[('cm1','young_caucasian_male/young_lightskinned_male_diffuse'),('cm2','young_caucasian_male2/young_lightskinned_male_diffuse2'),('am','young_asian_male/young_lightskinned_male_diffuse3'),('fm','young_african_male/young_darkskinned_male_diffuse'),
 ('cf1','young_caucasian_female/young_lightskinned_female_diffuse'),('cf2','young_caucasian_female2/young_lightskinned_female_diffuse2'),('af','young_asian_female/young_lightskinned_female_diffuse3'),('ff','young_african_female/young_darkskinned_female_diffuse'),
 ('frm','x_skins02/skins/toigo_light_skin_male_freckles/young_lightskinned_male_diffuse_Freckles'),('ind','x_skins01/skins/cutoff3d_indian_female_skin/indian_skin2e'),
 ('mcm','middleage_caucasian_male/middleage_lightskinned_male_diffuse'),('mcf','middleage_caucasian_female/middleage_lightskinned_female_diffuse'),('mfm','middleage_african_male/middleage_darkskinned_male_diffuse'),('mam','middleage_asian_male/middleage_lightskinned_male_diffuse2'),('ocm','old_caucasian_male/old_lightskinned_male_diffuse')]
pnf=np.cross(fine[Q2[:,1]]-fine[Q2[:,0]],fine[Q2[:,3]]-fine[Q2[:,0]]);pnf/=np.linalg.norm(pnf,axis=1,keepdims=True)
n=1024;ux,vy=unwarp(n);from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt
def sample(p,mode='RGB',size=2048):
    im=np.asarray(Image.open(p).convert(mode).resize((size,size)) if Image.open(p).size!=(size,size) else Image.open(p).convert(mode)).astype('f4');im=im if im.ndim==3 else im[...,None]
    yy,xx=np.meshgrid((1-vy)*size-.5,ux*size-.5,indexing='ij');return np.stack([map_coordinates(im[...,k],[yy,xx],order=1,mode='nearest') for k in range(im.shape[2])],-1)
M=Image.new('L',(n*2,n*2));dr=ImageDraw.Draw(M)
for q in uvw:dr.polygon([tuple(p*n*2) for p in q],fill=255)
M=np.asarray(M.resize((n,n)))>128;near=distance_transform_edt(~M,return_distances=False,return_indices=True)
bleed=lambda a:a[near[0],near[1]]   # beyond the edge the nearest skin goes on, so nothing else of the source picture is kept
os.makedirs('/home/user/game/test/people/skin',exist_ok=True);L16=[];mean=[]
chk=~mouthin&(pnf[:,2]>.2)&(fc[:,2]>ec[0][2]-.045)&(np.abs(np.abs(fc[:,0])-.04)<.012)&(np.abs(fc[:,1]-(ec[0][1]-.035))<.012)
cu=(uvw[chk].mean(1)*n).astype(int)
for k,p in SK:
    q=src((S+'skins/'+p if '/skins/' not in p else '/home/user/mhpacks/'+p)+'.png');a=bleed(sample(q));mean.append((a[cu[:,1],cu[:,0]].mean(0)/255).round(4).tolist());L16.append(a)
at=np.zeros((4*n,4*n,3),'u1')
for i,a in enumerate(L16):at[i//4*n:(i//4+1)*n,i%4*n:(i%4+1)*n]=a.clip(0,255)
Image.fromarray(at).save(OUT+'human_skin.webp',quality=84,method=6);print('cheeks',chk.sum(),'skin',os.path.getsize(OUT+'human_skin.webp'),mean[:4])
# relief, from the fine light and dark of a young and of an old skin; masks
def relief(a,s=1.):
    l=a.mean(-1);h=l-gaussian_filter(l,5);h=np.clip(h/ (np.abs(h)[M].std()*3+1e-6),-1.5,1.5);h=gaussian_filter(h,.6);gy,gx=np.gradient(h);return np.stack([-gx,-gy],-1)*s
yn=relief(L16[1]);on=relief(L16[-1]);nn=np.concatenate([yn,on],-1);nn=np.clip(nn*.5+.5,0,1)
TX=mh.D+'textures/';mk=[bleed(sample(src(TX+f'mpfb_{q}.jpg'),'L'))[...,0] for q in('lips','ears','eyelids')]
rgb=np.stack([nn[...,0]*255,nn[...,1]*255,nn[...,2]*255],-1);Image.fromarray(np.concatenate([rgb,np.stack([nn[...,3]*255,gaussian_filter(mk[0],1.),gaussian_filter(mk[1],3)],-1)],1).clip(0,255).astype('u1')).save(OUT+'human_rel.webp',quality=90,method=6)
print('relief',os.path.getsize(OUT+'human_rel.webp'))
# ---- how open each point is to the sky (creases, nostrils, inside of the mouth)
pn=np.zeros((NR,3));fn=np.cross(fine[tri_p[:,1]]-fine[tri_p[:,0]],fine[tri_p[:,2]]-fine[tri_p[:,0]])
for k in range(3):np.add.at(pn,tri_p[:,k],fn)
pn/=np.linalg.norm(pn,axis=1,keepdims=True)+1e-12;tr=BVHTree.FromPolygons(fine.tolist(),tri_p.tolist());r=np.random.default_rng(1);D=r.normal(size=(72,3));D/=np.linalg.norm(D,axis=1,keepdims=True);ao=np.zeros(NR)
for i in range(NR):
    d=D+pn[i];d/=np.linalg.norm(d,axis=1,keepdims=True);o=fine[i]+pn[i]*.0008;h=0
    for q in d:
        z=tr.ray_cast(o.tolist(),q.tolist(),.12)
        if z[3] is not None:h+=1-(z[3]/.12)**.5
    ao[i]=1-h/len(D)
print('ao',ao.min(),ao.mean())
# ---- file
blob=bytearray();hd={}
def put(name,a):
    while len(blob)%4:blob.append(0)
    hd[name]=[str(a.dtype),len(blob),int(a.size)];blob.extend(a.tobytes())
def csr(name,m):
    m=m.tocsr();put(name+'P',m.indptr.astype('u4'));put(name+'I',m.indices.astype('u2'));put(name+'W',np.round(m.data*10000).clip(-32767,32767).astype('i2'))
put('base',base.astype('f4'));SC=2e-5;names=[]
for i,(nm,k,d) in enumerate(T):
    nzr=np.where(np.abs(d).max(1)>SC)[0] if k!='m' else np.arange(nB);names.append([nm,k,len(nzr)])
put('ti',np.concatenate([(np.where(np.abs(d).max(1)>SC)[0] if k!='m' else np.zeros(0,int)) for _,k,d in T]).astype('u2'))
q=[np.round((d if k=='m' else d[np.abs(d).max(1)>SC])/SC) for _,k,d in T];print('largest',max(np.abs(x).max() for x in q if x.size))
for e in range(3):put('td'+'xyz'[e],np.concatenate([x[:,e] for x in q]).astype('i2'))
hd['shapes']=names;hd['q']=SC;csr('sk',C)
sm=np.isin(np.arange(nB),skinB);
hd['eye']=[inv[e].tolist() for e in eyes];put('rv',rv.astype('u2'));put('ruv',np.round(ruv*65535).clip(0,65535).astype('u2'));put('rt',tri_s.astype('u2'));put('pt',tri_p.astype('u2'));put('ao',np.round(ao*255).astype('u1'))
ml=skinB[(np.abs(base[skinB,0])<1e-3)&(base[skinB,2]>ec[0][2]-.02)&(base[skinB,1]<ec[0][1]-.07)&(base[skinB,1]>ec[0][1]-.13)];hd['chin']=int(ml[np.argmax(base[ml]@np.array([0,-.8,.6]))]);hd['top']=int(skinB[np.argmax(base[skinB,1])]);print('chin',base[hd['chin']]-ec[0],'top',base[hd['top']]-ec[0]);hd['skin']=skinB.tolist();hd['NR']=NR;hd['nB']=nB;hd['skins']=[[k,m] for(k,_),m in zip(SK,mean)]
scal=lambda cl,P:np.array([abs(P[cl[1][a][0],e]-P[cl[1][a][1],e])/cl[1][a][2] for e,a in enumerate('xyz')])
def piece(cl,nv):
    R=cl[0];m=sp.csr_matrix((R[:,3:6].ravel(),(np.repeat(np.arange(nv),3),inv[R[:,:3].astype(int)].ravel())),(nv,nB));return m,R[:,6:9]*scal(cl,neu)*.1
def corners(f,ft):
    f=np.asarray(f);k=np.stack([f.ravel(),ft.ravel()],1);u,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.reshape(-1,4);t=np.concatenate([iv[:,:3],iv[iv[:,3]!=iv[:,0]][:,[0,2,3]]]);return u,t
def decim(v,t,n,pin=True): # fewer triangles, on points of the full piece
    if len(t)<=n:return t
    # islands of the picture are kept apart and their rims are left as they are, so no gaps or smears open along the seams
    import scipy.sparse as sp_;from scipy.sparse.csgraph import connected_components as cc_
    _,lb=cc_(sp_.coo_matrix((np.ones(len(t)*3),(t.ravel(),t[:,[1,2,0]].ravel())),shape=(len(v),)*2),False);v=np.asarray(v,float).copy();v[:,0]+=lb*10.
    ed=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);eu,ec_=np.unique(ed,axis=0,return_counts=True);rim=np.unique(eu[ec_==1]) if pin else np.zeros(0,int)
    me=bpy.data.meshes.new('d');me.from_pydata(v.tolist(),[],t.tolist());o=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(o);vg=o.vertex_groups.new(name='in');vg.add([int(i) for i in np.setdiff1d(np.arange(len(v)),rim)],1.,'REPLACE');m=o.modifiers.new('d','DECIMATE');m.vertex_group='in';m.vertex_group_factor=1000.;m.ratio=n/len(t);e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    P=np.array([x.co[:] for x in e.vertices]);f=[]
    for p in e.polygons:
        q=list(p.vertices);f+=[[q[0],q[i],q[i+1]] for i in range(1,len(q)-1)]
    from scipy.spatial import cKDTree
    j=cKDTree(v).query(P)[1];f=j[np.array(f)];bpy.data.objects.remove(o);return f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
bpy.ops.wm.read_factory_settings(use_empty=True)
hd['pieces']=[];hd['hair']=[]
# loose locks over the hair model: narrow ribbons that lie along it, run past its edge and stand off a little, so that it stops looking like one shell
def tufts(P,tris,style,r,solid):
    top=base[hd['top']];cr=top+np.array([.004,.0,-.028]);a,b,c=P[tris[:,0]],P[tris[:,1]],P[tris[:,2]];nn=np.cross(b-a,c-a);ar=np.linalg.norm(nn,axis=1)/2;nn/=ar[:,None]*2+1e-12;mid=(a+b+c)/3;o=mid-np.array([0,top[1]-.10,-.075+top[2]+.062]);nn=np.where(((nn*o).sum(1)<0)[:,None],-nn,nn)
    skull=(mid[:,1]>top[1]-.17)&(np.linalg.norm(o,axis=1)<.17)&((nn*o/np.linalg.norm(o,axis=1,keepdims=True)).sum(1)>.35);skull&=~((np.abs(mid[:,0])>.052)&(mid[:,1]<top[1]-.125)&(mid[:,2]>-.03));w=ar*skull*(solid>.55);n={'afro':1100,'pony':560,'braid':560,'long':620,'bob':700}.get(style,900);pick=r.choice(len(tris),n,p=w/w.sum());b0=r.random((n,2));fl=b0.sum(1)>1;b0[fl]=1-b0[fl];p=a[pick]+(b[pick]-a[pick])*b0[:,:1]+(c[pick]-a[pick])*b0[:,1:];q=nn[pick]
    d=p-cr;d[:,1]*=.6
    if style in('long','bob','braid'):d=np.stack([d[:,0]*.7,-.05-np.abs(d[:,1]),d[:,2]*.35],1)
    if style=='pony':d=np.array([0,top[1]-.075,cr[2]-.10])-p
    if style=='short04':d=np.stack([p[:,0]*.35,-.03-.25*np.clip(top[1]-p[:,1],0,1)*4*.03,-.10+0*p[:,0]],1)
    if style=='afro':d=q*1.+r.normal(size=(n,3))*.75
    d=d/np.linalg.norm(d,axis=1,keepdims=True)+(.13*np.sin(p@np.array([[70,31,-20],[25,-60,44],[-38,52,61]]).T+np.arange(3))*1.3+r.normal(size=(n,3))*(.15 if style=='messy' else .07))*(style!='afro');d-=q*(d*q).sum(1,keepdims=True)*(1 if style!='afro' else .3);d/=np.linalg.norm(d,axis=1,keepdims=True);sd=np.cross(q,d);sd/=np.linalg.norm(sd,axis=1,keepdims=True)+1e-9
    L=r.uniform(.018,.036,n)*(.36 if style=='afro' else 1);wd=r.uniform(.0022,.0046,n)*(.8 if style=='afro' else 1);lift=r.uniform(.0003,.0014,n);end=r.uniform(-.0012,.0030,n);tr=BVHTree.FromPolygons(P.tolist(),tris.tolist());V=[];U=[];I=[]
    for i in range(n):
        x=p[i].copy();dd=d[i].copy();run=1.;u0=r.integers(4)/4
        for k in range(4):
            h=tr.find_nearest(x.tolist());y=x
            if style!='afro' and h[0] is not None:
                e=np.array(h[0]);run*=.25 if np.linalg.norm(e-x)>.0025 or solid[h[2]]<.4 else 1.;y=e+q[i]*(lift[i]+end[i]*(k/3)**2) if np.linalg.norm(e-x)<.012 else x
            f=[.6,1,1,.7][k]*wd[i]/2;V+=[y-sd[i]*f,y+sd[i]*f];U+=[(u0+.004,1-k/3),(u0+.246,1-k/3)]
            x=y+dd*L[i]/3*run;dd=dd-q[i]*.10+np.array([0,-.05,0]) if style!='afro' else dd+r.normal(size=3)*.35
            if style=='afro':dd/=np.linalg.norm(dd)
        for k in range(3):z=i*8+k*2;I+=[[z,z+2,z+1],[z+1,z+2,z+3]]
    return np.array(V),np.array(U),np.array(I)
from scipy.spatial import cKDTree
trs=BVHTree.FromPolygons(fine.tolist(),tri_p.tolist())
for j,(k,p,(cl,v,t,f,ft)) in enumerate(ps+hs):
    m,o=piece(cl,len(v));
    if k=='brow':
        q=m@base+o;h=[trs.find_nearest(x.tolist()) for x in q];nn_=np.array([a[1] for a in h]);nn_*=np.sign((nn_*(q-np.array([0,ec[0][1],-.035]))).sum(1,keepdims=True));o=o+np.array([a[0] for a in h])+nn_*.0011-q
    P=m@base+o;u,tt=corners(f,ft);extra=0
    if j>=len(ps):
        al=np.asarray(Image.open([x for x in sorted(glob.glob(os.path.dirname(p)+'/*.png')) if 'normal' not in x.lower()][0]).convert('RGBA').getchannel('A').resize((1024,1024))).astype('f4')/255;tc=t[u[:,1]][tt];sa=lambda w_:(lambda q:al[((1-q[:,1])*1024).astype(int)%1024,(q[:,0]*1024).astype(int)%1024])(np.tensordot(tc,np.array(w_),(1,0)));solid=np.minimum.reduce([sa(w_) for w_ in((.34,.33,.33),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7))])
        TV,TU,TI=tufts(P,u[tt][:,:,0],k,np.random.default_rng(j),solid);nr=cKDTree(P).query(TV)[1];mt=m[nr];o=np.concatenate([o,TV-mt@base]);m=sp.vstack([m,mt]).tocsr();n0=len(v);v=np.concatenate([v,TV]);t=np.concatenate([t,TU]);u0=len(u);u=np.concatenate([u,np.stack([n0+np.arange(len(TV)),len(t)-len(TU)+np.arange(len(TV))],1)]);extra=len(TI);full=np.concatenate([tt,u0+TI]);P=np.concatenate([P,TV])
    if k=='teeth':tt=decim(P[u[:,0]],tt,1400,False)
    n_=f'p{j}';csr(n_,m);put(n_+'O',np.round(o*1e5).clip(-32767,32767).astype('i2'));put(n_+'V',u[:,0].astype('u2'));put(n_+'U',np.round((t[u[:,1]]%1.0001)*65535).clip(0,65535).astype('u2'));put(n_+'T',(full if j>=len(ps) else tt).astype('u2'))
    lo_=decim(P[u[:,0]],tt,1500 if k in('pony','braid','long') else 900,False) if j>=len(ps) else None
    if j>=len(ps): # how much of the skin this hair covers, softly ending past its edge: the hairline is painted from it
        bc=np.random.default_rng(3).dirichlet((1,1,1),14);q0=P[u[:,0]][tt];g0=t[u[:,1]][tt];PT=np.concatenate([np.tensordot(q0,w_,(1,0)) for w_ in bc]);GT=np.concatenate([np.tensordot(g0,w_,(1,0)) for w_ in bc]);on_=al[((1-GT[:,1])*1024).astype(int)%1024,(GT[:,0]*1024).astype(int)%1024]>.5
        d_=cKDTree(PT[on_]).query(fine)[0];put(n_+'C',np.round(255*np.clip(1-(d_-.006)/.013,0,1)).astype('u1'))
    if lo_ is not None:put(n_+'L',lo_.astype('u2'))
    e=dict(k=k,id=n_,nv=len(v),tris=len(tt)+extra);
    if extra:e['c0']=int(u0)
    print(e);(hd['hair'] if j>=len(ps) else hd['pieces']).append(e)
# ---- the cap: hung on the scalp like the hair, so it fits every head
def cap():
    e=(ec[0]+ec[1])/2;top=fine[:,1].max();c0=np.array([0,e[1]+.030,(fine[:,2].max()-.020+fine[:,2].min())/2]);tr=BVHTree.FromPolygons(fine.tolist(),tri_p.tolist());A,Bn=96,22
    ph=np.arange(A)/A*2*np.pi   # 0 = front
    edge=lambda a:.001+.004*np.cos(a)-.010*(1-np.cos(a))/2     # height of the lower edge against c0
    R=np.zeros((Bn+1,A));dirs=np.zeros((Bn+1,A,3))
    for i in range(Bn+1):
        for j,a in enumerate(ph):
            t=i/Bn;el=np.arctan2(edge(a),.085)*(1-t)+np.pi/2*t;d=np.array([np.sin(a)*np.cos(el),np.sin(el),np.cos(a)*np.cos(el)]);dirs[i,j]=d;h=tr.ray_cast((c0+d*.3).tolist(),(-d).tolist(),.3);R[i,j]=.3-h[3] if h[3] is not None else .09
    from scipy.ndimage import gaussian_filter
    R=np.maximum(R,gaussian_filter(R,(2.5,5),mode=('nearest','wrap')))
    R=gaussian_filter(R,(1.2,3),mode=('nearest','wrap'))
    t=np.linspace(0,1,Bn+1)[:,None];fr=np.clip(np.cos(ph),0,1)[None]**.7
    R=R+.0065+.0150*np.sin(np.pi*np.clip(t*1.10,0,1))**.8*fr-.0030*np.sin(np.pi*np.clip(t*1.3,0,1))*(1-fr)+.0060*np.clip((t-.55)/.3,0,1)*(1-t**3)              # stiff front panel, air over the crown
    seam=np.exp(-((np.abs((ph[None]/(2*np.pi)*6)%1-.0+.5)%1-.5)/.035)**2);R-=.0011*seam*(1-t**6)
    V=(c0+dirs*R[...,None]);V[-1]=V[-1].mean(0);U=np.stack([np.broadcast_to(ph/(2*np.pi),R.shape),np.broadcast_to(t*.98,R.shape)],-1)
    P=[*V.reshape(-1,3)];Q=[*U.reshape(-1,2)];F_=[]
    for i in range(Bn):
        for j in range(A):F_.append([i*A+j,i*A+(j+1)%A,(i+1)*A+(j+1)%A,(i+1)*A+j])
    # hem turned inwards
    o=len(P)
    for r_,y_ in((.0015,-.0012),(.0035,.0),(.0045,.012)):
        for j in range(A):q=V[0,j]-dirs[0,j]*r_*[1,0,1];P.append(q+np.array([0,y_,0]));Q.append([ph[j]/(2*np.pi),-.02])
    for i in range(3):
        for j in range(A):a=(o+(i-1)*A if i else 0)+j;b=(o+(i-1)*A if i else 0)+(j+1)%A;c=o+i*A+(j+1)%A;d=o+i*A+j;F_.append([a,d,c,b])
    # the peak
    M,K=40,9;half=1.02;rim=[];o=len(P)
    for side in(1,-1):
        for k in range(K+1):
            for m in range(M+1):
                a=(m/M*2-1)*half;j=a/(2*np.pi)*A;j0=int(np.floor(j))%A;w=j-np.floor(j);b=V[0,j0]*(1-w)+V[0,(j0+1)%A]*w;s_=k/K;L=.078*np.clip(1-(abs(a)/half)**3.2,0,1)**.62
                p_=b+np.array([np.sin(a)*.30,0,np.cos(a)*.35+.65])*L*s_+np.array([0,.0035,.0]);x=p_[0];p_[1]+=-(x/.075)**2*.0190*(.35+.65*s_)-.0150*s_**1.4*(L/.07)-(0 if side>0 else .0026)*(1-.55*(s_>.99));P.append(p_);Q.append([2+(m/M)*.9,(.0 if side>0 else 1.02)+s_*.96])
    for q in(0,1):
        for k in range(K):
            for m in range(M):
                a=o+q*(K+1)*(M+1)+k*(M+1)+m;z=[a,a+M+1,a+M+2,a+1];F_.append(z if q==0 else z[::-1])
    for m in range(M):a=o+K*(M+1)+m;b=a+(K+1)*(M+1);F_.append([a,b,b+1,a+1])
    # button
    o=len(P);tp=V[-1,0]
    for i,(r_,y_) in enumerate(((.0068,-.001),(.0066,.0016),(.0045,.0032),(.0,.0036))):
        for j in range(12):P.append(tp+np.array([np.sin(j/6*np.pi)*r_,y_,np.cos(j/6*np.pi)*r_]));Q.append([4.5,.5])
    for i in range(3):
        for j in range(12):F_.append([o+i*12+j,o+i*12+(j+1)%12,o+(i+1)*12+(j+1)%12,o+(i+1)*12+j])
    return np.array(P),np.array(Q),np.array(F_)
CV,CU,CF=cap();ct=np.concatenate([CF[:,:3],CF[:,[0,2,3]]]);scal_=skinB[(base[skinB,1]>ec[0][1]+.02)];dd,ii=cKDTree(base[scal_]).query(CV,8);w=np.exp(-(dd/.03)**2)+1e-6;w/=w.sum(1,keepdims=True);m=sp.csr_matrix((w.ravel(),(np.repeat(np.arange(len(CV)),8),scal_[ii].ravel())),(len(CV),nB));csr('cap',m);put('capO',np.round((CV-m@base)*1e5).astype('i2'));put('capV',np.arange(len(CV)).astype('u2'));put('capU',CU.astype('f4'));put('capT',ct.astype('u2'));cl_=decim(CV,ct,700);put('capL',cl_.astype('u2'));hd['cap']=dict(k='cap',id='cap',nv=len(CV));print('cap',len(CV),len(ct),len(cl_));np.savez('/home/user/game/test/people/cap.npz',v=CV,f=CF,v0=fine,f0=tri_p)
put('rl',decim(fine[rv],tri_s,1500).astype('u2'));put('rm',decim(fine[rv],tri_s,7000).astype('u2'))
j=json.dumps(hd,separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4);raw=np.uint32(len(j)).tobytes()+j+bytes(blob);z=zlib.compress(raw,9);open(OUT+'human.bin','wb').write(z);print('human.bin raw',len(raw),'packed',len(z))
# ---- pictures of hair, brows, lashes, teeth, eyes
def grey(p,size,out,gain=1.):
    im=Image.open(src(p)).convert('RGBA');a=np.asarray(im).astype('f4');al=a[...,3]/255;
    if 'short02' in p: # thin stray outlines in the clear part of this picture
        from scipy.ndimage import binary_opening,binary_dilation;q_=max(2,al.shape[0]//400);al=al*binary_dilation(binary_opening(al>.3,iterations=q_),iterations=q_+2);im.putalpha(Image.fromarray((al*255).astype('u1')))
    l=a[...,:3].mean(-1);l=l/(l[al>.5].mean()+1e-6)*.5*gain
    idx=distance_transform_edt(al<.35,return_distances=False,return_indices=True);l=l[idx[0],idx[1]]  # colour runs on under the clear part, so no pale rims
    g=Image.fromarray(l.clip(0,1).__mul__(255).astype('u1')).resize(size,Image.LANCZOS);A_=im.getchannel('A').resize(size,Image.LANCZOS);return g,A_
sheet=[]
for k,p,(cl,*_) in hs:
    d=os.path.dirname(p);pick=[x for x in sorted(glob.glob(d+'/*.png')) if 'normal' not in x.lower()][0];g,a=grey(pick,(1024,1024),k);Image.merge('RGBA',(g,g,g,a)).save(OUT+f'human_h_{k}.webp',quality=80,method=6);Image.open(OUT+f'human_h_{k}.webp').save(f'/home/user/game/test/people/{k}.png');os.remove(OUT+f'human_h_{k}.webp');sheet.append(Image.merge('RGBA',(g,g,g,a)).resize((768,768),Image.LANCZOS))
HS=Image.new('RGBA',(2304,2304));[HS.paste(x,(i%3*768,i//3*768)) for i,x in enumerate(sheet)];HS.save(OUT+'human_hair.webp',quality=84,method=6)
# pores: irregular little pits, one tile
r=np.random.default_rng(9);N_=256;pp=r.random((1500,2));from scipy.spatial import cKDTree as KT
gx,gy=np.meshgrid((np.arange(N_)+.5)/N_,(np.arange(N_)+.5)/N_);tl=np.concatenate([pp+[a,b] for a in(-1,0,1) for b in(-1,0,1)]);d_=KT(tl).query(np.stack([gx.ravel(),gy.ravel()],1),2)[0];hh=np.clip(d_[:,0]/.020,0,1).reshape(N_,N_)**1.3-.55*np.exp(-((d_[:,1]-d_[:,0])/.004)**2).reshape(N_,N_);hh=gaussian_filter(hh,.8,mode='wrap');gy_,gx_=[(np.roll(hh,-1,a)-np.roll(hh,1,a)) for a in(0,1)];Image.fromarray(np.stack([gx_*.9+.5,gy_*.9+.5,hh*.6+.3],-1).clip(0,1).__mul__(255).astype('u1')).save(OUT+'human_pores.webp',quality=90)
# strands for the loose locks: four ribbons side by side, root at the top
r=np.random.default_rng(5);sx=Image.new('L',(1024,1024));sl=Image.new('L',(1024,1024),110)
for q in range(4):
    for h in range(34):
        x0=q*256+128+np.clip(r.normal()*48,-105,105);x1=q*256+128+(x0-q*256-128)*r.uniform(.25,1.1)+r.normal()*14;y1=1024*r.uniform(.55,1.);y0=1024*max(0,r.normal()*.05+.02);bend=r.normal()*16;pts=[(x0+(x1-x0)*z+bend*np.sin(z*3.1),y0+(y1-y0)*z) for z in np.linspace(0,1,24)];b=int(np.clip(r.normal(118,34),40,235))
        for z in range(23):
            w=max(1,int(round(4.6*(1-(z/23)**2.2))));ImageDraw.Draw(sx).line([pts[z],pts[z+1]],fill=255,width=w);ImageDraw.Draw(sl).line([pts[z],pts[z+1]],fill=b,width=w+4)
sx=sx.resize((512,512),Image.LANCZOS);sl=sl.resize((512,512),Image.LANCZOS);Image.merge('RGBA',(sl,sl,sl,sx)).save(OUT+'human_strands.webp',quality=82,method=6)
sh=Image.new('RGBA',(1024,1024));
for i,(k,p,_) in enumerate([ps[0]]+ps[3:]):
    g,a=grey(p+'.png',(512,512) if i==0 else (256,256),k);g=Image.new('L',a.size,110);x,y=(0,0) if i==0 else (512+(i-1)%2*256,(i-1)//2*256);sh.paste(Image.merge('RGBA',(g,g,g,a)),(x,y))
for i,e in enumerate(['brown','brownlight','blue','grey','green','bluegreen','lightblue','deepblue']):
    im=Image.open(src(S+f'eyes/materials/{e}_eye.png')).convert('RGB');s=im.size[0]/500
    im=im.crop([int(x*s) for x in(147-126,354-126,147+126,354+126)]).resize((256,256),Image.LANCZOS);sh.paste(im.convert('RGBA'),(i%4*256,768) if i<4 else ((i-4)%2*256,512+0) if i<6 else (0,0) ) if i<6 else None
sh.save(OUT+'human_bits.webp',quality=88,method=6);tt=Image.open(src(S+'teeth/teeth_base/teeth.png')).convert('RGB').resize((512,512),Image.LANCZOS);tt.save(OUT+'human_teeth.webp',quality=82)
json.dump(sorted(used),open('/home/user/game/test/people/used.json','w'),indent=0)
for f in sorted(glob.glob(OUT+'human*')):print(os.path.basename(f),os.path.getsize(f))
import shutil
for f in glob.glob(OUT+'human*'):shutil.copy(f,'/home/user/game/site/a/'+os.path.basename(f)+'.new');os.replace('/home/user/game/site/a/'+os.path.basename(f)+'.new','/home/user/game/site/a/'+os.path.basename(f))   # all at once, so nobody loads half a set
