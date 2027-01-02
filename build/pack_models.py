"""python3 build/pack_models.py [name.glb ...]   models/*.glb and *.bin -> site/a/<name>_glb.json and <name>_bin.json

People who open the game from a shared link or from a copy do not receive .glb and .bin files, so the game never publishes those.
A .glb becomes ordinary glTF 2.0 in its JSON form (the geometry as base64 in buffers[0].uri, deflated
when that saves a tenth or more: then only js/pack.js opens it).
A .bin of our own becomes {"about", "bytes", "base64"}. js/pack.js reads both. Nothing is lost: every file is read back and compared here."""
import base64,glob,json,os,struct,sys,zlib
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=os.path.join(R,'site','a');PRE='data:application/octet-stream;base64,';PZ='data:application/x-deflate;base64,'
for f in [os.path.join(R,'models',os.path.basename(a)) for a in sys.argv[1:]] or sorted(glob.glob(R+'/models/*.glb')+glob.glob(R+'/models/*.bin')):
    b=open(f,'rb').read();name,ext=os.path.splitext(os.path.basename(f));out=os.path.join(OUT,name+'_'+ext[1:]+'.json')
    if ext=='.glb':
        magic,ver,total,jl,kind=struct.unpack_from('<IIIII',b);assert magic==0x46546c67 and kind==0x4e4f534a and total==len(b),f
        J=json.loads(b[20:20+jl]);n=struct.unpack_from('<I',b,20+jl)[0];data=b[28+jl:28+jl+n];assert len(J['buffers'])==1 and len(b)==28+jl+n,f
        z=zlib.compress(data,9);J['buffers'][0]['uri']=PRE+base64.b64encode(data).decode() if len(z)>.9*len(data) else PZ+base64.b64encode(z).decode()
    else:data=b;J={'about':'Motorsport Career, '+name+': tables of numbers, see build/pack_models.py','bytes':len(b),'base64':base64.b64encode(b).decode()}
    with open(out,'w') as o:json.dump(J,o,separators=(',',':'),ensure_ascii=False)
    K=json.load(open(out));u=K['buffers'][0]['uri'] if ext=='.glb' else ',' + K['base64'];back=base64.b64decode(u.split(',',1)[1]);back=zlib.decompress(back) if u.startswith(PZ) else back;assert back==data,f
    print(os.path.basename(out),len(b),'->',os.path.getsize(out))
