# python3 -I shape.py sh.json out.png [angle]
import bpy,numpy as np,json,sys,math
from mathutils import Vector
from PIL import Image
D=json.load(open(sys.argv[1]));A='/home/user/game/site/a/';ang=math.radians(float(sys.argv[3]) if len(sys.argv)>3 else 0);n=len(D['p']);RX=int(sys.argv[4]) if len(sys.argv)>4 else 300
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;c=math.cos(ang);s=math.sin(ang)
for w in['human_skin','human_strands','human_bits','human_teeth']+['human_h_'+h['k'] for h in D['hair']]:
    im=Image.open(A+w+'.webp');im.save(f'/tmp/{w}.png')
def img(w):return bpy.data.images.get(w+'.png') or bpy.data.images.load(f'/tmp/{w}.png')
def mat(tex,tint,alpha=0,ro=.5,sss=0,grey=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=ro
    if tex:
        i=t.nodes.new('ShaderNodeTexImage');i.image=img(tex);x=t.nodes.new('ShaderNodeVectorMath');x.operation='MULTIPLY';t.links.new(i.outputs[0],x.inputs[0]);x.inputs[1].default_value=tint;t.links.new(x.outputs[0],b.inputs['Base Color'])
        if alpha:
            q=t.nodes.new('ShaderNodeMath');q.operation='GREATER_THAN';q.inputs[1].default_value=.4;t.links.new(i.outputs[1],q.inputs[0]);t.links.new(q.outputs[0],b.inputs['Alpha'])
    else:b.inputs['Base Color'].default_value=(*tint,1)
    if sss:b.inputs['Subsurface Weight'].default_value=.35;b.inputs['Subsurface Radius'].default_value=(1,.35,.2);b.inputs['Subsurface Scale'].default_value=.006
    return m
def add(X,V,U,T,m,dx):
    v=X[V];v=np.stack([v[:,0]*c+v[:,2]*s,-( -v[:,0]*s+v[:,2]*c),v[:,1]],1);v[:,0]+=dx;me=bpy.data.meshes.new('x');me.from_pydata(v.tolist(),[],T.tolist());me.shade_smooth();ul=me.uv_layers.new();ul.data.foreach_set('uv',U[T.ravel()].ravel());o=bpy.data.objects.new('x',me);sc.collection.objects.link(o);me.materials.append(m)
lin=lambda h:[((int(h[i:i+2],16)/255)**2.2) for i in(1,3,5)]
rv=np.array(D['rv']);ru=np.array(D['ruv']).reshape(-1,2)/65535;rt=np.array(D['rt']).reshape(-1,3)
for i,p in enumerate(D['p']):
    X=np.array(p['X']).reshape(-1,3);dx=(i-(n-1)/2)*.30;l=p['skin'];uv=np.stack([(l%4+ru[:,0])/4,1-(l//4+ru[:,1])/4],1);add(X,rv,uv,rt,mat('human_skin',p['tint'],0,.5,1),dx);H=lin(p['hair']);bi=0
    for e in D['pieces']:
        U=np.array(e['U']).reshape(-1,2)/65535;T=np.array(e['T']).reshape(-1,3);V=np.array(e['V'])+e['v0']
        if e['k']=='lash':add(X,V,np.stack([U[:,0]*.5,.5+U[:,1]*.5],1),T,mat('human_bits',(.03,.02,.02),1),dx)
        elif e['k']=='brow':
            if bi==p['brow']:add(X,V,np.stack([.5+(bi%2+U[:,0])*.25,1-(bi//2+1-U[:,1])*.25],1),T,mat('human_bits',[x*1.2 for x in H],1),dx)
            bi+=1
        else:add(X,V,U,T,mat('human_teeth' if 0 else None,(.62,.58,.5) if e['k']=='teeth' else (.4,.12,.1)),dx)
    if p['hs']>=0:
        h=D['hair'][p['hs']];T=np.array(h['T']).reshape(-1,3);lk=T[:,0]>=h['c0']
        for w_,mm in((~lk,'human_h_'+h['k']),(lk,'human_strands')):add(X,np.array(h['V'])+D['h0'],np.array(h['U']).reshape(-1,2)/65535,T[w_],mat(mm,[x*3.4 for x in H],1,.6),dx)
    ei=p['eye']
    for k in(0,1):
        C=X[D['eyeV']+k];q=[];uu=[];T=[];R=.0135
        for r in range(13):
            for t in range(24):
                a=r/12*1.6;b=t/24*2*math.pi;q.append(C+R*np.array([math.sin(a)*math.cos(b),math.sin(a)*math.sin(b),math.cos(a)]));z=min(a/.5*57/252,.49);cc=(ei%4,3) if ei<4 else (ei-4,2);uu.append(((cc[0]+.5+z*math.cos(b))/4,1-(cc[1]+.5-z*math.sin(b))/4))
        for r in range(12):
            for t in range(24):a=r*24+t;b=r*24+(t+1)%24;T+=[[a,a+24,b],[b,a+24,b+24]]
        add(np.array(q),np.arange(len(q)),np.array(uu),np.array(T),mat('human_bits',(.9,.9,.9),0,.08),dx)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.65,.8,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
l=bpy.data.lights.new('l','SUN');l.energy=3.2;l.angle=.05;l.color=(1,.93,.82);lo=bpy.data.objects.new('l',l);lo.rotation_euler=(math.radians(48),0,math.radians(-42));sc.collection.objects.link(lo)
ca=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',ca);sc.collection.objects.link(co);sc.camera=co;ca.type='ORTHO';ca.ortho_scale=.30*n;co.location=(0,-3,1.6);co.rotation_euler=(math.pi/2,0,0)
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.render.threads_mode='FIXED';sc.render.threads=2;sc.render.resolution_x=RX*n;sc.render.resolution_y=int(RX*1.15);sc.view_settings.view_transform='AgX';sc.render.filepath=sys.argv[2];bpy.ops.render.render(write_still=True)
