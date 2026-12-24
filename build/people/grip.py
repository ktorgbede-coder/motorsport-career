# The gloves: hands of the same body, closed round the rim of the steering wheel joint by joint until each finger touches it.
import sys;sys.path.insert(0,'/home/user/game/build/people')
from driver import *
SWc=V(0,.455,.505);A_=nrm(V(0,.62,-.78));U_=nrm(V(0,.78,.62));RR,RT=.155,.0140
def tube(p):q=p-SWc;a=q@A_;r=np.hypot(q[...,0],q@U_);return np.hypot(r-RR,a) # distance to the middle of the rim
FN={}
def fw():
    if FN:return FN['w']
    w=np.zeros((mh.NV,17))
    for b,l in mh.weights().items():
        if not b.endswith('.L') and not b.endswith('.R'):continue
        a=np.array(l,float);n=b.split('.')[0]
        if not len(a):continue
        k=1+(int(n[6])-1)*3+int(n[8])-1 if n.startswith('finger') else 0 if n=='wrist' or n.startswith('metacarpal') else 16 if n.startswith('lowerarm') else -1
        if k>=0:np.add.at(w[:,k],a[:,0].astype(int),a[:,1])
    FN['w']=w;return w
def grip(b,phi=8,dl=30,inn=.24):
    # left hand; the right one is its mirror image
    S=b.S;P0=mh.macro(S['age'],1.,weight=S['weight'],muscle=S['muscle'])*.1*b.g;jt=lambda n:mh.joint(P0,'l-'+n);w=fw();W=jt('hand');p={(i,j):jt(f'finger-{i}-{j}') for i in range(1,6) for j in range(1,5)}
    f=nrm(p[3,1]-W);z=p[2,1]-p[5,1];z=nrm(z-f*(z@f));n=np.cross(f,z);n*=np.sign(n@((p[3,4]-p[3,1])-f*((p[3,4]-p[3,1])@f)));A=np.stack([f,z,n],1)
    ph=np.radians(phi);dl=np.radians(dl);C=SWc+V(RR*np.cos(ph),0,0)+U_*RR*np.sin(ph);ta=-V(1,0,0)*np.sin(ph)+U_*np.cos(ph);f2=nrm(-A_*np.cos(dl)+ta*np.sin(dl)-V(1,0,0)*inn);n2=V(-1,0,0);n2=nrm(n2-f2*(n2@f2));z2=np.cross(n2,f2);z2*=np.sign(z2@ta);B=np.stack([f2,z2,n2],1);L=np.linalg.norm(p[3,1]-W)
    R=B@A.T;print('hand length',L,'handed',np.linalg.det(A),np.linalg.det(B));palm=.0135+.0135*b.g;wr=C-f2*L*.74-n2*(RT+palm*.80);T=lambda x:(x-W)@R.T+wr
    q={k:T(x) for k,x in p.items()};bones=[(R,wr-R@W)]+[None]*16;rf={2:.0088,3:.0092,4:.0088,5:.0078,1:.0100};ang={}
    for i in(2,3,4,5):
        c=[q[i,j].copy() for j in(1,2,3,4)];Rw=[np.eye(3)]*3;tot=np.eye(3);ang[i]=[]
        for j,lim in((0,82),(1,105),(2,65)):
            d=nrm(c[j+1]-c[j]);h=np.cross(d,n2 if j==0 else nrm(np.cross(hx,d)));h=nrm(h);hx=h;best=0
            r0=rf[i]*(1-.10*j)+RT+.0012
            for a in range(0,lim,2):
                Q=about(h,np.radians(a));pts=[c[j]+Q@(x-c[j]) for x in c[j+1:]];s=np.linspace(.25,1,7)[:,None];seg=c[j]+s*(pts[0]-c[j])
                if tube(seg).min()<r0-.0005 and a>(0,22,18)[j]:break
                best=a
            Q=about(h,np.radians(best));ang[i].append(best)
            for m in range(j+1,4):c[m]=c[j]+Q@(c[m]-c[j])
            tot=Q@tot;Rw[j]=tot.copy()
        for j in range(3):Rb=Rw[j]@R;bones[1+(i-1)*3+j]=(Rb,c[j]-Rb@p[i,j+1])
    c=[q[1,j].copy() for j in(1,2,3,4)];tot=np.eye(3);F=lambda a,b_,g_:nrm(f2*a+z2*b_+n2*g_)
    for j,t in((0,F(.62,.62,.34)),(1,F(.50,.62,.62)),(2,F(.50,.30,.80))):
        d=nrm(c[j+1]-c[j]);best=None
        cc_=c[j]-SWc;ra=nrm(V(cc_[0],0,0)+U_*(cc_@U_));to=nrm(SWc+ra*RR-c[j]+ta*.020);h=np.cross(t,to);r0=rf[1]*(1-.1*j)+RT+.001;best=(rot(d,t),0,0) # closes until it lies on the rim
        for sw in range(0,int([25,55,70][j]),2):
            tt=about(nrm(h),np.radians(sw))@t;Q=rot(d,tt);m=tube(c[j]+np.linspace(.35,1,6)[:,None]*(Q@(c[j+1]-c[j]))).min()-r0
            if m<0 and sw>0:break
            best=(Q,sw,round(m,4))
        Q=best[0];ang.setdefault(1,[]).append(best[1:])
        for m in range(j+1,4):c[m]=c[j]+Q@(c[m]-c[j])
        tot=Q@tot;Rb=tot@R;bones[1+j]=(Rb,c[j]-Rb@p[1,j+1])
    # forearm
    fr=nrm(W-jt('elbow'));fd=nrm(wr-S['el']);Rf=rot(R@fr,fd)@R;bones[16]=(Rf,wr-Rf@W);print('wrist',wr.round(4),'to seat',(wr-S['wr']).round(4),'bend',np.degrees(np.arccos((R@fr)@fd)),'angles',ang)
    sel=mh.faces('body')&(w.sum(1)[mh.F].min(1)>.5);t=(P0-W)@fr;sel&=t[mh.F].min(1)>-.060;sel&=P0[mh.F][:,:,0].min(1)>0
    ids=np.unique(mh.F[sel]);inv=np.full(mh.NV,-1);inv[ids]=np.arange(len(ids));fc=inv[mh.F[sel]];ww=w[ids]/w[ids].sum(1,keepdims=True)
    global PAR
    import driver;keep=driver.PAR;driver.PAR=[0]+[0 if k%3==0 else k for k in range(15)]+[0];v=dqs(P0[ids],ww,bones);driver.PAR=keep
    return dict(bones=bones,v=v,rest=P0[ids],f=fc,uv=mh.T0[mh.FT[sel]],w=ww,t=t[ids],wr=wr,C=C,p=p,W=W,A=A,fd=fd,q=q)
if __name__=='__main__':
    for k in('kz','jr'):b=Body(k);g=grip(b);np.savez(T+f'hand_{k}.npz',v=g['v'],f=g['f'],rest=g['rest'],w=g['w'],wr=g['wr'])
