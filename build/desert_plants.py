# Plants of Sorrel Flats, grown here from code (no outside models): saguaro and joshua tree as full tree sets (see tree.py for the format), and one sheet of small desert plants.
# python3 desert_plants.py [sag jos shr]
import bpy,sys,math,json,os,numpy as np
from PIL import Image
OUT='../site/a/desert_';TMP='/tmp/dpl_%d_'%os.getpid();rg=np.random.default_rng(5);WHAT=sys.argv[1:] or['sag','jos','shr']
nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
class M:
    def __init__(s):s.v=[];s.f=[];s.c=[];s.t=[];s.n=0
    def add(s,v,f,c,t=None):
        v=np.asarray(v,float);s.v.append(v);s.f.append(np.asarray(f,int)+s.n);c=np.asarray(c,float);s.c.append(np.broadcast_to(c,(len(v),3)));s.t.append(np.zeros((len(v),2)) if t is None else np.asarray(t,float));s.n+=len(v)
    def blades(s,P,D,L,Wd,C0,C1,droop=.25,seg=3,cup=0): # many tapering leaves at once: base, direction, length, width, colour at foot and tip
        P=np.asarray(P,float);n=len(P);D=nz(np.asarray(D,float));L=np.broadcast_to(L,(n,));Wd=np.broadcast_to(Wd,(n,));sd=nz(np.cross(D,rg.normal(size=(n,3))*.25+[0,0,1]));C0=np.broadcast_to(C0,(n,3));C1=np.broadcast_to(C1,(n,3))
        V=[];C=[]
        for k in range(seg+1):
            t=k/seg;p=P+D*(L*t)[:,None]-np.array([0,0,1])*(L*droop*t*t)[:,None];w=(Wd*(1-t)**.8*.5)[:,None];V+= [p-sd*w,p+sd*w];q=C0*(1-t)+C1*t;C+=[q,q]
        V=np.stack(V,1).reshape(-1,3);C=np.stack(C,1).reshape(-1,3);m=2*(seg+1);F=[]
        for k in range(seg):a=2*k;F+=[[a,a+1,a+2],[a+1,a+3,a+2]]
        s.add(V,(np.array(F)[None]+np.arange(n)[:,None,None]*m).reshape(-1,3),C)
    def tube(s,P,R,seg=6,c=(.2,.12,.07),c2=None,ribs=0,cap=True,vs=1.,ribd=.10):
        P=np.asarray(P,float);R=np.broadcast_to(R,(len(P),));T=nz(np.gradient(P,axis=0));u=np.array([1.,0,0]) if abs(T[0][0])<.8 else np.array([0,1.,0]);V=[];C=[];uv=[];l=0;c=np.array(c);c2=c if c2 is None else np.array(c2)
        for i in range(len(P)):
            u=nz(u-T[i]*(u@T[i]));w=np.cross(T[i],u);a=np.arange(seg+1)/seg*2*np.pi;r=R[i]*(1+(ribd*np.cos(a*ribs) if ribs else 0));V.append(P[i]+u*(np.cos(a)*r)[:,None]+w*(np.sin(a)*r)[:,None]);l+=np.linalg.norm(P[i]-P[i-1]) if i else 0;uv.append(np.stack([a/2/np.pi,np.full(seg+1,l*vs)],-1));C.append(np.broadcast_to(c*(1-i/(len(P)-1))+c2*i/(len(P)-1),(seg+1,3)))
        F=[]
        for i in range(len(P)-1):
            for j in range(seg):a=i*(seg+1)+j;b=a+1;d=a+seg+1;F+=[[a,b,d],[b,d+1,d]]
        s.add(np.vstack(V),F,np.vstack(C),np.vstack(uv))
    def mesh(s,name,smooth=True,img=None):
        v=np.vstack(s.v);f=np.vstack(s.f);c=np.vstack(s.c);t=np.vstack(s.t);me=bpy.data.meshes.new(name);me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel().astype('f4'));me.loops.add(len(f)*3);me.loops.foreach_set('vertex_index',f.ravel().astype('i4'));me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,len(f)*3,3,dtype='i4'));me.uv_layers.new(name='UVMap').data.foreach_set('uv',t[f.ravel()].ravel().astype('f4'))
        ca=me.color_attributes.new('c','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.c_[c,np.ones(len(c))].ravel().astype('f4'));me.polygons.foreach_set('use_smooth',[smooth]*len(f));me.update();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
        m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='c';src=a.outputs[0]
        if img:
            q=nt.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(os.path.abspath(img));src=q.outputs[0]
        ou=nt.nodes.new('ShaderNodeOutputMaterial');ou.name='O';d=nt.nodes.new('ShaderNodeBsdfDiffuse');d.name='D';nt.links.new(src,d.inputs[0]);e=nt.nodes.new('ShaderNodeEmission');e.name='N';g=nt.nodes.new('ShaderNodeNewGeometry');x=nt.nodes.new('ShaderNodeVectorTransform');x.vector_type='NORMAL';x.convert_from='WORLD';x.convert_to='CAMERA';nt.links.new(g.outputs['Normal'],x.inputs[0]);q=nt.nodes.new('ShaderNodeVectorMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=(.5,.5,-.5);q.inputs[2].default_value=(.5,.5,.5);nt.links.new(x.outputs[0],q.inputs[0]);nt.links.new(q.outputs[0],e.inputs[0]);me.materials.append(m);return o
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);cam=bpy.data.cameras.new('c');cam.type='ORTHO';c=bpy.data.objects.new('c',cam);sc.collection.objects.link(c);sc.camera=c
    sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=512;sc.render.image_settings.color_mode='RGBA';sc.cycles.max_bounces=3;sc.render.threads_mode='FIXED';sc.render.threads=2;return sc,c,cam
def shot(sc,c,cam,S,az,kind,z=None,el=0.):
    for m in bpy.data.materials:
        nt=m.node_tree
        if nt and 'O' in nt.nodes:nt.links.new(nt.nodes['D' if kind=='c' else 'N'].outputs[0],nt.nodes['O'].inputs[0])
    sc.view_settings.view_transform='Standard' if kind=='c' else 'Raw';cam.ortho_scale=S;a=2*math.pi*az;zz=S/2 if z is None else z;c.location=(math.sin(a)*40*math.cos(el),-math.cos(a)*40*math.cos(el),zz+40*math.sin(el));c.rotation_euler=(math.pi/2-el,0,a);sc.render.filepath=TMP+'x.png';bpy.ops.render.render(write_still=True);return Image.open(TMP+'x.png').convert('RGBA').copy()
def bleed(A,f,q=86,size=None):
    a=np.array(A).astype(float);al=a[...,3:]/255;base=(a[...,:3]*al).reshape(-1,3).sum(0)/max(al.sum(),1);a[...,:3]=np.where(al>.05,a[...,:3],base);im=Image.fromarray(a.astype('u1'));im=im.resize(size,Image.LANCZOS) if size else im;im.save(f,quality=q);return al.mean()
def norm(A,f):a=np.array(A).astype(float);Image.fromarray(np.where(a[...,3:]>12,a[...,:3],[128,128,255]).astype('u1')).resize((1024,512)).save(f,quality=84)
def full(k,wood,leaves,rad,barkimg,cs,clf):
    sc,c,cam=scene();v=np.vstack(wood.v+(leaves.v if leaves else []));H=v[:,2].max();R=np.hypot(v[:,0],v[:,1]).max();S=max(2*R,H)*1.02;ob=[wood.mesh('trunk',img=barkimg)]+([leaves.mesh('leaves',False)] if leaves else [])
    for kd in'cn':
        A=Image.new('RGBA',(2048,1024))
        for i in range(8):A.paste(shot(sc,c,cam,S,i/8,kd),(i%4*512,i//4*512))
        if kd=='c':bleed(A,OUT+k+'_imp.webp',84)
        else:norm(A,OUT+k+'_impn.jpg')
    json.dump(dict(size=cs,H=round(H,2),S=round(S,2),p=[[round(p[0],2),round(p[2],2),round(-p[1],2)] for p in rad]),open(OUT+k+'.json','w'))
    clf(sc,c,cam,ob)
    for o in list(bpy.data.objects):
        if o.name!='trunk':bpy.data.objects.remove(o)
    bpy.data.materials.clear() if hasattr(bpy.data.materials,'clear') else None
    m=bpy.data.materials.new('w');o=bpy.data.objects['trunk'];o.data.materials.clear();o.data.materials.append(m)
    for ca in list(o.data.color_attributes):o.data.color_attributes.remove(ca)
    bpy.ops.export_scene.gltf(filepath=OUT+k+'.glb',export_format='GLB',export_materials='PLACEHOLDER',export_animations=False);print(k,'H %.2f S %.2f tris %d points %d'%(H,S,len(o.data.polygons),len(rad)),flush=True)
def vn(n,c,cy=None):
    a=rg.normal(size=(cy or c,c));return np.asarray(Image.fromarray(np.tile(a,(3,3)).astype('f4')).resize((n*3,n*3),Image.BICUBIC))[n:2*n,n:2*n]
# ------------------------------------------------------------------ saguaro
if'sag'in WHAT:
    n=512;y,x=np.mgrid[0:n,0:n];rb=np.cos(x/n*2*np.pi*4)*.5+.5;col=np.array([.105,.150,.062])*(.40+.75*rb[...,None])*(1+.10*vn(n,9)[...,None]+.08*vn(n,40)[...,None]);cork=np.clip(vn(n,7)*.9-1.1,0,1)[...,None];col=col*(1-cork)+np.array([.23,.17,.10])*cork
    im=Image.fromarray((np.clip(col,0,1)**.4545*255).astype('u1'));from PIL import ImageDraw;d=ImageDraw.Draw(im)
    for r in range(4):
        for q in range(26):
            cx=r*n/4;cy=(q+.5*(r%2))*n/26
            for z in(-n,0,n):
                d.ellipse((cx+z-3,cy-3,cx+z+3,cy+3),fill=(196,176,140))
                for _ in range(6):a=rg.random()*6.28;l=8+rg.random()*9;d.line((cx+z,cy,cx+z+math.cos(a)*l,cy+math.sin(a)*l),fill=(206,190,158),width=1)
    im.save(OUT+'sag_bark.jpg',quality=86);w=M();pts=[]
    def stem(P,R):
        P=np.array(P);w.tube(P,R,33,ribs=11,vs=.8,ribd=.085)
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
        for l in np.arange(.2,L[-1],.4):pts.append([np.interp(l,L,P[:,i]) for i in range(3)])
    H=6.4;zs=np.r_[np.linspace(-.3,H-.35,8),H-.18,H-.05,H];stem([[.05*math.sin(z*.7),.04*math.sin(z*.9+1),z] for z in zs],[.20,.23,.25,.265,.27,.265,.25,.22,.165,.09,.012])
    for az,z0,out,top,r in((.4,2.5,.72,5.3,.165),(3.3,3.0,.66,5.0,.155),(1.9,3.5,.58,4.7,.135)):
        cp=[];d=np.array([math.cos(az),math.sin(az)])
        for t in np.linspace(0,1,5):a=t*math.pi/2;cp.append([*(d*(.15+(out-.15)*math.sin(a))),z0+.42*(1-math.cos(a))])
        for z in np.r_[np.linspace(z0+.75,top-.25,3),top-.10,top-.02,top]:cp.append([*(d*(out+.03*math.sin(z*2))),z])
        stem(cp,[r*.72,r*.8,r*.92,r,r*1.03,r*1.04,r*1.0,r*.88,r*.6,r*.33,.01])
    def cl(sc,c,cam,ob):Image.fromarray(np.dstack([np.full((64,64),q,'u1') for q in(70,84,48,0)])).save(OUT+'sag_cl.webp',quality=80)
    full('sag',w,None,pts,OUT+'sag_bark.jpg',1.05,cl)
# ------------------------------------------------------------------ joshua tree
if'jos'in WHAT:
    n=512;f=np.array([.17,.125,.085])*(1+.22*vn(n,24,7)[...,None]+.16*vn(n,90,14)[...,None]);y,x=np.mgrid[0:n,0:n];f*=(.72+.5*np.abs(np.sin(y/n*np.pi*11+vn(n,12)*1.1)))[...,None];Image.fromarray((np.clip(f,.01,1)**.4545*255).astype('u1')).save(OUT+'jos_bark.jpg',quality=84)
    w=M();lv=M();tips=[]
    def ros(m,p,dr,R,k=1.):
        n=int(120*k);d=nz(rg.normal(size=(n,3))+np.asarray(dr)*.75);d=d[(d@np.asarray(dr))>-.55];g=np.clip(d@np.asarray(dr)*.5+.5,0,1)[:,None];hu=rg.random((len(d),1));a=np.array([.105,.125,.052])*(.7+.6*hu)*(.45+.75*g);b=np.array([.235,.235,.098])*(.75+.5*hu)*(.5+.6*g)
        m.blades(np.asarray(p)+d*.05,d,R*(.75+.35*rg.random(len(d))),.034,a,b,.10,2)
        h=int(50*k);d2=nz(rg.normal(size=(h,3))*[1,1,.5]-np.asarray(dr)*.9);m.blades(np.asarray(p)-np.asarray(dr)*.16*rg.random((h,1)),d2,R*.62,.03,[.15,.105,.06],[.25,.185,.11],.35,2)
    def grow(p,d,l,r,k):
        q=[p]
        for t in range(4):d=nz(d+rg.normal(size=3)*.10+[0,0,.10]);q.append(q[-1]+d*l/4)
        w.tube(np.array(q),np.linspace(r,r*.80,5),9 if k>2 else 7,vs=.7);e=q[-1]
        if k==0 or (k<3 and rg.random()<.12):tips.append((e,d));return
        m=3 if (k>=3 or rg.random()<.3) else 2;a0=rg.random()*6.28
        for i in range(m):
            a=a0+i*2*math.pi/m+rg.normal()*.35;s=nz(np.cross(d,[.3,.2,1]) if abs(d[2])<.95 else np.array([1.,0,0]));t=np.cross(d,s);grow(e-d*r*.4,nz(d*.72+(s*math.cos(a)+t*math.sin(a))*(.78+.3*rg.random())),l*(.62+.16*rg.random()),r*.74,k-1)
    grow(np.array([0,0,-.2]),np.array([0,0,1.]),1.75,.235,4)
    v=np.vstack(w.v);sc_=1.
    for p,d in tips:ros(lv,p,d,.36,.7)
    print('rosettes',len(tips))
    def cl(sc,c,cam,ob):
        for o in ob:o.hide_render=True
        A=Image.new('RGBA',(1024,1024))
        for i in range(4):
            m=M();ros(m,[0,0,0],nz(np.array([rg.normal()*.3,rg.normal()*.3,1.])),.40,1.5);o=m.mesh('cl%d'%i,False);A.paste(shot(sc,c,cam,.96,0,'c',z=0),(i%2*512,i//2*512));o.hide_render=True
        print('cover',bleed(A,OUT+'jos_cl.webp',84))
    full('jos',w,lv,[p for p,d in tips for _ in(0,1)],OUT+'jos_bark.jpg',.96,cl)
# ------------------------------------------------------------------ small plants: 4 x 4 cells, two of each kind
if'shr'in WHAT:
    sc,c,cam=scene();A=Image.new('RGBA',(2048,2048));Z=lambda n:rg.random((n,1))
    def twigs(m,n,R,H,c0,r=.010,k=3,up=.6,start=.05):
        E=[]
        def go(p,d,l,rr,k):
            q=[p]
            for t in range(3):d=nz(d+rg.normal(size=3)*.16+[0,0,.05]);q.append(q[-1]+d*l/3)
            m.tube(np.array(q),np.linspace(rr,rr*.6,4),4,c0,np.array(c0)*1.25)
            if k==0:E.append((q[-1],d,np.array(q)));return
            for i in range(3 if rg.random()<.6 else 2):go(q[-1] if i else q[2],nz(d+rg.normal(size=3)*.55+[0,0,.12]),l*(.6+.2*rg.random()),rr*.68,k-1)
        for i in range(n):a=rg.random()*6.283;s=.25+rg.random()*.9;go(np.array([math.cos(a),math.sin(a),0])*start*s,nz(np.array([math.cos(a)*s*R/H,math.sin(a)*s*R/H,up])),H*.42,r,k)
        return E
    def leaves(m,E,n,L,wd,a,b,sp=.05):
        P=np.vstack([e[2][1:][rg.integers(0,3,n)] for e in E])+rg.normal(size=(len(E)*n,3))*sp;P[:,2]=np.maximum(P[:,2],.02);D=nz(rg.normal(size=P.shape)+[0,0,.55]);h=np.clip(P[:,2:]/P[:,2].max(),0,1);hu=.7+.6*rg.random((len(P),1));m.blades(P,D,L*(.6+.8*rg.random(len(P))),wd,np.array(a)*hu*(.5+.5*h),np.array(b)*hu*(.6+.5*h),.1,1)
    def tuft(m,n,R,H,a,b,wd,dr=.45,heads=0):
        t=rg.random(n)*6.283;s=rg.random(n)**.6;P=np.stack([np.cos(t)*s*R*.28,np.sin(t)*s*R*.28,np.zeros(n)],-1);D=nz(np.stack([np.cos(t)*s*R/H*1.1,np.sin(t)*s*R/H*1.1,np.ones(n)],-1)+rg.normal(size=(n,3))*.13);hu=.7+.55*rg.random((n,1));l=H*(.45+.65*rg.random(n));m.blades(P,D,l,wd,np.array(a)*hu,np.array(b)*hu,dr*.8,4)
        if heads:k=rg.integers(0,n,heads);e=P[k]+D[k]*(l[k]*1.02)[:,None]-np.array([0,0,1])*(l[k]*dr*.8)[:,None];m.blades(np.repeat(e,5,0)+rg.normal(size=(heads*5,3))*.012,np.repeat(D[k],5,0)+rg.normal(size=(heads*5,3))*.5,.05,.012,[.40,.29,.14],[.50,.38,.20],.3,1)
    def kind(i,v):
        m=M()
        if i==0:E=twigs(m,15,.62,.72,[.16,.13,.10],.011,3);leaves(m,E,17,.052,.017,[.21,.22,.15],[.36,.375,.27],.05);return m,1.45
        if i==1:E=twigs(m,11,.75,1.15,[.13,.105,.08],.012,3,.8);leaves(m,E,13,.045,.022,[.10,.115,.035],[.185,.20,.055],.055);return m,2.3
        if i==2:tuft(m,620,.40,.62,[.30,.205,.085],[.56,.43,.20],.0085,.5,60);return m,1.1
        if i==3:tuft(m,300,.26,.34,[.30,.21,.10],[.52,.40,.21],.007,.6,20);return m,.72
        if i==4:
            n=210;d=nz(rg.normal(size=(n,3))+[0,0,.55]);d[:,2]=np.abs(d[:,2])*.9+.05;hu=.75+.5*Z(n);m.blades(d*.05+[0,0,.10],d,.62*(.8+.3*rg.random(n)),.030,np.array([.115,.14,.062])*hu,np.array([.24,.25,.115])*hu,.12,3);d=nz(rg.normal(size=(60,3))*[1,1,.2]);m.blades(d*.04+[0,0,.07],d,.55,.028,[.22,.16,.09],[.34,.26,.15],.18,3)
            if v:
                m.tube([[0,0,.2],[.02,0,.9],[.05,.01,1.55],[.09,.01,1.95]],[.022,.02,.014,.006],6,[.26,.18,.10])
                k=150;z=1.15+.78*rg.random(k);a=rg.random(k)*6.283;m.blades(np.stack([.05*np.ones(k),0*z,z],-1),np.stack([np.cos(a),np.sin(a),.2-0*a],-1),.10*(2.05-z)+.03,.034,[.30,.215,.13],[.42,.32,.20],.6,2);return m,2.1
            return m,1.45
        if i==5:
            J=[]
            def go(p,d,k,r):
                l=.16+.10*rg.random();q=p+d*l;m.tube(np.array([p,p+d*l*.10,p+d*l*.5,p+d*l*.86,q]),np.array([.06,.9,1.,.92,.05])*r,8,[.13,.14,.065],[.20,.20,.09]);J.append((p,q,r))
                if k:
                    for _ in range(2 if rg.random()<.75 else 3):go(q-d*.02,nz(d*.55+rg.normal(size=3)*.62+[0,0,.22]),k-1,r*.96)
            m.tube([[0,0,-.05],[.02,.01,.3],[.03,.03,.55]],[.055,.05,.045],8,[.12,.085,.055])
            for _ in range(5):go(np.array([.03,.03,.30+.25*rg.random()]),nz(rg.normal(size=3)*[1,1,.3]+[0,0,.45]),3,.043)
            for p,q,r in J:
                n=70;t=rg.random((n,1));P=p+(q-p)*t;d=rg.normal(size=(n,3));d=nz(d-nz(q-p)*(d@nz(q-p))[:,None]);m.blades(P+d*r*.85,d+rg.normal(size=(n,3))*.35,.042,.0055,[.46,.37,.19],[.68,.58,.36],0,1)
            return m,1.55
        if i==6:
            def pad(p,d,s,k):
                nn=nz(np.cross(d,rg.normal(size=3)));sd=np.cross(nn,d);a=np.arange(18)/18*2*np.pi;ce=p+d*s*.92;ring=ce+d*(np.cos(a)*s)[:,None]+sd*(np.sin(a)*s*.74)[:,None];th=.028;V=np.vstack([ce+nn*th,ce-nn*th,ring+nn*th*.35,ring-nn*th*.35]);F=[]
                for i in range(18):j=(i+1)%18;F+=[[0,2+i,2+j],[1,20+j,20+i],[2+i,20+i,2+j],[20+i,20+j,2+j]]
                g=np.array([.135,.175,.075])*(.8+.4*rg.random());m.add(V,F,np.vstack([g,g,np.tile(g*1.25,(36,1))]))
                n=46;b=rg.random(n)*6.283;rr=np.sqrt(rg.random(n))*.92;P=ce+d*(np.cos(b)*s*rr)[:,None]+sd*(np.sin(b)*s*.74*rr)[:,None];sg=np.where(rg.random(n)<.5,1,-1)[:,None];m.blades(np.repeat(P+nn*sg*th*.8,3,0),np.repeat(nn*sg,3,0)+rg.normal(size=(n*3,3))*.5,.030,.004,[.5,.42,.26],[.66,.58,.40],0,1)
                if k:
                    for q in(rg.normal()*.45-.5,rg.normal()*.45+.5):
                        if rg.random()<.85:pad(ce+d*s*.93*math.cos(q)+sd*s*.70*math.sin(q),nz(d*math.cos(q)+sd*math.sin(q)+rg.normal(size=3)*.22+[0,0,.25]),s*(.78+.2*rg.random()),k-1)
            for i in range(7):a=i*.9+rg.random()*.4;pad(np.array([math.cos(a)*.22,math.sin(a)*.22,-.03]),nz(np.array([math.cos(a)*.6,math.sin(a)*.6,1.])),.135,3)
            return m,1.35
        E=twigs(m,17,.62,.55,[.20,.155,.115],.009,4,.45);return m,1.2
    SZ=[]
    for i in range(8):
        for v in(0,1):
            m=kind(i,v);m,s=m;V=np.vstack(m.v);R=max(np.abs(V[:,0]).max(),np.abs(V[:,1]).max());S=max(2.04*R,V[:,2].max()*1.03);SZ.append(round(float(S),3));o=m.mesh('k',False);q=i*2+v;A.paste(shot(sc,c,cam,S,0,'c',z=S/2-.004*S),(q%4*512,q//4*512));bpy.data.objects.remove(o)
            print(i,v,'S %.2f H %.2f tris %d'%(S,V[:,2].max(),sum(len(f) for f in m.f)),flush=True)
    print('cover',bleed(A,OUT+'shr.webp',80));print('SIZES',SZ)
