# A row of vines in summer leaf, trained on wires, seen from the side: tile of 4.8 m x 2.4 m that repeats lengthways, two different ones above each other. Colours + normals. Own shapes, no scan.
import bpy,numpy as np,math,os
from PIL import Image
from scipy.ndimage import gaussian_filter
OUT=os.environ.get('OUTD','/home/user/game/car8/a')+'/castel_vine';LX,LZ=4.8,2.4;PX=1024;TMP='/tmp/cv'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def row(seed):
    r=np.random.default_rng(seed);co=[];fc=[];col=[];un=lambda v:v/(np.linalg.norm(v)+1e-9)
    def tube(pts,rad,n,c):
        b=len(co)
        for k,(p,q) in enumerate(zip(pts,rad)):
            d=un(pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]);u=un(np.cross(d,[.3,.9,.1]));v=np.cross(d,u)
            for j in range(n):a=2*math.pi*j/n;co.append(p+(u*math.cos(a)+v*math.sin(a))*q*(1+.15*math.sin(a*3+k)));col.append(np.array(c)*(.75+.5*r.random()))
        for k in range(len(pts)-1):
            for j in range(n):fc.append((b+k*n+j,b+k*n+(j+1)%n,b+k*n+n+(j+1)%n,b+k*n+n+j))
    V=np.array;clump=[]
    for px in(1.2+seed*.3,):tube([V([px,0,-.1]),V([px+.01,0,1.2]),V([px,0,2.12])],[.042,.040,.038],8,(.30,.27,.22))   # post
    for z in(.82,1.25,1.65,1.98):
        for s in(-.05,.05):tube([V([x,s,z-.012*math.sin(x/LX*2*math.pi*2)]) for x in np.linspace(-.3,LX+.3,9)],[.0022]*9,3,(.42,.42,.42))
    for i in range(6):   # stems, .8 m apart
        x=.4+i*.8+r.normal()*.05;w=[V([x+.05*math.sin(k*1.1+i),.03*math.cos(k+i),-.08+k*.115]) for k in range(9)];tube(w,[.036-.0012*k+.006*math.sin(k*2+i) for k in range(9)],8,(.10,.075,.055))
        for s in(-1,1):tube([w[-1]+V([s*t*.42,0,.05*math.sin(t*2)]) for t in np.linspace(0,1,6)],[.020-.012*t for t in np.linspace(0,1,6)],6,(.13,.095,.065))
        for k in range(9):
            a=x+(k-4)*.095+r.normal()*.03;e=V([a+r.normal()*.12,r.normal()*.13,1.85+r.random()*.42]);p=[V([a,0,.86])*(1-t)+e*t+V([.05*math.sin(t*5+k),.07*math.sin(t*4+i),0]) for t in np.linspace(0,1,8)]
            if r.random()<.35:p+= [p[-1]+V([r.normal()*.10,s*.10,.05-.02*j])*(j+1)*.7 for j,s in enumerate((1,1.2,1.3))]
            tube(p,[.0055]*len(p),4,(.16,.15,.06));clump+=[(q,.16) for q in p[1:]]
        for k in range(4):   # dark grapes hanging low
            c=V([x+r.normal()*.25,(-1 if k%2 else 1)*(.08+.10*r.random()),.80+r.random()*.10])
            for j in range(46):
                t=r.random();u=un(r.normal(size=3))*(.052*(1-t*.6));q=c+u-V([0,0,t*.16]);b=len(co);s_=.0095;co.extend([q+V(o)*s_ for o in((1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1),(0,0,-1))]);col.extend([V((.030,.018,.045))*(.7+r.random())]*6);fc.extend([(b+a_,b+(a_+1)%4,b+4) for a_ in range(4)]+[(b+(a_+1)%4,b+a_,b+5) for a_ in range(4)])
    # leaves with five lobes
    pt=V([p for p,_ in clump]);n=21000;I=r.integers(0,len(pt),n);c=pt[I]+r.normal(size=(n,3))*V([.085,.115,.085]);c=c[(c[:,2]>.70+.05*np.sin(c[:,0]*7))];n=len(c)
    side=np.sign(c[:,1]+r.normal(size=n)*.03);nz=r.normal(size=(n,3))*.45+np.stack([0*side,side*1.0,0*side+.55],1);nz/=np.linalg.norm(nz,axis=1)[:,None];h=r.normal(size=(n,3))*.5-V([0,0,.8]);h-=nz*(h*nz).sum(1)[:,None];h/=np.linalg.norm(h,axis=1)[:,None];sd=np.cross(nz,h);z=(.040+.034*r.random(n))[:,None]
    sh=[(-.55,0),(-.25,.62),(.10,.98),(.28,.55),(.72,.62),(.62,.26),(1.18,0),(.62,-.26),(.72,-.62),(.28,-.55),(.10,-.98),(-.25,-.62)];b=len(co);L=np.stack([c+h*z*a+sd*z*w_+nz*z*(-.22*abs(w_)) for a,w_ in sh],1).reshape(-1,3)
    A=V([(.036,.062,.012),(.075,.115,.020),(.150,.180,.036),(.27,.21,.035)]);t=np.clip(.95+.45*(c[:,2]-1.4)+r.normal(size=n)*.42+.35*nz[:,2],0,2.2);t=np.where(r.random(n)<.035,2.4+.5*r.random(n),t);l=np.floor(np.minimum(t,2.999)).astype(int);cc=A[l]*(1-(t-l))[:,None]+A[np.minimum(l+1,3)]*(t-l)[:,None]
    co2=np.r_[V(co),L];cl=np.r_[V(col),np.repeat(cc,12,0)];f2=[tuple(range(b+i*12,b+i*12+12)) for i in range(n)]
    ob=[]
    me=bpy.data.meshes.new('r%d'%seed);me.from_pydata(co2.tolist(),[],fc+f2);at=me.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.c_[cl,np.ones(len(cl))].astype('f4').ravel())
    for s in(-1,0,1):o=bpy.data.objects.new('r%d%d'%(seed,s),me);o.location=(s*LX,0,0);sc.collection.objects.link(o);ob.append(o)
    print('verts',len(co2),flush=True);return ob
R=[row(1),row(2)]
def emi(k):
    for ob in R:
        me=ob[0].data;m=bpy.data.materials.new(k);m.use_nodes=True;nt=m.node_tree;N=nt.nodes.new;nt.nodes.clear();o=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');nt.links.new(e.outputs[0],o.inputs[0])
        if k=='c':
            a=N('ShaderNodeVertexColor');a.layer_name='Col';q=N('ShaderNodeAmbientOcclusion');q.inputs['Distance'].default_value=.30;q.samples=6;mr=N('ShaderNodeMapRange');mr.inputs[2].default_value=.8;mr.inputs[3].default_value=.22;mr.inputs[4].default_value=1.15;nt.links.new(q.outputs['AO'],mr.inputs[0]);x=N('ShaderNodeVectorMath');x.operation='SCALE';nt.links.new(a.outputs[0],x.inputs[0]);nt.links.new(mr.outputs[0],x.inputs['Scale']);nt.links.new(x.outputs[0],e.inputs[0])
        else:
            g=N('ShaderNodeNewGeometry');t=N('ShaderNodeVectorTransform');t.vector_type='NORMAL';t.convert_from='WORLD';t.convert_to='CAMERA';nt.links.new(g.outputs['Normal'],t.inputs[0]);q=N('ShaderNodeVectorMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=(.5,.5,-.5);q.inputs[2].default_value=(.5,.5,.5);nt.links.new(t.outputs[0],q.inputs[0]);nt.links.new(q.outputs[0],e.inputs[0])
        me.materials.clear();me.materials.append(m)
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.sensor_fit='HORIZONTAL';cam.ortho_scale=LX;co_=bpy.data.objects.new('c',cam);sc.collection.objects.link(co_);sc.camera=co_;co_.location=(LX/2,-20,LZ/2);co_.rotation_euler=(math.pi/2,0,0)
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=PX;sc.render.resolution_y=PX//2;sc.render.image_settings.color_mode='RGBA';sc.render.threads_mode='FIXED';sc.render.threads=2
for k in 'cn':
    sc.view_settings.view_transform='Standard' if k=='c' else 'Raw';emi(k);A=Image.new('RGBA',(PX,PX))
    for i in(0,1):
        for j,ob in enumerate(R):
            for o in ob:o.hide_render=j!=i
        f=f'{TMP}{k}{i}.png';sc.render.filepath=f;bpy.ops.render.render(write_still=True);A.paste(Image.open(f).convert('RGBA'),(0,i*PX//2))
    a=np.array(A).astype(float);al=a[...,3:]/255
    if k=='c':
        s=0;w=0
        for g in(2,8,40):kk=gaussian_filter(al[...,0],g,mode='wrap')[...,None]+1e-6;c=np.stack([gaussian_filter(a[...,q]*al[...,0],g,mode='wrap') for q in range(3)],-1)/kk;t=np.clip(kk*200,0,1) if g<40 else 1;s=s+c*t*(1-w);w=w+t*(1-w)
        a[...,:3]=np.where(al>.35,a[...,:3],s);Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'.webp',quality=86,alpha_quality=84,method=6)
    else:Image.fromarray(np.where(al>.05,a[...,:3],[128,128,255]).astype('u1')).save(OUT+'_n.jpg',quality=84)
print('OK',os.path.getsize(OUT+'.webp'),os.path.getsize(OUT+'_n.jpg'))
