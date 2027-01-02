import json,sys,numpy as np,time
from engine import *
k=eng(2);N=json.load(open('names.json'));part,n=int(sys.argv[1]),int(sys.argv[2]);T=time.time()
import os
for i,w in enumerate(N):
  if i%n!=part:continue
  for q,(t,sp,f) in {'e':(w+'.',1.12,1.0),'c':(w+'!',1.12,1.05),'f':(w+',',1.15,1.02)}.items():
    p=f'out/{i}_{q}.npy'
    if not os.path.exists(p):np.save(p,(say(k,t,'bm_fable',sp,f)*32767).astype('i2'))
  if i//n%50==0:print(i,round(time.time()-T),flush=True)
print('DONE',flush=True)
