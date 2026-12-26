# Trees of Kingsmere, grown here: python3 kings_tree.py oak|ash|hdg : oak a free standing field oak with a wide clumped crown, ash taller and lighter, hdg a length of overgrown hawthorn hedge.
# Two plants a picture, four views each. Own shapes and colours, no scan. Rendering as in forest_tree.py
import sys,numpy as np,math
K=sys.argv[1];src=open('/home/user/game/build/forest_tree.py').read()
def rep(a,b):
    global src
    assert src.count(a)>=1,a[:60];src=src.replace(a,b)
CFG=dict(
 oak=dict(H=18,px=(512,512),bark=[(.135,.115,.090),(.075,.072,.048)],lf=[(.034,.056,.013),(.066,.094,.023),(.120,.140,.040)],lz=.085),
 ash=dict(H=22,px=(512,512),bark=[(.20,.19,.165),(.12,.125,.095)],lf=[(.042,.072,.016),(.080,.116,.028),(.135,.165,.048)],lz=.080),
 hdg=dict(H=3.4,px=(512,256),bark=[(.12,.095,.07),(.08,.07,.05)],lf=[(.030,.052,.013),(.058,.086,.022),(.105,.132,.038)],lz=.034))[K]
def tree(seed):
    c_=CFG;H=c_['H'];r=np.random.default_rng(seed*7+len(K)+{'oak':0,'ash':50,'hdg':90}[K]);co=[];fc=[];mi=[];col=[];un=lambda v:v/np.linalg.norm(v);B0,B1=map(np.array,c_['bark'])
    def tube(pts,rad,n,m):
        b=len(co);ph=r.random()*6
        for k,(p,q) in enumerate(zip(pts,rad)):
            d=un(pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]);u=un(np.cross(d,[.3,.9,.1]));v=np.cross(d,u)
            for j in range(n):
                a=2*math.pi*j/n;foot=math.exp(-max(0,p[2])*1.3) if n>12 else 0;rr=q*(1+foot*(.35+.35*max(0,math.sin(a*5+ph)))+(.08*math.sin(a*9+ph+k*.4) if n>8 else 0));co.append(p+(u*math.cos(a)+v*math.sin(a))*rr);t=.5+.5*math.sin(p[2]*1.9+a*2+ph);col.append((B0*(1-t)+B1*t)*(1+(.3*math.sin(a*9+ph+k*.4) if n>8 else 0)))
        for k in range(len(pts)-1):
            for j in range(n):fc.append((b+k*n+j,b+k*n+(j+1)%n,b+k*n+n+(j+1)%n,b+k*n+n+j));mi.append(m)
    def bend(a,b,n,sag,wob):
        m=(a+b)/2+np.array([0,0,sag])+r.normal(size=3)*wob;return [a*(1-t)**2+m*2*t*(1-t)+b*t*t+r.normal(size=3)*wob*.10*(0<t<1) for t in np.linspace(0,1,n+1)]
    # clumps of the crown: middle, size
    P=[];S=[]
    def fill(n,f,gap):
        k=0
        while len(P)<n and k<20000:
            k+=1;p,s=f()
            if all(np.linalg.norm((p-q)*np.array([1,1,1.2]))>gap*(s+t)*.5 for q,t in zip(P,S)):P.append(p);S.append(s)
    if K=='hdg':
        for x in np.linspace(-2.5,2.5,9):
            for y in(-1.4,0,1.4):P.append(np.array([x+r.normal()*.2,y+r.normal()*.25,.55+r.random()*.35]));S.append(.62+r.random()*.22)
        prof=[r.random()*6 for _ in range(3)]
        for i in range(46):
            x=(r.random()-.5)*5.0;y=(r.random()-.5)*3.2;P.append(np.array([x,y,1.05+r.random()*.75+.22*math.sin(x*1.3+prof[0])-.12*abs(y)]));S.append(.36+r.random()*.32)
        for i in range(9):x=(r.random()-.5)*4.8;P.append(np.array([x,(r.random()-.5)*2,1.75+r.random()*.38]));S.append(.34+r.random()*.16)
        top=np.array([0,0,.3])
    else:
        oak=K=='oak';C=np.array([0,0,9.6 if oak else 12.8]);A=np.array([7.0,7.0,6.6]) if oak else np.array([5.4,5.4,7.6]);lob=r.random(6)*6
        def f(shell=[0]):
            v=un(r.normal(size=3));v[2]=v[2] if v[2]>-.72 else -v[2];an=math.atan2(v[1],v[0]);w=1+.13*math.sin(an*3+lob[0])*math.cos(v[2]*2+lob[1])+.08*math.sin(an*5+lob[2]);q=(.80+.16*r.random()) if r.random()<.86 else .35+.3*r.random();s=(1.25+r.random()*.95) if oak else (1.0+r.random()*.8);p=C+v*A*w*q
            if p[2]<(3.4 if oak else 5):p[2]=(3.4 if oak else 5)+r.random()
            return p,s
        fill(74 if oak else 72,f,1.02 if oak else 1.10)
        z1=3.2 if oak else 5.2;tr=[np.array([math.sin(k*.5+seed)*.10*k/8,math.cos(k*.4)*.08*k/8,-.2+(z1+.2)*k/8]) for k in range(9)];q0=.62 if oak else .42;tube(tr,[q0*(1-.32*k/8) for k in range(9)],20,0);top=tr[-1]
        mains=[]
        for k in range(8 if oak else 6):
            a=k*2.4+r.random();e=C+A*np.array([math.cos(a)*.42,math.sin(a)*.42,-.10+.35*r.random()]);p=bend(top-np.array([0,0,.3*r.random()]),e,10,.6 if oak else -.8,.35);tube(p,[q0*.50*(1-.62*t/10) for t in range(11)],9,0);mains.append(p)
        for p,s in zip(P,S):
            b=min((np.linalg.norm(q-p)+max(0,(q[2]-p[2]))*1.5,i,j) for i,m in enumerate(mains) for j,q in enumerate(m) if j>2);q=mains[b[1]][b[2]];l=np.linalg.norm(q-p);w=bend(q,p,7,.12*l,.05*l);tube(w,[max(.02,.030*l**.75*(1-.75*t/7)) for t in range(8)],5,1)
    # smaller tufts on every clump, leaves on every tuft
    tc=[];ts=[];to=[]
    for p,s in zip(P,S):
        n=int((26 if K!='hdg' else 20)*(1 if K!='ash' else .82));out=un(p-np.array([0,0,H*.35])+1e-6)
        for k in range(n):
            v=un(r.normal(size=3)+out*.55+np.array([0,0,.35]));c=p+v*s*(.62+.42*r.random())*np.array([1,1,.80]);tc.append(c);ts.append(s*(.30+.20*r.random()));to.append(v)
            if K!='hdg' and k%3==0:tube([p,(p+c)/2+r.normal(size=3)*.06,c],[.022,.014,.006],3,1)
    if K=='hdg':
        for p,s in zip(P,S):
            for k in range(2):q=np.array([p[0]*.9+r.normal()*.3,p[1]*.8+r.normal()*.3,-.05]);tube(bend(q,p,4,.1,.08),[.022,.02,.016,.012,.006],4,1)
    tc=np.array(tc);ts=np.array(ts);to=np.array(to);tot=dict(oak=230000,ash=190000,hdg=120000)[K];w=ts**2;I=r.choice(len(tc),tot,p=w/w.sum());v=r.normal(size=(tot,3));v/=np.linalg.norm(v,axis=1)[:,None];rad=r.random(tot)[:,None]**.5
    leaf=tc[I]+v*rad*ts[I][:,None]*np.array([1.05,1.05,.72])*(1.25 if K=='ash' else 1.05);leaf[:,2]-=(.10 if K=='ash' else 0)*r.random(tot)
    asp=c_['px'][0]/c_['px'][1];ok=(np.abs(leaf[:,:2]).max(1)<H*asp*.492)&(leaf[:,2]<H*.985)&(leaf[:,2]>.03);leaf=leaf[ok];I=I[ok];v=v[ok];N=len(leaf);o_=to[I]*.6+v*.5
    nz=r.normal(size=(N,3))*.55+o_;nz[:,2]+=.75;nz/=np.linalg.norm(nz,axis=1)[:,None];h=r.normal(size=(N,3))+o_-np.array([0,0,.45 if K=='ash' else .1]);h-=nz*(h*nz).sum(1)[:,None];h/=np.linalg.norm(h,axis=1)[:,None];sd=np.cross(nz,h);z=c_['lz']*(.7+.6*r.random(N))[:,None];wd=.36 if K=='ash' else .62
    q=np.stack([leaf-h*z,leaf+sd*z*wd-h*z*.1,leaf+h*z*1.15,leaf-sd*z*wd-h*z*.1],1).reshape(-1,3);b=len(co);L=np.array(c_['lf']);cl=r.random(len(tc))
    sp=np.sin(leaf@np.array([.9,.7,1.3])*(4 if K=='hdg' else 1)+seed);t=np.clip(.40+.14*sp+.30*(cl[I]-.5)+r.normal(size=N)*.16+.22*o_[:,2],0,1)[:,None]*2;l=np.floor(np.minimum(t,1.999)).astype(int)[:,0];c=L[l]*(1-(t-l[:,None]))+L[l+1]*(t-l[:,None])
    if K=='hdg':m=(r.random(N)<.010)[:,None];c=np.where(m,[.42,.40,.33],c) # late blossom of elder and bramble
    c=np.where((r.random((N,1))<.010),[.20,.15,.035],c)
    co2=np.r_[np.array(co),q];col2=np.r_[np.array(col),np.repeat(c,4,0)];fc.extend([(b+4*i,b+4*i+1,b+4*i+2,b+4*i+3) for i in range(N)]);mi.extend([2]*N);ms=[]
    for nm in('trunk','branches','leaves'):
        M_=bpy.data.materials.new(nm);M_.use_nodes=True;nt=M_.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='Col';bs=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);ms.append(M_)
    print('leaves',N,'verts',len(co2),flush=True);return raw('t%d'%seed,co2.tolist(),fc,ms,np.array(mi,'i4'),col2)
W_,H_=CFG['px']
rep("kind=sys.argv[1];OUT='/home/user/game/site/a/forest_'+kind","kind='bir';OUT=os.environ.get('OUTD','/home/user/game/car8k/a')+'/kings_'+K")
rep("+'/f_'+kind","+'/ki_'+K")
rep("objs=[birch(3,15.2,.24)];W=7.8","objs=[tree(3),tree(8)];W=CFG['H']")
rep("w_=max(v.co.z for v in o.data.vertices)*.502 if len(objs)>1 else W","w_=CFG['H']/2")
rep("a.inputs['Distance'].default_value=1.5","a.inputs['Distance'].default_value=%s"%(3.0 if K!='hdg' else .8))
rep("sc.cycles.samples=12","sc.cycles.samples=16;sc.render.threads_mode='FIXED';sc.render.threads=2")
rep("a[...,3]*=.80;","a[...,3]*=.92;")
rep("w_-.05)","w_)")
rep("sc.render.resolution_x=512;sc.render.resolution_y=1024",f"sc.render.resolution_x={W_};sc.render.resolution_y={H_}")
rep("Image.new('RGBA',(2048,2048));sc.view",f"Image.new('RGBA',({W_*4},{H_*2}));sc.view");rep("((j%4)*512,(j//4)*1024)",f"((j%4)*{W_},(j//4)*{H_})")
rep(".resize((1024,1024)).save(OUT+'_impn.jpg',quality=82)",f".resize(({W_*2},{H_})).save(OUT+'_impn.jpg',quality=82)")
rep("quality=80,alpha_quality=70","quality=84,alpha_quality=80")
exec(compile(src,'kings_tree','exec'))
