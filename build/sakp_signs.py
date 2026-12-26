# Pictures of the Sakurano party with Japanese lettering, baked (the font is never shipped): python3 sakp_signs.py -> car9b/a/sakp_signs.webp (lettering, screens, masks) and sakp_cloth.webp (prints of the clothes, faces; alpha = how much print covers the cloth)
import math,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
import numpy as np
F='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf';OUT='/home/user/game/car9b/a/'
def font(px):return ImageFont.truetype(F,max(4,int(px)))
def rgb(h):h=h.lstrip('#');return tuple(int(h[i:i+2],16) for i in(0,2,4))
def word(im,t,cx,cy,px,col,w=1e9,bold=.05,edge=None,ew=.10):
    d=ImageDraw.Draw(im);f=font(px);b=d.textbbox((0,0),t,font=f,stroke_width=int(px*bold))
    if b[2]-b[0]>w:px*=w/(b[2]-b[0]);f=font(px)
    if edge:d.text((cx,cy),t,font=f,fill=edge,anchor='mm',stroke_width=int(px*(bold+ew)),stroke_fill=edge)
    d.text((cx,cy),t,font=f,fill=col,anchor='mm',stroke_width=int(px*bold),stroke_fill=col)
def down(im,t,cx,y0,y1,px,col,bold=.05,edge=None):
    n=len(t);st=min(px*1.12,(y1-y0)/n);y=(y0+y1)/2-st*(n-1)/2
    for c in t:
        if c=='ー':
            q=Image.new('L',(int(px*1.4),)*2,0);word(q,c,q.width/2,q.height/2,min(px,st/1.02),255,bold=bold);q=q.transpose(Image.ROTATE_270);im.paste(Image.new('RGB',q.size,col),(int(cx-q.width/2),int(y-q.height/2)),q)
        else:word(im,c,cx,y,min(px,st/1.02),col,bold=bold,edge=edge)
        y+=st
def petal(d,x,y,r,a,col,n=5):
    for k in range(n):
        t=a+k*2*math.pi/n;P=[]
        for u in np.linspace(0,1,13):w=math.sin(u*math.pi)**.8*.36*r;l=u*r*(1 if abs(u-1)>.02 else .86);P.append((l,w))
        P=P+[(p,-q) for p,q in P[::-1]];d.polygon([(x+p*math.cos(t)-q*math.sin(t),y+p*math.sin(t)+q*math.cos(t)) for p,q in P],fill=col)
def blossom(d,x,y,r,a=0,c1='#f7b9cf',c2='#c8386e'):petal(d,x,y,r,a,c1);d.ellipse((x-r*.13,y-r*.13,x+r*.13,y+r*.13),fill=c2)
K=2;S=2048;R=random.Random(5)
im=Image.new('RGB',(S*K,S*K),'#20202a')
def cell(x,y,w,h,f):
    q=Image.new('RGB',(w*K,h*K));f(q,ImageDraw.Draw(q),w*K,h*K);im.paste(q,(x*K,y*K))
ST=[('やきそば','#c3161c','#fff4d8','#5c0a0a'),('たこ焼き','#d8201c','#ffe14a','#4d0808'),('ぎょうざ','#f2b81a','#1c1410','#fff3c0'),('らーめん','#1b1a1e','#ff5a2a','#fff0d0'),('だんご','#3f7d3a','#fff8e6','#173a18'),('たい焼き','#1d3f86','#ffffff','#0a1a40'),
 ('かき氷','#eaf6fb','#d01f2c','#8fd0ea'),('ラムネ','#0f8fb8','#ffffff','#064a66'),('りんご飴','#a80f2a','#ffd76a','#4a0412'),('わたあめ','#f58fb4','#ffffff','#b83a70'),('からあげ','#e8741a','#ffffff','#6d2c04'),('お面','#5a2d82','#ffe9a8','#2a0f45'),
 ('ヨーヨーつり','#1857a8','#fff36a','#0a2a5c'),('焼きとうもろこし','#f0c21c','#b3151a','#fff6cc'),('お茶・ジュース','#1f6b46','#fff7dc','#0b3320')]
for i,(t,a,b,c) in enumerate(ST):
    def f(q,d,w,h):
        d.rectangle((0,0,w,h),fill=a)
        if i%3==0:
            for x in range(-1,18):d.polygon([(x*90,h),(x*90+45,h),(x*90+45+30,h-26),(x*90+15,h-26)],fill=b)
        elif i%3==1:
            d.rectangle((0,0,w,14),fill=b);d.rectangle((0,h-14,w,h),fill=b)
        else:
            for x in range(14):d.pieslice((x*w/13-55,h-50,x*w/13+55,h+50),180,360,fill=c)
        word(q,t,w/2,h*.49,h*.74,b,w*.80,edge=c,ew=.07)
        for s in(-1,1):blossom(d,w/2+s*w*.45,h*.42,h*.20,.3,'#ffd9e6' if i not in(6,) else '#f7a9c4')
    cell(i%3*683,i//3*138,680,136,f)
NB=[('桜まつり','#f07fa8','#ffffff','#b32a5e'),('夜桜','#22204a','#ffc4dc','#0c0b22'),('屋台村','#c3161c','#fff3d2','#5c0a0a'),('ようこそ桜野','#ffffff','#c8235a','#f3b4ca'),('春の味','#3f8a48','#ffffff','#1a4420'),('祭太鼓','#17161a','#ffd23f','#c3161c'),('桜おどり','#e8508a','#fff7c8','#8a1546'),('レース観戦','#143f8c','#ffffff','#e8b81a'),('焼き餃子','#f2b81a','#a31015','#ffffff'),('冷たいお茶','#1f7a5a','#ffffff','#0b3a2a')]
for i,(t,a,b,c) in enumerate(NB):
    def f(q,d,w,h):
        d.rectangle((0,0,w,h),fill=a)
        for k in range(26):blossom(d,R.random()*w,R.random()*h,(.04+.09*R.random())*w,R.random()*6,tuple(int(.72*x+.28*y) for x,y in zip(rgb(a),rgb(b))),a)
        d.rectangle((0,0,w,int(h*.06)),fill=c);d.rectangle((0,int(h*.94),w,h),fill=c);down(q,t,w/2,h*.09,h*.91,w*.72,b,edge=c)
    cell(i*151,694,150,600,f)
ME=[('お品書き',[('やきそば','六百円'),('大盛り','八百円'),('たこ焼き','五百円'),('お茶','百五十円'),('ラムネ','二百円')]),('ラーメン',[('しょうゆ','八百円'),('みそ','九百円'),('しお','八百円'),('味玉','百円'),('ぎょうざ','四百円')]),('甘いもの',[('三色だんご','三百円'),('たい焼き','二百円'),('りんご飴','四百円'),('わたあめ','三百円'),('かき氷','四百円')]),('のみもの',[('むぎ茶','百五十円'),('りょく茶','百五十円'),('ラムネ','二百円'),('みかん水','二百円'),('いちごソーダ','三百円')])]
for i,(t,L) in enumerate(ME):
    def f(q,d,w,h):
        P=[('#f6efdc','#1c1410'),('#1f2422','#f7f2e2'),('#fbe3ea','#5c1030'),('#dff0ee','#0f3a40')][i];d.rectangle((0,0,w,h),fill=P[0]);d.rectangle((8,8,w-8,h-8),outline=P[1],width=4);word(q,t,w/2,h*.12,h*.13,'#c3161c' if i!=1 else '#ffcf3a')
        for k,(a,b) in enumerate(L):
            y=h*(.28+k*.145);dr=ImageDraw.Draw(q);dr.text((w*.07,y),a,font=font(h*.090),fill=P[1],anchor='lm',stroke_width=1,stroke_fill=P[1]);dr.text((w*.93,y),b,font=font(h*.082),fill='#c3161c' if i!=1 else '#ffcf3a',anchor='rm',stroke_width=1,stroke_fill='#c3161c' if i!=1 else '#ffcf3a')
    cell(1514+i%2*266,694+i//2*301,264,298,f)
def f(q,d,w,h): # gate: dark boards, gold letters
    for x in range(w):d.line((x,0,x,h),fill=tuple(int(v*(1+.14*math.sin(x*.021)+.08*math.sin(x*.17+2)+.05*R.random())) for v in(74,42,24)))
    d.rectangle((10,10,w-10,h-10),outline='#d9a83c',width=8);word(q,'桜野夜まつり',w/2,h/2,h*.66,'#ffd978',w*.86,edge='#2a1408')
cell(0,1300,680,132,f)
def f(q,d,w,h):
    g=np.linspace(0,1,w)[None,:,None];a=np.array(rgb('#ff4f93'))*(1-g)+np.array(rgb('#4b2ba8'))*g;q.paste(Image.fromarray(np.repeat(a,h,0).astype('u1')));d=ImageDraw.Draw(q)
    for k in range(40):blossom(d,R.random()*w,R.random()*h,(.08+.2*R.random())*h,R.random()*6,'#ff8fbb','#ffd9e8')
    word(q,'さくら夜まつり',w*.30,h*.5,h*.70,'#ffffff',w*.5,edge='#7a1450');word(q,'SAKURANO NIGHT PARTY',w*.76,h*.5,h*.50,'#fff36a',w*.42,edge='#7a1450')
cell(684,1300,1360,132,f)
def bar(t,u,a,b,c):
    def f(q,d,w,h):d.rectangle((0,0,w,h),fill=a);d.rectangle((0,h-16,w,h),fill=c);word(q,t,w*(.32 if u else .5),h*.46,h*.60,b,w*(.55 if u else .9));u and word(q,u,w*.79,h*.46,h*.36,b,w*.36)
    return f
cell(0,1436,680,120,bar('サイン会','AUTOGRAPHS','#fdf6ec','#1c2a52','#d8235c'));cell(684,1436,680,120,bar('次のサイン会は走行のあと','','#fdf6ec','#1c2a52','#d8235c'));cell(1368,1436,676,120,bar('ゲームコーナー','GAMES','#141230','#5ff0ff','#ff4fa8'))
def f(q,d,w,h): # photo wall
    d.rectangle((0,0,w,h),fill='#fdeef4')
    for r in range(7):
        for c in range(7):
            x=(c+(r%2)*.5)*w/6.2;y=(r+.45)*h/6.9;(word(q,'SAKURANO',x,y,h*.050,'#c8235a',w*.13) if (r+c)%3==0 else word(q,'桜野市街地サーキット',x,y,h*.042,'#1c2a52',w*.14) if (r+c)%3==1 else (blossom(d,x,y,h*.055,.2)))
cell(0,1560,896,488,f)
LA=[('桜','#ff8fb6','#c21f58'),('祭','#d3221c','#1a0a08'),('さくら','#ffe9ee','#e0457c')]
for i,(t,a,b) in enumerate(LA):
    def f(q,d,w,h):
        d.rectangle((0,0,w,h),fill=a)
        for y in range(0,h,16):d.line((0,y,w,y),fill=tuple(int(v*.86) for v in rgb(a)),width=3)
        d.rectangle((0,0,w,h*.10),fill='#1a1416');d.rectangle((0,h*.90,w,h),fill='#1a1416')
        for s in(.25,.75):
            if len(t)>1:down(q,t,w*s,h*.14,h*.86,h*.24,b,bold=.05)
            else:word(q,t,w*s,h*.5,h*.34,b,bold=.03)
    cell(900+i*191,1560,190,242,f)
def neon(draw):
    def f(q,d,w,h):
        m=Image.new('RGB',(w,h),0);draw(m,ImageDraw.Draw(m),w,h);g=m.filter(ImageFilter.GaussianBlur(14));g2=m.filter(ImageFilter.GaussianBlur(5));q.paste(ImageChops.add(ImageChops.add(m,g),g2))
    return f
def outline(m,t,cx,cy,px,col,w):
    a=Image.new('L',m.size,0);word(a,t,cx,cy,px,255,w,bold=.055);b=Image.new('L',m.size,0);word(b,t,cx,cy,px,255,w,bold=.012);m.paste(Image.new('RGB',m.size,col),(0,0),ImageChops.subtract(a,b))
def n1(m,d,w,h):outline(m,'さくら',w/2,h*.62,w*.36,'#ff5fa2',w*.9);blossom(d,w/2,h*.28,h*.20,.3,'#ff9cc6','#fff')
def n2(m,d,w,h):outline(m,'踊',w/2,h*.40,w*.62,'#59e8ff',w*.9);outline(m,'ダンス',w/2,h*.82,w*.24,'#ff5fa2',w*.9)
def n3(m,d,w,h):
    d.arc((w*.18,h*.34,w*.82,h*.92),0,180,fill='#ffb13a',width=10);d.line((w*.14,h*.63,w*.86,h*.63),fill='#ffb13a',width=10)
    for k in range(3):P=[(w*(.32+k*.18)+w*.035*math.sin(t*.32),h*(.56-t*.018)) for t in range(20)];d.line(P,fill='#fff0c8',width=8)
    d.line((w*.56,h*.60,w*.90,h*.36),fill='#ff4f4f',width=8);d.line((w*.62,h*.60,w*.94,h*.42),fill='#ff4f4f',width=8)
for i,g in enumerate((n1,n2,n3)):cell(1473+i*191,1560,190,242,neon(g))
def a1(q,d,w,h): # screens of the machines
    for y in range(h):d.line((0,y,w,y),fill=(int(20+60*y/h),10,int(70+90*y/h)))
    for k in range(4):
        x=w*(.2+.2*k);d.rectangle((x-w*.08,h*.08,x+w*.08,h*.9),fill=(40,30,110));c=['#ff4fa8','#5ff0ff','#fff36a','#7dff7a'][k]
        for j in range(3):y=h*(.18+.24*j+.07*k);A=[(0,-1),(1,0),(0,1),(-1,0)][k];e=w*.055;d.polygon([(x+A[0]*e,y+A[1]*e),(x-A[1]*e-A[0]*e*.3,y+A[0]*e-A[1]*e*.3),(x+A[1]*e-A[0]*e*.3,y-A[0]*e-A[1]*e*.3)],fill=c)
    word(q,'98 COMBO',w/2,h*.95,h*.07,'#fff')
def a2(q,d,w,h):
    d.rectangle((0,0,w,h*.45),fill='#ff9c5a');d.ellipse((w*.36,h*.18,w*.64,h*.46),fill='#ffe07a');d.rectangle((0,h*.45,w,h),fill='#2a7a4a');d.polygon([(w*.42,h*.45),(w*.58,h*.45),(w*1.1,h),(-w*.1,h)],fill='#4a4a52')
    for k in range(5):y0=h*(.47+.02*2**k);d.rectangle((w*.495,y0,w*.505+k*3,y0+2+k*6),fill='#fff')
    d.rectangle((w*.36,h*.74,w*.64,h*.86),fill='#e01f3c');d.rectangle((w*.32,h*.80,w*.38,h*.90),fill='#111');d.rectangle((w*.62,h*.80,w*.68,h*.90),fill='#111');word(q,'1位',w*.16,h*.12,h*.13,'#fff');word(q,'208 km/h',w*.76,h*.10,h*.08,'#fff36a')
def a3(q,d,w,h):
    d.rectangle((0,0,w,h),fill='#0a0a20')
    for y in range(9):
        for x in range(6):
            if R.random()<.18+.09*y:d.rounded_rectangle((w*(.08+.14*x),h*(.06+.1*y),w*(.21+.14*x),h*(.15+.1*y)),8,fill=R.choice(['#ff4f6a','#ffd23f','#4fd1ff','#8aff6a','#c77dff']))
def a4(q,d,w,h):
    d.rectangle((0,0,w,h),fill='#bfe8ff');[d.ellipse((w*u-60,h*.24-24,w*u+60,h*.24+24),fill='#fff') for u in(.15,.55,.9)];d.rectangle((0,h*.8,w,h),fill='#7bc86a')
    for k in range(5):x=w*(.1+.2*k);y=h*(.7-.08*(k%3));d.ellipse((x-26,y-26,x+26,y+26),fill=['#ff8fb6','#ffd23f','#fff','#9be0a0','#c9a0ff'][k]);d.ellipse((x-12,y-8,x-6,y),fill='#111');d.ellipse((x+6,y-8,x+12,y),fill='#111')
    word(q,'とびねこ',w/2,h*.14,h*.13,'#ff4fa8',edge='#ffffff')
for i,g in enumerate((a1,a2,a3,a4)):cell(900+i*191,1804,190,240,g)
def masks(q,d,w,h): # eight paper masks, 4 x 2
    for k in range(8):
        x=(k%4+.5)*w/4;y=(k//4+.5)*h/2;a=w/8*.86;b=h/4*.86;q.paste('#2b1c14',(int(x-w/8),int(y-h/4),int(x+w/8),int(y+h/4)));c=['#fbf7ee','#f7c9d8','#ffd23f','#d3221c','#fbf7ee','#8fd0ea','#7bc86a','#f58fb4'][k]
        if k in(0,1,4,5,7):[d.polygon([(x+s*a*.95,y-b*1.05),(x+s*a*.95,y-b*.2),(x+s*a*.2,y-b*.55)],fill=c) for s in(-1,1)]
        d.ellipse((x-a,y-b*.75,x+a,y+b),fill=c)
        for s in(-1,1):
            if k in(0,4):d.line((x+s*a*.2,y+b*.12,x+s*a*.62,y-b*.10),fill='#1a1010',width=7);d.line((x+s*a*.62,y-b*.32,x+s*a*.30,y-b*.42),fill='#d3221c',width=6);d.line((x+s*a*.5,y+b*.5,x+s*a*.88,y+b*.40),fill='#d3221c',width=3)
            else:d.ellipse((x+s*a*.42-9,y-11,x+s*a*.42+9,y+13),fill='#1a1010');d.ellipse((x+s*a*.62-11,y+b*.28,x+s*a*.62+11,y+b*.28+16),fill='#ff7a8a')
        d.polygon([(x-7,y+b*.36),(x+7,y+b*.36),(x,y+b*.46)],fill='#d3221c' if k in(0,4) else '#5a2030');d.arc((x-18,y+b*.36,x+18,y+b*.66),20,160,fill='#5a2030',width=5)
cell(1664,1804,380,240,masks)
im.resize((S,S),Image.LANCZOS).save(OUT+'sakp_signs.webp',quality=88,method=6)
# ---------------------------------------------------------------- cloth: 4 x 8 cells of 512 x 256
CW,CH=512,256;L=np.zeros((S,S,4),'f4')
UP=(-.56,.56,1.52,.82);LO=(-.30,.30,1.05,.10);FA=(-.10,.10,1.76,1.44)
def put(i,B,f):
    k=3;q=Image.new('RGBA',(CW*k,CH*k),(0,0,0,0));sx=CW*k/(B[1]-B[0]);sy=CH*k/(B[2]-B[3]);d=ImageDraw.Draw(q,'RGBA')
    class P:
        X=staticmethod(lambda x:(x-B[0])*sx);Y=staticmethod(lambda y:(B[2]-y)*sy);im=q
        def layer(s,g):
            z=Image.new('RGBA',q.size,(0,0,0,0));g(ImageDraw.Draw(z));q.alpha_composite(z)
        def box(s,x0,y0,x1,y1,c):s.layer(lambda d:d.rectangle((min(s.X(x0),s.X(x1)),min(s.Y(y0),s.Y(y1)),max(s.X(x0),s.X(x1)),max(s.Y(y0),s.Y(y1))),fill=c))
        def poly(s,L,c):s.layer(lambda d:d.polygon([(s.X(x),s.Y(y)) for x,y in L],fill=c))
        def line(s,L,w,c):s.layer(lambda d:d.line([(s.X(x),s.Y(y)) for x,y in L],fill=c,width=max(1,int(w*(sx+sy)/2)),joint='curve'))
        def oval(s,x,y,a,b,c):s.layer(lambda d:d.ellipse((s.X(x-a),s.Y(y+b),s.X(x+a),s.Y(y-b)),fill=c))
        def soft(s,x,y,r,c,a):
            z=Image.new('L',q.size,0);ImageDraw.Draw(z).ellipse((s.X(x-r*.55),s.Y(y+r*.55),s.X(x+r*.55),s.Y(y-r*.55)),fill=int(a*255));z=z.filter(ImageFilter.GaussianBlur(r*.30*(sx+sy)/2));w=Image.new('RGBA',q.size,(*c,255));w.putalpha(z);q.alpha_composite(w)
        def word(s,t,x,y,h,c,vert=False,it=0): # h metres high; drawn square and squeezed into the pattern
            px=160;ch=t if vert else [t];W=Image.new('L',(px*(1 if vert else len(t))+px,px*(len(t) if vert else 1)+px),0)
            if vert:
                for j,u in enumerate(t):word(W,u,W.width/2,px*(j+1),px*.92,255,bold=.045)
            else:word(W,t,W.width/2,W.height/2,px*.92,255,bold=.045)
            m=h/px;w2,h2=int(W.width*m*sx),int(W.height*m*sy);W=W.resize((max(1,w2),max(1,h2)),Image.LANCZOS);z=Image.new('RGBA',W.size,(*rgb(c),255));z.putalpha(W);q.alpha_composite(z,(int(max(0,s.X(x)-w2/2)),int(max(0,s.Y(y)-h2/2))))
    p=P();f(p);a=np.asarray(q,'f4')/255;a=a.reshape(CH,k,CW,k,4);al=a[...,3:].mean((1,3));c=(a[...,:3]*a[...,3:]).sum((1,3))/np.maximum(a[...,3:].sum((1,3)),1e-6)
    y,x=i//4*CH,i%4*CW;L[y:y+CH,x:x+CW,:3]=c;L[y:y+CH,x:x+CW,3:]=al
def along(p,a,b,c):
    for s in(1,-1):
        d=(.643*s,-.766);q=(.766*s,.643);o=(.172*s,1.385);P=lambda t,n:(o[0]+d[0]*t+q[0]*n,o[1]+d[1]*t+q[1]*n);p.poly([P(a,-.13),P(b,-.13),P(b,.13),P(a,.13)],c)
def wear(p,n=46,k=1):pass # folds, seams and weave are modelled or come from the shader
W_=(240,238,232)
def neck(p,c=(0,0,0,70)):p.line([(-.06,1.462),(-.035,1.437),(0,1.428),(.035,1.437),(.06,1.462)],.011,c)
def t1(p):neck(p);blossomp(p,0,1.25,.085,'#f7a9c4');p.word('SAKURANO',0,1.12,.036,'#f3f0ea');wear(p)
def blossomp(p,x,y,r,c,a=0,m='#c8386e'):
    for k in range(5):
        t=a+math.pi/2+k*2*math.pi/5;P=[(u*r,math.sin(u*math.pi)**.8*.36*r) for u in np.linspace(0,.96,9)];P=P+[(u,-v) for u,v in P[::-1]];p.poly([(x+u*math.cos(t)-v*math.sin(t),y+u*math.sin(t)+v*math.cos(t)) for u,v in P],(*rgb(c),245))
    p.oval(x,y,r*.13,r*.13,(*rgb(m),255))
put(0,UP,t1)
def f(p):p.word('桜野',0,1.28,.13,'#f3f0ea');p.word('STREET CIRCUIT',0,1.15,.034,'#f3f0ea');wear(p,40)
put(1,UP,f)
def f(p):
    for k in range(10):p.box(-.6,.84+k*.066,.6,.868+k*.066,(*W_,235))
    neck(p);wear(p,41)
put(2,UP,f)
def f(p):neck(p);p.word('27',0,1.22,.17,'#f5f3ea');along(p,.10,.125,(245,243,234,235));wear(p,42)
put(3,UP,f)
def f(p):
    p.box(-.115,.93,.115,1.07,(0,0,0,34));p.line([(-.115,.93),(-.085,1.07),(.085,1.07),(.115,.93)],.004,(0,0,0,110));[p.line([(.03*s,1.44),(.035*s,1.30)],.006,(240,238,232,230)) for s in(1,-1)];p.word('PETAL CLUB',0,1.20,.040,'#f5f3ea');wear(p,43)
put(4,UP,f)
def f(p):p.line([(-.20,1.40),(.20,1.40)],.003,(0,0,0,70));p.word('夜桜',0,1.22,.15,'#f7a9c4');wear(p,44)
put(5,UP,f)
def f(p):
    p.poly([(-.24,1.5),(.24,1.5),(.22,1.33),(.06,1.30),(0,1.33),(-.06,1.30),(-.22,1.33)],(20,22,30,235));along(p,-.05,.10,(20,22,30,235));p.line([(0,1.49),(0,.86)],.007,(205,207,210,245));p.line([(0,1.49),(0,.86)],.0025,(15,16,20,255));[p.line([(.09*s,1.07),(.135*s,.98)],.006,(0,0,0,150)) for s in(1,-1)];wear(p,45)
put(6,UP,f)
def f(p):along(p,-.05,.62,(238,236,228,240));p.word('S',.085,1.30,.07,'#f2c23a');p.line([(0,1.48),(0,.86)],.005,(0,0,0,120));[p.oval(0,1.40-k*.09,.007,.007,(240,238,230,255)) for k in range(6)];[p.box(-.2,.862+k*.016,.2,.870+k*.016,(238,236,228,235)) for k in range(3)];wear(p,46)
put(7,UP,f)
# yukata cloth: the same pattern above (even) and below
def fill(B,st,f,off=.5):
    r=random.Random(3);j=0;y=B[3]-st
    while y<B[2]+st:
        x=B[0]-st+(j%2)*st*off
        while x<B[1]+st:f(x,y,r);x+=st
        y+=st*.86;j+=1
def asagao(p,B):
    def g(x,y,r):
        x+=(r.random()-.5)*.03;y+=(r.random()-.5)*.03;c=r.choice(['#ffffff','#f7a9c4','#8fb7ff','#ffd9e6']);R_=.030+r.random()*.016
        p.line([(x,y),(x+.04,y-.04),(x+.09,y-.02)],.003,(120,170,120,220));p.poly([(x+.05,y-.03),(x+.085,y-.045),(x+.075,y-.005)],(110,165,115,230));blossomp(p,x,y,R_,c,r.random()*6,'#f7e27a')
    fill(B,.125,g)
def asanoha(p,B):
    s=.075;h=s*math.sqrt(3)/2;j=0;y=B[3]
    while y<B[2]+h:
        x=B[0]-s+(j%2)*s/2
        while x<B[1]+s:
            for k in range(6):
                a=k*math.pi/3;b=a+math.pi/3;P=(x+s*math.cos(a),y+s*math.sin(a));Q=(x+s*math.cos(b),y+s*math.sin(b));C=((x+P[0]+Q[0])/3,(y+P[1]+Q[1])/3);p.line([(x,y),P],.0022,(245,243,235,215));[p.line([C,z],.0022,(245,243,235,215)) for z in((x,y),P,Q)]
            x+=s
        y+=h;j+=1
def kingyo(p,B):
    def g(x,y,r):
        a=r.random()*6.28;c,s=math.cos(a),math.sin(a);T=lambda u,v:(x+u*c-v*s,y+u*s+v*c);k=r.choice([(226,58,40),(240,120,60),(226,58,40),(30,34,44)]);p.poly([T(.030*math.cos(t),.015*math.sin(t)) for t in np.linspace(0,6.28,14)],(*k,245));p.poly([T(-.024,0),T(-.062,.026),T(-.050,.004),T(-.064,-.022)],(*k,225));p.oval(*T(.020,.005),.003,.003,(255,255,255,255))
        p.line([(x+.05,y+.05),(x+.07,y+.056),(x+.09,y+.05),(x+.11,y+.056)],.0025,(90,150,200,170))
    fill(B,.135,g)
def waves(p,B):
    s=.085;j=0;y=B[2]+s
    while y>B[3]-s:
        x=B[0]-s+(j%2)*s/2
        while x<B[1]+s:
            for q,c in((.5,(20,34,74,255)),(.47,(236,240,246,235)),(.40,(20,34,74,255)),(.36,(236,240,246,235)),(.28,(20,34,74,255)),(.24,(236,240,246,235)),(.16,(20,34,74,255))):p.oval(x,y,s*q,s*q,c)
            x+=s
        y-=s*.25;j+=1
YU=[asagao,asanoha,kingyo,waves]
for i,g in enumerate(YU):
    def f(p):
        g(p,UP);p.line([(.055,1.47),(.01,1.36),(-.085,1.17)],.036,(250,248,244,235) if i!=1 else (30,32,60,245));p.line([(-.055,1.47),(.0,1.34),(.085,1.17)],.036,(250,248,244,245) if i!=1 else (30,32,60,250));p.line([(-.036,1.47),(.018,1.34),(.103,1.17)],.004,(0,0,0,110));wear(p,30,.8)
    put(8+i,UP,f);put(12+i,LO,lambda p:(g(p,LO),p.line([(.05,1.0),(.075,.1)],.006,(0,0,0,110))))
def f(p): # happi: lapels with lettering, checks along the hem
    for s in(1,-1):p.poly([(.012*s,1.5),(.062*s,1.5),(.062*s,.82),(.012*s,.82)],(24,24,34,250));p.word('桜野まつり',.037*s,1.22,.040,'#fff7e0',vert=True)
    for k in range(-14,14):p.poly([(k*.05,.82),(k*.05+.025,.82),(k*.05+.025,.86),(k*.05,.86)],(*W_,245));p.poly([(k*.05+.025,.86),(k*.05+.05,.86),(k*.05+.05,.90),(k*.05+.025,.90)],(*W_,245))
    along(p,.22,.26,(*W_,245));wear(p,31)
put(16,UP,f)
def f(p):
    p.oval(0,1.22,.135,.135,(*W_,250));p.word('祭',0,1.225,.20,'#c3161c')
    for k in range(-14,14):p.poly([(k*.05,.82),(k*.05+.025,.82),(k*.05+.025,.86),(k*.05,.86)],(*W_,245));p.poly([(k*.05+.025,.86),(k*.05+.05,.86),(k*.05+.05,.90),(k*.05+.025,.90)],(*W_,245))
    along(p,.22,.26,(*W_,245));wear(p,32)
put(17,UP,f)
def dots(p,B):fill(B,.085,lambda x,y,r:blossomp(p,x+(r.random()-.5)*.02,y,.016+r.random()*.010,r.choice(['#ffffff','#ffe3ec','#ffd23f']),r.random()*6,'#ffffff'))
put(18,UP,lambda p:(dots(p,UP),neck(p),wear(p,33)));put(19,LO,lambda p:(dots(p,LO),[p.line([(x,1.0),(x*1.25,.5)],.005,(0,0,0,46)) for x in np.linspace(-.22,.22,15)]))
def seams(p,k,z):
    p.line([(0,1.0),(0,.80)],.004,k)
    for s in(1,-1):p.line([(.172*s,.98),(.160*s,.5),(.150*s,.12)],.004,k);p.line([(.012*s,.80),(.055*s,.45),(.060*s,.12)],.003,z);p.line([(.07*s,.995),(.10*s,.945),(.165*s,.925)],.004,k)
def cre(p,n=52):pass
def f(p):[p.soft(.1*s,.60,.17,(190,205,225),.30) for s in(1,-1)];cre(p);seams(p,(196,140,66,190),(0,0,0,76))
put(20,LO,f)
def f(p):
    cre(p,53);seams(p,(0,0,0,90),(0,0,0,64))
    for s in(1,-1):p.box(.115*s,.50,.185*s,.66,(0,0,0,40));p.line([(.11*s,.66),(.19*s,.66)],.008,(0,0,0,115))
put(21,LO,f)
def f(p):cre(p,54);[p.line([((.172-o)*s,1.0),((.155-o)*s,.5),((.150-o)*s,.1)],.009,(240,240,240,235)) for s in(1,-1) for o in(0,.022)]
put(22,LO,f)
def f(p):
    for x in np.linspace(-.24,.24,17):p.line([(x*.7,1.02),(x*1.1,.5)],.008,(0,0,0,60));p.line([(x*.7+.008,1.02),(x*1.1+.012,.5)],.005,(255,255,255,26))
put(23,LO,f)
def face(o):
    fe=o.get('f')
    def f(p):
        r=random.Random(9)
        for k in range(120):p.soft((r.random()-.5)*.17,1.46+r.random()*.25,.006+r.random()*.012,(120,50,35) if r.random()<.6 else (255,225,205),.06)
        for s in(1,-1):
            p.soft(.045*s,1.570,.030,(214,80,70),.34 if fe else .16);p.soft(.031*s,1.603,.022,(70,34,26),.34);p.line([(.016*s,1.572),(.026*s,1.556),(.029*s,1.545)],.0016,(80,34,24,150 if o.get('old') else 40))
            if o.get('old'):p.line([(.018*s,1.590),(.030*s,1.585),(.050*s,1.592)],.0011,(70,30,20,140));[p.line([(.052*s,1.602+q*.004),(.063*s,1.603+q*.008)],.0010,(70,30,20,120)) for q in(-1,0,1)]
        p.soft(0,1.572,.015,(200,95,75),.24);p.line([(0,1.612),(.0035,1.585),(.004,1.576)],.0016,(90,40,28,46));[p.oval(.0060*s,1.5668,.0028,.0017,(40,12,9,185)) for s in(1,-1)];p.line([(-.010,1.5655),(0,1.5640),(.010,1.5655)],.0012,(90,38,28,90))
        if o.get('beard'):p.soft(0,1.525,.055,(26,18,15),o['beard']);p.soft(0,1.556,.022,(26,18,15),o['beard']*.8)
        for s in(1,-1):
            sq=o.get('smile',0);h=.0052-.0016*sq;P=[(.0310*s+.0128*math.cos(t),1.6006+h*math.sin(t)*(1.05 if math.sin(t)>0 else .75+0*sq)+(.0010*math.cos(t)*s*s)) for t in np.linspace(0,6.28,22)];p.poly(P,(232,226,218,255));p.oval(.0310*s,1.6009,.0056,.0056*(1-.22*sq),(46,28,18,255));p.oval(.0310*s,1.6009,.0029,.0029,(6,5,5,255));p.oval(.0292*s,1.6028,.0013,.0013,(255,255,255,255))
            p.line([(.0178*s,1.5995),(.0236*s,1.6048),(.0318*s,1.6064),(.0398*s,1.6046),(.0448*s,1.6014)],.0026 if fe else .0018,(20,13,11,240));p.line([(.0190*s,1.6080),(.0300*s,1.6098),(.0420*s,1.6072)],.0009,(110,60,45,120));p.line([(.020*s,1.5966),(.032*s,1.5950),(.043*s,1.5980)],.0010,(110,56,42,130))
            by=1.6215+.0015*sq;p.line([(.0150*s,by-.002),(.0290*s,by+.0030),(.0420*s,by+.0022),(.0520*s,by-.0035)],.0030 if fe else .0052,(120,114,108,215) if o.get('old') else (34,24,20,205 if fe else 225))
        k=(196,64,72) if fe else (168,88,76);a=200 if fe else 135;m=o.get('mouth',0);w=.0225+.0035*o.get('smile',0);u=.0035*o.get('smile',0)
        if m:
            p.poly([(-w,1.5462+u),(-.010,1.5480),(0,1.5474),(.010,1.5480),(w,1.5462+u),(.012,1.5462-.012*m),(0,1.5462-.015*m),(-.012,1.5462-.012*m)],(62,16,16,255));p.poly([(-w*.82,1.5462+u*.9),(-.010,1.5476),(.010,1.5476),(w*.82,1.5462+u*.9),(.012,1.5436),(-.012,1.5436)],(240,236,228,255));p.line([(-w,1.5462+u),(-.008,1.5490),(0,1.5482),(.008,1.5490),(w,1.5462+u)],.0026,(*k,a));p.line([(-w,1.5462+u),(-.012,1.5458-.013*m),(0,1.5455-.016*m),(.012,1.5458-.013*m),(w,1.5462+u)],.0036,(*k,a))
        else:p.poly([(-w,1.5466+u),(-.008,1.5528),(0,1.5512),(.008,1.5528),(w,1.5466+u),(.010,1.5390),(0,1.5380),(-.010,1.5390)],(*k,a));p.line([(-w,1.5466+u),(-.010,1.5448),(0,1.5452),(.010,1.5448),(w,1.5466+u)],.0014,(66,20,18,235))
        if o.get('glass'):
            for s in(1,-1):p.line([(.031*s+.0175*math.cos(t),1.5995+.0135*math.sin(t)) for t in np.linspace(0,6.3,26)],.0017,(18,18,20,255))
            p.line([(-.0135,1.602),(.0135,1.602)],.0017,(18,18,20,255))
    return f
for i,o in enumerate([dict(),dict(smile=1),dict(beard=.34,smile=.5),dict(old=1,smile=.6),dict(f=1),dict(f=1,smile=1,mouth=.75),dict(smile=1,mouth=.8),dict(glass=1,smile=.4)]):put(24+i,FA,face(o))
# clear cells carry the colour of their neighbours so that no dark rim appears when the picture gets smaller
rgbm=L[...,:3];al=L[...,3:];B=Image.fromarray((np.clip(np.concatenate([rgbm*al,al],2),0,1)*255).astype('u1'),'RGBA');acc=np.asarray(B,'f4')/255
for r in(3,9,27):
    g=np.asarray(B.filter(ImageFilter.BoxBlur(r)),'f4')/255;fillc=g[...,:3]/np.maximum(g[...,3:],1e-3);m=(al<.02)&(g[...,3:]>.004)&(rgbm.sum(2,keepdims=True)<.01);rgbm=np.where(m,np.clip(fillc,0,1),rgbm)
out=np.concatenate([rgbm,al],2);Image.fromarray((np.clip(out,0,1)*255+.5).astype('u1'),'RGBA').save(OUT+'sakp_cloth.webp',quality=88,method=6,exact=True)
