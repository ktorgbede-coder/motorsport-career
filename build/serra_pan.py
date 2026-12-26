# panorama from a place in the tile: python3 serra_pan.py lat lon out [height above ground]
import numpy as np,sys
from PIL import Image
from scipy.ndimage import map_coordinates
a=np.load('/home/user/src/dem/dolo.npy');lat,lon=float(sys.argv[1]),float(sys.argv[2]);k=float(sys.argv[4]) if len(sys.argv)>4 else 12
MY=111180.;MX=111320*np.cos(np.radians(46.5));H=lambda x,z:map_coordinates(a,[ (47-lat)*3600+z/MY*3600,(lon-11)*3600+x/MX*3600],order=1,mode='nearest')
e0=float(H(np.array([0.]),np.array([0.]))[0]);print('ground',e0);W=1800;az=np.linspace(0,2*np.pi,W,endpoint=False);R=np.concatenate([np.arange(100,6000,15),np.arange(6000,22000,40)]);E0,E1=np.radians(-12),np.radians(33);h=450;im=np.zeros((h,W))+.9;top=np.full(W,-9.)
x=np.sin(az)[None]*R[:,None];z=-np.cos(az)[None]*R[:,None];y=H(x,z);el=np.arctan2(y-e0-k,R[:,None]);gx=(H(x+20,z)-H(x-20,z))/40;gz=(H(x,z+20)-H(x,z-20))/40;s=np.clip(.35+.65*(gx*.75+gz*.2+.6)/np.sqrt(1+gx*gx+gz*gz),0,1);f=np.exp(-R/14000)[:,None];s=s*f+.85*(1-f)
row=lambda e:(h-1-(e-E0)/(E1-E0)*(h-1))
for i in range(len(R)):
    m=el[i]>top
    for c in np.nonzero(m)[0]:
        r0=int(max(0,min(h-1,row(el[i,c]))));r1=int(min(h-1,row(max(top[c],E0))));im[r0:r1+1,c]=s[i,c]
    top=np.maximum(top,el[i])
Image.fromarray((im*255).astype('u1')).save(sys.argv[3])
for d in(300,600,900,1200):print(d,[int(H(np.array([d*np.sin(q)]),np.array([-d*np.cos(q)]))[0]-e0) for q in np.radians(range(0,360,45))])
