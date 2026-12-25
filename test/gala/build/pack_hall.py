# hall and tables with their light -> gala1/a/gala_hall.bin (deflated: header length, header, arrays). Light: 4 bytes per point, root of the value over a common maximum
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
import numpy as np,json,struct,zlib
T='/home/user/game/test/gala/tmp/';head={'parts':{}};blob=[];size=0
def put(a):
    global size
    b=a.tobytes();b+=b'\0'*(-len(b)%4);o=size;blob.append(b);size+=len(b);return o
def part(name,m,lights,scale,mx,split=None):
    v,f,n,l=m['v'],m['f'],m['n'],m['l'];x=np.sqrt(np.clip(np.stack(lights,1)/np.array(mx),0,1))
    # points in the order they are used: packs smaller and draws faster
    u,first=np.unique(f.ravel(),return_index=True);o=u[np.argsort(first)];re=np.zeros(len(v),int);re[o]=np.arange(len(o));f=re[f];v,n,l,x=v[o],n[o],l[o],x[o]
    p=np.round(v*scale).astype('<i2');d=lambda a:np.diff(a.astype(int),axis=0,prepend=np.zeros((1,a.shape[1]),int)).astype(a.dtype)       # differences pack better
    fi=f.astype('<i4').ravel();head['parts'][name]=dict(n=len(v),m=len(fi),scale=scale,mx=list(mx),pos=put(d(p).T.copy()),nor=put(np.round(n*127).astype('i1').T.copy()),look=put(l.astype('u1')),li=put(np.round(x*255).astype('u1').T.copy()),idx=put(np.diff(fi,prepend=0).astype('<i4')),looks=m['look'].round(4).tolist(),names=[str(q) for q in m['names']]);print(name,len(v),len(fi)//3)
g=lambda n:np.load(T+f'hall_{n}.npy') if os.path.exists(T+f'hall_{n}.npy') else np.zeros(len(z['v']))
z=np.load(T+'hall.npz');part('hall',z,[g('house'),g('stage'),g('up'),g('table')],900,(5,3,6,.4))
for i in(0,1):
    z=np.load(T+f'table{i}.npz');q=np.load(T+f'table{i}_light.npy');part(f'table{i}',z,[q[:,0],q[:,2],q[:,1],q[:,1]*0],16000,(1,1.5,6,1))
from hall_plan import TABLES
from table import SEATS
head['tables']=[[round(a,4) for a in t] for t in TABLES];head['seats']=[[round(a,4) for a in s] for s in SEATS]
h=json.dumps(head).encode();h+=b' '*(-(len(h)+4)%4);c=zlib.compress(struct.pack('<I',len(h))+h+b''.join(blob),9);open('/home/user/game/gala1/a/gala_hall.bin','wb').write(c);print(len(c)/1e6,'MB')
