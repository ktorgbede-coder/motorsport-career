import bpy,numpy as np,math
src=open('kart2.py').read();a=src.index('# ---------- driver body');b=src.index("PEL=V(0,.175");import sys
from skimage.measure import marching_cubes
V=lambda *a:np.array(a,float);nrm=lambda v:v/(np.linalg.norm(v)+1e-9)
exec(src[a:b]);i=src.index('def noise(p');exec(src[i:src.index('def suit(p')]);i=src.index('def mc(fn');exec(src[i:src.index('def decim')]);i=src.index('def decim');exec(src[i:src.index('LOD=')])
bpy.ops.wm.read_factory_settings(use_empty=True)
# pose: elbows & wrists for L,R ; stance
P={'stand':dict(e=((.27,1.10,-.03),(-.27,1.10,-.03)),w=((.27,.86,.06),(-.27,.86,.06))),
'cross':dict(e=((.27,1.10,.06),(-.27,1.10,.06)),w=((-.07,1.17,.20),(.08,1.14,.22))),
'cheer':dict(e=((.36,1.58,.04),(-.36,1.55,.06)),w=((.33,1.84,.08),(-.30,1.82,.10))),
'photo':dict(e=((.26,1.20,.12),(-.26,1.20,.12)),w=((.07,1.52,.24),(-.07,1.52,.24))),
'hips':dict(e=((.40,1.15,-.10),(-.40,1.15,-.10)),w=((.19,1.02,.02),(-.19,1.02,.02))),
'flag':dict(e=((.27,1.10,-.02),(-.34,1.25,.16)),w=((.25,.87,.05),(-.36,1.42,.34)))}
for name,p0 in P.items():
    rs=np.random.default_rng(len(name));st=.10+.02*rs.random()
    def parts(p):
        s=ell(p,V(0,1.27,-.005),V(.170,.21,.108));s=smin(s,ell(p,V(0,1.06,.0),V(.150,.19,.105)),.07);s=smin(s,cap(p,V(.17,1.40,-.01),V(-.17,1.40,-.01),.058,.058)[0],.05);sk=cap(p,V(0,1.42,-.01),V(0,1.56,.012),.054,.050)[0];leg=1e3;sho=1e3;hand=1e3
        for i,sg in enumerate((1,-1)):
            e=V(*p0['e'][i]);w=V(*p0['w'][i]);sh=V(sg*.185,1.40,-.01);s=smin(s,cap(p,sh,e,.055,.046)[0],.035);s=smin(s,cap(p,e,w,.045,.034)[0],.015)
            hd=nrm(w-e);hand=np.minimum(hand,smin(cap(p,w,w+hd*.075,.028,.036)[0],cap(p,w+hd*.07,w+hd*.15,.030,.018)[0],.02))
            hip=V(sg*.085,.93,0);kn=V(sg*(st+.005),.50,.02);an=V(sg*(st+.02),.09,-.01)
            l=smin(cap(p,hip,kn,.093,.062)[0],cap(p,kn,an,.062,.052)[0],.04);leg=smin(leg,l,.03) if i else l
            sho=np.minimum(sho,smin(cap(p,an+V(0,-.045,-.02),an+V(sg*.02,-.052,.13),.042,.036)[0],cap(p,an,an+V(0,.03,0),.045,.045)[0],.02))
        leg=smin(leg,ell(p,V(0,.95,.0),V(.155,.115,.112)),.04)
        s=s-noise(p,16,3)*.005;leg=leg-noise(p,18,4)*.004-np.exp(-((p[...,1]-.5)/.07)**2)*np.sin(p[...,1]*120+noise(p,7,2)*2)*.004-np.exp(-((p[...,1]-.13)/.05)**2)*np.sin(p[...,1]*150)*.004
        h=ell(p,V(0,1.675,.018),V(.076,.108,.094));h=smin(h,ell(p,V(0,1.605,.045),V(.052,.052,.056)),.04);h=smin(h,ell(p,V(0,1.655,.112),V(.013,.024,.018)),.012)
        for sg in(1,-1):h=smin(h,ell(p,V(sg*.078,1.66,.01),V(.012,.03,.02)),.006)
        sk=np.minimum(smin(sk,h,.02),hand)
        hair=np.maximum(ell(p,V(0,1.695,.004),V(.086,.106,.104)),-(p[...,1]-1.655+np.clip(p[...,2],-.1,.12)*.55*-1+(p[...,2]>.03)*.0))
        if name in('stand','photo','flag'):hair=np.minimum(hair,np.maximum(ell(p,V(0,1.72,.12),V(.075,.012,.085)),-(p[...,2]-.05)))
        dk=np.minimum(hair,sho)
        if name=='photo':
            q=np.abs(p-V(0,1.60,.20))-V(.065,.045,.035);dk=np.minimum(dk,np.max(q,-1));dk=np.minimum(dk,np.maximum(np.linalg.norm(p[...,:2]-V(0,1.60),axis=-1)-.042,np.abs(p[...,2]-.33)-.11))
        return s,sk,leg,dk
    fn=lambda p:np.minimum.reduce(parts(p));v,f=mc(fn,(-.48,-.02,-.22),(.48,2.05,.50),.0105)
    for lod,n in((0,5200),(1,700)):
        v2,f2=decim(v,f,n);s,sk,l,dk=parts(v2);A=np.stack([s,sk,l,dk],1);o=np.sort(A,1);col=np.zeros((len(v2),4));col[:,3]=np.clip(.35+v2[:,1]*.25+.3,.55,1)
        for c,k in enumerate((0,1,3)):col[:,c]=np.clip(.5+12*(np.min(np.delete(A,k,1),1)-A[:,k]),0,1)
        me=bpy.data.meshes.new(name);me.from_pydata(np.stack([v2[:,0],-v2[:,2],v2[:,1]],1).tolist(),[],f2);ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT');ca.data.foreach_set('color',col.ravel().astype('f4'));me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(bpy.data.materials.new(f'{name}{lod}'))
        ob=bpy.data.objects.new(f'{name}{lod}',me);bpy.context.scene.collection.objects.link(ob)
bpy.ops.export_scene.gltf(filepath='../assets/people.glb',export_format='GLB',export_materials='PLACEHOLDER',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animations=False)
