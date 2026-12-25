import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from bake import *
from mathutils import Vector
T='/home/user/game/test/gala/tmp/';z=np.load(T+'hall.npz');m={k:z[k] for k in 'vfnl'};L=z['look'];C=L[:,:3]
B={g:(np.load(T+f'hall_{g}.npy') if os.path.exists(T+f'hall_{g}.npy') else np.zeros(len(m['v']))) for g in('house','stage','up','table')}
for i,n in enumerate(z['names']):
    q=m['l']==i
    if q.any():print(n,q.sum(),'dark',(B['house'][q]<.01).mean().round(2),(B['up'][q]<.002).mean().round(2),'med',np.median(B['house'][q]).round(3))
sc=scene();col=C[m['l']]*(B['house'][:,None]*[1,.72,.45]*1.0+B['stage'][:,None]*[.5,.7,1.4]*2+B['up'][:,None]*[1.3,.7,.3]*1.2);col[m['l']==list(z['names']).index('lamp')]=(6,4,2)
v,f=m['v'],m['f'];o=obj(v,f);a=o.data.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[col,np.ones(len(col))].ravel())
mt=bpy.data.materials.new('x');mt.use_nodes=True;n=mt.node_tree;n.nodes.clear();at=n.nodes.new('ShaderNodeVertexColor');at.layer_name='c';e=n.nodes.new('ShaderNodeEmission');out=n.nodes.new('ShaderNodeOutputMaterial');geo=n.nodes.new('ShaderNodeNewGeometry');mx=n.nodes.new('ShaderNodeMixRGB');n.links.new(at.outputs[0],mx.inputs[1]);mx.inputs[2].default_value=(1,0,1,1);n.links.new(geo.outputs['Backfacing'],mx.inputs[0]);n.links.new(mx.outputs[0],e.inputs[0]);n.links.new(e.outputs[0],out.inputs[0]);o.data.materials.append(mt)
if len(sys.argv)>1:mx.inputs[2].default_value=(0,0,0,1)
sc.cycles.samples=4;sc.cycles.max_bounces=0;sc.render.resolution_x=1100;sc.render.resolution_y=600;sc.view_settings.view_transform='AgX'
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co
for k,(p,t,l) in enumerate([((3,5,31),(0,4.2,0),24),((-5,3.4,-3),(2,4.5,22),22),((4,1.7,9),(16,5,14),24)]):
    p,t=to(p),to(t);co.location=p;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.lens=l;sc.render.filepath=T+f'h{k}.png';bpy.ops.render.render(write_still=True)
