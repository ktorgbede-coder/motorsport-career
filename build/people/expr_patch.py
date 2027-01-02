# Puts the expressions of head.py (EX) into an existing models/human.bin without building the whole head again (no Blender needed)
import json,zlib,numpy as np
s=open('/home/user/game/build/people/head.py').read().split('\n')
i=next(n for n,l in enumerate(s) if l.startswith('skinB='));pre='\n'.join(s[:i+1]).replace(',bpy','').replace('from mathutils.bvhtree import BVHTree','');exec(pre)
a=next(n for n,l in enumerate(s) if l.startswith('def ex('));b=next(n for n,l in enumerate(s) if l.startswith('EX='));exec('\n'.join(s[a:b+1]))
M='/home/user/game/models/human.bin';r=zlib.decompress(open(M,'rb').read());n=int.from_bytes(r[:4],'little');h=json.loads(r[4:4+n]);D=r[4+n:]
arr={k:np.frombuffer(D,v[0],v[2],v[1]).copy() for k,v in h.items() if isinstance(v,list) and len(v)==3 and isinstance(v[0],str) and isinstance(v[1],int)}
q=h['q'];assert h['nB']==nB
# shapes lie one after the other; ti only holds the sparse ones
o=t=0;X=[];TI=[];new=[]
for k,kind,c in h['shapes']:
    d=np.stack([arr['tdx'][o:o+c],arr['tdy'][o:o+c],arr['tdz'][o:o+c]],1);o+=c
    ti=None
    if kind!='m':ti=arr['ti'][t:t+c];t+=c
    if k in EX:
        e=ex(*EX[k])[B]*.1/q;ti=np.where(np.abs(e).max(1)>=1.5)[0].astype('u2');d=np.round(e[ti]).astype('i2');print(k,c,len(ti))
    X.append(d);new.append([k,kind,len(d)])
    if ti is not None:TI.append(ti)
X=np.concatenate(X);arr['ti']=np.concatenate(TI);arr['tdx'],arr['tdy'],arr['tdz']=X[:,0].copy(),X[:,1].copy(),X[:,2].copy();h['shapes']=new
blob=bytearray()
for k in sorted(arr,key=lambda k:h[k][1]):
    while len(blob)%4:blob.append(0)
    z=arr[k];h[k]=[h[k][0],len(blob),int(z.size)];blob+=z.tobytes()
j=json.dumps(h,separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4);raw=np.uint32(len(j)).tobytes()+j+bytes(blob);z=zlib.compress(raw,9);open(M,'wb').write(z);print(len(r),len(raw),len(z))
