# ground and rock of Serra Alta from Poly Haven scans (CC0): pale dolomite, pasture with stones
from PIL import Image;import numpy as np
D='/home/user/src/ph/';O='/home/user/game/car8/a/'
def lin(p):return (np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255)**2.2
def out(a,f,q=88):Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype('u1')).save(O+f,quality=q);print(f,a.mean((0,1)).round(3))
def grade(a,mean,sat):
    l=a.mean(-1,keepdims=True);a=l+(a-l)*sat;return a*np.array(mean)/a.mean((0,1))
out(np.clip(grade(lin(D+'rock_face_03_c.jpg'),(.40,.385,.355),.35),0,.95),'serra_rk_c.jpg');Image.open(D+'rock_face_03_n.jpg').convert('RGB').save(O+'serra_rk_n.jpg',quality=88)
a=lin(D+'rocky_terrain_02_c.jpg');l=a.mean(-1,keepdims=True);a=l+(a-l)*.72;out(a*np.array([1.7,1.15,1.6]),'serra_me_c.jpg')
a=lin(D+'aerial_grass_rock_c.jpg');l=a.mean(-1,keepdims=True);a=l+(a-l)*.62;out(a*np.array([.62,.78,.95]),'serra_gr_c.jpg')
