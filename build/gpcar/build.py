# python3 build.py <lod 0|1|2> [ao samples] [-b save for prev.py] [-v]: builds the Grand Prix car, bakes the shade, writes ../a/chacar<lod>.glb
import bpy,bmesh,sys,struct,time,os
from mech import *
K.LOD=int(sys.argv[1]);AOS=int(sys.argv[2]) if len(sys.argv)>2 else 32;t0=time.time()
build_tub();K.re={'chassis':'pod'};build_pods();build_airbox();K.re={};build_floor();build_fwing();build_rear();J=build_susp();build_tail()
with shift(DZ):build_halo();build_wheel();build_cockpit(J)
ORG['steer']['c']=ORG['steer']['c']+V(0,0,DZ);build_extras()
# the car is drawn on the wheelbase of the smaller class and then drawn out: longer engine bay, longer footwell, longer nose; everything between those places only moves
_s=lambda z,a,b:(lambda t:t*t*(3-2*t))(np.clip((z-a)/(b-a),0,1))
AH=.215
if K.V!='A':      # the noses of the other two schools: B broad, C slim, shorter and higher
    for g,L in parts.items():
        if g.split(':')[0]!='nose':continue
        for i,q in enumerate(L):
            v=q[0].copy();k=_s(v[:,2],3.27,3.72);v[:,0]*=1+(.20 if K.V=='B' else -.13)*k
            if K.V=='C':v[:,1]+=.026*_s(v[:,2],3.27,3.90)*_s(v[:,1],.11,.20);v[:,2]-=.085*_s(v[:,2],3.35,3.96)*_s(v[:,1],.16,.22)
            L[i]=(v,*q[1:])
def WZ(z):return z+AH*_s(z,.30,1.02)+.265*_s(z,2.42,2.86)-.060*_s(z,3.20,3.46)-.012*(1-_s(z,-.40,-.10))
for g,L in parts.items():
    if g.split(':')[0] in('F_whL','R_whL'):continue
    for i,q in enumerate(L):v=q[0].copy();v[:,2]=WZ(v[:,2]);L[i]=(v,*q[1:])
for o in ORG.values():
    for k,x in o.items():
        if k=='axis':continue
        if isinstance(x,np.ndarray):o[k]=x*[1,1,0]+[0,0,WZ(x[2])]
        elif isinstance(x,list):o[k]=[y*[1,1,0]+[0,0,WZ(y[2])] for y in x]
FC,RC=ORG['F_whL']['c'],ORG['R_whL']['c'];WB=float(FC[2]-RC[2]);print('wheelbase',WB);print('modelled',round(time.time()-t0,1))
sc=bpy.context.scene
for o in list(sc.objects):bpy.data.objects.remove(o)
Bl=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1)
def turn_out(v,f,u):      # closed pieces: every face made to look outwards; open ones stay as they were made
    _,fi,q=np.unique(np.round(v*3e4).astype('i8'),axis=0,return_index=True,return_inverse=True);q=q.ravel();E={};G=[]
    for i,x in enumerate(f):
        y=[q[k] for k in x];y=[a for k,a in enumerate(y) if a!=y[k-1]]
        if len(set(y))<3 or len(set(y))<len(y):continue
        G.append((i,y))
        for k in range(len(y)):e=tuple(sorted((y[k],y[(k+1)%len(y)])));E[e]=E.get(e,0)+1
    bad=sum(c!=2 for c in E.values())
    if not E or bad>.25*len(E):return f,u,False
    bm=bmesh.new();vs=[bm.verts.new(p) for p in v[fi]];m={}
    for i,y in G:
        try:fc=bm.faces.new([vs[k] for k in y]);m[fc]=(i,y)
        except ValueError:pass
    bm.faces.index_update();bmesh.ops.recalc_face_normals(bm,faces=bm.faces);f=list(f);u=list(u);vol=bm.calc_volume(signed=True)
    for fc,(i,y) in m.items():
        a=[vs.index if 0 else p for p in fc.verts];k=y.index(int(np.argmin([(p.co-a[0].co).length for p in vs]))) if 0 else None
    P={w:k for k,w in enumerate(vs)}
    for fc,(i,y) in m.items():
        o=[P[w] for w in fc.verts];k=y.index(o[0]);same=y[(k+1)%len(y)]==o[1]
        if same==(vol<0):f[i]=f[i][::-1];u[i]=u[i][::-1]
    bm.free();return f,u,(True if bad==0 else 2)
objs={};extra={}
# open skins: the side with more free room in front of it is the one people see; turn the others round
from mathutils.bvhtree import BVHTree as BT
def look_out():
    vs=[];fs=[];o=0;at=lambda g:(np.array(ORG[g.split(':')[0]]['c']) if ORG.get(g.split(':')[0],{}).get('kind')=='wheel' else np.zeros(3))
    for g,L in parts.items():
        if g.startswith('belts'):continue
        for v,f,*_ in L:
            w=v+at(g);vs.append(w);fs+=[[i+o for i in x] for x in f if len(set(x))==len(x)];o+=len(v)
            if at(g).any():vs.append(w*[-1,1,1]);fs+=[[i+o for i in x] for x in f if len(set(x))==len(x)];o+=len(v)
    T=BT.FromPolygons(np.concatenate(vs).tolist(),fs);free=lambda p,d:(lambda h:.5 if h is None else min(h,.5))(T.ray_cast(Vector(p+d*4e-4),Vector(d),.5)[3])
    for g,L in parts.items():
        for n,(v,f,u,t,sa,nor) in enumerate(L):
            if nor is not None or not f:continue
            f2,u2,cl=turn_out(v,f,u) if sa<1000 else (f,u,False)
            if cl is True or g.startswith('belts') or g.endswith((':gap',':bolt')):continue
            if cl==2:f,u=f2,u2;L[n]=(v,f,u,t,sa+1000,nor)
            q=np.unique(np.round(v*3e4).astype('i8'),axis=0,return_inverse=True)[1].ravel();par=list(range(q.max()+1))
            def root(a):
                while par[a]!=a:par[a]=par[par[a]];a=par[a]
                return a
            for x in f:
                for k in x[1:]:par[root(q[k])]=root(q[x[0]])
            C={}
            for i,x in enumerate(f):C.setdefault(root(q[x[0]]),[]).append(i)
            f=list(f);u=list(u);ch=False
            for idx in C.values():
                A=B=0
                for i in idx[::max(1,len(idx)//50)]:
                    p=v[f[i]]+at(g);nn=np.zeros(3)
                    for k in range(1,len(p)-1):nn+=np.cross(p[k]-p[0],p[k+1]-p[0])
                    l=np.linalg.norm(nn)
                    if l<1e-9:continue
                    nn/=l;c=p.mean(0);s=nrm(p[1]-p[0]);s2=np.cross(nn,s)
                    for d in(nn,nrm(nn+s*.8),nrm(nn-s*.8),nrm(nn+s2*.8),nrm(nn-s2*.8)):A+=free(c,d);B+=free(c,-d)
                if B>1.5*A+1e-6:
                    print('turned',g,len(idx),v[f[idx[0]]].mean(0).round(2),round(A/max(B,1e-9),2));ch=True
                    for i in idx:f[i]=list(f[i])[::-1];u[i]=np.asarray(u[i])[::-1]
            if ch:L[n]=(v,f,u,t,sa%1000+1000,nor)
look_out()
for g,L in parts.items():
    vs=[];fs=[];uv=[];tt=[];sh=[];nr=[];o=0;hasn=False
    for v,f,u,t,sa,nor in L:
        k=[i for i,x in enumerate(f) if len(set(x))==len(x)];f=[f[i] for i in k];u=[u[i] for i in k]
        if nor is None:
            f,u,cl=turn_out(v,f,u) if sa<1000 else (f,u,True)
            if '-o' in sys.argv and not cl:print('open',g,len(f),v.mean(0).round(2))
        vs.append(v);fs+=[[i+o for i in x] for x in f];uv+=u;tt.append(t);sh+=[sa%1000]*len(f);nr.append(np.zeros_like(v) if nor is None else nor);hasn|=nor is not None;o+=len(v)
    v=np.concatenate(vs);me=bpy.data.meshes.new(g);me.from_pydata(Bl(v).tolist(),[],fs);assert len(me.polygons)==len(fs),g
    me.uv_layers.new(name='UVMap').data.foreach_set('uv',np.concatenate(uv).ravel().astype('f4'));t=np.concatenate(tt)
    me.color_attributes.new('T','FLOAT_COLOR','POINT').data.foreach_set('color',np.c_[t,np.ones(len(t))].ravel().astype('f4'))
    n=np.concatenate(nr);me.color_attributes.new('N','FLOAT_COLOR','POINT').data.foreach_set('color',np.c_[n,np.zeros(len(n))].ravel().astype('f4'))
    me.polygons.foreach_set('use_smooth',[True]*len(fs));bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table()
    for e in bm.edges:
        if len(e.link_faces)==2 and math.degrees(e.calc_face_angle(0))>max(sh[p.index] for p in e.link_faces):e.smooth=False
    bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(g,me);sc.collection.objects.link(ob);me.materials.append(bpy.data.materials.new(g));objs[g]=ob
    c=ORG.get(g.split(':')[0])
    if c and c['kind']=='wheel':ob.location=Bl(c['c'][None])[0]
TARGET={1:62000,2:7600}.get(K.LOD)
nt=lambda ob:sum(len(p.vertices)-2 for p in ob.data.polygons);tot=lambda:sum(nt(o)*(2 if n.split(':')[0] in('F_whL','R_whL') else 1) for n,o in objs.items())
print('before',tot())
def modify(ob,**k):
    ty=k.pop('type');m=ob.modifiers.new('m',ty)
    for a,b in k.items():setattr(m,a,b)
    bpy.context.view_layer.objects.active=ob
    with bpy.context.temp_override(object=ob,active_object=ob):bpy.ops.object.modifier_apply(modifier='m')
if TARGET and tot()>TARGET:
    r=TARGET/tot()
    for g,ob in objs.items():
        m=g.split(':')[1];n=nt(ob);k=min(1,r*(1.5 if m=='paint' else .75 if m in('bolt','steel','alloy','cast') else 1))
        if K.LOD==2 and (g=='rwing:paint' or m=='tyrew'):continue      # its pictures would run into one another
        if n>40 and k<.98:modify(ob,type='DECIMATE',ratio=k,use_collapse_triangulate=True)
if K.LOD==0:
    for g,ob in objs.items():
        q,m=g.split(':');k=.52 if m in('steel','alloy','anoblack','black','carbonm','cast','caliper','anored','hose','disch','gap') else .62 if m=='bolt' or m=='carbon' and q!='chassis' else .74 if m=='carbon' else 1
        if k<1 and nt(ob)>60:modify(ob,type='DECIMATE',ratio=k,use_collapse_triangulate=True)
for g,ob in objs.items():
    if g=='rwing:paint' or g.split(':')[1] not in('paint','tyre','tyrew'):modify(ob,type='WEIGHTED_NORMAL',keep_sharp=True,weight=60)
# ---- shade per point
def bake():
    ex=[]
    me=bpy.data.meshes.new('gr');me.from_pydata([(-6,-9,0),(6,-9,0),(6,6,0),(-6,6,0)],[],[(0,1,2,3)]);o=bpy.data.objects.new('gr',me);sc.collection.objects.link(o);ex.append(o)
    for g,ob in list(objs.items()):
        if g.split(':')[0] in('F_whL','R_whL'):o=ob.copy();o.location.x*=-1;o.rotation_euler=(0,0,math.pi);sc.collection.objects.link(o);ex.append(o)
        if g.startswith('belts'):ob.hide_render=True
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=AOS;sc.render.threads_mode='FIXED';sc.render.threads=3;sc.render.bake.target='VERTEX_COLORS'
    if not sc.world:sc.world=bpy.data.worlds.new('w')
    sc.world.light_settings.distance=.6;bpy.ops.object.select_all(action='DESELECT')
    for g,ob in objs.items():
        me=ob.data;a=me.color_attributes.new('AO','FLOAT_COLOR','POINT');me.color_attributes.active_color=a;me.materials[0].use_nodes=True
        ob.hide_render=False;ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.bake(type='AO');ob.select_set(False)
        if g.startswith('belts'):ob.hide_render=True
    for o in ex:bpy.data.objects.remove(o)
def from_high():      # smooth shading for the light models: direction and shade are read off the near model, so thinned panels keep their curves
    from mathutils import geometry
    with bpy.data.libraries.load(f'/tmp/gpcar/gp0{K.V}.blend',link=False) as (a,b):b.objects=[n for n in a.objects if n in objs]
    for h in b.objects:
        g=h.name.rsplit('.',1)[0] if h.name not in objs or objs[h.name] is not h else h.name
        if g not in objs or objs[g] is h:continue
        A=h.data;A.calc_loop_triangles();V_=[v.co.copy() for v in A.vertices];tr=[tuple(x.vertices) for x in A.loop_triangles];lo=[tuple(x.loops) for x in A.loop_triangles];T=BT.FromPolygons(V_,tr);CN=[c.vector.copy() for c in A.corner_normals];ao=np.empty(len(V_)*4,'f4');A.color_attributes['AO'].data.foreach_get('color',ao);ao=ao[::4]
        me=objs[g].data;own=me.color_attributes['AO'].data;sm=g.split(':')[1] in('paint','carbon','carbonm','tyre','tyrew','foam','suede','rimlip');N=[c.vector.copy() for c in me.corner_normals];S_=[[0,0] for _ in me.vertices];rad=.03 if K.LOD==1 else .06
        for f in me.polygons:
            for li in f.loop_indices:
                vi=me.loops[li].vertex_index;c=me.vertices[vi].co;best=None
                for p,n,i,d in T.find_nearest_range(c.lerp(f.center,.04),rad):
                    if n.dot(f.normal)>.55 and (best is None or d<best[1]):best=(p,d,i)
                if not best:continue
                p,d,i=best;w=geometry.barycentric_transform if 0 else None;a,b_,c_=[V_[k] for k in tr[i]];e0,e1,e2=b_-a,c_-a,p-a;d00,d01,d11,d20,d21=e0.dot(e0),e0.dot(e1),e1.dot(e1),e2.dot(e0),e2.dot(e1);q=d00*d11-d01*d01
                if abs(q)<1e-16:continue
                v=min(1,max(0,(d11*d20-d01*d21)/q));w=min(1-v,max(0,(d00*d21-d01*d20)/q));u=1-v-w;S_[vi][0]+=ao[tr[i][0]]*u+ao[tr[i][1]]*v+ao[tr[i][2]]*w;S_[vi][1]+=1
                if sm:
                    x=CN[lo[i][0]]*u+CN[lo[i][1]]*v+CN[lo[i][2]]*w
                    if x.length>.2 and x.dot(f.normal)>.15:N[li]=x.normalized()
        for i,(s,k) in enumerate(S_):
            if k:own[i].color=(s/k,)*3+(1,)
        if sm:me.normals_split_custom_set(N)
    for h in b.objects:bpy.data.objects.remove(h)
if AOS:
    bake()
    me=objs['pod:paint'].data;A_=me.color_attributes['AO'].data      # skin hidden under the louvre blades bakes black and would stain the skin round about
    for v,a in zip(me.vertices,A_):
        if .20<abs(v.co.x)<.70 and .48<-v.co.y<1.03 and v.co.z>.42 and a.color[0]<.93:a.color=(.93,.93,.93,1)
    for m in('carbon','carbonm'):        # the diffuser gets light back from the road, which the bake does not know
        me=objs['chassis:'+m].data
        for v,a in zip(me.vertices,me.color_attributes['AO'].data):
            if v.co.y>-.35 and v.co.z<.36 and abs(v.co.x)<.60:
                a.color=(max(a.color[0],.58),)*3+(1,)
                if m=='carbon' and v.normal.z<.3:me.color_attributes['T'].data[v.index].color=(1.95,1.95,1.95,1)
    if K.LOD:from_high()
print('baked',round(time.time()-t0,1))
# ---- file
bufs=[];views=[];accs=[];meshes=[];nodes=[];off=0;stat={}
def view(a,target=None,stride=None):
    global off
    b=a.tobytes();b+=b'\0'*(-len(b)%4);v=dict(buffer=0,byteOffset=off,byteLength=len(b));off+=len(b)
    if target:v['target']=target
    if stride:v['byteStride']=stride
    bufs.append(b);views.append(v);return len(views)-1
un=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1);js=lambda o:{k:js(v) for k,v in o.items()} if isinstance(o,dict) else [js(x) for x in o] if isinstance(o,(list,tuple)) else [round(float(x),5) for x in o] if isinstance(o,np.ndarray) else o
for g,ob in objs.items():
    me=ob.data;me.calc_loop_triangles();nl=len(me.loops);lv=np.empty(nl,'i4');me.loops.foreach_get('vertex_index',lv);get=lambda c,k,n,w:(lambda a:(c.foreach_get(k,a),a.reshape(-1,w))[1])(np.empty(n*w,'f4'))
    co=get(me.vertices,'co',len(me.vertices),3);cn=get(me.corner_normals,'vector',nl,3);uv=get(me.uv_layers['UVMap'].data,'uv',nl,2);col=lambda k:get(me.color_attributes[k].data,'color',len(me.vertices),4)
    Tt=col('T')[:,:3];ao=col('AO')[:,0] if AOS else np.ones(len(Tt));N0=col('N')[:,:3];tri=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('loops',tri);gr,m=g.split(':');c,metal,rough,coat,layer=MAT[m]
    P,N,U,C=un(co)[lv],un(cn),uv.copy(),np.c_[Tt/2,ao][lv];ov=N0[lv];C[:,3]=np.maximum(C[:,3],.85) if m=='core' else C[:,3];h=np.linalg.norm(ov,axis=1)>.3;N[h]=ov[h];N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    hi=m in('paint','tyre','tyrew','glass','carbon');key=np.c_[np.round(P*1e5),np.round(N*(400 if hi else 100)),np.round(U*8192),np.round(C*255)].astype('i4');_,fi,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);idx=inv.ravel()[tri]
    q=idx.reshape(-1,3);PP=P[fi];q=q[np.linalg.norm(np.cross(PP[q[:,1]]-PP[q[:,0]],PP[q[:,2]]-PP[q[:,0]]),axis=1)>1e-12];idx=q.ravel()
    o=np.argsort(np.unique(idx,return_index=True)[1]);u_=np.unique(idx)[o];re=np.full(len(fi),-1);re[u_]=np.arange(len(u_));idx=re[idx];s_=fi[u_];P,N,U,C=P[s_],N[s_],U[s_],C[s_];n=len(P)
    mid=(P.max(0)+P.min(0))/2;k_=float(np.abs(P-mid).max())+1e-6;p_=np.zeros((n,4),'<i2');p_[:,:3]=np.round((P-mid)/k_*32767);at={}
    def acc(a,cty,ty,norm,st,**k):accs.append(dict(bufferView=view(a,34962,st),componentType=cty,count=n,type=ty,**({'normalized':True} if norm else {}),**k));return len(accs)-1
    at['POSITION']=acc(p_,5122,'VEC3',True,8,min=(p_[:,:3].min(0)).tolist(),max=(p_[:,:3].max(0)).tolist())
    nn=np.zeros((n,4),'<i2' if hi else 'i1');nn[:,:3]=np.round(N*(32767 if hi else 127));at['NORMAL']=acc(nn,5122 if hi else 5120,'VEC3',True,8 if hi else 4)
    ex=dict(group=gr,mat=[*[round(x,4) for x in c],metal,rough,coat,layer if not isinstance(layer,str) else LAYERS.index(layer)])
    if layer in(-1,-3) or m=='screen':at['TEXCOORD_0']=acc(np.ascontiguousarray(np.round(np.clip(U,0,1)*65535).astype('<u2')),5123,'VEC2',True,4)
    else:
        U=U-np.floor(U.min(0));k=float(max(np.abs(U).max(),1e-6))/32767;ex['uv']=k;at['TEXCOORD_0']=acc(np.ascontiguousarray(np.round(U/k).astype('<i2')),5122,'VEC2',False,4)
    at['COLOR_0']=acc(np.round(np.clip(C,0,1)*255).astype('u1'),5121,'VEC4',True,4);big=n>65535
    accs.append(dict(bufferView=view(idx.astype('<u4' if big else '<u2'),34963),componentType=5125 if big else 5123,count=len(idx),type='SCALAR'));meshes.append(dict(name=g,primitives=[dict(attributes=at,indices=len(accs)-1)]))
    if gr in ORG:ex['joint']=js(ORG[gr])
    elif gr[:-1]+'L' in ORG:
        fl=lambda o:{k:fl(v) for k,v in o.items()} if isinstance(o,dict) else [fl(x) for x in o] if isinstance(o,(list,tuple)) else o*[-1,1,1] if isinstance(o,np.ndarray) else (o[:-1]+'R' if isinstance(o,str) and o[-1]=='L' and o!='wheel' else o)
        ex['joint']=js(fl(ORG[gr[:-1]+'L']))
    nodes.append(dict(mesh=len(meshes)-1,name=g.replace(':','__'),extras=ex,scale=[k_]*3,translation=[float(x) for x in mid]));stat[g]=(len(idx)//3,n)
seat=dict(hip=[.088,.222,1.62+DZ+AH],recline=.33,wheel=js(SW_C+V(0,0,DZ+AH)),axis=js(ORG['steer']['axis']),grip=[.1385,.012],ankle=[.085,.245,2.40+DZ+AH],eye=[0,.785,1.40+DZ+AH],cam_onboard=[0,1.10,1.27],wheelbase=WB,front=js(FC),rear=js(RC))
j=dict(asset=dict(version='2.0',generator='gpcar/build/build.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(nodes))),extras=dict(charts=CH,chartScale=S_,seat=seat,layers=LAYERS,tiles=TILES,sheet='gpcar_sheet',disc=DR))],nodes=nodes,meshes=meshes,accessors=accs,bufferViews=views)
B_=b''.join(bufs);j['buffers']=[dict(byteLength=len(B_))];Jn=json.dumps(j,separators=(',',':')).encode();Jn+=b' '*(-len(Jn)%4)
open(f'/home/user/game/gpcar/a/part/gpcar{K.LOD}{K.V}.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(Jn)+len(B_))+struct.pack('<I4s',len(Jn),b'JSON')+Jn+struct.pack('<I4s',len(B_),b'BIN\0')+B_)
if '-v' in sys.argv:
    print(sorted([(sum(len(x)-2 for x in q[1]),n,tuple(q[0].mean(0).round(2))) for n,L in parts.items() for q in L],reverse=True)[:36])
    agg={}
    for n,(t,p) in stat.items():a,b=n.split(':');k=2 if 'wh' in a else 1;agg[b]=agg.get(b,0)+t*k
    print(sorted(agg.items(),key=lambda x:-x[1]))
    for n,(t,p) in sorted(stat.items(),key=lambda x:-x[1][0])[:40]:print(f'{n:22s}{t:7d}{p:7d}')
print('triangles',sum(t*(2 if n.split(':')[0] in('F_whL','R_whL') else 1) for n,(t,_) in stat.items()),'points',sum(p for _,p in stat.values()),'bytes',28+len(Jn)+len(B_),'s',round(time.time()-t0,1))
bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/gpcar/gp{K.LOD}{K.V}.blend') if '-b' in sys.argv else None
