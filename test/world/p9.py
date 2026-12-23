import sys
s=open('../../site/js/main.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
i=s.index("const WX={day:");j=s.index("\n",i)
s=s[:i]+"""let V=valley; // the venue: sky, light, ground, trees and surroundings of the circuit that is loaded (js/venues, see CONTRACT.md)
const venue=async t=>{if(t==='valley')return valley;try{return(await import(`./venues/${t}.js`)).default}catch(e){console.warn('venue '+t+' is not usable, showing the valley instead:',e.message);return valley}};"""+s[j:]
r("import {TRACKS,current} from './tracks.js';","import {TRACKS,current} from './tracks.js';import valley from './venues/valley.js';")
r("const c=WX[w];sky[c.sky]??=await new HDRLoader().loadAsync('a/'+c.sky+'.hdr')","const c=V.weather[w];sky[c.sky]??=await new HDRLoader().loadAsync('a/'+c.sky)")
r("fx.light.value.setRGB(...(w==='gold'?[1.25,.98,.72]:w==='rain'?[.8,.84,.9]:[1.35,1.3,1.22]))","fx.light.value.setRGB(...c.fx)")
r("WX[S.weather].wet","V.weather[S.weather].wet");r("WX[S.weather].warm","V.weather[S.weather].warm")
r("async function load(){\n","async function load(){V=await venue(current.theme);\n")
i=s.index("  const extra=await fetch('a/manifest.json')");j=s.index("for(const k of['kart0','kart1','people'",i)
s=s[:i]+"""  for(const e of[['asp_c','asp_c.jpg',1,1],['asp_n','asp_n.jpg',0,1],['asp_r','asp_r.jpg',0,1],['asp2_c','asp2_c.jpg',1,1],['nz','nz.png',0,1],...V.textures])tex(...e);
  for(const k in V.species){const f=V.species[k];tex(k+'_imp',k+'_imp.webp',1,0);tex(k+'_impn',k+'_impn.jpg',0,0);if(f.far)continue;tex(k+'_bark',k+'_bark.jpg',1,1);tex(k+'_cl',k+'_cl.webp',1,0);L.push(fetch(`a/${k}.json`).then(r=>r.json()).then(j=>A[k+'_j']=j),gl.loadAsync(`a/${k}.glb`).then(g=>A[k]=g))}
  for(const[k,f]of V.models||[])L.push(gl.loadAsync('a/'+f).then(g=>A[k]=g));
  """+s[j:]
r("for(const k of['kart0','kart1','people','jac','isl','sml'])","for(const k of['kart0','kart1','people'])")
r("buildWorld(A,scene)","buildWorld(A,scene,V)")
assert 'WX' not in s
open('new/main.js','w').write(s)
