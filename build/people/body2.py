# Puts the dressed body together: suit from the cloth step, collar, hands, boots; two levels of detail and one picture of the folds (directions of the surface at rest).
import sys;sys.path.insert(0,'/home/user/game/build/people')
from body import *
import struct,re
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt,gaussian_filter
from mathutils.bvhtree import BVHTree
T='/home/user/game/test/people/';OUT=sys.argv[1] if len(sys.argv)>1 else T+'body.glb'
Z=np.load(T+'suit14.npz');v,f,uv,w=Z['v'],Z['f'],Z['uv'],Z['w']
def ease(v): # after the cloth step: shoulders slope and sit lower with the arms down, the neck opening goes in behind the collar
    v=v.copy()
    for s in(1,-1):
        k=np.exp(-(np.linalg.norm(v-J[s]['sh']-V(s*.012,.045,0),axis=1)/.105)**2);v[:,1]-=k*.004;v[:,0]+=s*k*.010
    y=v[:,1];x=v[:,0];z=v[:,2]+.008;r=np.hypot(x,z)+1e-9;R=.0535+np.clip(1.460-y,0,1)*2.6+np.clip(1.460-y,0,1)**2*30;t=(y>1.36)&(np.abs(x)<.15);k=np.where(t,np.minimum(1,R/r),1);v[:,0]=x*k;v[:,2]=z*k-.008
    # the chest runs up to the collar in one sweep instead of stepping in at the throat
    y=v[:,1];ax=np.abs(v[:,0]);fr=(v[:,2]>.0)&(y>1.27)&(y<1.47)&(ax<.13);b=np.arange(0,.14,.01);zc=np.array([np.max(v[fr&(np.abs(ax-q)<.008)&(np.abs(y-1.31)<.012),2],initial=0) for q in b]);z0=np.interp(ax,b,zc);z1=np.sqrt(np.clip(.066**2-np.minimum(ax,.05)**2,0,1))-.010
    t=np.clip((y-1.31)/(1.436-1.31),0,1);ln=z0+(z1-z0)*t**1.15;g=np.clip((.125-ax)/.075,0,1);g=g*g*(3-2*g)*np.clip((v[:,2]-.0)/.03,0,1);e_=ln-v[:,2];e_=e_*sst(1.33,1.385,y);v[:,2]+=fr*g*e_
    # the fork: cloth crushed between the legs is eased out
    ft_=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,3]],f[:,[3,0]]]);import scipy.sparse as sp_;A_=sp_.coo_matrix((np.ones(len(ft_)*2),(np.r_[ft_[:,0],ft_[:,1]],np.r_[ft_[:,1],ft_[:,0]])),shape=(len(v),)*2).tocsr();A_.data[:]=1;dg=np.maximum(np.asarray(A_.sum(1)).ravel(),1);W_=(np.exp(-(np.abs(v[:,0])/.045)**4)*sst(.55,.70,v[:,1])*(1-sst(.88,.93,v[:,1])))[:,None]*.6
    bd_=np.zeros(len(v),bool);bd_[boundary_loops(f)]=True;W_=np.maximum(W_,(sst(1.345,1.385,v[:,1])*(1-sst(.13,.19,np.abs(v[:,0])))*~bd_)[:,None]*.6)
    for _ in range(60):v=v+W_*((A_@v)/dg[:,None]-v)
    return v
v=ease(v)
def vnorm(v,f):
    f=np.asarray(f);t=np.concatenate([f[:,:3],f[:,[0,2,3]]]) if f.shape[1]==4 else f;n=np.zeros_like(v);c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for k in range(3):np.add.at(n,t[:,k],c)
    return nrm(n)
np.savez(T+'suit14e.npz',v=v,f=f);us=np.unique(f);rm=np.full(len(v),-1);rm[us]=np.arange(len(us));v=v[us];w=w[us];f=rm[f];n=vnorm(v,f);print('outward',(n*(v-V(0,1.1,0)))[(v[:,1]>1.1)&(v[:,1]<1.3)&(w[:,[5,12]].sum(1)<.2)].sum(1).mean())
# collar: a stand-up band, slightly lower in front, closed with an overlap
def collar():
    A=72;P=[];F=[];prof=[(.0050,-.036),(.0018,-.008),(.0026,.012),(.0022,.030),(.0006,.0365),(-.0016,.036),(-.0030,.028),(-.0030,.0)]
    for i in range(A+1):
        a=(i/A)*2*np.pi*1.012;c,s=np.sin(a),np.cos(a);ov=.0016*sst(A-3,A-1,i);dip=.010*max(0,s)**2
        for r,y in prof:
            R=.0555+.004*(1-sst(-.02,.02,y))*1.6+r+ov;P.append((c*R*.985,1.4575+y*(1-dip*12)-dip*.6,-.008+s*(R+.0045)))
    m=len(prof)
    for i in range(A):
        for k in range(m-1):a=i*m+k;F.append([a,a+m,a+m+1,a+1])
    return np.array(P),np.array(F)
cv,cf=collar();cn=vnorm(cv,cf)
if (cn[2]*(cv[2]-V(0,1.46,0))).sum()<0:cf=cf[:,::-1];cn=-cn
# hands of the same body, smooth
P,g=pose(mh.macro(14,1.,weight=.42,muscle=.5))
def hand(s):
    b=7 if s>0 else 14;sel=mh.faces('body')&((W0[:,b:b+4].sum(1)[mh.F]).min(1)>.35);ids=np.unique(mh.F[sel]);inv=np.full(mh.NV,-1);inv[ids]=np.arange(len(ids));f_=inv[mh.F[sel]];me=bpy.data.meshes.new('h');me.from_pydata(P[ids].tolist(),[],f_.tolist());ul=me.uv_layers.new(name='uv');ul.data.foreach_set('uv',mh.T0[mh.FT[sel]].reshape(-1));o=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(o)
    return o,P[ids],W0[ids]
bpy.ops.wm.read_factory_settings(use_empty=True)
def out(o,mods): # evaluated mesh: corners split where the picture coordinates split
    for t,k in mods:
        m=o.modifiers.new(t,t)
        for a,b in k.items():setattr(m,a,b)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();nv=len(e.vertices);c=np.zeros(nv*3);e.vertices.foreach_get('co',c);nl=len(e.loops);u=np.zeros(nl*2);e.uv_layers[0].data.foreach_get('uv',u);vi=np.zeros(nl,int);e.loops.foreach_get('vertex_index',vi);t=np.zeros(len(e.loop_triangles)*3,int);e.loop_triangles.foreach_get('loops',t)
    c=c.reshape(-1,3);u=u.reshape(-1,2);k=np.concatenate([vi[:,None],np.round(u*20000).astype(int)],1);q,ix,iv=np.unique(k,axis=0,return_index=True,return_inverse=True);iv=iv.ravel();bpy.data.objects.remove(o);return c[q[:,0]],u[ix],iv[t].reshape(-1,3)
def meshobj(v,f,uv=None):
    me=bpy.data.meshes.new('m');me.from_pydata(v.tolist(),[],np.asarray(f).tolist());ul=me.uv_layers.new(name='uv')
    if uv is not None:ul.data.foreach_set('uv',uv.reshape(-1))
    o=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(o);return o
def near(q,a,b,k=4):d,i=cKDTree(a).query(q,k);x=1/(d+1e-5)**2;x/=x.sum(1,keepdims=True);return (b[i]*x[...,None]).sum(1)
# ---- picture of the folds
N=2048
def raster(tri,uvw,val):
    im=np.zeros((N,N,val.shape[-1]),'f4');hit=np.zeros((N,N),bool)
    for t in tri:
        a=uvw[t]*N;lo=np.floor(a.min(0)).astype(int);hi=np.ceil(a.max(0)).astype(int)+1;lo=np.maximum(lo,0);hi=np.minimum(hi,N)
        if (hi<=lo).any():continue
        x,y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5);d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(d)<1e-9:continue
        l0=((a[1,1]-a[2,1])*(x-a[2,0])+(a[2,0]-a[1,0])*(y-a[2,1]))/d;l1=((a[2,1]-a[0,1])*(x-a[2,0])+(a[0,0]-a[2,0])*(y-a[2,1]))/d;l2=1-l0-l1;m=(l0>=-.02)&(l1>=-.02)&(l2>=-.02);s=im[lo[1]:hi[1],lo[0]:hi[0]];s[m]=(l0[...,None]*val[t[0]]+l1[...,None]*val[t[1]]+l2[...,None]*val[t[2]])[m];hit[lo[1]:hi[1],lo[0]:hi[0]]|=m
    return im,hit
import scipy.sparse as sp
# shade in the folds: rays against suit
ft=np.concatenate([f[:,:3],f[:,[0,2,3]]]);tr=BVHTree.FromPolygons(v.tolist(),ft.tolist());r=np.random.default_rng(2);D=nrm(r.normal(size=(28,3)));ao=np.zeros(len(v))
for i in range(len(v)):
    o=v[i]+n[i]*.0015;h=0
    for q in D:
        d=n[i]*1.02+q;z=tr.ray_cast(o.tolist(),(d/np.linalg.norm(d)).tolist(),.16)
        if z[3] is not None:h+=1-(z[3]/.16)**.5
    ao[i]=1-h/len(D)
print('ao',ao.min(),ao.mean(),flush=True)
lc=f.reshape(-1);lu=uv.reshape(-1,2);k=np.concatenate([lc[:,None],np.round(lu*20000).astype(int)],1);q,ix,iv=np.unique(k,axis=0,return_index=True,return_inverse=True);iv=iv.reshape(-1,4);tri=np.concatenate([iv[:,:3],iv[:,[0,2,3]]]);im,hit=raster(tri,lu[ix],np.concatenate([n,ao[:,None]],1)[q[:,0]]);nb=distance_transform_edt(~hit,return_distances=False,return_indices=True);im=im[nb[0],nb[1]];im[...,:3]=nrm(im[...,:3])
Image.fromarray(np.round((im[...,:3]*.5+.5)*255).clip(0,255).astype('u1')).save(OUT.replace('.glb','_n.webp'),quality=90,method=6);print('normal picture',os.path.getsize(OUT.replace('.glb','_n.webp')),flush=True)
# ---- two levels
KIND=dict(suit=0,hand=1);NEW=[]
for lod,(ts,th) in enumerate(((13000,2700),(2700,320))):
    parts=[];c,u,t=out(meshobj(v,f,uv),[('DECIMATE',dict(ratio=ts/len(f)/2))]);parts.append(('suit',c,near(c,v,n),near(c,v,w),near(c,v,ao[:,None])[:,0],u,t))
    if lod==0:ct=np.concatenate([cf[:,:3],cf[:,[0,2,3]]]);parts.append(('suit',cv,cn,None,np.ones(len(cv)),np.zeros((len(cv),2))-1,ct))
    else:s_=np.arange(len(cv)).reshape(73,8)[::6][:,[0,2,4,7]];m=s_.shape[1];ct=np.array([[s_[i,k],s_[i+1,k],s_[i+1,k+1],s_[i,k+1]] for i in range(len(s_)-1) for k in range(m-1)]);a=np.unique(ct);iv_=np.full(len(cv),-1);iv_[a]=np.arange(len(a));ct=iv_[ct];ct=np.concatenate([ct[:,:3],ct[:,[0,2,3]]]);parts.append(('suit',cv[a],cn[a],None,np.ones(len(a)),np.zeros((len(a),2))-1,ct))
    for s in(1,-1):
        o,hv,hw=hand(s);c,u,t=out(o,[('SUBSURF',dict(levels=1))]+([('DECIMATE',dict(ratio=th/12700))]));hn=vnorm(c,t);parts.append(('hand',c,hn,near(c,hv,hw),np.ones(len(c)),np.zeros((len(c),2))-1,t));print('hand',len(c),len(t))
    NEW.append(parts)
# ---- boots (and until the new heads are in: head, hair, cap) stay from podium.glb
b=open('/home/user/game/site/a/podium.glb','rb').read();jl=struct.unpack('<I',b[12:16])[0];E=json.loads(b[20:20+jl])['extras'];bo=20+jl+8;blob=bytearray()
def put(a):
    while len(blob)%4:blob.append(0)
    o=len(blob);blob.extend(a.tobytes());return o
for lod in(0,1):
    L=E['lod'][lod];nn=L['n'];rd=lambda k,t,c=4:np.frombuffer(b,t,nn*c,bo+L[k]).reshape(-1,c);p=rd('pos','<i2')/32767*2;no=rd('nor','i1');co=rd('col','u1');si=rd('si','u1');sw=rd('sw','u1');I=np.frombuffer(b,'<u2',L['m'],bo+L['idx']);X=[[] for _ in range(6)];gs=[];II=[];off=0;cnt=0
    def app(name,pp,nn_,cc,ii,ww,uu,tt):
        global off,cnt
        for a,d in zip(X,(pp,nn_,cc,ii,ww,uu)):a.append(d)
        II.append(tt.ravel()+off);gs.append([name,cnt,int(tt.size)]);cnt+=tt.size;off+=len(pp)
    off=cnt=0
    for name,c,no_,w_,ao_,u,t in NEW[lod]:
        if w_ is None:w_=np.zeros((len(c),NB));w_[:,2]=1
        i=np.argsort(-w_,1)[:,:3];ww=np.take_along_axis(w_,i,1);ww=np.round(ww/ww.sum(1,keepdims=True)*255).astype(int);ww[:,0]+=255-ww.sum(1);ar=((w_[:,[5,6,7,12,13,14]].sum(1)>.5)*255)
        app(name,np.c_[np.round(c/2*32767),c[:,0]*0].astype('<i2'),np.c_[np.round(no_*127),c[:,0]*0].astype('i1'),np.c_[ar,ar*0,ar*0,np.round(ao_.clip(0,1)*255)].astype('u1'),np.c_[i,np.full(len(c),KIND[name])].astype('u1'),np.c_[ww,ww[:,0]*0].astype('u1'),np.where(u<0,65535,np.round(u*65000)).astype('<u2'),t)
    for name,a,m in L['groups']:
        if name in('suit','hand'):continue
        t=I[a:a+m];id_=np.unique(t);iv_=np.full(nn,0);iv_[id_]=np.arange(len(id_));app(name,np.c_[np.round(p[id_,:3]/2*32767),p[id_,0]*0].astype('<i2'),no[id_],co[id_],si[id_],sw[id_],np.full((len(id_),2),65535,'<u2'),iv_[t].reshape(-1,3))
    A=[np.concatenate(a) for a in X];I2=np.concatenate(II).astype('<u2');assert off<65536;E['lod'][lod]=dict(n=off,m=len(I2),groups=gs,pos=put(A[0]),nor=put(A[1]),col=put(A[2]),si=put(A[3]),sw=put(A[4]),uv=put(A[5]),idx=put(I2));print('lod',lod,off,len(I2)//3,gs)
while len(blob)%4:blob.append(0)
j=json.dumps({'asset':{'version':'2.0','generator':'people/body2.py'},'buffers':[{'byteLength':len(blob)}],'extras':E},separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4);d=struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(blob),0x004E4942)+bytes(blob);open(OUT,'wb').write(struct.pack('<III',0x46546C67,2,12+len(d))+d);print('bytes',len(d)+12)
