import sys;sys.path.insert(0,'/home/user/game/build/people')
import mh,numpy as np,glob,os
from PIL import Image,ImageDraw
b=mh.faces('body');P=mh.macro(14);print('height dm',P[:13380,1].max()-P[:13380,1].min())
nk=mh.joint(P,'neck');print('neck',nk,'head',mh.joint(P,'head'),'eye',mh.joint(P,'l-eye'))
c=P[mh.F].mean(1);hd=b&(c[:,1]>nk[1]-.6)&(abs(c[:,0])<1.2);uv=mh.T0[mh.FT[hd]];print('head faces',hd.sum(),'verts',len(np.unique(mh.F[hd])),'uv',uv.reshape(-1,2).min(0),uv.reshape(-1,2).max(0))
up=b&(c[:,1]>nk[1]+.2);uv=mh.T0[mh.FT[up]].reshape(-1,2);h,xe,ye=np.histogram2d(uv[:,1],uv[:,0],bins=20,range=[[0,1],[0,1]]);print((h[::-1]>0).astype(int))
