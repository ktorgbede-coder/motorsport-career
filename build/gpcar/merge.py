# python3 merge.py : puts the three designs together. a/part/gpcar<lod><A|B|C>.glb -> a/gpcar<lod>.glb
# The car of design A gives everything they share; of each design come the side pods and the nose, of B also the second rear wing and the pull rods.
import json,struct
D='/home/user/game/gpcar/a/'
def read(p):b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[28+n:]
NEW=dict(A=dict(pod='podA'),B=dict(pod='podB',nose='nosB',rwing='rwB',drs='drB',F_prL='F_puL',F_prR='F_puR',R_prL='R_puL',R_prR='R_puR'),C=dict(pod='podC',nose='nosC'))
for l in range(3):
    out=None;B_=b''
    for v in 'ABC':
        j,B=read(f'{D}part/gpcar{l}{v}.glb')
        if out is None:out={k:x for k,x in j.items() if k not in('nodes','meshes','accessors','bufferViews','buffers')};out.update(nodes=[],meshes=[],accessors=[],bufferViews=[])
        def acc(i):
            global B_
            a=dict(j['accessors'][i]);w=dict(j['bufferViews'][a['bufferView']]);d=B[w.get('byteOffset',0):][:w['byteLength']];w['byteOffset']=len(B_);d+=b'\0'*(-len(d)%4);B_+=d;out['bufferViews'].append(w);a['bufferView']=len(out['bufferViews'])-1;out['accessors'].append(a);return len(out['accessors'])-1
        for n in j['nodes']:
            g,m=n['name'].split('__')
            if v!='A' and g not in NEW[v]:continue
            q=NEW[v].get(g,g);p=j['meshes'][n['mesh']]['primitives'][0];out['meshes'].append(dict(name=f'{q}:{m}',primitives=[dict(attributes={k:acc(i) for k,i in p['attributes'].items()},indices=acc(p['indices']))]));out['nodes'].append({**n,'name':f'{q}__{m}','mesh':len(out['meshes'])-1,'extras':{**n['extras'],'group':q}})
    out['scenes'][0]['nodes']=list(range(len(out['nodes'])));out['buffers']=[dict(byteLength=len(B_))];J=json.dumps(out,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    open(f'{D}gpcar{l}.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(B_))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(B_),b'BIN\0')+B_)
    t={}
    for n in out['nodes']:g=n['extras']['group'];t[g]=t.get(g,0)+out['accessors'][out['meshes'][n['mesh']]['primitives'][0]['indices']]['count']//3
    print(l,sum(t.values()),{k:x for k,x in t.items() if k[:3] in('pod','nos','rwi','rwB','drs','drB') or 'pu' in k})
