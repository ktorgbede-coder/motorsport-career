# Skies of the coast venue from Poly Haven HDRIs (CC0): autumn_field_puresky (day), evening_road_01_puresky (gold), overcast_soil_puresky (rain), 2k .hdr in the folder given as argument.
# Rolled so that the sun stands over the southern sea, sun disc clipped (the lamp in main.js replaces it), brightness set, lower half replaced by dull ground.
import sys,numpy as np
from scipy.ndimage import gaussian_filter
D=sys.argv[1]
exec(open('sky.py').read().split("for src,dst,cl in")[0])
def cond(a):h,w,_=a.shape;wt=np.sin((np.arange(h)+.5)/h*np.pi)*np.cos((np.arange(h)+.5)/h*np.pi).clip(0)*(np.pi/h)*(2*np.pi/w);return (a*wt[:,None,None]).sum((0,1))
if __name__=='__main__':
    for f in('day','gold','rain'):b=hdr(f'../site/a/{f}.hdr');print('valley',f,'light on level ground',cond(b).round(2),'horizon',b[498:508].mean((0,1)).round(2))
    for src,dst,u0,u1,cl,gain,tint,gr in(('autumn_field_puresky','day',.601,.9058,10,1.12,(1.0,.985,.95),(.34,.33,.28)),('evening_road_01_puresky','gold',.596,.8565,12,.62,(1.10,1.0,.90),(.30,.26,.21)),('overcast_soil_puresky','rain',.467,.6512,8,.52,(.955,1.0,1.05),(.27,.29,.30))):
        if len(sys.argv)>2 and dst!=sys.argv[2]:continue
        a=hdr(f'{D}/{src}_2k.hdr');h,w,_=a.shape;a=np.roll(a,int(round((u1-u0)*w)),1)*gain*np.array(tint);a=np.minimum(a,cl)
        # evening: dust over land warms the low sky all the way round, not only below the sun
        if dst=='gold':el=np.clip(.5-(np.arange(h)+.5)/h,0,1)*180;g=np.exp(-(el/11)**2)[:,None,None];a=a*(1-g+g*np.array((1.17,1.0,.74)))
        # what the picture shows under the horizon is a mirror image: fade to one dull tone. The last degrees above it get slightly smoother, haze over water has no hard detail
        hz=a[int(h*.475):int(h*.495)].mean((0,1));y=np.arange(h);t=np.clip((y-h*.497)/(h*.03),0,1)[:,None,None];a=a*(1-t)+hz*np.array(gr)*t
        wr(a.astype(np.float32),f'../site/a/coast_{dst}.hdr');L=a[:h//2].mean(-1);q=np.unravel_index(L.argmax(),L.shape);import os
        print(dst,'light',cond(a).round(2),'horizon',a[498:508].mean((0,1)).round(2),'low sky',a[440:480].mean((0,1)).round(2),'zenith',a[80:200].mean((0,1)).round(2),'at the sun',a[470:500,int(w*u1)-40:int(w*u1)+40].mean((0,1)).round(2),'MB',os.path.getsize(f'../site/a/coast_{dst}.hdr')/1e6)
