import sys,os,time;sys.path.insert(0,os.path.dirname(__file__))
from bake import *
from table import SEATS
T='/home/user/game/test/gala/tmp/'
for i in(0,1):
    z=np.load(T+f'table{i}.npz');m={k:z[k] for k in 'vfnl'};names=list(z['names']);R=[]
    for g in('top','candle','front'):
        t=time.time();sc=scene();em=[]
        for n,(r,gg,b,ro,me,k) in zip(names,z['look']):
            l=min(.8,float(np.array([r,gg,b])@[.3,.6,.1]));em.append(None if n in('glass','flame') else mat((l,)*3))
        f=m['f'];lf=m['l'][f[:,0]];solid=~np.isin(lf,[names.index('glass'),names.index('flame')]);mats=[e or em[0] for e in em];obj(m['v'],f[solid],mats,lf[solid]);quad([0,0,0],[4,0,0],[0,0,-4],[mat((.08,.05,.035))])
        for a,_ in SEATS: # the people on the chairs
            V=[];F=[];th=np.linspace(0,2*np.pi,11)[:-1]
            for y,rx,rz,dr in((.50,.17,.22,-.1),(.75,.16,.12,0),(1.05,.20,.11,.0),(1.22,.08,.07,0),(1.35,.085,.10,.02),(1.45,.02,.02,.02)):V.append(np.stack([np.sin(a)*(1.30+dr)+np.cos(a)*rx*np.cos(th)+np.sin(a)*rz*np.sin(th),0*th+y,np.cos(a)*(1.30+dr)-np.sin(a)*rx*np.cos(th)+np.cos(a)*rz*np.sin(th)],1))
            V=np.concatenate(V)
            for r_ in range(5):
                for j in range(10):q=(j+1)%10;F+=[[r_*10+j,r_*10+q,r_*10+10+q],[r_*10+j,r_*10+10+q,r_*10+10+j]]
            obj(V,F,[mat((.12,.10,.09))])
        if g=='top':
            quad([0,8.5,0],[6,0,0],[0,0,6],[mat((1,1,1),emit=1.1)]);sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.10,.10,1)
        if g=='front':quad([0,4,-11],[9,0,0],[0,4,0],[mat((1,1,1),emit=3.)])
        if g=='candle':
            for k in range(3):
                a=k*2*np.pi/3+.5
                for u,w in(([.008,0,0],[0,.02,0]),([0,0,.008],[0,.02,0])):quad([.36*np.sin(a),.75+.085,.36*np.cos(a)],u,w,[mat((1,1,1),emit=260.)])
            quad([0,1.7,0],[.35,0,0],[0,0,.35],[mat((1,1,1),emit=2.2)])
        o,F=probes(m,inset=.06);x=smooth(m,run(sc,o,F,len(m['v']),64),1);R.append(x);print(i,g,x.mean(),np.percentile(x,[50,90,99]),time.time()-t,flush=True)
    np.save(T+f'table{i}_light.npy',np.stack(R,1))
