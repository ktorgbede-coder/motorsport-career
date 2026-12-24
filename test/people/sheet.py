import sys;from PIL import Image
f=sys.argv[2:];n=len(f);a=[Image.open(x).convert('RGB') for x in f];w,h=a[0].size;s=Image.new('RGB',(w*2,h*((n+1)//2)))
for i,x in enumerate(a):s.paste(x,(i%2*w,i//2*h))
s.save(sys.argv[1])
