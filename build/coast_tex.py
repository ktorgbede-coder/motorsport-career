# Tiling pictures of the coast venue, all computed: water (slopes in r g, height in b), foam (r lace, g patches, b bubbles), beach sand, ochre cliff rock, dry coastal turf.   python3 coast_tex.py
import numpy as np,os
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
O='/home/user/game/site/a/coast_';r=np.random.default_rng(5);sv=lambda a,n,q,s=None:(lambda i:(i.resize((s,s),Image.LANCZOS) if s else i).save(O+n,quality=q,subsampling=0 if 'wat' in n else 2))(Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')))
def spec(N,f):
    k=np.fft.fftfreq(N)*N;KY,KX=np.meshgrid(k,k,indexing='ij');K=np.hypot(KX,KY);K[0,0]=1;a=f(KX,KY,K);a[0,0]=0;h=np.fft.ifft2(np.fft.fft2(r.normal(size=(N,N)))*a).real;return h/h.std()
g=lambda N,s:(lambda x:x/x.std())(gaussian_filter(r.normal(size=(N,N)),s,mode='wrap'))
# ---- water: a wind sea with its waves mostly across the picture, small ones in all directions
N=1024;w=lambda X,Y,K:K**-2.05*np.exp(-(3.6/K)**2)*np.where(K<150,1,np.exp(-(K-150)/60))*((X/K)**4*(1-np.clip(K/90,0,.75))+.16+.22*np.clip(K/90,0,1))
h=spec(N,w);y,x=np.mgrid[0:N,0:N].astype(float)
# sharpen crests: move the surface sideways towards them
from scipy.ndimage import map_coordinates
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2;sm=lambda a:gaussian_filter(a,2,mode='wrap');h=map_coordinates(h,[y-sm(gy)*42,x-sm(gx)*42],order=1,mode='wrap');h/=h.std()
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2;s=np.hypot(gx,gy).std()*1.6;print('slope scale',s*N,'rms',gx.std()/s/6,gy.std()/s/6);sv(np.stack([.5+gx/s/6,.5+gy/s/6,.5+h/6.5],-1),'wat.jpg',90)
# ---- foam
N=512
def cells(n,warp,j=0):
    p=r.random((n,2))*N;q=np.stack([y[:N,:N]+g(N,9)*warp,x[:N,:N]+g(N,9)*warp],-1).reshape(-1,2)%N;d,_=cKDTree(p,boxsize=N).query(q,k=2);return ((d[:,1]-d[:,0])/np.sqrt(N*N/n)).reshape(N,N)
lace=np.maximum(1-cells(120,5)*3.6,.85*(1-cells(520,3)*3.0));lace=np.clip(lace+.16*g(N,2.2)+.12*g(N,7),0,1);patch=.5+.17*(g(N,26)+.7*g(N,12)+.4*g(N,5));bub=np.clip(.55+.16*g(N,1.1)+.12*g(N,2.6)-.3*(cells(4200,1)<.10),0,1);sv(np.stack([lace,patch,bub],-1),'foam.jpg',88)
# ---- sand: fine grain, soft wind ripples, bits of shell and stone
N=1024;fine=g(N,.7);m=g(N,3);l=g(N,38);l2=g(N,90);warp=g(N,30)*9+g(N,70)*16;rp=np.sin((y+warp)*2*np.pi*22/N);rp=(np.where(rp>0,rp**1,rp*.6))*np.clip(.5+.5*g(N,60),0,1);a=np.array([.86,.76,.58])*(1+.055*fine+.035*m+.05*l+.045*l2+.055*rp)[...,None];a*=(1+np.array([.02,0,-.03])*l[...,None])
for n,c in((260,(.93,.90,.84)),(420,(.42,.34,.26)),(160,(.62,.45,.33))):
    for _ in range(n):
        cx,cy=r.random(2)*N;R=.8+r.random()**3*4;t=r.random()*3.14;e=.45+.5*r.random();j=np.arange(-8,9);X,Y=np.meshgrid(j,j);u=X*np.cos(t)+Y*np.sin(t);v=-X*np.sin(t)+Y*np.cos(t);k=np.clip((R-np.hypot(u,v/e))*1.2,0,1)[...,None]*.8;ix=np.ix_((int(cy)+j)%N,(int(cx)+j)%N);sh=np.clip((R-np.hypot(u-1.2,(v-1)/e))*1,0,1)[...,None]*.35;a[ix]=a[ix]*(1-sh);a[ix]=a[ix]*(1-k)+np.array(c)*k*(.85+.3*r.random())
sv(a,'sand.jpg',84)
# ---- cliff: u along the shore, v height (12 m a picture): layers of ochre, rust and cream, runnels, small holes
yy=y/N;wv=g(N,(16,120))*.010+g(N,(6,40))*.004;t=(yy+wv)%1;K=64;lev=r.random(K);st=np.interp(t*K,np.arange(K+1),np.r_[lev,lev[0]]);K2=17;l2=r.random(K2);s2=np.interp(t*K2,np.arange(K2+1),np.r_[l2,l2[0]]);sel=np.clip(st*.45+s2*.75,0,1)[...,None]
pal=np.array([[.44,.235,.11],[.62,.36,.17],[.74,.50,.26],[.80,.62,.38],[.86,.74,.53]]);q=np.clip(sel*4,0,3.999);i=q.astype(int)[...,0];c=pal[i]*(1-(q-i[...,None]))+pal[np.minimum(i+1,4)]*(q-i[...,None])
run=g(N,(46,2.4));run2=g(N,(90,7));ht=.5+.16*g(N,(1.6,5))+.13*g(N,(5,9))+.10*run+.20*(st-.5);shade=(ht-np.roll(gaussian_filter(ht,2.2,mode='wrap'),-3,0))*1.5;hole=np.clip(g(N,(4,8))-1.7,0,1)*(lev[(t*K).astype(int)%K]>.45)
c*=(1+shade+.05*g(N,.9)-.10*np.clip(run2,0,3))[...,None];c*=(1-.75*np.clip(hole*2,0,1))[...,None];sv(c,'rock.jpg',82)
# ---- dry coastal turf seen from standing height: bleached blades over sandy soil with a few green rosettes
N=1024;S=2;a=np.ones((N*S,N*S,3),'f4');b=gaussian_filter(r.normal(size=(N*S,N*S)),6,mode='wrap');b/=b.std();b2=gaussian_filter(r.normal(size=(N*S,N*S)),70,mode='wrap');b2/=b2.std();a*=np.array([.36,.29,.18]);a*=(1+.12*b)[...,None]
from PIL import ImageDraw
im=Image.fromarray((np.clip(a,0,1)*255).astype('u1'));D=ImageDraw.Draw(im);M=N*S;n=70000;px=r.random((n,2))*M;an=r.random(n)*6.283;ln=(16+r.random(n)**2*62)*S*.6
grn=np.clip(b2[(px[:,1]).astype(int),(px[:,0]).astype(int)]*.22+.30,.05,.75)
for i in range(n):
    k=.35+.75*i/n;t=r.random()<grn[i];q=r.random();C=np.array([.35,.40,.17])*(1-q)+np.array([.48,.50,.24])*q if t else np.array([.62,.52,.32])*(1-q)+np.array([.86,.77,.54])*q;C=tuple(int(v*255*k*(.8+.35*r.random())) for v in C);X,Y=px[i];cv=(r.random()-.5)*.9;P=[(X,Y)]
    for j in range(3):P.append((P[-1][0]+np.cos(an[i]+cv*j)*ln[i]/3,P[-1][1]+np.sin(an[i]+cv*j)*ln[i]/3))
    for ox in((0,) if 90<X<M-90 else (0,M if X<M/2 else -M)):
        for oy in((0,) if 90<Y<M-90 else (0,M if Y<M/2 else -M)):D.line([(p+ox,q_+oy) for p,q_ in P],fill=C,width=3 if q>.6 else 2)
im=im.resize((N,N),Image.LANCZOS);im.save(O+'turf.jpg',quality=80)
print({f:os.path.getsize(O+f) for f in('wat.jpg','foam.jpg','sand.jpg','rock.jpg','turf.jpg')})
