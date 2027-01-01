# the hair pictures: strands stay, painted light goes (big bright and dark patches read as a cloth cap). Reads the colour pictures of MakeHuman's CC0 hair, keeps the alpha of head.py's sheet
import numpy as np,sys,glob
from PIL import Image
from scipy.ndimage import gaussian_filter as G
I=Image.open('/home/user/game/test/people/out/human_hair.webp').convert('RGBA');a=np.asarray(I).astype('f4')/255;L=a[...,0].copy();A=a[...,3];N=768
for i,(k,keep,am) in enumerate((('short01',.10,.13),('short02',.10,.12),('short04',.10,.13),('afro01',.12,.16),('ponytail01',.10,.13),('braid01',.03,.12),('long01',.05,.12))):
    s=np.s_[i//3*N:i//3*N+N,i%3*N:i%3*N+N];p=[x for x in sorted(glob.glob(f'/home/user/mhpacks/x_makehuman_system_assets/hair/{k}/*.png')) if 'normal' not in x.lower()][0]
    src=np.asarray(Image.open(p).convert('RGBA').resize((N,N),Image.LANCZOS)).astype('f4')/255;l=np.log(src[...,:3].mean(-1).clip(0,1)+.02);m=(A[s]>.3).astype('f4')
    def blur(x,q):return G(x*m,q)/(G(m,q)+1e-3)
    lo=blur(l,9);d=l-lo;sd=np.sqrt(blur(d*d,14)+1e-4);mean=(lo*m).sum()/m.sum();d=np.tanh(d/np.maximum(sd,.04)*.7)/.7*am
    L[s]=np.where(m>0,.47+((lo-mean)*keep).clip(-.14,.12)+d,.47)
a[...,:3]=L[...,None];Image.fromarray((a.clip(0,1)*255).astype('u1')).save(sys.argv[1],quality=86,method=6)
