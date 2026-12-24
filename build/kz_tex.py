# Textures of the KZ kart, all drawn here (no outside pictures). Run: python3 kz_tex.py <out folder>
#  detail.jpg  384 wide, one 384 px tile below the other: red and green = surface normal, blue = height or colour variation (.5 = none)
#  sheet.jpg   1024 x 1024 colour: stickers, dials and tyre sidewalls. TILES says where each one is (x,y,w,h in pixels)
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
N=512; rng=np.random.default_rng(7)
LAYERS=['paint','cast','brushed','carbon','rubber','machined','core','plastic','suede','weave']
SIZE=dict(paint=.16,cast=.05,brushed=.07,carbon=.032,rubber=.11,machined=.06,core=.036,plastic=.05,suede=.03,weave=.05,sheet=1)  # metres one tile covers
fy=np.fft.fftfreq(N)[:,None]*N; fx=np.fft.fftfreq(N)[None]*N
def band(lo,hi,ax=1,ay=1,seed=None):   # noise that repeats, with details between lo and hi waves per tile
    r=np.random.default_rng(seed) if seed is not None else rng
    k=np.sqrt((fx*ax)**2+(fy*ay)**2)+1e-6; w=np.exp(-(np.log(k/np.sqrt(lo*hi))/(np.log(hi/lo)/2+.2))**2); w[0,0]=0
    h=np.real(np.fft.ifft2(np.fft.fft2(r.normal(size=(N,N)))*w)); return h/h.std()
def scratches(n,l,w,amp,spread=np.pi):
    im=Image.new('L',(N*3,N*3),0);d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=rng.uniform(0,N,2);a=rng.uniform(-spread,spread);q=rng.uniform(.2,1)*l;c=int(rng.uniform(60,255))
        for i in range(-1,2):
            for j in range(-1,2):d.line([(x+N+i*N,y+N+j*N),(x+N+i*N+np.cos(a)*q,y+N+j*N+np.sin(a)*q)],fill=c,width=w)
    return -np.asarray(im)[N:2*N,N:2*N]/255.*amp
def pack(h,k,b):   # height in pixels -> normal + blue
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k
    l=np.sqrt(gx*gx+gy*gy+1);return np.stack([(-gx/l)*.5+.5,(gy/l)*.5+.5,np.clip(b,0,1)],-1)
def smooth(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
Y,X=np.mgrid[0:N,0:N]/N
def detail():
    L={}
    s=scratches(40,130,1,1);L['paint']=pack(band(3,14)*.30+band(60,160)*.05+s*.7,1,.5+band(4,30)*.07-s*.3)
    g=band(26,110);p=np.minimum(0,band(18,60)+1.5);L['cast']=pack(g*.42+p*1.4+band(4,12)*.35,1,.5+p*.22+band(3,20)*.07+g*.03)
    s=scratches(26,200,1,1,.25);L['brushed']=pack(band(50,200,14,1)*.22+s*.5,1,.5+band(30,160,14,1)*.10+band(2,9)*.07)
    # 2x2 twill: 16 strands each way
    n=16;u=X*n;v=Y*n;iu=np.floor(u).astype(int);iv=np.floor(v).astype(int);warp=((iu+iv)%4)<2;cu=u-iu-.5;cv=v-iv-.5
    a=np.where(warp,cu,cv);t=np.where(warp,((iv+iu)%4+v-iv)/2-.5,((iu+iv)%4-2+u-iu)/2-.5);h=(1-(a*2)**2)*3.2+(1-(t*2)**2)*3.4
    fib=np.where(warp,band(60,220,1,12),band(60,220,12,1));L['carbon']=pack(h+fib*.12,.55,np.where(warp,.72,.30)+fib*.05-(np.abs(a)>.46)*.16)
    r=band(30,120,1,.35);gr=np.maximum(0,band(9,34,.8,1.5)-.8);L['rubber']=pack(r*.55+gr*1.6+band(100,240)*.25,1,.5+gr*.13+band(3,12)*.08+r*.03)
    s=scratches(60,80,1,1);L['machined']=pack(band(100,250)*.05+s*.35,1,.5+band(3,16)*.06-s*.16)
    # radiator core: 4 flat tubes per tile, folded fins with slits between them
    f=(Y*4)%1;tube=smooth(np.abs(f-.5),.36,.40);z=np.abs(((X*26+ (np.floor(Y*4)%2)*.5)+ (f-.5)*.9*np.sign(np.sin(np.floor(X*26)*np.pi+.1)))%1-.5)*2;fin=smooth(z,.60,.86);lv=.5+.5*np.sin(f*np.pi*2*9)
    bent=band(3,9);L['core']=pack(tube*5+fin*(1-tube)*3+lv*fin*(1-tube)*.8,.5,np.where(tube>.5,.62,.07+.42*fin*(.55+.45*lv))+bent*.02)
    L['plastic']=pack(band(40,130)*.5+scratches(30,90,1,.5),1,.5+band(3,14)*.07)
    L['suede']=pack(band(50,200)*1.0,1,.5+band(6,40)*.13+band(80,240)*.06)
    n=24;h=np.sin(X*n*2*np.pi)*np.sin(Y*n*np.pi*2);L['weave']=pack(h*1.1+band(5,20)*.5,.7,.5+h*.13+band(3,10)*.08)
    return np.concatenate([L[k] for k in LAYERS])
F='/usr/share/fonts/opentype/inter/';B=F+'InterDisplay-BlackItalic.otf';H=F+'InterDisplay-Bold.otf';M='/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf'
TILES=dict(wallR=(0,0,1024,88),wallF=(0,88,1024,88),arkos=(0,180,300,90),norden=(304,180,300,90),pulsar=(608,180,300,90),kestrel=(0,274,300,90),halden=(304,274,300,90),plate=(608,274,300,90),
  dial=(0,368,384,192),homol=(388,368,220,120),warn=(612,368,170,120),caliper=(786,368,238,84),seat=(388,492,300,110),tank=(692,492,220,120),axle=(0,564,384,48),kr=(0,616,420,140),cap=(912,180,112,112),level=(424,616,120,200),radiator=(548,616,380,110),bore=(912,296,112,68),stripe=(0,760,420,40))
def sheet():
    S=2;im=Image.new('RGB',(1024*S,1024*S),(40,40,42));d=ImageDraw.Draw(im)
    def ft(p,z):return ImageFont.truetype(p,int(z*S))
    def T(t,x,y,z,c,p=B,wmax=None,an='mm',sx=1):
        f=ft(p,z)
        if wmax:
            while d.textlength(t,font=f)>wmax*S:z*=.96;f=ft(p,z)
        d.text((x*S,y*S),t,font=f,fill=c,anchor=an)
    def R(b,c):d.rectangle([b[0]*S,b[1]*S,(b[0]+b[2])*S-1,(b[1]+b[3])*S-1],fill=c)
    def D(k):x,y,w,h=TILES[k];return x,y,w,h,x+w/2,y+h/2
    for k,size,comp in(('wallR','11x7.10-5','KZ-M'),('wallF','10x4.60-5','KZ-M')):
        x,y,w,h,cx,cy=D(k);R(TILES[k],(35,35,36));T('ARKOS',x+230,cy+2,66,(212,168,26));T(comp,x+520,cy-10,34,(200,198,190));T(size,x+520,cy+22,22,(150,149,144),H);T('MEDIUM',x+770,cy+2,42,(206,204,196));
        for i in range(11):T('TUBELESS  SLICK  NOT FOR HIGHWAY USE'.split('  ')[i%3],x+48+i*96,y+h-8,8,(66,66,67),H)
        d.rectangle([x*S,(y+3)*S,(x+w)*S,(y+4)*S],fill=(58,58,60));d.rectangle([x*S,(y+h-3)*S,(x+w)*S,(y+h-2)*S],fill=(54,54,56))
        for i in range(8):d.rectangle([(x+900+i*7)*S,(cy-14)*S,(x+900+i*7+(2 if i%3 else 4))*S,(cy+14)*S],fill=(205,200,190))
    x,y,w,h,cx,cy=D('arkos');R(TILES['arkos'],(17,17,18));T('ARKOS',cx,cy-6,58,(255,205,0));T('RACING TYRES',cx,cy+32,15,(240,240,236),H)
    x,y,w,h,cx,cy=D('norden');R(TILES['norden'],(11,60,125));T('NORDEN',cx,cy-7,56,(250,250,250));T('TWO STROKE SYNTHETIC',cx,cy+31,14,(255,205,60),H)
    x,y,w,h,cx,cy=D('pulsar');R(TILES['pulsar'],(255,106,19));T('PULSAR',cx,cy-4,60,(18,18,20));T('IGNITION',cx,cy+32,15,(255,255,255),H)
    x,y,w,h,cx,cy=D('kestrel');R(TILES['kestrel'],(246,246,243));T('KESTREL',cx,cy-4,54,(11,60,125));T('CHASSIS WORKS',cx,cy+31,15,(60,64,70),H)
    x,y,w,h,cx,cy=D('halden');R(TILES['halden'],(233,233,231));T('HALDEN',cx,cy-4,56,(200,16,46));T('BRAKE SYSTEMS',cx,cy+31,15,(30,30,34),H)
    x,y,w,h,cx,cy=D('plate');R(TILES['plate'],(172,173,175));d.rectangle([(x+5)*S,(y+5)*S,(x+w-5)*S,(y+h-5)*S],outline=(40,40,44),width=3);T('KESTREL KZ-32 R',cx,y+24,24,(25,25,28),H);T('No. 0471-126   MADE FOR COMPETITION',cx,y+50,11,(25,25,28),M);T('30 / 32   25CrMo4   WB 1045',cx,y+70,12,(25,25,28),M)
    # display on the steering wheel
    x,y,w,h,cx,cy=D('dial');R(TILES['dial'],(14,15,17));d.rounded_rectangle([(x+12)*S,(y+34)*S,(x+w-12)*S,(y+h-14)*S],10*S,fill=(150,163,142))
    for i in range(10):
        c=[(40,200,70)]*4+[(250,200,30)]*3+[(235,40,30)]*3;d.ellipse([(x+44+i*31)*S,(y+9)*S,(x+60+i*31)*S,(y+25)*S],fill=tuple(int(v*(.95 if i<5 else .28)) for v in c[i]))
    K=(22,28,24);T('4',x+66,cy+14,104,K,H);T('48.271',x+236,cy-10,50,K,H);T('-0.12',x+176,cy+36,26,K,H);T('51 C',x+300,cy+36,26,K,H);T('LAP 7',x+176,cy+60,15,K,H);T('GPS',x+318,cy+60,15,K,H);d.rectangle([(x+120)*S,(cy+20)*S,(x+w-26)*S,(cy+21)*S],fill=K)
    for i in range(34):d.rectangle([(x+122+i*7)*S,(y+40)*S,(x+127+i*7)*S,(y+50)*S],fill=K if i<25 else (134,146,127))
    x,y,w,h,cx,cy=D('homol');R(TILES['homol'],(205,204,198));T('KZ',x+44,cy-14,54,(20,20,22),H);T('EXHAUST',x+146,y+26,24,(20,20,22),H);T('041 / EZ / 26',x+146,y+54,18,(20,20,22),M);T('VOL 3958 cc',x+146,y+78,16,(20,20,22),M);T('ARDENT PIPES',cx,y+102,18,(170,20,30))
    x,y,w,h,cx,cy=D('warn');R(TILES['warn'],(250,196,0));T('HOT',cx,cy-14,54,(15,15,15),H);T('DO NOT TOUCH',cx,cy+30,19,(15,15,15),H)
    x,y,w,h,cx,cy=D('caliper');R(TILES['caliper'],(20,20,22));T('HALDEN',cx,cy,56,(235,235,232),B,205)
    x,y,w,h,cx,cy=D('seat');R(TILES['seat'],(22,22,24));T('MONTERA',cx,cy-10,54,(240,240,238));T('SEATS   SIZE 3   MEDIUM',cx,cy+32,16,(240,60,40),H)
    x,y,w,h,cx,cy=D('tank');R(TILES['tank'],(245,243,238));T('FUEL ONLY',cx,cy-26,32,(200,20,30),H);T('MAX 8 L',cx,cy+10,26,(20,20,24),H);T('98 RON + 5 % OIL',cx,cy+40,17,(20,20,24),H)
    x,y,w,h,cx,cy=D('axle');R(TILES['axle'],(24,24,26))
    for i in range(3):T('50 x 1030  HARD',x+64+i*128,cy,14,(225,225,220),H)
    x,y,w,h,cx,cy=D('kr');R(TILES['kr'],(196,22,30));T('ORVANO',cx,cy-14,82,(250,250,248));T('KR 125  SIX SPEED',cx,cy+44,26,(18,18,20),H)
    x,y,w,h,cx,cy=D('cap');R(TILES['cap'],(18,18,20));T('1.3',cx,cy-10,42,(230,230,225),H);T('BAR',cx,cy+24,20,(230,230,225),H)
    x,y,w,h,cx,cy=D('level');R(TILES['level'],(205,190,140));
    for i in range(10):d.rectangle([x*S,(y+10+i*20)*S,(x+(60 if i%5==0 else 30))*S,(y+12+i*20)*S],fill=(40,40,40))
    x,y,w,h,cx,cy=D('radiator');R(TILES['radiator'],(17,17,19));T('SOLVANE',cx,cy-10,66,(111,224,255));T('HIGH FLOW COOLING',cx,cy+36,18,(240,240,240),H)
    x,y,w,h,cx,cy=D('bore');R(TILES['bore'],(16,16,17));T('30',cx,cy,50,(230,230,225),H)
    x,y,w,h,cx,cy=D('stripe');R(TILES['stripe'],(196,22,30))
    a=np.asarray(im.resize((1024,1024),Image.LANCZOS)).astype(float)
    # handling marks, so nothing looks printed yesterday
    q=np.tile(band(2,30),(2,2));w=np.tile(np.clip(-scratches(70,70,1,1),0,1),(2,2))[...,None];a=a*(1+q[...,None]*.018);a=a*(1-w*.22)+w*.22*150
    return Image.fromarray(np.clip(a,0,255).astype('u1'))
if __name__=='__main__':
    o=sys.argv[1];d_=detail();Image.fromarray((d_*255+.5).astype('u1')).resize((384,384*len(LAYERS)),Image.LANCZOS).save(o+'/detail.jpg',quality=66,subsampling=2,optimize=True);sheet().save(o+'/sheet.jpg',quality=80,optimize=True)
