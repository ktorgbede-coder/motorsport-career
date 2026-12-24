# Ground, cliff, plaster and roof pictures of the coast venue from Poly Haven scans (all CC0), brought to a given mean colour (linear) so the shader can mix them.
# python3 coast_scans.py <folder with <asset>/diffuse.jpg, nor_gl.jpg>
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D=sys.argv[1];O='/home/user/game/site/a/coast_'
def load(n,k='diffuse'):
    f=next(f'{D}/{n}/{x}.jpg' for x in(k,'diff','col_1','col_01','col1') if os.path.exists(f'{D}/{n}/{x}.jpg'));return np.array(Image.open(f).convert('RGB')).astype(float)/255
def flat(l,s,k):   # remove the large light and dark areas that show up as repetition from the air
    m=np.stack([gaussian_filter(l[...,i],s,mode='wrap') for i in range(3)],-1);return l*((l.mean((0,1))/m)**k)
for src,out,mean,sat,s,k,con,q in(
 ('withered_grass','dry',(.30,.225,.125),1.0,90,.7,1.05,84),('grass_ground','lawn',(.135,.128,.052),1.0,90,.6,1.15,84),('coast_land_rocks_01','scrub',(.155,.125,.075),.75,140,.5,1.0,84),('aerial_rocks_01','hill',(.17,.155,.085),.85,160,.5,1.0,85),
 ('coast_sand_02','sand',(.42,.335,.215),1.0,120,.8,1.0,82),('aerial_beach_02','beach',(.40,.32,.21),.6,150,.6,1.25,82),('damp_beach_sand','ripple',(.40,.325,.215),1.0,120,.7,1.4,80),
 ('cliff_side','rock',(.34,.225,.115),.72,170,.35,1.0,86),('clay_roof_tiles_02','roof',(.33,.135,.060),.85,150,.6,1.0,84),('white_rough_plaster','plas',(.62,.60,.55),.6,150,.5,.55,82),('rock_wall_10','wall',(.26,.20,.135),.7,150,.6,1.0,80)):
    l=load(src)**2.2;l=flat(l,s,k);m=l.mean((0,1));g=l.mean(-1,keepdims=True);l=g+(l-g)*sat;l=l/l.mean((0,1));l=np.maximum(l,1e-4)**con;l=l/l.mean((0,1))*np.array(mean);a=(np.clip(l,0,1)**(1/2.2)*255+.5).astype('u1');Image.fromarray(a).save(O+out+'_c.jpg',quality=q)
for src,out,q in(('withered_grass','gr',80),('cliff_side','rock',80)):Image.fromarray((load(src,'nor_gl')*255).astype('u1')).save(O+out+'_n.jpg',quality=q)
print({f:os.path.getsize('/home/user/game/site/a/'+f) for f in sorted(os.listdir('/home/user/game/site/a')) if f.startswith('coast_')})
