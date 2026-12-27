# the three layouts drawn for Qasr Marin (GP Challenger, later Grand Prix): python3 qasr.py <outdir>
import math,sys,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter
src=open('/home/user/game/test/cars/layouts.py').read();ns={};exec(src[src.index('def path'):src.index("F='")],{'math':math},ns);path=ns['path']
L={
'sweeps':dict(name='The three sisters',n=16,w=14,climb=9,marks=[('Three right-handers in a row, each one faster',-60,600),('Hard braking',640,-130)],
 pts=[(640,-62,48),(700,70,110),(1010,150,150),(1030,420,140),(800,560,110),(640,400,55),(470,400,60),(420,640,75),(200,790,230),(-180,800,250),(-520,600,230),(-590,330,180),(-400,190,50),(-500,80,40),(-640,90,46),(-720,-62,40)]),
'fort':dict(name='The fort on the hill',n=17,w=14,climb=26,marks=[('Once round the old fort, 26 m up',860,650),('Hairpin',660,-130),('Hairpin',1010,330)],
 pts=[(690,-62,20),(450,62,38),(930,300,17),(720,350,140),(445,350,36),(545,560,92),(455,730,92),(265,730,92),(175,560,92),(270,390,48),(20,400,90),(-150,560,70),(-420,500,80),(-420,250,60),(-640,250,60),(-690,-62,48)]),
'wind':dict(name='The long straights',n=12,w=15,climb=5,marks=[('1.2 km flat out into the hairpin',60,610),('Hard braking',760,-130)],
 pts=[(760,-62,34),(740,90,60),(900,250,80),(1000,540,60),(860,560,40),(-420,560,17),(-330,440,40),(300,420,75),(330,240,60),(-60,230,90),(-330,300,90),(-720,210,60),(-760,-62,52)]),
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
    WW,HH=1600,1000;R=random.Random(4);im=Image.new('RGB',(WW,HH),'#2b2118');d=ImageDraw.Draw(im)
    for _ in range(900):
        x,y=R.random()*WW,R.random()*HH;l=60+R.random()*260;d.line([(x+l*i/9,y+7*math.sin(i*.7+x)) for i in range(10)],fill=R.choice(['#33281d','#251c14','#3a2d20']),width=R.choice([2,3,5]))
    im=im.filter(ImageFilter.GaussianBlur(3));xs=[p[0] for p in P];ys=[p[1] for p in P];sc=min(1400/(max(xs)-min(xs)),680/(max(ys)-min(ys)));cx=(max(xs)+min(xs))/2;cy=(max(ys)+min(ys))/2
    T=lambda x,y:(WW/2+(x-cx)*sc,HH/2+20+(y-cy)*sc);q=[T(*p) for p in P]
    g=Image.new('RGB',(WW,HH));gd=ImageDraw.Draw(g);gd.line(q+q[:2],fill='#d9a45c',width=70,joint='curve');g=g.filter(ImageFilter.GaussianBlur(26));from PIL import ImageChops;im=ImageChops.add(im,g.point(lambda v:int(v*.62)));d=ImageDraw.Draw(im)
    d.line(q+q[:2],fill='#e9ddc4',width=19,joint='curve');d.line(q+q[:2],fill='#2a2d31',width=14,joint='curve')
    acc=0
    for a,b in zip(P,P[1:]):
        acc+=math.dist(a,b)
        if acc>90:
            acc=0;h=math.dist(a,b) or 1;x,y=T(a[0]-(b[1]-a[1])/h*-26,a[1]+(b[0]-a[0])/h*-26);d.ellipse((x-3,y-3,x+3,y+3),fill='#fff6df')
    x,y=T(-10,-62);d.line([(x,y-18),(x,y+18)],fill='#ff3348',width=7);d.polygon([(x+16,y-34),(x+46,y-26),(x+16,y-18)],fill='#ff3348')
    if k=='fort':
        x,y=T(360,590);d.rectangle((x-30,y-24,x+30,y+24),fill='#b98a55',outline='#f0cf9b',width=4)
        for a in(-30,30):
            for b in(-24,24):d.ellipse((x+a-9,y+b-9,x+a+9,y+b+9),fill='#d9ab72')
    for m,mx,my in t['marks']:
        x,y=T(mx,my);f=font(25);w=d.textlength(m,font=f);d.text((min(max(24,x-w/2),WW-w-24),y-14),m,fill='#fff3dc',font=f,stroke_width=4,stroke_fill='#241a12')
    d.text((44,30),t['name'],fill='#ffffff',font=font(46));d.text((44,HH-64),f"{tot/1000:.2f} km, {len(t['pts'])} corners, longest straight {max(st)/1000:.2f} km, climbs {t['climb']} m, {t['w']} m wide",fill='#f4e6cd',font=font(27,False))
    im.save(f'{sys.argv[1]}/{k}.png')
