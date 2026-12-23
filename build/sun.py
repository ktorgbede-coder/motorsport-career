import numpy as np
from PIL import Image
def hdr(f):
    d=open(f,'rb').read();i=d.index(b'\n\n')+2;j=d.index(b'\n',i);_,h,_,w=d[i:j].split();h=int(h);w=int(w);p=j+1;b=np.frombuffer(d,np.uint8);o=np.zeros((h,w,4),np.uint8)
    for y in range(h):
        p+=4
        for c in range(4):
            x=0
            while x<w:
                n=int(b[p]);p+=1
                if n>128:o[y,x:x+n-128,c]=b[p];p+=1;x+=n-128
                else:o[y,x:x+n,c]=b[p:p+n];p+=n;x+=n
    return o[...,:3]*(2.0**(o[...,3:].astype(float)-136))
import glob
for f in sorted(glob.glob('../assets/*.hdr')):
    a=hdr(f);h,w,_=a.shape;L=a.mean(-1);y,x=np.unravel_index(L.argmax(),L.shape);th=(y+.5)/h*180;m=L[:h//2]
    wt=np.sin(np.linspace(0,np.pi,h))[:,None]*(np.pi/h)*(2*np.pi/w);sun=(L>L.max()*.08);E=(a*wt[...,None])
    print(f[10:30],'sun u %.4f elev %.1f peak %.0f'%((x+.5)/w,90-th,L.max()),'sky mean',np.round(a[:h//2].mean((0,1)),2),'sunflux',np.round(E[sun].sum(0),2),'skyflux',np.round(E[:h//2][~sun[:h//2]].sum(0),2))
