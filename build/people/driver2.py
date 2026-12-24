# The driver in the kart, step 2: suit from step 1, collar, neck, gloves and boots in one mesh, near and far; a picture of the folds and a picture of the colour edges.
# usage: driver2.py jr|kz [out folder]
import sys,struct,json,os;sys.path.insert(0,'/home/user/game/build/people');sys.path.insert(0,'/home/user/game/test/people/driver')
from driver import *
import grip as GP,body as PB
from rim import mesh
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter1d
from mathutils.bvhtree import BVHTree
K=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else T;N=2048;US=.90
b=Body(K);S=b.S;Z=np.load(T+f'suit_{K}.npz');v,f,uv,w,stand,body_=Z['v'],Z['f'],Z['uv']*US,Z['w'],Z['stand'],Z['body'];ids=Z['ids'];TIME=time.time()
say=lambda *a:print(*a,round(time.time()-TIME),flush=True)
B1,_=b.pose(1.)
# ---- the same points on the body that stands on the podium: there the pattern of the suit is laid down, so both suits match
def pod_():
    P,g=PB.pose(mh.macro(S['age'],1.,weight=S['weight'],muscle=S['muscle']));sel=mh.faces('helper-tights');inv=np.full(mh.NV,-1);inv[ids]=np.arange(len(ids));sel&=(inv[mh.F].min(1)>=0);bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('p');me.from_pydata(P[ids].tolist(),[],inv[mh.F[sel]].tolist());o=bpy.data.objects.new('p',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('s','SUBSURF');m.levels=2;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();c=np.zeros(len(e.vertices)*3);e.vertices.foreach_get('co',c);return c.reshape(-1,3)
pod=pod_();assert len(pod)==len(v),(len(pod),len(v))
# ---- 12 parts of the game's skeleton + 12 = head
G2=np.zeros((NB,13));G2[0,0]=1;G2[1,[0,1]]=.5;G2[2,1]=1;G2[3,12]=1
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
WC=np.zeros((1,13));WC[0,1]=1;add('trim',cv,vnorm(cv,cf),cf,np.repeat(WC,len(cv),0),None)
# neck inside the balaclava, up into the helmet
def necks():
    HD=V(0,S['neck'][1]+(.150 if K=='kz' else .148),S['neck'][2]+(.052 if K=='kz' else .046));bb=list(B1);jh=mh.joint(P0,'neck')-hc_;eye=(mh.joint(P0,'l-eye')-hc_)*V(0,1,1);Rh=about(V(1,0,0),np.radians(4));bb[3]=(Rh,HD+V(0,-.012,.062)-Rh@eye);w_=W0.copy();sel=mh.faces('body')&(P0[mh.F].mean(1)[:,1]>mh.joint(P0,'neck')[1]-.03)&(P0[mh.F].mean(1)[:,1]<mh.joint(P0,'l-eye')[1]-.035)&(np.abs(P0[mh.F].mean(1)[:,0])<.09)
    ii=np.unique(mh.F[sel]);iv=np.full(mh.NV,-1);iv[ii]=np.arange(len(ii));q=dqs(b.P[ii],w_[ii],bb);fc=iv[mh.F[sel]];q=q+vnorm(q,fc)*.0025;return HD,q,fc,w_[ii]@G2
P0=mh.macro(S['age'],1.,weight=S['weight'],muscle=S['muscle'])*.1*b.g;hc_=(mh.joint(P0,'l-upper-leg')+mh.joint(P0,'r-upper-leg'))/2;b.P=b.P;HD,nv_,nf_,nw_=necks()
inside=((nv_-c0)@up)>-.02;add('trim',nv_,vnorm(nv_,nf_),nf_[inside[nf_].all(1)],nw_,None)
# ---- gloves
g=GP.grip(b);hv,hf,hu,ht=g['v'],g['f'],g['uv'],g['t'];hn=vnorm(hv,hf)
for _ in range(1):hv=hv+hn*(.0012+.0085*sst(-.012,-.034,ht))[:,None]
def subd(p,f_,u,lv,extra=None):
    me=bpy.data.meshes.new('h');me.from_pydata(p.tolist(),[],f_.tolist());me.uv_layers.new(name='uv').data.foreach_set('uv',np.asarray(u).reshape(-1));o=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('s','SUBSURF');m.levels=lv;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();c=np.zeros(len(e.vertices)*3);e.vertices.foreach_get('co',c);q=np.array([list(p_.vertices) for p_ in e.polygons]);uu=np.zeros(len(e.loops)*2);e.uv_layers[0].data.foreach_get('uv',uu);bpy.data.objects.remove(o);return c.reshape(-1,3),q,uu.reshape(-1,4,2)
hr=g['rest'];sg=.072/.193;hu=(hu-[.570273,.011054])*sg
Hv,Hf,Hu=subd(hv,hf,hu,2);Hr,_,_=subd(hr,hf,hu,2);d,i=cKDTree(hr).query(Hr,4);x=1/(d+1e-5)**2;x/=x.sum(1,keepdims=True);Hw=(g['w'][i]*x[...,None]).sum(1);Ht=(ht[i]*x).sum(1)
p_=g['p'];A=g['A'];W_=g['W'];Q=(Hr-W_)@A # along the hand, towards the index finger, towards the palm
def finger(): # for every point: finger, how far along it, angle round it from the back of the hand
    k=Hw[:,:16].argmax(1);fi=np.where(k>0,(k-1)//3+1,0);t=np.zeros(len(Hr));a=np.zeros(len(Hr));sd=np.zeros(len(Hr))
    for i in range(1,6):
        m=fi==i
        for j in range(3):
            q=m&((k-1)%3==j);d=nrm(p_[i,j+2]-p_[i,j+1]);r=Hr[q]-p_[i,j+1];s=r@d;back=-A[:,2];back=nrm(back-d*(back@d)) if i>1 else nrm(np.cross(d,np.cross(nrm(-A[:,2]+A[:,1]*.9-A[:,0]*.5),d)));o=r-s[:,None]*d;t[q]=j+s/np.linalg.norm(p_[i,j+2]-p_[i,j+1]);side=np.cross(d,back);a[q]=np.arctan2(o@side,o@back);sd[q]=np.linalg.norm(o,axis=1)
    return fi,t,a,sd
fi,ft_,fa,fr_=finger()
hgt=np.zeros(len(Hr));line=lambda x,wd:np.exp(-(x/wd)**2);k1=Hw[:,1:16].sum(1)
side=np.abs(np.abs(fa)-1.25)*np.maximum(fr_,.004);onf=(fi>0)*sst(.0,.35,ft_);hgt-=.0007*line(side,.0011)*onf # seams along both sides of the fingers
for j in(.98,1.96):hgt-=.0011*line((ft_-j)*.03,.0020)*(np.abs(fa)>1.7)*(fi>1);hgt+=.0007*line((ft_-j)*.03+.006,.004)*(np.abs(fa)>1.5)*(fi>1);hgt-=.0005*(line((ft_-j)*.03+.004,.0013)+line((ft_-j)*.03-.004,.0013))*(np.abs(fa)<1.1)*(fi>1)
back=Q[:,2]<-.002;palm=Q[:,2]>.004;yy=Q[:,1]
for s_ in(.022,-.0005,-.021):hgt-=.0006*line(yy-s_-Q[:,0]*(.10 if s_>.01 else -.10 if s_<-.01 else 0),.0011)*back*(Q[:,0]>.028)*(fi==0)
for s_ in(-.018,-.036,-.054):hgt+=(.0012*line(Ht-s_,.0022)-.0006*line(Ht-s_+.0045,.002)) # elastic and strap at the wrist
hgt+=.0016*sst(-.002,-.004,Ht)*sst(-.020,-.018,Ht) # the strap
r_=np.random.default_rng(3)
for _ in range(26): # creases of the leather in the palm and round the thumb
    c_=Hr[r_.integers(len(Hr))];dr=nrm(A@V(r_.normal()*.5,1,r_.normal()*.3));q=Hr-c_;l=q@dr;e=np.linalg.norm(q-l[:,None]*dr,axis=1);ax_=(q@nrm(A[:,0]));hgt-=.00055*line(ax_+l*l*8,.0017)*np.exp(-(l/.016)**2)*(e<.02)*(fi<2)*palm
Hn=vnorm(Hv,Hf);say('hand detail',hgt.min(),hgt.max())
# the skeleton holds the hand as one piece; the cuff belongs to the forearm
HW=np.zeros((len(Hv),13));c_=sst(-.012,-.028,Ht);HW[:,4]=1-c_;HW[:,3]=c_
def side_(s):
    m=V(s,1,1);X=Hv*m;Y=X+Hn*m*hgt[:,None];fc=Hf if s>0 else Hf[:,::-1];uu=(Hu if s>0 else Hu[:,::-1])+[.856 if s>0 else .930,.02];w_=HW if s>0 else HW[:,[0,1,5,6,7,2,3,4,8,9,10,11,12]];return X,Y,fc,uu,w_
# ---- pictures
def corners(vv,ff,uu):
    lc=ff.reshape(-1);lu=uu.reshape(-1,2);k=np.concatenate([lc[:,None],np.round(lu*20000).astype(int)],1);q,ix,iv=np.unique(k,axis=0,return_index=True,return_inverse=True);iv=iv.reshape(-1,4);return q[:,0],lu[ix],iv
def raster(q,uvw,val,im,hit):
    tri=np.concatenate([q[:,:3],q[:,[0,2,3]]])
    for t in tri:
        a=uvw[t]*N;lo=np.maximum(np.floor(a.min(0)).astype(int),0);hi=np.minimum(np.ceil(a.max(0)).astype(int)+1,N)
        if (hi<=lo).any():continue
        x,y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5);d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(d)<1e-9:continue
        l0=((a[1,1]-a[2,1])*(x-a[2,0])+(a[2,0]-a[1,0])*(y-a[2,1]))/d;l1=((a[2,1]-a[0,1])*(x-a[2,0])+(a[0,0]-a[2,0])*(y-a[2,1]))/d;l2=1-l0-l1;m=(l0>=-.02)&(l1>=-.02)&(l2>=-.02);s=im[lo[1]:hi[1],lo[0]:hi[0]];s[m]=(l0[...,None]*val[t[0]]+l1[...,None]*val[t[1]]+l2[...,None]*val[t[2]])[m];hit[lo[1]:hi[1],lo[0]:hi[0]]|=m
im=np.zeros((N,N,10),'f4');hit=np.zeros((N,N),bool) # normal, podium position + facing, part number, finger data
# shade in the folds
tr=BVHTree.FromPolygons(v.tolist(),np.concatenate([f[:,:3],f[:,[0,2,3]]]).tolist());r=np.random.default_rng(2);D=nrm(r.normal(size=(18,3)));ao=np.zeros(len(v))
for i in range(0,len(v)):
    o_=v[i]+n[i]*.0015;h_=0
    for q in D:
        d=n[i]*1.02+q;z=tr.ray_cast(o_.tolist(),(d/np.linalg.norm(d)).tolist(),.16)
        if z[3] is not None:h_+=1-(z[3]/.16)**.5
    ao[i]=1-h_/len(D)
say('ao',ao.min(),ao.mean())
q,u,t=corners(v,f,uv);pn=vnorm(pod,f);raster(t,u,np.concatenate([n[q],pod[q],pn[q][:,2:],np.zeros((len(q),1)),np.zeros((len(q),2))],1),im,hit);SU=(u,t,q)
for s in(1,-1):X,Y,fc,uu,w_=side_(s);nn=vnorm(Y,fc);q,u,t=corners(Y,fc,uu);raster(t,u,np.c_[nn[q],np.c_[fi,ft_,fa][q],fr_[q],np.ones(len(q)),Q[q][:,0],Ht[q]],im,hit)
nb=distance_transform_edt(~hit,return_distances=False,return_indices=True);im=im[nb[0],nb[1]];nm=nrm(im[...,:3]);say('raster')
Image.fromarray(np.round((nm*.5+.5)*255).clip(0,255).astype('u1')).save(OUT+f'driver_{K}_n.webp',quality=88,method=6)
# pattern of the suit in podium axes (same numbers as in ceremony.js)
px=im[...,3:6];J0=PB.J[1];bx=lambda x,a,c:(x>a)&(x<c);qx=np.abs(px[...,0]);qy=px[...,1];q3=np.stack([qx,qy,px[...,2]],-1);uu=(q3-J0['sh'])@J0['d1'];arm=((np.linalg.norm(q3-J0['sh']-uu[...,None]*J0['d1'],axis=-1)<.080)&(uu>-.02)&(qy>1.10))|(qx>.232);ff=(q3-J0['el'])@J0['d2'];o=qx-.088-(.93-qy)*.0203;lg=(qy<.93)&~arm;tr0=bx(qy,.93,1.36)&~arm
hand=im[...,7]>.5
m2=(arm&(uu>.045))|(lg&(o>.036))|(tr0&(qx>.112));m3=(arm&(bx(uu,.044,.078)|bx(ff,.170,.192)))|(lg&bx(o,.021,.035))|(tr0&bx(qx,.100,.112))|(bx(qx,.078,.132)&(qy>1.385)&(uu<.045));m4=(qy<.150)|(bx(qy,.980,1.020)&~arm)|(qy>1.452)|((qx<.0022)&bx(qy,1.02,1.46)&(im[...,6]>0));m4|=arm&(ff>.215)
sm=np.minimum.reduce([np.where(lg,np.abs(o+.055),1),np.where(tr0,np.abs(qx-.128),1),np.where(tr0&(im[...,6]<0),np.abs(qy-1.30),1)])
# glove: coloured back, trim round the strap
fi_,ft2,fa2,q0,ht2=im[...,3],im[...,4],im[...,5],im[...,8],im[...,9];h2=hand&(((fi_>.5)&(np.abs(fa2)<1.2)&(ft2>.12))|((fi_<.5)&(im[...,6]*0+1>0)&(nm@np.zeros(3)==0)&(q0>.03)&(np.abs(fa2)<9)&False));h3=hand&bx(ht2,-.056,-.050);h4=hand&bx(ht2,-.018,-.004)
m2=np.where(hand,h2,m2);m3=np.where(hand,h3,m3);m4=np.where(hand,h4,m4);sm=np.where(hand,1,sm)
MM=1.61/US/N;RG=.006 # one dot in metres, reach of the edge distance
def sd(m):return np.clip(.5+(distance_transform_edt(m)-distance_transform_edt(~m))*MM/(2*RG),0,1)
E=np.stack([sd(m2),sd(m3),sd(m4),np.clip(sm/RG,0,1)],-1);Image.fromarray(np.round(E*255).astype('u1')).save(OUT+f'driver_{K}_c.png',optimize=True);say('pictures',os.path.getsize(OUT+f'driver_{K}_n.webp'),os.path.getsize(OUT+f'driver_{K}_c.png'))
# ---- meshes
def out(vv,ff,uu,ratio):
    me=bpy.data.meshes.new('m');me.from_pydata(vv.tolist(),[],ff.tolist());me.uv_layers.new(name='uv').data.foreach_set('uv',uu.reshape(-1));o=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=ratio
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();c=np.zeros(len(e.vertices)*3);e.vertices.foreach_get('co',c);nl=len(e.loops);u=np.zeros(nl*2);e.uv_layers[0].data.foreach_get('uv',u);vi=np.zeros(nl,int);e.loops.foreach_get('vertex_index',vi);t=np.zeros(len(e.loop_triangles)*3,int);e.loop_triangles.foreach_get('loops',t)
    c=c.reshape(-1,3);u=u.reshape(-1,2);k=np.concatenate([vi[:,None],np.round(u*20000).astype(int)],1);q,ix,iv=np.unique(k,axis=0,return_index=True,return_inverse=True);bpy.data.objects.remove(o);return c[q[:,0]],u[ix],iv.ravel()[t].reshape(-1,3)
def near(q,a,b_,k=4):d,i=cKDTree(a).query(q,k);x=1/(d+1e-5)**2;x/=x.sum(1,keepdims=True);return (b_[i]*x[...,None]).sum(1)
trin=lambda q:np.concatenate([q[:,:3],q[:,[0,2,3]]]) if q.shape[1]==4 else q
blob=bytearray();acc=[];bv=[];meshes=[];nodes=[]
def put(a,comp,typ,norm=False,target=34962):
    while len(blob)%4:blob.append(0)
    bv.append(dict(buffer=0,byteOffset=len(blob),byteLength=a.nbytes,target=target,**({'byteStride':a.itemsize*a.shape[1]} if target==34962 else {})));blob.extend(a.tobytes());d=dict(bufferView=len(bv)-1,componentType=comp,count=len(a),type=typ)
    if norm:d['normalized']=True
    if typ=='VEC3' and comp==5122:d['min']=a[:,:3].min(0).tolist();d['max']=a[:,:3].max(0).tolist()
    acc.append(d);return len(acc)-1
SC=1.3
for lod,(ts,th) in enumerate(((26000,4300),(5000,420))):
    X=[];off=0
    def app(kind,p,nn,w_,u,ao_,t,col=None):
        global off
        i=np.argsort(-w_,1)[:,:3];ww=np.take_along_axis(w_,i,1);ww=np.round(ww/ww.sum(1,keepdims=True)*255).astype(int);ww[:,0]+=255-ww.sum(1);mk=np.c_[u,np.zeros(len(p)),ao_] if col is None else col;X.append((p,nn,mk,np.c_[i,np.full(len(p),kind)],ww,t+off));off+=len(p)
    c,u,t=out(v,f,uv,ts/len(f)/2);app(0,c,near(c,v,n),near(c,v,W),u,near(c,v,ao[:,None])[:,0],t)
    for s in(1,-1):
        X_,Y,fc,uu,w_=side_(s);c,u,t=out(Y if lod==0 else X_,fc,uu,th/len(fc)/2);app(1,c,near(c,X_,vnorm(X_,fc)),near(c,X_,w_),u,np.ones(len(c)),t)
    for name,p,nn,ff,w_,_,_ in P:
        if lod and name=='trim':
            c,u,t=out(p,ff,np.zeros((len(ff),ff.shape[1],2)),.30);app(3,c,near(c,p,nn),near(c,p,w_),np.zeros((len(c),2)),np.ones(len(c)),t)
        else:t=trin(ff);a=np.unique(t);iv=np.zeros(len(p),int);iv[a]=np.arange(len(a));app(3,p[a],nn[a],w_[a],np.zeros((len(a),2)),np.ones(len(a)),iv[t])
    # boots
    bp=mesh(f'/home/user/game/site/a/kart{lod}.glb','boot')[0];raw=open(f'/home/user/game/site/a/kart{lod}.glb','rb').read();jl=struct.unpack('<I',raw[12:16])[0];gj=json.loads(raw[20:20+jl]);nd=[n_ for n_ in gj['nodes'] if n_.get('name')=='boot'][0];at=gj['meshes'][nd['mesh']]['primitives'][0]['attributes']
    def rd(i):a=gj['accessors'][i];q=gj['bufferViews'][a['bufferView']];ty={5126:'<f4',5122:'<i2',5123:'<u2',5120:'i1',5121:'u1'}[a['componentType']];c={'VEC3':3,'VEC4':4}[a['type']];x=np.ndarray((a['count'],c),ty,raw,20+jl+8+q.get('byteOffset',0)+a.get('byteOffset',0),(q.get('byteStride') or np.dtype(ty).itemsize*c,np.dtype(ty).itemsize)).astype(float);return x/{5126:1,5122:32767,5123:65535,5120:127,5121:255}[a['componentType']]
    w_=np.zeros((len(bp[0]),13));w_[:,0]=1;app(2,bp[0],nrm(rd(at['NORMAL'])),w_,None,None,bp[1],rd(at['COLOR_0']))
    p,nn,mk,si,sw,t=[np.concatenate([x[k] for x in X]) for k in range(6)]
    a=dict(POSITION=put(np.c_[np.round(p/SC*32767),p[:,0]*0].astype('<i2'),5122,'VEC3',True),NORMAL=put(np.c_[np.round(nn*127),nn[:,0]*0].astype('i1'),5120,'VEC3',True),_MK=put(np.round(mk.clip(0,1)*65535).astype('<u2'),5123,'VEC4',True),_SI=put(si.astype('u1'),5121,'VEC4'),_SW=put(np.c_[sw,sw[:,0]*0].astype('u1'),5121,'VEC4',True))
    ix=t.reshape(-1,1).astype('<u2');assert off<65536;i=put(ix,5123,'SCALAR',False,34963);meshes.append(dict(primitives=[dict(attributes=a,indices=i)]));nodes.append(dict(name=f'driver{lod}',mesh=lod,scale=[SC]*3));say('lod',lod,'points',off,'triangles',len(t),[len(x[5]) for x in X])
while len(blob)%4:blob.append(0)
sk={k:[round(float(x),5) for x in S[k]] for k in('sh','el','hip','kn','an','neck')};
def flat(sel,c,h):A_1=np.c_[v[sel],np.ones(sel.sum())];return np.linalg.lstsq(A_1,(pod[sel,1]-c)/h+.5,rcond=None)[0].round(4).tolist() # where the lettering lies: its height as a straight line in kart axes
sk.update(chest=flat((np.abs(pod[:,0])<.10)&(np.abs(pod[:,1]-1.262)<.05)&(pn[:,2]>.1),1.262,.098),back=flat((np.abs(pod[:,0])<.12)&(np.abs(pod[:,1]-1.315)<.06)&(pn[:,2]<-.1),1.315,.118))
sk.update(wr=g['wr'].round(5).tolist(),gr=g['C'].round(5).tolist(),head=HD.round(5).tolist())
j=json.dumps(dict(asset=dict(version='2.0',generator='people/driver2.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[0,1],extras=dict(skel=sk))],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=bv,buffers=[dict(byteLength=len(blob))]),separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4);d=struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(blob),0x004E4942)+bytes(blob);open(OUT+f'driver_{K}.glb','wb').write(struct.pack('<III',0x46546C67,2,12+len(d))+d);say('bytes',len(d)+12,sk)
