# Skin pictures, second edition: human_skin.webp (colour without painted light), human_rel.webp (relief and zones), human_pores.webp (fine grain, repeats).
# usage: python3 skin2.py <folder a/>   Needs no Blender: takes the mesh from models/human.bin and the cutting of the head from head.py.
import sys,os,json,zlib,numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt,zoom
from scipy.spatial import cKDTree
Image.MAX_IMAGE_PIXELS=None;WHAT=sys.argv[2] if len(sys.argv)>2 else 'skin rel pores'
SRC=open('/home/user/game/build/people/head.py').read()
a,b=SRC.index('# ---- shapes\n'),SRC.index('# ---- refine once');c=SRC.index('key=np.round(np.concatenate([Q2')
exec((SRC[:a]+SRC[b:c]).replace(',bpy','').replace('from mathutils.bvhtree import BVHTree',''))
exec(SRC[SRC.index('SK=[('):SRC.index('pnf=np.cross')])
OUT=sys.argv[1].rstrip('/')+'/'   # after head.py's lines, which set a folder of their own
r=zlib.decompress(open('/home/user/game/models/human.bin','rb').read());q=int.from_bytes(r[:4],'little');hd=json.loads(r[4:4+q]);G=lambda k:np.frombuffer(r,hd[k][0],hd[k][2],4+q+hd[k][1])
rv,ruv,rt=G('rv').astype(int),G('ruv').reshape(-1,2)/65535,G('rt').reshape(-1,3).astype(int)
base=G('base').reshape(-1,3).astype(float);fine=sp.csr_matrix((G('skW')/1e4,G('skI'),G('skP')),(hd['NR'],hd['nB']))@base
mm=232/(base[hd['top'],1]-base[hd['chin'],1]);e0=(np.array([base[i].min(0)+base[i].max(0) for i in hd['eye']])/2).mean(0);X3=(fine-e0)*mm   # millimetres from the middle between the eyes
ex_=abs(np.array([(base[i].min(0)+base[i].max(0))[0]/2 for i in hd['eye']])).mean()*mm
# ---- the face gets most of the picture: the old place in the tile goes through two curves. The same numbers stand in people.js (WARP)
KU=[[0,0],[.145,.03],[.62,.10],[.78,.235],[.83,.345],[1,1]];KV=[[0,0],[.035,.015],[.085,.05],[.17,.145],[.24,.30],[.34,.70],[.41,.855],[.50,.95],[.60,.97],[1,1]]
if WHAT=='knots':print(KU,KV);sys.exit()
wrp=lambda p:np.stack([np.interp(p[:,e],*np.array(K).T) for e,K in((0,KU),(1,KV))],1)
NW,NH=1536,3072;uvn=wrp(ruv)*[NW,NH];T=uvn[rt];V3=X3[rv][rt]
# ---- place in space of every picture point
pos=np.full((NH,NW,3),np.nan,'f4')
cr2=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0];ar=np.abs(cr2(T[:,1]-T[:,0],T[:,2]-T[:,0]))
for i in range(len(T)):
    if ar[i]<1e-6:continue
    t=T[i];x0,y0=np.floor(t.min(0)-1.5).astype(int).clip(0);x1,y1=np.minimum(np.ceil(t.max(0)+1.5).astype(int),[NW,NH]);
    if x1<=x0 or y1<=y0:continue
    y,x=np.mgrid[y0:y1,x0:x1]+.5;d=cr2(t[1]-t[0],t[2]-t[0]);w1=((x-t[0,0])*(t[2,1]-t[0,1])-(y-t[0,1])*(t[2,0]-t[0,0]))/d;w2=((y-t[0,1])*(t[1,0]-t[0,0])-(x-t[0,0])*(t[1,1]-t[0,1]))/d;w0=1-w1-w2
    e=.02+1.2/np.sqrt(ar[i]);on=(w0>-e)&(w1>-e)&(w2>-e);ins=(w0>=0)&(w1>=0)&(w2>=0);P=w0[...,None]*V3[i,0]+w1[...,None]*V3[i,1]+w2[...,None]*V3[i,2];z=pos[y0:y1,x0:x1];use=on&(ins|np.isnan(z[...,0]));z[use]=P[use]
M=~np.isnan(pos[...,0]);near=distance_transform_edt(~M,return_distances=False,return_indices=True);pos=pos[near[0],near[1]];bl=lambda a:a[near[0],near[1]]
dy,dx=np.gradient(pos,axis=(0,1));pu=np.linalg.norm(dx,axis=-1).clip(.02,2);pv=np.linalg.norm(dy,axis=-1).clip(.02,2);nr=np.cross(dx,dy);nr=gaussian_filter(nr/(np.linalg.norm(nr,axis=-1,keepdims=True)+1e-9),(1,1,0));nr*=np.sign(np.nanmedian(nr[(pos[...,2]>5)&M][:,2]))
x,y,z=pos[...,0],pos[...,1],pos[...,2];ax=np.abs(x);xx,yy=np.meshgrid((np.arange(NW)+.5)/NW,(np.arange(NH)+.5)/NH)
ou=np.interp(xx,*np.array(KU)[:,::-1].T);ov=np.interp(yy,*np.array(KV)[:,::-1].T)   # old place in the tile
mouth=ou<.145;S_=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));su=np.interp(ou,W_[0][1],W_[0][0]);sv=np.interp(ov,W_[1][1],W_[1][0])
def samp(p,mode='RGB'):
    im=Image.open(p).convert(mode);im=np.asarray(im if im.size==(2048,2048) else im.resize((2048,2048))).astype('f4');im=im if im.ndim==3 else im[...,None]
    lo_=(np.array([(1-sv).min(),su.min()])*2048-8).astype(int).clip(0);return bl(np.stack([map_coordinates(im[lo_[0]:,lo_[1]:,k],[(1-sv)*2048-.5-lo_[0],su*2048-.5-lo_[1]],order=3,mode='nearest') for k in range(im.shape[2])],-1))
TXd=mh.D+'textures/';lips,ears,lids=[samp(TXd+f'mpfb_{k}.jpg','L')[...,0].clip(0,255)/255 for k in('lips','ears','eyelids')]
lips=lips*(~mouth);nose=pos[(ax<4)&M&(y<-15)&(y>-60)&~mouth];nt=nose[np.argmax(nose[:,2])];lc=pos[(lips>.5)&M&(z>0)].mean(0);ch=(base[hd['chin']]-e0)*mm
fr=S_(-38,-8,z)*(~mouth)
print('eyes ±%.0f'%ex_,'nose',nt.round(),'lips',lc.round(),'chin',ch.round(),'mm a point across/down: cheek',pu[(abs(ax-38)<4)&(abs(y+38)<4)&M].mean(),pv[(abs(ax-38)<4)&(abs(y+38)<4)&M].mean(),'nose',pu[(ax<4)&(abs(y-nt[1])<4)&M].mean(),pv[(ax<4)&(abs(y-nt[1])<4)&M].mean())
R=np.random.default_rng(7);VOLR=[R.normal(size=(48,48,48)).astype('f4') for _ in range(3)]
def noise(f,k=0,o=(0,0,0),str_=(1,1,1)): # smooth noise, f = size of a lump in mm
    c=[((pos[...,e]/f*str_[e]+o[e]+500.)%47) for e in range(3)];return map_coordinates(VOLR[k],c,order=1 if f>=8 else 1,mode='grid-wrap')
def fbm(f,k=0,o=3,**kw):return sum(noise(f/2**i,(k+i)%3,(i*7.3,i*3.1,i*5.7),**kw)*.55**i for i in range(o))
lump=lambda cx,cy,rx,ry,p=1.:np.exp(-(((ax-cx)/rx)**2+((y-cy)/ry)**2)**p)*fr
zn=lump(0,nt[1],15,17)*S_(nt[2]-34,nt[2]-14,z);zt=lump(0,nt[1]+2,9,10)*S_(nt[2]-18,nt[2]-5,z);zc=lump(33,nt[1]+1,20,19);zin=lump(21,nt[1]+4,10,15);fo=S_(22,36,y)*fr*(ax<75);cn=lump(0,(ch[1]+lc[1])/2-3,19,12);ul=lump(0,(nt[1]+lc[1])/2-3,19,7)
eye=np.exp(-(np.clip(np.hypot((ax-ex_)/1.25,(y+1))-9,0,99)/7)**2)*fr;scalp=S_(50,66,y+np.clip(8-z,0,200)*.55)*(1-ears)
scalp=np.maximum(scalp,S_(-12,-34,z)*S_(-62,-42,y)*(1-ears))
if 'rel' in WHAT or 'skin' in WHAT:
    # ---- pores: points strewn over the surface, closer and wider on nose and cheeks
    size=(.14+.055*np.clip(zn*1.1+zin*.3,0,1)+.03*zc+.04*cn+.02*fo)*(1-.8*eye);depth=(.24+.34*np.clip(zn*1.0+zin*.25,0,1)*(1-.5*S_(9,15,ax))+.13*zc+.24*cn+.10*fo)*(1+.35*np.tanh(noise(5,1)))*(1-eye)*(1-lips.clip(0,1))*(1-.6*ears)*(~mouth);dens=(.60+.75*zn+.35*zin+.25*fo+.25*zc)*(1+.3*np.tanh(noise(3.,2)))*(~mouth)
    w=(dens*pu*pv*M);N=int(w.sum());cs=np.cumsum(w.ravel());pick=np.searchsorted(cs,R.random(N)*cs[-1]).clip(0,NW*NH-1);py,px=np.divmod(pick,NW);py=py+R.random(N)-.5;px=px+R.random(N)-.5
    # push apart those that lie too close
    for _ in range(3):
        iy,ix=py.astype(int).clip(0,NH-1),px.astype(int).clip(0,NW-1);Q=np.stack([px*pu[iy,ix],py*pv[iy,ix]],1);d,j=cKDTree(Q).query(Q,2);v=Q-Q[j[:,1]];k=np.clip(.75-d[:,1],0,1)/(d[:,1]+.05)*.5;px=(px+v[:,0]*k/pu[iy,ix]).clip(0,NW-1);py=(py+v[:,1]*k/pv[iy,ix]).clip(0,NH-1)
    iy,ix=py.astype(int),px.astype(int);rad=size[iy,ix]*R.lognormal(0,.28,N);dp=depth[iy,ix]*R.lognormal(0,.38,N);H=np.zeros((NH,NW),'f4');rx=np.maximum(rad/pu[iy,ix],.62);ry=np.maximum(rad*R.uniform(.85,1.35,N)/pv[iy,ix],.62);el=rad**2/(rx*pu[iy,ix]*ry*pv[iy,ix]/1.0)
    for oy in range(-5,6):
        for oxx in range(-5,6):
            a_=iy+oy;b_=ix+oxx;ok=(a_>=0)&(a_<NH)&(b_>=0)&(b_<NW);g=np.exp(-.5*(((b_+.0-px)/rx)**2+((a_+.0-py)/ry)**2))*dp*el.clip(0,1)**.5;np.add.at(H,(a_[ok],b_[ok]),-g[ok].astype('f4'))
    pore=np.clip(H,-1.6,0);print('pores',N)
    # uneven ground between them
    und=(fbm(1.5,0,2)*.45+noise(3.4,1)*.30)*(1-.6*eye)*(1-lips)
    ln=lambda f,wob,w_,k=0:np.exp(-((np.abs(((f+wob)%1)-.5))/w_)**2)
    wv=noise(16,2)*1.6+noise(6,1)*.5;fh=fo*ln(y/2.3+wv*.45,0,.10)*S_(-.5,.9,noise(9,0,str_=(.3,1,1)))*.45
    ue=np.exp(-(np.hypot((ax-ex_)/17,(y+13)/6.5))**4)*fr*ln(y/1.5-((ax-ex_)/17)**2*1.6+(ax-ex_)*.03+noise(6,0)*.75+noise(2.5,2)*.15,0,.15)*S_(-.5,1.1,noise(4,1))*.34
    lp=lips*(ln(x/1.35+noise(5,1)*.35+noise(2.2,0)*.14,0,.16)*S_(-.9,.8,noise(3.2,2))*.62+ln(x/.62+noise(3,2)*.45,0,.2)*.22+.35*noise(1.2,0))
    nk_=S_(ch[1]-4,ch[1]-22,y)*ln(y/3.0+noise(11,1)*.7,0,.12)*.35
    Hy=pore*.62+und*.20-fh*.55-ue*.6-lp*.75-nk_
    # ---- the lines of age, as grooves along curves drawn on the front of the face
    half=2;ps=pos[::half,::half];fm_=M[::half,::half]&(ps[...,2]>-60)&~mouth[::half,::half];tr=ps[fm_];front=tr[tr[:,2]>-25];k2=cKDTree(front[:,:2])
    Ho=np.zeros(fm_.shape,'f4')
    def groove(pts,wd,dpt,both=True,sm=.5):
        pts=np.array(pts,float);t=np.linspace(0,1,len(pts));from scipy.interpolate import CubicSpline as C_;q_=C_(t,pts)(np.linspace(0,1,160))
        for sg in((1,-1) if both else (1,)):
            p2=q_*[sg,1];i_=k2.query(p2,6)[1];zz=front[i_][:,:,2].max(1);p3=np.c_[p2,gaussian_filter(zz,3)];d,j=cKDTree(p3).query(tr,distance_upper_bound=wd*5);ok=np.isfinite(d);tt=j[ok]/159;en=np.sin(np.pi*tt.clip(.02,.98))**sm;v=np.zeros(len(tr),'f4');u_=d[ok]/wd;v[ok]=dpt*en*(-np.exp(-u_**2*1.2)+.30*np.exp(-(u_-2.0)**2*1.1));Ho[fm_]+=v
    al=14.;mc=[abs(pos[(lips>.5)&M&(z>0)][:,0]).max(),lc[1]]
    groove([[al+2,nt[1]+5],[al+7,nt[1]-4],[al+13,nt[1]-15],[mc[0]+5,lc[1]+9],[mc[0]+8.5,lc[1]-2]],2.1,1.05,True,1.1);groove([[mc[0]+2,lc[1]-3],[mc[0]+4,lc[1]-11],[mc[0]+3,lc[1]-19]],1.,.45)
    for k,(yy_,sp_,dd) in enumerate([(31,40,.45),(38,47,.75),(45.5,50,.8),(53,46,.6),(60,38,.38)]):
        r2_=np.random.default_rng(k);groove([[-sp_,yy_-3+r2_.normal()],[-sp_*.55,yy_+2+r2_.normal()],[-3,yy_-.8+r2_.normal()*.8],[sp_*.5,yy_+2.2+r2_.normal()],[sp_,yy_-3+r2_.normal()]],.85,dd,False,.35)
    groove([[5.5,13],[6.2,20],[5.,27]],.8,.6);groove([[9.5,17],[10,22],[9,27]],.6,.28)
    for k,(a0,l_,dd) in enumerate([(.62,14,.34),(.33,18,.55),(.05,19,.7),(-.22,18,.55),(-.5,15,.4),(-.75,11,.25)]):
        o_=np.array([ex_+19,-1.5]);d_=np.array([np.cos(a0),np.sin(a0)]);groove([o_+d_*1,o_+d_*l_*.5+[0,-.8],o_+d_*l_],.55,dd)
    groove([[ex_-15,-8],[ex_-8,-14.5],[ex_+4,-16.5],[ex_+14,-13]],1.1,.55);groove([[ex_-13,-12],[ex_-3,-20],[ex_+10,-21]],.8,.25)
    for yy_ in(-16,-31,-44):groove([[-44,ch[1]+yy_+8],[-20,ch[1]+yy_+1],[0,ch[1]+yy_],[22,ch[1]+yy_+2],[44,ch[1]+yy_+8]],1.,.5,False)
    Ho=zoom(Ho,half,order=1)[:NH,:NW]
    cr=(1-ln(y/1.9+x*.15/1.9+noise(7,1)*.8,0,.13)*.5)*(1-.0)-1+(1-ln(ax/2.3-y*.25/2.3+noise(6,2)*.8,0,.12)*.4)-1
    Ho=Ho+(cr*.24*(1-scalp)+pore*.28+und*.16-ue*1.1)*(1-lips)*(~mouth)-lips*ln(x/1.7+noise(5,1)*.5,0,.17)*.5
    HY=Hy;EN=lambda h,r_:(bl(h)/r_*.5+.5).clip(0,1)*255
if 'rel' in WHAT:
    # ---- zones
    jaw=S_(nt[1]+2,nt[1]-16,y+np.clip(ax-30,0,60)*-.42+ 0)*S_(ch[1]-38,ch[1]-14,y)*S_(-55,-20,z);philt=np.clip(ul*1.9,0,1);jaw=jaw*(.72+.28*S_(-1,1,noise(7,0)));be=np.clip(np.maximum(jaw*(1-.75*lump(24,lc[1]+12,13,12)),philt),0,1)*(1-S_(.05,.4,gaussian_filter(lips,3)))*(1-ears)*(1-np.clip(zn*1.5,0,1))*(~mouth);side=S_(44,56,ax)*S_(-45,-25,z)*S_(5,-18,y)*S_(ch[1]-10,ch[1]+14,y)*.45;be=np.clip(np.maximum(be,side*(1-ears)),0,1)
    redz=np.clip(.75*zt+.35*zn+.80*lump(36,nt[1]+3,19,15)+.40*cn+.75*ears+.55*lump(al+2,nt[1]-2,6,8)+.35*eye,0,1);ves=np.clip(1-np.abs(noise(3.1,0)+.5*noise(1.5,1))/.10,0,1)*S_(.3,1.3,noise(7,2));redz=np.clip(redz*(.80+.22*fbm(6,1,3))+ves*.20*np.clip(zn+zc*.8,0,1)+.06*fbm(9,2,3),0,1)
    oil=np.clip(1.0*zt+.75*zn+.65*lump(0,42,32,18)+.45*ul+.35*cn+.25*zin,0,1)*(.85+.2*fbm(4,0,2))
    # freckles: small irregular spots over nose and cheeks, few elsewhere
    w=(np.clip(1.1*zn+1.2*lump(30,nt[1]+8,24,17)+.25*fo+.10*fr,0,1.2)*pu*pv*M*(1-lips)*(1-eye*.8));cs=np.cumsum(w.ravel());NF=int(cs[-1]*.20);pick=np.searchsorted(cs,R.random(NF)*cs[-1]);fy,fx=np.divmod(pick,NW);fr_=R.lognormal(-.55,.38,NF).clip(.25,1.7);st=R.uniform(.25,1,NF)**1.3;sp_=np.zeros((NH,NW),'f4');wb=noise(1.,0)*.28
    for i in range(NF):
        a_=int(fr_[i]*2.2/pv[fy[i],fx[i]])+1;b_=int(fr_[i]*2.2/pu[fy[i],fx[i]])+1;a_=min(a_,40);b_=min(b_,40);sl=(slice(max(0,fy[i]-a_),fy[i]+a_+1),slice(max(0,fx[i]-b_),fx[i]+b_+1));d=np.linalg.norm(pos[sl]-pos[fy[i],fx[i]],axis=-1)/fr_[i]+wb[sl];sp_[sl]=np.maximum(sp_[sl],st[i]*S_(1.25,.45,d))
    print('freckles',NF);T0=EN(Hy,1.);T1=EN(Ho,1.);g3=lambda a:np.repeat(a[...,None],3,-1);sh=lambda *a:np.stack([bl(k).clip(0,1)*255 for k in a],-1)
    im=np.concatenate([np.concatenate([g3(T0),g3(T1)],1),np.concatenate([sh(gaussian_filter(lips,1.5),gaussian_filter(ears,5),gaussian_filter(be,4)),sh(sp_,redz,oil)],1)],0);Image.fromarray(im.round().astype('u1')).save(OUT+'human_rel.webp.n',format='WEBP',quality=86,method=5);os.replace(OUT+'human_rel.webp.n',OUT+'human_rel.webp');print('rel',os.path.getsize(OUT+'human_rel.webp'),'heights',Hy[M].std(),Ho[M].std(),np.abs(Hy)[M].max(),np.abs(Ho)[M].max())
if 'skin' in WHAT:
    mw,m2=768,1536;at=np.zeros((4*m2,4*mw,3),'u1');hf=lambda a:np.asarray(a).reshape(m2,2,mw,2,*a.shape[2:]).mean((1,3));mp=hf((pu+pv)/2);MEAN=np.array([206,160,138.])
    P_=dict(M=hf(M*1.),lips=hf(lips),eye=hf(eye),scalp=hf(scalp),mouth=hf(mouth*1.),ears=hf(ears),x=hf(ax),y=hf(y),z=hf(z));ok=(P_['M']>.5)*(1-np.clip(P_['lips']*2,0,1))*(1-np.clip(P_['eye']*1.3,0,1))*(1-np.clip(P_['scalp']*1.6,0,1))*(P_['mouth']<.01);nos=np.exp(-(np.hypot((P_['x']-7)/8,(P_['y']-nt[1]+7)/6))**2);brow=np.exp(-(np.hypot((P_['x']-ex_)/24,(P_['y']-17)/8))**4)*(P_['z']>-25);ok=ok*(1-nos)*(1-.97*brow)+1e-4
    grain=hf(fbm(1.6,1,3)*.6+noise(5,0)*.4);grc=[hf(fbm(4,k,3)) for k in range(3)];pr=hf(HY);chk=(abs(P_['x']-38)<9)&(abs(P_['y']-nt[1])<9)&(P_['M']>.9)&(P_['z']>-25)&(P_['mouth']<.01)
    nbl=lambda a,s_:np.stack([gaussian_filter(a[...,k]*ok,s_) for k in range(3)],-1)/gaussian_filter(ok,s_)[...,None]
    for i,(k,p) in enumerate(SK):
        q_=(S+'skins/'+p if '/skins/' not in p else '/home/user/mhpacks/'+p)+'.png';a=hf(samp(q_)).clip(1,255)
        wide=nbl(a,46);low=nbl(a,9);mean=a[chk].mean(0);cm=wide/mean;gl=cm.mean(-1,keepdims=True)
        # fine light and dark of the photograph against its surroundings, painted shadows and lashes held back
        d=a/low-1;cl_=.17*(1-.72*np.clip(P_['eye']+brow+nos,0,1))*(1-.9*np.clip(P_['scalp']*1.5,0,1));d=np.tanh(d/(cl_[...,None]+1e-3))*cl_[...,None]
        fine_=d-np.stack([gaussian_filter(d[...,e],2.2) for e in range(3)],-1);d=d*.85+fine_*.75
        mid=low/wide-1;mid=np.tanh(mid/.10)*.10;ton=(1+(cm/gl-1)*.55)*(1+.20*np.tanh((gl-1)/.12)*.12)
        t=MEAN*ton*(1+d)*(1+mid*.55);t*=(1+.034*grain)[...,None]*(1+.05*pr)[...,None];t*=1+np.stack([grc[0]*.010,grc[1]*.022,grc[2]*.026],-1)
        e_=P_['eye'][...,None];t*=1-e_*np.array([.03,.065,.05]);l_=np.clip(gaussian_filter(P_['lips'],(2.2,2.2)),0,1)[...,None]
        la=np.stack([gaussian_filter(a[...,e]*P_['lips'],7) for e in range(3)],-1)/(gaussian_filter(P_['lips'],7)[...,None]+1e-3);ld=np.tanh((a/(la+1)-1)/.16)*.16;tl=MEAN*np.array([.885,.745,.745])*(1+ld)*(1+.13*pr)[...,None];t=t*(1-l_)+tl*l_
        mo=(P_['mouth']>.01);t[mo]=(np.array([150,66,62])*(1+.05*grain[...,None]))[mo]
        t*=MEAN/t[chk].mean(0);at[i//4*m2:(i//4+1)*m2,i%4*mw:(i%4+1)*mw]=t.clip(0,255).round()
    Image.fromarray(at).save(OUT+'human_skin.webp.n',format='WEBP',quality=91,method=5);os.replace(OUT+'human_skin.webp.n',OUT+'human_skin.webp');print('skin',os.path.getsize(OUT+'human_skin.webp'))
if 'pores' in WHAT:
    # ---- the finest grain, 32 mm square, repeats: net of skin lines, and the stubble of a beard (alpha)
    k=1024;L=32.;R=np.random.default_rng(3);g=(np.arange(k)+.5)/k*L;gx,gy=np.meshgrid(g,g);Q=np.c_[gx.ravel(),gy.ravel()]
    wrapn=lambda s_,sd:(lambda a:a/a.std())(gaussian_filter(np.random.default_rng(sd).normal(size=(k,k)),s_,mode='wrap'))
    def cells(sz,st):
        m_=int(L/sz);c=(np.stack(np.meshgrid(np.arange(m_),np.arange(m_)),-1).reshape(-1,2)+.5+R.uniform(-.48,.48,(m_*m_,2)))*L/m_;q=(Q+np.c_[wrapn(14,5).ravel(),wrapn(14,6).ravel()]*sz*.25)%L;d=cKDTree(c%L,boxsize=L).query(q,2)[0];return (d[:,1]-d[:,0]).reshape(k,k)/sz
    a=cells(.85,1);b=cells(.42,1);h=-np.exp(-(a/.13)**2)*.030-np.exp(-(b/.16)**2)*.011+wrapn(5,1)*.005+wrapn(2,2)*.0025;h=gaussian_filter(h,.8,mode='wrap')
    px=L/k;sx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px);sy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px);print('slope',sx.std(),np.abs(sx).max())
    st=np.zeros((k,k));NS=int(L*L*.62);c=R.random((NS,2))*L
    for _ in range(6):d,j=cKDTree(c,boxsize=L).query(c,2);v=c-c[j[:,1]];v-=np.round(v/L)*L;c=(c+v*np.clip(1.0-d[:,1:2],0,1)*.4)%L
    for i in range(NS):
        le=R.uniform(.18,.75);w_=R.uniform(.055,.09);an=R.normal(0,.5);dr=np.array([np.sin(an),-np.cos(an)]);e=int(1.1/px);ci=(c[i]/px).astype(int);o=np.arange(-e,e+1);oy,oxx=np.meshgrid(o,o,indexing='ij');vx=(ci[0]+oxx+.5)*px-c[i,0];vy=(ci[1]+oy+.5)*px-c[i,1];t=np.clip(vx*dr[0]+vy*dr[1],0,le);d=np.hypot(vx-t*dr[0],vy-t*dr[1]);val=S_(w_+.03,w_-.02,d)*(1-.5*t/le);I_=np.ix_((ci[1]+o)%k,(ci[0]+o)%k);st[I_]=np.maximum(st[I_],val)
    im=np.stack([(sx/.5*.5+.5),(sy/.5*.5+.5),(h-h.min())/(h.max()-h.min()),st],-1).clip(0,1)
    im=Image.fromarray((im*255).round().astype('u1'));im.save(OUT+'human_pores.webp.n',format='WEBP',lossless=True,exact=True,method=5);os.replace(OUT+'human_pores.webp.n',OUT+'human_pores.webp');print('pores',os.path.getsize(OUT+'human_pores.webp'),'stubble mean',st.mean(),'height mean',np.asarray(im)[...,2].mean()/255)
