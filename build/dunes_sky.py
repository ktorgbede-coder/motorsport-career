# Skies of the dunes venue (Ostervelde) from Poly Haven HDRIs (CC0): aristea_wreck_puresky (day), scythian_tombs_puresky (gold), mud_road_puresky (rain), 2k .hdr in the folder given as argument.
# Rolled so that the sun stands over the North Sea in the south, sun disc clipped (the lamp in main.js replaces it), cooled, the lower half replaced by dull ground, the last degrees above the horizon smoothed to sea haze.
import sys,os,numpy as np
D=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else '/home/user/game/site/a/'
exec(open('sky.py').read().split("for src,dst,cl in")[0])
def cond(a):h,w,_=a.shape;t=(np.arange(h)+.5)/h*np.pi;wt=np.sin(t)*np.cos(t).clip(0)*(np.pi/h)*(2*np.pi/w);return (a*wt[:,None,None]).sum((0,1))
from scipy.ndimage import gaussian_filter1d
for src,dst,u1,cl,light,tint,sat,gr in(('aristea_wreck','day',.640,9,2.75,(.97,1.0,1.045),.80,(.32,.32,.30)),('scythian_tombs','gold',.800,12,1.30,(1.10,1.0,.88),1.0,(.28,.25,.21)),('mud_road','rain',.70,7,1.55,(.955,1.0,1.045),.8,(.27,.29,.30))):
    a=hdr(f'{D}/{src}_puresky_2k.hdr' if os.path.exists(f'{D}/{src}_puresky_2k.hdr') else f'{D}/{src}_puresky.hdr').astype(float);h,w,_=a.shape;L=gaussian_filter1d(gaussian_filter1d(a.mean(-1),6,axis=0),6,axis=1,mode='wrap')[:h//2];q=np.unravel_index(L.argmax(),L.shape);u0=(q[1]+.5)/w;el=90-180*(q[0]+.5)/h
    a=np.roll(a,int(round((u1-u0)*w)),1);g=a.mean(-1,keepdims=True);a=np.maximum(g+(a-g)*sat,0)*np.array(tint);k=light/cond(np.minimum(a,np.percentile(a,99.5))).mean();a=np.minimum(a*k,cl)
    e=np.clip(.5-(np.arange(h)+.5)/h,0,1)*180;f=np.exp(-(e/3.2)**2)[:,None,None];s=gaussian_filter1d(a,w*.02,axis=1,mode='wrap');a=a*(1-f)+s*f
    hz=a[int(h*.478):int(h*.495)].mean((0,1));y=np.arange(h);t=np.clip((y-h*.499)/(h*.02),0,1)[:,None,None];a=a*(1-t)+hz*np.array(gr)*t
    wr(a.astype(np.float32),f'{OUT}dunes_{dst}.hdr');print(dst,'u',u1,'el',round(el,1),'light',cond(a).round(2),'horizon',a[498:508].mean((0,1)).round(2),'zenith',a[80:200].mean((0,1)).round(2),'at sun',a[max(0,q[0]-8):q[0]+8,int(w*u1)-8:int(w*u1)+8].mean((0,1)).round(2),'MB',os.path.getsize(f'{OUT}dunes_{dst}.hdr')/1e6)
