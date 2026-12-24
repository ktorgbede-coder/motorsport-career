import os
# ------------------------------------------------ joining, thinning, shade map, writing the file
bpy.ops.wm.read_factory_settings(use_empty=True) if False else None
sc=bpy.context.scene
for o in list(sc.objects):bpy.data.objects.remove(o)
Bl=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1);objs={}
def signed(v,f):
    E={};vol=0
    for x in f:
        for i in range(len(x)):a,b=x[i],x[(i+1)%len(x)];E[(a,b)]=E.get((a,b),0)+1
        for i in range(1,len(x)-1):vol+=np.dot(v[x[0]],np.cross(v[x[i]],v[x[i+1]]))
    return vol,all((b,a) in E for a,b in E)
for g,L in parts.items():
    vs=[];fs=[];uv=[];tt=[];sh=[];o=0
    for v,f,u,t,sa in L:
        w=v-v.mean(0);
        # same point used twice in a face: drop it
        k=[i for i,x in enumerate(f) if len(set(x))==len(x)];f=[f[i] for i in k];u=[u[i] for i in k]
        # weld test by position for tubes with seams is not needed: only truly closed pieces are turned the right way out
        vol,closed=signed(w,f)
        if closed and vol<0:f=[x[::-1] for x in f];u=[x[::-1] for x in u]
        vs.append(v);fs+=[[i+o for i in x] for x in f];uv+=u;tt.append(t);sh+=[sa]*len(f);o+=len(v)
    v=np.concatenate(vs);me=bpy.data.meshes.new(g);me.from_pydata(Bl(v).tolist(),[],fs);assert len(me.polygons)==len(fs),g
    me.uv_layers.new(name='UVMap').data.foreach_set('uv',np.concatenate(uv).ravel().astype('f4'))
    t=np.concatenate(tt);me.color_attributes.new('T','FLOAT_COLOR','POINT').data.foreach_set('color',np.c_[t,np.ones(len(t))].ravel().astype('f4'))
    me.polygons.foreach_set('use_smooth',[True]*len(fs));bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table()
    for e in bm.edges:
        if len(e.link_faces)==2 and math.degrees(e.calc_face_angle(0))>max(sh[p.index] for p in e.link_faces):e.smooth=False
    bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(g,me);sc.collection.objects.link(ob);ob.location=Bl(NODE[g]['org'][None])[0];objs[g]=ob;me.materials.append(bpy.data.materials.new(g))
if LOD:                                                                                          # the far version keeps shapes, not small parts
    for g,ob in objs.items():
        n=sum(len(p.vertices)-2 for p in ob.data.polygons);t={'frame':900,'black':480,'body':2300,'seat':260,'cast':480,'exhaust':420,'hose':240,'cable':170,'zinc':330,'steel':280,'alloy':420,'tray':90,'tank':150,'decal':200,'core':90,'magnesium':180,'dark':180,'tyreF':400,'tyreR':400,'rimF':200,'rimR':200,'wheelgrip':170,'carbon':80}.get(g,96)
        if n>t:
            m=ob.modifiers.new('d','DECIMATE');m.ratio=t/n;m.use_collapse_triangulate=True;bpy.context.view_layer.objects.active=ob
            with bpy.context.temp_override(object=ob,active_object=ob):bpy.ops.object.modifier_apply(modifier='d')
for g,ob in objs.items():                                                                         # flat faces keep flat light, only the rounded edges bend it
    if g in('body',) or g.startswith(('tyre','mark')):continue
    m=ob.modifiers.new('w','WEIGHTED_NORMAL');m.keep_sharp=True;m.weight=60
    with bpy.context.temp_override(object=ob,active_object=ob):bpy.ops.object.modifier_apply(modifier='w')
# ---- file of the junior kart, for the driver
def readglb(p):
    d=open(p,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:];ty={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'};nc={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c=nc[a['type']];q=np.dtype('<'+ty[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',q.itemsize*c);r=np.lib.stride_tricks.as_strided(np.frombuffer(b,'u1',offset=o,count=st*(a['count']-1)+q.itemsize*c),(a['count'],q.itemsize*c),(st,1)).copy().view(q).reshape(-1,c)
        return r/np.iinfo(q).max if a.get('normalized') else r
    return {j['nodes'][k]['name']:(lambda p:dict(i=acc(p['indices']).ravel(),**{k:acc(v) for k,v in p['attributes'].items()}))(j['meshes'][j['nodes'][k]['mesh']]['primitives'][0]) for k in range(len(j['nodes'])) if 'mesh' in j['nodes'][k]}
KJ=readglb(f'../site/a/kart{LOD}.glb');DRV=['suit','glove','boot','helmet','hblack','visor']
# ---- shade map per point (Cycles), with the driver, the ground and the right hand wheels in place
def bake():
    ex=[]
    def put(v,f,loc=(0,0,0),flip=False):
        me=bpy.data.meshes.new('x');v=np.asarray(v,float)*([-1,1,1] if flip else 1);me.from_pydata(Bl(v+np.array(loc)).tolist(),[],np.asarray(f).tolist());o=bpy.data.objects.new('x',me);sc.collection.objects.link(o);ex.append(o)
    for n in DRV:put(KJ[n]['POSITION'],KJ[n]['i'].reshape(-1,3),(0,.765,.135) if n in('helmet','hblack','visor') else (0,0,0))
    put([(-9,0,-9),(9,0,-9),(9,0,9),(-9,0,9)],[(0,1,2),(0,2,3)])
    dup=[]
    for g,ob in objs.items():
        if NODE[g]['group'] in('F','R','up'):o=ob.copy();o.location.x*=-1;o.scale=(-1,1,1);sc.collection.objects.link(o);dup.append(o)
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=AOS;sc.render.threads_mode='FIXED';sc.render.threads=3;sc.render.bake.target='VERTEX_COLORS'
    if not sc.world:sc.world=bpy.data.worlds.new('w')
    sc.world.light_settings.distance=.45;bpy.ops.object.select_all(action='DESELECT')
    for g,ob in objs.items():
        me=ob.data;a=me.color_attributes.new('AO','FLOAT_COLOR','POINT');me.color_attributes.active_color=a;ob.data.materials[0].use_nodes=True;ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.bake(type='AO');ob.select_set(False)
    for o in ex+dup:bpy.data.objects.remove(o)
if AOS:bake()
# ---- writing
bufs=[];views=[];accs=[];meshes=[];nodes=[];off=0;stat={}
def view(a,target=None,stride=None):
    global off
    b=a.tobytes() if hasattr(a,'tobytes') else a;b+=b'\0'*(-len(b)%4);v=dict(buffer=0,byteOffset=off,byteLength=len(b));off+=len(b)
    if target:v['target']=target
    if stride:v['byteStride']=stride
    bufs.append(b);views.append(v);return len(views)-1
def put(name,pos,nor,uv,col,idx,org,ex,mat):   # uv: whole numbers; multiply by extras.uv for the hard parts, 0 to 1 for body, helmet, visor and the sheet
    n=len(pos);at={};q=lambda a,t,c,ty,norm,st:(accs.append(dict(bufferView=view(a,34962,st),componentType=c,count=n,type=ty,**({'normalized':True} if norm else {}),**({'min':pos.min(0).tolist(),'max':pos.max(0).tolist()} if t=='P' else {}))),len(accs)-1)[1]
    if 1:                                                                                           # whole numbers; the node carries the size, extras.org the turning point
        mid=(pos.max(0)+pos.min(0))/2;k_=float(np.abs(pos-mid).max())+1e-6;p_=np.zeros((n,4),'<i2');p_[:,:3]=np.round((pos-mid)/k_*32767);pos=p_[:,:3];at['POSITION']=q(p_,'P',5122,'VEC3',True,8)
    nn=np.zeros((n,4),'<i2' if name in('body','helmet','visor') else 'i1');mx=np.iinfo(nn.dtype).max;nn[:,:3]=np.round(nor*mx);at['NORMAL']=q(nn,'N',5122 if mx>200 else 5120,'VEC3',True,nn.itemsize*4)
    if uv is not None:
        if ex.get('group') in('body','drv') or ex.get('mat',[0])[-1]==-1:at['TEXCOORD_0']=q(np.ascontiguousarray(np.round(np.clip(uv,0,1)*65535).astype('<u2')),'U',5123,'VEC2',True,4)
        else:k=float(max(np.abs(uv).max(),1e-6))/32767;ex['uv']=k;at['TEXCOORD_0']=q(np.ascontiguousarray(np.round(uv/k).astype('<i2')),'U',5122,'VEC2',False,4)
    at['COLOR_0']=q(np.round(np.clip(col,0,1)*255).astype('u1'),'C',5121,'VEC4',True,4)
    big_=n>65535;accs.append(dict(bufferView=view(idx.astype('<u4' if big_ else '<u2'),34963),componentType=5125 if big_ else 5123,count=len(idx),type='SCALAR'));meshes.append(dict(name=name,primitives=[dict(attributes=at,indices=len(accs)-1,material=mat)]))
    nd=dict(mesh=len(meshes)-1,name=name,extras=ex)
    ex['org']=[round(float(x),5) for x in org];nd['scale']=[k_]*3;nd['translation']=[float(x) for x in mid+org]
    nodes.append(nd);stat[name]=(len(idx)//3,n)
for g,ob in objs.items():
    me=ob.data;me.calc_loop_triangles();nl=len(me.loops);lv=np.empty(nl,'i4');me.loops.foreach_get('vertex_index',lv);co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);cn=np.empty(nl*3,'f4');me.corner_normals.foreach_get('vector',cn);cn=cn.reshape(-1,3);uv=np.empty(nl*2,'f4');me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    def colr(k):a=np.empty(len(me.vertices)*4,'f4');me.color_attributes[k].data.foreach_get('color',a);return a.reshape(-1,4)
    T=colr('T')[:,:3];ao=colr('AO')[:,0] if AOS else np.ones(len(T));mt=NODE[g]['mat'];col,metal,rough,flag,layer=MAT[mt] if g!='body' else ([1,1,1],0,.4,0,'plastic')
    k=max(1.,float(T.max()));base=[round(c*k,4) for c in col]                                       # tints above 1 move into the base colour
    un=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1);tri=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('loops',tri)
    if layer!='sheet' and g!='body':uv=uv-0
    P,N,U,C=un(co)[lv],un(cn),uv.copy(),np.c_[T/k,ao][lv]
    if layer=='sheet' or g=='body':U[:,1]=U[:,1] if layer=='sheet' else 1-U[:,1]
    key=np.c_[np.round(P*2e5),np.round(N*127),np.round(U*4096),np.round(C*255)].astype('i4');_,fi,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();idx=inv[tri]
    # keep points in the order the triangles use them (kinder to the graphics chip)
    o=np.argsort(np.unique(idx,return_index=True)[1]);u_=np.unique(idx)[o];re=np.full(len(fi),-1);re[u_]=np.arange(len(u_));idx=re[idx];s_i=fi[u_];P,N,U,C=P[s_i],N[s_i],U[s_i],C[s_i]
    q=idx.reshape(-1,3);q=q[np.linalg.norm(np.cross(P[q[:,1]]-P[q[:,0]],P[q[:,2]]-P[q[:,0]]),axis=1)>1e-12];idx=q.ravel()
    if g.startswith('tyre'):idx=q[:,::-1].ravel();N=-N                                               # kart.js turns the tyres of kart0 the right way out, so these come the same way
    gr=NODE[g]['group'];org=NODE[g]['org'];ex=dict(group=gr,mat=[*base,metal,rough,flag,LAYERS.index(layer) if layer in LAYERS else -1]);mi=0 if g=='decal' else 1
    if g=='body':ex=dict(group='body')
    if gr=='up':
        a=dict(ex,group='upL');put(g+'L',P,N,U,C,idx,org,a,mi);put(g+'R',P*[-1,1,1],N*[-1,1,1],U,C,idx.reshape(-1,3)[:,::-1].ravel(),org*[-1,1,1],dict(ex,group='upR'),mi)
    else:put(g,P,N,U,C,idx,org,ex,mi)
j=dict(asset=dict(version='2.0',generator='build/kz.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,accessors=accs)
j['materials']=[dict(name='kz_sheet'),dict(name='kz')]
if not LOD:
    im=[view(open(f'{TMP}/{n}.jpg','rb').read()) for n in('sheet','detail')];j['images']=[dict(bufferView=i,mimeType='image/jpeg',name=n) for i,n in zip(im,('sheet','detail'))];j['samplers']=[dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497)];j['textures']=[dict(source=0,sampler=0),dict(source=1,sampler=0)]
    j['materials'][0].update(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.4),normalTexture=dict(index=1))
j['bufferViews']=views;B_=b''.join(bufs);j['buffers']=[dict(byteLength=len(B_))];J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
open(f"{os.environ.get('KZOUT','../test/kz/new')}/kz{LOD}.glb",'wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(B_))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(B_),b'BIN\0')+B_)
for n,(t,p) in sorted(stat.items(),key=lambda x:-x[1][0]):print(f'{n:14s}{t:7d}{p:7d}')
print('triangles',sum(t for t,_ in stat.values()),'points',sum(p for _,p in stat.values()),'bytes',28+len(J)+len(B_))
