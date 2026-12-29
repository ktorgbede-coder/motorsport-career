# the three layouts drawn for Red Mesa (National and Regional), all counter-clockwise: python3 redmesa.py <outdir>. h: height in metres at every corner point
import math,sys,re
from PIL import Image,ImageDraw,ImageFont
src=open('/home/user/game/test/cars/layouts.py').read();ns={};exec(src[src.index('def path'):src.index("F='")],{'math':math},ns);path=ns['path']
L={
'wash':dict(name='The wash',insp='Inspired by Spa',rot=0,w=12,marks=[('Hairpin, then downhill',760,20),('Through the dry river, then a wall of a climb',330,-700),('Long straight up to the mesa',-300,-880),('Hard braking on the edge',-1010,-990),('Fast double left, downhill',-1010,-190)],
 pts=[(740,-62,26,20),(-200,-470,75,0),(-250,-600,85,14),(-420,-690,170,26),(-960,-905,36,44),(-985,-745,44,42),(-1210,-610,50,34),(-1160,-330,130,20),(-860,-250,90,14),(-700,-330,30,13),(-640,-62,42,12)]),
'step':dict(name='The three steps',insp='Inspired by the Red Bull Ring',rot=0,w=13,marks=[('First step: brake uphill',760,-10),('Second step: blind over the crest',1190,-985),('Third step',330,-960),('Two fast sweepers down',10,-420),('Last two corners, downhill',-330,-250)],
 pts=[(560,-62,30,12),(790,-560,420,32),(1090,-930,17,56),(330,-870,26,60),(270,-520,75,38),(-120,-470,85,28),(-300,-690,75,24),(-600,-560,50,14),(-590,-62,46,2)]),
'bolt':dict(name='The lightning bolt',insp='Out along the ridge and back',rot=90,w=12,marks=[('Blind first corner on a crest',560,-20),('Six linked bends up the ridge',300,-640),('Hairpin at the top',620,-1390),('Flat out downhill',-60,-1230),('Drop off the cliff, left and right',-560,-560)],
 pts=[(430,-62,22,22),(350,-330,80,12),(490,-480,85,17),(400,-660,90,24),(530,-820,95,32),(450,-1000,95,41),(560,-1190,70,50),(420,-1400,20,56),(-230,-560,22,40),(-300,-590,24,30),(-560,-330,80,8),(-500,-62,40,6)]),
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
    C=[(70,92,96),(178,96,62),(232,150,84),(255,226,170)];t=max(0,min(.999,t))*3;i=int(t);f=t-i;return tuple(round(C[i][k]+(C[i+1][k]-C[i][k])*f) for k in range(3))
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
    im=Image.new('RGB',(WW,HH),'#33231d');d=ImageDraw.Draw(im);xs=[p[0] for p in Q];ys=[p[1] for p in Q];sc=min(1250/(max(xs)-min(xs)),620/(max(ys)-min(ys)));cx=(max(xs)+min(xs))/2;cy=(max(ys)+min(ys))/2
    T=lambda x,y:(lambda q:(WW/2+(q[0]-cx)*sc,500+(q[1]-cy)*sc))(RT(x,y));q=[T(*p) for p in P]
    for i in range(N):d.line([q[i],q[(i+1)%N]],fill='#150d0a',width=25);d.ellipse((q[i][0]-12,q[i][1]-12,q[i][0]+12,q[i][1]+12),fill='#150d0a')
    for i in range(N):
        c=ramp((H[i]-lo)/(hi-lo));d.line([q[i],q[(i+1)%N]],fill=c,width=15);d.ellipse((q[i][0]-7,q[i][1]-7,q[i][0]+7,q[i][1]+7),fill=c)
    d.line([T(-10,-95),T(-10,-29)],fill='#ff3348',width=8);d.polygon([T(30,-128),T(30,-88),T(90,-108)],fill='#ff3348')
    for m in t['marks']:
        x,y=T(m[1],m[2]);f=font(25);w=d.textlength(m[0],font=f);d.text((min(max(24,x-w/2),WW-w-24),y-14),m[0],fill='#fff3dc',font=f,stroke_width=4,stroke_fill='#1a100c')
    d.text((44,26),t['name'],fill='#fff',font=font(46));d.text((44,86),t['insp'],fill='#e8c39a',font=font(27,False))
    y0=1010;h=120;pt=[(60+S[i]/tot*1480,y0-(H[i]-lo)/(hi-lo)*h) for i in range(N)]+[(1540,y0-(H[0]-lo)/(hi-lo)*h)]
    for i in range(N):d.polygon([pt[i],pt[i+1],(pt[i+1][0],y0+8),(pt[i][0],y0+8)],fill=ramp((H[i]-lo)/(hi-lo)))
    d.text((60,y0+22),f"One lap: {tot/1000:.2f} km, {hi-lo:.0f} m from lowest to highest, longest straight {max(st)/1000:.2f} km, {t['w']} m wide, counter-clockwise",fill='#f4e6cd',font=font(24,False))
    im.save(f'{sys.argv[1]}/{k}.png')
  # beside every circuit there is
  tr=open('/home/user/game/car15/js/tracks.js').read();O=[]
  for m in re.finditer(r"cls:'car'",tr):
    a=tr.index('points:',m.start());nm=re.findall(r"id:'(\w+)'",tr[:m.start()])[-1];O.append((nm,[tuple(x) for x in eval(tr[a+7:tr.index(']]',a)+2])]))
  O+=[('* '+k,[p[:3] for p in t['pts']]) for k,t in L.items()];im=Image.new('RGB',(1600,900),'#eee');d=ImageDraw.Draw(im)
  for n,(nm,p) in enumerate(O):
    P=path(p)[0];sc=.13;xs=[a[0] for a in P];ys=[a[1] for a in P];x=n%5*320+160;y=n//5*300+160;q=[(x+(a-(max(xs)+min(xs))/2)*sc,y+(b-(max(ys)+min(ys))/2)*sc) for a,b in P];d.line(q+q[:1],fill='#b22' if nm[0]=='*' else '#223',width=4);d.text((x-140,y-140),nm,fill='#000',font=font(20))
  im.save(sys.argv[1]+'/all.png')
