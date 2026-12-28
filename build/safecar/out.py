# python3 out.py : /tmp/sc/car.pkl -> site/a/safecar_bin.json (read by js/safetycar.js) and models/safecar.bin
import pickle,numpy as np,struct,zlib,math,subprocess
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
D=pickle.load(open('/tmp/sc/car.pkl','rb'))
# colour (linear), metalness, roughness, clear coat, light: 1 left amber, 2 right amber, 3 on while it drives, 4 green
M=dict(paint=((.010,.068,.105),.55,.34,1,0),glass=((.0045,.0055,.0065),0,.06,1,0),lens=((.022,.025,.03),0,.05,1,0),red=((.075,.003,.003),0,.12,1,0),gap=((.002,.002,.002),0,.95,0,0),black=((.012,.012,.013),0,.46,0,0),steel=((.55,.55,.56),1,.28,0,0),carbon=((.018,.018,.020),0,.36,.8,0),
 orange=((.90,.17,.012),0,.36,.6,0),white=((.78,.79,.80),0,.36,.6,0),head=((.92,.95,1),0,.2,0,3),tail=((1,.018,.010),0,.2,0,3),mirror=((.55,.57,.60),1,.04,0,0),cal=((.80,.12,.01),0,.35,.6,0),tyre=((.017,.017,.0175),0,.82,0,0),rim=((.045,.047,.052),.75,.34,.5,0),rimc=((.46,.46,.47),1,.26,0,0),disc=((.30,.29,.28),1,.42,0,0))
M['amber.a']=((1,.26,.008),0,.25,1,1);M['amber.b']=((1,.26,.008),0,.25,1,2);M['green']=((.02,.42,.08),0,.25,1,4)
def join(Q):
    p,n,f,c,k,m=[],[],[],[],[],[];o=0
    for name,(a,b,d) in Q.items():
        x=M[name];p.append(a);n.append(d);f.append(b+o);o+=len(a);c.append(np.tile(x[0],(len(a),1)));m.append(np.tile([x[1],x[2],x[3]],(len(a),1)));k.append(np.full(len(a),x[4]))
    p,n,f,c,m,k=[np.concatenate(z) for z in(p,n,f,c,m,k)]
    # weld: same place, same direction, same paint
    key=np.concatenate([np.round(p*1e4),np.round(n*60),np.round(c*255),k[:,None]],1).astype(int);_,i,j=np.unique(key,axis=0,return_index=True,return_inverse=True);f=j.ravel()[f];p,n,c,m,k=p[i],n[i],c[i],m[i],k[i];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];return p,n,f,c,m,k
def shade(p,n,f,ground,rays=20):     # how much sky a point sees
    B=BVHTree.FromPolygons(p.tolist(),f.tolist());g=(1+5**.5)/2;L=[]
    for i in range(rays):z=1-(i+.5)/rays;r=math.sqrt(1-z*z);t=2*math.pi*i/g;L.append((r*math.cos(t),r*math.sin(t),z))
    o=np.zeros(len(p))
    for i in range(len(p)):
        N=Vector(n[i]);T=N.orthogonal().normalized();Q=N.cross(T);s=0;w=0;P=Vector(p[i])+N*.004
        for a,b,c in L:
            d=T*a+Q*b+N*c;w+=c;h=B.ray_cast(P,d,.9)
            if h[0] is not None:s+=c*max(0,1-h[3]/.9*.6)
            elif ground and d.y<-.05 and P.y/-d.y<.9:s+=c*(1-P.y/-d.y/.9)*.75
        o[i]=1-s/w
    return o
out=[];lens=[]
for name,Q in(('body',D['body']),('F',D['wheels']['F']),('R',D['wheels']['R'])):
    p,n,f,c,m,k=join(Q);a=shade(p,n,f,name=='body',20 if name=='body' else 12);print(name,len(p),len(f),'shade',a.min().round(2),a.mean().round(2))
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);s=np.sqrt(np.clip(c,0,1));lens+=[len(p),len(f)*3]
    out+=[np.round(p*1e4).astype('<i2').tobytes()+b'\0'*(len(p)*6%4),np.c_[np.round(n*127),np.zeros(len(p))].astype('i1').tobytes(),np.c_[np.round(s*255),np.round(a*255)].astype('u1').tobytes(),np.c_[np.round(m*255),k].astype('u1').tobytes(),f.astype('<u4').tobytes()]
head=struct.pack('<6I2f',*lens,D['FX'],D['RX']);raw=head+b''.join(out);z=zlib.compress(raw,9);open('/home/user/game/models/safecar.bin','wb').write(z);print(len(raw),'->',len(z))
subprocess.run(['python3','build/pack_models.py','safecar.bin'],cwd='/home/user/game')
