# quick look at a mesh file with Cycles: python3 -I prev.py x.npz out.png [views]
import bpy,numpy as np,sys,math
from mathutils import Vector
z=np.load(sys.argv[1]);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
C=lambda v:np.stack([v[:,0],-v[:,2],v[:,1]],1)
def add(v,f,col,ro=.8):
    me=bpy.data.meshes.new('x');me.from_pydata(C(v).tolist(),[],f.tolist());me.shade_smooth();o=bpy.data.objects.new('x',me);sc.collection.objects.link(o);m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=ro;me.materials.append(m)
for k,col in(('v',(.75,.75,.76)),):add(z[k],z['f'],col)
for i in range(9):
    if f'v{i}' in z:add(z[f'v{i}'],z[f'f{i}'],[(.7,.45,.33),(.05,.05,.06),(.6,.1,.1)][i%3])
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.6,.75,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
l=bpy.data.lights.new('l','SUN');l.energy=4;l.angle=.02;lo=bpy.data.objects.new('l',l);lo.rotation_euler=(math.radians(50),0,math.radians(-50));sc.collection.objects.link(lo)
ca=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',ca);sc.collection.objects.link(co);sc.camera=co;ca.lens=80
sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False;sc.render.threads_mode='FIXED';sc.render.threads=2;sc.render.resolution_x=520;sc.render.resolution_y=900;sc.view_settings.view_transform='Standard'
from PIL import Image;V=eval(sys.argv[3]) if len(sys.argv)>3 else [(0,4.6,.9),(150,4.6,.9),(35,2.2,1.2)];I=[]
for i,(a,d,h) in enumerate(V):
    a=math.radians(a);p=Vector((math.sin(a)*d,-math.cos(a)*d,h+.1));co.location=p;co.rotation_euler=(Vector((0,0,h))-p).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'/tmp/pv{i}.png';bpy.ops.render.render(write_still=True);I.append(Image.open(f'/tmp/pv{i}.png').convert('RGB'))
W=Image.new('RGB',(520*len(I),900));[W.paste(im,(520*i,0)) for i,im in enumerate(I)];W.save(sys.argv[2])
