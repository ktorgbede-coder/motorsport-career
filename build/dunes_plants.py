# Plants of the dunes venue (Ostervelde), put together from Poly Haven scans (CC0): marram from the scanned blades of grass_medium_02 (green and dry), sea buckthorn and creeping willow with the grey-green narrow leaves of shrub_02,
# brambles with shrub_03, twigs and bark from searsia_burchellii and tree_small_02, poplars with the heart-shaped leaves of shrub_03, wind-bent pines with needle sprays cut out of pine_tree_01. How they grow is laid out here.
# python3 dunes_plants.py <veg|buc|pin|pop> <folder with the models> <folder for the results> [pine0.npz: first tree of pine_tree_01]
#   veg: dunes_veg.webp, 4 x 2 pictures for the crossed cut-outs in venues/dunes.js; the others: 4 x 2 views (two plants, four sides) for species with far:true
import bpy,numpy as np,math,os,sys
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from mathutils import Euler
KIND,PH,OUT=sys.argv[1:4];TMP=os.environ.get('TMPD','/tmp')+'/du_'+KIND;ONLY=os.environ.get('CELLS');r=np.random.default_rng(dict(veg=3,buc=8,pin=21,pop=5)[KIND])
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
nrm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def img(p):return bpy.data.images.load(f'{PH}/{p}')
MATS={}
def mat(name,path):
    if name not in MATS:m=bpy.data.materials.new(name);m.use_nodes=True;MATS[name]=(m,img(path) if path else None)
    return MATS[name][0]
mat('grn','grass_medium_02/textures/grass_medium_02_diff_1k.jpg');mat('dry','grass_medium_02/dry.jpg');mat('sil','shrub_02/textures/shrub_02_diff_1k.jpg');mat('hrt','shrub_03/textures/shrub_03_diff_1k.jpg');mat('brk','tree_small_02/textures/tree_small_02_branch_diff_1k.jpg');mat('pbk','pine_bark_c.jpg');mat('ber',None);mat('twg','pine_tree_01/textures/pine_tree_01_twig_diff_1k.jpg')
AOD=[.3]
def shade(k):
    for name,(m,im) in MATS.items():
        nt=m.node_tree;nt.nodes.clear();N=nt.nodes.new;ln=nt.links.new;e=N('ShaderNodeEmission');o=N('ShaderNodeOutputMaterial');ln(e.outputs[0],o.inputs[0])
        if k=='c':
            v=N('ShaderNodeVertexColor');v.layer_name='Col';q=N('ShaderNodeAmbientOcclusion');q.inputs['Distance'].default_value=AOD[0];q.samples=6;p=N('ShaderNodeMapRange');p.inputs[1].default_value=.05;p.inputs[2].default_value=.60;p.inputs[3].default_value=.26;p.inputs[4].default_value=1.05;ln(q.outputs['AO'],p.inputs[0])
            g=N('ShaderNodeVectorMath');g.operation='MULTIPLY';ln(v.outputs[0],g.inputs[1])
            if im:t=N('ShaderNodeTexImage');t.image=im;ln(t.outputs[0],g.inputs[0])
            else:g.inputs[0].default_value=(1,1,1)
            x=N('ShaderNodeVectorMath');x.operation='SCALE';ln(g.outputs[0],x.inputs[0]);ln(p.outputs[0],x.inputs['Scale']);ln(x.outputs[0],e.inputs[0])
        else:
            g=N('ShaderNodeVertexColor');g.layer_name='Nor';a=N('ShaderNodeVectorMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=(2,2,2);a.inputs[2].default_value=(-1,-1,-1);ln(g.outputs[0],a.inputs[0])
            x=N('ShaderNodeVectorTransform');x.vector_type='NORMAL';x.convert_from='WORLD';x.convert_to='CAMERA';ln(a.outputs[0],x.inputs[0]);n=N('ShaderNodeVectorMath');n.operation='NORMALIZE';ln(x.outputs[0],n.inputs[0]);q=N('ShaderNodeVectorMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=(.5,.5,-.5);q.inputs[2].default_value=(.5,.5,.5);ln(n.outputs[0],q.inputs[0]);ln(q.outputs[0],e.inputs[0])
class Bag: # quads: corners, uv, colour, normal, material
    def __init__(s):s.v=[];s.u=[];s.c=[];s.n=[];s.m=[]
    def add(s,v,u,c,n,m):   # v (k,4,3) u (k,4,2) c (k,3) n (k,3)
        k=len(v);s.v.append(v);s.u.append(np.broadcast_to(u,(k,4,2)));s.c.append(np.broadcast_to(c,(k,3)));s.n.append(np.broadcast_to(n,(k,3)));s.m+=[m]*k
    def build(s):
        v=np.concatenate(s.v).reshape(-1,3);k=len(v)//4;me=bpy.data.meshes.new('b');me.vertices.add(k*4);me.vertices.foreach_set('co',v.astype('f4').ravel());me.loops.add(k*4);me.loops.foreach_set('vertex_index',np.arange(k*4,dtype='i4'));me.polygons.add(k);me.polygons.foreach_set('loop_start',np.arange(k,dtype='i4')*4)
        ns=sorted(set(s.m));me.uv_layers.new(name='UVMap').data.foreach_set('uv',np.concatenate(s.u).reshape(-1).astype('f4'));[me.materials.append(MATS[q][0]) for q in ns];me.polygons.foreach_set('material_index',np.array([ns.index(q) for q in s.m],'i4'))
        for nm,a in(('Col',np.concatenate(s.c)),('Nor',nrm(np.concatenate(s.n))*.5+.5)):me.color_attributes.new(nm,'FLOAT_COLOR','POINT').data.foreach_set('color',np.c_[np.repeat(a,4,0),np.ones(k*4)].astype('f4').ravel())
        me.update();o=bpy.data.objects.new('b',me);sc.collection.objects.link(o);return o,v
# ---------------------------------------------------------------- the scanned blades: left and right edge at every height of the picture
AL=np.array(Image.open(f'{PH}/grass_medium_02/Alpha.png').convert('L'))>128;AH,AW=AL.shape
def strip(sx,y0,y1,n=7):   # follow the blade that contains (sx,y0) upwards
    o=[];x=int(sx*AW)
    for y in np.linspace(y0,y1,n):
        R=AL[int(y*(AH-1))];X=x
        if not R[X]:
            q=np.flatnonzero(R);X=q[np.argmin(abs(q-x))]
        a=b=X
        while a>0 and R[a-1]:a-=1
        while b<AW-1 and R[b+1]:b+=1
        x=(a+b)//2;w=(b-a)*.32;o.append(((x-w)/AW,(x+w)/AW,1-y))
    return np.array(o)
ST=[strip(.945,.97,.16),strip(.035,.95,.20),strip(.735,.86,.30),strip(.17,.74,.32)]
def blades(B,base,d0,L,W,bend,col,kind,out,NS=7,curl=None):   # base (k,3), d0 start direction, bend: how fast it turns towards `out` and down
    k=len(base);p=base.copy();d=nrm(d0);side=nrm(np.cross(d,np.array([0,0,1.])+r.normal(size=(k,3))*.6));st=ST[kind[0]];pr=None
    for s in range(NS):
        t=s/(NS-1);w=(W*(1-t**2.6)*(.75+.25*min(1,t*4)))[:,None]*.5;a,b=p-side*w,p+side*w
        if pr is not None:
            u=np.array([[st[s-1][0],st[s-1][2]],[st[s-1][1],st[s-1][2]],[st[s][1],st[s][2]],[st[s][0],st[s][2]]]);tt=(s-.5)/(NS-1)
            B.add(np.stack([pr[0],pr[1],b,a],1),u,col*(.62+.5*min(1,tt*2.2)),nrm(np.array([0,0,.9])+out*.8+d*.1),kind[1])
        pr=(a,b);d=nrm(d+(out*.62+np.array([0,0,-1.])*(.25+t))*bend[:,None]*(.35+1.3*t));p=p+d*(L/(NS-1))[:,None]
def tuft(B,cx,cy,R,n,H,dry,lean=(0,0),spikes=0,W=.0062):
    for j in range(len(ST)):
        for m in('grn','dry'):
            k=int(n/len(ST)*(1-dry if m=='grn' else dry));a=r.random(k)*6.283;q=np.sqrt(r.random(k))*R;base=np.c_[cx+np.cos(a)*q,cy+np.sin(a)*q,np.zeros(k)-.01];o=np.c_[np.cos(a),np.sin(a),np.zeros(k)]*(.25+.85*q/R)[:,None]+r.normal(size=(k,3))*[.22,.22,0];ln=np.array([*lean,0.]);out=nrm(o*.55+ln)
            L=H*(.55+.55*r.random(k)**.7)*(1-.18*q/R);d0=np.c_[o[:,:2]*.38+ln[:2]*.22,np.ones(k)];v=r.random((k,1));c=(np.array([1.02,1.06,1.10])*(.62+.5*v) if m=='grn' else np.array([.92,.93,.90])*(.55+.55*v))
            blades(B,base,d0,L,np.full(k,W)*(.7+.6*r.random(k)),.10+.20*r.random(k),c,(j,m),out)
    if spikes:   # flowering stalks with a pale, close spike
        a=r.random(spikes)*6.283;q=np.sqrt(r.random(spikes))*R*.6;base=np.c_[cx+np.cos(a)*q,cy+np.sin(a)*q,np.zeros(spikes)];ln=np.array([*lean,0.]);out=nrm(np.c_[np.cos(a),np.sin(a),np.zeros(spikes)]*.4+ln);L=H*(1.0+.22*r.random(spikes));d0=np.c_[out[:,:2]*.14,np.ones(spikes)]
        blades(B,base,d0,L,np.full(spikes,.0042),np.full(spikes,.045),np.full((spikes,3),.85),(0,'dry'),out)
        p=base.copy();d=nrm(d0)
        for s in range(6):t=s/6;d=nrm(d+(out*.62+np.array([0,0,-1.])*(.25+t))*.045*(.35+1.3*t));p=p+d*(L/6)[:,None]
        for g in range(3):blades(B,p-d*.05,d+r.normal(size=d.shape)*.03,np.full(spikes,.15),np.full(spikes,.0085),np.full(spikes,.03),np.full((spikes,3),1.55),(3,'dry'),out)
# ---------------------------------------------------------------- leaves: lens-shaped, cut out of the scan
LEAF=dict(sil=[(.165,.32,.262,.78),(.535,.30,.640,.80),(.690,.36,.780,.82),(.820,.37,.905,.84)],hrt=[(.035,.045,.265,.29),(.26,.13,.44,.36),(.04,.37,.30,.63),(.44,.62,.75,.93)])
def leaves(B,p,d,up,L,wf,col,m,nor):
    k=len(p);d=nrm(d);s=nrm(np.cross(d,up));pick_=r.integers(len(LEAF[m]),size=k)
    prof=[(0,.10),(.30,.92),(.62,.80),(1,.06)] if m=='sil' else [(0,.35),(.28,1.),(.62,.62),(1,.05)]
    U=np.array(LEAF[m])[pick_]
    for (t0,w0),(t1,w1) in zip(prof,prof[1:]):
        f=lambda t,w,e:p+d*(L*t)[:,None]+s*(L*wf*w*.5*e)[:,None]+np.array([0,0,-1.])*(L*t*t*.18)[:,None]
        uu=lambda t,w,e:np.c_[(U[:,0]+U[:,2])/2+(U[:,2]-U[:,0])*.5*w*e*.9,1-(U[:,3]+(U[:,1]-U[:,3])*(t*.94+.03))]
        B.add(np.stack([f(t0,w0,-1),f(t0,w0,1),f(t1,w1,1),f(t1,w1,-1)],1),np.stack([uu(t0,w0,-1),uu(t0,w0,1),uu(t1,w1,1),uu(t1,w1,-1)],1),col,nor,m)
def tube(B,P,R,n,m,c,vs=.6):
    P=np.array(P);d=nrm(np.gradient(P,axis=0));s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];u=nrm(np.cross(d,[.31,.94,.12]));w=np.cross(d,u);a=np.arange(n+1)*6.28318/n;ring=P[:,None]+(u[:,None]*np.cos(a)[None,:,None]+w[:,None]*np.sin(a)[None,:,None])*np.array(R)[:,None,None];nn=nrm(ring-P[:,None])
    v=np.stack([ring[:-1,:-1],ring[:-1,1:],ring[1:,1:],ring[1:,:-1]],2).reshape(-1,4,3);k=max(1,round(R[0]*4/vs));U=np.broadcast_to((a/6.28318*k)[None],(len(P),n+1));V=np.broadcast_to(s[:,None]/vs,(len(P),n+1));q=np.stack([U,V],-1);uv=np.stack([q[:-1,:-1],q[:-1,1:],q[1:,1:],q[1:,:-1]],2).reshape(-1,4,2)
    B.add(v,uv,np.array(c),nn[:-1,:-1].reshape(-1,3),m)
def walk(p,d,L,n,wob,pull):
    P=[np.array(p,float)];d=nrm(np.array(d,float))
    for k in range(n):d=nrm(d+r.normal(size=3)*wob+np.array(pull)*(k+1)/n);P.append(P[-1]+d*L/n)
    return np.array(P)
def along(P,t):x=t*(len(P)-1);i=min(int(x),len(P)-2);return P[i]+(P[i+1]-P[i])*(x-i),nrm(P[i+1]-P[i])
def bush(B,H,W,lean,m,leaf,dens,berries=0,col=(1,1,1),stems=9,bark=(.55,.5,.46),shape=1.):
    # a wind-shorn bush: many stems from the foot, twigs only where the wind lets them grow (a smooth back rising away from the sea)
    top=lambda x,y:H*max(.12,(1-(math.hypot((x-lean[0]*H*.25)/(W*.55),(y-lean[1]*H*.25)/(W*.55)))**2.4)**.6 if math.hypot((x-lean[0]*H*.25)/(W*.55),(y-lean[1]*H*.25)/(W*.55))<1 else .1)*(1+.10*math.sin(x*3+1)+.08*math.sin(y*5+x*4))
    def cut(P):   # nothing sticks out of the shorn outline
        for i,q in enumerate(P):
            if i>1 and (q[2]>top(q[0],q[1])*.97 or abs(q[0]-lean[0]*H*.2)>W*.5 or abs(q[1]-lean[1]*H*.2)>W*.5):return P[:i]
        return P
    TW=[]
    for i in range(stems):
        a=i*2.4+r.random();R0=W*.10*r.random();P=walk([math.cos(a)*R0,math.sin(a)*R0,-.05],[math.cos(a)*.75+lean[0]*.3,math.sin(a)*.75+lean[1]*.3,1.0],(H*.55+W*.40)*(.7+.4*r.random()),10,.13,[lean[0]*.10,lean[1]*.10,.02]);P=cut(P);tube(B,P,np.linspace(.007+.0065*H,.004,len(P)),6,'brk',bark)
        for j in range(int(9*dens)):
            t=.10+.88*r.random();p,d=along(P,t);b=r.random()*6.283;Q=walk(p,d*.6+np.array([math.cos(b),math.sin(b),.35])*.9,(.30+.30*W*.4)*(.6+.7*r.random()),7,.17,[lean[0]*.08,lean[1]*.08,.10]);Q=cut(Q);tube(B,Q,np.linspace(.0035+.0015*H,.002,len(Q)),4,'brk',bark)
            for q in range(7):
                p2,d2=along(Q,.25+.75*r.random());b=r.random()*6.283;S=walk(p2,d2*.7+np.array([math.cos(b),math.sin(b),.3])*.8,(.14+.10*W*.4)*(.6+.8*r.random()),5,.14,[0,0,.12]);S=cut(S);TW.append(S);tube(B,S,np.linspace(.0024,.001,len(S)),3,'brk',bark)
    pts=[];ds=[];c=np.array([lean[0]*H*.2,lean[1]*H*.2,H*.30])
    for S in TW:
        L=np.linalg.norm(S[-1]-S[0]);n=int(max(4,L*leaf[2]))
        for t in r.random(n)**.8:p,d=along(S,t);pts.append(p);ds.append(d)
    pts=np.array(pts);ds=np.array(ds);k=np.array([p[2]<top(p[0],p[1])*1.12 and p[2]>.01 for p in pts]);pts,ds=pts[k],ds[k];n=len(pts);out=nrm(pts-c);v=r.random((n,1));dep=np.clip(np.linalg.norm((pts-c)/[W*.5,W*.5,H*.75],axis=1),0,1)[:,None]
    leaves(B,pts,ds*.7+r.normal(size=(n,3))*.55+out*.35+[0,0,.25],out+r.normal(size=(n,3))*.5+[0,0,.4],leaf[0]*(.6+.6*r.random(n)),leaf[1],np.array(col)*(.55+.55*v)*(.55+.5*dep),m,nrm(out*1.2+[0,0,.5]+r.normal(size=(n,3))*.35));print('leaves',n)
    if berries:
        q=pts[r.random(n)<berries];q=np.repeat(q,3,0)+r.normal(size=(len(q)*3,3))*.012;s=.0055
        for ax in range(2):
            a,b=(np.array([1,0,0.]),np.array([0,0,1.])) if ax==0 else (np.array([0,1.,0]),np.array([0,0,1.]))
            for w,h in((1,.5),(.6,1)):B.add(np.stack([q-a*s*w-b*s*h,q+a*s*w-b*s*h,q+a*s*w+b*s*h,q-a*s*w+b*s*h],1),np.zeros((4,2)),np.array([.80,.27,.03])*(.7+.5*r.random((len(q),1))),np.array([0,0,1.]),'ber')
    return pts
def poplar(B,H,spread,seed,lean):
    path=lambda t:np.array([lean*H*t**1.7+.12*math.sin(t*7+seed),.10*math.sin(t*5+seed*2),t*H]);T=np.linspace(0,1,40);tube(B,[path(t) for t in T],[.30*(1-.93*t)+.18*math.exp(-t*H/1.1) for t in T],12,'brk',(.62,.60,.56),1.1);pts=[]
    n=84
    for i in range(n):
        t=.17+.80*((i+r.random())/n)**.94;a=i*2.4+r.random();f=(t-.17)/.83;prof=min(1,.45+f*2.2)*(1-f**3.2*.80);L=spread*prof*(.75+.5*r.random())+.5;p=path(t);S=1+lean*1.6*math.cos(a);P=walk(p,[math.cos(a)*S,math.sin(a),2.3+.7*f],L*1.75,10,.07,[lean*.35,0,.05]);tube(B,P,np.linspace(.055*(1-.75*t),.008,11),6,'brk',(.55,.52,.48))
        for j in range(int(5+L*3.6)):
            p2,d2=along(P,.22+.78*r.random());b=r.random()*6.283;Q=walk(p2,d2*.8+np.array([math.cos(b),math.sin(b),.25])*.8,(.55+.8*r.random())*(.6+.25*L),6,.11,[lean*.2,0,.02]);tube(B,Q,np.linspace(.010,.003,7),3,'brk',(.5,.47,.43))
            for t2 in r.random(int(24+16*np.linalg.norm(Q[-1]-Q[0]))):q,_=along(Q,.15+.85*t2);pts.append(q+r.normal(size=3)*[.13,.13,.12])
    p=np.array(pts);k=len(p);c=np.c_[np.interp(p[:,2]/H,T,[path(t)[0] for t in T]),np.zeros(k),p[:,2]-.6];out=nrm(p-c);v=r.random((k,1));leaves(B,p,out*.4+r.normal(size=(k,3))*.6+[0,0,-.7],out+r.normal(size=(k,3))*.6,.085*(.7+.6*r.random(k)),.95,np.array([.36,.45,.46])*(.65+.6*v),'hrt',nrm(out+[0,0,.35]+r.normal(size=(k,3))*.3));print('poplar leaves',k)
def pine(B,H,CR,lean,seed):
    # the stem lies down with the sea wind and only turns up towards the end; the crown is a shorn wedge, dense on the sea side, open below
    ln=np.array([*lean,0.]);path=lambda t:np.array([0,0,0])+ln*H*(.16*t+.62*t**2.1)+np.array([.10*math.sin(t*5+seed),.12*math.sin(t*4+seed*2),H*.80*(1-(1-t)**1.35)]);T=np.linspace(0,1,18);tube(B,[path(t) for t in T],[.135*(1-.68*t)+.06*math.exp(-t*H*.9) for t in T],12,'pbk',(.80,.76,.74),1.2);tip=path(1);SP=[]
    c0=path(.80)+ln*CR*.35;nb=20
    for i in range(nb):
        t=.30+.70*(i+r.random())/nb;p=path(min(1,t));a=i*2.4+r.random()*.7;o=np.array([math.cos(a),math.sin(a),0]);g=o@nrm(ln);L=CR*(.62+.40*g)*(.55+.7*r.random())*(1.10-.45*max(0,t-.8)/.2);P=walk(p,o+ln*.75+[0,0,.22+.5*(t>.85)],L,9,.09,[ln[0]*.16,ln[1]*.16,.10]);tube(B,P,np.linspace(.060*(1.15-.6*t),.016,10),6,'pbk',(.62,.56,.52),1.)
        for j in range(int(6+L*6)):
            p2,d2=along(P,.30+.70*r.random()**.8);b=r.random()*6.283;Q=walk(p2,d2*.7+np.array([math.cos(b),math.sin(b),.35])*.8+ln*.3,.35+.55*r.random(),4,.12,[0,0,.14]);tube(B,Q,np.linspace(.014,.005,5),4,'pbk',(.5,.45,.42))
            for q in range(4):SP.append((along(Q,.35+.65*r.random())[0],nrm(nrm(Q[-1]-Q[0])+[0,0,.55]+r.normal(size=3)*.2)))
    return SP
def bleed(a,al):
    s=0;w=0
    for g in(3,14,60):
        k=gaussian_filter(al[...,0],g)[...,None]+1e-6;c=np.stack([gaussian_filter(a[...,i]*al[...,0],g) for i in range(3)],-1)/k;t=np.clip(k*200,0,1) if g<60 else 1;s=s+c*t*(1-w);w=w+t*(1-w)
    return np.where(al>.35,a[...,:3],s)
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.sensor_fit='VERTICAL';co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=False;sc.render.use_persistent_data=True;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.render.image_settings.color_mode='RGBA';sc.render.threads_mode='FIXED';sc.render.threads=3;sc.cycles.transparent_max_bounces=16
def shot(f,x0,a,S,dist=40,elev=0,W=1):
    cam.ortho_scale=S;sc.render.resolution_x=512;sc.render.resolution_y=512;sc.render.pixel_aspect_x=1;co.location=(x0+math.sin(a)*dist,-math.cos(a)*dist,S/2-.01*S+dist*math.tan(elev));co.rotation_euler=(math.pi/2-elev,0,a);sc.render.filepath=f;bpy.ops.render.render(write_still=True);return Image.open(f).convert('RGBA')
def save(A,k,name,q=86,half=True):
    a=np.array(A).astype(float);al=a[...,3:]/255
    if k=='c':a[...,:3]=bleed(a,al);Image.fromarray(np.clip(a,0,255).astype('u1')).save(f'{OUT}/dunes_{name}.webp',quality=q,alpha_quality=80,method=6);print(name,'cover',round(al.mean(),3),'mean',a[...,:3][al[...,0]>.5].mean(0).round(0))
    else:Image.fromarray(np.where(al>.05,a[...,:3],[128,128,255]).astype('u1')).resize((1024,512)).save(f'{OUT}/dunes_{name}.jpg',quality=84)
if KIND=='veg':
    A=Image.new('RGBA',(2048,1024));sc.view_settings.view_transform='Standard';W=(.95,.32)
    def c0(B):tuft(B,-.05,0,.17,360,.86,.34,(.5,.2));tuft(B,.16,.05,.10,140,.66,.40,(.5,.1));return 1.22
    def c1(B):tuft(B,0,0,.19,330,.84,.58,(.55,.2),9);tuft(B,-.20,.1,.10,120,.6,.6,(.5,0));return 1.22
    def c2(B):
        for x,h in((-.40,.56),(-.22,.76),(-.03,.88),(.13,.70),(.28,.46)):tuft(B,x-.10,r.normal()*.1,.13,150,h,.36+.2*r.random(),(.75,.2),2)
        return 1.15
    def c3(B):
        for q in range(16):tuft(B,(r.random()-.5)*.85,(r.random()-.5)*.3,.08,46,.20+.16*r.random(),.62,(.4,.1),W=.0045)
        return 1.0
    def c4(B):bush(B,.50,1.15,(.4,.1),'sil',(.038,.34,150),1.3,col=(1.25,1.42,1.0),stems=17);return 1.25
    def c5(B):bush(B,1.35,1.45,(.35,.1),'sil',(.062,.20,120),1.9,.05,col=(1.45,1.52,1.36),stems=12);return 1.62
    def c6(B):bush(B,.7,1.1,(.5,.1),'dry' if 0 else 'sil',(.02,.3,3),1.2,col=(.9,.8,.6),stems=10,bark=(.50,.44,.38));tuft(B,0,0,.25,120,.45,.9,(.5,.1));return 1.15
    def c7(B):bush(B,.62,1.1,(.3,.1),'hrt',(.045,.80,56),1.3,col=(.36,.46,.60),stems=12,bark=(.45,.30,.26));tuft(B,.1,-.1,.35,110,.55,.6,(.5,.1));return 1.15
    for i,f in enumerate((c0,c1,c2,c3,c4,c5,c6,c7)):
        if ONLY and str(i) not in ONLY:continue
        B=Bag();S=f(B);o,_=B.build();AOD[0]=S*.13;shade('c');A.paste(shot(f'{TMP}{i}.png',0,0,S,elev=.10),((i%4)*512,(i//4)*512));bpy.data.objects.remove(o);print('cell',i,S)
    save(A,'c','veg' if not ONLY else 'veg_test')
else:
    P=[];S=1
    if KIND=='buc':
        S=3.3
        for v in(0,1):B=Bag();bush(B,(2.7,2.1)[v],(3.0,3.2)[v],(.08,.34),'sil',(.085,.21,74),(2.5,2.4)[v],(.05,.0)[v],col=((1.30,1.38,1.25),(1.02,1.22,.92))[v],stems=(15,17)[v]);P.append([B.build()[0]])
    if KIND=='pop':
        S=12.6   # shown twice as high as wide: the plants are squeezed to half their height for the picture
        for v in(0,1):B=Bag();poplar(B,(23.5,22)[v],(2.7,3.5)[v],v+1,(.02,.05)[v]);o=B.build()[0];o.scale=(1,1,.462);P.append([o])
    if KIND=='pin':
        S=10;z=np.load(sys.argv[4]);co_,mi=z['co'],z['mi'];FF=z['lv'].reshape(-1,3);UU=z['uv'].reshape(-1,3,2);sel=np.flatnonzero(mi==2);c3=co_[FF[sel]].mean(1);sub=c3[r.choice(len(c3),40000,False)];K=cKDTree(sub);n0=np.array([len(q) for q in K.query_ball_point(sub[:4000],.26)]);cs=[]
        for i in np.argsort(-n0):
            if sub[i][2]>8 and all(np.linalg.norm(sub[i]-q)>1.2 for q in cs):cs.append(sub[i])
            if len(cs)==8:break
        spr=[]
        for c in cs:
            s=sel[np.linalg.norm(c3-c,axis=1)<.34*(.85+.3*r.random())];f=FF[s];u,inv=np.unique(f,return_inverse=True);spr.append((co_[f]-c,UU[s]));print('spray',len(f))
        for v in(0,1):
            B=Bag();SP=pine(B,(7.9,6.4)[v],(2.7,2.9)[v],((.05,.30),(-.05,.40))[v],v*2+1);o,_=B.build();obs=[o];ms=[]
            for tri,uv in spr:   # one mesh per spray, shared by its copies
                me=bpy.data.meshes.new('s');k=len(tri);me.vertices.add(k*3);me.vertices.foreach_set('co',tri.astype('f4').ravel());me.loops.add(k*3);me.loops.foreach_set('vertex_index',np.arange(k*3,dtype='i4'));me.polygons.add(k);me.polygons.foreach_set('loop_start',np.arange(k,dtype='i4')*3);me.uv_layers.new(name='UVMap').data.foreach_set('uv',uv.ravel().astype('f4'));me.materials.append(MATS['twg'][0]);me.update();ms.append(me)
            cen=np.mean([p for p,_ in SP],0);print('sprays',len(SP))
            for p,d in SP:
                q=bpy.data.objects.new('n',ms[r.integers(len(ms))]);q.location=p;q.rotation_euler=Euler((-d[1]*.8+r.normal()*.2,d[0]*.8+r.normal()*.2,r.random()*6.283));k=.42+.42*r.random();q.scale=(k*.9,k*.9,k*1.35);n=nrm((p-cen)*[.8,.8,1.2]+[0,0,.8]);q.color=(*(n*.5+.5),.42+.85*r.random()*(.45+.55*np.clip((n[2]+1)/2,0,1))+.10);sc.collection.objects.link(q);obs.append(q)
            P.append(obs)
        def fix(k):   # needles take tint and normal from the object
            m,im=MATS['twg'];nt=m.node_tree;N=nt.nodes.new;ln=nt.links.new;oi=N('ShaderNodeObjectInfo');g=[x for x in nt.nodes if x.type=='VERTEX_COLOR'][0]
            for l in list(g.outputs[0].links):
                if k=='c':q=N('ShaderNodeVectorMath');q.operation='SCALE';q.inputs[0].default_value=(1.55,2.05,1.35);ln(oi.outputs['Alpha'],q.inputs['Scale']);ln(q.outputs[0],l.to_socket)
                else:ln(oi.outputs['Color'],l.to_socket)
    AOD[0]=S*.10 if KIND!='pop' else 1.6
    for k in'cn':
        A=Image.new('RGBA',(2048,1024));sc.view_settings.view_transform='Standard' if k=='c' else 'Raw';shade(k)
        if KIND=='pin':fix(k)
        for v,ob in enumerate(P):
            for w,q in enumerate(P):
                for o in q:o.hide_render=w!=v
            for i in range(4):A.paste(shot(f'{TMP}_{v}{k}{i}.png',0,2*math.pi*i/4,S),(i*512,v*512));print(k,v,i,flush=True)
        save(A,k,KIND+('_imp' if k=='c' else '_impn'))
