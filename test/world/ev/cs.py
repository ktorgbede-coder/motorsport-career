import sys;from PIL import Image
out,cols,*f=sys.argv[1:];cols=int(cols);w=640 if cols<4 else 520;h=w*9//16;c=Image.new('RGB',(w*cols,h*(-(-len(f)//cols))))
for i,k in enumerate(f):c.paste(Image.open(k).convert('RGB').resize((w,h),1),(i%cols*w,i//cols*h))
c.save(out,quality=90)
