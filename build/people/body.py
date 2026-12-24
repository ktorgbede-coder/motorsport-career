# Bodies in clothes. The body itself never leaves this step: the race suit is a cloth hung over it here, and only the suit, gloves/hands and boots are written.
import sys;sys.path.insert(0,'/home/user/game/build/people')
import mh,numpy as np,bpy,json,os,math
nrm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
V=lambda *a:np.array(a,float)
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# the skeleton of the game at rest (see podium.py, ceremony.js)
D1=nrm(V(.643,-.766,0));D2=nrm(V(.60,-.78,.17));J={}
for s in(1,-1):
    m=V(s,1,1);sh=V(.172,1.385,-.012);el=sh+D1*.262;wr=el+D2*.245;zc=nrm(V(0,0,1)-D2*D2[2]);pn=nrm(np.cross(D2,zc));pn=pn if pn[0]<0 else -pn
    j=dict(cl=V(.03,1.395,0),sh=sh,el=el,wr=wr,kn=wr+D2*.092,k2=wr+D2*.130,hip=V(.088,.93,0),knee=V(.098,.50,.018),ank=V(.105,.085,-.012),toe=V(.116,.03,.082),zc=zc,pn=pn,d1=D1,d2=D2);J[s]={k:v*m for k,v in j.items()}
NB=26
def bonemap(n):
    s=0 if n.endswith('.L') else 7;l=18 if n.endswith('.L') else 21;b=n.split('.')[0]
    if b in('root','pelvis','spine05'):return 0
    if b in('spine04','spine03'):return 1
    if b in('spine02','spine01','breast','neck01'):return 2
    if b in('clavicle','shoulder01'):return 4+s
    if b.startswith('upperarm'):return 5+s
    if b.startswith('lowerarm'):return 6+s
    if b=='wrist' or b.startswith('metacarpal'):return 7+s
    if b.startswith('finger1'):return 10+s
    if b.startswith('finger'):return (8 if b.endswith('-1') else 9)+s
    if b.startswith('upperleg'):return l
    if b.startswith('lowerleg'):return l+1
    if b=='foot':return l+2
    if b.startswith('toe'):return 24 if s==0 else 25
    return 3
W0=np.zeros((mh.NV,NB))
for b,l in mh.weights().items():
    a=np.array(l,float)
    if len(a):np.add.at(W0[:,bonemap(b)],a[:,0].astype(int),a[:,1])
W0/=W0.sum(1,keepdims=True)+1e-9
def rot(a,b): # shortest turn from a to b
    a,b=nrm(a),nrm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c+1e-9)
def pose(P,girth=1.): # MakeHuman body (decimetres) onto the rest skeleton, metres
    jt=lambda n:mh.joint(P,n)*.1;L={};hip=(jt('l-upper-leg')+jt('r-upper-leg'))/2;nk=jt('neck');sy=(1.440-.93)/(nk[1]-hip[1])
    shw=abs(jt('l-shoulder')[0]);g=girth*sy;sx=.172/shw*.5+.5*g;Q=P*.1;out=np.zeros_like(P);T=[None]*NB
    def seg(a,b,a2,b2,r): # along the bone its own length, across it the common scale
        d=nrm(b-a);R=rot(b-a,b2-a2);k=np.linalg.norm(b2-a2)/np.linalg.norm(b-a);S=np.eye(3)*r+np.outer(d,d)*(k-r);return R@S,a2-R@S@a
    tor=np.diag([sx,sy,g]);t0=V(0,.93,0)-tor@hip;t0[2]+=-.004
    for b in(0,1,2,3):T[b]=(tor,t0)
    for s,n,o,l in((1,'l',4,18),(-1,'r',11,21)):
        j=J[s];S_,E_,H_=jt(n+'-shoulder'),jt(n+'-elbow'),jt(n+'-hand');ch=(S_,E_,H_)
        M=np.diag([.172/shw*.5+.5*sx,sy,g]);T[o]=(M,j['sh']-M@S_);T[o+1]=seg(S_,E_,j['sh'],j['el'],g);T[o+2]=seg(E_,H_,j['el'],j['wr'],g)
        # the hand: turned as one piece so that fingers, thumb and palm point where the skeleton has them
        f3=nrm(jt(n+'-finger-3-1')-H_);ax=jt(n+'-finger-2-1')-jt(n+'-finger-5-1');z=nrm(ax-f3*(ax@f3));y=np.cross(f3,z);A=np.stack([f3,z,y],1);B=np.stack([j['d2'],j['zc'],np.cross(j['d2'],j['zc'])],1)
        hs=.092/np.linalg.norm(jt(n+'-finger-3-1')-H_)*.55+.45*g;R=B@A.T*hs
        for k in(3,4,5,6):T[o+k]=(R,j['wr']-R@H_)
        U,K,A_=jt(n+'-upper-leg'),jt(n+'-knee'),jt(n+'-ankle');T[l]=seg(U,K,j['hip'],j['knee'],g);T[l+1]=seg(K,A_,j['knee'],j['ank'],g);R=np.eye(3)*g;T[l+2]=(R,j['ank']-R@A_);T[24 if s>0 else 25]=T[l+2]
    for b in range(NB):
        w=W0[:,b]
        if w.any():out+=w[:,None]*(Q@T[b][0].T+T[b][1])
    for s in(1,-1): # the point of the shoulder sits lower once the arm hangs: take a little off its top and outside
        q=out-J[s]['sh'];a=W0[:,[4,5] if s>0 else [11,12]].sum(1);r_=np.linalg.norm(q,axis=1);k=a*np.exp(-(r_/.085)**2);out[:,1]-=k*np.clip(q[:,1],0,1)*.42;out[:,0]-=k*np.clip(q[:,0]*s,0,1)*.38*s
    return out,g
# ---------------------------------------------------------------- the race suit
def subdiv(v,f,uv,fuv,w,n):
    me=bpy.data.meshes.new('s');me.from_pydata(v.tolist(),[],f.tolist());o=bpy.data.objects.new('s',me);bpy.context.scene.collection.objects.link(o);return o
def boundary_loops(f):
    from collections import Counter
    e=Counter();
    for q in f:
        for a,b in zip(q,np.roll(q,-1)):e[(min(a,b),max(a,b))]+=1
    return np.unique([k for k,c in e.items() if c==1])
def suit(P,g,seed=1,frames=44,grow=.045,name='suit'):
    sel=mh.faces('helper-tights')&(P[mh.F].mean(1)[:,1]>.098);ids=np.unique(mh.F[sel]);inv=np.full(mh.NV,-1);inv[ids]=np.arange(len(ids));f=inv[mh.F[sel]];ft=mh.FT[sel];v=P[ids].copy();w=W0[ids]
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    # body under the cloth, only as an obstacle
    bm=bpy.data.meshes.new('b');bm.from_pydata(v.tolist(),[],f.tolist());bo=bpy.data.objects.new('b',bm);sc.collection.objects.link(bo)
    me=bpy.data.meshes.new('c');me.from_pydata(v.tolist(),[],f.tolist());ul=me.uv_layers.new(name='uv')
    ul.data.foreach_set('uv',mh.T0[ft].reshape(-1));o=bpy.data.objects.new('c',me);sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    # a cut of the cloth without stretch: seams where the pattern pieces of the source end
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT') if bpy.ops.uv.select_all.poll() else None
    bpy.ops.uv.seams_from_islands() if bpy.ops.uv.seams_from_islands.poll() else None
    bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=.01);bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.008);bpy.ops.object.mode_set(mode='OBJECT')
    m=o.modifiers.new('s','SUBSURF');m.levels=2;m.render_levels=2;bpy.ops.object.modifier_apply(modifier='s');m=bo.modifiers.new('s','SUBSURF');m.levels=1;bpy.context.view_layer.objects.active=bo;bpy.ops.object.modifier_apply(modifier='s')
    n=len(o.data.vertices);co=np.zeros(n*3);o.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);no=np.zeros(n*3);o.data.vertices.foreach_get('normal',no);no=no.reshape(-1,3)
    # weights follow through nearest three points of the cage
    from scipy.spatial import cKDTree
    d,i=cKDTree(v).query(co,4);q=1/(d+1e-4)**2;q/=q.sum(1,keepdims=True);w2=(w[i]*q[...,None]).sum(1)
    y=co[:,1];ax=np.abs(co[:,0]);arm=w2[:,[5,6,7,12,13,14]].sum(1);leg=w2[:,[18,19,20,21,22,23]].sum(1)
    j=J[1];qq=np.stack([ax,y,co[:,2]],1);af=(qq-j['el'])@j['d2'];shin=(y<.5)&(arm<.5)
    fit=np.zeros(n)+.010;fit+=.006*sst(.10,.5,leg)*(1-sst(.25,.14,y))+.005*sst(.6,1,arm)*sst(-.20,-.08,af)*(1-sst(.16,.235,af))   # looser over thighs and arms
    fit-=.005*np.exp(-((np.linalg.norm(qq-j['sh'],axis=1))/.08)**2)
    co=co+no*fit[:,None]
    if P[:,1].max()>0: # flat front: cloth bridges the hollows between chest, belly and crotch
        pass
    o.data.vertices.foreach_set('co',co.ravel());o.data.update()
    pin=np.zeros(n);pin=np.maximum(pin,(y>1.452)*1.);pin=np.maximum(pin,sst(.205,.232,af)*(arm>.5));pin=np.maximum(pin,sst(.145,.118,y));belt=np.exp(-((y-1.0)/.016)**2)*(arm<.4);pin=np.maximum(pin,belt*.9)
    vg=o.vertex_groups.new(name='pin')
    for k in np.where(pin>.02)[0]:vg.add([int(k)],float(pin[k]),'REPLACE')
    c=bo.modifiers.new('col','COLLISION');bo.collision.thickness_outer=.004;bo.collision.cloth_friction=12
    cm=o.modifiers.new('cloth','CLOTH');S=cm.settings;S.quality=6;S.mass=.42;S.tension_stiffness=26;S.compression_stiffness=26;S.shear_stiffness=9;S.bending_stiffness=5.;S.tension_damping=8;S.compression_damping=8;S.shear_damping=6;S.air_damping=2;S.vertex_group_mass='pin';S.pin_stiffness=1.;S.shrink_min=-grow;S.shrink_max=-grow
    S.effector_weights.gravity=1;sc.gravity=(0,-9.81,0);cm.collision_settings.distance_min=.004;cm.collision_settings.collision_quality=3;cm.collision_settings.use_self_collision=False;cm.point_cache.frame_start=1;cm.point_cache.frame_end=frames;sc.frame_start=1;sc.frame_end=frames
    for fr in range(1,frames+1):sc.frame_set(fr)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();r=np.zeros(n*3);e.vertices.foreach_get('co',r);r=r.reshape(-1,3)
    fq=np.array([list(p.vertices) for p in o.data.polygons]);u=np.zeros(len(o.data.loops)*2);o.data.uv_layers[0].data.foreach_get('uv',u);u=u.reshape(-1,4,2);print('suit',n,len(fq),'moved',np.linalg.norm(r-co,axis=1).mean(),r.min(0),r.max(0),flush=True)
    return dict(v=r,f=fq,uv=u,w=w2,body=v,bodyf=f)
if __name__=='__main__':
    import time;t=time.time();P,g=pose(mh.macro(14,1.,weight=.42,muscle=.5));print('girth',g)
    S=suit(P,g);print('t',time.time()-t);np.savez('/home/user/game/test/people/suit14.npz',**S)
    # a quick look, dressed
    me=bpy.data.meshes.new('x');me.from_pydata(S['v'][:,[0,2,1]].dot(np.diag([1,-1,1])).tolist(),[],S['f'].tolist());me.shade_smooth();bpy.ops.wm.read_factory_settings(use_empty=True)
