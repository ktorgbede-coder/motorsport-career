# python3 bake.py <kit.json> <out dir> [size] [spp] : light of one garage. Lamps and daylight through the door apart, as a light map for room and large things, per corner for the small ones, and a round view for reflections.
# kit.json comes from test/garage/bench.cjs (EX=export.js). Local space: x from the middle, y from the floor, z from the door line (negative inside).
import bpy,sys,json,base64,numpy as np,math,os,time
src,out=sys.argv[1:3];SZ=int(sys.argv[3]) if len(sys.argv)>3 else 1024;SPP=int(sys.argv[4]) if len(sys.argv)>4 else 128
K=json.load(open(src));os.makedirs(out,exist_ok=True)
A=lambda o,k:np.frombuffer(base64.b64decode(o[k]),np.float32)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SPP;C.max_bounces=6;C.diffuse_bounces=5;C.glossy_bounces=3;C.caustics_reflective=False;C.sample_clamp_indirect=4;S.render.threads_mode='FIXED';S.render.threads=4
S.view_settings.view_transform='Standard'
def conv(p):p=p.reshape(-1,3);return np.stack([p[:,0],-p[:,2],p[:,1]],1)   # y up -> z up
def mesh(name,o,weld=True):
    P=conv(A(o,'position'));N=conv(A(o,'normal')) if 'normal' in o else None
    if weld:
        q=np.round(P*2000).astype(np.int64);_,i0,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);V=P[i0];F=inv.reshape(-1,3)
    else:V=P;F=np.arange(len(P)).reshape(-1,3)
    bad=(F[:,0]==F[:,1])|(F[:,1]==F[:,2])|(F[:,0]==F[:,2])
    if bad.any():   # slivers: keep their place in the list with corners of their own
        k=np.where(bad)[0];V=np.concatenate([V,P.reshape(-1,3,3)[k].reshape(-1,3)]);F=F.copy();F[k]=len(V)-3*len(k)+np.arange(3*len(k)).reshape(-1,3)
    m=bpy.data.meshes.new(name);m.from_pydata(V.tolist(),[],F.tolist());assert len(m.polygons)==len(F),(name,len(m.polygons),len(F))
    if N is not None:m.polygons.foreach_set('use_smooth',[True]*len(F));m.normals_split_custom_set(N.tolist())
    ob=bpy.data.objects.new(name,m);S.collection.objects.link(ob);return ob
def nodes(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;return m,m.node_tree.nodes,m.node_tree.links
def painted(ob,o):
    vc=A(o,'vc').reshape(-1,4).copy();ex=A(o,'ex').reshape(-1,2);c=vc[:,:3].copy();t=vc[:,0]<-.5
    c[t]=np.where(vc[t,0:1]<-1.5,.30,.24)*vc[t,1:2]       # colours of a team: a middling grey
    col=np.concatenate([c,np.ones((len(c),1),np.float32)],1).astype(np.float32);a=ob.data.color_attributes.new('col','FLOAT_COLOR','CORNER');a.data.foreach_set('color',col.ravel())
    b=ob.data.color_attributes.new('mr','FLOAT_COLOR','CORNER');b.data.foreach_set('color',np.stack([ex[:,0],vc[:,3],ex[:,0]*0,ex[:,0]*0+1],1).astype(np.float32).ravel())
    m,n,l=nodes(ob.name);p=n['Principled BSDF'];x=n.new('ShaderNodeVertexColor');x.layer_name='col';y=n.new('ShaderNodeVertexColor');y.layer_name='mr';s=n.new('ShaderNodeSeparateColor');l.new(x.outputs[0],p.inputs['Base Color']);l.new(y.outputs[0],s.inputs[0]);l.new(s.outputs[0],p.inputs['Metallic']);l.new(s.outputs[1],p.inputs['Roughness']);ob.data.materials.append(m)
def flat(ob,c,ro=.5,em=None,st=0):
    m,n,l=nodes(ob.name);p=n['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=ro
    if em:p.inputs['Emission Color'].default_value=(*em,1);p.inputs['Emission Strength'].default_value=st
    ob.data.materials.append(m);return p
big=[];small=None;em=[]
for k,o in K.items():
    if not o.get('position'):continue
    if k=='S.mat':b=mesh(k,o);painted(b,o);big.append((b,'mat'))
    elif k=='S.sign':b=mesh(k,o);flat(b,(.6,.6,.6),.4);big.append((b,'sign'))
    elif k=='S.floor':b=mesh(k,o);flat(b,(.17,.172,.176),.22);big.append((b,'floor'))
    elif k=='D.mat':small=mesh(k,o,False);painted(small,o)
    elif k.endswith('.lamp'):
        b=mesh(k,o,False);pw=A(o,'pw');a=b.data.color_attributes.new('pw','FLOAT_COLOR','CORNER');a.data.foreach_set('color',np.repeat(pw,4).reshape(-1,4).astype(np.float32).ravel());m,n,l=nodes(k);p=n['Principled BSDF'];x=n.new('ShaderNodeVertexColor');x.layer_name='pw';mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=K['meta']['lamp'];l.new(x.outputs[0],mu.inputs[0]);p.inputs['Base Color'].default_value=(.8,.8,.8,1);p.inputs['Emission Color'].default_value=(1,.97,.93,1);l.new(mu.outputs[0],p.inputs['Emission Strength']);b.data.materials.append(m);em.append((p,mu))
    elif k.endswith('.screen'):
        b=mesh(k,o,False);p=flat(b,(.01,.01,.01),.2,(.55,.75,1),K['meta'].get('screen',.5));em.append((p,None))
# outside: the ground of the pit lane, the canopy, the building beside
def box(n,x0,x1,y0,y1,z0,z1,c):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,-(z0+z1)/2,(y0+y1)/2));b=bpy.context.object;b.scale=(x1-x0,z1-z0,y1-y0);b.name=n;flat(b,c,.9);return b
M=K['meta'];w=M['w'];hh=M['top'];box('lane',-60,60,-.3,-.01,.02,40,(.07,.07,.075));box('canopy',-60,60,hh,hh+.3,-14,3.6,(.4,.4,.39))
for e in(-1,1):box('side',*sorted((e*w/2,e*(w/2+30))),0,hh,-14,-.4,(.3,.3,.3))
box('back',-w/2,w/2,0,hh,-M['deep']-.6,-M['deep']-.05,(.2,.2,.2))
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(1,1,1,1)
L0=[(p.inputs['Emission Strength'],p.inputs['Emission Strength'].default_value,mu) for p,mu in em]
def mode(lamps,day):
    bg.inputs[1].default_value=1.0 if day else 0
    for i,v,mu in L0:
        if mu:mu.inputs[1].default_value=M['lamp'] if lamps else 0
        else:i.default_value=v if lamps else 0
# ---- light map
bpy.ops.object.select_all(action='DESELECT')
for b,_ in big:b.select_set(True);b.data.uv_layers.new(name='lm')
cnt={}
bpy.context.view_layer.objects.active=big[0][0]
order=[(b.name,len(b.data.loops)) for b,_ in big]
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(50),island_margin=2.2/SZ,area_weight=0,correct_aspect=False,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin=2.2/SZ,margin_method='FRACTION');bpy.ops.object.mode_set(mode='OBJECT')
img=bpy.data.images.new('lm',SZ,SZ,float_buffer=True,is_data=True)
for b,_ in big:
    m=b.data.materials[0];n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=img;m.node_tree.nodes.active=n
B=S.render.bake;B.use_pass_direct=True;B.use_pass_indirect=True;B.use_pass_color=False;B.margin=6;B.use_clear=True
def px():a=np.empty(SZ*SZ*4,np.float32);img.pixels.foreach_get(a);return a.reshape(SZ,SZ,4)[:,:,:3].mean(2)
ONLY=os.environ.get('ONLY','')
R={}
for nm,(la,da) in {'lamp':(1,0),'day':(0,1)}.items():
    if ONLY=='env':break
    mode(la,da);t=time.time();bpy.ops.object.select_all(action='DESELECT')
    for b,_ in big:b.select_set(True)
    bpy.context.view_layer.objects.active=big[0][0];B.target='IMAGE_TEXTURES';bpy.ops.object.bake(type='DIFFUSE');R[nm]=px().copy();print(nm,'map',R[nm].max(),np.percentile(R[nm],[50,90,99]),round(time.time()-t),flush=True)
    bpy.ops.object.select_all(action='DESELECT');small.select_set(True);bpy.context.view_layer.objects.active=small;d=small.data
    a=d.color_attributes.get('bk') or d.color_attributes.new('bk','FLOAT_COLOR','CORNER');d.color_attributes.active_color=a;B.target='VERTEX_COLORS';C.samples=max(64,SPP*6);t=time.time();bpy.ops.object.bake(type='DIFFUSE');C.samples=SPP
    v=np.empty(len(d.loops)*4,np.float32);d.color_attributes['bk'].data.foreach_get('color',v);R[nm+'D']=v.reshape(-1,4)[:,:3].mean(1);print(nm,'small',R[nm+'D'].max(),np.percentile(R[nm+'D'],[50,90,99]),round(time.time()-t),flush=True)
if ONLY!='env':
    uv={}
    for b,k in big:
        u=np.empty(len(b.data.loops)*2,np.float32);b.data.uv_layers['lm'].data.foreach_get('uv',u);uv[k]=u.reshape(-1,2)
    np.savez(out+'/light.npz',**R,**{'uv_'+k:v for k,v in uv.items()})
# ---- round view for reflections, from the middle of the right-hand bay
mode(1,1);bg.inputs[1].default_value=M.get('envday',.6)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR' if hasattr(cam,'panorama_type') else None
px0=M['probe'];co.location=(px0[0],-px0[2],px0[1]);co.rotation_euler=(math.pi/2,0,0)   # looks along +y of Blender = into the room (-z)
S.render.resolution_x=1024;S.render.resolution_y=512;C.samples=max(SPP,96);C.use_denoising=True
try:C.denoiser='OPENIMAGEDENOISE'
except Exception as e:print(e)
S.render.image_settings.file_format='OPEN_EXR';S.render.filepath=out+'/env.exr';t=time.time();bpy.ops.render.render(write_still=True);print('env',round(time.time()-t),flush=True)
i=bpy.data.images.load(os.path.abspath(out+'/env.exr'));a=np.empty(i.size[0]*i.size[1]*4,np.float32);i.pixels.foreach_get(a);np.save(out+'/env.npy',a.reshape(i.size[1],i.size[0],4)[::-1,:,:3])
