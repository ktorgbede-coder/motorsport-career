# makes test/kz/kart.js (the game's kart.js + what it needs for the KZ kart) and kart.patch (the same as a difference to site/js/kart.js). Run: python3 mkkart.py
import difflib,os
D=os.path.dirname(os.path.abspath(__file__));P=D+'/../../site/js/kart.js';s=o=open(P).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:90];s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("import {canvas,U} from './world.js';","import {canvas,U} from './world.js';import {gather,kzMaterial} from './kz.js';")
rep("export function buildKarts(A,scene,drivers){","export function buildKarts(A,scene,drivers,model='kart'){const KZ=model==='kz',MORE=KZ?['axle','upL','upR','lever']:[];")
rep("const lod=[A.kart0,A.kart1].map(gl=>{","const lod=KZ?[gather(A.kz0,A.kart0),gather(A.kz1,A.kart1)]:[A.kart0,A.kart1].map(gl=>{")
rep("roughnessNode=pr.x.add(grime.mul(.24)).clamp(.03,1);hardMat.aoNode=pr.y;","roughnessNode=pr.x.add(grime.mul(.24)).clamp(.03,1);hardMat.aoNode=pr.y;const hardKZ=KZ?kzMaterial(A):hardMat;")
rep("const set=(n,q)=>({hard:make(g.hard,hardMat,n,'hard'),wheel:make(g.wheel,hardMat,n,'hard'),","if(KZ){Object.assign(g,G.groups);g.body=pick(G.body.geometry,['position','normal','uv','color'])}\n    const set=(n,q)=>({hard:make(g.hard,hardKZ,n,'hard'),wheel:make(g.wheel,hardKZ,n,'hard'),")
rep("F:make(g.F,hardMat,n*2,'hard'),R:make(g.R,hardMat,n*2,'hard'),","F:make(g.F,hardKZ,n*2,'hard'),R:make(g.R,hardKZ,n*2,'hard'),...Object.fromEntries(MORE.filter(k=>g[k]).map(k=>[k,make(g[k],hardKZ,n,'hard')])),")
rep("const HI=5,S=lod.map((G,j)=>{const b=n=>bake(G[n].geometry,n),hard=Object.keys(G).filter(n=>!skip.has(n)&&!/tyre|rim/.test(n)),n=j?NK:HI,g={hard:join(hard.map(b)),wheel:join(wn.map(b)),head:join(hd.map(b)),F:join(['tyreF','rimF','nuts_tyreF','holes_tyreF'].map(b)),R:join(['tyreR','rimR','nuts_tyreR','holes_tyreR'].map(b)),",
    "const HI=5,S=lod.map((G,j)=>{const b=n=>bake(G[n].geometry,n),hard=Object.keys(G).filter(n=>!skip.has(n)&&!/tyre|rim/.test(n)),n=j?NK:HI,g={head:join(hd.map(b)),...(KZ?{}:{hard:join(hard.map(b)),wheel:join(wn.map(b)),F:join(['tyreF','rimF','nuts_tyreF','holes_tyreF'].map(b)),R:join(['tyreR','rimR','nuts_tyreR','holes_tyreR'].map(b))}),")
rep("const parts=['hard','wheel','head','F','R','body','helmet','suit'];","const parts=['hard','wheel','head','F','R',...MORE,'body','helmet','suit'],PIN=new V(.385,.127,1.045),UPM=[new THREE.Matrix4(),new THREE.Matrix4()],AXM=new THREE.Matrix4(),LVM=new THREE.Matrix4(),LEV=KZ?A.kz0.scene.getObjectByName('gearlever').userData.org:null;")
rep("const blank=(s,q)=>{for(const k of parts)if(k==='F'","const blank=(s,q)=>{for(const k of parts)if(!s[k])continue;else if(k==='F'")
rep("s.wheel.setMatrixAt(q,SWm);","s.wheel.setMatrixAt(q,SWm);if(s.axle){s.axle.setMatrixAt(q,AXM);s.upL.setMatrixAt(q,UPM[0]);s.upR.setMatrixAt(q,UPM[1]);s.lever.setMatrixAt(q,LVM)}")
# the right hand wheels are the left ones turned round by half a turn; front wheels swing about the king pin
rep("W4[q].compose(p,Q2,one).premultiply(M)}","""if(KZ){const a=L>0?ang:-ang;E.set(0,q<2?fs:0,0);Q2.setFromEuler(E);if(q<2){p.set(L*.14,0,0).applyQuaternion(Q2).add(hp.set(L*PIN.x,PIN.y,PIN.z));UPM[q].compose(hp,Q2,one).premultiply(M)}if(L<0)Q2.multiply(Q3.setFromAxisAngle(E0,Math.PI));Q2.multiply(Q3.setFromAxisAngle(EX,a))}W4[q].compose(p,Q2,one).premultiply(M)}
      if(KZ){AXM.compose(p.set(0,.139,0),Q2.setFromAxisAngle(EX,w[2]?.ang||0),one).premultiply(M);LVM.compose(p.fromArray(LEV),Q2.setFromAxisAngle(EX,k.shift||0),one).premultiply(M)}""")
rep("const E0=new V(0,1,0);","const E0=new V(0,1,0),EX=new V(1,0,0);")
rep("for(const k of parts){s[k].visible=","for(const k of parts){if(!s[k])continue;s[k].visible=")
n=s
open(D+'/kart.patch','w').write(''.join(difflib.unified_diff(o.splitlines(1),n.splitlines(1),'site/js/kart.js','site/js/kart.js (KZ)',n=0)))
for f in('world','livery','driver'):n=n.replace(f"'./{f}.js'",f"'../../site/js/{f}.js'")
open(D+'/kart.js','w').write(n)
