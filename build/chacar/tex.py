# Textures, all drawn here. python3 tex.py  -> ../a/detail.webp, tread.webp (the same as the National car's) and chacar_sheet.webp (own tyres, labels)
# detail: 512 px tiles one below the other: r,g = surface normal, b = height or colour variation. sheet: 2048 x 2048 colours: sidewalls, display, stickers. tread: slick | wet
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
N=512;rng=np.random.default_rng(11);O='/home/user/game/chacar/a/'
LAYERS=['paint','carbon','cast','brushed','machined','rubber','core','plastic','suede','weave','wood']
SIZE=dict(paint=.2,carbon=.036,cast=.06,brushed=.08,machined=.07,rubber=.14,core=.085,plastic=.05,suede=.035,weave=.03,wood=.3)
fy=np.fft.fftfreq(N)[:,None]*N;fx=np.fft.fftfreq(N)[None]*N
def band(lo,hi,ax=1,ay=1):
    k=np.sqrt((fx*ax)**2+(fy*ay)**2)+1e-6;w=np.exp(-(np.log(k/np.sqrt(lo*hi))/(np.log(hi/lo)/2+.2))**2);w[0,0]=0
    h=np.real(np.fft.ifft2(np.fft.fft2(rng.normal(size=(N,N)))*w));return h/h.std()
def scr(n,l,w,amp,sp=np.pi):
    im=Image.new('L',(N*3,N*3),0);d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=rng.uniform(0,N,2);a=rng.uniform(-sp,sp);q=rng.uniform(.2,1)*l;c=int(rng.uniform(60,255))
        for i in(-1,0,1):
            for j in(-1,0,1):d.line([(x+N+i*N,y+N+j*N),(x+N+i*N+np.cos(a)*q,y+N+j*N+np.sin(a)*q)],fill=c,width=w)
    return -np.asarray(im)[N:2*N,N:2*N]/255.*amp
def pack(h,k,b):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k;l=np.sqrt(gx*gx+gy*gy+1)
    return np.stack([(-gx/l)*.5+.5,(gy/l)*.5+.5,np.clip(b,0,1)],-1)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
Y,X=np.mgrid[0:N,0:N]/N;L={}
s=scr(18,150,1,1);L['paint']=pack(band(2,6)*.5+s*.3,1,.5+band(3,20)*.05-s*.25)
n=16;u=X*n;v=Y*n;iu=np.floor(u).astype(int);iv=np.floor(v).astype(int);warp=((iu+iv)%4)<2;cu=u-iu-.5;cv=v-iv-.5
a=np.where(warp,cu,cv);t=np.where(warp,((iv+iu)%4+v-iv)/2-.5,((iu+iv)%4-2+u-iu)/2-.5);h=(1-(a*2)**2)*3.2+(1-(t*2)**2)*3.4;fib=np.where(warp,band(60,220,1,12),band(60,220,12,1))
L['carbon']=pack(h+fib*.15,.5,np.where(warp,.74,.28)+fib*.05-(np.abs(a)>.46)*.18)
g=band(26,110);p=np.minimum(0,band(18,60)+1.5);L['cast']=pack(g*.42+p*1.3+band(4,12)*.35,1,.5+p*.2+band(3,20)*.07)
s=scr(26,200,1,1,.25);L['brushed']=pack(band(50,200,14,1)*.22+s*.5,1,.5+band(30,160,14,1)*.10+band(2,9)*.07)
s=scr(50,80,1,1);L['machined']=pack(band(100,250)*.05+s*.3,1,.5+band(3,16)*.06-s*.14)
r=band(30,120,1,.35);gr=np.maximum(0,band(9,34,.8,1.5)-.8);L['rubber']=pack(r*.6+gr*1.3+band(100,240)*.3,1,.5+gr*.12+band(3,12)*.09)
f=(Y*5)%1;tube=sm(np.abs(f-.5),.36,.40);z=np.abs((X*30+(np.floor(Y*5)%2)*.5+(f-.5)*.9*np.sign(np.sin(np.floor(X*30)*np.pi+.1)))%1-.5)*2;fin=sm(z,.6,.86)
L['core']=pack(tube*5+fin*(1-tube)*3,.5,np.where(tube>.5,.62,.07+.42*fin)+band(3,9)*.02)
L['plastic']=pack(band(40,130)*.5+scr(30,90,1,.4),1,.5+band(3,14)*.07);L['suede']=pack(band(50,200),1,.5+band(6,40)*.13+band(80,240)*.06)
q=24;h=np.sin(X*q*2*np.pi)*np.sin(Y*q*2*np.pi);L['weave']=pack(h*1.1+band(5,20)*.5,.7,.5+h*.13+band(3,10)*.08)
w=band(3,30,1,14);L['wood']=pack(w*.4,1,.5+w*.12+band(40,160,1,20)*.06)
def save(a,n,q=88):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(O+n,quality=q,method=6)
save(np.concatenate([L[k] for k in LAYERS]),'detail.webp',86)
# ---- tread: 1024 x 512, left slick (wear, graining, marbles), right wet pattern. r,g normal, b colour, u round the tyre, v across
def tread():
    M=512;gr=np.maximum(0,band(8,26,.35,1.6)-.5);pk=(band(40,120)>1.9)*1.;a=pack(gr*1.6+band(60,200)*.6+pk*1.5,1,.5+gr*.10+band(2,8)*.07+pk*.12)
    S=3;im=Image.new('L',(M*S*3,M*S),0);d=ImageDraw.Draw(im)
    for k in range(-1,9):                                       # sweeping grooves, four a tile
        for s_ in(0,1):
            pts=[];y0=k*M*S/4*1.0
            for i in range(20):
                t=i/19;x=(M*S*1.5)+(1 if s_ else -1)*(M*S*(.06+.46*t));y=y0+(t**1.5)*M*S*.42+(M*S/8 if s_ else 0);pts.append((x,y))
            d.line(pts,fill=255,width=int(M*S*.034))
            pts=[(M*S*1.5+(1 if s_ else -1)*M*S*(.26+.24*i/9),y0+(i/9)**1.2*M*S*.10+(M*S*(.235 if not s_ else .11))) for i in range(10)];d.line(pts,fill=255,width=int(M*S*.018))
    for x in(.0,):d.rectangle([M*S*(1.5+x)-M*S*.022,0,M*S*(1.5+x)+M*S*.022,M*S],fill=255)
    for x in(-.24,.24):d.rectangle([M*S*(1.5+x)-M*S*.016,0,M*S*(1.5+x)+M*S*.016,M*S],fill=255)
    g=np.asarray(im.crop((M*S,0,2*M*S,M*S)).resize((M,M),Image.LANCZOS),float)/255;g=g.T        # u along the tyre
    b=pack(-g*7+band(50,200)*.3,.9,.5*(1-g*.86)+band(3,12)*.03*(1-g));return np.concatenate([a,b],1)
save(tread(),'tread.webp',88)
# ---- sheet
S=1;W=2048;im=Image.new('RGB',(W,W),(20,20,21));d=ImageDraw.Draw(im);F='/usr/share/fonts/opentype/inter/'
import glob
fn=lambda k:(glob.glob(F+k)+glob.glob('/usr/share/fonts/**/'+k,recursive=True))[0];BI,BD,RG=fn('InterDisplay-BlackItalic.otf'),fn('InterDisplay-Bold.otf'),fn('InterDisplay-SemiBold.otf')
def T(t,x,y,z,c,f=BI,an='mm',wmax=None,dr=None):
    q=ImageFont.truetype(f,int(z))
    while wmax and q.getlength(t)>wmax:z*=.95;q=ImageFont.truetype(f,int(z))
    (dr or d).text((x,y),t,font=q,fill=c,anchor=an)
# sidewalls: 2048 x 200 each (one lap round), top = rim side
TILES=dict(wallF=(0,0,2048,200),wallR=(0,200,2048,200),wallFw=(0,400,2048,200),wallRw=(0,600,2048,200),screen=(0,800,640,400),btn=(640,800,512,400),pads=(1152,800,256,256),warn=(1152,1056,256,144),scrut=(1408,800,256,200),plate=(1664,800,384,200),belt=(1408,1000,320,120),maker=(1728,1000,320,120))
for k,size,wet in(('wallF','285/690-18',0),('wallR','355/690-18',0),('wallFw','285/690-18',1),('wallRw','355/690-18',1)):
    x,y,w,h=TILES[k];d.rectangle([x,y,x+w,y+h-1],fill=(29,29,30));col=(255,206,30) if not wet else (70,165,245)
    for r in(12,20,170,186):d.line([(0,y+r),(w,y+r)],fill=(46,46,47),width=2)
    for a0,a1 in((40,650),(1064,1674)):d.rounded_rectangle([x+a0,y+15,x+a1,y+27],6,fill=col)          # compound ring near the tread
    for i in range(2):
        X0=i*1024;T('ARKOS',X0+250,y+94,112,col)
        T('SLICK' if not wet else 'WET',X0+560,y+74,44,(238,238,236));T(size,X0+560,y+118,30,(200,200,198),BD);d.rectangle([X0+690,y+60,X0+980,y+134],outline=(60,60,61),width=2)
        T('C-SERIES',X0+835,y+82,38,(66,66,67),BD);T('RACING ONLY  NOT FOR ROAD USE',X0+835,y+116,16,(66,66,67),RG)
        for j in range(6):T('TUBELESS',X0+90+j*170,y+160,12,(58,58,59),RG)
        T(f'{rng.integers(1000,9999)}  {rng.integers(10,52)}26',X0+700,y+38,15,(150,150,148),RG)
        for j in range(10):d.rectangle([X0+960+j*5,y+30,X0+960+j*5+rng.integers(1,4),y+46],fill=(170,170,168))
# display
x,y,w,h=TILES['screen'];d.rectangle([x,y,x+w,y+h],fill=(4,5,8))
for i in range(12):d.ellipse([x+60+i*44,y+10,x+88+i*44,y+38],fill=[(20,230,60)]*4+[(255,60,20)]*4+[(60,90,255)]*4 and ([(20,235,70)]*4+[(250,50,20)]*4+[(24,30,60)]*4)[i])
d.rectangle([x+230,y+60,x+410,y+280],outline=(50,56,70),width=3);T('4',x+320,y+170,210,(255,255,255),BD)
for i,(a,b,c) in enumerate((('SPEED','187',(255,255,255)),('LAP','7',(255,214,40)),('WATER','84',(90,220,255)))):T(a,x+24,y+76+i*74,22,(140,150,165),RG,'lm');T(b,x+206,y+84+i*74,48,c,BD,'rm')
for i,(a,b,c) in enumerate((('DELTA','-0.14',(60,240,90)),('OIL','4.2',(255,255,255)),('BIAS','57.0',(255,140,60)))):T(a,x+430,y+76+i*74,22,(140,150,165),RG,'lm');T(b,x+624,y+84+i*74,46,c,BD,'rm')
d.rectangle([x+16,y+302,x+624,y+342],outline=(50,56,70),width=2);d.rectangle([x+20,y+306,x+420,y+338],fill=(24,200,70));d.rectangle([x+420,y+306,x+500,y+338],fill=(250,190,30));T('1:41.386',x+320,y+370,40,(255,255,255),BD)
# labels under the buttons: 4 x 4 cells
x,y,w,h=TILES['btn'];d.rectangle([x,y,x+w,y+h],fill=(14,14,15))
for i,t in enumerate(['RADIO','N','PIT','RAIN','OK','PAGE','START','ALARM','MAP','TC','BIAS','LIGHT','+','-','R','ECU']):T(t,x+64+(i%4)*128,y+50+(i//4)*100,30,(235,235,232),BD)
x,y,w,h=TILES['warn'];d.rectangle([x,y,x+w,y+h],fill=(250,206,20));d.polygon([(x+16,y+124),(x+70,y+22),(x+124,y+124)],outline=(10,10,10),width=8);T('!',x+70,y+88,60,(10,10,10),BD);T('HOT',x+190,y+50,40,(10,10,10),BD);T('PARTS',x+190,y+96,32,(10,10,10),BD)
x,y,w,h=TILES['pads'];d.rectangle([x,y,x+w,y+h],fill=(240,240,238));d.ellipse([x+18,y+18,x+238,y+238],outline=(205,20,24),width=22);T('E',x+128,y+132,150,(205,20,24),BD)
x,y,w,h=TILES['scrut'];d.rectangle([x,y,x+w,y+h],fill=(24,96,60));T('WCRA',x+128,y+60,76,(255,255,255));T('SCRUTINEERED',x+128,y+118,28,(255,255,255),BD);T('ROUND 03',x+128,y+160,34,(255,220,40),BD)
x,y,w,h=TILES['plate'];d.rectangle([x,y,x+w,y+h],fill=(176,177,180));T('WCRA GP CHALLENGER',x+192,y+44,34,(20,20,22),BD);T('CHASSIS GC26-0017',x+192,y+96,30,(20,20,22),RG);T('HALO TEST 2026  NO WELDING',x+192,y+146,22,(20,20,22),RG);d.rectangle([x+6,y+6,x+w-7,y+h-7],outline=(60,60,64),width=3)
x,y,w,h=TILES['belt'];d.rectangle([x,y,x+w,y+h],fill=(12,12,13));T('PULSAR',x+160,y+60,70,(240,240,238),wmax=290)
x,y,w,h=TILES['maker'];d.rectangle([x,y,x+w,y+h],fill=(200,16,46));T('VELTRO',x+160,y+60,72,(255,255,255),wmax=290)
im.save(O+'chacar_sheet.webp',quality=90,method=6);im.convert('RGB').resize((1024,1024)).save('/tmp/chacar/sheet.jpg')
import json;json.dump(dict(layers=LAYERS,size=SIZE,tiles=TILES),open('/home/user/game/chacar/build/tex.json','w'))
