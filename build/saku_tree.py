# Cherry trees of Sakurano, grown branch by branch: a short dark trunk that forks low, long limbs that lean out over the water and droop, blossom on every twig. No Blender needed.
# python3 saku_tree.py -> a/saku_tree.glb: for each of the four trees meshes w<k>0, w<k>1, w<k>2 (wood, three levels) and point clouds c<k> (blossom clusters: position; _A = size, picture, random, light)
import numpy as np,math,json,struct
un=lambda v:v/np.linalg.norm(v)
def tree(seed,H,W,lean,fork,nl,cards,low=0):
    r=np.random.default_rng(seed);tubes=[];tw=[]   # tubes: points, radii, level
    def grow(p,d,L,q0,q1,lev,rise,droop):
        M=max(5,int(L/.32));P=[p.copy()]
        for k in range(M):
            f=k/M;d=d+r.normal(size=3)*[.075,.10,.13,.17][lev];tz=rise*(1-f)-droop*f*f;d=un(d);d[2]+=(tz-d[2])*.26;d=un(d);p=p+d*L/M;P.append(p.copy())
        tubes.append((np.array(P),np.array([q0+(q1-q0)*(k/M)**.75 for k in range(M+1)]),lev));return P
    LX=np.array([lean,0,0]);q=.021*W;b=np.array([0,0,-.35]);tr=[b,np.array([.02,.01,.25]),np.array([.10*lean+.03,.02,fork*.55]),np.array([.30*lean,.0,fork])]
    tubes.append((np.array(tr),np.array([q*1.75,q*1.18,q,q*1.05]),0));a0=r.random()*6.28
    for i in range(nl):
        a=a0+i*2*math.pi/nl+r.normal()*.22;hd=np.array([math.cos(a),math.sin(a),0]);w=.5+.5*hd[0]*np.sign(lean+1e-6);up=[.85,.45,1.25,.60,.95,.5][i%6]
        L=(W*.50)*(1+.38*abs(lean)*(hd[0]*np.sign(lean+1e-6)))*(.86+.25*r.random())*(1.0 if up<1 else .86)
        P=grow(tr[-1]+hd*q*.35-np.array([0,0,.12]),un(hd+np.array([0,0,up])+LX*.3),L*1.12,q*.66,q*.10,0,up*.75,.10+.30*w);n=len(P);ns=int(5+L*1.5)
        for j in range(ns):
            f=.20+.80*(j+r.random()*.7)/ns;k=min(n-2,int(f*(n-1)));dd=un(P[k+1]-P[k]);b_=math.atan2(dd[1],dd[0])+(1 if j%2 else -1)*(.45+r.random()*.75);L2=W*(.27-.13*f)*(.75+.6*r.random());P2=grow(P[k],un(np.array([math.cos(b_),math.sin(b_),.30+r.random()*.55])),L2,q*.24*(1.2-f*.65),q*.035,1,.45,.35);m=len(P2);nt=int(3+L2*2.7)
            for t in range(nt):
                g=.12+.88*(t+r.random())/nt;k2=min(m-2,int(g*(m-1)));c=b_+(1 if t%2 else -1)*(.4+r.random()*.9);L3=(.60+.75*r.random())*(1.2-.4*g);P3=grow(P2[k2],un(np.array([math.cos(c),math.sin(c),.25+r.random()*.5])),L3,.011,.004,2,.30,.45);tw+=[(x,.5) for x in P3[1:]]
            tw+=[(x,.25) for x in P2[2:]]
        tw+=[(x,.12) for x in P[int(n*.45):]]
    if low:tw=[t for t in tw if t[0][2]>low]
    X=np.array([t[0] for t in tw]);pr=np.array([t[1] for t in tw]);pr/=pr.sum();n=cards;S=X[r.choice(len(X),n,p=pr)]+r.normal(size=(n,3))*np.array([.13,.13,.10])
    # big clusters first in the list, spread evenly: a level draws the first so many and makes them larger
    c=S.mean(0);rr=np.abs(S-c).max(0)*np.array([1,1,1]);e=np.linalg.norm((S-c)/rr,axis=1);inn=np.clip(e,0,1)
    # light: outer and upper clusters are bright, the heart of the crown is shaded (density of neighbours above and outside)
    from scipy.spatial import cKDTree
    K=cKDTree(S);den=np.array([len(q) for q in K.query_ball_point(S+np.array([0,0,.55]),.62)],float);den/=np.percentile(den,92);lit=np.clip(1.05-.62*np.clip(den,0,1.2),.25,1)*(.72+.28*inn)
    order=[];left=np.ones(n,bool)   # farthest-point like order through a coarse grid
    for g in(1.15,.62,.34,.0):
        idx=np.where(left)[0];idx=idx[r.permutation(len(idx))]
        if g:
            seen=set();pick=[]
            for i in idx:
                k=tuple((S[i]//g).astype(int))
                if k in seen:continue
                seen.add(k);pick.append(i)
        else:pick=list(idx)
        order+=pick;left[pick]=False
    o=np.array(order);A=np.c_[.36+.20*r.random(n),r.choice(4,n,p=[.34,.30,.24,.12]),r.random(n),lit][np.arange(n)];S=S[o];A[:,3]=lit[o]
    wood=[]
    for lv,(sides,skip,mx) in enumerate([([11,6,3],1,2),([7,4,0],2,1),([5,3,0],4,1)]):
        V=[];N=[];U=[];I=[]
        for P,R,lev in tubes:
            if lev>mx or not sides[min(lev,2)] or(lv==1 and lev==2 and r.random()<.55):continue
            s=sides[min(lev,2)];ix=list(range(0,len(P),(2 if lev and lv==0 else skip) if lev or lv==2 else 1));
            if ix[-1]!=len(P)-1:ix.append(len(P)-1)
            if low and lev and P[:,2].min()<low-.6:continue
            base=len(V);l=0;last=None;ph=r.random()*6
            u=None
            for k in ix:
                d=un(P[min(k+1,len(P)-1)]-P[max(k-1,0)]);u=un(np.cross(d,[.3,.9,.1]) if u is None else u-d*(u@d));v=np.cross(d,u)
                if last is not None:l+=np.linalg.norm(P[k]-last)
                last=P[k];flare=1
                for j in range(s+1):
                    a=2*math.pi*j/s;nn=u*math.cos(a)+v*math.sin(a);kn=(1+.09*math.sin(3*a+ph+k*.5)+.05*math.sin(5*a+ph*2-k*.8)) if lev==0 and s>8 else 1
                    if len(P)==4 and k==0:kn*=1+.25*max(0,math.sin(5*a+ph))
                    V.append(P[k]+nn*R[k]*kn);N.append(nn);U.append((j/s*max(1,round(R[0]*2*math.pi/.45)),l/.9))
            m=len(ix)
            for k in range(m-1):
                for j in range(s):a=base+k*(s+1)+j;I+=[a,a+1,a+s+1,a+1,a+s+2,a+s+1]
        wood.append((np.array(V,'f4'),np.array(N,'f4'),np.array(U,'f4'),np.array(I,'u4')))
    print('tree',seed,'cards',n,'x',S[:,0].min().round(1),S[:,0].max().round(1),'y',S[:,1].min().round(1),S[:,1].max().round(1),'z',np.percentile(S[:,2],1).round(1),S[:,2].max().round(1),'wood tris',[len(w[3])//3 for w in wood],flush=True)
    return wood,S,A
T=[tree(3,8.6,12.4,1.0,1.75,6,6800),tree(8,8.2,12.0,.85,1.55,6,6400),tree(21,8.8,11.0,.25,1.95,6,6000),tree(34,6.4,7.8,.45,1.6,5,3600),tree(57,9.8,10.6,.55,3.0,6,5600,4.4)] # the last one is a street tree, pruned clear of the traffic
B=b'';bv=[];ac=[];ms=[];nd=[]
def put(a,ty,ct,tgt=None,mm=False):
    global B
    while len(B)%4:B+=b'\0'
    bv.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,**({'target':tgt} if tgt else {})));B+=a.tobytes();d=dict(bufferView=len(bv)-1,componentType=ct,count=len(a),type=ty)
    if mm:d['min']=[float(x) for x in a.min(0)];d['max']=[float(x) for x in a.max(0)]
    ac.append(d);return len(ac)-1
yup=lambda a:np.c_[a[:,0],a[:,2],-a[:,1]].astype('f4')
for k,(wood,S,A) in enumerate(T):
    for l,(V,N,U,I) in enumerate(wood):ms.append(dict(name=f'w{k}{l}',primitives=[dict(attributes=dict(POSITION=put(yup(V),'VEC3',5126,34962,True),NORMAL=put(yup(N),'VEC3',5126,34962),TEXCOORD_0=put(U,'VEC2',5126,34962)),indices=put(I,'SCALAR',5125,34963))]));nd.append(dict(name=f'w{k}{l}',mesh=len(ms)-1))
    ms.append(dict(name=f'c{k}',primitives=[dict(mode=0,attributes=dict(POSITION=put(yup(S),'VEC3',5126,34962,True),_A=put(A.astype('f4'),'VEC4',5126,34962)))]));nd.append(dict(name=f'c{k}',mesh=len(ms)-1))
while len(B)%4:B+=b'\0'
J=json.dumps(dict(asset=dict(version='2.0',generator='saku_tree.py'),scene=0,scenes=[dict(nodes=list(range(len(nd))))],nodes=nd,meshes=ms,accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(B))])).encode()
J+=b' '*(-len(J)%4);open('/home/user/game/car9a/a/saku_tree.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x4E4942)+B);print('bytes',28+len(J)+len(B))
