import sys,numpy as np
from PIL import Image
def read(p):
    b=open(p,'rb').read();i=b.index(b'\n\n')+2;j=b.index(b'\n',i);h,w=int(b[i:j].split()[1]),int(b[i:j].split()[3]);d=b[j+1:];o=0;out=np.zeros((h,4,w),np.uint8)
    for y in range(h):
        assert d[o]==2 and d[o+1]==2,(p,y);o+=4
        for c in range(4):
            x=0
            while x<w:
                n=d[o];o+=1
                if n>128:out[y,c,x:x+n-128]=d[o];o+=1;x+=n-128
                else:out[y,c,x:x+n]=np.frombuffer(d,np.uint8,n,o);o+=n;x+=n
    return out.transpose(0,2,1),b[:i].decode()
for p in sys.argv[1:]:
    a,h=read(p);q=p[:-4]+'_sky.png';Image.fromarray(a,'RGBA').save(q,compress_level=9)
    assert (np.array(Image.open(q))==a).all()
    import os;print(p,a.shape,os.path.getsize(p),os.path.getsize(q),[l for l in h.split('\n') if 'EXPOS' in l or 'GAMMA' in l],flush=True)
