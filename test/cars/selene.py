# the three circuits drawn to replace Port Selene (every car series from National up): python3 selene.py <outdir>. h: height in metres at every corner point
import math,sys,re
from PIL import Image,ImageDraw,ImageFont,ImageFilter
G={};exec(open('/home/user/game/test/cars/dunmarrow2.py').read().split("if __name__")[0],G);path,font,smooth=G['path'],G['font'],G['smooth']
Z=lambda f,P:[(x*f,(y+62)*f-62,r*(f+.04),h) for x,y,r,h in P]
L={
'ceniza':dict(name='Isla Ceniza',insp='A volcanic island: black lava, white houses, and a lap that climbs up and runs round the crater',dir='clockwise',rot=12,w=13,sea='#1f6f8f',land='#3b3836',edge='#6a5146',isle=330,
 marks=[('Up the lava ridge',560,-60),('Round the crater, 58 m up',1010,-430),('Steep back down',560,210),('Through the white village',-160,530),('Hairpin',-720,380)],crater=(1020,80,150),
 pts=Z(.87,[(330,-62,60,4),(400,45,70,8),(840,45,90,40),(900,-200,110,50),(1130,-340,200,58),(1390,-250,170,62),(1500,60,190,58),(1400,400,150,52),(1080,470,120,48),(960,250,50,42),(860,112,60,38),(400,112,40,12),(360,330,30,8),(190,500,60,5),(-20,350,40,10),(-130,350,40,10),(-210,520,60,6),(-520,560,60,4),(-760,420,24,4),(-700,290,24,4),(-620,110,80,4),(-700,-62,40,4)])),
'mirador':dict(name='El Mirador',insp='High on a plateau in Mexico: a 1.2 km straight and a corner inside a full stadium',dir='clockwise',rot=-20,w=14,sea='#7f8a52',land='#a8a06a',edge='#96945c',isle=0,
 marks=[('1.2 km flat out, then the brakes',380,30),('The stadium',60,990),('Esses past the old aqueduct',300,420),('Hairpin under the volcano view',-1040,-280)],stadium=(85,860,150),
 pts=[(620,-62,34,4),(600,95,50,4),(330,120,150,6),(40,215,60,10),(95,480,220,7),(215,800,90,5),(60,930,90,5),(-90,760,160,5),(-120,560,26,6),(-190,540,26,6),(-250,330,70,12),(-620,130,200,14),(-960,80,120,6),(-1080,-170,26,4),(-985,-215,26,4),(-640,-62,140,4)]),
'coolara':dict(name='Coolara Ridge',insp='Australian bush: fast along the ridge, then nine corners down through gum trees and a creek',dir='clockwise',rot=62,w=13,sea='#a3583a',land='#8d8f4f',edge='#a06a42',isle=0,
 marks=[('Along the ridge, flat out',1010,90),('Hairpin',900,1010),('Nine corners through the gum trees',330,330),('Creek crossing',-220,360),('Climb back to the ridge',-760,620)],
 pts=Z(.87,[(500,-62,420,36),(860,120,420,42),(1040,470,420,40),(1000,850,420,34),(860,1060,24,30),(760,1010,24,29),(830,760,60,25),(690,640,50,22),(700,440,40,19),(500,350,36,16),(440,190,36,14),(230,200,40,11),(170,110,36,9),(-90,120,40,5),(-180,240,50,2),(-420,260,50,0),(-500,430,60,4),(-640,500,50,9),(-610,700,40,13),(-760,800,40,17),(-900,660,120,24),(-820,200,300,33),(-560,-62,160,35)])),
}
if __name__=='__main__':
  for k,t in L.items():
    P,st,bad=path([p[:3] for p in t['pts']]);S=[0]
    for a,b in zip(P,P[1:]+P[:1]):S.append(S[-1]+math.dist(a,b))
    tot=S.pop();N=len(P);near=(9e9,)
    for i in range(0,N,2):
        for j in range(i+2,N,2):
            d=min(S[j]-S[i],tot-S[j]+S[i])
            if d>220:near=min(near,(round(math.dist(P[i],P[j])),[round(v) for v in P[i]]))
    keys=[(S[min(range(N),key=lambda i:math.dist(P[i],p[:2]))],p[3]) for p in t['pts']];H=smooth(P,S,tot,keys)
    print(k,round(tot),'straight',sorted([round(s) for s in st])[-4:],'near',near,'bad',bad,'in paddock',sum(-260<p[0]<260 and -260<p[1]<-70 for p in P))
    W,Hh=1600,1000;A=math.radians(t['rot']);RT=lambda x,y:(x*math.cos(A)-y*math.sin(A),x*math.sin(A)+y*math.cos(A));Q=[RT(*p) for p in P];xs=[p[0] for p in Q];ys=[p[1] for p in Q];sc=min(1180/(max(xs)-min(xs)),640/(max(ys)-min(ys)));cx=(max(xs)+min(xs))/2;cy=(max(ys)+min(ys))/2
    T=lambda x,y:(lambda q:(W/2+(q[0]-cx)*sc,530+(q[1]-cy)*sc))(RT(x,y));q=[T(*p) for p in P]
    ma=Image.new('L',(W,Hh),0);d=ImageDraw.Draw(ma);R=(t['isle'] or 120)*sc
    for x,y in q:d.ellipse((x-R,y-R,x+R,y+R),fill=255)
    im=Image.new('RGB',(W,Hh),t['sea']);im.paste(t['edge'],mask=ma.filter(ImageFilter.GaussianBlur(26)).point(lambda v:min(255,v*2)));im.paste(t['land'],mask=ma.filter(ImageFilter.GaussianBlur(5)))
    d=ImageDraw.Draw(im)
    if 'crater' in t:
        x,y=T(*t['crater'][:2])
        for f,c in((1,'#5b3b30'),(.74,'#3a2622'),(.45,'#1d1514')):r=t['crater'][2]*sc*f;d.ellipse((x-r,y-r,x+r,y+r),fill=c)
    if 'stadium' in t:
        x,y=T(*t['stadium'][:2]);r=t['stadium'][2]*sc;d.ellipse((x-r,y-r,x+r,y+r),fill='#d8d2c4');r*=.82;d.ellipse((x-r,y-r,x+r,y+r),fill='#8c9a58')
    d.polygon([T(*p) for p in((-380,-80),(380,-80),(330,-190),(-330,-190))],fill='#c9c3b4')
    for w,c in((22,'#f4efe2'),(13,'#272c31')):
        for i in range(N):d.line([q[i],q[(i+1)%N]],fill=c,width=w);d.ellipse((q[i][0]-w/2+1,q[i][1]-w/2+1,q[i][0]+w/2-1,q[i][1]+w/2-1),fill=c)
    d.line([T(-10,-82),T(-10,-42)],fill='#e3182d',width=8);d.polygon([T(20,-128),T(20,-92),T(75,-110)],fill='#e3182d')
    def lab(n,x,y,c,z):
        x,y=T(x,y);f=font(z);w=d.textlength(n,font=f);d.text((min(max(24,x-w/2),W-w-24),y-14),n,fill=c,font=f,stroke_width=4,stroke_fill='#1c1a18')
    for m in t['marks']:lab(*m,'#fff',25)
    d.rectangle((0,0,W,136),fill='#1c1f22');d.rectangle((0,938,W,Hh),fill='#1c1f22');d.text((44,20),t['name'],fill='#fff',font=font(46));d.text((44,86),t['insp'],fill='#f4f1e8',font=font(27,False));d.text((44,955),f"One lap: {tot/1000:.2f} km, longest straight {max(st)/1000:.2f} km, {max(H)-min(H):.0f} m of height, {t['w']} m wide, {t['dir']}",fill='#f4f1e8',font=font(24,False))
    im.save(f'{sys.argv[1]}/{k}.png')
