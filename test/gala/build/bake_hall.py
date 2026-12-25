import sys,os,time;sys.path.insert(0,os.path.dirname(__file__))
from bake import *
T='/home/user/game/test/gala/tmp/';z=np.load(T+'hall.npz');m={k:z[k] for k in 'vfnl'};L=z['look'];spp=int(sys.argv[1]);names=list(z['names']);out={}
for g in sys.argv[2].split(','):
    t=time.time();sc=scene();em=[]
    for i,(r,gg,b,ro,me,k) in enumerate(L):
        c=np.array([r,gg,b]);l=float(c@[.3,.6,.1]);l=min(.8,l*(.8 if me else 1));em.append(mat((l,)*3,emit=9. if k==7 and g=='house' and names[i]=='lamp' else (3. if names[i]=='strip' and g=='stage' else None)))
    f=m['f'];obj(m['v'],f,em,m['l'][f[:,0]])
    # tables with cloths and people, as grey drums: they shade the floor and give light back
    from hall_plan import TABLES
    drum=mat((.35,.32,.28));cloth=mat((.7,.66,.6))
    for x,zz in TABLES:
        a=np.linspace(0,2*np.pi,17)[:-1];
        for r0,y0,y1,q in((1.0,.02,.75,cloth),(1.55,.35,.9,drum)):
            P=np.r_[np.stack([x+r0*np.cos(a),0*a+y0,zz+r0*np.sin(a)],1),np.stack([x+r0*np.cos(a),0*a+y1,zz+r0*np.sin(a)],1),[[x,y1,zz]]];F=[]
            for i in range(16):j=(i+1)%16;F+=[[i,j,16+j],[i,16+j,16+i]];F+=[[16+i,16+j,32]] if q is cloth else []
            obj(P,F,[q])
    E=lambda s:[mat((1,1,1),emit=s)]
    if g=='house':
        for zc in(6.5,16.,25.5):
            for r,y in((1.5,8.6),(1.0,9.5)):
                a=np.linspace(0,2*np.pi,25);
                for i in range(24):
                    c=[(r*np.cos(a[i])),y,zc+r*np.sin(a[i])];quad(c,[.07,0,0],[0,.09,0],E(150));quad(c,[0,0,.07],[0,.09,0],E(150))
    if g=='stage':
        quad([0,4.45,-7.2],[-7.4,0,0],[0,3.0,0],E(3.2))
        for x in(-5,0,5):quad([x,8.2,1.6],[1.2,0,0],[0,.18,.3],E(14))
    if g=='up': # lamps on the floor at the foot of each column, and on the balcony
        for s in(1,-1):
            for i in range(7):
                for y in(.12,5.25):quad([s*(16-.95 if y<1 else 16-.75),y,2.5+i*5],[.10,0,0],[0,0,.10 if s>0 else -.10],E(170 if y<1 else 110))
            quad([s*10.6,.12,.35],[.12,0,0],[0,0,.1*s],E(170))
        for i in range(6):quad([-12.5+i*5,.12,34.2],[.1,0,0],[0,0,.1],E(120))
        # hidden strips of light on top of the cornice, all round: they lift the ceiling
        for s in(1,-1):
            for k in range(12):quad([s*15.45,10.98,1.0+k*2.9+.5],[.05,0,0],[0,0,-1.35],E(9))
        for k in range(10):quad([-13.5+k*3,10.98,34.45],[1.35,0,0],[0,0,-.05],E(9))
    if g=='table':
        for x,zz in TABLES:quad([x,1.12,zz],[.14,0,0],[0,0,-.14],E(18));quad([x,1.16,zz],[.14,0,0],[0,0,.14],E(30))
    if g=='ao':sc.world.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
    o,F=probes(m);x=run(sc,o,F,len(m['v']),spp);x=smooth(m,x,2);np.save(T+f'hall_{g}.npy',x);print(g,'mean',x.mean(),'max',np.percentile(x,[50,90,99,100]),time.time()-t,flush=True)
