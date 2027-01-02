# every mouth and cheek movement of the MakeHuman data on the points of our head, for trying expressions in bench.html
import re,json,numpy as np
s=open('/home/user/game/build/people/head.py').read().split('\n')
i=next(n for n,l in enumerate(s) if l.startswith('skinB='));s='\n'.join(s[:i+1]).replace(',bpy','').replace('from mathutils.bvhtree import BVHTree','')
exec(s)
R_=lambda n:(sum(mh.target(f'expression/units/{r}/{n}') for r in RACE)/3)
U={}
for n in 'mouth-corner-puller mouth-compression mouth-part-later mouth-upward-retraction mouth-open mouth-retraction mouth-elevation mouth-parling mouth-depression mouth-depression-retraction mouth-eversion mouth-protusion eye-left-slit eye-right-slit eye-left-closure eye-right-closure nose-left-dilatation nose-right-dilatation nose-left-elevation nose-right-elevation nose-compression nose-depression eyebrows-left-up eyebrows-right-up eyebrows-left-extern-up eyebrows-right-extern-up eyebrows-left-inner-up eyebrows-right-inner-up eyebrows-left-down eyebrows-right-down neck-platysma'.split():
    try:U[n]=R_(n)
    except Exception as e:print('no',n)
for d,ns in dict(mouth='mouth-angles-up mouth-scale-horiz-incr mouth-trans-up mouth-trans-backward mouth-dimples-in mouth-dimples-out mouth-laugh-lines-in mouth-laugh-lines-out mouth-upperlip-ext-up mouth-upperlip-middle-up mouth-upperlip-height-decr mouth-upperlip-volume-decr mouth-lowerlip-ext-up mouth-lowerlip-middle-up mouth-lowerlip-middle-down mouth-lowerlip-volume-decr mouth-lowerlip-height-decr mouth-scale-depth-decr',cheek='l-cheek-trans-up r-cheek-trans-up l-cheek-volume-incr r-cheek-volume-incr l-cheek-bones-incr r-cheek-bones-incr l-cheek-inner-incr r-cheek-inner-incr').items():
    for n in ns.split():U['!'+n]=mh.target(f'{d}/{n}')
o={}
for k,d in U.items():
    d=d[B]*.1;i=np.where(np.abs(d).max(1)>2e-5)[0];o[k]=[i.tolist(),np.round(d[i]/2e-5).astype(int).ravel().tolist()]
json.dump(o,open('/tmp/w/units.json','w'));print(len(o),nB)
