# puts the new helmets into a copy of the game: python3 apply.py <folder>
import sys,re
R=sys.argv[1]
def ed(f,L):
    p=f'{R}/js/{f}';s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(p,'w').write(s)
ed('kart.js',[
 ("import {NatCars,specOf} from './natcar.js';","import {NatCars,specOf} from './natcar.js';import {Paints,materials,shapeGeo} from './helmet3d.js';"),
 ("for(const n of['body','helmet']){const u=","for(const n of['body']){const u="),
 ("hel=sheet(640,320),",'hel=new Paints(NK),'),
 ("const hm=new C();const ha=cell(hel,uv()).toVar(),hs=ha.a.sub(.752).mul(4.03).clamp(0,1);hm.colorNode=ha.rgb.mul(.86);hm.roughnessNode=mix(float(.5),float(far?.16:.3),hs);if(!far){hm.clearcoatNode=hs.mul(.8).add(.2);hm.clearcoatRoughnessNode=float(.035)}return{bm,hm}});","return{bm}});hel.nz=A.nz;const HMAT=[0,1].map(far=>materials(hel,far)),HSH=CAR?'car':KZ?'kz':'jr';"),
 ("hel.cell(i,1024,512,c=>LV.helmet(c,d));","hel.cell(i,d);"),
 ("g={head:join(hd.map(b)),","HG=shapeGeo(A.helmet,HSH,j),g={head:HG.hard,"),
 ("helmet:pick(G.helmet.geometry,['position','normal','uv']),","helmet:HG.paint,"),
 ("head:make(g.head,hardMat,n,'hard')","head:make(g.head,HMAT[j].hm,n,'id')"),
 ("helmet:make(g.helmet,mats[j].hm,n,'id')","helmet:make(g.helmet,HMAT[j].pm,n,'id')"),
 ("for(const k of['body','helmet'])s[k].kid","for(const k of['body','helmet','head'])s[k].kid"),
 ("o.want=false;if(fr.intersectsSphere(sph)&&d<far)seen.push([d,o])});","o.want=false;if(fr.intersectsSphere(sph)&&d<far)seen.push([d,o,i]);hel.use(i,Math.min(1,(race.t||0)/1500)*.45+(o.mud=Math.min(.4,(o.mud||0)+(k.wheels?.[0]?.grass&&k.v>4?dt*.10:0))),Math.min(1,(race.t||0)/1800))});"),
 ("const self={K,S,","const self={K,S,paints:hel,"),
 ("shown=race.karts.length;\n    readDamage","shown=race.karts.length;if(!opt.bare)hel.want(seen.map(q=>q[2]));\n    readDamage"),
])
ed('main.js',[("for(const k of['kart0','kart1','people',","for(const k of['kart0','kart1','people','helmet',")])
ed('ceremony.js',[
 ("const kc=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);this.vis.geometry.setAttribute('kc',kc);","this.vis.geometry.setAttribute('kid',this.hel.kid);"),
 ("if(this.hel){const kc=this.vis.geometry.attributes.kc;","if(this.hel){"),
 ("this.hel.visible=this.vis.visible=n>0;","this.hel.visible=this.vis.visible=n>0;if(n)this.karts.paints?.want(Array.from(this.hel.kid.array.subarray(0,n),Math.floor));"),
 ("this.hel.kid.setX(n,a.kart);","this.hel.kid.setX(n,a.kart+(a.k.helm?0:.25));"),
])
ed('marshals.js',[("vis.geometry.setAttribute('kc',new THREE.InstancedBufferAttribute(new Float32Array(ND*3),3));","vis.geometry.setAttribute('kid',kid);")])
s=open(f'{R}/js/livery.js').read();i=s.index("// ================================================================ helmet, 1024 x 512");j=s.index("// ================================================================ suit:")
s=s[:i]+"// ================================================================ helmet: designs and drawing live in helmets.js (sheet 3:2, charts of helmetmap.js)\nexport function helmet(c,d,design){paint(c,c.canvas.width,c.canvas.height,d,design)}\n\n"+s[j:]
s=s.replace("import {BRANDS} from './world.js';","import {BRANDS} from './world.js';import {paint} from './helmets.js';",1);a="import {paint} from './helmets.js';";assert a in s;s=s.replace(a,"import {paint,designOf} from './helmets.js';")
a="(d.gear?JSON.stringify(d.gear):'')";assert s.count(a)==1;s=s.replace(a,a+"+'|'+designOf(d).key");open(f'{R}/js/livery.js','w').write(s)
