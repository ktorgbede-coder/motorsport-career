# quick look at the bare form: python3 look.py <out>
import numpy as np,sys
from shape import *
from skimage.measure import marching_cubes
h=.014;X=np.arange(-1.04,1.0401,h);Y=np.arange(.08,1.32,h);Z=np.arange(-2.34,2.35,h);v=F(X[:,None,None],Y[None,:,None],Z[None,None,:]);p,f,_,_=marching_cubes(v,0,spacing=(h,h,h));p+=[X[0],Y[0],Z[0]];p=snap(p);np.savez('/tmp/sc/raw.npz',p=p,f=f);print(p.shape,f.shape,p.min(0),p.max(0))
