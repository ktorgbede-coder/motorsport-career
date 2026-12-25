# The driver in the kart, step 2: suit from step 1, collar, neck, gloves and boots in one mesh, near and far; a picture of the folds and a picture of the colour edges.
# usage: driver2.py jr|kz [out folder]
import sys,struct,json,os;sys.path.insert(0,'/home/user/game/build/people');sys.path.insert(0,'/home/user/game/test/people/driver')
from driver import *
import grip as GP,body as PB
from rim import mesh
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter1d
from mathutils.bvhtree import BVHTree
K=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else T;N=2048;US=.84
b=Body(K);S=b.S;Z=np.load(T+f'suit_{K}.npz');v,f,uv,w,stand,body_=Z['v'],Z['f'],Z['uv']*US,Z['w'],Z['stand'],Z['body'];ids=Z['ids'];TIME=time.time()
say=lambda *a:print(*a,round(time.time()-TIME),flush=True)
B1,_=b.pose(1.)
# ---- the same points on the body that stands on the podium: there the pattern of the suit is laid down, so both suits match
def pod_():
    P,g=PB.pose(mh.macro(S['age'],1.,weight=S['weight'],muscle=S['muscle']));sel=mh.faces('helper-tights');inv=np.full(mh.NV,-1);inv[ids]=np.arange(len(ids));sel&=(inv[mh.F].min(1)>=0);bpy.ops.wm.read_factory_settings(use_empty=True);f0=inv[mh.F[sel]];c,f1,_=finer(P[ids],f0);return finer(c,f1)[0]
pod=pod_();assert len(pod)==len(v),(len(pod),len(v))
# ---- 12 parts of the game's skeleton + 12 = head
G2=np.zeros((NB,15));G2[0,0]=1;G2[1,[0,1]]=.5;G2[2,1]=1;G2[3,12]=1
for o,g_ in((4,2),(14,5)):
    G2[o,1]=1;G2[o+1,[1,g_]]=.25,.75;G2[o+2,g_]=1;G2[o+3,g_+1]=1;G2[o+4,g_+1]=1;G2[o+5,g_+2]=1
for o,g_ in((10,8),(20,10)):G2[o,g_]=1;G2[o+1,g_+1]=1;G2[o+2,g_+1]=1
W=w@G2
# ---- open edges: neck, cuffs, legs
def loops(f):
    from collections import defaultdict
    e={}
    for q in f:
        for a,c in zip(q,np.roll(q,-1)):e[(a,c)]=1
    nx={c:a for a,c in e if (c,a) not in e};L=[]
    while nx:
        s=next(iter(nx));l=[s];n=nx.pop(s)
        while n!=s and n in nx:l.append(n);n=nx.pop(n)
        L.append(l)
    return L
LP=loops(f);neck=max(LP,key=lambda l:v[l][:,1].mean());say('open edges',[len(l) for l in LP])
n=vnorm(v,f);nk=B1[2];up=nrm(nk[0]@V(0,1,0));c0=v[neck].mean(0)
P=[];F=[];KN=[];WW=[];UU=[]
def add(name,p,nn,f_,w_,u,ao=None):P.append((name,p,nn,np.asarray(f_),w_,u,ao))
def lathe(ring,prof,close=True): # a ring of points carried along a profile (outwards, upwards)
    r=ring-ring.mean(0);r-=np.outer(r@up,up);r=nrm(r);m=len(prof);p=np.concatenate([ring+r*a+up*h for a,h in prof]);k=len(ring);fc=[[j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i] for j in range(m-1) for i in range(k)];return p,np.array(fc)
R_=v[neck];h=(R_-c0)@up;R_=R_-np.outer(gaussian_filter1d(h,2,mode='wrap')*0+h*.35,up)
cv,cf=lathe(R_,[(.0015,-.022),(.0045,-.006),(.0040,.010),(.0025,.021),(.0002,.0245),(-.0025,.022),(-.0035,.010),(-.0035,-.010)])
if (vnorm(cv,cf)[len(neck):2*len(neck)]*(cv[len(neck):2*len(neck)]-c0)).sum()<0:cf=cf[:,::-1]
WC=np.zeros((1,15));WC[0,1]=1;add('trim',cv,vnorm(cv,cf),cf,np.repeat(WC,len(cv),0),None)
# neck inside the balaclava, up into the helmet
def necks():
    HD=V(0,S['neck'][1]+(.150 if K=='kz' else .148),S['neck'][2]+(.052 if K=='kz' else .046));bb=list(B1);jh=mh.joint(P0,'neck')-hc_;eye=(mh.joint(P0,'l-eye')-hc_)*V(0,1,1);Rh=about(V(1,0,0),np.radians(4));bb[3]=(Rh,HD+V(0,-.012,.062)-Rh@eye);w_=W0.copy();sel=mh.faces('body')&(P0[mh.F].mean(1)[:,1]>mh.joint(P0,'neck')[1]-.03)&(P0[mh.F].mean(1)[:,1]<mh.joint(P0,'l-eye')[1]-.035)&(np.abs(P0[mh.F].mean(1)[:,0])<.09)
    ii=np.unique(mh.F[sel]);iv=np.full(mh.NV,-1);iv[ii]=np.arange(len(ii));q=dqs(b.P[ii],w_[ii],bb);fc=iv[mh.F[sel]];q=q+vnorm(q,fc)*.0025;return HD,q,fc,w_[ii]@G2
P0=mh.macro(S['age'],1.,weight=S['weight'],muscle=S['muscle'])*.1*b.g;hc_=(mh.joint(P0,'l-upper-leg')+mh.joint(P0,'r-upper-leg'))/2;b.P=b.P;HD,nv_,nf_,nw_=necks()
inside=((nv_-c0)@up)>-.02;add('trim',nv_,vnorm(nv_,nf_),nf_[inside[nf_].all(1)],nw_,None)
# ---- gloves
g=GP.grip(b);hv,hf,hu,ht,rest,hw=g['v'],g['f'],g['uv'],g['t'],g['rest'],g['w'];p_=g['p'];A=g['A'];W_=g['W'];hn=vnorm(hv,hf)
hv=hv+hn*(.0012+.0078*sst(-.008,-.028,ht)+.0042*sst(-.030,-.055,ht))[:,None]
ax_=g['fd'];o_=hv-g['wr'];l_=o_@ax_;ra=o_-l_[:,None]*ax_;kc=sst(.012,-.022,ht);cen=np.array([np.average(ra,axis=0,weights=np.exp(-((ht-t_)/.008)**2)) for t_ in ht]);rr=ra-cen;R0=np.linalg.norm(rr,axis=1);Rm=np.array([np.average(R0,weights=np.exp(-((ht-t_)/.008)**2)) for t_ in ht]);hv=hv+(rr*(np.maximum(np.minimum(Rm,.036)/np.maximum(R0,1e-6),1)-1)[:,None])*(.8*kc)[:,None] # the cuff is a round tube, not the flat wrist under it
END=ht.min();lp=max(loops(hf),key=lambda l:-ht[l].mean());l_=(hv[lp]-g['wr'])@ax_;hv[lp]+=np.outer(l_.min()-.002-l_,ax_);ht=ht.copy();ht[lp]=ht[lp].min();print('cuff end was uneven by',np.ptp(l_));k=len(lp);nn0=len(hv);hv=np.concatenate([hv,hv[lp]-nrm(rr[lp])*.0055+ax_*.004]);rest=np.concatenate([rest,rest[lp]]);hw=np.concatenate([hw,hw[lp]]);ht=np.concatenate([ht,ht[lp]+.002]);fv={}
for q,u_ in zip(hf,hu):
    for c_,e_ in zip(q,u_):fv.setdefault(c_,e_)
add_=[[lp[i],lp[(i+1)%k],nn0+(i+1)%k,nn0+i] for i in range(k)];ed0={(a,c) for q in hf for a,c in zip(q.tolist(),np.roll(q,-1).tolist())}
if (add_[0][0],add_[0][1]) in ed0:add_=[q[::-1] for q in add_]
hf=np.concatenate([hf,add_]);full=np.array([fv.get(i,[0,0]) for i in range(nn0)]+[fv[i] for i in lp]);hu=np.concatenate([hu,full[np.array(add_)]]);sg=.095/.193;hu=(hu-[.570273,.011054])*sg
def two(p,f_,u=None):c,q,uu=finer(p,f_,u);return finer(c,q,uu)
Hv,Hf,Hu=two(hv,hf,hu);Hr=two(rest,hf)[0];d,i=cKDTree(rest).query(Hr,4);x=1/(d+1e-5)**2;x/=x.sum(1,keepdims=True);Hw=(hw[i]*x[...,None]).sum(1);Ht=(ht[i]*x).sum(1);Q=(Hr-W_)@A
def finger():
    k=Hw[:,:16].argmax(1);fi=np.where(k>0,(k-1)//3+1,0);t=np.zeros(len(Hr));a=np.zeros(len(Hr));sd=np.zeros(len(Hr))
    for i in range(1,6):
        m=fi==i
        for j in range(3):
            q=m&((k-1)%3==j);d=nrm(p_[i,j+2]-p_[i,j+1]);r=Hr[q]-p_[i,j+1];s=r@d;back=-A[:,2];back=nrm(back-d*(back@d)) if i>1 else nrm(np.cross(d,np.cross(nrm(-A[:,2]+A[:,1]*.9-A[:,0]*.5),d)));o=r-s[:,None]*d;t[q]=j+s/np.linalg.norm(p_[i,j+2]-p_[i,j+1]);side=np.cross(d,back);a[q]=np.arctan2(o@side,o@back);sd[q]=np.linalg.norm(o,axis=1)
    return fi,t,a,np.maximum(sd,.005)
fi,ft_,fa,fr_=finger();line=lambda x,wd:np.exp(-(x/wd)**2);dors=-(vnorm(Hr,Hf)@A[:,2]);Lk=(p_[3,1]-W_)@A[:,0];onf=(fi>0)
# coloured back: one panel over the hand, one along the top of each finger, dark gaps where the joints bend. all as distances in metres
sF=(fa.__abs__()*-1+.95)*fr_;dj=np.minimum.reduce([(ft_-.16)*.04,(2.72-ft_)*.024,np.where(ft_<1.5,np.abs(ft_-1.0),np.abs(ft_-2.0))*.028-.0022]);dF=np.minimum(sF,dj)
dB=np.minimum.reduce([(dors-.30)*.020,Q[:,0]-.016,Lk*.93-Q[:,0]-np.abs(Q[:,1])*.10,np.full(len(Q),.02)]);dB=np.minimum(dB,np.minimum(np.abs(Q[:,1]-.0105-Q[:,0]*.06),np.minimum(np.abs(Q[:,1]+.0095),np.abs(Q[:,1]+.028+Q[:,0]*.05)))*1.-.0009+99*(Q[:,0]<Lk*.60)) # split over the tendons towards the knuckles
HC=np.stack([np.where(onf,np.where(fi>1,dF,np.minimum(dF,(ft_-.95)*.04)),dB),.0024-np.abs(Ht-END-.006),np.minimum(-.0035-Ht,Ht+.0215),np.where(onf,np.abs(np.abs(fa)-1.32)*fr_,np.minimum(np.abs(dors+.05)*.02,.006))],1)
tab=np.minimum.reduce([-.0055-Ht,Ht+.0195,.013-np.abs(Q[:,1]-.006),dors*.02]);HC[:,0]=np.maximum(HC[:,0],tab);HC[:,2]=np.minimum(HC[:,2],-tab)
hgt=np.zeros(len(Hr))
hgt+=.0009*sst(-.0006,.0010,HC[:,0]) # the coloured pieces lie on top
hgt-=.0010*line(HC[:,3],.0010)*np.where(onf,sst(.05,.3,ft_),1)
for j in(1.0,2.0):hgt-=.0014*line((ft_-j)*.03,.0016)*(np.abs(fa)<1.5)*(fi>1);hgt-=.0010*line((ft_-j)*.03,.0020)*(np.abs(fa)>1.7)*(fi>1)
hgt+=.0018*sst(-.0005,.0008,HC[:,2]);tb_=np.minimum.reduce([HC[:,2]+.0012,.014-np.abs(Q[:,1]-.006),(dors)*.02]);hgt+=.0012*sst(-.0004,.0006,tb_) # strap and its tab
for s_ in(-.030,-.037,-.044,-.051):hgt+=.0009*line(Ht-s_,.0022)
hgt+=.0012*line(Ht-END-.006,.0026)
r_=np.random.default_rng(3)
for _ in range(60): # creases of the leather, across the bend of the wrist and in the palm
    c_=Hr[r_.integers(len(Hr))];dr=nrm(A@V(r_.normal()*.45,1,r_.normal()*.3));q=Hr-c_;l=q@dr;e=np.linalg.norm(q-l[:,None]*dr,axis=1);x_=q@A[:,0];hgt-=.0006*line(x_+l*l*9,.0016)*np.exp(-(l/.013)**2)*(e<.02)*(fi<2)*(HC[:,2]<-.001)*(Ht>-.025)
trh=BVHTree.FromPolygons(Hv.tolist(),np.concatenate([Hf[:,:3],Hf[:,[0,2,3]]]).tolist());r=np.random.default_rng(5);Dh=nrm(r.normal(size=(16,3)));Hn=vnorm(Hv,Hf);Hao=np.zeros(len(Hv))
for i in range(len(Hv)):
    o_=(Hv[i]+Hn[i]*.0008).tolist();h_=0
    for q in Dh:
        d=Hn[i]*1.02+q;z=trh.ray_cast(o_,(d/np.linalg.norm(d)).tolist(),.035)
        if z[3] is not None:h_+=1-(z[3]/.035)**.5
    Hao[i]=1-h_/len(Dh)
say('gloves',len(hf),len(Hf),'shade',Hao.min(),Hao.mean())
HW=np.zeros((len(Hv),15));c_=sst(-.004,-.024,Ht);HW[:,4]=1-c_;HW[:,3]=c_;SWP=[0,1,5,6,7,2,3,4,8,9,10,11,12,13,14]
# thumb and forefinger of the right hand are parts of their own, so that they can close round the gear lever
FW=np.zeros((len(Hv),15));fk=[Hw[:,1:4].sum(1),Hw[:,4:7].sum(1)];FW[:,7]=(1-c_)*(1-fk[0]-fk[1]);FW[:,13]=(1-c_)*fk[0];FW[:,14]=(1-c_)*fk[1];FW[:,6]=c_
def side_(s):
    m=V(s,1,1);X=Hv*m;Y=X+Hn*m*hgt[:,None];fc=Hf if s>0 else Hf[:,::-1];uu=(Hu if s>0 else Hu[:,::-1])+[.803 if s>0 else .902,.004];return X,Y,fc,uu,(HW if s>0 else FW)
# ---- boots: a shape described by distances, laced
from skimage.measure import marching_cubes
smin=lambda a,b_,k:(lambda h:b_+(a-b_)*h-k*h*(1-h))(np.clip(.5+.5*(b_-a)/k,0,1))
def cap(p,a,b_,ra,rb,sq=1.):q=p-a;l=b_-a;t=np.clip(q@l/(l@l),0,1);d=q-t[...,None]*l;return np.sqrt((d[...,0]/sq)**2+d[...,1]**2+d[...,2]**2)-(ra+(rb-ra)*t)
def ell(p,c,r):q=(p-c)/r;l=np.linalg.norm(q,axis=-1);return (l-1)*np.min(r)*1.15
def shape(p):
    d=ell(p,V(0,.036,.034),V(.031,.046,.037));d=smin(d,cap(p,V(0,.047,.050),V(.002,.036,.165),.031,.031,1.10),.024);d=smin(d,ell(p,V(.004,.031,.178),V(.046,.031,.050)),.022);d=smin(d,ell(p,V(-.001,.026,.216),V(.037,.027,.042)),.022)
    d=smin(d,cap(p,V(0,.090,.047),V(0,.200,.030),.0365,.0385,1.02),.028);d=smin(d,cap(p,V(0,.100,.058),V(.001,.052,.150),.028,.028,1.08),.026);d=np.maximum(d,.0-p[...,1]+0.) ;so=np.maximum(d-.0022,p[...,1]-.012);return np.minimum(smin(d,so,.0015),1)
PTH=np.array([[.168,.066],[.120,.088],[.090,.112],[.0835,.140],[.0790,.185]])
def path(p): # along the instep from the toes up
    z,y=p[...,2],p[...,1];b0=None;L0=0
    for a,c in zip(PTH[:-1],PTH[1:]):
        l=np.linalg.norm(c-a);u_=(c-a)/l;t=(z-a[0])*u_[0]+(y-a[1])*u_[1];tc=np.clip(t,0 if L0 else -.05,l);d=np.hypot(z-a[0]-tc*u_[0],y-a[1]-tc*u_[1]);s_=L0+tc
        if b0 is None:b0,s0=d,s_
        else:m=d<b0;b0=np.where(m,d,b0);s0=np.where(m,s_,s0)
        L0+=l
    return s0,b0
def boot_(p): # height of the details and the four distances
    x,y,z=p[...,0],p[...,1],p[...,2];s_,off=path(p);ax=np.abs(x);fr=off<.020;h=np.zeros(x.shape);dl=np.full(x.shape,.02);DS=.0135
    for k in range(9):
        for sg_ in(1,-1):a=V(-.0165*sg_,k*DS+.004);c=V(.0165*sg_,(k+1)*DS+.004) if k<8 else V(.0165*sg_,k*DS+.004);l=c-a;t=np.clip(((x-a[0])*l[0]+(s_-a[1])*l[1])/(l@l),0,1);dl=np.minimum(dl,np.hypot(x-a[0]-t*l[0],s_-a[1]-t*l[1]))
    dl=np.where(fr&(z>.05),dl,.02);tng=np.where(fr&(s_>-.004),.0125-ax,-.02);h-=.0016*sst(-.0008,.0008,tng);h+=.0030*np.sqrt(np.clip(1-(dl/.0027)**2,0,1));ey=np.where(fr,np.hypot(ax-.0185,(s_-.004+DS/2)%DS-DS/2),.02);ey=np.where((s_>-.002)&(s_<.118),ey,.02);h+=.0009*line(ey-.0026,.0008)
    toe=z-.196-(ax/.04)**2*-.018;sw=y-(.026+.30*(z-.050));band=np.minimum(.0085-np.abs(sw-.010),np.minimum(z-.030,.182-z));band=np.where(ax>.012,band,-.02);heel=.022-z+np.clip(y-.05,0,1)*.35;sole=.0118-y;h+=.0007*(sst(-.0006,.0006,toe)+sst(-.0006,.0006,heel)*(y<.075));h+=.0005*line((y%.0036)-.0018,.0007)*(sole>0);top=y-.146;h+=.0010*np.cos((y-.146)*700)*sst(0,.004,top)*(1-sst(.03,.034,top))
    h-=.0011*np.exp(-((s_-.075)/.022)**2)*np.sin(y*520+z*220)*(ax>.014)*.7
    sm_=np.minimum.reduce([np.abs(toe),np.where(y<.075,np.abs(heel),.02),np.abs(ax-.0225)+np.where(fr,0,.02)]);return h,np.stack([band,np.maximum(.0026-dl,np.minimum(toe+0,-.02+0*toe)),np.maximum(sole,tng-np.where(dl<.0027,.03,0)),sm_],-1)
BS=1. if K=='kz' else .95;an=S['an'];toe_=V(.172,.235,1.165);z_=nrm(toe_-(an+V(0,-.052,.012)));y_=S['kn']-an;y_=nrm(y_-z_*(y_@z_));BM=np.stack([np.cross(y_,z_),y_,z_],1);bw=lambda p:an+((p-V(0,.080,.045))*BS)@BM.T
gx=[np.arange(a,c,.0032) for a,c in((-.056,.058),(-.008,.182),(-.012,.268))];vol=shape(np.stack(np.meshgrid(*gx,indexing='ij'),-1));Bv,Bf,_,_=marching_cubes(vol,0,spacing=(.0032,)*3);Bv+=V(*[a[0] for a in gx]);Bf=Bf[:,::-1]
cn_=np.cross(Bv[Bf[:,1]]-Bv[Bf[:,0]],Bv[Bf[:,2]]-Bv[Bf[:,0]]);say('boot',len(Bf),'outward',(cn_*(Bv[Bf].mean(1)-V(0,.05,.08))).sum(1).mean()>0)
if (cn_*(Bv[Bf].mean(1)-V(0,.05,.08))).sum(1).mean()<0:Bf=Bf[:,::-1]
def lowboot(n,smart):
    me=bpy.data.meshes.new('b');me.from_pydata(Bv.tolist(),[],Bf.tolist());o=bpy.data.objects.new('b',me);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);m=o.modifiers.new('d','DECIMATE');m.ratio=n/len(Bf);bpy.ops.object.modifier_apply(modifier='d')
    if smart:me=o.data;me.uv_layers.new(name='uv');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.25,island_margin=.012);bpy.ops.object.mode_set(mode='OBJECT')
    me=o.data;p=np.zeros(len(me.vertices)*3);me.vertices.foreach_get('co',p);t=np.array([list(q.vertices) for q in me.polygons]);u=np.zeros(len(me.loops)*2)
    if smart:me.uv_layers[0].data.foreach_get('uv',u)
    bpy.data.objects.remove(o);return p.reshape(-1,3),t,u.reshape(-1,3,2)
Lv,Lf,Lu=lowboot(3400,True);say('boot low',len(Lf),Lu.reshape(-1,2).max(0));CELL=.196
def grad(fn,p,e=.0006):return nrm(np.stack([fn(p+V(e,0,0))-fn(p-V(e,0,0)),fn(p+V(0,e,0))-fn(p-V(0,e,0)),fn(p+V(0,0,e))-fn(p-V(0,0,e))],-1))
# ---- pictures
def corners(vv,ff,uu):
    lc=ff.reshape(-1);lu=uu.reshape(-1,2);k=np.concatenate([lc[:,None],np.round(lu*20000).astype(int)],1);q,ix,iv=np.unique(k,axis=0,return_index=True,return_inverse=True);iv=iv.reshape(-1,4);return q[:,0],lu[ix],iv
def corners3(vv,ff,uu):
    lc=ff.reshape(-1);lu=uu.reshape(-1,2);k=np.concatenate([lc[:,None],np.round(lu*20000).astype(int)],1);q,ix,iv=np.unique(k,axis=0,return_index=True,return_inverse=True);return q[:,0],lu[ix],iv.reshape(-1,3)
raster3=lambda t,u,val,im,hit:raster(t,u,val,im,hit)
def raster(q,uvw,val,im,hit):
    tri=np.concatenate([q[:,:3],q[:,[0,2,3]]]) if q.shape[1]==4 else q
    for t in tri:
        a=uvw[t]*N;lo=np.maximum(np.floor(a.min(0)).astype(int),0);hi=np.minimum(np.ceil(a.max(0)).astype(int)+1,N)
        if (hi<=lo).any():continue
        x,y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5);d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(d)<1e-9:continue
        l0=((a[1,1]-a[2,1])*(x-a[2,0])+(a[2,0]-a[1,0])*(y-a[2,1]))/d;l1=((a[2,1]-a[0,1])*(x-a[2,0])+(a[0,0]-a[2,0])*(y-a[2,1]))/d;l2=1-l0-l1;m=(l0>=-.02)&(l1>=-.02)&(l2>=-.02);s=im[lo[1]:hi[1],lo[0]:hi[0]];s[m]=(l0[...,None]*val[t[0]]+l1[...,None]*val[t[1]]+l2[...,None]*val[t[2]])[m];hit[lo[1]:hi[1],lo[0]:hi[0]]|=m
# shade in the folds
tr=BVHTree.FromPolygons(v.tolist(),np.concatenate([f[:,:3],f[:,[0,2,3]]]).tolist());r=np.random.default_rng(2);D=nrm(r.normal(size=(18,3)));ao=np.zeros(len(v))
for i in range(0,len(v)):
    o_=v[i]+n[i]*.0015;h_=0
    for q in D:
        d=n[i]*1.02+q;z=tr.ray_cast(o_.tolist(),(d/np.linalg.norm(d)).tolist(),.16)
        if z[3] is not None:h_+=1-(z[3]/.16)**.5
    ao[i]=1-h_/len(D)
say('ao',ao.min(),ao.mean())
def grow(im,hit):nb=distance_transform_edt(~hit,return_distances=False,return_indices=True);return im[nb[0],nb[1]]
RG=.006;enc=lambda d:np.clip(.5+d/(2*RG),0,1);encs=lambda d:np.clip(np.abs(d)/RG,0,1)
# suit: the folds are drawn a little deeper than they are, so they still read on black cloth
nD=nrm(n+ (n-vnorm(finer(v[:Z['n1']],Z['f1'])[0],f))*.35);q,u,t=corners(v,f,uv);pn=vnorm(pod,f);im=np.zeros((N,N,7),'f4');hit=np.zeros((N,N),bool);raster(t,u,np.concatenate([nD[q],pod[q],pn[q][:,2:]],1),im,hit);im=grow(im,hit);ALL=hit.copy();NM=nrm(im[...,:3]);say('raster')
px=im[...,3:6];J0=PB.J[1];qx=np.abs(px[...,0]);qy=px[...,1];q3=np.stack([qx,qy,px[...,2]],-1);uu=(q3-J0['sh'])@J0['d1'];arm=((np.linalg.norm(q3-J0['sh']-uu[...,None]*J0['d1'],axis=-1)<.080)&(uu>-.02)&(qy>1.10))|(qx>.232);ff=(q3-J0['el'])@J0['d2'];o=qx-.088-(.93-qy)*.0203;fz=im[...,6]
I_=lambda *a:np.minimum.reduce(a);U_o=lambda *a:np.maximum.reduce(a);bt=lambda x,a,c:np.minimum(x-a,c-x);on=lambda m,d:np.where(m,d,-.02);tr=~arm;lgd=.93-qy
m2=U_o(on(arm,uu-.045),on(tr,I_(lgd,o-.036)),on(tr,I_(bt(qy,.93,1.36),qx-.112)));m2=np.where(tr&(np.abs(lgd)<.006)&(qx>.13),.01,m2) # no gap where leg and trunk panels meet
m3=U_o(on(arm,bt(uu,.044,.078)),on(arm,bt(ff,.170,.192)),on(tr,I_(lgd,bt(o,.021,.035))),on(tr,I_(bt(qy,.93,1.36),bt(qx,.100,.112))),I_(bt(qx,.078,.132),qy-1.385,.045-uu))
m4=U_o(.150-qy,on(tr,bt(qy,.980,1.020)),qy-1.452,on((fz>0),I_(.0016-qx,bt(qy,1.02,1.46))),on(arm,ff-.215))
sm=np.minimum.reduce([np.where(tr&(lgd>0),np.abs(o+.055),1),np.where(tr&(lgd<0),np.abs(qx-.128),1),np.where(tr&(fz<0),np.abs(qy-1.30),1),np.where(tr&(lgd<0)&(fz>0),np.abs(np.abs(qx)-.0085),1)])
EM=np.stack([enc(m2),enc(m3),enc(m4),encs(sm)],-1);BND=np.zeros((N,N));
def paste(nn,ch,hit_):
    nb=distance_transform_edt(~hit_,return_distances=True,return_indices=True);m=nb[0]<7;m&=~ALL|hit_;i,j=nb[1];NM[m]=nn[i[m],j[m]];EM[m]=ch[i[m],j[m]]
for s in(1,-1):
    X,Y,fc,uu_,w_=side_(s);nn=vnorm(Y,fc);q,u,t=corners(Y,fc,uu_);im=np.zeros((N,N,7),'f4');hit=np.zeros((N,N),bool);raster(t,u,np.c_[nn[q],HC[q]],im,hit);paste(nrm(im[...,:3]+1e-9),np.concatenate([enc(im[...,3:6]),encs(im[...,6:])],-1),hit)
    uu_=np.where(s>0,1,1)*Lu*CELL+[.802,.435+(0 if s>0 else .203)];q,u,t=corners3(Lv,Lf,uu_);im=np.zeros((N,N,3),'f4');hit=np.zeros((N,N),bool);raster3(t,u,Lv[q],im,hit);p=im[hit].astype(float)
    for _ in range(3):p-=shape(p)[:,None]*grad(shape,p)
    nn=grad(lambda x:shape(x)-boot_(x)[0],p,.0005)@BM.T*V(s,1,1);nb=np.zeros((N,N,3),'f4');nb[hit]=nn;ch=np.zeros((N,N,4),'f4');c_=boot_(p)[1];ch[hit]=np.c_[enc(c_[:,:3]),encs(c_[:,3])];paste(nb,ch,hit)
Image.fromarray(np.round((NM*.5+.5)*255).clip(0,255).astype('u1')).save(OUT+f'driver_{K}_n.webp',quality=90,method=6)
Image.fromarray(np.round(EM*255).astype('u1')).save(OUT+f'driver_{K}_c.png',optimize=True);say('pictures',os.path.getsize(OUT+f'driver_{K}_n.webp'),os.path.getsize(OUT+f'driver_{K}_c.png'))
# ---- meshes
def out(vv,ff,uu,ratio): # fewer triangles; every point then goes back onto the fine surface and takes its picture coordinate from there, so the pattern does not shift
    me=bpy.data.meshes.new('m');me.from_pydata(vv.tolist(),[],ff.tolist());me.uv_layers.new(name='uv').data.foreach_set('uv',uu.reshape(-1));o=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=ratio
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();c=np.zeros(len(e.vertices)*3);e.vertices.foreach_get('co',c);nl=len(e.loops);u=np.zeros(nl*2);e.uv_layers[0].data.foreach_get('uv',u);vi=np.zeros(nl,int);e.loops.foreach_get('vertex_index',vi);t=np.zeros(len(e.loop_triangles)*3,int);e.loop_triangles.foreach_get('loops',t)
    c=c.reshape(-1,3);u=u.reshape(-1,2);fl=ff.reshape(-1);P5=np.c_[vv[fl],uu.reshape(-1,2)*.5];_,i=cKDTree(P5).query(np.c_[c[vi],u*.5],3);d=np.linalg.norm(P5[i][...,:3]-c[vi][:,None],axis=2);x=1/(d+2e-4)**2;x*=np.linalg.norm(P5[i][...,3:]-P5[i][:,:1,3:],axis=2)<.006;x/=x.sum(1,keepdims=True);u=(P5[i][...,3:]*x[...,None]).sum(1)*2
    k=np.concatenate([vi[:,None],np.round(u*20000).astype(int)],1);q,ix,iv=np.unique(k,axis=0,return_index=True,return_inverse=True);bpy.data.objects.remove(o);return c[q[:,0]],u[ix],iv.ravel()[t].reshape(-1,3)
def near(q,a,b_,k=4):d,i=cKDTree(a).query(q,k);x=1/(d+1e-5)**2;x/=x.sum(1,keepdims=True);return (b_[i]*x[...,None]).sum(1)
trin=lambda q:np.concatenate([q[:,:3],q[:,[0,2,3]]]) if q.shape[1]==4 else q
def patches(): # which patch of the picture each triangle of the boot lies on
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    q,u,t=corners3(Lv,Lf,Lu);n_=len(q);a=t.reshape(-1);c=np.roll(t,1,1).reshape(-1);return connected_components(coo_matrix((np.ones(len(a)),(a,c)),shape=(n_,n_)),directed=False)[1][t[:,0]]
patch=patches();blob=bytearray();acc=[];bv=[];meshes=[];nodes=[]
def put(a,comp,typ,norm=False,target=34962):
    while len(blob)%4:blob.append(0)
    bv.append(dict(buffer=0,byteOffset=len(blob),byteLength=a.nbytes,target=target,**({'byteStride':a.itemsize*a.shape[1]} if target==34962 else {})));blob.extend(a.tobytes());d=dict(bufferView=len(bv)-1,componentType=comp,count=len(a),type=typ)
    if norm:d['normalized']=True
    if typ=='VEC3' and comp==5122:d['min']=a[:,:3].min(0).tolist();d['max']=a[:,:3].max(0).tolist()
    acc.append(d);return len(acc)-1
SC=1.3
for lod,(ts,th) in enumerate(((0,5000),(0,430))):
    X=[];off=0
    def app(kind,p,nn,w_,u,ao_,t,col=None):
        global off
        i=np.argsort(-w_,1)[:,:3];ww=np.take_along_axis(w_,i,1);ww=np.round(ww/ww.sum(1,keepdims=True)*255).astype(int);ww[:,0]+=255-ww.sum(1);mk=np.c_[u,np.zeros(len(p)),ao_] if col is None else col;X.append((p,nn,mk,np.c_[i,np.full(len(p),kind)],ww,t+off));off+=len(p)
    q,u,t=corners(v[:Z['n1' if lod==0 else 'n0']],*((Z['f1'],Z['uv1']*US) if lod==0 else (Z['f0'],Z['uv0']*US)));app(0,v[q],n[q],W[q],u,ao[q],trin(t)) # the suit keeps its regular threads: each level is a level of the cloth itself
    for s in(1,-1):
        X_,Y,fc,uu,w_=side_(s);c,u,t=out(Y if lod==0 else X_,fc,uu,th/len(fc)/2);app(1,c,near(c,X_,vnorm(X_,fc)),near(c,X_,w_),u,near(c,X_,Hao[:,None])[:,0],t)
    for name,p,nn,ff,w_,_,_ in P:
        if lod and name=='trim':
            c,u,t=out(p,ff,np.zeros((len(ff),ff.shape[1],2)),.18);app(3,c,near(c,p,nn),near(c,p,w_),np.zeros((len(c),2)),np.ones(len(c)),t)
        else:t=trin(ff);a=np.unique(t);iv=np.zeros(len(p),int);iv[a]=np.arange(len(a));app(3,p[a],nn[a],w_[a],np.zeros((len(a),2)),np.ones(len(a)),iv[t])
    for s in(1,-1):
        if lod==0:c,t_,uf=Lv,Lf,Lu
        else:c,t_,_=lowboot(440,False);d,i=cKDTree(Lv[Lf].mean(1)).query(c[t_].mean(1));uf=None
        w_=np.zeros((15));w_[9 if s>0 else 11]=1 # turns with the shin about the ankle
        if lod==0:q,u,t=corners3(c,t_,uf*CELL+[.802,.435+(0 if s>0 else .203)])
        else: # far: each corner takes the picture place of the nearest point of the same patch
            cc_=c[t_].reshape(-1,3);tc=np.repeat(c[t_].mean(1),3,0);fc_=Lv[Lf];cand=cKDTree(fc_.mean(1)).query(tc,1)[1];isl=patch[cand];lu=np.zeros((len(cc_),2))
            for k_ in np.unique(isl):m=isl==k_;L_=(patch==k_);pp=Lv[Lf[L_]].reshape(-1,3);lu[m]=Lu[L_].reshape(-1,2)[cKDTree(pp).query(cc_[m])[1]]
            q,u,t=corners3(c,t_,lu.reshape(-1,3,2)*CELL+[.802,.435+(0 if s>0 else .203)])
        nn=grad(shape,c[q])@BM.T*V(s,1,1);p=bw(c[q])*V(s,1,1);ao_=np.clip(.45+c[q][:,1]*14,.45,1)*np.where(c[q][:,1]>.14,np.clip(1-(c[q][:,1]-.14)*18,.3,1),1);app(2,p,nn,np.repeat(w_[None],len(p),0),u,ao_,t if s>0 else t[:,::-1])
    p,nn,mk,si,sw,t=[np.concatenate([x[k] for x in X]) for k in range(6)]
    a=dict(POSITION=put(np.c_[np.round(p/SC*32767),p[:,0]*0].astype('<i2'),5122,'VEC3',True),NORMAL=put(np.c_[np.round(nn*127),nn[:,0]*0].astype('i1'),5120,'VEC3',True),_MK=put(np.round(mk.clip(0,1)*65535).astype('<u2'),5123,'VEC4',True),_SI=put(si.astype('u1'),5121,'VEC4'),_SW=put(np.c_[sw,sw[:,0]*0].astype('u1'),5121,'VEC4',True))
    ix=t.reshape(-1,1).astype('<u2');assert off<65536;i=put(ix,5123,'SCALAR',False,34963);meshes.append(dict(primitives=[dict(attributes=a,indices=i)]));nodes.append(dict(name=f'driver{lod}',mesh=lod,scale=[SC]*3));say('lod',lod,'points',off,'triangles',len(t),[len(x[5]) for x in X])
while len(blob)%4:blob.append(0)
sk={k:[round(float(x),5) for x in S[k]] for k in('sh','el','hip','kn','an','neck')};
def flat(sel,c,h):A_1=np.c_[v[sel],np.ones(sel.sum())];return np.linalg.lstsq(A_1,(pod[sel,1]-c)/h+.5,rcond=None)[0].round(4).tolist() # where the lettering lies: its height as a straight line in kart axes
q_=g['q'];M_=V(-1,1,1);ref=g['C']-q_[2,1]
def turn_(i,j,to): # the axis that turns a finger towards a point, on the right hand
    d_=nrm(q_[i,4]-q_[i,j]);a_=nrm(np.cross(d_,nrm(to-q_[i,j])));return dict(p=(q_[i,j]*M_).round(5).tolist(),ax=(a_*V(1,-1,-1)).round(4).tolist())
sk.update(thumb=turn_(1,2,q_[2,2]),index=turn_(2,1,q_[4,2]))
sk.update(chest=flat((np.abs(pod[:,0])<.09)&(np.abs(pod[:,1]-1.312)<.045)&(pn[:,2]>.1),1.312,.098),back=flat((np.abs(pod[:,0])<.12)&(np.abs(pod[:,1]-1.338)<.05)&(pn[:,2]<-.1),1.338,.118))
sk.update(wr=g['wr'].round(5).tolist(),gr=g['C'].round(5).tolist(),head=HD.round(5).tolist())
j=json.dumps(dict(asset=dict(version='2.0',generator='people/driver2.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[0,1],extras=dict(skel=sk))],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=bv,buffers=[dict(byteLength=len(blob))]),separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4);d=struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(blob),0x004E4942)+bytes(blob);open(OUT+f'driver_{K}.glb','wb').write(struct.pack('<III',0x46546C67,2,12+len(d))+d);say('bytes',len(d)+12,sk)
