# Trees of the Auerwald car circuit, grown branch by branch. python3 auer_tree.py bee|bed|oak : bee tall beeches of a closed stand, bed beeches of the wood's edge with leaves nearly to the ground, oak old oaks
# Two trees a picture, four views each. Own shapes and colours, no scan. Rendering as in forest_tree.py
import sys,numpy as np,math
K=sys.argv[1];src=open('/home/user/game/build/forest_tree.py').read()
def rep(a,b):
    global src
    assert src.count(a)>=1,a[:60];src=src.replace(a,b)
CFG=dict(
 bee=dict(H=26,W=13,q=.30,clear=.40,up=1.0,bark=[(.21,.205,.185),(.115,.125,.095)],lobe=0,lf=[(.052,.088,.016),(.110,.150,.030),(.16,.185,.045)],n=21,rough=.03,wander=.07),
 bed=dict(H=20,W=13,q=.33,clear=.10,up=.75,bark=[(.20,.195,.175),(.11,.12,.09)],lobe=0,lf=[(.050,.085,.015),(.105,.145,.028),(.16,.18,.042)],n=24,rough=.03,wander=.08),
 oak=dict(H=22,W=15,q=.50,clear=.24,up=.62,bark=[(.115,.095,.072),(.060,.058,.036)],lobe=1,lf=[(.040,.066,.017),(.085,.110,.030),(.13,.14,.045)],n=22,rough=.11,wander=.13))[K]
def tree(seed):
    c_=CFG;H,W=c_['H'],c_['W'];r=np.random.default_rng(seed);co=[];fc=[];mi=[];col=[];tw=[];un=lambda v:v/np.linalg.norm(v)
    B0,B1=map(np.array,c_['bark'])
    def tube(pts,rad,n,m):
        b=len(co);ph=r.random()*6
        for k,(p,q) in enumerate(zip(pts,rad)):
            d=un(pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]);u=un(np.cross(d,[.3,.9,.1]));v=np.cross(d,u)
            for j in range(n):
                a=2*math.pi*j/n;foot=math.exp(-max(0,p[2])*1.1) if n>12 else 0
                rr=q*(1+foot*(.30+.38*max(0,math.sin(a*5+ph)))+(c_['rough']*math.sin(a*9+ph+k*.4+math.sin(k*.9)) if n>8 else 0))
                co.append(p+(u*math.cos(a)+v*math.sin(a))*rr)
                t=.5+.5*math.sin(p[2]*1.9+a*2+ph)*math.sin(p[2]*.7-a+ph);z=min(1,max(0,1-p[2]/3.2));t=min(1,t*.6+z*.55);g=B0*(1-t)+B1*t
                if c_['rough']>.1:g=g*(1+.38*math.sin(a*9+ph+k*.4+math.sin(k*.9)))
                else:g=g*(1-.30*(r.random()<.10)-(.35 if math.sin(p[2]*5.3+ph)>.93 else 0))
                col.append(g*(1 if n>8 else .72))
        for k in range(len(pts)-1):
            for j in range(n):fc.append((b+k*n+j,b+k*n+(j+1)%n,b+k*n+n+(j+1)%n,b+k*n+n+j));mi.append(m)
    def grow(p,d,L,q0,q1,lev,tz,seg=None):
        M=max(5,int(L/(seg or .35)));pts=[p.copy()]
        for k in range(M):
            d=un(d+r.normal(size=3)*c_['wander']*(1.3 if lev else .42));d[:2]-=p[:2]*(.05 if lev==0 else .012);d[2]+=(tz-d[2])*.10;d=un(d);p=p+d*L/M;pts.append(p.copy())
        tube(pts,[q0+(q1-q0)*(k/M)**.8 for k in range(M+1)],[18,8,5,3][lev],0 if lev<1 else 1);return pts
    lean=r.normal(size=2)*.02;tr=grow(np.array([0,0,-.2]),un(np.array([lean[0],lean[1],1.])),H*(.84 if K!='oak' else .78),c_['q'],.05,0,1.0,.45)
    nT=len(tr);R0=W*(.44 if K=='bee' else .385);n=c_['n'];a0=r.random()*6
    for i in range(n):
        f=(i+r.random()*.6)/n;t=c_['clear']+(1-c_['clear'])*f;k=min(nT-2,int(t*(nT-1)*(1 if K!='oak' else .98)));a=a0+i*2.399+r.normal()*.3
        prof={'bee':(.55+.75*math.sin(min(1,f*1.05+.12)*math.pi*.86)),'bed':1.28*(1-f*.62),'oak':1.12-.35*f}[K];L=R0*min(1.2,prof)*(.85+.3*r.random());up=c_['up']*(.75+.9*f)
        if K=='bee' and r.random()<.12:L*=.5
        q=max(.03,c_['q']*(1-.8*t)*.58);pts=grow(tr[k],un(np.array([math.cos(a),math.sin(a),up])),L,q,.022,1,.55 if K!='oak' else .28)
        m=len(pts);ns=int(4+L*1.9)
        for j in range(ns):
            g=.18+.82*(j+r.random())/ns;k2=min(m-2,int(g*(m-1)));b=a+(1 if j%2 else -1)*(.45+r.random()*.8);L2=(.9+1.7*r.random())*(1.2-.55*g);p2=grow(pts[k2],un(np.array([math.cos(b),math.sin(b),.35+.3*r.random()])),L2,max(.012,q*.30*(1.1-g)),.007,2,.12)
            m2=len(p2);nt=int(3+L2*3.6)
            for z in range(nt):
                s=.2+.8*(z+r.random())/nt;k3=min(m2-2,int(s*(m2-1)));e=b+(1 if z%2 else -1)*(.4+r.random()*.9);L3=.45+.65*r.random();d3=un(np.array([math.cos(e),math.sin(e),.12+r.normal()*.18]));p4=p2[k3]
                tube([p4,p4+d3*L3*.55,p4+d3*L3-np.array([0,0,.05])],[.007,.005,.003],3,1);tw.append(np.r_[p4,p4+d3*L3-np.array([0,0,.05])])
    tw=np.array(tw);per=int(150000/len(tw)) if K!='bed' else int(170000/len(tw));N=len(tw)*per;I=np.repeat(np.arange(len(tw)),per);s=r.random(N)[:,None]**.75
    leaf=tw[I,:3]*(1-s)+tw[I,3:]*s+r.normal(size=(N,3))*np.array([.15,.15,.055])
    ok=(np.abs(leaf[:,:2]).max(1)<W*.495)&(leaf[:,2]<H*(.985-.035*r.random(N)))&(leaf[:,2]>.4);leaf=leaf[ok];I=I[ok];N=len(leaf)
    C=np.array([0,0,H*(.68 if K=='bee' else .5)]);out=leaf-C;out/=np.linalg.norm(out,axis=1)[:,None]
    nz=r.normal(size=(N,3))*.50;nz[:,2]+=1;nz+=out*.4;nz/=np.linalg.norm(nz,axis=1)[:,None];h=r.normal(size=(N,3))+out*np.array([1,1,0])-np.array([0,0,.3]);h-=nz*(h*nz).sum(1)[:,None];h/=np.linalg.norm(h,axis=1)[:,None];sd=np.cross(nz,h)
    z=(.052+.030*r.random(N))[:,None];w=.62 if not c_['lobe'] else .55
    q=np.stack([leaf-h*z,leaf+sd*z*w-h*z*.1,leaf+h*z*1.15,leaf-sd*z*w-h*z*.1],1).reshape(-1,3);b=len(co)
    P=np.array(c_['lf']);sp=(np.sin(leaf@np.array([.9,.7,1.3])+seed)*.5+np.sin(leaf@np.array([-.7,1.3,.8])+seed*2)*.5);t=np.clip(.42+.25*sp+r.normal(size=N)*.22+.22*out[:,2],0,1)[:,None]*2;l=np.floor(np.minimum(t,1.999)).astype(int)[:,0];c=P[l]*(1-(t-l[:,None]))+P[l+1]*(t-l[:,None])
    yl=r.random((N,1))<.012;c=np.where(yl,[.22,.17,.035],c)
    co2=np.r_[np.array(co),q];col2=np.r_[np.array(col),np.repeat(c,4,0)];fc.extend([(b+4*i,b+4*i+1,b+4*i+2,b+4*i+3) for i in range(N)]);mi.extend([2]*N)
    ms=[]
    for nm in('trunk','branches','leaves'):
        M_=bpy.data.materials.new(nm);M_.use_nodes=True;nt=M_.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='Col';bs=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);ms.append(M_)
    print('leaves',N,'twigs',len(tw),'verts',len(co2),flush=True);o=raw('t%d'%seed,co2.tolist(),fc,ms,np.array(mi,'i4'),col2);return o
rep("kind=sys.argv[1];OUT='/home/user/game/site/a/forest_'+kind","kind='bir';OUT=os.environ.get('OUTD','/home/user/game/auer1/a')+'/auer_'+K")
rep("+'/f_'+kind","+'/au_'+K")
rep("objs=[birch(3,15.2,.24)];W=7.8","objs=[tree(3),tree(8)];W=CFG['W']")
rep("w_=max(v.co.z for v in o.data.vertices)*.502 if len(objs)>1 else W","w_=CFG['H']/2")
rep("a.inputs['Distance'].default_value=1.5","a.inputs['Distance'].default_value=2.6")
rep("sc.cycles.samples=12","sc.cycles.samples=10;sc.render.threads_mode='FIXED';sc.render.threads=2")
rep("a[...,3]*=.80;","a[...,3]*=.92;")
rep("bpy.ops.render.render(write_still=True);j=v*n+i","bpy.ops.render.render(write_still=True);print(k,v,i,flush=True);j=v*n+i")
# double size: a view is 1024 x 2048, so that single leaves stay sharp beside the track
rep("sc.render.resolution_x=512;sc.render.resolution_y=1024","sc.render.resolution_x=1024;sc.render.resolution_y=2048")
rep("Image.new('RGBA',(2048,2048));sc.view","Image.new('RGBA',(4096,4096));sc.view");rep("((j%4)*512,(j//4)*1024)","((j%4)*1024,(j//4)*2048)")
rep("a=np.array(A).astype(float)","a=np.array(A).astype('f4')");rep("for g in(3,14,60)","for g in(5,24,110)");rep("else 1;s=s+c*t","else 1;c=c.astype('f4');s=s+c*t")
rep(".resize((1024,1024)).save(OUT+'_impn.jpg',quality=82)",".resize((2048,2048)).save(OUT+'_impn.jpg',quality=80)")
exec(compile(src,'auer_tree','exec'))
