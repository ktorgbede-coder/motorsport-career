# garments + the hands and shoes of the game's own body -> gala1/a/gala_people.bin (deflated: length of the header, header, arrays)
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
import numpy as np,json,struct,zlib
from body0 import load
T='/home/user/game/test/gala/tmp/';head={'parts':{}};blob=b''
def put(a):
    global blob
    o=len(blob);blob+=a.tobytes();blob+=b'\0'*(-len(blob)%4);return o
def body(l,far=False):
    E,L,d=load(l);k=d['si'][:,3];I=d['I'].reshape(-1,3);I=I[k[I[:,0]]>0];u,q=np.unique(I,return_inverse=True);q=q.reshape(-1,3);mk=d['col'][u].copy();n=len(u);w=np.zeros((n,26))
    for c in range(3):np.add.at(w,(np.arange(n),d['si'][u,c]),d['sw'][u,c]/255)
    if far:
        from garments import deci;V=d['pos'][u]/32767*2;K=k[u].astype(int);R=[];o=0
        for kk,rt in((1,.32),(2,.22)):
            t=q[K[q[:,0]]==kk];uu,tt=np.unique(t,return_inverse=True);a=deci(V[uu],tt.reshape(-1,3),d['nor'][u[uu],:3]/127,w[uu],rt);R.append((a[0],a[1]+o,a[2],a[3],np.full(len(a[0]),kk),np.ones(len(a[0])),np.zeros(len(a[0]))));o+=len(a[0])
        return[np.concatenate(x) for x in zip(*R)]
    return d['pos'][u]/32767*2,q,d['nor'][u,:3]/127,w,k[u].astype(int),mk[:,3]/255,mk[:,0]/255
for g in 'mf':
    for l in(0,1,2):
        z=np.load(T+f'garm_{g}{l}.npz');b=body(min(l,1),l==2);v=np.r_[z['v'],b[0]];f=np.r_[z['f'],b[1]+len(z['v'])];n=np.r_[z['n'],b[2]];w=np.r_[z['w'],b[3]];k=np.r_[z['k'],b[4]];ao=np.r_[z['ao'],b[5]];nail=np.r_[np.zeros(len(z['v'])),b[6]]
        i=np.argsort(-w,1)[:,:3];ww=np.take_along_axis(w,i,1);ww/=ww.sum(1,keepdims=True)
        e=dict(n=len(v),m=len(f)*3,pos=put(np.round(np.c_[v,np.zeros(len(v))]/2*32767).astype('<i2')),nor=put(np.round(np.c_[n,np.zeros(len(v))]*127).astype('i1')),mk=put(np.round(np.c_[ao,nail,np.zeros((len(v),2))].clip(0,1)*255).astype('u1')),si=put(np.c_[i,k].astype('u1')),sw=put(np.round(np.c_[ww,np.zeros(len(v))]*255).astype('u1')),idx=put(f.astype('<u2')))
        head['parts'][g+str(l)]=e;print(g,l,e['n'],e['m']//3)
h=json.dumps(head).encode();h+=b' '*(-(len(h)+4)%4);c=zlib.compress(struct.pack('<I',len(h))+h+blob,9);open('/home/user/game/gala1/a/gala_people.bin','wb').write(c);print(len(c))
