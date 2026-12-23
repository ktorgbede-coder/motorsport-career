p='new/world.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
r("import {mergeGeometries}","import {site,EXTENT} from './sites.js';\nimport {mergeGeometries}")
r("const MW=360,MH=260,","const MW=EXTENT.w,MH=EXTENT.h,")
r("const ell=(x,z)=>Math.hypot(x/1.35,z),","const WX=EXTENT.woods,ell=(x,z)=>Math.hypot(x/1.35,z)/WX,")
r("keep=[[112,-78,142,-26],[-128,50,-101,94]]","keep=site.keep")
r("c.beginPath();c.roundRect(mx(38),mz(34),15*MS,19*MS,2*MS);c.fill();c.lineWidth=4*MS;c.strokeStyle='rgb(255,0,0)';c.beginPath();c.moveTo(mx(48),mz(52));c.lineTo(mx(47),mz(66));c.lineTo(mx(44),mz(84));c.stroke();","const re=site.rescue;if(re){c.beginPath();c.roundRect(mx(re.x-4),mz(re.z-5),15*MS,19*MS,2*MS);c.fill();c.lineWidth=4*MS;c.strokeStyle='rgb(255,0,0)';c.beginPath();for(const p of re.road)c.lineTo(mx(p[0]),mz(p[1]));c.stroke()}")
r("const N1=240,N2=174,","const N1=Math.round(240*MW/360),N2=Math.round(174*MH/260),")
i=s.index("for(const[x,z,k,q]of[[33,-22,'isl']");j=s.index("if(T.dist(x,z)>11.5)put(k,x,z")
s=s[:i]+"for(const[x,z,k,q]of site.trees)"+s[j:]
r("for(let x=-r1*1.35;x<=r1*1.35;x+=st)for(let z=-r1;z<=r1;z+=st)","for(let x=-r1*WX*1.35;x<=r1*WX*1.35;x+=st)for(let z=-r1*WX;z<=r1*WX;z+=st)")
r("for(let x=-e1*1.35;x<=e1*1.35;x+=st)for(let z=-e1;z<=e1;z+=st)","for(let x=-e1*WX*1.35;x<=e1*WX*1.35;x+=st)for(let z=-e1*WX;z<=e1*WX;z+=st)")
r("let r=175;while","let r=EXTENT.far+20;while")
i=s.index("for(const[s0,s1,d,e]of[[16,76");j=s.index("{const p=[];for(let q=s0;")
s=s[:i]+"for(const[s0,s1,d,e]of site.boards)"+s[j:]
r("'VALDORO KART CIRCUIT',90+i*1024,34)","T.info.name.toUpperCase(),90+i*1024,34,590)")
r("  terrace(119.6,-52,-Math.PI/2,27,6,[.03,.09,.33]);terrace(-107.6,72,Math.PI/2,27,6,[.42,.02,.018])}","  for(const t of site.terraces)terrace(...t)}")
r("[[563,2],[1062,5]].forEach(([s,e],k)=>","site.arches.forEach(([s,e],k)=>")
r("t.setY(i,(1-k)/2+t.getY(i)/2)","t.setY(i,(e===5?0:1)/2+t.getY(i)/2)")
r("84,900)}))).rgb.mul(.8);add(mergeGeometries(pl),m,true)}","84,900)}))).rgb.mul(.8);if(pl.length)add(mergeGeometries(pl),m,true)}")
i=s.index("const L4=[[52,-49.2");j=s.index("gs=L4.map(")
s=s[:i]+"const L4=site.turf,"+s[j:]
i=s.index("   {const x=42,z=39,y=h(x,z);box(EX,5.4");j=s.index("  // containers, toilets, barriers")
b=s[i:j]
b=b.replace("{const x=42,z=39,y=h(x,z);","if(site.rescue){const{x,z}=site.rescue,vx=x+6.5,vz=z+1.5,y=h(x,z);")
for a,c in [("car(48.5,40.5,","car(vx,vz,"),("5.22,48.5,h(48.5,40.5)+1.1,40.5","5.22,vx,h(vx,vz)+1.1,vz"),(".24,48.5,h(48.5,40.5)+2.5,41.8",".24,vx,h(vx,vz)+2.5,vz+1.3"),("car(48.6,47.4,","car(vx+.1,vz+6.9,"),("solid(47.4,49.7,37.6,50.2,2.5)","solid(vx-1.1,vx+1.2,vz-2.9,vz+9.7,2.5)"),("40.6+(k%3)*1.6,h(41,48)","x-1.4+(k%3)*1.6,h(x-1,z+9)"),(",48,k%2?",",z+9,k%2?")]:
    assert b.count(a)==1,a; b=b.replace(a,c)
s=s[:i]+b+s[j:]
open(p,'w').write(s)
