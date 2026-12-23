# three skies for the Akamori Night Circuit, made from Poly Haven CC0 pictures: dusk (belfast_sunset), late blue hour (qwantani_dusk_2), night rain (kloofendal_overcast)
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,minimum_filter
src=open('sky.py').read().split("for src,dst")[0];exec(src)   # hdr(), wr()
G='/home/user/src/polyhaven-hdris-pure-skies/'
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def load(n):return np.maximum(hdr(f'{G}{n}/{n}_2k.hdr'),1e-4)
H,W=1024,2048;el=(90-(np.arange(H)+.5)/H*180)[:,None]*np.ones((1,W));u=((np.arange(W)+.5)/W)[None,:]*np.ones((H,1))
U0=.535;az=np.abs((u-U0+.5)%1-.5)*360   # degrees away from the place where the sun went down (looks along the main straight)
mix=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
C=lambda *c:np.array(c,float)
def grad(stops,e):
    o=np.zeros(e.shape+(3,));xs=[s[0] for s in stops]
    for k in range(3):o[...,k]=np.exp(np.interp(e,xs,[np.log(s[1][k]) for s in stops]))
    return o
def roll(a,du):return np.roll(a,int(round(du*W)),1)
def floor_(a,c):
    t=ss(-el,0,5);return mix(a,np.ones_like(a)*c,t)
e=np.clip(el,0,90);e=np.where(e<30,e*.80,24+(e-30)*1.10)
# ---- dusk and late blue hour: photographed evening skies (belfast_sunset, qwantani_dusk_2), exposed for a circuit under floodlights. The bright spot of the sun just under the horizon is rolled off
P2='/home/user/src/ph/2k/'
def photo(n,us,knee,k,sat,top,hor):
    a=roll(np.maximum(hdr(P2+n+'.hdr'),1e-5),U0-us);L=a@C(.25,.65,.10);t=knee*np.median(L[(el>20)&(el<60)]);s=np.where(L>t,t*(1+k*np.log(np.maximum(L/t,1))),L)
    a=a/L[...,None];a=np.maximum(1+(a-1)*sat,.02);a=a*s[...,None]/t;g=ss(el,1,48)[...,None];return a*(C(*hor)*(1-g)+C(*top)*g)
rng=np.random.default_rng(4)
def stars(a,n,emin,k,m):
    for _ in range(n):
        q=np.arcsin(rng.random())*57.3;x=int(rng.random()*W)
        if q<emin:continue
        y=int((90-q)/180*H);a[y,x]+=np.array([.8,.9,1.1])*k*rng.random()**5*m[y,x]
dusk=photo('belfast_sunset_puresky',.725,1.6,.62,1.45,(.050,.082,.150),(.30,.29,.36));dusk=floor_(dusk,C(.030,.036,.045));wr(dusk.astype(np.float32),'../site/a/evening_dusk.hdr')
night=photo('qwantani_dusk_2_puresky',.60,1.5,.50,1.25,(.0095,.022,.060),(.085,.095,.150));clear=ss(el,8,30)*(1-ss(np.exp(-(az/45)**2)*(1-el/90),.35,.8));stars(night,1100,9,.28,clear);night=floor_(night,C(.020,.025,.036));wr(night.astype(np.float32),'../site/a/evening_night.hdr')
# ---- rain at night: low cloud lit from below by the town and the floodlights (half size, it is soft anyway)
r=np.minimum(load('kloofendal_overcast_puresky'),14.);L=r.mean(-1);B=gaussian_filter(L,(60,80),mode=('nearest','wrap'));d=np.clip(L/B,.5,1.7)**1.8
g=grad([(0,C(.135,.115,.115)),(6,C(.095,.092,.110)),(20,C(.050,.056,.080)),(50,C(.030,.037,.058)),(90,C(.026,.033,.052))],e)*(1+.5*np.exp(-(az/70)**2)*np.exp(-e/14))[...,None]
rn=floor_(g*d[...,None],C(.030,.034,.040));rn=rn.reshape(512,2,1024,2,3).mean((1,3));wr(rn.astype(np.float32),'../site/a/evening_rain.hdr')
import sys
if len(sys.argv)>1:
    o=[np.clip(1-np.exp(-x[:560 if x.shape[0]>600 else 280]*k),0,1)**(1/2.2) for x,k in((dusk,1.6),(night,3),(rn.repeat(2,0).repeat(2,1),3))];Image.fromarray((np.vstack(o)[::2,::2]*255).astype('u1')).save(sys.argv[1])
