# The driver in the kart, step 1: a clothed body goes from standing to sitting at the wheel, and the race suit is a cloth that follows it. The body never leaves this step.
import sys;sys.path.insert(0,'/home/user/game/build/people')
import mh,numpy as np,bpy,json,time,math
from scipy.spatial import cKDTree
from scipy.optimize import fsolve
nrm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
V=lambda *a:np.array(a,float)
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
T='/home/user/game/test/people/driver/'
# the seats: joints at rest in kart axes (+x left, +z forward), left side. read by the game from the file
SEAT=dict(jr=dict(age=14,muscle=.5,weight=.42,sh=V(.170,.550,.122),el=V(.285,.395,.262),wr=V(.212,.481,.457),hip=V(.085,.160,.300),kn=V(.182,.292,.705),an=V(.165,.145,1.065),neck=V(0,.612,.104)),
          kz=dict(age=27,muscle=.62,weight=.44,sh=V(.186,.582,.108),el=V(.320,.386,.232),wr=V(.212,.482,.4505),hip=V(.088,.156,.290),kn=V(.208,.288,.705),an=V(.165,.145,1.065),neck=V(0,.648,.088)))
NB=24 # 0 pelvis 1 waist 2 chest 3 head; per side from 4 / 14: clavicle, shoulder, upper arm, forearm 1, forearm 2, hand, thigh, shin, foot, spare
def bonemap(n):
    s=4 if n.endswith('.L') else 14;b=n.split('.')[0]
    if b in('root','pelvis','spine05'):return 0
    if b in('spine04','spine03'):return 1
    if b in('spine02','spine01','breast','neck01'):return 2
    if b=='clavicle':return s
    if b in('shoulder01','upperarm01'):return s+1
    if b=='upperarm02':return s+2
    if b=='lowerarm01':return s+3
    if b=='lowerarm02':return s+4
    if b=='wrist' or b.startswith('metacarpal') or b.startswith('finger'):return s+5
    if b.startswith('upperleg'):return s+6
    if b.startswith('lowerleg'):return s+7
    if b=='foot' or b.startswith('toe'):return s+8
    return 3
W0=np.zeros((mh.NV,NB))
for b,l in mh.weights().items():
    a=np.array(l,float)
    if len(a):np.add.at(W0[:,bonemap(b)],a[:,0].astype(int),a[:,1])
W0/=W0.sum(1,keepdims=True)+1e-9
def rot(a,b):
    a,b=nrm(a),nrm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c+1e-9)
def about(ax,a):ax=nrm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def quat(R):
    from mathutils import Matrix
    q=Matrix(R.tolist()).to_quaternion();return np.array([q.w,q.x,q.y,q.z])
qm=lambda a,b:np.stack([a[...,0]*b[...,0]-a[...,1]*b[...,1]-a[...,2]*b[...,2]-a[...,3]*b[...,3],a[...,0]*b[...,1]+a[...,1]*b[...,0]+a[...,2]*b[...,3]-a[...,3]*b[...,2],a[...,0]*b[...,2]-a[...,1]*b[...,3]+a[...,2]*b[...,0]+a[...,3]*b[...,1],a[...,0]*b[...,3]+a[...,1]*b[...,2]-a[...,2]*b[...,1]+a[...,3]*b[...,0]],-1)
def dqs(p,w,B): # turning parts blended without the pinch that plain blending gives at bent joints
    Q=np.array([quat(R) for R,_ in B]);t=np.array([x for _,x in B]);D=.5*qm(np.c_[t[:,0]*0,t],Q)
    for i in range(1,len(Q)):
        if Q[i]@Q[PAR[i]]<0:Q[i]*=-1;D[i]*=-1
    q=w@Q;d=w@D;n=np.linalg.norm(q,axis=1,keepdims=True);q/=n;d/=n
    c=q*V(1,-1,-1,-1);r=qm(qm(q,np.c_[p[:,0]*0,p]),c)[:,1:];return r+2*qm(d,c)[:,1:]
PAR=[0,0,1,2]+[2,4,5,6,7,8,0,10,11,0]+[2,14,15,16,17,18,0,20,21,0]
class Body:
    def __init__(s,k):
        S=s.S=SEAT[k];P=mh.macro(S['age'],1.,weight=S['weight'],muscle=S['muscle'])*.1;jt=lambda n:mh.joint(P,n);s.k=k
        LA=np.linalg.norm(S['el']-S['sh']);LF=np.linalg.norm(S['wr']-S['el']);LT=np.linalg.norm(S['kn']-S['hip']);LS=np.linalg.norm(S['an']-S['kn'])
        names=dict(sh='shoulder',el='elbow',wr='hand',hip='upper-leg',kn='knee',an='ankle');r={n:jt('l-'+q) for n,q in names.items()};d=lambda a,b:np.linalg.norm(r[b]-r[a])
        print(k,'height',np.ptp(P[mh.F[mh.faces('body')]].reshape(-1,3)[:,1]),'natural arm %.3f %.3f leg %.3f %.3f'%(d('sh','el'),d('el','wr'),d('hip','kn'),d('kn','an')),'wanted %.3f %.3f %.3f %.3f'%(LA,LF,LT,LS),'shoulder',r['sh'][0],'trunk',jt('neck')[1]-r['hip'][1])
        g=s.g=.5*(LT+LS)/(d('hip','kn')+d('kn','an'))+.5*(LA+LF)/(d('sh','el')+d('el','wr'));g=s.g=.5*g+.5;print('scale',g)
        out=np.zeros_like(P);q={};M=[None]*NB;hc=(jt('l-upper-leg')+jt('r-upper-leg'))/2;I=np.eye(3)*g
        for b in range(4):M[b]=(I,-g*hc)
        s.waist=g*(jt('spine-3')-hc);s.low=g*(jt('spine-2')-hc);s.nk=g*(jt('neck')-hc)
        for m,o in((1,4),(-1,14)):
            f=V(m,1,1);e={}
            e['sh']=g*(r['sh']*f-hc);e['sh'][0]=m*(S['sh'][0]*.6+.4*abs(e['sh'][0]));e['hip']=g*(r['hip']*f-hc);e['hip'][0]=m*S['hip'][0]
            def seg(a,b,L):
                u=nrm((r[b]-r[a])*f);k_=L/d(a,b);A=np.eye(3)*g+np.outer(u,u)*(k_-g);e[b]=e[a]+u*L;return A,e[a]-A@(r[a]*f)
            M[o]=(I,e['sh']-I@(r['sh']*f));M[o+1]=M[o+2]=seg('sh','el',LA);M[o+3]=M[o+4]=seg('el','wr',LF);M[o+5]=(I,e['wr']-I@(r['wr']*f));M[o+6]=seg('hip','kn',LT);M[o+7]=seg('kn','an',LS);M[o+8]=(I,e['an']-I@(r['an']*f));M[o+9]=(I,V(0,0,0));q[m]=e
        for b in range(NB):
            w=W0[:,b]
            if w.any():out+=w[:,None]*(P@M[b][0].T+M[b][1])
        s.P=out;s.q=q;s.solve()
    def trunk(s,th,H):
        B=[];o=V(0,0,0);p=H
        for i,(j,) in enumerate(((s.waist,),(s.low,),(s.nk,))):
            R=about(V(1,0,0),-th[i]);B.append((R,p-R@o));p=R@j+B[-1][1];o=j
        return B,p
    def solve(s): # how far pelvis, waist and chest lean back so that the neck lands where the helmet expects it
        S=s.S;H=V(0,S['hip'][1],S['hip'][2]);best=None
        for a0 in np.radians(np.arange(25,60,2.5)):
            f=lambda x:(lambda p:[p[1]-S['neck'][1],p[2]-S['neck'][2]])(s.trunk([a0,x[0],x[1]],H)[1]);x,i,ok,m=fsolve(f,[.45,.2],full_output=True);er=np.hypot(*f(x));c=er*200+abs(a0-x[0])+abs(x[0]-x[1])+.6*max(0,x[1]-.35)
            if best is None or c<best[0]:best=(c,a0,x[0],x[1],er)
        s.th=np.array(best[1:4]);print('lean',np.degrees(s.th),'miss',best[4])
    def pose(s,u): # u 0 standing .. 1 sitting
        S=s.S;H=V(0,S['hip'][1],S['hip'][2])+V(0,.55,0)*(1-u);t3,_=s.trunk(s.th*u,H);B=[None]*NB;B[0],B[1],B[2]=t3;B[3]=t3[2]
        sl=lambda a,b:(lambda w:(np.sin((1-u)*w)*a+np.sin(u*w)*b)/np.sin(w))(np.arccos(np.clip(a@b,-1,1)))
        J={}
        for m,o in((1,4),(-1,14)):
            f=V(m,1,1);e=s.q[m];w=lambda n:S[n]*f;ch=B[2];sh0=ch[0]@e['sh']+ch[1];sh=sh0+(w('sh')-(s_full:=None or s.trunk(s.th,V(0,S['hip'][1],S['hip'][2]))[0][2])[0]@e['sh']-s_full[1])*u
            da=nrm(e['el']-e['sh']);df=nrm(e['wr']-e['el']);dt=nrm(e['kn']-e['hip']);ds=nrm(e['an']-e['kn'])
            a1=sl(nrm(V(.45,-.89,.08)*f),nrm(w('el')-w('sh')));f1=sl(nrm(V(.40,-.90,.16)*f),nrm(w('wr')-w('el')));t1=sl(nrm(V(.05,-1,.02)*f),nrm(w('kn')-w('hip')));l1=sl(nrm(V(.03,-1,-.01)*f),nrm(w('an')-w('kn')))
            RA=rot(da,a1);cr=RA@V(0,0,1);bn=f1-a1*(f1@a1);cr-=a1*(cr@a1);tw=u*math.atan2(np.cross(cr,bn)@a1,cr@bn) if u>0 else 0.
            RA2=about(a1,tw)@RA;RF=rot(a1,f1)@(about(a1,tw)@rot(da,a1))@rot(df,da);el=sh+a1*np.linalg.norm(e['el']-e['sh']);wr=el+f1*np.linalg.norm(e['wr']-e['el'])
            # legs: the knee bends in the plane of thigh and shin
            RT=rot(dt,t1);kn0=RT@V(0,0,1);bk=t1-l1*(t1@l1);kn0-=t1*(kn0@t1);bk2=bk-t1*(bk@t1);tk=u*math.atan2(np.cross(kn0,bk2)@t1,kn0@bk2) if u>.2 else 0.
            if abs(tk)>1.2:tk=np.sign(tk)*1.2
            RT=about(t1,tk*.6)@RT;RS=rot(t1,l1)@RT@rot(ds,dt);hip=w('hip')*V(1,0,0)+V(0,H[1],H[2]);kn=hip+t1*np.linalg.norm(e['kn']-e['hip']);an=kn+l1*np.linalg.norm(e['an']-e['kn'])
            at=lambda R,x,y:(R,y-R@x)
            B[o]=(ch[0],sh-ch[0]@e['sh']);B[o+1]=at(about(a1,tw*.4)@RA,e['sh'],sh);B[o+2]=at(RA2,e['sh'],sh);B[o+3]=B[o+4]=B[o+5]=at(RF,e['el'],el);B[o+6]=at(RT,e['hip'],hip);B[o+7]=at(RS,e['kn'],kn);B[o+8]=at(rot(l1,l1*(1-u)+u*l1)@RS,e['an'],an);B[o+9]=B[0];J[m]=dict(sh=sh,el=el,wr=wr,hip=hip,kn=kn,an=an,twist=(np.degrees(tw),np.degrees(tk)))
        return B,J
def blend(w,B,B2): # how each point turns between two poses
    Q=np.array([quat(R) for R,_ in B]);Q2=np.array([quat(R) for R,_ in B2])
    for X in(Q,Q2):
        for i in range(1,len(X)):
            if X[i]@X[PAR[i]]<0:X[i]*=-1
    return nrm(w@Q),nrm(w@Q2)
def turn(q,v):u=q[:,1:];t=2*np.cross(u,v);return v+q[:,:1]*t+np.cross(u,t)
TIE=.004
def vnorm(v,f):
    c=np.cross(v[f[:,2]]-v[f[:,0]],v[f[:,3]]-v[f[:,1]]);n=np.zeros_like(v)
    for k in range(4):np.add.at(n,f[:,k],c)
    return nrm(n)
def run(k,steps=46,extra=.036,out=None,its=26,seed=4):
    import scipy.sparse as sp
    t0=time.time();b=Body(k);sel=mh.faces('helper-tights');c=b.P[mh.F].mean(1);q=b.q[1]
    sel&=c[:,1]>q['an'][1]+.004;ids=np.unique(mh.F[sel]);inv=np.full(mh.NV,-1);inv[ids]=np.arange(len(ids));f=inv[mh.F[sel]];ft=mh.FT[sel];v=b.P[ids];w=W0[ids]
    B0,_=b.pose(0.);B1,J=b.pose(1.);print('twist',J[1]['twist'],'left joints',{n:np.round(x-b.S[n],4).tolist() for n,x in J[1].items() if n!='twist'})
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;me=bpy.data.meshes.new('c');me.from_pydata(v.tolist(),[],f.tolist());o=bpy.data.objects.new('c',me);sc.collection.objects.link(o);me.uv_layers.new(name='uv').data.foreach_set('uv',mh.T0[ft].reshape(-1));bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT') if bpy.ops.uv.select_all.poll() else None
    bpy.ops.uv.seams_from_islands() if bpy.ops.uv.seams_from_islands.poll() else None
    bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=.01);bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.008);bpy.ops.object.mode_set(mode='OBJECT')
    m=o.modifiers.new('s','SUBSURF');m.levels=2;bpy.ops.object.modifier_apply(modifier='s');n=len(o.data.vertices);cc=np.zeros(n*3);o.data.vertices.foreach_get('co',cc);cc=cc.reshape(-1,3);fq=np.array([list(p.vertices) for p in o.data.polygons]);uv=np.zeros(len(o.data.loops)*2);o.data.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,4,2)
    d,i=cKDTree(v).query(cc,4);x=1/(d+1e-4)**2;x/=x.sum(1,keepdims=True);wc=(w[i]*x[...,None]).sum(1);no=vnorm(cc,fq)
    m=np.sign(cc[:,0]);qq=cc*np.c_[m,m*0+1,m*0+1];arm=wc[:,[5,6,7,8,9,15,16,17,18,19]].sum(1);leg=wc[:,[10,11,12,20,21,22]].sum(1);d2=nrm(q['wr']-q['el']);af=(qq-q['el'])@d2;LF=np.linalg.norm(q['wr']-q['el']);yk=qq[:,1]-q['an'][1]
    ease=.005+.004*sst(.3,.9,leg)*sst(.02,.10,yk)+.004*sst(.6,1,arm)*(1-sst(LF-.07,LF,af))-.002*np.exp(-(np.linalg.norm(qq-q['sh'],axis=1)/.07)**2);cl=cc+no*ease[:,None]
    pin=np.zeros(n);pin=np.maximum(pin,sst(.012,.004,cc[:,1].max()-cc[:,1])*(arm<.5));pin=np.maximum(pin,sst(LF-.028,LF-.008,af)*(arm>.5));pin=np.maximum(pin,sst(.030,.010,yk));yb=cc[:,1]-(.10*b.g+q['hip'][1]);pin=np.maximum(pin,np.exp(-(yb/.012)**2)*(arm<.4)*.5);free=(1-pin)[:,None]
    # threads of the cloth: along and across, the diagonals, and longer ones that resist sharp bends
    e=np.unique(np.sort(np.concatenate([fq[:,[0,1]],fq[:,[1,2]],fq[:,[2,3]],fq[:,[3,0]]]),1),axis=0);dg=np.concatenate([fq[:,[0,2]],fq[:,[1,3]]]);A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr()
    A2=(A@A).tocoo();mk=(A2.row<A2.col)&(A2.data<1.5);b2=np.c_[A2.row[mk],A2.col[mk]] # straight across one point
    E=np.concatenate([e,dg,b2]);k_=np.r_[np.full(len(e),1.),np.full(len(dg),.35),np.full(len(b2),.22)];L=np.linalg.norm(cl[E[:,0]]-cl[E[:,1]],axis=1);L[:len(e)+len(dg)]*=1+extra;L[len(e)+len(dg):]*=1+extra
    I,Jv=E.T;wsum=np.bincount(np.r_[I,Jv],np.r_[k_,k_],n)[:,None];G=sp.coo_matrix((np.r_[k_,-k_],(np.r_[I,Jv],np.r_[np.arange(len(E)),np.arange(len(E))])),shape=(n,len(E))).tocsr()
    r=np.random.default_rng(seed);x=dqs(cl,wc,B0)+no*r.normal(size=(n,1))*.0004;B=B0;goal=dqs(cl,wc,B0);thick=.0030;print('cloth',n,len(E),flush=True)
    for st in range(steps+1+10):
        u=min(1,st/steps);u=u*u*(3-2*u);Bn=b.pose(u)[0];body=dqs(cc,wc,Bn);bn=vnorm(body,fq);g2=dqs(cl,wc,Bn);qa,qb=blend(wc,B,Bn);off=turn(qb,turn(qa*V(1,-1,-1,-1),x-goal));x=g2+off;goal=g2;B=Bn;vel=np.zeros_like(x);tr=cKDTree(body);N=its*(5 if st==steps+10 else 1)
        for it in range(N):
            if it%7==0:d,i=tr.query(x,3,workers=2)
            x+=vel*.72;x0=x.copy();x[:,1]-=.000004
            dl=x[I]-x[Jv];ln=np.linalg.norm(dl,axis=1);c=-.5*(1-L/ln);sl=len(e)+len(dg);c[sl:]=np.where(ln[sl:]<L[sl:],c[sl:],0);x+=1.5*free*(G@(dl*c[:,None]))/wsum
            nb=bn[i[:,0]];h=((x-body[i[:,0]])*nb).sum(1);near=np.linalg.norm(x-body[i[:,0]],axis=1)<.03;x+=np.where((h<thick)&near,thick-h,0)[:,None]*nb*.9
            x+=np.maximum(pin,TIE)[:,None]*(goal-x);vel=x-x0
        if st%8==0 or st==steps+10:print('step',st,round(time.time()-t0),'stretch %.4f'%np.abs(ln[:len(e)]/L[:len(e)]-1).mean(),'off body %.4f'%np.linalg.norm(x-body,axis=1).mean(),flush=True)
    np.savez(out or T+f'suit_{k}.npz',v=x,f=fq,uv=uv,w=wc,stand=cc,body=body,goal=goal,ids=ids);print('done',x.min(0),x.max(0),round(time.time()-t0))
if __name__=='__main__':run(sys.argv[1])
