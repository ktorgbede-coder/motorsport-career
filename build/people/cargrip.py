# The gloves on the wheel of a car: the same hands as on a kart's wheel, closed again joint by joint round the handle that the cars have
# (natcar/build/mech.py build_wheel): three fingers round the grip, the forefinger behind the gear paddle, the thumb along the front.
# Writes models/driver_kz.glb again with the second hold in scenes[0].extras.skel.car. python3 build/people/cargrip.py [preview.png]
import sys,os,json,struct,base64;sys.path.insert(0,'/home/user/game/build/people')
import numpy as np
from grip import *
from scipy.optimize import minimize
from scipy.spatial import cKDTree
b=Body('kz');g=grip(b);p,W,A,q0=g['p'],g['W'],g['A'],g['q'];R0=g['bones'][0][0];f2,z2,n2=R0@A[:,0],R0@A[:,1],R0@A[:,2]
# ---- the wheel in its own axes: a to the left, b up, h towards the driver; G is the middle of the handle where the palm lies
def spline(P,k):
    from scipy.interpolate import CubicSpline
    P=np.array(P,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5)];return CubicSpline(t,P)(np.linspace(0,t[-1],(len(P)-1)*k+1))
TC=spline([(.086,.074),(.118,.070),(.1365,.048),(.140,.012),(.137,-.026),(.122,-.060),(.090,-.072)],7);n_=len(TC);TR=(.0148+.0035*np.sin(np.linspace(0,1,n_)*np.pi)**2)*1.03;TP=np.c_[TC,np.full(n_,.004)]
G=V(.140,.012,.004);C=g['C']+n2*(.0188-RT);U=U_
ab=lambda x:np.stack([(x-C)[...,0]+G[0],(x-C)@U+G[1],(x-C)@A_+G[2]],-1)
xy=lambda v:C+V(1,0,0)*(v[0]-G[0])+U*(v[1]-G[1])+A_*(v[2]-G[2])
def seg(x,a,c,ra,rc):d=c-a;t=np.clip(((x-a)@d)/(d@d),0,1);return np.linalg.norm(x-a-t[...,None]*d,axis=-1)-(ra+(rc-ra)*t)
def handle(x):return np.min([seg(x,TP[i],TP[i+1],TR[i],TR[i+1]) for i in range(n_-1)],0)
def poly(x,P):
    P=np.array(P);d=np.full(x.shape[:-1],9.);ins=np.zeros(x.shape[:-1],bool)
    for i in range(len(P)):
        a,c=P[i],P[(i+1)%len(P)];e=c-a;w=x[...,:2]-a;t=np.clip((w@e)/(e@e),0,1);d=np.minimum(d,np.linalg.norm(w-t[...,None]*e,axis=-1));k=((a[1]>x[...,1])!=(c[1]>x[...,1]));k&=x[...,0]<(c[0]-a[0])*(x[...,1]-a[1])/(c[1]-a[1]+1e-12)+a[0];ins^=k
    return np.where(ins,-d,d)
def plate(x,P,h0,h1):d=poly(x,P);z=np.abs(x[...,2]-(h0+h1)/2)-(h1-h0)/2;return np.minimum(np.maximum(d,z),0)+np.hypot(np.maximum(d,0),np.maximum(z,0))
PAD=[(.052,-.022),(.118,-.030),(.128,.012),(.112,.040),(.052,.022)];BODY=[(0,-.074),(.040,-.074),(.082,-.060),(.098,-.030),(.094,.045),(.070,.072),(0,.072)]
body=lambda x:plate(x,BODY,-.008,.0095)
paddle=lambda x:plate(x,PAD,-.0315,.02) # as deep as the gap to the wheel, so that the forefinger comes to lie behind it
RF={2:.0092,3:.0096,4:.0092,5:.0082,1:.0104};out={};BO=[g['bones'][0]]+[None]*15+[g['bones'][16]];q={k:(R0@(x-W)+g['bones'][0][0]@W+g['bones'][0][1]) for k,x in p.items()}
for i in(2,3,4,5):
    c=[q[i,j].copy() for j in(1,2,3,4)];tot=np.eye(3);an=[];hx=None;sd=(lambda x:np.minimum(handle(x),paddle(x))) if i<4 else (lambda x:np.minimum(handle(x),body(x)))
    # the fingers stand side by side, not spread
    for j,lim in((0,86),(1,100),(2,60)):
        d=nrm(c[j+1]-c[j])
        if j==0:t=nrm(f2+z2*{2:.16,3:.06,4:-.04,5:-.16}[i]);Q0=rot(d,t);tot=Q0@tot;c=[c[0]]+[c[0]+Q0@(x-c[0]) for x in c[1:]];d=t
        h=nrm(np.cross(d,n2 if j==0 else nrm(np.cross(hx,d))));hx=h;best=0;r0=RF[i]*(1-.09*j)+.0004
        for a in range(0,lim,1):
            Q=about(h,np.radians(a));s=np.linspace(.3,1,9)[:,None];e=c[j]+Q@(c[j+1]-c[j]);m=(sd(ab(c[j]+s*(e-c[j])))-r0).min()
            if m<0 and a>(0,8,6)[j]:break
            best=a
        Q=about(h,np.radians(best));an.append(best);c=c[:j+1]+[c[j]+Q@(x-c[j]) for x in c[j+1:]];tot=Q@tot;Rb=tot@R0;BO[1+(i-1)*3+j]=(Rb,c[j]-Rb@p[i,j+1])
    out[i]=c;print('finger',i,'bends',an,'tip',ab(c[3]).round(4),'off the surface mm',(1e3*(sd(ab(np.array(c[1:])))-RF[i])).round(1))
# ---- the thumb: along the front of the handle, its tip on the inner edge
c0=[q[1,j].copy() for j in(1,2,3,4)];L=[np.linalg.norm(c0[j+1]-c0[j]) for j in range(3)];k0=[nrm(c0[j+1]-c0[j]) for j in range(3)];TT=xy((.113,.036,.0300));solid=lambda x:np.minimum(handle(x),body(x))
def chain(v):
    c=[c0[0]];D=[]
    for j in range(3):a_,e_=v[2*j],v[2*j+1];d=nrm(-n2*0+V(1,0,0)*np.sin(a_)*-1+np.cos(a_)*(U*np.cos(e_)+A_*np.sin(e_)));D.append(d);c.append(c[-1]+d*L[j])
    return c,D
def cost(v):
    c,D=chain(v);r=RF[1];P=np.concatenate([c[j]+np.linspace(.15 if j else .4,1,8)[:,None]*(c[j+1]-c[j]) for j in range(3)]);m=solid(ab(P))-r*np.r_[np.full(8,1.15),np.full(8,1.),np.full(8,.9)]
    bend=[np.arccos(np.clip(D[j]@D[j+1],-1,1)) for j in range(2)];open_=np.arccos(np.clip(D[0]@k0[0],-1,1))
    return 900*np.sum(np.minimum(m,0)**2)*1e3+np.sum((c[3]-TT)**2)*2e3+.02*open_**2+.10*max(0,open_-.7)**2*10+.015*bend[0]**2+.02*bend[1]**2+2*max(0,bend[0]-.75)**2+2*max(0,bend[1]-.85)**2+30*abs(m[-1])**2*100
best=min((minimize(cost,x0,method='Nelder-Mead',options=dict(maxiter=6000,maxfev=6000,xatol=1e-4,fatol=1e-8)) for x0 in([0,.3,.3,.2,.8,.2],[0,.8,.5,.4,1.,0],[.2,0,.5,0,.6,0])),key=lambda r:r.fun)
c,D=chain(best.x);tot=np.eye(3);cc=c0
for j in range(3):
    d=nrm(tot@(c0[j+1]-c0[j]));tot=rot(d,D[j])@tot;Rb=tot@R0;BO[1+j]=(Rb,c[j]-Rb@p[1,j+1])
out[1]=c;print('thumb cost',best.fun,[ab(x).round(4).tolist() for x in c],'bends',[round(float(np.degrees(np.arccos(D[j]@D[j+1])))) for j in range(2)],'off mm',(1e3*(solid(ab(np.array(c)))-RF[1])).round(1))
# ---- the same change for the finished glove in the file
F='/home/user/game/models/driver_kz.glb' # the old hold is simply written over;raw=open(F,'rb').read();jl=struct.unpack('<I',raw[12:16])[0];J_=json.loads(raw[20:20+jl]);bin_=raw[28+jl:]
import driver;keep=driver.PAR;driver.PAR=[0]+[0 if k%3==0 else k for k in range(15)]+[0]
REL=[(B1@B0.T,t1-B1@B0.T@t0) for (B0,t0),(B1,t1) in zip(g['bones'],BO)]
def acc(i,t,c):a=J_['accessors'][i];v=J_['bufferViews'][a['bufferView']];s=v.get('byteStride');return np.ndarray((a['count'],c),t,bin_,v.get('byteOffset',0),(s,np.dtype(t).itemsize) if s else None).copy()
tree=cKDTree(g['v']);res=[];PV=[]
for m,nd in zip(J_['meshes'],J_['nodes']):
    at=m['primitives'][0]['attributes'];P=acc(at['POSITION'],'<i2',3)/32767*nd['scale'][0];N=acc(at['NORMAL'],'i1',3)/127;SI=acc(at['_SI'],'u1',4);SWt=acc(at['_SW'],'u1',4);id_=np.where(SI[:,3]==1)[0];s_=np.sign(P[id_,0]);M=np.c_[s_,s_*0+1,s_*0+1];x=P[id_]*M;nn=N[id_]*M
    d,i=tree.query(x,6);w=1/(d+2e-4)**2;w/=w.sum(1,keepdims=True);hw=(g['w'][i]*w[...,None]).sum(1);hw/=hw.sum(1,keepdims=True)
    y=dqs(x,hw,REL);r=np.arange(len(x));L_=s_>0
    # every joint is a part of its own: 15 to 29 on the left hand, 30 to 44 on the right, thumb first; the strongest three count
    si=SI[id_];sw=SWt[id_].astype(float)/255;ff=(sw[:,:3]*(si[:,:3]==np.where(L_,3,6)[:,None])).sum(1);full=np.zeros((len(x),45));full[r,np.where(L_,3,6)]=ff;full[r,np.where(L_,4,7)]=(1-ff)*(hw[:,0]+hw[:,16]);o=np.where(L_,15,30)
    for k in range(15):full[r,o+k]=(1-ff)*hw[:,1+k]
    bi=np.argsort(-full,1)[:,:3];ww=np.take_along_axis(full,bi,1);ww/=ww.sum(1,keepdims=True);sq=np.round(ww*255).astype(int);sq[:,0]+=255-sq.sum(1)
    res.append(dict(at=base64.b64encode(id_.astype('<u2').tobytes()).decode(),b=base64.b64encode(bi.astype('u1').tobytes()).decode(),w=base64.b64encode(sq.astype('u1').tobytes()).decode()))
    T44=np.zeros((45,3,4));
    lb=lambda v:sum(ww[:,c][:,None]*np.array([(REL[1+bi[n,c]-o[n]][0]@v[n]+REL[1+bi[n,c]-o[n]][1]) if bi[n,c]>14 else v[n] for n in r]) for c in range(3))
    y=lb(x) if nd['name'][-1]=='0' else y;PV.append((P,y,x,id_));print('glove',nd['name'],len(id_),'moved up to mm',1e3*np.linalg.norm(y-x,axis=1).max())
driver.PAR=keep
sk=J_['scenes'][0]['extras']['skel']
# for each joint of the left hand: the turn and the shift from the hold on a kart's wheel to this one, where it bends and round which axis it closes
from mathutils import Matrix
JT=[]
for i in(1,2,3,4,5):
    for j in(0,1,2):
        R,t=REL[1+(i-1)*3+j];u=Matrix(R.tolist()).to_quaternion();d=nrm(out[i][3]-out[i][j]);JT.append([round(float(v),5) for v in(u.x,u.y,u.z,u.w,*t,*out[i][j],*nrm(np.cross(d,n2)))])
sk['car']=dict(gr=C.round(5).tolist(),joints=JT,lod=res)
T_=json.dumps(J_,separators=(',',':')).encode();T_+=b' '*((-len(T_))%4);blob=raw[20+jl:];d=struct.pack('<II',len(T_),0x4E4F534A)+T_+blob
open(F,'wb').write(struct.pack('<III',0x46546C67,2,12+len(d))+d);print('bytes',len(raw),'->',12+len(d))
# ---- a picture
if len(sys.argv)>1:
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    def mat(n,c,r=.5):m=bpy.data.materials.new(n);m.use_nodes=True;s=m.node_tree.nodes['Principled BSDF'];s.inputs['Base Color'].default_value=(*c,1);s.inputs['Roughness'].default_value=r;return m
    def ob(v,f,m):me=bpy.data.meshes.new('m');me.from_pydata([tuple(ab(np.array(x))) for x in v],[],[list(map(int,t)) for t in f]);o=bpy.data.objects.new('m',me);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));sc.collection.objects.link(o)
    P,y,x,id_=PV[0];ix=J_['accessors'][J_['meshes'][0]['primitives'][0]['indices']];v=J_['bufferViews'][ix['bufferView']];I=np.frombuffer(bin_,'<u2',ix['count'],v.get('byteOffset',0)).reshape(-1,3);L_=P[id_,0]>0;inv=np.full(len(P),-1);inv[id_[L_]]=np.arange(L_.sum());t=inv[I];t=t[(t>=0).all(1)];ob(y[L_],t,mat('g',(.55,.12,.08)))
    vs=[];fs=[]
    for i in range(n_):
        tt=nrm(TP[min(i+1,n_-1)]-TP[max(i-1,0)]);e1=V(0,0,1);e2=np.cross(tt,e1)
        for k in range(16):a=k/8*np.pi;vs.append(xy(TP[i]+(e1*np.cos(a)+e2*np.sin(a))*TR[i]))
    for i in range(n_-1):
        for k in range(16):fs.append([i*16+k,i*16+(k+1)%16,i*16+16+(k+1)%16,i*16+16+k])
    ob(vs,fs,mat('h',(.05,.05,.05)))
    for Pn,h0,h1,cl_ in((BODY,-.008,.008,(.1,.1,.12)),(PAD,-.0315,-.0285,(.1,.2,.5))):k=len(Pn);ob([xy((*a,h0)) for a in Pn]+[xy((*a,h1)) for a in Pn],[list(range(k)),list(range(k,2*k))[::-1]]+[[i,(i+1)%k,(i+1)%k+k,i+k] for i in range(k)],mat('b',cl_))
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.85,.9,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=3;l.rotation_euler=(-.5,.5,0);sc.collection.objects.link(l)
    from mathutils import Vector
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=60;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False;sc.render.resolution_x=sc.render.resolution_y=620;cam.data.clip_start=.01
    for n,(e,t) in enumerate((((.08,.14,.40),(.115,.01,0)),((.10,.12,-.40),(.115,.01,0)),((-.05,.30,.22),(.12,.01,0)),((.45,.05,.10),(.12,.01,0)))):
        cam.location=e;f=Vector(t)-Vector(e);z=-f.normalized();x_=Vector((0,1,0)).cross(z).normalized();y_=z.cross(x_)
        from mathutils import Matrix
        cam.matrix_world=Matrix(((x_.x,y_.x,z.x,e[0]),(x_.y,y_.y,z.y,e[1]),(x_.z,y_.z,z.z,e[2]),(0,0,0,1)));sc.render.filepath=f'/tmp/w/hg/v{n}.png';bpy.ops.render.render(write_still=True)
    from PIL import Image
    S_=Image.new('RGB',(1240,1240));[S_.paste(Image.open(f'/tmp/w/hg/v{n}.png').convert('RGB'),((n%2)*620,n//2*620)) for n in range(4)];S_.save(sys.argv[1])
