p='new/director.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("import {track as T,HALF} from './track.js';","import {track as T,HALF} from './track.js';\nimport {LINES} from './physics.js';")
r("export const MIN_SHOT","const LE=LINES?.[1]?.E||T.E,LK=LINES?.[1]?.K||T.RK; // the line the karts really take\nexport const MIN_SHOT")
a=s.index("const PLAN=[");b=s.index("const TREE=")
D="""
Start gantry|gantry|1296,1372|-1,-1|2.4,2.4,-2.4|5.95|5.4|.5
Finish line|fence|1322,1402|20,34|-13,-15,-11,-9|1.9|5|.8|pan:2.6
Main straight|long|-60,74|80,96|-7.4,-8.6,-10|2.5|4.8|1|far:165
Grandstand|stand|30,125|40,62|13.6,12.4|4.6|6|.6
Turn 1 head-on|long|0,110|100,114|16.2,17,12|3.2|4.7|1|far:150
Turn 1 kerb|kerb|88,138|128,146|-5.9,-6.4,-7.2|.42|3.4|1.1
Turn 2 tower|tower|118,215|162,194|-15,-17,-12,15|6|6|.5
Turn 3 long lens|long|128,186|184,204|-9,-12,-15.6|1.9|4.6|1
Turn 3 exit|fence|176,248|228,252|-8,-10,8,10|1.6|4.4|1
Turn 5 long lens|long|196,272|276,298|9,12,15.6|2.4|4.6|1
Turn 5 tower|tower|238,334|284,312|-12,-15,16,18|6.4|6|.5
Turn 5 kerb|kerb|262,306|304,318|-5.9,-6.5,-7.2|.45|3.4|1.1
Turn 6 head-on|long|286,350|342,358|16.2,17,12,10|2.8|4.7|1|far:130
Turn 7 crane|crane|326,402|358,386|-9,-12,-15,-18|7|6.5|.35
Turn 8 head-on|long|372,424|424,438|-9,-12,-15.6|2|4.6|1
Turn 9 tower|tower|400,480|424,452|12,14,-16|6|6|.5
Turn 9 kerb|kerb|430,464|462,474|5.9,6.5,7.2|.42|3.4|1.1
Turn 10 long lens|long|440,504|500,516|9,12,15.6|2|4.6|1
Turn 10 tower|tower|474,566|504,540|-12,-15,16|6.2|6|.5
South straight|fence|508,592|560,592|-8,-10,8,10|1.7|4.4|1
Turn 11 head-on|long|535,652|652,670|16.2,17,12|3|4.7|1|far:150
Turn 11 crane|crane|625,706|654,692|-10,-13,-16|7|6.5|.35
Turn 11 kerb|kerb|640,690|686,700|-5.9,-6.5,-7.2|.42|3.4|1.1
Club straight|fence|684,764|730,766|8,10,-8,-10|1.6|4.4|1
Turn 12 head-on|long|686,776|774,790|-16.2,-17,-12|2.8|4.7|1|far:130
Turn 12 tower|tower|744,836|782,812|13,16,-16|6|6|.5
Turn 14 long lens|long|786,846|848,868|-9,-12,9,12|2|4.6|1
Turn 14 kerb|kerb|800,848|848,858|5.9,6.5,7.2|.42|3.4|1.1
Turn 15 kerb|kerb|838,882|882,892|-5.9,-6.5,-7.2|.42|3.4|1.1
Turn 16 kerb|kerb|866,912|911,921|5.9,6.5,7.2|.42|3.4|1.1
Esses head-on|long|836,938|934,956|9,12,15.6|2.6|4.8|1|far:130
Esses crane|crane|820,925|868,900|-12,-15,12,15|7|6.5|.35
Turn 18 tower|tower|912,1012|952,984|-12,-15,16|6.4|6|.5
Turn 19 exit|fence|972,1052|1022,1056|-8,-10,8,10|1.6|4.4|1
Turn 20 head-on|long|1010,1112|1110,1124|-16.2,-17,-12,-10|2.8|4.7|1|far:140
Turn 20 crane|crane|1084,1166|1118,1146|9,12,15|7|6.5|.35
Turn 21 kerb|kerb|1108,1150|1148,1160|5.9,6.5,7.2|.42|3.4|1.1
Turn 22 long lens|long|1136,1206|1206,1240|-8,-11,8,11|2|4.6|1
Turn 23 head-on|long|1176,1262|1252,1270|16.2,17,12|3|4.7|1|far:140
Turn 23 tower|tower|1228,1322|1270,1302|-12,-15,16|6|6|.5
Turn 23 kerb|kerb|1258,1308|1306,1318|-5.9,-6.5,-7.2|.42|3.4|1.1
""".strip().split('\n')
def row(l):
    f=l.split('|');e=''.join(','+x for x in f[8:])
    return " {name:'%s',type:'%s',win:[%s],at:[%s],d:[%s],h:%s,view:%s,shake:%s%s},"%(*f[:8],e)
s=s[:a]+"const PLAN=[ // 1,379 m lap, corner numbers as on the boards at the track\n"+'\n'.join(map(row,D))+"\n];\n"+s[b:]
s=s.replace("T.at(s,T.E)","T.at(s,LE)");r("T.at(s2+cl(v*.62,5,17),T.E)","T.at(s2+cl(v*.62,5,17),LE)")
r("this.V=T.speed(1.7)","this.V=limit(1.72)")
r("export class Director{","""// speed a kart can carry round the lap: cornering grip g, then braking and pulling away
const limit=g=>{const N=T.N,V=new Float64Array(N),a=11,ds=T.ds;for(let i=0;i<N;i++)V[i]=Math.min(33,Math.sqrt(g*9.81/Math.max(1e-4,Math.abs(LK[i]))));for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[T.m(i+1)]**2+2*a*ds));for(let r=0;r<2;r++)for(let i=0;i<N;i++){const v=V[i];V[T.m(i+1)]=Math.min(V[T.m(i+1)],Math.sqrt(v*v+2*Math.max(.3,6.5*(1-v/34))*ds))}return V};
export class Director{""")
r("const g=T.pos(1.2,0,{});this.gan=[g.x-.75,g.x+.5,g.y+4.05,g.y+5.8,g.z-7,g.z+7];for(const s of[-6.6,6.6])mark(g.x,g.z+s);",
"this.gans=(W.spans||[{s:1.2,w:7.5,y0:4.05,y1:5.8}]).map(q=>{const g=T.pos(q.s,0,{}),o={x:g.x,z:g.z,tx:Math.sin(g.h),tz:Math.cos(g.h),w:q.w,y0:g.y+q.y0,y1:g.y+q.y1};for(const s of[-1,1])mark(g.x+o.tz*s*(q.w-.3),g.z-o.tx*s*(q.w-.3));return o}); // the gantry and the arches over the track")
a=s.index("    const g=this.gan;if(g){");b=s.index("    const n=Math.ceil(D/.75)")
s=s[:a]+"    for(const g of this.gans){const q=dx*g.tx+dz*g.tz;if(Math.abs(q)<1e-6)continue;const u=((g.x-ax)*g.tx+(g.z-az)*g.tz)/q;if(u>0&&u<1){const y=ay+dy*u,e=(ax+dx*u-g.x)*g.tz-(az+dz*u-g.z)*g.tx;if(y>g.y0&&y<g.y1&&Math.abs(e)<g.w)return false}}\n"+s[b:]
r("    box(-41,-31,-83,-77,6.2);\n","")
open(p,'w').write(s)
