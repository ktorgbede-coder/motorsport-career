# the three layouts drawn for Montefiore (National and Regional): python3 montefiore.py <outdir>. h: height in metres at every corner point
import math,sys,re
from PIL import Image,ImageDraw,ImageFont
src=open('/home/user/game/test/cars/layouts.py').read();ns={};exec(src[src.index('def path'):src.index("F='")],{'math':math},ns);path=ns['path']
L={
'pit':dict(name='The quarry',insp='Down between marble walls to the quarry floor, round a hairpin, and back up',rot=0,w=12,marks=[('Along the rim, flat out',250,-130),('Marble cutting, downhill',930,330),('Quarry floor, 46 metres below',100,850),('Hairpin at the crane',440,240),('Climb back to the rim',-250,130)],
 pts=[(500,-62,70,46),(670,110,110,40),(640,560,90,24),(460,710,60,14),(40,770,160,6),(-330,690,80,2),(-300,470,60,0),(-20,415,120,2),(270,450,30,6),(330,325,30,10),(170,235,60,18),(-260,250,50,28),(-420,150,36,36),(-560,190,40,40),(-690,70,60,44),(-640,-62,34,46)]),
'elbow':dict(name='The elbow',insp='Two long straights at a right angle, a race of slipstream and late braking',rot=180,w=13,marks=[('First arm, 1.1 kilometres',0,-130),('Round the elbow, fast',800,10),('Second arm, downhill',1060,560),('Tight turn at the village gate',250,1090),('Esses back up through the olive trees',60,560)],
 pts=[(560,-62,190,30),(760,170,190,26),(790,1000,40,2),(690,1130,34,0),(560,1060,30,2),(590,800,70,8),(490,640,60,14),(570,460,60,22),(440,300,50,28),(330,170,40,32),(-120,150,200,36),(-330,220,60,40),(-560,170,60,38),(-690,60,50,34),(-640,-62,30,30)]),
'flower':dict(name='The flower',insp='Three long round corners like petals, with a quick flick between them',rot=0,w=12.5,marks=[('First petal, one endless right',930,60),('Flick left',400,250),('Second petal, downhill',760,820),('Flick left',-170,280),('Third petal, uphill',-800,560)],
 pts=[(560,-62,130,20),(830,-10,170,24),(870,280,170,16),(610,390,120,10),(410,330,40,10),(320,470,50,8),(480,680,150,2),(310,910,170,0),(-40,880,170,6),(-130,640,120,14),(-40,460,45,20),(-200,360,45,24),(-390,510,140,30),(-680,440,150,38),(-720,130,140,36),(-560,-62,80,24)]),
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
  tr=open('/home/user/game/car19/js/tracks.js').read();O=[]
  for m in re.finditer(r"cls:'car'",tr):
    a=tr.index('points:',m.start());nm=re.findall(r"id:'(\w+)'",tr[:m.start()])[-1];O.append((nm,[tuple(x) for x in eval(tr[a+7:tr.index(']]',a)+2])]))
  O+=[('* '+k,[p[:3] for p in t['pts']]) for k,t in L.items()];im=Image.new('RGB',(1600,900),'#eee');d=ImageDraw.Draw(im)
  for n,(nm,p) in enumerate(O):
    P=path(p)[0];sc=.13;xs=[a[0] for a in P];ys=[a[1] for a in P];x=n%5*320+160;y=n//5*300+160;q=[(x+(a-(max(xs)+min(xs))/2)*sc,y+(b-(max(ys)+min(ys))/2)*sc) for a,b in P];d.line(q+q[:1],fill='#b22' if nm[0]=='*' else '#223',width=4);d.text((x-140,y-140),nm,fill='#000',font=font(20))
  im.save(sys.argv[1]+'/all.png')
