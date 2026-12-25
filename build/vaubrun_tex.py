# Surface pictures of the arena venue (Vaubrun) from Poly Haven scans (all CC0), 2 x 2 in one file: red clay field, pale limestone gravel | larch boards (upright), limestone wall. Means are brought to given values (linear) so that the shader can mix them.
# python3 vaubrun_tex.py <folder with <asset>_c.jpg> <folder for the result>
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D,O=sys.argv[1:3];im=Image.new('RGB',(2048,2048))
def flat(l,s,k):m=np.stack([gaussian_filter(l[...,i],s,mode='wrap') for i in range(3)],-1);return l*((l.mean((0,1))/m)**k)
for i,(src,mean,sat,s,k,con,rot) in enumerate((('red_mud_stones',(.235,.125,.068),.72,90,.8,1.1,0),('stadium_limestone_gravel_floor',(.47,.41,.31),.8,90,.8,1.3,0),('japanese_cedar_planks',(.34,.205,.115),.42,200,.5,.75,0),('white_sandstone_bricks',(.42,.36,.265),.9,110,.7,1.0,0))):
    l=np.asarray(Image.open(f'{D}/{src}_c.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(float)/255;l=flat(np.maximum(l,.004)**2.2,s,k);g=l.mean(-1,keepdims=True);l=np.maximum(g+(l-g)*sat,1e-5);l=(l/l.mean((0,1)))**con;l=l/l.mean((0,1))*np.array(mean)
    im.paste(Image.fromarray((np.clip(l,0,1)**(1/2.2)*255+.5).astype('u1')),(i%2*1024,i//2*1024))
im.save(O+'/arena_set_c.jpg',quality=84,subsampling=0)
