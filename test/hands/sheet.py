import sys;from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);S=Image.new('RGB',(800*c,600*-(-len(f)//c)))
for i,a in enumerate(f):
    try:S.paste(Image.open(a).convert('RGB').resize((800,600)),(i%c*800,i//c*600))
    except Exception as e:print(a,e)
S.save(o)
