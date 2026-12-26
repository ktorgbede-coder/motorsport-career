# Mountain trees of Serra Alta, grown branch by branch: python3 serra_tree.py spr|lar : spr old spruces with branches down to the ground, lar larches. Two trees a picture, four views each. Rendering as in forest_tree.py
import sys,numpy as np,math
K=sys.argv[1];src=open('/home/user/game/build/forest_tree.py').read()
def rep(a,b):
    global src
    assert src.count(a)>=1,a[:60];src=src.replace(a,b)
CFG=dict(
 spr=dict(H=24,W=10.5,q=.27,bark=[(.120,.092,.070),(.085,.080,.055)],rough=.05,lf=[(.011,.024,.009),(.024,.049,.0155),(.052,.088,.024)]),
 lar=dict(H=22,W=10.5,q=.25,bark=[(.150,.110,.082),(.10,.085,.06)],rough=.10,lf=[(.045,.080,.018),(.080,.125,.030),(.12,.165,.045)]))[K]
def tree(seed):
    c_=CFG;H,W=c_['H'],c_['W'];r=np.random.default_rng(seed+(40 if K=='lar' else 0));co=[];fc=[];mi=[];col=[];un=lambda v:v/np.linalg.norm(v)
    B0,B1=map(np.array,c_['bark'])
    def tube(pts,rad,n,m):
        b=len(co);ph=r.random()*6
        for k,(p,q) in enumerate(zip(pts,rad)):
            d=un(pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]);u=un(np.cross(d,[.3,.9,.1]));v=np.cross(d,u)
            for j in range(n):
                a=2*math.pi*j/n;foot=math.exp(-max(0,p[2])*1.4) if n>12 else 0;rr=q*(1+foot*(.25+.3*max(0,math.sin(a*4+ph)))+(c_['rough']*math.sin(a*7+ph+k*.6) if n>8 else 0));co.append(p+(u*math.cos(a)+v*math.sin(a))*rr);t=.5+.5*math.sin(p[2]*2.3+a*2+ph);col.append((B0*(1-t)+B1*t)*(1+.25*math.sin(a*7+ph+k*.6) if n>8 else .8))
        for k in range(len(pts)-1):
            for j in range(n):fc.append((b+k*n+j,b+k*n+(j+1)%n,b+k*n+n+(j+1)%n,b+k*n+n+j));mi.append(m)
    lean=r.normal(size=2)*.012;M=60;tr=np.array([[lean[0]*z+.05*math.sin(z*.5+seed),lean[1]*z+.05*math.cos(z*.41+seed*2),z] for z in np.linspace(-.2,H*.985,M+1)]);tube(list(tr),[c_['q']*(1-.965*(k/M)**.92) for k in range(M+1)],18,0)
    at=lambda z:np.array([np.interp(z,tr[:,2],tr[:,0]),np.interp(z,tr[:,2],tr[:,1]),z]);T0=[];T1=[];LV=[]
    z=.55 if K=='spr' else 2.6;w=0;RM=W*.47;gap=r.random(8)
    while z<H*.965:
        t=z/H;n=(int(5+r.integers(0,3)) if K=='spr' else int(2+r.integers(0,3))) if t<.9 else 4;a0=r.random()*6.3;prof=RM*((1-t)**(.80 if K=='spr' else .72))*(.80+.20*math.sin(min(1,t*7)*1.57))*(1 if K=='spr' else .95)
        for i in range(n):
            a=a0+i*2*math.pi/n+r.normal()*.22;side=.90+.16*math.sin(a*2+seed)+.10*math.sin(a+z*.35+seed);L=max(.18,prof*side*((.70+.38*r.random()) if K=='spr' else (.45+.70*r.random()**.8)))
            if r.random()<(.07 if K=='spr' else .22):L*=.45
            p=at(z+r.normal()*.10);up=(.55*(t**1.6)-.30*(1-t) if K=='spr' else .30*t-.10+r.normal()*.22);m=max(5,int(L/.22));pts=[p.copy()];d=un(np.array([math.cos(a),math.sin(a),up]))
            for k in range(m):
                f=(k+1)/m;dz=up-.42*(1-t)*math.sin(f*2.6)+.52*max(0,f-.62)*(1.3-t) if K=='spr' else up-.16*math.sin(f*3)+.3*max(0,f-.6);d=un(np.array([d[0]+r.normal()*(.05 if K=='spr' else .13),d[1]+r.normal()*(.05 if K=='spr' else .13),dz+(0 if K=='spr' else r.normal()*.10)]));p=p+d*L/m;pts.append(p.copy())
            tube(pts,[max(.004,.010+.0085*L*(1-k/m)) for k in range(m+1)],4,1);pts=np.array(pts)
            # side shoots, longest a third of the way out; on old spruces they hang like curtains
            ns=int(3+L*(12 if K=='spr' else 9))
            for j in range(ns):
                g=.10+.90*(j+r.random())/ns;x=g*m;k=min(m-1,int(x));q0=pts[k]+(pts[k+1]-pts[k])*(x-k);dd=un(pts[k+1]-pts[k]);s=1 if j%2 else -1;l=(.20+.52*L*.42*(1-g)**.7+.12*r.random())*(1 if K=='spr' else .8);b=a+s*(.75+.35*r.random());hang=(.55+.75*r.random())*(1-t*.8) if K=='spr' else .35+.8*r.random()
                q1=q0+np.array([math.cos(b),math.sin(b),.05])*l*.62;q2=q1+un(np.array([math.cos(b)*.8,math.sin(b)*.8,-hang]))*l*(.55 if K=='spr' else .9);T0+=[q0,q1];T1+=[q1,q2];LV+=[0,1]
                nn=int(l*(10 if K=='spr' else 11))
                for h in range(nn):
                    f=(h+r.random())/max(1,nn);e=q0+(q1-q0)*min(1,f*2)+(q2-q1)*max(0,f*2-1);c=b+(1 if h%2 else -1)*(.6+.5*r.random());u=.10+.22*(1-f)+.05*r.random();T0.append(e);T1.append(e+un(np.array([math.cos(c),math.sin(c),-hang*(.7+.9*r.random())]))*u);LV.append(2)
            T0+=list(pts[:-1]);T1+=list(pts[1:]);LV+=[0]*m
        z+=(.30+.16*r.random())*(1-.35*t) if K=='spr' else (.16+.42*r.random())*(1-.3*t)
    T0.append(at(H*.95));T1.append(at(H*.985)+np.array([0,0,H*.012]));LV.append(2)
    T0=np.array(T0);T1=np.array(T1);ln=np.linalg.norm(T1-T0,axis=1);tot=560000 if K=='spr' else 430000;I=r.choice(len(ln),tot,p=ln/ln.sum());s=r.random(tot)[:,None];A=T0[I]*(1-s)+T1[I]*s;D=(T1-T0)[I]/ln[I][:,None]
    if K=='lar':q=np.floor(s*ln[I][:,None]/.045)*.045/ln[I][:,None];A=T0[I]*(1-q)+T1[I]*q
    rd=r.normal(size=(tot,3));rd-=D*(rd*D).sum(1)[:,None];rd/=np.linalg.norm(rd,axis=1)[:,None];dr=rd*(.85 if K=='spr' else 1)+D*(.55 if K=='spr' else .15);dr/=np.linalg.norm(dr,axis=1)[:,None];Ln=(.046+.030*r.random(tot))[:,None]*(1 if K=='spr' else .75);sd=np.cross(dr,r.normal(size=(tot,3)));sd/=np.linalg.norm(sd,axis=1)[:,None];wd=.0085 if K=='spr' else .0068
    q=np.stack([A-sd*wd,A+sd*wd,A+sd*wd*.7+dr*Ln,A-sd*wd*.7+dr*Ln],1).reshape(-1,3);b=len(co)
    rr=np.hypot(A[:,0],A[:,1]);edge=np.clip(rr/(RM*np.maximum(.06,1-A[:,2]/H)**.8+.05),0,1.15);P=np.array(c_['lf']);sp=np.sin(A@np.array([.9,.7,1.3])+seed)*.5+np.sin(A@np.array([-1.7,2.3,1.8])+seed*2)*.5
    t=np.clip((edge-.35)*1.05+.14*sp+r.normal(size=tot)*.13,0,1)[:,None]*2;l=np.floor(np.minimum(t,1.999)).astype(int)[:,0];f=t-l[:,None];c=P[l]*(1-f)+P[l+1]*f
    co2=np.r_[np.array(co),q];col2=np.r_[np.array(col),np.repeat(c,4,0)];fc.extend([(b+4*i,b+4*i+1,b+4*i+2,b+4*i+3) for i in range(tot)]);mi.extend([2]*tot);ms=[]
    for nm in('trunk','branches','leaves'):
        M_=bpy.data.materials.new(nm);M_.use_nodes=True;nt=M_.node_tree;at_=nt.nodes.new('ShaderNodeVertexColor');at_.layer_name='Col';bs=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0];nt.links.new(at_.outputs[0],bs.inputs['Base Color']);ms.append(M_)
    print('needles',tot,'shoots',len(ln),'verts',len(co2),flush=True);return raw('t%d'%seed,co2.tolist(),fc,ms,np.array(mi,'i4'),col2)
rep("kind=sys.argv[1];OUT='/home/user/game/site/a/forest_'+kind","kind='bir';OUT=os.environ.get('OUTD','/home/user/game/car8/a')+'/serra_'+K")
rep("+'/f_'+kind","+'/se_'+K")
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
