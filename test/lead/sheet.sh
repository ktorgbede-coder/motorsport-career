python3 -c "
from PIL import Image
import sys
f=sys.argv[2:];W=960 if len(f)<3 else 800;H=W*9//16;c=1 if len(f)<3 else 2;o=Image.new('RGB',(W*c,H*((len(f)+c-1)//c)))
[o.paste(Image.open(x).convert('RGB').resize((W,H)),(i%c*W,i//c*H)) for i,x in enumerate(f)];o.save(sys.argv[1])" "$@"
