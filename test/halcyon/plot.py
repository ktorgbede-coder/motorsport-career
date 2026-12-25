import json,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as p
d=json.load(open('out/w.json'));f,a=p.subplots(2,2,figsize=(16,14))
for ax,(x,z) in zip(a.flat,[(63,126),(-74,92),(-129,-49),(79,23)]):
    for b in d['B']:ax.plot([b[0],b[2]],[b[1],b[3]],'k-',lw=2)
    ax.plot(d['X'],d['Z'],'g',lw=.5)
    for s,g,c in((0,1,'r'),(1,-1,'b')):
        ax.plot([X+t*w*g for X,t,w in zip(d['X'],d['TZ'],d['W'][s])],[Z-t*w*g for Z,t,w in zip(d['Z'],d['TX'],d['W'][s])],c+'.',ms=3)
    ax.plot(x,z,'mx');ax.set_xlim(x-24,x+24);ax.set_ylim(z+24,z-24);ax.set_aspect('equal')
p.tight_layout();p.savefig('out/plot.png',dpi=60)
