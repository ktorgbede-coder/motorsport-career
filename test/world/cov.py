import json,sys
d=json.load(open(sys.argv[1]));L=d['L'];C=d['cams'];n=len(C[0]['q']);print('hits',json.dumps(d['hits']));print('cams',len(C),'people',d['people'],'meshes',d['meshes'])
for c in C:print('%-20s %.2f at %d d %.1f win %s'%(c['name'],c['score'],c['s'],c['off'],c['win']))
own=[0]*n;any_=[0]*n
for i in range(n):
  s=(i+.5)*L/n
  for c in C:
    if c['q'][i]>.25:any_[i]+=1
    if c['q'][i]>.25 and (s-c['win'][0])%L<c['win'][1]-c['win'][0]:own[i]+=1
def rng(a,k):
  o=[];i=0
  while i<n:
    if a[i]<k:
      j=i
      while j<n and a[j]<k:j+=1
      o.append('%d-%d'%(i*L/n,j*L/n));i=j
    else:i+=1
  return o
print('own<1',rng(own,1),'\nown<2',rng(own,2),'\nany<2',rng(any_,2))
for m in('drone','lead'):print(m,'blocked',rng(d['q3'][m],1))
