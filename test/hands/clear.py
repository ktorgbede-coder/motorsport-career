# python3 clear.py <class>… : how far the sleeves and hands stay from the car; negative = inside it
import trimesh,numpy as np,json,sys
from scipy.spatial import cKDTree
Z={'nat':1.8,'reg':1.9,'pro':1.92,'cha':2.03,'gp':2.135}
for c in sys.argv[1:]:
    s=trimesh.load(f'../../models/{c}car1.glb');T=[]
    for n in s.graph.nodes_geometry:
        M,g=s.graph[n]
        if any(w in g for w in('nose','pod','wing','belts','steer')) or n.startswith('wheel'):continue
        m=s.geometry[g].copy();m.vertices=m.vertices/32767;m.apply_transform(M);t=m.triangles;q=t.mean(1)
        k=(abs(q[:,0])<.45)&(q[:,1]>.42)&(q[:,1]<1.2)&(q[:,2]>Z[c]-.6)&(q[:,2]<Z[c]+.5)
        if k.any():T.append(t[k])
    T=np.concatenate(T);V=T.reshape(-1,3);B=cKDTree(trimesh.sample.sample_surface(trimesh.Trimesh(V,np.arange(len(V)).reshape(-1,3),process=False),250000,seed=1)[0])
    J=json.load(open(f'out/arms_{c}.json'));base=None;res=[]
    def dist(L,o):
        A=np.array([f[o] for f in L]);S,E,W=A[:,0],A[:,1],A[:,2];F=(W-E)/np.linalg.norm(W-E,axis=1)[:,None];P=[];r=[];w=[]
        for u in(.35,.55,.75,.95):P.append(S+(E-S)*u);r.append(.050);w.append(f'upper{u}')
        for u in(.1,.35,.6,.85):P.append(E+(W-E)*u);r.append(.043);w.append(f'fore{u}')
        P.append(W+F*.06);r.append(.035);w.append('hand')
        P=np.stack(P,1);d=B.query(P.reshape(-1,3))[0].reshape(P.shape[:2])-np.array(r);return d,w,P
    for g,L in J.items():
        d,w,P=dist(L,1)
        if base is None:base=d[-1]
        q=[];
        for lo,hi,nm in((0,2,'shoulder'),(2,4,'elbow'),(4,8,'forearm'),(8,9,'hand')):
            D=d[:,lo:hi];i,j=np.unravel_index(D.argmin(),D.shape);q.append(f"{nm} {D.min()*100:.1f} (t{i*.05:.2f} at {P[i,lo+j,0]:.2f},{P[i,lo+j,1]:.2f},{P[i,lo+j,2]-Z[c]:+.2f})")
        res.append(f'{g:6}'+'  '.join(q))
    print(c,'| holding the wheel:',(base*100).round(1).tolist());print('   '+'\n   '.join(res))
