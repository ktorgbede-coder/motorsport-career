# Mesas and buttes of Sorrel Flats, made from nothing but noise: each is a wall unrolled round its outline (u) and up its profile (v),
# with talus, ledges, jointed cliff and cap rock. Writes desert_mesa.bin/.json-in-header, desert_mesa_c.jpg, desert_mesa_n.jpg (normals in world axes, y up), desert_mesa_s.jpg (r sun by day, g evening sun, b sky).
# python3 desert_mesa.py [scale 1 = full]
import numpy as np,struct,json,sys
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates,uniform_filter1d
from scipy.spatial import cKDTree
K=float(sys.argv[1]) if len(sys.argv)>1 else 1
OUT='../site/a/';W,H=int(4096*K),int(1024*K);rg=np.random.default_rng(11)
SUN=np.radians((.6-.5)*360)
def val(cu,cv,sm=True):
    cu=max(3,int(cu));cv=max(1,int(cv));g=rg.normal(size=(cv+2,cu));x=np.arange(W)*cu/W;i=x.astype(int);f=x-i;y=np.arange(H)*cv/H;j=y.astype(int);e=y-j
    s=lambda t:t*t*t*(t*(t*6-15)+10)
    f=s(f)[None];e=s(e)[:,None];i2=(i+1)%cu
    return ((g[j][:,i]*(1-f)+g[j][:,i2]*f)*(1-e)+(g[j+1][:,i]*(1-f)+g[j+1][:,i2]*f)*e).astype('f4')
def fbm(cu,cv,o,p=.5):
    s=0;k=1;n=0
    for _ in range(o):
        if cu>W/2 or cv>H/2:break
        s=s+val(cu,cv)*k;n+=k*k;cu*=2;cv*=2;k*=p
    return s/np.sqrt(n)*1.6
def ring(c,o,p=.5): # noise along the outline only
    s=0;k=1;n=0
    for _ in range(o):
        g=rg.normal(size=c);x=np.arange(W)*c/W;i=x.astype(int);f=x-i;f=f*f*(3-2*f);s=s+(g[i]*(1-f)+g[(i+1)%c]*f)*k;n+=k*k;c*=2;k*=p
    return s/np.sqrt(n)*1.6
def cells(n,asp,seedv,jit=1.0,warp=None): # tall Voronoi plates: random value of the plate and distance to the crack, n plates round
    U=W/H*1.0;pts=rg.random((int(n*n*asp**-1/ (W/H)*1.0)+4,2));pts[:,1]=pts[:,1]*1.2-.1
    P=np.vstack([pts+[k,0] for k in(-1,0,1)]);id_=np.tile(np.arange(len(pts)),3);sc=np.array([n,n/asp/(W/H)])
    T=cKDTree(P*sc);x,y=np.meshgrid((np.arange(W)+.5)/W,(np.arange(H)+.5)/H)
    if warp is not None:x=x+warp/n
    d,i=T.query(np.stack([x,y],-1).reshape(-1,2)*sc,k=2,workers=2);r=rg.random(len(pts))
    return r[id_[i[:,0]]].reshape(H,W).astype('f4'),(d[:,1]-d[:,0]).reshape(H,W).astype('f4')
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lin(c):c=np.array(c)/255.;return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
u=np.arange(W)/W*2*np.pi;v=(np.arange(H)+.5)/H
# profile in v: slope 0..VS, cliff VS..VC, cap ledges VC..VT, top VT..1
VS,VC,VT=.44,.83,.95
def mesa(rx,rz,h,hs,hc,lobes,rough,sh):
    # rx,rz half axes of the cliff top, h total height, hs slope part, hc cliff part of the height, lobes strength of the bays
    base=ring(3,2)*.10*lobes+ring(7,3)*.10*lobes-np.abs(ring(6,3))*.22*lobes+ring(24,3)*.035*rough;r0=1+base-np.clip(base,None,0)*.2
    se=(np.abs(np.cos(u))**sh+np.abs(np.sin(u))**sh)**(-1/sh);cx,cz=np.cos(u)*se*rx,np.sin(u)*se*rz
    outl=np.stack([cx*r0,cz*r0],-1);per=np.hypot(*(np.roll(outl,-1,0)-outl).T).sum();s=np.arange(W)/W*per
    t=np.roll(outl,-1,0)-np.roll(outl,1,0);k=max(3,W//300);t=np.stack([uniform_filter1d(t[:,i],k,mode='wrap') for i in(0,1)],-1);t/=np.hypot(*t.T)[:,None];nrm=np.stack([t[:,1],-t[:,0]],-1)   # outward
    V=v[:,None]*np.ones((1,W));hs_u=h*hs*(1+.16*ring(9,3));hc_u=h*(hs+hc)*(1+.012*ring(20,2))
    a=np.clip(V/VS,0,1);b=np.clip((V-VS)/(VC-VS),0,1);c=np.clip((V-VC)/(VT-VC),0,1);d=np.clip((V-VT)/(1-VT),0,1)
    y=hs_u*(.12*a+.88*a**1.45)+(hc_u-hs_u)*b+(h-hc_u)*c;y0=y.copy()
    run=h*hs/np.tan(np.radians(31));out=run*(1-a)**1.12-2.2*b-(h*(1-hs-hc))*1.15*c
    # ---- cliff: joints, slabs that broke away, bedding
    wa=val(per/30,3)*.10+val(per/12,9)*.05;n1=per/26;r1,e1=cells(n1,4.6,0,warp=wa);r2,e2=cells(per/9.5,3.4,0,warp=wa);r3,e3=cells(per/4.2,1.5,0,warp=wa)
    cl=ss(V,VS-.01,VS+.02)*(1-ss(V,VC-.005,VC+.01))
    dsp=((r1**1.6)*-6.5-(r2**2)*2.6-r3*.7-(1-ss(e1,.0,.07))*3.4-(1-ss(e2,0,.08))*1.5-(1-ss(e3,0,.1))*.35+fbm(per/60,8,3)*1.3)*rough
    prof=np.random.default_rng(5).normal(size=900);prof=gaussian_filter(prof,1.0)*1.0+gaussian_filter(np.random.default_rng(6).normal(size=900),5)*2.2
    bed=np.interp((y0+val(12,3)*1.2)/h*880,np.arange(900),prof)
    dsp=dsp*cl+bed*.20*cl
    under=ss(V,VS,VS+.03)*(1-ss(V,VS+.03,VS+.13));dsp-=under*np.clip(fbm(per/40,2,3)+.2,0,2)*2.2      # hollows at the foot
    # ---- cap: thin ledges
    st=np.interp((y0-h*(hs+hc)*.99)/(h*(1-hs-hc)),[0,.12,.2,.38,.42,.6,.68,.9,1],[1.6,1.8,-.6,-.2,1.5,1.2,-1,-.4,.8]);cm=ss(V,VC,VC+.01)*(1-ss(V,VT-.004,VT+.01));dsp+=cm*(st*h/110+fbm(per/7,14,3)*1.0-(1-ss(e2,0,.1))*1.4)
    # ---- slope: gullies, ledges that stick out of the rubble, blocks
    sl=1-ss(V,VS-.02,VS+.015);gx=(np.arange(W)/W+.002*(ring(30,2))[None]*(1-a))[...]
    def gul(n,am):
        g=np.abs(sum(np.interp((gx*c0)%1,np.arange(257)/256,(lambda q:np.r_[q,q[0]])(gaussian_filter(rg.normal(size=256),256/n0,mode='wrap')*np.sqrt(256/n0)*1.9))*w0 for c0,n0,w0 in((1,n,1),(1,n*2.3,.45))))
        return np.clip(1-g*1.5,0,1)**2*am
    gu=(gul(per/34,5.)+gul(per/13,2.2))*np.sin(np.pi*np.clip(a*.93+.05,0,1))**.7*np.clip(1.5-V/VS*.7,0,1);dsp-=gu*sl
    led=0;lm=0
    for q,(f,am) in enumerate([(.30,2.4),(.48,3.2),(.60,2.2),(.74,3.4),(.86,2.4)]):
        yy=y0/hs_u-f-.012*val(16,1);w=.05;m=ss(fbm(per/46,3,3)-gu*.22+ .15,-.1,.5);step=np.where(yy<0,ss(yy,-.012,0),1-ss(yy,0,w));led=led+step*am*m;lm=np.maximum(lm,m*np.exp(-(yy/.018)**2)*(yy<.004))
    dsp+=led*sl*ss(V,.05,.12)
    rb,eb=cells(per/3.6,.9,0);big=np.where(rb>.93,np.clip(eb*3,0,1)**.6,0);dsp+=sl*(1-np.clip(led/3,0,1))*(big*1.6+fbm(per/9,40,3)*.42)*ss(V,0,.05)
    # ---- to space
    slope_n=np.radians(31);nh=np.where(V<VS,np.sin(slope_n)*(1-sl)+sl*.62,1.)*(1-d);nv=sl*.75+d
    o=out+dsp*nh;y=y+dsp*nv*(V<VS)+0
    # the further down the slope, the smoother the plan: talus fills the bays instead of folding over in them
    X=0;Z=0;W0=0
    for sg,at in((0,1.),(.012,.8),(.03,.5),(.06,.15)):
        o2=outl if sg==0 else gaussian_filter(outl,[sg*W,0],mode='wrap');tt=np.roll(o2,-1,0)-np.roll(o2,1,0);tt/=np.hypot(*tt.T)[:,None]+1e-9
        if sg==0:n2=nrm
        else:n2=np.stack([tt[:,1],-tt[:,0]],-1)
        ww=np.exp(-((np.where(V<VS,a,1.)-at)/.2)**2);grow=run*(1-at)*0
        X=X+ww*(o2[None,:,0]+n2[None,:,0]*o);Z=Z+ww*(o2[None,:,1]+n2[None,:,1]*o);W0=W0+ww
    X=X/W0;Z=Z/W0;X=X*(1-d*.93);Z=Z*(1-d*.93)
    # pull the inside of tight bays apart is not needed at this distance; the foot melts into the plain
    y=y-3.5*(1-ss(V,0,.035));Pn=np.stack([X,y,Z],-1).astype('f4')
    du=(np.roll(Pn,-1,1)-np.roll(Pn,1,1));dv=np.gradient(Pn,axis=0);N=np.cross(du,dv);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
    if (N[H//2]*np.stack([nrm[:,0],0*nrm[:,0],nrm[:,1]],-1)).sum(-1).mean()<0:N=-N
    N=np.where((N[...,1:2]<0)&(V[...,None]<VS*.97),-N,N);N[V>VT+.012]=[0,1,0];N[~np.isfinite(N).all(-1)]=[0,1,0]
    # ---- light: sky seen, from relief at several sizes
    D=dsp+0;occ=0
    for sg,kk in((2,.5),(6,.32),(16,.2),(44,.10)):g=gaussian_filter(D,sg*K,mode=['nearest','wrap']);occ=occ+np.clip(g-D,0,None)*kk
    sky=np.exp(-occ*.75)*np.clip(.62+.38*N[...,1],.3,1);sky*=1-.35*ss(V,VS-.10,VS)*(1-ss(V,VS,VS+.06))
    # sun: march through a height map of the thing itself
    M=900;ext=max(np.abs(X).max(),np.abs(Z).max())*1.02;hm=np.full((M,M),-9.);ix=((X/ext*.5+.5)*(M-1)).astype(int);iz=((Z/ext*.5+.5)*(M-1)).astype(int);np.maximum.at(hm,(iz.ravel(),ix.ravel()),y.ravel())
    from scipy.ndimage import binary_fill_holes,grey_closing
    hm=np.maximum(hm,grey_closing(hm,5));ins=binary_fill_holes(hm>h*.9);hm[ins]=np.maximum(hm[ins],h*.97)
    vis=[];sub=2
    for el in(56,9):
        e=np.radians(el);dx,dz=np.cos(SUN),np.sin(SUN);px=X[::sub,::sub]+N[::sub,::sub,0]*3;pz=Z[::sub,::sub]+N[::sub,::sub,2]*3;py=y[::sub,::sub]+N[::sub,::sub,1]*1.5;lim=np.full(px.shape,9.,'f4')
        for q in range(1,70):
            t=2.2*q*(1+q*.035);sx=((px+dx*t)/ext*.5+.5)*(M-1);sz=((pz+dz*t)/ext*.5+.5)*(M-1);hh=map_coordinates(hm,[sz,sx],order=1,mode='constant',cval=-9);lim=np.minimum(lim,(py+np.tan(e)*t-hh)/(1+t*.035))
        vis.append(np.asarray(Image.fromarray(ss(lim,*((-1.,1.) if el>20 else (-4.5,3.5))).astype('f4')).resize((W,H),Image.BILINEAR)))
    # ---- colour, linear
    red=lin([190,104,66]);yl=(y0+val(9,2)*1.6+val(60,8)*.5)/h
    r5=np.random.default_rng(21);bk=np.sort(r5.random(64));bc=r5.normal(size=65);fine=gaussian_filter(r5.normal(size=1400),1.1)*1.7
    tone=bc[np.searchsorted(bk,np.clip(yl,0,1))]*.10+np.interp(np.clip(yl,0,1)*1390,np.arange(1400),fine)*.055;tone=gaussian_filter(tone,[1.2*K,2*K])
    hue=bc[(np.searchsorted(bk,np.clip(yl,0,1))*7)%65]
    C=red[None,None]*(1+tone[...,None]);C=C*(1+np.stack([hue*.03,hue*.09,hue*.13],-1))
    C=C*(1+(r1-.5)[...,None]*.20*cl[...,None])*(1+(r2-.5)[...,None]*.16*cl[...,None])
    streak=np.clip(fbm(per/7,2.5,4,.6)*.75+fbm(per/2.6,3,2)*.3-.10,0,1.5)*cl*(.35+.65*ss(b,.1,.95));C=C*(1-np.clip(streak,0,1)[...,None]*np.array([.50,.48,.44]))      # desert varnish
    wash=np.clip(fbm(per/10,2,3)-.75,0,1)*cl;C=C*(1+wash[...,None]*np.array([.45,.6,.75]))
    fresh=(r2>.86)*cl*ss(e2,0,.1);C=C*(1+fresh[...,None]*np.array([.16,.14,.10]))
    capc=lin([128,74,54]);bandw=np.exp(-((yl-(hs+hc)*1.03)/.008)**2);C=C*(1-cm[...,None])+cm[...,None]*(capc*(1+tone[...,None]*2.4))*(1+bandw[...,None]*.7)
    pal=lin([206,150,112]);sc=lin([158,80,54])*(1+tone[...,None]*1.7);sb=np.sin(yl*150+val(20,2)*.8)*.5+.5;sc=sc*(1+(sb[...,None]-.5)*np.array([.18,.22,.22]))
    rub=ss(fbm(per/22,9,4)+gu*.12+(1-a)*.9-.55,-.4,.5);sc=sc*(1-rub[...,None]*.62)+rub[...,None]*.62*lin([176,104,72]);sc=sc*(1-lm[...,None]*.45)+lm[...,None]*.45*pal
    blk=np.where(rb>.93,.85+(rb-.93)*6,1.)*(1+(rb-.5)*.22);sc=sc*blk[...,None]*(1+fbm(per/5,60,3)[...,None]*.10)
    shr=(val(per/2.3,H/7)>1.55)*(1-ss(a,.35,.9))*(val(per/40,5)>-.6);shr=gaussian_filter(shr.astype('f4'),.8*K);sc=sc*(1-shr[...,None]*.8)+shr[...,None]*.8*lin([92,92,62])
    toplain=1-ss(V,0,.10+.04*val(per/30,1));sc=sc*(1-toplain[...,None])+toplain[...,None]*lin([186,120,82])
    C=C*(1-sl[...,None])+sl[...,None]*sc;tp=ss(V,VT,VT+.02)[...,None];C=C*(1-tp)+tp*lin([170,112,78]);C=np.clip(C*(.55+.45*sky[...,None]),.004,.95)
    # ---- coarse mesh
    nu,ks=[int(q) for q in(192,0)];vs=np.r_[np.linspace(0,VS,9),np.linspace(VS+.012,VC,8),np.linspace(VC+.02,VT,4),.975,1];Pg=np.stack([gaussian_filter(Pn[...,i],[3*K,5*K],mode=['nearest','wrap']) for i in range(3)],-1);jj=np.clip((vs*H).astype(int),0,H-1);ii=(np.arange(nu)*W/nu).astype(int);G=Pg[jj][:,ii]
    G=np.concatenate([G,G[:,:1]],1);uu=np.r_[np.arange(nu)/nu,1.]
    return dict(P=G,uu=uu,vv=(jj+.5)/H,C=C,N=N,S=np.stack([vis[0],vis[1],sky],-1),h=h,per=per)
SET=[(150,95,122,.34,.55,1.0,1.0,2.6),(46,38,140,.36,.55,.8,1.0,2.4),(230,120,104,.38,.50,1.0,1.0,2.6),(30,64,100,.38,.53,.7,.8,2.2)]
tw,th=2048,512;AC=[];AN=[];AS=[];pos=[];uvs=[];idx=[];rng=[];b=0
for k,s in enumerate(SET):
    m=mesa(*s);print(k,'perimeter',round(m['per']),'reach',np.abs(m['P']).max((0,1)).round(),flush=True)
    rs=lambda a:np.stack([np.asarray(Image.fromarray(a[...,i].astype('f4')).resize((tw,th),Image.BOX if K>=.5 else Image.BICUBIC)) for i in range(3)],-1)
    AC.append(rs(m['C'])[::-1]);AN.append(rs(m['N'])[::-1]);AS.append(rs(m['S'])[::-1])
    g=m['P'];nv,nu=g.shape[:2];pos.append(g.reshape(-1,3));q=np.stack(np.meshgrid(m['uu'],1-(k+1-(.004+m['vv']*.992))/len(SET)),-1);uvs.append(q.reshape(-1,2));i0=len(idx)
    for j in range(nv-1):
        for i in range(nu-1):a=b+j*nu+i;idx+=[a,a+nu,a+1,a+1,a+nu,a+nu+1]
    rng.append([i0,len(idx),b,nv*nu,s[2]]);b+=nv*nu
C=np.vstack(AC);C=np.where(C<.0031308,C*12.92,1.055*C**(1/2.4)-.055);Image.fromarray((np.clip(C,0,1)*255+.5).astype('u1')).save(OUT+'desert_mesa_c.webp',quality=84)
N=np.vstack(AN);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-6;Image.fromarray((N*127.5+128).clip(0,255).astype('u1')).save(OUT+'desert_mesa_n.webp',quality=82)
Image.fromarray((np.clip(np.vstack(AS),0,1)*255).astype('u1')).resize((1024,1024),Image.LANCZOS).save(OUT+'desert_mesa_s.jpg',quality=86)
P=np.vstack(pos).astype('f4');Q=np.vstack(uvs).astype('f4')
# glb for the page
ix=np.array(idx,'u2');bl=[P.tobytes(),Q.tobytes(),ix.tobytes()];of=np.cumsum([0]+[len(x)+(-len(x))%4 for x in bl]);bn=b''.join(x+b'\0'*((-len(x))%4) for x in bl)
js=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='mesa',extras=dict(r=rng))],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,TEXCOORD_0=1),indices=2)])],accessors=[dict(bufferView=0,componentType=5126,count=len(P),type='VEC3',min=P.min(0).tolist(),max=P.max(0).tolist()),dict(bufferView=1,componentType=5126,count=len(Q),type='VEC2'),dict(bufferView=2,componentType=5123,count=len(ix),type='SCALAR')],bufferViews=[dict(buffer=0,byteOffset=int(of[i]),byteLength=len(bl[i])) for i in range(3)],buffers=[dict(byteLength=len(bn))])
j=json.dumps(js).encode();j+=b' '*((-len(j))%4);open(OUT+'desert_mesa.glb','wb').write(struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(bn))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bn),0x004E4942)+bn);print('verts',len(P),'tris',len(ix)//3)
