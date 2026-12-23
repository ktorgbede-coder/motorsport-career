# Ground pictures and undergrowth of the forest venue, all generated here. Writes site/a/forest_lit_c.jpg (needle litter), forest_mos_c.jpg (moss), forest_und.webp (4x2 cut-outs: ferns, heather, bilberry, spruce sapling, tuft)
import numpy as np,math,sys,os
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
OUT='/home/user/game/site/a/forest_';rg=np.random.default_rng(8);M=2048;n1=lambda s:(lambda g:g/g.std())(gaussian_filter(rg.normal(size=(M,M)),s,mode='wrap'))
def litter(n,base,cols,len0,wid,im=None):
    im=im or Image.fromarray(base);d=ImageDraw.Draw(im);
    for i in range(n):
        x,y=rg.random(2)*M;a=rg.random()*6.28;l=len0*(.5+rg.random());c=cols[rg.integers(len(cols))]*(.35+.75*(i/n))*(.7+.5*rg.random());b=(rg.random()-.5)*.7;pts=[(x+math.cos(a+b*t)*l*t,y+math.sin(a+b*t)*l*t) for t in(0,.5,1)];c=tuple(int(v) for v in np.clip(c,0,255));w=max(1,int(wid*(.6+.8*rg.random())))
        for ox in(-M,0,M):
            for oy in(-M,0,M):
                if -60<x+ox<M+60 and -60<y+oy<M+60:d.line([(p+ox,q+oy) for p,q in pts],fill=c,width=w)
    return im
fin=lambda a,f,q:(Image.fromarray(np.clip(a,0,255).astype('u1')).resize((1024,1024),Image.LANCZOS).save(OUT+f,quality=q),print(f,os.path.getsize(OUT+f)))
if 'und' not in sys.argv:
    e=np.array([62,46,33.])*(1+.22*n1(14)+.12*n1(4))[...,None];cols=np.array([[150,104,62],[128,84,50],[176,134,84],[104,72,48],[142,112,74],[112,104,62]],float)
    im=litter(34000,np.clip(e,0,255).astype('u1'),cols,46,3)
    im=litter(160,None,np.array([[96,78,62],[128,112,96]],float),190,13,im) # twigs
    d=ImageDraw.Draw(im)
    for _ in range(70): # birch leaves and bark flakes
        x,y=rg.random(2)*(M-90)+45;a=rg.random()*6.28;s=8+rg.random()*8;c=[(196,150,58),(150,104,46),(122,92,54),(172,140,92)][rg.integers(4)];d.polygon([(x+math.cos(a+t)*s*k,y+math.sin(a+t)*s*k) for t,k in((0,1.25),(.8,.75),(1.7,.7),(3.14,.8),(4.6,.7),(5.5,.75))],fill=c)
    a=np.array(im).astype(float);a*=(1+.10*n1(50))[...,None];fin(a,'lit_c.jpg',84)
    # moss: cushions of tiny upright stars, lit from above
    h=np.zeros((M,M));k=26000;px=rg.integers(0,M,k);py=rg.integers(0,M,k);h[py,px]=rg.random(k)*.7+.5;h=sum(gaussian_filter(h,s,mode='wrap')*s*s*w for s,w in((3,1.),(6,.7),(12,.35)));h/=h.max();cu=n1(38);cu2=n1(80);f=np.clip(h*1.9,0,1)*(.74+.09*cu.clip(-1.5,1.5))
    dark=np.array([34,44,14.]);mid=np.array([98,116,38.]);lite=np.array([164,170,72.]);t=np.clip(f,0,1)[...,None];a=np.where(t<.5,dark+(mid-dark)*t*2,mid+(lite-mid)*(t*2-1));a=a*(1-.035*cu2[...,None]*np.array([-1,.2,1.3]))
    im=litter(2600,np.clip(a,0,255).astype('u1'),np.array([[158,118,72],[128,92,56]],float),40,3);fin(np.array(im).astype(float),'mos_c.jpg',84)
    if 'tex' in sys.argv:sys.exit()
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
V=[];C=[]
def quad(p,ax,sd,l,w,c,tip=.15,cup=0): # a leaf: base p, along ax, half width sd
    c=np.array(c)*(.75+.5*rg.random());V.extend([p-sd*w*.35,p+sd*w*.35,p+ax*l*.45+sd*w,p+ax*l*.45-sd*w, p+ax*l*.45-sd*w,p+ax*l*.45+sd*w,p+ax*l+sd*w*tip,p+ax*l-sd*w*tip]);C.extend([c*.8]*2+[c]*4+[c*1.1]*2)
nr=lambda v:v/(np.linalg.norm(v)+1e-9)
def stem(pts,r,c):
    for a,b in zip(pts[:-1],pts[1:]):
        d=b-a;s=nr(np.cross(d,[0,1,0]));V.extend([a-s*r,a+s*r,b+s*r,b-s*r]);C.extend([np.array(c)]*4)
def fern(n,L):
    for i in range(n):
        a=i*2.4+rg.random()*.6;el=1.0+rg.random()*.35;d=np.array([math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el)]);p=np.array([math.cos(a),math.sin(a),0])*.03;l=L*(.75+.4*rg.random());K=30;pts=[p]
        for k in range(K):d=nr(d+np.array([0,0,-.048-.022*k/K])+rg.normal(size=3)*.012);p=p+d*l/K;pts.append(p)
        stem(pts[::3],.004,(.16,.19,.05));s=nr(np.cross(d,[0,0,1]));g=rg.random()
        for k in range(4,K):
            w=l*.27*math.sin(min(1,(k-2)/K*1.05)*math.pi)**.8*(1.15-k/K*.5);ax=nr(pts[k]-pts[k-1]);up=np.cross(s,ax)
            for e in(-1,1):
                dd=nr(s*e+ax*.35-np.array([0,0,.18]));side=nr(np.cross(dd,up));c=np.array([.075,.175,.030])*(1-g*.5)+np.array([.20,.24,.045])*g*.6
                for q in range(9):
                    for f in(-1,1):b=pts[k]+dd*w*(q+.5)/9;quad(b,nr(side*f+dd*.5),dd,w*.17*(1.1-q/10)+.004,w*.045,c)
def heather(n,H,col):
    for i in range(n):
        a=rg.random()*6.28;r=.40*math.sqrt(rg.random());p=np.array([math.cos(a)*r,math.sin(a)*r,0]);d=nr(np.array([math.cos(a)*r*1.5,math.sin(a)*r*1.5,1])+rg.normal(size=3)*.12);h=H*(.6+.5*rg.random())*(1.12-r);pts=[p+d*h*t+np.array([0,0,0]) for t in np.linspace(0,1,7)];stem(pts,.003,(.10,.06,.04));fl=rg.random()<.8
        for k in range(46):
            t=.18+.82*rg.random();b=p+d*h*t;x=nr(rg.normal(size=3)+np.array([0,0,.9]));f=fl and t>.55;quad(b,x,nr(np.cross(x,rg.normal(size=3))),.022 if f else .030,.0085 if f else .0035,col if f else (.085,.115,.035),.6)
def shrub(n,H,c0,ls,k0=26):
    for i in range(n):
        a=rg.random()*6.28;r=.34*math.sqrt(rg.random());p=np.array([math.cos(a)*r,math.sin(a)*r,0]);d=nr(np.array([math.cos(a)*r*2,math.sin(a)*r*2,1])+rg.normal(size=3)*.25);h=H*(.6+.5*rg.random())*(1.1-r*.8);stem([p,p+d*h*.5,p+d*h],.003,(.11,.13,.04));g=rg.random()
        for k in range(k0):t=.2+.8*rg.random();b=p+d*h*t+rg.normal(size=3)*.02;x=nr(rg.normal(size=3)*np.array([1,1,.5])+np.array([0,0,.35]));quad(b,x,nr(np.cross(x,rg.normal(size=3)+np.array([0,0,2.5]))),ls,ls*.32,np.array(c0)*(1-.35*g)+np.array([.10,.03,.0])*g)
def sapling():
    H=1.0;stem([np.array([0,0,0.]),np.array([0,0,H])],.010,(.10,.07,.05))
    for i in range(64):
        t=i/64;z=.05+t*.93;a=i*2.4;l=.36*(1-t)**.8+.05;d=nr(np.array([math.cos(a),math.sin(a),.20+t*.5]));p=np.array([0,0,z]);s=nr(np.cross(d,[0,0,1]));tw=[(p,d,l)]+[(p+d*l*f,nr(d+s*e*.9),l*.5*(1.1-f)) for f in(.25,.45,.65) for e in(-1,1)]
        for b,dd,L in tw:
            stem([b,b+dd*L],.0022,(.12,.08,.04))
            for k in range(int(170*L)+6):f=rg.random();x=nr(rg.normal(size=3)*.7+dd*.8);quad(b+dd*L*f,x,nr(np.cross(x,rg.normal(size=3))),.034,.0030,(.055,.105,.038) if f<.8 else (.12,.18,.05),.5)
def tuft(n,H):
    for i in range(n):
        a=rg.random()*6.28;r=.10*math.sqrt(rg.random());p=np.array([math.cos(a)*r,math.sin(a)*r,0]);d=nr(np.array([math.cos(a)*(.25+r*4),math.sin(a)*(.25+r*4),1.15]));L=H*(.55+.6*rg.random());c=np.array([.15,.17,.05])*(1-.0)+np.array([.16,.10,.03])*rg.random();s=nr(np.cross(d,rg.normal(size=3)));K=6
        for k in range(K):q=p+d*L/K;w=.0032*(1-k/K);V.extend([p-s*w,p+s*w,q+s*w*.7,q-s*w*.7]);C.extend([c*(.5+.5*k/K)]*4);p=q;d=nr(d+np.array([0,0,-.17]))
cells=[lambda:fern(13,.80),lambda:fern(9,.86),lambda:heather(300,.62,(.36,.13,.30)),lambda:heather(260,.55,(.44,.22,.36)),lambda:shrub(230,.60,(.075,.165,.035),.034),lambda:shrub(210,.52,(.11,.17,.04),.036),sapling,lambda:tuft(420,.86)]
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=1.04;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;co.location=(0,-20,.505);co.rotation_euler=(math.pi/2,0,0)
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.view_settings.view_transform='Standard';sc.render.threads_mode='FIXED';sc.render.threads=1
m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;N=nt.nodes.new;at=N('ShaderNodeVertexColor');at.layer_name='Col';ao=N('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.22;ao.samples=4;mr=N('ShaderNodeMapRange');mr.inputs[3].default_value=.22;mr.inputs[4].default_value=1.15;nt.links.new(ao.outputs['AO'],mr.inputs[0]);e=N('ShaderNodeEmission');nt.links.new(at.outputs[0],e.inputs[0]);nt.links.new(mr.outputs[0],e.inputs[1]);nt.links.new(e.outputs[0],[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0])
A=np.zeros((1024,2048,4))
for i,f in enumerate(cells):
    V.clear();C.clear();f();v=np.array(V);me=bpy.data.meshes.new('u');me.from_pydata(v.tolist(),[],np.arange(len(v)).reshape(-1,4).tolist());a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[np.array(C),np.ones(len(v))].astype('f4').ravel());me.materials.append(m);o=bpy.data.objects.new('u',me);sc.collection.objects.link(o)
    p=os.environ.get('TMPD','/tmp')+'/und%d.png'%i;sc.render.filepath=p;bpy.ops.render.render(write_still=True);bpy.data.objects.remove(o);a=np.array(Image.open(p).convert('RGBA')).astype(float);al=a[...,3]/255;s=0;w=0
    for g in(3,14,60):k=gaussian_filter(al,g)[...,None]+1e-6;c=np.stack([gaussian_filter(a[...,j]*al,g) for j in range(3)],-1)/k;t=np.clip(k*200,0,1) if g<60 else 1;s=s+c*t*(1-w);w=w+t*(1-w)
    a[...,:3]=np.where(al[...,None]>.35,a[...,:3],s);A[i//4*512:i//4*512+512,i%4*512:i%4*512+512]=a
Image.fromarray(np.clip(A,0,255).astype('u1')).save(OUT+'und.webp',quality=80,method=6);print('und',os.path.getsize(OUT+'und.webp'))
