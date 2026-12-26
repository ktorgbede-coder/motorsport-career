# Clusters of cherry blossom (Somei-yoshino: pale pink, five notched petals, long pink stalks, red-brown calyx), modelled flower by flower and rendered with Cycles to a 2 x 2 picture with alpha: a/saku_blossom.webp
# python3 saku_blossom.py [size of a cell]
import bpy,sys,math,numpy as np
from PIL import Image
S=int(sys.argv[1]) if len(sys.argv)>1 else 1024;OUT='/home/user/game/car9a/a/saku_blossom.webp';T='/home/user/src/saku/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;r=np.random.default_rng(12)
un=lambda v:v/np.linalg.norm(v)
def petal():  # one petal pointing along +y, cupped, notched at the tip: 5 x 4 grid
    P=[];Wd=[.18,.72,1.0,.86,.40]
    for i,y in enumerate([.10,.36,.64,.88,1.0]):
        for j,x in enumerate([-1,-.36,.36,1]):
            yy=y-(.10 if i==4 and abs(x)<.5 else 0);P.append((x*Wd[i]*.42,yy,.30*yy**1.6-.10*x*x*Wd[i]+.05*math.sin(x*3+i)))
    F=[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(4) for j in range(3)];return np.array(P),F
PV,PF=petal()
V=[];F=[];C=[];
def add(v,f,c):
    b=len(V);V.extend(v.tolist());F.extend([tuple(b+k for k in q) for q in f]);C.extend(c if isinstance(c,list) else [c]*len(v))
def frame(n):
    a=un(np.cross(n,un(np.array([.31,.82,.47]))));return a,np.cross(n,a)
def tube(a,b,q,c,n=5):
    d=un(b-a);u,v=frame(d);k=np.array([[a+(u*math.cos(2*math.pi*j/n)+v*math.sin(2*math.pi*j/n))*q for j in range(n)],[b+(u*math.cos(2*math.pi*j/n)+v*math.sin(2*math.pi*j/n))*q*.8 for j in range(n)]]).reshape(-1,3);add(k,[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)],c)
def flower(p,n,s,root):
    u,v=frame(n);o=r.random()*6;tint=r.random();wh=np.array([.93,.80,.845])*(1-tint*.0);pk=np.array([.90,.60,.70]);op=.55+.45*r.random()  # op: how far it is open
    for k in range(5):
        a=o+k*2*math.pi/5+r.normal()*.07;d=u*math.cos(a)+v*math.sin(a);sd=np.cross(n,d);t=1.05*(1-op)+r.normal()*.08;y=d*math.cos(t)+n*math.sin(t);z=n*math.cos(t)-d*math.sin(t);q=PV*s*(.94+.12*r.random())
        g=np.clip(PV[:,1],0,1)[:,None];c=pk*(1-g)**1.3+wh*(1-(1-g)**1.3);c=c*(1-.10*tint)+np.array([.90,.66,.74])*.10*tint
        add(p+sd*q[:,:1]+y*q[:,1:2]+z*q[:,2:3],PF,[tuple(x)+(1,) for x in c])
    for k in range(9):
        a=r.random()*6.3;l=s*(.30+.25*r.random());d=un(n+(u*math.cos(a)+v*math.sin(a))*.55);tube(p,p+d*l,s*.012,(.92,.78,.72,0),3);e=p+d*l;tube(e,e+d*s*.05,s*.034,(.80,.50,.10,0),4)
    tube(p-n*s*.34,p,s*.10,(.34,.07,.07,0),6);tube(root,p-n*s*.34,s*.026,(.42,.26,.13,0),4)
def leafy(p,d,s):
    sd=un(np.cross(d,[.2,.3,1]));P=[p,p+d*s*.35+sd*s*.18,p+d*s,p+d*s*.35-sd*s*.18];add(np.array(P),[(0,1,2,3)],(.24,.14,.045,2))
def clump(o,rad,nf,flat=1.0):   # umbels of 3 to 5 flowers around a twig
    m=0
    while m<nf:
        n=un(r.normal(size=3)*np.array([1,1,flat])+np.array([0,.10,.25]));q=rad*(.45+.55*r.random()**.6);root=o+n*rad*.18
        for k in range(r.integers(3,6)):
            e=un(n+r.normal(size=3)*.42);p=o+n*q+r.normal(size=3)*rad*.17;flower(p,e,.0165+.003*r.random(),root);m+=1
def cell(k):
    if k<2:   # full pompom
        tube(np.array([-.16,-.03,0]),np.array([.02,.0,0]),.004,(.16,.11,.09,0),6);clump(np.array([0,0,0.]),.105,150);
        for a in range(5):t=r.random()*6.3;clump(np.array([math.cos(t)*.085,math.sin(t)*.075,0]),.062,34)
    elif k==2: # along a twig
        P=[np.array([-.20+.40*t,-.05+.09*t+.03*math.sin(t*5),0]) for t in np.linspace(0,1,9)]
        for a,b in zip(P,P[1:]):tube(a,b,.0036,(.15,.10,.085,0),6)
        for q in P[1:]:clump(q,.055+.02*r.random(),34)
    else:      # looser, with buds and the first bronze leaves
        for t in range(9):
            a=r.random()*6.3;o=np.array([math.cos(a)*.12*r.random(),math.sin(a)*.12*r.random(),0]);clump(o,.050,17);tube(np.zeros(3),o,.0028,(.15,.10,.085,0),5)
            for _ in range(2):leafy(o,un(r.normal(size=3)),.028)
im=Image.new('RGBA',(S*2,S*2))
sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=S;sc.view_settings.view_transform='Standard';sc.cycles.max_bounces=6;sc.render.image_settings.color_mode='RGBA'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.62
l=bpy.data.lights.new('l','SUN');l.energy=1.5;l.angle=.5;lo=bpy.data.objects.new('l',l);lo.rotation_euler=(-.75,.25,0);sc.collection.objects.link(lo)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=.46;co=bpy.data.objects.new('c',c);co.location=(0,0,2);sc.collection.objects.link(co);sc.camera=co
def mat(n,tr):
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='Col';d=t.nodes.new('ShaderNodeBsdfDiffuse');t.links.new(a.outputs[0],d.inputs[0]);x=t.nodes.new('ShaderNodeBsdfTranslucent');t.links.new(a.outputs[0],x.inputs[0]);m=t.nodes.new('ShaderNodeMixShader');m.inputs[0].default_value=tr;t.links.new(d.outputs[0],m.inputs[1]);t.links.new(x.outputs[0],m.inputs[2]);t.links.new(m.outputs[0],o.inputs[0]);return M
M=mat('petal',.45)
for k in range(4) if len(sys.argv)<3 else []:
    V=[];F=[];C=[];cell(k);me=bpy.data.meshes.new('m%d'%k);me.from_pydata(V,[],F);me.materials.append(M);col=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a=np.ones((len(V),4),'f4');a[:,:3]=np.array([x[:3] for x in C]);col.data.foreach_set('color',a.ravel());me.polygons.foreach_set('use_smooth',[True]*len(F));me.update()
    o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);sc.render.filepath=T+'b%d.png'%k;bpy.ops.render.render(write_still=True);bpy.data.objects.remove(o);print(k,len(F),flush=True)
# each cluster fills its cell
if len(sys.argv)>2:print('pictures only')
for k in range(4):
    p=Image.open(T+'b%d.png'%k);x0,y0,x1,y1=p.getchannel('A').point(lambda v:255*(v>30)).getbbox();w=(max(x1-x0,y1-y0)+10)/2;cx,cy=(x0+x1)/2,(y0+y1)/2;q=p.crop((int(cx-w),int(cy-w),int(cx+w),int(cy+w))).resize((S-8,S-8),3);im.paste(q,((k%2)*S+4,(k//2)*S+4))
# colour under transparent texels: spread the neighbours, so that small versions do not get dark rims
a=np.array(im).astype(np.float32)/255;rgb=a[...,:3]*a[...,3:];al=a[...,3].copy();acc=rgb.copy();wt=al.copy();from scipy.ndimage import gaussian_filter
for s in(2,6,18,60):
    g=np.stack([gaussian_filter(rgb[...,i],s) for i in range(3)],-1);h=gaussian_filter(al,s);m=np.clip(1-wt,0,1)[...,None]*(h[...,None]>1e-4);acc+=m*g/np.maximum(h,1e-4)[...,None];wt=np.clip(wt+m[...,0],0,1)
out=np.dstack([np.clip(acc,0,1),al]);Image.fromarray((out*255).astype('u1')).save(OUT,quality=86,alpha_quality=92,method=6,exact=True);Image.fromarray((np.dstack([acc*al[...,None]+np.array([.12,.16,.24])*(1-al[...,None])]).clip(0,1)*255).astype('u1')).resize((1024,1024)).save('/tmp/blossom.jpg')
print('mean',acc[al>.5].mean(0),'cover',[(al[(k//2)*S:(k//2+1)*S,(k%2)*S:(k%2+1)*S]>.5).mean().round(2) for k in range(4)])
