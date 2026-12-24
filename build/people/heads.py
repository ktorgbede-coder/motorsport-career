import sys;sys.path.insert(0,'/home/user/game/build/people')
import mh,numpy as np,glob
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
P=mh.macro(14);nk=mh.joint(P,'neck');c=P[mh.F].mean(1);hd=mh.faces('body')&(c[:,1]>nk[1]-.45)&(abs(c[:,0])<1.2)
S='/home/user/mhpacks/';L=[]
for p in sorted(glob.glob(S+'x_*/skins/*/*.png')):
    q=p.lower()
    if 'x_skins03' in q or any(k in q for k in('nrm','spec','suit','normal','bump','tattoo','goth','emo','viking')):continue
    L.append(p)
print(len(L));M=Image.new('L',(1024,1024));d=ImageDraw.Draw(M)
for f in mh.FT[hd]:d.polygon([(mh.T0[i,0]*1024,(1-mh.T0[i,1])*1024) for i in f],fill=255)
n=8;W=Image.new('RGB',(n*250,((len(L)+n-1)//n)*560),(90,90,90));dr=ImageDraw.Draw(W)
for k,p in enumerate(L):
    im=Image.open(p);sz=im.size;im=im.convert('RGB').resize((1024,1024));o=Image.composite(im,Image.new('RGB',im.size,(90,90,90)),M).crop((590,100,1024,1024)).resize((250,532));W.paste(o,(k%n*250,k//n*560));nm=p.split('/')[-2];dr.text((k%n*250+2,k//n*560+534),f'{k} {nm[:34]}',fill=(255,255,0));dr.text((k%n*250+2,k//n*560+546),str(sz),fill=(255,255,255));print(k,p[len(S):],sz)
W.save('/home/user/game/test/people/skins.jpg',quality=85)
