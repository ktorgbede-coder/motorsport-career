# Racing helmets: a junior kart helmet (jr) and a car helmet (car), near and far version. Run: python3 build/helmet.py <out.glb> <out map.js>
# x = left, y = up, z = forward, metres, origin at the centre of the head (as the older helmet of kart0.glb).
# The outer skin is one smooth function r(direction), cut by exact outlines (visor, vents, neck) and triangulated in its own paint charts, so lines stay crisp and paint is hardly stretched.
import bpy,sys,json,struct,numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt
D=np.pi/180;A=lambda *a:np.array(a,float);nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
azel=lambda az,el:np.stack([np.sin(az*D)*np.cos(el*D),np.sin(el*D)*np.ones_like(az*1.),np.cos(az*D)*np.cos(el*D)],-1)   # az 0 = front, 90 = left
def toazel(d):return np.arctan2(d[...,0],d[...,2])/D,np.arcsin(np.clip(d[...,1],-1,1))/D
bang=lambda b,a:np.stack([np.sin(b*D)*np.ones_like(a*1.),np.cos(b*D)*np.sin(a*D),np.cos(b*D)*np.cos(a*D)],-1)          # b = angle off the middle plane, a = round the head: 0 front, 90 crown, 180 back
def tobang(d):a=np.arctan2(d[...,1],d[...,2])/D;return np.arcsin(np.clip(d[...,0],-1,1))/D,np.where(a<-90,a+360,a)

# ---------------------------------------------------------------- skin
def gauge(p,c,h,n):q=np.abs((p-c)/h);return ((q**n).sum(-1)**(1/n)-1)*min(h)
def smin(a,b,k):m=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-m)+a*m-k*m*(1-m)
def field(p,s):
    if s=='car':
        f=gauge(p,A(0,.020,-.014),A(.1275,.130,.152),2.22)                 # skull
        f=smin(f,gauge(p,A(0,-.060,.052),A(.094,.080,.112),2.5),.030)       # chin bar
        f=smin(f,gauge(p,A(0,-.058,-.020),A(.1155,.100,.122),2.8),.030)     # cheeks and nape
    else:
        f=gauge(p,A(0,.018,-.008),A(.1265,.130,.146),2.12)
        f=smin(f,gauge(p,A(0,-.056,.044),A(.092,.080,.108),2.3),.040)
        f=smin(f,gauge(p,A(0,-.056,-.012),A(.1135,.098,.120),2.5),.040)
    return f
def disp(d,s):   # soft sculpting on top, metres
    b,a=tobang(d);ab=np.abs(b);az,el=toazel(d);aa=np.abs(az);k=1. if s=='car' else .55
    o=.0032*k*ss(19,14,ab-ss(60,170,a)*3)*ss(26,42,a)*ss(196,168,a)                                 # raised spine from the forehead to the back
    line=8-.30*(aa-95)+ .0*aa                                                                        # edge that runs from behind the visor to the back and drops
    o=o-.0036*k*ss(2.0,-3.4,el-line)*ss(100,122,aa)*ss(-34,-14,el)                                    # the flank below that edge lies deeper
    o=o+.0042*k*ss(22,8,np.abs(el+27))*ss(34,8,aa)                                                   # chin bar comes to a blunt point
    o=o-.0030*k*ss(5,0,np.abs(el+22-(aa-50)*.12)-1.5)*ss(26,38,aa)*ss(84,62,aa)                       # channel along the chin bar, ends in the side vents
    return o
_c={}
def rad(d,s):
    lo=np.full(d.shape[:-1],.05);hi=np.full(d.shape[:-1],.26)
    for _ in range(26):
        m=(lo+hi)/2;ins=field(d*m[...,None],s)<0;lo=np.where(ins,m,lo);hi=np.where(ins,hi,m)
    return (lo+hi)/2+disp(d,s)
def skin(d,s,off=0.):
    d=nrm(d);u=nrm(np.cross(d,np.where(np.abs(d[...,1:2])>.9,A(0,0,1),A(0,1,0))));v=np.cross(d,u);e=.006;P=lambda q:nrm(q)*rad(nrm(q),s)[...,None]
    n=nrm(np.cross(P(d+u*e)-P(d-u*e),P(d+v*e)-P(d-v*e)));n=np.where((n*d).sum(-1,keepdims=True)<0,-n,n);p=P(d);off=np.asarray(off,float);return p+n*(off[...,None] if off.ndim else off),n

# ---------------------------------------------------------------- paint charts: two sides (distance and bearing from the ear), a strip over the crown and one over the chin. Same for both shapes
ref=lambda d:(rad(d,'car')+rad(d,'jr'))/2
SEAM=60.;NF,NT,TMAX=72,16,80.
def _tables():
    fi=np.arange(NF+1)*360/NF;th=np.linspace(0,TMAX,161);F,T=np.meshgrid(fi*D,th*D,indexing='ij');d=np.stack([np.cos(T),np.sin(T)*np.sin(F),np.sin(T)*np.cos(F)],-1);P=d*ref(d)[...,None]
    L=np.concatenate([np.zeros((NF+1,1)),np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=-1),1)],1);side=L[:,::160//NT]
    an=np.linspace(-90,270,361);P=bang(np.zeros_like(an),an);P=P*ref(P)[:,None];s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=-1))]);s=s-s[90]
    b=np.linspace(0,48,49);B,N=np.meshgrid(b,an[::5],indexing='ij');P=bang(B,N);P=P*ref(P)[...,None];t=np.concatenate([np.zeros((1,73)),np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=-1),0)],0)
    return side,s[::5],t[::6].T   # side[fi][th], s[an], t[an][b]
SIDE,SS_,TT=_tables();ANG=np.arange(73)*5-90.
def bil(T,x,y):x=np.clip(x,0,T.shape[0]-1.001);i=x.astype(int);f=x-i;y=np.maximum(y,0);j=np.minimum(y.astype(int),T.shape[1]-2);g=y-j;return (T[i,j]*(1-g)+T[i,j+1]*g)*(1-f)+(T[i+1,j]*(1-g)+T[i+1,j+1]*g)*f
def ch_side(d,sg):
    th=np.arccos(np.clip(d[...,0]*sg,-1,1))/D;fi=np.arctan2(d[...,1],d[...,2])/D%360;r=bil(SIDE,fi/360*NF,th/TMAX*NT);return np.stack([-sg*r*np.cos(fi*D),-r*np.sin(fi*D)],-1)
def ch_strip(d):b,a=tobang(d);return np.stack([np.interp(a,ANG,SS_),np.sign(b)*bil(TT,(a+90)/5,np.abs(b)/6)],-1)   # x = along, y = towards the driver's left (down in the picture): at the back the lettering stands upright when turned a quarter
def un_side(q,sg):
    r=np.hypot(q[:,0],q[:,1]);fi=np.arctan2(-q[:,1],-sg*q[:,0])/D%360;th=np.array([np.interp(R,[bil(SIDE,np.array(f/360*NF),np.array(j*1.)) for j in range(NT+1)],np.arange(NT+1)*TMAX/NT) for f,R in zip(fi,r)]);return np.stack([sg*np.cos(th*D),np.sin(th*D)*np.sin(fi*D),np.sin(th*D)*np.cos(fi*D)],-1)
def un_strip(q):
    a=np.interp(q[:,0],SS_,ANG);b=np.array([np.interp(abs(t),[bil(TT,np.array((x+90)/5),np.array(j*1.)) for j in range(9)],np.arange(9)*6.) for x,t in zip(a,q[:,1])])*np.sign(q[:,1]);return bang(b,a)
CH=['L','R','crown','chin']
def chart_of(d):b,a=tobang(d);return np.where(b>90-SEAM,0,np.where(b<SEAM-90,1,np.where(a<4,3,2)))
def proj(d,c):return ch_side(d,1 if c==0 else -1) if c<2 else ch_strip(d)

# ---------------------------------------------------------------- outlines
def smooth(P,n=10,closed=True):
    P=np.asarray(P,float);m=len(P);o=[]
    for i in range(m if closed else m-1):
        a,b,c,d=[P[(i+k)%m] if closed else P[min(max(i+k,0),m-1)] for k in(-1,0,1,2)]
        for t in np.arange(n)/n:o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-3*c+d-a)*t**3))
    if not closed:o.append(P[-1])
    return np.array(o)
def visor(s): # az, el; right half mirrored
    top=[(0,20.5),(18,20.6),(36,20.6),(54,20),(70,18.2),(83,15),(92,12.6)] if s=='car' else [(0,23.5),(18,23.5),(36,23.2),(54,22),(70,19.4),(83,15.6),(92,12.8)]
    end=[(98.5,8.5),(99.5,3.5),(96,-1.6),(89,-4.6)]
    bot=[(78,-7.6),(66,-10.8),(52,-13.6),(36,-15.4),(18,-16.2),(0,-16.6)] if s=='car' else [(78,-8.2),(66,-12),(52,-15.4),(36,-17.4),(18,-18.4),(0,-18.8)]
    H=top+end+bot;return smooth(H+[(-a,e) for a,e in H[-2:0:-1]],6)
def neck(s,az): # height of the lower edge
    a=np.abs(az);y=np.interp(a,[0,25,50,75,100,130,155,180],[-.129,-.1275,-.1235,-.120,-.119,-.114,-.106,-.103] if s=='car' else [-.123,-.122,-.120,-.118,-.117,-.114,-.110,-.108]);k=np.ones(9)/9
    return y
def neck_curve(s,n=120):
    az=np.linspace(-180,180,n,endpoint=False);y=neck(s,az);y=np.array([np.mean([neck(s,(a+q+180)%360-180) for q in range(-12,13,4)]) for a in az]);lo=np.full(n,-75.);hi=np.full(n,-20.)
    for _ in range(26):m=(lo+hi)/2;d=azel(az,m);h=rad(d,s)*d[:,1];lo=np.where(h<y,m,lo);hi=np.where(h<y,hi,m)
    return az,(lo+hi)/2
def slot(c,l,w,rot=0,n=20,p=2.6,taper=0): # rounded slot in degrees
    t=np.arange(n)/n*2*np.pi;x=np.sign(np.cos(t))*np.abs(np.cos(t))**(2/p)*l/2;y=np.sign(np.sin(t))*np.abs(np.sin(t))**(2/p)*w/2*(1+taper*x/l*2);c_,s_=np.cos(rot*D),np.sin(rot*D);return np.stack([c[0]+x*c_-y*s_,c[1]+x*s_+y*c_],-1)
def holes(s): # (plane, outline, depth, kind)
    H=[('ae',visor(s),.0052,'visor')];car=s=='car'
    if car:
        H+=[('ae',slot((0,-24.6),25,5.0,0,26,3.4),.008,'vent')]
        for g in(1,-1):
            H+=[('ae',slot((g*56,-22.4),17,5.0,g*7,22,2.8,-.45*g),.008,'vent'),('ba',slot((g*7.6,49),14,4.8,90,18,2.5,.5),.007,'vent'),('ba',slot((g*10.5,179),6.5,10,90,18,2.6),.008,'vent')]
    else:
        for g in(1,-1):H+=[('ae',slot((g*11,-27),13,4.6,g*-4,20,2.8),.008,'vent'),('ba',slot((g*8.5,48),10,4.2,90,16,2.4),.006,'vent'),('ba',slot((g*9,182),4.6,9,90,14,2.4),.006,'vent')]
    return H
todir=lambda pl,q:azel(q[:,0],q[:,1]) if pl=='ae' else bang(q[:,0],q[:,1])
def inpoly(P,q): # crossing test
    x,y=q[:,0],q[:,1];r=np.zeros(len(q),bool);a=P;b=np.roll(P,-1,0)
    for (x0,y0),(x1,y1) in zip(a,b):r^=((y0>y)!=(y1>y))&(x<(x1-x0)*(y-y0)/((y1-y0) if y1!=y0 else 1e-12)+x0)
    return r
def resample(d,h,s,closed=True): # even steps of about h metres on the skin
    p=d*rad(d,s)[:,None];q=np.concatenate([p,p[:1]]) if closed else p;l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]);n=max(6 if closed else 1,int(round(l[-1]/h)));t=np.linspace(0,l[-1],n+1)[:n if closed else n+1];return nrm(np.stack([np.interp(t,l,q[:,k]) for k in range(3)],-1))
def cut(d): # add the points where a closed outline crosses from one paint chart to the next
    o=[];f=lambda q:q[0]
    lim=np.sin((90-SEAM)*D)
    for i in range(len(d)):
        a,b=d[i],d[(i+1)%len(d)];o.append(a);ts=[]
        for L in(lim,-lim):
            if (a[0]-L)*(b[0]-L)<0:ts.append(((L-a[0])/(b[0]-a[0]),L))
        for t,L in sorted(ts):
            q=a+(b-a)*t;yz=q[1:]/np.linalg.norm(q[1:])*np.sqrt(1-L*L);o.append(A(L,*yz))
    o=np.array(o);keep=[i for i in range(len(o)) if not(abs(abs(o[i][0])-lim)>1e-9 and any(np.linalg.norm(o[i]-o[j%len(o)])<.012 and abs(abs(o[j%len(o)][0])-lim)<1e-9 for j in(i-1,i+1)))];return o[keep]

# ---------------------------------------------------------------- meshes. paint: position, normal, uv, shade; hard: + colour, metal, roughness, part
class Mesh:
    def __init__(s):s.p=[];s.n=[];s.u=[];s.c=[];s.r=[];s.f=[];s.k=0
    def add(s,p,n,f,u=None,c=(0,0,0,0),r=(.5,1,0)):
        p=np.asarray(p,float).reshape(-1,3);m=len(p);n=np.asarray(n,float).reshape(-1,3);s.p.append(p);s.n.append(nrm(n));s.u.append(np.zeros((m,2)) if u is None else np.asarray(u,float).reshape(-1,2));C=np.asarray(c,float);s.c.append(np.broadcast_to(C,(m,4)));R=np.asarray(r,float);s.r.append(np.broadcast_to(R,(m,3)))
        F=np.asarray(f,int).reshape(-1,3);g=np.cross(p[F[:,1]]-p[F[:,0]],p[F[:,2]]-p[F[:,0]]);w=(g*(s.n[-1][F].sum(1))).sum(-1)<0;F=np.where(w[:,None],F[:,[0,2,1]],F);F=F[np.linalg.norm(g,axis=1)>1e-11];s.f.append(F+s.k);s.k+=m
    def out(s):return [np.concatenate(x) for x in(s.p,s.n,s.u,s.c,s.r,s.f)]
def grid(m,n,wrap=False):
    f=[]
    for i in range(m-1):
        for j in range(n if wrap else n-1):a=i*n+j;b=i*n+(j+1)%n;f+=[(a,b,b+n),(a,b+n,a+n)]
    return f
def loft(M,L,c,r,wrap=True,flip=False,cap=False): # rings of points -> smooth surface
    L=np.asarray(L);m,n=L.shape[:2];du=(np.roll(L,-1,1)-np.roll(L,1,1)) if wrap else np.gradient(L,axis=1);dv=np.gradient(L,axis=0);N=np.cross(du,dv);N=-N if flip else N;M.add(L,N,grid(m,n,wrap),None,c,r)
def tube(M,P,rr,c,r,seg=8,closed=True,nn=None): # along P; nn = outward normals for the frame, rr = (across, up)
    P=np.asarray(P);T=nrm((np.roll(P,-1,0)-np.roll(P,1,0)) if closed else np.gradient(P,axis=0));U=nn if nn is not None else np.broadcast_to(A(0,1,0),P.shape);U=nrm(U-T*(U*T).sum(-1,keepdims=True));W=np.cross(T,U);a=np.arange(seg)/seg*2*np.pi;ru,rw=rr if hasattr(rr,'__len__') else (rr,rr)
    q=P[:,None]+U[:,None]*(np.cos(a)*ru)[None,:,None]+W[:,None]*(np.sin(a)*rw)[None,:,None];n=U[:,None]*(np.cos(a)/ru)[None,:,None]+W[:,None]*(np.sin(a)/rw)[None,:,None]
    if closed:q=np.concatenate([q,q[:1]]);n=np.concatenate([n,n[:1]])
    M.add(q,n,grid(len(q),seg,True),None,c,r)
def lathe(M,o,ax,prof,c,r,seg=20): # turned part; prof (height, radius); hard edges kept
    ax=nrm(ax);u=nrm(np.cross(ax,A(0,1,.01)));v=np.cross(ax,u);a=np.arange(seg)/seg*2*np.pi;ring=np.cos(a)[:,None]*u+np.sin(a)[:,None]*v
    for (h0,r0),(h1,r1) in zip(prof[:-1],prof[1:]):
        n=ring*(h1-h0)-ax*(r1-r0);q=np.stack([o+ax*h0+ring*r0,o+ax*h1+ring*r1]);M.add(q,np.stack([n,n]) if (h1-h0)>=0 else np.stack([n,n]),grid(2,seg,True),None,c,r)
def box(M,o,X,Y,Z,h,c,r,b=.0): # edges along X,Y,Z; half sizes h
    X,Y,Z=map(nrm,(X,Y,Z));ax=[X,Y,Z]
    for i in range(3):
        for g in(1,-1):
            n=ax[i]*g;a,b_=ax[(i+1)%3]*h[(i+1)%3],ax[(i+2)%3]*h[(i+2)%3];q=[o+n*h[i]+a*s+b_*t for s,t in((-1,-1),(1,-1),(1,1),(-1,1))];M.add(q,[n]*4,[(0,1,2),(0,2,3)],None,c,r)

# colours: linear rgb + metal; (roughness, shade, part). part 0 plain, 1 visor, 2 team metal (pivots, posts), 3 cloth
RUB=((.012,.012,.0125,0),(.72,1,0));DARK=((.006,.006,.0065,0),(.85,.6,0));MESH=((.028,.028,.030,.3),(.55,.7,0));CLOTH=((.030,.030,.033,0),(.95,1,3));CARB=((.020,.020,.022,0),(.26,1,0));ANO=((.8,.8,.8,1),(.30,1,2));STEEL=((.55,.55,.56,1),(.28,1,0));WEB=((.045,.045,.050,0),(.88,1,3))
VIS=lambda d,s,off=.0008:skin(d,s,off)
def build(s,far):
    h=.0144 if not far else .044;P,H=Mesh(),Mesh();hs=holes(s);car=s=='car'
    if far:hs=hs[:1]
    # outlines as directions
    loops=[]
    for pl,q,dep,kind in hs:
        d=cut(resample(todir(pl,smooth(q,6) if kind!='visor' else q),(.0100 if kind=='visor' else .0064) if not far else .034,s));loops.append(dict(d=d,q=q,pl=pl,dep=dep,kind=kind))
    az,el=neck_curve(s);nd=cut(resample(azel(az,el),.0170 if not far else .046,s));nel=lambda a:np.interp((a+180)%360-180,np.append(az,180),np.append(el,el[0]))
    alld=[l['d'] for l in loops]+[nd];lim=np.sin((90-SEAM)*D)
    def dom(d): # inside the skin?
        a,e=toazel(d);ok=e>nel(a);b,g=tobang(d)
        for l in loops:ok&=~inpoly(l['q'] if l['kind']=='visor' else smooth(l['q'],6),np.stack([a,e] if l['pl']=='ae' else [b,g],-1))
        return ok
    seams=[]
    for sg in(1,-1): # the two circles between the charts, with the points of the outlines that lie on them
        n=int(360/(4.6 if not far else 14.4));base=list(np.arange(n)*360/n-90);x=[tobang(q)[1] for d in alld for q in d if abs(q[0]-sg*lim)<1e-9];base=[b for b in base if all(abs((b-y+180)%360-180)>2.4 for y in x)]+[float(y) for y in x];base=np.sort(np.array(base));seams.append(bang(np.full(len(base),sg*(90-SEAM)),base))
    for c in range(4):
        V=[];E=[];dirs=[]
        def put(d,seg):
            k=len(dirs);dirs.extend(d)
            for a,b in seg:E.append((k+a,k+b))
        for d in alld:
            n=len(d);mid=nrm(d+np.roll(d,-1,0));ok=chart_of(mid)==c;put(d,[(i,(i+1)%n) for i in range(n) if ok[i]]);
        use=seams if c>1 else [seams[c]]
        for q in use:
            n=len(q);mid=nrm(q+np.roll(q,-1,0));a=tobang(mid)[1];ok=dom(mid)&((c<2)|((a<4)==(c==3)));put(q,[(i,(i+1)%n) for i in range(n) if ok[i]])
        used=sorted({i for e in E for i in e});re={u:i for i,u in enumerate(used)};E=[(re[a],re[b]) for a,b in E];dirs=np.array([dirs[i] for i in used]);U=proj(dirs,c) if c<2 else ch_strip(dirs)
        # merge points that belong to an outline and to a seam
        key={};mp=[]
        for i,u in enumerate(U):
            k=next((j for j,w in key.items() if np.hypot(*(w-u))<1e-5),None)
            if k is None:key[i]=u;k=i
            mp.append(k)
        E=[(mp[a],mp[b]) for a,b in E if mp[a]!=mp[b]]
        lo,hi=U.min(0),U.max(0);g=[(x+(j%2)*h/2,y) for j,y in enumerate(np.arange(lo[1],hi[1],h*.866)) for x in np.arange(lo[0],hi[0],h)];g=np.array(g).reshape(-1,2)
        gd=un_side(g,1 if c==0 else -1) if c<2 else un_strip(g);ok=dom(gd)&(chart_of(gd)==c);near=np.sqrt(((g[:,None]-U[None])**2).sum(-1)).min(1);seglen=h*.52;g=g[ok&(near>seglen)];Q=np.concatenate([U,g])
        r=delaunay_2d_cdt([Vector(q) for q in Q],E,[],0,1e-7);W=np.array([tuple(v) for v in r[0]]);F=np.array([f for f in r[2]]);org=r[3]
        ce=W[F].mean(1);cd=un_side(ce,1 if c==0 else -1) if c<2 else un_strip(ce);F=F[dom(cd)&(chart_of(cd)==c)]
        # exact directions of the outline points
        dd=un_side(W,1 if c==0 else -1) if c<2 else un_strip(W)
        for i,o in enumerate(org):
            for j in o:
                if j<len(dirs):dd[i]=dirs[j]
        us=np.unique(F);im=np.full(len(W),-1);im[us]=np.arange(len(us));p,n=skin(dd[us],s);P.add(p,n,im[F],place(W[us],c),r=(0,1,0))
    # edges of the openings: a small painted rounding, below that black
    for l in loops:
        d=l['d'];n=len(d);p,nn=skin(d,s);T=nrm(np.roll(p,-1,0)-np.roll(p,1,0));I=np.cross(nn,T);cen=p.mean(0);I=np.where(((cen-p)*I).sum(-1,keepdims=True).mean()<0,-I,I);b=.0011;p1=p+I*b*.35-nn*b*.4;p2=p+I*b-nn*b*1.3;mid=nrm(d+np.roll(d,-1,0));cc=chart_of(mid)
        n1=nrm(nn+I*.8);n2=nrm(nn*.25+I)
        for i in range(n):
            j=(i+1)%n;c=cc[i];u=place(np.stack([proj(d[[i]],c)[0],proj(d[[j]],c)[0]]),c)
            if far:P.add([p[i],p[j],p2[j],p2[i]],[nn[i],nn[j],n2[j],n2[i]],[(0,1,2),(0,2,3)],[u[0],u[1],u[1],u[0]],r=(0,.8,0))
            else:P.add([p[i],p[j],p1[j],p1[i],p2[j],p2[i]],[nn[i],nn[j],n1[j],n1[i],n2[j],n2[i]],[(0,1,2),(0,2,3),(3,2,4),(3,4,5)],[u[0],u[1],u[1],u[0],u[1],u[0]],r=(0,.85,0))
        if l['kind']=='vent':
            q=p2-nn*l['dep'];loft(H,[p2,q],DARK[0],DARK[1],flip=((np.cross(np.roll(p2,-1,0)-p2,-nn)*I).sum()<0));m=q.mean(0);N=nrm(nn.mean(0));H.add(np.concatenate([q,[m]]),np.broadcast_to(N,(n+1,3)),[(i,(i+1)%n,n) for i in range(n)],None,MESH[0],MESH[1])
            if n>=16 and not far: # two fins across the opening
                a0,a1=np.argmax(((q-m)*T.mean(0)).sum(-1)),0;ax=nrm(np.linalg.svd(p-p.mean(0))[2][0]);L=((p-m)*ax).sum(-1);w=nrm(np.cross(N,ax));W_=((p-m)*w).sum(-1)
                for t in(-.36,0,.36):
                    k=t*(L.max()-L.min());box(H,m+ax*k+N*l['dep']*.55,ax,w,N,(.0009,(W_.max()-W_.min())*.44,l['dep']*.5),CARB[0],CARB[1])
        else:
            q=p2-nn*.006;loft(H,[p2,q],DARK[0],DARK[1],flip=((np.cross(np.roll(p2,-1,0)-p2,-nn)*I).sum()<0))
            if not far:tube(H,p+I*.0016-nn*.0014,.0011,*RUB,seg=3,nn=nn)
    # visor: lies flush in its opening, 2 mm gap filled by the seal, rounded edge
    vq=visor(s);vd=resample(azel(vq[:,0],vq[:,1]),.0100 if not far else .034,s);p,nn=skin(vd,s);T=nrm(np.roll(p,-1,0)-np.roll(p,1,0));I=np.cross(nn,T);I=np.where((I*(p.mean(0)-p)).sum()<0,-I,I)
    e0=nrm(p+I*.0026-nn*.0008);e1=nrm(p+I*.0040)
    ae=lambda d:np.stack(toazel(d),-1);B=ae(e1);hv=.0195 if not far else .055;aa=np.arange(-100,101,hv/.137/D);g=np.array([(a+(k%2)*(aa[1]-aa[0])/2,e) for k,e in enumerate(np.arange(-20,26,hv/.15/D*.866)) for a in aa]);ok=inpoly(B,g);K=A(.0024,.0026)
    near=np.sqrt((((g[:,None]-B[None])*K)**2).sum(-1)).min(1);g=g[ok&(near>hv*.5)];Q=np.concatenate([B,g]);nb=len(B);r=delaunay_2d_cdt([Vector(q*K) for q in Q],[(i,(i+1)%nb) for i in range(nb)],[],0,1e-8);W=np.array([tuple(v) for v in r[0]])/K;F=np.array(r[2]);F=F[inpoly(B,W[F].mean(1))]
    vuv=lambda q:np.stack([q[:,0]*D*.137,q[:,1]*D*.150],-1);p1,n1=VIS(azel(W[:,0],W[:,1]),s);H.add(p1,n1,F,vuv(W),(.012,.014,.02,.8),(.03,1,1))
    a_,na=VIS(e1,s);b_,nb_=skin(e0,s,.0002);c_=b_-nb_*.0032;Lq=np.stack([a_,b_]);no=np.stack([na,nrm(na*.35-I)]);H.add(Lq,no,grid(2,nb,True),np.tile(vuv(B),(2,1)),(.012,.014,.02,.8),(.05,.8,1));H.add(np.stack([b_,c_]),np.stack([-I,-I]),grid(2,nb,True),np.tile(vuv(B),(2,1)),(.012,.014,.02,.8),(.10,.35,1))
    # printed strip along the top of the visor: part of the painted mesh
    n=25 if not far else 9;top=np.linspace(-63,63,n);tp=np.array([np.interp(abs(a),vq[:len(vq)//2,0][np.argsort(vq[:len(vq)//2,0])],0*vq[:len(vq)//2,0]) for a in top]);up=np.array([max(e for q,e in zip(vq[:,0],vq[:,1]) if abs(q-a)<3.2) for a in top]);up=np.convolve(np.pad(up,2,'edge'),np.ones(5)/5,'valid')-1.5;hgt=7.1-1.9*(np.abs(top)/63)**2
    if s=='jr':up=up-.2
    rows=[(up,0.),(up-hgt*.5,.5),(up-hgt,1.)];q=np.concatenate([azel(top,e) for e,_ in rows]);p,nn=skin(q,s,.0011);uv=np.array([strip_uv((a/63+1)/2,v) for _,v in rows for a in top]);P.add(p,nn,grid(3,n),uv,r=(0,1,0))
    # neck: rubber bead on the edge, padding roll, dark lining inside
    p,nn=skin(nd,s);None if far else tube(H,p-nn*.0012,(.0030,.0026),*RUB,seg=6,nn=nn)
    inn=nrm(p*A(-1,0,-1));k=6 if not far else 4;roll=p+inn*.0135+A(0,.0030,0);tube(H,roll if not far else roll[::1],(.0105,.0120),*CLOTH,seg=k,nn=nrm(-inn))
    if not far:
        rings=[p+inn*(.020+.010*i)+A(0,.012+.020*i,0) for i in(0,1.5,3)];loft(H,rings,CLOTH[0],(.95,.45,3),flip=True)
        for g in(1,-1): # chin strap: a flat band under the jaw, with its ring
            path=smooth([(g*.080,-.112,.018),(g*.074,-.124,.030),(g*.052,-.1335,.042),(g*.022,-.1385,.050),(0,-.139,.052)],4,False);T=nrm(np.gradient(path,axis=0));up=nrm(np.cross(T,A(0,0,1)));up=np.where(up[:,1:2]>0,up,-up);tube(H,path,(.0012,.0095),*WEB,seg=6,closed=False,nn=up)
        tube(H,A(.030,-.1385,.047)+.0095*np.stack([np.zeros(12)+np.cos(np.arange(12)/12*6.283)*.5,np.cos(np.arange(12)/12*6.283)*.12,np.sin(np.arange(12)/12*6.283)],-1),.0013,*STEEL,seg=6)
    # pivots of the visor
    for g in(1,-1):
        d=azel(A(g*92.),A(4.2))[0:1];p,nn=skin(d,s);p,nn=p[0],nn[0]
        if far:lathe(H,p,nn,[(0,.0112),(.0034,.0100),(.0034,0)],*ANO,seg=7);continue
        lathe(H,p,nn,[(-.001,.0128),(.0022,.0126),(.0030,.0118),(.0030,.0094)],*CARB,seg=16);lathe(H,p,nn,[(.0030,.0094),(.0044,.0088),(.0048,.0080),(.0048,.0046),(.0026,.0040),(.0026,0)],*ANO,seg=16)
        for t in range(6):a=t*np.pi/3;u=nrm(np.cross(nn,A(0,1,0)));v=np.cross(nn,u);lathe(H,p+(u*np.cos(a)+v*np.sin(a))*.0064+nn*.0046,nn,[(0,.0008),(.0004,.0006),(.0004,0)],*DARK,seg=6)
    if not far:
        # tab that lifts the visor and the pull tab of the tear-off films
        d=azel(A(26.),A(vq[:,1].min()+3.2));p,nn=VIS(d,s);u=nrm(np.cross(A(0,1,0),nn[0]));box(H,p[0]+nn[0]*.0022,u,np.cross(nn[0],u),nn[0],(.0095,.0022,.0026),*CARB)
        d=azel(A(-73.),A(4.));p,nn=VIS(d,s);u=nrm(np.cross(A(0,1,0),nn[0]));v=np.cross(nn[0],u);w=nrm(-u+nn[0]*.42);box(H,p[0]+w*.007+nn[0]*.0016,w,v,np.cross(w,v),(.0075,.0052,.00035),(.16,.165,.175,0),(.25,1,0))
        for a in(-79,79):
            d=azel(A(a*1.),A(3.8));p,nn=VIS(d,s);lathe(H,p[0],nn[0],[(0,.0034),(.0016,.0034),(.0020,.0028),(.0020,0)],*STEEL,seg=12)
    # rear spoiler: a blade across the back, painted with the shell
    e=[26,27.5,28.8,30.0] if car else [24,28,30.];top=[-46,-38,-e[-1]+0,-20,-8,0,8,20,30,38,46];bs=np.unique(np.round(np.concatenate([np.linspace(-46,46,17 if not far else 5),[-30,30]]),3));wd=46.
    a0=151 if car else 158;ht=(.0150 if car else .0085);ln=26. if car else 18.
    def sect(b):
        k=max(0,1-(abs(b)/wd)**2.6);a1=a0+abs(b)*.16;hh=ht*k**.8;return [(a1-ln*t,hh*(1-t)**1.9) for t in((1,.72,.48,.27,.1,0) if not far else (1,.4,0))],[(a1+.35,hh*.93),(a1+.2,hh*.80),(a1-1.5,hh*.35),(a1-2.4,-.0006)] if not far else [(a1+.3,hh*.85),(a1-2.,-.0006)]
    for side in(0,1): # upper face, then the edge and the underside
        for sg,c in((1,0),(0,2),(-1,1)):
            cols=[b for b in bs if (b>=30-1e-6 if c==0 else b<=-30+1e-6 if c==1 else abs(b)<=30+1e-6)];S=[sect(b)[side] for b in cols];pp=[];uu=[]
            for b,L in zip(cols,S):
                aa=A(*[x[0] for x in L]);o=A(*[x[1] for x in L]);d=bang(np.full(len(aa),b),aa);x,_=skin(d,s,o+.0002);pp.append(x);uu.append(place(ch_side(d,1 if c==0 else -1) if c<2 else ch_strip(d),c))
            pp=np.array(pp);N=np.cross(np.gradient(pp,axis=0),np.gradient(pp,axis=1));N=nrm(N);ref_=(nrm(pp) if side==0 else np.broadcast_to(A(0,-.75,-.65),pp.shape));N=np.where((N*ref_).sum(-1,keepdims=True)<0,-N,N);P.add(pp,N,grid(len(cols),pp.shape[1]),np.array(uu),r=(0,1 if side==0 else .7,0))
    # diffuser at the nape: black, with fins
    if not far:
        bs=np.linspace(-34,34,13);hd=.012 if car else .0085
        def dif(b):
            k=max(0,1-(abs(b)/35)**3);lo=tobang(azel(A(180-b*1.18),nel(A(180.-b*1.18))))[1][0]-1.2;return [(lo-7.6,-.0040),(lo-5.4,hd*.50*k+.0008),(lo-1.2,hd*k),(lo-.8,hd*.9*k),(lo-.6,-.001)]
        pp=[]
        for b in bs:L=dif(b);d=bang(np.full(5,b),A(*[x[0] for x in L]));pp.append(skin(d,s,A(*[x[1] for x in L]))[0])
        pp=np.array(pp);loft(H,pp[:,:3],CARB[0],CARB[1],wrap=False,flip=True);loft(H,pp[:,2:],CARB[0],CARB[1],wrap=False,flip=True)
        M=H;N=H.n[-2];
        for k in(-2,-1):
            if (H.n[k]*nrm(H.p[k])).sum()<0 and k==-2:H.n[k]=-H.n[k];H.f[k]=H.f[k][:,[0,2,1]]
        if car:
            for b in(-22,-11,0,11,22):
                L=dif(b);d=bang(A(b,b)*1.,A(L[0][0]+2,L[2][0]));x,nn=skin(d,s,A(.001,hd*1.0));m=x.mean(0);z=nrm(x[1]-x[0]);n_=nrm(nn.mean(0));box(H,m+n_*.0022,z,np.cross(n_,z),n_,(np.linalg.norm(x[1]-x[0])*.5,.0009,.0036),*CARB)
        # posts for the tethers of the neck restraint: only for cars
        X=Mesh()
        if car:
            for g in(1,-1):
                d=azel(A(g*121.),A(-21.));p,nn=skin(d,s);p,nn=p[0],nn[0];lathe(X,p,nn,[(-.001,.0098),(.0016,.0096),(.0022,.0086),(.0022,.0052),(.0080,.0050),(.0084,.0072),(.0112,.0070),(.0118,.0060),(.0118,.0026),(.0100,.0022),(.0100,0)],*ANO,seg=12)
        return P,H,X
    return P,H,Mesh()

# ---------------------------------------------------------------- packing of the charts into a 3:2 picture
CW,CHT=1536,1024
lims=[]
def layout():
    b=[];
    for s in('car','jr'):
        az,el=neck_curve(s);d=azel(az,el);b.append(d)
    d=np.concatenate(b);lowS=max(ch_side(d[chart_of(d)==0],1)[:,1]);ring=np.stack([np.full(361,np.cos(SEAM*D)),np.sin(SEAM*D)*np.sin(np.arange(361)*D),np.sin(SEAM*D)*np.cos(np.arange(361)*D)],-1);q=ch_side(ring,1)
    x0,x1,y0=q[:,0].min(),q[:,0].max(),q[:,1].min();y1=min(q[:,1].max(),lowS);st=ch_strip(d[(chart_of(d)>1)]);a=np.linspace(-45,220,200);tw=ch_strip(bang(np.full(200,30.),a))[:,1].max()
    return dict(x0=x0,x1=x1,y0=y0,y1=y1,tw=tw,front=st[:,0].min(),back=st[:,0].max(),top=np.interp(15,ANG,SS_),chin=np.interp(-12,ANG,SS_))
LO=layout();G=10/2600
def place(q,c):return np.stack([OFF[c][0]+q[:,0]*PX,OFF[c][1]+q[:,1]*PX],-1)/A(CW,CHT)
g=12;VS=(1000,46) # printed strip on the visor, pixels
PX=min((CW-3*g)/(2*(LO['x1']-LO['x0'])),(CHT-3*g-VS[1])/(LO['y1']-LO['y0']+2*LO['tw']),(CW-3*g)/(LO['back']-LO['top']+LO['chin']-LO['front']))
wS=(LO['x1']-LO['x0'])*PX;OFF=[None]*4
OFF[0]=(g-LO['x0']*PX,g-LO['y0']*PX);OFF[1]=(CW-g-(-LO['x0'])*PX,g-LO['y0']*PX);yS=g*2+(LO['y1']-LO['y0'])*PX+LO['tw']*PX;OFF[2]=(g-LO['top']*PX,yS);OFF[3]=(CW-g-LO['chin']*PX,yS);VO=(268,CHT-g/2-VS[1])
strip_uv=lambda u,v:((VO[0]+(1-u)*0+u*VS[0])/CW,(VO[1]+v*VS[1])/CHT)
print('scale px/m',PX,'layout',LO,OFF,VO)

def stretch(P): # how much the paint is stretched, from the triangles
    p,n,u,c,r,f=P;a=p[f];b=u[f]*A(CW,CHT)/PX;e1,e2=a[:,1]-a[:,0],a[:,2]-a[:,0];l=np.linalg.norm(e1,axis=1);x=e1/l[:,None];y2=(e2*x).sum(1);n_=np.linalg.norm(e2-x*y2[:,None],axis=1);M=np.zeros((len(f),2,2));M[:,0,0]=l;M[:,0,1]=y2;M[:,1,1]=n_;U=np.stack([b[:,1]-b[:,0],b[:,2]-b[:,0]],-1);J=U@np.linalg.inv(M+1e-12*np.eye(2));sv=np.linalg.svd(J,compute_uv=False);ar=l*n_/2;return sv,ar
def glb(parts,path):
    bufs=[];views=[];acc=[];meshes=[];nodes=[]
    def push(a,ct,ty,norm=False,mm=False,tgt=34962):
        a=np.ascontiguousarray(a);b=a.tobytes();b+=b'\0'*(-len(b)%4);o=sum(map(len,bufs));bufs.append(b);v={'buffer':0,'byteOffset':o,'byteLength':len(b),'target':tgt}
        if tgt==34962:v['byteStride']=a.strides[0]
        views.append(v);x={'bufferView':len(views)-1,'componentType':ct,'count':len(a) if ty!='SCALAR' else a.size,'type':ty}
        if norm:x['normalized']=True
        if mm:x['min']=a[:,:3].min(0).tolist();x['max']=a[:,:3].max(0).tolist()
        acc.append(x);return len(acc)-1
    pad4=lambda a,t:np.concatenate([a,np.zeros((len(a),4-a.shape[1]),a.dtype)],1).astype(t)
    for name,(p,n,u,c,r,f) in parts.items():
        k=.2;hard=not name.endswith(('paint0','paint1'));at={'POSITION':push(pad4(np.round(p/k*32767),'<i2'),5122,'VEC3',True,True),'NORMAL':push(pad4(np.round(n*32767),'<i2'),5122,'VEC3',True)}
        if hard:at['_UM']=push(u.astype('<f4'),5126,'VEC2');at['COLOR_0']=push(np.round(np.sqrt(np.clip(c,0,1))*65535).astype('<u2'),5123,'VEC4',True);at['_PR']=push(np.concatenate([r,r[:,:1]*0],1).astype('<f4')[:,:3].copy(),5126,'VEC3')
        else:at['TEXCOORD_0']=push(np.round(np.clip(u,0,1)*65535).astype('<u2'),5123,'VEC2',True);at['_SH']=push(r[:,1:2].astype('<f4').copy(),5126,'SCALAR')
        meshes.append({'name':name,'primitives':[{'attributes':at,'indices':push(f.astype('<u2').reshape(-1,1),5123,'SCALAR',tgt=34963)}]});nodes.append({'name':name,'mesh':len(meshes)-1,'scale':[k]*3})
    B=b''.join(bufs);J=json.dumps({'asset':{'version':'2.0','generator':'build/helmet.py'},'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(B)}]},separators=(',',':')).encode();J+=b' '*(-len(J)%4);open(path,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x4E4942)+B)
if __name__=='__main__':
    out={}
    for s in('jr','car'):
        for far in(0,1):
            P,H,X=build(s,far);a,b=P.out(),H.out();out[f'{s}_paint{far}']=a;out[f'{s}_hard{far}']=b;t=len(a[5])+len(b[5])
            if X.p:out[f'{s}_hans{far}']=X.out();t+=len(out[f'{s}_hans{far}'][5])
            print(s,'far' if far else 'near','triangles',t,'(paint',len(a[5]),'hard',len(b[5]),') points',len(a[0]),len(b[0]),'size',np.round(a[0].min(0),3),np.round(a[0].max(0),3))
            if not far:sv,ar=stretch(a);k=np.argsort(sv.max(1)/np.maximum(sv.min(1),1e-9));q=(sv[:,0]/np.maximum(sv[:,1],1e-9))[k];w=np.cumsum(ar[k])/ar.sum();print('  paint: scale',np.round([np.interp(x,np.cumsum(ar[np.argsort(sv[:,0])])/ar.sum(),np.sort(sv[:,0])) for x in(.05,.5,.95)],2),'length to width, half of area under',round(float(np.interp(.5,w,q)),3),'95% under',round(float(np.interp(.95,w,q)),3))
    glb(out,sys.argv[1])
    # the same charts for the painter in js/helmets.js; radius table and outlines for the flat side view
    fi=np.arange(NF+1)*360/NF;th=np.linspace(0,TMAX+16,17);F_,T_=np.meshgrid(fi*D,th*D,indexing='ij');d=np.stack([np.cos(T_),np.sin(T_)*np.sin(F_),np.sin(T_)*np.cos(F_)],-1);R=(rad(d,'car')*1e4).round().astype(int).tolist()
    ol={}
    for s in('car','jr'):
        az,el=neck_curve(s);ol[s]={'neck':np.round(nrm(azel(az,el))*rad(azel(az,el),s)[:,None],4).tolist(),'visor':np.round(skin(azel(*visor(s).T),s)[0],4).tolist(),'vents':[np.round(skin(todir(pl,q),s)[0],4).tolist() for pl,q,_,k in holes(s) if k=='vent']}
    m={'w':CW,'h':CHT,'px':round(PX,2),'off':[[round(x,1),round(y,1)] for x,y in OFF],'split':round(OFF[3][0]+LO['front']*PX-g/2,1),'low':round(OFF[2][1]-LO['tw']*PX-g/2,1),'strip':[*VO,*VS],'tw':round(LO['tw'],4),'seam':SEAM,'side':(SIDE*1e4).round().astype(int).tolist(),'tmax':TMAX,'s':(SS_*1e4).round().astype(int).tolist(),'t':(TT*1e4).round().astype(int).tolist(),'r':R,'rmax':TMAX+16,'out':ol}
    open(sys.argv[2],'w').write('// written by build/helmet.py: how the paint charts of the helmet lie on its skin (lengths in 0.1 mm)\nexport default '+json.dumps(m,separators=(',',':'))+';\n')
