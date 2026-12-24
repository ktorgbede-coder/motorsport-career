# Rocks, stumps, windfalls (forest_scan.glb, forest_scan_c.jpg, forest_scan_n.jpg) and undergrowth cut-outs (forest_und.webp) from Poly Haven scans, CC0 (forest_get.py fetches them). Heather is generated: no scan of it exists.
import bpy,sys,os,math,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D='/home/user/src/ph/';OUT='/home/user/game/site/a/forest_';TMP=os.environ.get('TMPD','/tmp')
def load(i):
    old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=D+i+'/'+i+'.gltf');ms=sorted([o for o in bpy.data.objects if o not in old and o.type=='MESH'],key=lambda o:o.name)
    for o in ms:mw=o.matrix_world.copy();mw.translation=(0,0,0);o.data.transform(mw);o.parent=None;o.matrix_world.identity()
    for o in list(bpy.data.objects):
        if o not in old and o.type!='MESH':bpy.data.objects.remove(o)
    return ms
if 'und' not in sys.argv:
    bpy.ops.wm.read_factory_settings(use_empty=True);C=Image.new('RGB',(2048,2048));N=Image.new('RGB',(2048,2048),(128,128,255))
    # name, triangles per piece, cell x, y, size in the 2048 picture
    for i,t,x,y,s in(('boulder_01',1500,0,0,1024),('rock_moss_set_01',620,1024,0,1024),('rock_moss_set_02',380,0,1024,1024),('tree_stump_01',900,1024,1024,512),('tree_stump_02',900,1536,1024,512),('dead_tree_trunk',700,1024,1536,512),('dead_tree_trunk_02',1000,1536,1536,512)):
        for k,o in enumerate(load(i)):
            o.name=f'{i}_{k}';bpy.context.view_layer.objects.active=o;n=len(o.data.polygons);w=o.modifiers.new('w','WELD');w.merge_threshold=1e-5;bpy.ops.object.modifier_apply(modifier='w');n=len(o.data.polygons);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,t/n);bpy.ops.object.modifier_apply(modifier='d');u=o.data.uv_layers[0].data;a=np.empty(len(u)*2,'f4');u.foreach_get('uv',a);a=a.reshape(-1,2);print(o.name,n,len(o.data.polygons),a.min(0),a.max(0),[round(v,2) for v in o.dimensions]);a=np.clip(a,.002,.998);a[:,0]=(x+a[:,0]*s)/2048;a[:,1]=1-(y+(1-a[:,1])*s)/2048;u.foreach_set('uv',a.ravel());o.data.materials.clear();o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
            for c in list(o.data.color_attributes):o.data.color_attributes.remove(c)
        T=D+i+'/textures/'+i;C.paste(Image.open(T+'_diff_1k.jpg').convert('RGB').resize((s,s),Image.LANCZOS),(x,y));N.paste(Image.open(T+'_nor_gl_1k.jpg').convert('RGB').resize((s,s),Image.LANCZOS),(x,y))
    C.save(OUT+'scan_c.jpg',quality=84);N.resize((1024,1024)).save(OUT+'scan_n.jpg',quality=84);bpy.ops.export_scene.gltf(filepath=OUT+'scan.glb',export_format='GLB',export_materials='NONE',export_animations=False);print('SCAN',[os.path.getsize(OUT+e) for e in('scan.glb','scan_c.jpg','scan_n.jpg')])
# ---- undergrowth
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;S={i:load(i) for i in('fern_02','grass_medium_01','grass_medium_02','fir_sapling','pine_sapling_small','shrub_04','dry_branches_medium_01')}
rg=np.random.default_rng(5)
for o in S['shrub_04']:o.data.transform(__import__('mathutils').Matrix.Translation((-sum(v[0] for v in o.bound_box)/8,-sum(v[1] for v in o.bound_box)/8,0)))
allo=[o for v in S.values() for o in v]
for i,v in S.items():
    im=None
    if os.path.exists(D+i+'/alpha.png'):im=bpy.data.images.load(D+i+'/alpha.png');im.colorspace_settings.name='Non-Color'
    for m in {m for o in v for m in o.data.materials}:
        nt=m.node_tree;b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];ou=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0];Q=nt.nodes.new;e=Q('ShaderNodeEmission');nt.links.new(b.inputs['Base Color'].links[0].from_socket,e.inputs[0]);ao=Q('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.18;ao.samples=4;mr=Q('ShaderNodeMapRange');mr.inputs[3].default_value=.25;mr.inputs[4].default_value=1.15;nt.links.new(ao.outputs['AO'],mr.inputs[0]);nt.links.new(mr.outputs[0],e.inputs[1])
        if im and 'bark' not in m.name:
            t=Q('ShaderNodeTexImage');t.image=im;x=Q('ShaderNodeMixShader');nt.links.new(t.outputs[0],x.inputs[0]);nt.links.new(Q('ShaderNodeBsdfTransparent').outputs[0],x.inputs[1]);nt.links.new(e.outputs[0],x.inputs[2]);nt.links.new(x.outputs[0],ou.inputs[0])
        else:nt.links.new(e.outputs[0],ou.inputs[0])
def put(o,x,y,s,r,tilt=(0,0)):q=o.copy();sc.collection.objects.link(q);q.location=(x,y,0);q.scale=(s,s,s);q.rotation_euler=(tilt[0],tilt[1],r);return q
def many(i,n,r,s0,s1,sq=1,pick=None):
    v=S[i] if pick is None else [S[i][k] for k in pick];return [put(v[rg.integers(len(v))],(rg.random()-.5)*2*r,(rg.random()-.5)*2*r*sq,s0+(s1-s0)*rg.random(),rg.random()*6.28,((rg.random()-.5)*.25,(rg.random()-.5)*.25)) for _ in range(n)]
CELL=[lambda:many('fern_02',5,.16,1.0,1.3),lambda:many('fern_02',3,.12,1.15,1.45,1,(1,2))+many('grass_medium_02',5,.3,.8,1.1),None,lambda:many('grass_medium_02',30,.36,1.0,1.75,.4)+many('grass_medium_01',14,.38,1.2,2,.4),lambda:many('shrub_04',44,.27,.8,1.7,.7),lambda:[put(S['dry_branches_medium_01'][k%3],(rg.random()-.5)*.3,(rg.random()-.5)*.3,.75,k*2.1,((rg.random()-.2)*.9,(rg.random()-.5)*.6)) for k in range(9)]+many('grass_medium_01',10,.35,.9,1.5,.4),lambda:[put(S['fir_sapling'][0],0,0,.76,.4)],lambda:[put(S['pine_sapling_small'][1],0,0,.82,1.2)]]
for o in allo:o.hide_render=True
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=1.04;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;co.location=(0,-20,.505);co.rotation_euler=(math.pi/2,0,0)
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.cycles.transparent_max_bounces=48;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.view_settings.view_transform='Standard';sc.render.threads_mode='FIXED';sc.render.threads=1
P=OUT+'und.webp';A=np.zeros((1024,2048,4));A[0:512,1024:1536]=np.array(Image.open(TMP+'/und2.png').convert('RGBA'))  # cell 2: heather from forest_tex.py
for i,f in enumerate(CELL):
    if f:
        qs=f()
        for q in qs:q.hide_render=False
        p=TMP+f'/undS{i}.png';sc.render.filepath=p;bpy.ops.render.render(write_still=True);a=np.array(Image.open(p).convert('RGBA')).astype(float)
        for q in qs:bpy.data.objects.remove(q)
    else:
        a=A[0:512,1024:1536].copy();g=a[...,:3].mean(-1,keepdims=True);a[...,:3]=(g+(a[...,:3]-g)*.62)*.80  # real heather is greyer
    if i==4:a[...,:3]*=np.array([.66,.92,.62])  # bilberry: greener and darker than the shrub it is made of
    al=a[...,3]/255;s=0;w=0
    for g in(3,14,60):k=gaussian_filter(al,g)[...,None]+1e-6;c=np.stack([gaussian_filter(a[...,j]*al,g) for j in range(3)],-1)/k;t=np.clip(k*200,0,1) if g<60 else 1;s=s+c*t*(1-w);w=w+t*(1-w)
    a[...,:3]=np.where(al[...,None]>.35,a[...,:3],s);A[i//4*512:i//4*512+512,i%4*512:i%4*512+512]=a;m=al>.5;print(i,al.mean(),((a[...,:3][m]/255)**2.2).mean(0))
Image.fromarray(np.clip(A,0,255).astype('u1')).save(P,quality=84,method=6);print('UND',os.path.getsize(P))
