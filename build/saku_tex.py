# Sakurano: scanned surfaces (Poly Haven, CC0), evened out and with their mean brought to .5 so that the shaders multiply them; and the sheet of road markings and covers. python3 -I saku_tex.py
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,math
S='/home/user/src/saku/dl/';O='/home/user/game/car9a/a/'
def grey(n,out,size,sat=.25,k=1.0,q=82):
    a=np.asarray(Image.open(S+n+'_c.jpg').convert('RGB').resize((size,size),3),float)/255;l=a.mean(2,keepdims=True);a=l+(a-l)*sat;m=a.mean((0,1),keepdims=True)
    low=np.asarray(Image.fromarray((np.clip(a.mean(2),0,1)*255).astype('uint8')).resize((8,8),3).resize((size,size),3),float)/255;a=a/m*.5;a=a*(1-.5*(low/low.mean()-1))[...,None];a=.5+(a-.5)*k
    Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(O+out,quality=q)
def nor(n,out,size):Image.open(S+n+'_n.jpg').convert('RGB').resize((size,size),3).save(O+out,quality=84)
grey('square_concrete_pavers','saku_pav_c.jpg',1024,.12);nor('square_concrete_pavers','saku_pav_n.jpg',1024)
grey('concrete_wall_008','saku_wall_c.jpg',1024,.15,1.3);nor('concrete_wall_008','saku_wall_n.jpg',1024)
grey('concrete_layers_02','saku_conc_c.jpg',1024,.2,1.1);nor('concrete_layers_02','saku_conc_n.jpg',1024)
grey('concrete_wall_006','saku_stain.jpg',1024,.8,1.0)
# road markings: 4 x 4 cells of 256, white on black
F='/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf'
import glob
F=(glob.glob('/usr/share/fonts/**/ipag.ttf',recursive=True)+glob.glob('/usr/share/fonts/**/ipagp.ttf',recursive=True))[0]
W=Image.new('L',(1024,1024),0);d=ImageDraw.Draw(W)
def cell(i):return(i%4*256,i//4*256)
def text(i,t,size,sx=1.0,bold=9):
    f=ImageFont.truetype(F,size*2);c=Image.new('L',(1024,1024),0);q=ImageDraw.Draw(c);q.text((512,512),t,font=f,fill=255,anchor='mm',stroke_width=bold);b=c.getbbox();c=c.crop(b).resize((228,232),3);W.paste(c,(cell(i)[0]+14,cell(i)[1]+12))
for i,t in enumerate('止まれ徐行'):text(i,t,300)
text(5,'40',300,1,14)
x,y=cell(6);d.polygon([(x+128,y+10),(x+236,y+128),(x+128,y+246),(x+20,y+128)],fill=255);d.polygon([(x+128,y+62),(x+190,y+128),(x+128,y+194),(x+66,y+128)],fill=0)
x,y=cell(7);d.rectangle((x+108,y+90,x+148,y+250),fill=255);d.polygon([(x+128,y+6),(x+206,y+104),(x+50,y+104)],fill=255)
x,y=cell(8);d.rectangle((x+140,y+110,x+176,y+250),fill=255);d.rectangle((x+90,y+80,x+176,y+116),fill=255);d.polygon([(x+16,y+98),(x+96,y+40),(x+96,y+156)],fill=255)
text(9,'消火栓',200)
# covers: height as brightness. cherry blossoms on the big one, slots on the gully
def flower(q,cx,cy,r,v,rot=0):
    for k in range(5):
        a=rot+k*math.tau/5;P=[]
        for t in np.linspace(0,1,24):
            w=.34*math.sin(math.pi*min(1,t*1.02))**.7*(1 if t<.86 else (1-t)/.14*.6+.4);P.append((t,w))
        L=[(cx+r*(t*math.cos(a)-w*math.sin(a)),cy+r*(t*math.sin(a)+w*math.cos(a))) for t,w in P]+[(cx+r*.88*math.cos(a),cy+r*.88*math.sin(a))]+[(cx+r*(t*math.cos(a)+w*math.sin(a)),cy+r*(t*math.sin(a)-w*math.cos(a))) for t,w in P[::-1]]
        q.polygon(L,fill=v);q.line([(cx+r*.15*math.cos(a),cy+r*.15*math.sin(a)),(cx+r*.6*math.cos(a),cy+r*.6*math.sin(a))],fill=60,width=max(2,int(r*.05)))
    q.ellipse((cx-r*.13,cy-r*.13,cx+r*.13,cy+r*.13),fill=60)
c=Image.new('L',(1024,1024),0);q=ImageDraw.Draw(c);q.ellipse((8,8,1016,1016),fill=200);q.ellipse((40,40,984,984),fill=60);q.ellipse((62,62,962,962),fill=150)
for r in range(90,450,34):q.ellipse((512-r,512-r,512+r,512+r),outline=95,width=11)
flower(q,512,512,220,235)
for k in range(5):
    a=math.tau*(k+.5)/5;flower(q,512+330*math.cos(a),512+330*math.sin(a),104,235,a)
W.paste(c.resize((256,256),3),cell(10))
c=Image.new('L',(1024,1024),150);q=ImageDraw.Draw(c);q.rectangle((40,40,984,984),outline=60,width=16)
for i in range(9):
    for j in(0,1):q.rounded_rectangle((90+i*98,90+j*440,140+i*98,480+j*440),20,fill=8)
W.paste(c.resize((256,256),3),cell(11))
W=W.filter(ImageFilter.GaussianBlur(.6));W.save(O+'saku_mark.png')
# paper lanterns: four designs, each once round (front and back carry the words)
W=Image.new('RGB',(1024,256));f0=lambda s:ImageFont.truetype(F,s)
for i,(t,bg,fg) in enumerate([('桜まつり',(250,170,192),(170,14,44)),('さくらの',(252,214,222),(176,20,60)),('花まつり',(248,150,180),(120,8,40)),('春の宵',(253,232,226),(178,24,40))]):
    q=ImageDraw.Draw(W);x=i*256;q.rectangle((x,0,x+256,256),fill=bg);q.rectangle((x,214,x+256,224),fill=fg);q.rectangle((x,30,x+256,38),fill=fg)
    n=len(t);h=168/n
    for u in(64,192):
        for k,c in enumerate(t):
            g=Image.new('L',(200,200),0);ImageDraw.Draw(g).text((100,100),c,font=f0(150),fill=255,anchor='mm',stroke_width=5);b=g.getbbox();s=min(58,h*1.25);g=g.resize((int(s*1.0),int(h*1.12)),3);W.paste(fg,(int(x+u-g.width/2),int(42+k*h+h/2-g.height/2)),g)
W.save(O+'saku_lamp.webp',quality=88)
