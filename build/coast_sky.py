# Skies of the coast venue, 1536 wide, all computed here (no photographs): day (white-blue Atlantic haze, small cumulus over the land, thin high streaks),
# gold (sun 9 degrees up over the sea, lit banks of altocumulus), rain (squall: torn dark cloud, bright slot low over the sea).   python3 coast_sky.py [day gold rain]
import numpy as np,sys,os
src=open('/home/user/game/build/sky.py').read().split('for src,dst')[0].replace("open('sun.py')","open('/home/user/game/build/sun.py')");exec(src)
from scipy.ndimage import gaussian_filter
w,h=1536,768;v=np.pi/2-(np.arange(h)+.5)/h*np.pi;u=(np.arange(w)+.5)/w*2*np.pi-np.pi;V,Q=np.meshgrid(v,u,indexing='ij');Y=np.clip(np.sin(V),0,1);dx=np.cos(V)*np.cos(Q);dy=np.sin(V);dz=np.cos(V)*np.sin(Q)
A=lambda *c:np.array(c,float)
def fields(seed):
    G=np.random.default_rng(seed).random((256,256))
    def vn(x,y):
        i=np.floor(x).astype(int);j=np.floor(y).astype(int);f=x-i;q=y-j;f=f*f*f*(f*(f*6-15)+10);q=q*q*q*(q*(q*6-15)+10);n=lambda a,b:G[b%256,a%256]
        return (n(i,j)*(1-f)+n(i+1,j)*f)*(1-q)+(n(i,j+1)*(1-f)+n(i+1,j+1)*f)*q
    return lambda x,y,o,g=.55:sum(vn(x*2.03**k+k*17.3,y*2.03**k+k*9.1)*g**k for k in range(o))/sum(g**k for k in range(o))
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def sun(az,el):e=np.radians(el);c=np.clip(dx*np.cos(e)*np.cos(az)+dz*np.cos(e)*np.sin(az)+dy*np.sin(e),-1,1);return c,np.degrees(np.arccos(c))
def over(a,c,al):al=np.clip(al,0,1)[...,None];return a*(1-al)+c*al
def cumulus(a,seed,sites,az,el,lit,dark,base,hazeC,scale=1):
    # heaps of soft balls on a flat base, drawn in azimuth and height; lit by the slope of their surface
    f=fields(seed);r=np.random.default_rng(seed);n1=f(Q*9,V*14,6)-.5;n2=f(Q*9+50,V*14+20,6)-.5;fine=f(Q*42,V*52,4)-.5
    qw=Q+n1*.055+fine*.008;vw=V+n2*.040+fine*.007;H=np.zeros_like(V)
    for(c,b,wd,ht)in sites:
        for k in range(int(26+wd*260)):
            t=r.normal()*.42;x=c+np.clip(t,-1.3,1.3)*wd;top=b+ht*max(.06,1-(t/1.0)**2)*(.35+.65*r.random());rad=(.010+.016*r.random())*(1-.4*abs(t))*(wd/.10)**.5*scale;y=b+(top-b)*r.random()**.8
            d=((qw-x+np.pi)%(2*np.pi)-np.pi)**2*np.cos(b)**2+(vw-y)**2;H=np.maximum(H,np.sqrt(np.clip(rad*rad-d,0,None))+.0*y)
        flat=ss(b-.004+n1.mean(),b+.006,V+n1*.008);off=np.abs((Q-c+np.pi)%(2*np.pi)-np.pi);H=np.where((off<wd*2.6)&(V<b+.03),H*flat,H)
    al=ss(.0015,.0085,H);S=gaussian_filter(H,1.6,mode=('nearest','wrap'));gy=-np.gradient(S,axis=0)/(np.pi/h);gx=np.gradient(S,axis=1)/(2*np.pi/w);l=np.sqrt(gx*gx+gy*gy+1)
    dq=((az-Q+np.pi)%(2*np.pi)-np.pi);sx=np.clip(dq,-1,1)*.7;L=np.clip((-gx*sx-gy*.75+.28)/l/np.sqrt(sx*sx+.75),0,1)
    rel=np.clip(gaussian_filter(H,9,mode=('nearest','wrap'))*24,0,1);t=np.clip(L*1.15+.18-.25*rel+n1*.25,0,1)[...,None];c=dark*(1-t)+lit*t;c=over(c,hazeC,.62*np.exp(-np.clip(V,0,2)/.10)+.12);return over(a,c,al*base)
def finish(a,dst,k,ground,cap):
    a=np.minimum(a,cap);y=np.arange(h);t=np.clip((y-h*.5)/(h*.03),0,1)[:,None,None];hz=a[int(h*.485):int(h*.5)].mean((0,1));a=a*(1-t)+hz*ground*t;wr(a.astype(np.float32),f'/home/user/game/site/a/coast_{dst}.hdr')
    t=a[:h//2+40]*k;t=t/(1+t*.6);Image.fromarray((np.clip(t,0,1)**(1/2.2)*255).astype('u1')).save(os.environ.get('TMPD','/tmp')+f'/coast_sky_{dst}.png');print(dst,os.path.getsize(f'/home/user/game/site/a/coast_{dst}.hdr'),a[:h//2].mean((0,1)).round(2))
def grad(zen,mid,hor,k1,k2):t=np.exp(-Y*k1)[...,None];s=np.exp(-Y*k2)[...,None];return zen*(1-t)+mid*(t-t*s)+hor*t*s
GRD=A(.62,.66,.68)*.55 # what lies below the horizon: half sea, half pale ground
def plane(lift):r=1/(Y+lift);return dx*r,dz*r
def day():
    az,el=.95,50;c,g=sun(az,el);a=grad(A(.13,.36,1.0),A(.40,.80,1.45),A(1.25,1.50,1.68),2.2,8.0);a*=(1+.35*(c[...,None]*.5+.5)**2)
    for k,s,q in((.5,38,(1.02,1.0,.95)),(1.1,15,(1.05,1,.93)),(5,3.6,(1.05,1,.9))):a+=(k*np.exp(-(g/s)**1.25))[...,None]*A(*q)
    f=fields(5);x,z=plane(.075);X=x*.8+z*.6;Z=z*.8-x*.6;wx=f(X*.5,Z*.5,3)-.5;s1=f(X*.35+wx*2,Z*1.9+wx*3,7);big=f(X*.3+9+wx,Z*.36+3,4);d=np.clip((big-.50)*4.5,0,1)*np.clip((s1-.42)*2.4,0,1)*ss(.03,.2,V)
    a=over(a,A(1.75,1.82,1.9)*(.85+.25*s1[...,None])+(2*np.exp(-g/24))[...,None],(1-np.exp(-1.3*d))*.62)
    r=np.random.default_rng(3);land=[(-1.55+(k-10)*.155+r.normal()*.05,.055+r.random()*.10,.05+r.random()*.10,.018+r.random()*.045) for k in range(20)];sea=[(1.0+k*.37+r.normal()*.1,.035+r.random()*.03,.05+.06*r.random(),.012+r.random()*.014) for k in range(-1,4)]
    a=cumulus(a,7,land+sea,az,el,A(2.55,2.5,2.42),A(.92,1.06,1.28),.95,A(1.38,1.52,1.62))
    b=np.exp(-np.clip(V,0,2)/.05)[...,None];a=a*(1-.55*b)+A(1.50,1.62,1.70)*.55*b;a=a*.92+(9*(g<.6))[...,None];finish(a,'day',.55,GRD,12)
def gold():
    az,el=1.15,9;c,g=sun(az,el);k=(c*.5+.5)[...,None];a=grad(A(.13,.24,.52),A(.52,.62,.86),A(1.15,.86,.70),2.8,6.5)
    a=a*(.72+.5*k**2);lo=np.exp(-np.clip(V,0,2)/.16)[...,None];a+=lo*k**5*A(2.2,.95,.26)
    for q,s,t in((.7,46,(1.1,.62,.30)),(1.6,17,(1.15,.72,.34)),(5.5,4.2,(1.2,.86,.5))):a+=(q*np.exp(-(g/s)**1.2))[...,None]*A(*t)
    f=fields(21);x,z=plane(.06);wx=f(x*.4,z*.4,3)-.5;wz=f(x*.4+31,z*.4+8,3)-.5
    def dens(ox,oz):
        X=x+ox;Z=z+oz;b=f(X*.23+wx+4,Z*.30+wz+11,4);n=f(X*1.05+wx*2.2,Z*1.9+wz*2.4,7);return np.clip((b-.47)*4.0,0,1)*np.clip((n-.40)*3.0,0,1)
    sx,sz=np.cos(az),np.sin(az);d=dens(0,0);d2=dens(sx*.16,sz*.16);d3=dens(sx*.4,sz*.4);T=np.exp(-(d2*1.1+d3*.8))[...,None];near=np.exp(-g/40)[...,None]
    lit=A(2.3,1.12,.52)*(.42+.9*near)+A(.35,.10,.16)*(1-near);drk=A(.34,.32,.44)*(1-near*.35)+A(.55,.24,.12)*near;cl=drk*(1-T)+lit*T;a=over(a,cl,(1-np.exp(-2.4*d))*.90*ss(.015,.12,V))
    r=np.random.default_rng(8);bank=[(-3.1+i*.30+r.normal()*.08,.022+r.random()*.018,.10+.10*r.random(),.014+r.random()*.022) for i in range(21)];a=cumulus(a,9,bank,az,el,A(1.35,.82,.52),A(.42,.38,.48),.80,A(1.05,.72,.52)+0*a[0,0])
    glow=np.exp(-(g/13)**1.1)[...,None];a+=glow*A(1.5,.85,.36)*.55;b=np.exp(-np.clip(V,0,2)/.03)[...,None];a=a*(1-.5*b)+(A(.95,.66,.52)*(1-k**4)+A(2.6,1.35,.55)*k**4)*.5*b
    l=a.mean(-1,keepdims=True);a=np.clip(l+(a-l)*1.42,.01,None)*.80;a+=(10*(g<.62))[...,None]*A(1,.86,.6);finish(a,'gold',.75,GRD*A(1,.9,.85),12)
def rain():
    az,el=.95,38;c,g=sun(az,el);a=grad(A(.62,.68,.76),A(.86,.93,1.02),A(1.05,1.12,1.18),1.6,5);f=fields(33);x,z=plane(.11);wx=f(x*.5,z*.5,4)-.5;wz=f(x*.5+31,z*.5+8,4)-.5
    n=f(x*.42+wx*1.7,z*.62+wz*1.7,7);m=f(x*1.3+wx*3+5,z*1.7+wz*3,6);big=f(x*.16+3,z*.2+1,3);t=np.clip((n-.34)*2.6+(m-.5)*.8+(big-.5)*1.2,0,1)[...,None];a=a*(1-.75)+.75*(A(1.05,1.12,1.19)*(1-t)+A(.20,.245,.30)*t)
    a*=(1+.55*np.exp(-(g/45)**1.4))[...,None];sea=np.clip(np.cos(Q-1.3),0,1)**1.5;slot=np.exp(-((V-.065)/.045)**2)*sea;slot=slot*(.55+.9*(f(Q*5,V*22,5)-.2));a=over(a,A(1.55,1.62,1.62),slot*.62)
    # rain shafts under the cloud: soft slanted curtains
    sh=f((Q+V*.5)*7,V*.8,4);sh=np.clip((sh-.45)*4,0,1)*ss(.30,.10,V)*ss(-.02,.03,V)*(1-.55*sea);a=over(a,A(.47,.52,.57),sh*.62)
    b=np.exp(-np.clip(V,0,2)/.035)[...,None];a=a*(1-.55*b)+A(.72,.78,.83)*.55*b;l=a.mean(-1,keepdims=True);a=a*np.clip(.42+.62*l,.4,1.15);finish(a*.95,'rain',.8,GRD*A(.9,1,1.05),8)
for n in sys.argv[1:] or('day','gold','rain'):globals()[n]()
