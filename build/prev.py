import bpy,math,sys,mathutils
out,cam,tgt,lens=sys.argv[1],eval(sys.argv[2]),eval(sys.argv[3]),float(sys.argv[4])
bpy.ops.wm.open_mainfile(filepath='kart0.blend');sc=bpy.context.scene
C=dict(frame=(.02,.02,.022,.0,.3),steel=(.6,.6,.62,1,.3),alloy=(.7,.7,.72,1,.35),tray=(.6,.6,.62,1,.4),red=(.6,.02,.02,.5,.3),seat=(.25,.25,.27,.3,.35),wheelgrip=(.02,.02,.02,0,.8),wheelhub=(.03,.03,.03,1,.4),dash=(.02,.02,.02,0,.4),screen=(.1,.3,.2,0,.1),engine=(.45,.45,.46,1,.45),black=(.02,.02,.02,0,.5),exhaust=(.35,.33,.31,1,.4),radiator=(.3,.3,.3,1,.5),hose=(.02,.02,.1,0,.4),tank=(.7,.7,.65,0,.4),body=(.75,.03,.03,0,.25),suit=(.8,.8,.8,0,.85),glove=(.05,.05,.05,0,.8),boot=(.05,.05,.05,0,.6),helmet=(.8,.8,.8,0,.1),hblack=(.01,.01,.01,0,.3),visor=(.02,.02,.03,.9,.05))
for m in bpy.data.materials:
    m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];k=m.name;c=C.get(k)or((.018,.018,.018,0,.85) if k.startswith('tyre') else (.5,.36,.12,1,.3) if k.startswith('rim') else (.02,.02,.02,0,.6))
    b.inputs['Base Color'].default_value=(*c[:3],1);b.inputs['Metallic'].default_value=c[3];b.inputs['Roughness'].default_value=c[4]
    if k in('suit','glove','boot'):
        a=m.node_tree.nodes.new('ShaderNodeVertexColor');a.layer_name='Color';s=m.node_tree.nodes.new('ShaderNodeSeparateColor');m.node_tree.links.new(a.outputs[0],s.inputs[0]);p=b.inputs['Base Color'].default_value[:];cur=None;MR=lambda o:o
        for ch,col in((0,(.6,.02,.02,1)),(1,(.9,.6,.02,1)),(2,(.02,.02,.03,1))):
            x=m.node_tree.nodes.new('ShaderNodeMix');x.data_type='RGBA';r=m.node_tree.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.48;r.inputs[2].default_value=.52;m.node_tree.links.new(s.outputs[ch],r.inputs[0]);m.node_tree.links.new(r.outputs[0],x.inputs[0]);x.inputs[7].default_value=col
            if cur:m.node_tree.links.new(cur,x.inputs[6])
            else:x.inputs[6].default_value=p
            cur=x.outputs[2]
        m.node_tree.links.new(cur,b.inputs['Base Color'])
B=lambda x,y,z:(x,-z,y)
def pl(ob,xs):
    for i,x in enumerate(xs):
        o=ob if i==0 else ob.copy();
        if i:sc.collection.objects.link(o)
        o.location=x
for o in list(sc.objects):
    n=o.name
    if n.endswith('tyreF') or n=='rimF':pl(o,[B(.525,.127,1.045),B(-.525,.127,1.045)])
    elif n.endswith('tyreR') or n=='rimR':pl(o,[B(.61,.139,0),B(-.61,.139,0)])
    elif n in('helmet','hblack','visor'):pl(o,[B(0,.765,.135)]);o.rotation_euler=(0.05,0,0)
bpy.ops.mesh.primitive_plane_add(size=200);g=bpy.context.object;m=bpy.data.materials.new('gr');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.08,.08,.085,1);g.data.materials.append(m)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;t=w.node_tree.nodes.new('ShaderNodeTexEnvironment');t.image=bpy.data.images.load('/home/user/src/polyhaven-hdris-pure-skies/kloofendal_48d_partly_cloudy_puresky/kloofendal_48d_partly_cloudy_puresky_1k.hdr');w.node_tree.links.new(t.outputs[0],w.node_tree.nodes['Background'].inputs[0])
c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);o.location=B(*cam);d=mathutils.Vector(B(*tgt))-o.location;o.rotation_euler=d.to_track_quat('-Z','Y').to_euler();sc.camera=o
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=True;sc.render.resolution_x=1000;sc.render.resolution_y=650;sc.render.filepath=out;sc.view_settings.view_transform='AgX';bpy.ops.render.render(write_still=True)
