import sys,os
from PIL import Image
n=sys.argv[1:];W=Image.new('RGB',(1930,545*((len(n)+1)//2)))
for i,k in enumerate(n):
    f=f'/tmp/claude-0/-home-user/a3d241c9-dfcb-580d-a80a-578c31aef3db/scratchpad/live/c_{k}.jpg'
    if os.path.exists(f):W.paste(Image.open(f).resize((960,540)),(i%2*965,i//2*545))
W.save('/tmp/claude-0/-home-user/a3d241c9-dfcb-580d-a80a-578c31aef3db/scratchpad/live/m.jpg')
