# Ground and building pictures of Kingsmere from Poly Haven scans (CC0)
from PIL import Image;import numpy as np;from scipy.ndimage import gaussian_filter as gf
D='/home/user/src/kings/';O='/home/user/game/car8k/a/'
def lin(n,s=None):
    im=Image.open(D+n+'_c.jpg').convert('RGB');im=im if s is None else im.resize((s,s),Image.LANCZOS);return (np.asarray(im).astype('f4')/255)**2.2
lum=lambda a:a@np.array([.3,.6,.1],'f4')
def flat(l,g=260):return l/gf(l,g,mode='wrap')
# old concrete in three grey layers: aggregate and stains, cracks, grit with moss. Mean .5
r=flat(lum(lin('dirty_concrete',2048)),420);r=np.clip(.5*r**.9,0,1)
c=lum(lin('cracked_concrete',2048));b=c/gf(c,46,mode='wrap');g=np.clip((.92-b)*2.1,0,1);g=np.clip(g-.10,0,1)*1.1
s=flat(lum(lin('grass_path_2',2048)),200);s=np.clip(.5*s**.8,0,1)
o=np.stack([r,np.clip(g,0,1),s],-1);print(o.mean((0,1)),o.std((0,1)));Image.fromarray((o*255+.5).astype('u1')).save(O+'kings_con.jpg',quality=84,subsampling=0)
def col(n,f,size,sat,mean,fl=0):
    a=lin(n,size);l=lum(a)[...,None];a=l+(a-l)*sat
    if fl:a=a*(gf(l[...,0],fl,mode='wrap').mean()/gf(l[...,0],fl,mode='wrap'))[...,None]
    a=a*np.array(mean)/a.mean((0,1));Image.fromarray((np.clip(a,0,1)**(1/2.2)*255+.5).astype('u1')).save(O+f+'_c.jpg',quality=86)
    im=Image.open(D+n+'_n.jpg').convert('RGB').resize((size,size),Image.LANCZOS);im.save(O+f+'_n.jpg',quality=84)
col('red_bricks_04','kings_brk',1024,.62,(.235,.105,.065),120);col('asbestos_sheet_02','kings_cor',1024,.55,(.42,.41,.39),160);col('roof_slates_03','kings_sla',1024,.7,(.125,.125,.130),200)
