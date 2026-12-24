# Umbrella pines (stone pine) of the coast venue, put together from scans: needle sprays cut out of Poly Haven pine_tree_01 (CC0), bark from Poly Haven pine_bark (CC0); limbs and crown shape are laid out here.
# Writes site/a/coast_<kind>_* : _imp.webp 4x2 views, _impn.jpg normals, .glb trunk and limbs, .json card centres, _cl.webp needle cushions, _bark.jpg.
# python3 coast_pine.py pin|pi2 pine0.npz <folder with pine_bark/diffuse.jpg>     (pine0.npz: vertices, faces and uv of the first tree of pine_tree_01)
import bpy,numpy as np,math,json,os,sys
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
KIND,NPZ,TX=sys.argv[1:4];OUT='/home/user/game/site/a/coast_'+KIND;TMP=os.environ.get('TMPD','/tmp')+'/'+KIND;old=KIND=='pin';r=np.random.default_rng(11 if old else 23)
TWIG='/home/user/src/polyhaven-models-nature-4/pine_tree_01/1k/textures/pine_tree_01_twig_diff_1k.jpg';BARK=TX+'/pine_bark/diffuse.jpg'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
H,CR,FORK,DROP,NB=(12.2,5.6,6.4,2.2,8) if old else (8.2,3.9,2.9,3.0,7)
nrm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
# ---- crown: cushions of very different size on an uneven dome, with gaps between them
hx,hy=r.normal(size=2)*.5;L=[]
edge=lambda a:CR*(1+.13*math.sin(a*2+1.3)+.10*math.sin(a*3+.4)+.06*math.sin(a*7))
for _ in range(9000):
    a=r.random()*6.283;q=math.sqrt(r.random());R0=edge(a);x,y=math.cos(a)*q*R0+hx,math.sin(a)*q*R0+hy;rad=.55+.95*r.random()**1.6
    z=H-.55-DROP*q**2.2+r.normal()*.22-(.7*r.random() if q<.8 else .25*r.random())
    if all(math.hypot(x-l[0],y-l[1])>.70*(rad+l[3]) for l in L):L.append((x,y,z,rad))
for k in range(16 if old else 12):     # a few lower clumps hanging under the dome
    a=r.random()*6.283;q=.45+.5*r.random();L.append((math.cos(a)*q*CR,math.sin(a)*q*CR,H-1.5-DROP*q**2-.9*r.random(),.4+.4*r.random()))
L=np.array(L);print('cushions',len(L))
# ---- wood
V=[];F=[];UV=[]
def tube(p,rad,n,rough=0):
    b=len(V);p=np.array(p);d=nrm(np.gradient(p,axis=0));s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];ph=r.random(3)*6
    for k in range(len(p)):
        u=nrm(np.cross(d[k],[.31,.94,.12]));w=np.cross(d[k],u)
        for j in range(n+1):a=6.28318*j/n;q=rad[k]*(1+rough*(math.sin(a*3+ph[0]+s[k]*.6)+.7*math.sin(a*5+ph[1]-s[k])));V.append(p[k]+(u*math.cos(a)+w*math.sin(a))*q);UV.append((j/n*max(1,round(rad[0]*5)),s[k]/1.25))
    for k in range(len(p)-1):
        for j in range(n):a=b+k*(n+1)+j;F.append((a,a+1,a+n+2,a+n+1))
def curve(a,m,b,n,j=.05):
    t=np.linspace(0,1,n)[:,None];P=(1-t)**2*a+2*t*(1-t)*m+t*t*b;w=np.cumsum(r.normal(size=P.shape),0)*j;P=P+w-w[0]-(w[-1]-w[0])*t;return P
lean=np.array([.9,.4])if old else np.array([.35,-.5]);trunk=lambda t:np.array([lean[0]*t*t+.16*math.sin(t*5),lean[1]*t*t+.12*math.sin(t*4+1),t*FORK])
R1=.34 if old else .25;T=np.linspace(0,1,16);tube([trunk(t) for t in T],[R1*(1-.30*t)+.17*math.exp(-t*FORK*2.2) for t in T],14,.035)
limbs=[]
for k in range(NB):
    a=k*6.283/NB+r.normal()*.25;R0=CR*(.35+.38*r.random());e=np.array([math.cos(a)*R0,math.sin(a)*R0,H-1.5-DROP*(R0/CR)**2]);s0=trunk(1 if k<4 else .80+.2*r.random());m=s0*.62+e*.38+np.array([0,0,-.1 if k%2 else .7]);P=curve(s0,m,e,11,.075);limbs.append(P);w=(.55+.25*r.random())*R1;tube(P,np.linspace(w,.055,11),9,.03)
al=np.concatenate(limbs)
for x,y,z,q in L:
    e=np.array([x,y,z-.30*q]);k=np.argmin(np.linalg.norm((al-e)*np.array([1,1,1.3]),axis=1)+np.where(al[:,2]>z-.15,9,0));c=al[k];P=curve(c,(c+e)/2+np.array([0,0,-.22]),e,6,.05);tube(P,np.linspace(.055,.018,6),6)
    for _ in range(4):
        d=nrm(r.normal(size=3)*[1,1,.35]+[0,0,.45]);tube(curve(P[3],P[3]+d*q*.3,e+d*q*[.72,.72,.42],4,.02),np.linspace(.020,.007,4),4)
V=np.array(V,'f4');F=np.array(F);NV=len(V)
# ---- needle sprays: round cut-outs of the scanned tree
z=np.load(NPZ);co,mi=z['co'],z['mi'];FF=z['lv'].reshape(-1,3);UU=z['uv'].reshape(-1,3,2);sel=np.flatnonzero(mi==2);c3=co[FF[sel]].mean(1);sub=c3[r.choice(len(c3),40000,False)];K=cKDTree(sub);n0=np.array([len(q) for q in K.query_ball_point(sub[:4000],.30)]);RS=.40;cs=[]
for i in np.argsort(-n0):
    if sub[i][2]>8 and all(np.linalg.norm(sub[i]-q)>1.4 for q in cs):cs.append(sub[i])
    if len(cs)==9:break
def material(img):
    m=bpy.data.materials.new('m');m.use_nodes=True;m.node_tree.nodes.clear();m['img']=img;return m
tw,bk=material(TWIG),material(BARK);IM={k:bpy.data.images.load(k) for k in(TWIG,BARK)}
def shade(m,k):
    nt=m.node_tree;nt.nodes.clear();N=nt.nodes.new;ln=nt.links.new;e=N('ShaderNodeEmission');o=N('ShaderNodeOutputMaterial');ln(e.outputs[0],o.inputs[0])
    if k=='c':
        t=N('ShaderNodeTexImage');t.image=IM[m['img']];q=N('ShaderNodeAmbientOcclusion');q.inputs['Distance'].default_value=.9;q.samples=6;p=N('ShaderNodeMapRange');p.inputs[1].default_value=.05;p.inputs[2].default_value=.55;p.inputs[3].default_value=.30;p.inputs[4].default_value=1.0;ln(q.outputs['AO'],p.inputs[0])
        g=N('ShaderNodeVectorMath');g.operation='MULTIPLY';g.inputs[1].default_value=(2.1,2.35,1.25) if m is tw else (.86,.84,.84);ln(t.outputs[0],g.inputs[0]);oi=N('ShaderNodeObjectInfo');v=N('ShaderNodeMapRange');v.inputs[3].default_value=.72;v.inputs[4].default_value=1.30;ln(oi.outputs['Random'],v.inputs[0]);y=N('ShaderNodeMath');y.operation='MULTIPLY';ln(p.outputs[0],y.inputs[0])
        if m is tw:ln(v.outputs[0],y.inputs[1])
        else:y.inputs[1].default_value=1
        x=N('ShaderNodeVectorMath');x.operation='SCALE';ln(g.outputs[0],x.inputs[0]);ln(y.outputs[0],x.inputs['Scale']);ln(x.outputs[0],e.inputs[0])
    else:
        if m is tw:
            oi=N('ShaderNodeObjectInfo');a=N('ShaderNodeVectorMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=(2,2,2);a.inputs[2].default_value=(-1,-1,-1);ln(oi.outputs['Color'],a.inputs[0]);gm=N('ShaderNodeNewGeometry');d=N('ShaderNodeVectorMath');d.operation='SUBTRACT';ln(gm.outputs['Position'],d.inputs[0]);ln(oi.outputs['Location'],d.inputs[1]);s=N('ShaderNodeVectorMath');s.operation='SCALE';s.inputs['Scale'].default_value=1.1;ln(d.outputs[0],s.inputs[0]);b=N('ShaderNodeVectorMath');ln(a.outputs[0],b.inputs[0]);ln(s.outputs[0],b.inputs[1]);c=N('ShaderNodeVectorMath');c.operation='NORMALIZE';ln(b.outputs[0],c.inputs[0]);src=c.outputs[0]
        else:src=N('ShaderNodeNewGeometry').outputs['Normal']
        x=N('ShaderNodeVectorTransform');x.vector_type='NORMAL';x.convert_from='WORLD';x.convert_to='CAMERA';ln(src,x.inputs[0]);q=N('ShaderNodeVectorMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=(.5,.5,-.5);q.inputs[2].default_value=(.5,.5,.5);ln(x.outputs[0],q.inputs[0]);ln(q.outputs[0],e.inputs[0])
spr=[]
for c in cs:
    s=sel[np.linalg.norm(c3-c,axis=1)<RS*(.85+.3*r.random())];f=FF[s];u,inv=np.unique(f,return_inverse=True);p=co[u]-c;me=bpy.data.meshes.new('s');me.vertices.add(len(u));me.vertices.foreach_set('co',p.astype('f4').ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',inv.astype('i4').ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(len(f),dtype='i4')*3);me.uv_layers.new(name='UVMap').data.foreach_set('uv',UU[s].ravel().astype('f4'));me.materials.append(tw);me.update();spr.append(me);print('spray',len(f),p.min(0).round(2),p.max(0).round(2))
del co,FF,UU,z
from mathutils import Euler
def put(p,n,s=1.):
    o=bpy.data.objects.new('n',spr[r.integers(len(spr))]);o.location=p;o.rotation_euler=Euler((n[1]*-.55+r.normal()*.2,n[0]*.55+r.normal()*.2,r.random()*6.283));k=s*(.85+.4*r.random());o.scale=(k,k,k);o.color=(*(n*.5+.5),1);sc.collection.objects.link(o);return o
sites=[];objs=[]
for x,y,zz,q in L:
    for _ in range(int(11+25*q*q)):
        d=r.normal(size=3);d/=np.linalg.norm(d);d[2]=abs(d[2])*1.0-.18 if r.random()<.85 else d[2];p=np.array([x,y,zz])+d*q*np.array([1,1,.50])*(.62+.42*r.random());n=nrm(d*[.9,.9,1.1]+[(x-hx)/CR*.5,(y-hy)/CR*.5,.35]);objs.append(put(p,n));sites.append(p)
print('sprays',len(sites));me=bpy.data.meshes.new('t');me.from_pydata(V.tolist(),[],F.tolist());me.update();me.uv_layers.new(name='UVMap');lv=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',lv);me.uv_layers[0].data.foreach_set('uv',np.array(UV,'f4')[lv].ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(bk);wood=bpy.data.objects.new('trunk',me);sc.collection.objects.link(wood)
S=max(2*(CR*1.30+.9),H+.4);cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=S;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.samples=18;sc.cycles.use_denoising=False;sc.render.use_persistent_data=True;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.render.image_settings.color_mode='RGBA';sc.render.threads_mode='FIXED';sc.render.threads=2
def bleed(a,al):
    s=0;w=0
    for g in(3,14,60):
        k=gaussian_filter(al[...,0],g)[...,None]+1e-6;c=np.stack([gaussian_filter(a[...,i]*al[...,0],g) for i in range(3)],-1)/k;t=np.clip(k*200,0,1) if g<60 else 1;s=s+c*t*(1-w);w=w+t*(1-w)
    return np.where(al>.35,a[...,:3],s)
def shot(f):sc.render.filepath=f;bpy.ops.render.render(write_still=True);return Image.open(f).convert('RGBA')
ONLY=os.environ.get('ONLY')   # ONLY=cl: just the needle cushions
for k in'' if ONLY else 'cn':
    A=Image.new('RGBA',(2048,1024));sc.view_settings.view_transform='Standard' if k=='c' else 'Raw';shade(tw,k);shade(bk,k)
    for i in range(8):a=2*math.pi*i/8;co.location=(math.sin(a)*60,-math.cos(a)*60,S/2);co.rotation_euler=(math.pi/2,0,a);A.paste(shot(f'{TMP}_{k}{i}.png'),((i%4)*512,(i//4)*512))
    a=np.array(A).astype(float);al=a[...,3:]/255
    if k=='c':a[...,:3]=bleed(a,al);Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'_imp.webp',quality=86,alpha_quality=80,method=6);m=al[...,0]>.5;print('mean leaf colour',a[...,:3][m].mean(0).round(1))
    else:Image.fromarray(np.where(al>.05,a[...,:3],[128,128,255]).astype('u1')).resize((1024,512)).save(OUT+'_impn.jpg',quality=84)
# ---- four needle cushions for the near tree, 1.7 m across, seen from the side and a little from above
for o in objs:bpy.data.objects.remove(o)
wood.hide_render=True;shade(tw,'c');shade(bk,'c');sc.view_settings.view_transform='Standard';CS=1.7;cam.ortho_scale=CS;At=Image.new('RGBA',(1024,1024))
for k in range(4):
    t=[]
    for j in range(17):
        a=r.random()*6.283;q=math.sqrt(r.random())*.66;p=np.array([math.cos(a)*q,math.sin(a)*q*.8,.06-.45*q*q+r.normal()*.24]);t.append(put(p,nrm(np.array([p[0],p[1],.6])),.44))
    co.location=(0,-20,3.5);co.rotation_euler=(math.pi/2-.17,0,0);At.paste(shot(f'{TMP}_cl{k}.png'),((k%2)*512,(k//2)*512));[bpy.data.objects.remove(o) for o in t]
a=np.array(At).astype(float);al=a[...,3:]/255;a[...,:3]=bleed(a,al);Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'_cl.webp',quality=86);print('coverage',al.mean())
if ONLY:sys.exit()
q=np.array(sites);q=q[r.permutation(len(q))];rad=.36
while True:
    pts=[];G={}
    for p in q:
        c=tuple((p//rad).astype(int))
        if all(((z-p)**2).sum()>=rad*rad for dx in(-1,0,1) for dy in(-1,0,1) for dz in(-1,0,1) for z in G.get((c[0]+dx,c[1]+dy,c[2]+dz),())):G.setdefault(c,[]).append(p);pts.append(p)
    if len(pts)<=(620 if old else 480):break
    rad*=1.06
print('cards',len(pts));json.dump(dict(size=1.15,H=H,S=round(S,2),p=[[round(float(p[0]),2),round(float(p[2]),2),round(float(-p[1]),2)] for p in pts]),open(OUT+'.json','w'))
bpy.data.objects.remove(co);bpy.context.view_layer.objects.active=wood;q=wood.modifiers.new('d','DECIMATE');q.ratio=min(1,(5200 if old else 3800)/(len(F)*2));bpy.ops.object.modifier_apply(modifier='d');bpy.ops.export_scene.gltf(filepath=OUT+'.glb',export_format='GLB',export_materials='PLACEHOLDER',export_animations=False)
b=np.array(Image.open(BARK).convert('RGB').resize((768,768),Image.LANCZOS)).astype(float)/255;Image.fromarray((np.clip(b**2.2*np.array([1.25,1.12,1.05]),0,1)**(1/2.2)*255).astype('u1')).save(OUT+'_bark.jpg',quality=82)
print({x:os.path.getsize(OUT+x) for x in('.glb','.json','_cl.webp','_bark.jpg','_imp.webp','_impn.jpg')},'wood tris',len(F)*2,'S',S)
