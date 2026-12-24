# distance (mm) between the gear lever and driver / wheel over all steering angles; field.npz made from the driver's rig
import numpy as np,re,sys,os
from scipy.interpolate import RegularGridInterpolator as RI
F=np.load(sys.argv[1]);D=F['D'];ax=(F['xs'],F['ys'],F['zs']);s=open(os.path.dirname(os.path.abspath(__file__))+'/../../build/kz.py').read();exec(re.search(r'LEVER=.*',s)[0])
L=np.array(LEVER);d=np.array(KNOB)-L[-1];d/=np.linalg.norm(d)
from scipy.interpolate import CubicSpline
t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];C=CubicSpline(t,L)(np.linspace(0,t[-1],40));K=L[-1]+d*np.linspace(.01,.078,10)[:,None]
SW=np.array([0,.455,.505]);SA=np.array([0,.62,-.78]);SA/=np.linalg.norm(SA)
def rim(p):q=p-SW;w=q@SA;r=np.linalg.norm(q-w[:,None]*SA,axis=1);return np.hypot(np.maximum(r-.155,0),np.maximum(np.maximum(w-.015,-w-.03),0))-.0148
for a in(-.12,-.08,-.06,0,.06,.08,.12):
    R=lambda p:(p-L[0])@np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]).T+L[0]
    o=[]
    for n,p,r in(('rod',R(C),.0052),('knob',R(K),.013)):
        f=np.array([RI(ax,q.reshape(len(ax[0]),len(ax[1]),len(ax[2])),bounds_error=False,fill_value=.1)(p) for q in D]);i=np.unravel_index(f.argmin(),f.shape);o.append(f'{n}: driver {1000*(f.min()-r):.0f} (pose {i[0]}, point {np.round(p[i[1]],3)}) at rest pose {1000*(f[0].min()-r):.0f}, rim {1000*(rim(p).min()-r):.0f}')
    print(a,' | '.join(o))
