import sys;from PIL import Image
out,*f=sys.argv[1:];c=Image.new('RGB',(1600,450*((len(f)+1)//2)))
for i,k in enumerate(f):c.paste(Image.open(k).convert('RGB').resize((800,450)),(i%2*800,i//2*450))
c.save(out)
