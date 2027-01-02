# python3 pack.py <bake dir> <out.json> : light map (webp), corner light of small things, second uv, prefiltered round view -> one JSON file for the game
import sys,os,json,base64,io,numpy as np
from PIL import Image
d,out=sys.argv[1:3];Z=np.load(d+'/light.npz');ML,MD,ME=6.,1.5,12.
enc=lambda a,m:np.sqrt(np.clip(a/m,0,1))
def blur(a,r):
    k=np.exp(-np.arange(-r,r+1)**2/(2*(r/2)**2));k/=k.sum()
    for ax in(0,1):a=np.apply_along_axis(lambda v:np.convolve(np.pad(v,r,'edge'),k,'valid'),ax,a)
    return a
# clean-up of the noise: Intel Open Image Denoise (comes with bpy). Empty places of the map are filled from their neighbours first
import ctypes,glob,importlib.util
from scipy import ndimage
def clean(a,ok):
    i=ndimage.distance_transform_edt(~ok,return_distances=False,return_indices=True);a=np.ascontiguousarray(np.repeat(a[tuple(i)][...,None],3,2),np.float32)
    d=os.path.join(importlib.util.find_spec('bpy').submodule_search_locations[0],'lib')
    for f in sorted(glob.glob(d+'/libtbb*.so*')):
        try:ctypes.CDLL(f,ctypes.RTLD_GLOBAL)
        except OSError:pass
    L=ctypes.CDLL(d+'/libOpenImageDenoise.so.2');P=ctypes.c_void_p;Z_=ctypes.c_size_t
    for n,r,t in(('oidnNewDevice',P,[ctypes.c_int]),('oidnCommitDevice',None,[P]),('oidnNewFilter',P,[P,ctypes.c_char_p]),('oidnSetSharedFilterImage',None,[P,ctypes.c_char_p,P,ctypes.c_int,Z_,Z_,Z_,Z_,Z_]),('oidnCommitFilter',None,[P]),('oidnExecuteFilter',None,[P]),('oidnGetDeviceError',ctypes.c_int,[P,ctypes.POINTER(ctypes.c_char_p)])):
        f=getattr(L,n);f.restype=r;f.argtypes=t
    D=L.oidnNewDevice(0);L.oidnCommitDevice(D);F=L.oidnNewFilter(D,b'RT');o=np.empty_like(a);h,w=a.shape[:2]
    for n,b in((b'color',a),(b'output',o)):L.oidnSetSharedFilterImage(F,n,b.ctypes.data,3,w,h,0,0,0)
    L.oidnSetFilterBool.argtypes=[P,ctypes.c_char_p,ctypes.c_bool];L.oidnSetFilterBool.restype=None;L.oidnSetFilterBool(F,b'hdr',True)
    L.oidnCommitFilter(F);L.oidnExecuteFilter(F);e=ctypes.c_char_p();c=L.oidnGetDeviceError(D,ctypes.byref(e))
    if c:print('denoise',c,e.value)
    return np.maximum(o.mean(2),0)
ok=(Z['lamp']+Z['day'])>1e-5
L,D=clean(Z['lamp'],ok),clean(Z['day'],ok)
# level: how bright lamps and day make the floor (half of it is brighter). The scale of the picture follows it, so that the common shades get most of the 256 steps
uf=Z['uv_floor'].reshape(-1,2);n=L.shape[0];x0,y0=(uf.min(0)*n).astype(int);x1,y1=(uf.max(0)*n).astype(int);lev=float(np.median(L[y0:y1,x0:x1]));ld=float(np.median(D[y0:y1,x0:x1]));ML,MD=lev*9,max(.6,ld*14);print('floor: lamps',lev,'day',ld)
L=enc(L,ML);D=enc(D,MD)
im=Image.fromarray(np.round(np.concatenate([L,D],1)*255).astype(np.uint8)[::-1]);b=io.BytesIO();im.save(b,'WEBP',quality=94,method=6);im.save(d+'/lm.png')   # lamps on the left, day on the right: one shade each, colours would be stored at half size
drop=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else []   # signs (by number) that left the list after the bake
o={'lm':base64.b64encode(b.getvalue()).decode(),'ml':ML,'md':MD,'me':ME,'lev':lev,'uv':{}}
for k in Z.files:
    if k.startswith('uv_'):
        q=Z[k]
        if k=='uv_sign' and drop:q=np.delete(q.reshape(-1,6,2),drop,0).reshape(-1,2)
        o['uv'][k[3:]]=base64.b64encode(np.round(np.clip(q,0,1)*65535).astype('<u2').tobytes()).decode();o['n_'+k[3:]]=len(q)
K=json.load(open(d+'.json'))['D.mat'];F=lambda k:np.frombuffer(base64.b64decode(K[k]),np.float32).reshape(-1,3);key=np.concatenate([np.round(F('position')*1000),np.round(F('normal')*6)],1).astype(np.int32);_,iv=np.unique(key,axis=0,return_inverse=True);iv=iv.ravel();cn=np.bincount(iv);sh=lambda a:(np.bincount(iv,a)/cn)[iv]
v=np.stack([enc(sh(Z['lampD']),ML),enc(sh(Z['dayD']),MD)],1);o['d']=base64.b64encode(np.round(v*255).astype(np.uint8).tobytes()).decode();o['n_d']=len(v)
# round view: five levels, each blurrier, side by side in one picture of 1024 x 1024; every level has a margin of 2 px on all sides
e=np.load(d+'/env.npy');e=np.minimum(e,40)
atlas=np.zeros((1024,1024,3),np.float32);y=0
def conv(e,w,sig):  # blur on the ball: gaussian with the stretch of a row taken into account
    h=w//2;a=np.asarray([np.asarray(Image.fromarray(e[...,c]).resize((w,h),Image.BOX)) for c in range(3)]).transpose(1,2,0)
    if sig<=0:return a
    th=(np.arange(h)+.5)/h*np.pi;ph=(np.arange(w)+.5)/w*2*np.pi;dirs=np.stack([np.sin(th)[:,None]*np.cos(ph),np.cos(th)[:,None]*np.ones(w),np.sin(th)[:,None]*np.sin(ph)],-1).reshape(-1,3).astype(np.float32);W=np.repeat(np.sin(th),w).astype(np.float32);A=a.reshape(-1,3);R=np.zeros_like(A)
    for s in range(0,len(dirs),512):
        k=np.exp((dirs[s:s+512]@dirs.T-1)/(sig*sig))*W;R[s:s+512]=k@A/k.sum(1,keepdims=True)
    return R.reshape(h,w,3)
T=[]
for w,s in[(1000,0),(504,-1),(248,.10),(124,.24),(124,.50)]:
    a=conv(e,w,s)
    if w==504:a=np.stack([blur(a[...,c],3) for c in range(3)],-1)
    h=w//2;p=np.pad(a,((2,2),(0,0),(0,0)),'edge');p=np.concatenate([p[:,-2:],p,p[:,:2]],1);atlas[y:y+h+4,:w+4]=p;T.append([2,y+2,w,h]);y+=h+4
o['lv']=T;im=Image.fromarray(np.round(np.sqrt(np.clip(atlas/ME,0,1))*255).astype(np.uint8));b=io.BytesIO();im.save(b,'WEBP',quality=86,method=6);im.save(d+'/env.png');o['env']=base64.b64encode(b.getvalue()).decode()
json.dump(o,open(out,'w'),separators=(',',':'));print(out,len(json.dumps(o))//1024,'KB',{k:len(v)//1024 for k,v in o.items() if isinstance(v,str)},T)
