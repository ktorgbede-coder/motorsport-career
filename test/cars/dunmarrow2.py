# the three layouts drawn for Dunmarrow (National and Regional): python3 dunmarrow.py <outdir>. h: height in metres at every corner point
import math,sys,re
from PIL import Image,ImageDraw,ImageFont
src=open('/home/user/game/test/cars/layouts.py').read();ns={};exec(src[src.index('def path'):src.index("F='")],{'math':math},ns);path=ns['path']
L={
'sweepers':dict(name='The cliff sweepers',insp='Inspired by Phillip Island: long fast curves above the sea and only two slow corners',dir='counter-clockwise',rot=-14,w=13,marks=[('Flat out over the edge',560,60),('Round the bay',1130,-190),('Hairpin',490,-275),('Over the blind crest',-120,-850),('Downhill hairpin',-330,-270)],
 pts=[(420,-62,300,14),(760,50,160,8),(1040,20,130,4),(1100,-270,150,6),(800,-390,170,12),(470,-330,42,20),(520,-560,80,16),(210,-620,170,18),(0,-790,130,26),(-300,-720,130,34),(-400,-330,34,26),(-660,-400,110,24),(-880,-200,130,18),(-760,-62,100,14)]),
'back':dict(name='The double back',insp='Inspired by Interlagos and Sepang: the start straight lies in the middle, the lap wraps round it',dir='counter-clockwise',rot=9,w=13,marks=[('Dive left and down',500,-160),('Behind the paddock',0,-370),('Fast run along the cliff',-560,-130),('Second straight',-10,150),('Hairpin back to the start',-280,10)],
 pts=[(440,-62,38,22),(400,-250,60,14),(90,-270,200,8),(-300,-350,120,4),(-620,-250,120,6),(-660,70,120,12),(-440,300,110,18),(-120,235,90,28),(130,350,80,34),(440,300,50,40),(430,100,40,36),(-450,85,50,24),(-450,-62,50,23)]),
'mountain':dict(name='Over the mountain',insp='Inspired by Bathurst: straight up a hill, along the narrow top, then down through the esses',dir='counter-clockwise',rot=0,w=11,marks=[('Mountain climb',640,-480),('Along the top, 60 metres up',60,-1130),('The esses, steep down',-780,-900),('Long straight, downhill',-930,-360)],
 pts=[(400,-62,40,0),(520,-640,130,34),(400,-900,55,48),(210,-840,60,54),(60,-1010,80,60),(-180,-930,90,58),(-330,-1070,70,52),(-500,-960,40,42),(-430,-850,32,34),(-620,-800,34,27),(-600,-690,34,22),(-740,-630,50,18),(-600,-62,50,0)]),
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
    d.text((60,y0+22),f"One lap: {tot/1000:.2f} km, {hi-lo:.0f} m from lowest to highest, longest straight {max(st)/1000:.2f} km, {t['w']} m wide, {t['dir']}",fill='#d9e8ee',font=font(24,False))
    im.save(f'{sys.argv[1]}/{k}.png')
  # beside every circuit there is
  tr=open('/home/user/game/car20/js/tracks.js').read();O=[]
  for m in re.finditer(r"cls:'car'",tr):
    a=tr.index('points:',m.start());nm=re.findall(r"id:'(\w+)'",tr[:m.start()])[-1];O.append((nm,[tuple(x) for x in eval(tr[a+7:tr.index(']]',a)+2])]))
  O+=[('* '+k,[p[:3] for p in t['pts']]) for k,t in L.items()];im=Image.new('RGB',(1600,1200),'#eee');d=ImageDraw.Draw(im)
  for n,(nm,p) in enumerate(O):
    P=path(p)[0];sc=.13;xs=[a[0] for a in P];ys=[a[1] for a in P];x=n%5*320+160;y=n//5*300+160;q=[(x+(a-(max(xs)+min(xs))/2)*sc,y+(b-(max(ys)+min(ys))/2)*sc) for a,b in P];d.line(q+q[:1],fill='#b22' if nm[0]=='*' else '#223',width=4);d.text((x-140,y-140),nm,fill='#000',font=font(20))
  im.save(sys.argv[1]+'/all.png')
