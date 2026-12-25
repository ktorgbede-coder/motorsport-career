# light on every point of a mesh, traced with Cycles: one small triangle per point is lit, the mesh itself only throws shade and bounces.
import bpy,numpy as np,math
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.use_denoising=False;sc.cycles.max_bounces=6;sc.cycles.diffuse_bounces=5;sc.cycles.glossy_bounces=1;sc.cycles.caustics_reflective=False;sc.cycles.sample_clamp_indirect=6;sc.render.threads_mode='AUTO';w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1);return sc
def to(v):v=np.asarray(v,float);return np.stack([v[...,0],-v[...,2],v[...,1]],-1)
def mat(c,emit=None,rough=.8):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial')
    if emit is not None:e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(1,1,1,1);e.inputs[1].default_value=emit
    else:e=n.nodes.new('ShaderNodeBsdfDiffuse');e.inputs[0].default_value=(*c,1)
    n.links.new(e.outputs[0],o.inputs[0]);return m
def obj(v,f,mats=None,ids=None):
    me=bpy.data.meshes.new('o');v=to(v);me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel());me.loops.add(len(f)*3);me.loops.foreach_set('vertex_index',np.asarray(f).ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(len(f))*3);me.update();me.validate()
    for m in mats or[]:me.materials.append(m)
    if ids is not None:me.polygons.foreach_set('material_index',ids.astype(np.int32))
    o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);return o
def probes(m,off=.004,inset=.10):
    v,f,n=m['v'],m['f'],m['n'];c=v[f].mean(1);s=np.zeros_like(v);k=np.zeros(len(v))
    for i in range(3):np.add.at(s,f[:,i],c);np.add.at(k,f[:,i],1)
    p=v+(s/np.maximum(k,1)[:,None]-v)*inset+n*off;u=np.cross(n,np.where(np.abs(n[:,1:2])<.9,[[0,1,0]],[[1,0,0]]));u/=np.linalg.norm(u,axis=1,keepdims=True)+1e-9;w=np.cross(n,u);r=.004;t=np.stack([p+u*r,p+(-.5*u+.866*w)*r,p+(-.5*u-.866*w)*r],1).reshape(-1,3);F=np.arange(len(t)).reshape(-1,3);nn=np.cross(t[F[:,1]]-t[F[:,0]],t[F[:,2]]-t[F[:,0]]);b=(nn*n).sum(1)<0;F[b]=F[b][:,::-1]
    o=obj(t,F,[mat((.8,.8,.8))]);o.data.color_attributes.new('c','FLOAT_COLOR','CORNER');o.data.attributes.active_color_index=0
    for a in('camera','diffuse','glossy','transmission','volume_scatter','shadow'):setattr(o,'visible_'+a,False)
    return o,F
def run(sc,o,F,n,spp):
    sc.cycles.samples=spp;b=sc.render.bake;b.target='VERTEX_COLORS';b.use_pass_direct=b.use_pass_indirect=True;b.use_pass_color=False;b.margin=0;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='DIFFUSE');c=np.zeros(len(F)*12);o.data.color_attributes['c'].data.foreach_get('color',c);return c.reshape(-1,3,4)[:,:,:3].mean((1,2))
def smooth(m,x,n=1,k=.5): # even out the noise along the mesh where points look the same way
    f,N=m['f'],m['n'];e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);w=np.clip((N[e[:,0]]*N[e[:,1]]).sum(1),0,1)**8
    for _ in range(n):
        s=np.zeros(len(x));q=np.zeros(len(x))+1e-6;np.add.at(s,e[:,0],x[e[:,1]]*w);np.add.at(q,e[:,0],w);x=x*(1-k)+k*np.where(q>1e-3,s/q,x)
    return x
def quad(c,u,v,mats): # emitting sheet: centre, half sides
    c,u,v=map(np.array,(c,u,v));return obj([c-u-v,c+u-v,c+u+v,c-u+v],[[0,1,2],[0,2,3]],mats)
