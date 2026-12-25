# Pictures of the harbour venue (Port Halcyon) from Poly Haven scans (all CC0), brought to a mean of .5 (linear .18-.2) so that the shaders can tint them.
# python3 harbour_tex.py <folder with <asset>_c.jpg, <asset>_n.jpg> <folder for the results>
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D,O=sys.argv[1:3];O+='/harbour_'
def load(p,s=1024):return np.array(Image.open(p).convert('RGB').resize((s,s),Image.LANCZOS)).astype(float)/255
def flat(l,s,k):m=np.stack([gaussian_filter(l[...,i],s,mode='wrap') for i in range(3)],-1);return l*((l.mean((0,1))/m)**k)
def norm(p,sat,s,k,con,mean=(.21,.21,.21)):
    l=flat(load(p)**2.2,s,k);g=l.mean(-1,keepdims=True);l=g+(l-g)*sat;l=np.maximum(l/l.mean((0,1)),1e-4)**con;return l/l.mean((0,1))*np.array(mean)
def save(l,n,q):Image.fromarray((np.clip(l,0,1)**(1/2.2)*255+.5).astype('u1')).save(O+n+'_c.jpg',quality=q)
save(norm(D+'/asphalt_04_c.jpg',.5,160,.7,1.5),'gnd',82)
save(norm('/home/user/src/ph/concrete_layers_02_c.jpg',.6,200,.8,1.5,(.215,.21,.20)),'conc',82)
a=norm(D+'/container_side_c.jpg',.0,120,.7,1.4);b=norm(D+'/dirty_concrete_c.jpg',.8,200,.6,1.1)/.21
save(a*(.45+.55*np.clip(b,0,1.3)),'cont',82)
for s,o in(('container_side','cont'),('asphalt_04','gnd')):Image.fromarray((load(D+'/'+s+'_n.jpg')*255).astype('u1')).save(O+o+'_n.jpg',quality=80)
