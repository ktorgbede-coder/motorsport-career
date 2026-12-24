import json,struct,numpy as np,sys
def mesh(p,name):
    b=open(p,'rb').read();jl=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+jl]);B=20+jl+8;out=[]
    for n in g['nodes']:
        if n.get('name')!=name or 'mesh' not in n:continue
        for pr in g['meshes'][n['mesh']]['primitives']:
            def acc(i):
                a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t={5126:'<f4',5122:'<i2',5123:'<u2',5125:'<u4',5120:'i1',5121:'u1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];o=B+v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride') or np.dtype(t).itemsize*c;return np.ndarray((a['count'],c),t,b,o,(s,np.dtype(t).itemsize)).astype(float)
            P=acc(pr['attributes']['POSITION'])*np.array(n.get('scale',[1,1,1]))+np.array(n.get('translation',[0,0,0]));out.append((P,acc(pr['indices']).astype(int).reshape(-1,3)))
    return out
if __name__=='__main__':
    S=np.array([0,.455,.505]);A=np.array([0,.62,-.78]);A/=np.linalg.norm(A);U=np.array([0,.78,.62])/np.hypot(.78,.62)
    print([n['name']+':'+str(n.get('extras',{}).get('group')) for n in json.loads((lambda b:b[20:20+struct.unpack('<I',b[12:16])[0]])(open('site/a/kz0.glb','rb').read()))['nodes'] if n.get('extras',{}).get('group') in('wheel','lever')])
    for p,n in(('site/a/kart0.glb','wheelgrip'),)+tuple(('site/a/kz0.glb',x) for x in sys.argv[1:]):
        for P,_ in mesh(p,n):
            q=P-S;x,u,a=q[:,0],q@U,q@A;an=np.degrees(np.arctan2(u,x));print(p,n,len(P))
            for t in(-90,-60,-30,-15,0,15,30,60,90):
                m=np.abs(an-t)<6;r=np.hypot(x,u)[m]
                if m.any():print(t,'r %.3f..%.3f a %.3f..%.3f'%(r.min(),r.max(),a[m].min(),a[m].max()))
