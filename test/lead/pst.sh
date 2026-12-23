NODE_PATH=$(npm root -g) timeout 200 node pshot.cjs $1 "$2"
python3 -c "
from PIL import Image,glob
" 2>/dev/null; python3 -c "
from PIL import Image
import glob
f=sorted(glob.glob('k?.png'))[:$3];o=Image.new('RGB',(960,540*len(f)))
[o.paste(Image.open(x).convert('RGB'),(0,i*540)) for i,x in enumerate(f)];o.save('ks.png')"
