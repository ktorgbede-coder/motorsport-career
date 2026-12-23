# Skies of the forest venue, 1536 wide: all from Poly Haven (CC0): kloofendal_38d_partly_cloudy_puresky, wasteland_clouds_puresky, snow_field_puresky
import numpy as np;from scipy.ndimage import zoom
src=open('sky.py').read().split('for src,dst')[0];exec(src)
def shrink(a,w=1536):
    f=a.shape[1]/w;h=w//2;y=(np.arange(h)+.5)*f-.5;x=(np.arange(w)+.5)*f-.5;y0=np.clip(np.floor(y).astype(int),0,a.shape[0]-2);x0=np.floor(x).astype(int);ty=(y-y0)[:,None,None];tx=(x-x0)[None,:,None];W=a.shape[1];g=lambda i,j:a[np.ix_(i,j%W)]
    return (g(y0,x0)*(1-tx)+g(y0,x0+1)*tx)*(1-ty)+(g(y0+1,x0)*(1-tx)+g(y0+1,x0+1)*tx)*ty
import sys
D='/home/user/src/polyhaven-hdris-pure-skies/'
def preview(a,dst,k):
    h=a.shape[0];t=np.clip(a[:h//2+40]*k,0,None);t=t/(1+t*.6);Image.fromarray((np.clip(t,0,1)**(1/2.2)*255).astype('u1')).save(__import__('os').environ['TMPD']+f'/sky_{dst}.png')
def ground_half(a):
    h=a.shape[0];y=np.arange(h);t=np.clip((y-h*.5)/(h*.04),0,1)[:,None,None];hz=a[int(h*.485):int(h*.5)].mean((0,1));return a*(1-t)+hz*np.array([.20,.25,.17])*.5*t
D='/home/user/src/ph/'
for n,dst,cl,grade in(('kloofendal_38d_partly_cloudy_puresky','day',14,(1.5,1.5,1.58)),('snow_field_puresky','rain',14,(.93,1.0,1.07)),('wasteland_clouds_puresky','gold',12,(1.04,1.0,.93))):
    f=D+n+'.hdr'
    if dst=='gold':f='/home/user/src/polyhaven-hdris-pure-skies/'+n+'/'+n+'_2k.hdr'
    a=ground_half(shrink(np.minimum(hdr(f),cl)*np.array(grade)));wr(a.astype(np.float32),f'../site/a/forest_{dst}.hdr');L=a.mean(-1);v,u=np.unravel_index(L.argmax(),L.shape);print(dst,(u+.5)/1536,90-(v+.5)/768*180,a[:384].mean((0,1)));preview(a,dst,.6)
