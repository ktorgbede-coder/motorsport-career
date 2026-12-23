# Ground and rock pictures of Sorrel Flats: photo scans from Poly Haven (CC0), made even in brightness over large distances and graded to one red-brown soil.
# Fetch first (2k, into /home/user/src/ph/2k): red_mud_stones, dry_ground_rocks, dry_ground_01, aerial_ground_rock, cliff_side, rock_face_03. python3 desert_ground.py
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
S='/home/user/src/ph/2k/';OUT='../site/a/desert_'
def grade(src,dst,target,size,flat=.7,keep=.45,gain=1.,q=84):
    a=np.asarray(Image.open(S+src+'_c.jpg').convert('RGB').resize((size,size),Image.LANCZOS)).astype(float)/255;a=a**2.2
    lo=np.stack([gf(a[...,i],size/9,mode='wrap') for i in range(3)],-1);a=a/(lo/lo.mean((0,1)))**flat;m=a.mean((0,1));r=a/m;l=(a.mean(-1)/m.mean())[...,None]
    c=(r*keep+l*(1-keep));c=1+(c-1)*gain;o=np.clip(np.array(target)*np.clip(c,.03,1.75),0,1);Image.fromarray((o**(1/2.2)*255+.5).astype('u1')).save(OUT+dst+'.jpg',quality=q);print(dst,o.mean((0,1)).round(3))
T=np.array([.300,.142,.074])
grade('red_mud_stones','gr_c',T,1024,.8,.7)
grade('dry_ground_rocks','rk_c',T*[1.06,1.12,1.18],2048,.75,.35,.95,82)
grade('dry_ground_01','crk_c',T*[1.22,1.38,1.60],1536,.7,.3)
grade('aerial_ground_rock','aer_c',T*[1.05,1.10,1.15],1536,.45,.35)
grade('cliff_side','clf_c',[.42,.42,.42],1024,.6,.12)
grade('rock_face_03','rfc_c',[.42,.42,.42],1024,.75,.12)
Image.open(S+'red_mud_stones_n.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS).save(OUT+'gr_n.jpg',quality=86)
