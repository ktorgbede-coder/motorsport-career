import json
q=json.load(open('/tmp/seq.json'))
# runs with hold
trips=[];i=0
while i<len(q):
    if q[i]['hold']>.02:
        j=i
        while j<len(q) and q[j]['hold']>.02:j+=1
        g=[q[a]['next'] for a in range(i,j)];seg=q[i-1:j]
        mv=[a for a in range(i,j) if q[a]['n'] and not q[a-1]['n']]
        trips.append((i,j,q[i-1]['gear'],q[min(j,len(q)-1)]['gear'],[(a-i,q[a+4]['sh']) for a in mv if a+4<len(q)]))
        i=j
    i+=1
for t in trips:print(t, q[t[0]]['t'])
