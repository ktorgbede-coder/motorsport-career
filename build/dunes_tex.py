# Ground, brick, roof and concrete pictures of the dunes venue (Ostervelde) from Poly Haven scans (all CC0), brought to a given mean colour (linear) so that the shader can mix them; and eight brick house fronts of 6.4 x 6.4 m put together from the brick scans.
# python3 dunes_tex.py <folder with <asset>_c.jpg, <asset>_n.jpg> <folder for the results>
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D,O=sys.argv[1:3];O+='/dunes_'
load=lambda n,k='c',s=1024:np.array(Image.open(f'{D}/{n}_{k}.jpg').convert('RGB').resize((s,s),Image.LANCZOS)).astype(float)/255
def flat(l,s,k):   # remove the large light and dark areas that show up as repetition from the air
    m=np.stack([gaussian_filter(l[...,i],s,mode='wrap') for i in range(3)],-1);return l*((l.mean((0,1))/m)**k)
sv=lambda l,n,q:Image.fromarray((np.clip(l,0,1)**(1/2.2)*255+.5).astype('u1')).save(O+n,quality=q)
def norm(src,mean,sat,s,k,con,size=1024):
    l=flat(load(src,s=size)**2.2,s,k);g=l.mean(-1,keepdims=True);l=g+(l-g)*sat;l=np.maximum(l/l.mean((0,1)),1e-4)**con;return l/l.mean((0,1))*np.array(mean)
for src,out,mean,sat,s,k,con,q in(
 ('sand_03','sand',(.47,.385,.265),.8,120,.9,1.9,84),('aerial_sand','tram',(.46,.38,.265),.45,200,.6,1.25,82),('withered_grass','dry',(.27,.215,.120),.8,90,.7,1.15,82),
 ('grass_ground','lawn',(.105,.118,.046),.9,90,.6,1.25,82),('leafy_grass','moss',(.135,.130,.052),.55,90,.7,1.2,82),('forrest_sand_01','lit',(.250,.200,.130),.7,110,.7,1.0,82),('coast_land_rocks_01','air',(.155,.125,.075),.7,140,.5,1.0,82),
 ('clay_roof_tiles_03','roof',(.235,.088,.050),.80,150,.6,1.0,84),('concrete_wall_007','conc',(.30,.29,.262),.7,170,.5,1.7,84)):
    sv(norm(src,mean,sat,s,k,con),out+'_c.jpg',q)
# relief of the ground: matted grass with trodden sand under it
n=(load('withered_grass','n')*2-1)*.7+(load('aerial_sand','n')*2-1)*.8;n[...,2]=1;n/=np.linalg.norm(n,axis=-1,keepdims=True);Image.fromarray((n*127.5+128).clip(0,255).astype('u1')).save(O+'gr_n.jpg',quality=80)
Image.fromarray((load('concrete_wall_007','n')*255).astype('u1')).save(O+'conc_n.jpg',quality=80)
# ---------------------------------------------------------------- house fronts, 80 pixels a metre
P=512;M=P/6.4;r=np.random.default_rng(12);B={}
def brick(n,metres,mean,sat,con=1.):B[n]=norm(n,mean,sat,60,.7,con,int(metres*M))
brick('brick_wall_006',3,(.175,.062,.036),.85);brick('brick_wall_09',2.01,(.20,.125,.085),1.0);brick('whitewashed_brick',2,(.52,.50,.45),.5,.8);brick('brick_wall_10',1.9,(.085,.048,.038),.9)
def tile(a,y,x,h,w):return np.take(np.take(a,np.arange(y,y+h)%a.shape[0],0),np.arange(x,x+w)%a.shape[1],1)
def noise(s,h=P,w=P):n=gaussian_filter(r.normal(size=(h,w)),s,mode='wrap');return n/n.std()
I=lambda *v:[int(round(q)) for q in v]
def rect(c,x0,y0,x1,y1,col):x0,y0,x1,y1=I(x0,y0,x1,y1);c[max(0,y0):y1,max(0,x0):x1]=np.array(col)*(1+.05*noise(3)[max(0,y0):y1,max(0,x0):x1,None])
def shadow(c,x0,y0,x1,y1,d,k=.45):x0,y0,x1,y1=I(x0,y0,x1,y1);m=np.zeros((P,P));m[max(0,y0):y1,max(0,x0):x1]=1;c*=(1-k*np.roll(gaussian_filter(m,d*.35),I(d,d*.4),(0,1)))[...,None]
WH=(.60,.59,.55)
def opening(c,cx,y0,w,h,fr=WH,door=None,bars=1,lintel=True,shut=None):
    x0,x1=cx-w/2,cx+w/2
    if lintel:   # bricks on end over the opening, a stone sill below
        a=tile(B['brick_wall_10'],0,int(r.integers(99)),int(w+.3*M),I(.22*M)[0]).transpose(1,0,2);Y,X=I(y0-.22*M,x0-.15*M);c[Y:Y+a.shape[0],X:X+a.shape[1]]=a[:,:min(a.shape[1],P-X)]*1.5
    c[I(y0)[0]:I(y0+h)[0],I(x0)[0]:I(x1)[0]]=(.013,.016,.020);y=np.linspace(0,1,I(y0+h)[0]-I(y0)[0])[:,None,None];c[I(y0)[0]:I(y0+h)[0],I(x0)[0]:I(x1)[0]]+=np.array([.030,.038,.046])*(1-y)*r.random()
    if door:
        rect(c,x0+.06*M,y0+.05*M,x1-.06*M,y0+h,door)
        for q in(.30,.55,.80):rect(c,x0+.16*M,y0+h*q-.16*M,x1-.16*M,y0+h*q+.0*M,np.array(door)*.55)
    elif r.random()<.6:   # net curtains
        rect(c,x0,y0,x1,y0+h*(.35+.3*r.random()),(.20,.20,.19))
    t=.065*M
    for a in(x0,x1-t):rect(c,a,y0,a+t,y0+h,fr)
    for a in(y0,y0+h-t):rect(c,x0,a,x1,a+t,fr)
    if not door:
        for q in range(1,bars+1):rect(c,x0+(x1-x0)*q/(bars+1)-t*.5,y0,x0+(x1-x0)*q/(bars+1)+t*.5,y0+h,fr)
        rect(c,x0,y0+h*.30,x1,y0+h*.30+t*.9,fr);shadow(c,x0-.1*M,y0+h,x1+.1*M,y0+h+.08*M,.06*M,.4);rect(c,x0-.08*M,y0+h,x1+.08*M,y0+h+.09*M,(.36,.35,.32))
    c[I(y0)[0]:I(y0+.10*M)[0],I(x0)[0]:I(x1)[0]]*=.30;c[I(y0)[0]:I(y0+h)[0],I(x0)[0]:I(x0+.06*M)[0]]*=.4
    if shut:
        for a in(x0-w*.5,x1):shadow(c,a,y0,a+w*.5,y0+h,.05*M,.35);rect(c,a,y0-1,a+w*.5,y0+h+1,shut);[rect(c,a+.04*M,y0+q,a+w*.5-.04*M,y0+q+1,np.array(shut)*.5) for q in np.arange(.08*M,h-.08*M,4)]
out=np.zeros((2*P,4*P,3));KIND=['brick_wall_006','brick_wall_09','whitewashed_brick','brick_wall_006','brick_wall_09','brick_wall_006','brick_wall_006','brick_wall_09']
for i,k in enumerate(KIND):
    c=tile(B[k],i*37,i*91,P,P).copy();y=(np.arange(P)/P)[:,None];c*=1+noise(46)[...,None]*.07;s=np.clip(noise((80,2.4))*.5+noise((40,8))*.4,0,None)*np.exp(-y*2.6);c*=1-np.clip(s*.22,0,.4)[...,None];d=np.clip((y-.88)/.12+noise(16)*.18,0,1)**1.4;c*=1-d[...,None]*np.array([.42,.40,.48])
    if k=='whitewashed_brick':rect(c,0,P-.55*M,P,P,(.035,.035,.037))   # tarred foot
    if i in(0,1,2,3):
        n=(3,2,3,2)[i];door=(0,1,2,0)[i];col=[(.03,.08,.05),(.12,.03,.025),(.03,.06,.13),(.05,.05,.055)][i];sh=[None,None,(.03,.09,.055),None][i]
        for q in range(n):
            cx=P*(q+.5)/n;opening(c,cx,.85*M,1.0*M,1.35*M,shut=sh)
            if q==door:opening(c,cx,P-2.30*M,1.0*M,2.25*M,door=col)
            else:opening(c,cx,3.85*M,(1.75 if n==2 else 1.05)*M,1.50*M,bars=2 if n==2 else 1,shut=sh)
    elif i==4:opening(c,P*.3,.85*M,1.5*M,1.3*M,bars=2);opening(c,P*.78,.85*M,1.0*M,1.3*M);opening(c,P*.34,3.55*M,3.3*M,2.0*M,bars=3,fr=(.05,.07,.06));opening(c,P*.82,P-2.45*M,1.0*M,2.4*M,door=(.04,.09,.07))
    elif i==5:   # club house: long low windows in steel frames over a brick parapet
        opening(c,P*.5,3.70*M,5.4*M,1.55*M,bars=5,fr=(.045,.06,.055));rect(c,0,3.28*M,P,3.48*M,(.40,.39,.36));rect(c,0,0,P,3.0*M,(.10,.10,.10))
    elif i==7:   # church tower: louvred bell openings, stone bands, clock
        yy,xx=np.mgrid[0:P,0:P]
        for X in(P*.30,P*.70):
            w=.52*M;m=((abs(xx-X)<w)&(yy>1.3*M+w)&(yy<3.9*M))|((xx-X)**2+(yy-1.3*M-w)**2<w*w);c[m]=(np.where((yy%13)<5,.10,.02)[...,None]*np.array([1,.92,.8]))[m]
        for a,b in((.0,.22),(4.15,4.35)):shadow(c,0,a*M,P,b*M,.12*M,.4);rect(c,0,a*M,P,b*M,(.36,.33,.27))
        R=(xx-P/2)**2+(yy-5.3*M)**2;c[R<(.82*M)**2]=(.03,.03,.035);m=(R<(.74*M)**2)&(R>(.52*M)**2);an=np.arctan2(yy-5.3*M,xx-P/2);c[m&(np.abs(((an/(np.pi/6))%1)-.5)>.38)]=(.55,.42,.12)
        rect(c,P/2-1.5,5.3*M-.5*M,P/2+1.5,5.3*M,(.55,.42,.12));rect(c,P/2,5.3*M-1.5,P/2+.4*M,5.3*M+1.5,(.55,.42,.12))
    c*=np.clip(.40+(np.arange(P)/M/.45),0,1)[:,None,None]**.8 if i!=7 else 1
    out[(i//4)*P:(i//4+1)*P,(i%4)*P:(i%4+1)*P]=c
Image.fromarray((np.clip(out,0,1)**(1/2.2)*255+.5).astype('u1')).save(O+'front_c.webp',quality=86,method=6)
print({f:os.path.getsize(os.path.dirname(O)+'/'+f)//1000 for f in sorted(os.listdir(os.path.dirname(O))) if f.startswith('dunes_')})
