# Qasr Marin: two skies and the ground and wall pictures, all from Poly Haven (CC0): rogland_clear_night, qwantani_dusk_2_puresky; sandy_gravel_02, gravelly_sand, sand_03, rough_plaster_broken, rock_face_03, coral_gravel
import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter
src=open('sky.py').read().split("for src,dst")[0];exec(src)
D='/home/user/src/qasr/';O='/tmp/w/qa/';A='../car9/a/';import os;os.makedirs(O,exist_ok=True)
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));C=lambda *c:np.array(c,float)
H,W=1024,2048;el=(90-(np.arange(H)+.5)/H*180)[:,None]*np.ones((1,W));u=((np.arange(W)+.5)/W)[None,:]*np.ones((H,1));m3=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
def grad(st):
    e=np.clip(el,0,90);o=np.zeros((H,W,3));xs=[s[0] for s in st]
    for k in range(3):o[...,k]=np.exp(np.interp(e,xs,[np.log(s[1][k]) for s in st]))
    return o
# night: the photographed stars and the Milky Way above a clean gradient; the lights of the circuit and of a town on the coast (towards +x) tint the haze above the horizon
a=np.maximum(hdr(D+'hdr/rogland_clear_night.hdr'),1e-5);bg=np.stack([gaussian_filter(a[...,i],(26,40),mode=('nearest','wrap')) for i in range(3)],-1);L=a.mean(-1);star=np.clip(a-np.stack([gaussian_filter(a[...,i],2.2,mode=('nearest','wrap')) for i in range(3)],-1)*1.06,0,None)
way=np.clip(bg/np.median(bg[:330],axis=(0,1))-.93,0,1.2)
g=grad([(0,C(.105,.082,.066)),(3,C(.070,.060,.056)),(10,C(.028,.029,.036)),(30,C(.0088,.0112,.0185)),(90,C(.0042,.0060,.0118))]);az=np.abs((u-.5+.5)%1-.5)*360
g*=(1+1.5*np.exp(-(az/28)**2)*np.exp(-np.clip(el,0,90)/7))[...,None]
up=ss(el,30,44);n=g+(way*C(.0052,.0058,.0078)+np.minimum(star,6)*.050*C(.92,.98,1.1))*up[...,None]
rng=np.random.default_rng(8)
for _ in range(900):
    q=np.arcsin(rng.random())*57.3
    if 5<q<42:
        y=int((90-q)/180*H);x=int(rng.random()*W);n[y,x]+=C(.9,.95,1.05)*.22*rng.random()**6*ss(q,4,16)
floor=lambda a,c:m3(a,np.ones_like(a)*c,ss(-el,0,5))
n=floor(n,C(.030,.026,.021));wr(n.astype(np.float32),O+'qasr_night.hdr')
# dusk: the sun is just below the horizon at the end of the main straight
a=np.maximum(hdr(D+'hdr/qwantani_dusk_2_puresky.hdr'),1e-5);a=np.roll(a,int((.0-.60+.5)*W),1);L=a@C(.25,.65,.10);md=np.median(L[(el>20)&(el<60)]);a=a/L[...,None];a=np.maximum(1+(a-1)*1.55,.02)*(L/md)[...,None];q=ss(el,0,40)[...,None]
d=a*(C(.17,.115,.105)*(1-q)+C(.030,.043,.080)*q);d=floor(d,C(.055,.045,.040));wr(d.astype(np.float32),O+'qasr_dusk.hdr')
im=[np.clip(1-np.exp(-x[:560]*k),0,1)**(1/2.2) for x,k in((n,9),(d,3))];Image.fromarray((np.vstack(im)*255).astype('u1')).save('/tmp/w/qsky.jpg')
def tex(n,dst,sat=1,mul=(1,1,1),size=1024,q=86):
    x=np.asarray(Image.open(D+f'tex/{n}_diff.jpg').convert('RGB').resize((size,size),Image.LANCZOS)).astype(float)/255;l=x.mean(-1,keepdims=True);x=np.clip((l+(x-l)*sat)*C(*mul),0,1);Image.fromarray((x*255+.5).astype('u1')).save(A+f'qasr_{dst}_c.jpg',quality=q)
def nor(n,dst):Image.open(D+f'tex/{n}_nor_gl.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS).save(A+f'qasr_{dst}_n.jpg',quality=88)
tex('sandy_gravel_02','gr',.62,(1.12,1.08,1.0));nor('sandy_gravel_02','gr');tex('gravelly_sand','gs',.72,(1.12,1.07,.98));tex('rough_plaster_broken','mud',.82,(1.10,1.02,.92));nor('rough_plaster_broken','mud');tex('rock_face_03','rk',.95,(1.22,1.10,.95));nor('rock_face_03','rk');tex('clay_plaster','pla',.80,(1.55,1.45,1.35),512)
