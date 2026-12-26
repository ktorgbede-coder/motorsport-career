# Sakurano: signs with Japanese words, everyday ones, no real names. 2048 x 2048: 32 upright signs 128 x 512, 24 long ones 512 x 128, 8 squares 256 (vending machines, road signs). python3 -I saku_sign.py
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import random,math
F='/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf';R=random.Random(8);f=lambda s:ImageFont.truetype(F,s)
W=Image.new('RGB',(2048,2048),(20,20,22));d=ImageDraw.Draw(W)
C=[((250,250,246),(190,20,30)),((200,24,36),(255,250,235)),((18,58,130),(255,255,250)),((250,214,40),(30,24,20)),((20,96,60),(250,250,235)),((255,250,240),(24,60,120)),((36,30,30),(250,196,90)),((246,240,226),(60,34,20)),((232,96,24),(255,250,240)),((250,222,230),(170,24,70)),((60,30,90),(250,240,250)),((252,252,250),(20,120,70)),((24,130,170),(250,252,252)),((130,24,30),(250,220,160))]
def glyph(c,s,bold):
    g=Image.new('L',(s*2,s*2),0);ImageDraw.Draw(g).text((s,s),c,font=f(s),fill=255,anchor='mm',stroke_width=bold);return g.crop((s//2-2,s//2-2,s//2*3+2,s//2*3+2))
UP=['喫茶さくら','うどん・そば','生花店','古書','文具と画材','くすり','歯科医院','不動産','理容室','美容室','写真館','手打そば','天ぷら','ラーメン','カレー','ベーカリー','和菓子','日本茶','眼鏡店','時計修理','自転車店','クリーニング','定食','お好み焼','たこ焼き','貸会議室','カラオケ','楽器','でんき','旅館','整骨院','英会話']
for i,t in enumerate(UP):
    x=i%16*128;y=i//16*512;b,c=C[(i*5+i//3)%len(C)];d.rectangle((x,y,x+128,y+512),fill=b);k=tuple(int(v*.82) for v in b);d.rectangle((x,y,x+128,y+512),outline=k,width=5)
    top=26
    if R.random()<.55:
        q=R.choice('花山川木月');d.ellipse((x+22,y+20,x+106,y+104),fill=c);g=glyph(q,64,1);W.paste(b,(x+64-g.width//2,y+62-g.height//2),g);top=116
    n=len(t);h=(486-top)/n;s=int(min(98,h*1.04))
    for j,ch in enumerate(t):
        g=glyph(ch,s,3 if ord(ch)<0x3100 else 1 if s<84 else 2)
        if ch=='ー':g=g.rotate(-90).transpose(Image.FLIP_LEFT_RIGHT)
        g=g.resize((min(112,int(s*1.08)),int(min(h*1.02,s*1.06))));W.paste(c,(int(x+64-g.width/2),int(y+top+j*h+h/2-g.height/2)),g)
LO=['さくら通り商店街','手打ちうどん','お茶と和菓子','ふるほん','花と緑の店','カフェ こもれび','焼きたてパン','くらしの薬局','文具・画材','洋服お直し','めがね','生活雑貨','コインランドリー','天ぷら定食','ラーメン一番星','カレーの店 ひなた','自転車修理','青果','写真現像','町の電器店','お弁当','豆腐店','たい焼き','学習塾']
for i,t in enumerate(LO):
    x=i%4*512;y=1024+i//4*128;b,c=C[(i*3+1)%len(C)];d.rectangle((x,y,x+512,y+128),fill=b);d.rectangle((x,y+112,x+512,y+128),fill=tuple(int(v*.8) for v in c));s=min(92,int(470/len(t)));d.text((x+256,y+57),t,font=f(s),fill=c,anchor='mm',stroke_width=2 if s>76 else 1)
# drinks machines
for i in range(4):
    x=i*256;y=1792;b=[(214,28,36),(240,240,240),(20,80,160),(244,240,232)][i];d.rectangle((x,y,x+256,y+256),fill=b);d.rectangle((x+14,y+12,x+242,y+168),fill=(226,236,240))
    for r in range(3):
        d.rectangle((x+14,y+58+r*50,x+242,y+64+r*50),fill=(150,156,160))
        for k in range(10):
            c=R.choice([(180,30,30),(30,90,60),(230,180,40),(40,70,150),(110,60,30),(230,230,220),(230,120,40),(60,130,170)]);u=x+20+k*22;h=R.choice([30,34,40])
            for q in range(17):s=.55+.6*math.sin((q+1)/18*math.pi);d.line((u+q,y+57+r*50-h,u+q,y+57+r*50),fill=tuple(min(255,int(v*s)) for v in c))
            d.rectangle((u,y+57+r*50-h,u+16,y+60+r*50-h),fill=(200,204,206));d.rectangle((u+2,y+48+r*50-h//3,u+14,y+50+r*50-h//4),fill=(240,240,235));d.rectangle((u+3,y+66+r*50-2,u+13,y+66+r*50+2),fill=R.choice([(60,120,230),(230,60,50)]))
    d.rectangle((x+150,y+180,x+236,y+200),fill=(40,42,46));d.rectangle((x+30,y+214,x+226,y+244),fill=(24,25,28));d.text((x+78,y+190),'つめた〜い',font=f(24),fill=(255,255,255) if i%2==0 else (30,80,170),anchor='mm',stroke_width=1)
def sq(i):return(i*256,1792)
# road signs on black (cut out by the shape of the plate): stop, no entry, crossing, one way
x,y=sq(4);d.rectangle((x,y,x+256,y+256),fill=(196,22,34));d.polygon([(x+8,y+12),(x+248,y+12),(x+128,y+236)],fill=(255,255,255));d.polygon([(x+22,y+20),(x+234,y+20),(x+128,y+218)],fill=(200,20,34));d.text((x+128,y+72),'止まれ',font=f(44),fill=(255,255,255),anchor='mm',stroke_width=2)
x,y=sq(5);d.rectangle((x,y,x+256,y+256),fill=(200,20,34));d.rectangle((x+36,y+104,x+220,y+152),fill=(255,255,255))
x,y=sq(6);d.rectangle((x,y,x+256,y+256),fill=(16,70,160));d.polygon([(x+128,y+20),(x+236,y+232),(x+20,y+232)],fill=(255,255,255));d.ellipse((x+116,y+74,x+140,y+98),fill=(16,70,160));d.line((x+128,y+98,x+124,y+154),fill=(16,70,160),width=16);d.line((x+124,y+150,x+98,y+206),fill=(16,70,160),width=12);d.line((x+126,y+150,x+154,y+204),fill=(16,70,160),width=12);d.line((x+126,y+110,x+156,y+136),fill=(16,70,160),width=9);d.line((x+126,y+110,x+100,y+140),fill=(16,70,160),width=9)
x,y=sq(7);d.rectangle((x,y,x+256,y+256),fill=(24,96,60));d.text((x+128,y+66),'さくら大橋',font=f(46),fill=(255,255,255),anchor='mm',stroke_width=1);d.text((x+128,y+116),'Sakura Bridge',font=f(28),fill=(255,255,255),anchor='mm');d.text((x+128,y+186),'出口 500m',font=f(46),fill=(255,255,255),anchor='mm',stroke_width=1);d.rectangle((x+8,y+8,x+248,y+248),outline=(255,255,255),width=4)
W.filter(ImageFilter.GaussianBlur(.4)).save('/home/user/game/car9a/a/saku_sign.webp',quality=88)
