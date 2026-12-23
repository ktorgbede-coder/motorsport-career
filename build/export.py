import bpy,sys,numpy as np
L=sys.argv[1];bpy.ops.wm.open_mainfile(filepath=f'kart{L}.blend');sc=bpy.context.scene
B=lambda x,y,z:(x,-z,y);pos={}
for o in sc.objects:
    n=o.name
    if n.endswith('tyreF') or n=='rimF':pos[n]=B(.525,.127,1.045)
    elif n.endswith('tyreR') or n=='rimR':pos[n]=B(.61,.139,0)
    elif n in('helmet','hblack','visor'):pos[n]=B(0,.765,.135)
for n,p in pos.items():bpy.data.objects[n].location=p
bpy.ops.mesh.primitive_plane_add(size=30);gp=bpy.context.object
sc.render.engine='CYCLES';sc.cycles.samples=48;sc.render.bake.target='VERTEX_COLORS'
if not sc.world:sc.world=bpy.data.worlds.new('w')
sc.world.light_settings.distance=.6
bpy.ops.object.select_all(action='DESELECT')
for o in sc.objects:
    if o is gp:continue
    a=o.data.color_attributes.new('AO','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=a;o.data.color_attributes.render_color_index=list(o.data.color_attributes.keys()).index('AO')
    m=o.data.materials[0];m.use_nodes=True
    o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='AO');o.select_set(False)
    n=len(o.data.vertices);ao=np.empty(n*4,'f4');a.data.foreach_get('color',ao);c=o.data.color_attributes['Color'];q=np.empty(n*4,'f4');c.data.foreach_get('color',q);q=q.reshape(-1,4)
    if o.name not in('suit','glove','boot'):q[:,:3]=0
    q[:,3]=ao.reshape(-1,4)[:,0];c.data.foreach_set('color',q.ravel());o.data.color_attributes.remove(o.data.color_attributes['AO']);o.data.color_attributes.active_color_index=0;o.data.color_attributes.render_color_index=0
bpy.data.objects.remove(gp)
for n in pos:bpy.data.objects[n].location=(0,0,0)
# drop UVs that are never used
for o in sc.objects:
    if o.name not in('body','helmet','visor','tyreF','tyreR'):
        for u in list(o.data.uv_layers):o.data.uv_layers.remove(u)
bpy.ops.export_scene.gltf(filepath=f'../assets/kart{L}.glb',export_format='GLB',export_materials='PLACEHOLDER',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_morph=True,export_morph_normal=False,export_yup=True,export_animations=False)
