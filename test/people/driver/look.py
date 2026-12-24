# quick look at pieces of the clothed driver: look.py out.png az el "file.npz:v:f" ... ; plain grey
import bpy,sys,numpy as np,math
from mathutils import Vector
out,az,el,sc,tgt=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),[float(x) for x in sys.argv[5].split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;COL=[(.45,.06,.06,1),(.05,.05,.055,1),(.1,.1,.1,1),(.5,.5,.5,1)]
def add(v,f,c):
    v=np.array(v)[:,[0,2,1]]*[-1,1,1];me=bpy.data.meshes.new('m');me.from_pydata(v.tolist(),[],np.asarray(f).tolist());me.shade_smooth();o=bpy.data.objects.new('m',me);S.collection.objects.link(o);m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=c;b.inputs['Roughness'].default_value=.75;me.materials.append(m)
for i,a in enumerate(sys.argv[6:]):
    if a=='rim':
        n,m=96,16;P=[];F=[];A=np.array([0,.62,-.78]);A/=np.linalg.norm(A);U=np.array([0,.78,.62]);U/=np.linalg.norm(U)
        for i_ in range(n):
            t=i_/n*2*np.pi;r=np.array([np.cos(t),0,0])+U*np.sin(t)
            for j in range(m):q=j/m*2*np.pi;P.append(np.array([0,.455,.505])+r*(.155+.014*np.cos(q))+A*.014*np.sin(q));F.append([i_*m+j,((i_+1)%n)*m+j,((i_+1)%n)*m+(j+1)%m,i_*m+(j+1)%m])
        add(P,F,COL[3]);continue
    p=a.split('@');z=np.load(p[0]);v,f=z['v'],z['f'];add(v,f,COL[i%3])
    if len(p)>1:add(v*[-1,1,1],f[:,::-1],COL[i%3])
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co;c.type='ORTHO';c.ortho_scale=sc;a,e=math.radians(az),math.radians(el);d=Vector((-math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e)));t=Vector((-tgt[0],tgt[2],tgt[1]));co.location=t+d*4;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
l=bpy.data.lights.new('s','SUN');l.energy=3.2;l.angle=.05;lo=bpy.data.objects.new('s',l);S.collection.objects.link(lo);lo.rotation_euler=(math.radians(50),0,math.radians(180-az+55));w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.38,.42,1)
S.render.engine='CYCLES';S.cycles.samples=10;S.cycles.use_denoising=False;S.cycles.max_bounces=2;S.render.threads_mode='FIXED';S.render.threads=2;S.render.resolution_x=800;S.render.resolution_y=640;S.render.filepath=out;S.view_settings.view_transform='Standard';bpy.ops.render.render(write_still=True)
