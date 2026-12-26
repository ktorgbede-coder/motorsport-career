# quick look in Cycles: python3 prev.py <lod> <out prefix> <view,view..> [w h samples]
import bpy,sys,math,json
from lib import MAT
from mathutils import Vector
L,out,views=sys.argv[1:4];W,H,S=[int(x) for x in (sys.argv[4:7] or (1200,675,20))]
bpy.ops.wm.open_mainfile(filepath=f'/tmp/procar/pro{L}.blend');sc=bpy.context.scene
for o in list(sc.objects):
    o.hide_render=False
    g,m=o.name.split(':')
    if g in('F_whL','R_whL'):q=o.copy();q.location.x*=-1;q.rotation_euler=(0,0,math.pi);sc.collection.objects.link(q)
    if g.startswith('belts') and 'nobelt' in sys.argv:o.hide_render=True
    
    if 'open' in sys.argv and g=='drs':import mathutils as mu;P=mu.Vector((0,.738,.902));o.matrix_world=mu.Matrix.Translation(P)@mu.Matrix.Rotation(math.radians(-33),4,'X')@mu.Matrix.Translation(-P)
    t=o.data.materials[0];t.use_nodes=True;n=t.node_tree;b=n.nodes.get('Principled BSDF');c,me,ro,co,la=MAT[m];c=[.42,.02,.03] if m=='paint' else [.05,.05,.05] if m in('tyrew','decal') else c
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=me;b.inputs['Roughness'].default_value=ro;b.inputs['Coat Weight'].default_value=co
    if 'red' in sys.argv:
        g_=n.nodes.new('ShaderNodeNewGeometry');mx=n.nodes.new('ShaderNodeMixShader');e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(0,1,0,1);n.links.new(g_.outputs['Backfacing'],mx.inputs[0]);n.links.new(b.outputs[0],mx.inputs[1]);n.links.new(e.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],n.nodes['Material Output'].inputs[0])
if 'drv' in sys.argv:
    for p in json.load(open('/tmp/procar/drv.json')):
        me=bpy.data.meshes.new(p['name']);i=p['i'];me.from_pydata([(a,-c,b) for a,b,c in p['v']],[],[tuple(int(x) for x in i[k:k+3]) for k in range(0,len(i),3)]);o=bpy.data.objects.new('d',me);sc.collection.objects.link(o);m=bpy.data.materials.new('d');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=dict(suit=(.6,.6,.6,1),helmet=(.1,.3,.7,1)).get(p['name'],(.02,.02,.02,1));me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
me=bpy.data.meshes.new('g');me.from_pydata([(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[],[(0,1,2,3)]);o=bpy.data.objects.new('g',me);sc.collection.objects.link(o);m=bpy.data.materials.new('g');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.09,.09,.09,1);me.materials.append(m)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;n=w.node_tree;e=n.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load('/home/user/game/rc18/a/day.hdr');n.links.new(e.outputs[0],n.nodes['Background'].inputs[0]);n.nodes['Background'].inputs[1].default_value=.8
V=dict(side=((9,.55,1.62),(0,.45,1.62),31),top=((0,10,1.6),(0,0,1.61),30),front=((0,.6,12),(0,.45,1),11),rear=((0,.7,-8),(0,.45,1),14),q=((3.9,1.5,6.8),(0,.38,1.9),32),rq=((3.4,1.5,-3.6),(0,.42,1.1),33),
 fw=((1.35,.72,5.3),(.28,.18,3.6),32),nose=((1.2,.95,5.1),(0,.35,3.3),32),wh=((1.95,.62,4.15),(.65,.33,2.92),26),rw=((1.5,1.15,-2.2),(0,.55,-.3),34),rwo=((1.5,1.15,-2.2),(0,.55,-.3),34),inlet=((1.6,.65,3.6),(.45,.38,1.6),30),under=((.75,.10,-2.3),(0,.25,-.2),34),
 cp=((0,.80,1.44),(0,.58,2.07),62),over=((1.1,1.75,.45),(0,.62,1.7),38),cs=((.0,1.6,3.0),(0,.5,1.6),30),mir=((1.3,1.0,2.9),(.40,.68,1.85),30),pod=((2.6,1.5,-.1),(.3,.4,1.0),36),air=((.8,1.15,2.3),(0,.85,1.1),30),below=((2.0,-1.6,3.2),(0,.1,1.4),52))
B=lambda a:Vector((a[0],-a[2],a[1]))
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(c);sc.camera=c
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=2;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='AgX';sc.render.image_settings.file_format='JPEG';sc.render.threads_mode='FIXED';sc.render.threads=4
for v in views.split(','):
    p,t,f=V[v];p,t=B(p),B(t);c.location=p;c.rotation_euler=((t-p).to_track_quat('-Z','Y') if v!='top' else (t-p).to_track_quat('-Z','X')).to_euler();c.data.angle=math.radians(f*1.35);sc.render.filepath=f'{out}_{v}.jpg';bpy.ops.render.render(write_still=True)
