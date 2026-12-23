# Fetches CC0 scans from Poly Haven into /home/user/src/ph. forest_get.py model|tex|hdri <resolution> id,id,...
import json,sys,os,urllib.request
from concurrent.futures import ThreadPoolExecutor
D='/home/user/src/ph/'
def get(u):
    for k in range(3):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch/1.0'}),timeout=120).read()
        except Exception as e:err=e
    raise err
def save(p,u):
    if os.path.exists(p):return
    os.makedirs(os.path.dirname(p),exist_ok=True);b=get(u);open(p+'.part','wb').write(b);os.rename(p+'.part',p)
def one(i):
    try:
        j=json.loads(get('https://api.polyhaven.com/files/'+i))
        if kind=='hdri':save(D+i+'.hdr',j['hdri'][res]['hdr']['url'])
        elif kind=='tex':
            for k,m in(('Diffuse','c'),('nor_gl','n')):
                if k in j:save(D+f'{i}_{m}.jpg',j[k][res]['jpg']['url'])
        else:
            g=j['gltf'][res]['gltf'];save(D+i+'/'+i+'.gltf',g['url'])
            for n,f in g['include'].items():
                assert '..' not in n and not n.startswith('/');save(D+i+'/'+n,f['url'])
        return i+' ok'
    except Exception as e:return i+' '+repr(e)[:120]
if __name__=='__main__':
    kind,res=sys.argv[1:3]
    with ThreadPoolExecutor(5) as ex:print(*ex.map(one,sys.argv[3].split(',')),sep='\n')
