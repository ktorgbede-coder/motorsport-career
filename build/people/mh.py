# Reads the MakeHuman CC0 data files (model, shape targets, weights) with our own code. Data only: nothing of MakeHuman's or MPFB's programs is used.
import numpy as np, gzip, json, os, functools
D='/home/user/makehumancommunity/mpfb2/src/mpfb/data/'
def _obj(p,uv=True):
    v=[];t=[];f=[];ft=[];g=[];cg=''
    for l in open(p,errors='ignore'):
        s=l.split()
        if not s: continue
        if s[0]=='v':v.append([float(x) for x in s[1:4]])
        elif s[0]=='vt':t.append([float(x) for x in s[1:3]])
        elif s[0]=='g':cg=s[1] if len(s)>1 else ''
        elif s[0]=='f':
            q=[x.split('/') for x in s[1:]];a=[int(x[0])-1 for x in q];b=[int(x[1])-1 if len(x)>1 and x[1] else 0 for x in q]
            if len(a)==3:a.append(a[0]);b.append(b[0])   # triangles kept as quads whose last corner repeats the first
            f.append(a[:4]);ft.append(b[:4]);g.append(cg)
    return np.array(v,'f8'),np.array(t,'f8').reshape(-1,2),np.array(f),np.array(ft),np.array(g)
obj=_obj
V0,T0,F,FT,FG=_obj(D+'3dobjs/base.obj');NV=len(V0)
@functools.lru_cache(None)
def target(name):
    i=[];d=[]
    with gzip.open(D+'targets/'+name+'.target.gz','rt') as h:
        for l in h:
            s=l.split()
            if len(s)==4 and s[0][0]!='#':i.append(int(s[0]));d.append([float(x) for x in s[1:]])
    o=np.zeros((NV,3));o[np.array(i,int)]=np.array(d).reshape(-1,3);return o
def agemix(years): # weights of baby, child, young, old
    a=np.interp(years,[1,12,25,70],[0,1,2,3]);return {n:max(0,1-abs(a-k)) for k,n in enumerate(['baby','child','young','old'])}
def tri(x,lo,mid,hi):return {lo:max(0,1-2*x),mid:1-abs(2*x-1),hi:max(0,2*x-1)}
def macro(years,male=1.,race=None,muscle=.5,weight=.5,prop=.5,height=.5):
    race=race or {'caucasian':1.};o=V0.copy()
    for a,wa in agemix(years).items():
        if wa<=1e-6:continue
        for s,ws in(('male',male),('female',1-male)):
            if ws<=1e-6:continue
            for r,wr in race.items():
                if wr>1e-6:o+=wa*ws*wr*target(f'macrodetails/{r}-{s}-{a}')
            for m,wm in tri(muscle,'minmuscle','averagemuscle','maxmuscle').items():
                for w,ww in tri(weight,'minweight','averageweight','maxweight').items():
                    k=wa*ws*wm*ww
                    if k<=1e-6:continue
                    o+=k*target(f'macrodetails/universal-{s}-{a}-{m}-{w}')
                    for val,nm,dr in((prop,'idealproportions','proportions'),(1-prop,'uncommonproportions','proportions'),(height,'maxheight','height'),(1-height,'minheight','height')):
                        q=2*val-1;f=f'macrodetails/{dr}/{s}-{a}-{m}-{w}-{nm}'
                        if q>1e-6 and os.path.exists(D+'targets/'+f+'.target.gz'):o+=k*q*target(f)
    return o
GR={k:v for k,v in json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json')).items()}
def group(n):return np.concatenate([np.arange(a,b+1) for a,b in GR[n]])
def joint(P,n):return P[group('joint-'+n)].mean(0)
def weights(names=None):
    w=json.load(open(D+'rigs/standard/weights.default.json'))['weights'];return w
def faces(*groups):return np.isin(FG,groups)
def mhclo(p): # how a piece (hair, lashes, brows) hangs on the base model
    R=[];sc={};on=False;info={}
    for l in open(p,errors='ignore'):
        s=l.split()
        if not s or s[0][0]=='#':continue
        if s[0]=='delete_verts':break
        if s[0]=='verts':on=True;continue
        num=s[0].lstrip('-').isdigit()
        if on and num:R.append([int(s[0])]*3+[1,0,0,0,0,0] if len(s)==1 else [int(x) for x in s[:3]]+[float(x) for x in s[3:9]])
        else:
            if s[0] in('x_scale','y_scale','z_scale'):sc[s[0][0]]=(int(s[1]),int(s[2]),float(s[3]))
            elif len(s)>1:info[s[0]]=' '.join(s[1:])
    return np.array(R),sc,info
def fit(P,cl): # the piece on body P
    R,sc,_=cl;i=R[:,:3].astype(int);o=(P[i]*R[:,3:6,None]).sum(1);k=np.array([abs(P[sc[a][0],e]-P[sc[a][1],e])/sc[a][2] if a in sc else 1. for e,a in enumerate('xyz')]);return o+R[:,6:9]*k
