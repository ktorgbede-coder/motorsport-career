import numpy as np
from PIL import Image,ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
rg=np.random.default_rng(3);N=512
def val(c):
    g=rg.normal(size=(c,c));x=np.arange(N)*c/N;i=x.astype(int);f=x-i;f=f*f*f*(f*(f*6-15)+10);j=(i+1)%c
    a=g[np.ix_(i,i)];b=g[np.ix_(i,j)];d=g[np.ix_(j,i)];e=g[np.ix_(j,j)];fx=f[None];fy=f[:,None]
    return (a*(1-fx)+b*fx)*(1-fy)+(d*(1-fx)+e*fx)*fy
def fbm(c,o,p=.55):
    s=0;k=1
    for _ in range(o):
        if c>N:break
        s=s+val(c)*k;c*=2;k*=p
    return s/s.std()
im=np.stack([fbm(4,7),fbm(8,6),fbm(32,4,.75)],-1);Image.fromarray(np.clip(128+im*52,0,255).astype('u1')).save('nz.png')
# pea gravel
M=1024;n=5200;p=rg.random((n,2))*M
for _ in range(6): # relax a little
    T=cKDTree(p,boxsize=M);d,i=T.query(p,k=2);v=(p-p[i[:,1]]+M/2)%M-M/2;p=(p+v*np.clip((13-d[:,1:2])/13,0,1)*.5)%M
T=cKDTree(p,boxsize=M);yy,xx=np.mgrid[0:M,0:M];q=np.stack([xx,yy],-1).reshape(-1,2)+.0
q=(q+np.stack([gaussian_filter(rg.normal(size=(M,M)),3,mode='wrap')*9]*2,-1).reshape(-1,2))%M
d,i=T.query(q,k=2);e=(d[:,1]-d[:,0]).reshape(M,M);c=i[:,0].reshape(M,M)
r=np.clip(e/11,0,1);ht=np.sqrt(1-(1-r)**2)*(.6+.5*rg.random(n)[c]);ht=gaussian_filter(ht,1.0,mode='wrap')
gx=(np.roll(ht,-1,1)-np.roll(ht,1,1))*4.5;gy=(np.roll(ht,-1,0)-np.roll(ht,1,0))*4.5;l=np.sqrt(gx**2+gy**2+1)
Image.fromarray(((np.stack([-gx/l,gy/l,1/l],-1)*.5+.5)*255).astype('u1')).resize((512,512)).save('grv_n.jpg',quality=86)
pal=np.array([[168,156,138],[190,182,168],[142,132,118],[176,158,130],[128,122,116],[205,198,188],[150,128,104]])
col=pal[rg.integers(0,7,n)]*(.8+.35*rg.random((n,1)));C=col[c]*(.34+.66*np.clip(ht*1.15,0,1))[...,None]*(1+.05*rg.normal(size=(M,M,1)))
Image.fromarray(np.clip(C,0,255).astype('u1')).save('grv_c.jpg',quality=84);print('grv',C.mean((0,1)))
Image.open('/home/user/src/polyhaven-textures-asphalt-and-bitumen/aerial_asphalt_01/1k/aerial_asphalt_01_diff_1k.jpg').save('asp2_c.jpg',quality=86)
