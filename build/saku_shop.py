# Sakurano: eight shop interiors, rendered with Cycles, 4 x 2 cells of 512 x 320 -> a/saku_shop.webp. Goods are made-up boxes, tins, books, flowers, loaves; no labels.
import bpy,bmesh,random,math,sys,os
from PIL import Image
OUT='/home/user/src/saku/shop';os.makedirs(OUT,exist_ok=True);W,H,D=6.4,3.0,6.0
mats={}
def mat(c,r=.6,e=0):
    k=(tuple(round(x,2) for x in c),r,e)
    if k in mats:return mats[k]
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r
    if e:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
    mats[k]=m;return m
base={}
def prim(kind,v,c,r,e):
    k=(kind,v,mat(c,r,e).name)
    if k in base:return base[k]
    b=bmesh.new()
    if kind=='box':bmesh.ops.create_cube(b,size=1)
    elif kind=='cyl':bmesh.ops.create_cone(b,cap_ends=True,segments=v,radius1=1,radius2=1,depth=1)
    else:bmesh.ops.create_icosphere(b,subdivisions=2,radius=1)
    m=bpy.data.meshes.new('p');b.to_mesh(m);b.free();m.materials.append(mat(c,r,e));base[k]=m
    if kind!='box':
        for f in m.polygons:f.use_smooth=kind=='ball' or abs(f.normal.z)<.5
    return m
def obj(m,loc,sc,rz=0):
    o=bpy.data.objects.new('o',m);o.location=loc;o.scale=sc;o.rotation_euler=(0,0,rz);bpy.context.scene.collection.objects.link(o)
def box(x,y,z,w,d,h,c,r=.6,e=0,rz=0):obj(prim('box',0,c,r,e),(x,y,z+h/2),(w,d,h),rz)
def cyl(x,y,z,r,h,c,ro=.5,e=0,v=16):obj(prim('cyl',v,c,ro,e),(x,y,z+h/2),(r,r,h))
def ball(x,y,z,r,c,ro=.7):obj(prim('ball',0,c,ro,0),(x,y,z),(r,r,r))
R=random.Random(4)
def pal(k):return {'bright':[(.8,.08,.06),(.9,.55,.05),(.1,.35,.75),(.85,.85,.8),(.1,.5,.2),(.9,.8,.15),(.75,.2,.4),(.95,.93,.9),(.25,.6,.75)],'books':[(.55,.12,.1),(.12,.2,.4),(.75,.7,.6),(.2,.35,.25),(.85,.82,.75),(.6,.45,.2),(.1,.1,.12)],'wood':[(.35,.2,.1),(.5,.32,.17),(.6,.42,.25)],'cloth':[(.8,.78,.74),(.15,.17,.25),(.55,.2,.25),(.4,.45,.4),(.85,.6,.6),(.1,.1,.1),(.7,.6,.45)]}[k]
def shelf(x,y,w,h,d,rows,P,fill=.93,fr=(.8,.8,.78),thin=False):
    box(x,y+d/2,0,w,.03,h,fr);
    for s in(-1,1):box(x+s*w/2,y,0,.03,d,h,fr)
    for r in range(rows+1):
        z=.12+r*(h-.12)/rows;box(x,y,z-.02,w,d,.025,fr)
        if r==rows:break
        u=-w/2+.04;g=(h-.12)/rows
        while u<w/2-.06:
            c=R.choice(P);n=1 if thin else R.randint(2,5);a=R.uniform(.02,.05) if thin else R.uniform(.06,.17);hh=g*R.uniform(.55,.86)
            for _ in range(n):
                if u+a>w/2-.04:break
                if R.random()<fill:
                    if not thin and a<.10 and R.random()<.6:cyl(x+u+a/2,y-d*.2,z+.01,a*.46,hh,c,.35,v=10)
                    else:box(x+u+a/2,y-d*.12,z+.01,a*.93,d*.6,hh,c,.4)
                u+=a
            u+=.01
def room(wall,floor,ceil=(.8,.8,.78),lamps='strip',E=14,warm=(1,.96,.9)):
    box(0,D/2,-.05,W,D,.05,floor,.25);box(0,D/2,H,W,D,.05,ceil);box(0,D,0,W,.05,H,wall);box(-W/2,D/2,0,.05,D,H,wall);box(W/2,D/2,0,.05,D,H,wall)
    if lamps=='strip':
        for x in(-1.9,0,1.9):
            for y in(1.1,3.0,4.9):box(x,y,H-.04,.28,1.4,.03,warm,.5,E)
    else:
        for x in(-2,-.7,.7,2):
            for y in(1.2,3.2):cyl(x,y,H-.95,.14,.16,warm,.5,E*2.4);cyl(x,y,H-.8,.01,.8,(.05,.05,.05));cyl(x,y,H-.80,.20,.05,(.1,.08,.06))
        for x in(-2.4,0,2.4):box(x,4.4,H-.03,.5,.5,.02,warm,.5,E*1.5)
def konbini():
    room((.85,.86,.86),(.72,.72,.70));P=pal('bright')
    for y in(1.6,3.1):shelf(-1.0,y,3.4,1.45,.5,4,P);
    shelf(0,D-.25,6,2.1,.45,5,P);box(2.4,2.3,0,.7,3.2,.95,(.8,.8,.78));box(2.4,1.2,.95,.5,.5,.45,(.15,.15,.16));
    for k in range(7):box(2.4,1.8+k*.28,.95,.4,.2,.12+R.random()*.15,R.choice(P))
    for k in range(8):box(-2.9+k*.02,1+k*.4,1.0,.04,.3,.4,R.choice(P))
def noodle():
    room((.52,.36,.22),(.18,.13,.10),(.30,.2,.13),'warm',9,(1,.75,.45));box(0,3.0,0,6,.6,1.05,(.42,.24,.11),.3)
    for k in range(7):x=-2.7+k*.9;cyl(x,2.35,0,.03,.62,(.2,.2,.2));cyl(x,2.35,.62,.18,.07,(.55,.1,.07));cyl(x,2.95,1.05,.10,.08,(.85,.82,.75));cyl(x+.25,2.95,1.05,.03,.18,(.6,.1,.05))
    shelf(0,D-.3,6,2.3,.4,4,[(.85,.82,.75),(.5,.15,.1),(.2,.25,.35),(.3,.2,.12)],.7,(.35,.2,.1));
    for k in range(9):box(-2.8+k*.7,D-.08,2.35,.28,.02,.5,(.9,.86,.72),.8)
    for x in(-1.6,.2,1.8):cyl(x,4.3,1.0,.24,.4,(.6,.6,.6),.25);box(x,4.3,0,.8,.7,1.0,(.55,.55,.55),.3)
def books():
    room((.80,.76,.68),(.38,.25,.15),lamps='strip',E=9,warm=(1,.86,.66));P=pal('books')
    for x in(-2.9,-.9,1.1,2.95):
        shelf(x if abs(x)<2 else x,D-.25,1.9,2.4,.35,6,P,.97,(.36,.22,.12),True)
    for y in(1.8,3.4):shelf(-1.5,y,2.2,1.3,.5,3,P,.95,(.42,.27,.15),True);shelf(1.5,y,2.2,1.3,.5,3,P,.95,(.42,.27,.15),True)
    for k in range(18):box(-2.4+k%9*.6,1.2,.0+.72*(1),.32,.24,.05+R.random()*.18,R.choice(P))
    box(0,1.2,0,5.6,.6,.7,(.45,.28,.15))
def flowers():
    room((.72,.78,.72),(.45,.44,.42),lamps='warm',E=8,warm=(1,.88,.7))
    for r,y in enumerate((1.0,1.7,2.4,3.2,4.0)):
        for k in range(9):
            x=-2.8+k*.7+R.uniform(-.1,.1);z=r*.22;box(x,y,0,.5,.5,z+.01,(.4,.28,.17));cyl(x,y,z,.16,.34,R.choice([(.3,.32,.33),(.55,.56,.55),(.75,.72,.66)]));c=R.choice([(.85,.15,.3),(.95,.6,.7),(.95,.9,.85),(.9,.65,.1),(.55,.25,.7),(.9,.3,.1)])
            for _ in range(11):a=R.uniform(0,6.3);q=R.uniform(0,.22);ball(x+q*math.cos(a),y+q*math.sin(a),z+.42+R.uniform(0,.24),R.uniform(.045,.08),c if R.random()<.7 else (.12,.3,.1))
def cafe():
    room((.36,.30,.25),(.28,.19,.12),(.20,.17,.15),'warm',9,(1,.72,.42));box(1.5,3.9,0,3.2,.7,1.1,(.32,.19,.10),.35);box(2.2,3.9,1.1,.8,.5,.5,(.7,.7,.72),.15)
    for x,y in((-2,1.5),(-.3,2.2),(1.7,1.5),(-2.1,3.4)):
        cyl(x,y,0,.03,.72,(.1,.1,.1));cyl(x,y,.72,.38,.04,(.45,.28,.15),.3,v=24);cyl(x+.1,y,.76,.05,.09,(.9,.88,.85))
        for s in(-1,1):box(x+s*.62,y,0,.4,.4,.45,(.38,.23,.12));box(x+s*.80,y,.45,.05,.4,.42,(.38,.23,.12))
    shelf(1.5,D-.25,3,2.2,.35,4,[(.85,.8,.7),(.3,.18,.1),(.15,.2,.18),(.6,.45,.25)],.75,(.25,.15,.08));box(-1.6,D-.06,1.0,2.2,.02,1.1,(.05,.07,.06),.8)
def cloth():
    room((.86,.84,.81),(.62,.55,.46),lamps='warm',E=10,warm=(1,.9,.78));P=pal('cloth')
    for y,x0 in((1.5,-1.9),(2.9,1.8),(4.2,-1.6)):
        box(x0,y,1.45,2.0,.03,.03,(.1,.1,.1),.3)
        for s in(-1,1):box(x0+s,y,0,.03,.03,1.45,(.1,.1,.1),.3)
        for k in range(17):box(x0-.92+k*.115,y,.62+R.random()*.15,.05,.42,.78,R.choice(P),.9)
    for k in range(6):box(-2.6+k*1.02,D-.2,.9,.5,.12,.9,R.choice(P),.95)
    box(.3,1.6,0,1.2,.7,.75,(.5,.35,.2))
    for k in range(6):box(-.1+k%3*.36,1.45+k//3*.3,.75,.3,.25,.05+R.random()*.16,R.choice(P),.95)
def bread():
    room((.80,.70,.56),(.42,.30,.19),lamps='warm',E=10,warm=(1,.80,.52))
    for y,h in((1.3,.75),(2.5,.95)):
        box(0,y,0,5.2,.7,h,(.45,.28,.15));
        for k in range(12):
            x=-2.4+k*.44;box(x,y,h,.38,.5,.03,(.25,.16,.09))
            for q in range(6):ball(x-.12+q%3*.12,y-.12+q//3*.24,h+.07,.07,R.choice([(.62,.33,.11),(.72,.45,.18),(.5,.24,.08)]))
    shelf(0,D-.3,6,2.2,.45,4,[(.62,.33,.11),(.72,.45,.18),(.5,.24,.08),(.8,.6,.35)],.9,(.4,.25,.13))
def drug():
    room((.88,.90,.90),(.80,.80,.78),E=16);P=[(.1,.5,.8),(.85,.9,.9),(.9,.3,.35),(.2,.65,.45),(.95,.85,.3),(.95,.95,.95),(.5,.3,.65)]
    for x in(-2.1,0,2.1):
        for y in(1.7,3.6):shelf(x,y,1.5,1.7,.5,5,P)
    shelf(0,D-.25,6,2.4,.45,6,P)
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=True;S.render.resolution_x=512;S.render.resolution_y=320;S.view_settings.view_transform='AgX';S.view_settings.exposure=-.1;S.render.image_settings.file_format='PNG'
F=[konbini,noodle,books,flowers,cafe,cloth,bread,drug]
for i,f in enumerate(F):
    p=f'{OUT}/{i}.png'
    if os.path.exists(p) and len(sys.argv)<2:continue
    [bpy.data.objects.remove(o) for o in list(bpy.data.objects)];mats.clear();base.clear();f()
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=(0,-4.6,1.5);o.rotation_euler=(math.pi/2,0,0);c.sensor_width=36;c.lens=36*4.6/6.3;c.shift_y=0;S.camera=o;S.world=S.world or bpy.data.worlds.new('w');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[1].default_value=.05
    S.render.filepath=p;bpy.ops.render.render(write_still=True);print(i,flush=True)
A=Image.new('RGB',(2048,640))
for i in range(8):A.paste(Image.open(f'{OUT}/{i}.png').convert('RGB').crop((2,41,510,281)).resize((512,320),3),(i%4*512,i//4*320))
A.save('/home/user/game/car9a/a/saku_shop.webp',quality=86)
