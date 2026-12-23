import re,os
p='new/world.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
def cut(a,b):
    global s
    i=s.index(a);j=s.index(b,i);t=s[i:j];s=s[:i]+'@@'+s[j:];return t
r("import {mergeGeometries}","import valley from './venues/valley.js';\nimport {mergeGeometries}")
r("export function buildWorld(A,scene){\n  const R=rng(42),W={solids:[]},","""// V: the venue module (js/venues/<theme>.js, see CONTRACT.md): ground, trees, colours, what stands beyond the fence. H: the kit it builds with.
export function buildWorld(A,scene,V=valley){
  const BR=V.brands||BRANDS,LK={...valley.look,...V.look},GR={...valley.ground,...V.ground},C3=c=>vec3(...c);
  const R=rng(42),W={solids:[],venue:V,clear:[]},""")
i=s.index("export function buildWorld");s=s[:i]+s[i:].replace("BRANDS","BR").replace("V.brands||BR,","V.brands||BRANDS,")
r("  const MW=EXTENT.w","  const H={THREE,A,R,rng,T,HALF,U,W,scene,site,EXTENT,V,nz,add,std,matte,geo,canvas,mergeGeometries,ss,P3,FONT,brands:BR};\n  const MW=EXTENT.w")
# asphalt, mirror
r("return vec3(.079,.0785,.0775).mul(det)","return C3(GR.road).mul(det)")
r(".add(n.z.mul(.05)).add(.135),w=mix(float(.075),.012,pud);",".add(n.z.mul(.05)).add(GR.skyline),w=mix(float(.075).add(U.wet.mul(.05)),.012,pud);")
r("mul(mix(.72,.90,U.wet)).add(mix(.28,.10,U.wet))}","mul(mix(.72,mix(float(.34),.84,pud),U.wet)).add(mix(.28,.10,U.wet))}")
r("mix(vec3(.43,.020,.016),vec3(.60,.59,.56),b)","mix(C3(LK.kerb[0]),C3(LK.kerb[1]),b)")
# land
r("const gy=land,h=height,","const gy=V.far?(x,z)=>V.far(x,z,land(x,z)):land,h=height,")
r("vert(x,ground(x,z),z)}for(let k","vert(x,V.far?V.far(x,z,ground(x,z)):ground(x,z),z)}for(let k")
wood=cut(",fn=(x,z)=>Math.sin(x*.021+3)","\n  const MS=4,").replace('@@','')
s=s.replace('@@',';Object.assign(H,{h,gy,ground,pad,ell,shadeOf,asphalt:asphaltBase,wetTar});const forest=V.woods?V.woods(H):()=>0;')
wood=wood.replace("const keep=site.keep,forest=(x,z)=>","const keep=site.keep;return(x,z)=>").lstrip(',')
gc=cut("  const grassCol=Fn(([p])=>{","  {const m=matte({}),p=positionWorld.xz,gq=")
s=s.replace('@@',"  const grassCol=Fn(([p])=>GR.near(H,p));\n")
r("c=c.mul(mow.mul(.13).add(1));","c=c.mul(mow.mul(GR.mow).add(1));")
r("c.mul(vec3(1.22,1.06,.86))","c.mul(C3(GR.rough))")
fld=cut("    const cell=floor(vec2(p.x.mul(.94)","    c=mix(c,field.mul(scrub),far.mul(.88));")
s=s.replace('@@',"    const far=smoothstep(200,250,length(vec2(p.x.div(1.35),p.y)));\n")
r("c=mix(c,field.mul(scrub),far.mul(.88));","c=mix(c,GR.far(H,p,n2),far.mul(.88));")
r("vec3(.128,.098,.062).mul","C3(GR.earth).mul");r("vec3(.024,.032,.012).mul","C3(GR.floor).mul")
r("mix(gc.mul(1.32),gc.mul(vec3(1.05,.92,.74))","mix(gc.mul(C3(GR.gravel[0])),gc.mul(C3(GR.gravel[1]))")
r("vec3(.17,.145,.075),step(.88","C3(GR.blade),step(.88")
r("W.grass=(centres,max=640)=>{","W.grass=(centres,max=640)=>{if(!GR.blades)return;")
r("(near?1:1.15)*(.55+e*.45)","(near?1:1.15)*GR.blades*(.55+e*.45)")
# trees
r("const SP={jac:[.62,.72],isl:[2.6,.55],sml:[2.7,.45],fir:[.92,.5]},placed=[];","const SP=V.species||{},placed=[];W.species=SP;")
r("  const put=(k,x,z,s,near,sy=1)=>placed.push({k,x,z,s:s*SP[k][0],sy,r:R()*6.28,near,t:R()});","  // a far tree whose crown would touch a building in W.clear is left out\n  const put=(k,x,z,s,near,sy=1)=>{const q={k,x,z,s:s*SP[k].size,sy,r:R()*6.28,near,t:R()};if(near||!W.clear.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]))placed.push(q);return q};\n  for(const b of V.clear||[])W.clear.push(b);")
r("of site.trees)if(T.dist(x,z)>11.5)put(k,x,z,","of V.near===null?[]:site.trees)if(T.dist(x,z)>11.5)put(V.near?.[k]||k,x,z,")
sc=cut("  {const cand=[],grid=(r0","  W.trees=placed;")
s=s.replace('@@',"  Object.assign(H,{put,forest,placed});V.scatter?.(H);\n")
r("for(const k of['jac','isl','sml','fir']){const list=","for(const k in SP){const sp=SP[k],list=")
i=s.index("for(const k in SP){const sp=SP[k]");j=s.index("builders for hard objects")
b=s[i:j]
b=b.replace("n=list.length,S=k==='fir'?19.28:A[k+'_j'].S,VW=k==='fir'?4:8;","n=list.length,S=sp.far?sp.height:A[k+'_j'].S,VW=sp.far?4:8;")
b=b.replace("k==='fir'?","sp.far?")
b=b.replace("hue=vec3(...{jac:[.62,1.0,.95],isl:[.42,.68,.58],sml:[.48,.58,.42],fir:[.27,.35,.42]}[k]);","hue=C3(sp.hue);")
b=b.replace("mul(k==='sml'?vec3(.62,.70,.50):vec3(.52,.76,.60))","mul(C3(sp.leaf||[.52,.76,.60]))")
assert "'fir'" not in b and "'sml'" not in b
s=s[:i]+b+s[j:]
r("const S=p.k==='fir'?19:A[p.k+'_j'].H","const S=SP[p.k].far?SP[p.k].height-.28:A[p.k+'_j'].H");r("H*r*(p.k==='fir'?.55:1)*SK","H*r*(SP[p.k].far?.55:1)*SK")
# colours
r("PAL=[[.42,.02,.018],[.58,.57,.54],[.03,.09,.33],[.58,.57,.54]];","PAL=LK.barrier;")
r("C=[[.42,.02,.018],[.58,.57,.54],[.03,.09,.33],[.58,.57,.54]][(k++)%4]","C=LK.barrier[(k++)%4]")
n=s.count("[.045,.12,.33]:[.40,.03,.03]");assert n>=3;s=s.replace("[.045,.12,.33]:[.40,.03,.03]","LK.seats[0]:LK.seats[1]")
r("rm.colorNode=vec3(.50,.52,.53)","rm.colorNode=C3(LK.roof)")
r("c.fillStyle='#0c1730'","c.fillStyle=LK.fascia[0]")
r("x,y+1.1,z,0xe1e0da,.7)","x,y+1.1,z,LK.wall,.7)");r("x,y+4.4,z,0xe1e0da,.7)","x,y+4.4,z,LK.wall,.7)")
r("cols=[0xa81222,awn,0x17407c,awn,0x2a2f36,0xd06a10,awn]","cols=LK.tents")
r("const cl=[[.44,.03,.04],[.03,.06,.22],[.56,.55,.52],[.05,.05,.055],[.26,.27,.29],[.50,.34,.06],[.06,.18,.10],[.28,.09,.20],[.08,.26,.40],[.60,.58,.50],[.12,.13,.15]]","const cl=LK.crowd")
# kit
r("  // printed signs share one atlas","  Object.assign(H,{COL,paintG,bx,cyl,hard,metal,group,flush,strut,box,solid});\n  // printed signs share one atlas")
r("const sign=W.sign,face=","const sign=H.sign=W.sign,face=")
r("  // open terraces at the two best","  H.lit=lit;H.seats=W.seats;\n  // open terraces at the two best")
i=s.index("  // ================================================================ distant village");j=s.index("  // ================================================================ feather flags")
lm=s[i:j];s=s[:i]+"  // ================================================================ whatever the venue puts beyond the fence\n  H.face=face;V.landmarks?.(H);\n"+s[j:]
hi=lm.index("house=(");hj=lm.index("   const WL=")
house=lm[lm.index("house=("):hj].rstrip().rstrip(';')
house=house[len("house="):].replace("(x,z,w,d,H,ry,wall,roof)=>","(g,x,z,w,d,H,ry,wall,roof)=>")
s=s.replace("  H.face=face;V.landmarks?.(H);","  H.face=face;H.house="+house+";\n  V.landmarks?.(H);")
r("W.update=(dt,race)=>W.pitLight(!!(race&&race.pit&&race.pit.green)&&race.state!=='done');","W.update=(dt,race,camera)=>{W.pitLight(!!(race&&race.pit&&race.pit.green)&&race.state!=='done');V.update?.(H,dt,race,camera)};")
r("W.setWeather=w=>{U.lamp.value={day:0,gold:.55,rain:.8}[w]??0;U.wind.value={day:1,gold:.6,rain:1.5}[w]??1};","W.setWeather=w=>{const c=V.weather[w];U.lamp.value=c.lamp;U.wind.value=c.wind;V.setWeather?.(H,w)};")
# blend line
i=s.index("    // blend line on the circuit");j=s.index("   const m=matte({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,transparent:true,depthWrite:false}),p=positionWorld.xz,n=nz(p,1.35),k=attribute('k','vec3')")
s=s[:i]+"""    // blend line on the circuit: the lane's right-hand edge runs on as one smooth line; joining karts keep to the left of it
    {const Q=[];for(const p of PIT.out){const x=p.x-Math.cos(p.h)*1.54,z=p.z+Math.sin(p.h)*1.54;if(p.x>14&&T.dist(x,z)<HALF-.12)Q.push([x,z])}
     const e=Q.at(-1);for(let x=e[0]+.75;x<T.pos(PIT.blend.s1,0,{}).x;x+=.75)Q.push([x,e[1]]);
     const n=Q.map((_,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l*.07,(b[0]-a[0])/l*.07]}),v=(i,f)=>{const x=Q[i][0]+n[i][0]*f,z=Q[i][1]+n[i][1]*f;return[x,T.pos(x-T.X[0],0,{}).y+.009,z]};
     for(let i=0;i<Q.length-1;i++)tri([v(i,-1),v(i,1),v(i+1,1),v(i+1,-1)],YEL)}}
"""+s[j:]
open(p,'w').write(s)
os.makedirs('new/venues',exist_ok=True)
gcb=gc[gc.index("const a="):gc.rindex("});")]
fb=fld
open('/tmp/claude-0/-home-user/a3d241c9-dfcb-580d-a80a-578c31aef3db/scratchpad/parts.txt','w').write('\n#####\n'.join([wood,gcb,fb,sc,lm]))
