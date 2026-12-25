import sys,os,json;sys.path.insert(0,os.path.dirname(__file__))
from bake import *
from mathutils import Vector
import bpy,numpy as np
T='/home/user/game/test/gala/tmp/';sc=scene();sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.16,1)
for o in json.load(open(T+'t.json')):
    p=np.array(o['p']).reshape(-1,3);c=np.array(o['c']);n=len(p)//3;k=[tuple(np.round(c[i*3],3)) for i in range(n)];u=sorted(set(k));ms=[]
    for q in u:
        m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*q[:3],1);b.inputs['Metallic'].default_value=q[3];b.inputs['Roughness'].default_value=q[4];ms.append(m)
    p=p+[o['x'],0,0];ob=obj(p,np.arange(n*3).reshape(-1,3),ms,np.array([u.index(a) for a in k]));me=ob.data
    N=np.array(o['q']).reshape(-1,3);me.normals_split_custom_set([tuple(to(a)) for a in N])
quad([0,-.001,0],[3,0,0],[0,0,-3],[mat((.03,.03,.035))]);
for c,u,v,e in(([-1.6,1.8,1.6],[.5,0,.4],[0,.5,0],22),([2,1.4,1.2],[.15,0,-.3],[0,.6,0],30),([0,2.2,-1],[1.4,0,0],[0,.1,.2],16)):quad(c,u,v,[mat((1,1,1),emit=e)])
sc.cycles.samples=40;sc.cycles.max_bounces=5;sc.render.resolution_x=1500;sc.render.resolution_y=480;sc.view_settings.view_transform='AgX'
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;p,t=to((0,.55,4.2)),to((0,.27,0));co.location=p;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.lens=43;sc.render.filepath=T+'t.png';bpy.ops.render.render(write_still=True)
