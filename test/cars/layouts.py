# draws candidate layouts for the first car circuit: corner points [x,z,radius] like js/tracks.js; prints length, corners, longest straight, closest distance of two pieces of road
import math,sys,json
from PIL import Image,ImageDraw,ImageFont
L={
'auerwald':dict(name='Auerwald',tag='The forest: long straights between old trees, three chicanes, a never-ending last bend',w=12,climb=14,
 pts=[(420,-62,34),(455,-10,30),(560,20,60),(860,60,260),(1010,330,130),(860,430,60),(640,350,46),(610,430,46),(420,480,160),(150,330,55),(60,390,40),(-120,360,90),(-420,520,80),(-640,470,110),(-700,-62,150)]),
'serra':dict(name='Serra Alta',tag='The mountain: 74 metres up one side, blind bends along the ridge, then a plunge through seven linked bends',w=11,climb=74,
 pts=[(330,-62,28),(300,260,120),(420,480,45),(330,640,40),(400,820,55),(270,930,40),(120,860,50),(20,960,45),(-110,900,36),(-60,760,34),(-160,690,32),(-90,590,32),(-190,510,32),(-110,420,34),(-230,330,60),(-330,-62,24)]),
'kingsmere':dict(name='Kingsmere',tag='The airfield: three old runways joined by huge open bends, 15 metres wide, room to race side by side all lap',w=15,climb=4,
 pts=[(560,-62,75),(640,60,70),(520,170,100),(-250,300,48),(-230,390,40),(330,560,90),(420,760,85),(250,800,70),(-330,470,210),(-640,360,150),(-690,130,60),(-560,60,55),(-620,-62,42)]),
'vernier':dict(name='Lac Vernier',tag='The lake shore: 23 corners, stacked hairpins on the slope above the water, narrow and slow like a town course',w=10,climb=36,
 pts=[(300,-62,30),(320,40,34),(430,70,36),(440,190,24),(340,200,24),(330,310,30),(470,340,30),(470,470,20),(120,430,18),(110,360,18),(230,330,24),(220,230,30),(20,210,20),(10,280,18),(20,480,40),(-90,540,26),(-160,430,40),(-140,170,18),(-220,170,18),(-250,420,28),(-370,410,40),(-330,140,60),(-400,-62,40)]),
}
def path(p):
    n=len(p);arc=[];bad=[]
    for i in range(n):
        a,b,c=p[i-1],p[i],p[(i+1)%n];u=(b[0]-a[0],b[1]-a[1]);v=(c[0]-b[0],c[1]-b[1]);lu=math.hypot(*u);lv=math.hypot(*v);u=(u[0]/lu,u[1]/lu);v=(v[0]/lv,v[1]/lv)
        cr=u[0]*v[1]-u[1]*v[0];th=math.atan2(cr,u[0]*v[0]+u[1]*v[1]);t=b[2]*math.tan(abs(th)/2);arc.append((b,u,v,th,t,lu))
    P=[];st=[]
    for i,(b,u,v,th,t,lu) in enumerate(arc):
        prev=arc[i-1];s=lu-t-prev[4];st.append(s)
        if s<0:bad.append((i,round(s)))
        r=b[2];sg=1 if th>0 else -1;e=(b[0]-u[0]*t,b[1]-u[1]*t);c=(e[0]-u[1]*r*sg,e[1]+u[0]*r*sg);k=max(2,int(abs(th)*r/6));a0=math.atan2(e[1]-c[1],e[0]-c[0])
        q=(prev[0][0]+prev[2][0]*prev[4],prev[0][1]+prev[2][1]*prev[4]);m=max(1,int(s/6))
        P+=[(q[0]+(e[0]-q[0])*j/m,q[1]+(e[1]-q[1])*j/m) for j in range(m)]
        P+=[(c[0]+r*math.cos(a0+th*j/k),c[1]+r*math.sin(a0+th*j/k)) for j in range(k)]
    return P,st,bad
F='/home/user/game/site/lib/';import glob
def font(z,b=True):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if b else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        return ImageFont.truetype(f,z)
W=Image.new('RGB',(2000,1500),'#eceeed');D=ImageDraw.Draw(W)
for n,(k,t) in enumerate(L.items()):
    P,st,bad=path(t['pts']);S=[0]
    for a,b in zip(P,P[1:]+P[:1]):S.append(S[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    N=len(P);tot=S[-1];near=9e9;at=None
    for i in range(0,N,2):
        for j in range(i+2,N,2):
            d=min(S[j]-S[i],tot-S[j]+S[i])
            if d>160:
                q=math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])
                if q<near:near=q;at=P[i]
    turn=sum(1 for i in range(len(t['pts'])));xs=[p[0] for p in P];ys=[p[1] for p in P]
    print(k,'length',round(tot),'corners',turn,'longest straight',round(max(st)),'closest',round(near),at,'bad',bad,'size',round(max(xs)-min(xs)),round(max(ys)-min(ys)))
    ox,oy=n%2*1000,n//2*750;sc=min(860/(max(xs)-min(xs)),470/(max(ys)-min(ys)),.75);cx=(max(xs)+min(xs))/2;cy=(max(ys)+min(ys))/2;q=[(ox+500+(x-cx)*sc,oy+430+(y-cy)*sc) for x,y in P]
    D.line(q+q[:2],fill='#262b31',width=max(9,int(t['w']*sc*1.4)),joint='curve');D.line(q+q[:2],fill='#f7f8f7',width=2)
    s0=(ox+500+(-10-cx)*sc,oy+430+(-62-cy)*sc);D.line([(s0[0],s0[1]-16),(s0[0],s0[1]+16)],fill='#d3122a',width=6)
    D.text((ox+40,oy+26),t['name'],fill='#171b20',font=font(38));w=t['tag'].split();line='';y=oy+78
    for x in w:
        if len(line+x)>74:D.text((ox+40,y),line,fill='#59616a',font=font(21,False));line='';y+=28
        line+=x+' '
    D.text((ox+40,y),line,fill='#59616a',font=font(21,False));D.text((ox+40,oy+700),f"{tot/1000:.2f} km, {turn} corners, longest straight {max(st):.0f} m, climbs {t['climb']} m, {t['w']} m wide",fill='#171b20',font=font(22))
D.line([(1000,20),(1000,1480)],fill='#c5c9c9',width=2);D.line([(20,750),(1980,750)],fill='#c5c9c9',width=2);W.save(sys.argv[1])
