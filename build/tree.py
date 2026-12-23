import bpy,sys,numpy as np,math,glob
src,out,tr_leaf,scale,azn=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]),8
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src);sc=bpy.context.scene
ms=[o for o in sc.objects if o.type=='MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in ms:o.select_set(True)
bpy.context.view_layer.objects.active=ms[0];bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for o in ms:
    print(o.name,len(o.data.polygons),[m.name for m in o.data.materials],[round(x,1) for x in o.dimensions],[round(x,1) for x in o.bound_box[0]])
if out=='info':sys.exit()
if len(ms)>1:bpy.ops.object.join()
o=bpy.context.view_layer.objects.active
# ---- impostor: emission renders of albedo and normal
def emi(kind):
    for m in o.data.materials:
        nt=m.node_tree;b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];outn=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]
        e=nt.nodes.get('E') or nt.nodes.new('ShaderNodeEmission');e.name='E'
        if kind=='c':
            l=b.inputs['Base Color'].links
            if l:nt.links.new(l[0].from_socket,e.inputs[0])
        else:
            g=nt.nodes.new('ShaderNodeNewGeometry');x=nt.nodes.new('ShaderNodeVectorTransform');x.vector_type='NORMAL';x.convert_from='WORLD';x.convert_to='CAMERA';nt.links.new(g.outputs['Normal'],x.inputs[0])
            q=nt.nodes.new('ShaderNodeVectorMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=(.5,.5,-.5);q.inputs[2].default_value=(.5,.5,.5);nt.links.new(x.outputs[0],q.inputs[0]);nt.links.new(q.outputs[0],e.inputs[0])
        t=nt.nodes.get('T') or nt.nodes.new('ShaderNodeBsdfTransparent');t.name='T';mx=nt.nodes.get('X') or nt.nodes.new('ShaderNodeMixShader');mx.name='X'
        al=b.inputs['Alpha'].links
        if al:nt.links.new(al[0].from_socket,mx.inputs[0])
        else:mx.inputs[0].default_value=1
        nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(e.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],outn.inputs[0])
bb=np.array(o.bound_box);H=bb[:,2].max();z0=min(0,bb[:,2].min());c=[(bb[:,0].min()+bb[:,0].max())/2,(bb[:,1].min()+bb[:,1].max())/2];co=np.empty(len(o.data.vertices)*3,'f4');o.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);R=np.hypot(co[:,0]-c[0],co[:,1]-c[1]).max();S=max(2*R,H)*1.02
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=S;co_=bpy.data.objects.new('c',cam);sc.collection.objects.link(co_);sc.camera=co_
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.view_settings.view_transform='Raw';sc.cycles.transparent_max_bounces=24
sc.render.image_settings.color_mode='RGBA'
for k in'':
    emi(k)
    if k=='c':sc.view_settings.view_transform='Standard'
    else:sc.view_settings.view_transform='Raw'
    for i in range(azn):
        a=2*math.pi*i/azn;co_.location=(c[0]+math.sin(a)*60,c[1]-math.cos(a)*60,S/2);co_.rotation_euler=(math.pi/2,0,a);sc.render.filepath=f'/tmp/imp_{out}_{k}{i}.png';bpy.ops.render.render(write_still=True)
from PIL import Image
for k in'':
    A=Image.new('RGBA',(2048,1024))
    for i in range(azn):A.paste(Image.open(f'/tmp/imp_{out}_{k}{i}.png').convert('RGBA'),((i%4)*512,(i//4)*512))
    a=np.array(A).astype(float);al=a[...,3:]/255
    if k=='c':
        base=(a[...,:3]*al).reshape(-1,3).sum(0)/al.sum();rgb=np.where(al>.05,a[...,:3],base);a[...,:3]=rgb;Image.fromarray(a.astype('u1')).save(f'../assets/{out}_imp.webp',quality=88);
    else:
        rgb=np.where(al>.05,a[...,:3],[128,128,255]);Image.fromarray(rgb.astype('u1')).resize((1024,512)).save(f'../assets/{out}_impn.jpg',quality=85)
# ---- near version: foliage cluster cards
import bmesh,json
from scipy.spatial import cKDTree
me=o.data;names=[m.name for m in me.materials];mi=np.empty(len(me.polygons),'i4');me.polygons.foreach_get('material_index',mi)
ls=np.empty(len(me.polygons),'i4');me.polygons.foreach_get('loop_start',ls);lv=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',lv)
UV=np.empty(len(me.loops)*2,'f4');me.uv_layers[0].data.foreach_get('uv',UV);UV=UV.reshape(-1,2)
ua=lambda u:(lambda a:(u.data.foreach_get('uv',a),a.reshape(-1,2))[1])(np.empty(len(me.loops)*2,'f4'))
print('uvs',[u.name for u in me.uv_layers]);okm=np.array([('leaves' in x or 'branches' in x) for x in names])
leaf=[i for i,x in enumerate(names) if 'leaves' in x];lp=co[lv[ls[np.isin(mi,leaf)]]]
rg=np.random.default_rng(2);sub=lp[rg.choice(len(lp),15000)];T=cKDTree(sub);cs=S*scale
dens=np.array([len(q) for q in T.query_ball_point(sub[:3000],cs*.5)]);order=np.argsort(-dens);pick=[];
for i in order:
    if all(np.linalg.norm(sub[i]-sub[j])>cs*1.3 for j in pick):pick.append(i)
    if len(pick)==4:break
emi('c');sc.view_settings.view_transform='Standard';cam.ortho_scale=cs*1.15;cam.clip_start=.01
At=Image.new('RGBA',(1024,1024));allv=co
for k,i in enumerate(pick):
    p=sub[i];r=np.linalg.norm((allv-p)*np.array([1,1.6,1]),axis=1)*(1+.12*np.sin(np.arctan2(allv[:,2]-p[2],allv[:,0]-p[0])*5+k));kv=r<cs*.5
    pk=np.logical_and.reduceat(kv[lv],ls)&okm[mi];lt=np.diff(np.r_[ls,len(lv)]);lk=np.repeat(pk,lt);l2=lv[lk];uq,inv=np.unique(l2,return_inverse=True)
    dm=bpy.data.meshes.new('d');dm.vertices.add(len(uq));dm.vertices.foreach_set('co',co[uq].ravel().astype('f4'));dm.loops.add(len(l2));dm.loops.foreach_set('vertex_index',inv.astype('i4'));dm.polygons.add(int(pk.sum()));st=np.r_[0,np.cumsum(lt[pk])[:-1]];dm.polygons.foreach_set('loop_start',st.astype('i4'))
    for m in me.materials:dm.materials.append(m)
    dm.polygons.foreach_set('material_index',mi[pk]);[dm.uv_layers.new(name=u.name).data.foreach_set('uv',ua(u)[lk].ravel()) for u in me.uv_layers];
    for ca in me.color_attributes:
        nn=len(lv) if ca.domain=='CORNER' else len(co);ar=np.empty(nn*4,'f4');ca.data.foreach_get('color',ar);ar=ar.reshape(-1,4);na=dm.color_attributes.new(ca.name,ca.data_type,ca.domain);na.data.foreach_set('color',(ar[lk] if ca.domain=='CORNER' else ar[uq]).ravel())
    dm.update();d=bpy.data.objects.new('d',dm);sc.collection.objects.link(d);o.hide_render=True
    co_.location=(p[0],p[1]-20,p[2]);co_.rotation_euler=(math.pi/2,0,0);sc.render.filepath=f'/tmp/cl_{out}{k}.png';bpy.ops.render.render(write_still=True);At.paste(Image.open(sc.render.filepath).convert('RGBA'),((k%2)*512,(k//2)*512));bpy.data.objects.remove(d)
o.hide_render=False
a=np.array(At).astype(float);al=a[...,3:]/255;base=(a[...,:3]*al).reshape(-1,3).sum(0)/al.sum();a[...,:3]=np.where(al>.05,a[...,:3],base);Image.fromarray(a.astype('u1')).save(f'../assets/{out}_cl.webp',quality=86);print('coverage',al.mean())
# poisson-ish sample of card centres
pts=[];rad=cs*.30
q=sub[rg.permutation(len(sub))]
while True:
    pts=[];tree=None;grid={}
    for p in q:
        c_=tuple((p//rad).astype(int));ok=True
        for dx in(-1,0,1):
            for dy in(-1,0,1):
                for dz in(-1,0,1):
                    for z in grid.get((c_[0]+dx,c_[1]+dy,c_[2]+dz),()):
                        if ((z-p)**2).sum()<rad*rad:ok=False
        if ok:grid.setdefault(c_,[]).append(p);pts.append(p)
    if len(pts)<=tr_leaf:break
    rad*=1.35
pts=np.array(pts);print('cards',len(pts),'size',cs)
json.dump(dict(size=round(cs*1.15,3),H=round(float(H),2),S=round(float(S),2),p=[[round(float(p[0]-c[0]),2),round(float(p[2]),2),round(float(-(p[1]-c[1])),2)] for p in pts]),open(f'../assets/{out}.json','w'))
for w,nmw in enumerate(names):
    if 'leaves' in nmw:continue
    pk=mi==w;lt=np.diff(np.r_[ls,len(lv)]);lk=np.repeat(pk,lt);l2=lv[lk];uq,inv=np.unique(l2,return_inverse=True);cc=co[uq]-np.array([c[0],c[1],0],'f4')
    dm=bpy.data.meshes.new('d');dm.vertices.add(len(uq));dm.vertices.foreach_set('co',cc.ravel().astype('f4'));dm.loops.add(len(l2));dm.loops.foreach_set('vertex_index',inv.astype('i4'));dm.polygons.add(int(pk.sum()));dm.polygons.foreach_set('loop_start',np.r_[0,np.cumsum(lt[pk])[:-1]].astype('i4'));dm.uv_layers.new(name='UVMap').data.foreach_set('uv',UV[lk].ravel());dm.polygons.foreach_set('use_smooth',[True]*int(pk.sum()));dm.materials.append(bpy.data.materials.new('w%d'%w));dm.update()
    q=bpy.data.objects.new('branch' if 'branches' in nmw else 'trunk',dm);sc.collection.objects.link(q);bpy.context.view_layer.objects.active=q
    m=q.modifiers.new('d','DECIMATE');m.ratio=min(1,3000/pk.sum());bpy.ops.object.modifier_apply(modifier='d')
bpy.data.objects.remove(o)
bpy.data.objects.remove(co_)
bpy.ops.export_scene.gltf(filepath=f'../assets/{out}.glb',export_format='GLB',export_materials='PLACEHOLDER',export_animations=False)
print('SIZE',out,round(S,2),round(H,2))
