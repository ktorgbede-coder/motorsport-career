# The KZ gearbox kart: 125 cc six-speed engine, front brakes, big radiator, expansion chamber. Same axes as kart2.py: x = driver's left, y up, z forward, metres, rear axle at z=0.
# Run in this folder:  python3 kz_tex.py <tmp>  then  python3 kz.py 0 <tmp>  and  python3 kz.py 1 <tmp>   -> ../site/a/kz0.glb (near), kz1.glb (far)
# The driver (suit, glove, boot, helmet, hblack, visor) stays in kart0/kart1.glb and is not written again; the seat, wheel rim and pedals are where that driver expects them.
import bpy, bmesh, numpy as np, sys, math, json, struct
from mathutils.geometry import tessellate_polygon
from scipy.spatial import ConvexHull
from scipy.interpolate import PchipInterpolator
from kz_tex import LAYERS, SIZE, TILES
LOD=int(sys.argv[1]); TMP=sys.argv[2]; Q=[.68,.5][LOD]; AOS=int(sys.argv[3]) if len(sys.argv)>3 else 40
rng=np.random.default_rng(5); V=lambda *a:np.array(a,float); nrm=lambda v:np.asarray(v,float)/(np.linalg.norm(v)+1e-9)
I3=np.eye(3)
# ------------------------------------------------ materials: linear colour, metalness, roughness, 1 = takes the frame colour, surface layer
MAT=dict(frame=([.02,.02,.022],.1,.34,1,'paint'),steel=([.56,.56,.56],1,.32,0,'machined'),zinc=([.62,.58,.46],1,.36,0,'machined'),alloy=([.66,.66,.67],1,.34,0,'machined'),brushed=([.62,.62,.63],1,.38,0,'brushed'),
 cast=([.43,.43,.435],.92,.56,0,'cast'),magnesium=([.115,.11,.10],.75,.58,0,'cast'),dark=([.020,.020,.022],.35,.42,0,'machined'),ano=([.50,.030,.016],1,.33,0,'machined'),gold=([.60,.36,.09],1,.32,0,'machined'),
 black=([.018,.018,.019],0,.50,0,'plastic'),rubber=([.017,.017,.0175],0,.78,0,'plastic'),hose=([.014,.030,.150],0,.36,0,'paint'),cable=([.012,.012,.013],0,.42,0,'paint'),braid=([.34,.34,.35],.9,.42,0,'weave'),tie=([.03,.03,.03],0,.5,0,'paint'),
 radiator=([.47,.475,.48],1,.44,0,'brushed'),exhaust=([.50,.47,.44],1,.36,0,'brushed'),carbon=([.055,.055,.060],.25,.22,0,'carbon'),core=([.40,.40,.41],.9,.50,0,'core'),tank=([.74,.75,.74],0,.26,0,'plastic'),seat=([.56,.57,.58],.42,.22,0,'plastic'),seatedge=([.50,.52,.52],.1,.30,0,'plastic'),chrome=([.70,.70,.71],1,.11,0,'paint'),silver=([.36,.37,.385],.62,.38,0,'plastic'),clear=([.46,.46,.52],0,.12,0,'paint'),cord=([.62,.10,.010],0,.55,0,'plastic'),pad=([.02,.02,.021],0,.9,0,'suede'),
 tray=([.50,.50,.51],1,.44,0,'brushed'),decal=([1,1,1],0,.34,0,'sheet'),chain=([.30,.27,.23],1,.42,0,'machined'),disc=([.40,.39,.38],1,.27,0,'brushed'),caliper=([.024,.024,.026],.5,.40,0,'cast'),white=([.75,.75,.73],0,.4,0,'plastic'),
 wheelgrip=([.016,.016,.017],0,.93,0,'suede'),wheelhub=([.030,.030,.032],.9,.38,0,'machined'),dash=([.014,.014,.015],0,.46,0,'plastic'),screen=([1,1,1],0,.12,0,'sheet'),clutchlever=([.50,.50,.51],1,.43,0,'machined'),
 tyre=([.021,.021,.022],0,.80,0,'rubber'),mark=([1,1,1],0,.62,0,'sheet'),rim=([.36,.29,.15],.95,.38,0,'machined'),nuts=([.6,.58,.5],1,.32,0,'machined'))
# node name -> (group, material). hard: stays with the chassis. wheel: turns with the steering wheel. F, R: one wheel (modelled for the left side; the right one is the same turned round by half a turn). upL, upR: front stub axle, steers but does not roll. axle: rolls with the rear wheels. lever: gear lever
NODE={}
def node(n,g,m=None,org=(0,0,0)):NODE[n]=dict(group=g,mat=m or n,org=np.array(org,float));return n
for m in MAT:
    if m not in('radiator','tyre','mark','rim','nuts','wheelgrip','wheelhub','dash','screen','clutchlever'):node(m,'hard')
WB=1.045;RY=.139;FY=.127;FW=V(.525,FY,WB);RW=V(.61,RY,0);KX=.385   # front wheel, rear wheel, king pin
parts={}
def quads(m,n,close=True,flip=False,wrap=False):
    f=[]
    for i in range(m if wrap else m-1):
        for k in range(n if close else n-1):
            q=(k+1)%n;j=(i+1)%m;a=[i*n+k,i*n+q,j*n+q,j*n+k];f.append(a[::-1] if flip else a)
    return f
def add(g,v,f,fuv=None,tint=None,fine=False,uv=None,sharp=47,keep=False):
    if fine and LOD:return
    v=np.asarray(v,float).reshape(-1,3);f=[list(x) for x in f];ly=MAT[NODE[g]['mat']][4]
    if uv is not None:fuv=[np.asarray(uv)[x] for x in f];keep=True
    if fuv is None and np.ptp(v,axis=0).max()<.05:fuv=[v[x][:,np.sort(np.argsort(-np.ptp(v,axis=0))[:2])] for x in f]   # small piece: one direction will do
    if fuv is None:                                    # box projection in metres
        fuv=[]
        for x in f:
            p=v[x];n=np.zeros(3)
            for i in range(len(p)):a,b=p[i]-p[0],p[(i+1)%len(p)]-p[0];n=n+np.cross(a,b)
            k=int(np.argmax(np.abs(n)));fuv.append(p[:,[(2,1),(0,2),(0,1)][k]])
    s=1 if keep else SIZE[ly]
    t=np.ones((len(v),3)) if tint is None else np.broadcast_to(np.asarray(tint,float),(len(v),3))
    parts.setdefault(g,[]).append((v,f,[np.asarray(u,float)/s for u in fuv],t,sharp))
def spline(P,n=8,closed=False):
    P=np.asarray(P,float);m=len(P);out=[]
    for i in range(m if closed else m-1):
        g=(lambda k:P[k%m]) if closed else (lambda k:P[min(max(k,0),m-1)])
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2);chord=[max(np.linalg.norm(x),1e-5)**.5 for x in(b-a,c-b,d-c)]
        if np.linalg.norm(b-a)<1e-7:chord[0]=chord[1]
        if np.linalg.norm(d-c)<1e-7:chord[2]=chord[1]
        t1=(b-a)/chord[0]-(c-a)/(chord[0]+chord[1])+(c-b)/chord[1] if np.linalg.norm(b-a)>1e-7 else (c-b)/chord[1];t2=(c-b)/chord[1]-(d-b)/(chord[1]+chord[2])+(d-c)/chord[2] if np.linalg.norm(d-c)>1e-7 else (c-b)/chord[1];t1=t1*chord[1];t2=t2*chord[1]
        for t in np.arange(n)/n:out.append((2*t**3-3*t*t+1)*b+(t**3-2*t*t+t)*t1+(-2*t**3+3*t*t)*c+(t**3-t*t)*t2)
    if not closed:out.append(P[-1])
    return np.array(out)
def frames(C,closed=False):
    m=len(C);T=np.array([nrm(C[(i+1)%m if closed else min(i+1,m-1)]-C[(i-1)%m if closed else max(i-1,0)]) for i in range(m)]);u=nrm(np.cross(T[0],V(0,1,0) if abs(T[0][1])<.9 else V(1,0,0)));U=[]
    for i in range(m):u=nrm(u-T[i]*np.dot(u,T[i]));U.append(u)
    return T,np.array(U)
def thin(C,tol,gap):     # leave out the points of a line that do not change its shape
    keep=[0]
    while keep[-1]<len(C)-1:
        a=keep[-1];b=a+1
        while b+1<len(C) and np.linalg.norm(C[b+1]-C[a])<gap:
            d=nrm(C[b+1]-C[a]);w=C[a+1:b+1]-C[a]
            if np.linalg.norm(w-(w@d)[:,None]*d,axis=1).max()>tol:break
            b+=1
        keep.append(b)
    return C[keep]
def tube(g,P,r,seg=12,n=6,smooth=True,caps=True,closed=False,tint=None,fine=False,cap_r=None):
    if fine and LOD:return
    seg=max(min(seg,5),int(round(seg*Q)))
    C=spline(P,n,closed) if smooth else np.asarray(P,float)
    if smooth and not closed:C=thin(C,[.00045,.0016][LOD],[.055,.12][LOD])
    m=len(C);T,U=frames(C,closed);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];S=s[-1]+(np.linalg.norm(C[0]-C[-1]) if closed else 0)
    if hasattr(r,'__len__'):rr=np.interp(s/s[-1],np.linspace(0,1,len(r)),r)
    elif callable(r):rr=np.array([r(x) for x in s/s[-1]])
    else:rr=np.full(m,r)
    a=2*np.pi*np.arange(seg)/seg;vs=(C[:,None]+rr[:,None,None]*(np.cos(a)[None,:,None]*U[:,None]+np.sin(a)[None,:,None]*np.cross(T,U)[:,None])).reshape(-1,3)
    f=[];uv=[];R=max(rr.mean(),1e-4)
    for i in range(m if closed else m-1):
        j=(i+1)%m;s0,s1=s[i],(s[j] if j else S)
        for k in range(seg):f.append((i*seg+k,i*seg+(k+1)%seg,j*seg+(k+1)%seg,j*seg+k));c0,c1=[(q/seg if R>.007 else abs(q/seg-.5))*2*np.pi*R for q in(k,k+1)];uv.append([(s0,c0),(s0,c1),(s1,c1),(s1,c0)])
    if caps and not closed:
        for e in(0,m-1):
            q=[e*seg+k for k in range(seg)];f.append(q[::-1] if e==0 else q);x=np.stack([np.cos(a),np.sin(a)],1)*rr[e];uv.append(x[::-1] if e==0 else x)
    tt=None if tint is None else (np.repeat([tint(x) for x in s/s[-1]],seg,0) if callable(tint) else tint);add(g,vs,f,uv,tt,sharp=80)
    return C,T,s,rr
def basis(ax):a=nrm(ax);u=nrm(np.cross(a,V(0,1,0) if abs(a[1])<.9 else V(0,0,1)));return a,u,np.cross(a,u)
def rev(g,prof,c,axis=(1,0,0),seg=32,closed=False,tint=None,fine=False,phase=0,rad=None,smooth=False):   # turned part: profile of (along axis, radius). rad(angle)->factor
    if fine and LOD:return
    if seg>8:seg=max(8,int(round(seg*(Q if seg<40 else Q*.8))))
    a,u,w=basis(axis);c=np.array(c,float);n=len(prof);t=2*np.pi*np.arange(seg)/seg+phase;P=np.array(prof,float);d=np.cos(t)[:,None]*u+np.sin(t)[:,None]*w;k_=np.ones(seg) if rad is None else np.array([rad(x) for x in t])
    vs=(c+P[None,:,:1]*a+(P[None,:,1:]*k_[:,None,None])*d[:,None]).reshape(-1,3);f=[];uv=[];R=max(P[:,1].max()*.8,.003);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    for k in range(seg):
        j=(k+1)%seg
        for i in range(n if closed else n-1):
            q=(i+1)%n;lq=l[q] if q else l[-1]+.01;f.append((k*n+i,j*n+i,j*n+q,k*n+q));a0,a1=[(q/seg if R>.009 else abs(q/seg-.5))*2*np.pi*R for q in(k,k+1)];uv.append([(a0,l[i]),(a1,l[i]),(a1,lq),(a0,lq)])
    # throw away slivers at the axis
    F=[];U=[]
    for x,y in zip(f,uv):
        z=[i for i in range(4) if not(P[x[i]%n,1]<1e-6 and i>0 and P[x[i-1]%n,1]<1e-6 and x[i]%n==x[i-1]%n)]
        if P[x[0]%n,1]<1e-6 and P[x[3]%n,1]<1e-6 :continue
        if P[x[0]%n,1]<1e-6:z=[0,2,3]
        elif P[x[2]%n,1]<1e-6:z=[0,1,2]
        F.append([x[i] for i in z]);U.append([y[i] for i in z])
    add(g,vs,F,U,tint,sharp=max(47,360/seg+9) if seg!=6 or smooth else 47)
def bevelled(v,f,b,seg=2,ang=25):
    bm=bmesh.new();q=[bm.verts.new(x) for x in v]
    for x in f:
        try:bm.faces.new([q[i] for i in x])
        except ValueError:pass
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if b and (seg if not LOD else 0):
        E=[e for e in bm.edges if len(e.link_faces)==2 and math.degrees(e.calc_face_angle(0))>ang]
        bmesh.ops.bevel(bm,geom=E,offset=b,segments=seg,profile=.6,affect='EDGES',clamp_overlap=True)
    bm.verts.index_update();o=np.array([x.co[:] for x in bm.verts]),[[x.index for x in p.verts] for p in bm.faces];bm.free();return o
def box(g,c,s,bev=.004,rot=None,seg=2,tint=None,fine=False,taper=(1,1)):
    if fine and LOD:return
    h=np.array([(x,y,z) for x in(-.5,.5) for y in(-.5,.5) for z in(-.5,.5)])
    h=h*[1,1,1];t=h[:,1]>0;h[t]*=[taper[0],1,taper[1]];h=h*np.array(s)
    v,f=bevelled(h,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],min(bev,min(s)*.45),seg)
    if rot is not None:v=v@np.array(rot).T
    add(g,v+np.array(c),f,None,tint)
def R(ax,deg):
    t=math.radians(deg);c,s=math.cos(t),math.sin(t);return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def plate(g,out,th,M,c,holes=(),bev=.001,seg=1,tint=None,fine=False):   # flat shape cut out of sheet: outline and holes in the plane of the first two columns of M, thickness along the third
    if fine and LOD:return
    if LOD:holes=()
    L=[np.asarray(out,float)]+[np.asarray(h,float) for h in holes];A=lambda p:.5*np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1]);L=[l if (A(l)>0)==(i==0) else l[::-1] for i,l in enumerate(L)]
    P=np.concatenate(L);n=len(P);tri=tessellate_polygon([[ (x,y,0) for x,y in l] for l in L]) if len(L)>1 else [list(range(n))]
    v=np.r_[np.c_[P,np.full(n,th/2)],np.c_[P,np.full(n,-th/2)]];f=[list(t) for t in tri];f+=[[i+n for i in t][::-1] for t in f];o=0
    for l in L:
        m=len(l)
        for i in range(m):j=(i+1)%m;f.append([o+i,o+i+n,o+j+n,o+j])
        o+=m
    if len(L)==1 or bev:v,f=bevelled(v,f,bev,seg,50)
    add(g,v@np.array(M).T+np.array(c),f,None,tint)
circ=lambda x,y,r,n=14,p=0:[(x+r*math.cos(p+2*math.pi*k/n),y+r*math.sin(p+2*math.pi*k/n)) for k in range(n)]
def hull(C,n=26):p=np.concatenate([circ(x,y,r,n) for x,y,r in C]);return p[ConvexHull(p).vertices]
YZ=np.stack([V(0,0,1),V(0,1,0),V(1,0,0)],1)    # sheet standing along the kart: plane axes z,y; thickness across
YZ[:,2]=[1,0,0]
def bolt(c,ax,r=.004,g='steel',h=None,nut=False,fine=True,washer=True):   # cap screw with a socket, or a nut on a thread
    if fine and LOD:return
    a=nrm(ax);c=np.array(c,float);h=h or r*1.0
    if washer:rev(g,[(-.0002,r*1.85),(r*.27,r*1.55)],c,a,10,tint=.9)
    if nut:rev(g,[(0,r*1.45),(h*1.2,r*1.45),(h*1.4,r*1.15),(h*1.4,r*.7)],c,a,6);rev(g,[(h*1.3,r*.8),(h*2.2,r*.8),(h*2.4,0)],c,a,7)
    else:rev(g,[(0,r*1.4),(h*1.38,r*1.38),(h*1.5,r*1.2),(h*1.5,r*.74)],c,a,8);rev(g,[(h*1.5,r*.76),(h*.9,0)],c,a,6,tint=.3)
def weld(c,ax,r,w=.0032,g='frame',arc=None,fine=True,tint=None):     # the row of scales a welder leaves round a joint
    if fine and LOD:return
    a,u,v=basis(ax);n=max(16,int(r*2*np.pi/.0046)//2*2);P=[];t=2*np.pi*np.arange(n)/n;vs=[];m=3
    for i,x in enumerate(t):
        d=np.cos(x)*u+np.sin(x)*v;b=w*(1+.24*(i%2))
        for k in range(m):q=np.pi*k/(m-1)*1.15-.23;vs.append(np.array(c)+d*(r-.0006+math.sin(q)*b)+a*(math.cos(q)*b*1.15))
    add(g,vs,quads(n,m,False,wrap=True),None,tint,sharp=70)
def text(g,s,size,c,right,up,h=.0008,tint=None,align='CENTER',fine=True):
    if fine and LOD:return
    cu=bpy.data.curves.new('t','FONT');cu.body=s;cu.size=size;cu.extrude=h;cu.align_x=align;cu.align_y='CENTER';cu.resolution_u=2
    o=bpy.data.objects.new('t',cu);bpy.context.scene.collection.objects.link(o);dg=bpy.context.evaluated_depsgraph_get();me=o.evaluated_get(dg).to_mesh()
    v=np.array([x.co[:] for x in me.vertices]);f=[list(p.vertices) for p in me.polygons];bpy.data.objects.remove(o);r,u=nrm(right),nrm(up);add(g,v[:,:1]*r+v[:,1:2]*u+v[:,2:]*np.cross(r,u)+np.array(c),f,None,tint)
def tile(k,u,v):x,y,w,h=TILES[k];return ((x+1.5+u*(w-3))/1024,(y+1.5+v*(h-3))/1024)   # v from the top
def decal(k,c,right,up,w,h,g='decal',bend=0,n=1,fine=False,tint=None,crop=(0,0,1,1)):      # sticker; bend = radius it is wrapped round (axis = up if >0)
    r,u=nrm(right),nrm(up);nn=np.cross(r,u);vs=[];uv=[];n=n if not bend else 10
    for j in(0,1):
        for i in range(n+1):
            x=(i/n-.5)*w;p=r*x+nn*.0005
            if bend:t=x/bend;p=r*(math.sin(t)*(bend+.0005))+nn*((math.cos(t)-1)*bend+.0005)
            vs.append(np.array(c)+p+u*(.5-j)*h);uv.append(tile(k,crop[0]+(crop[2]-crop[0])*i/n,crop[1]+(crop[3]-crop[1])*j))
    add(g,vs,[(i,i+n+1,i+n+2,i+1) for i in range(n)],uv=uv,tint=tint,fine=fine)
def loft(g,secs,uvf=None,flip=False,close=True,tint=None,caps=True,sharp=62):
    S=np.array(secs);m,n=S.shape[:2];vs=S.reshape(-1,3);f=quads(m,n,close,flip)
    if caps:f+=[list(range(n))[::-1] if not flip else list(range(n)),[(m-1)*n+k for k in range(n)][::(-1 if flip else 1)]]
    add(g,vs,f,uv=np.array([uvf(p) for p in vs]) if uvf else None,tint=tint,sharp=sharp)
def ends(S,n0,n1):
    S=[np.array(q,float) for q in S];m=len(S)
    for k,n in[(k,n0) for k in range(n0)]+[(m-1-k,n1) for k in range(n1)]:
        t=(k if k<m/2 else m-1-k)/n;c=S[k].mean(0);S[k]=c+(S[k]-c)*(math.sqrt(max(1-(1-t)**2,0))*.97+.03)
    return S
def tie(c,ax,r,fine=True):
    a,u,v=basis(ax);rev('tie',[(-.0018,r),(-.0018,r+.0012),(.0018,r+.0012),(.0018,r)],c,a,14,fine=fine)
    if not LOD:box('tie',np.array(c)+u*(r+.002),(.005,.005,.004),.0006,np.stack([v,u,a],1),1);tube('tie',[np.array(c)+u*(r+.003),np.array(c)+u*(r+.009)+v*.010],.0009,4,1)
def clamp(c,ax,r):
    if LOD:return
    a,u,v=basis(ax);rev('steel',[(-.0045,r),(-.0045,r+.0009),(-.0038,r+.0014),(.0038,r+.0014),(.0045,r+.0009),(.0045,r)],c,a,18);p=np.array(c)+u*(r+.0045);box('steel',p,(.013,.007,.008),.001,np.stack([v,u,a],1),1);bolt(p+v*.007,v,.0026,washer=False)
def spring(g,a,b,r=.0055,turns=11,wire=.0011):
    if LOD:return
    a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);d,u,v=basis(b-a);n=turns*5;t=np.arange(n+1)/n;C=a+d*((.14+.72*t)*L)[:,None]+r*(np.cos(t*turns*2*np.pi)[:,None]*u+np.sin(t*turns*2*np.pi)[:,None]*v);tube(g,np.r_[[a],[a+d*L*.10],C,[b-d*L*.10],[b]],wire,4,1,False)
lerp=lambda x,a,b:float(PchipInterpolator(a,b)(min(max(x,a[0]),a[-1])))
LEVER=[(-.075,.118,.612),(-.040,.184,.631),(-.014,.305,.632),(-.046,.383,.600),(-.112,.410,.573),(-.207,.417,.538)];KNOB=(-.206,.398,.440)
UP,FWD,LEFT=V(0,1,0),V(0,0,1),V(1,0,0)
exec(open('kz_parts.py').read())
exec(open('kz_out.py').read())
