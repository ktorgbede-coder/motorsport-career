import sys,glob,os
from PIL import Image
f=sorted([x for x in glob.glob('out/'+sys.argv[1]+'*.png') if 'sheet' not in x],key=os.path.getmtime)
A=Image.new('RGB',(1600,450*((len(f)+1)//2)))
for i,x in enumerate(f):A.paste(Image.open(x).convert('RGB').resize((800,450)),((i%2)*800,i//2*450))
A.save('out/'+sys.argv[1]+'_sheet.png');print([os.path.basename(x) for x in f])
