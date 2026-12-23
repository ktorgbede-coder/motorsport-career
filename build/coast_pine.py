# Umbrella pine (stone pine) of the coast venue, generated here from nothing: bare red-brown trunk, splayed limbs, flat cushions of needles.
# Writes site/a/coast_pin_* : _imp.webp 4x2 views, _impn.jpg normals, .glb trunk and limbs, .json card centres, _cl.webp needle cushions, _bark.jpg.   python3 coast_pine.py
import bpy,numpy as np,math,json,os
from PIL import Image
from scipy.ndimage import gaussian_filter
OUT='/home/user/game/site/a/coast_pin';TMP=os.environ.get('TMPD','/tmp')+'/pin';r=np.random.default_rng(11)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
H,CR,FORK=11.6,5.7,6.2
nrm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
# cushions: an even scatter over the flat dome
L=[]
for _ in range(9000):
    a=r.random()*6.283;q=math.sqrt(r.random())*CR;x,y=math.cos(a)*q,math.sin(a)*q;rad=.95+.55*r.random()
    if all(math.hypot(x-l[0],y-l[1])>.62*(rad+l[3]) for l in L):L.append((x,y,H-.75-2.5*(q/CR)**2.1+r.normal()*.12-(.25*r.random() if q<CR*.8 else 0),rad))
L=np.array(L);print('cushions',len(L))
# wood: one tube per limb. every vertex: position; uv: round, along
V=[];F=[];UV=[]
def tube(p,rad,n):
    b=len(V);p=np.array(p);d=np.gradient(p,axis=0);d=nrm(d);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
    for k in range(len(p)):
        u=nrm(np.cross(d[k],[.31,.94,.12]));w=np.cross(d[k],u)
        for j in range(n+1):a=6.28318*j/n;V.append(p[k]+(u*math.cos(a)+w*math.sin(a))*rad[k]);UV.append((j/n*max(1,round(rad[k]*7)),s[k]/2.2))
    for k in range(len(p)-1):
        for j in range(n):a=b+k*(n+1)+j;F.append((a,a+1,a+n+2,a+n+1))
trunk=lambda t:np.array([.55*math.sin(t*2.2)*t-.1*t,.35*math.sin(t*3.1+1)*t,t*FORK])
T=np.linspace(0,1,13);tube([trunk(t) for t in T],[.36*(1-.38*t)+.16*math.exp(-t*14) for t in T],12);top=trunk(1);NB=7
own=np.arctan2(L[:,1],L[:,0]);limbs=[]
for k in range(NB):
    a=k*6.283/NB+r.normal()*.2;R0=CR*(.50+.2*r.random());e=np.array([math.cos(a)*R0,math.sin(a)*R0,H-2.3]);s0=trunk(.86+.14*r.random());m=s0*.55+e*.45+np.array([0,0,-.35]);t=np.linspace(0,1,9)[:,None];P=(1-t)**2*s0+2*t*(1-t)*m+t*t*e;P+=np.cumsum(r.normal(size=P.shape),0)*.045;P[0]=s0;limbs.append(P);tube(P,np.linspace(.20,.075,9),8)
P=np.linspace(0,1,7)[:,None]*(np.array([.2,.1,H-1.9])-top)+top;P[1:]+=r.normal(size=(6,3))*.09;limbs.append(P);tube(P,np.linspace(.22,.07,7),8);al=np.concatenate(limbs)
for x,y,z,q in L:
    e=np.array([x,y,z-.35]);c=al[np.argmin(np.linalg.norm((al-e)*np.array([1,1,1.5]),axis=1)+np.where(al[:,2]>z-.2,9,0))];t=np.linspace(0,1,6)[:,None];m=(c+e)/2+np.array([0,0,-.25]);tube((1-t)**2*c+2*t*(1-t)*m+t*t*e+np.r_[np.zeros((1,3)),r.normal(size=(5,3))*.05],np.linspace(.065,.022,6),5)
V=np.array(V,'f4');F=np.array(F);NV=len(V)
# needles: tufts on the surface of the cushions, denser on top
def tufts(cent,rad,n,flat=.52):
    d=nrm(r.normal(size=(n,3)));d[:,2]=np.where(d[:,2]<-.25,-d[:,2],d[:,2]);p=cent+d*np.array([1,1,flat])*rad*(.80+.24*r.random((n,1)));return p,nrm(d*np.array([.8,.8,1.2])+[0,0,.25])
def needles(p,d,m,ln=.25,wd=.0085):
    n=len(p);q=nrm(np.repeat(d,m,0)*.75+r.normal(size=(n*m,3))*.62);b=np.repeat(p,m,0)+q*.02;s=nrm(np.cross(q,r.normal(size=(n*m,3))))*wd;l=ln*(.7+.5*r.random((n*m,1)));v=np.stack([b-s,b+s,b+q*l*.65+s*.9,b+q*l,b+q*l*.65-s*.9],1).reshape(-1,3);k=np.arange(n*m)*5;f=np.concatenate([np.stack([k,k+1,k+2],1),np.stack([k,k+2,k+4],1),np.stack([k+4,k+2,k+3],1)])
    g=np.repeat((.72+.5*r.random(n)),m*5)[:,None]*(.85+.3*r.random((n*m,1))).repeat(5,0);tip=np.tile([0,0,.6,1,.6],n*m)[:,None];c=(np.array([.070,.120,.030])*(1-tip)+np.array([.150,.215,.055])*tip)*g;return v,f,c,np.repeat(d,m*5,0)
def mesh(name,parts,mat):
    v=np.concatenate([p[0] for p in parts]);o=np.cumsum([0]+[len(p[0]) for p in parts[:-1]]);f=np.concatenate([p[1]+k for p,k in zip(parts,o)]);me=bpy.data.meshes.new(name);me.vertices.add(len(v));me.vertices.foreach_set('co',v.astype('f4').ravel());n=f.shape[1];me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.astype('i4').ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(len(f),dtype='i4')*n);me.update()
    for nm,i in(('Col',2),('Nrm',3)):
        a=me.color_attributes.new(nm,'FLOAT_COLOR','POINT');c=np.concatenate([p[i] for p in parts]);a.data.foreach_set('color',np.c_[c,np.ones(len(c))].astype('f4').ravel())
    me.materials.append(mat);ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob);return ob
def material():
    m=bpy.data.materials.new('m');m.use_nodes=True;m.node_tree.nodes.clear();return m
def shade(m,k):
    nt=m.node_tree;nt.nodes.clear();N=nt.nodes.new;e=N('ShaderNodeEmission');o=N('ShaderNodeOutputMaterial');nt.links.new(e.outputs[0],o.inputs[0]);a=N('ShaderNodeVertexColor')
    if k=='c':
        a.layer_name='Col';q=N('ShaderNodeAmbientOcclusion');q.inputs['Distance'].default_value=1.6;q.samples=6;p=N('ShaderNodeMapRange');p.inputs[1].default_value=.08;p.inputs[2].default_value=.62;p.inputs[3].default_value=.22;p.inputs[4].default_value=1.12;nt.links.new(q.outputs['AO'],p.inputs[0]);x=N('ShaderNodeVectorMath');x.operation='SCALE';nt.links.new(a.outputs[0],x.inputs[0]);nt.links.new(p.outputs[0],x.inputs['Scale']);nt.links.new(x.outputs[0],e.inputs[0])
    else:
        a.layer_name='Nrm';x=N('ShaderNodeVectorTransform');x.vector_type='NORMAL';x.convert_from='WORLD';x.convert_to='CAMERA';nt.links.new(a.outputs[0],x.inputs[0]);q=N('ShaderNodeVectorMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=(.5,.5,-.5);q.inputs[2].default_value=(.5,.5,.5);nt.links.new(x.outputs[0],q.inputs[0]);nt.links.new(q.outputs[0],e.inputs[0])
M=material();axis=V.copy();tr=trunk(np.clip(0,0,1));wn=np.zeros_like(V);me=bpy.data.meshes.new('t');me.from_pydata(V.tolist(),[],F.tolist());me.update();me.vertices.foreach_get('normal',(q:=np.empty(NV*3,'f4')));wn=q.reshape(-1,3)
hz=np.clip((V[:,2:]-1)/7,0,1);wc=np.array([.075,.060,.050])*(1-hz)+np.array([.125,.076,.050])*hz;wc=wc*(.75+.5*r.random((NV,1)))
pp=[];sites=[]
for x,y,z,q in L:
    p,d=tufts(np.array([x,y,z]),q,int(330*q*q));pp.append(needles(p,d,16));sites.append((p,d))
tree=mesh('tree',pp,M);wood=mesh('wood',[(V,F,wc,wn)],M);print('needle tris',sum(len(p[1]) for p in pp))
S=max(2*(CR+1.3),H+.55);cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=S;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.samples=14;sc.cycles.use_denoising=False;sc.render.use_persistent_data=True;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.render.image_settings.color_mode='RGBA';sc.render.threads_mode='FIXED';sc.render.threads=2
def bleed(a,al):
    s=0;w=0
    for g in(3,14,60):
        k=gaussian_filter(al[...,0],g)[...,None]+1e-6;c=np.stack([gaussian_filter(a[...,i]*al[...,0],g) for i in range(3)],-1)/k;t=np.clip(k*200,0,1) if g<60 else 1;s=s+c*t*(1-w);w=w+t*(1-w)
    return np.where(al>.35,a[...,:3],s)
def shot(f):sc.render.filepath=f;bpy.ops.render.render(write_still=True);return Image.open(f).convert('RGBA')
for k in'cn':
    A=Image.new('RGBA',(2048,1024));sc.view_settings.view_transform='Standard' if k=='c' else 'Raw';shade(M,k)
    for i in range(8):a=2*math.pi*i/8;co.location=(math.sin(a)*60,-math.cos(a)*60,S/2);co.rotation_euler=(math.pi/2,0,a);A.paste(shot(f'{TMP}_{k}{i}.png'),((i%4)*512,(i//4)*512))
    a=np.array(A).astype(float);al=a[...,3:]/255
    if k=='c':a[...,:3]=bleed(a,al);Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'_imp.webp',quality=82,alpha_quality=75,method=6)
    else:Image.fromarray(np.where(al>.05,a[...,:3],[128,128,255]).astype('u1')).resize((1024,512)).save(OUT+'_impn.jpg',quality=84)
# four needle cushions seen from the side and a little from above, 2.0 m across
bpy.data.objects.remove(tree);wood.hide_render=True;shade(M,'c');sc.view_settings.view_transform='Standard';CS=2.1;cam.ortho_scale=CS;At=Image.new('RGBA',(1024,1024))
for k in range(4):
    n=95;a=r.random(n)*6.283;q=np.sqrt(r.random(n))*.74;p=np.stack([np.cos(a)*q,np.sin(a)*q*.8,(np.cos(q*1.7)-.75)*.5+r.normal(size=n)*.13],1);d=nrm(p*np.array([.9,.6,1.5])+[0,-.15,.35]);V0=len(V);tw=[]
    for j in range(0,n,2):
        t=np.linspace(0,1,2);e=p[j];b0=np.array([0,0,-.62]);s=np.array([.012,0,.004]);tw.append(np.array([b0-s,b0+s,e+s*.6,e-s*.6]))
    tv=np.concatenate(tw);tf=np.arange(len(tv)).reshape(-1,4);tf=np.concatenate([tf[:,[0,1,2]],tf[:,[0,2,3]]]);o=mesh('c',[needles(p,d,26,.30,.0075),(tv,tf,np.tile([.13,.09,.06],(len(tv),1)),np.tile([0,0,1.],(len(tv),1)))],M);co.location=(0,-20,3.5);co.rotation_euler=(math.pi/2-.17,0,0);At.paste(shot(f'{TMP}_cl{k}.png'),((k%2)*512,(k//2)*512));bpy.data.objects.remove(o)
a=np.array(At).astype(float);al=a[...,3:]/255;a[...,:3]=bleed(a,al);Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'_cl.webp',quality=82);print('coverage',al.mean())
q=np.concatenate([s[0] for s in sites]);q=q[r.permutation(len(q))];rad=.40
while True:
    pts=[];G={}
    for p in q:
        c=tuple((p//rad).astype(int))
        if all(((z-p)**2).sum()>=rad*rad for dx in(-1,0,1) for dy in(-1,0,1) for dz in(-1,0,1) for z in G.get((c[0]+dx,c[1]+dy,c[2]+dz),())):G.setdefault(c,[]).append(p);pts.append(p)
    if len(pts)<=600:break
    rad*=1.08
print('cards',len(pts));json.dump(dict(size=1.55,H=H,S=round(S,2),p=[[round(float(p[0]),2),round(float(p[2]-.12),2),round(float(-p[1]),2)] for p in pts]),open(OUT+'.json','w'))
bpy.data.objects.remove(wood);bpy.data.objects.remove(co);me.uv_layers.new(name='UVMap');lv=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',lv);me.uv_layers[0].data.foreach_set('uv',np.array(UV,'f4')[lv].ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(bpy.data.materials.new('bark'));ob=bpy.data.objects.new('trunk',me);sc.collection.objects.link(ob)
bpy.ops.export_scene.gltf(filepath=OUT+'.glb',export_format='GLB',export_materials='PLACEHOLDER',export_animations=False)
# bark: tall plates with dark cracks, red-brown
h,w=1024,512
def g(s):x=gaussian_filter(r.normal(size=(h,w)),s,mode='wrap');return x/x.std()
wx=g((40,18))*13;yy,xx=np.mgrid[0:h,0:w];import scipy.spatial as sp
n=150;p=np.stack([r.random(n)*h,r.random(n)*w],1);D=[];pt=np.concatenate([p+[a*h,b*w] for a in(-1,0,1) for b in(-1,0,1)]);t=sp.cKDTree(pt*[.42,1]);q=np.stack([yy+g((14,14))*5,xx+wx*.0+g((10,10))*6],-1).reshape(-1,2);d,i=t.query(q*[.42,1],k=2);e=np.clip((d[:,1]-d[:,0]).reshape(h,w)/9,0,1);c=(i[:,0]%n).reshape(h,w);tone=(.82+.4*r.random(n))[c]
fl=1+.10*g((2,9))+.09*g((1,3));a=np.array([.47,.35,.275])*(tone*fl)[...,None];a=a*(.30+.70*e**.6)[...,None]+np.array([.05,.03,.02])*g((30,30))[...,None]*.6;Image.fromarray((np.clip(a,0,1)*255).astype('u1')).save(OUT+'_bark.jpg',quality=80)
print({x:os.path.getsize(OUT+x) for x in('.glb','.json','_cl.webp','_bark.jpg','_imp.webp','_impn.jpg')},'tris',len(F)*2)
