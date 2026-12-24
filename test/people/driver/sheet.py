import sys;from PIL import Image
n=sys.argv[2:];o=Image.new('RGB',(1800,600*((len(n)+1)//2)))
for i,x in enumerate(n):o.paste(Image.open(x+'.jpg').resize((900,600)),(i%2*900,i//2*600))
o.save(sys.argv[1],quality=92)
