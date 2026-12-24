# Trees of the forest venue. python3 forest_tree.py <kind> : pin (Scots pine, Poly Haven pine_tree_01 a, CC0), spr (spruce, fir_tree_01 a), pi2 (pines b and c), sp2 (fir_tree_01 b and fir_sapling_medium a, full to the ground), bir (birch, generated here: no scan of one exists)
# Writes site/a/forest_<kind>_imp.webp (4x2 views, each 512 wide and 1024 high: a card is W wide and 2 W high), _impn.jpg and, for pin and spr, the near tree (.glb .json _cl.webp _bark.jpg)
import bpy,sys,numpy as np,math,json,os
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
kind=sys.argv[1];OUT='/home/user/game/site/a/forest_'+kind;TMP=os.environ.get('TMPD','/tmp')+'/f_'+kind;P='/home/user/src/polyhaven-models-nature-'
rg=np.random.default_rng(4)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def raw(name,co,quads,mats,mi,col=None):
    m=bpy.data.meshes.new(name);m.from_pydata(co,[],quads);m.update()
    for x in mats:m.materials.append(x)
    m.polygons.foreach_set('material_index',mi)
    if col is not None:
        a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f4').ravel())
    o=bpy.data.objects.new(name,m);sc.collection.objects.link(o);return o
def birch(seed,H,bare):
    r=np.random.default_rng(seed);co=[];fc=[];mi=[];col=[]
    ph=r.random(4)*6
    def path(t):return np.array([.28*math.sin(t*3+ph[0])*t+.10*math.sin(t*9+ph[1]),.28*math.sin(t*2.6+ph[2])*t+.10*math.sin(t*8+ph[3]),t*H])
    def tube(pts,rad,n,m,c):
        b=len(co)
        for k,(p,q) in enumerate(zip(pts,rad)):
            d=pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)];d=d/np.linalg.norm(d);u=np.cross(d,[.3,.9,.1]);u/=np.linalg.norm(u);v=np.cross(d,u)
            for j in range(n):
                a=2*math.pi*j/n;co.append(p+(u*math.cos(a)+v*math.sin(a))*q);h=p[2];n1=math.sin(h*7.3+ph[0]*3)*math.sin(h*17+a*1+ph[1]);
                cc=np.array(c(p,a,k)) ;col.append(cc)
        for k in range(len(pts)-1):
            for j in range(n):fc.append((b+k*n+j,b+k*n+(j+1)%n,b+k*n+n+(j+1)%n,b+k*n+n+j));mi.append(m)
    lent=r.random((400,16))
    def white(p,a,k):
        h=p[2];f=min(1,max(0,(h-.2)/1.3));q=lent[k%400,int(a/6.29*16)];w=np.array([.70,.68,.62])*(.86+.14*q)
        if q<.10+.25*(1-f)+.02*h/H:w=np.array([.055,.05,.045])
        return w*(1-(1-f)*.5)*(1 if h<H*.62 else .45)
    N=230;tp=[path(i/N) for i in range(N+1)];tube(tp,[.105*(1-.93*(i/N)**.9)+.05*math.exp(-i/N*H*2.2) for i in range(N+1)],16,0,white)
    leaf=[]
    nb=46
    for i in range(nb):
        t=bare+(1-bare)*((i+r.random()*.7)/nb)**.92*.97;a=i*2.4+r.random()*.8;prof=math.sin(min(1,(t-bare)/(1-bare)*.80+.20)*math.pi)**.9;L=(.35+2.7*prof)*(.8+.4*r.random());p=path(t);d=np.array([math.cos(a),math.sin(a),1.15+.6*t]);d/=np.linalg.norm(d);pts=[p.copy()];M=12
        for k in range(M):
            d=d+np.array([r.normal()*.07,r.normal()*.07,-.085-.05*k/M]);d/=np.linalg.norm(d);p=p+d*L/M;pts.append(p.copy())
        tube(pts,[.030*(1-t*.55)*(1-.85*k/M)+.003 for k in range(M+1)],5,1,lambda p,a,k:(.10,.075,.06))
        for q in range(17):
            s=2+(M-2)*(q+r.random())/17;k=min(M-1,int(s));p2=pts[k]+(pts[k+1]-pts[k])*(s-k);a2=r.random()*6.28;d2=(pts[k+1]-pts[k])/np.linalg.norm(pts[k+1]-pts[k])*.55+np.array([math.cos(a2),math.sin(a2),.15])*.8;d2/=np.linalg.norm(d2);L2=(.45+.75*r.random())*(1.1-.45*s/M);pp=[p2.copy()]
            for z in range(7):
                d2=d2+np.array([0,0,-.30]);d2/=np.linalg.norm(d2);p2=p2+d2*L2/7;pp.append(p2.copy())
            tube(pp,[.0055*(1-.8*z/7)+.0012 for z in range(8)],3,1,lambda p,a,k:(.09,.06,.05))
            for z in range(int(52*L2)):
                w=.8+r.random()*6.2;z0=min(6,int(w));leaf.append(pp[z0]+(pp[z0+1]-pp[z0])*(w-z0)+r.normal(size=3)*np.array([.075,.075,.06]))
    leaf=np.array(leaf);n=len(leaf);print('leaves',n);s=(.036+.022*r.random(n))[:,None];ax=r.normal(size=(n,3));ax[:,2]-=.9;ax/=np.linalg.norm(ax,axis=1)[:,None];sd=np.cross(ax,r.normal(size=(n,3)));sd/=np.linalg.norm(sd,axis=1)[:,None]
    q=np.stack([leaf-ax*s,leaf+sd*s*.62-ax*s*.2,leaf+ax*s*1.25,leaf-sd*s*.62-ax*s*.2],1).reshape(-1,3);b=len(co);g=r.random((n,1));c=np.array([.060,.098,.026])*(1-g)+np.array([.115,.145,.040])*g;yl=r.random((n,1))<.03;c=np.where(yl,[.26,.20,.05],c)
    co2=np.r_[np.array(co),q];col2=np.r_[np.array(col),np.repeat(c,4,0)];fc.extend([(b+4*i,b+4*i+1,b+4*i+2,b+4*i+3) for i in range(n)]);mi.extend([2]*n)
    ms=[]
    for nm in('trunk','branches','leaves'):
        m=bpy.data.materials.new(nm);m.use_nodes=True;nt=m.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='Col';bs=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);ms.append(m)
    return raw('birch%d'%seed,co2.tolist(),fc,ms,np.array(mi,'i4'),col2)
FIT={} # height of each variant in the picture, so that both fill their cell
if kind=='bir':objs=[birch(3,15.2,.24)];W=7.8
else:
    src={'pin':[(P+'4/pine_tree_01/1k/pine_tree_01_1k.gltf',(0,))],'spr':[(P+'2/fir_tree_01/1k/fir_tree_01_1k.gltf',(0,))],'pi2':[(P+'4/pine_tree_01/1k/pine_tree_01_1k.gltf',(1,2))],'sp2':[(P+'2/fir_tree_01/1k/fir_tree_01_1k.gltf',(1,)),('/home/user/src/ph/fir_sapling_medium/fir_sapling_medium.gltf',(0,))]}[kind];objs=[]
    for f,pick_ in src:
        old=set(sc.objects);bpy.ops.import_scene.gltf(filepath=f);ms=sorted([o for o in sc.objects if o.type=='MESH' and o not in old],key=lambda o:o.name)
        for i,o in enumerate(ms):
            if i in pick_:mw=o.matrix_world.copy();mw.translation=(0,0,0);o.data.transform(mw);o.parent=None;o.matrix_world.identity();objs.append(o)
            else:d=o.data;bpy.data.objects.remove(o);bpy.data.meshes.remove(d)
    W={'pin':10.2,'spr':9.7,'pi2':8.9,'sp2':7.2}[kind]
    for n in list(bpy.data.objects):
        if n.type!='MESH':bpy.data.objects.remove(n)
kin='pin' if kind in('pin','pi2') else 'spr' if kind!='bir' else 'bir'
AL=bpy.data.images.load('/home/user/src/ph/fir_sapling_medium/alpha.png') if kind=='sp2' else None
if AL:AL.colorspace_settings.name='Non-Color'
def isleaf(n):return 'leaves' in n or 'twig' in n
def emi(o,k,ao=True):
    for m in o.data.materials:
        nt=m.node_tree;b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];outn=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0];e=nt.nodes.get('E') or nt.nodes.new('ShaderNodeEmission');e.name='E';N=nt.nodes.new
        if k=='c':
            s=b.inputs['Base Color'].links[0].from_socket
            mul=lambda a,c:(lambda x:(setattr(x,'operation','MULTIPLY'),nt.links.new(a,x.inputs[0]),(nt.links.new(c,x.inputs[1]) if hasattr(c,'links') else setattr(x.inputs[1],'default_value',c)),x.outputs[0])[-1])(N('ShaderNodeVectorMath'))
            if kin=='pin' and not isleaf(m.name): # the bark of a Scots pine turns from grey plates to thin orange flakes on its way up
                g=N('ShaderNodeNewGeometry');z=N('ShaderNodeSeparateXYZ');nt.links.new(g.outputs['Position'],z.inputs[0]);r=N('ShaderNodeMapRange');r.inputs[1].default_value=4.5;r.inputs[2].default_value=10.5;nt.links.new(z.outputs[2],r.inputs[0]);mx=N('ShaderNodeMix');mx.data_type='VECTOR';nt.links.new(r.outputs[0],mx.inputs[0]);mx.inputs[4].default_value=(1.25,1.2,1.2);mx.inputs[5].default_value=(4.0,2.15,1.15);s=mul(s,mx.outputs[1])
            elif not isleaf(m.name) and kin=='spr':s=mul(s,(1.35,1.25,1.2))
            if ao:
                a=N('ShaderNodeAmbientOcclusion');a.inputs['Distance'].default_value=1.5;a.samples=4;r=N('ShaderNodeMapRange');r.inputs[3].default_value=.30;r.inputs[2].default_value=.75;r.inputs[4].default_value=1.12;nt.links.new(a.outputs['AO'],r.inputs[0]);v=N('ShaderNodeCombineXYZ');[nt.links.new(r.outputs[0],v.inputs[i]) for i in range(3)];s=mul(s,v.outputs[0])
            nt.links.new(s,e.inputs[0])
        else:
            g=N('ShaderNodeNewGeometry');x=N('ShaderNodeVectorTransform');x.vector_type='NORMAL';x.convert_from='WORLD';x.convert_to='CAMERA';nt.links.new(g.outputs['Normal'],x.inputs[0]);q=N('ShaderNodeVectorMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=(.5,.5,-.5);q.inputs[2].default_value=(.5,.5,.5);nt.links.new(x.outputs[0],q.inputs[0]);nt.links.new(q.outputs[0],e.inputs[0])
        if AL and 'sapling' in m.name and isleaf(m.name):
            x=N('ShaderNodeMixShader');t=N('ShaderNodeTexImage');t.image=AL;nt.links.new(t.outputs[0],x.inputs[0]);nt.links.new(N('ShaderNodeBsdfTransparent').outputs[0],x.inputs[1]);nt.links.new(e.outputs[0],x.inputs[2]);nt.links.new(x.outputs[0],outn.inputs[0])
        else:nt.links.new(e.outputs[0],outn.inputs[0])
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.sensor_fit='VERTICAL';co_=bpy.data.objects.new('c',cam);sc.collection.objects.link(co_);sc.camera=co_;cam.ortho_scale=2*W
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.transparent_max_bounces=32;sc.render.use_persistent_data=kind!='pi2';sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=512;sc.render.resolution_y=1024;sc.render.image_settings.color_mode='RGBA';sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('TH','2'))
def bleed(a,al):
    # colour under the transparent parts: the nearest leaves', so that smaller mip levels keep the right edge colour
    s=0;w=0
    for g in(3,14,60):
        k=gaussian_filter(al[...,0],g)[...,None]+1e-6;c=np.stack([gaussian_filter(a[...,i]*al[...,0],g) for i in range(3)],-1)/k;t=np.clip(k*200,0,1) if g<60 else 1;s=s+c*t*(1-w);w=w+t*(1-w)
    return np.where(al>.35,a[...,:3],s)
for k in ('' if os.environ.get('NEAR') else 'cn'): # NEAR=1: keep the views, make the near tree only
    A=Image.new('RGBA',(2048,2048));sc.view_settings.view_transform='Standard' if k=='c' else 'Raw'
    for v,o in enumerate(objs):
        for q in objs:q.hide_render=q is not o
        emi(o,k);n=8//len(objs);w_=max(v.co.z for v in o.data.vertices)*.502 if len(objs)>1 else W;cam.ortho_scale=2*w_
        for i in range(n):
            a=2*math.pi*i/n;co_.location=(math.sin(a)*60,-math.cos(a)*60,w_-.05);co_.rotation_euler=(math.pi/2,0,a);f=f'{TMP}_{k}{v}{i}.png';sc.render.filepath=f;bpy.ops.render.render(write_still=True);j=v*n+i;A.paste(Image.open(f).convert('RGBA'),((j%4)*512,(j//4)*1024))
    a=np.array(A).astype(float);al=a[...,3:]/255
    if k=='c':
        a[...,:3]=bleed(a,al);a[...,3]*=.80;h_=a.shape[0]//2;y_=np.tile(1-(np.arange(h_)+.5)/h_,2);t_=np.clip((.62-y_)/.34,0,1);a[...,:3]*=(1+(0 if kind=='bir' else .95)*t_*t_*(3-2*t_))[:,None,None];Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'_imp.webp',quality=80,alpha_quality=70,method=6)
    else:Image.fromarray(np.where(al>.05,a[...,:3],[128,128,255]).astype('u1')).resize((1024,1024)).save(OUT+'_impn.jpg',quality=82)
print('IMP',kind,os.path.getsize(OUT+'_imp.webp'),flush=True)
if kind in('pi2','sp2','bir'):sys.exit()
# ---- near version
o=objs[0];me=o.data;names=[m.name for m in me.materials];F=len(me.polygons)
mi=np.empty(F,'i4');me.polygons.foreach_get('material_index',mi);ls=np.empty(F,'i4');me.polygons.foreach_get('loop_start',ls);lv=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',lv);co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
lt=np.diff(np.r_[ls,len(lv)]);leafm=[i for i,x in enumerate(names) if isleaf(x)];cen=co[lv[ls]];lp=cen[np.isin(mi,leafm)]
H=float(co[:,2].max());cs=1.30 if kind=='pin' else 1.45;sub=lp[rg.choice(len(lp),60000)];T=cKDTree(sub);dens=np.array([len(q) for q in T.query_ball_point(sub[:3000],cs*.5)])*(np.hypot(sub[:3000,0],sub[:3000,1])>.8);pick=[]
for i in np.argsort(-dens):
    if all(np.linalg.norm(sub[i]-sub[j])>cs*1.2 for j in pick):pick.append(i)
    if len(pick)==4:break
okm=np.array([isleaf(x) or 'branch' in x or x.endswith('bark') for x in names]);emi(o,'c');sc.view_settings.view_transform='Standard';cam.ortho_scale=cs*1.15;cam.clip_start=.01;sc.render.resolution_x=sc.render.resolution_y=512
At=Image.new('RGBA',(1024,1024));UL=me.uv_layers[0] if me.uv_layers else None
if UL:
    UV=np.empty(len(lv)*2,'f4');UL.data.foreach_get('uv',UV);UV=UV.reshape(-1,2)
def part(pk,cc=co):
    lk=np.repeat(pk,lt);uq,inv=np.unique(lv[lk],return_inverse=True);dm=bpy.data.meshes.new('d');dm.vertices.add(len(uq));dm.vertices.foreach_set('co',cc[uq].ravel().astype('f4'));dm.loops.add(len(inv));dm.loops.foreach_set('vertex_index',inv.astype('i4'));dm.polygons.add(int(pk.sum()));dm.polygons.foreach_set('loop_start',np.r_[0,np.cumsum(lt[pk])[:-1]].astype('i4'));return dm,lk,uq
for k,i in enumerate(pick):
    p=sub[i];r=np.linalg.norm((cen-p)*np.array([1,1.5,1]),axis=1)*(1+.14*np.sin(np.arctan2(cen[:,2]-p[2],cen[:,0]-p[0])*5+k));dm,lk,uq=part((r<cs*.5)&okm[mi])
    for m in me.materials:dm.materials.append(m)
    dm.polygons.foreach_set('material_index',mi[(r<cs*.5)&okm[mi]])
    if UL:dm.uv_layers.new(name=UL.name).data.foreach_set('uv',UV[lk].ravel())
    for ca in me.color_attributes:
        cr=ca.domain=='CORNER';ar=np.empty((len(lv) if cr else len(co))*4,'f4');ca.data.foreach_get('color',ar);dm.color_attributes.new(ca.name,ca.data_type,ca.domain).data.foreach_set('color',ar.reshape(-1,4)[lk if cr else uq].ravel())
    dm.update();d=bpy.data.objects.new('d',dm);sc.collection.objects.link(d);o.hide_render=True;co_.location=(p[0],p[1]-20,p[2]);co_.rotation_euler=(math.pi/2,0,0);sc.render.filepath=f'{TMP}_cl{k}.png';bpy.ops.render.render(write_still=True);At.paste(Image.open(sc.render.filepath).convert('RGBA'),((k%2)*512,(k//2)*512));bpy.data.objects.remove(d)
a=np.array(At).astype(float);al=a[...,3:]/255;a[...,:3]=bleed(a,al);Image.fromarray(np.clip(a,0,255).astype('u1')).save(OUT+'_cl.webp',quality=82);print('coverage',al.mean(),flush=True)
q=sub[rg.permutation(len(sub))];rad=cs*.22;cap=1150
while True:
    pts=[];G={}
    for p in q:
        c=tuple((p//rad).astype(int))
        if all(((z-p)**2).sum()>=rad*rad for dx in(-1,0,1) for dy in(-1,0,1) for dz in(-1,0,1) for z in G.get((c[0]+dx,c[1]+dy,c[2]+dz),())):G.setdefault(c,[]).append(p);pts.append(p)
    if len(pts)<=cap:break
    rad*=1.12
pts=np.asarray(pts);_t=cKDTree(pts);_n=np.array([len(q) for q in _t.query_ball_point(pts,1.1)]);_r=np.random.default_rng(3);_d=np.hypot(pts[:,0],pts[:,1]);pts=pts[((_n+_r.normal(size=len(pts))*2>=np.quantile(_n,.34))&(_r.random(len(pts))>.14))|(_d>np.quantile(_d,.93))]  # open gaps between the pads of needles
print('cards',len(pts));json.dump(dict(size=.92 if kind=='pin' else .98,H=round(H,2),S=W,p=[[round(float(p[0]),2),round(float(p[2]),2),round(float(-p[1]),2)] for p in pts]),open(OUT+'.json','w'))
for w,nm in enumerate(names):
    if isleaf(nm):continue
    pk=mi==w
    if 'trunk' not in nm and kind=='bir': # keep the big limbs only
        pk&=np.arange(F)>=0
    if not pk.any():continue
    dm,lk,uq=part(pk);dm.polygons.foreach_set('use_smooth',[True]*int(pk.sum()));dm.update();d=bpy.data.objects.new(nm,dm);sc.collection.objects.link(d);bpy.context.view_layer.objects.active=d
    tgt=1500 if 'trunk' in nm else 1500 if 'dead' not in nm else 600;m=d.modifiers.new('d','DECIMATE');m.ratio=min(1,tgt/pk.sum());bpy.ops.object.modifier_apply(modifier='d')
    # own mapping: once round the trunk, bottom to top once: the bark picture is the whole height of the tree
    dm=d.data;n=len(dm.loops);l=np.empty(n,'i4');dm.loops.foreach_get('vertex_index',l);c=np.array([v.co for v in dm.vertices]);trunk='trunk' in nm;u=np.arctan2(c[l,1],c[l,0])/(2*math.pi)+.5 if trunk else (c[l,0]+c[l,1])*.8;v=c[l,2]/H
    if trunk:
        for pl in dm.polygons:
            s=slice(pl.loop_start,pl.loop_start+pl.loop_total)
            if np.ptp(u[s])>.5:u[s]=np.where(u[s]<.5,u[s]+1,u[s])
    dm.uv_layers.new(name='UVMap').data.foreach_set('uv',np.stack([u,v],1).astype('f4').ravel());dm.materials.clear();dm.materials.append(bpy.data.materials.new('w%d'%w))
for x in list(objs)+[co_]:bpy.data.objects.remove(x)
bpy.ops.export_scene.gltf(filepath=OUT+'.glb',export_format='GLB',export_materials='PLACEHOLDER',export_animations=False)
# bark picture 512 x 2048, foot of the tree at the bottom
w,h=512,2048;y=np.linspace(H,0,h)[:,None]
if kind!='bir':
    b=np.array(Image.open(P+('4/pine_tree_01/1k/textures/pine_tree_01' if kind=='pin' else '2/fir_tree_01/1k/textures/fir_tree_01')+'_bark_diff_1k.jpg').convert('RGB').resize((512,512))).astype(float);b=np.tile(b,(4,1,1))/255;t=np.clip((y-4.5)/6,0,1)[...,None]*(kind=='pin');lin=b**2.2;lin=lin*((1-t)*np.array([1.6,1.5,1.45])+t*np.array([5.0,2.6,1.35]));a=np.clip(lin,0,1)**(1/2.2)
else:
    a=np.ones((h,w,3))*np.array([.80,.78,.73]);n=gaussian_filter(rg.normal(size=(h,w)),(1.2,26),mode='wrap');n/=n.std();n2=gaussian_filter(rg.normal(size=(h,w)),(9,20),mode='wrap');n2/=n2.std();n3=gaussian_filter(rg.normal(size=(h,w)),(40,60),mode='wrap');n3/=n3.std()
    a*=(1+.05*n2+.05*n3)[...,None];d=np.clip((n+.35*n3-1.55)*3,0,1);foot=np.clip(1.3-y/1.1,0,1);d=np.clip(d+np.clip(n2*1.4+foot*3.2-1.6,0,1),0,1)[...,None];a=a*(1-d)+np.array([.17,.16,.15])*d;a=np.clip(a,0,1)
Image.fromarray((a*255).astype('u1')).save(OUT+'_bark.jpg',quality=80)
print('SIZE',kind,W,H,{e:os.path.getsize(OUT+e) for e in('.glb','.json','_cl.webp','_bark.jpg','_imp.webp','_impn.jpg')})
