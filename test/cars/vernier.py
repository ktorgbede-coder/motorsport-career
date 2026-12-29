# the three layouts drawn for Lac Vernier (National and Regional): python3 vernier.py <outdir>. h: height in metres at every corner point
import math,sys,re
from PIL import Image,ImageDraw,ImageFont
src=open('/home/user/game/test/cars/layouts.py').read();ns={};exec(src[src.index('def path'):src.index("F='")],{'math':math},ns);path=ns['path']
L={
'cross':dict(name='The crossing',insp='A figure of eight: the road climbs over itself on a viaduct',rot=180,w=12,marks=[('Fast right off the shore road',860,-20),('Uphill, under the viaduct',620,420),('Long climb through the vineyards',-800,700),('The church, 52 metres up',420,1040),('Downhill, over the viaduct',-700,330),('Last corner at the lake',-1000,40)],
 pts=[(470,-62,110,2),(660,150,90,6),(400,310,70,12),(-330,570,120,26),(-370,860,110,38),(-60,990,60,48),(230,930,34,54),(130,560,80,40),(-300,330,60,24),(-420,120,45,12),(-660,110,55,6),(-690,-62,50,2)]),
'steps':dict(name='The terraces',insp='Stacked hairpins up the vineyard wall, then flat out down to the lake',rot=180,w=11.5,marks=[('Shore road, flat out',330,-130),('Into the climb',960,60),('Stacked hairpins, 62 metres up',-90,390),('The chapel at the top',760,770),('The plunge: 1 km flat out',-420,760),('Hard braking at the water',-1010,440)],
 pts=[(600,-62,60,2),(645,100,22,8),(170,180,17,18),(600,320,17,30),(210,430,17,42),(570,555,18,53),(480,740,40,62),(280,790,90,64),(-250,660,260,40),(-700,450,34,10),(-620,230,60,8),(-740,90,40,5),(-640,-62,36,2)]),
'head':dict(name='The headland',insp='Down a narrow neck of land, once round the castle in the lake, and back',rot=0,w=12,marks=[('Hard right onto the neck',810,-50),('Flat out over the neck',900,330),('Round the castle: endless right',1190,900),('Back over the neck',110,560),('The village, tight and slow',-250,450),('Up to the station and down',-930,210)],
 pts=[(530,-62,34,2),(600,480,300,3),(850,640,150,8),(860,960,160,16),(560,1120,170,20),(290,960,160,14),(350,640,120,5),(390,170,28,6),(150,110,26,14),(90,330,24,22),(-150,300,28,30),(-230,90,30,34),(-440,130,34,24),(-560,270,30,14),(-690,110,45,5),(-620,-62,36,2)]),
}
def font(z,b=True):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),z)
def smooth(P,S,tot,keys):
    keys=sorted(keys);n=len(keys);out=[]
    for s in S:
        for i in range(n):
            a=keys[i];b=keys[(i+1)%n];a0=a[0];b0=b[0]+(tot if i==n-1 else 0);x=s+(tot if s<keys[0][0] else 0)
            if a0<=x<=b0:t=(x-a0)/(b0-a0);t=t*t*(3-2*t);out.append(a[1]+(b[1]-a[1])*t);break
    return out
def ramp(t):
    C=[(64,150,190),(92,176,120),(214,206,110),(255,250,240)];t=max(0,min(.999,t))*3;i=int(t);f=t-i;return tuple(round(C[i][k]+(C[i+1][k]-C[i][k])*f) for k in range(3))
if __name__=='__main__':
  for k,t in L.items():
    P,st,bad=path([p[:3] for p in t['pts']]);S=[0]
    for a,b in zip(P,P[1:]+P[:1]):S.append(S[-1]+math.dist(a,b))
    tot=S.pop();N=len(P);near=(9e9,)
    for i in range(0,N,2):
        for j in range(i+2,N,2):
            d=min(S[j]-S[i],tot-S[j]+S[i])
            if d>220:near=min(near,(math.dist(P[i],P[j]),P[i]))
    keys=[(S[min(range(N),key=lambda i:math.dist(P[i],p[:2]))],p[3]) for p in t['pts']];H=smooth(P,S,tot,keys);g=max(abs(H[(i+4)%N]-H[i])/math.dist(P[i],P[(i+4)%N]) for i in range(N))
    box=[p for p in P if -260<p[0]<260 and -260<p[1]<-70];hi,lo=max(H),min(H)
    print(k,round(tot),'straight',[round(s) for s in st],'near',near,'bad',bad,'steep %.3f'%g,'in paddock',len(box))
    WW,HH=1600,1100;A=math.radians(t['rot']);RT=lambda x,y:(x*math.cos(A)-y*math.sin(A),x*math.sin(A)+y*math.cos(A));Q=[RT(*p) for p in P]
    im=Image.new('RGB',(WW,HH),'#16262f');d=ImageDraw.Draw(im);xs=[p[0] for p in Q];ys=[p[1] for p in Q];sc=min(1250/(max(xs)-min(xs)),620/(max(ys)-min(ys)));cx=(max(xs)+min(xs))/2;cy=(max(ys)+min(ys))/2
    T=lambda x,y:(lambda q:(WW/2+(q[0]-cx)*sc,500+(q[1]-cy)*sc))(RT(x,y));q=[T(*p) for p in P]
    for i in range(N):d.line([q[i],q[(i+1)%N]],fill='#0a1318',width=25);d.ellipse((q[i][0]-12,q[i][1]-12,q[i][0]+12,q[i][1]+12),fill='#0a1318')
    for i in range(N):
        c=ramp((H[i]-lo)/(hi-lo));d.line([q[i],q[(i+1)%N]],fill=c,width=15);d.ellipse((q[i][0]-7,q[i][1]-7,q[i][0]+7,q[i][1]+7),fill=c)
    d.line([T(-10,-95),T(-10,-29)],fill='#ff3348',width=8);d.polygon([T(30,-128),T(30,-88),T(90,-108)],fill='#ff3348')
    for m in t['marks']:
        x,y=T(m[1],m[2]);f=font(25);w=d.textlength(m[0],font=f);d.text((min(max(24,x-w/2),WW-w-24),y-14),m[0],fill='#f3fbff',font=f,stroke_width=4,stroke_fill='#0c171d')
    d.text((44,26),t['name'],fill='#fff',font=font(46));d.text((44,86),t['insp'],fill='#a9cfe0',font=font(27,False))
    y0=1010;h=120;pt=[(60+S[i]/tot*1480,y0-(H[i]-lo)/(hi-lo)*h) for i in range(N)]+[(1540,y0-(H[0]-lo)/(hi-lo)*h)]
    for i in range(N):d.polygon([pt[i],pt[i+1],(pt[i+1][0],y0+8),(pt[i][0],y0+8)],fill=ramp((H[i]-lo)/(hi-lo)))
    d.text((60,y0+22),f"One lap: {tot/1000:.2f} km, {hi-lo:.0f} m from lowest to highest, longest straight {max(st)/1000:.2f} km, {t['w']} m wide, clockwise",fill='#d9e8ee',font=font(24,False))
    im.save(f'{sys.argv[1]}/{k}.png')
  # beside every circuit there is
  tr=open('/home/user/game/car18/js/tracks.js').read();O=[]
  for m in re.finditer(r"cls:'car'",tr):
    a=tr.index('points:',m.start());nm=re.findall(r"id:'(\w+)'",tr[:m.start()])[-1];O.append((nm,[tuple(x) for x in eval(tr[a+7:tr.index(']]',a)+2])]))
  O+=[('* '+k,[p[:3] for p in t['pts']]) for k,t in L.items()];im=Image.new('RGB',(1600,900),'#eee');d=ImageDraw.Draw(im)
  for n,(nm,p) in enumerate(O):
    P=path(p)[0];sc=.13;xs=[a[0] for a in P];ys=[a[1] for a in P];x=n%5*320+160;y=n//5*300+160;q=[(x+(a-(max(xs)+min(xs))/2)*sc,y+(b-(max(ys)+min(ys))/2)*sc) for a,b in P];d.line(q+q[:1],fill='#b22' if nm[0]=='*' else '#223',width=4);d.text((x-140,y-140),nm,fill='#000',font=font(20))
  im.save(sys.argv[1]+'/all.png')
