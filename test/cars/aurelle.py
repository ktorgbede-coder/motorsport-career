# the three layouts drawn for Port Aurelle (GP Challenger and Grand Prix): python3 aurelle.py <outdir>
import math,sys,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter
src=open('/home/user/game/test/cars/layouts.py').read();ns={};exec(src[src.index('def path'):src.index("F='")],{'math':math},ns);path=ns['path']
L={
'hook':dict(name='Round the harbour',rot=118,tun=(880,190,960,500),w=11,climb=32,marks=[('Yacht harbour',60,410,1),('Tunnel under the hotel',1000,480),('Hairpin on the pier',-360,640),('Swimming pool chicane',80,185),('Climb to the square',560,-180)],
 water=[[(-3000,190),(-560,190),(330,190),(480,300),(480,500),(330,590),(-190,590),(-190,3000),(-3000,3000)]],
 pts=[(520,-62,60),(640,-150,60),(830,-120,70),(900,60,60),(860,200,45),(960,380,120),(880,650,130),(600,800,80),(420,730,45),(200,790,60),(-120,760,15),(-120,660,15),(330,665,110),(560,520,60),(560,280,80),(390,130,45),(190,130,14),(170,165,14),(-20,165,14),(-40,130,14),(-420,130,45),(-560,60,30),(-760,90,26),(-760,-62,26)]),
'ribbon':dict(name='The sandbar',rot=-28,w=14,climb=4,marks=[('Open sea',-200,-420,1),('Lagoon',250,420,1),('Flat-out bends, one after another',1160,-250),('Hairpin',1560,130),('Hairpin',-1260,-90)],
 water=[[(-3000,-3000),(3000,-3000),(3000,3000),(-3000,3000)]],land=150,
 pts=[(540,-62,260),(760,-140,260),(980,-60,240),(1180,-150,240),(1400,-80,220),(1640,-150,24),(1700,-30,24),(1430,70,200),(1200,10,220),(980,100,230),(740,30,230),(540,110,260),(200,90,300),(-300,110,300),(-640,80,220),(-820,170,200),(-1010,100,200),(-1200,190,180),(-1380,110,22),(-1350,10,22),(-1150,40,160),(-960,-50,200),(-790,20,150),(-700,-62,110)]),
'key':dict(name='The key',rot=52,w=13,climb=9,marks=[('Round harbour',930,110,1),('1.5 km in one long bend',1330,-120),('Tight corners between the warehouses',-60,330)],
 water=[[(1195, 110), (1192, 151), (1182, 192), (1166, 230), (1144, 266), (1117, 297), (1086, 324), (1050, 346), (1012, 362), (971, 372), (930, 375), (889, 372), (848, 362), (810, 346), (774, 324), (743, 297), (716, 266), (694, 230), (678, 192), (668, 151), (665, 110), (668, 69), (678, 28), (694, -10), (716, -46), (743, -77), (774, -104), (810, -126), (848, -142), (889, -152), (930, -155), (971, -152), (1012, -142), (1050, -126), (1086, -104), (1117, -77), (1144, -46), (1166, -10), (1182, 28), (1192, 69)]],
 pts=[(560,-62,90),(862,-241,300),(1130,-186,300),(1281,42,300),(1226,310,300),(998,461,300),(730,406,300),(560,230,60),(330,130,40),(300,250,22),(170,250,22),(150,120,22),(-60,120,22),(-80,250,22),(-210,250,22),(-230,120,30),(-740,120,24),(-760,-62,30)]),
}
def font(z,b=True):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),z)
for k,t in L.items():
    P,st,bad=path(t['pts']);S=[0]
    for a,b in zip(P,P[1:]+P[:1]):S.append(S[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    N=len(P);tot=S[-1];near=9e9;at=None
    for i in range(0,N,2):
        for j in range(i+2,N,2):
            d=min(S[j]-S[i],tot-S[j]+S[i])
            if d>200:
                q=math.dist(P[i],P[j])
                if q<near:near=q;at=P[i],P[j]
    print(k,round(tot),'corners',len(t['pts']),'straight',[round(s) for s in st],'near',round(near),at,'bad',bad)
    WW,HH=1600,1000;A=math.radians(t['rot']);RT=lambda x,y:(x*math.cos(A)-y*math.sin(A),x*math.sin(A)+y*math.cos(A));P0=P;P=[RT(*p) for p in P]
    im=Image.new('RGB',(WW,HH),'#1f2a2c');d=ImageDraw.Draw(im)
    xs=[p[0] for p in P];ys=[p[1] for p in P];sc=min(1330/(max(xs)-min(xs)),730/(max(ys)-min(ys)));cx=(max(xs)+min(xs))/2;cy=(max(ys)+min(ys))/2
    V=lambda x,y:(WW/2+(x-cx)*sc,HH/2+5+(y-cy)*sc);T=lambda x,y:V(*RT(x,y));q=[V(*p) for p in P]
    for w in t['water']:d.polygon([T(*p) for p in w],fill='#14506b')
    if 'land' in t:[d.ellipse((x-R,y-R,x+R,y+R),fill=c) for R,c in((t['land']*sc/2+7,'#c9b98c'),(t['land']*sc/2,'#29403a')) for x,y in q]
    if 'tun' in t:
        a0,b0=[min(range(len(P0)),key=lambda i:math.dist(P0[i],t['tun'][z:z+2])) for z in(0,2)];[d.ellipse((x-19,y-19,x+19,y+19),fill='#c98a4b') for x,y in q[min(a0,b0):max(a0,b0)]]
    d.line(q+q[:2],fill='#e9ddc4',width=19,joint='curve');d.line(q+q[:2],fill='#2a2d31',width=14,joint='curve')
    (x,y),(x2,y2)=T(-10,-95),T(-10,-29);d.line([(x,y),(x2,y2)],fill='#ff3348',width=8)
    a1,a2,a3=T(30,-120),T(30,-90),T(80,-105);d.polygon([a1,a2,a3],fill='#ff3348')
    for m in t['marks']:
        x,y=T(m[1],m[2]);f=font(25);w=d.textlength(m[0],font=f);d.text((min(max(24,x-w/2),WW-w-24),y-14),m[0],fill='#a9dcf2' if len(m)>3 else '#fff3dc',font=f,stroke_width=4,stroke_fill='#101a1f')
    d.text((44,30),t['name'],fill='#ffffff',font=font(46),stroke_width=4,stroke_fill='#101a1f');d.text((44,HH-54),f"{tot/1000:.2f} km, longest straight {max(st)/1000:.2f} km, climbs {t['climb']} m, {t['w']} m wide",fill='#f4e6cd',font=font(27,False),stroke_width=3,stroke_fill='#101a1f')
    im.save(f'{sys.argv[1]}/{k}.png')
