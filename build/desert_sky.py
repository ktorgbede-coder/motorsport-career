# Skies of Sorrel Flats: Poly Haven pictures (CC0): qwantani_noon_puresky, drackenstein_quarry_puresky, overcast_soil_puresky (2k, in /home/user/src/ph/2k). Only brightness and a gentle grade by height are changed. python3 desert_sky.py
import numpy as np
from PIL import Image
exec(open('sun.py').read().split('import glob')[0])
exec(open('sky.py').read().split('for src,dst')[0].split("[0])\n",1)[1])
S='/home/user/src/ph/2k/'
for src,dst,u,cl,med in(('qwantani_noon','day',.6,14,.36),('drackenstein_quarry','gold',.6,14,.60),('overcast_soil','rain',.45,9,.40)):
    a=hdr(S+src+'_puresky.hdr');a=a[...,:3];h,w,_=a.shape;a=np.roll(a,int(round((.6-u)*w)),1);L=a.mean(-1);a=a*(med/np.median(L[:h//2]));el=90-(np.arange(h)+.5)/h*180;f=lambda k,c:np.stack([np.interp(el,k,[q[i] for q in c]) for i in range(3)],-1)[:,None]
    if dst=='day':a=a*f([0,6,25,60],[(.92,.95,1.0),(.9,.95,1.03),(.92,.96,1.05),(.95,.98,1.05)])
    if dst=='gold':a=a*f([0,5,14,35,70],[(1.55,.84,.48),(1.42,.84,.58),(1.18,.86,.76),(.86,.82,.92),(.70,.74,.95)])
    if dst=='rain':l=a.mean(-1,keepdims=True);a=l+(a-l)*.8;a=a*(a/med)**.25*f([0,2.5,6,11,20,60],[(4.6,3.8,2.9),(4.0,3.4,2.75),(2.0,1.85,1.7),(.78,.80,.86),(.62,.66,.74),(.80,.84,.92)])
    t=np.clip(-el/3,0,1)[:,None,None];a=a*(1-t)+np.array(dict(day=(.30,.17,.105),gold=(.24,.115,.07),rain=(.16,.11,.08))[dst])*t;a=np.minimum(a,cl);
    if dst!='day':a=np.stack([np.asarray(Image.fromarray(a[...,i].astype('f4')).resize((1664,832),Image.BOX if 0 else Image.LANCZOS)) for i in range(3)],-1).clip(0) # soft clouds: 1664 wide is enough
    wr(a.astype(np.float32),f'../site/a/desert_{dst}.hdr');print(dst,a[:h//2].mean((0,1)).round(2))
