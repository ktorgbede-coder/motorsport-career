# python3 prev.py <file.npz with name:p,name:f,name:n> <out> <views> [w h samples]
import bpy,sys,math,numpy as np
from mathutils import Vector
src,out,views=sys.argv[1:4];W,H,S=[int(x) for x in (sys.argv[4:7] or (900,520,16))];D=np.load(src)
MAT=dict(paint=((.012,.075,.115),.55,.32,1),glass=((.004,.005,.006),0,.05,1),black=((.012,.012,.013),0,.45,0),gap=((.002,.002,.002),0,.9,0),carbon=((.022,.022,.024),0,.35,.8),rim=((.05,.052,.056),.8,.32,.5),rimc=((.42,.42,.43),1,.28,0),tyre=((.018,.018,.018),0,.8,0),disc=((.35,.34,.33),1,.4,0),cal=((.75,.10,.01),0,.35,.6),head=((.9,.92,1),0,.2,0),amber=((1,.30,.01),0,.3,1),amberg=((1,.30,.01),0,.3,1),green=((.02,.5,.1),0,.3,1),red=((.10,.004,.004),0,.10,1),tail=((1,.02,.01),0,.2,0),lens=((.03,.034,.04),0,.03,1),orange=((.9,.16,.01),0,.4,.5),steel=((.55,.55,.56),1,.3,0),mesh=((.01,.01,.011),0,.6,0),white=((.8,.8,.8),0,.4,0),mirror=((.5,.52,.55),1,.05,0))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
names=[k[:-2] for k in D.files if k.endswith(':p')] or ['paint:']
for nm in names:
    p=D[nm+':p'] if nm+':p' in D.files else D['p'];f=D[nm+':f'] if nm+':f' in D.files else D['f'];me=bpy.data.meshes.new(nm);me.vertices.add(len(p));me.vertices.foreach_set('co',np.stack([p[:,0],-p[:,2],p[:,1]],1).astype('f4').ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.astype('i4').ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(len(f),dtype='i4')*3);me.polygons.foreach_set('loop_total',np.full(len(f),3,'i4'));me.update();me.validate()
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if nm+':n' in D.files:n=D[nm+':n'];me.normals_split_custom_set_from_vertices([(a,-c,b) for a,b,c in n.tolist()])
    m=bpy.data.materials.new(nm);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];c,mt,r,cc=MAT[nm.split(':')[0].split('.')[0]];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=mt;b.inputs['Roughness'].default_value=r;b.inputs['Coat Weight'].default_value=cc;b.inputs['Coat Roughness'].default_value=.04;me.materials.append(m)
    if 'back' in sys.argv:
        n_=m.node_tree;g_=n_.nodes.new('ShaderNodeNewGeometry');mx=n_.nodes.new('ShaderNodeMixShader');e=n_.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(0,1,0,1);n_.links.new(g_.outputs['Backfacing'],mx.inputs[0]);n_.links.new(b.outputs[0],mx.inputs[1]);n_.links.new(e.outputs[0],mx.inputs[2]);n_.links.new(mx.outputs[0],n_.nodes['Material Output'].inputs[0])
    o=bpy.data.objects.new(nm,me);sc.collection.objects.link(o)
me=bpy.data.meshes.new('g');me.from_pydata([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[],[(0,1,2,3)]);o=bpy.data.objects.new('g',me);sc.collection.objects.link(o);m=bpy.data.materials.new('g');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.10,.10,.10,1);me.materials.append(m)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;n=w.node_tree;e=n.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load('/home/user/game/rc18/a/day.hdr');n.links.new(e.outputs[0],n.nodes['Background'].inputs[0]);n.nodes['Background'].inputs[1].default_value=.9
V=dict(q=((3.3,1.35,5.0),(0,.55,.25),36),side=((7.5,1.0,0),(0,.62,0),32),front=((0,.95,7.5),(0,.62,0),17),rq=((-3.4,1.6,-5.0),(0,.58,-.2),36),rear=((0,1.1,-7.5),(0,.65,0),17),top=((0,8.5,0),(0,0,.01),32),nose=((1.4,.95,3.9),(.45,.45,2.1),32),tail=((1.3,1.1,-3.9),(.35,.6,-2.2),34),wheel=((2.3,.65,2.1),(.9,.38,1.38),28),roof=((1.6,1.9,1.6),(0,1.3,-.1),30))
B=lambda a:Vector((a[0],-a[2],a[1]));c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(c);sc.camera=c
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='AgX';sc.render.image_settings.file_format='JPEG';sc.render.threads_mode='FIXED';sc.render.threads=4
for v in views.split(','):
    p,t,f=V[v];p,t=B(p),B(t);c.location=p;c.rotation_euler=((t-p).to_track_quat('-Z','Y') if v!='top' else (t-p).to_track_quat('-Z','X')).to_euler();c.data.angle=math.radians(f*1.3);sc.render.filepath=f'{out}_{v}.jpg';bpy.ops.render.render(write_still=True)
