import json,os,sys,numpy as np
from engine import *
k=eng(int(sys.argv[3]) if len(sys.argv)>3 else 2);P=json.load(open('phrases.json'));part,n=int(sys.argv[1]),int(sys.argv[2])
for i,p in enumerate(P):
  if i%n!=part:continue
  f=f'out/p{p["h"]}.npy'
  if os.path.exists(f):continue
  t=p['text'];t=t if t[-1] in '.!?,' else t+','
  v,sp,pt=('bf_emma',1.1,1.0) if p['who']=='C' else ('bm_fable',1.16,1.05) if p['hot'] else ('bm_fable',1.1,1.01)
  np.save(f,(say(k,t,v,sp,pt)*32767).astype('i2'))
print('DONE',flush=True)
