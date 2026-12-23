# Shrubs and rocks of the coast venue from Poly Haven scans (CC0): searsia_burchellii, searsia_lucida, wild_rooibos_bush, othonna_cerarioides as pictures from four sides (species sheets for world.js), namaqualand_boulders_01 and coast_land_rocks_03 as light meshes.
# python3 coast_shrub.py <folder with the models> mac|dry|rocks
import bpy,numpy as np,math,sys,os,glob
from PIL import Image
from scipy.ndimage import gaussian_filter
D,K=sys.argv[1:3];OUT='/home/user/game/site/a/coast_';TMP=os.environ.get('TMPD','/tmp')+'/sh_'+K
def load(n):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=glob.glob(f'{D}/{n}/*.gltf')[0]);return {o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
def bleed(a,al):
    s=0;w=0
    for g in(3,14,60):
        k=gaussian_filter(al[...,0],g)[...,None]+1e-6;c=np.stack([gaussian_filter(a[...,i]*al[...,0],g) for i in range(3)],-1)/k;t=np.clip(k*200,0,1) if g<60 else 1;s=s+c*t*(1-w);w=w+t*(1-w)
    return np.where(al>.35,a[...,:3],s)
if K!='rocks':
    # model, object, picture width in metres, brightness
    W=dict(mac=[('searsia_burchellii','searsia_burchellii_medium_LOD0',4.0,(1.25,1.35,1.0)),('searsia_lucida','searsia_lucida_a_LOD0',4.0,(1.2,1.25,1.0))],dry=[('wild_rooibos_bush','wild_rooibos_bush_a',1.1,(1.2,1.05,.8)),('othonna_cerarioides','othonna_cerarioides_b',2.2,(1.2,1.2,1.0))])[K]
    LG=dict(searsia_burchellii=(1.3,1.5,1.0),wild_rooibos_bush=(1.9,1.7,1.0))
    IM={k:Image.new('RGBA',(2048,1024)) for k in'cn'}
    for row,(n,name,_,gain) in enumerate(W):
        ob=load(n);sc=bpy.context.scene;o=ob[name];[bpy.data.objects.remove(x) for k,x in ob.items() if k!=name];o.location=(0,0,0);bpy.context.view_layer.update();bb=np.array(o.bound_box);c=(bb.min(0)+bb.max(0))/2;S=max(np.hypot(*(bb.max(0)-bb.min(0))[:2]),bb[:,2].max())*1.02;print('>>',n,name,'width of the picture',round(S,2),'height',round(bb[:,2].max(),2))
        cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=S;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;sc.render.engine='CYCLES';sc.cycles.samples=20;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.render.image_settings.color_mode='RGBA';sc.cycles.transparent_max_bounces=32;sc.render.threads_mode='FIXED';sc.render.threads=2
        src={}
        for m in o.data.materials:
            b=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0];n0=b.inputs['Base Color'].links[0].from_node;tx=[l.from_node for i in n0.inputs for l in i.links if l.from_node.type=='TEX_IMAGE'];print('>>',m.name,n0.type,[t.image.name for t in tx],[np.array(t.image.pixels[:]).reshape(-1,4).mean(0).round(3) for t in tx]);src[m.name]=((tx[0].outputs[0] if tx else b.inputs['Base Color'].links[0].from_socket),b.inputs['Alpha'].links[0].from_socket if b.inputs['Alpha'].links else None)
        for k in'cn':
            sc.view_settings.view_transform='Standard' if k=='c' else 'Raw'
            for m in o.data.materials:
                nt=m.node_tree;N=nt.nodes.new;ln=nt.links.new;out=[x for x in nt.nodes if x.type=='OUTPUT_MATERIAL'][0];e=N('ShaderNodeEmission')
                if k=='c':
                    q=N('ShaderNodeAmbientOcclusion');q.inputs['Distance'].default_value=S*.12;q.samples=6;p=N('ShaderNodeMapRange');p.inputs[1].default_value=.05;p.inputs[2].default_value=.6;p.inputs[3].default_value=.25;p.inputs[4].default_value=1;ln(q.outputs['AO'],p.inputs[0]);g=N('ShaderNodeVectorMath');g.operation='MULTIPLY';g.inputs[1].default_value=LG.get(n,gain) if 'leaves' in m.name else gain;ln(src[m.name][0],g.inputs[0]);x=N('ShaderNodeVectorMath');x.operation='SCALE';ln(g.outputs[0],x.inputs[0]);ln(p.outputs[0],x.inputs['Scale']);ln(x.outputs[0],e.inputs[0])
                else:
                    g=N('ShaderNodeNewGeometry');a=N('ShaderNodeVectorMath');a.operation='SUBTRACT';a.inputs[1].default_value=(c[0],c[1],bb[:,2].max()*.35);ln(g.outputs['Position'],a.inputs[0]);nn=N('ShaderNodeVectorMath');nn.operation='NORMALIZE';ln(a.outputs[0],nn.inputs[0]);s=N('ShaderNodeVectorMath');s.operation='SCALE';s.inputs['Scale'].default_value=1.3;ln(nn.outputs[0],s.inputs[0]);ad=N('ShaderNodeVectorMath');ln(s.outputs[0],ad.inputs[0]);ln(g.outputs['Normal'],ad.inputs[1]);n2=N('ShaderNodeVectorMath');n2.operation='NORMALIZE';ln(ad.outputs[0],n2.inputs[0])
                    x=N('ShaderNodeVectorTransform');x.vector_type='NORMAL';x.convert_from='WORLD';x.convert_to='CAMERA';ln(n2.outputs[0],x.inputs[0]);q=N('ShaderNodeVectorMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=(.5,.5,-.5);q.inputs[2].default_value=(.5,.5,.5);ln(x.outputs[0],q.inputs[0]);ln(q.outputs[0],e.inputs[0])
                t=N('ShaderNodeBsdfTransparent');mx=N('ShaderNodeMixShader');al=src[m.name][1]
                if al:ln(al,mx.inputs[0])
                elif 'leaves' in m.name or 'twigs' in m.name:gt=N('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=.006;ln(src[m.name][0],gt.inputs[0]);ln(gt.outputs[0],mx.inputs[0])   # the scans keep the space round the leaves black
                else:mx.inputs[0].default_value=1
                ln(t.outputs[0],mx.inputs[1]);ln(e.outputs[0],mx.inputs[2]);ln(mx.outputs[0],out.inputs[0])
            for i in range(4):
                a=2*math.pi*i/4;co.location=(c[0]+math.sin(a)*30,c[1]-math.cos(a)*30,S/2);co.rotation_euler=(math.pi/2,0,a);f=f'{TMP}_{row}{k}{i}.png';sc.render.filepath=f;bpy.ops.render.render(write_still=True);IM[k].paste(Image.open(f).convert('RGBA'),(i*512,row*512))
    for k,A in IM.items():
        a=np.array(A).astype(float);al=a[...,3:]/255
        if k=='c':a[...,:3]=bleed(a,al);Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+K+'_imp.webp',quality=84,alpha_quality=80,method=6)
        else:Image.fromarray(np.where(al>.05,a[...,:3],[128,128,255]).astype('u1')).resize((1024,512)).save(OUT+K+'_impn.jpg',quality=84)
else:
    def grab(o,tris):
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;o.location=(0,0,0)
        m=o.modifiers.new('d','DECIMATE');m.ratio=tris/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier='d');b=np.array(o.bound_box);c=(b.min(0)+b.max(0))/2;o.data.transform(__import__('mathutils').Matrix.Translation((-c[0],-c[1],-b[:,2].min())));[o.data.attributes.remove(a) for a in list(o.data.attributes) if a.name.startswith(('Color','Col','color'))];print('>>',o.name,len(o.data.polygons),o.dimensions[:])
    def save(n,objs):bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in objs];bpy.ops.export_scene.gltf(filepath=OUT+n+'.glb',export_format='GLB',use_selection=True,export_materials='PLACEHOLDER',export_animations=False)
    def pic(n,pat,out,size,q,gain=1):
        a=np.array(Image.open(glob.glob(f'{D}/{n}/textures/*{pat}*')[0]).convert('RGB').resize((size,size),Image.LANCZOS)).astype(float)/255;Image.fromarray((np.clip(a**2.2*gain,0,1)**(1/2.2)*255).astype('u1') if gain!=1 else (a*255).astype('u1')).save(OUT+out,quality=q)
    ob=load('namaqualand_boulders_01');v=[ob[k] for k in sorted(ob)];[grab(o,520) for o in v];save('boul',v);pic('namaqualand_boulders_01','diff','boul_c.jpg',1024,84);pic('namaqualand_boulders_01','nor','boul_n.jpg',1024,82)
    ob=load('coast_land_rocks_03');v=list(ob.values());grab(v[0],5200);save('ledge',v);pic('coast_land_rocks_03','diff','ledge_c.jpg',1024,84);pic('coast_land_rocks_03','nor','ledge_n.jpg',1024,82)
