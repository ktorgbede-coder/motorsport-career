#!/bin/bash
# pair.sh "args of picture 1" "args of picture 2" -> h.png
cd /home/user/game/test/people/driver; (timeout 110 python3 look.py h1.png $1 >/dev/null 2>h1.err &); timeout 110 python3 look.py h2.png $2 >/dev/null 2>h2.err; sleep 2; python3 -c "
from PIL import Image
a=[Image.open(f'h{i}.png').convert('RGB') for i in(1,2)];o=Image.new('RGB',(1600,640));o.paste(a[0],(0,0));o.paste(a[1],(800,0));o.save('h.png')"
