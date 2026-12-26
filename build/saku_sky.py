# three skies for the Sakurano Street Circuit, made from Poly Haven CC0 pictures (2k .hdr in /home/user/src/saku/dl): last gold (industrial_sunset_02), blue hour (qwantani_dusk_1),
# a rainy evening over the lights of a big city (kloppenheim_07). python3 saku_sky.py [preview.jpg]; writes /home/user/src/saku/sky/saku_*.hdr, then hdr2png.py makes a/saku_*_sky.png
import numpy as np,sys,os
from PIL import Image
from scipy.ndimage import gaussian_filter
exec(open('/home/user/game/build/sky.py').read().split("for src,dst")[0])   # hdr(), wr()
G='/home/user/src/saku/dl/';O='/home/user/src/saku/sky/';os.makedirs(O,exist_ok=True)
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));C=lambda *c:np.array(c,float)
H,W=1024,2048;el=(90-(np.arange(H)+.5)/H*180)[:,None]*np.ones((1,W));u=((np.arange(W)+.5)/W)[None,:]*np.ones((H,1));Y=C(.25,.65,.10)
load=lambda n:np.maximum(hdr(G+n+'_puresky.hdr'),1e-5)
roll=lambda a,du:np.roll(a,int(round(du*W)),1)
az=lambda U0:np.abs((u-U0+.5)%1-.5)*360
mix=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
def grade(a,knee,k,sat,top,mid,hor,p=1.0):
    # brightness of the picture kept as relief on a new palette (horizon, middle, top)
    L=a@Y;t=knee*np.median(L[(el>20)&(el<60)]);s=np.where(L>t,t*(1+k*np.log(np.maximum(L/t,1))),L)/t;c=a/L[...,None];c=np.maximum(1+(c-1)*sat,.02)
    e=np.clip(el,0,90);g=np.stack([np.exp(np.interp(e,[0,7,22,55,90],np.log([hor[q],(hor[q]*.62+mid[q]*.38),mid[q],(top[q]*.75+mid[q]*.25),top[q]]))) for q in range(3)],-1)
    return c*(s**p)[...,None]*g
def glow(a,U0,c,w,h,k):return a+C(*c)*(k*np.exp(-(az(U0)/w)**2)*np.exp(-np.clip(el,0,90)/h))[...,None]
def floor_(a,c):return mix(a,np.ones_like(a)*C(*c),ss(-el,0,5))
rng=np.random.default_rng(7)
def stars(a,n,k,m):
    for _ in range(n):
        q=np.arcsin(rng.random())*57.3;x=int(rng.random()*W);y=int((90-q)/180*H)
        if q>10:a[y,x]+=C(.85,.92,1.1)*k*rng.random()**5*m[y,x]
# low sun at u .035 (V.weather.day), gold beside it, clear blue in the east
D=.035;d=roll(load('industrial_sunset_02'),D-.601);d=grade(d,1.7,.55,.88,(.095,.150,.275),(.25,.28,.36),(.56,.40,.32),.95)
d=glow(d,D,(1.0,.46,.16),62,13,.85);d=glow(d,D,(1.0,.62,.30),16,7,2.2);d=glow(d,D+.5,(.30,.16,.22),70,11,.32);d=floor_(d,(.045,.045,.05))
# blue hour: the sun is gone at the same place, rose and orange close to the ground there, deep blue above, first stars
n=roll(load('qwantani_dusk_1'),D-.58);n=grade(n,1.5,.5,1.05,(.0085,.019,.058),(.022,.040,.100),(.085,.078,.135),1.0)
n=glow(n,D,(.62,.225,.135),52,7.5,.42);n=glow(n,D,(.26,.10,.17),80,17,.20);stars(n,900,.26,ss(el,10,32)*(1-.8*np.exp(-(az(D)/60)**2)));n=floor_(n,(.020,.022,.034))
# rain: torn low cloud, lit from below by the city, warm and pink near the ground
r=load('kloppenheim_07');L=r@Y;B=gaussian_filter(L,(70,90),mode=('nearest','wrap'));q=np.clip(L/B,.45,1.9)**1.55
e=np.clip(el,0,90);g=np.stack([np.exp(np.interp(e,[0,6,18,45,90],np.log(v))) for v in([.150,.108,.060,.034,.027],[.108,.086,.057,.037,.032],[.125,.112,.082,.058,.052])],-1)
r=g*q[...,None]*(1+.45*np.exp(-(az(.30)/60)**2)*np.exp(-e/13)+.5*np.exp(-(az(.72)/50)**2)*np.exp(-e/11))[...,None];r=floor_(r,(.030,.030,.038));r=r.reshape(512,2,1024,2,3).mean((1,3))
for k,a in(('dusk',d),('blue',n),('rain',r)):wr(a.astype(np.float32),O+f'saku_{k}.hdr')
if len(sys.argv)>1:
    o=[np.clip(1-np.exp(-x[:560 if x.shape[0]>600 else 280]*k),0,1)**(1/2.2) for x,k in((d,1.6),(n,4),(r.repeat(2,0).repeat(2,1),4))];Image.fromarray((np.vstack(o)[::2,::2]*255).astype('u1')).save(sys.argv[1],quality=92)
