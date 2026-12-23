# Builds the standing driver for the podium (same construction as the seated one in kart2.py). x=left, y=up, z=forward, metres, feet on y=0.
# Output ../site/a/podium.glb : a GLB container whose JSON "extras" describe two packed levels of detail (read by js/ceremony.js, not by GLTFLoader).
import bpy, numpy as np, math, json, struct, sys
from skimage.measure import marching_cubes
V=lambda *a:np.array(a,float); nrm=lambda v:v/(np.linalg.norm(v)+1e-9)
def cap(p,a,b,ra,rb):
    ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t),t
def ell(p,c,r,M=None):
    q=p-c
    if M is not None:q=q@M
    k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/(k1+1e-9)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def noise(p,f,seed):
    r=np.random.default_rng(seed);o=0
    for i in range(5):
        d=nrm(r.normal(size=3))*f*(1+.5*i);o=o+np.sin(p@d+r.uniform(0,6.28)+1.7*np.sin(p@(np.roll(d,1)*.6)+i))/(1+.5*i)
    return o/3
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---------------------------------------------------------------- skeleton at rest
D1=nrm(V(.643,-.766,0));D2=nrm(V(.60,-.78,.17))
J={}
for s in(1,-1):
    m=V(s,1,1);sh=V(.172,1.385,-.012);el=sh+D1*.262;wr=el+D2*.245
    j=dict(cl=V(.03,1.395,0),sh=sh,el=el,wr=wr,kn=wr+D2*.092,k2=wr+D2*.130,hip=V(.088,.93,0),knee=V(.098,.50,.018),ank=V(.105,.085,-.012),toe=V(.116,.03,.082))
    j={k:v*m for k,v in j.items()};j['d1']=D1*m;j['d2']=D2*m;zc=nrm(V(0,0,1)-D2*D2[2]);j['zc']=zc*m;pn=nrm(np.cross(D2,zc));pn=pn if pn[0]<0 else -pn;j['pn']=pn*m;J[s]=j
# ---------------------------------------------------------------- the suit
def suit(p,wr=True):
    ax=np.abs(p[...,0]);q=np.stack([ax,p[...,1],p[...,2]],-1);j=J[1]
    d=ell(p,V(0,.955,-.006),V(.158,.115,.118));d=smin(d,ell(p,V(0,1.07,.0),V(.143,.19,.103)),.07)
    d=smin(d,ell(p,V(0,1.255,-.008),V(.166,.185,.112)),.07)
    d=smin(d,ell(q,V(.075,1.30,.045),V(.075,.07,.055)),.05);d=smin(d,ell(q,V(.08,1.31,-.065),V(.07,.09,.045)),.05) # chest and shoulder blades
    d=smin(d,cap(q,V(0,1.40,-.018),j['sh']+V(-.02,.006,0),.062,.055)[0],.05)
    d=smin(d,cap(p,V(0,1.40,-.018),V(0,1.468,-.004),.066,.057)[0],.035)
    d=smin(d,ell(q,V(.075,.93,-.055),V(.078,.09,.075)),.05) # seat of the trousers
    f=np.zeros(p.shape[:-1]);ns=lambda fr,sd:noise(p,fr,sd)
    a,_=cap(q,j['hip'],j['knee'],.093,.067);d=smin(d,a,.045);b,_=cap(q,j['knee'],V(.104,.115,-.010),.066,.055);d=smin(d,b,.03)
    d=smin(d,cap(q,V(.103,.20,-.008),V(.104,.135,-.008),.056,.066)[0],.03) # cloth gathers over the boot
    g=lambda c,r:np.exp(-(np.linalg.norm(q-c,axis=-1)/r)**2)
    f+=g(j['knee']+V(0,.01,-.03),.095)*np.sin((q@nrm(V(.25,1,.5)))*120+3*ns(9,4))*.0040
    f+=np.exp(-((q[...,1]-.17)/.075)**2)*np.sin((q@nrm(V(.2,1,-.25)))*135+2.6*ns(10,5))*.0050*(q[...,1]<.8)
    f+=g(V(.075,.90,.05),.11)*np.sin((q@nrm(V(-.55,.75,.2)))*105+3*ns(8,6))*.0045
    f+=g(V(.08,.86,-.07),.10)*np.sin((q@nrm(V(.3,1,0)))*95+3*ns(8,16))*.0035
    a,_=cap(q,j['sh'],j['el'],.062,.050);d=smin(d,a,.040);b,_=cap(q,j['el'],j['wr']+D2*.004,.049,.037);d=smin(d,b,.02)
    f+=g(j['el'],.09)*np.sin((q@nrm(j['wr']-j['sh']))*150+3*ns(10,7))*.0044
    f+=g(j['wr']-D2*.03,.065)*np.sin((q@D2)*190+2*ns(12,8))*.0034
    f+=g(j['sh']+V(.01,-.05,0),.10)*np.sin((q@nrm(V(.8,.5,.2)))*105+3*ns(9,9))*.0038
    f+=np.exp(-((p[...,1]-1.055)/.045)**2)*np.sin(p[...,1]*135+3.4*ns(8,10))*.0050*(ax<.2)+np.exp(-((p[...,1]-1.14)/.08)**2)*np.sin((p@nrm(V(.35,1,0)))*70+4*ns(7,12))*.0035*(ax<.2)
    f+=np.exp(-((p[...,1]-1.27)/.10)**2)*np.sin((q@nrm(V(-.75,1,0)))*62+4.5*ns(6,31))*.0030*(ax<.17)+g(j['sh']+D1*.13,.10)*np.sin((q@nrm(V(.9,-.35,.4)))*85+4*ns(7,33))*.0030+np.exp(-((p[...,1]-.70)/.12)**2)*np.sin((q@nrm(V(.5,1,.3)))*58+4.5*ns(6,35))*.0030+np.exp(-((p[...,1]-.33)/.10)**2)*np.sin((q@nrm(V(-.5,1,.3)))*70+4.5*ns(7,36))*.0028
    d=d+np.exp(-((p[...,1]-1.0)/.022)**2)*.006*(ax<.22)   # drawn in by the belt
    d=d-(f*1.45+ns(22,11)*.0026+ns(58,13)*.0009 if wr else 0)
    d=np.minimum(d,smax(cap(p,V(0,1.445,-.009),V(0,1.482,-.002),.062,.056)[0],p[...,1]-1.480,.006))  # collar
    return smax(d,.112-p[...,1],.004)
# ---------------------------------------------------------------- hands
def hand(p,s):
    j=J[s];w,D,Z,N=j['wr'],j['d2'],j['zc'],j['pn'];at=lambda a,z,n:w+D*a+Z*z+N*n
    M=np.stack([D,Z,N],1);d=cap(p,at(-.035,0,0),at(.02,0,0),.026,.025)[0]
    d=smin(d,ell(p,at(.050,0,.000),V(.056,.043,.0165),M),.022);d=smin(d,ell(p,at(.045,.026,.009),V(.032,.018,.014),M),.012)
    for z0,z1,L in((.0305,.036,.070),(.0105,.012,.079),(-.010,-.012,.074),(-.0295,-.035,.058)):
        a=at(.082,z0,-.002);b=at(.092+L*.42,(z0+z1)/2,.004);c=at(.092+L*.74,z1*.98,.013);e=at(.092+L,z1*.94,.024)
        d=smin(d,cap(p,a,b,.0098,.0088)[0],.007);d=smin(d,cap(p,b,c,.0088,.0082)[0],.003);d=smin(d,cap(p,c,e,.0080,.0066)[0],.003)
    d=smin(d,cap(p,at(.018,.024,.008),at(.050,.050,.017),.0135,.0110)[0],.012);d=smin(d,cap(p,at(.050,.050,.017),at(.079,.056,.024),.0105,.0085)[0],.004)
    return d
def boot(p,s):
    a=V(s*.105,.085,-.012);d=cap(p,V(s*.104,.175,-.014),a,.044,.041)[0]
    d=smin(d,ell(p,V(s*.106,.045,-.030),V(.035,.045,.040)),.03);d=smin(d,cap(p,a+V(0,-.012,.02),V(s*.116,.040,.095),.037,.032)[0],.035)
    d=smin(d,ell(p,V(s*.118,.032,.118),V(.043,.033,.056)),.03);d=smin(d,ell(p,V(s*.112,.012,.045),V(.036,.02,.12)),.02)
    d=d-np.sin(p[...,1]*190)*.0010*np.exp(-((p[...,1]-.11)/.03)**2)
    return smax(d,-p[...,1],.004)
# ---------------------------------------------------------------- the head
def headq(p):return np.stack([np.sqrt(p[...,0]**2+1e-8),p[...,1],p[...,2]],-1)
def ear(q):
    c,s_=math.cos(.35),math.sin(.35);M=np.stack([V(c,0,s_),V(0,1,0),V(-s_,0,c)],1);T=np.stack([V(1,0,0),V(0,math.cos(.18),math.sin(.18)),V(0,-math.sin(.18),math.cos(.18))],1)
    e=ell(q,V(.0775,1.5905,-.014),V(.0085,.0300,.0185),M@T);e=smax(e,-ell(q,V(.0855,1.593,-.009),V(.0065,.0175,.0095),M@T),.005);return smin(e,ell(q,V(.0745,1.566,-.006),V(.006,.009,.008)),.006)
def skin(p):
    q=headq(p);d=ell(p,V(0,1.640,-.012),V(.0735,.086,.094))
    d=smin(d,ell(p,V(0,1.575,.022),V(.0605,.070,.064)),.035)
    d=smin(d,cap(q,V(.0480,1.556,.000),V(.013,1.516,.060),.0150,.0130)[0],.030)
    d=smin(d,ell(p,V(0,1.5165,.0625),V(.0175,.0140,.0130)),.018)
    d=smin(d,ell(q,V(.0385,1.5730,.0560),V(.0225,.0205,.0195)),.022)
    d=smin(d,cap(q,V(.050,1.6225,.0560),V(.014,1.6195,.0775),.0070,.0075)[0],.016)
    d=smin(d,ell(p,V(0,1.655,.045),V(.055,.045,.042)),.03)
    d=smin(d,ell(p,V(0,1.546,.072),V(.030,.026,.0175)),.016)       # muzzle
    d=smax(d,-ell(q,V(.0315,1.6015,.0920),V(.0190,.0105,.0150)),.013)  # eye sockets
    eye=np.linalg.norm(q-V(.0310,1.6015,.0640),axis=-1)-.0148;d=smin(d,eye,.0035)
    lid=smax(np.linalg.norm(q-V(.0310,1.6020,.0640),axis=-1)-.0163,-(q[...,1]-1.6058+(q[...,0]-.031)**2*9),.0012);d=smin(d,lid,.0015)
    low=smax(np.linalg.norm(q-V(.0310,1.6010,.0640),axis=-1)-.0157,(q[...,1]-1.5962-(q[...,0]-.031)**2*7),.0012);d=smin(d,low,.002)
    n=cap(p,V(0,1.6150,.0775),V(0,1.5785,.0950),.0066,.0082)[0];n=smin(n,ell(p,V(0,1.5755,.0960),V(.0092,.0082,.0092)),.008);n=smin(n,ell(q,V(.0110,1.5715,.0905),V(.0068,.0068,.0088)),.006)
    d=smin(d,n,.0085);d=smax(d,-ell(q,V(.0062,1.5660,.0945),V(.0030,.0030,.0050)),.002)
    # lips: closed, a small smile
    cy=1.5440+q[...,0]**2*5.5;pl=np.stack([p[...,0],p[...,1]-cy+1.5445,p[...,2]],-1);u=ell(pl,V(0,1.5483,.0835),V(.0225,.0050,.0085));l=ell(pl,V(0,1.5395,.0825),V(.0190,.0056,.0088))
    d=smin(d,u,.004);d=smin(d,l,.004);cr=np.maximum(np.abs(p[...,1]-cy)-.0007,np.maximum(q[...,0]-.0245,.075-p[...,2]));d=smax(d,-cr,.0022)
    d=smin(d,cap(p,V(0,1.40,-.018),V(0,1.545,-.006),.046,.0430)[0],.022)          # neck
    return smin(d,ear(q),.005)
def hairs(p,long):
    q=headq(p);st=np.sin(np.arctan2(p[...,0],p[...,2]+.02)*46+noise(p,40,21)*2.2)*.0013+noise(p,70,22)*.0012
    d=ell(p,V(0,1.642,-.014),V(.0800,.0930,.1010))-st;cut=(1.560 if not long else 1.545)+.093*sst(-.050,.030,q[...,2])
    side=smax(d,-(p[...,1]-cut),.006);d=smax(side,-ell(q,V(.084,1.590,-.006),V(.014,.030,.022)),.004)
    if long: # tied at the back
        t=noise(p,34,23)*.0022+np.sin(p[...,0]*420+noise(p,30,24)*2)*.0011;a=cap(p,V(0,1.585,-.105),V(.004,1.530,-.140),.018,.024)[0];b=cap(p,V(.004,1.530,-.140),V(.012,1.425,-.128),.024,.010)[0];d=smin(d,smin(a,b,.02)-t,.012)
    return d
def capp(p):
    o=ell(p,V(0,1.644,-.010),V(.0865,.0915,.1070));i=ell(p,V(0,1.642,-.010),V(.0820,.0870,.1020));seam=np.abs(np.sin(np.arctan2(p[...,0],p[...,2]+.01)*3));o=o+.0012*np.exp(-(seam/.05)**2)
    base=1.6420-.016*sst(.03,-.11,p[...,2]);c=smax(np.maximum(o,-i),-(p[...,1]-base),.002)
    q=headq(p);yb=1.6480-(q[...,0]/.075)**2*.021-np.clip(p[...,2]-.085,0,1)*.24;out=np.sqrt((p[...,0]/.0780)**2+((p[...,2]-.070)/.106)**2)-1;b=np.maximum(np.maximum(np.abs(p[...,1]-yb)-.0019,out*.075),.078-p[...,2]-(q[...,0]/.075)**2*.045)
    c=smin(c,b,.004);return smin(c,ell(p,V(0,1.7355,-.010),V(.007,.004,.007)),.002)
# ---------------------------------------------------------------- meshing
def mc(fn,lo,hi,h):
    ax=[np.arange(lo[i],hi[i],h) for i in range(3)];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1);n=g.shape[0];d=np.concatenate([fn(g[i:i+24]) for i in range(0,n,24)]).astype('f4')
    v,f,_,_=marching_cubes(d,0,spacing=(h,)*3);return v+np.array(lo),f[:,::-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def decim(v,f,n):
    me=bpy.data.meshes.new('d');me.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist());o=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(o)
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(f));dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh()
    V_=np.array([q.co[:] for q in e.vertices]);F_=[]
    for p in e.polygons:
        q=list(p.vertices)
        for i in range(1,len(q)-1):F_.append([q[0],q[i],q[i+1]])
    bpy.data.objects.remove(o);return V_,np.array(F_)
def grad(fn,v,e=.0012):
    g=np.stack([fn(v+np.eye(3)[i]*e)-fn(v-np.eye(3)[i]*e) for i in range(3)],-1);return g/(np.linalg.norm(g,axis=-1,keepdims=True)+1e-9)
def whole(p):return np.minimum.reduce([suit(p,False),skin(p)]+[hand(p,s) for s in(1,-1)]+[boot(p,s) for s in(1,-1)])
def ao(v,n,fn=whole): # shade in creases, from the distance field itself
    o=np.zeros(len(v));t=0
    for h,w in((.012,1.),(.03,.8),(.06,.6),(.11,.4)):o+=w*np.clip(1-fn(v+n*h)/h,0,1);t+=w
    return np.clip(1-o/t*.95,.12,1)
NB=26
def weights(v,kind,s=0):
    W=np.zeros((len(v),NB));y=v[:,1];ax=np.abs(v[:,0]);sd=np.where(v[:,0]>=0,1,-1)
    if kind in('head','hair','cap'):h=sst(1.455,1.515,y);W[:,3]=h;W[:,2]=1-h;return W
    if kind=='hand':
        j=J[s];b=4+(0 if s>0 else 7);a=(v-j['wr'])@j['d2'];z=(v-j['wr'])@j['zc'];th=sst(.030,.044,z)*sst(.095,.082,a)*sst(.012,.030,a);k1=sst(.080,.100,a)*(1-th);k2=sst(.118,.136,a)*(1-th)
        W[:,b+6]=th;W[:,b+5]=k2;W[:,b+4]=k1-k2;W[:,b+3]=1-th-k1;fo=sst(.004,-.03,a);W*=1-fo[:,None];W[:,b+2]+=fo;return W
    if kind=='boot':
        b=18 if s>0 else 21;t=sst(.055,.100,v[:,2])*sst(.09,.06,y);sh=sst(.095,.15,y);W[:,24 if s>0 else 25]=t;W[:,b+2]=(1-t)*(1-sh);W[:,b+1]=sh*(1-t);return W
    for S in(1,-1):
        m=sd==S;j=J[S];b=4 if S>0 else 11;l=18 if S>0 else 21;q=v[m];Y=y[m];X=ax[m]
        sa=(q-j['sh'])@j['d1'];lat=np.linalg.norm(q-j['sh']-sa[:,None]*j['d1'],axis=1);arm=sst(-.055,.065,sa-np.clip(lat-.05,0,.2)*.7);dA=np.minimum(cap(q,j['sh'],j['el'],0,0)[0],cap(q,j['el'],j['wr']+j['d2']*.05,0,0)[0]);arm=np.maximum(arm*(1-sst(.090,.125,dA)),sst(.215,.25,X)*(Y>.7));fa=sst(-.045,.045,(q-j['el'])@nrm(j['d1']+j['d2']));ha=sst(-.012,.02,(q-j['wr'])@j['d2'])
        clv=(1-arm)*sst(.035,.13,X)*sst(1.24,1.37,Y)
        leg=sst(.985,.845,Y+.35*np.clip(.075-X,0,.1))*(1-arm);sn=sst(.555,.445,Y)
        tr=np.clip(1-arm-clv-leg,0,1);ch=sst(1.10,1.24,Y);pe=sst(1.06,.96,Y);mid=np.clip(1-ch-pe,0,1);tt=ch+pe+mid
        A=np.zeros((m.sum(),NB));A[:,b]=clv;A[:,b+1]=arm*(1-fa);A[:,b+2]=arm*fa*(1-ha);A[:,b+3]=arm*fa*ha;A[:,l]=leg*(1-sn);A[:,l+1]=leg*sn;A[:,0]=tr*pe/tt;A[:,1]=tr*mid/tt;A[:,2]=tr*ch/tt;W[m]=A
    c=sst(.030,.0,ax)*(y<.98)*(y>.7)*.8;W[:,0]+=(W[:,18]+W[:,21])*c;W[:,18]*=1-c;W[:,21]*=1-c   # the seam stays with the pelvis
    return np.clip(W,0,None)
KIND=dict(suit=0,hand=1,boot=2,head=3,hair=4,hairl=5,cap=6)
MIN=lambda *a:np.minimum.reduce(np.broadcast_arrays(*a))
def suitmask(v):
    q=np.stack([np.abs(v[:,0]),v[:,1],v[:,2]],1);j=J[1];d=np.minimum(cap(q,j['sh'],j['el'],.06,.05)[0],cap(q,j['el'],j['wr'],.05,.04)[0]);a=((d<.05)&(q[:,0]>.13)).astype(float);return np.stack([a,a*0,a*0],1) # arm or not; the pattern itself is painted in the shader
def build(lod):
    P=[];T=[dict(suit=17000,hand=2600,boot=1700,head=11000,hair=3200,hairl=4200,cap=2600),dict(suit=2900,hand=330,boot=240,head=900,hair=330,hairl=420,cap=300)][lod];h=[1,1.35][lod]
    def part(name,fn,lo,hi,step,s=0,mask=None):
        v,f=mc(fn,V(*lo),V(*hi),step*h);v,f=decim(v,f,T[name]);n=grad(fn,v,.0012 if lod==0 else .004);k='hair' if name=='hairl' else name;w=weights(v,k,s);i=np.argsort(-w,1)[:,:3];ww=np.take_along_axis(w,i,1);ww/=ww.sum(1,keepdims=True)
        A=ao(v,n,whole if name not in('cap','hair','hairl') else lambda p:np.minimum(whole(p),fn(p)))
        m=mask(v,n) if mask else np.zeros((len(v),3));tri=n[f[:,0]]+n[f[:,1]]+n[f[:,2]];g=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(g*tri).sum(1)<0;f[bad]=f[bad][:,[0,2,1]]
        print(lod,name,s,len(v),len(f),'flipped',int(bad.sum()),flush=True);P.append((name,s,v,n,w,i,ww,m,A,f))
    part('suit',suit,(-.56,.10,-.17),(.56,1.50,.17),.0058,mask=lambda v,n:suitmask(v))
    for s in(1,-1):
        c=J[s]['wr']+J[s]['d2']*.07;gm=lambda v,n:np.clip(.5+36*np.stack([-((v-J[s]['wr'])@J[s]['pn'])-.004,.012-((v-J[s]['wr'])@J[s]['d2']),v[:,0]*0-1],1),0,1);part('hand',lambda p:hand(p,s),c-.125,c+.125,.0030,s,gm)
        part('boot',lambda p:boot(p,s),(s*.11-.07,-.012,-.09),(s*.11+.07,.23,.20),.0048,s,lambda v,n:np.clip(.5+24*np.stack([.045-v[:,1]+(v[:,2]-.04)*.2,np.minimum(v[:,1]-.10,.03-v[:,2]),.016-v[:,1]],1),0,1))
    part('head',skin,(-.10,1.43,-.13),(.10,1.75,.13),.0027)
    part('hair',lambda p:hairs(p,False),(-.10,1.50,-.14),(.10,1.76,.12),.0035);part('hairl',lambda p:hairs(p,True),(-.10,1.40,-.18),(.10,1.76,.12),.0035)
    part('cap',capp,(-.10,1.60,-.13),(.10,1.76,.19),.0025)
    return P
hd={'bones':NB,'J':{str(s):{k:[round(float(x),5) for x in v] for k,v in J[s].items()} for s in(1,-1)},'lod':[]};blob=b''
def put(a):
    global blob
    while len(blob)%4:blob+=b'\0'
    o=len(blob);blob+=a.tobytes();return o
for lod in(0,1):
    P=build(lod);v,n,i,w=[np.concatenate([p[c] for p in P]) for c in(2,3,5,6)];m=np.concatenate([np.c_[p[7],p[8]] for p in P]);k=np.concatenate([np.full(len(p[2]),KIND[p[0]]) for p in P])
    o=0;I=[];g=[];c=0
    for p in P:g.append([p[0],c,p[9].size]);c+=p[9].size;I.append(p[9]+o);o+=len(p[2])
    I=np.concatenate(I).ravel();w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1);z=np.zeros(len(v))
    hd['lod'].append(dict(n=len(v),m=len(I),groups=g,pos=put(np.c_[np.round(v/2*32767),z].astype('<i2')),nor=put(np.c_[np.round(n*127),z].astype('i1')),col=put(np.round(m*255).astype('u1')),si=put(np.c_[i,k].astype('u1')),sw=put(np.c_[w8,z].astype('u1')),idx=put(I.astype('<u2'))));assert len(v)<65536
blob+=b'\0'*((4-len(blob)%4)%4);j=json.dumps({'asset':{'version':'2.0','generator':'podium.py'},'buffers':[{'byteLength':len(blob)}],'extras':hd},separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4)
d=struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(blob),0x004E4942)+blob;d=struct.pack('<III',0x46546C67,2,12+len(d))+d
open('/home/user/game/site/a/podium.glb','wb').write(d);print('bytes',len(d))
