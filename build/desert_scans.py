# From Poly Haven scans (CC0, 1k, fetched with forest_get.py into /home/user/src/ph): the sheet of small desert plants (desert_shr.webp; yucca, cholla and prickly pear are our own, see desert_plants.py),
# and boulders plus a car under its cover, reduced and packed into one sheet (desert_rocks.glb, desert_rocks_c.jpg, desert_rocks_n.jpg). python3 desert_scans.py [shr] [rocks]
import bpy,sys,math,struct,json,os,numpy as np
from PIL import Image
S='/home/user/src/ph/';OUT='../site/a/desert_';TMP='/tmp/dsc_%d.png'%os.getpid();WHAT=sys.argv[1:] or['shr','rocks'];rg=np.random.default_rng(3)
lin=lambda c:(np.array(c)/255.)**2.2
def load(n):bpy.ops.object.select_all(action='DESELECT');bpy.ops.import_scene.gltf(filepath=S+n+'/'+n+'.gltf');return [o for o in bpy.context.selected_objects if o.type=='MESH']
def bake(o):
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);n=len(o.data.vertices);a=np.empty(n*3,'f4');o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def put(o,v):o.data.vertices.foreach_set('co',np.asarray(v,'f4').ravel());o.data.update()
if'shr'in WHAT:
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.4;mr.inputs[2].default_value=1;mr.inputs[3].default_value=.35;mr.inputs[4].default_value=1.75;nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],mr.inputs[0]);nt.links.new(mr.outputs[0],bg.inputs[1])
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';c=bpy.data.objects.new('c',cam);sc.collection.objects.link(c);sc.camera=c;sc.render.engine='CYCLES';sc.cycles.samples=40;sc.cycles.use_denoising=False;sc.cycles.max_bounces=4;sc.cycles.transparent_max_bounces=40;sc.render.threads_mode='FIXED';sc.render.threads=2;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.render.image_settings.color_mode='RGBA';sc.view_settings.view_transform='Standard'
    def mats(ms,alpha=None,diff=None): # leaves let some light through
        for m in {s.material for o in ms for s in o.material_slots}:
            nt=m.node_tree;b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];ou=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0];src=b.inputs['Base Color'].links[0].from_socket
            if diff:q=nt.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(diff);src=q.outputs[0]
            d=nt.nodes.new('ShaderNodeBsdfDiffuse');t=nt.nodes.new('ShaderNodeBsdfTranslucent');k=nt.nodes.new('ShaderNodeMixShader');k.inputs[0].default_value=.3;nt.links.new(src,d.inputs[0]);nt.links.new(src,t.inputs[0]);nt.links.new(d.outputs[0],k.inputs[1]);nt.links.new(t.outputs[0],k.inputs[2]);al=None
            if alpha:q=nt.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(alpha);q.image.colorspace_settings.name='Non-Color';al=q.outputs[0]
            elif b.inputs['Alpha'].links:al=b.inputs['Alpha'].links[0].from_socket
            o=k.outputs[0]
            if al:z=nt.nodes.new('ShaderNodeBsdfTransparent');x=nt.nodes.new('ShaderNodeMixShader');nt.links.new(al,x.inputs[0]);nt.links.new(z.outputs[0],x.inputs[1]);nt.links.new(o,x.inputs[2]);o=x.outputs[0]
            nt.links.new(o,ou.inputs[0])
    if not os.path.exists('desert_shr_own.webp'):Image.open(OUT+'shr.webp').convert('RGBA').save('desert_shr_own.webp',quality=92)
    old=Image.open('desert_shr_own.webp').convert('RGBA')
    OS=[1.877,1.693,2.153,2.077,1.264,1.016,.744,.689,1.452,2.009,1.551,1.44,1.823,1.881,1.158,1.264]
    A=Image.new('RGBA',(2048,2048));SZ=[0]*16;HT=[0]*16
    def tone(im,target,sat=.55,con=1.1):
        a=np.asarray(im).astype(float)/255;al=a[...,3:];l=a[...,:3]**2.2;m=(l*al).sum((0,1))/al.sum();r=l/m;g=r.mean(-1,keepdims=True);r=np.maximum(g+(r-g)*sat,.02)**con;o=np.clip(lin(target)*r,0,1)**(1/2.2);return Image.fromarray((np.dstack([o,al])*255+.5).astype('u1'))
    def shoot(cell,obs,target,sat=.55,con=1.1):
        for o in sc.objects:
            if o.type=='MESH':o.hide_render=o not in obs
        bpy.context.view_layer.update();V=[]
        for o in obs:
            n=len(o.data.vertices);a=np.empty(n*3,'f4');o.data.vertices.foreach_get('co',a);M=np.array(o.matrix_world);V.append(a.reshape(-1,3)@M[:3,:3].T+M[:3,3])
        V=np.vstack(V);x=(V[:,0].min()+V[:,0].max())/2;H=V[:,2].max();sz=max((V[:,0].max()-V[:,0].min())*1.04,H*1.03);cam.ortho_scale=sz;c.location=(x,-60,sz/2-.004*sz);c.rotation_euler=(math.pi/2,0,0);sc.render.filepath=TMP;bpy.ops.render.render(write_still=True);im=tone(Image.open(TMP).convert('RGBA'),target,sat,con);A.paste(im,(cell%4*512,cell//4*512));SZ[cell]=round(float(sz),3);HT[cell]=round(float(H),2);print(cell,'S %.2f H %.2f'%(sz,H),flush=True)
    def norm(o,s): # one plant, its foot at the origin
        v=bake(o);k=v[:,2]<v[:,2].min()+.12*np.ptp(v[:,2]);v=v-[v[k,0].mean(),v[k,1].mean(),v[:,2].min()];put(o,v*s)
    def dup(o,x,y,r,s,z=1.):
        q=bpy.data.objects.new('d',o.data);sc.collection.objects.link(q);q.location=(x,y,-.01);q.rotation_euler=(rg.normal()*.08,rg.normal()*.08,r);q.scale=(s,s,s*z);return q
    b=load('wild_rooibos_bush');mats(b,S+'wild_rooibos_bush/Alpha.png');b.sort(key=lambda o:o.name);[norm(o,1.) for o in b];R=lambda n,sp:[dup(b[rg.integers(0,3)],rg.normal()*sp,rg.normal()*sp,rg.random()*6.28,.85+rg.random()*.4) for _ in range(n)]
    shoot(0,R(3,.24),(124,126,102),.35);shoot(1,R(5,.34),(134,132,106),.35);shoot(13,R(2,.12),(116,120,96),.35)
    CR=lambda n,sp,h,z:[dup(b[rg.integers(0,4)],rg.normal()*sp,rg.normal()*sp,rg.random()*6.28,(.8+rg.random()*.45)*h,z) for _ in range(n)]
    shoot(2,CR(6,.20,1.15,1.35),(112,108,62),.75);shoot(3,CR(4,.13,1.25,1.5),(120,112,66),.75);shoot(11,CR(4,.18,.9,.85),(142,114,84),.25,1.2)
    g=load('grass_medium_01');mats(g,S+'grass_medium_01/Alpha.png',S+'grass_medium_01/dry.jpg');[norm(o,1.) for o in g];BL=[o for o in g if any(k in o.name for k in('large','mid'))];TL=[o for o in g if 'tall' in o.name]
    gr=lambda n,m,sp,s,zz:[dup(BL[rg.integers(0,len(BL))],rg.normal()*sp,rg.normal()*sp,rg.random()*6.28,s*(.75+rg.random()*.5),zz) for _ in range(n)]+[dup(TL[rg.integers(0,len(TL))],rg.normal()*sp,rg.normal()*sp,rg.random()*6.28,s*(.7+rg.random()*.5)) for _ in range(m)]
    shoot(4,gr(9,12,.10,1.35,1.7),(196,170,122),.6);shoot(5,gr(12,9,.12,1.25,1.8),(188,160,112),.6);shoot(6,gr(3,2,.05,.95,1.2),(196,170,126),.6)
    g2=load('grass_medium_02');mats(g2,S+'grass_medium_02/Alpha.png',S+'grass_medium_02/dry.jpg');g2.sort(key=lambda o:o.name);[norm(o,1.) for o in g2];shoot(7,[dup(g2[rg.integers(2,5)],rg.normal()*.05,rg.normal()*.05,rg.random()*6.28,.8+rg.random()*.3) for _ in range(5)],(190,160,116),.6)
    s=load('shrub_02');mats(s);s.sort(key=lambda o:o.name);[norm(o,.62) for o in s];shoot(14,[dup(s[i],rg.normal()*.1,rg.normal()*.1,rg.random()*6,1) for i in(0,1,3)],(146,122,86),.45);shoot(15,[dup(s[i],rg.normal()*.1,rg.normal()*.1,rg.random()*6,1) for i in(2,3,0)],(134,116,80),.45)
    for cell,t,hh in((8,(108,108,74),.7),(9,(116,112,78),1.3),(10,(142,130,94),1.1),(12,(104,108,76),.69)):
        im=old.crop((cell%4*512,cell//4*512,cell%4*512+512,cell//4*512+512));A.paste(tone(im,t,.6,1.35),(cell%4*512,cell//4*512));SZ[cell]=OS[cell];HT[cell]=hh
    a=np.array(A).astype(float);al=a[...,3:]/255
    for q in range(16):
        y,x=q//4*512,q%4*512;t=a[y:y+512,x:x+512];k=al[y:y+512,x:x+512];m=(t[...,:3]*k).sum((0,1))/max(k.sum(),1);t[...,:3]=np.where(k>.05,t[...,:3],m)
    Image.fromarray(a.astype('u1')).save(OUT+'shr.webp',quality=82);print('SZ=',SZ,'\nHT=',HT)
if'rocks'in WHAT:
    bpy.ops.wm.read_factory_settings(use_empty=True);C=Image.new('RGB',(2048,3072));N=Image.new('RGB',(2048,3072));P=[];U=[];I=[];rng=[];nb=0
    for k,(n,tri,sm,t) in enumerate((('namaqualand_boulder_02',900,150,(172,122,90)),('namaqualand_boulder_03',620,70,(182,120,84)),('namaqualand_boulder_04',620,70,(176,108,72)),('namaqualand_boulder_06',520,60,(168,112,82)),('namaqualand_boulder_05',420,60,(186,134,98)),('covered_car',1900,0,(158,148,134)))):
        ob=load(n);bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in ob];bpy.context.view_layer.objects.active=ob[-1]
        im=lambda s:Image.open(f'{S}{n}/textures/'+[f for f in os.listdir(f'{S}{n}/textures') if s in f][0]).convert('RGB').resize((1024,1024),Image.LANCZOS);a=np.asarray(im('_diff')).astype(float)/255;a=a**2.2;m=np.median(a.reshape(-1,3)[a.reshape(-1,3).sum(1)>.05],0);r=a/m;g=r.mean(-1,keepdims=True);o=np.clip(lin(t)*(g+(r-g)*.55),0,1)**(1/2.2);x,y=k%2*1024,k//2*1024;C.paste(Image.fromarray((o*255).astype('u1')),(x,y));N.paste(im('_nor_gl'),(x,y))
        if len(ob)>1:bpy.ops.object.join()
        o0=bpy.context.view_layer.objects.active;v=bake(o0);put(o0,v-[(v[:,0].min()+v[:,0].max())/2,(v[:,1].min()+v[:,1].max())/2,v[:,2].min()])
        for tr in(tri,sm):
            if not tr:continue
            o=o0.copy();o.data=o0.data.copy();bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);me=o.data;me.calc_loop_triangles();q=o.modifiers.new('d','DECIMATE');q.ratio=min(1,tr/len(me.loop_triangles));q.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d');me=o.data;me.calc_loop_triangles();vi=np.array([l.vertex_index for l in me.loops]);uv=np.array([l.uv[:] for l in me.uv_layers[0].data]);co=np.array([v.co[:] for v in me.vertices]);tl=np.array([t.loops[:] for t in me.loop_triangles]);key=np.c_[vi,np.round(uv*4096)].astype(int);uq,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();p=co[vi[ix]];p=np.stack([p[:,0],p[:,2],-p[:,1]],-1);u=uv[ix]%1.0000001;i0=len(I);I+=(inv[tl]+nb).ravel().tolist();P.append(p);U.append(np.stack([(k%2+u[:,0])/2,1-(k//2+1-u[:,1])/3],-1));rng.append([i0,len(I),nb,len(p),round(float(p[:,1].max()),3),round(float(np.abs(p[:,0]).max()),3)]);nb+=len(p);print(n,len(tl),len(p),rng[-1],flush=True)
        for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    C.save(OUT+'rocks_c.jpg',quality=80);N.resize((1024,1536),Image.LANCZOS).save(OUT+'rocks_n.jpg',quality=82);P=np.vstack(P).astype('f4');Q=np.vstack(U).astype('f4');ix=np.array(I,'u2');bl=[P.tobytes(),Q.tobytes(),ix.tobytes()];of=np.cumsum([0]+[len(x)+(-len(x))%4 for x in bl]);bn=b''.join(x+b'\0'*((-len(x))%4) for x in bl)
    js=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='rocks',extras=dict(r=rng))],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,TEXCOORD_0=1),indices=2)])],accessors=[dict(bufferView=0,componentType=5126,count=len(P),type='VEC3',min=P.min(0).tolist(),max=P.max(0).tolist()),dict(bufferView=1,componentType=5126,count=len(Q),type='VEC2'),dict(bufferView=2,componentType=5123,count=len(ix),type='SCALAR')],bufferViews=[dict(buffer=0,byteOffset=int(of[i]),byteLength=len(bl[i])) for i in range(3)],buffers=[dict(byteLength=len(bn))])
    j=json.dumps(js).encode();j+=b' '*((-len(j))%4);open(OUT+'rocks.glb','wb').write(struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(bn))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bn),0x004E4942)+bn)
