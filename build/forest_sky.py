# Skies of the forest venue, 1536 wide: day is computed here (clear northern air, thin streaks of high cloud, sun 27 degrees up), gold is Poly Haven wasteland_clouds_puresky (CC0)
import numpy as np;from scipy.ndimage import zoom
src=open('sky.py').read().split('for src,dst')[0];exec(src)
def shrink(a,w=1536):
    f=a.shape[1]/w;h=w//2;y=(np.arange(h)+.5)*f-.5;x=(np.arange(w)+.5)*f-.5;y0=np.clip(np.floor(y).astype(int),0,a.shape[0]-2);x0=np.floor(x).astype(int);ty=(y-y0)[:,None,None];tx=(x-x0)[None,:,None];W=a.shape[1];g=lambda i,j:a[np.ix_(i,j%W)]
    return (g(y0,x0)*(1-tx)+g(y0,x0+1)*tx)*(1-ty)+(g(y0+1,x0)*(1-tx)+g(y0+1,x0+1)*tx)*ty
import sys
D='/home/user/src/polyhaven-hdris-pure-skies/'
def preview(a,dst,k):
    h=a.shape[0];t=np.clip(a[:h//2+40]*k,0,None);t=t/(1+t*.6);Image.fromarray((np.clip(t,0,1)**(1/2.2)*255).astype('u1')).save(__import__('os').environ['TMPD']+f'/sky_{dst}.png')
def day():
    w,h=1536,768;S=.6;EL=np.radians(27);v=np.pi/2-(np.arange(h)+.5)/h*np.pi;u=(np.arange(w)+.5)/w*2*np.pi;V,Q=np.meshgrid(v,u,indexing='ij');a0=S*2*np.pi;y=np.sin(V);cx=np.cos(V)*np.cos(Q);cz=np.cos(V)*np.sin(Q);c=np.clip(cx*np.cos(EL)*np.cos(a0)+cz*np.cos(EL)*np.sin(a0)+y*np.sin(EL),-1,1);g=np.degrees(np.arccos(c));Y=np.clip(y,0,1)
    t=1-np.exp(-Y*3.4);zen=np.array([.20,.44,.98]);hor=np.array([1.12,1.34,1.58]);a=hor*(1-t[...,None])+zen*t[...,None];a*=(1+.55*(c[...,None]*.5+.5)**2)*.92
    for k,s,q in((.55,34,(1.02,1.0,.95)),(1.3,13,(1.05,1,.92)),(5,3.4,(1.05,1,.9))):a+=(k*np.exp(-(g/s)**1.25))[...,None]*np.array(q)
    # high cloud: noise on a plane 1 unit up, drawn out along the wind
    rg=np.random.default_rng(12);G=rg.random((256,256))
    def vn(x,y):
        i=np.floor(x).astype(int);j=np.floor(y).astype(int);f=x-i;q=y-j;f=f*f*(3-2*f);q=q*q*(3-2*q);n=lambda a,b:G[b%256,a%256];return (n(i,j)*(1-f)+n(i+1,j)*f)*(1-q)+(n(i,j+1)*(1-f)+n(i+1,j+1)*f)*q
    fb=lambda x,y,o:sum(vn(x*2.03**k+k*17.3,y*2.03**k+k*9.1)*.55**k for k in range(o))/sum(.55**k for k in range(o))
    r=1/np.maximum(Y+.075,.02);px=cx*r;pz=cz*r;X=px*.86+pz*.5;Z=pz*.86-px*.5;wx=fb(X*.55,Z*.55,3)-.5;wz=fb(X*.55+40,Z*.55+7,3)-.5;s1=fb(X*.42+wx*2.4,Z*2.3+wz*3.8,7);big=fb(X*.33+9+wx,Z*.40+3+wz,4);fine=fb(X*1.9+wx*7,Z*9+wz*9,5)
    d=np.clip((big-.47)*4.2,0,1)*np.clip((s1-.40)*2.7,0,1)*(.60+.75*(fine-.2));d=np.clip(d,0,1)*np.clip((V-.02)/.16,0,1);d=1-np.exp(-1.5*d)
    cl=np.array([1.95,2.0,2.05])*(.78+.22*s1[...,None])+(2.4*np.exp(-g/24))[...,None];a=a*(1-d[...,None]*.80)+cl*d[...,None]*.80
    # haze bank low on the horizon
    b=np.exp(-np.clip(V,0,2)/.045)[...,None];a=a*(1-.5*b)+np.array([1.45,1.58,1.68])*.5*b*(1+.35*np.exp(-g/50))[...,None]
    return np.minimum(a+(9*(g<.55))[...,None],12)
def ground_half(a):
    h=a.shape[0];y=np.arange(h);t=np.clip((y-h*.5)/(h*.04),0,1)[:,None,None];hz=a[int(h*.485):int(h*.5)].mean((0,1));return a*(1-t)+hz*np.array([.20,.25,.17])*.5*t
a=ground_half(day());wr(a.astype(np.float32),'../site/a/forest_day.hdr');preview(a,'day',.6);print(a[:384].mean((0,1)))
if len(sys.argv)>1:sys.exit()
for n,dst,cl,grade in(('wasteland_clouds_puresky','gold',12,(1.04,1.0,.93)),):
    a=np.minimum(hdr(D+n+'/'+n+'_2k.hdr'),cl)*np.array(grade);a=shrink(a);h=a.shape[0];y=np.arange(h);t=np.clip((y-h*.5)/(h*.04),0,1)[:,None,None];hz=a[int(h*.485):int(h*.5)].mean((0,1));a=a*(1-t)+hz*np.array([.20,.25,.17])*.5*t
    wr(a.astype(np.float32),f'../site/a/forest_{dst}.hdr');L=a.mean(-1);v,u=np.unravel_index(L.argmax(),L.shape);print(dst,(u+.5)/1536,90-(v+.5)/h*180,a[:h//2].mean((0,1)))
    t=np.clip(a[:h//2+40]*(1.6 if dst=='day' else .6),0,None);t=t/(1+t*.6);Image.fromarray((np.clip(t,0,1)**(1/2.2)*255).astype('u1')).save(__import__('os').environ['TMPD']+f'/sky_{dst}.png')
