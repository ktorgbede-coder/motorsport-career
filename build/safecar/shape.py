# The body of the safety car as one formula: f(p)<0 inside. Our own GT coupe: long bonnet, short tail, cabin set back, wide rear wheel arches.
# x = driver's left, y up, z forward, metres. Axles at z 1.38 and -1.42 (js/safety.js). Built from side view, plan view and section, joined with real edge radii.
import numpy as np
from scipy.interpolate import PchipInterpolator,CubicSpline
FA,RA=1.38,-1.42;RF,RR=.347,.355;AF,AR=.382,.392
def cu(P,k='p'):
    a=np.array(sorted(P),float);f=(PchipInterpolator if k=='p' else CubicSpline)(a[:,0],a[:,1]);lo,hi=a[0,0],a[-1,0];return lambda z:f(np.clip(z,lo,hi))
def rmax(a,b,r):       # the harder of the two, with a round edge of radius r
    u,v=np.maximum(a+r,0),np.maximum(b+r,0);return np.minimum(np.maximum(a,b),-r)+np.sqrt(u*u+v*v)
def rmin(a,b,r):return -rmax(-a,-b,r)
gs=lambda x,m,s:np.exp(-((x-m)/s)**2)
def sst(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
# bonnet, belt and tail deck on the centre line
HC=cu([(-2.4,.955),(-2.2,.958),(-1.95,.955),(-1.5,.945),(-1,.93),(-.4,.92),(.2,.925),(.72,.925),(1.05,.893),(1.4,.850),(1.75,.792),(2.0,.733),(2.15,.683),(2.3,.62)],'c')
# half width at the widest height
WM=cu([(-2.35,.90),(-2.1,.945),(-1.8,.975),(-1.42,.992),(-1.05,.972),(-.65,.930),(-.1,.912),(.45,.918),(.95,.948),(1.38,.970),(1.75,.955),(2.05,.915),(2.35,.86)],'c')
# height of the wing crest above the bonnet, and where it runs
CR=cu([(-2.4,-.05),(-2.15,-.035),(-1.9,-.005),(-1.45,.022),(-1.0,-.02),(-.5,-.085),(.1,-.092),(.6,-.070),(1.0,-.022),(1.38,.012),(1.7,.010),(1.95,-.010),(2.2,-.045)],'c')
CX=cu([(-2.3,.66),(-1.45,.80),(-.6,.78),(.4,.78),(1.38,.76),(1.9,.70),(2.2,.62)],'c')
RT=cu([(-2.3,.045),(-1.9,.09),(-1.42,.135),(-.9,.10),(-.3,.062),(.5,.060),(1.0,.09),(1.38,.115),(1.9,.10),(2.3,.06)])
ZF=cu([(0,2.265),(.25,2.252),(.5,2.205),(.68,2.130),(.80,2.035),(.90,1.90),(.98,1.70)],'c')      # front in plan
ZR=cu([(0,-2.235),(.4,-2.222),(.68,-2.175),(.82,-2.105),(.92,-1.98),(1.0,-1.78)],'c')             # tail in plan
SF=cu([(.08,-.02),(.18,-.004),(.30,.010),(.44,.010),(.55,-.008),(.64,-.040),(.72,-.10),(.80,-.20)],'c')   # front in side view
SR=cu([(.10,.17),(.22,.10),(.32,.035),(.42,.004),(.55,.012),(.68,.040),(.80,.046),(.90,.012),(.955,-.018),(1.1,-.02)],'c')
RO=cu([(-2.3,.89),(-2.08,.942),(-1.8,1.005),(-1.45,1.090),(-1.1,1.168),(-.75,1.225),(-.45,1.256),(-.18,1.266),(.03,1.250),(.16,1.215)],'c')      # roof line
WS=lambda z:.922+(.735-z)*.475+.055*np.sin(np.clip((.735-z)/.62,0,1)*np.pi)      # windscreen, a little domed
CB=cu([(-2.3,.36),(-1.9,.50),(-1.45,.625),(-1.0,.715),(-.5,.755),(0,.765),(.4,.755),(.8,.70)],'c')          # cabin half width at the belt
def top(x,z):
    cx=CX(z);h=HC(z);t=np.clip(x/cx,0,1.6);c=CR(z)
    y=h+c*sst(.35,1.0,t)-.05*np.maximum(t-1,0)**2*4-.010*(x/.7)**2
    y=y+.010*(sst(.46,.34,x)-.5)*sst(.75,1.15,z)*sst(2.24,1.8,z)      # the middle of the bonnet stands a little higher, with a clear edge
    return y
def side(y,z):
    w=WM(z);u=np.clip((.56-y)/.42,0,1.3);v=np.clip((y-.56)/.36,0,1.4)
    fa=np.hypot(z-FA,y-RF);ra=np.hypot(z-RA,y-RR);lip=.016*gs(fa,AF+.012,.050)+.020*gs(ra,AR+.014,.055)
    door=sst(-.98,-.55,z)*sst(1.0,.62,z)
    yl=.640+.05*sst(.8,-1.0,z)                                                  # the crease through the door
    return w-.050*u**2-.085*v**2+lip-door*(.026*gs(y,.44,.13))+.0065*np.tanh((y-yl)/.012)*door-.004*door+.018*door*sst(.24,.17,y)
def cabin(x,y,z):
    w=CB(z)-(y-.92)*(.46+.18*sst(-.6,-1.9,z))-.028*np.clip((y-.95)/.3,0,1.2)**2
    fs=(x-w)*.90;fr=(y-RO(z)+.030*(x/.55)**2)*.96
    fw=(y-WS(z)+.10*(x/.62)**2*.62)*.90                                         # the screen bends round to the pillars
    f=rmax(fr,fw,.03);return np.maximum(rmax(f,fs,.055),.80-y)
def hull(x,y,z):
    ft=(y-top(x,z))*.97;fs=x-side(y,z);f=rmax(ft,fs,RT(z))
    ff=(z-ZF(x)-SF(y))*.93;f=rmax(f,ff,.034+.03*sst(.4,.8,x));fr=(ZR(x)+SR(y)-z)*.95;f=rmax(f,fr,.022+.03*sst(.55,.85,x)*1)
    bot=.135+.10*sst(-1.75,-2.25,z);return rmax(f,bot-y,.018)
def rbox(a,b,ha,hb,r):
    u,v=np.abs(a)-ha+r,np.abs(b)-hb+r;return np.hypot(np.maximum(u,0),np.maximum(v,0))+np.minimum(np.maximum(u,v),0)-r
def poly(u,v,P,r=0):   # signed distance to a polygon with corners rounded by r (P already drawn smaller by r)
    P=np.asarray(P,float);d=np.full(np.shape(u),1e9);s=np.ones(np.shape(u))
    for i in range(len(P)):
        a,b=P[i],P[i-1];ex,ey=b-a;wx,wy=u-a[0],v-a[1];t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1);d=np.minimum(d,np.hypot(wx-ex*t,wy-ey*t))
        c1,c2,c3=v>=a[1],v<b[1],ex*wy>ey*wx;k=(c1&c2&c3)|(~c1&~c2&~c3);s=np.where(k,-s,s)
    return s*d-r
grille=lambda x,y:poly(x,y,[(-.60,.215),(-.51,.405),(-.36,.445),(.36,.445),(.51,.405),(.60,.215)],.028)
inlet=lambda x,y:poly(x,y,[(.755,.225),(.715,.375),(.80,.420),(.855,.40),(.865,.235)],.014)
def holes(x,y,z):
    f=np.full(np.broadcast(x,y,z).shape,1e3)
    for zc,yc,r in((FA,RF,AF),(RA,RR,AR)):f=np.minimum(f,np.maximum(np.hypot(z-zc,y-yc)-r,.56-x))
    g=np.maximum(grille(x,y),2.10-z);f=np.minimum(f,g);f=np.minimum(f,np.maximum(inlet(x,y),1.90-z))
    # opening behind the front wheel, and the bay for the plate and the diffuser at the back
    v=poly(z,y,[(.905,.36),(.845,.60),(.79,.655),(.80,.52),(.845,.36)],.010);f=np.minimum(f,np.maximum(v,.89-x))
    p=rbox(x,y-.635,.275,.070,.02);f=np.minimum(f,np.maximum(p,z+2.165))
    q=poly(x,y,[(-.72,.10),(-.60,.335),(.60,.335),(.72,.10)],.02);f=np.minimum(f,np.maximum(q,z+2.02));return f
def F(x,y,z):
    x=np.abs(x);c=np.maximum(cabin(x,y,z),-2.13-z+.10*(x/.4)**2*.3);return rmin(hull(x,y,z),c,.022)
def grad(p,h=.0015):
    x,y,z=p.T;g=np.stack([F(x+h,y,z)-F(x-h,y,z),F(x,y+h,z)-F(x,y-h,z),F(x,y,z+h)-F(x,y,z-h)],1)/(2*h);return g
def snap(p,n=4):
    p=p.copy()
    for _ in range(n):
        g=grad(p);d=F(*p.T);p-=(d/np.maximum((g*g).sum(1),.2))[:,None]*g*.9
    return p
