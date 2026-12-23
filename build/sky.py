import numpy as np
exec(open('sun.py').read().split('import glob')[0])
def wr(a,f):
    m=a.max(-1);e=np.where(m>1e-9,np.floor(np.log2(np.maximum(m,1e-9)))+1,0);s=np.where(m>1e-9,2.0**(8-e),0);o=np.dstack([np.clip(a*s[...,None],0,255),np.where(m>1e-9,e+128,0)]).astype(np.uint8);h,w=m.shape
    # run-length encode each channel
    out=[b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n'%(h,w)]
    for y in range(h):
        out.append(bytes([2,2,w>>8,w&255]))
        for c in range(4):
            r=o[y,:,c];x=0;ch=np.flatnonzero(np.diff(r))+1;st=np.r_[0,ch];en=np.r_[ch,w];lit=[]
            def fl():
                for i in range(0,len(lit),128):q=lit[i:i+128];out.append(bytes([len(q)])+bytes(q))
                lit.clear()
            for a0,b0 in zip(st,en):
                n=b0-a0
                if n>=4:
                    fl();v=int(r[a0])
                    while n>0:k=min(n,127);out.append(bytes([128+k,v]));n-=k
                else:lit+= [int(r[a0])]*n
            fl()
    open(f,'wb').write(b''.join(out))
for src,dst,cl in(('kloofendal_48d_partly_cloudy_puresky','day',14),('kloppenheim_06_puresky','gold',14),('kloofendal_overcast_puresky','rain',14)):
    a=hdr(f'../assets/{src}_2k.hdr');a=np.minimum(a,cl);h=a.shape[0]
    # lower half: neutral ground tone instead of mirrored sky
    y=np.arange(h);t=np.clip((y-h*.5)/(h*.04),0,1)[:,None,None];hz=a[int(h*.485):int(h*.5)].mean((0,1));a=a*(1-t)+hz*np.array([.30,.33,.22])*.55*t
    wr(a.astype(np.float32),f'../site/a/{dst}.hdr')
