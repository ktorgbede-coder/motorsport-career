# Small edits of js/ceremony.js so that it reads the new body file (picture coordinates + picture of the folds). python3 patch_cer.py in.js out.js [body url]
import sys
s=open(sys.argv[1]).read();U=sys.argv[3] if len(sys.argv)>3 else None
def r(a,b,must=1):
    global s
    assert s.count(a)==1 or not must,(s.count(a),a[:80]);s=s.replace(a,b)
if U:r("readBody(url='a/podium.glb')","readBody(url='%s')"%U)
r("si:new THREE.BufferAttribute(S,4),sw:new THREE.BufferAttribute(W,3)},g={};","si:new THREE.BufferAttribute(S,4),sw:new THREE.BufferAttribute(W,3)},g={};if(L.uv!=null){const q=new Uint16Array(b.slice(o+L.uv,o+L.uv+n*4)),u=new Float32Array(n*2);for(let i=0;i<n*2;i++)u[i]=q[i]===65535?-1:q[i]/65000;at.uv=new THREE.BufferAttribute(u,2)}")
r("['cap',['cap']]])g[k]=cut(l);return{at,g}});return E}","['cap',['cap']]])g[k]=cut(l);return{at,g}});if(E.lod[0].at.uv){E.folds=await new THREE.TextureLoader().loadAsync(url.replace('.glb','_n.webp'));E.folds.flipY=false;E.folds.anisotropy=8}return E}")
r("this.logo.anisotropy=8;this.mat=this.material()","this.logo.anisotropy=8;this.folds=E_.folds;this.mat=this.material()")
r("positionPrevious.assign(pv);normalLocal.assign(nn.normalize());return o})();m.positionNode.moves=true;return m}\n}","positionPrevious.assign(pv);normalLocal.assign(nn.normalize());if(fx)fx.forEach((v,q)=>v.assign(rr[q]));return o})();m.positionNode.moves=true;\n    // folds of the cloth: the direction of the surface at rest, read from a picture and turned with the bones\n    if(fx){const u=uv(),n=texture(this.folds,u).rgb.mul(2).sub(1),k=step(0,u.x).mul(kd(0,0));m.normalNode=mix(normalView,transformNormalToView(vec3(dot(fx[0],n),dot(fx[1],n),dot(fx[2],n)).normalize()),k).normalize()}return m}\n}")
r("o=vec3(0).toVar(),pv=vec3(0).toVar(),nn=vec3(0).toVar();","o=vec3(0).toVar(),pv=vec3(0).toVar(),nn=vec3(0).toVar(),rr=fx?[0,1,2].map(()=>vec3(0).toVar()):null;")
r(".mul(w));nn.addAssign(",".mul(w));if(rr)rr.forEach((v,q)=>v.addAssign(M[q].xyz.mul(w)));nn.addAssign(")
r("m.positionNode=Fn(()=>{const P0=vec4(pg,1).toVar(),o=","const fx=this.folds?[0,1,2].map(q=>varyingProperty('vec3','fold'+q)):null;m.positionNode=Fn(()=>{const P0=vec4(pg,1).toVar(),o=")
r("normalWorld,positionWorld,time,uv,","normalWorld,normalView,positionWorld,transformNormalToView,varyingProperty,time,uv,")
open(sys.argv[2],'w').write(s)
