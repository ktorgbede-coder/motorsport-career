"""python3 build/pack_models.py [name.glb ...]   models/*.glb and *.bin -> site/a/<name>_glb.json and <name>_bin.json

People who open the game from a shared link or from a copy do not receive .glb and .bin files, so the game never publishes those.
A .glb becomes ordinary glTF 2.0 in its JSON form (the geometry as base64 in buffers[0].uri), which any glTF viewer opens.
A .bin of our own becomes {"about", "bytes", "base64"}. js/pack.js reads both. Nothing is lost: every file is read back and compared here."""
import base64,glob,json,os,struct,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=os.path.join(R,'site','a');PRE='data:application/octet-stream;base64,'
for f in [os.path.join(R,'models',os.path.basename(a)) for a in sys.argv[1:]] or sorted(glob.glob(R+'/models/*.glb')+glob.glob(R+'/models/*.bin')):
    b=open(f,'rb').read();name,ext=os.path.splitext(os.path.basename(f));out=os.path.join(OUT,name+'_'+ext[1:]+'.json')
    if ext=='.glb':
        magic,ver,total,jl,kind=struct.unpack_from('<IIIII',b);assert magic==0x46546c67 and kind==0x4e4f534a and total==len(b),f
        J=json.loads(b[20:20+jl]);n=struct.unpack_from('<I',b,20+jl)[0];data=b[28+jl:28+jl+n];assert len(J['buffers'])==1 and len(b)==28+jl+n,f
        J['buffers'][0]['uri']=PRE+base64.b64encode(data).decode()
    else:data=b;J={'about':'Motorsport Career, '+name+': tables of numbers, see build/pack_models.py','bytes':len(b),'base64':base64.b64encode(b).decode()}
    with open(out,'w') as o:json.dump(J,o,separators=(',',':'),ensure_ascii=False)
    K=json.load(open(out));back=base64.b64decode(K['buffers'][0]['uri'][len(PRE):] if ext=='.glb' else K['base64']);assert back==data,f
    print(os.path.basename(out),len(b),'->',os.path.getsize(out))
