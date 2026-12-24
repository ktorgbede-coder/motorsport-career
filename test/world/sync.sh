# private copy of the game with the work copies on top, for node tests
cd /home/user/game/test/world;cp -r ../../site/js w/site/;[ -e w/site/a ]||ln -s ../../../../site/a w/site/a;[ -e w/site/lib ]||ln -s ../../../../site/lib w/site/lib;for f in world director surface race sites bridge crowd paddock;do [ "$1" != live ]&&[ -e new/$f.js ]&&cp new/$f.js w/site/js/;done;[ "$1" != live ]&&[ -d new/venues ]&&mkdir -p w/site/js/venues&&cp new/venues/*.js w/site/js/venues/;cp ../coverage/coverage.mjs ../coverage/world.mjs w/test/coverage/
sed -i "s/new THREE.Scene()/(globalThis.__sc=new THREE.Scene())/" w/test/coverage/world.mjs
sed -i "s#return buildWorld(A,\(.*\))}#let V;if(process.env.VENUE!=='valley')try{V=(await import('../../site/js/venues/'+(process.env.VENUE||T.info.theme)+'.js')).default}catch(e){if(!/Cannot find module/.test(e.message))throw e}return buildWorld(A,\1,V)}#" w/test/coverage/world.mjs
sed -i "s/'sit','walk'\]/'sit','walk','pocket','wave','point','drink','rail']/" w/test/coverage/world.mjs
python3 - <<'P'
p='/home/user/game/test/world/w/test/coverage/world.mjs';s=open(p).read()
a="typeof k==='string'?(o[k]=new THREE.Texture()):undefined";assert a in s
s=s.replace(a,"typeof k!=='string'?undefined:o[k]=(()=>{const f=new URL('../../site/a/',import.meta.url),V=globalThis.__V;if(k.endsWith('_j'))return JSON.parse(fs.readFileSync(new URL(k.slice(0,-2)+'.json',f)));if(V&&(k in(V.species||{})||(V.models||[]).some(m=>m[0]===k))){const s=new THREE.Group();s.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial()));return{scene:s,animations:[]}}return new THREE.Texture()})()")
s=s.replace("throw e}return buildWorld","throw e}globalThis.__V=V;return buildWorld")
# files a venue names must exist
s=s.replace("globalThis.__V=V;","globalThis.__V=V;if(V){const f=n=>{if(!fs.existsSync(new URL('../../site/a/'+n,import.meta.url)))console.log(' MISSING FILE a/'+n)};for(const w of['day','gold','rain']){const r=V.weather?.[w];if(!r){console.log(' MISSING weather row',w);continue}f(r.sky);for(const k of['u','el','I','c','exp','env','haze','hd','wet','warm','fx','lamp','wind'])if(r[k]===undefined)console.log(' MISSING weather.'+w+'.'+k)}for(const t of V.textures||[])f(t[1]);for(const m of V.models||[])f(m[1]);for(const k in V.species||{})for(const e of V.species[k].far?['_imp.webp','_impn.jpg']:['.glb','.json','_bark.jpg','_cl.webp','_imp.webp','_impn.jpg'])f(k+e)}")
open(p,'w').write(s)
P
