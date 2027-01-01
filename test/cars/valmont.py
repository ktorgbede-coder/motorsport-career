# three layouts for Valmont Park (GP Challenger and Grand Prix): python3 valmont.py <outdir>. h: height in metres at every corner point
import math,sys,re
from PIL import Image,ImageDraw,ImageFont,ImageFilter
G={};exec(open('/home/user/game/test/cars/dunmarrow2.py').read().split("if __name__")[0],G);path,font,smooth=G['path'],G['font'],G['smooth']
Z=lambda f,P:[(x*f,(y+62)*f-62,r*(f+.04),h) for x,y,r,h in P]
L={
'canal':dict(name='The long water',insp='Two avenues beside the palace canal: two flat-out straights, heavy braking, and cars in each other\'s tow',dir='clockwise',rot=0,w=14,sea='#4f6b3c',land='#7f9a55',edge='#64814a',isle=0,water=[(-880,52),(560,52),(560,118),(-880,118)],pool=(1010,110,120),
 marks=[('1.7 km flat out, past the palace',-60,-250),('Round the basin',1130,-175),('Hedge chicane',260,300),('Tight turn at the orangery',-960,-190)],
 pts=[(700,-62,30,6),(735,-130,30,6),(1010,-170,190,7),(1290,110,200,4),(1060,390,190,2),(790,220,110,3),(420,200,300,4),(330,255,34,4),(250,255,34,4),(170,200,40,5),(-560,205,600,8),(-1130,225,40,11),(-1160,80,45,12),(-1040,40,45,12),(-1010,-62,45,11)]),
'avenues':dict(name='The three avenues',insp='An old royal hunting forest: three straight avenues meet at a stone obelisk, each ends in a different hairpin',dir='clockwise',rot=0,w=14,sea='#3f5f34',land='#6f8f4c',edge='#4f7040',isle=150,
 marks=[('Avenue of oaks',-380,20),('Obelisk',600,10),('Up to the pavilion',640,-500),('Down to the mill',660,560)],
 pts=[(430,-62,170,10),(790,-620,26,42),(880,-650,26,43),(960,-570,40,42),(770,-60,170,14),(780,90,170,10),(1050,500,120,-6),(1050,730,55,-14),(900,800,55,-15),(770,690,45,-12),(450,140,150,6),(-180,130,300,10),(-620,230,90,15),(-860,160,45,16),(-850,20,70,14),(-700,-62,110,12)]),
'river':dict(name='The river bends',insp='The road follows a slow river through the park: long fast bends that flow into each other, little braking',dir='clockwise',rot=0,w=14,sea='#4a6a3e',land='#86a05a',edge='#66844a',isle=0,river=[(-1120,1000),(-820,560),(-720,160),(-430,64),(400,64),(560,330),(800,480),(1010,330),(1130,-100),(1160,-700)],
 marks=[('Long fast left',820,230),('Boathouse hairpin',820,-400),('Flat out round the meadow',1000,690),('Willow esses',-120,310),('Stone bridge',-800,900)],
 pts=[(380,-62,190,8),(610,260,190,4),(840,350,150,4),(1000,60,260,10),(1030,-420,60,22),(1130,-480,45,23),(1230,-400,70,22),(1230,280,330,8),(960,620,260,2),(470,520,260,3),(300,190,110,6),(90,230,90,7),(-90,160,90,8),(-430,200,160,8),(-590,420,210,5),(-700,760,60,-4),(-830,790,50,-5),(-930,700,90,-4),(-850,160,260,4),(-560,-62,200,8)]),
}
def scale(t,f):
  z=lambda x,y:(x*f,(y+62)*f-62)
  t['pts']=Z(f,t['pts']);t['marks']=[(n,*z(x,y)) for n,x,y in t['marks']]
  if 'river' in t:t['river']=[z(*p) for p in t['river']]
scale(L['river'],.82);scale(L['avenues'],.93)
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
    for p in t.get('river',[])and[t['river']]:
        R2=path([(x,y,120) for x,y in p])[0] if 0 else p
        
        for _ in range(4):p=[p[0]]+[q for a,b in zip(p,p[1:]) for q in((a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75))]+[p[-1]]
        d.line([T(*v) for v in p],fill='#4d8fa3',width=int(44*sc),joint='curve')
    if 'water' in t:d.polygon([T(*p) for p in t['water']],fill='#4d8fa3')
    if 'pool' in t:x,y=T(*t['pool'][:2]);r=t['pool'][2]*sc;d.ellipse((x-r,y-r,x+r,y+r),fill='#4d8fa3')
    d.polygon([T(*p) for p in((-380,-80),(380,-80),(330,-190),(-330,-190))],fill='#c9c3b4')
    for w,c in((22,'#f4efe2'),(13,'#272c31')):
        for i in range(N):d.line([q[i],q[(i+1)%N]],fill=c,width=w);d.ellipse((q[i][0]-w/2+1,q[i][1]-w/2+1,q[i][0]+w/2-1,q[i][1]+w/2-1),fill=c)
    d.line([T(-10,-82),T(-10,-42)],fill='#e3182d',width=8);d.polygon([T(20,-128),T(20,-92),T(75,-110)],fill='#e3182d')
    def lab(n,x,y,c,z):
        x,y=T(x,y);f=font(z);w=d.textlength(n,font=f);d.text((min(max(24,x-w/2),W-w-24),y-14),n,fill=c,font=f,stroke_width=4,stroke_fill='#1c1a18')
    for m in t['marks']:lab(*m,'#fff',25)
    d.rectangle((0,0,W,136),fill='#1c1f22');d.rectangle((0,938,W,Hh),fill='#1c1f22');d.text((44,20),t['name'],fill='#fff',font=font(46));d.text((44,86),t['insp'],fill='#f4f1e8',font=font(27,False));d.text((44,955),f"One lap: {tot/1000:.2f} km, longest straight {max(st)/1000:.2f} km, {max(H)-min(H):.0f} m of height, {t['w']} m wide, {t['dir']}",fill='#f4f1e8',font=font(24,False))
    im.save(f'{sys.argv[1]}/{k}.png')
