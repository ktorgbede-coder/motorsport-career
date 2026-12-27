# Skies of Castelnuovo, from Poly Haven (CC0): autumn_field_puresky (day), hilly_terrain_01_puresky (evening). castel_sky.py
import numpy as np,sys,os
src=open('/home/user/game/build/forest_sky.py').read().split("D='/home/user/src/ph/'")[0];sys.path.insert(0,'/home/user/game/build');os.chdir('/home/user/game/build');exec(src)
D='/home/user/src/ph/';P='/home/user/src/polyhaven-hdris-pure-skies/'
def find(n):
    for f in(D+n+'.hdr',P+n+'/2k/'+n+'_2k.hdr',P+n+'/'+n+'_2k.hdr'):
        if os.path.exists(f):return f
    for r,_,fs in os.walk(P+n):
        for f in fs:
            if f.endswith('.hdr'):return r+'/'+f
if __name__=='__main__' and sys.argv[1:2]==['preview']:
    O=os.environ['TMPD'];ims=[]
    from PIL import ImageDraw
    for n in sys.argv[2].split(','):
        f=find(n)
        if not f:print('no',n);continue
        a=hdr(f);L=a.mean(-1);v,u=np.unravel_index(L.argmax(),L.shape);el=90-(v+.5)/a.shape[0]*180;s=a[::a.shape[0]//400,::a.shape[1]//800];h=s.shape[0]//2;m=np.minimum(s[:h],14).mean();t=s[:h]*.45/m;t=t/(1+t*.6);im=Image.fromarray((np.clip(t,0,1)**(1/2.2)*255).astype('u1')).resize((800,400//2));ImageDraw.Draw(im).text((5,5),f'{n} el {el:.0f} max {L.max():.0f}',fill=(255,0,0));ims.append(im);print(n,a.shape,round(el,1))
    W=Image.new('RGB',(1610,205*((len(ims)+1)//2)))
    for i,im in enumerate(ims):W.paste(im,(i%2*805,i//2*205))
    W.save(O+'/skies.png')
if __name__=='__main__' and len(sys.argv)==1:
    # the light and the mirror images come from the small .hdr; what one sees near the horizon is a sharp band (elevation -3 to 60 degrees) from the 8k original, stored as sqrt(x/(1+x))
    A='/home/user/game/car8k/a/';E0,E1=-3,60
    for n,dst,u,ref,cl in(('autumn8','day',.06,'forest_day',14),('hilly8','gold',.93,'forest_gold',14)):
        f='/home/user/src/castel/'+n+'.hdr';a=hdr(f).astype('f4');print(dst,a.shape,flush=True);L=a.mean(-1);v,w=np.unravel_index(L.argmax(),L.shape);el=90-(v+.5)/a.shape[0]*180;a=np.roll(a,int(round((u-(w+.5)/L.shape[1])*L.shape[1])),1)*np.array((1,1,1) if dst=='day' else (1.08,.98,.86),'f4')
        m=hdr(A+ref+'.hdr')[:384].mean();q=shrink(np.minimum(a,cl))[:384].mean();k=m/q
        s=ground_half(shrink(np.minimum(a,cl/max(k,.4)))*k);wr(s.astype(np.float32),A+f'castel_{dst}.hdr')
        H,W=a.shape[:2];y0=int((90-E1)/180*H);y1=int((90-E0)/180*H);b=np.minimum(a[y0:y1],cl/max(k,.4))*k
        h2=int(round((E1-E0)/180*3072));b=np.sqrt(b/(1+b));ch=[np.asarray(Image.fromarray(b[...,i].astype('f4'),'F').resize((6144,h2),Image.LANCZOS)) for i in range(3)];o=np.clip(np.stack(ch,-1),0,1);Image.fromarray((o*255+.5).astype('u1')).save(A+f'castel_sky_{dst}.jpg',quality=92);print(dst,'el',round(el,1),'k',round(float(k),2),'horizon',s[375:383].mean((0,1)).round(2),'zenith',s[60:150].mean((0,1)).round(2),o.shape,os.path.getsize(A+f'castel_sky_{dst}.jpg'),os.path.getsize(A+f'castel_{dst}.hdr'))
