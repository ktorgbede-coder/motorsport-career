import sys
from PIL import Image
a=[Image.open('/home/user/game/test/gala/tmp/s/%s.jpg'%n).resize((960,540)) for n in sys.argv[1:]]
k=(len(a)+1)//2;s=Image.new('RGB',(1920,540*k));[s.paste(x,(960*(i%2),540*(i//2))) for i,x in enumerate(a)];s.save('/home/user/game/test/gala/tmp/s/sheet.jpg',quality=93)
