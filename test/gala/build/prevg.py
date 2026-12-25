import sys,os;sys.path.insert(0,os.path.dirname(__file__))
import bpy,numpy as np,math
from mathutils import Vector
from body0 import load
T='/home/user/game/test/gala/tmp/';bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=True;sc.render.resolution_x=1300;sc.render.resolution_y=900
COL={0:(.02,.02,.025,.7),1:(.7,.45,.35,.5),2:(.01,.01,.01,.15),3:(.02,.02,.025,.8),4:(.8,.8,.8,.7),5:(.02,.02,.022,.25),6:(.02,.02,.02,.3),7:(.3,.02,.04,.4),8:(.7,.45,.35,.5),9:(.05,.10,.3,.4)}
def mat(k):
    m=bpy.data.materials.new('k%d'%k);m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF');c=COL[k];b.inputs['Base Color'].default_value=(*c[:3],1);b.inputs['Roughness'].default_value=c[3];return m
M=[mat(k) for k in range(10)]
def add(z,dx,ry=0,hide=()):
    v,f,k,n=z['v'],z['f'],z['k'],z['n'];f=f[~np.isin(k[f[:,0]],hide)];c,s=math.cos(ry),math.sin(ry);v=np.stack([v[:,0]*c+v[:,2]*s+dx,-(v[:,2]*c-v[:,0]*s),v[:,1]],1);n=np.stack([n[:,0]*c+n[:,2]*s,-(n[:,2]*c-n[:,0]*s),n[:,1]],1)
    me=bpy.data.meshes.new('a');me.from_pydata(v.tolist(),[],f.tolist());me.normals_split_custom_set_from_vertices(n.tolist());[me.materials.append(m) for m in M];me.polygons.foreach_set('material_index',k[f[:,0]].astype(int));o=bpy.data.objects.new('a',me);sc.collection.objects.link(o)
E_,L,d=load();p=d['pos']/32767*2;kk=d['si'][:,3].astype(int);I=d['I'].reshape(-1,3);I=I[kk[I[:,0]]>0];B=dict(v=p,f=I,k=kk,n=d['nor'][:,:3]/127)
l=int(sys.argv[1]) if len(sys.argv)>1 else 0;m,f=np.load(T+f'garm_m{l}.npz'),np.load(T+f'garm_f{l}.npz')
for i,(z,r,h) in enumerate([(m,0,(7,)),(m,2.4,(6,)),(m,.7,(6,)),(f,0,()),(f,.8,()),(f,3.0,())]):add(z,i*1.05,r,h);add(B,i*1.05,r)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.35,.38,1)
def lamp(p,e,s,c=(1,1,1)):
    q=bpy.data.lights.new('l','AREA');q.energy=e;q.size=s;q.color=c;o=bpy.data.objects.new('l',q);o.location=p;o.rotation_euler=(Vector((2.6,0,1.1))-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
lamp((-1,-4,4),500,1.5);lamp((7,3,4),500,1.5,(.8,.9,1));lamp((6,-5,2),150,2)
c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);sc.camera=o
def cam(p,t,f):o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.lens=f

cam((2.6,-7.5,1.35),(2.6,0,1.25),95);sc.render.resolution_y=360;sc.render.filepath=T+'g_top.png';
for i in(0,1,2):
    pass
sc.render.resolution_x=1500;sc.render.resolution_y=560
cam((1.05,-6,1.4),(1.05,0,1.27),75);bpy.ops.render.render(write_still=True)
cam((4.2,-6,1.4),(4.2,0,1.25),75);sc.render.filepath=T+'g_top2.png';bpy.ops.render.render(write_still=True)
