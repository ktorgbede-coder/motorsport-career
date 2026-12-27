import sys
from PIL import Image
o=sys.argv[1];c=int(sys.argv[2]);w=int(sys.argv[3]);F=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
h=w*F[0].height//F[0].width;r=-(-len(F)//c);S=Image.new('RGB',(c*w,r*h))
for i,f in enumerate(F):S.paste(f.resize((w,h),3),(i%c*w,i//c*h))
S.save(o)
