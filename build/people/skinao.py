# Natural shadow for the skin pictures: how much open sky each place of the face sees, multiplied into human_skin.webp.
# usage: python3 skinao.py <human_skin.webp of skin2.py> <out.webp> [strength]
import sys,numpy as np
from PIL import Image
from scipy.ndimage import maximum_filter,gaussian_filter
Image.MAX_IMAGE_PIXELS=None
SRC=open('/home/user/game/build/people/skin2.py').read();ARGS=sys.argv[:];sys.argv=['x','/tmp/w/ao','none']
exec(SRC[:SRC.index('\nlump=')]+'\n');sys.argv=ARGS
P=pos[::2,::2].reshape(-1,3).astype('f4');N=nr[::2,::2].reshape(-1,3).astype('f4');N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;ok=M[::2,::2].ravel()
K=220;i=np.arange(K)+.5;t=1-2*i/K;ph=np.pi*(1+5**.5)*i;D=np.stack([np.sqrt(1-t*t)*np.cos(ph),t,np.sqrt(1-t*t)*np.sin(ph)],1).astype('f4')
num=np.zeros(len(P),'f4');den=num+1e-6;g=1.6
for d in D:
    a=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);a/=np.linalg.norm(a);b=np.cross(d,a);h=P@d;u=((P@a+260)/g).astype(int).clip(0,339);v=((P@b+260)/g).astype(int).clip(0,339)
    z=np.full((340,340),-999.,'f4');np.maximum.at(z,(v[ok],u[ok]),h[ok]);e=(N@d).clip(0,1)*(.62+.38*d[1]);den+=e
    num+=e*np.clip(1-(z[v,u]-h-3.0)/5,0,1)
W=(num/den).reshape(1536,768);m2=ok.reshape(1536,768)
w=gaussian_filter(W*m2,2.2)/(gaussian_filter(m2*1.,2.2)+1e-3);p=pos[::2,::2];mo=mouth[::2,::2]
ck=(abs(abs(p[...,0])-38)<9)&(abs(p[...,1]-nt[1])<9)&(p[...,2]>-25)&m2&~mo;fo_=(abs(p[...,0])<20)&(abs(p[...,1]-40)<9)&(p[...,2]>-25)&m2&~mo
ref=max(w[ck].mean(),w[fo_].mean());print('cheek',w[ck].mean(),'forehead',w[fo_].mean(),'quantiles',np.quantile(w[m2&~mo],[.02,.1,.3,.5,.9]))
w=(w/ref).clip(.12,1.04);dt=distance_transform_edt(m2);f=S_(4,60,dt)*S_(ch[1]-26,ch[1]-4,p[...,1]+np.clip(-p[...,2],0,80)*.35);w=np.where(mo,1,1+(w-1)*f);
Image.fromarray((w*240).clip(0,255).astype('u1')).save('/tmp/w/ao/ao.png')
s=float(ARGS[3]) if len(ARGS)>3 else .8
w=np.where(mo,1,w)[...,None]**(s*np.array([.72,1.02,1.12]))   # light that came through skin is red
im=np.asarray(Image.open(ARGS[1]).convert('RGB')).astype('f4').reshape(-1,1536,4,768,3)
im=((im/255)**2.2*w[None,:,None])**(1/2.2)*255 if 0 else im*w[None,:,None]**(1/2.2)
Image.fromarray(im.clip(0,255).round().astype('u1').reshape(-1,3072,3)).save(ARGS[2],format='WEBP',quality=92,method=5)
