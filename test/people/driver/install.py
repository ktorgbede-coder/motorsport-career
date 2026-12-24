# puts the new driver into a copy of the game: install.py <game folder>
import sys,re,shutil
G=sys.argv[1];D='/home/user/game/test/people/driver/'
s=open(D+'kart.js').read();s=re.sub(r"'\.\./\.\./\.\./site/js/",r"'./",s);open(G+'/js/kart.js','w').write(s);shutil.copy(D+'driver.js',G+'/js/driver.js')
m=open(G+'/js/main.js').read()
if 'driver_kz' not in m:
    a="L.push(weather(S.weather,true));L.push(document.fonts";assert m.count(a)==1
    m=m.replace(a,"const dv=current.cls==='kz'?'driver_kz':'driver_jr';tex(dv+'_n',dv+'_n.webp',0,0);tex(dv+'_c',dv+'_c.png',0,0);L.push(gl.loadAsync(`a/${dv}.glb`).then(g=>A[dv]=g));"+a);open(G+'/js/main.js','w').write(m)
import os
for k in('jr','kz'):
    for e in('.glb','_n.webp','_c.png'):
        t=G+'/a/driver_'+k+e
        if os.path.lexists(t):os.remove(t)
        os.symlink(D+'driver_'+k+e,t)
