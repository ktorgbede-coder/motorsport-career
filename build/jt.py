import bpy
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='../assets/jac.glb')
for o in list(bpy.context.scene.objects):
    print(o.name,len(o.data.polygons))
    if o.name.startswith('branch'):bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath='../assets/jac.glb',export_format='GLB',export_materials='PLACEHOLDER',export_animations=False)
