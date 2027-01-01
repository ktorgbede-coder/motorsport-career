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
    y=v[:,1];x=v[:,0];z=v[:,2]+.008;r=np.hypot(x,z)+1e-9;need=.0665+np.clip(1.447-y,0,1)*.50;kb=np.maximum(1,need/r)-1;v[:,0]=x;v[:,2]=z*(1+kb*(z<0)*sst(1.29,1.35,y)*(1-sst(1.447,1.460,y))*(1-sst(.05,.11,np.abs(x))))-.008
    # the fork: cloth crushed between the legs is eased out
    ft_=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,3]],f[:,[3,0]]]);import scipy.sparse as sp_;A_=sp_.coo_matrix((np.ones(len(ft_)*2),(np.r_[ft_[:,0],ft_[:,1]],np.r_[ft_[:,1],ft_[:,0]])),shape=(len(v),)*2).tocsr();A_.data[:]=1;dg=np.maximum(np.asarray(A_.sum(1)).ravel(),1);W_=(np.exp(-(np.abs(v[:,0])/.045)**4)*sst(.55,.70,v[:,1])*(1-sst(.88,.93,v[:,1])))[:,None]*.6
    bd_=np.zeros(len(v),bool);bd_[boundary_loops(f)]=True;W_=np.maximum(W_,(sst(1.345,1.385,v[:,1])*(1-sst(.13,.19,np.abs(v[:,0])))*~bd_)[:,None]*.6)
    for _ in range(60):v=v+W_*((A_@v)/dg[:,None]-v)
    x=v[:,0];z=v[:,2]+.008;r=np.hypot(x,z)+1e-9;k=1+(np.minimum(1,.0535/r)-1)*sst(1.446,1.462,v[:,1])*(np.abs(x)<.13);v[:,0]=x*k;v[:,2]=z*k-.008
    # the muscle from the neck to the shoulder: highest beside and behind the neck, running out before the arm; the collar bones in front stay low
    r=np.hypot(v[:,0],v[:,2]+.008);an=np.arctan2(np.abs(v[:,0]),v[:,2]+.008);g=np.clip((.178-r)/(.178-.056),0,1);up=.046*g**1.5*(.10+.90*sst(.45,1.45,an))*(1-.18*sst(2.2,3.1,an));v[:,1]+=up*sst(1.28,1.43,v[:,1])
    return v
v=ease(v)
def arms(v,w,f): # raised arms: the top of the shoulder belongs to the arm only from the joint outwards, and the change is spread over the cloth
    import scipy.sparse as sp_;w=w.copy();ft_=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,3]],f[:,[3,0]]]);A_=sp_.coo_matrix((np.ones(len(ft_)*2),(np.r_[ft_[:,0],ft_[:,1]],np.r_[ft_[:,1],ft_[:,0]])),shape=(len(v),)*2).tocsr();A_.data[:]=1;dg=np.maximum(np.asarray(A_.sum(1)).ravel(),1)
    for s,o in((1,4),(-1,11)):
        q=(v-J[s]['sh'])*V(s,1,1);t=q@V(.643,-.766,0);u=q@V(.766,.643,0);F_=1-(1-sst(-.075,.065,t))*sst(-.03,.035,u)*(w[:,o+1]>0);d=w[:,o+1]*(1-F_);w[:,o+1]-=d;w[:,o]+=d
        K=(np.exp(-(np.linalg.norm(q-V(0,-.03,0),axis=1)/.105)**4)*.7)[:,None]
        for _ in range(45):w+=K*((A_@w)/dg[:,None]-w)
    return w/w.sum(1,keepdims=True)
w=arms(v,w,f)
# creases where the cloth folds when people move: each is a short curved ridge with a valley on both sides
def creases(v,n):
    r=np.random.default_rng(12);d=np.zeros(len(v))
    def limb(a,b,ref,which,L_): # t along the limb in metres, angle round it from ref
        ax=nrm(b-a);u=nrm(ref-ax*(ref@ax));w_=np.cross(ax,u);q=v-a;t=q@ax;an=np.arctan2(q@w_,q@u);rad=np.linalg.norm(q-t[:,None]*ax,axis=1);ok=(rad<.16)&which
        for t0,a0,ln,sl,wd,am in L_:
            s_=((an-a0+np.pi)%(2*np.pi)-np.pi);x=(t-t0-sl*s_-.010*s_**2*np.sign(sl+1e-9))/wd;d[ok]+=(am*(1-1.6*x**2)*np.exp(-x**2)*np.exp(-(s_/ln)**2))[ok]
    J_=lambda *a:(r.uniform(*a));armw=w[:,[5,6,12,13]].sum(1);legw=w[:,[18,19,21,22]].sum(1)
    for s in(1,-1):
        j=J[s];side=v[:,0]*s>0;A=(armw>.6)&side;L=(legw>.5)&side;fr=V(0,0,1)
        # elbow: tight on the inside of the bend, long shallow ones up and down the sleeve
        limb(j['sh'],j['el'],fr,A,[(.262+k*.013+J_(-.004,.004),J_(-.5,.5),J_(.7,1.3),J_(-.012,.012),J_(.0055,.0085),J_(.0016,.0032)) for k in range(-4,2)]+[(J_(.10,.20),J_(-3,3),J_(.5,.9),J_(-.05,.05),J_(.008,.013),J_(.0014,.0026)) for _ in range(6)])
        limb(j['el'],j['wr'],fr,A,[(k*.013+J_(-.004,.004),J_(-.5,.5),J_(.7,1.2),J_(-.014,.014),J_(.0055,.0085),J_(.0015,.0028)) for k in range(0,5)]+[(J_(.09,.17),J_(-3,3),J_(.5,1.),J_(-.03,.03),J_(.006,.010),J_(.0012,.0022)) for _ in range(6)])
        # knee: folds behind it, pulls to the sides in front; more where the leg meets the boot
        limb(j['hip'],j['knee'],-fr,L,[(.44+k*.017+J_(-.005,.005),J_(-.4,.4),J_(.7,1.2),J_(-.02,.02),J_(.007,.011),J_(.002,.004)) for k in range(-4,1)]+[(J_(.36,.42),np.pi+J_(-1.3,1.3),J_(.35,.7),J_(-.05,.05),J_(.008,.013),J_(.0016,.0028)) for _ in range(5)]+[(J_(.10,.26),J_(-3,3),J_(.4,.8),J_(-.09,.09),J_(.010,.015),J_(.0014,.0024)) for _ in range(5)])
        limb(j['knee'],j['ank'],-fr,L,[(k*.017+J_(-.005,.005),J_(-.4,.4),J_(.7,1.1),J_(-.02,.02),J_(.007,.011),J_(.002,.0036)) for k in range(0,4)]+[(J_(.26,.36),J_(-3.1,3.1),J_(.6,1.2),J_(-.03,.03),J_(.007,.012),J_(.0018,.0034)) for _ in range(9)])
        # from the armpit across the chest and the back
        for bk in(1,-1):
            for k in range(4):
                p0=V(s*.135,1.335-k*.022,bk*.05);dr=nrm(V(-s*J_(.7,1.),J_(-.35,.25),0));q=v-p0;t=q@dr;x=(q[:,1]-dr[1]*t+J_(-.2,.2)*t*t*4)/J_(.007,.011);d+=J_(.0014,.0026)*(1-1.6*x**2)*np.exp(-x**2)*np.exp(-((t-.035)/.045)**2)*(v[:,2]*bk>0)*(armw<.6)
    # waist: the top hangs a little over the belt
    T_=(armw<.3);an=np.arctan2(v[:,0],v[:,2]);y=v[:,1]
    for k in range(22):
        a0=J_(-np.pi,np.pi);s_=((an-a0+np.pi)%(2*np.pi)-np.pi);x=(y-J_(1.03,1.115)-J_(-.03,.03)*s_-.02*s_**2)/J_(.006,.011);d+=J_(.0016,.0034)*(1-1.6*x**2)*np.exp(-x**2)*np.exp(-(s_/J_(.35,.8))**2)*T_
    return v+n*(d*(1-sst(1.36,1.40,y)*T_)*(sst(.115,.15,y)))[:,None]
def vnorm(v,f):
    f=np.asarray(f);t=np.concatenate([f[:,:3],f[:,[0,2,3]]]) if f.shape[1]==4 else f;n=np.zeros_like(v);c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for k in range(3):np.add.at(n,t[:,k],c)
    return nrm(n)
np.savez(T+'suit14e.npz',v=v,f=f);us=np.unique(f);v=creases(v,vnorm(v,f));rm=np.full(len(v),-1);rm[us]=np.arange(len(us));v=v[us];w=w[us];f=rm[f];n=vnorm(v,f);print('outward',(n*(v-V(0,1.1,0)))[(v[:,1]>1.1)&(v[:,1]<1.3)&(w[:,[5,12]].sum(1)<.2)].sum(1).mean())
# collar: a stand-up band, slightly lower in front, closed with an overlap
def collar():
    # its foot follows the suit all the way round
    A=72;P=[];F=[];tr=BVHTree.FromPolygons(v.tolist(),np.concatenate([f[:,:3],f[:,[0,2,3]]]).tolist());ft=[]
    for i in range(A):
        a=i/A*2*np.pi;h=[]
        for R in(.0640,):
            q=tr.ray_cast([np.sin(a)*R*.985,1.56,-.008+np.cos(a)*(R+.0045)],[0,-1,0],.2)
            if q[0] is not None:h.append(q[0][1])
        ft.append(max(h) if h else np.nan)
    F2=[]
    for i in range(A):
        a=i/A*2*np.pi;q=tr.ray_cast([np.sin(a)*.0672*.985,1.56,-.008+np.cos(a)*(.0672+.0045)],[0,-1,0],.2);F2.append(q[0][1] if q[0] is not None else np.nan)
    F2=np.array(F2);o2=~np.isnan(F2);from scipy.ndimage import gaussian_filter1d as g1;ft2=g1(np.interp(np.arange(A),np.arange(A)[o2],F2[o2],period=A),1.2,mode='wrap')+.0012
    ft=np.array(ft);ok=~np.isnan(ft);ft=np.interp(np.arange(A),np.arange(A)[ok],ft[ok],period=A);from scipy.ndimage import gaussian_filter1d;ft=gaussian_filter1d(ft,2.5,mode='wrap');print('collar foot',ok.sum(),ft.min(),ft.max(),ft[::9].round(3))
    # the band: radius and height over the foot; it leans in and forward with the neck, closed with an overlap in front
    prof=[(.0600,None),(.0668,None),(.0640,.0046),(.0632,.012),(.0612,.020),(.0596,.0268),(.0582,.0284),(.0566,.0268),(.0560,.016),(.0530,.0058),(.0380,.0050)]   # the last ring is the shirt below: it closes the gap round the neck
    for i in range(A+1):
        a=(i/A)*2*np.pi*1.012;c,s=np.sin(a),np.cos(a);ov=.0014*sst(A-3,A-1,i);hi=1-.20*max(0,s)**2+.10*max(0,-s)
        for q_,(R,y) in enumerate(prof):
            fo=ft[i%A];Y=ft2[i%A]-.034 if q_==0 else ft2[i%A]+.0006 if q_==1 else fo+(y*hi if y>.005 else y);P.append((c*(R+ov)*.985,Y,-.008+s*(R+ov+.0045)+.30*max(0,(y or 0))))
    m=len(prof)
    for i in range(A):
        for k in range(m-1):a=i*m+k;F.append([a,a+m,a+m+1,a+1])
    return np.array(P),np.array(F),ft
cv,cf,FT=collar();cn=vnorm(cv,cf)
if (cn[2]*(cv[2]-V(0,1.46,0))).sum()<0:cf=cf[:,::-1];cn=-cn
r_=np.hypot(v[:,0]/.985,v[:,2]+.0035);v=v-V(0,1,0)*(.010*(1-sst(.0615,.0672,r_))*(v[:,1]>1.36))[:,None];an_=(np.arctan2(v[:,0],v[:,2]+.008)/(2*np.pi)*72)%72;top_=np.interp(an_,np.arange(73),np.r_[FT,FT[0]])+.006;v[:,1]=np.where((r_<.0640)&(v[:,1]>1.40),np.minimum(v[:,1],top_),v[:,1])   # under the collar the suit keeps out of the way
# hands of the same body, smooth
P,g=pose(mh.macro(14,1.,weight=.42,muscle=.5))
# every joint of every finger is a part of its own: thumb, forefinger, middle, ring, little; the numbers of the first ones are older than the rest (ceremony.js FB)
FB=[[10,36,37],[8,9,26],[27,28,29],[30,31,32],[33,34,35]];NH=52
def finger_(n):
    s=0 if n.endswith('.L') else 1;b_=n.split('.')[0]
    if not b_.startswith('finger'):return None
    k=FB[int(b_[6])-1][int(b_[8])-1];return k+(0 if not s else 7 if k<12 else 12)
WH=np.zeros((mh.NV,NH));WH[:,:NB]=W0;WH[:,[8,9,10,15,16,17]]=0
for b_,l_ in mh.weights().items():
    k=finger_(b_);a_=np.array(l_,float)
    if k is not None and len(a_):np.add.at(WH[:,k],a_[:,0].astype(int),a_[:,1])
for o_ in(8,15): # the same share for the fingers as a whole as before
    c_=[o_,o_+1,o_+2]+[k+(0 if o_==8 else 12) for k in range(26,38)];t_=WH[:,c_].sum(1);WH[:,c_]*=(W0[:,[o_,o_+1,o_+2]].sum(1)/np.maximum(t_,1e-9))[:,None]
_P=mh.macro(14,1.,weight=.42,muscle=.5)*.1;_H=mh.joint(_P,'l-hand')
def rest_(): # the joints of the left hand at rest, metres; the same turn as in pose()
    jt=lambda n:mh.joint(_P,'l-'+n);f3=nrm(jt('finger-3-1')-_H);ax=jt('finger-2-1')-jt('finger-5-1');z=nrm(ax-f3*(ax@f3));A=np.stack([f3,z,np.cross(f3,z)],1);B=np.stack([J[1]['d2'],J[1]['zc'],np.cross(J[1]['d2'],J[1]['zc'])],1);hs=.092/np.linalg.norm(jt('finger-3-1')-_H)*.55+.45*g;return [[(B@A.T*hs@(jt(f'finger-{i}-{j}')-_H)+J[1]['wr']).round(5).tolist() for j in(1,2,3,4)] for i in(1,2,3,4,5)]
def hand(s):
    b=7 if s>0 else 14;sel=mh.faces('body')&((W0[:,b:b+4].sum(1)[mh.F]).min(1)>.04);ids=np.unique(mh.F[sel]);inv=np.full(mh.NV,-1);inv[ids]=np.arange(len(ids));f_=inv[mh.F[sel]];me=bpy.data.meshes.new('h');me.from_pydata(P[ids].tolist(),[],f_.tolist());ul=me.uv_layers.new(name='uv');ul.data.foreach_set('uv',mh.T0[mh.FT[sel]].reshape(-1));o=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(o)
    return o,P[ids],WH[ids]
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
    else:s_=np.arange(len(cv)).reshape(73,11)[::6][:,[0,1,3,6,10]];m=s_.shape[1];ct=np.array([[s_[i,k],s_[i+1,k],s_[i+1,k+1],s_[i,k+1]] for i in range(len(s_)-1) for k in range(m-1)]);a=np.unique(ct);iv_=np.full(len(cv),-1);iv_[a]=np.arange(len(a));ct=iv_[ct];ct=np.concatenate([ct[:,:3],ct[:,[0,2,3]]]);parts.append(('suit',cv[a],cn[a],None,np.ones(len(a)),np.zeros((len(a),2))-1,ct))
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
        if w_.shape[1]<NH:w_=np.c_[w_,np.zeros((len(c),NH-w_.shape[1]))]
        if name=='suit':   # the bone between shoulder and arm turns half as far as the arm: it takes what the two would share
            w_=w_.copy()
            for o_,h_ in((5,50),(12,51)):lo_=w_[:,o_+1:o_+4].sum(1);up_=lo_<.004;a_=w_[:,o_].copy();rest=np.maximum(1-a_,1e-9);h=1-np.abs(2*a_-1);h=np.where((a_>.01)&up_,h,0);na=np.where(up_,np.maximum(0,2*a_-1),a_);ot=1-h-na;oth=[k for k in range(NH) if k!=o_];w_[:,oth]*=(ot/rest)[:,None];w_[:,o_]=na;w_[:,h_]=h
        i=np.argsort(-w_,1)[:,:3];ww=np.take_along_axis(w_,i,1);ww=np.round(ww/ww.sum(1,keepdims=True)*255).astype(int);ww[:,0]+=255-ww.sum(1);ar=((w_[:,[5,6,7,12,13,14,50,51]].sum(1)>.5)*255)
        app(name,np.c_[np.round(c/2*32767),c[:,0]*0].astype('<i2'),np.c_[np.round(no_*127),c[:,0]*0].astype('i1'),np.c_[ar,ar*0,ar*0,np.round(ao_.clip(0,1)*255)].astype('u1'),np.c_[i,np.full(len(c),KIND[name])].astype('u1'),np.c_[ww,ww[:,0]*0].astype('u1'),np.where(u<0,65535,np.round(u*65000)).astype('<u2'),t)
    for name,a,m in L['groups']:
        if name!='boot':continue
        t=I[a:a+m];id_=np.unique(t);iv_=np.full(nn,0);iv_[id_]=np.arange(len(id_));app(name,np.c_[np.round(p[id_,:3]/2*32767),p[id_,0]*0].astype('<i2'),no[id_],co[id_],si[id_],sw[id_],np.full((len(id_),2),65535,'<u2'),iv_[t].reshape(-1,3))
    A=[np.concatenate(a) for a in X];I2=np.concatenate(II).astype('<u2');assert off<65536;E['lod'][lod]=dict(n=off,m=len(I2),groups=gs,pos=put(A[0]),nor=put(A[1]),col=put(A[2]),si=put(A[3]),sw=put(A[4]),uv=put(A[5]),idx=put(I2));print('lod',lod,off,len(I2)//3,gs)
while len(blob)%4:blob.append(0)
E['fingers']=rest_()
j=json.dumps({'asset':{'version':'2.0','generator':'people/body2.py'},'buffers':[{'byteLength':len(blob)}],'extras':E},separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4);d=struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(blob),0x004E4942)+bytes(blob);open(OUT,'wb').write(struct.pack('<III',0x46546C67,2,12+len(d))+d);print('bytes',len(d)+12)
