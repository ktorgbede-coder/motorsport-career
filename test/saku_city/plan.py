import json;from PIL import Image,ImageDraw
d=json.load(open('/tmp/plan.json'));S=1.6;W,H=int(1240*S),int(800*S);f=lambda p:((p[0]+760)*S,(p[1]+280)*S)
im=Image.new('RGB',(W,H),'#fff');g=ImageDraw.Draw(im)
for i,(x,z,a,b) in enumerate(d['canal'][:-1]):
    n=d['canal'][i+1];g.polygon([f((x-b*8,z+a*8)),f((x+b*8,z-a*8)),f((n[0]+n[3]*8,n[1]-n[2]*8)),f((n[0]-n[3]*8,n[1]+n[2]*8))],fill='#7ac')
g.line([f(p) for p in d['c']]+[f(d['c'][0])],fill='#555',width=int(11*S))
for P in d['P']:g.line([f(p) for p in P]+[f(P[0])],fill='#c00',width=2)
for p in d['posts']:x,y=f(p);g.ellipse([x-5,y-5,x+5,y+5],fill='#e80')
g.rectangle([f((-222,-262)),f((222,-118))],outline='#0a0');im.save('/tmp/plan.png')
