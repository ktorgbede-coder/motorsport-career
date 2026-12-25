# Ground and wall pictures of the volcano venue (Monte Sarra) from Poly Haven scans (all CC0), brought to a given mean colour (linear) so that the shader can mix them: basalt rubble, cinder and dry-stone walls are scans of pale rock taken down to the grey-black of young lava.
# python3 volcano_tex.py <folder with <asset>_c.jpg, <asset>_n.jpg> <folder for the results>
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D,O=sys.argv[1:3];O+='/volcano_'
def load(n,k='c',s=1024):
    p=f'{D}/{n}_{k}.jpg';p=p if os.path.exists(p) else f'/home/user/src/ph/{n}_{k}.jpg';return np.array(Image.open(p).convert('RGB').resize((s,s),Image.LANCZOS)).astype(float)/255
def flat(l,s,k):m=np.stack([gaussian_filter(l[...,i],s,mode='wrap') for i in range(3)],-1);return l*((l.mean((0,1))/m)**k)
def norm(src,mean,sat,s,k,con):
    l=flat(load(src)**2.2,s,k);g=l.mean(-1,keepdims=True);l=g+(l-g)*sat;l=np.maximum(l/l.mean((0,1)),1e-4)**con;return l/l.mean((0,1))*np.array(mean)
for src,out,mean,sat,s,k,con,q in(
 ('rocks_ground_09','clk',(.066,.060,.056),.35,110,.8,1.25,84),('rock_ground','cin',(.078,.069,.063),.5,110,.8,1.25,84),('aerial_rocks_04','flo',(.080,.074,.062),.32,150,.6,1.15,82),
 ('burned_ground_01','soi',(.105,.080,.060),.8,100,.8,1.05,82),('stone_wall_04','wal',(.105,.098,.090),.6,140,.6,1.25,84)):
    Image.fromarray((np.clip(norm(src,mean,sat,s,k,con),0,1)**(1/2.2)*255+.5).astype('u1')).save(O+out+'_c.jpg',quality=q)
n=(load('rock_ground','n')*2-1)*.9+(load('withered_grass','n')*2-1)*.5;n[...,2]=1;n/=np.linalg.norm(n,axis=-1,keepdims=True);Image.fromarray((n*127.5+128).clip(0,255).astype('u1')).save(O+'gr_n.jpg',quality=80)
Image.fromarray((load('stone_wall_04','n')*255).astype('u1')).save(O+'wal_n.jpg',quality=80)
# the four ground pictures travel in one file (2 x 2): rubble, cinder | lava with lichen, soil. Their single versions are kept in build/volcano_parts
def together(d,out):
    im=Image.new('RGB',(2048,2048))
    for i,k in enumerate(('clk','cin','flo','soi')):im.paste(Image.open(f'{d}/volcano_{k}_c.jpg').convert('RGB'),((i%2)*1024,(i//2)*1024))
    im.save(f'{out}/volcano_gnd_c.jpg',quality=88,subsampling=0)
if __name__=='__main__':together(OUT if 'OUT' in globals() else __import__('sys').argv[2],OUT if 'OUT' in globals() else __import__('sys').argv[2])
