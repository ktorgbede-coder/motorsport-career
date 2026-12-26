# Evening clothes for the game's skeleton: dinner jacket with shirt, lapels, tie; trousers; gown with a long skirt. Own geometry from distance fields, no outside data.
# python3 garments.py  -> ../tmp/garm_*.npz   (then pack.py)
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
import numpy as np,bpy
from body0 import load
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
T='/home/user/game/test/gala/tmp/'
nrm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);A=np.array
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
D1=nrm(A([.643,-.766,0]));D2=nrm(A([.60,-.78,.17]));SH=A([.172,1.385,-.012]);EL=SH+D1*.262;WR=EL+D2*.245;HIP=A([.088,.93,0]);KN=A([.098,.50,.018]);AN=A([.105,.085,-.012])
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
smax=lambda a,b,k:-smin(-a,-b,k)
def cap(p,a,b,ra,rb,flat=None): # tapered limb; flat=(axis,scale) squeezes it
    ba=b-a;q=p-a;t=np.clip((q@ba)/(ba@ba),0,1);d=q-t[...,None]*ba
    if flat is not None:d=d*flat
    return np.linalg.norm(d,axis=-1)-(ra+(rb-ra)*t)
def torso(p,K,n=2.35): # K rows: y, half width, front, back
    K=A(K);y=p[...,1];f=lambda c:np.interp(y,K[:,0],K[:,c])
    from scipy.interpolate import PchipInterpolator as P
    f=lambda c:P(K[:,0],K[:,c])(np.clip(y,K[0,0],K[-1,0]))
    a,zf,zb=f(1),f(2),f(3);zc=(zf+zb)/2;b=(zf-zb)/2;x=np.abs(p[...,0])/a;z=np.abs(p[...,2]-zc)/b;r=(x**n+z**n)**(1/n)+1e-9
    l=np.hypot(p[...,0],p[...,2]-zc);R=l/r;d=(l-R)*np.where(l>1e-4,1,1);return d*.85
def field(f,lo,hi,h):
    ax=[np.arange(a,b+h,h) for a,b in zip(lo,hi)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32);return np.concatenate([f(G[i:i+24]) for i in range(0,len(G),24)]).astype(np.float32),A(lo),h
def mesh(f,lo,hi,h=.0045,smooth=0):
    d,o,h=field(f,lo,hi,h);d=np.pad(d,1,constant_values=.05);v,t,_,_=marching_cubes(d,0,spacing=(h,)*3);v=v+o-h;t=t[:,::-1]
    e=.0025;N=np.stack([f(v+A(q)*e)-f(v-A(q)*e) for q in np.eye(3)],-1);N=nrm(N);c=np.einsum('ij,ij->i',np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),N[t[:,0]]);
    if (c<0).mean()>.5:t=t[:,::-1]
    return v,t,N
def sx(p):return np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
# little pulls and folds of cloth, as a change of distance
def ridge(u,w):return np.exp(-(u/w)**2)
def sleeve_folds(p,q,seed=0,amp=.0032):
    u=(q-EL)@D2;t=(q-SH)@D1;s=np.sign(p[...,0]);an=np.arctan2(q[...,2]+.01,(q-EL)@A([.766,.643,0]));o=0
    for i,(c,a,w) in enumerate([(-.075,1.,.011),(-.045,1.35,.010),(-.018,1.6,.009),(.012,1.5,.010),(.042,1.2,.011),(.085,.7,.013),(.150,.55,.014),(.190,.7,.010),(.215,.6,.009)]):
        o=o+a*ridge(u-c-.020*np.sin(an*1.0+i*1.9+s*.7+seed)-.006*np.sin(an*3+i),w)*(.45+.55*np.cos(an-i*2.3-s-seed))
    for i,(c,a) in enumerate([(.03,.8),(.06,.9),(.095,.6),(.14,.35)]):o=o+a*ridge(t-c-.022*np.sin(an+i*2.1+s+seed),.012)*(.5+.5*np.cos(an-i*1.7+s))*(u<.0)
    return -o*amp*sst(.235,.27,q[...,0]+.10*(1.38-q[...,1]).clip(0,1))
def torso_folds(p,seed=0,amp=.0030):
    x,y,z=p[...,0],p[...,1],p[...,2];o=0
    for i,(cx,cy,sl,l,a) in enumerate([(.10,1.10,.45,.07,1.),(-.11,1.09,-.5,.07,.9),(.13,1.17,.75,.06,.7),(-.13,1.18,-.8,.06,.8),(.12,1.02,-.3,.06,.8),(-.12,1.01,.35,.06,.7),(.145,1.29,1.5,.05,.9),(-.145,1.30,-1.5,.05,.9)]):
        for sd in(1,-1):
            q=(y-cy-sd*.015)-sl*(x-cx);o=o+a*ridge(q,.012)*ridge(x-cx,l)*np.where(sd*z>0,1,0)
    return -o*amp
# ================================================================ men
JK=[(.70,.182,.135,-.112),(.78,.180,.138,-.112),(.90,.172,.138,-.110),(.98,.163,.136,-.100),(1.06,.156,.132,-.092),(1.13,.160,.136,-.094),(1.22,.172,.143,-.104),(1.30,.180,.140,-.114),(1.36,.172,.112,-.114),(1.40,.130,.086,-.104),(1.43,.088,.066,-.088),(1.455,.068,.058,-.076),(1.50,.062,.054,-.070)]
def jbody(p,off=0,folds=True):
    q=sx(p);d=torso(p,JK,2.5)
    sh=cap(q,A([.075,1.418,-.022]),A([.178,1.384,-.014]),.034,.050)
    d=smin(d,sh,.045);dn=smin(cap(q,SH+A([.002,-.008,0]),SH+D1*.09,.053,.0585),cap(q,SH+D1*.08,EL,.0585,.0485),.02);d2=cap(q,EL,WR+D2*.004,.0495,.0400)
    arm=smin(dn,d2,.02);d=smin(d,arm,.022)
    if folds:d=d+sleeve_folds(p,q)+torso_folds(p)
    return d-off
VY,VB=1.462,1.115           # neck and button of the opening
def vhalf(y):return np.interp(y,[1.085,1.12,1.20,1.30,1.38,1.42,1.47],[-.012,.0,.024,.046,.056,.056,.056])
def opening(p): # negative inside the hole in the front
    x,y,z=p[...,0],p[...,1],p[...,2];b=np.interp(y,[.70,.86,.98,1.06,1.09],[.075,.038,.014,.002,-.02]);c=np.abs(x)-np.where(y<1.09,b,vhalf(y));return np.maximum(c,.02-z)
def jacket(p):
    d=jbody(p);y=p[...,1];q=sx(p);d=smax(d,.775+.02*sst(.10,.0,q[...,0])*(p[...,2]>0)-y,.006);d=smax(d,y-(1.448-.0*p[...,2]),.006);u=(q-EL)@D2;d=np.where(q[...,0]>.3,smax(d,u-.232,.004),d);d=smax(d,-opening(p),.004)
    inner=jbody(p,-.011,False);return np.where(inner<0,np.maximum(d,-inner*.9-.0002),d)            # a shell: thickness shows at the edges
def inside(p):return jbody(p,-.010,False)
def lap_poly(p): # plan of a peak lapel in front view: distance to its outline, x,y
    x,y=np.abs(p[...,0]),p[...,1];P=A([(.001,1.100),(.030,1.165),(.066,1.232),(.098,1.292),(.112,1.352),(.080,1.340),(.092,1.372),(.095,1.402),(.080,1.440),(.050,1.462),(.048,1.40),(.040,1.30),(.018,1.20),(.0,1.13)])
    d=np.full(x.shape,1e9);s=np.ones(x.shape);n=len(P)
    for i in range(n):
        a,b=P[i],P[i-1];e=b-a;wx,wy=x-a[0],y-a[1];t=np.clip((wx*e[0]+wy*e[1])/(e@e),0,1);d=np.minimum(d,(wx-e[0]*t)**2+(wy-e[1]*t)**2);c1=y>=a[1];c2=y<b[1];c3=e[0]*wy>e[1]*wx;s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)
def lapel(p):
    j=jbody(p,0,False);k=lap_poly(p);sl=np.abs(j-.0035)-.0028;d=smax(sl,k,.004);d=np.maximum(d,.0-p[...,2]+.0)
    # the collar goes round the back of the neck
    y=p[...,1];r=np.hypot(p[...,0],p[...,2]+.010);ln=.0655+np.clip(1.468-y,0,1)*.80;c=np.abs(r-ln)-.0035;c=smax(c,np.abs(y-1.449)-.021,.004);c=np.maximum(c,p[...,2]-.055+0*y);gap=np.maximum(c,(.048-np.abs(p[...,0]))*np.where(p[...,2]>0,1,-9))
    return np.minimum(d,gap)
def shirt(p):
    x,y,z=p[...,0],p[...,1],p[...,2];d=jbody(p,-.0095,False);ax=np.abs(x)
    pl=.0012*np.cos(ax/.0062*np.pi*1)*(ax>.012)*(ax<.045)*(y<1.40)       # pleats beside the placket
    d=d-pl-.0016*(ax<.0105);d=np.maximum(d,opening(p)-.012);d=np.maximum(d,.0-z);d=np.maximum(d,-jbody(p,-.022,False));d=np.maximum(d,y-1.452);d=np.maximum(d,1.085-y);return d
def collar(p): # turned-down collar with points
    x,y,z=p[...,0],p[...,1],p[...,2];zc=-.008;r=np.hypot(x,z-zc);an=np.abs(np.arctan2(x,z-zc));st=np.abs(r-.0528)-.0017;top=1.474+.004*np.cos(an);d=smax(st,np.maximum(y-top,1.43-y),.002)
    fall=np.abs(r-(.0562+(1.472-y)*.25))-.0018;low=np.interp(an,[0,.20,.45,1.0,np.pi],[1.450,1.414,1.434,1.442,1.444]);f=smax(fall,np.maximum(y-(top+.001),low-y),.002);f=np.maximum(f,(.12-an)*.06);return smin(d,f,.003)
def bow(p):
    x,y,z=p[...,0],p[...,1]-1.4465,p[...,2]-.0585;ax=np.abs(x);h=.010+np.interp(ax,[0,.01,.045,.062],[.001,.002,.017,.020]);w=.0055+.004*np.sin(np.clip(ax/.06,0,1)*np.pi)-.0012*np.cos(y/.0085*np.pi)*np.clip(1-ax/.05,0,1);z2=z+ax*ax*4.6+.002
    lobe=np.maximum(np.maximum(np.abs(y)-h,np.abs(z2)-w),ax-.060)*.8;kn=np.linalg.norm(np.stack([x/1.15,y/1.25,z-.004],-1),axis=-1)-.0088;return smin(lobe,kn,.003)
def tie(p):
    x,y,z=p[...,0],p[...,1],p[...,2];j=jbody(p,-.0095,False);w=np.interp(y,[1.02,1.04,1.10,1.30,1.418],[.024,.029,.030,.021,.0145]);bl=smax(np.abs(j-.0080)-.0034,np.abs(x)-w,.003);bl=np.maximum(np.maximum(bl,y-1.425),.99-y);bl=np.maximum(bl,-z)
    kn=np.maximum(np.abs(x)-np.interp(y,[1.405,1.445],[.0125,.0205]),np.maximum(np.abs(y-1.4265)-.0195,np.abs(z-.0555-(1.44-y)*.16)-.0095));return smin(bl,kn*.9,.004)
def cuffs(p):
    q=sx(p);u=(q-EL)@D2;r=np.linalg.norm(q-EL-u[...,None]*D2,axis=-1);return smax(np.abs(r-.0345)-.0022,np.abs(u-.236)-.0145,.002)
def trousers(p):
    q=sx(p);x,y,z=p[...,0],p[...,1],p[...,2];a=cap(q,A([.086,.93,.008]),KN+A([-.002,0,-.004]),.093,.069);b=cap(q,KN+A([-.002,0,-.004]),AN+A([-.003,-.05,.010]),.069,.066);d=smin(a,b,.02)
    c=torso(p,[(.80,.150,.10,-.10),(.90,.160,.118,-.102),(.98,.155,.125,-.092),(1.06,.150,.124,-.084),(1.12,.152,.126,-.084)],2.4);c=np.maximum(np.maximum(c,.86-y),y-1.09);d=smin(d,c,.03)
    d=smax(d,-(np.where(y<.84,(q[...,0]-.004)*-1,1))*0-9,.001) if 0 else d
    # crease front and back, breaks on the shoe
    lx=np.interp(y,[.085,.5,.93],[AN[0],KN[0],HIP[0]]);cz=np.interp(y,[.085,.5,.93],[AN[2]+.008,KN[2],.004]);d=d-.0045*ridge(q[...,0]-lx,.009)*(y<.90)*sst(.03,.055,np.abs(z-cz))
    for i,(c0,am) in enumerate([(.095,1.),(.135,.8),(.175,.4),(.46,.45),(.50,.6),(.54,.45),(.86,.5),(.89,.5)]):d=d-am*.0035*ridge(y-c0-.012*np.sin(q[...,0]*50+i*2+np.sign(x))-.25*(z-cz)*(1 if i%2 else -.6),.010)
    d=np.maximum(d,np.where(y<.798,.0035-q[...,0],-9)) ;return np.maximum(d,.038-.02*(z<-.02)-y)
# ================================================================ women
GB=[(.80,.170,.105,-.120),(.90,.172,.108,-.122),(.97,.160,.112,-.106),(1.03,.140,.110,-.084),(1.08,.130,.108,-.074),(1.14,.134,.114,-.074),(1.20,.143,.126,-.080),(1.26,.148,.128,-.086),(1.31,.148,.112,-.092),(1.355,.146,.086,-.092),(1.385,.118,.066,-.086),(1.41,.078,.052,-.074),(1.43,.0555,.037,-.062),(1.45,.0490,.030,-.0580),(1.463,.0462,.0268,-.0545),(1.49,.041,.020,-.047)]
def gown(p): # body from the hips up with slim arms
    q=sx(p);d=torso(p,GB,2.15);b=np.linalg.norm((q-A([.062,1.232,.080]))/A([1.0,1.06,1.0]),axis=-1)-.0555;d=smin(d,b,.030)
    s=cap(q,A([.030,1.432,-.026]),A([.158,1.386,-.014]),.024,.031);d=smin(d,s,.040)
    a=cap(q,SH+A([-.004,-.004,0]),SH+D1*.12,.0415,.0370);a=smin(a,cap(q,SH+D1*.10,EL,.0370,.0288),.02);f=smin(cap(q,EL,EL+D2*.08,.0290,.0300),cap(q,EL+D2*.07,WR+D2*.016,.0295,.0218),.02);a=smin(a,f,.012);d=smin(d,a,.018)
    # collar bones, hollow of the throat, spine
    x,y,z=q[...,0],q[...,1],q[...,2];tt=np.clip((x-.018)/.115,0,1);d=d-.0045*np.exp(-((y-(1.396+.018*tt))/.0075)**2)*sst(.008,.03,x)*(1-sst(.10,.14,x))*(z>-.005);d=d+.0045*np.exp(-((x/.014)**2+((y-1.408)/.014)**2))*(z>0)+.004*np.exp(-(x/.016)**2)*(z<0)*sst(1.02,1.1,y)*(1-sst(1.34,1.40,y))
    # cloth: pulls from the bust to the side, gathers over the belt, creases in the bend of the elbow and the arm hole
    o=0;an=np.arctan2(x,z+.004)
    for i,(cy,sl,cx,am) in enumerate([(1.205,.55,.085,1.),(1.18,.80,.10,.9),(1.155,.95,.115,.7),(1.262,-.55,.128,.9),(1.285,-.8,.135,.7),(1.13,.35,.05,.6)]):o=o+am*ridge(y-cy-sl*(q[...,0]-cx)*.45,.0065)*ridge(q[...,0]-cx,.045)*(z>-.02)
    for i,(cy,am) in enumerate([(1.092,1.),(1.108,.8),(1.128,.6),(1.150,.4)]):o=o+am*(.55+.45*np.sin(an*5+i*2.1))*ridge(y-cy-.007*np.sin(an*3+i*1.7),.0055)
    u=(q-EL)@D2;t2=(q-SH)@D1;ea=np.arctan2(q[...,2]+.01,(q-EL)@A([.766,.643,0]))
    for i,(c,am) in enumerate([(-.040,.7),(-.022,1.),(-.004,1.1),(.014,1.),(.034,.7),(.075,.35),(.13,.3)]):o=o+.9*am*ridge(u-c-.012*np.sin(ea+i*1.9),.0055)*(.5+.5*np.cos(ea-i*1.3))*(q[...,0]>.25)
    for i,(c,am) in enumerate([(.022,.9),(.046,.7),(.075,.4)]):o=o+am*ridge(t2-c-.014*np.sin(ea+i*2.1),.007)*(u<0)*(q[...,0]>.165)
    d=d-.0026*o*(y<1.40)
    # a belt of the same cloth hides where the skirt is set on
    d=d-.0042*sst(1.030,1.034,y)*(1-sst(1.074,1.078,y))*(q[...,0]<.2);return d
def weights(v,skirt=False):
    # joints share: worked out from the bones, not taken from the old suit
    n=len(v);W=np.zeros((n,26));x,y,z=v.T;s=np.where(x>=0,0,1);q=np.abs(x);Q=np.stack([q,y,z],-1);R=np.arange(n)
    t1=(Q-SH)@D1;t2=(Q-EL)@D2;r=np.linalg.norm(Q-SH-t1[:,None].clip(0,.262)*D1,axis=1);r2=np.linalg.norm(Q-EL-t2[:,None].clip(0,.3)*D2,axis=1);far=np.minimum(r,r2)
    # arm: across the shoulder the line runs along the arm's own axis
    arm=sst(*((-.062,.085) if skirt else (-.030,.052)),t1+.10*(1.36-y).clip(-.1,.03)*0)*(1-sst(.080,.115,far)*(q<.26));arm=np.where(q>.30,1,arm);arm=np.where((y<1.24)&(q<.215),0,arm)
    cl=sst(.055,.165,q)*sst(1.30,1.37,y)*(1-arm);
    fore=sst(-.042,.042,t2);hand=sst(.232,.262,t2)
    pel=1-sst(.93,1.06,y);ch=sst(1.08,1.24,y);sp=1-pel-ch;leg=np.zeros(n)
    body=(1-arm-cl)
    W[:,0]=body*pel;W[:,1]=body*np.clip(sp,0,1);W[:,2]=body*ch
    for k in(0,1):
        m=s==k;o=4+7*k;W[m,o]+=cl[m];W[m,o+1]+=(arm*(1-fore))[m];W[m,o+2]+=(arm*fore*(1-hand))[m];W[m,o+3]+=(arm*fore*hand)[m]
    if skirt and 0:pass
    if skirt:h=sst(1.455,1.515,y)*W[:,2];W[:,3]+=h;W[:,2]-=h   # the neck of the gown turns with the head like the neck of the head does
    return W
def trouser_w(v):
    n=len(v);W=np.zeros((n,26));x,y,z=v.T;hipk=1-sst(.80,.985,y+.10*(np.abs(x)-.09)-.25*np.clip(z,-.1,.1)*0);L=sst(-.030,.030,x)
    L=np.where(y<.80,(x>0)*1.,L);kn=1-sst(.44,.56,y);sp=sst(1.0,1.09,y)
    W[:,0]=(1-hipk)*(1-sp);W[:,1]=(1-hipk)*sp
    for k,l in((18,L),(21,1-L)):W[:,k]=hipk*l*(1-kn);W[:,k+1]=hipk*l*kn
    return W
def jacket_w(v):
    W=weights(v);x,y,z=v.T;low=(1-sst(.80,.96,y))*np.clip(.25+z*5,.12,.62);L=sst(-.05,.05,x)
    for k,l in((18,L),(21,1-L)):W[:,k]+=low*l
    W[:,:18]*=(1-low)[:,None];return W
def skirt():
    # rings from the waist to the floor; deep folds that open towards the hem
    NT,NY=192,46;th=np.linspace(0,2*np.pi,NT,endpoint=False);Y=np.r_[np.linspace(1.040,.80,14),np.linspace(.775,.012,NY-14)];V=[]
    from scipy.interpolate import PchipInterpolator as P
    G=A(GB)[:5];r=np.random.default_rng(3);fk=np.cumsum(r.uniform(.75,1.3,17));fk=fk/fk[-1]*2*np.pi;ph=np.interp(th,np.r_[0,fk],np.arange(18)*2*np.pi)
    for y in Y:
        yy=max(y,.80);f=lambda c:float(P(GB_[:,0],GB_[:,c])(np.clip(yy,.80,1.05)));o_=.0005+.0040*float(sst(1.045,.985,y));a,zf,zb=f(1)+o_,f(2)+o_,f(3)-o_;zc=(zf+zb)/2;b=(zf-zb)/2;t=np.clip((.86-y)/.86,0,1);g=t**1.12
        a=a+(.345-.172)*g;bf=b+(.330-.11)*g;am=.092*t**1.15+.010*float(sst(1.04,.99,y));w=1+am*np.cos(ph+.5*np.sin(ph*.5)+1.1*t)+am*.35*np.cos(2*ph+2.0*t)*t+.010*np.cos(3*ph+1.3)*float(sst(1.04,.99,y))*float(sst(.55,.95,y))
        c,s=np.sin(th),np.cos(th);n=2.15;q=(np.abs(c)**n+np.abs(s)**n)**(-1/n);V.append(np.stack([c*q*a*w,np.full(NT,y)+(.006*np.cos(ph)*t),zc*(1-t)+(-.012)*t+s*q*bf*w],-1))
    V=A(V);F=[];
    for i in range(NY-1):
        for j in range(NT):a,b=i*NT+j,i*NT+(j+1)%NT;F+=[[a,a+NT,b],[b,a+NT,b+NT]]
    v=V.reshape(-1,3);F=A(F);N=np.zeros_like(v);n=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);[np.add.at(N,F[:,i],n) for i in range(3)];N=nrm(N);
    if (N*v*A([1,0,1])).sum(1).mean()<0:N=-N;F=F[:,::-1]
    return v,F,N
GB_=A(GB)
def skirt_w(v):
    n=len(v);W=np.zeros((n,26));x,y,z=v.T;hipk=1-sst(.80,.96,y);L=np.clip(.5+x/.24,0,1);L=L*L*(3-2*L);kn=1-sst(.40,.60,y);sp=sst(.93,1.06,y);W[:,0]=(1-hipk)*(1-sp);W[:,1]=(1-hipk)*sp
    for k,l in((18,L),(21,1-L)):W[:,k]=hipk*l*(1-kn);W[:,k+1]=hipk*l*kn
    return W
def deci(v,t,N,W,ratio,col=None):
    if ratio>=1:return v,t,N,W
    me=bpy.data.meshes.new('d');me.from_pydata(v.tolist(),[],t.tolist());o=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('m','DECIMATE');m.ratio=ratio;dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();e.calc_loop_triangles()
    vv=np.zeros(len(e.vertices)*3);e.vertices.foreach_get('co',vv);vv=vv.reshape(-1,3);tt=np.zeros(len(e.loop_triangles)*3,int);e.loop_triangles.foreach_get('vertices',tt);tt=tt.reshape(-1,3);bpy.data.objects.remove(o)
    d,i=cKDTree(v).query(vv,k=3);w=1/(d+1e-5);w/=w.sum(1,keepdims=True);return vv,tt,nrm((N[i]*w[...,None]).sum(1)),(W[i]*w[...,None]).sum(1)
def occ(v,N,t,n=48): # openness to the sky of each point, seen from all other parts of the same person
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    B=BVHTree.FromPolygons(v.tolist(),t.tolist());r=np.random.default_rng(1);D=nrm(r.normal(size=(n,3)));o=np.zeros(len(v))
    for i in range(len(v)):
        p=Vector(v[i]+N[i]*.004);c=0;h=0
        for d in D:
            k=d@N[i]
            if k<.05:continue
            c+=k;q=B.ray_cast(p,Vector(d),.35)
            if q[0] is not None:h+=k*(1-q[3]/.35)**.7
        o[i]=1-h/max(c,1e-6)
    return o
# kinds: 0 jacket 1 hand 2 shoe 3 trousers 4 shirt 5 satin 6 bow tie 7 long tie 8 gown/skin 9 skirt
def part(f,lo,hi,h,k,w,r):
    v,t,N=mesh(f,lo,hi,h);W=w(v);W/=W.sum(1,keepdims=True)+1e-9;out=[]
    for q in r:
        n=len(t);a=deci(v,t,N,W,min(1,q/n));out.append((*a,np.full(len(a[0]),k)));print(k,'tris',n,'->',len(a[1]),flush=True)
    return out
if __name__=='__main__':
    which=sys.argv[1:] or['m','f']
    if 'm' in which:
        P=[part(jacket,(-.62,.75,-.20),(.62,1.48,.24),.0045,0,jacket_w,(9000,2300,560)),part(trousers,(-.24,.0,-.16),(.24,1.12,.18),.006,3,trouser_w,(3600,700,240)),part(shirt,(-.11,1.0,.0),(.11,1.47,.17),.003,4,weights,(2600,120,40)),
           part(collar,(-.10,1.40,-.10),(.10,1.51,.10),.0022,4,weights,(2400,2000,120)),part(lapel,(-.14,1.08,-.10),(.14,1.49,.17),.0028,5,weights,(3600,1700,120)),part(bow,(-.075,1.41,.02),(.075,1.48,.09),.0016,6,weights,(1400,220,24)),part(tie,(-.05,.98,.02),(.05,1.46,.17),.0025,7,weights,(1100,160,24)),part(cuffs,(-.62,.80,-.03),(.62,1.03,.13),.0026,4,weights,(900,100,36))]
        for l in(0,1,2):
            o=0;V,F,N,W,K=[],[],[],[],[]
            for p in P:v,t,n,w,k=p[l];V.append(v);F.append(t+o);N.append(n);W.append(w);K.append(k);o+=len(v)
            V,F,N,W,K=map(np.concatenate,(V,F,N,W,K));np.savez(T+f'garm_m{l}.npz',v=V,f=F,n=N,w=W,k=K,ao=occ(V,N,F));print('m',l,len(V),len(F),flush=True)
    if 'f' in which:
        up=part(lambda p:np.maximum(gown(p),np.maximum(.93-p[...,1],np.where(np.abs(p[...,0])>.3,(sx(p)-WR)@D2-.022,-9))),(-.62,.92,-.16),(.62,1.485,.20),.0045,8,lambda v:weights(v,True),(9000,1500,560));sv,sf,sn=skirt();sw=skirt_w(sv)
        for l in(0,1,2):
            v,t,n,w,k=up[l];S=deci(sv,sf,sn,sw,(1,.085,.03)[l]);V=np.r_[v,S[0]];F=np.r_[t,S[1]+len(v)];N=np.r_[n,S[2]];W=np.r_[w,S[3]];K=np.r_[k,np.full(len(S[0]),9)];np.savez(T+f'garm_f{l}.npz',v=V,f=F,n=N,w=W,k=K,ao=occ(V,N,F));print('f',l,len(V),len(F),flush=True)
