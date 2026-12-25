# Skies of the arena venue (Vaubrun) from Poly Haven HDRIs (CC0): sunflowers_puresky (day), wasteland_clouds_puresky (gold), farm_field_puresky (rain), 2k .hdr in the folder given as argument.
# Rolled so that the sun stands over the fields in the south-west, sun disc clipped (the lamp in main.js replaces it), colours brought to a French summer day, the lower half replaced by dull ground.   python3 vaubrun_sky.py <folder> <out>
import sys,os,numpy as np
from scipy.ndimage import gaussian_filter1d,gaussian_filter,zoom
D=sys.argv[1];OUT=sys.argv[2]
exec(open('sky.py').read().split("for src,dst,cl in")[0])
def cond(a):h,w,_=a.shape;t=(np.arange(h)+.5)/h*np.pi;wt=np.sin(t)*np.cos(t).clip(0)*(np.pi/h)*(2*np.pi/w);return (a*wt[:,None,None]).sum((0,1))
for src,dst,u1,cl,light,tint,sat,gr in(('sunflowers','day',.89,9,2.55,(.93,1.0,1.10),1.25,(.22,.22,.17)),('wasteland_clouds','gold',.93,5,1.15,(1.20,.97,.84),1.05,(.22,.18,.12)),('farm_field','rain',.89,6,1.50,(.97,1.0,1.035),.30,(.22,.24,.23))):
    a=hdr(f'{D}/{src}_puresky_2k.hdr').astype(float);h,w,_=a.shape;L=gaussian_filter1d(gaussian_filter1d(a.mean(-1),6,axis=0),6,axis=1,mode='wrap')[:h//2];q=np.unravel_index(L.argmax(),L.shape);u0=(q[1]+.5)/w;el=90-180*(q[0]+.5)/h
    a=np.roll(a,int(round((u1-u0)*w)),1);g=a.mean(-1,keepdims=True);a=np.maximum(g+(a-g)*sat,0)*np.array(tint)
    if dst=='rain':   # close the sky: the bright gap round the sun becomes thin cloud
        g=a.mean(-1);B=gaussian_filter(np.minimum(g,np.percentile(g,90)),(50,120),mode=('nearest','wrap'));f=np.minimum(g/B,1.45)**.62;m=np.median(B[:h//2]);a=a/np.maximum(g,1e-6)[...,None]*(f*(B*.35+m*.65))[...,None]
    k=light/cond(np.minimum(a,np.percentile(a,99.5))).mean();a=np.minimum(a*k,cl)
    e=np.clip(.5-(np.arange(h)+.5)/h,0,1)*180;f=np.exp(-(e/2.0)**2)[:,None,None];s=gaussian_filter1d(a,w*.02,axis=1,mode='wrap');a=a*(1-f)+s*f
    if dst=='gold':   # evening: gold along the whole horizon, strongest below the sun, and on the clouds round it
        da=np.abs((np.arange(w)+.5)/w-u1);da=np.minimum(da,1-da)*360;s=(np.exp(-(da/60)**2)*.75+.25)[None,:,None];lo=np.exp(-(e/13)**2)[:,None,None];hi=np.exp(-(e/40)**2)[:,None,None]*np.exp(-(da/55)**2)[None,:,None]
        a=a*(1+lo*s*np.array([.85,.42,.18]))*(1+hi*np.array([.20,.05,-.06]))
    hz=a[int(h*.478):int(h*.495)].mean((0,1));y=np.arange(h);t=np.clip((y-h*.499)/(h*.02),0,1)[:,None,None];a=a*(1-t)+hz*np.array(gr)*t
    if dst=='gold':L=a.mean(-1,keepdims=True);a=a*np.where(L>1,(1+(L-1)*.45)/np.maximum(L,1e-6),1)
    if dst!='day':a=np.stack([zoom(a[...,i],.75,order=1) for i in range(3)],-1);h,w,_=a.shape
    if dst=='day':L=a.mean(-1,keepdims=True);a=a*np.where(L>.85,(.85+(L-.85)*.22)/np.maximum(L,1e-6),1)   # the bright clouds round the sun would veil every view against it
    wr(a.astype(np.float32),f'{OUT}/arena_{dst}.hdr');print(dst,'u',u1,'el',round(el,1),'light',cond(a).round(2),'horizon',a[498:508].mean((0,1)).round(2),'zenith',a[80:200].mean((0,1)).round(2),'MB',os.path.getsize(f'{OUT}/arena_{dst}.hdr')/1e6)
