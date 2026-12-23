import json,sys,os
from PIL import Image,ImageDraw
d=json.load(open(sys.argv[1] if len(sys.argv)>1 and 'pl_' in sys.argv[1] else 'plan.json'));K=4.4;ex=d.get('ext',{'w':336,'h':230});W=int(ex['w']*K);H=int((ex['h']/2+124)*K);im=Image.new('RGB',(W,H),(70,110,50));g=ImageDraw.Draw(im)
f=lambda x,z:((x+ex['w']/2)*K,(z+124)*K);X,Z,TX,TZ=d['X'],d['Z'],d['TX'],d['TZ'];N=len(X);HF=d['HALF']
P=lambda i,e:f(X[i%N]+TZ[i%N]*e,Z[i%N]-TX[i%N]*e)
g.rectangle([*f(-86,-118),*f(92,-71)],fill=(100,100,105))
for b,s in((0,1),(1,-1)):
  for i in range(N):
    for t0,t1,c in((d['G0'][b],d['G1'][b],(205,190,150)),([HF]*N,d['TAR'][b],(60,90,170))):
      j=(i+1)%N
      if t1[i]>0 and t1[j]>0 and t0[i]>0 and t0[j]>0:g.polygon([P(i,t0[i]*s),P(i,t1[i]*s),P(j,t1[j]*s),P(j,t0[j]*s)],fill=c)
for i in range(N):g.polygon([P(i,HF),P(i,-HF),P(i+1,-HF),P(i+1,HF)],fill=(45,45,48))
for a,n,s,k in d['KERBS']:
  for q in range(n):g.line([P(a+q,s*(HF+.5)),P(a+q+1,s*(HF+.5))],fill=(230,30,30) if k=='apex' else (255,255,255),width=5)
for c in d['C']:
  i=(c['a']+c['b'])//2
  if c['no']:g.text(P(i,c['s']*(HF+4)),str(c['no']),fill=(255,255,0),font_size=26)
if os.path.exists(sys.argv[1] if len(sys.argv)>1 else ''):
  w=json.load(open(sys.argv[1]));F=w['fence'];g.line([f(*p) for p in F]+[f(*F[0])],fill=(0,0,0),width=2)
  for s in w['solids']:g.rectangle([*f(s['x0'],s['z0']),*f(s['x1'],s['z1'])],outline=(255,0,255),width=2)
  for t in w['tyres']:x,y=f(*t);g.rectangle([x-1,y-1,x+1,y+1],fill=(0,0,0))
  for t in w['trees']:
    x,y=f(t['x'],t['z']);r=K*t['s']*(2.6 if t['k'] in('isl','sml') else 10)*.8;g.ellipse([x-r,y-r,x+r,y+r],outline=(0,255,0) if t['near'] else (0,60,0),width=3 if t['near'] else 1)
  for m in w['marshals']:x,y=f(*m[:2]);g.ellipse([x-6,y-6,x+6,y+6],fill=(255,130,0))
  for c in w['cams']:
    x,y=f(c['x'],c['z']);g.ellipse([x-5,y-5,x+5,y+5],fill=(0,255,255));g.text((x+6,y-6),c['name'],fill=(0,255,255),font_size=15)
  if 'site' in w:
    import math
    S=w['site']
    for A in w['pit']:g.line([f(*p) for p in A],fill=(255,255,0),width=3)
    for x,z,ry,sz in w['banners']:
      a,b=math.cos(ry)*sz/2,-math.sin(ry)*sz/2;g.line([f(x-a,z-b),f(x+a,z+b)],fill=(255,120,255),width=3)
    for x,z,ry,a,b,e in S['turf']:
      c,n=math.cos(ry),math.sin(ry);g.polygon([f(x+c*u+n*v,z-n*u+c*v) for u,v in((-a/2,-b/2),(a/2,-b/2),(a/2,b/2),(-a/2,b/2))],outline=(255,255,255))
im.save(sys.argv[2] if len(sys.argv)>2 else 'plan.png')
