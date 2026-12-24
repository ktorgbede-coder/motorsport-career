# Spectators, mechanics and marshals. Clothes, hands and faces come from the same distance fields as the podium driver (podium.py), posed with a small skeleton.
# python3 crowd.py [all] [out.glb]  ->  people.glb : bodies 'b_<pose><level>' and heads 'h_<head><level>' (level 0 near, 1 middle, 2 light). A body carries in "extras" where its head goes.
# TEXCOORD_0: place on the flat pattern of the garment or on the face (js/crowd.js paints prints and faces there). COLOR_0: r what it is (table CLS), g front or back, b how much it belongs to a hand or forearm (128 = none, above left, below right), a shade.
import sys,math
src=open('/home/user/game/build/podium.py').read();exec(src[:src.index('KIND=dict')])
from bpy import data as BD
I3=np.eye(3)
def rot(ax,deg):
    a=nrm(V(*ax));t=math.radians(deg);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return I3+math.sin(t)*K+(1-math.cos(t))*K@K
def frame(d,h):
    d=nrm(d);h=nrm(h-d*(h@d));return np.stack([d,h,np.cross(d,h)],1)
def eul(p=0,y=0,r=0):return rot((0,1,0),y)@rot((1,0,0),p)@rot((0,0,1),r)
def ik(a,t,l1,l2,pole):
    d=t-a;L=min(np.linalg.norm(d),(l1+l2)*.999);u=nrm(d);x=(l1*l1-l2*l2+L*L)/(2*L);h=math.sqrt(max(0,l1*l1-x*x));n=nrm(pole-u*(pole@u));return a+u*x+n*h,a+u*L
# ---------------------------------------------------------------- clothes at rest
def arm(q,ra,rb,rc):
    j=J[1];return smin(cap(q,j['sh'],j['el'],ra,rb)[0],cap(q,j['el'],j['wr'],rb,rc)[0],.02)
def cloth(o):
    tee=o.get('tee');hem=o.get('hem',.875);fl=o.get('flare',.016);bel=o.get('belly',0)
    def up(p):
        q=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1);y=p[...,1];w0=sst(.17,.23,q[...,0]);s=suit(p,False)*(1-w0)+suit(p)*w0-np.exp(-((y-1.0)/.022)**2)*.006*(q[...,0]<.22);pp=p*V(1,.30,1);dr=np.sin(np.arctan2(p[...,0],p[...,2])*7+noise(pp,16,51)*2.6)*.0050*sst(1.20,.92,y)+(noise(p@rot((0,0,1),32),21,52)*.0042+noise(p*V(1,.45,1),38,53)*.0020)*sst(.88,.98,y);s=s-dr*(1-w0)
        if bel:s=smin(s,ell(p,V(0,1.075,.055),V(.150,.150,.095+bel)),.06)
        b=o.get('bust',0)
        if b:s=smin(s,ell(q,V(.068,1.262,.078),V(.060,.058,.040+b)),.045);s=s+.012*np.exp(-((y-1.09)/.06)**2)
        s=s-(.0035 if tee else .006)-fl*.62*sst(1.20,.93,y)*(q[...,0]<.24)+.012*sst(1.13,1.02,y)*sst(.90,.97,y)*(0 if bel else 1)
        d=smax(s,np.where(q[...,0]<.24,hem+.012*np.sin(p[...,0]*9+1)-y,-1.),.004);d=smax(d,y-(1.452 if tee else 1.486),.004)
        if tee:d=smax(d,-(np.linalg.norm(p[...,[0,2]]-V(0,.004),axis=-1)-.066)*np.where(y>1.425,1.,0.)-np.where(y>1.425,0.,1.),.003)
        if tee:
            a=(q-J[1]['sh'])@J[1]['d1'];lat=np.linalg.norm(q-J[1]['sh']-a[...,None]*J[1]['d1'],axis=-1);d=smin(d,smax(cap(q,J[1]['sh'],J[1]['el'],.064,.066)[0]-noise(p,20,9)*.003,a-tee,.004),.012);d=smax(d,np.where((q[...,0]>.19)&(a>tee-.03),a-tee,-1.),.004)
        else:
            if o.get('hood'):d=smin(d,ell(p,V(0,1.432,-.075),V(.105,.050,.050)),.025)
            d=smin(d,cap(q,J[1]['wr']-J[1]['d2']*.030,J[1]['wr']-J[1]['d2']*.008,.043,.041)[0],.006)
        return d
    def lo(p):
        d=smax(suit(p,False)*.45+suit(p)*.55+.0095*sst(1.0,.86,p[...,1])-(.004 if o.get('wide') else 0)*sst(.9,.5,p[...,1]),p[...,1]-1.03,.004)
        d=d+.024*sst(hem+.004,hem+.045,p[...,1])
        if o.get('shorts'):d=smax(d-.012*sst(.75,.52,p[...,1]),.50-p[...,1],.004)
        return np.where(np.abs(p[...,0])>.28,.05,d)
    def bare(p):
        q=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1);d=np.full(p.shape[:-1],9.)
        if tee:d=np.minimum(d,smax(arm(q,.047,.0400,.0265),-(q[...,0]-.20),.004))
        if o.get('shorts'):j=J[1];d=np.minimum(d,smin(cap(q,j['knee']+V(0,.03,0),V(.104,.34,-.020),.054,.056)[0],cap(q,V(.104,.34,-.022),V(.105,.10,-.012),.055,.036)[0],.03))
        return d
    return up,lo,bare
def shades(p):
    q=headq(p);return MIN(smax(np.abs(ell(q,V(.0325,1.600,.074),V(.027,.0205,.024)))-.0012,.066-p[...,2],.002),cap(q,V(.058,1.606,.070),V(.078,1.602,-.010),.0025,.0025)[0],cap(q,V(.008,1.606,.0935),V(-.008,1.606,.0935),.0022,.0022)[0])
def ears(p):
    q=headq(p);r=np.abs(np.linalg.norm(np.stack([p[...,0]/.098,(p[...,1]-1.605)/.148],-1),axis=-1)-1)*.1;band=np.maximum(np.maximum(r-.0055,np.abs(p[...,2]+.012)-.013),1.62-p[...,1]);return smin(ell(q,V(.093,1.592,-.012),V(.021,.040,.033)),band,.005)
def pack(p):
    q=headq(p);b=ell(p,V(0,1.22,-.170),V(.135,.20,.085));b=smax(b,1.03-p[...,1],.03);t=np.abs(cap(q,V(.088,1.42,.03),V(.105,1.12,.085),.0,.0)[0])
    return smin(b,ell(p,V(0,1.12,-.235),V(.095,.09,.04)),.02)
MIN=lambda *a:np.minimum.reduce(np.broadcast_arrays(*a))
# ---------------------------------------------------------------- poses: wrist (from the chest at rest), elbow pole, direction of the hand, palm normal, finger curl
X_=1
A_=lambda w,pole,hd,pn,c=(18,24),th=0:dict(w=V(*w),pole=V(*pole),hd=nrm(V(*hd)),pn=nrm(V(*pn)),c=c,th=th)
def mir(a):
    b=dict(a);m=V(-1,1,1)
    for k in('w','pole','hd','pn'):b[k]=a[k]*m
    return b
dn=A_((.255,.885,.055),(.5,0,-1),(-.05,-1,.12),(-1,0,.1),(28,34));dn2=A_((.245,.89,.02),(.6,0,-1),(-.02,-1,.05),(-1,0,.25),(35,42))
pocket=A_((.172,.950,.022),(1,0,-.8),(-.42,-.90,.02),(-1,.2,0),(25,25))
hip=A_((.190,1.015,.035),(1,0,-.75),(-.60,-.30,.55),(-.1,-1,.1),(15,20))
crossU=A_((-.080,1.160,.195),(.9,-.8,.15),(-.92,.25,-.10),(0,-.1,-1),(30,34));crossD=A_((-.045,1.115,.170),(.9,-.8,.15),(-.92,.10,-.12),(0,-.2,-1),(28,30))
up1=A_((.300,1.800,.095),(1,-.1,.2),(-.05,1,.05),(-.35,0,1),(82,86),40);up2=A_((.235,1.790,.060),(1,0,.3),(.12,1,.0),(-.2,0,1),(8,10));fist=A_((.215,1.33,.265),(.7,-1,-.2),(-.15,.9,.25),(-1,0,-.2),(84,88),40)
phoneA=A_((.080,1.475,.300),(.7,-1,-.1),(-.35,.85,.12),(-.45,.1,-1),(40,48),20)
clapA=A_((.050,1.310,.290),(1,-.6,0),(-.30,.80,.40),(-1,.0,-.05),(6,8));rail=A_((.200,1.045,.265),(1,-.3,-.5),(-.35,-.10,.9),(0,-1,.0),(40,55),20)
point=A_((.330,1.405,.430),(.8,-1,0),(.28,.05,.95),(-.2,-1,.1),(10,10));shade=A_((.115,1.600,.135),(1,-.3,.2),(-.90,.25,.15),(0,-1,.3),(6,8))
flagA=A_((.350,1.425,.330),(.6,-1,-.1),(.20,.75,.60),(-1,0,.3),(82,86),40);cup=A_((.150,1.235,.255),(.7,-1,-.2),(-.75,.12,.55),(-.3,-.1,-1),(48,52),20)
P0=dict(sway=.02,tilt=3,tw=0,lean=0,chest=(2,0,-1.5),head=(4,6,2),fl=(.125,.03),fr=(-.115,-.03),toe=(14,12),drop=.006,shr=0)
SIT=dict(P0,sway=0,tilt=0,drop=.468,back=-.215,fl=(.135,.215),fr=(-.125,.185),toe=(12,16),lean=4,chest=(7,0,0),head=(0,4,1))
kneeL=A_((.115,.660,.170),(1,-.2,-.6),(-.25,-.25,.95),(0,-1,.12),(22,28),10);clasp=A_((.035,.700,.270),(1,-.3,-.4),(-.55,-.25,.75),(-.7,-.5,-.2),(45,50),20);sitclap=A_((.050,1.240,.270),(1,-.6,0),(-.30,.80,.40),(-1,.0,-.05),(6,8));sitfilm=A_((.075,1.375,.280),(.7,-1,-.1),(-.35,.85,.12),(-.45,.1,-1),(40,48),20)
clipL=A_((.090,1.120,.250),(.8,-1,-.2),(-.75,.15,.65),(-.2,1,-.3),(25,30),20);clipR=A_((.120,1.175,.300),(.9,-.7,0),(-.70,.05,.55),(-.2,-.9,-.3),(55,60),35);chin=A_((.030,1.475,.110),(.8,-1,0),(-.45,.80,-.05),(-.6,.0,-.8),(70,70),30)
POSES={
 'stand':dict(L=dn,R=mir(pocket),o=dict(hood=1),**{**P0,'head':(5,-10,2)}),
 'cross':dict(L=crossU,R=mir(crossD),o=dict(),**{**P0,'sway':-.028,'tilt':-4,'chest':(4,4,2),'head':(6,14,-3)}),
 'cheer':dict(L=up1,R=mir(up2),o=dict(tee=.175),**{**P0,'chest':(-7,0,0),'head':(-8,8,3),'fl':(.15,.06),'fr':(-.14,-.05),'shr':24}),
 'photo':dict(L=phoneA,R=mir(phoneA),o=dict(tee=.185,belly=.022),phone=1,**{**P0,'chest':(3,0,0),'head':(5,0,0)}),
 'hips':dict(L=hip,R=mir(hip),o=dict(hem=.885,flare=.010),**{**P0,'sway':.03,'tilt':5,'chest':(-2,-6,-3),'head':(7,-14,2)}),
 'flag':dict(L=dn2,R=mir(flagA),o=dict(flare=.022,hem=.86,wide=1),**{**P0,'chest':(2,-8,1),'head':(2,-18,0)}),
 'pocket':dict(L=pocket,R=mir(pocket),o=dict(hood=1,flare=.022,hem=.86),**{**P0,'sway':-.024,'tilt':-4,'chest':(5,3,2),'head':(4,18,-2)}),
 'clap':dict(L=clapA,R=mir(clapA),o=dict(tee=.16,bust=.012,flare=.008),sx=.93,**{**P0,'chest':(-1,6,0),'head':(0,-12,4)}),
 'wave':dict(L=dn,R=mir(up2),o=dict(tee=.15,bust=.012,flare=.012,shorts=1),sx=.92,**{**P0,'sway':.03,'tilt':5,'chest':(-4,-5,-4),'head':(-5,-14,4),'shr':10}),
 'point':dict(L=point,R=mir(dn2),o=dict(tee=.19,belly=.014,shorts=1),**{**P0,'chest':(2,12,0),'head':(3,24,0)}),
 'drink':dict(L=cup,R=mir(pocket),o=dict(bust=.010,flare=.012),cup=1,sx=.93,**{**P0,'sway':-.03,'tilt':-5,'chest':(2,-4,3),'head':(4,-20,-3)}),
 'rail':dict(L=rail,R=mir(rail),o=dict(hood=1),pack=1,**{**P0,'chest':(13,5,0),'head':(-4,16,0),'lean':8}),
 'clip':dict(L=clipL,R=mir(clipR),o=dict(tee=.17,wide=1),board=1,**{**P0,'sway':.026,'tilt':4,'chest':(4,0,-2),'head':(16,8,0)}),
 'chin':dict(L=chin,R=mir(crossD),o=dict(hem=.87),**{**P0,'sway':-.03,'tilt':-5,'chest':(4,-3,2),'head':(8,-6,-4)}),
 'sit':dict(L=kneeL,R=mir(kneeL),o=dict(tee=.17,hem=.915,flare=.008),**SIT),
 'sitf':dict(L=clasp,R=mir(clasp),o=dict(hem=.915,flare=.008),**{**SIT,'lean':14,'chest':(16,4,0),'head':(-10,10,2)}),
 'sitc':dict(L=sitclap,R=mir(sitclap),o=dict(tee=.16,bust=.012,hem=.915,flare=.008),sx=.94,**{**SIT,'head':(0,-10,3)}),
 'sitp':dict(L=sitfilm,R=mir(sitfilm),o=dict(hood=1,hem=.915,flare=.010),phone=1,**{**SIT,'lean':2,'chest':(5,0,0),'head':(3,0,0)}),
}
HEADS={'short':dict(h='s'),'buzz':dict(h='z'),'curl':dict(h='c'),'cap':dict(h='s',cap=1),'team':dict(h='s',cap=1,ears=1),'ears':dict(h='z',ears=1),'shade':dict(h='c',shades=1),'tail':dict(h='l'),'long':dict(h='w'),'bob':dict(h='b',shades=1),'capl':dict(h='w',cap=1),'bucket':dict(h='s',bucket=1),'bald':dict(h='f')}
CLS=dict(leg=0,top=1,skin=2,hair=3,shoe=4,sole=5,cap=6,gear=7,white=8,hand=9,bag=10)
def hairf(k):
    lo=lambda p:p-V(0,-.016,0)*(-1)*sst(.02,.07,p[...,2])[...,None]
    base=lambda p:hairs(lo(p),False)
    if k=='s':return base
    if k=='l':return lambda p:hairs(lo(p),True)
    if k=='z':return lambda p:base(p)+.0048
    if k=='c':
        def f(p):
            d=base(p);return d-.010-(np.sin(p[...,0]*150+noise(p,60,61)*2.5)*np.sin(p[...,1]*150+noise(p,60,62)*2.5)*np.sin(p[...,2]*150))*.0055*1.0
        return f
    if k=='f':return lambda p:smax(base(p)+.003,np.maximum(p[...,1]-1.640,p[...,2]-.035),.006)
    n=dict(w=1.405,b=1.505)[k]
    def f(p):
        q=headq(p);y=p[...,1];st=np.sin(np.arctan2(p[...,0],p[...,2]+.02)*40+noise(p*V(1,.25,1),50,71)*2.4)*.0022
        sh=ell(p,V(0,1.600,-.022),V(.0925,.135 if k=='b' else .20,.098))-st;r=np.sqrt(p[...,0]**2+(p[...,2]+.02)**2);sh=smax(sh,-(sh+.020),.004);sh=smax(sh,n+.02*np.sin(p[...,0]*40)-y,.006);sh=smax(sh,(p[...,2]-(.018+.030*sst(1.60,1.66,y)))*.8,.008)
        return smin(smax(sh,y-1.70,.01),hairs(lo(p),False)-.003,.008)
    return f
def bucketf(p):
    d=np.maximum(ell(p,V(0,1.645,-.010),V(.0890,.0880,.1080)),1.640-p[...,1]);rr=np.sqrt(p[...,0]**2+((p[...,2]+.010)/1.12)**2);br=np.maximum(np.abs(p[...,1]-(1.646-(rr-.085)*.62))-.0032,np.maximum(rr-.138,.080-rr));return smin(d,br,.006)
def bones(o):
    B=[None]*NB
    def bn(R,rest,pos):return(R,pos-R@rest)
    ap=lambda b,v:b[0]@v+b[1]
    pv=V(0,.955,0);Rp=eul(o['lean'],o['tw'],o['tilt']);B[0]=bn(Rp,pv,pv+V(o['sway'],-o['drop'],-.004*o['lean']+o.get('back',0)));c=o['chest']
    Rm=eul(c[0]*.5,c[1]*.5,-o['tilt']*.4+c[2]*.5)@eul(o['lean'],0,0);m=V(0,1.06,0);B[1]=bn(Rm,m,ap(B[0],m));Rc=eul(c[0]+o['lean'],c[1],c[2]);k=V(0,1.20,0);B[2]=bn(Rc,k,ap(B[1],k));h=o['head'];n=V(0,1.475,-.008);B[3]=bn(eul(*h),n,ap(B[2],n))
    for s,A in((1,o['L']),(-1,o['R'])):
        j=J[s];b=4 if s>0 else 11;f=V(s,1,1);Rcl=Rc@rot((0,0,1),s*o['shr']);B[b]=bn(Rcl,j['cl'],ap(B[2],j['cl']));sh=ap(B[b],j['sh']);w=ap(B[2],A['w']) if 0 else A['w']+(ap(B[2],V(0,1.3,0))-V(0,1.3,0))
        el,wr=ik(sh,w,.262,.245,A['pole']);u=nrm(el-sh);fo=nrm(wr-el);H0=nrm(np.cross(j['d1'],j['d2']));H=np.cross(u,fo);H=nrm(H) if np.linalg.norm(H)>.02 else nrm(np.cross(u,V(0,0,1)))
        B[b+1]=bn(frame(u,H)@frame(j['d1'],H0).T,j['sh'],sh);F1=frame(fo,H)@frame(j['d2'],H0).T
        # the forearm turns half of the way to the palm
        pn=F1@j['pn'];t=nrm(A['pn']-fo*(A['pn']@fo));g=math.degrees(math.atan2(np.cross(pn,t)@fo,pn@t));B[b+2]=bn(rot(fo,g*.5)@F1,j['el'],el)
        Rh=frame(A['hd'],A['pn'])@frame(j['d2'],j['pn']).T;B[b+3]=bn(Rh,j['wr'],wr);ax=np.cross(j['d2'],j['pn'])
        a1=j['kn'];B[b+4]=(Rh@rot(ax,A['c'][0]),);R1=B[b+4][0];B[b+4]=bn(R1,a1,ap(B[b+3],a1));R2=R1@rot(ax,A['c'][1]);B[b+5]=bn(R2,j['k2'],ap(B[b+4],j['k2']));tp=j['wr']+j['d2']*.025+j['zc']*.028;B[b+6]=bn(Rh@rot(j['d2'],-s*A['th']*.0)@rot(ax,A['th']*.6),tp,ap(B[b+3],tp))
        l=18 if s>0 else 21;fx,fz=o['fl'] if s>0 else o['fr'];hp=ap(B[0],j['hip']);toe=s*o['toe'][0 if s>0 else 1];tr=rot((0,1,0),toe);an=V(fx,j['ank'][1],fz-.012);L1=np.linalg.norm(j['knee']-j['hip']);L2=np.linalg.norm(j['ank']-j['knee'])
        kn,an=ik(hp,an,L1,L2,tr@V(0,0,1));u=nrm(kn-hp);fo=nrm(an-kn);r1=nrm(j['knee']-j['hip']);r2=nrm(j['ank']-j['knee']);z=tr@V(0,0,1)
        B[l]=bn(frame(u,z)@frame(r1,V(0,0,1)).T,j['hip'],hp);B[l+1]=bn(frame(fo,z)@frame(r2,V(0,0,1)).T,j['knee'],kn);B[l+2]=bn(tr,j['ank'],an);B[24 if s>0 else 25]=B[l+2]
    return np.stack([b[0] for b in B]),np.stack([b[1] for b in B])
def face(v,o): # what cannot be modelled at this size: brows, eyes, lips
    q=headq(v);a=np.ones(len(v));f=v[:,2]>.045;br=np.abs(q[:,1]-1.6215-.004*np.sin(q[:,0]*60))/.0042;a*=1-.62*np.exp(-br**2)*sst(.010,.016,q[:,0])*sst(.054,.046,q[:,0])*f
    e=np.linalg.norm((q-V(.0310,1.6012,.0640))[:,:2]/V(.0135,.0058),axis=1);a*=1-.35*sst(1.25,.9,e)*f;i=np.linalg.norm((q-V(.0305,1.6012,0))[:,:2],axis=1);a*=1-.78*sst(.0072,.0048,i)*f
    l=np.linalg.norm((v-V(0,1.5440,0))[:,:2]/V(.0235,.0085),axis=1);a*=1-.34*sst(1.1,.7,l)*f;m=o.get('mouth',0)
    if m:l=np.linalg.norm((v-V(0,1.5425,0))[:,:2]/V(.0175,.0045+.0065*m),axis=1);a*=1-.75*sst(1.15,.75,l)*f
    a*=1-.45*np.exp(-((q[:,0]-.0062)/.0032)**2-((v[:,1]-1.566)/.003)**2)*f;return a
SKN=lambda p:np.maximum(skin(p),1.445-p[...,1])
TL=[dict(up=2500,lo=1350,bare=420,hand=400,boot=230,x=300,head=2100,hair=760,cap=560),dict(up=210,lo=130,bare=56,hand=52,boot=30,x=34,head=150,hair=72,cap=84),dict(up=92,lo=62,bare=26,hand=14,boot=12,x=16,head=44,hair=34,cap=36)]
def part(out,lod,k,fn,a,b,step,cls,amb,s=0,wk='suit',bone=None,uv=None):
    v,f=mc(fn,V(*a),V(*b),step*[1,1.5,1.5][lod])
    if len(f)==0:return
    v,f=decim(v,f,TL[lod][k]);n=grad(fn,v,[.0016,.006,.010][lod]);g=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(g*(n[f[:,0]]+n[f[:,1]]+n[f[:,2]])).sum(1)<0;f[bad]=f[bad][:,[0,2,1]]
    # front and back lie on their own halves of the pattern: cut the mesh along the side
    back=np.zeros(len(v),int)
    if uv:
        fb=(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])[:,2]<0);lim=.0 if uv=='face' else None
        used=np.zeros((len(v),2),bool);[np.logical_or.at(used[:,int(q)],f[fb==q].ravel(),True) for q in(False,True)];both=np.where(used.all(1))[0];mp=np.arange(len(v));mp[both]=len(v)+np.arange(len(both));f=f.copy();f[fb]=mp[f[fb]];back=np.where(used[:,1]&~used[:,0],1,0);v=np.r_[v,v[both]];n=np.r_[n,n[both]];back=np.r_[back,np.ones(len(both),int)]
    if bone is None:w=weights(v,wk,s)
    else:w=np.zeros((len(v),NB));w[:,bone]=1
    A=ao(v,n,lambda p:np.minimum(amb(p),fn(p)));c=np.zeros((len(v),4));c[:,0]=CLS[cls];c[:,1]=back
    arm=np.clip(w[:,6]*.45+w[:,7:11].sum(1),0,1)-np.clip(w[:,13]*.45+w[:,14:18].sum(1),0,1);c[:,2]=128+np.round(arm*127)
    if cls=='shoe':c[v[:,1]<.020,0]=CLS['sole']
    c[:,3]=np.clip(A,.05,1)*255;t=np.zeros((len(v),2))
    B=dict(up=(-.56,.56,1.52,.82),lo=(-.28,.28,1.05,.10),face=(-.10,.10,1.76,1.44)).get(uv)
    if B:t=np.stack([(v[:,0]-B[0])/(B[1]-B[0]),(v[:,1]-B[2])/(B[3]-B[2])],1)
    out.append((v,n,f,w,c,np.clip(t,0,1)))
def solid(out,fn,a,b,step,cls,n,uvbox=None):
    v,f=mc(fn,a,b,step);v,f=decim(v,f,n);nn=grad(fn,v,.002);g=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(g*(nn[f[:,0]]+nn[f[:,1]]+nn[f[:,2]])).sum(1)<0;f[bad]=f[bad][:,[0,2,1]];c=np.zeros((len(v),4));c[:,0]=CLS[cls];c[:,2]=128;c[:,3]=235;out.append((v,nn,f,None,c,np.zeros((len(v),2))))
def box(out,c0,M,h,cls):
    v=[];n=[];f=[]
    for a in range(3):
        for q in(1,-1):
            k=len(v);e=[(a+1)%3,(a+2)%3];N=np.zeros(3);N[a]=q
            for x,y in((-1,-1),(1,-1),(1,1),(-1,1)):p=np.zeros(3);p[a]=q*h[a];p[e[0]]=x*h[e[0]];p[e[1]]=y*h[e[1]];v.append(c0+M@p);n.append(M@N)
            f+=[[k,k+1,k+2],[k,k+2,k+3]] if q>0 else [[k,k+2,k+1],[k,k+3,k+2]]
    v,n,f=map(np.array,(v,n,f));c=np.zeros((len(v),4));c[:,0]=CLS[cls];c[:,2]=128;c[:,3]=235;out.append((v,n,f,None,c,np.zeros((len(v),2))))
def join(P,sx=1,floor=False):
    k=0;F=[]
    for p in P:F.append(p[2]+k);k+=len(p[0])
    v=np.concatenate([p[0] for p in P]);n=np.concatenate([p[1] for p in P]);return v,n,np.concatenate(F),np.concatenate([p[4] for p in P]),np.concatenate([p[5] for p in P])
def head(name,o,lod):
    out=[];h=hairf(o['h']);hat=o.get('cap') or o.get('bucket');P=lambda *a,**k:part(out,lod,*a,**k)
    P('head',SKN,(-.10,1.43,-.13),(.10,1.75,.13),.0030,'skin',SKN,wk='head',uv='face')
    P('hair',(lambda p:smax(h(p),p[...,1]-1.652,.004)+(.010 if lod else 0)) if hat else h,(-.13,1.38,-.18),(.13,1.78,.13),.0040,'hair',SKN,wk='hair')
    lite=lambda p:np.minimum(np.maximum(ell(p,V(0,1.646,-.010),V(.0910,.0950,.1120)),1.638-p[...,1]),np.maximum(ell(p,V(0,1.640,.085),V(.082,.10,.092)),np.abs(p[...,1]-1.640)-.0055))
    if o.get('cap'):P('cap',lite if lod else capp,(-.10,1.60,-.13),(.10,1.76,.19),.0036,'cap',SKN,wk='cap')
    if o.get('bucket'):P('cap',(lambda p:bucketf(p)-(.002 if lod else 0)),(-.15,1.58,-.17),(.15,1.76,.16),.0040,'cap',SKN,wk='cap')
    if o.get('shades'):P('x',(lambda p:shades(p)-.003) if lod else shades,(-.09,1.56,-.02),(.09,1.64,.11),.0024,'gear',SKN,bone=3)
    if o.get('ears'):P('x',(lambda p:ears(p)-(.003 if lod else 0)) if not o.get('cap') else (lambda p:ears(p*V(.93,.95,1)+V(0,.075,0))-(.003 if lod else 0)),(-.13,1.50,-.07),(.13,1.80,.05),.0042,'gear',SKN,bone=3)
    v,n,f,c,t=join(out);v=v-V(0,1.475,-.008);print('head',name,lod,len(v),len(f),flush=True);return v,n,f,c,t,None
def body(name,o,lod):
    c_=o['o'];up,lo,bare=cloth(c_);out=[];P=lambda *a,**k:part(out,lod,*a,**k)
    amb=lambda p:MIN(up(p),lo(p),bare(p),skin(p),*[hand(p,s) for s in(1,-1)],*[boot(p,s) for s in(1,-1)])
    P('up',up,(-.56,.82,-.20),(.56,1.52,.22),.0066,'top',amb,uv='up');P('lo',lo,(-.27,.10,-.17),(.27,1.05,.17),.0070,'leg',amb,uv='lo')
    if c_.get('tee') or c_.get('shorts'):P('bare',bare,(-.54,.08,-.14),(.54,1.45,.14),.0062,'skin',amb)
    for s in(1,-1):
        m=J[s]['wr']+J[s]['d2']*.07;P('hand',lambda p:hand(p,s)-(.003 if lod==2 else 0),m-.125,m+.125,.0036,'hand',amb,s,'hand');P('boot',(lambda p:smax(boot(p,s),p[...,1]-.095,.004)) if c_.get('shorts') else (lambda p:boot(p,s)),(s*.11-.07,-.012,-.09),(s*.11+.07,.23,.20),.0056,'shoe',amb,s,'boot')
    if o.get('pack'):P('x',pack,(-.15,1.0,-.29),(.15,1.45,-.05),.0070,'bag',amb,bone=2)
    R,t=bones(o);q=[]
    for v,n,f,w,c,u in out:
        w=w/w.sum(1,keepdims=True);v2=np.einsum('vb,bij,vj->vi',w,R,v)+w@t;n2=np.einsum('vb,bij,vj->vi',w,R,n);n2/=np.linalg.norm(n2,axis=1,keepdims=True)+1e-9;q.append((v2,n2,f,None,c,u))
    at=lambda b,v:R[b]@v+t[b]
    if o.get('phone'):
        c0=(at(7,J[1]['kn'])+at(14,J[-1]['kn']))/2+V(0,.022,.004);box(q,c0,I3,(.074,.036,.0045),'gear')
    if o.get('cup'):
        c0=at(7,J[1]['kn']+J[1]['pn']*.040);solid(q,lambda p:np.maximum(np.linalg.norm((p-c0)[...,[0,2]],axis=-1)-.036-.10*(p[...,1]-c0[1])*.5,np.abs(p[...,1]-c0[1])-.055),c0-.075,c0+.075,.0042,'white',90 if lod==0 else 14)
    if o.get('board'):
        c0=at(7,J[1]['kn'])+V(-.10,.052,.050);M=rot((1,0,0),-62);box(q,c0,M,(.115,.155,.004),'gear');box(q,c0+M@V(0,-.005,.006),M,(.100,.138,.0036),'white')
    v,n,f,c,u=join(q);sx=o.get('sx',1);S=V(sx,.97 if sx<1 else 1,sx);v=v*S;y0=v[:,1].min();v[:,1]-=y0;nk=at(3,V(0,1.475,-.008))*S-V(0,y0,0)
    print('body',name,lod,len(v),len(f),'height %.2f'%v[:,1].max(),flush=True);return v,n,f,c,u,dict(head=[round(float(x),5) for x in (*R[3].T.ravel(),*nk)],yaw=round(math.radians(o['head'][1]),4))
if __name__=='__main__':
    import pickle,os;PK='/tmp/claude-0/crowd.pkl';only=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else None;O=pickle.load(open(PK,'rb')) if only and os.path.exists(PK) else {}
    for lod in(0,1,2):
        for k in HEADS:
            if not only or 'h_'+k in only:O[f'h_{k}{lod}']=head(k,HEADS[k],lod)
        for k in POSES:
            if not only or 'b_'+k in only:O[f'b_{k}{lod}']=body(k,POSES[k],lod)
    pickle.dump(O,open(PK,'wb'))
    blob=b'';bv=[];ac=[];ms=[];nd=[]
    def view(a,ct,ty,norm,tgt,**x):
        global blob
        while len(blob)%4:blob+=b'\0'
        b=a.tobytes();bv.append(dict(buffer=0,byteOffset=len(blob),byteLength=len(b),target=tgt,**({'byteStride':a.shape[1]*a.itemsize} if tgt==34962 else {})));blob+=b;ac.append(dict(bufferView=len(bv)-1,componentType=ct,count=len(a) if tgt==34962 else a.size,type=ty,**({'normalized':True} if norm else {}),**x));return len(ac)-1
    for nm,(v,n,f,c,u,x) in O.items():
        p=v.astype('<f4');z=np.zeros((len(v),1));ms.append(dict(name=nm,primitives=[dict(attributes=dict(POSITION=view(p,5126,'VEC3',False,34962,min=[float(a) for a in p.min(0)],max=[float(a) for a in p.max(0)]),NORMAL=view(np.c_[np.round(n*127),z].astype('i1'),5120,'VEC3',True,34962),TEXCOORD_0=view(np.round(u*65535).astype('<u2'),5123,'VEC2',True,34962),COLOR_0=view(np.round(c).astype('u1'),5121,'VEC4',True,34962)),indices=view(f.astype('<u2').ravel()[None].T,5123,'SCALAR',False,34963))]));nd.append(dict(mesh=len(ms)-1,name=nm,**({'extras':x} if x else {})))
    while len(blob)%4:blob+=b'\0'
    js=json.dumps(dict(asset=dict(version='2.0',generator='crowd.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(nd))))],nodes=nd,meshes=ms,accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(blob))]),separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
    d=struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+blob;out=sys.argv[2] if len(sys.argv)>2 else '/home/user/game/test/world/people2.glb';open(out,'wb').write(struct.pack('<III',0x46546C67,2,12+len(d))+d);print(out,12+len(d))
    np.savez('/tmp/claude-0/crowd.npz',**{k+'_'+c:a for k,x in O.items() for c,a in zip('vnfcu',x)},**{k+'_h':np.array(x[5]['head']) for k,x in O.items() if x[5]})
