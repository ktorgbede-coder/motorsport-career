# Maples of the Akamori venue, grown branch by branch and leaf by leaf. python3 evening_tree.py mom|kae ; bark: Poly Haven trident_maple_bark (CC0). Rendering and export as in forest_tree.py
import sys,numpy as np,math
K=sys.argv[1];src=open('/home/user/game/build/forest_tree.py').read()
def rep(a,b,n=1):
    global src
    assert src.count(a)>=1,a[:60];src=src.replace(a,b)
def maple(seed,H,W,pal):
    r=np.random.default_rng(seed);co=[];fc=[];mi=[];leaf=[];un=lambda v:v/np.linalg.norm(v)
    def tube(pts,rad,n,m):
        b=len(co);ph=r.random()*6
        for k,(p,q) in enumerate(zip(pts,rad)):
            d=un(pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]);u=un(np.cross(d,[.3,.9,.1]));v=np.cross(d,u)
            for j in range(n):
                a=2*math.pi*j/n;co.append(p+(u*math.cos(a)+v*math.sin(a))*q*(1+(.10*math.sin(3*a+ph+k*.3) if n>8 else 0)))
        for k in range(len(pts)-1):
            for j in range(n):fc.append((b+k*n+j,b+k*n+(j+1)%n,b+k*n+n+(j+1)%n,b+k*n+n+j));mi.append(m)
    def grow(p,d,L,q0,q1,lev,flat):
        M=max(5,int(L/.22));pts=[p.copy()];
        for k in range(M):
            f=k/M;d=d+r.normal(size=3)*(.10 if lev<2 else .16);tz=[.55,.10,.02,-.06][lev]
            d=un(d);d[2]+= (tz-d[2])*(.10 if lev==0 else .22)*flat;d=un(d);p=p+d*L/M;pts.append(p.copy())
        tube(pts,[q0+(q1-q0)*(k/M)**.8 for k in range(M+1)],[14,9,6,4][lev],0 if lev<1 else 1);return pts
    # foot and limbs
    fork=.95+r.random()*.5;tr=[np.array([0,0,-.15]),np.array([.02,.0,.25]),np.array([.05,.03,fork*.6]),np.array([.02,.08,fork])];q=.017*W*1.35;tube(tr,[q*1.55,q*1.12,q,q*1.02],16,0)
    nl=5;a0=r.random()*6
    for i in range(nl):
        a=a0+i*2*math.pi/nl+r.normal()*.25;up=[1.5,.75,1.05,.60,1.25][i];pts=grow(tr[-1]+np.array([math.cos(a),math.sin(a),0])*q*.45-np.array([0,0,.1]),un(np.array([math.cos(a),math.sin(a),up])),(H*.50 if up>1 else W*.40)*(.95+.2*r.random()),q*.62,q*.12,0,.9)
        n=len(pts);ns=9
        for j in range(ns):
            f=.30+.70*(j+r.random()*.6)/ns;k=min(n-2,int(f*(n-1)));dd=un(pts[k+1]-pts[k]);b=a+(1 if j%2 else -1)*(.5+r.random()*.9);L=W*(.30-.13*f)*(.8+.5*r.random());p2=grow(pts[k],un(np.array([math.cos(b),math.sin(b),.35])),L,q*.20*(1.15-f*.6),q*.035,1,1)
            m2=len(p2);nt=int(6+L*3.2)
            for t in range(nt):
                g=.18+.82*(t+r.random())/nt;k2=min(m2-2,int(g*(m2-1)));c=b+(1 if t%2 else -1)*(.45+r.random()*.75);L2=(.55+.65*r.random())*(1.15-.35*g);p3=grow(p2[k2],un(np.array([math.cos(c),math.sin(c),.10])),L2,.011,.004,2,1)
                for z in range(int(5*L2+2)):
                    s=.15+.85*r.random();k3=min(len(p3)-2,int(s*(len(p3)-1)));e=c+r.normal()*1.0;L3=.18+.30*r.random();p4=p3[k3];d4=un(np.array([math.cos(e),math.sin(e),.02+r.normal()*.12]));tube([p4,p4+d4*L3*.5,p4+d4*L3-np.array([0,0,.02])],[.0035,.0025,.0015],3,1)
                    for y in range(int(9+L3*46)):
                        u_=r.random()**.7;leaf.append(np.r_[p4+d4*L3*u_+np.array([r.normal()*.055,r.normal()*.055,r.normal()*.028-.015]),0])
    leaf=np.array(leaf)[:,:3];n=len(leaf);C=np.array([0,0,H*.55]);
    # a leaf: seven pointed lobes
    lo=[(0,1.0),(.42,.95),(.88,.78),(1.45,.50)];A=[];
    for i,(a,l) in enumerate(lo):A.append((a,l));A.append(((a+(lo[i+1][0] if i<3 else 2.6))/2,.34 if i<3 else .16))
    A=A+[(math.pi,.10)]+[(2*math.pi-a,l) for a,l in A[:0:-1]];sh=np.array([[math.sin(a)*l,math.cos(a)*l] for a,l in A]);m=len(sh)
    s=(.040+.022*r.random(n))[:,None,None];nz=r.normal(size=(n,3))*.42;nz[:,2]+=1;out=leaf-C;out/=np.linalg.norm(out,axis=1)[:,None];nz+=out*.45;nz/=np.linalg.norm(nz,axis=1)[:,None];h=r.normal(size=(n,3))+out*np.array([1.2,1.2,0])-np.array([0,0,.35]);h-=nz*(h*nz).sum(1)[:,None];h/=np.linalg.norm(h,axis=1)[:,None];sd=np.cross(h,nz)
    rr=np.hypot(sh[:,0],sh[:,1])[None,:,None];q_=leaf[:,None]+sd[:,None]*sh[None,:,:1]*s+h[:,None]*sh[None,:,1:]*s-nz[:,None]*(rr**2*.28)*s;b=len(co)
    # colour: single leaves differ, whole sprays differ, the shaded inside turns later than the outside
    inn=np.clip(np.linalg.norm((leaf-C)*np.array([2/W,2/W,1.7/H]),axis=1),0,1);w3=np.sin(leaf@np.array([1.7,1.1,2.3])+seed)*.5+np.sin(leaf@np.array([-1.2,2.4,1.5])+seed*2)*.5;t=np.clip(.05+inn*.85+w3*.24+r.normal(size=n)*.17,0,1)[:,None];P=np.array(pal);x=t*(len(P)-1);i0=np.minimum(x.astype(int)[:,0],len(P)-2);c=P[i0]*(1-(x-i0[:,None]))+P[i0+1]*(x-i0[:,None]);c=c*(.72+.5*r.random((n,1)));dead=r.random(n)<.03;c[dead]=[.16,.085,.04]
    wood=np.array([[.105,.085,.070]]*b)*(.8+.4*r.random((b,1)));co2=np.r_[np.array(co),q_.reshape(-1,3)];col2=np.r_[wood,np.repeat(c,m,0)];fc.extend([tuple(range(b+m*i,b+m*i+m)) for i in range(n)]);mi.extend([2]*n)
    x=np.percentile(np.abs(leaf[:,:2]),99.5);print('leaves',n,'size',[round(float(v),2) for v in(leaf[:,0].min(),leaf[:,0].max(),leaf[:,1].min(),leaf[:,1].max(),leaf[:,2].min(),leaf[:,2].max())],flush=True)
    ms=[]
    for nm in('trunk','branches','leaves'):
        M_=bpy.data.materials.new(nm);M_.use_nodes=True;nt=M_.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='Col';bs=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);ms.append(M_)
    return raw('maple%d'%seed,co2.tolist(),fc,ms,np.array(mi,'i4'),col2)
TREES=dict(mom=lambda:maple(5,7.4,9.0,[(.14,.13,.025),(.36,.17,.022),(.42,.070,.016),(.30,.020,.012),(.17,.010,.010)]),kae=lambda:maple(11,8.6,8.2,[(.10,.145,.028),(.24,.22,.028),(.48,.30,.030),(.52,.20,.020),(.40,.085,.014)]))
rep("kind=sys.argv[1];OUT='/home/user/game/site/a/forest_'+kind","kind='bir';OUT='/home/user/game/site/a/evening_'+K")
rep("+'/f_'+kind","+'/e_'+K")
rep("objs=[birch(3,15.2,.24)];W=7.8","objs=[TREES[K]()];_c=np.array([v.co for v in objs[0].data.vertices]);objs[0].data.transform(__import__('mathutils').Matrix.Translation((0,0,.0)));W=float(max(np.abs(_c[:,:2]).max()*2,_c[:,2].max())*1.02);print('W',W,flush=True)")
rep("cam.ortho_scale=2*W","cam.ortho_scale=W");rep("sc.render.resolution_y=1024;","sc.render.resolution_y=512;");rep("A=Image.new('RGBA',(2048,2048))","A=Image.new('RGBA',(2048,1024))");rep(",W-.05)",",W/2)");rep("(j//4)*1024","(j//4)*512");rep(".resize((1024,1024)).save(OUT+'_impn.jpg'",".resize((1024,512)).save(OUT+'_impn.jpg'")
rep("a[...,3]*=.80;","")
rep("15.2*.125","1.45");rep("(.74 if kind=='bir' else 1)",".80");rep("rad=cs*.28;cap=760","rad=cs*.26;cap=900")
rep("k*200,0,1) if g<60","k*200,0,1) if g<60")
i=src.index("# bark picture");j=src.index("print('SIZE'")
src=src[:i]+"""b=np.array(Image.open('/home/user/src/ph/trident_maple_bark_c.jpg').convert('RGB').resize((512,512),1)).astype(float)/255;b=np.tile(b**2.2*1.5,(2,1,1));Image.fromarray((np.clip(b,0,1)**(1/2.2)*255).astype('u1')).save(OUT+'_bark.jpg',quality=82)
"""+src[j:]
exec(compile(src,'evening_tree','exec'))
