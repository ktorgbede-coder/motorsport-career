import numpy as np,sys
from PIL import Image
D=np.load('/tmp/claude-0/crowd.npz');lod=sys.argv[2];names=[k[:-2] for k in D if k.endswith(lod+'_v') and k[0]=='b'];hs=[k[2:-3] for k in D if k.endswith('0_v') and k[0]=='h'];W,H=[int(a) for a in sys.argv[3:5]];y0,y1=[float(a) for a in sys.argv[5:7]];rows=[]
top=np.array([[.05,.10,.30],[.45,.03,.03],[.45,.45,.42],[.08,.2,.12],[.5,.3,.05]])
def ras(v,n,f,c,ang,q):
    a=np.radians(ang);R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);v=v@R.T;n=n@R.T;s=H/(y1-y0);X=W/2+v[:,0]*s;Y=(y1-v[:,1])*s;Z=v[:,2];img=np.full((H,W,3),.32);zb=np.full((H,W),-9.)
    P=np.array([[.05,.055,.08],top[q%5],[.42,.27,.19],[.05,.03,.02],[.5,.5,.5],[.7,.7,.7],[.3,.02,.02],[.03,.03,.03],[.7,.7,.7],[.42,.27,.19],[.03,.05,.03]]);col=P[c[:,0].astype(int)];L=np.array([.5,.65,.57]);lit=.35*(.6+.4*n[:,1:2])+1.0*np.clip(n@L,0,1)[:,None];col=col*c[:,3:4]/255*lit*2.2
    for t in f:
        x=X[t];y=Y[t];x0,x1=int(max(0,x.min())),int(min(W-1,x.max()+1));a0,a1=int(max(0,y.min())),int(min(H-1,y.max()+1))
        if x0>x1 or a0>a1:continue
        d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if d>=0 and 0 or abs(d)<1e-9:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(a0,a1+1));l0=((y[1]-y[2])*(gx-x[2])+(x[2]-x[1])*(gy-y[2]))/d;l1=((y[2]-y[0])*(gx-x[2])+(x[0]-x[2])*(gy-y[2]))/d;l2=1-l0-l1;z=l0*Z[t[0]]+l1*Z[t[1]]+l2*Z[t[2]];m=(l0>=0)&(l1>=0)&(l2>=0)&(z>zb[a0:a1+1,x0:x1+1])
        if m.any():zb[a0:a1+1,x0:x1+1][m]=z[m];img[a0:a1+1,x0:x1+1][m]=(l0[...,None]*col[t[0]]+l1[...,None]*col[t[1]]+l2[...,None]*col[t[2]])[m]
    return np.clip(img,0,1)**(1/2.2)
for i,k in enumerate(names):
    B=[D[k+'_'+a] for a in'vnfc'];h='h_'+hs[i%len(hs)]+lod;M=D[k+'_h'];R=M[:9].reshape(3,3).T;g=[np.r_[B[0],D[h+'_v']@R.T+M[9:]],np.r_[B[1],D[h+'_n']@R.T],np.r_[B[2],D[h+'_f']+len(B[0])],np.r_[B[3],D[h+'_c']]];rows.append(np.concatenate([ras(*g,a,i) for a in((25,) if len(sys.argv)>7 else (0,-55))],1))
cols=int(12*160/W/(1 if len(sys.argv)>7 else 2)+.01) or 1;cols=max(1,min(cols,len(rows)))
while len(rows)%cols:rows.append(np.zeros_like(rows[0]))
Image.fromarray((np.concatenate([np.concatenate(rows[i:i+cols],1) for i in range(0,len(rows),cols)],0)*255).astype('u1')).save(sys.argv[1])
