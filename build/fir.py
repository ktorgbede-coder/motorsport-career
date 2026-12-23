import bpy,sys,numpy as np,math
from PIL import Image
D='/home/user/src/polyhaven-models-nature-2/fir_tree_01/1k/fir_tree_01_1k.gltf'
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=D);sc=bpy.context.scene
ms=sorted([o for o in sc.objects if o.type=='MESH'],key=lambda o:o.name)
def emi(o,kind):
    for m in o.data.materials:
        nt=m.node_tree;b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];outn=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]
        e=nt.nodes.new('ShaderNodeEmission')
        if kind=='c':
            l=b.inputs['Base Color'].links
            if l:nt.links.new(l[0].from_socket,e.inputs[0])
        else:
            g=nt.nodes.new('ShaderNodeNewGeometry');x=nt.nodes.new('ShaderNodeVectorTransform');x.vector_type='NORMAL';x.convert_from='WORLD';x.convert_to='CAMERA';nt.links.new(g.outputs['Normal'],x.inputs[0])
            q=nt.nodes.new('ShaderNodeVectorMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=(.5,.5,-.5);q.inputs[2].default_value=(.5,.5,.5);nt.links.new(x.outputs[0],q.inputs[0]);nt.links.new(q.outputs[0],e.inputs[0])
        t=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader');al=b.inputs['Alpha'].links
        if al:nt.links.new(al[0].from_socket,mx.inputs[0])
        else:mx.inputs[0].default_value=1
        nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(e.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],outn.inputs[0])
cam=bpy.data.cameras.new('c');cam.type='ORTHO';c=bpy.data.objects.new('c',cam);sc.collection.objects.link(c);sc.camera=c
sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.cycles.transparent_max_bounces=32;sc.render.image_settings.color_mode='RGBA'
for kind in 'cn':
    A=Image.new('RGBA',(2048,1024));sc.view_settings.view_transform='Standard' if kind=='c' else 'Raw'
    for v,o in enumerate(ms[:2]):
        for q in ms:q.hide_render=q is not o
        emi(o,kind);mw=np.array(o.matrix_world);bb=np.array([mw@np.r_[p,1] for p in np.array(o.bound_box)])[:,:3];cx,cy=(bb.min(0)+bb.max(0))[:2]/2;H=bb[:,2].max();S=H*1.02;cam.ortho_scale=S
        print(o.name,H,S,flush=True)
        for i in range(4):
            a=2*math.pi*i/4;c.location=(cx+math.sin(a)*60,cy-math.cos(a)*60,S/2);c.rotation_euler=(math.pi/2,0,a);sc.render.filepath=f'/tmp/fir_{kind}{v}{i}.png';bpy.ops.render.render(write_still=True);A.paste(Image.open(sc.render.filepath).convert('RGBA'),(i*512,v*512))
    a=np.array(A).astype(float);al=a[...,3:]/255
    if kind=='c':
        base=(a[...,:3]*al).reshape(-1,3).sum(0)/al.sum();a[...,:3]=np.where(al>.05,a[...,:3],base);Image.fromarray(a.astype('u1')).save('../assets/fir_imp.webp',quality=86);print('base',base)
    else:
        rgb=np.where(al>.05,a[...,:3],[128,128,255]);Image.fromarray(rgb.astype('u1')).resize((1024,512)).save('../assets/fir_impn.jpg',quality=85)
