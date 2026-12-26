# The mountains round Serra Alta: real heights (Copernicus GLO-30, Geisler group in the Dolomites), turned so that the rock wall stands beyond the end of the main straight, plus gullies and ledges
# the 30 m grid cannot hold. Only triangles that can be seen from the circuit are kept. Writes a/serra_hills.bin (mesh) and a/serra_dem.bin (heights up to 3.2 km for js/venues/serra.js).
import numpy as np,struct,sys
from scipy.ndimage import map_coordinates,gaussian_filter
rs=np.random.RandomState(7);a=np.load('/home/user/src/dem/dolo.npy').astype(np.float64)
LAT,LON,E0=46.635,11.767,1873.;MY=111180.;MX=111320*np.cos(np.radians(LAT));XC,ZC=0.,400.   # that place of the tile lies at x=XC, z=ZC
TURN=np.radians(-177.98);CT,ST=np.cos(TURN),np.sin(TURN)   # turned so that the wall stands beyond the end of the main straight
def dem(x,z,o=3):
    x,z=x-XC,z-ZC;x,z=z*CT-x*ST,-(x*CT+z*ST);x,z=x+XC,z+ZC   # east, south
    return map_coordinates(a if o<2 else PF,[(47-(LAT-(z-ZC)/MY))*3600,(LON+(x-XC)/MX-11)*3600],order=o,mode='nearest',prefilter=False)
from scipy.ndimage import spline_filter;PF=spline_filter(a,3)
NZ=[rs.rand(256,256) for _ in range(6)]
def vn(x,z,k):n=NZ[k];return map_coordinates(n,[z%256,x%256],order=1,mode='grid-wrap')*2-1
def ridged(x,z,s,oc=4):
    v=0;w=1;t=0
    for i in range(oc):v+=w*(1-2*abs(vn(x/s+i*17.3,z/s+i*31.7,i)));t+=w;w*=.55;s*=.47
    return v/t
def H(x,z):
    h=dem(x,z);e=22.;gx=(dem(x+e,z)-dem(x-e,z))/(2*e);gz=(dem(x,z+e)-dem(x,z-e))/(2*e);st=np.hypot(gx,gz);k=np.clip((st-.75)/.9,0,1);k=k*k*(3-2*k)
    # towers and gullies run down the fall line: noise along the contour only, broken by a slower one; ledges every 60 m or so
    l=np.maximum(st,1e-3);tx,tz=-gz/l,gx/l;u=x*tx+z*tz
    r=ridged(x,z,150)*.65+ridged(x+900,z-400,60,3)*.35
    hh=h+k*(r*46-6);led=np.sin(hh/62*2*np.pi+2*vn(x/300,z/300,5));hh=hh+k*led*7.5
    return hh+(1-k)*vn(x/70,z/70,4)*np.clip(st*8,0,5)-E0
def grid(x0,x1,z0,z1,s):
    X=np.arange(x0,x1+s/2,s);Z=np.arange(z0,z1+s/2,s);x,z=np.meshgrid(X,Z);return x,z,H(x,z)
if __name__=='__main__':
    OUT='/home/user/game/car8/a/'
    S=40;n=161;X=-3200+np.arange(n)*S;x,z=np.meshgrid(X,X+400);h=H(x,z);h=gaussian_filter(h,.6)
    q=np.clip((h+1500)*16,0,65535).astype('<u2');open(OUT+'serra_dem.bin','wb').write(struct.pack('<4f',-3200,-2800,S,n)+q.tobytes());print('dem',h.min(),h.max(),h[70:85,78:82].round(0)[::4])
    # what can be seen: march from several eyes
    W,x_,z_=30,None,None;gx0,gx1,gz0,gz1=-16000,16000,-16000,16000;cx,cz,ch=grid(gx0,gx1,gz0,gz1,W);N=cx.shape[0]
    from_h=lambda x,z:map_coordinates(ch,[(z-gz0)/W,(x-gx0)/W],order=1,mode='nearest')
    EY=[(0,12,-62),(430,18,-40),(-540,18,-40),(500,65,470),(420,85,800),(120,105,900),(-80,100,880),(-200,60,500),(0,45,-80)];vis=np.zeros(cx.shape,bool)
    for ex,ey,ez in EY:
        A=3600;az=np.linspace(0,2*np.pi,A,endpoint=False);R=np.concatenate([np.arange(900,6000,W*.7),np.arange(6000,16000,W*1.4)]);top=np.full(A,-9.);px=ex+np.cos(az)[None]*R[:,None];pz=ez+np.sin(az)[None]*R[:,None];y=from_h(px,pz);el=np.arctan2(y-ey,R[:,None]);T=np.maximum.accumulate(el,0);v=el>=np.vstack([np.full(A,-9.),T[:-1]])-.004
        i=np.clip(((pz-gz0)/W).round().astype(int),0,N-1);j=np.clip(((px-gx0)/W).round().astype(int),0,N-1);vis[i[v],j[v]]=True
    from scipy.ndimage import binary_dilation;vis=binary_dilation(vis,iterations=3);print('visible',vis.mean())
    SUN=[]
    def sd(u,el):a_=(u-.5)*2*np.pi;e=np.radians(el);return np.array([np.cos(a_)*np.cos(e),np.sin(e),np.sin(a_)*np.cos(e)])
    SUN=[sd(.861,34.6),sd(.944,10)]
    def shade(x,y,z,d):
        v=np.ones(x.shape)*9.
        for t in np.concatenate([np.arange(60,900,45),np.arange(900,9000,140)]):v=np.minimum(v,(y+d[1]*t-from_h(x+d[0]*t,z+d[2]*t))/(t*.02+14))
        return np.clip(v*.5+.5,0,1)
    def ao(x,y,z):
        s=0
        for a_ in np.arange(12)*np.pi/6:
            m=-9.
            for t in(60,120,240,480,900):m=np.maximum(m,(from_h(x+np.cos(a_)*t,z+np.sin(a_)*t)-y)/t)
            s=s+1-np.maximum(0,m)/np.sqrt(1+m*m)
        return np.clip(s/12,0,1)
    V=[];F=[];b=0;BOX=(-601,584,-262,1033)
    for(lo,hi,s)in((0,2300,16),(2300,5000,24),(5000,9500,48),(9500,16000,110)):
        x,z,y=grid(XC-hi,XC+hi,400-hi,400+hi,s);r=np.maximum(abs(x-XC),abs(z-400));keep=(r>=lo-s*1.5)&(r<=hi+s*.5)&vis[np.clip(((z-gz0)/W).round().astype(int),0,N-1),np.clip(((x-gx0)/W).round().astype(int),0,N-1)]
        keep&=~((x>BOX[0]-610)&(x<BOX[1]+610)&(z>BOX[2]-610)&(z<BOX[3]+610));keep&=dem(x,z,3)-E0>-1450
        n0=x.shape[0];q=keep[:-1,:-1]&keep[1:,:-1]&keep[:-1,1:]&keep[1:,1:];ii,jj=np.nonzero(q);k=ii*n0+jj;tri=np.stack([k,k+n0,k+1,k+1,k+n0,k+n0+1],1).reshape(-1,3);u,inv=np.unique(tri,return_inverse=True);px,pz,py=x.ravel()[u],z.ravel()[u],y.ravel()[u]
        e=max(8,s*.5);nx=H(px-e,pz)-H(px+e,pz);nz=H(px,pz-e)-H(px,pz+e);l=np.sqrt(nx*nx+nz*nz+4*e*e);nr=np.stack([nx/l,2*e/l,nz/l],1);c=[shade(px+nr[:,0]*8,py+10,pz+nr[:,2]*8,d) for d in SUN]+[ao(px,py+6,pz)]
        drop=np.where(r.ravel()[u]<lo+s,-s*.35,0.);V.append(np.column_stack([px,py+drop,pz,nr]+c));F.append(inv.reshape(-1,3)+b);b+=len(u);print('ring',lo,s,len(u),len(tri))
    V=np.vstack(V);F=np.vstack(F).astype('<u4');nv=len(V);C=np.column_stack([V[:,6:9],np.ones(nv)])
    # squares of 22.5 degrees, so that only those in the picture are drawn
    m=V[F].mean(1);k=(np.floor((np.arctan2(m[:,2]-400,m[:,0]-XC)/(2*np.pi)+.5)*16)%16).astype(int);o=np.argsort(k,kind='stable');F=F[o];cnt=np.bincount(k,minlength=16)
    p=V[:,:3].astype('<f4');n8=np.clip(np.column_stack([V[:,3:6],np.zeros(nv)])*127,-127,127).astype('i1');c8=np.clip(C*255,0,255).astype('u1')
    open(OUT+'serra_hills.bin','wb').write(struct.pack('<18I',nv,len(F),*cnt)+p.tobytes()+n8.tobytes()+c8.tobytes()+F.tobytes());print('verts',nv,'tris',len(F),'MB',(nv*20+len(F)*12)/1e6,cnt,'y',p[:,1].min(),p[:,1].max())
