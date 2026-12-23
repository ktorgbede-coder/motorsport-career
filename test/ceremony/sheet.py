import sys;from PIL import Image,ImageDraw
o,cols=sys.argv[1],int(sys.argv[2]);f=sys.argv[3:];I=[Image.open(x).convert('RGB') for x in f];w,h=640,360;S=Image.new('RGB',(w*cols,h*((len(f)+cols-1)//cols)))
for i,x in enumerate(I):S.paste(x.resize((w,h),3),(i%cols*w,i//cols*h));ImageDraw.Draw(S).text((i%cols*w+6,i//cols*h+4),f[i],fill=(255,255,0))
S.save(o)
