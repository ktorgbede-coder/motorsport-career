# House fronts of the coast venue: plaster, boards and stone from Poly Haven scans (CC0: white_rough_plaster, white_plaster_02, wood_shutter, rough_pine_door, rock_wall_10), put together as eight fronts of 6.4 x 6.4 m, 80 pixels a metre.
# python3 coast_town.py <folder with the scans>
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D=sys.argv[1];P=512;M=P/6.4;r=np.random.default_rng(5)
L=lambda n,s:np.array(Image.open(f'{D}/{n}/diffuse.jpg').convert('RGB').resize((s,s),Image.LANCZOS)).astype(float)/255
lin=lambda a:a**2.2
pa,pb=lin(L('white_rough_plaster',420)),lin(L('white_plaster_02',360));bd=lin(L('wood_shutter',150));dr=lin(L('rough_pine_door',330));st=lin(L('rock_wall_10',300))
norm=lambda a:a/a.mean((0,1));pa=norm(pa)**.22;pb=norm(pb)**1.2;bd=norm(bd.mean(-1,keepdims=True).repeat(3,-1))**.8;st=norm(st)
tile=lambda a,y,x,h,w:np.take(np.take(a,np.arange(y,y+h)%a.shape[0],0),np.arange(x,x+w)%a.shape[1],1)
out=np.zeros((2*P,4*P,3))
def noise(s,h=P,w=P):n=gaussian_filter(r.normal(size=(h,w)),s,mode='wrap');return n/n.std()
def shadow(c,x0,y0,x1,y1,depth,k=.45):   # soft shade cast below and beside something that stands out
    m=np.zeros((P,P));m[max(0,y0):y1,max(0,x0):x1]=1;c*=(1-k*np.roll(gaussian_filter(m,depth*.35),(int(depth),int(depth*.4)),(0,1)))[...,None]
def rect(c,x0,y0,x1,y1,col,tex=None):
    x0,y0,x1,y1=[int(round(v)) for v in(x0,y0,x1,y1)];t=1 if tex is None else tile(tex,int(r.integers(90)),int(r.integers(90)),y1-y0,x1-x0);c[y0:y1,x0:x1]=np.array(col)*t
def window(c,cx,y0,w,h,frame,sh,open_,arch=False):
    x0,x1=cx-w/2,cx+w/2;b=.11*M;shadow(c,int(x0-b),int(y0-b),int(x1+b),int(y0+h+b),.05*M,.35);rect(c,x0-b,y0-b,x1+b,y0+h+b*.8,frame,pb);rect(c,x0-b*1.5,y0+h+b*.2,x1+b*1.5,y0+h+b*1.1,np.array(frame)*.92,pb)
    if sh is not None and not open_:rect(c,x0,y0,x1,y0+h,sh,bd);rect(c,cx-1,y0,cx+1,y0+h,np.array(sh)*.25);c[int(y0):int(y0+5),int(x0):int(x1)]*=.35;return
    c[int(y0):int(y0+h),int(x0):int(x1)]=np.array([.012,.015,.019]);y=np.linspace(0,1,int(y0+h)-int(y0))[:,None,None];c[int(y0):int(y0+h),int(x0):int(x1)]+=np.array([.020,.028,.036])*(1-y)*r.random()
    f=np.array([.50,.49,.45]) if r.random()<.7 else np.array([.10,.055,.03]);t=.05*M
    for a,bb in((x0,x0+t),(x1-t,x1),(cx-t*.6,cx+t*.6)):rect(c,a,y0,bb,y0+h,f)
    for a in(y0,y0+h*.36,y0+h-t):rect(c,x0,a,x1,a+t*.9,f)
    c[int(y0):int(y0+.13*M),int(x0):int(x1)]*=.22;c[int(y0):int(y0+h),int(x0):int(x0+.07*M)]*=.35
    if sh is not None:
        for a in(x0-b-w*.52,x1+b):shadow(c,int(a),int(y0),int(a+w*.52),int(y0+h),.05*M,.35);rect(c,a,y0-2,a+w*.52,y0+h+2,sh,bd);rect(c,a,y0+h*.48,a+w*.52,y0+h*.52,np.array(sh)*.6)
WHITE=np.array([.66,.64,.59]);FR=[(.50,.46,.38),(.60,.58,.53),(.36,.26,.12),(.045,.12,.24),(.52,.48,.40),(.34,.27,.18)];SH=[(.045,.10,.045),None,(.13,.045,.025),(.035,.10,.20),(.16,.10,.055),(.05,.09,.075)]
for i in range(8):
    c=np.ones((P,P,3))*WHITE*(tile(pa,i*70,i*130,P,P)*.55+tile(pb,i*50,i*90,P,P)*.45);y=(np.arange(P)/P)[:,None]
    # weather: rain streaks from the eaves and sills, damp and splashes at the foot, uneven whitewash
    s=np.clip(noise((90,2.2))*.5+noise((40,7))*.4,0,None)*np.exp(-y*3.2);c*=1-np.clip(s*.20,0,.4)[...,None]*np.array([.8,.9,1.05]);d=np.clip((y-.86)/.14+noise(14)*.16,0,1)**1.5;c*=1-d[...,None]*np.array([.38,.44,.55]);c*=1+noise(40)[...,None]*.035
    if i<6:
        if i in(0,3):rect(c,0,P-.75*M,P,P,[(.40,.26,.075),0,0,(.05,.13,.26)][i],pa)   # painted skirting, usual in the south of Portugal
        n=[3,2,3,2,3,2][i];door=[1,0,2,1,0,1][i]
        for f in range(2):
            for k in range(n):
                cx=P*(k+.5)/n+r.normal()*3;op=r.random()<.62
                if f==1 and k==door:
                    w,h=.98*M,2.12*M;y0=P-h-.10*M;b=.12*M;rect(c,cx-w/2-b,y0-b,cx+w/2+b,P,FR[i],pb);a=dr[:int(h),:int(w)]/dr.mean();col=np.array(SH[i] if SH[i] else (.16,.07,.03));hh,ww=a.shape[:2];Y,X=int(y0),int(cx-w/2);c[Y:Y+hh,X:X+ww]=col*(a.mean(-1,keepdims=True)**.7);c[Y:Y+int(.12*M),X:X+ww]*=.3;c[Y:Y+hh,X:X+4]*=.4;continue
                h=(1.28 if f else 1.42)*M;window(c,cx,(.95 if f==0 else 3.95)*M,.86*M,h,FR[i],SH[i],op)
                if f==0 and i==4:   # iron balcony
                    yb=(.95+1.42)*M;shadow(c,int(cx-.75*M),int(yb-4),int(cx+.75*M),int(yb+6),.22*M,.5);rect(c,cx-.75*M,yb+1,cx+.75*M,yb+8,(.42,.40,.35))
                    for q in np.arange(-.74,.75,.10):rect(c,cx+q*M,yb-.85*M,cx+q*M+1.4,yb,(.02,.02,.022))
                    rect(c,cx-.75*M,yb-.88*M,cx+.75*M,yb-.84*M,(.02,.02,.022))
    elif i==6:window(c,P*.62,1.3*M,.55*M,.75*M,FR[1],None,True)
    else:   # church tower: bell openings, moulding, clock
        yy,xx=np.mgrid[0:P,0:P];w=.62*M
        for g,k in((.14*M,(.42,.29,.10)),(0,(.014,.014,.016))):m=((abs(xx-P/2)<w+g)&(yy>1.35*M+w)&(yy<3.5*M+g))|((xx-P/2)**2+(yy-1.35*M-w)**2<(w+g)**2);c[m]=np.array(k)
        rect(c,P/2-.36*M,2.0*M,P/2+.36*M,2.75*M,(.09,.065,.035));rect(c,0,4.1*M,P,4.35*M,(.42,.29,.10),pb);rect(c,0,0,.42*M,P,(.42,.29,.10),pb);rect(c,P-.42*M,0,P,P,(.42,.29,.10),pb);R=(xx-P/2)**2+(yy-5.3*M)**2;c[R<(.5*M)**2]=.6;c[(R<(.5*M)**2)&(R>(.44*M)**2)]=.03
    c*=np.clip(.38+(np.arange(P)/M/.42),0,1)[:,None,None]**.8     # shade under the eaves
    out[(i//4)*P:(i//4+1)*P,(i%4)*P:(i%4+1)*P]=c
Image.fromarray((np.clip(out,0,1)**(1/2.2)*255+.5).astype('u1')).save('/home/user/game/site/a/coast_front_c.webp',quality=86,method=6)
Image.fromarray((np.clip(out,0,1)**(1/2.2)*255+.5).astype('u1')).save('/tmp/claude-0/coast/front.png')
